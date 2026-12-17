/**
 * Conservative duplicate detection.
 *
 * Strong identifiers win. Text fallback is deliberately strict: it never
 * merges vacancies that merely share a job title.
 */
import type { NormalizedJob } from './normalize.ts';

export interface ExistingJobSummary {
  id: string;
  sourceId?: string;
  applicationUrl?: string;
  employerName: string;
  titleEn: string;
  country: string;
  city?: string;
  deadline?: string;
  lifecycleState?: string;
  providerRefs?: string[];
}

export type DuplicateMatch = {
  job: ExistingJobSummary;
  reason: 'provider-id' | 'application-url' | 'employer-title-location' | 'possible';
  confident: boolean;
};

export function canonicalUrl(value: string): string {
  try {
    const url = new URL(value);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    return `${url.protocol}//${url.hostname.toLowerCase()}${path}`;
  } catch {
    return value.trim().toLowerCase();
  }
}

export function normalizedText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function findDuplicate(
  candidate: NormalizedJob,
  existing: ExistingJobSummary[],
): DuplicateMatch | undefined {
  const providerRef = `${candidate.sourceId}:${candidate.providerJobId}`;
  const byProvider = existing.find((job) => job.providerRefs?.includes(providerRef));
  if (byProvider) return { job: byProvider, reason: 'provider-id', confident: true };

  const wantedUrl = canonicalUrl(candidate.applicationUrl);
  const byUrl = existing.find(
    (job) => job.applicationUrl && canonicalUrl(job.applicationUrl) === wantedUrl,
  );
  if (byUrl) return { job: byUrl, reason: 'application-url', confident: true };

  const employer = normalizedText(candidate.employerName);
  const title = normalizedText(candidate.title.en);
  const country = candidate.country;
  const city = normalizedText(candidate.city ?? '');

  const loose = existing.filter(
    (job) =>
      job.country === country &&
      normalizedText(job.employerName) === employer &&
      normalizedText(job.titleEn) === title,
  );
  if (!loose.length) return undefined;

  const exact = loose.find((job) => normalizedText(job.city ?? '') === city);
  if (exact && city) {
    return { job: exact, reason: 'employer-title-location', confident: true };
  }
  return { job: loose[0]!, reason: 'possible', confident: false };
}
