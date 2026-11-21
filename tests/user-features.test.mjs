import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  LocalUserStore,
  FirestoreUserStore,
  UserDataError,
  MAX_LIST_ITEMS,
  MAX_NOTIFICATIONS,
  emptyUserRecord,
  isDuplicateNotification,
  isValidUid,
  normalizeUserRecord,
  recordNotificationOnce,
  validateUserRecordForFirestore,
  createUserStore,
} from '../src/lib/user-store.ts';
import { analyseCareer, validateCareerInput } from '../src/lib/career-readiness.ts';
import { OCCUPATIONS } from '../src/data/occupations.ts';
import { COUNTRY_OCCUPATIONS } from '../src/data/country-occupations.ts';
import {
  COMMUNITY_CHANNELS,
  COMMUNITY_CONFIG_ISSUES,
  communityJoinUrl,
  validateCommunityChannels,
} from '../src/data/community.ts';

class FakeStorage {
  constructor() { this.map = new Map(); this.failWrites = false; this.failReads = false; }
  getItem(key) {
    if (this.failReads) throw new Error('read blocked');
    return this.map.has(key) ? this.map.get(key) : null;
  }
  setItem(key, value) {
    if (this.failWrites) throw new Error('quota exceeded');
    this.map.set(key, value);
  }
  removeItem(key) { this.map.delete(key); }
}

const today = '2026-11-20';

test('user records are normalized and cannot impersonate another uid', () => {
  const raw = { uid: 'attacker', savedJobs: ['a', 'a', 4, null] };
  const record = normalizeUserRecord(raw, 'real-user');
  assert.equal(record.uid, 'real-user');
  assert.deepEqual(record.savedJobs, ['a']);
  assert.deepEqual(record.preferences.alerts.countries, []);
  assert.equal(record.career.education, '');
});

test('normalization is idempotent and caps list sizes', () => {
  const record = emptyUserRecord('user-a');
  record.savedJobs = ['x', 'x', 'y'];
  record.notifications = [
    { id: 'n1', jobId: 'j1', kind: 'new-job', createdAt: today, read: false },
    { id: 'n2', jobId: 'j1', kind: 'new-job', createdAt: today, read: true },
    { id: 'bad', jobId: 'j2', kind: 'spam', createdAt: today, read: false },
  ];
  const once = normalizeUserRecord(record, 'user-a');
  const twice = normalizeUserRecord(once, 'user-a');
  assert.deepEqual(twice, once);
  assert.deepEqual(once.savedJobs, ['x', 'y']);
  assert.equal(once.notifications.length, 1, 'duplicate and unsupported notifications are dropped');

  const huge = emptyUserRecord('user-a');
  huge.savedJobs = Array.from({ length: MAX_LIST_ITEMS + 10 }, (_, i) => `j${i}`);
  assert.equal(normalizeUserRecord(huge, 'user-a').savedJobs.length, MAX_LIST_ITEMS);
});

test('saved jobs are unique per user and favorites stay separate', async () => {
  const storage = new FakeStorage();
  const store = new LocalUserStore(storage);
  const a = emptyUserRecord('user-a');
  a.savedJobs = ['job-1', 'job-1'];
  a.favoriteJobs = ['job-2'];
  await store.save('user-a', a);

  const loaded = await store.load('user-a');
  assert.equal(loaded.warning, null);
  assert.deepEqual(loaded.record.savedJobs, ['job-1']);
  assert.deepEqual(loaded.record.favoriteJobs, ['job-2']);
  assert.equal((await store.load('user-b')).record, null);

  const b = emptyUserRecord('user-b');
  b.savedJobs = ['job-3'];
  await store.save('user-b', b);
  assert.deepEqual((await store.load('user-b')).record.savedJobs, ['job-3']);
  assert.deepEqual((await store.load('user-a')).record.savedJobs, ['job-1']);
});

test('signed-out callers and invalid uids have no data access', async () => {
  const store = new LocalUserStore(new FakeStorage());
  assert.deepEqual(await store.load(''), { record: null, warning: null });
  await assert.rejects(() => store.save('', emptyUserRecord('')), UserDataError);
  assert.equal(isValidUid('../admin'), false);
  await assert.rejects(() => store.load('../admin'), (e) => e.code === 'invalid-uid');
  await assert.rejects(() => store.save('bad/uid', emptyUserRecord('bad/uid')), (e) => e.code === 'invalid-uid');
});

