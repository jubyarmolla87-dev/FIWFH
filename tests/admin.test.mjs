/**
 * Owner admin panel: shared validation rules, Markdown round-trip over every
 * real job file, Firebase-token verification, and the server denial proof —
 * a valid token for any account other than jubyarmolla87@gmail.com is
 * refused (403) before the GitHub client is even constructed.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { generateKeyPairSync, sign } from 'node:crypto';

import {
  normalizeJobInput,
  validateJob,
  todayInDhaka,
  addDays,
} from '../src/lib/admin/job-validation.mjs';
import { parseJobMarkdown, serializeJobMarkdown } from '../src/lib/admin/job-markdown.mjs';
import {
  validateAdminSettings,
  serializeAdminSettings,
  parseAdminSettings,
  isAllowedCommunityUrl as adminIsAllowed,
} from '../src/lib/admin/settings-validation.mjs';
import { REGISTRIES } from '../src/lib/admin/registries.mjs';

import { COUNTRIES } from '../src/data/countries.ts';
import { SECTORS } from '../src/data/sectors.ts';
import { LANGUAGES } from '../src/data/languages.ts';
import { OCCUPATIONS } from '../src/data/occupations.ts';
import { WORK_ROUTES } from '../src/data/work-routes.ts';
import { COMMUNITY_CHANNELS, isAllowedCommunityUrl } from '../src/data/community.ts';
import { ADMIN_SETTINGS } from '../src/data/admin-settings.ts';

import {
  ADMIN_EMAIL,
  verifyFirebaseIdToken,
  isAdminEmail,
  _resetJwksCacheForTests,
} from '../api/_lib/auth.mjs';
import { createAdminHandler } from '../api/_lib/handler.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

/* ------------------------------------------------------------- job builder */

const validJob = (overrides = {}) => normalizeJobInput({
  status: 'draft',
  verification: 'B',
  title: { en: 'Baker', bn: 'বেকার' },
  occupation: { en: 'Baker', bn: 'বেকার' },
  sector: 'hospitality',
  region: 'north-america',
  country: 'canada',
  jobType: 'full-time',
  employerName: 'Example Bakery Inc',
  summary: { en: 'Baker in Winnipeg. Not stated.', bn: 'উইনিপেগে বেকার। উল্লেখ নেই।' },
  sources: [{ title: 'Employer careers', url: 'https://example.com/job', type: 'employer', accessedAt: '2026-12-01', claims: 'Title and employer visible.' }],
  lastVerifiedAt: '2026-12-01',
  reviewDueAt: '2026-12-08',
  publishedAt: '2026-12-01',
  ...overrides,
});

const fields = (errors) => errors.map((e) => e.field);

/* ---------------------------------------------------------------- validator */

test('a complete draft job passes the admin rules', () => {
  assert.deepEqual(validateJob(validJob(), REGISTRIES), []);
});

test('level C can never be published, and published needs approval + application URL', () => {
  assert.ok(fields(validateJob(validJob({ status: 'published', verification: 'C', ownerApproved: true, applicationUrl: 'https://example.com/apply' }), REGISTRIES)).includes('verification'));
  assert.ok(fields(validateJob(validJob({ status: 'published', ownerApproved: false, applicationUrl: 'https://example.com/apply' }), REGISTRIES)).includes('ownerApproved'));
  assert.ok(fields(validateJob(validJob({ status: 'published', ownerApproved: true }), REGISTRIES)).includes('applicationUrl'));
  assert.deepEqual(validateJob(validJob({ status: 'published', ownerApproved: true, applicationUrl: 'https://example.com/apply' }), REGISTRIES), []);
});

test('restricted postings must keep their restriction note and evidence', () => {
  const noNote = validJob({ internationalApplicants: 'restricted', internationalEvidence: 'Citizens only.' });
  assert.ok(fields(validateJob(noNote, REGISTRIES)).includes('restrictionNote'));
  const noEvidence = validJob({
    internationalApplicants: 'restricted',
    restrictionNote: { en: 'Open to Canadian citizens only.', bn: 'শুধু কানাডার নাগরিকদের জন্য।' },
  });
  assert.ok(fields(validateJob(noEvidence, REGISTRIES)).includes('internationalEvidence'));
  const ok = validJob({
    internationalApplicants: 'restricted',
    internationalEvidence: 'Citizens only.',
    restrictionNote: { en: 'Open to Canadian citizens only.', bn: 'শুধু কানাডার নাগরিকদের জন্য।' },
  });
  assert.deepEqual(validateJob(ok, REGISTRIES), []);
});

