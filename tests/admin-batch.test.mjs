/**
 * Batch intake + one-click approve/publish: shared batch rules, duplicate
 * rejection, publish-readiness gates, and the server handler with a fake
 * GitHub client. The fake's commitFiles applies changes atomically (and can
 * simulate a ref conflict), which is how "no partial publish" is proven:
 * every failure path must record zero applied commits.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { generateKeyPairSync, sign } from 'node:crypto';

import {
  normalizeJobInput,
  validateJobForPublish,
  todayInDhaka,
  addDays,
} from '../src/lib/admin/job-validation.mjs';
import { parseJobMarkdown, serializeJobMarkdown } from '../src/lib/admin/job-markdown.mjs';
import {
  MANIFEST_PATH,
  parseManifest,
  serializeManifest,
  parseBatchImport,
  prepareBatchJobs,
  findBatchDuplicates,
  slugifyBatchId,
  applyApprovalToManifest,
  applyRejectToManifest,
} from '../src/lib/admin/batch.mjs';
import { REGISTRIES } from '../src/lib/admin/registries.mjs';

import { ADMIN_EMAIL, _resetJwksCacheForTests } from '../api/_lib/auth.mjs';
import { createAdminHandler } from '../api/_lib/handler.mjs';
import { GitHubError } from '../api/_lib/github.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const TODAY = todayInDhaka();

/* -------------------------------------------------------------- job builder */

const rawJob = (overrides = {}) => ({
  status: 'published',
  verification: 'B',
  title: { en: 'Welder', bn: 'ওয়েল্ডার' },
  occupation: { en: 'Welder', bn: 'ওয়েল্ডার' },
  sector: 'welding',
  region: 'north-america',
  country: 'canada',
  jobType: 'full-time',
  employerName: 'Example Welding Ltd',
  applicationUrl: 'https://example.com/jobs/welder-1',
  deadline: addDays(TODAY, 10),
  summary: { en: 'Welder in Saskatchewan. Not stated.', bn: 'সাসকাচেওয়ানে ওয়েল্ডার। উল্লেখ নেই।' },
  sources: [{ title: 'Employer careers', url: 'https://example.com/jobs/welder-1', type: 'employer', accessedAt: addDays(TODAY, -2), claims: 'Title and employer visible.' }],
  lastVerifiedAt: addDays(TODAY, -2),
  reviewDueAt: addDays(TODAY, 5),
  publishedAt: TODAY,
  ownerApproved: true,
  ...overrides,
});

const draftJob = (overrides = {}) => normalizeJobInput({
  ...rawJob(overrides),
  status: 'draft',
  ownerApproved: false,
});

/* -------------------------------------------------------------- batch rules */

test('parseBatchImport accepts array, wrapped and flat shapes', () => {
  const a = parseBatchImport([{ id: 'job-one', job: { title: { en: 'x', bn: 'y' } } }]);
  assert.equal(a.entries[0].id, 'job-one');
  const b = parseBatchImport({ id: 'batch-1', title: 'Batch', jobs: [{ id: 'job-2', ...rawJob() }] });
  assert.equal(b.batchId, 'batch-1');
  assert.equal(b.entries[0].id, 'job-2');
  assert.equal(b.entries[0].job.employerName, 'Example Welding Ltd');
  const c = parseBatchImport(JSON.stringify([{ id: 'job-3', job: {} }]));
  assert.equal(c.entries[0].id, 'job-3');
  assert.equal(slugifyBatchId('Canada Batch 12!', TODAY), 'canada-batch-12');
  assert.equal(slugifyBatchId('বাংলা শিরোনাম', TODAY), `batch-${TODAY}`);
});

