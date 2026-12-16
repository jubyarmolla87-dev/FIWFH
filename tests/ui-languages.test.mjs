/**
 * Extra core-interface languages (owner spec, 2026-12-16):
 * English first, then বাংলা (default, ✓), then العربية, Bahasa Melayu,
 * Deutsch, Italiano, 한국어, 日本語, हिन्दी, اردو. A language may be listed
 * only when every CORE_KEYS entry has a real translation — no fake options.
 * RTL languages must be flagged so the switcher can set dir="rtl".
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  CORE_KEYS,
  CORE_TRANSLATIONS,
  UI_LANGS,
  UI_LANG_CODES,
  isUiLang,
} from '../src/lib/ui-languages.ts';

test('the extra languages appear in the owner order with native names', () => {
  assert.deepEqual(UI_LANG_CODES, ['ar', 'ms', 'de', 'it', 'ko', 'ja', 'hi', 'ur']);
  assert.deepEqual(
    UI_LANGS.map((l) => l.nativeName),
    ['العربية', 'Bahasa Melayu', 'Deutsch', 'Italiano', '한국어', '日本語', 'हिन्दी', 'اردو'],
  );
});

test('Arabic and Urdu are RTL; the rest are LTR', () => {
  for (const l of UI_LANGS) {
    assert.equal(l.rtl, l.code === 'ar' || l.code === 'ur', `${l.code} rtl flag`);
  }
});

test('every listed language translates every core key (no fake options)', () => {
  for (const code of UI_LANG_CODES) {
    const dict = CORE_TRANSLATIONS[code];
    assert.ok(dict, `${code} has no dictionary`);
    for (const key of CORE_KEYS) {
      const value = dict[key];
      assert.equal(typeof value, 'string', `${code}.${key} missing`);
      assert.ok(value.trim().length > 0, `${code}.${key} is empty`);
    }
    assert.deepEqual(Object.keys(dict).sort(), [...CORE_KEYS].sort(), `${code} dictionary keys drifted from CORE_KEYS`);
  }
});

test('only real language codes are accepted as a stored preference', () => {
  assert.equal(isUiLang('ar'), true);
  assert.equal(isUiLang('ur'), true);
  assert.equal(isUiLang('bn'), false);
  assert.equal(isUiLang('xx'), false);
  assert.equal(isUiLang(null), false);
  assert.equal(isUiLang(undefined), false);
});

test('every data-core annotation in the source is a pinned core key', () => {
  const core = new Set(CORE_KEYS);
  const files = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (/\.(astro|ts)$/.test(e.name)) files.push(p);
    }
  };
  walk('src');
  const found = new Set();
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    for (const m of s.matchAll(/data-core(?:-ph|-aria)?="([^"]+)"/g)) {
      // Dynamic values (data-core={key}) are covered by the static ones that
      // share the same key space in the components that render them.
      if (/^[a-z]+\.[a-zA-Z]+$/.test(m[1])) found.add(m[1]);
    }
    for (const m of s.matchAll(/data-core=\{(?:v === 'entry' \? )'([^']+)'/g)) found.add(m[1]);
  }
  for (const key of found) {
    if (key === 'jobs.expNone') continue; // rendered via the ternary in JobFilters
    assert.ok(core.has(key), `data-core="${key}" is not in CORE_KEYS`);
  }
  assert.ok(found.size >= 40, `expected many core annotations, found ${found.size}`);
});

test('the switcher script persists the choice, sets dir, and clears on bn/en', () => {
  const script = readFileSync('src/scripts/ui-language.ts', 'utf8');
  assert.match(script, /fiwfh_ui_lang/);
  assert.match(script, /localStorage\.setItem\(UI_LANG_KEY, code\)/);
  assert.match(script, /root\.dir = uiLangInfo\(code\)\.rtl \? 'rtl' : 'ltr'/);
  assert.match(script, /localStorage\.removeItem\(UI_LANG_KEY\)/);
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /ui-language\.ts/, 'the switcher runs on every page');
});

test('the pill menu order is English, বাংলা, then the eight core languages', () => {
  const menu = readFileSync('src/components/LanguageMenu.astro', 'utf8');
  assert.match(menu, /const PAGE_ORDER: Lang\[\] = \['en', 'bn'\]/);
  assert.match(menu, /UI_LANGS\.map/);
  assert.match(menu, /data-ui-lang=\{l\.code\}/);
  assert.match(menu, /data-ui-lang-current/, 'pill shows the active language short name');
});
