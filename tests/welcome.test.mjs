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
  assert.match(modal, /welcome\.intro/);
  assert.match(modal, /welcome\.secure/);
  assert.match(modal, /id="welcome-title"/);
  assert.match(modal, /data-welcome-explore/, 'secondary "explore without signing in" action');
  assert.match(modal, /welcome\.explore/);
  assert.match(modal, /welcome\.free/, 'free public browsing reassurance');
  assert.match(modal, /welcome-mark/, 'brand icon, not fake testimonials or statistics');
  assert.match(modal, /welcome-accent/, 'refined top accent');
  assert.match(modal, /width: min\(420px/);
  assert.match(modal, /disabled=\{!FIREBASE_CONFIGURED\}/);
  assert.match(read('src/scripts/welcome-modal.ts'), /if \(configured && googleBtn\) googleBtn\.disabled = false/);
});

test('the welcome dialog never auto-opens; only an explicit click opens it', () => {
  // Owner redesign (2026-12-16): no popup on page load, for anyone.
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(script, /NEVER auto-opens on page/);
  assert.equal(/openTimer = window\.setTimeout/.test(script), false, 'decide() must never schedule an automatic open');
  assert.match(script, /const eligible = \(\) => shouldShowWelcome\(/);
  assert.match(script, /const open = \(explicit = false\) => \{/);
  assert.match(script, /if \(!explicit && \(decided \|\| !eligible\(\)\)\)/);
  assert.match(script, /const cancelScheduledOpen = \(\) => \{/);
  assert.match(script, /window\.clearTimeout\(openTimer\)/);
  // The auth listener still cancels/closes anything pending once signed in.
  const listener = script.match(/subscribeAuth\(\(user\) => \{[\s\S]*?\n  \}\);/);
  assert.ok(listener, 'shared auth listener missing');
  assert.match(listener[0], /cancelScheduledOpen\(\)/);
  // An explicit Sign in click is the only way in.
  assert.match(script, /event\.preventDefault\(\);\s*\n\s*open\(true\);/);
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
  assert.match(script, /completeAuthRedirect\(\)/);
  assert.equal(/\.completeRedirect\(\)/.test(script), false, 'no competing redirect consumer');
  assert.match(script, /googleBtn\.disabled = true/);
  assert.match(script, /googleBtn\.disabled = false/);
  assert.match(script, /takeReturnTarget\(\)/);
  assert.match(script, /loadUserRecord\(user\.uid\)/);
  assert.equal(/setTimeout\([^)]*close\(\)/.test(script), false, 'the dialog must never auto-dismiss');
});

test('auth controller uses the redirect flow and completes redirect results', () => {
  const auth = read('src/lib/auth-client.ts');
  assert.match(auth, /Promise<'popup' \| 'redirect'>/);
  assert.match(auth, /signInWithRedirect\(auth, provider\)/);
  assert.match(auth, /getRedirectResult\(auth\)/);
  assert.match(auth, /markRedirect\(\)/);
  // A null redirect result waits for Firebase's restored auth state.
  assert.match(auth, /auth\.currentUser/);
  assert.match(auth, /auth\.authStateReady\(\)/);
  assert.match(auth, /redirect result or restored session found/);
  assert.equal(/console\.(log|error)\(.*(uid|email|token)/i.test(auth), false, 'no sensitive logging');
});

test('a blocked popup cannot trap the visitor in a loading state', () => {
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(script, /setTimeout\(\(\) => \{/);
  assert.match(script, /12000/);
  assert.match(script, /showError\('auth-timeout'\)/);
  assert.match(script, /clearTimeout\(stuckTimer\)/);
  const bootstrap = read('src/components/AccountBootstrap.astro');
  assert.match(bootstrap, /'auth-timeout': t\(lang, 'auth\.errTimeout'\)/);
});

test('error and loading messages are readable and multi-line capable', () => {
  const modal = read('src/components/WelcomeModal.astro');
  const block = modal.match(/\.welcome-status,\s*\.welcome-error \{[\s\S]*?\}/);
  assert.ok(block, 'shared message style is missing');
  assert.match(block[0], /font-size: 0\.9rem/);
  assert.match(block[0], /line-height: 1\.55/);
  assert.match(block[0], /white-space: normal/);
  assert.match(block[0], /overflow-wrap: anywhere/);
});

test('the secondary explore action dismisses without touching authentication', () => {
  const modal = read('src/components/WelcomeModal.astro');
  const script = read('src/scripts/welcome-modal.ts');
  assert.match(modal, /data-welcome-explore/);
  assert.match(modal, /welcome\.free/);
  const handler = script.match(/exploreBtn\?\.addEventListener\('click', \(\) => \{[\s\S]*?\n  \}\);/);
  assert.ok(handler, 'explore dismiss handler is missing');
  assert.match(handler[0], /markWelcomeSeen\(\)/);
  assert.match(handler[0], /close\(\)/);
  assert.doesNotMatch(handler[0], /signIn|authController|completeRedirect/);
});

test('no registration or conversion analytics events were added', () => {
  const modal = read('src/scripts/welcome-modal.ts');
  assert.equal(/sign_in_success|conversion|gtag\('event'/.test(modal), false);
});

test('welcome strings are complete in both languages', () => {
  const ui = read('src/i18n/ui.ts');
  for (const key of ['welcome.title', 'welcome.google', 'welcome.intro', 'welcome.secure', 'welcome.explore', 'welcome.free', 'welcome.or']) {
    assert.ok(ui.includes(`'${key}'`), `missing ${key}`);
  }
  const strings = read('src/components/AccountBootstrap.astro');
  assert.match(strings, /'welcome-loading': t\(lang, 'welcome\.loading'\)/);
});