test('prepareBatchJobs forces draft, clears approval, and defaults dates', () => {
  const { jobs, errors } = prepareBatchJobs(
    [{ id: 'Job-One', job: rawJob({ closedAt: TODAY, publishedAt: undefined, reviewDueAt: undefined }) }],
    REGISTRIES,
    TODAY,
  );
  assert.deepEqual(errors, []);
  assert.equal(jobs[0].id, 'job-one');
  assert.equal(jobs[0].job.status, 'draft');
  assert.equal(jobs[0].job.ownerApproved, false);
  assert.equal(jobs[0].job.closedAt, undefined);
  assert.equal(jobs[0].job.publishedAt, TODAY);
  assert.equal(jobs[0].job.reviewDueAt, addDays(TODAY, 5));
});

test('prepareBatchJobs refuses Level C, demo and broken EN/BN pairs', () => {
  const cLevel = prepareBatchJobs([{ id: 'job-c', job: rawJob({ verification: 'C' }) }], REGISTRIES, TODAY);
  assert.ok(cLevel.errors.some((e) => e.field === 'verification'));
  const demo = prepareBatchJobs([{ id: 'job-demo', job: rawJob({ demo: true }) }], REGISTRIES, TODAY);
  assert.ok(demo.errors.some((e) => e.field === 'demo'));
  const broken = prepareBatchJobs([{ id: 'job-bn', job: rawJob({ title: { en: 'Only EN', bn: '' } }) }], REGISTRIES, TODAY);
  assert.ok(broken.errors.some((e) => e.field === 'title'));
});

test('duplicate detection covers id, applicationUrl and title+company', () => {
  const first = { id: 'job-one', job: draftJob() };
  const dupId = { id: 'job-one', job: draftJob({ applicationUrl: 'https://example.com/other', title: { en: 'Other', bn: 'অন্য' } }) };
  const dupUrl = { id: 'job-two', job: draftJob({ title: { en: 'Other', bn: 'অন্য' } }) };
  const dupTitle = { id: 'job-three', job: draftJob({ applicationUrl: 'https://example.com/third' }) };
  const existing = [{ id: 'existing-job', applicationUrl: 'https://example.com/existing', titleEn: 'Plumber', employerName: 'Other Co' }];
  const dupExisting = { id: 'job-four', job: draftJob({ applicationUrl: 'https://example.com/existing', title: { en: 'Fitter', bn: 'ফিটার' } }) };
  const errors = findBatchDuplicates([first, dupId, dupUrl, dupTitle, dupExisting], existing);
  assert.ok(errors.some((e) => e.id === 'job-one' && e.field === 'id'));
  assert.ok(errors.some((e) => e.id === 'job-two' && e.field === 'applicationUrl'));
  assert.ok(errors.some((e) => e.id === 'job-three' && e.field === 'title'));
  assert.ok(errors.some((e) => e.id === 'job-four' && e.field === 'applicationUrl'));
  assert.deepEqual(findBatchDuplicates([first], existing), []);
});

test('manifest apply helpers: partial approval stays pending, full approval closes', () => {
  const manifest = { batches: [{ id: 'b1', title: 'B1', submittedAt: TODAY, status: 'pending', jobs: [{ id: 'a', submittedAt: TODAY }, { id: 'b', submittedAt: TODAY }] }] };
  const partial = applyApprovalToManifest(manifest, [{ batchId: 'b1', jobIds: ['a'] }], TODAY);
  assert.equal(partial.batches[0].status, 'pending');
  assert.deepEqual(partial.batches[0].publishedJobIds, ['a']);
  assert.deepEqual(partial.batches[0].jobs.map((j) => j.id), ['b']);
  const full = applyApprovalToManifest(partial, [{ batchId: 'b1', jobIds: ['b'] }], TODAY);
  assert.equal(full.batches[0].status, 'approved');
  assert.equal(full.batches[0].approvedAt, TODAY);
  const rejected = applyRejectToManifest(full, 'b1', ['x']);
  assert.deepEqual(rejected.batches[0].rejectedJobIds, ['x']);
  assert.deepEqual(parseManifest(serializeManifest(full)), full);
  assert.deepEqual(parseManifest(''), { batches: [] });
  assert.throws(() => parseManifest('{broken'), /not valid JSON/);
});

