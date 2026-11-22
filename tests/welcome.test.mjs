/** First-visit welcome policy and integration guard rails. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  WELCOME_RETURN_KEY,
  WELCOME_SEEN_KEY,
  isPrivateWelcomePath,
  shouldShowWelcome,
} from '../src/lib/welcome.ts';

const read = (file) => readFileSync(file, 'utf8');

const base = { signedIn: false, seen: false, path: 'jobs/some-job', configured: true };

test('first eligible visit shows the welcome exactly once', () => {
  assert.equal(shouldShowWelcome(base), true);
  assert.equal(shouldShowWelcome({ ...base, seen: true }), false);
});

test('signed-in, private and unconfigured contexts never auto-show', () => {
  assert.equal(shouldShowWelcome({ ...base, signedIn: true }), false);
  assert.equal(shouldShowWelcome({ ...base, path: 'profile' }), false);
  assert.equal(shouldShowWelcome({ ...base, path: 'bn/dashboard' }), false);
  assert.equal(shouldShowWelcome({ ...base, configured: false }), false);
  assert.equal(isPrivateWelcomePath('/saved-jobs/'), true);
  assert.equal(isPrivateWelcomePath('jobs/foo'), false);
});

test('an explicit Sign in click always opens the shared dialog', () => {
  assert.equal(shouldShowWelcome({ ...base, seen: true, explicitlyOpened: true }), true);
  assert.equal(shouldShowWelcome({ ...base, signedIn: true, explicitlyOpened: true }), false);
});

test('dismissal storage keys carry no personal data', () => {
  assert.equal(WELCOME_SEEN_KEY, 'fiwfh_welcome_seen');
  assert.equal(WELCOME_RETURN_KEY, 'fiwfh_return_to');
  assert.equal(/uid|email|token/i.test(WELCOME_SEEN_KEY + WELCOME_RETURN_KEY), false);
});

test('the welcome dialog is rendered once by the shared layout', () => {
  const layout = read('src/layouts/MainLayout.astro');
  assert.equal((layout.match(/<WelcomeModal /g) ?? []).length, 1);
  const modal = read('src/components/WelcomeModal.astro');
  assert.match(modal, /data-welcome-modal/);
  assert.match(modal, /<dialog/);
  assert.match(modal, /data-welcome-google/);
  assert.match(modal, /data-welcome-close/);
  assert.match(modal, /welcome\.support/);
  assert.equal(/data-welcome-explore|welcome-brand|welcome-title/.test(modal), false, 'the modal must stay compact');
  assert.match(modal, /width: min\(380px/);
});

test('the modal reuses the single shared auth listener', () => {
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(script, /subscribeAuth\(/);
  assert.match(script, /authController\(/);
  assert.match(script, /loadUserRecord\(user\.uid\)/);
  assert.equal(/onAuthStateChanged|initializeApp|signInWithPopup/.test(script), false);
  assert.equal(/watchAccount\(/.test(script), false);
  const header = read('src/scripts/header-auth.ts');
  assert.match(header, /subscribeAuth\(render\)/);
});

test('contextual sign-in prompts preserve the visitor destination', () => {
  const actions = read('src/scripts/job-actions.ts');
  assert.match(actions, /rememberReturnTarget\(window\.location\.href\)/);
  assert.match(actions, /data-welcome-open/);
  const modal = read('src/scripts/welcome-modal.ts');
  assert.match(modal, /takeReturnTarget\(\)/);
});

test('the sign-in button reuses the real Firebase flow with mobile redirect support', () => {
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(script, /controller\.signIn\(\)/);
  assert.match(script, /completeRedirect\(\)/);
  assert.match(script, /googleBtn\.disabled = true/);
  assert.match(script, /googleBtn\.disabled = false/);
  assert.match(script, /takeReturnTarget\(\)/);
  assert.match(script, /loadUserRecord\(user\.uid\)/);
  assert.equal(/setTimeout\([^)]*close\(\)/.test(script), false, 'the dialog must never auto-dismiss');
});

test('no registration or conversion analytics events were added', () => {
  const modal = read('src/scripts/welcome-modal.ts');
  assert.equal(/sign_in_success|conversion|gtag\('event'/.test(modal), false);
});

test('welcome strings are complete in both languages', () => {
  const ui = read('src/i18n/ui.ts');
  for (const key of ['welcome.title', 'welcome.google', 'welcome.explore', 'welcome.privacy']) {
    assert.ok(ui.includes(`'${key}'`), `missing ${key}`);
  }
  const strings = read('src/components/AccountBootstrap.astro');
  assert.match(strings, /'welcome-loading': t\(lang, 'welcome\.loading'\)/);
});
