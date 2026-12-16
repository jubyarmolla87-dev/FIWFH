import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatSalary,
  formatAmount,
  currencySymbol,
  formatMonthlyBdt,
  monthlyMultiplier,
  hoursPerWeekFromContractNote,
} from '../src/utils/salary.ts';
import { EXCHANGE_RATES_AS_OF, isExchangeRateStale } from '../src/data/exchange-rates.ts';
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

test('monthly BDT conversion covers month, year, day, week and hour', () => {
  // SAR snapshot: 33.2742 BDT/SAR (15 Dec 2026). 1,200–1,500 SAR/month → ৳39,929–49,911.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 1200, salaryMax: 1500, currency: 'SAR', salaryPeriod: 'month' }, 'en'),
    '≈ ৳39,929–49,911/month (approximate)',
  );
  assert.equal(
    formatMonthlyBdt({ salaryMin: 1200, salaryMax: 1500, currency: 'SAR', salaryPeriod: 'month' }, 'bn'),
    '≈ ৳৩৯,৯২৯–৪৯,৯১১/মাস (আনুমানিক)',
  );
  // Year ÷12: 3,600,000 JPY/year → 300,000 JPY/month × 0.7714 = ৳231,420 → lakh.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 3600000, currency: 'JPY', salaryPeriod: 'year' }, 'en'),
    '≈ ৳2.31 lakh/month (approximate)',
  );
  // Day ×26: 50,000 KRW/day → 1,300,000 KRW/month × 0.0942 = ৳122,460 → lakh.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 50000, currency: 'KRW', salaryPeriod: 'day' }, 'en'),
    '≈ ৳1.22 lakh/month (approximate)',
  );
  // Week ×52/12: 520 EUR/week → 2,253 EUR/month (rounded) × 134.185 ≈ ৳302,273 → lakh.
  assert.equal(monthlyMultiplier('week'), 52 / 12);
  assert.match(
    formatMonthlyBdt({ salaryMin: 520, currency: 'EUR', salaryPeriod: 'week' }, 'en') ?? '',
    /^≈ ৳3\.02 lakh/,
  );
  // Hour with stated hours/week: 20 CAD × 37.5h × 52/12 = 3,250 CAD/month × 86.5083 = ৳281,152 → lakh.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 20, currency: 'CAD', salaryPeriod: 'hour' }, 'en', 37.5),
    '≈ ৳2.81 lakh/month (approximate)',
  );
  // Hour default 40h/week: 20 × 40 × 52/12 = 3,466.67 CAD/month → ৳299,895 → 3 lakh.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 20, currency: 'CAD', salaryPeriod: 'hour' }, 'en'),
    '≈ ৳3 lakh/month (approximate)',
  );
  // Bengali lakh form (owner spec example shape).
  assert.equal(
    formatMonthlyBdt({ salaryMin: 20, currency: 'CAD', salaryPeriod: 'hour' }, 'bn', 37.5),
    '≈ ৳২.৮১ লাখ/মাস (আনুমানিক)',
  );
});

test('BDT conversion is skipped when no conversion is needed or possible', () => {
  // Already-BDT monthly: no duplicate line.
  assert.equal(formatMonthlyBdt({ salaryMin: 50000, currency: 'BDT', salaryPeriod: 'month' }, 'bn'), null);
  // Unknown currency and no reviewed estimate: null, never a guess.
  assert.equal(formatMonthlyBdt({ salaryMin: 100, currency: 'XXX', salaryPeriod: 'month' }, 'en'), null);
  assert.equal(formatMonthlyBdt({ salaryPeriod: 'month' }, 'en'), null);
  // Reviewed monthly bdtEstimate is the fallback for an unknown currency.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 100, currency: 'XXX', salaryPeriod: 'month', bdtEstimate: 25000 }, 'en'),
    '≈ ৳25,000/month (approximate)',
  );
  // Per-record exchangeRate takes precedence over the snapshot.
  assert.equal(
    formatMonthlyBdt({ salaryMin: 1000, currency: 'XXX', salaryPeriod: 'month', exchangeRate: 30 }, 'en'),
    '≈ ৳30,000/month (approximate)',
  );
});

test('stated hours/week are read from the contract note', () => {
  assert.equal(hoursPerWeekFromContractNote({ en: '40 hours per week', bn: '' }), 40);
  assert.equal(hoursPerWeekFromContractNote({ en: '37.5–40 hours per week', bn: '' }), 40);
  assert.equal(hoursPerWeekFromContractNote({ en: '', bn: '40 ঘণ্টা প্রতি সপ্তাহে' }), 40);
  assert.equal(hoursPerWeekFromContractNote({ en: 'Contract role', bn: '' }), undefined);
  assert.equal(hoursPerWeekFromContractNote(null), undefined);
});

test('exchange-rate snapshot is dated and staleness is detectable', () => {
  assert.match(EXCHANGE_RATES_AS_OF, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(isExchangeRateStale(EXCHANGE_RATES_AS_OF, EXCHANGE_RATES_AS_OF), false);
  assert.equal(isExchangeRateStale('2026-01-01', '2026-12-15'), true);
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