test('publish readiness blocks expired deadline, overdue review, demo and closed', () => {
  const good = draftJob({ status: 'published', ownerApproved: true });
  assert.deepEqual(validateJobForPublish(good, REGISTRIES, TODAY), []);
  const expired = draftJob({ status: 'published', ownerApproved: true, deadline: addDays(TODAY, -1) });
  assert.ok(validateJobForPublish(expired, REGISTRIES, TODAY).some((e) => e.field === 'deadline'));
  const overdue = draftJob({ status: 'published', ownerApproved: true, reviewDueAt: addDays(TODAY, -1) });
  assert.ok(validateJobForPublish(overdue, REGISTRIES, TODAY).some((e) => e.field === 'reviewDueAt'));
  const demo = draftJob({ status: 'published', ownerApproved: true, demo: true });
  assert.ok(validateJobForPublish(demo, REGISTRIES, TODAY).some((e) => e.field === 'demo'));
  const closed = draftJob({ status: 'published', ownerApproved: true, closedAt: TODAY });
  assert.ok(validateJobForPublish(closed, REGISTRIES, TODAY).some((e) => e.field === 'closedAt'));
});

/* ------------------------------------------------------------------ handler */

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'batch-key-1', use: 'sig', alg: 'RS256' };
const jwksFetch = async () => ({ ok: true, status: 200, json: async () => ({ keys: [jwk] }) });
const b64u = (input) => Buffer.from(input).toString('base64url');
function mintToken(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: 'https://securetoken.google.com/test-proj', aud: 'test-proj',
    iat: now - 10, exp: now + 3600, sub: 'uid-1', email: ADMIN_EMAIL,
    email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...overrides,
  };
  const head = b64u(JSON.stringify({ alg: 'RS256', kid: 'batch-key-1', typ: 'JWT' }));
  const body = b64u(JSON.stringify(claims));
  return `${head}.${body}.${b64u(sign('RSA-SHA256', Buffer.from(`${head}.${body}`), privateKey))}`;
}
const asOwner = () => ({ authorization: `Bearer ${mintToken()}` });
const asOther = () => ({ authorization: `Bearer ${mintToken({ email: 'other@example.com', sub: 'uid-2' })}` });

function fakeRes() {
  return {
    statusCode: 0, headers: {}, body: '',
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(d) { this.body = d ?? ''; },
    json() { return JSON.parse(this.body); },
  };
}

function makeHarness({ store = new Map(), failCommitWith = null } = {}) {
  let constructed = 0;
  const commits = [];
  const handler = createAdminHandler({
    env: { ADMIN_GITHUB_TOKEN: 'test-token', FIREBASE_PROJECT_ID: 'test-proj' },
    fetchImpl: jwksFetch,
    makeGitHub: () => {
      constructed += 1;
      return {
        async getFile(p) { return store.get(p) ?? null; },
        async putFile() { throw new Error('putFile must not be used by batch routes'); },
        async listJobFiles() {
          return [...store.entries()]
            .filter(([p]) => p.startsWith('src/content/jobs/'))
            .map(([p, v]) => ({ id: p.split('/').pop().replace(/\.md$/, ''), path: p, sha: v.sha, content: v.content }));
        },
        async listCommits() { return []; },
        async commitFiles(changes, message) {
          commits.push({ changes, message });
          if (failCommitWith) throw failCommitWith;
          for (const c of changes) {
            if (c.content === null) store.delete(c.path);
            else store.set(c.path, { sha: `sha-${commits.length}-${c.path}`, content: c.content });
          }
          return { commitSha: `commit-${commits.length}`, commitUrl: `https://github.com/x/y/commit/commit-${commits.length}` };
        },
      };
    },
  });
  return { handler, store, commits, constructed: () => constructed };
}

