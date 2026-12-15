/**
 * Bengali is the default language (Batch 43): a reader with no stored
 * choice opening an English URL lands on its /bn/ twin; an explicit ENG/BN
 * choice is remembered in localStorage and honoured on every page. English
 * URLs themselves stay live (canonicals, hreflang, shared links).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DEFAULT_LANG, defaultLanguageRedirect } from '../src/i18n/routing.ts';

test('Bengali is the default language', () => {
  assert.equal(DEFAULT_LANG, 'bn');
});

test('no stored choice redirects English URLs to their Bengali twin', () => {
  assert.equal(defaultLanguageRedirect('/', null), '/bn/');
  assert.equal(defaultLanguageRedirect('/jobs/', null), '/bn/jobs/');
  assert.equal(defaultLanguageRedirect('/jobs/some-job/', null), '/bn/jobs/some-job/');
  assert.equal(defaultLanguageRedirect('/bn/', null), null);
  assert.equal(defaultLanguageRedirect('/bn/jobs/', null), null);
});

test('an explicit English choice is honoured everywhere', () => {
  assert.equal(defaultLanguageRedirect('/', 'en'), null);
  assert.equal(defaultLanguageRedirect('/jobs/', 'en'), null);
  assert.equal(defaultLanguageRedirect('/bn/jobs/', 'en'), '/jobs/');
  assert.equal(defaultLanguageRedirect('/bn/', 'en'), '/');
  assert.equal(defaultLanguageRedirect('/bn', 'en'), '/');
});

test('an explicit Bengali choice is honoured everywhere', () => {
  assert.equal(defaultLanguageRedirect('/bn/jobs/', 'bn'), null);
  assert.equal(defaultLanguageRedirect('/jobs/', 'bn'), '/bn/jobs/');
});

test('the 404 page is never redirected into a nonexistent twin', () => {
  assert.equal(defaultLanguageRedirect('/404/', null), null);
  assert.equal(defaultLanguageRedirect('/404', 'bn'), null);
});

test('the inline head script mirrors the pure redirect rule', () => {
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /localStorage\.getItem\('fiwfh_lang'\)/);
  assert.match(layout, /location\.replace\('\/bn' \+/);
  assert.match(layout, /target === 'bn' && !onBn/);
  assert.match(layout, /target === 'en' && onBn/);
  assert.match(layout, /x-default" href=\{[\s\S]{0,40}alts\.bn/);
});

test('every language switch control records the choice', () => {
  const script = readFileSync('src/scripts/language-preference.ts', 'utf8');
  assert.match(script, /localStorage\.setItem\(LANG_PREFERENCE_KEY, code\)/);
  assert.match(script, /closest\?\.\('\[data-lang-switch\]'\)/);
  for (const file of [
    'src/components/LanguageMenu.astro',
    'src/components/LanguageSwitcher.astro',
    'src/components/LanguageMenuDrawer.astro',
  ]) {
    const src = readFileSync(file, 'utf8');
    assert.match(src, /data-lang-switch=/, `${file} must tag its language links`);
  }
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /language-preference\.ts/);
});