test('every affirmative claim needs its quotation', () => {
  assert.ok(fields(validateJob(validJob({ eligibility: 'explicitly-open' }), REGISTRIES)).includes('eligibilityEvidence'));
  assert.ok(fields(validateJob(validJob({ qualificationLevel: 'degree' }), REGISTRIES)).includes('qualificationEvidence'));
  assert.ok(fields(validateJob(validJob({ bangladeshEligible: 'yes' }), REGISTRIES)).includes('bangladeshEvidence'));
  assert.ok(fields(validateJob(validJob({ visaSupport: 'employer-assisted' }), REGISTRIES)).includes('visaEvidence'));
  assert.ok(fields(validateJob(validJob({ occupationId: 'baker' }), REGISTRIES)).includes('mappingEvidence'));
});

test('dates, URLs, salary and bilingual pairs are enforced', () => {
  assert.ok(fields(validateJob(validJob({ deadline: '2026-02-30' }), REGISTRIES)).includes('deadline'));
  assert.ok(fields(validateJob(validJob({ applicationUrl: 'http://example.com/apply' }), REGISTRIES)).includes('applicationUrl'));
  assert.ok(fields(validateJob(validJob({ applicationUrl: 'javascript:alert(1)' }), REGISTRIES)).includes('applicationUrl'));
  assert.ok(fields(validateJob(validJob({ salaryMin: 2000, salaryMax: 1000, currency: 'CAD' }), REGISTRIES)).includes('salaryMax'));
  assert.ok(fields(validateJob(validJob({ title: { en: 'Only English', bn: '' } }), REGISTRIES)).includes('title'));
  assert.ok(fields(validateJob(validJob({ sources: [] }), REGISTRIES)).includes('sources'));
  assert.ok(fields(validateJob(validJob({ sources: [{ title: 'X', url: 'https://example.com', type: 'employer', accessedAt: 'not-a-date' }] }), REGISTRIES)).includes('sources'));
});

test('registry-backed country, sector, language and work-route rules', () => {
  assert.ok(fields(validateJob(validJob({ country: 'narnia' }), REGISTRIES)).includes('country'));
  assert.ok(fields(validateJob(validJob({ sector: 'alchemy' }), REGISTRIES)).includes('sector'));
  assert.ok(fields(validateJob(validJob({ languages: [{ code: 'zz', level: 'basic' }] }), REGISTRIES)).includes('languages'));
  assert.ok(fields(validateJob(validJob({ region: 'europe' }), REGISTRIES)).includes('region'));
  // canada-tfwp belongs to Canada: valid there, invalid under Germany.
  assert.deepEqual(validateJob(validJob({ workRoute: 'canada-tfwp', workCategory: 'hospitality' }), REGISTRIES), []);
  assert.ok(fields(validateJob(validJob({ country: 'germany', region: 'europe', workRoute: 'canada-tfwp' }), REGISTRIES)).includes('workRoute'));
  assert.ok(fields(validateJob(validJob({ demo: true, workRoute: 'canada-tfwp' }), REGISTRIES)).includes('workRoute'));
  assert.ok(fields(validateJob(validJob({ workCategory: 'hospitality' }), REGISTRIES)).includes('workCategory'));
});

test('the registries snapshot matches the TypeScript registries exactly', () => {
  const sorted = (arr) => [...arr].sort();
  assert.deepEqual(REGISTRIES.countries, COUNTRIES.map((c) => ({ id: c.id, region: c.region })).sort((a, b) => a.id.localeCompare(b.id)));
  assert.deepEqual(REGISTRIES.sectors, sorted(SECTORS.map((s) => s.id)));
  assert.deepEqual(REGISTRIES.languages, sorted(LANGUAGES.map((l) => l.code)));
  assert.deepEqual(REGISTRIES.occupations, sorted(OCCUPATIONS.map((o) => o.id)));
  assert.deepEqual(
    REGISTRIES.routes,
    WORK_ROUTES.map((r) => ({ id: r.id, country: r.country, categories: r.categories.map((c) => c.id) })).sort((a, b) => a.id.localeCompare(b.id)),
  );
});

/* ----------------------------------------------------------------- markdown */

const canon = (v) => {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]));
  return v;
};