const seedPending = (jobsById) => {
  const store = new Map();
  const manifest = {
    batches: [{
      id: 'batch-a', title: 'Batch A', submittedAt: TODAY, status: 'pending',
      jobs: Object.keys(jobsById).map((id) => ({ id, submittedAt: TODAY })),
    }],
  };
  store.set(MANIFEST_PATH, { sha: 'm1', content: serializeManifest(manifest) });
  for (const [id, job] of Object.entries(jobsById)) {
    store.set(`src/content/jobs/${id}.md`, { sha: `s-${id}`, content: serializeJobMarkdown(job, '') });
  }
  return store;
};

test('non-owner is denied on batch list, import, approve and reject — GitHub untouched', async () => {
  _resetJwksCacheForTests();
  const h = makeHarness({ store: seedPending({ 'job-one': draftJob() }) });
  for (const [method, url, body] of [
    ['GET', '/api/admin?resource=batches', undefined],
    ['POST', '/api/admin?resource=batches', { action: 'import', batchId: 'b2', title: 'B2', jobs: [{ id: 'job-x', job: rawJob() }] }],
    ['POST', '/api/admin?resource=batches', { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one'] }] }],
    ['POST', '/api/admin?resource=batches', { action: 'reject', batchId: 'batch-a', jobIds: ['job-one'] }],
  ]) {
    const res = fakeRes();
    await h.handler({ method, url, headers: asOther(), body }, res);
    assert.equal(res.statusCode, 403, `${method} ${body?.action ?? url}`);
  }
  assert.equal(h.constructed(), 0);
  assert.equal(h.commits.length, 0);
});

test('import saves all jobs plus manifest in ONE commit, as drafts', async () => {
  const h = makeHarness();
  const res = fakeRes();
  const jobs = [
    { id: 'job-one', job: rawJob() },
    { id: 'job-two', job: rawJob({ title: { en: 'Fitter', bn: 'ফিটার' }, applicationUrl: 'https://example.com/jobs/fitter-2' }) },
  ];
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'import', batchId: 'batch-a', title: 'Batch A', jobs } },
    res,
  );
  assert.equal(res.statusCode, 200, res.body);
  assert.equal(res.json().count, 2);
  assert.equal(h.commits.length, 1);
  const paths = h.commits[0].changes.map((c) => c.path).sort();
  assert.deepEqual(paths, [MANIFEST_PATH, 'src/content/jobs/job-one.md', 'src/content/jobs/job-two.md'].sort());
  const saved = parseJobMarkdown(h.store.get('src/content/jobs/job-one.md').content).data;
  assert.equal(saved.status, 'draft');
  assert.equal(saved.ownerApproved, false);
  const manifest = parseManifest(h.store.get(MANIFEST_PATH).content);
  assert.equal(manifest.batches[0].status, 'pending');
  assert.deepEqual(manifest.batches[0].jobs.map((j) => j.id), ['job-one', 'job-two']);
  assert.equal(manifest.batches[0].submittedAt, TODAY);
});

test('import with a duplicate blocks the WHOLE batch — nothing is committed', async () => {
  const h = makeHarness();
  const res = fakeRes();
  const jobs = [
    { id: 'job-one', job: rawJob() },
    { id: 'job-two', job: rawJob({ title: { en: 'Other', bn: 'অন্য' } }) }, // same applicationUrl as job-one
  ];
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'import', batchId: 'batch-a', title: 'Batch A', jobs } },
    res,
  );
  assert.equal(res.statusCode, 422);
  assert.ok(res.json().errors.some((e) => e.field === 'applicationUrl'));
  assert.equal(h.commits.length, 0);
  assert.equal(h.store.size, 0);
});

