/**
 * Read-only inventory of the existing published job sources.
 *
 * It classifies hosts for planning purposes. It does not re-open URLs, does not
 * change any record, and does not treat a host classification as verification.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { JOB_SOURCES } from '../../data/job-sources.ts';
import type { ExistingJobSummary } from './dedupe.ts';

export type SourceCategory =
  | 'greenhouse'
  | 'lever'
  | 'ashby'
  | 'workday'
  | 'smartrecruiters'
  | 'government'
  | 'employer-careers'
  | 'listing-or-platform'
  | 'other'
  | 'unknown';

export interface InventoryRecord {
  file: string;
  demo: boolean;
  realPublished: boolean;
  applicationHost: string;
  sourceHosts: string[];
  category: SourceCategory;
  possibleConnector?: 'greenhouse';
  reviewNote: string;
}

const GOVERNMENT_HOSTS = [
  'jobbank.gc.ca',
  'arbeitsagentur.de',
  'jobs.nhs.uk',
  'mycareersfuture.gov.sg',
  'work24.go.kr',
  'iskur.gov.tr',
  'hkma.gov.hk',
  'usajobs.gov',
];
const LISTING_HOSTS = [
  'praceaz.cz',
  'net-empregos.com',
  'andaluciaorienta.net',
  'raditi.eu',
  'findjobs.ge',
  'miningjobboard.com',
  'career-maldives.com',
  'myjob.mu',
  'adecco.com',
  'work.net.za',
  'talentapply.io',
  'echinacities.com',
];
const EMPLOYER_HOSTS = [
  'clubmedjobs.com',
  'millenniumhotelscareers.com',
];

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '(invalid)';
  }
}

function endsWithAny(host: string, list: string[]): boolean {
  return list.some((value) => host === value || host.endsWith(`.${value}`));
}

export function classifyHost(host: string): {
  category: SourceCategory;
  possibleConnector?: 'greenhouse';
  reviewNote: string;
} {
  if (host === 'job-boards.greenhouse.io' || host === 'boards-api.greenhouse.io') {
    return {
      category: 'greenhouse',
      possibleConnector: 'greenhouse',
      reviewNote: 'Public Greenhouse board API can be connected after source review.',
    };
  }
  if (endsWithAny(host, ['jobs.lever.co', 'api.lever.co'])) {
    return { category: 'lever', reviewNote: 'Lever adapter not implemented; endpoint format not verified.' };
  }
  if (endsWithAny(host, ['jobs.ashbyhq.com', 'api.ashbyhq.com'])) {
    return { category: 'ashby', reviewNote: 'Ashby adapter not implemented; endpoint format not verified.' };
  }
  if (host.includes('myworkdayjobs.com')) {
    return { category: 'workday', reviewNote: 'Workday feeds vary by tenant; manual review required.' };
  }
  if (host.includes('smartrecruiters.com')) {
    return { category: 'smartrecruiters', reviewNote: 'Public API format not verified for this board.' };
  }
  if (host.includes('oraclecloud.com')) {
    return { category: 'other', reviewNote: 'Oracle careers endpoint not verified.' };
  }
  if (endsWithAny(host, GOVERNMENT_HOSTS)) {
    return { category: 'government', reviewNote: 'Government/public portal; connector availability must be checked per portal.' };
  }
  if (endsWithAny(host, EMPLOYER_HOSTS)) {
    return { category: 'employer-careers', reviewNote: 'Employer careers host; public API/feed not verified.' };
  }
  if (endsWithAny(host, LISTING_HOSTS)) {
    return { category: 'listing-or-platform', reviewNote: 'Aggregator or listing page; do not present as a direct employer source.' };
  }
  return { category: 'unknown', reviewNote: 'Manual review required.' };
}

function frontmatter(text: string): string {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1]! : '';
}

/** Reads the `en` line inside a `{bn,en}` YAML block such as `title:` or `city:`. */
function localizedEn(fm: string, key: string): string {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = fm.match(new RegExp(`^${escaped}:[^\\n]*\\n((?:[ \\t]+[^\\n]*\\n?)+)`, 'm'))?.[1] ?? '';
  for (const line of block.split(/\r?\n/)) {
    const value = line.match(/^[ \t]+en:[ \t]*"?([^"\r\n]+)"?/)?.[1];
    if (value) return value.trim();
  }
  return '';
}

