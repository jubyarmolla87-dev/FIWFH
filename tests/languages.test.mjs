import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import {
  LANGUAGES,
  LANGUAGE_LEVELS,
  getLanguage,
  popularLanguages,
  compareLanguages,
} from '../src/data/languages.ts';
import {
  languageName,
  languageLevelLabel,
  languageChipText,
  sortedLanguages,
  languageSearchText,
} from '../src/utils/languages.ts';

const BENGALI = /[\u0980-\u09FF]/;
const ROOT = path.resolve(import.meta.dirname, '..');
const JOBS = path.join(ROOT, 'src', 'content', 'jobs');

/* --------------------------------------------------------------- registry */

test('language codes are unique and every name is filled in', () => {
  const codes = new Set();
  for (const l of LANGUAGES) {
    assert.ok(!codes.has(l.code), `duplicate code ${l.code}`);
    codes.add(l.code);
    assert.ok(l.nameBn.length > 0 && l.nameEn.length > 0 && l.native.length > 0);
    assert.match(l.code, /^[a-z]{2,3}$/);
  }
});

test('English language names never contain Bengali', () => {
  for (const l of LANGUAGES) {
    assert.ok(!BENGALI.test(l.nameEn), `${l.code} nameEn has Bengali`);
  }
});

test('every language used in job content exists in the registry', () => {
  const files = readdirSync(JOBS).filter((f) => f.endsWith('.md'));
  let found = 0;
  for (const file of files) {
    const text = readFileSync(path.join(JOBS, file), 'utf8');
    for (const m of text.matchAll(/^\s+- code: ([a-z]{2,3})$/gm)) {
      found++;
      assert.ok(getLanguage(m[1]), `${file}: unknown language code "${m[1]}"`);
    }
  }
  assert.ok(found > 0, 'no structured language requirements found in content');
});

/* ------------------------------------------------------------------ labels */

test('language names are translated per interface language', () => {
  assert.equal(languageName('ja', 'en'), 'Japanese');
  assert.match(languageName('ja', 'bn'), BENGALI);
  assert.match(languageName('ja', 'mixed'), BENGALI);
  assert.equal(languageName('xx', 'en'), 'XX', 'unknown codes fall back to the code');
});

test('every requirement level has a real label in both languages', () => {
  for (const level of LANGUAGE_LEVELS) {
    for (const lang of ['mixed', 'bn', 'en']) {
      const label = languageLevelLabel(level, lang);
      assert.ok(label.length > 0);
      assert.ok(!label.startsWith('language.'), `${level}/${lang} fell back to a key`);
    }
    assert.ok(!BENGALI.test(languageLevelLabel(level, 'en')), `${level} leaks Bengali`);
  }
});

test('a certificate replaces the generic "certified" wording', () => {
  const ja = languageChipText({ code: 'ja', level: 'certified', certificate: 'N4' }, 'en');
  assert.equal(ja, 'Japanese · N4');

  const de = languageChipText({ code: 'de', level: 'certified', certificate: 'B1' }, 'en');
  assert.equal(de, 'German · B1');

  const plain = languageChipText({ code: 'en', level: 'basic' }, 'en');
  assert.equal(plain, 'English · Basic');
});

/* ------------------------------------------------------------------ ordering */

test('requirements are ordered by how demanding they are', () => {
  const list = sortedLanguages([
    { code: 'en', level: 'basic' },
    { code: 'ja', level: 'native' },
    { code: 'de', level: 'conversational' },
  ]);
  assert.deepEqual(
    list.map((l) => l.code),
    ['ja', 'de', 'en'],
  );
});

test('compareLanguages is a total order', () => {
  const a = { code: 'ja', level: 'native' };
  const b = { code: 'en', level: 'basic' };
  assert.ok(compareLanguages(a, b) < 0);
  assert.ok(compareLanguages(b, a) > 0);
  assert.equal(compareLanguages(a, a), 0);
});

test('popular languages count, sort and drop unknown codes', () => {
  const result = popularLanguages(['en', 'ja', 'en', 'zz', 'de', 'en']);
  assert.equal(result.length, 3, 'unknown code is dropped');
  assert.equal(result[0].language.code, 'en');
  assert.equal(result[0].count, 3);
  assert.deepEqual(
    result.slice(1).map((r) => r.count),
    [1, 1],
  );
});

test('popular languages respect the limit', () => {
  const result = popularLanguages(['en', 'ja', 'de', 'pl', 'ms', 'ar'], 4);
  assert.equal(result.length, 4);
});

/* -------------------------------------------------------------------- search */

test('search text covers both languages, the native name and the certificate', () => {
  const text = languageSearchText([{ code: 'ja', level: 'certified', certificate: 'N4' }]);
  assert.match(text, /জাপানি/);
  assert.match(text, /Japanese/);
  assert.match(text, /日本語/);
  assert.match(text, /N4/);
});

test('an empty requirement produces no search text', () => {
  assert.equal(languageSearchText([]), '');
  assert.equal(languageSearchText(undefined), '');
});