test('import against an existing job id/url/title is refused with no partial save', async () => {
  const store = seedPending({ 'job-one': draftJob() });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'import', batchId: 'batch-b', title: 'B', jobs: [{ id: 'job-new', job: rawJob() }] } },
    res,
  );
  assert.equal(res.statusCode, 422); // same applicationUrl + title/company as existing job-one
  assert.equal(h.commits.length, 0);
  assert.equal(store.has('src/content/jobs/job-new.md'), false);
});

test('approve publishes selected jobs in ONE commit; unselected stays draft and pending', async () => {
  const store = seedPending({
    'job-one': draftJob(),
    'job-two': draftJob({ title: { en: 'Fitter', bn: 'ফিটার' }, applicationUrl: 'https://example.com/jobs/fitter-2' }),
    'job-three': draftJob({ title: { en: 'Driver', bn: 'ড্রাইভার' }, applicationUrl: 'https://example.com/jobs/driver-3', employerName: 'Example Transport' }),
  });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one', 'job-two'] }] } },
    res,
  );
  assert.equal(res.statusCode, 200, res.body);
  assert.equal(res.json().count, 2);
  assert.match(res.json().commitUrl, /commit\/commit-1/);
  assert.equal(h.commits.length, 1);
  assert.equal(h.commits[0].changes.length, 3); // 2 job files + manifest, one commit
  const one = parseJobMarkdown(store.get('src/content/jobs/job-one.md').content).data;
  assert.equal(one.status, 'published');
  assert.equal(one.ownerApproved, true);
  assert.equal(one.publishedAt, TODAY);
  assert.equal(one.lastUpdatedAt, TODAY);
  const three = parseJobMarkdown(store.get('src/content/jobs/job-three.md').content).data;
  assert.equal(three.status, 'draft');
  const manifest = parseManifest(store.get(MANIFEST_PATH).content);
  assert.equal(manifest.batches[0].status, 'pending');
  assert.deepEqual(manifest.batches[0].publishedJobIds, ['job-one', 'job-two']);
  assert.deepEqual(manifest.batches[0].jobs.map((j) => j.id), ['job-three']);
});

test('approve of the last pending jobs closes the batch as approved', async () => {
  const store = seedPending({ 'job-one': draftJob() });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one'] }] } },
    res,
  );
  assert.equal(res.statusCode, 200, res.body);
  const manifest = parseManifest(store.get(MANIFEST_PATH).content);
  assert.equal(manifest.batches[0].status, 'approved');
  assert.equal(manifest.batches[0].approvedAt, TODAY);
});

test('one bad job blocks the whole approval — zero commits (no partial publish)', async () => {
  const store = seedPending({
    'job-one': draftJob(),
    'job-bad': draftJob({ verification: 'C', title: { en: 'Bad', bn: 'খারাপ' }, applicationUrl: 'https://example.com/bad', employerName: 'Bad Co' }),
  });
  const h = makeHarness({ store });
  const before = store.get('src/content/jobs/job-one.md').content;
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one', 'job-bad'] }] } },
    res,
  );
  assert.equal(res.statusCode, 422);
  assert.ok(res.json().errors.some((e) => e.id === 'job-bad' && e.field === 'verification'));
  assert.equal(h.commits.length, 0);
  assert.equal(store.get('src/content/jobs/job-one.md').content, before);
});

test('expired deadline blocks approval with a per-job error, nothing committed', async () => {
  const store = seedPending({ 'job-one': draftJob({ deadline: addDays(TODAY, -1) }) });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one'] }] } },
    res,
  );
  assert.equal(res.statusCode, 422);
  assert.ok(res.json().errors.some((e) => e.id === 'job-one' && e.field === 'deadline'));
  assert.equal(h.commits.length, 0);
});

test('a moved main branch (GitHub 422 on ref update) surfaces as 409 and changes nothing', async () => {
  const store = seedPending({ 'job-one': draftJob() });
  const h = makeHarness({ store, failCommitWith: new GitHubError(422, 'Reference does not match') });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'approve', selections: [{ batchId: 'batch-a', jobIds: ['job-one'] }] } },
    res,
  );
  assert.equal(res.statusCode, 409);
  assert.equal(parseJobMarkdown(store.get('src/content/jobs/job-one.md').content).data.status, 'draft');
});