test('corrupt local data is reported and preserved, never overwritten', async () => {
  const storage = new FakeStorage();
  const store = new LocalUserStore(storage);
  storage.setItem('fiwfh_user_user-a', '{not json');
  const first = await store.load('user-a');
  assert.equal(first.record, null);
  assert.equal(first.warning, 'corrupt');
  assert.equal(storage.getItem('fiwfh_user_user-a'), '{not json', 'original bytes remain available');
  assert.equal(storage.getItem('fiwfh_user_user-a_corrupt'), '{not json');
  storage.setItem('fiwfh_user_user-a_corrupt', 'DO NOT REPLACE');
  await store.load('user-a');
  assert.equal(storage.getItem('fiwfh_user_user-a_corrupt'), 'DO NOT REPLACE');
});

test('unavailable storage and failed writes are honest and recoverable', async () => {
  const missing = new LocalUserStore();
  assert.equal((await missing.load('user-a')).warning, 'unavailable');

  const storage = new FakeStorage();
  const store = new LocalUserStore(storage);
  const original = emptyUserRecord('user-a');
  original.savedJobs = ['precious'];
  await store.save('user-a', original);
  storage.failWrites = true;
  await assert.rejects(() => store.save('user-a', { ...original, savedJobs: [] }), (e) => e.code === 'write-failed');
  storage.failWrites = false;
  assert.deepEqual((await store.load('user-a')).record.savedJobs, ['precious'], 'old data survived');

  storage.failReads = true;
  assert.equal((await store.load('user-a')).warning, 'unavailable');
});

test('invalid records are rejected before any adapter writes', async () => {
  const record = emptyUserRecord('user-a');
  record.savedJobs = ['ok', 42];
  const issues = validateUserRecordForFirestore(record, 'user-a');
  assert.ok(issues.some((i) => /savedJobs/.test(i)));
  // The adapter sanitizes first, so a malformed value becomes a safe value
  // rather than being written as-is or silently dropped as a whole record.
  const storage = new FakeStorage();
  const store = new LocalUserStore(storage);
  await store.save('user-a', record);
  assert.deepEqual(JSON.parse(storage.getItem('fiwfh_user_user-a')).savedJobs, ['ok']);

  const impersonating = emptyUserRecord('user-a');
  impersonating.uid = 'user-b';
  assert.ok(validateUserRecordForFirestore(impersonating, 'user-a').some((i) => /uid/.test(i)));

  // UID validation happens before the Firestore SDK is imported, so this is
  // offline and cannot reach a real project.
  const firestore = new FirestoreUserStore();
  await assert.rejects(() => firestore.save('bad/uid', emptyUserRecord('bad/uid')), (e) => e.code === 'invalid-uid');
});

test('the store factory selects the adapter and exposes the mode in HTML', () => {
  assert.equal(createUserStore(false) instanceof LocalUserStore, true);
  assert.equal(createUserStore(true) instanceof FirestoreUserStore, true);
  const layout = readFileSync('src/layouts/MainLayout.astro', 'utf8');
  assert.match(layout, /data-firestore=\{USE_FIRESTORE \? 'true' : 'false'\}/);
  const config = readFileSync('src/lib/firebase-config.ts', 'utf8');
  assert.match(config, /PUBLIC_FIREBASE_USE_FIRESTORE/);
});

test('duplicate notifications are prevented by job id and kind', () => {
  const history = [{ id: 'n1', jobId: 'job-1', kind: 'new-job', createdAt: today, read: false }];
  assert.equal(isDuplicateNotification(history, 'job-1', 'new-job'), true);
  assert.equal(isDuplicateNotification(history, 'job-1', 'deadline'), false);
  assert.equal(isDuplicateNotification(history, 'job-2', 'new-job'), false);
});

