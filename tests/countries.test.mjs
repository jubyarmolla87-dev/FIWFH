/**
 * Country registry integrity.
 *
 * The site advertises a growing list of destination countries, each with the
 * languages a worker is expected to use there. Those two lists are easy to
 * drift apart — a new country with a typo in `languages`, or a code with no
 * flag file — so they are checked here instead of surfacing as a broken chip
 * or image. Nothing here hardcodes the country total: it is read from the
 * registry, so adding a country cannot silently break the suite.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';

import { COUNTRIES, getCountry, countriesForLanguage } from '../src/data/countries.ts';
import { REGIONS } from '../src/data/regions.ts';
import { LANGUAGES, getLanguage } from '../src/data/languages.ts';
import { flagSrc } from '../src/data/images.ts';

const BENGALI = /[\u0980-\u09FF]/;
const ROOT = path.resolve(import.meta.dirname, '..');
const REGION_IDS = new Set(REGIONS.map((r) => r.id));

test('country ids, slugs and codes are unique', () => {
  for (const key of ['id', 'slug', 'code']) {
    const seen = new Set();
    for (const country of COUNTRIES) {
      const value = country[key];
      assert.ok(value.length > 0, `${country.id}: empty ${key}`);
      assert.ok(!seen.has(value), `duplicate ${key}: ${value}`);
      seen.add(value);
    }
  }
});

test('country codes are ISO 3166-1 alpha-2', () => {
  for (const country of COUNTRIES) {
    assert.match(country.code, /^[A-Z]{2}$/, `${country.id} → ${country.code}`);
  }
});

test('every country belongs to a known region', () => {
  for (const country of COUNTRIES) {
    assert.ok(REGION_IDS.has(country.region), `${country.id} → unknown region ${country.region}`);
  }
  for (const region of REGIONS) {
    assert.ok(
      COUNTRIES.some((c) => c.region === region.id),
      `region ${region.id} has no countries`,
    );
  }
});

test('every country lists at least one language from the registry', () => {
  for (const country of COUNTRIES) {
    assert.ok(country.languages.length > 0, `${country.id} lists no languages`);
    assert.equal(
      new Set(country.languages).size,
      country.languages.length,
      `${country.id} repeats a language`,
    );
    for (const code of country.languages) {
      assert.ok(getLanguage(code), `${country.id} → unknown language code "${code}"`);
    }
  }
});

test('country names and descriptions are written in both languages', () => {
  for (const country of COUNTRIES) {
    assert.ok(country.nameBn.trim().length > 0 && country.nameEn.trim().length > 0, country.id);
    assert.ok(BENGALI.test(country.nameBn), `${country.id}: nameBn is not Bengali`);
    assert.ok(!BENGALI.test(country.nameEn), `${country.id}: nameEn contains Bengali`);
    assert.ok(BENGALI.test(country.descriptionBn), `${country.id}: descriptionBn is not Bengali`);
    assert.ok(!BENGALI.test(country.descriptionEn), `${country.id}: descriptionEn contains Bengali`);
    assert.ok(country.descriptionEn.length > 60, `${country.id}: descriptionEn is too short`);
  }
});

test('every country has real flag artwork, not the fallback mark', () => {
  const generic = flagSrc('zz');
  for (const country of COUNTRIES) {
    const src = flagSrc(country.code);
    assert.notEqual(src, generic, `${country.id} falls back to the generic flag`);
    assert.ok(existsSync(path.join(ROOT, 'public', src)), `${country.id}: missing ${src}`);
  }
});

test('the flag lookup is case-insensitive and never guesses a path', () => {
  assert.equal(flagSrc('jp'), '/images/flags/jp.png');
  assert.equal(flagSrc('JP'), '/images/flags/jp.png');
  assert.equal(flagSrc('it'), '/images/flags/it.svg');
  assert.equal(flagSrc('IT'), '/images/flags/it.svg');
  assert.equal(flagSrc('zz'), '/images/flags/_generic.svg');
});

test('the language drawer can find the countries that use a language', () => {
  assert.deepEqual(countriesForLanguage('ja'), ['JP']);
  assert.deepEqual(countriesForLanguage('de'), ['DE', 'AT', 'CH', 'LU']);
  assert.deepEqual(countriesForLanguage('es'), ['ES', 'CL', 'PA']);
  assert.ok(countriesForLanguage('en').length >= 25, 'English should map to most countries');
  assert.deepEqual(countriesForLanguage('xx'), []);
  // Bengali is the reader's language, not a destination, so it has no country;
  // the drawer shows the Bangladesh flag for it as a deliberate exception.
  assert.deepEqual(countriesForLanguage('bn'), []);
  assert.ok(existsSync(path.join(ROOT, 'public', flagSrc('BD'))), 'Bangladesh flag missing');
});

test('countries can be found by slug and by id', () => {
  const italy = getCountry('italy');
  assert.ok(italy);
  assert.equal(italy.code, 'IT');
  assert.deepEqual(italy.languages, ['it', 'en']);
  assert.equal(getCountry('not-a-country'), undefined);
});

test('every advertised region carries a meaningful number of countries', () => {
  const minimum = {
    'middle-east': 6,
    europe: 15,
    asia: 8,
    'north-america': 2,
    oceania: 2,
    africa: 3,
    'latin-america': 2,
  };
  for (const region of REGIONS) {
    const count = COUNTRIES.filter((c) => c.region === region.id).length;
    assert.ok(
      count >= (minimum[region.id] ?? 1),
      `${region.id}: only ${count} countries`,
    );
  }
});

test('every country description names a real, non-duplicated destination', () => {
  // A country page with no content is worse than no page: the registry must
  // never carry an entry that only exists to raise the total.
  assert.ok(COUNTRIES.length >= 55, `only ${COUNTRIES.length} countries`);
  for (const country of COUNTRIES) {
    assert.ok(country.aliases.length > 0, `${country.id}: no search aliases`);
    assert.ok(
      country.descriptionBn.length >= 40 && country.descriptionEn.length >= 60,
      `${country.id}: description too short`,
    );
  }
});

test('every language the countries point at has Bengali and English names', () => {
  const used = new Set(COUNTRIES.flatMap((c) => c.languages));
  for (const code of used) {
    const language = LANGUAGES.find((l) => l.code === code);
    assert.ok(language, code);
    assert.ok(BENGALI.test(language.nameBn), `${code}: nameBn is not Bengali`);
    assert.ok(!BENGALI.test(language.nameEn), `${code}: nameEn contains Bengali`);
    assert.ok(language.native.trim().length > 0, `${code}: no native name`);
  }
});