/**
 * Evidence primitives (Blueprint v3.2).
 *
 * Every factual claim is backed by an EvidenceSet. Evidence is stored once;
 * conflicts reference existing IDs rather than copying evidence objects.
 * Verification results are derived, never stored, so they cannot drift.
 */

export interface BilingualText {
  bn: string;
  en: string;
}

export type SourceQuality = 'primary' | 'corroborated' | 'weak';

export interface EvidenceRef {
  /** Unique within its EvidenceSet. */
  id: string;
  /** Short verbatim extract from the source. */
  quote: string;
  /** Original source URL (https). */
  url: string;
  type: 'employer' | 'government' | 'recognized-platform' | 'aggregator';
  /** YYYY-MM-DD when the source was opened. Required. */
  accessedAt: string;
  quality: SourceQuality;
  /** Which exact claim this reference supports. */
  covers: string;
}

export interface EvidenceConflict {
  /** IDs from EvidenceSet.refs — no duplicated evidence objects. */
  refIds: string[];
  resolution: 'pending' | 'owner-decided' | 'range-presented';
  /** Only used when resolution is owner-decided. */
  acceptedRefIds?: string[];
  note?: BilingualText;
}

export interface EvidenceSet {
  refs: EvidenceRef[];
  conflict?: EvidenceConflict;
}

export type ClaimStatus =
  | 'verified'
  | 'corroborated'
  | 'conflict-unresolved'
  | 'needs-review'
  | 'unverified';

export type ReviewPolicyId =
  | 'job-vacancy'
  | 'salary-claim'
  | 'visa-work-permit'
  | 'licensing'
  | 'qualification'
  | 'occupation-identity';

export interface ReviewPolicy {
  id: ReviewPolicyId;
  /** null = no automatic expiry; a written basis is still mandatory. */
  intervalDays: number | null;
  basis: string;
  intervalSource?: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = new Set(['employer', 'government', 'recognized-platform', 'aggregator']);
const QUALITIES = new Set(['primary', 'corroborated', 'weak']);

export function isValidEvidenceRef(value: unknown): value is EvidenceRef {
  if (!value || typeof value !== 'object') return false;
  const ref = value as Partial<EvidenceRef>;
  return (
    typeof ref.id === 'string' &&
    ref.id.length > 0 &&
    typeof ref.quote === 'string' &&
    ref.quote.trim().length > 0 &&
    typeof ref.url === 'string' &&
    /^https:\/\//.test(ref.url) &&
    typeof ref.accessedAt === 'string' &&
    DATE_RE.test(ref.accessedAt) &&
    typeof ref.type === 'string' &&
    TYPES.has(ref.type) &&
    typeof ref.quality === 'string' &&
    QUALITIES.has(ref.quality) &&
    typeof ref.covers === 'string' &&
    ref.covers.trim().length > 0
  );
}

/** Structural validation. Any error means the evidence cannot verify a claim. */
export function validateEvidenceSet(set: EvidenceSet): string[] {
  const errors: string[] = [];
  if (!set || !Array.isArray(set.refs)) return ['EvidenceSet.refs must be an array'];
  const ids = new Set<string>();
  for (const ref of set.refs) {
    if (!isValidEvidenceRef(ref)) {
      errors.push(`invalid evidence reference: ${(ref as { id?: string } | null)?.id ?? 'unknown'}`);
      continue;
    }
    if (ids.has(ref.id)) errors.push(`duplicate evidence id: ${ref.id}`);
    ids.add(ref.id);
  }
  if (set.conflict) {
    const linked = [...set.conflict.refIds, ...(set.conflict.acceptedRefIds ?? [])];
    for (const id of linked) {
      if (!ids.has(id)) errors.push(`conflict references unknown evidence id: ${id}`);
    }
  }
  return errors;
}

function daysAfter(date: string, later: string): number {
  const a = Date.parse(`${date}T00:00:00Z`);
  const b = Date.parse(`${later}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.NEGATIVE_INFINITY;
  return (a - b) / 86_400_000;
}

/**
 * Deterministic claim status. Precedence is fixed and must not be reordered:
 * invalid -> conflict -> overdue -> accepted refs -> authority.
 */
export function deriveClaimSet(
  evidence: EvidenceSet,
  policy: ReviewPolicy,
  today: string,
): ClaimStatus {
  if (validateEvidenceSet(evidence).length > 0) return 'unverified';
  if (evidence.refs.length === 0) return 'unverified';

  if (evidence.conflict?.resolution === 'pending') return 'conflict-unresolved';

  const chosen =
    evidence.conflict?.resolution === 'owner-decided'
      ? evidence.refs.filter((r) => (evidence.conflict?.acceptedRefIds ?? []).includes(r.id))
      : evidence.refs;
  if (chosen.length === 0) return 'unverified';

  if (policy.intervalDays !== null) {
    const latest = chosen.map((r) => r.accessedAt).sort().at(-1)!;
    if (daysAfter(today, latest) > policy.intervalDays) return 'needs-review';
  }

  if (chosen.some((r) => r.quality === 'primary')) return 'verified';
  if (chosen.filter((r) => r.quality !== 'weak').length >= 2) return 'corroborated';
  return 'unverified';
}

/** The latest valid access date, or undefined when no valid evidence exists. */
export function lastCheckedAt(evidence: EvidenceSet): string | undefined {
  if (validateEvidenceSet(evidence).length > 0) return undefined;
  return evidence.refs.map((r) => r.accessedAt).sort().at(-1);
}