test('notifications are appended once and capped without fake events', () => {
  const base = emptyUserRecord('user-a');
  const first = { id: 'n1', jobId: 'job-1', kind: 'new-job', createdAt: today, read: false };
  const once = recordNotificationOnce(base, first);
  assert.equal(once.added, true);
  assert.deepEqual(once.record.notifications, [first]);

  const again = recordNotificationOnce(once.record, { ...first, id: 'n2' });
  assert.equal(again.added, false);
  assert.equal(again.record, once.record, 'a duplicate must not change the record');

  const otherKind = recordNotificationOnce(once.record, { ...first, id: 'n3', kind: 'deadline' });
  assert.equal(otherKind.added, true);

  const full = emptyUserRecord('user-a');
  full.notifications = Array.from({ length: MAX_NOTIFICATIONS + 10 }, (_, i) => ({
    id: `n${i}`, jobId: `job-${i}`, kind: 'new-job', createdAt: today, read: false,
  }));
  const capped = recordNotificationOnce(full, { id: 'last', jobId: 'last', kind: 'new-job', createdAt: today, read: false });
  assert.equal(capped.record.notifications.length, MAX_NOTIFICATIONS);
  assert.equal(capped.record.notifications.at(-1).jobId, 'last');
});

test('career analysis never invents requirements and keeps unknown states', () => {
  const profile = {
    education: '',
    qualifications: '',
    experience: '',
    skills: 'baking',
    languages: '',
    licenses: '',
    targetCountries: ['canada', 'japan'],
    targetOccupations: ['baker', 'unknown-job'],
    updatedAt: today,
  };
  const report = analyseCareer(profile, OCCUPATIONS, COUNTRY_OCCUPATIONS, today, 'en');
  assert.ok(report.provided.some((i) => i.status === 'unknown'));
  assert.ok(report.gaps.some((i) => /No verified FIWFH occupation information/.test(i.value)));
  assert.ok(report.matched.some((i) => i.status === 'not-verified'));
  assert.ok(report.matched.some((i) => i.status === 'verified' && i.evidenceUrl));
  assert.equal(report.matched.some((i) => /eligible|qualify/i.test(i.value)), false);
  assert.match(report.disclaimer, /not a job, visa or eligibility decision/i);
});

test('career input validation blocks empty targets and oversized text', () => {
  const base = {
    education: '', qualifications: '', experience: '', skills: '', languages: '', licenses: '',
    targetCountries: [], targetOccupations: ['baker'],
  };
  assert.equal(validateCareerInput(base), null);
  assert.equal(validateCareerInput({ ...base, targetOccupations: [] }), 'no-occupation');
  assert.equal(validateCareerInput({ ...base, education: 'x'.repeat(4001) }), 'too-long');
});

test('Firestore rules are uid-scoped, structure-checked and deny unrelated paths', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /request\.auth\.uid == userId/);
  assert.match(rules, /allow list: if false/);
  assert.match(rules, /allow read, write: if false/);
  assert.match(rules, /keys\(\)\.hasOnly/);
  // UID format is now checked by the reusable isUid() helper, which signedInAs()
  // calls with the {userId} wildcard from the nested match.
  assert.match(rules, /uid\.matches\('\^\[A-Za-z0-9_-\]\{1,128\}\$'\)/);
  assert.match(rules, /isUid\(userId\)/);
  assert.equal(/allow read, write: if true/.test(rules), false);
  assert.equal(/allow get: if true/.test(rules), false);
});

test('community registry validates cleanly and only owner links become buttons', () => {
  assert.deepEqual(COMMUNITY_CONFIG_ISSUES, []);
  assert.equal(validateCommunityChannels([]).length, 0);
  const broken = [{ ...COMMUNITY_CHANNELS[0], url: 'https://example.com/join' }];
  assert.ok(validateCommunityChannels(broken).some((i) => /allowed host/.test(i.message)));
  for (const channel of COMMUNITY_CHANNELS) {
    assert.equal(communityJoinUrl(channel), channel.url);
  }
  const group = COMMUNITY_CHANNELS.find((c) => c.id === 'telegram-group');
  assert.equal(group.url, 'https://t.me/+VO3bXku2SJVkYTll');
  assert.equal(communityJoinUrl(group), group.url);
  const source = readFileSync('src/data/community.ts', 'utf8');
  assert.match(source, /id: 'whatsapp-community'/);
  assert.match(source, /https:\/\/t\.me\/\+VO3bXku2SJVkYTll/);
  assert.match(source, /https:\/\/t\.me\/fiwfhofficial/);
  assert.match(source, /https:\/\/whatsapp\.com\/channel\/0029VbBfaxCKLaHuPjNQ1y1z/);
  assert.match(source, /https:\/\/chat\.whatsapp\.com\/EpXnt44iyCR5sRRqJ9zhD3/);
});