test('every real job file parses, validates and round-trips', () => {
  const dir = path.join(ROOT, 'src/content/jobs');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  assert.ok(files.length >= 200, `expected 200+ job files, found ${files.length}`);
  let checked = 0;
  for (const file of files) {
    const { data, body } = parseJobMarkdown(readFileSync(path.join(dir, file), 'utf8'));
    assert.ok(data.title?.en, `${file}: title parsed`);
    const once = normalizeJobInput(data);
    const twice = normalizeJobInput(parseJobMarkdown(serializeJobMarkdown(once, body)).data);
    assert.deepEqual(canon(twice), canon(once), `${file}: round-trip drift`);
    checked += 1;
  }
  assert.equal(checked, files.length);
});

test('a serialised record re-parses to the same data (synthetic, all field groups)', () => {
  const job = validJob({
    status: 'published', verification: 'A', ownerApproved: true,
    applicationUrl: 'https://example.com/apply?x=1&y=2',
    salaryMin: 1500, salaryMax: 2000, currency: 'CAD', salaryEvidence: 'CAD 1,500–2,000/month',
    languages: [{ code: 'en', level: 'fluent' }],
    skills: [{ bn: 'মিশ্রণ', en: 'Mixing' }],
    documents: [{ bn: 'পাসপোর্ট', en: 'Passport' }],
    deadline: '2026-12-20',
  });
  const { data } = parseJobMarkdown(serializeJobMarkdown(job, ''));
  assert.deepEqual(canon(normalizeJobInput(data)), canon(job));
});

/* ----------------------------------------------------------------- settings */

test('community URL rules in the admin copy match community.ts exactly', () => {
  for (const url of ['https://wa.me/8801700000000', 'https://chat.whatsapp.com/ABC123', 'https://whatsapp.com/channel/ABC123', 'https://t.me/fiwfh', 'https://t.me/+abc123']) {
    assert.equal(adminIsAllowed(url), isAllowedCommunityUrl(url), url);
    assert.equal(adminIsAllowed(url), true, url);
  }
  for (const url of ['http://t.me/fiwfh', 'https://bit.ly/x', 'https://example.com/group', 'https://t.me/', 'javascript:alert(1)', '', null]) {
    assert.equal(adminIsAllowed(url), isAllowedCommunityUrl(url), String(url));
    assert.equal(adminIsAllowed(url), false, String(url));
  }
});

test('settings need announcement parity and only real invites', () => {
  const half = validateAdminSettings({ announcementEn: 'Hello', announcementBn: '', communityUrls: {} });
  assert.ok(half.errors.some((e) => e.field === 'announcement'));
  const evil = validateAdminSettings({ announcementEn: '', announcementBn: '', communityUrls: { telegram: 'https://evil.example.com/x' } });
  assert.ok(evil.errors.some((e) => e.field === 'communityUrls.telegram'));
  const ok = validateAdminSettings({
    announcementEn: 'New jobs posted',
    announcementBn: 'নতুন চাকরি যোগ হয়েছে',
    communityUrls: { telegram: 'https://t.me/fiwfhofficial', whatsapp: '', whatsappCommunity: null, telegramGroup: 'https://t.me/+abc12345' },
  });
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.settings.communityUrls.whatsapp, null);
  assert.deepEqual(parseAdminSettings(serializeAdminSettings(ok.settings)), ok.settings);
});

test('the committed settings defaults are the current live community URLs', () => {
  const byId = Object.fromEntries(COMMUNITY_CHANNELS.map((c) => [c.id, c.url]));
  assert.equal(ADMIN_SETTINGS.communityUrls.telegram, byId.telegram);
  assert.equal(ADMIN_SETTINGS.communityUrls.whatsapp, byId.whatsapp);
  assert.equal(ADMIN_SETTINGS.communityUrls.whatsappCommunity, byId['whatsapp-community']);
  assert.equal(ADMIN_SETTINGS.communityUrls.telegramGroup, byId['telegram-group']);
  assert.equal(ADMIN_SETTINGS.announcementEn, '');
  assert.equal(ADMIN_SETTINGS.announcementBn, '');
});

/* ------------------------------------------------------------ token verify */

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key-1', use: 'sig', alg: 'RS256' };
const jwksFetch = async () => ({ ok: true, status: 200, json: async () => ({ keys: [jwk] }) });
const b64u = (input) => Buffer.from(input).toString('base64url');