test('reject deletes the draft file and removes it from the batch in one commit', async () => {
  const store = seedPending({
    'job-one': draftJob(),
    'job-two': draftJob({ title: { en: 'Fitter', bn: 'ফিটার' }, applicationUrl: 'https://example.com/jobs/fitter-2' }),
  });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'reject', batchId: 'batch-a', jobIds: ['job-one'] } },
    res,
  );
  assert.equal(res.statusCode, 200, res.body);
  assert.equal(h.commits.length, 1);
  assert.equal(store.has('src/content/jobs/job-one.md'), false);
  assert.equal(store.has('src/content/jobs/job-two.md'), true);
  const manifest = parseManifest(store.get(MANIFEST_PATH).content);
  assert.deepEqual(manifest.batches[0].jobs.map((j) => j.id), ['job-two']);
  assert.deepEqual(manifest.batches[0].rejectedJobIds, ['job-one']);
});

test('rejecting an already-published job is refused', async () => {
  const publishedJob = normalizeJobInput({ ...rawJob(), status: 'published', ownerApproved: true });
  const store = seedPending({ 'job-one': publishedJob });
  const h = makeHarness({ store });
  const res = fakeRes();
  await h.handler(
    { method: 'POST', url: '/api/admin?resource=batches', headers: asOwner(), body: { action: 'reject', batchId: 'batch-a', jobIds: ['job-one'] } },
    res,
  );
  assert.equal(res.statusCode, 422);
  assert.equal(h.commits.length, 0);
  assert.equal(store.has('src/content/jobs/job-one.md'), true);
});

test('GET batches returns enriched pending summaries', async () => {
  const h = makeHarness({ store: seedPending({ 'job-one': draftJob() }) });
  const res = fakeRes();
  await h.handler({ method: 'GET', url: '/api/admin?resource=batches', headers: asOwner() }, res);
  assert.equal(res.statusCode, 200);
  const payload = res.json();
  assert.equal(payload.batches.length, 1);
  const job = payload.batches[0].jobs[0];
  assert.equal(job.data.title.en, 'Welder');
  assert.equal(job.data.employerName, 'Example Welding Ltd');
  assert.equal(job.data.applicationUrl, 'https://example.com/jobs/welder-1');
  assert.equal(job.data.verification, 'B');
});

/* ------------------------------------------------------------ static guards */

test('admin UI exposes the Approve section, big button, dialog and import controls', () => {
  const view = read('src/views/Admin.astro');
  assert.ok(view.includes('id="adm-tab-approve"'));
  assert.ok(view.includes('Approve jobs'));
  assert.ok(view.includes('সব Approve করে Publish করো'));
  assert.ok(view.includes('adm-batch-approve'));
  assert.ok(view.includes('position: sticky'));
  assert.ok(!view.includes('id="adm-approve-all"'), 'button must be per-batch, inside each batch card');
  assert.ok(view.includes('id="adm-approve-dialog"'));
  assert.ok(view.includes('id="imp-file"'));
  assert.ok(view.includes('id="imp-text"'));
  assert.ok(view.indexOf('adm-tab-approve') < view.indexOf('adm-tab-dashboard'), 'Approve section must be above the dashboard');
});

test('one-commit publish uses the Git Data API with a compare-and-swap ref update', () => {
  const github = read('api/_lib/github.mjs');
  assert.ok(github.includes('/git/blobs'));
  assert.ok(github.includes('/git/trees'));
  assert.ok(github.includes('/git/commits'));
  assert.ok(github.includes('force: false'));
  const handler = read('api/_lib/handler.mjs');
  assert.ok(handler.includes('validateJobForPublish'));
  assert.ok(handler.includes('commitFiles'));
});
