import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveClaimSet,
  validateEvidenceSet,
  lastCheckedAt,
} from '../src/data/evidence.ts';
import { REVIEW_POLICIES } from '../src/data/review-policies.ts';
import {
  deriveProfileStatus,
  profileHasInvalidEvidence,
  COUNTRY_OCCUPATIONS,
  publishableProfiles,
} from '../src/data/country-occupations.ts';
import { OCCUPATIONS, publishableOccupations } from '../src/data/occupations.ts';
import { SUBSECTORS } from '../src/data/subsectors.ts';

const TODAY = '2026-11-19';
const ref = (id, overrides = {}) => ({
  id,
  quote: '"short verbatim extract"',
  url: 'https://example.org/original-source',
  type: 'government',
  accessedAt: '2026-11-18',
  quality: 'primary',
  covers: 'the exact claim under test',
  ...overrides,
});
const set = (refs, conflict) => ({ refs, ...(conflict ? { conflict } : {}) });
const policy = REVIEW_POLICIES['salary-claim'];
const primaryIdentity = set([ref('identity')]);

test('evidence validation rejects missing dates, duplicates and unknown conflict ids', () => {
  assert.deepEqual(validateEvidenceSet(set([ref('a')])), []);
  assert.ok(
    validateEvidenceSet(set([ref('a'), ref('a')])).some((e) => e.includes('duplicate')),
  );
  assert.ok(
    validateEvidenceSet(set([ref('a', { accessedAt: '' })])).some((e) => e.includes('invalid')),
  );
  assert.ok(
    validateEvidenceSet(set([ref('a')], { refIds: ['b'], resolution: 'pending' })).some((e) =>
      e.includes('unknown'),
    ),
  );
});

test('claim status is deterministic and never verifies weak-only or undated evidence', () => {
  assert.equal(deriveClaimSet(set([]), policy, TODAY), 'unverified');
  assert.equal(
    deriveClaimSet(set([ref('w', { quality: 'weak' })]), policy, TODAY),
    'unverified',
  );
  assert.equal(
    deriveClaimSet(set([ref('a', { accessedAt: '' })]), policy, TODAY),
    'unverified',
  );
  assert.equal(deriveClaimSet(set([ref('a')]), policy, TODAY), 'verified');
  assert.equal(
    deriveClaimSet(
      set([ref('a', { quality: 'corroborated' }), ref('b', { quality: 'corroborated' })]),
      policy,
      TODAY,
    ),
    'corroborated',
  );
});

test('conflicts and overdue review demote instead of silently verifying', () => {
  assert.equal(
    deriveClaimSet(
      set([ref('a'), ref('b')], { refIds: ['a', 'b'], resolution: 'pending' }),
      policy,
      TODAY,
    ),
    'conflict-unresolved',
  );
  assert.equal(
    deriveClaimSet(set([ref('a')], { refIds: ['a'], resolution: 'owner-decided', acceptedRefIds: ['a'] }), policy, TODAY),
    'verified',
  );
  assert.equal(
    deriveClaimSet(set([ref('a')]), REVIEW_POLICIES['job-vacancy'], '2026-12-05'),
    'needs-review',
  );
  // A null interval never invents an expiry.
  assert.equal(deriveClaimSet(set([ref('a')]), policy, '2027-12-05'), 'verified');
});

test('lastCheckedAt is undefined when no valid date exists', () => {
  assert.equal(lastCheckedAt(set([ref('a', { accessedAt: 'bad' })])), undefined);
  assert.equal(lastCheckedAt(set([ref('a')])), '2026-11-18');
});

const field = (evidence, policyId = 'salary-claim') => ({ value: 'x', evidence, policyId });
const baseProfile = (fields = {}) => ({
  occupationId: 'baker',
  countryId: 'germany',
  schemaVersion: 1,
  ...fields,
});

test('profile status matches the Blueprint v3.2 decision table', () => {
  const cases = [
    { name: 'unverified identity', identity: set([]), fields: {}, expected: 'unverified' },
    {
      name: 'conflicted identity',
      identity: set([ref('i')], { refIds: ['i'], resolution: 'pending' }),
      fields: { qualifications: field(set([ref('q')]), 'qualification') },
      expected: 'needs-review',
    },
    { name: 'no fields', identity: primaryIdentity, fields: {}, expected: 'unverified' },
    {
      name: 'one verified field only — absence of optional fields is not a failure',
      identity: primaryIdentity,
      fields: { qualifications: field(set([ref('q')]), 'qualification') },
      expected: 'verified',
    },
    {
      name: 'publishable plus problematic field',
      identity: primaryIdentity,
      fields: {
        qualifications: field(set([ref('q')]), 'qualification'),
        licensing: field(set([ref('w', { quality: 'weak' })]), 'licensing'),
      },
      expected: 'partial',
    },
    {
      name: 'no publishable fields but present problematic ones',
      identity: primaryIdentity,
      fields: { licensing: field(set([ref('w', { quality: 'weak' })]), 'licensing') },
      expected: 'needs-review',
    },
  ];
  for (const c of cases) {
    assert.equal(
      deriveProfileStatus(baseProfile(c.fields), c.identity, TODAY),
      c.expected,
      c.name,
    );
  }
});

test('the Baker pilot is evidence-backed, and sample facts stay unpublished', () => {
  assert.equal(SUBSECTORS.length, 0);
  assert.equal(OCCUPATIONS.length, 1);
  assert.equal(OCCUPATIONS[0].id, 'baker');
  assert.equal(OCCUPATIONS[0].related.length, 0);
  assert.equal(OCCUPATIONS[0].overview, undefined);
  assert.ok(publishableOccupations(TODAY).some((o) => o.id === 'baker'));

  assert.equal(COUNTRY_OCCUPATIONS.length, 1);
  const profile = COUNTRY_OCCUPATIONS[0];
  assert.equal(profile.countryId, 'germany');
  assert.equal(profile.workRouteId, 'germany-ausbildung');
  assert.equal(profile.salaryClaims, undefined);
  assert.equal(profile.qualifications, undefined);
  assert.equal(profile.language, undefined);
  assert.equal(profile.licensing, undefined);
  assert.equal(
    deriveProfileStatus(profile, OCCUPATIONS[0].identity, TODAY),
    'verified',
  );
  assert.deepEqual(
    publishableProfiles(TODAY, { occupationId: 'baker' }).map((p) => p.countryId),
    ['germany'],
  );
});

test('structurally invalid evidence blocks publication', () => {
  const bad = baseProfile({
    qualifications: field(set([ref('q', { accessedAt: '' })]), 'qualification'),
  });
  assert.equal(profileHasInvalidEvidence(bad), true);
});
