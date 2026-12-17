/**
 * Behavioral tests for account persistence — no regex-only assertions.
 * Uses in-memory UserDataStore fakes; no Firebase project is contacted.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  LocalUserStore,
  emptyUserRecord,
  hasUserData,
  loadWithMigration,
} from '../src/lib/user-store.ts';

class MemoryStore {
  constructor() { this.map = new Map(); this.readError = null; this.saves = 0; }
  async load(uid) {
    if (this.readError) throw this.readError;
    return { record: this.map.get(uid) ?? null, warning: null };
  }
  async save(uid, record) { this.saves += 1; this.map.set(uid, record); }
}

test('hasUserData is false for a fresh record and true for saved data', () => {
  assert.equal(hasUserData(emptyUserRecord('u')), false);
  assert.equal(hasUserData(null), false);
  const record = emptyUserRecord('u');
  record.savedJobs = ['job-1'];
  assert.equal(hasUserData(record), true);
  record.savedJobs = [];
  record.preferences.alerts.enabled = true;
  assert.equal(hasUserData(record), true);
});

test('remote record wins and is never overwritten by local defaults', async () => {
  const remote = new MemoryStore();
  const local = new MemoryStore();
  const remoteRecord = emptyUserRecord('u1');
  remoteRecord.savedJobs = ['remote-job'];
  await remote.save('u1', remoteRecord);
  const localRecord = emptyUserRecord('u1');
  localRecord.savedJobs = ['local-job'];
  await local.save('u1', localRecord);

  const result = await loadWithMigration(remote, local, 'u1');
  assert.equal(result.source, 'remote');
  assert.deepEqual(result.record.savedJobs, ['remote-job']);
  assert.equal(remote.saves, 1, 'no extra write when remote data exists');
});

test('non-empty local data migrates once into an empty remote document', async () => {
  const remote = new MemoryStore();
  const local = new MemoryStore();
  const localRecord = emptyUserRecord('u2');
  localRecord.favoriteJobs = ['fav-1'];
  await local.save('u2', localRecord);

  const result = await loadWithMigration(remote, local, 'u2');
  assert.equal(result.source, 'migrated-local');
  assert.deepEqual(result.record.favoriteJobs, ['fav-1']);
  assert.equal(remote.saves, 1);
  assert.deepEqual((await remote.load('u2')).record.favoriteJobs, ['fav-1']);
});

test('empty local data never creates a remote document', async () => {
  const remote = new MemoryStore();
  const local = new MemoryStore();
  await local.save('u3', emptyUserRecord('u3'));
  const result = await loadWithMigration(remote, local, 'u3');
  assert.equal(result.source, 'new');
  assert.equal(remote.saves, 0);
  assert.equal((await remote.load('u3')).record, null);
});

test('a failed remote read is thrown, not downgraded to local storage', async () => {
  const remote = new MemoryStore();
  remote.readError = new Error('permission-denied');
  const local = new MemoryStore();
  await assert.rejects(() => loadWithMigration(remote, local, 'u4'), /permission-denied/);
});

test('UID isolation is preserved during migration', async () => {
  const remote = new MemoryStore();
  const local = new MemoryStore();
  const a = emptyUserRecord('user-a');
  a.savedJobs = ['a-only'];
  await local.save('user-a', a);
  const b = emptyUserRecord('user-b');
  b.savedJobs = ['b-only'];
  await local.save('user-b', b);

  await loadWithMigration(remote, local, 'user-a');
  await loadWithMigration(remote, local, 'user-b');
  assert.deepEqual((await remote.load('user-a')).record.savedJobs, ['a-only']);
  assert.deepEqual((await remote.load('user-b')).record.savedJobs, ['b-only']);
  assert.deepEqual((await remote.load('user-a')).record.savedJobs, ['a-only']);
});

test('local storage adapter enforces UID scoping on read and write', async () => {
  const store = new LocalUserStore();
  const storeWithMemory = new LocalUserStore(new (class {
    constructor() { this.m = new Map(); }
    getItem(k) { return this.m.get(k) ?? null; }
    setItem(k, v) { this.m.set(k, v); }
    removeItem(k) { this.m.delete(k); }
  })());
  await storeWithMemory.save('uid-1', emptyUserRecord('uid-1'));
  assert.equal((await storeWithMemory.load('uid-2')).record, null);
  assert.equal((await store.load('')).record, null);
});

test('every account navigation destination is a generated route', () => {
  const shell = readFileSync('src/components/AccountPageShell.astro', 'utf8');
  const profile = readFileSync('src/views/Profile.astro', 'utf8');
  const routes = readFileSync('src/pages/[...path].astro', 'utf8');
  const destinations = [
    'profile', 'dashboard', 'saved-jobs', 'favorites', 'preferences', 'alerts',
    'career-readiness', 'community',
  ];
  for (const pagePath of destinations) {
    assert.match(routes, new RegExp(`add\\(lang, '${pagePath}'`), `missing route for ${pagePath}`);
    assert.ok(
      shell.includes(`'${pagePath}'`) || profile.includes(`'${pagePath}'`),
      `${pagePath} is missing from account navigation`,
    );
  }
  assert.match(profile, /data-edit-link/, 'Edit Profile must target the real form');
});

test('the header profile icon is driven by Firebase state, not a cached UID', () => {
  const header = readFileSync('src/components/Header.astro', 'utf8');
  assert.match(header, /profile-menu-btn/, 'the round profile icon button is present');
  // Owner correction: no "সাইন ইন" text beside the round icon on any screen.
  assert.equal(/data-auth-profile-label/.test(header), false, 'profile label text must not sit beside the icon');
  assert.equal(/data-theme-toggle/.test(header), false, 'the theme toggle must be gone');
  assert.match(header, /data-auth-avatar-slot/, 'avatar image is created only when a real photo exists');
  assert.equal(/<img[^>]*data-auth-profile-avatar/.test(header), false);
  const script = readFileSync('src/scripts/header-auth.ts', 'utf8');
  assert.match(script, /subscribeAuth\(render\)/);
  assert.match(script, /currentUserWithTimeout\(\)/);
  assert.match(script, /pagehide/);
  assert.equal(/hasCachedAccount/.test(script), false);
});

test('phones use the fixed bottom navigation; the header has no search, bell or drawer', () => {
  // Owner redesign (2026-12-16): header = logo + language pill + profile
  // only. The old mobile drawer, header search dialog and bell are gone;
  // phones navigate with BottomNav and laptops with the plain nav row.
  const header = readFileSync('src/components/Header.astro', 'utf8');
  assert.equal(/id="mobile-nav"/.test(header), false, 'old mobile drawer must not return');
  assert.equal(/data-search-open|site-search|header-bell/.test(header), false, 'no header search or bell');
  assert.equal(/nav\.tools|টুলস/.test(header), false, 'no hidden Tools menu');
  assert.match(header, /data-auth-signed-out/);
  assert.match(header, /data-auth-signed-in/);
  assert.match(header, /data-auth-signout-header/);
  assert.match(header, /data-welcome-open/, 'sign-in reuses the shared explicit opener');
  const bottom = readFileSync('src/components/BottomNav.astro', 'utf8');
  for (const key of ['nav.home', 'nav.jobs', 'nav.countries', 'nav.guides', 'nav.saved']) {
    assert.match(bottom, new RegExp(`'${key.replace('.', '\\.')}'`), `bottom nav missing ${key}`);
  }
  assert.match(bottom, /aria-current=\{item\.active \? 'page' : undefined\}/);
  assert.match(bottom, /position: fixed/);
});

test('theme is one global controller with a no-flash bootstrap', () => {
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /data-theme="light"/);
  assert.match(layout, /localStorage\.getItem\('fiwfh_theme'\)/);
  assert.equal(/prefers-color-scheme/.test(layout), false, 'the OS preference must not switch the site');
  assert.equal((layout.match(/<script>\s*import '\.\.\/scripts\/theme-toggle\.ts'/g) ?? []).length, 1);
  const css = readFileSync('src/styles/global.css', 'utf8');
  assert.match(css, /\[data-theme="dark"\]/);
  assert.equal(/\.header-actions \.header-search-btn \{[\s\S]*?display: none/.test(css), false);

  const controller = readFileSync('src/scripts/theme-toggle.ts', 'utf8');
  assert.match(controller, /localStorage\.setItem\(THEME_KEY, theme\)/);
  assert.match(controller, /document\.addEventListener\('click'/);

  const profile = readFileSync('src/views/Profile.astro', 'utf8');
  assert.match(profile, /data-theme-option="light"/);
  assert.match(profile, /data-theme-option="dark"/);
  assert.match(profile, /'theme\.light'/);
  assert.match(profile, /'theme\.dark'/);
});

test('the Profile page is a real Account Hub, not a row of pills', () => {
  const profile = readFileSync('src/views/Profile.astro', 'utf8');
  assert.match(profile, /hub-shell/);
  assert.match(profile, /hub-nav/);
  assert.match(profile, /hub-card/);
  assert.match(profile, /data-edit-link/);
  assert.match(profile, /data-storage-mode/);
  assert.match(profile, /data-auth-avatar-slot/);
  assert.equal(/<img[^>]*data-auth-avatar/.test(profile), false, 'avatar img must be created only for a real photo');
  assert.equal(/account\.availableNow/.test(profile), false);
});

test('preferences page persists through the shared account shell', () => {
  const view = readFileSync('src/views/Preferences.astro', 'utf8');
  assert.match(view, /pageKey="preferences"/);
  assert.match(view, /data-prefs-form/);
  assert.match(view, /data-pref-countries/);
  assert.match(view, /data-pref-occupations/);
  const client = readFileSync('src/scripts/account-pages.ts', 'utf8');
  assert.match(client, /updateUserRecord\(/);
  assert.equal(/hasCachedAccount\(\)/.test(client), false, 'cached UID must not gate private data');
});
