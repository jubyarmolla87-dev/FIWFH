/**
 * v2.0.0 guard rails.
 *
 * These are source-level assertions, not a test of Google's servers. They pin
 * the promises the owner made for this release so a later edit cannot quietly
 * break them:
 *
 *  - Google is the only sign-in method (no password/phone/Facebook/Supabase);
 *  - the site never fakes a signed-in state when Firebase is unconfigured;
 *  - the Content-Security-Policy and the COOP header stay compatible with the
 *    popup OAuth flow;
 *  - `.env.example` documents the Firebase variables with placeholders only;
 *  - the header language control stays a visible ENG / BN switch on phones;
 *  - every region in the registry has its own photograph.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import {
  FIREBASE_CONFIG,
  FIREBASE_CONFIGURED,
  MISSING_FIREBASE_KEYS,
} from '../src/lib/firebase-config.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

/** Every source file under src/, so the "no Supabase" rule covers all of it. */
function sourceFiles(dir = path.join(ROOT, 'src')) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(astro|ts|mjs|js|css)$/.test(entry)) out.push(full);
  }
  return out;
}

// --------------------------------------------------------------- configuration

test('with no build-time variables the page reports "not configured"', () => {
  assert.equal(FIREBASE_CONFIGURED, false);
  assert.equal(FIREBASE_CONFIG, null);
  assert.deepEqual([...MISSING_FIREBASE_KEYS].sort(), [
    'PUBLIC_FIREBASE_API_KEY',
    'PUBLIC_FIREBASE_APP_ID',
    'PUBLIC_FIREBASE_PROJECT_ID',
  ]);
});

test('.env.example documents the Firebase variables with empty placeholders', () => {
  const env = read('.env.example');
  for (const key of [
    'PUBLIC_FIREBASE_API_KEY',
    'PUBLIC_FIREBASE_PROJECT_ID',
    'PUBLIC_FIREBASE_APP_ID',
  ]) {
    const line = env.split(/\r?\n/).find((l) => l.startsWith(`${key}=`));
    assert.ok(line, `${key} is missing from .env.example`);
    // A placeholder file must never carry a real-looking value.
    assert.equal(line.slice(key.length + 1).trim(), '', `${key} must be empty`);
  }
});

// -------------------------------------------------------------------- provider

test('Google is the only sign-in provider', () => {
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /GoogleAuthProvider/);
  for (const forbidden of [
    'signInWithPassword',
    'createUserWithEmailAndPassword',
    'signInWithEmailAndPassword',
    'signInWithPhoneNumber',
    'FacebookAuthProvider',
    'OAuthProvider',
    'TwitterAuthProvider',
    'GithubAuthProvider',
  ]) {
    assert.equal(client.includes(forbidden), false, `auth-client must not use ${forbidden}`);
  }
});

test('profile name editing stays inside Firebase Auth', () => {
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /updateProfile/);
  assert.match(client, /updateDisplayName/);
  const profile = read('src/views/Profile.astro');
  assert.match(profile, /data-auth-edit/);
  assert.match(profile, /auth\.nameHint/);
  // No hand-rolled personal-data storage was introduced with this feature.
  assert.equal(/localStorage\.(setItem|getItem)/.test(profile), false);
});

