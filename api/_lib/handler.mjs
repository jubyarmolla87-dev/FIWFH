/**
 * Admin API handler (Vercel Node function behind /api/admin).
 *
 * Request flow for EVERY call, in this order:
 *   1. Verify the Firebase ID token signature + claims (api/_lib/auth.mjs).
 *   2. Require the single owner email — anyone else gets 403 before any
 *      GitHub call is made, so a non-admin session can change nothing.
 *   3. Require the server-side GitHub credential; without it, 503.
 *   4. Validate the payload with the shared admin rules, then commit.
 *
 * Resources: ?resource=status | jobs | settings | audit | batches
 * Writes:    POST jobs    {action: save|unpublish|reverify, id, job?, sha?}
 *            POST settings {settings}
 *            POST batches {action: import|approve|reject, …} — batch writes
 *            commit every file in ONE Git commit (see batch.mjs/github.mjs).
 */
import { ADMIN_EMAIL, verifyFirebaseIdToken, isAdminEmail } from './auth.mjs';
import { createGitHubClient, GitHubError, JOBS_DIR, SETTINGS_PATH } from './github.mjs';
import { normalizeJobInput, validateJob, validateJobForPublish, reviewDueDateOf, JOB_ID_RE, todayInDhaka, addDays } from '../../src/lib/admin/job-validation.mjs';
import {
  MANIFEST_PATH, MAX_BATCH_JOBS, parseManifest, serializeManifest, makeBatchRecord,
  applyApprovalToManifest, applyRejectToManifest, slugifyBatchId, parseBatchImport,
  prepareBatchJobs, findBatchDuplicates,
} from '../../src/lib/admin/batch.mjs';
import { parseJobMarkdown, serializeJobMarkdown } from '../../src/lib/admin/job-markdown.mjs';
import { validateAdminSettings, serializeAdminSettings, parseAdminSettings } from '../../src/lib/admin/settings-validation.mjs';
import { REGISTRIES } from '../../src/lib/admin/registries.mjs';

const MAX_BODY_BYTES = 256 * 1024;
const DEFAULT_REPO = 'jubyarmolla87-dev/FIWFH';

class HttpError extends Error {
  constructor(status, payload) {
    super(payload.error ?? String(status));
    this.status = status;
    this.payload = payload;
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'private, no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(body);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim() !== '') return JSON.parse(req.body);
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) throw new HttpError(413, { error: 'body-too-large' });
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (text.trim() === '') return {};
  return JSON.parse(text);
}

