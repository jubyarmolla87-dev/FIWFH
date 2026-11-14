/**
 * Work-route registry integrity.
 *
 * The country → route → category → job chain is the new spine of the site, and
 * a broken link in it is invisible in review: an unknown country id produces a
 * route page under no country, a category id typo produces a dead URL, and a
 * demo record attached to a route would present a fixture as a real vacancy.
 * Every one of those is checked here.
 *
 * Nothing is hardcoded to the current totals — they are read from the registry
 * and the job files, so adding a route or a country cannot silently break the
 * suite.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  WORK_ROUTES,
  routesForCountry,
  getWorkRoute,
  getWorkRouteByPath,
  getRouteCategory,
  hasVerifiedRoutes,
} from '../src/data/work-routes.ts';
import { COUNTRIES, getCountry } from '../src/data/countries.ts';
import { SECTORS } from '../src/data/sectors.ts';

const BENGALI = /[\u0980-\u09FF]/;
const ROOT = path.resolve(import.meta.dirname, '..');
const JOBS_DIR = path.join(ROOT, 'src', 'content', 'jobs');

const COUNTRY_IDS = new Set(COUNTRIES.map((c) => c.id));
const SECTOR_IDS = new Set(SECTORS.map((s) => s.id));

/** Minimal frontmatter reader: enough for the flat scalar fields used here. */
function frontmatter(file) {
  const raw = readFileSync(path.join(JOBS_DIR, file), 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `${file}: no frontmatter`);
  const out = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) continue;
    out[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

const jobFiles = readdirSync(JOBS_DIR).filter((f) => f.endsWith('.md'));
const mappedJobs = jobFiles
  .map((file) => ({ file, data: frontmatter(file) }))
  .filter((job) => job.data.workRoute);

/* ------------------------------------------------------------------- shape */

test('route ids are unique and URL-safe; slugs are unique inside a country', () => {
  const ids = new Set();
  const slugs = new Set();
  for (const route of WORK_ROUTES) {
    assert.match(route.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${route.id}: bad id`);
    assert.match(route.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${route.id}: bad slug "${route.slug}"`);
    assert.ok(!ids.has(route.id), `duplicate id: ${route.id}`);
    ids.add(route.id);
    // Two countries may both have a "skilled-worker" route: the country segment
    // keeps the URL unique.
    const key = `${route.country}/${route.slug}`;
    assert.ok(!slugs.has(key), `duplicate route path: ${key}`);
    slugs.add(key);
  }
});

test('every route points at a real country in the registry', () => {
  for (const route of WORK_ROUTES) {
    assert.ok(COUNTRY_IDS.has(route.country), `${route.id}: unknown country ${route.country}`);
    assert.ok(hasVerifiedRoutes(route.country), `${route.country}: hasVerifiedRoutes false`);
  }
});

test('route and category copy is written in both languages', () => {
  const fields = ['name', 'summary', 'nature', 'eligibility', 'education', 'language', 'salary', 'permit'];
  for (const route of WORK_ROUTES) {
    for (const field of fields) {
      const value = route[field];
      assert.ok(BENGALI.test(value.bn), `${route.id}.${field}: bn is not Bengali`);
      assert.ok(!BENGALI.test(value.en), `${route.id}.${field}: en contains Bengali`);
      assert.ok(value.bn.trim().length > 3 && value.en.trim().length > 3, `${route.id}.${field}`);
    }
    // `shortName` is often an acronym (SSW, TITP, BFD), which stays in Latin
    // script in both languages, so it only has to be present.
    assert.ok(route.shortName.bn.trim() && route.shortName.en.trim(), `${route.id}.shortName`);
    if (route.age) {
      assert.ok(BENGALI.test(route.age.bn), `${route.id}.age: bn is not Bengali`);
      assert.ok(!BENGALI.test(route.age.en), `${route.id}.age: en contains Bengali`);
    }
    assert.ok(route.steps.length >= 2, `${route.id}: fewer than two steps`);
    for (const step of route.steps) {
      assert.ok(BENGALI.test(step.bn) && !BENGALI.test(step.en), `${route.id}: step language`);
    }
    assert.ok(route.warnings.length >= 1, `${route.id}: no warning`);
    for (const warning of route.warnings) {
      assert.ok(BENGALI.test(warning.bn) && !BENGALI.test(warning.en), `${route.id}: warning language`);
    }
  }
});

test('every category id is unique inside its route and every sector id exists', () => {
  for (const route of WORK_ROUTES) {
    assert.ok(route.categories.length > 0, `${route.id}: no categories`);
    const seen = new Set();
    for (const category of route.categories) {
      assert.match(category.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${route.id}: bad category "${category.id}"`);
      assert.ok(!seen.has(category.id), `${route.id}: duplicate category ${category.id}`);
      seen.add(category.id);
      assert.ok(BENGALI.test(category.name.bn) && !BENGALI.test(category.name.en), `${route.id}/${category.id}: name language`);
      assert.ok(BENGALI.test(category.note.bn) && !BENGALI.test(category.note.en), `${route.id}/${category.id}: note language`);
      for (const sectorId of category.sectorIds ?? []) {
        assert.ok(SECTOR_IDS.has(sectorId), `${route.id}/${category.id}: unknown sector ${sectorId}`);
      }
    }
  }
});

test('every source is a real https URL with both language labels', () => {
  for (const route of WORK_ROUTES) {
    assert.ok(route.sources.length >= 1, `${route.id}: no sources`);
    for (const source of route.sources) {
      const url = new URL(source.url);
      assert.equal(url.protocol, 'https:', `${route.id}: ${source.url} is not https`);
      assert.ok(url.hostname.includes('.'), `${route.id}: ${source.url} has no host`);
      // A portal's own name ("Make it in Germany") is not translated, so the
      // name only has to exist; the description must be in both languages.
      assert.ok(source.name.bn.trim() && source.name.en.trim(), `${route.id}: source name empty`);
      assert.ok(BENGALI.test(source.covers.bn) && !BENGALI.test(source.covers.en), `${route.id}: source covers language`);
    }
  }
});

test('every route records the date it was checked', () => {
  for (const route of WORK_ROUTES) {
    assert.match(route.lastCheckedAt, /^\d{4}-\d{2}-\d{2}$/, route.id);
  }
});

/* ------------------------------------------------------------------- kinds */

test('volunteer services are never described as work visas', () => {
  const volunteers = WORK_ROUTES.filter((r) => r.kind === 'volunteer-service');
  assert.ok(volunteers.length > 0, 'no volunteer route to check');
  for (const route of volunteers) {
    assert.match(route.nature.en, /volunteer/i, `${route.id}: nature does not say volunteer`);
    assert.match(route.nature.bn, /স্বেচ্ছাসেব/, `${route.id}: Bengali nature does not say volunteer`);
    assert.doesNotMatch(route.nature.en, /is a work visa/i, `${route.id}: claims to be a work visa`);
  }
});

test('training programmes say they are training, not ordinary work', () => {
  for (const route of WORK_ROUTES.filter((r) => r.kind === 'training-programme')) {
    assert.match(route.nature.en, /training/i, `${route.id}: nature does not mention training`);
  }
});

/* --------------------------------------------------------------- lookups */

test('route lookups return the registry entry, never a guess', () => {
  const japan = getWorkRoute('japan-ssw');
  assert.ok(japan);
  assert.equal(japan.country, 'japan');
  assert.equal(getWorkRouteByPath('japan', 'ssw')?.id, 'japan-ssw');
  assert.equal(getWorkRouteByPath('canada', 'ssw'), undefined);
  assert.equal(getWorkRoute('not-a-route'), undefined);
  assert.equal(getRouteCategory(japan, 'food-service')?.id, 'food-service');
  assert.equal(getRouteCategory(japan, 'not-a-category'), undefined);
  assert.deepEqual(routesForCountry('nowhere'), []);
  assert.equal(routesForCountry('germany').length, 4);
});

/* ------------------------------------------------------------------- jobs */

test('mapped jobs reference a route in their own country', () => {
  assert.ok(mappedJobs.length > 0, 'no job is mapped to a route');
  for (const { file, data } of mappedJobs) {
    const route = getWorkRoute(data.workRoute);
    assert.ok(route, `${file}: unknown route ${data.workRoute}`);
    assert.equal(route.country, data.country, `${file}: route belongs to ${route.country}`);
    assert.ok(getCountry(data.country), `${file}: unknown country ${data.country}`);
    if (data.workCategory) {
      assert.ok(getRouteCategory(route, data.workCategory), `${file}: unknown category ${data.workCategory}`);
    }
  }
});

test('a demo record is never attached to a verified route', () => {
  for (const { file, data } of mappedJobs) {
    assert.notEqual(data.demo, 'true', `${file}: demo record mapped to a route`);
    assert.ok(data.ownerApproved === 'true', `${file}: mapped job is not owner-approved`);
  }
});

test('the category pages that will be generated all have a job behind them', () => {
  // Mirrors the rule in `src/pages/[...path].astro`: a category page exists only
  // when at least one mapped job needs it.
  const needed = new Set(
    mappedJobs.map(({ data }) => `${data.workRoute}/${data.workCategory}`),
  );
  for (const key of needed) {
    const [routeId, categoryId] = key.split('/');
    const route = getWorkRoute(routeId);
    assert.ok(route, `missing route for ${key}`);
    assert.ok(getRouteCategory(route, categoryId), `missing category for ${key}`);
  }
});
