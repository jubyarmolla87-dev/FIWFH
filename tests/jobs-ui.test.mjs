/**
 * Static guards for the simplified jobs UI (owner-approved batch):
 *
 *   1. The filter panel offers exactly three filters — country, sector and
 *      experience level — and no control for the twelve filters that were
 *      removed (including the minimum-salary box).
 *   2. The job detail call-to-action is worded by destination type, so
 *      "Apply Now" never appears on a page that is not a real vacancy.
 *   3. The job detail page is seven short sections in a fixed order (what the
 *      job is → at a glance → who can apply → benefits → deadline → how to
 *      apply → warnings), with every unknown value labelled honestly.
 *
 * These are source-level assertions: they run in milliseconds and do not need
 * a browser. The click-level behaviour lives in `scripts/qa-interaction.mjs`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');

const FILTERS = read('src/components/JobFilters.astro');
const INDEX = read('src/views/JobsIndex.astro');
const DETAIL = read('src/views/JobDetail.astro');
const UI = read('src/i18n/ui.ts');
const CARD = read('src/components/JobCard.astro');
const DESTINATIONS = read('src/utils/application-destinations.ts');

test('the filter panel offers exactly the three approved filters', () => {
  // Present controls (the hidden language state-holder is not a filter).
  for (const id of ['f-country', 'f-sector', 'f-experience']) {
    assert.match(FILTERS, new RegExp(`id="${id}"`), `missing filter ${id}`);
  }
  // Nothing may reintroduce a removed filter control.
  for (const id of [
    'f-region',
    'f-type',
    'f-verify',
    'f-qualification',
    'f-verified',
    'f-international',
    'f-bangladesh',
    'f-visa',
    'f-currency',
    'f-period',
    'f-max',
    'f-min',
  ]) {
    assert.equal(
      FILTERS.includes(`id="${id}"`),
      false,
      `removed filter control came back: ${id}`,
    );
  }
  // The keyword box and both actions survive.
  assert.match(FILTERS, /id="f-q"/);
  assert.match(FILTERS, /type="submit"/);
  assert.match(FILTERS, /data-reset-filters/);
});

test('the filter script only collects and applies the remaining filters', () => {
  // collect() must not read a removed parameter back into state.
  const collect = INDEX.slice(INDEX.indexOf('function collect()'), INDEX.indexOf('function apply('));
  for (const removed of [
    'region',
    'type',
    'verify',
    'qualification',
    'verified',
    'international',
    'bangladesh',
    'visa',
    'currency',
    'period',
    'max',
    'min',
  ]) {
    assert.equal(
      /fd\.get\('/.test(collect) && collect.includes(`fd.get('${removed}')`),
      false,
      `collect() still reads the removed parameter: ${removed}`,
    );
  }
  // The three kept filters are read.
  for (const kept of ['country', 'sector', 'experience']) {
    assert.ok(collect.includes(`fd.get('${kept}')`), `collect() no longer reads ${kept}`);
  }
  // Keyword search, sort, result count, empty state and URL state stay wired.
  assert.match(INDEX, /matchesAll/);
  assert.match(INDEX, /history\.replaceState/);
  assert.match(INDEX, /data-result-count/);
  assert.match(INDEX, /data-empty/);
  // An old `?min=` link is documented as ignored, not parsed as a filter.
  assert.match(INDEX, /\?min=/, 'the graceful old-URL handling for ?min= must stay documented');
});

test('the job card no longer carries attributes only the removed filters used', () => {
  for (const attr of [
    'data-region',
    'data-type',
    'data-verify',
    'data-qualification',
    'data-international',
    'data-bangladesh',
    'data-visa',
    'data-currency',
    'data-salary-period',
    'data-salary-max',
    'data-salary-min',
  ]) {
    assert.equal(CARD.includes(`${attr}=`), false, `stale card attribute: ${attr}`);
  }
  assert.match(CARD, /data-experience=/);
});

test('the apply CTA is worded by destination type', () => {
  // Direct vacancy keeps "Apply Now" in both languages.
  assert.match(UI, /'job\.applyNow': \['এখনই আবেদন করুন', 'Apply Now'\]/);
  // An employer career page says so instead of pretending to be a vacancy form.
  assert.match(UI, /'job\.applyCareerPage':/);
  assert.match(UI, /Apply on the employer site/);
  // Aggregators and articles get the honest "at original source" wording.
  assert.match(UI, /'job\.applyAtSource':/);
  assert.match(UI, /Apply at original source/);

  // The helper only classifies wording; non-apply hosts never become 'apply'.
  assert.match(DESTINATIONS, /export function applyCtaKind/);
  assert.match(DESTINATIONS, /NON_APPLY_TYPES\.has\(declared\)/);
  assert.match(DESTINATIONS, /NON_APPLY_HOSTS\.has\(host\)/);

  // The honest destination line and the no-fee note are still rendered.
  assert.match(DETAIL, /job\.opensAt/);
  assert.match(DETAIL, /job\.noFee/);
  // "Apply Now" is chosen once, for the direct-vacancy case only, and both CTA
  // placements then render the resolved label instead of a hardcoded string.
  const applyNowUses = DETAIL.match(/t\(lang, 'job\.applyNow'\)/g) ?? [];
  assert.equal(
    applyNowUses.length,
    1,
    'Apply Now must be selected in exactly one place (the direct-vacancy branch)',
  );
  assert.match(DETAIL, /const applyLabel =/, 'applyLabel must be derived from the destination type');
  // One placement (the "How to apply" section), rendered in both the direct
  // and source-only enabled branches.
  const ctaUses = DETAIL.match(/\{applyLabel\}/g) ?? [];
  assert.equal(
    ctaUses.length,
    2,
    `the single CTA placement must render applyLabel in both enabled branches (found ${ctaUses.length})`,
  );
  // No visible text still prints the raw "Apply Now" phrase directly.
  assert.equal(
    />\s*Apply Now\s*</.test(DETAIL),
    false,
    'a CTA still prints the literal phrase instead of the resolved label',
  );
});

test('the detail page is seven short sections in the owner-ordered sequence', () => {
  const sections = ['jd-s1', 'jd-s2', 'jd-s3', 'jd-s4', 'jd-s5', 'jd-s6', 'jd-s7'];
  let lastAt = -1;
  for (const cls of sections) {
    const at = DETAIL.indexOf(`jd-sec ${cls}`);
    assert.ok(at > lastAt, `missing or misordered detail section: ${cls}`);
    lastAt = at;
  }
  // Related jobs and the share/save row survive below the seven sections.
  assert.ok(DETAIL.includes('common.relatedJobs'), 'related jobs removed');
  assert.ok(DETAIL.includes('jd-apply-btn'), 'big apply button removed');
  assert.ok(DETAIL.includes('restrictionNote'), 'restriction note removed');

  // Structured data, breadcrumbs and the verification badge survive.
  assert.match(DETAIL, /'@type': 'JobPosting'/);
  assert.match(DETAIL, /<Breadcrumbs items=\{breadcrumbItems\}/);
  assert.match(DETAIL, /VerificationBadge/);
});

test('card and detail estimate honestly instead of a bare placeholder', () => {
  // The old placeholder assignments are gone from both surfaces (the phrase
  // may still appear inside a cleanup regex, never as rendered text).
  for (const source of [CARD, DETAIL]) {
    assert.equal(source.includes("'উল্লেখ নেই —'"), false);
    assert.equal(source.includes('তথ্য দেওয়া হয়নি'), false);
    assert.equal(source.includes('NOT_STATED'), false);
  }
  // Missing salary → labelled estimate from sibling jobs; missing deadline →
  // the open/apply-soon line; estimates are always marked আনুমানিক/Estimated.
  assert.match(CARD, /salaryEstimateText/);
  assert.match(DETAIL, /salaryEstimateText/);
  assert.match(CARD, /খোলা আছে — তাড়াতাড়ি আবেদন করো/);
  assert.match(DETAIL, /খোলা আছে — তাড়াতাড়ি আবেদন করো/);
  // No structured hours/days-off field exists in the schema: hours may only
  // come from an explicit hours-per-week statement, days off is never derived.
  assert.match(DETAIL, /per week\|a week\|weekly/);
});
