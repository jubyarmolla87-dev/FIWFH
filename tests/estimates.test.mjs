/**
 * Sibling-derived typical values: salary estimates and typical
 * education/experience for jobs that do not state their own. Every estimate
 * must be computed only from evidenced published siblings and always be
 * labelled আনুমানিক/Estimated or সাধারণত/Usually.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildJobEstimates,
  salaryEstimateText,
  typicalEducationText,
  typicalExperienceText,
} from '../src/utils/estimates.ts';

const rec = (id, overrides = {}) => ({
  id,
  data: {
    status: 'published',
    verification: 'A',
    demo: false,
    ownerApproved: true,
    title: { en: 'Welder', bn: 'ওয়েল্ডার' },
    country: 'canada',
    sector: 'welding',
    jobType: 'full-time',
    employerName: 'Example Co',
    salaryPeriod: 'hour',
    publishedAt: '2026-12-01',
    lastVerifiedAt: '2026-12-01',
    ...overrides,
  },
});

const evidenced = (id, salaryMin, salaryMax, extra = {}) =>
  rec(id, { salaryMin, salaryMax, currency: 'CAD', salaryEvidence: 'CAD hourly wage stated', ...extra });

test('salary estimate comes from same country+sector evidenced siblings, labelled', () => {
  const pool = [
    evidenced('a', 20, 25),
    evidenced('b', 22, 30),
    evidenced('c', 18, 24),
    rec('target', {}),
  ];
  const estimates = buildJobEstimates(pool);
  const text = salaryEstimateText(pool[3], estimates, 'bn');
  assert.equal(text, 'আনুমানিক: ১৮–৩০ CAD/ঘণ্টা (সোর্সে নির্দিষ্ট নেই)');
  const en = salaryEstimateText(pool[3], estimates, 'en');
  assert.equal(en, 'Estimated: 18–30 CAD per hour (not specified in this job)');
});

test('salary estimate prefers reviewed BDT estimates when ≥3 siblings carry them', () => {
  const pool = [
    evidenced('a', 20, 25, { bdtEstimate: 300000 }),
    evidenced('b', 22, 30, { bdtEstimate: 360000 }),
    evidenced('c', 18, 24, { bdtEstimate: 270000 }),
    rec('target', {}),
  ];
  const estimates = buildJobEstimates(pool);
  assert.equal(salaryEstimateText(pool[3], estimates, 'bn'), 'আনুমানিক: ৳২৭০,০০০–৩৬০,০০০ (সোর্সে নির্দিষ্ট নেই)');
});

test('no estimate is invented below three evidenced siblings', () => {
  const pool = [evidenced('a', 20, 25), evidenced('b', 22, 30), rec('target', {})];
  const estimates = buildJobEstimates(pool);
  assert.equal(salaryEstimateText(pool[2], estimates, 'bn'), null);
  // Unevidenced salaries never enter the pool.
  const pool2 = [
    rec('a', { salaryMin: 20, salaryMax: 25, currency: 'CAD' }),
    rec('b', { salaryMin: 22, salaryMax: 30, currency: 'CAD' }),
    rec('c', { salaryMin: 18, salaryMax: 24, currency: 'CAD' }),
    rec('target', {}),
  ];
  assert.equal(salaryEstimateText(pool2[3], buildJobEstimates(pool2), 'en'), null);
});

test('typical education uses the sector mode text, experience uses the mode level', () => {
  const pool = [
    rec('a', { education: { bn: 'মাধ্যমিক পাস', en: 'Secondary certificate' }, experienceLevel: 'entry' }),
    rec('b', { education: { bn: 'মাধ্যমিক পাস', en: 'Secondary certificate' }, experienceLevel: 'entry' }),
    rec('c', { education: { bn: 'মাধ্যমিক পাস', en: 'Secondary certificate' }, experienceLevel: 'mid' }),
    rec('d', { experienceLevel: 'entry' }),
    rec('e', { experienceLevel: 'entry' }),
    rec('target', {}),
  ];
  const estimates = buildJobEstimates(pool);
  assert.equal(typicalEducationText(pool[3], estimates, 'bn'), 'সাধারণত: মাধ্যমিক পাস');
  assert.equal(typicalEducationText(pool[3], estimates, 'en'), 'Usually: Secondary certificate');
  assert.equal(typicalExperienceText(pool[3], estimates, 'bn'), 'সাধারণত: নতুনদের জন্য কাজ');
  assert.equal(typicalExperienceText(pool[3], estimates, 'en'), 'Usually: entry-level work');
});

test('fallbacks are labelled typicals, never specific claims', () => {
  const estimates = buildJobEstimates([rec('only', {})]);
  assert.match(typicalEducationText(rec('t', {}), estimates, 'bn'), /^সাধারণত:/);
  assert.match(typicalExperienceText(rec('t', {}), estimates, 'en'), /^Usually:/);
});
