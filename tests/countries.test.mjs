/**
 * Country registry integrity.
 *
 * The site advertises 37 destination countries, each with the languages a
 * worker is expected to use there. Those two lists are easy to drift apart —
 * a new country with a typo in `languages`, or a code with no flag file — so
 * they are checked here instead of surfacing as a broken chip or image.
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
  assert.deepEqual(countriesForLanguage('de'), ['DE', 'AT', 'CH']);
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

test('the registry covers the two regions the site advertises', () => {
  const europe = COUNTRIES.filter((c) => c.region === 'europe');
  const asia = COUNTRIES.filter((c) => c.region === 'asia');
  const middleEast = COUNTRIES.filter((c) => c.region === 'middle-east');
  assert.ok(europe.length >= 15, `only ${europe.length} European countries`);
  assert.ok(asia.length >= 8, `only ${asia.length} Asian countries`);
  assert.ok(middleEast.length >= 6, `only ${middleEast.length} Middle East countries`);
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