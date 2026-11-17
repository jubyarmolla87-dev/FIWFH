import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  isPubliclyEligible,
  isExpired,
  needsReview,
  jobStatus,
  reviewDueDate,
  sortByDeadline,
  sortByNewest,
} from '../src/utils/jobs.ts';

/** Minimal valid record; individual tests override the fields they exercise. */
const base = (overrides = {}) => ({
  id: 'test-job',
  data: {
    status: 'published',
    verification: 'A',
    demo: false,
    ownerApproved: true,
    applicationUrl: 'https://example.com/apply',
    lastVerifiedAt: '2026-11-11',
    publishedAt: '2026-11-11',
    deadline: '2026-12-01',
    ...overrides,
  },
});

const opts = { demoMode: false, today: '2026-11-11' };

test('a complete approved level-A job is public', () => {
  assert.equal(isPubliclyEligible(base().data, opts), true);
});

test('draft jobs are never public', () => {
  assert.equal(isPubliclyEligible(base({ status: 'draft' }).data, opts), false);
});

test('unapproved jobs are never public', () => {
  assert.equal(isPubliclyEligible(base({ ownerApproved: false }).data, opts), false);
});

test('level C jobs are never public', () => {
  assert.equal(isPubliclyEligible(base({ verification: 'C' }).data, opts), false);
});

test('demo jobs are hidden when demo mode is off', () => {
  assert.equal(isPubliclyEligible(base({ demo: true }).data, opts), false);
  assert.equal(isPubliclyEligible(base({ demo: true }).data, { ...opts, demoMode: true }), true);
});

test('a real job without an application link is not public', () => {
  assert.equal(isPubliclyEligible(base({ applicationUrl: undefined }).data, opts), false);
});

test('expired jobs are not public', () => {
  assert.equal(isPubliclyEligible(base({ deadline: '2026-11-10' }).data, opts), false);
  assert.equal(isExpired(base({ deadline: '2026-11-10' }).data, '2026-11-11'), true);
  assert.equal(isExpired(base({ deadline: '2026-11-11' }).data, '2026-11-11'), false);
});

test('jobs past their review date are not public', () => {
  const stale = base({ deadline: undefined, lastVerifiedAt: '2026-10-01' }).data;
  assert.equal(reviewDueDate(stale), '2026-10-08');
  assert.equal(needsReview(stale, '2026-11-11'), false); // already expired by review window
  assert.equal(isExpired(stale, '2026-11-11'), true);
  assert.equal(isPubliclyEligible(stale, opts), false);
});

test('a job without a deadline stays public inside the review window', () => {
  const fresh = base({ deadline: undefined, lastVerifiedAt: '2026-11-08' }).data;
  assert.equal(isExpired(fresh, '2026-11-11'), false);
  assert.equal(isPubliclyEligible(fresh, opts), true);
});

test('job status is derived from the same gate as public eligibility', () => {
  assert.equal(jobStatus(base().data, opts), 'active');
  assert.equal(jobStatus(base({ closedAt: '2026-11-10' }).data, opts), 'closed');
  assert.equal(jobStatus(base({ deadline: '2026-11-10' }).data, opts), 'expired');
  assert.equal(jobStatus(base({ status: 'draft' }).data, opts), 'verification-required');
  assert.equal(
    jobStatus(base({ deadline: undefined, lastVerifiedAt: '2026-10-01' }).data, opts),
    'verification-required',
  );
});

test('no two published jobs duplicate employer, title, country and city', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const dir = new URL('../src/content/jobs/', import.meta.url);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  const seen = new Map();
  for (const file of files) {
    const text = await readFile(new URL(file, dir), 'utf8');
    const fm = text.split('---')[1] ?? '';
    if (/^status:\s*draft/m.test(fm)) continue;
    const field = (key) => (fm.match(new RegExp('^' + key + ':\\s*(.+)$', 'm')) ?? [])[1] ?? '';
    const enTitle = (fm.match(/  en:\s*"([^"]+)"/) ?? [])[1] ?? '';
    const key = [field('employerName'), enTitle, field('country'), field('city')].join('|');
    assert.ok(!seen.has(key), `duplicate vacancy: ${file} and ${seen.get(key)}`);
    seen.set(key, file);
  }
});

test('restricted and visa-assisted records carry their evidence', async () => {
  const { readdir, readFile } = await import('node:fs/promises');
  const dir = new URL('../src/content/jobs/', import.meta.url);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const fm = (await readFile(new URL(file, dir), 'utf8')).split('---')[1] ?? '';
    if (/^status:\s*draft/m.test(fm)) continue;
    if (/^internationalApplicants:\s*(open|restricted)$/m.test(fm)) {
      assert.match(fm, /^internationalEvidence:\s*"/m, `${file} needs internationalEvidence`);
    }
    if (/^internationalApplicants:\s*restricted$/m.test(fm)) {
      assert.match(fm, /^restrictionNote:/m, `${file} needs restrictionNote`);
    }
    if (/^visaSupport:\s*employer-assisted$/m.test(fm)) {
      assert.match(fm, /^visaEvidence:\s*"/m, `${file} needs visaEvidence`);
    }
  }
});

test('sorting is stable and deadline-aware', () => {
  const records = [
    base({ publishedAt: '2026-11-01', deadline: '2026-12-20' }),
    base({ publishedAt: '2026-11-09', deadline: '2026-11-15' }),
    base({ publishedAt: '2026-11-05', deadline: undefined }),
  ];
  const byNewest = sortByNewest(records).map((r) => r.data.publishedAt);
  assert.deepEqual(byNewest, ['2026-11-09', '2026-11-05', '2026-11-01']);

  const byDeadline = sortByDeadline(records).map((r) => r.data.deadline);
  assert.deepEqual(byDeadline, ['2026-11-15', '2026-12-20', undefined]);
});