function mintToken(overrides = {}, header = { alg: 'RS256', kid: 'test-key-1', typ: 'JWT' }) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: 'https://securetoken.google.com/test-proj',
    aud: 'test-proj',
    iat: now - 10,
    exp: now + 3600,
    sub: 'uid-123',
    email: ADMIN_EMAIL,
    email_verified: true,
    firebase: { sign_in_provider: 'google.com' },
    ...overrides,
  };
  const head = b64u(JSON.stringify(header));
  const body = b64u(JSON.stringify(claims));
  const sig = sign('RSA-SHA256', Buffer.from(`${head}.${body}`), privateKey);
  return `${head}.${body}.${b64u(sig)}`;
}

const verifyOpts = { fetchImpl: jwksFetch, projectId: 'test-proj' };

test('a correctly signed owner token verifies', async () => {
  _resetJwksCacheForTests();
  const claims = await verifyFirebaseIdToken(mintToken(), verifyOpts);
  assert.equal(claims.email, ADMIN_EMAIL);
  assert.equal(isAdminEmail(claims.email), true);
  assert.equal(isAdminEmail('Someone@Example.com'), false);
  assert.equal(isAdminEmail(`${ADMIN_EMAIL.toUpperCase()}`), true);
});

test('expired, wrong-audience, wrong-issuer, unverified and tampered tokens are rejected', async () => {
  _resetJwksCacheForTests();
  const now = Math.floor(Date.now() / 1000);
  await assert.rejects(verifyFirebaseIdToken(mintToken({ exp: now - 3600 }), verifyOpts), /expired/);
  await assert.rejects(verifyFirebaseIdToken(mintToken({ aud: 'other-proj' }), verifyOpts), /bad-audience/);
  await assert.rejects(verifyFirebaseIdToken(mintToken({ iss: 'https://securetoken.google.com/other' }), verifyOpts), /bad-issuer/);
  await assert.rejects(verifyFirebaseIdToken(mintToken({ email_verified: false }), verifyOpts), /email-not-verified/);
  const good = mintToken().split('.');
  const tampered = `${good[0]}.${b64u(JSON.stringify({ ...JSON.parse(Buffer.from(good[1], 'base64url').toString('utf8')), email: 'evil@example.com' }))}.${good[2]}`;
  await assert.rejects(verifyFirebaseIdToken(tampered, verifyOpts), /bad-signature/);
  await assert.rejects(verifyFirebaseIdToken('not-a-jwt', verifyOpts), /malformed-token/);
  await assert.rejects(verifyFirebaseIdToken(mintToken({}, { alg: 'none', kid: 'test-key-1' }), verifyOpts), /bad-header/);
});

/* ------------------------------------------------------------------ handler */

function fakeRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(data) { this.body = data ?? ''; },
    json() { return JSON.parse(this.body); },
  };
}

function makeHarness({ withToken = true, store = new Map() } = {}) {
  let githubConstructed = 0;
  const puts = [];
  const handler = createAdminHandler({
    env: {
      ...(withToken ? { ADMIN_GITHUB_TOKEN: 'test-server-token' } : {}),
      FIREBASE_PROJECT_ID: 'test-proj',
    },
    fetchImpl: jwksFetch,
    makeGitHub: () => {
      githubConstructed += 1;
      return {
        async getFile(p) { return store.get(p) ?? null; },
        async putFile(p, content, message, sha) {
          puts.push({ path: p, content, message, sha });
          const next = { sha: `sha-${puts.length}`, content };
          store.set(p, next);
          return { sha: next.sha, commitSha: 'commit-1', commitUrl: 'https://example.com/commit/1' };
        },
        async listJobFiles() {
          return [...store.entries()]
            .filter(([p]) => p.startsWith('src/content/jobs/'))
            .map(([p, v]) => ({ id: p.split('/').pop().replace(/\.md$/, ''), path: p, sha: v.sha, content: v.content }));
        },
        async listCommits() { return []; },
      };
    },
  });
  return { handler, puts, store, constructed: () => githubConstructed };
}

const asOwner = () => ({ authorization: `Bearer ${mintToken()}` });
const asOtherUser = () => ({ authorization: `Bearer ${mintToken({ email: 'someone.else@example.com', sub: 'uid-999' })}` });

