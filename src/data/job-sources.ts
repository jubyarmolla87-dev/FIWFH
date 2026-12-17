/**
 * Monitored job sources.
 *
 * This registry is deliberately small and human-curated. A source is not a
 * licence to publish: trust level, review requirement and publication are
 * separate concerns. Never add an endpoint here without opening it first and
 * recording what was verified and when.
 */

export type SourceType =
  | 'greenhouse'
  | 'lever'
  | 'ashby'
  | 'employer-careers'
  | 'rss'
  | 'other';

export type TrustLevel = 'trusted' | 'new';

export type CollectionMethod =
  | 'public-api'
  | 'public-feed'
  | 'permitted-page'
  | 'manual';

export type CollectionResult = 'success' | 'failed' | 'partial' | 'not-run';

export interface JobSource {
  /** Stable id used in reports and for deduplication. */
  id: string;
  /** Country id from src/data/countries.ts, set by a human reviewer. */
  country: string;
  employerName: string;
  /** Human-facing official careers page, not necessarily the API. */
  sourceUrl: string;
  sourceType: SourceType;
  atsProvider?: 'greenhouse' | 'lever' | 'ashby';
  /** Verified public API/feed endpoint. Never guessed. */
  apiEndpoint?: string;
  collectionMethod: CollectionMethod;
  enabled: boolean;
  trustLevel: TrustLevel;
  reviewRequired: boolean;
  lastSuccessfulFetch?: string;
  lastFailedFetch?: string;
  lastResult?: CollectionResult;
  /** Date the source capability was actually opened and checked. */
  capabilityVerifiedAt?: string;
  notes?: string;
}

/**
 * Verified 2026-11-20: GET https://boards-api.greenhouse.io/v1/boards/{token}/jobs
 * returned 200 application/json with a `jobs` array (585 records for this
 * board) containing id, title, absolute_url, updated_at, first_published and
 * location. The endpoint is public and documented by Greenhouse.
 *
 * This source starts as `new` / reviewRequired, so collection may run in
 * dry-run mode but nothing can be auto-published from it.
 */
export const JOB_SOURCES: JobSource[] = [
  {
    id: 'greenhouse-langan',
    country: 'panama',
    employerName: 'Langan Engineering & Environmental Services',
    sourceUrl:
      'https://job-boards.greenhouse.io/langanengineeringandenvironmentalservicesllc',
    sourceType: 'greenhouse',
    atsProvider: 'greenhouse',
    apiEndpoint:
      'https://boards-api.greenhouse.io/v1/boards/langanengineeringandenvironmentalservicesllc/jobs',
    collectionMethod: 'public-api',
    enabled: true,
    trustLevel: 'new',
    reviewRequired: true,
    capabilityVerifiedAt: '2026-11-20',
    lastResult: 'not-run',
    notes:
      'Public Greenhouse board API verified 2026-11-20. Country is taken from the existing published job record, not inferred from the API. New source: review required before publication.',
  },
];

export function getJobSource(id: string): JobSource | undefined {
  return JOB_SOURCES.find((s) => s.id === id);
}

export function enabledJobSources(): JobSource[] {
  return JOB_SOURCES.filter((s) => s.enabled);
}
