import type { BilingualText, EvidenceSet, ReviewPolicyId } from './evidence.ts';
import { deriveClaimSet, validateEvidenceSet } from './evidence.ts';
import { REVIEW_POLICIES } from './review-policies.ts';
import { OCCUPATIONS } from './occupations.ts';

export type ProfileStatus = 'verified' | 'partial' | 'needs-review' | 'unverified';

export interface EvidencedField<T> {
  value: T;
  evidence: EvidenceSet;
  policyId: ReviewPolicyId;
}

export interface ConversionMethod {
  from: { currency: string; period: string };
  to: { currency: string; period: string };
  rate: number;
  rateSourceUrl: string;
  rateDate: string;
  method: 'official-fx' | 'reviewed-estimate';
  reviewedBy: string;
  reviewedAt: string;
}

/**
 * One salary claim = one evidence set. Status and review dates are derived;
 * conflict.sources is never duplicated because conflicts use evidence IDs.
 */
export interface SalaryClaim {
  id: string;
  context?: BilingualText;
  currency: string; // ISO 4217
  period: 'hour' | 'day' | 'week' | 'month' | 'year' | 'piece' | 'not-stated';
  min?: number;
  max?: number;
  grossNet: 'gross' | 'net' | 'unknown';
  evidence: EvidenceSet;
  conversion?: ConversionMethod;
}

export interface CountryOccupation {
  occupationId: string;
  countryId: string;
  schemaVersion: 1;
  salaryClaims?: SalaryClaim[];
  qualifications?: EvidencedField<BilingualText>;
  experience?: EvidencedField<BilingualText>;
  language?: EvidencedField<{ code: string; level: string }[]>;
  licensing?: EvidencedField<BilingualText>;
  /** Plain FK to WorkRoute.id — route facts are never copied here. */
  workRouteId?: string;
  routeApplicability?: EvidencedField<BilingualText>;
  visaNote?: EvidencedField<BilingualText>;
  internationalApplicants?: EvidencedField<'open' | 'restricted' | 'unknown'>;
  sponsorship?: EvidencedField<'employer-assisted' | 'not-stated' | 'not-available'>;
  applicationProcess?: EvidencedField<BilingualText>;
  workEnvironment?: EvidencedField<BilingualText>;
}

function allFields(profile: CountryOccupation): EvidencedField<unknown>[] {
  const fields: EvidencedField<unknown>[] = [];
  for (const claim of profile.salaryClaims ?? []) {
    fields.push({ value: claim, evidence: claim.evidence, policyId: 'salary-claim' });
  }
  const optional: [EvidencedField<unknown> | undefined, ReviewPolicyId][] = [
    [profile.qualifications, 'qualification'],
    [profile.experience, 'qualification'],
    [profile.language, 'qualification'],
    [profile.licensing, 'licensing'],
    [profile.routeApplicability, 'visa-work-permit'],
    [profile.visaNote, 'visa-work-permit'],
    [profile.internationalApplicants, 'visa-work-permit'],
    [profile.sponsorship, 'visa-work-permit'],
    [profile.applicationProcess, 'visa-work-permit'],
    [profile.workEnvironment, 'qualification'],
  ];
  for (const [field, policyId] of optional) {
    if (field && field.value !== undefined) fields.push({ ...field, policyId });
  }
  return fields;
}

/**
 * The v3.2 decision table, implemented once. Absent optional fields are not
 * present fields: they render "Not stated" and never affect status.
 */
export function deriveProfileStatus(
  profile: CountryOccupation,
  identityEvidence: EvidenceSet,
  today: string,
): ProfileStatus {
  const identity = deriveClaimSet(
    identityEvidence,
    REVIEW_POLICIES['occupation-identity'],
    today,
  );
  if (identity === 'unverified') return 'unverified';
  if (identity === 'needs-review' || identity === 'conflict-unresolved') return 'needs-review';

  const fields = allFields(profile);
  if (fields.length === 0) return 'unverified';

  const states = fields.map((f) => deriveClaimSet(f.evidence, REVIEW_POLICIES[f.policyId], today));
  const publishable = states.filter((s) => s === 'verified' || s === 'corroborated').length;
  if (publishable === 0) return 'needs-review';
  if (publishable === states.length) return 'verified';
  return 'partial';
}

/** Human review gate: a profile with structural evidence errors is never publishable. */
export function profileHasInvalidEvidence(profile: CountryOccupation): boolean {
  return allFields(profile).some((f) => validateEvidenceSet(f.evidence).length > 0);
}

/**
 * Country-specific profiles. Starts empty. A profile is only created after a
 * human opens country-specific sources; no data is inherited from another
 * country, from a WorkRoute, or from a route category.
 */
export const COUNTRY_OCCUPATIONS: CountryOccupation[] = [
  {
    occupationId: 'baker',
    countryId: 'germany',
    schemaVersion: 1,
    workRouteId: 'germany-ausbildung',
    routeApplicability: {
      value: {
        bn: 'জার্মানিতে বেকার (Bäcker/in) একটি নামকৃত Ausbildung পেশা। ২০২৭ সালের একটি নিয়োগকর্তার বিজ্ঞপ্তিতে Hauptschulabschluss চাওয়া হয়েছে। এটি একটি নির্দিষ্ট বিজ্ঞপ্তির তথ্য, সব নিয়োগকর্তার জন্য সাধারণ নয়।',
        en: 'Baker (Bäcker/in) is a named Ausbildung occupation in Germany. One 2027 employer posting requested Hauptschulabschluss; this is evidence from that posting, not a universal German rule.',
      },
      policyId: 'visa-work-permit',
      evidence: {
        refs: [
          {
            id: 'ba-baecker-2027',
            quote: 'Ausbildungsberuf Bäcker/in; Benötigter Schulabschluss Hauptschulabschluss',
            url: 'https://www.arbeitsagentur.de/jobsuche/jobdetail/10000-1207342213-S',
            type: 'government',
            accessedAt: '2026-11-19',
            quality: 'primary',
            covers: 'Germany-specific baker route applicability from a named Federal Employment Agency posting.',
          },
        ],
      },
    },
  },
];

export function getCountryOccupation(
  countryId: string,
  occupationId: string,
): CountryOccupation | undefined {
  return COUNTRY_OCCUPATIONS.find(
    (p) => p.countryId === countryId && p.occupationId === occupationId,
  );
}

/** Profiles publishable at build time, optionally scoped to one occupation/country. */
export function publishableProfiles(
  today: string,
  scope: { countryId?: string; occupationId?: string } = {},
): CountryOccupation[] {
  return COUNTRY_OCCUPATIONS.filter((p) => {
    if (scope.countryId && p.countryId !== scope.countryId) return false;
    if (scope.occupationId && p.occupationId !== scope.occupationId) return false;
    const identity = OCCUPATIONS.find((o) => o.id === p.occupationId)?.identity;
    if (!identity) return false;
    const status = deriveProfileStatus(p, identity, today);
    return status === 'verified' || status === 'partial';
  });
}
