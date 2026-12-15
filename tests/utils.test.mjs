import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatSalary, formatAmount, currencySymbol } from '../src/utils/salary.ts';
import { normalize, matchesAll } from '../src/utils/search.ts';
import { localePath, alternates, logicalPath } from '../src/i18n/routing.ts';
import { isSafeExternalUrl, externalHost, withUtm } from '../src/utils/urls.ts';

test('only http(s) destinations are ever treated as application links', () => {
  assert.equal(isSafeExternalUrl('https://www.jobbank.gc.ca/jobsearch/jobposting/50717092'), true);
  assert.equal(isSafeExternalUrl('http://example.org/apply'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl('not a url'), false);
  assert.equal(isSafeExternalUrl(''), false);
  assert.equal(isSafeExternalUrl(undefined), false);
});

test('the destination host is shown without www', () => {
  assert.equal(externalHost('https://www.jobbank.gc.ca/jobsearch/jobposting/1'), 'jobbank.gc.ca');
  assert.equal(externalHost('javascript:alert(1)'), '');
});

test('UTM tags are added without changing the destination', () => {
  const out = withUtm('https://example.org/apply?x=1', 'job-1');
  assert.equal(new URL(out).host, 'example.org');
  assert.equal(new URL(out).searchParams.get('utm_source'), 'fiwfh');
  assert.equal(new URL(out).searchParams.get('utm_campaign'), 'job-1');
  assert.equal(withUtm('javascript:alert(1)'), 'javascript:alert(1)');
});

test('salary is formatted with currency and period', () => {
  const out = formatSalary(
    { salaryMin: 1200, salaryMax: 1500, currency: 'SAR', salaryPeriod: 'month' },
    'bn',
  );
  assert.equal(out, '১,২০০–১,৫০০ SAR মাসিক');
});

test('a single salary value is not shown as a range', () => {
  const out = formatSalary(
    { salaryMin: 1200, salaryMax: 1200, currency: 'AED', salaryPeriod: 'month' },
    'en',
  );
  assert.equal(out, '1,200 AED per month');
});

test('symbol currencies come first and a range that rounds to one figure collapses', () => {
  assert.equal(
    formatSalary({ salaryMin: 16, salaryMax: 16.17, currency: 'USD', salaryPeriod: 'hour' }, 'en'),
    '$16 per hour',
  );
  assert.equal(
    formatSalary({ salaryMin: 16, salaryMax: 18, currency: 'EUR', salaryPeriod: 'hour' }, 'en'),
    '€16–18 per hour',
  );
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

test('locale paths put English at the root and Bengali under /bn/', () => {
  assert.equal(localePath('en', 'jobs'), '/jobs/');
  assert.equal(localePath('bn', 'jobs'), '/bn/jobs/');
  assert.equal(localePath('en', ''), '/');
  assert.equal(localePath('bn', ''), '/bn/');
  assert.equal(localePath('bn', '/jobs/demo-job/'), '/bn/jobs/demo-job/');
});

test('alternates and logicalPath round-trip', () => {
  const alts = alternates('jobs/abc');
  assert.deepEqual(alts, {
    en: '/jobs/abc/',
    bn: '/bn/jobs/abc/',
  });
  assert.deepEqual(logicalPath('/bn/jobs/abc/'), { lang: 'bn', path: 'jobs/abc' });
  assert.deepEqual(logicalPath('/jobs/abc/'), { lang: 'en', path: 'jobs/abc' });
});
