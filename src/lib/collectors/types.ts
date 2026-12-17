import type { JobSource } from '../../data/job-sources.ts';

/** Minimal fetch shape so tests can inject a deterministic response. */
export type FetchLike = (
  url: string,
  init?: RequestInit,
) => Promise<{ ok: boolean; status: number; headers: Headers; text(): Promise<string> }>;

/** One job as delivered by a source, before FIWFH normalization. */
export interface RawJob {
  sourceId: string;
  sourceType: JobSource['sourceType'];
  providerJobId: string;
  title: string;
  employerName: string;
  location?: string;
  absoluteUrl: string;
  publishedAt?: string;
  deadline?: string;
  description?: string;
  /** Free text from the source; never parsed into a salary claim. */
  salaryText?: string;
  collectedAt: string;
  raw: Record<string, unknown>;
}

export interface CollectResult {
  sourceId: string;
  ok: boolean;
  status: number | null;
  jobs: RawJob[];
  error?: string;
  fetchedAt: string;
  durationMs: number;
}

export interface Collector {
  source: JobSource;
  collect(fetchFn?: FetchLike): Promise<CollectResult>;
}

export const DEFAULT_TIMEOUT_MS = 12_000;

export function isoNow(now: Date = new Date()): string {
  return now.toISOString();
}
