/**
 * Dry-run collection orchestrator.
 *
 * It fetches enabled sources, normalizes and validates records, evaluates
 * lifecycle decisions, and produces a report. It NEVER writes job content,
 * changes verification dates, commits, pushes or deploys.
 */
import { enabledJobSources, type JobSource } from '../../data/job-sources.ts';
import { getCollector, unsupportedReason } from '../collectors/index.ts';
import type { FetchLike } from '../collectors/types.ts';
import { dateInZone } from '../../utils/dates.ts';
import { OPERATIONAL_TIMEZONE } from '../../utils/policy.ts';
import { findDuplicate, type ExistingJobSummary } from './dedupe.ts';
import { evaluateLifecycle, type LifecycleState } from './lifecycle.ts';
import { normalize, type NormalizedJob } from './normalize.ts';
import { validatePublication } from './publication.ts';
import {
  emptyTotals,
  type CollectionAction,
  type CollectionReport,
  type SourceReport,
} from './report.ts';

export interface RunOptions {
  sources?: JobSource[];
  fetchFn?: FetchLike;
  now?: Date;
  dryRun?: boolean;
  existing?: ExistingJobSummary[];
  validCountries?: Set<string>;
}

export interface RunResult {
  report: CollectionReport;
  /** Staged records for explicit, owner-controlled export. Never published here. */
  staged: NormalizedJob[];
}

export async function runCollection(options: RunOptions = {}): Promise<RunResult> {
  const now = options.now ?? new Date();
  const startedAt = now.toISOString();
  const today = dateInZone(OPERATIONAL_TIMEZONE, now);
  const dryRun = options.dryRun ?? true;
  const sources = options.sources ?? enabledJobSources();
  const existing = [...(options.existing ?? [])];
  const actions: CollectionAction[] = [];
  const sourceReports: SourceReport[] = [];
  const staged: NormalizedJob[] = [];
  const totals = emptyTotals();

  totals.sources = sources.length;

  for (const source of sources) {
    const lifecycle: Record<string, number> = {};
    const sourceReport: SourceReport = {
      sourceId: source.id,
      ok: false,
      status: null,
      jobsCollected: 0,
      newJobs: 0,
      duplicates: 0,
      pendingPublication: 0,
      lifecycle,
    };

    const collector = getCollector(source);
    if (!collector) {
      sourceReport.error = unsupportedReason(source);
      actions.push({ kind: 'skip', jobId: source.id, reason: sourceReport.error });
    } else {
      const result = await collector.collect(options.fetchFn);
      sourceReport.ok = result.ok;
      sourceReport.status = result.status;
      sourceReport.jobsCollected = result.jobs.length;
      if (result.error) sourceReport.error = result.error;
      totals.collected += result.jobs.length;

      const sourceExisting = existing.filter((job) => job.sourceId === source.id);
      for (const job of sourceExisting) {
        const existingProviderId =
          job.providerRefs?.find((ref) => ref.startsWith(`${source.id}:`))?.split(':')[1] ??
          job.applicationUrl?.match(/\/jobs\/(\d+)/)?.[1];
        const decision = evaluateLifecycle({
          fetchOk: result.ok,
          sourceComplete: result.ok,
          presentInSource: Boolean(
            existingProviderId &&
              result.jobs.some((raw) => raw.providerJobId === existingProviderId),
          ),
          deadlinePassed: Boolean(job.deadline && job.deadline < today),
          explicitClosureEvidence: false,
          humanApprovedClosure: false,
          previousState: job.lifecycleState as LifecycleState | undefined,
          humanApprovedPublication: false,
        });
        lifecycle[decision.state] = (lifecycle[decision.state] ?? 0) + 1;
        if (decision.state !== 'active') {
          actions.push({
            kind: 'lifecycle',
            jobId: job.id,
            reason: `${decision.state}: ${decision.reason}`,
          });
        }
      }

      for (const raw of result.jobs) {
        const job = normalize(raw, source);
        const comparisonPool: ExistingJobSummary[] = [
          ...existing,
          ...staged.map((s) => ({
            id: s.id,
            sourceId: s.sourceId,
            applicationUrl: s.applicationUrl,
            employerName: s.employerName,
            titleEn: s.title.en,
            country: s.country,
            city: s.city,
          })),
        ];
        const duplicate = findDuplicate(job, comparisonPool);
        if (duplicate) {
          sourceReport.duplicates += 1;
          totals.duplicates += 1;
          actions.push({
            kind: 'skip',
            jobId: job.id,
            reason: `duplicate (${duplicate.reason}, confident=${duplicate.confident}) of ${duplicate.job.id}`,
          });
          continue;
        }

        const decision = validatePublication({
          job,
          source,
          isDuplicate: false,
          today,
          ...(options.validCountries ? { validCountries: options.validCountries } : {}),
        });
        if (decision.ok) {
          sourceReport.newJobs += 1;
          totals.newJobs += 1;
          staged.push(job);
          actions.push({
            kind: 'new',
            jobId: job.id,
            reason: dryRun
              ? 'passed validation; staged in dry run, not published'
              : 'passed validation; staged for owner-controlled export, not published',
          });
        } else {
          sourceReport.pendingPublication += 1;
          totals.pendingPublication += 1;
          actions.push({
            kind: 'skip',
            jobId: job.id,
            reason: `publication gate: ${decision.reasons[0]}`,
          });
        }
      }
    }

    if (sourceReport.ok) totals.succeeded += 1;
    else totals.failed += 1;
    sourceReports.push(sourceReport);
  }

  // No job content is applied in this phase, in either mode.
  totals.applied = 0;

  const report: CollectionReport = {
    dryRun,
    startedAt,
    finishedAt: new Date().toISOString(),
    sources: sourceReports,
    actions,
    totals,
  };
  return { report, staged };
}