test('no token → 401, and GitHub is never touched', async () => {
  const h = makeHarness();
  const res = fakeRes();
  await h.handler({ method: 'GET', url: '/api/admin?resource=jobs', headers: {} }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(h.constructed(), 0);
});

test('a signed-in non-owner gets 403 on read AND write — GitHub is never constructed', async () => {
  const h = makeHarness();
  const readRes = fakeRes();
  await h.handler({ method: 'GET', url: '/api/admin?resource=jobs', headers: asOtherUser() }, readRes);
  assert.equal(readRes.statusCode, 403);
  assert.equal(readRes.json().error, 'forbidden');

  const writeRes = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=jobs', headers: asOtherUser(), body: { action: 'save', mode: 'create', id: 'test-job-one', job: validJob() } },
    writeRes,
  );
  assert.equal(writeRes.statusCode, 403);

  const settingsRes = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=settings', headers: asOtherUser(), body: { settings: { announcementEn: 'x', announcementBn: 'y', communityUrls: {} } } },
    settingsRes,
  );
  assert.equal(settingsRes.statusCode, 403);
  assert.equal(h.constructed(), 0);
  assert.equal(h.puts.length, 0);
});

test('owner status reports configuration honestly; missing token → 503', async () => {
  const h = makeHarness();
  const res = fakeRes();
  await h.handler({ method: 'GET', url: '/api/admin?resource=status', headers: asOwner() }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().configured.githubToken, true);
  assert.equal(res.json().email, ADMIN_EMAIL);

  const unconfigured = makeHarness({ withToken: false });
  const res2 = fakeRes();
  await unconfigured.handler({ method: 'GET', url: '/api/admin?resource=jobs', headers: asOwner() }, res2);
  assert.equal(res2.statusCode, 503);
  assert.deepEqual(res2.json().missing, ['ADMIN_GITHUB_TOKEN']);
});

test('owner saving an invalid record (level C published) → 422, nothing committed', async () => {
  const h = makeHarness();
  const res = fakeRes();
  const job = validJob({ status: 'published', verification: 'C', ownerApproved: true, applicationUrl: 'https://example.com/apply' });
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'save', mode: 'create', id: 'test-job-one', job } },
    res,
  );
  assert.equal(res.statusCode, 422);
  assert.ok(res.json().errors.some((e) => e.field === 'verification'));
  assert.equal(h.puts.length, 0);
});

test('owner can create a valid job; the commit carries the audit message', async () => {
  const h = makeHarness();
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'save', mode: 'create', id: 'test-job-one', job: validJob() } },
    res,
  );
  assert.equal(res.statusCode, 200, res.body);
  assert.equal(h.puts.length, 1);
  assert.equal(h.puts[0].path, 'src/content/jobs/test-job-one.md');
  assert.match(h.puts[0].message, /^admin: create job test-job-one \(B\/draft\) by jubyarmolla87@gmail\.com$/);
  const reparsed = parseJobMarkdown(h.puts[0].content);
  assert.equal(reparsed.data.employerName, 'Example Bakery Inc');
  assert.deepEqual(validateJob(normalizeJobInput(reparsed.data), REGISTRIES), []);
});

test('creating over an existing file and updating with a stale sha both conflict', async () => {
  const h = makeHarness();
  const create = { method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'save', mode: 'create', id: 'test-job-one', job: validJob() } };
  const r1 = fakeRes();
  await h.handler(create, r1);
  assert.equal(r1.statusCode, 200);
  const r2 = fakeRes();
  await h.handler(create, r2);
  assert.equal(r2.statusCode, 409);
  const r3 = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'save', mode: 'update', id: 'test-job-one', sha: 'stale-sha', job: validJob() } },
    r3,
  );
  assert.equal(r3.statusCode, 409);
  assert.equal(h.puts.length, 1);
});

test('unpublish sets draft + closedAt today and drops reviewDueAt; reverify refreshes the 7-day window', async () => {
  const store = new Map();
  const published = validJob({
    status: 'published', ownerApproved: true, applicationUrl: 'https://example.com/apply',
    lastVerifiedAt: '2026-11-01', reviewDueAt: '2026-11-08',
  });
  store.set('src/content/jobs/test-job-one.md', { sha: 'abc123', content: serializeJobMarkdown(published, '') });
  const h = makeHarness({ store });

  const res = fakeRes();
  await h.handler({ method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'unpublish', id: 'test-job-one' } }, res);
  assert.equal(res.statusCode, 200, res.body);
  const after = parseJobMarkdown(h.puts[0].content).data;
  assert.equal(after.status, 'draft');
  assert.equal(after.closedAt, todayInDhaka());
  assert.equal(after.reviewDueAt, undefined);
  assert.equal(after.lastVerifiedAt, todayInDhaka());
  assert.match(h.puts[0].message, /^admin: unpublish job test-job-one by /);

  const res2 = fakeRes();
  await h.handler({ method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'reverify', id: 'test-job-one' } }, res2);
  assert.equal(res2.statusCode, 409); // closed jobs cannot be re-verified
});

