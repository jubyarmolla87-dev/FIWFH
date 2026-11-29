/**
 * Google redirect-result ownership guard rails.
 *
 * The Firebase redirect response (getRedirectResult) can only be consumed once
 * per page load. These tests prove there is exactly one owner, that concurrent
 * callers share one result, that failures surface as safe bilingual codes, and
 * that a transient initial signed-out state cannot overwrite a success.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { singleFlight } from '../src/lib/single-flight.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

function sources(dir = path.join(ROOT, 'src')) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...sources(full));
    else if (/\.(astro|ts|mjs|js)$/.test(entry)) out.push(full);
  }
  return out;
}

// ------------------------------------------------------------ single-flight

test('concurrent callers share one result and run the work exactly once', async () => {
  let calls = 0;
  const owner = singleFlight(async () => {
    calls += 1;
    await Promise.resolve();
    return { user: 'u1', error: null };
  });
  const [a, b, c] = await Promise.all([owner(), owner(), owner()]);
  assert.equal(calls, 1);
  assert.deepEqual(a, { user: 'u1', error: null });
  assert.strictEqual(a, b);
  assert.strictEqual(b, c);
});

test('a settled single-flight promise stays shared for the page lifecycle', async () => {
  let calls = 0;
  const owner = singleFlight(async () => {
    calls += 1;
    return calls;
  });
  assert.equal(await owner(), 1);
  assert.equal(await owner(), 1);
  assert.equal(calls, 1);
});

test('a rejected single-flight result is shared, not retried', async () => {
  let calls = 0;
  const owner = singleFlight(async () => {
    calls += 1;
    throw new Error('boom');
  });
  const outcomes = await Promise.allSettled([owner(), owner()]);
  assert.equal(calls, 1);
  assert.equal(outcomes[0].status, 'rejected');
  assert.equal(outcomes[1].status, 'rejected');
});

// --------------------------------------------------------- one redirect owner

test('only one module consumes the Firebase redirect result', () => {
  const consumers = sources().filter((file) => /\.completeRedirect\(\)/.test(readFileSync(file, 'utf8')));
  assert.equal(consumers.length, 1, 'exactly one completeRedirect() caller is allowed');
  assert.match(path.relative(ROOT, consumers[0]).replace(/\\/g, '/'), /src\/lib\/account-session\.ts/);
  assert.match(read('src/lib/account-session.ts'), /function guardedConsume\(\)/);
  assert.match(read('src/lib/account-session.ts'), /redirectInflight/);
  assert.match(read('src/lib/account-session.ts'), /export function completeAuthRedirect/);
});

test('a global bootstrap consumes the redirect result on every configured page', () => {
  const layout = read('src/layouts/MainLayout.astro');
  const bootstrap = read('src/scripts/auth-bootstrap.ts');
  assert.match(layout, /import '\.\.\/scripts\/auth-bootstrap\.ts'/);
  assert.match(layout, /data-auth-banner/);
  assert.match(layout, /class="auth-banner"/);
  assert.match(bootstrap, /completeAuthRedirect\(\)/);
  assert.match(bootstrap, /isRedirectPending\(\)/,
    'retry window is gated by the redirect marker');
  assert.match(bootstrap, /document\.getElementById\('auth-config'\)/);
  // The banner is driven only by allow-listed strings from the shared state.
  assert.match(bootstrap, /subscribeAuthError/);
  assert.match(bootstrap, /pageStrings\(\)/);
  assert.match(bootstrap, /banner\.dataset\.authError = code/);
  assert.equal(/error\.message|\.stack|JSON\.stringify\(error/.test(bootstrap), false);
});

test('the welcome modal and Profile use the shared owner, not their own', () => {
  const welcome = read('src/scripts/welcome-modal.ts');
  const profile = read('src/views/Profile.astro');
  assert.match(welcome, /completeAuthRedirect\(\)/);
  assert.match(profile, /completeAuthRedirect\(\)/);
  assert.equal(/\.completeRedirect\(\)/.test(welcome), false);
  assert.equal(/\.completeRedirect\(\)/.test(profile), false);
  assert.equal(/createAuthController/.test(profile), false, 'Profile must not build a second controller');
  assert.match(profile, /authController\(\)/);
});

test('one shared Firebase auth listener serves every consumer', () => {
  const outsiders = sources().filter((file) => {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (rel === 'src/lib/account-session.ts' || rel === 'src/lib/auth-client.ts') return false;
    return /watchAccount\(|\.watch\(|onAuthStateChanged/.test(readFileSync(file, 'utf8'));
  });
  assert.deepEqual(outsiders, [], `extra auth listeners: ${outsiders.map((f) => path.relative(ROOT, f))}`);
  for (const file of ['src/scripts/header-auth.ts', 'src/scripts/welcome-modal.ts', 'src/scripts/account-pages.ts', 'src/views/Profile.astro']) {
    assert.match(read(file), /subscribeAuth\(/, `${file} must use the shared listener`);
  }
});

test('the redirect marker has one definition shared by writer and owner', () => {
  assert.match(read('src/lib/auth-client.ts'), /export const AUTH_REDIRECT_FLAG/);
  assert.match(read('src/lib/account-session.ts'), /AUTH_REDIRECT_FLAG/);
  assert.equal(/'fiwfh_auth_redirect'/.test(read('src/scripts/welcome-modal.ts')), false);
});

// ------------------------------------------------------------ visible errors

test('redirect completion errors are published as safe visible codes', () => {
  const session = read('src/lib/account-session.ts');
  assert.match(session, /subscribeAuthError/);
  assert.match(session, /safeRedirectCode/);
  assert.match(session, /AUTH_ERROR_CODES/);
  assert.match(session, /redirect-failed/);
  assert.equal(/console\.(log|error)/.test(session), false, 'only console.warn with a code is allowed');
  const profile = read('src/views/Profile.astro');
  assert.match(profile, /subscribeAuthError\(/);
  assert.match(profile, /showError\(code, diagnostic \?\? undefined\)/);
  assert.match(read('src/i18n/ui.ts'), /'auth\.errRedirect'/);
  assert.match(read('src/components/AccountBootstrap.astro'), /'redirect-failed': t\(lang, 'auth\.errRedirect'\)/);
});

// ----------------------------------------------- preserved authentication flows

test('popup, mobile redirect and popup-blocked fallback remain intact', () => {
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /signInWithPopup\(auth, provider\)/);
  assert.match(client, /signInWithRedirect\(auth, provider\)/);
  assert.match(client, /getRedirectResult\(auth\)/);
  assert.match(client, /code === 'popup-blocked'/);
  assert.match(client, /AUTH_REDIRECT_FLAG/);
  assert.equal(/console\.(log|error)\(.*(uid|email|token)/i.test(client), false);
});

test('a successful redirect is not overwritten by an initial signed-out state', () => {
  const welcome = read('src/scripts/welcome-modal.ts');
  const header = read('src/scripts/header-auth.ts');
  const profile = read('src/views/Profile.astro');
  assert.match(welcome, /if \(outcome\.user\) currentUser = outcome\.user/);
  assert.match(welcome, /if \(user\) currentUser = user/);
  assert.match(header, /if \(user\) render\(user\)/);
  assert.equal(/render\(null\)/.test(header), false);
  assert.match(profile, /if \(outcome\.user\) render\(outcome\.user\)/);
});

test('return URL and signed-out behaviour remain intact', () => {
  assert.match(read('src/scripts/welcome-modal.ts'), /takeReturnTarget\(\)/);
  assert.match(read('src/scripts/welcome-modal.ts'), /shouldShowWelcome\(/);
  assert.match(read('src/lib/welcome.ts'), /isPrivateWelcomePath/);
  assert.match(read('src/views/Profile.astro'), /root\.dataset\.state = signedIn \? 'signed-in' : 'signed-out'/);
});
