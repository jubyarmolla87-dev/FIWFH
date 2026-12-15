/**
 * Visitor job alerts: validation, matching, dedupe, digest content and the
 * server sender's armed/unarmed behaviour. Nothing here touches the
 * network — the handler's Firestore/Resend/feed dependencies are fakes,
 * and the arming env vars are plain test strings.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  buildSubscriptionDoc,
  generateUnsubscribeToken,
  isValidAlertEmail,
  newJobsForSubscription,
  subscriptionMatchesJob,
  unsubscribePath,
  validateAlertSubscription,
} from '../src/lib/alert-subscriptions.ts';
import {
  subscriptionMatchesJob as serverMatches,
  newJobsForSubscription as serverNewJobs,
  unsubscribePath as serverUnsubscribePath,
} from '../api/_lib/alerts/matching.mjs';
import { buildDigestEmail } from '../api/_lib/alerts/mailer.mjs';
import { firestoreFieldsToObject, jsToFirestoreValue, firestoreValueToJs } from '../api/_lib/alerts/firestore-rest.mjs';
import { createAlertsHandler, missingAlertEnv } from '../api/_lib/alerts/handler.mjs';

const COUNTRIES = ['malaysia', 'canada'];
const SECTORS = ['welding', 'construction'];

test('email validation accepts real addresses and rejects junk', () => {
  assert.equal(isValidAlertEmail('person@example.com'), true);
  assert.equal(isValidAlertEmail('  Person+Job@Example.COM '), true);
  assert.equal(isValidAlertEmail('not-an-email'), false);
  assert.equal(isValidAlertEmail('a@b'), false);
  assert.equal(isValidAlertEmail('a@@example.com'), false);
  assert.equal(isValidAlertEmail(''), false);
  assert.equal(isValidAlertEmail(42), false);
  assert.equal(isValidAlertEmail(`${'a'.repeat(250)}@example.com`), false);
});

test('subscription validation checks email, registries and language', () => {
  const good = { email: 'a@example.com', countries: ['malaysia'], sectors: ['welding'], lang: 'bn' };
  assert.deepEqual(validateAlertSubscription(good, COUNTRIES, SECTORS), []);
  assert.deepEqual(
    validateAlertSubscription({ ...good, countries: ['atlantis'] }, COUNTRIES, SECTORS),
    ['countries'],
  );
  assert.deepEqual(
    validateAlertSubscription({ ...good, sectors: ['astrology'] }, COUNTRIES, SECTORS),
    ['sectors'],
  );
  assert.deepEqual(validateAlertSubscription({ ...good, lang: 'xx' }, COUNTRIES, SECTORS), ['lang']);
  // Empty selections are valid: follow everything.
  assert.deepEqual(
    validateAlertSubscription({ email: 'a@example.com', countries: [], sectors: [], lang: 'en' }, COUNTRIES, SECTORS),
    [],
  );
});

test('matching: empty follows all, otherwise country OR sector', () => {
  const job = { country: 'malaysia', sector: 'welding' };
  assert.equal(subscriptionMatchesJob({ countries: [], sectors: [] }, job), true);
  assert.equal(subscriptionMatchesJob({ countries: ['malaysia'], sectors: [] }, job), true);
  assert.equal(subscriptionMatchesJob({ countries: [], sectors: ['welding'] }, job), true);
  assert.equal(subscriptionMatchesJob({ countries: ['canada'], sectors: ['construction'] }, job), false);
});

test('client and server matching stay in parity', () => {
  const cases = [
    [{ countries: [], sectors: [] }, { country: 'x', sector: 'y' }],
    [{ countries: ['malaysia'], sectors: [] }, { country: 'malaysia', sector: 'z' }],
    [{ countries: [], sectors: ['welding'] }, { country: 'q', sector: 'welding' }],
    [{ countries: ['canada'], sectors: ['construction'] }, { country: 'malaysia', sector: 'welding' }],
  ];
  for (const [sub, job] of cases) assert.equal(subscriptionMatchesJob(sub, job), serverMatches(sub, job));
  assert.equal(unsubscribePath('bn', 'id1', 'tok'), serverUnsubscribePath('bn', 'id1', 'tok'));
  assert.equal(unsubscribePath('en', 'id1', 'tok'), serverUnsubscribePath('en', 'id1', 'tok'));
});

test('new jobs exclude already-sent and pre-subscription jobs', () => {
  const sub = {
    email: 'a@example.com', countries: ['malaysia'], sectors: [], lang: 'bn',
    token: 't'.repeat(64), active: true,
    createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z',
    sentJobIds: ['already'],
  };
  const jobs = [
    { id: 'fresh', country: 'malaysia', sector: 'welding', publishedAt: '2026-12-10' },
    { id: 'already', country: 'malaysia', sector: 'welding', publishedAt: '2026-12-11' },
    { id: 'before-sub', country: 'malaysia', sector: 'welding', publishedAt: '2026-11-20' },
    { id: 'other-country', country: 'canada', sector: 'welding', publishedAt: '2026-12-12' },
  ];
  assert.deepEqual(newJobsForSubscription(sub, jobs).map((j) => j.id), ['fresh']);
  assert.deepEqual(serverNewJobs(sub, jobs).map((j) => j.id), ['fresh']);
});

test('token and stored doc shape', () => {
  const token = generateUnsubscribeToken();
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.notEqual(generateUnsubscribeToken(), token);
  const doc = buildSubscriptionDoc(
    { email: '  A@Example.com ', countries: ['malaysia', 'malaysia'], sectors: [], lang: 'en' },
    token,
    '2026-12-15T00:00:00.000Z',
  );
  assert.equal(doc.email, 'a@example.com');
  assert.deepEqual(doc.countries, ['malaysia']);
  assert.equal(doc.active, true);
  assert.deepEqual(doc.sentJobIds, []);
  assert.match(unsubscribePath('bn', 'abc', token), /^\/bn\/alerts\/\?unsub=abc&t=[0-9a-f]{64}$/);
  assert.match(unsubscribePath('en', 'abc', token), /^\/alerts\/\?unsub=abc&t=/);
});

test('digest emails are localised and always carry the unsubscribe link', () => {
  const jobs = [
    { id: 'job-1', titleBn: 'ওয়েল্ডার <b>দরকার</b>', titleEn: 'Welder needed', country: 'malaysia', sector: 'welding', publishedAt: '2026-12-10', deadline: '2027-01-01' },
  ];
  const bn = buildDigestEmail({ id: 'sub1', token: 'tok123', lang: 'bn', email: 'a@example.com' }, jobs, {});
  assert.match(bn.subject, /FIWFH/);
  assert.ok(bn.text.includes('/bn/jobs/job-1/'));
  assert.ok(bn.text.includes('unsub=sub1&t=tok123'));
  assert.ok(bn.html.includes('unsub=sub1&amp;t=tok123'));
  assert.ok(!bn.html.includes('<b>দরকার</b>'), 'titles must be HTML-escaped');

  const en = buildDigestEmail({ id: 'sub2', token: 'tok456', lang: 'en', email: 'a@example.com' }, jobs, {});
  assert.ok(en.text.includes('/jobs/job-1/'));
  assert.ok(!en.text.includes('/bn/jobs/job-1/'));
  assert.ok(en.text.includes('unsub=sub2&t=tok456'));
});

test('firestore value conversion round-trips subscription fields', () => {
  const fields = {
    email: { stringValue: 'a@example.com' },
    active: { booleanValue: true },
    sentJobIds: { arrayValue: { values: [{ stringValue: 'job-1' }] } },
    lang: { stringValue: 'bn' },
  };
  const obj = firestoreFieldsToObject(fields);
  assert.deepEqual(obj, { email: 'a@example.com', active: true, sentJobIds: ['job-1'], lang: 'bn' });
  for (const [key, value] of Object.entries(obj)) {
    assert.deepEqual(firestoreValueToJs(jsToFirestoreValue(value)), value);
  }
});

function fakeRes() {
  return {
    statusCode: 0,
    body: '',
    headers: {},
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(body) { this.body = body; },
  };
}

const ARMED_ENV = {
  RESEND_API_KEY: 're_test_key',
  ALERTS_FROM_EMAIL: 'FIWFH Alerts <alerts@fiwfhly.cv>',
  FIREBASE_SERVICE_ACCOUNT_JSON: '{"client_email":"x@example.iam.gserviceaccount.com","private_key":"k","project_id":"p"}',
  CRON_SECRET: 's3cret',
};

test('sender reports unarmed honestly until the owner configures env vars', async () => {
  assert.deepEqual(missingAlertEnv({}), ['RESEND_API_KEY', 'ALERTS_FROM_EMAIL', 'FIREBASE_SERVICE_ACCOUNT_JSON']);
  const handler = createAlertsHandler({ env: {} });
  const res = fakeRes();
  await handler({ url: '/api/alerts-cron?status=1', headers: {} }, res);
  assert.equal(res.statusCode, 200);
  const status = JSON.parse(res.body);
  assert.equal(status.armed, false);
  assert.ok(status.missing.includes('RESEND_API_KEY'));

  const runRes = fakeRes();
  await handler({ url: '/api/alerts-cron', headers: {} }, runRes);
  assert.equal(runRes.statusCode, 503);
  assert.equal(JSON.parse(runRes.body).armed, false);
});

test('sender requires the cron secret and emails only new matches once', async () => {
  const feedJobs = [
    { id: 'my-job', titleBn: 'মালয়েশিয়ায় ওয়েল্ডার', titleEn: 'Welder in Malaysia', country: 'malaysia', sector: 'welding', publishedAt: '2026-12-10' },
    { id: 'ca-weld', titleBn: 'কানাডায় ওয়েল্ডার', titleEn: 'Welder in Canada', country: 'canada', sector: 'welding', publishedAt: '2026-12-11' },
    { id: 'old-my', titleBn: 'আগের', titleEn: 'Old', country: 'malaysia', sector: 'construction', publishedAt: '2026-12-05' },
  ];
  const subs = [
    {
      id: 's1', email: 'one@example.com', countries: ['malaysia'], sectors: [], lang: 'bn',
      token: 'a'.repeat(64), active: true, createdAt: '2026-12-01T00:00:00.000Z', sentJobIds: ['old-my'],
    },
    {
      id: 's2', email: 'two@example.com', countries: [], sectors: ['welding'], lang: 'en',
      token: 'b'.repeat(64), active: true, createdAt: '2026-12-01T00:00:00.000Z', sentJobIds: [],
    },
    {
      id: 's3', email: 'off@example.com', countries: ['malaysia'], sectors: [], lang: 'en',
      token: 'c'.repeat(64), active: false, createdAt: '2026-12-01T00:00:00.000Z', sentJobIds: [],
    },
  ];
  const sentEmails = [];
  const patches = [];
  const handler = createAlertsHandler({
    env: ARMED_ENV,
    fetchImpl: async () => ({ ok: true, json: async () => ({ jobs: feedJobs }) }),
    parseServiceAccount: () => ({ projectId: 'test-project' }),
    getAccessToken: async () => 'test-token',
    listSubscriptions: async () => subs,
    patchSubscription: async (args) => { patches.push(args); },
    sendViaResend: async (args) => { sentEmails.push(args); },
  });

  const denied = fakeRes();
  await handler({ url: '/api/alerts-cron', headers: {} }, denied);
  assert.equal(denied.statusCode, 401);
  assert.equal(sentEmails.length, 0);

  const res = fakeRes();
  await handler({ url: '/api/alerts-cron', headers: { authorization: 'Bearer s3cret' } }, res);
  assert.equal(res.statusCode, 200);
  const summary = JSON.parse(res.body);
  assert.deepEqual(
    { checked: summary.checked, sent: summary.sent, failed: summary.failed },
    { checked: 2, sent: 2, failed: 0 },
  );
  // s1 (Malaysia) gets only my-job; s2 (welding) gets both welding jobs.
  assert.equal(sentEmails.length, 2);
  assert.ok(sentEmails[0].email.text.includes('/bn/jobs/my-job/'));
  assert.ok(sentEmails[0].email.text.includes('unsub=s1&t='));
  assert.ok(sentEmails[1].email.text.includes('/jobs/ca-weld/'));
  // sent ids recorded for both, inactive s3 untouched.
  assert.deepEqual(patches.map((p) => p.id).sort(), ['s1', 's2']);
  assert.ok(patches.find((p) => p.id === 's1').fields.sentJobIds.includes('my-job'));
  assert.ok(patches.find((p) => p.id === 's1').fields.sentJobIds.includes('old-my'));
});

test('signed-out account lockout never disables the visitor alert form', () => {
  const accountPages = readFileSync('src/scripts/account-pages.ts', 'utf8');
  assert.match(accountPages, /isVisitorAlertControl/);
  assert.match(accountPages, /closest\('\[data-alerts-subscribe-form\]'\)/);
  const alertsView = readFileSync('src/views/Alerts.astro', 'utf8');
  assert.match(alertsView, /data-alerts-subscribe-form/);
  assert.match(alertsView, /alert-subscribe\.ts/);
});

test('rules and CSP pin the subscription surface', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  assert.match(rules, /match \/alertSubscriptions\/\{subscriptionId\}/);
  assert.match(rules, /allow create: if validSubscriptionCreate\(\);/);
  assert.match(rules, /allow update: if validDeactivation\(\);/);
  assert.match(rules, /allow get, list: if false;/);
  const vercel = readFileSync('vercel.json', 'utf8');
  assert.ok(vercel.includes('https://firestore.googleapis.com'), 'vercel CSP must allow Firestore');
  assert.ok(vercel.includes('/api/alerts-cron'), 'daily cron must be scheduled');
  const headers = readFileSync('public/_headers', 'utf8');
  assert.ok(headers.includes('https://firestore.googleapis.com'), 'Cloudflare CSP mirror must allow Firestore');
});
