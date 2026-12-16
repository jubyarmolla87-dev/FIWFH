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
import { createRedirectCompletion } from '../src/lib/account-session.ts';
import { resolveRedirectUser } from '../src/lib/auth-client.ts';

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

test('the redirect flow is the primary sign-in on every device and stays single-owner', () => {
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /signInWithRedirect\(auth, provider\)/);
  assert.match(client, /getRedirectResult\(auth\)/);
  assert.match(client, /AUTH_REDIRECT_FLAG/);
  assert.match(client, /stage: 'redirect-init'/);
  // Desktop popup-first was the failing path; it must not come back.
  assert.equal(/signInWithPopup\(auth, provider\)/.test(client), false);
  assert.equal(/code === 'popup-blocked'/.test(client), false);
  assert.equal(/console\.(log|error)\(.*(uid|email|token)/i.test(client), false);
});

test('a successful redirect is not overwritten by an initial signed-out state', () => {
  const welcome = read('src/scripts/welcome-modal.ts');
  const header = read('src/scripts/header-auth.ts');
  const profile = read('src/views/Profile.astro');
  assert.match(welcome, /if \(outcome\.user\) currentUser = outcome\.user/);
  assert.match(welcome, /if \(user\) currentUser = user/);
  assert.match(header, /if \(user\) render\(user\)/);
  // render(null) may appear only after an explicit header sign-out, never as
  // the initial/timeout state that could clobber a redirect success.
  assert.match(header, /data-auth-signout-header[\s\S]*?render\(null\)/);
  assert.equal(/currentUserWithTimeout\(\)\.then\(\(user\) => \{\s*\n\s*if \(user\) render\(user\);/.test(header), true);
  assert.match(profile, /if \(outcome\.user\) render\(outcome\.user\)/);
});

test('return URL and signed-out behaviour remain intact', () => {
  assert.match(read('src/scripts/welcome-modal.ts'), /takeReturnTarget\(\)/);
  assert.match(read('src/scripts/welcome-modal.ts'), /shouldShowWelcome\(/);
  assert.match(read('src/lib/welcome.ts'), /isPrivateWelcomePath/);
  assert.match(read('src/views/Profile.astro'), /root\.dataset\.state = signedIn \? 'signed-in' : 'signed-out'/);
});

// --------------------------------------- redirect outcome state machine (Batch 23)
//
// Regression for the false "sign-in result not found" banner: a successful
// redirect was consumed, then retryRedirectCompletion() read getRedirectResult()
// again (always null) and published 'redirect-result-null'. These tests drive
// the production factory with fake outcomes; no Firebase call is made.

function redirectHarness(outcomes) {
  const calls = [];
  const failures = [];
  let cleared = 0;
  let index = 0;
  const completion = createRedirectCompletion({
    consume: async () => {
      const outcome = outcomes[Math.min(index, outcomes.length - 1)];
      index += 1;
      calls.push(outcome);
      return outcome;
    },
    clearPending: () => {
      cleared += 1;
    },
    fail: (diagnostic) => failures.push(diagnostic),
    delay: async () => {},
  });
  return { completion, calls, failures, cleared: () => cleared };
}

test('a successful redirect is never retried into a false "result not found" banner', async () => {
  const h = redirectHarness([{ user: { uid: 'u1' }, error: null }]);
  const first = await h.completion.complete();
  assert.equal(first.user.uid, 'u1');
  assert.equal(h.completion.isSettled(), true);

  const retried = await h.completion.retry();
  assert.equal(retried.user.uid, 'u1');
  assert.equal(h.calls.length, 1, 'retry must not read Firebase again after a success');
  assert.deepEqual(h.failures, [], 'no false failure may be published after a success');
});

test('a genuinely empty redirect result still reports the honest bounded failure', async () => {
  const h = redirectHarness([{ user: null, error: null }]);
  const retried = await h.completion.retry();
  assert.equal(retried.error, null);
  assert.equal(h.calls.length, 4, 'four bounded attempts before reporting');
  assert.equal(h.failures.length, 1);
  assert.equal(h.failures[0].code, 'redirect-result-null');
  assert.equal(h.failures[0].redirectResult, 'null');
});

test('a real redirect error is kept and never overwritten by the null fallback', async () => {
  const h = redirectHarness([{ user: null, error: 'unauthorized-domain' }]);
  const first = await h.completion.complete();
  assert.equal(first.error, 'unauthorized-domain');

  const retried = await h.completion.retry();
  assert.equal(retried.error, 'unauthorized-domain');
  assert.equal(h.calls.length, 1, 'a real error must not be re-read or retried');
  assert.deepEqual(h.failures, [], 'the real error code must not be replaced');
});

test('a late-arriving redirect result is picked up without a false failure', async () => {
  const h = redirectHarness([
    { user: null, error: null },
    { user: { uid: 'u2' }, error: null },
  ]);
  const retried = await h.completion.retry();
  assert.equal(retried.user.uid, 'u2');
  assert.deepEqual(h.failures, []);
});

test('the bootstrap only retries when the first outcome is genuinely empty', () => {
  const bootstrap = read('src/scripts/auth-bootstrap.ts');
  assert.match(bootstrap, /\.then\(\(outcome\) => \{/);
  assert.match(bootstrap, /if \(outcome\.user \|\| outcome\.error \|\| redirectResultSettled\(\)\) return;/);
  assert.match(bootstrap, /redirectResultSettled\(\)/);
  assert.doesNotMatch(bootstrap, /void completeAuthRedirect\(\)\.then\(\(\) =>/);
});

test('retry is idempotent after a success or a real error', () => {
  const session = read('src/lib/account-session.ts');
  assert.match(session, /let redirectSucceeded = false/);
  assert.match(session, /let redirectFailed = false/);
  assert.match(session, /if \(redirectSucceeded \|\| redirectFailed\) return settled;/);
  assert.match(session, /export function redirectResultSettled\(\)/);
});

// --------------------------------------- desktop redirect-primary (Batch 24)
//
// Desktop Chrome/Firefox used to attempt a popup first, fall back to redirect,
// and then report a false "result not found" banner. Sign-in now redirects on
// every device, and a restored Firebase session is never reported as missing.

test('a redirect sign-in that returns a user clears the marker and shows no banner', async () => {
  const h = redirectHarness([{ user: { uid: 'desk-1' }, error: null }]);
  const first = await h.completion.complete();
  assert.equal(first.user.uid, 'desk-1');
  // The pageshow/bfcache retry must not publish a false failure.
  await h.completion.retry();
  assert.equal(h.calls.length, 1, 'a success is never re-read');
  assert.deepEqual(h.failures, []);
  assert.ok(h.cleared() >= 1, 'the redirect marker is cleared on success');
});

test('a desktop redirect that ends in a real auth error shows the honest code', async () => {
  const h = redirectHarness([{ user: null, error: 'unauthorized-domain' }]);
  const outcome = await h.completion.retry();
  assert.equal(outcome.error, 'unauthorized-domain');
  assert.deepEqual(h.failures, [], 'a real error is never replaced by the null message');
});

test('a desktop redirect that never completes still reports the honest message', async () => {
  const h = redirectHarness([{ user: null, error: null }]);
  await h.completion.retry();
  assert.equal(h.calls.length, 4, 'bounded attempts before reporting');
  assert.equal(h.failures.length, 1);
  assert.equal(h.failures[0].code, 'redirect-result-null');
});

test('null redirect result waits for authStateReady and restored session succeeds without a banner', async () => {
  const user = { uid: 'restored-after-ready' };
  let readyCalls = 0;
  const auth = {
    currentUser: null,
    async authStateReady() {
      readyCalls += 1;
      auth.currentUser = user;
    },
  };
  const failures = [];
  const completion = createRedirectCompletion({
    consume: async () => {
      const restored = await resolveRedirectUser(async () => null, auth);
      return { user: restored ? { uid: restored.uid } : null, error: null };
    },
    clearPending: () => {},
    fail: (diagnostic) => failures.push(diagnostic),
    delay: async () => {},
  });

  const outcome = await completion.retry();
  assert.deepEqual(outcome, { user: { uid: 'restored-after-ready' }, error: null });
  assert.equal(readyCalls, 1, 'null result waits for Firebase state restoration');
  assert.equal(completion.isSettled(), true);
  assert.deepEqual(failures, [], 'restored session must not publish the missing-result banner');

  const client = read('src/lib/auth-client.ts');
  const complete = client.match(/async completeRedirect\(\) \{[\s\S]*?\n    \},/);
  assert.ok(complete, 'completeRedirect missing');
  assert.match(complete[0], /resolveRedirectUser\(\(\) => getRedirectResult\(auth\), auth\)/);
});

test('a restored session clears a stale redirect banner', () => {
  const session = read('src/lib/account-session.ts');
  assert.match(session, /if \(user\) publishAuthError\(null, null\);/);
});

test('sign-in logs the method and flag state without sensitive data', () => {
  const client = read('src/lib/auth-client.ts');
  assert.match(client, /\[fiwfh-auth\] starting sign-in via redirect/);
  assert.match(client, /flag set:/);
  assert.match(client, /function clearRedirect\(\)/);
  assert.equal(/console\.(log|error)\(/.test(client), false, 'only console.info/warn are used');
});
