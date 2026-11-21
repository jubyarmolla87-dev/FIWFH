import type { ReviewPolicy, ReviewPolicyId } from './evidence.ts';

/**
 * Review cadences. Only the job-vacancy policy has a documented interval in the
 * repository (src/utils/policy.ts, REVIEW_INTERVAL_DAYS = 7). All other
 * intervals stay null until the owner supplies a written, documented basis.
 * Null means no automatic expiry — a conflict or an owner flag still demotes a
 * claim, but a missing interval must never be invented as proof of freshness.
 */
export const REVIEW_POLICIES: Record<ReviewPolicyId, ReviewPolicy> = {
  'job-vacancy': {
    id: 'job-vacancy',
    intervalDays: 7,
    basis: 'Existing documented policy: src/utils/policy.ts REVIEW_INTERVAL_DAYS = 7.',
  },
  'salary-claim': {
    id: 'salary-claim',
    intervalDays: null,
    basis: 'No documented cadence in the repository. Wages change with collective agreements and statutory minima; the owner must supply a sourced interval before one is set.',
  },
  'visa-work-permit': {
    id: 'visa-work-permit',
    intervalDays: null,
    basis: 'Official portals change without a published schedule. Users are directed to the official source; no interval is asserted.',
  },
  licensing: {
    id: 'licensing',
    intervalDays: null,
    basis: 'Regulator-dependent. No documented cadence in the repository.',
  },
  qualification: {
    id: 'qualification',
    intervalDays: null,
    basis: 'Relatively stable but source-specific. No documented cadence in the repository.',
  },
  'occupation-identity': {
    id: 'occupation-identity',
    intervalDays: null,
    basis: 'Stable identity; re-check on source change or owner review only.',
  },
};
