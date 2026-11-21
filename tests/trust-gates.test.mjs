import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasPublishedSalaryEvidence, salaryMatchesFilter } from '../src/utils/salary.ts';
import {
  isDirectApplication,
  suggestedDestinationType,
} from '../src/utils/application-destinations.ts';

test('demo mode defaults to false so production never exposes fixtures', () => {
  const src = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
  assert.match(src, /PUBLIC_DEMO_MODE \?\? 'false'/);
});

test('a salary figure is publishable only with recorded evidence', () => {
  assert.equal(
    hasPublishedSalaryEvidence({ salaryMin: 10, salaryEvidence: ' "$10 per hour" ' }),
    true,
  );
  assert.equal(hasPublishedSalaryEvidence({ salaryMin: 10 }), false);
  assert.equal(hasPublishedSalaryEvidence({ salaryMin: 10, salaryEvidence: '   ' }), false);
  assert.equal(hasPublishedSalaryEvidence({ salaryEvidence: 'quote but no figure' }), false);
});

test('salary filter respects missing bounds, zero and pay period', () => {
  const hourly = { currency: 'CAD', salaryPeriod: 'hour', salaryMin: 18 };
  assert.equal(salaryMatchesFilter(hourly, 'CAD', 'hour', 15, null), true);
  assert.equal(salaryMatchesFilter(hourly, 'CAD', 'month', 15, null), false);
  assert.equal(salaryMatchesFilter(hourly, 'EUR', '', null, null), false);
  assert.equal(salaryMatchesFilter(hourly, '', '', null, null), true);
  // A zero lower bound is a real value, not a missing one.
  assert.equal(
    salaryMatchesFilter({ currency: 'CAD', salaryPeriod: 'hour', salaryMin: 0 }, 'CAD', '', 1, null),
    false,
  );
  // A job with only a maximum must still match a maximum-only filter.
  assert.equal(
    salaryMatchesFilter({ currency: 'EUR', salaryPeriod: 'year', salaryMax: 40000 }, 'EUR', '', null, 50000),
    true,
  );
});

test('articles and generic listing hosts are never presented as direct applications', () => {
  assert.equal(isDirectApplication('https://raditi.eu/en/article'), false);
  assert.equal(isDirectApplication('https://www.praceaz.cz/volna-mista/rakovnik'), false);
  assert.equal(isDirectApplication('https://www.net-empregos.com/pastelaria'), false);
  assert.equal(isDirectApplication('https://www.jobbank.gc.ca/jobsearch/jobposting/1'), true);
  assert.equal(isDirectApplication('https://www.jobbank.gc.ca/x', 'news-or-article'), false);
  assert.equal(isDirectApplication('not a url'), false);
  assert.equal(isDirectApplication(undefined), false);
  assert.equal(suggestedDestinationType('https://raditi.eu/x'), 'news-or-article');
  assert.equal(suggestedDestinationType('https://www.praceaz.cz/x'), 'aggregator-listing');
});