export function createAdminHandler(deps = {}) {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const verifyImpl = deps.verifyImpl ?? verifyFirebaseIdToken;
  const makeGitHub = deps.makeGitHub ?? ((cfg) => createGitHubClient({ ...cfg, fetchImpl }));

  function githubConfig() {
    const token = env.ADMIN_GITHUB_TOKEN ?? '';
    const repo = env.ADMIN_GITHUB_REPO || DEFAULT_REPO;
    const branch = env.ADMIN_GITHUB_BRANCH || 'main';
    return { token, repo, branch, configured: token.trim() !== '' };
  }

  function requireGitHub() {
    const cfg = githubConfig();
    if (!cfg.configured) {
      throw new HttpError(503, { error: 'admin-not-configured', missing: ['ADMIN_GITHUB_TOKEN'] });
    }
    return makeGitHub(cfg);
  }

  async function handleGetJobs() {
    const github = requireGitHub();
    const files = await github.listJobFiles();
    const jobs = [];
    const warnings = [];
    for (const file of files) {
      try {
        const { data } = parseJobMarkdown(file.content);
        jobs.push({ id: file.id, sha: file.sha, data });
      } catch {
        warnings.push({ id: file.id, message: 'could not parse this file' });
      }
    }
    return { jobs, warnings };
  }

  async function handleGetSettings() {
    const github = requireGitHub();
    const file = await github.getFile(SETTINGS_PATH);
    return { settings: parseAdminSettings(file?.content ?? '') };
  }

  async function handleGetAudit() {
    const github = requireGitHub();
    const [jobCommits, settingsCommits] = await Promise.all([
      github.listCommits(JOBS_DIR, 30),
      github.listCommits(SETTINGS_PATH, 10),
    ]);
    const commits = [...jobCommits, ...settingsCommits]
      .filter((c) => typeof c.message === 'string' && c.message.startsWith('admin:'))
      .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
      .slice(0, 30);
    return { commits };
  }

  function assertValidId(id) {
    if (typeof id !== 'string' || !JOB_ID_RE.test(id) || id.length > 90) {
      throw new HttpError(400, { error: 'bad-job-id' });
    }
    return id;
  }

  async function loadExisting(github, id) {
    const file = await github.getFile(`${JOBS_DIR}/${id}.md`);
    if (!file) throw new HttpError(404, { error: 'job-not-found', id });
    return file;
  }

  async function handleSaveJob(github, body, email) {
    const mode = body.mode === 'create' ? 'create' : 'update';
    const id = assertValidId(body.id);
    const path = `${JOBS_DIR}/${id}.md`;
    const existing = await github.getFile(path);

    if (mode === 'create' && existing) throw new HttpError(409, { error: 'job-exists', id });
    if (mode === 'update') {
      if (!existing) throw new HttpError(404, { error: 'job-not-found', id });
      if (typeof body.sha !== 'string' || body.sha !== existing.sha) {
        throw new HttpError(409, { error: 'conflict', message: 'This job changed since you loaded it. Reload the list and try again.' });
      }
    }

    const job = normalizeJobInput(body.job ?? {});
    const errors = validateJob(job, REGISTRIES);
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });

    let bodyText = '';
    if (existing) {
      try {
        bodyText = parseJobMarkdown(existing.content).body;
      } catch {
        bodyText = '';
      }
    }
    const markdown = serializeJobMarkdown(job, bodyText);
    const verb = mode === 'create' ? 'create' : 'update';
    const message = `admin: ${verb} job ${id} (${job.verification}/${job.status}) by ${email}`;
    const saved = await github.putFile(path, markdown, message, existing?.sha);
    return { ok: true, id, sha: saved.sha, commitSha: saved.commitSha, commitUrl: saved.commitUrl };
  }

  async function handleTransformJob(github, body, email) {
    const action = body.action;
    const id = assertValidId(body.id);
    const path = `${JOBS_DIR}/${id}.md`;
    const existing = await loadExisting(github, id);
    const { data, body: bodyText } = parseJobMarkdown(existing.content);
    const job = normalizeJobInput(data);
    const today = todayInDhaka();

    if (action === 'unpublish') {
      job.status = 'draft';
      job.closedAt = today;
      delete job.reviewDueAt;
      job.lastVerifiedAt = today;
      job.lastUpdatedAt = today;
      if (Array.isArray(job.sources)) for (const s of job.sources) s.accessedAt = today;
    } else if (action === 'reverify') {
      if (job.closedAt) throw new HttpError(409, { error: 'job-closed', message: 'A closed job cannot be re-verified.' });
      job.lastVerifiedAt = today;
      job.reviewDueAt = addDays(today, 7);
      job.lastUpdatedAt = today;
      if (Array.isArray(job.sources)) for (const s of job.sources) s.accessedAt = today;
    } else {
      throw new HttpError(400, { error: 'bad-action' });
    }

    /* Transforms only touch dates/status on an already schema-valid file, so
       they validate against the schema core only — a legacy record (for
       example one of the five with the unregistered sector "engineering")
       must still be unpublishable. The full save path above stays strict. */
    const errors = validateJob(job, null);
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });

    const message = `admin: ${action} job ${id} by ${email}`;
    const saved = await github.putFile(path, serializeJobMarkdown(job, bodyText), message, existing.sha);
    return { ok: true, id, sha: saved.sha, commitSha: saved.commitSha, commitUrl: saved.commitUrl };
  }

  async function handleSaveSettings(github, body, email) {
    const { settings, errors } = validateAdminSettings(body.settings ?? body);
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });
    const existing = await github.getFile(SETTINGS_PATH);
    const saved = await github.putFile(
      SETTINGS_PATH,
      serializeAdminSettings(settings),
      `admin: update site settings by ${email}`,
      existing?.sha,
    );
    return { ok: true, settings, sha: saved.sha, commitSha: saved.commitSha, commitUrl: saved.commitUrl };
  }

  /* ---------------------------------------------------------- batches -- */

  async function loadManifest(github) {
    const file = await github.getFile(MANIFEST_PATH);
    try {
      return parseManifest(file?.content ?? '');
    } catch {
      throw new HttpError(500, {
        error: 'manifest-invalid',
        message: 'The pending-batches manifest in the repo is not valid. Nothing was changed.',
      });
    }
  }

  function jobSummary(data) {
    const firstSource = Array.isArray(data.sources) ? data.sources[0] : undefined;
    return {
      title: data.title, employerName: data.employerName, country: data.country,
      sector: data.sector, city: data.city, deadline: data.deadline,
      salaryMin: data.salaryMin, salaryMax: data.salaryMax, currency: data.currency,
      salaryPeriod: data.salaryPeriod, verification: data.verification,
      applicationUrl: data.applicationUrl,
      source: firstSource ? { title: firstSource.title, url: firstSource.url } : null,
      internationalApplicants: data.internationalApplicants,
      bangladeshEligible: data.bangladeshEligible, visaSupport: data.visaSupport,
      eligibility: data.eligibility, restrictionNote: data.restrictionNote,
      status: data.status, demo: data.demo, closedAt: data.closedAt,
      lastVerifiedAt: data.lastVerifiedAt, reviewDueAt: reviewDueDateOf(data),
    };
  }

  async function handleGetBatches(github) {
    let manifest;
    try {
      manifest = await loadManifest(github);
    } catch {
      return { batches: [], history: [], warnings: [{ id: 'manifest', message: 'Pending-batches manifest could not be read.' }] };
    }
    const warnings = [];
    const batches = [];
    for (const batch of manifest.batches.filter((b) => b.status === 'pending')) {
      const jobs = [];
      for (const entry of batch.jobs) {
        const file = await github.getFile(`${JOBS_DIR}/${entry.id}.md`);
        if (!file) { warnings.push({ id: entry.id, message: 'job file missing from repo' }); jobs.push({ id: entry.id, submittedAt: entry.submittedAt, missing: true }); continue; }
        try {
          const { data } = parseJobMarkdown(file.content);
          jobs.push({ id: entry.id, submittedAt: entry.submittedAt, data: jobSummary(data) });
        } catch {
          warnings.push({ id: entry.id, message: 'could not parse this job file' });
          jobs.push({ id: entry.id, submittedAt: entry.submittedAt, missing: true });
        }
      }
      batches.push({ id: batch.id, title: batch.title, submittedAt: batch.submittedAt, status: batch.status, jobs });
    }
    const history = manifest.batches
      .filter((b) => b.status !== 'pending')
      .map((b) => ({ id: b.id, title: b.title, status: b.status, submittedAt: b.submittedAt, approvedAt: b.approvedAt ?? null, jobIds: (b.publishedJobIds ?? []).concat(b.jobs.map((j) => j.id)) }));
    return { batches, history, warnings };
  }

  async function handleImportBatch(github, body, email) {
    const today = todayInDhaka();
    let parsed;
    try {
      parsed = parseBatchImport(body?.batch ?? { id: body?.batchId, title: body?.title, jobs: body?.jobs });
    } catch {
      throw new HttpError(400, { error: 'bad-json', message: 'Batch JSON could not be parsed.' });
    }
    const errors = [];
    const batchId = parsed.batchId ? String(parsed.batchId).trim().toLowerCase() : slugifyBatchId(parsed.title, today);
    const title = String(parsed.title ?? '').trim() || batchId;
    if (!JOB_ID_RE.test(batchId) || batchId.length > 90) errors.push({ field: 'batchId', message: 'Batch id must be lowercase letters, numbers and hyphens' });
    if (title.length > 120) errors.push({ field: 'title', message: 'Batch title is too long' });
    if (!Array.isArray(parsed.entries) || parsed.entries.length === 0) errors.push({ field: 'jobs', message: 'Batch contains no jobs' });
    if (Array.isArray(parsed.entries) && parsed.entries.length > MAX_BATCH_JOBS) {
      errors.push({ field: 'jobs', message: `Batch has more than ${MAX_BATCH_JOBS} jobs` });
    }

    const prepared = prepareBatchJobs(Array.isArray(parsed.entries) ? parsed.entries : [], REGISTRIES, today);
    errors.push(...prepared.errors);

    const manifest = await loadManifest(github);
    const existing = [];
    for (const file of await github.listJobFiles()) {
      try {
        const { data } = parseJobMarkdown(file.content);
        existing.push({ id: file.id, applicationUrl: data.applicationUrl, titleEn: data.title?.en, employerName: data.employerName });
      } catch {
        existing.push({ id: file.id });
      }
    }
    const existingIds = new Set(existing.map((e) => e.id));
    for (const batch of manifest.batches) {
      for (const entry of batch.jobs) if (!existingIds.has(entry.id)) existing.push({ id: entry.id });
    }
    errors.push(...findBatchDuplicates(prepared.jobs, existing));
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });
    if (manifest.batches.some((b) => b.id === batchId)) {
      throw new HttpError(409, { error: 'batch-exists', message: `Batch ${batchId} already exists` });
    }

    manifest.batches.push(makeBatchRecord({ id: batchId, title, submittedAt: today, jobIds: prepared.jobs.map((j) => j.id) }));
    const changes = prepared.jobs.map(({ id, job }) => ({
      path: `${JOBS_DIR}/${id}.md`,
      content: serializeJobMarkdown(job, ''),
    }));
    changes.push({ path: MANIFEST_PATH, content: serializeManifest(manifest) });
    const saved = await github.commitFiles(changes, `admin: import batch ${batchId} (${prepared.jobs.length} jobs) by ${email}`);
    return { ok: true, batchId, count: prepared.jobs.length, commitSha: saved.commitSha, commitUrl: saved.commitUrl };
  }

  function readSelections(body) {
    const raw = body?.selections;
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new HttpError(400, { error: 'bad-selections', message: 'No jobs were selected to publish.' });
    }
    return raw.map((sel) => ({
      batchId: typeof sel?.batchId === 'string' ? sel.batchId.trim() : '',
      jobIds: Array.isArray(sel?.jobIds) ? [...new Set(sel.jobIds.filter((v) => typeof v === 'string'))] : [],
    }));
  }

  async function handleApproveBatches(github, body, email) {
    const today = todayInDhaka();
    const selections = readSelections(body);
    const manifest = await loadManifest(github);
    const errors = [];
    const plan = [];

    for (const sel of selections) {
      const batch = manifest.batches.find((b) => b.id === sel.batchId);
      if (!sel.batchId || sel.jobIds.length === 0) {
        errors.push({ batchId: sel.batchId || undefined, field: 'jobIds', message: 'Select at least one job in this batch' });
        continue;
      }
      if (!batch) { errors.push({ batchId: sel.batchId, field: 'batchId', message: 'Batch not found' }); continue; }
      if (batch.status !== 'pending') { errors.push({ batchId: sel.batchId, field: 'batchId', message: `Batch is already ${batch.status}` }); continue; }
      const inBatch = new Set(batch.jobs.map((j) => j.id));
      for (const id of sel.jobIds) {
        if (!JOB_ID_RE.test(id)) { errors.push({ batchId: sel.batchId, id, field: 'id', message: 'Invalid job id' }); continue; }
        if (!inBatch.has(id)) { errors.push({ batchId: sel.batchId, id, field: 'id', message: 'Job is not in this pending batch' }); continue; }
        const file = await github.getFile(`${JOBS_DIR}/${id}.md`);
        if (!file) { errors.push({ batchId: sel.batchId, id, field: 'id', message: 'Job file is missing from the repo' }); continue; }
        let parsedFile;
        try {
          parsedFile = parseJobMarkdown(file.content);
        } catch {
          errors.push({ batchId: sel.batchId, id, field: 'id', message: 'Job file could not be parsed' });
          continue;
        }
        const job = normalizeJobInput(parsedFile.data);
        job.status = 'published';
        job.ownerApproved = true;
        job.publishedAt = today;
        job.lastUpdatedAt = today;
        for (const e of validateJobForPublish(job, REGISTRIES, today)) {
          errors.push({ batchId: sel.batchId, id, field: e.field, message: e.message });
        }
        plan.push({ batchId: sel.batchId, id, path: `${JOBS_DIR}/${id}.md`, content: serializeJobMarkdown(job, parsedFile.body) });
      }
    }
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });
    if (plan.length === 0) throw new HttpError(400, { error: 'bad-selections', message: 'No jobs were selected to publish.' });

    const validSelections = selections.filter((s) => s.jobIds.length > 0);
    const updated = applyApprovalToManifest(manifest, validSelections, today);
    const changes = [
      ...plan.map(({ path, content }) => ({ path, content })),
      { path: MANIFEST_PATH, content: serializeManifest(updated) },
    ];
    const batchIds = [...new Set(validSelections.map((s) => s.batchId))].join(', ');
    const saved = await github.commitFiles(changes, `admin: publish batch ${batchIds} (${plan.length} jobs) by ${email}`);
    return {
      ok: true,
      published: plan.map(({ batchId, id }) => ({ batchId, id })),
      count: plan.length,
      commitSha: saved.commitSha,
      commitUrl: saved.commitUrl,
    };
  }

  async function handleRejectBatch(github, body, email) {
    const batchId = typeof body?.batchId === 'string' ? body.batchId.trim() : '';
    const jobIds = Array.isArray(body?.jobIds) ? [...new Set(body.jobIds.filter((v) => typeof v === 'string'))] : [];
    if (!batchId || jobIds.length === 0) {
      throw new HttpError(400, { error: 'bad-selections', message: 'Select at least one job to reject.' });
    }
    const manifest = await loadManifest(github);
    const batch = manifest.batches.find((b) => b.id === batchId);
    const errors = [];
    if (!batch) errors.push({ batchId, field: 'batchId', message: 'Batch not found' });
    else if (batch.status !== 'pending') errors.push({ batchId, field: 'batchId', message: `Batch is already ${batch.status}` });

    const inBatch = new Set((batch?.jobs ?? []).map((j) => j.id));
    for (const id of jobIds) {
      if (!inBatch.has(id)) { errors.push({ batchId, id, field: 'id', message: 'Job is not in this pending batch' }); continue; }
      const file = await github.getFile(`${JOBS_DIR}/${id}.md`);
      if (!file) continue; // already gone — manifest cleanup below still applies
      let data;
      try {
        data = parseJobMarkdown(file.content).data;
      } catch {
        errors.push({ batchId, id, field: 'id', message: 'Job file could not be parsed' });
        continue;
      }
      const job = normalizeJobInput(data);
      if (job.status === 'published' || job.ownerApproved === true) {
        errors.push({ batchId, id, field: 'status', message: 'Job is already approved/published — unpublish it from Jobs first instead of rejecting' });
      }
    }
    if (errors.length > 0) throw new HttpError(422, { error: 'validation', errors });

    const updated = applyRejectToManifest(manifest, batchId, jobIds);
    const changes = [
      ...jobIds.map((id) => ({ path: `${JOBS_DIR}/${id}.md`, content: null })),
      { path: MANIFEST_PATH, content: serializeManifest(updated) },
    ];
    const saved = await github.commitFiles(changes, `admin: reject ${jobIds.length} job(s) from batch ${batchId} by ${email}`);
    return { ok: true, batchId, rejected: jobIds, commitSha: saved.commitSha, commitUrl: saved.commitUrl };
  }

  return async function adminHandler(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const resource = url.searchParams.get('resource') ?? 'status';
      const method = (req.method ?? 'GET').toUpperCase();

      /* 1+2. Authn, then the single-owner allowlist. Nothing below this
         point runs for anyone else. */
      const authorization = req.headers?.authorization ?? req.headers?.Authorization ?? '';
      const token = typeof authorization === 'string' && authorization.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length)
        : '';
      let claims;
      try {
        claims = await verifyImpl(token, {
          fetchImpl,
          projectId: env.FIREBASE_PROJECT_ID || env.PUBLIC_FIREBASE_PROJECT_ID || undefined,
        });
      } catch {
        return sendJson(res, 401, { error: 'unauthorized' });
      }
      if (!isAdminEmail(claims.email)) {
        return sendJson(res, 403, { error: 'forbidden' });
      }
      const email = ADMIN_EMAIL;

      if (resource === 'status' && method === 'GET') {
        const cfg = githubConfig();
        return sendJson(res, 200, {
          ok: true,
          email,
          configured: { githubToken: cfg.configured, repo: cfg.repo, branch: cfg.branch },
        });
      }

      if (method === 'GET' && resource === 'jobs') return sendJson(res, 200, await handleGetJobs());
      if (method === 'GET' && resource === 'settings') return sendJson(res, 200, await handleGetSettings());
      if (method === 'GET' && resource === 'audit') return sendJson(res, 200, await handleGetAudit());
      if (method === 'GET' && resource === 'batches') return sendJson(res, 200, await handleGetBatches(requireGitHub()));

      if (method === 'POST' && resource === 'jobs') {
        const body = await readJsonBody(req);
        const github = requireGitHub();
        const payload = body.action === 'unpublish' || body.action === 'reverify'
          ? await handleTransformJob(github, body, email)
          : await handleSaveJob(github, body, email);
        return sendJson(res, 200, payload);
      }
      if (method === 'POST' && resource === 'settings') {
        const body = await readJsonBody(req);
        const github = requireGitHub();
        return sendJson(res, 200, await handleSaveSettings(github, body, email));
      }
      if (method === 'POST' && resource === 'batches') {
        const body = await readJsonBody(req);
        const github = requireGitHub();
        if (body.action === 'import') return sendJson(res, 200, await handleImportBatch(github, body, email));
        if (body.action === 'approve') return sendJson(res, 200, await handleApproveBatches(github, body, email));
        if (body.action === 'reject') return sendJson(res, 200, await handleRejectBatch(github, body, email));
        return sendJson(res, 400, { error: 'bad-action' });
      }

      return sendJson(res, 404, { error: 'unknown-resource' });
    } catch (error) {
      if (error instanceof HttpError) return sendJson(res, error.status, error.payload);
      if (error instanceof GitHubError && (error.status === 403 || error.status === 429)) {
        console.error('[fiwfh-admin] GitHub rate limit:', error.message);
        return sendJson(res, 503, { error: 'github-rate-limit', message: 'GitHub rate limit reached. Wait a few minutes and try again; nothing was lost.' });
      }
      if (error instanceof GitHubError && (error.status === 409 || error.status === 422)) {
        return sendJson(res, 409, { error: 'conflict', message: 'GitHub rejected the write (the file may have changed). Reload and try again.' });
      }
      console.error('[fiwfh-admin] request failed:', error instanceof Error ? error.message : 'unknown');
      return sendJson(res, 500, { error: 'internal' });
    }
  };
}
