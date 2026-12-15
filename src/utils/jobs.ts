import type { JobData } from '../content.config';
import { REVIEW_INTERVAL_DAYS } from './policy.ts';
import { addDays, dateInZone, daysBetween, isDeadlinePassed } from './dates.ts';

export interface JobRecord {
  /** Content collection id (the markdown filename without extension). */
  id: string;
  data: JobData;
}

export interface EligibilityOptions {
  /** When false, demo fixtures are excluded from every public surface. */
  demoMode: boolean;
  /** Today as YYYY-MM-DD in the operational timezone. */
  today: string;
}

/** The date by which this listing must be re-checked. */
export function reviewDueDate(data: JobData): string {
  return data.reviewDueAt ?? addDays(data.lastVerifiedAt, REVIEW_INTERVAL_DAYS);
}

/** Deadline passed (or, for undated listings, the review window passed). */
export function isExpired(data: JobData, today: string): boolean {
  if (data.deadline) {
    return daysBetween(today, data.deadline) < 0;
  }
  return daysBetween(today, reviewDueDate(data)) < 0;
}

/** Listing is still within its verification window. */
export function needsReview(data: JobData, today: string): boolean {
  if (isExpired(data, today)) return false;
  return daysBetween(today, reviewDueDate(data)) < 0;
}

/**
 * A record may appear in public listings only when every rule passes.
 * This is the single source of truth for "is this job public?".
 */
export function isPubliclyEligible(data: JobData, opts: EligibilityOptions): boolean {
  if (data.status !== 'published') return false;
  if (!data.ownerApproved) return false;
  if (data.verification === 'C') return false;
  if (data.demo && !opts.demoMode) return false;
  if (!data.applicationUrl && !data.demo) return false;
  if (isExpired(data, opts.today)) return false;
  if (needsReview(data, opts.today)) return false;
  return true;
}

export type JobStatus = 'active' | 'expired' | 'closed' | 'verification-required';

/**
 * Human-readable status derived from the same facts that gate public display.
 * No job stores its own status: it cannot drift from `isPubliclyEligible()`.
 */
export function jobStatus(data: JobData, opts: EligibilityOptions): JobStatus {
  if (data.closedAt) return 'closed';
  if (
    data.status !== 'published' ||
    !data.ownerApproved ||
    data.verification === 'C' ||
    (data.demo && !opts.demoMode) ||
    (!data.applicationUrl && !data.demo)
  ) {
    return 'verification-required';
  }
  if (data.deadline && isExpired(data, opts.today)) return 'expired';
  // Without a deadline, `isExpired` really means "review window passed".
  if (isExpired(data, opts.today) || needsReview(data, opts.today)) {
    return 'verification-required';
  }
  return 'active';
}

/** Filter a raw collection down to publicly eligible records. */
export function publicJobs(records: JobRecord[], opts: EligibilityOptions): JobRecord[] {
  return records.filter((r) => isPubliclyEligible(r.data, opts));
}

/** Newest activity first: last updated (or published) date, newest first.
 *  Within the same date, soonest deadline first (never alphabetical). */
export function sortByNewest(records: JobRecord[]): JobRecord[] {
  const activity = (r: JobRecord) => r.data.lastUpdatedAt ?? r.data.publishedAt;
  return [...records].sort((a, b) => {
    const aa = activity(a);
    const ba = activity(b);
    if (aa !== ba) return ba.localeCompare(aa);
    if (a.data.publishedAt !== b.data.publishedAt) return b.data.publishedAt.localeCompare(a.data.publishedAt);
    const ad = a.data.deadline ?? '9999-12-31';
    const bd = b.data.deadline ?? '9999-12-31';
    if (ad !== bd) return ad.localeCompare(bd);
    return a.data.title.en.localeCompare(b.data.title.en);
  });
}

/** Soonest closing first; listings without a deadline go last. */
export function sortByDeadline(records: JobRecord[]): JobRecord[] {
  return [...records].sort((a, b) => {
    const ad = a.data.deadline ?? '9999-12-31';
    const bd = b.data.deadline ?? '9999-12-31';
    return ad.localeCompare(bd);
  });
}

/** Most recent editorial change across the whole site. */
export function latestUpdateDate(records: JobRecord[]): string | undefined {
  return records
    .map((r) => r.data.lastUpdatedAt ?? r.data.publishedAt)
    .sort()
    .at(-1);
}

export { dateInZone, isDeadlinePassed };