/** Existing published real jobs, summarized for duplicate/lifecycle evaluation. */
export async function existingJobSummaries(jobsDir: string): Promise<ExistingJobSummary[]> {
  const files = (await readdir(jobsDir)).filter((f) => f.endsWith('.md'));
  const out: ExistingJobSummary[] = [];
  for (const file of files) {
    const fm = frontmatter(await readFile(path.join(jobsDir, file), 'utf8'));
    const demo = /^demo:\s*true\s*$/m.test(fm);
    const published = /^status:\s*published\s*$/m.test(fm);
    if (demo || !published) continue;
    const applicationUrl = (fm.match(/^applicationUrl:\s*"?([^"\s]+)"?/m) ?? [])[1] ?? '';
    const titleEn = localizedEn(fm, 'title');
    const cityEn = localizedEn(fm, 'city') || undefined;
    const employerName =
      (fm.match(/^employerName:\s*"?([^"\r\n]+)"?/m) ?? [])[1] ?? '';
    const country = (fm.match(/^country:\s*(\S+)/m) ?? [])[1] ?? '';
    const deadline = (fm.match(/^deadline:\s*"?(\d{4}-\d{2}-\d{2})"?/m) ?? [])[1] ?? undefined;
    if (!titleEn || !employerName || !country) continue;

    const matchedSource = JOB_SOURCES.find(
      (source) => applicationUrl && applicationUrl.startsWith(source.sourceUrl),
    );
    const greenhouseId = applicationUrl.match(/\/jobs\/(\d+)/)?.[1];
    out.push({
      id: file.replace(/\.md$/, ''),
      ...(matchedSource ? { sourceId: matchedSource.id } : {}),
      ...(applicationUrl ? { applicationUrl } : {}),
      employerName,
      titleEn,
      country,
      ...(cityEn ? { city: cityEn } : {}),
      ...(deadline ? { deadline } : {}),
      ...(matchedSource && greenhouseId
        ? { providerRefs: [`${matchedSource.id}:${greenhouseId}`] }
        : {}),
    });
  }
  return out;
}

export async function inventoryJobSources(jobsDir: string): Promise<{
  totalFiles: number;
  realPublished: number;
  demos: number;
  records: InventoryRecord[];
  byCategory: Record<string, number>;
}> {
  const files = (await readdir(jobsDir)).filter((f) => f.endsWith('.md'));
  const records: InventoryRecord[] = [];
  const byCategory: Record<string, number> = {};

  for (const file of files) {
    const fm = frontmatter(await readFile(path.join(jobsDir, file), 'utf8'));
    const demo = /^demo:\s*true\s*$/m.test(fm);
    const published = /^status:\s*published\s*$/m.test(fm);
    const applicationUrl =
      (fm.match(/^applicationUrl:\s*"?([^"\s]+)"?/m) ?? [])[1] ?? '';
    const sourceUrls = [...fm.matchAll(/^\s+url:\s*"?([^"\s]+)"?\s*$/gm)].map((m) => m[1]!);
    const applicationHost = applicationUrl ? hostOf(applicationUrl) : '(none)';
    const sourceHosts = [...new Set(sourceUrls.map(hostOf))];
    const classification = classifyHost(applicationHost);
    const realPublished = !demo && published;

    records.push({
      file,
      demo,
      realPublished,
      applicationHost,
      sourceHosts,
      category: classification.category,
      ...(classification.possibleConnector ? { possibleConnector: classification.possibleConnector } : {}),
      reviewNote: classification.reviewNote,
    });
    if (realPublished) {
      byCategory[classification.category] = (byCategory[classification.category] ?? 0) + 1;
    }
  }

  return {
    totalFiles: files.length,
    realPublished: records.filter((r) => r.realPublished).length,
    demos: records.filter((r) => r.demo).length,
    records,
    byCategory,
  };
}
