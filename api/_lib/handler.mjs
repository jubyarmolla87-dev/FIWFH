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
 * Resources: ?resource=status | jobs | settings | audit
 * Writes:    POST jobs    {action: save|unpublish|reverify, id, job?, sha?}
 *            POST settings {settings}
 */
import { ADMIN_EMAIL, verifyFirebaseIdToken, isAdminEmail } from './auth.mjs';
import { createGitHubClient, GitHubError, JOBS_DIR, SETTINGS_PATH } from './github.mjs';
import { normalizeJobInput, validateJob, JOB_ID_RE, todayInDhaka, addDays } from '../../src/lib/admin/job-validation.mjs';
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

      return sendJson(res, 404, { error: 'unknown-resource' });
    } catch (error) {
      if (error instanceof HttpError) return sendJson(res, error.status, error.payload);
      if (error instanceof GitHubError && (error.status === 409 || error.status === 422)) {
        return sendJson(res, 409, { error: 'conflict', message: 'GitHub rejected the write (the file may have changed). Reload and try again.' });
      }
      console.error('[fiwfh-admin] request failed:', error instanceof Error ? error.message : 'unknown');
      return sendJson(res, 500, { error: 'internal' });
    }
  };
}