test('reverify on an open job sets lastVerifiedAt today and reviewDueAt +7 days', async () => {
  const store = new Map();
  store.set('src/content/jobs/test-job-one.md', {
    sha: 'abc123',
    content: serializeJobMarkdown(validJob({ lastVerifiedAt: '2026-11-01', reviewDueAt: '2026-11-08' }), ''),
  });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler({ method: 'POST', url: '/api/admin?resource=jobs', headers: asOwner(), body: { action: 'reverify', id: 'test-job-one' } }, res);
  assert.equal(res.statusCode, 200, res.body);
  const after = parseJobMarkdown(h.puts[0].content).data;
  assert.equal(after.lastVerifiedAt, todayInDhaka());
  assert.equal(after.reviewDueAt, addDays(todayInDhaka(), 7));
});

test('settings writes validate invites and commit the settings file', async () => {
  const h = makeHarness();
  const bad = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=settings', headers: asOwner(), body: { settings: { announcementEn: '', announcementBn: '', communityUrls: { telegram: 'https://t.me.evil.example/x' } } } },
    bad,
  );
  assert.equal(bad.statusCode, 422);
  assert.equal(h.puts.length, 0);

  const good = fakeRes();
  const settings = { announcementEn: 'Hello', announcementBn: 'সালাম', communityUrls: { telegram: 'https://t.me/fiwfhofficial' } };
  await h.handler({ method: 'POST', url: '/api/admin?resource=settings', headers: asOwner(), body: { settings } }, good);
  assert.equal(good.statusCode, 200, good.body);
  assert.equal(h.puts[0].path, 'src/data/admin-settings.ts');
  const parsed = parseAdminSettings(h.puts[0].content);
  assert.equal(parsed.announcementEn, 'Hello');
  assert.equal(parsed.communityUrls.telegram, 'https://t.me/fiwfhofficial');
});

test('job listing returns parsed records plus per-file warnings', async () => {
  const store = new Map([
    ['src/content/jobs/good-one.md', { sha: 's1', content: serializeJobMarkdown(validJob(), '') }],
    ['src/content/jobs/broken-one.md', { sha: 's2', content: 'no frontmatter here' }],
  ]);
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler({ method: 'GET', url: '/api/admin?resource=jobs', headers: asOwner() }, res);
  assert.equal(res.statusCode, 200);
  const payload = res.json();
  assert.equal(payload.jobs.length, 1);
  assert.equal(payload.jobs[0].id, 'good-one');
  assert.deepEqual(payload.warnings.map((w) => w.id), ['broken-one']);
});

/* -------------------------------------------------------------- static guards */

test('/admin/ is noindex, unlinked, excluded from the sitemap, and drafts are never embedded', () => {
  const adminView = read('src/views/Admin.astro');
  assert.ok(adminView.includes('noindex, nofollow'));
  assert.ok(existsSync(path.join(ROOT, 'src/pages/admin.astro')));
  const config = read('astro.config.mjs');
  assert.ok(/preferences\|admin/.test(config), 'sitemap filter must exclude admin');
  const header = read('src/components/Header.astro');
  assert.ok(!header.includes('/admin'), 'public header must not link to admin');
  // Draft job data reaches the panel only through the authenticated API.
  assert.ok(adminView.includes("/api/admin?resource="));
  assert.ok(!adminView.includes('getCollection'));
});

test('the GitHub credential exists only server-side', () => {
  const envExample = read('.env.example');
  assert.ok(envExample.includes('ADMIN_GITHUB_TOKEN='));
  assert.ok(!envExample.includes('PUBLIC_ADMIN_GITHUB_TOKEN'));
  const adminView = read('src/views/Admin.astro');
  assert.ok(!adminView.includes('api.github.com'), 'browser must never receive the GitHub credential path');
  const handler = read('api/_lib/handler.mjs');
  assert.ok(handler.includes('process.env') || handler.includes('deps.env'));
  assert.ok(handler.includes('403'), 'server must answer forbidden for non-owners');
  assert.ok(existsSync(path.join(ROOT, 'api/admin.js')));
});

test('home renders the announcement only from settings, and auth can mint ID tokens', () => {
  const home = read('src/views/Home.astro');
  assert.ok(home.includes('ADMIN_SETTINGS'));
  assert.ok(home.includes('hp-announcement'));
  const authClient = read('src/lib/auth-client.ts');
  assert.ok(authClient.includes('getIdToken'));
});