test('Supabase is not a dependency and appears nowhere in the source', () => {
  const pkg = JSON.parse(read('package.json'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.equal(
    Object.keys(deps).some((name) => name.toLowerCase().includes('supabase')),
    false,
  );

  for (const file of sourceFiles()) {
    const text = readFileSync(file, 'utf8');
    assert.equal(
      /supabase/i.test(text),
      false,
      `${path.relative(ROOT, file)} mentions Supabase`,
    );
  }
});

test('the profile page never simulates a signed-in state', () => {
  const profile = read('src/views/Profile.astro');
  // The only button label comes from the dictionary key the owner specified.
  assert.match(profile, /auth\.cta/);
  assert.match(profile, /disabled=\{!FIREBASE_CONFIGURED\}/);
  assert.match(profile, /auth\.unconfiguredText/);
  // Config is emitted once by the shared layout, so no page can duplicate the
  // element id. It is only emitted when all three required identifiers exist.
  const layout = read('src/layouts/MainLayout.astro');
  assert.match(layout, /<AccountBootstrap lang=\{lang\} \/>/);
  assert.equal((layout.match(/<AccountBootstrap/g) ?? []).length, 1);
  const bootstrap = read('src/components/AccountBootstrap.astro');
  assert.match(bootstrap, /FIREBASE_CONFIGURED && FIREBASE_CONFIG/);
});

// ------------------------------------------------------------------ transport

test('CSP allows the Firebase and Google origins the popup flow needs', () => {
  const vercel = JSON.parse(read('vercel.json'));
  const headers = vercel.headers.find((h) => h.source === '/(.*)').headers;
  const csp = headers.find((h) => h.key === 'Content-Security-Policy').value;

  for (const origin of [
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://firebaseinstallations.googleapis.com',
    'https://apis.google.com',
    'https://accounts.google.com',
    'https://*.googleusercontent.com',
  ]) {
    assert.ok(csp.includes(origin), `CSP is missing ${origin}`);
  }

  // The frame and image origins are what the Google button actually loads.
  assert.match(csp, /frame-src[^;]*accounts\.google\.com/);
  assert.match(csp, /img-src[^;]*googleusercontent\.com/);
});

test('Vercel serves Firebase auth handlers on the site domain and preserves existing routing', () => {
  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(vercel.rewrites.some((rule) =>
    rule.source === '/__/auth/(.*)' &&
    rule.destination === 'https://fiwfh-e4486.firebaseapp.com/__/auth/$1',
  ));
  assert.deepEqual(vercel.redirects, [
    { source: '/en', destination: '/', permanent: true },
    { source: '/en/(.*)', destination: '/$1', permanent: true },
  ]);
  assert.ok(vercel.headers.some((rule) => rule.source === '/(.*)'));
});

test("Firebase authDomain follows the visitor's actual host (both site domains work)", () => {
  const config = read('src/lib/firebase-config.ts');
  assert.match(config, /const siteUrl = read\('PUBLIC_SITE_URL'\) \|\| 'https:\/\/fiwfhly\.cv'/);
  assert.match(config, /const siteAuthDomain = new URL\(siteUrl\)\.hostname/);
  assert.match(config, /authDomain: siteAuthDomain/);
  assert.doesNotMatch(config, /authDomain: read\('PUBLIC_FIREBASE_AUTH_DOMAIN'\)/);
  // Runtime override: whichever origin serves the page (primary or secondary)
  // is the authDomain, so the /__/auth handler stays same-origin on both.
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /\{\s*\.\.\.config,\s*authDomain: window\.location\.hostname\s*\}/);
});

test('COOP retains the existing same-origin-allow-popups policy', () => {
  const vercel = JSON.parse(read('vercel.json'));
  const headers = vercel.headers.find((h) => h.source === '/(.*)').headers;
  const coop = headers.find((h) => h.key === 'Cross-Origin-Opener-Policy').value;
  assert.equal(coop, 'same-origin-allow-popups');
});

// ------------------------------------------------------------------ language

test('the header language control is a 🌐 pill that opens বাংলা / English', () => {
  // Owner redesign (2026-12-16): one pill ("🌐 বাং ▾" / "🌐 EN ▾") whose menu
  // holds both languages; the choice is still stored via data-lang-switch.
  const menu = read('src/components/LanguageMenu.astro');
  assert.match(menu, /en: 'EN', bn: 'বাং'/);
  assert.match(menu, /data-lang-pill/);
  assert.match(menu, /data-lang-switch=\{code\}/);
  assert.match(menu, /alternates\(/);
  assert.match(menu, /aria-current=\{code === lang \? 'true' : undefined\}/);
  assert.match(menu, /'✓ '/, 'the active language is marked ✓ in the pill menu');
  assert.match(menu, /const PAGE_ORDER: Lang\[\] = \['en', 'bn'\]/, 'English first, then বাংলা (the default)');
  assert.match(menu, /data-ui-lang=\{l\.code\}/, 'extra core-interface languages are offered as buttons');
  assert.match(menu, /UI_LANGS\.map/, 'extra languages come from the pinned registry');
});

test('the phone breakpoint uses the compact logo and keeps search visible', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /@media \(max-width: 559px\) \{[\s\S]*?\.brand-logo-img\.brand-logo-light/);
  assert.match(css, /\.brand-logo-img\.brand-logo-light,\s*\.brand-logo-img\.brand-logo-dark/);
  assert.match(css, /\.brand-logo-mobile \{[\s\S]*?display: block/);
  assert.equal(/\.header-actions \.header-search-btn \{[\s\S]*?display: none/.test(css), false,
    'search must not be hidden on phones');
});

test('the phone breakpoint keeps both language links visible', () => {
  const css = read('src/styles/global.css');
  const block = css.match(/@media \(max-width: 559px\) \{[\s\S]*?\.lang-toggle a[\s\S]*?\}/);
  assert.ok(block, 'the <=559px language rule is missing');
  assert.match(block[0], /\.lang-toggle a/);
  assert.equal(
    /\.lang-toggle[^{]*\{[^}]*display:\s*none/.test(block[0]),
    false,
    'the switch must not be hidden on phones',
  );
});

// -------------------------------------------------------------------- images

test('every region in the registry has its own photograph', async () => {
  const { REGIONS } = await import('../src/data/regions.ts');
  const { regionPhoto } = await import('../src/data/images.ts');
  for (const region of REGIONS) {
    assert.ok(regionPhoto(region.id), `region ${region.id} has no photograph`);
  }
});
