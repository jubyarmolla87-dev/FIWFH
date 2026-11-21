import test from 'node:test';
import assert from 'node:assert/strict';

import {
  appendDeliveryToUserRecord,
  createDeliveryState,
  deliverNotification,
  deliverySkipReason,
  jobMatchesPreferences,
  lastDeliveryStatus,
  makeNotificationPayload,
} from '../src/lib/notifications.ts';
import { emptyUserRecord } from '../src/lib/user-store.ts';

const enabledAll = {
  enabled: true,
  countries: [],
  occupations: [],
  categories: [],
};

function payload(overrides = {}) {
  return makeNotificationPayload({
    uid: 'user-a',
    jobId: 'job-1',
    kind: 'new-job',
    title: 'Baker',
    url: '/bn/jobs/canada-baker/',
    country: 'canada',
    occupation: 'baker',
    category: 'hospitality',
    createdAt: '2026-11-20',
    ...overrides,
  });
}

function provider(succeed = true) {
  const calls = [];
  return {
    id: 'test-provider',
    calls,
    async send(sent) {
      calls.push(sent);
      if (!succeed) throw new Error('provider down');
    },
  };
}

test('payloads carry a UID-scoped idempotency key and reject unsafe input', () => {
  const p = payload();
  assert.equal(p.idempotencyKey, 'user-a:job-1:new-job');
  assert.throws(() => payload({ uid: '../admin' }), /UID/);
  assert.throws(() => payload({ jobId: '' }), /required/);
  assert.throws(() => payload({ url: 'javascript:alert(1)' }), /http\(s\)/);
});

test('missing provider is an honest skip, never a fake delivery', async () => {
  const result = await deliverNotification({
    payload: payload(), preferences: enabledAll, provider: null,
    state: createDeliveryState(), history: [],
  });
  assert.equal(result.status, 'skipped');
  assert.equal(result.reason, 'no-provider');
  assert.equal(result.attempts, 0);
});

test('disabled preferences block delivery and preference matching is explicit', () => {
  assert.equal(jobMatchesPreferences({ country: 'canada', occupation: 'baker', category: 'hospitality' }, { ...enabledAll, enabled: false }), false);
  assert.equal(jobMatchesPreferences({ country: 'canada', occupation: 'baker', category: 'hospitality' }, enabledAll), true);
  assert.equal(jobMatchesPreferences({ country: 'japan', occupation: 'nurse', category: 'health' }, { ...enabledAll, countries: ['canada'] }), false);
  assert.equal(jobMatchesPreferences({ country: 'canada', occupation: 'nurse', category: 'health' }, { ...enabledAll, countries: ['canada'] }), true);
  assert.equal(jobMatchesPreferences({ country: 'japan', occupation: 'baker', category: 'health' }, { ...enabledAll, occupations: ['baker'] }), true);
  assert.equal(jobMatchesPreferences({ country: 'japan', occupation: 'nurse', category: 'hospitality' }, { ...enabledAll, categories: ['hospitality'] }), true);
});

test('disabled preferences produce a skip before the provider is called', async () => {
  const p = provider();
  const result = await deliverNotification({
    payload: payload(), preferences: { ...enabledAll, enabled: false }, provider: p,
    state: createDeliveryState(), history: [],
  });
  assert.equal(result.reason, 'alerts-disabled');
  assert.equal(p.calls.length, 0);
});

test('a job outside selected countries and occupations is skipped', async () => {
  const p = provider();
  const result = await deliverNotification({
    payload: payload({ country: 'japan', occupation: 'nurse', category: 'health' }),
    preferences: { enabled: true, countries: ['canada'], occupations: ['baker'], categories: [] },
    provider: p, state: createDeliveryState(), history: [],
  });
  assert.equal(result.reason, 'preference-mismatch');
  assert.equal(p.calls.length, 0);
});

test('delivery is idempotent across retries, state and persisted history', async () => {
  const p = payload();
  const providerOne = provider();
  const state = createDeliveryState();
  const first = await deliverNotification({
    payload: p, preferences: enabledAll, provider: providerOne, state, history: [],
  });
  assert.equal(first.status, 'sent');
  assert.equal(first.attempts, 1);

  const second = await deliverNotification({
    payload: p, preferences: enabledAll, provider: provider(), state, history: [],
  });
  assert.equal(second.reason, 'duplicate');
  assert.equal(second.attempts, 0);

  const freshState = createDeliveryState();
  const fromHistory = deliverySkipReason(p, enabledAll, freshState, [
    { id: 'n1', jobId: 'job-1', kind: 'new-job', createdAt: '2026-11-20', read: false },
  ], provider());
  assert.equal(fromHistory, 'duplicate');

  // An existing deadline notification must not block a new-job notification.
  assert.equal(deliverySkipReason(payload({ kind: 'deadline' }), enabledAll, freshState, [
    { id: 'n1', jobId: 'job-1', kind: 'new-job', createdAt: '2026-11-20', read: false },
  ], provider()), null);
  // The last *attempt* was a duplicate skip, but the successful delivery is
  // still recorded as sent and must never be replayed.
  assert.equal(lastDeliveryStatus(state, p.idempotencyKey).status, 'skipped');
  assert.equal(state.sent.has(p.idempotencyKey), true);
  assert.equal(state.attempts.get(p.idempotencyKey), 1);
});

test('a failing provider is retried up to the cap and never reported as sent', async () => {
  const p = payload();
  const failing = provider(false);
  const state = createDeliveryState();
  const result = await deliverNotification({
    payload: p, preferences: enabledAll, provider: failing, state, history: [], maxAttempts: 3,
  });
  assert.equal(result.status, 'failed');
  assert.equal(result.reason, 'provider-error');
  assert.equal(result.attempts, 3);
  assert.equal(failing.calls.length, 3);
  assert.equal(state.sent.has(p.idempotencyKey), false);
  assert.equal(appendDeliveryToUserRecord(emptyUserRecord('user-a'), p, result).notifications.length, 0);
});

test('a retry can succeed and is recorded only once', async () => {
  const p = payload();
  let calls = 0;
  const flaky = {
    id: 'flaky',
    async send() { calls += 1; if (calls < 2) throw new Error('temporary'); },
  };
  const state = createDeliveryState();
  const result = await deliverNotification({
    payload: p, preferences: enabledAll, provider: flaky, state, history: [],
  });
  assert.equal(result.status, 'sent');
  assert.equal(result.attempts, 2);
  const record = appendDeliveryToUserRecord(emptyUserRecord('user-a'), p, result);
  assert.equal(record.notifications.length, 1);
  assert.equal(record.notifications[0].id, p.idempotencyKey);
  const again = appendDeliveryToUserRecord(record, p, result);
  assert.equal(again.notifications.length, 1, 'a repeated append is ignored');
});

test('notifications are isolated by uid even for the same job', () => {
  assert.notEqual(payload({ uid: 'user-a' }).idempotencyKey, payload({ uid: 'user-b' }).idempotencyKey);
});
