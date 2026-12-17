/**
 * Greenhouse public job board API adapter.
 *
 * Verified endpoint shape (2026-11-20):
 *   GET https://boards-api.greenhouse.io/v1/boards/{token}/jobs
 *   -> 200 application/json { jobs: [...], meta: {...} }
 *
 * Only public, documented fields are read. No authentication, CAPTCHA or
 * access-restriction bypass is attempted. Salary, visa, eligibility, language
 * and qualification claims are NOT derived from free-text job content.
 */
import type { JobSource } from '../../data/job-sources.ts';
import { isValidDateString } from '../../utils/dates.ts';
import {
  DEFAULT_TIMEOUT_MS,
  isoNow,
  type CollectResult,
  type Collector,
  type FetchLike,
  type RawJob,
} from './types.ts';

interface GreenhouseJob {
  id?: number | string;
  title?: string;
  absolute_url?: string;
  first_published?: string;
  updated_at?: string;
  application_deadline?: string;
  location?: { name?: string };
  content?: string;
  company_name?: string;
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function dateOnly(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const candidate = value.slice(0, 10);
  return isValidDateString(candidate) ? candidate : undefined;
}

function validEndpoint(source: JobSource): string | null {
  if (!source.apiEndpoint) return null;
  try {
    const url = new URL(source.apiEndpoint);
    if (url.protocol !== 'https:') return null;
    if (url.hostname !== 'boards-api.greenhouse.io') return null;
    if (!/^\/v1\/boards\/[^/]+\/jobs\/?$/.test(url.pathname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function createGreenhouseCollector(source: JobSource): Collector {
  return {
    source,
    async collect(fetchFn?: FetchLike): Promise<CollectResult> {
      const started = Date.now();
      const fetchedAt = isoNow();
      const done = (result: Omit<CollectResult, 'sourceId' | 'fetchedAt' | 'durationMs' | 'status'> & { status?: number | null }): CollectResult => ({
        sourceId: source.id,
        fetchedAt,
        durationMs: Date.now() - started,
        status: result.status ?? null,
        ok: result.ok,
        jobs: result.jobs,
        ...(result.error ? { error: result.error } : {}),
      });

      if (source.sourceType !== 'greenhouse' || source.atsProvider !== 'greenhouse') {
        return done({ ok: false, jobs: [], error: 'source is not a Greenhouse board' });
      }
      const endpoint = validEndpoint(source);
      if (!endpoint) {
        return done({ ok: false, jobs: [], error: 'missing or invalid Greenhouse API endpoint' });
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
      try {
        const fetcher: FetchLike = fetchFn ?? ((url, init) => fetch(url, init) as never);
        const response = await fetcher(endpoint, {
          headers: { Accept: 'application/json', 'User-Agent': 'FIWFH-collector/1.0' },
          signal: controller.signal,
        });
        if (!response.ok) {
          return done({
            ok: false,
            status: response.status,
            jobs: [],
            error: `HTTP ${response.status}`,
          });
        }

        const payload = JSON.parse(await response.text()) as { jobs?: GreenhouseJob[] };
        if (!Array.isArray(payload.jobs)) {
          return done({ ok: false, status: response.status, jobs: [], error: 'response has no jobs array' });
        }

        const jobs: RawJob[] = [];
        for (const job of payload.jobs) {
          if (typeof job.id !== 'number' && typeof job.id !== 'string') continue;
          if (typeof job.title !== 'string' || !job.title.trim()) continue;
          if (typeof job.absolute_url !== 'string' || !job.absolute_url.startsWith('https://')) continue;
          jobs.push({
            sourceId: source.id,
            sourceType: source.sourceType,
            providerJobId: String(job.id),
            title: job.title.trim(),
            employerName:
              (typeof job.company_name === 'string' && job.company_name.trim()) ||
              source.employerName,
            ...(typeof job.location?.name === 'string' && job.location.name.trim()
              ? { location: job.location.name.trim() }
              : {}),
            absoluteUrl: job.absolute_url,
            ...(dateOnly(job.first_published) ? { publishedAt: dateOnly(job.first_published) } : {}),
            ...(dateOnly(job.application_deadline)
              ? { deadline: dateOnly(job.application_deadline) }
              : {}),
            ...(typeof job.content === 'string' && job.content.trim()
              ? { description: stripHtml(job.content).slice(0, 2000) }
              : {}),
            collectedAt: fetchedAt,
            raw: job as unknown as Record<string, unknown>,
          });
        }
        return done({ ok: true, status: response.status, jobs });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return done({ ok: false, jobs: [], error: message.slice(0, 300) });
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
