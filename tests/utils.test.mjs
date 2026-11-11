import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatSalary, formatAmount, currencySymbol } from '../src/utils/salary.ts';
import { normalize, matchesAll } from '../src/utils/search.ts';
import { localePath, alternates, logicalPath } from '../src/i18n/routing.ts';

test('salary is formatted with currency and period', () => {
  const out = formatSalary(
    { salaryMin: 1200, salaryMax: 1500, currency: 'SAR', salaryPeriod: 'month' },
    'bn',
  );
  assert.equal(out, '1,200–1,500 SAR মাসিক');
});

test('a single salary value is not shown as a range', () => {
  const out = formatSalary(
    { salaryMin: 1200, salaryMax: 1200, currency: 'AED', salaryPeriod: 'month' },
    'en',
  );
  assert.equal(out, '1,200 AED per month');
});

test('missing salary returns null instead of a guess', () => {
  assert.equal(formatSalary({ salaryPeriod: 'month' }, 'bn'), null);
  assert.equal(
    formatSalary({ salaryMin: 100, salaryMax: 200, salaryPeriod: 'month' }, 'bn'),
    null,
    'a range without a currency must not be rendered',
  );
});

test('amount formatting and symbols', () => {
  assert.equal(formatAmount(1234567), '1,234,567');
  assert.equal(currencySymbol('eur'), '€');
  assert.equal(currencySymbol('xyz'), 'XYZ');
});

test('search normalisation folds Bengali digits and punctuation', () => {
  assert.equal(normalize('  ড্রাইভার, ২০২৬!  '), 'ড্রাইভার 2026');
  assert.equal(normalize('Electrician'), 'electrician');
});

test('search matches every token in either language', () => {
  const haystack = 'ইলেকট্রিশিয়ান Electrician Saudi Arabia রিয়াদ riyadh';
  assert.equal(matchesAll(haystack, 'ইলেকট্রিশিয়ান'), true);
  assert.equal(matchesAll(haystack, 'electrician riyadh'), true);
  assert.equal(matchesAll(haystack, 'welder'), false);
  assert.equal(matchesAll(haystack, ''), true);
});

test('locale paths are consistent across the three modes', () => {
  assert.equal(localePath('mixed', 'jobs'), '/jobs/');
  assert.equal(localePath('bn', 'jobs'), '/bn/jobs/');
  assert.equal(localePath('en', ''), '/en/');
  assert.equal(localePath('mixed', ''), '/');
  assert.equal(localePath('bn', '/jobs/demo-job/'), '/bn/jobs/demo-job/');
});

test('alternates and logicalPath round-trip', () => {
  const alts = alternates('jobs/abc');
  assert.deepEqual(alts, {
    mixed: '/jobs/abc/',
    bn: '/bn/jobs/abc/',
    en: '/en/jobs/abc/',
  });
  assert.deepEqual(logicalPath('/bn/jobs/abc/'), { lang: 'bn', path: 'jobs/abc' });
  assert.deepEqual(logicalPath('/jobs/abc/'), { lang: 'mixed', path: 'jobs/abc' });
});
