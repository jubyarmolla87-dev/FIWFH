/**
 * Safe authentication diagnostics guard rails.
 *
 * The exact Firebase error code must reach the visible UI so a real-device
 * failure is actionable, without ever exposing credentials, tokens, cookies,
 * UIDs, emails or raw error messages.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  ALLOWED_AUTH_CODES,
  formatDiagnostic,
  safeAuthCode,
  shortAuthCode,
} from '../src/lib/auth-diagnostics.ts';

const read = (file) => readFileSync(file, 'utf8');

// ---------------------------------------------------------- pure diagnostics

test('only allow-listed Firebase codes are returned', () => {
  assert.equal(safeAuthCode({ code: 'auth/unauthorized-domain' }), 'auth/unauthorized-domain');
  assert.equal(safeAuthCode({ code: 'auth/network-request-failed' }), 'auth/network-request-failed');
  // Any structural `auth/<slug>` code is safe and must be preserved, including
  // codes not explicitly enumerated in ALLOWED_AUTH_CODES.
  assert.equal(safeAuthCode({ code: 'auth/some-new-code' }), 'auth/some-new-code');
  assert.equal(
    safeAuthCode({ code: 'auth/api-key-not-valid.-please-pass-a-valid-api-key.' }),
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.',
  );
  assert.equal(safeAuthCode({ code: 'fake-password-value' }), 'auth/unknown');
  assert.equal(safeAuthCode(null), 'auth/unknown');
  for (const code of ALLOWED_AUTH_CODES) {
    assert.equal(safeAuthCode({ code }), code);
  }
});

test('no secret-looking value can be echoed as a code', () => {
  for (const value of [
    'not-a-firebase-code',
    'plain-text-value',
    'some string with spaces 12345',
    'code-with-UPPERCASE',
    'user uid 1234567890',
  ]) {
    assert.equal(safeAuthCode({ code: value }), 'auth/unknown', value);
    assert.equal(shortAuthCode({ code: value }), 'unknown', value);
  }
});

test('raw Firebase codes map to the bilingual message keys', () => {
  assert.equal(shortAuthCode({ code: 'auth/unauthorized-domain' }), 'unauthorized-domain');
  assert.equal(shortAuthCode({ code: 'auth/popup-blocked' }), 'popup-blocked');
  assert.equal(shortAuthCode({ code: 'auth/network-request-failed' }), 'network');
  assert.equal(shortAuthCode({ code: 'auth/redirect-cancelled-by-user' }), 'popup-closed');
  // Already-short AuthError codes must not be double-mapped to unknown.
  assert.equal(shortAuthCode({ code: 'popup-blocked' }), 'popup-blocked');
  assert.equal(shortAuthCode({ code: 'unauthorized-domain' }), 'unauthorized-domain');
  assert.equal(shortAuthCode({ code: 'unknown' }), 'unknown');
});

test('diagnostic text carries only code, stage, method and redirect state', () => {
  const text = formatDiagnostic({
    code: 'auth/unauthorized-domain',
    stage: 'redirect-init',
    method: 'redirect',
    redirectResult: 'failed',
  });
  assert.equal(text, 'auth/unauthorized-domain · redirect-init · redirect · redirect:failed');
  assert.doesNotMatch(text, /@|token|password|cookie|ya29|AIza/i);
});

// ---------------------------------------------------------- source wiring

test('every device uses the proven redirect flow as the primary sign-in', () => {
  const client = read('src/lib/auth-client.ts');
  const signIn = client.match(/async signIn\(\): Promise<'popup' \| 'redirect'> \{[\s\S]*?\n    \},/);
  assert.ok(signIn, 'signIn implementation missing');
  assert.match(signIn[0], /signInWithRedirect\(auth, provider\)/);
  assert.match(signIn[0], /markRedirect\(\)/);
  assert.match(signIn[0], /return 'redirect'/);
  // Desktop no longer attempts a popup first: popup blocking was the failing path.
  assert.doesNotMatch(signIn[0], /signInWithPopup/);
  // Safe diagnostics only: the chosen method and the flag state.
  assert.match(signIn[0], /\[fiwfh-auth\] starting sign-in via redirect/);
  assert.doesNotMatch(signIn[0], /uid|email|token/i);
});

test('redirect completion retries within a bounded window and then reports safely', () => {
  const session = read('src/lib/account-session.ts');
  assert.match(session, /export async function retryRedirectCompletion/);
  assert.match(session, /attempt < 4/);
  assert.match(session, /setTimeout\(resolve, 700\)/);
  assert.match(session, /guardedConsume\(\)/);
  const bootstrap = read('src/scripts/auth-bootstrap.ts');
  assert.match(bootstrap, /isRedirectPending\(\)/);
  assert.match(bootstrap, /retryRedirectCompletion\(\)/);
  assert.match(bootstrap, /pageshow/);
});

test('a redirect that returns no result is visible, not a silent signed-out state', () => {
  const client = read('src/lib/auth-client.ts');
  const session = read('src/lib/account-session.ts');
  assert.match(session, /publishAuthError\('redirect-result-null', diagnostic\)/);
  assert.match(session, /redirect returned no result after retries/);
  assert.match(read('src/i18n/ui.ts'), /'auth\.errRedirectNull'/);
  assert.match(read('src/components/AccountBootstrap.astro'), /'redirect-result-null': t\(lang, 'auth\.errRedirectNull'\)/);
  assert.match(read('src/lib/auth-diagnostics.ts'), /'redirect-result-null': 'redirect-result-null'/);
  const redirectResult = client.match(/async completeRedirect\(\) \{[\s\S]*?\n    \}/);
  assert.ok(redirectResult, 'completeRedirect missing');
  assert.match(redirectResult[0], /stage: 'redirect-result'/);
  assert.match(redirectResult[0], /redirectResult: 'failed'/);
});

test('the welcome modal shows the allow-listed code and diagnostic', () => {
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(script, /shortAuthCode\(error\)/);
  assert.match(script, /safeAuthCode\(error\)/);
  assert.match(script, /formatDiagnostic\(diagnostic\)/);
  assert.match(script, /showError\(code, diagnostic\)/);
  assert.doesNotMatch(script, /const code = \(error as \{ code\: string \}\)\?\.code \?\? 'unknown'/);
  assert.match(read('src/components/WelcomeModal.astro'), /\.welcome-diagnostic/);
});

test('the shared owner records redirect result state and publishes diagnostics', () => {
  const session = read('src/lib/account-session.ts');
  assert.match(session, /export function authDiagnostic/);
  assert.match(session, /redirectResult: 'null'/);
  assert.match(session, /redirectResult: 'failed'/);
  assert.match(session, /publishAuthError\(code, diagnostic\)/);
  assert.match(session, /subscribeAuthError\(listener: AuthErrorListener\)/);
});

test('both visible error surfaces render the diagnostic without sensitive data', () => {
  const bootstrap = read('src/scripts/auth-bootstrap.ts');
  assert.match(bootstrap, /formatDiagnostic\(diagnostic\)/);
  assert.match(bootstrap, /banner\.dataset\.authDiagnostic/);
  const profile = read('src/views/Profile.astro');
  assert.match(profile, /formatDiagnostic\(diagnostic\)/);
  assert.match(profile, /showError\(shortAuthCode\(error\), diagnosticFor\(error\)\)/);
  assert.doesNotMatch(profile, /error instanceof AuthError \? error\.code : 'unknown'/);
  assert.doesNotMatch(profile, /error\.message|error\.stack/);
});
