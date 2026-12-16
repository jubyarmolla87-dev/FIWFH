import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildBreadcrumbList } from '../src/utils/breadcrumbs.ts';
import { OCCUPATIONS, publishableOccupations } from '../src/data/occupations.ts';
import { COUNTRY_OCCUPATIONS, publishableProfiles } from '../src/data/country-occupations.ts';

const TODAY = '2026-11-19';

test('BreadcrumbList mirrors visible items with absolute canonical URLs', () => {
  const items = [
    { label: 'Home', href: '/' },
    { label: 'Jobs', href: '/jobs/' },
    { label: 'Baker' },
  ];
  const list = buildBreadcrumbList(items, 'https://fiwfhly.cv/jobs/baker/', 'https://fiwfhly.cv');
  assert.equal(list['@type'], 'BreadcrumbList');
  assert.equal(list.itemListElement.length, 3);
  assert.deepEqual(list.itemListElement.map((i) => i.position), [1, 2, 3]);
  assert.equal(list.itemListElement[0].item, 'https://fiwfhly.cv/');
  assert.equal(list.itemListElement[1].item, 'https://fiwfhly.cv/jobs/');
  assert.equal(list.itemListElement[2].item, 'https://fiwfhly.cv/jobs/baker/');
  assert.equal(buildBreadcrumbList(undefined, 'https://x/', 'https://x'), undefined);
  assert.equal(buildBreadcrumbList([], 'https://x/', 'https://x'), undefined);
});

test('pilot publication gates allow only evidence-backed records', () => {
  assert.deepEqual(publishableOccupations(TODAY).map((o) => o.id), ['baker']);
  assert.deepEqual(publishableProfiles(TODAY).map((p) => `${p.countryId}/${p.occupationId}`), [
    'germany/baker',
  ]);
  assert.equal(COUNTRY_OCCUPATIONS.length, 1);
  assert.equal(OCCUPATIONS.length, 1);
});

test('job-to-occupation mapping is evidence-backed and never applied to demos', () => {
  const dir = 'src/content/jobs';
  const mapped = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const c = readFileSync(`${dir}/${f}`, 'utf8');
    if (!/^occupationId:/m.test(c)) continue;
    assert.match(c, /^mappingEvidence:\s*\S/m, `${f} needs mapping evidence`);
    assert.doesNotMatch(c, /^demo:\s*true/m, `${f} is a demo`);
    assert.match(c, /^occupationId:\s*baker$/m);
    mapped.push(f);
  }
  assert.equal(mapped.length, 5);
  for (const f of [
    'canada-baker-sharma-sweets.md',
    'czech-baker-dee-and-d.md',
    'germany-baker-big-berliner.md',
  ]) {
    assert.ok(mapped.includes(f), `${f} should be mapped`);
  }
});

test('salary evidence coverage is complete for all figures shown in public UI', () => {
  const dir = 'src/content/jobs';
  let withSalary = 0;
  let evidenced = 0;
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const c = readFileSync(`${dir}/${f}`, 'utf8');
    if (/^demo:\s*true/m.test(c)) continue;
    if (/^salaryMin:/m.test(c)) withSalary++;
    if (/^salaryEvidence:\s*\S/m.test(c)) evidenced++;
  }
  // Snapshot counts — they move when the owner publishes/imports batches
  // (2026-12-16 admin batches took this to 227/224). Records without
  // salaryEvidence never render a figure (hasPublishedSalaryEvidence gate).
  assert.equal(withSalary, 227);
  assert.equal(evidenced, 224);
});
