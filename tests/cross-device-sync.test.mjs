/**
 * Cross-device sync selection: Firestore is the store whenever Firebase is
 * configured, with PUBLIC_FIREBASE_USE_FIRESTORE=false kept as the only
 * kill-switch. Unconfigured builds (tests, previews without a project)
 * stay browser-local exactly as before, and signed-out visitors never
 * touch the user store at all.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { resolveUseFirestore, USE_FIRESTORE, FIREBASE_CONFIGURED } from '../src/lib/firebase-config.ts';
import { createUserStore, LocalUserStore, FirestoreUserStore } from '../src/lib/user-store.ts';

test('sync is on when configured, off only via the kill-switch or no config', () => {
  assert.equal(resolveUseFirestore('', true), true);
  assert.equal(resolveUseFirestore('true', true), true);
  assert.equal(resolveUseFirestore('false', true), false);
  assert.equal(resolveUseFirestore(' FALSE ', true), false);
  assert.equal(resolveUseFirestore('', false), false);
  assert.equal(resolveUseFirestore('true', false), false);
});

test('this test environment stays local (no Firebase project configured)', () => {
  assert.equal(FIREBASE_CONFIGURED, false);
  assert.equal(USE_FIRESTORE, false);
  assert.equal(createUserStore(USE_FIRESTORE) instanceof LocalUserStore, true);
  assert.equal(createUserStore(true) instanceof FirestoreUserStore, true);
});

test('the flag wiring is pinned in config, layout and rules comments', () => {
  const config = readFileSync('src/lib/firebase-config.ts', 'utf8');
  assert.match(config, /resolveUseFirestore\(read\('PUBLIC_FIREBASE_USE_FIRESTORE'\), FIREBASE_CONFIGURED\)/);
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /data-firestore=\{USE_FIRESTORE \? 'true' : 'false'\}/);
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /Cross-device sync enabled 2026-12-15/);
  // User records remain owner-only in the published rules.
  assert.match(rules, /allow create, update: if signedInAs\(userId\) && validUser\(userId\);/);
  assert.match(rules, /allow list: if false;/);
});
