/**
 * Batch intake + pending-batch manifest rules, shared by the admin browser
 * UI and the server API so both validate identically.
 *
 * Pending jobs live as ordinary **draft** Markdown files (never public) plus
 * a manifest at `src/data/pending-batches.json` recording which batch each
 * draft belongs to, its title and submitted date, and per-job submitted
 * dates. The manifest is imported by nothing on the public site. Publishing
 * a batch turns the selected drafts into published records and closes the
 * batch (`status: "approved"`) in the same single Git commit.
 *
 * Plain ESM, no imports beyond the shared job validator.
 */
import {
  normalizeJobInput,
  validateJob,
  JOB_ID_RE,
  isValidDateString,
  addDays,
} from './job-validation.mjs';

export { JOB_ID_RE };

export const MANIFEST_PATH = 'src/data/pending-batches.json';
export const MAX_BATCH_JOBS = 50;

/* ---------------------------------------------------------------- manifest */

export function emptyManifest() {
  return { batches: [] };
}

/** Parse manifest file text. Null/empty means no batches yet. Throws on
 *  corrupt JSON or shape — callers must never silently overwrite it. */
export function parseManifest(text) {
  if (text === null || text === undefined || String(text).trim() === '') return emptyManifest();
  let parsed;
  try {
    parsed = JSON.parse(String(text));
  } catch {
    throw new Error('pending-batches manifest is not valid JSON');
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.batches)) {
    throw new Error('pending-batches manifest has no batches array');
  }
  for (const b of parsed.batches) {
    if (!b || typeof b.id !== 'string' || !Array.isArray(b.jobs)) {
      throw new Error('pending-batches manifest has a malformed batch entry');
    }
  }
  return parsed;
}

export function serializeManifest(manifest) {
  return `${JSON.stringify(manifest ?? emptyManifest(), null, 2)}\n`;
}

const clone = (v) => JSON.parse(JSON.stringify(v));

export function makeBatchRecord({ id, title, submittedAt, jobIds }) {
  return {
    id,
    title,
    submittedAt,
    status: 'pending',
    jobs: jobIds.map((jobId) => ({ id: jobId, submittedAt })),
  };
}

/** Mark the selected jobs of each batch approved; batches close as a whole
 *  only for the jobs that were selected (the rest stay pending). */
export function applyApprovalToManifest(manifest, selections, today) {
  const next = clone(manifest ?? emptyManifest());
  for (const { batchId, jobIds } of selections) {
    const batch = next.batches.find((b) => b.id === batchId);
    if (!batch) continue;
    const selected = new Set(jobIds);
    batch.publishedJobIds = [...(batch.publishedJobIds ?? [])];
    for (const id of jobIds) if (!batch.publishedJobIds.includes(id)) batch.publishedJobIds.push(id);
    batch.jobs = batch.jobs.filter((j) => !selected.has(j.id));
    if (batch.jobs.length === 0) {
      batch.status = 'approved';
      batch.approvedAt = today;
    } else {
      batch.status = 'pending';
    }
  }
  return next;
}

/** Remove rejected jobs from their batch; an emptied batch closes rejected. */
export function applyRejectToManifest(manifest, batchId, jobIds) {
  const next = clone(manifest ?? emptyManifest());
  const batch = next.batches.find((b) => b.id === batchId);
  if (!batch) return next;
  const rejected = new Set(jobIds);
  batch.rejectedJobIds = [...(batch.rejectedJobIds ?? [])];
  for (const id of jobIds) if (!batch.rejectedJobIds.includes(id)) batch.rejectedJobIds.push(id);
  batch.jobs = batch.jobs.filter((j) => !rejected.has(j.id));
  if (batch.jobs.length === 0) batch.status = 'rejected';
  return next;
}

/* ------------------------------------------------------------------ import */

export function slugifyBatchId(title, today) {
  const slug = String(title ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, ' ')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
  return slug && JOB_ID_RE.test(slug) ? slug : `batch-${today}`;
}

/**
 * Accept the import shapes Muse/the UI may hand over:
 *  - `[{id, job}, …]`
 *  - `{id|batchId, title, jobs: [{id, job} | {…flat job fields, id}]}`
 *  - a single flat job object
 * Returns `{batchId, title, entries: [{id, job}]}` (values may be missing —
 * validation downstream reports what is wrong, per job).
 */
export function parseBatchImport(input) {
  let data = input;
  if (typeof data === 'string') {
    data = JSON.parse(data);
  }
  let list = [];
  let batchId;
  let title;
  if (Array.isArray(data)) {
    list = data;
  } else if (data && typeof data === 'object' && Array.isArray(data.jobs)) {
    list = data.jobs;
    batchId = data.id ?? data.batchId;
    title = data.title;
  } else if (data && typeof data === 'object') {
    list = [data];
  }
  const entries = list.map((entry) => {
    if (!entry || typeof entry !== 'object') return { id: undefined, job: entry };
    if (entry.job && typeof entry.job === 'object') return { id: entry.id, job: entry.job };
    const { id, ...rest } = entry;
    if (Object.keys(rest).length > 0) return { id, job: rest };
    return { id, job: entry };
  });
  return { batchId, title, entries };
}

/**
 * Normalise + validate import entries into forced-draft jobs.
 * Pending means unpublished: status is forced to draft, owner approval is
 * cleared, any closed marker is dropped, and demo/Level-C records are
 * refused outright (they can never be published from a batch).
 */
export function prepareBatchJobs(entries, registries, today) {
  const errors = [];
  const jobs = [];
  entries.forEach((entry, index) => {
    const id = typeof entry?.id === 'string' ? entry.id.trim().toLowerCase() : '';
    const push = (field, message) => errors.push({ index, id: id || undefined, field, message });
    if (!JOB_ID_RE.test(id) || id.length > 90) {
      push('id', 'job id must be lowercase letters, numbers and hyphens');
    }
    const job = normalizeJobInput(entry?.job ?? {});
    job.status = 'draft';
    job.ownerApproved = false;
    delete job.closedAt;
    if (!isValidDateString(job.publishedAt)) job.publishedAt = today;
    if (!isValidDateString(job.reviewDueAt) && isValidDateString(job.lastVerifiedAt)) {
      job.reviewDueAt = addDays(job.lastVerifiedAt, 7);
    }
    if (job.demo === true) push('demo', 'Demo records cannot be imported into a publish batch');
    if (job.verification === 'C') push('verification', 'Verification level C can never be published — do not import it');
    for (const e of validateJob(job, registries)) push(e.field, e.message);
    jobs.push({ id, job });
  });
  return { jobs, errors };
}

/* -------------------------------------------------------------- duplicates */

export function normalizeUrlKey(value) {
  const raw = String(value ?? '').trim();
  if (raw === '') return '';
  try {
    const url = new URL(raw);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
    return `${url.protocol}//${url.hostname.toLowerCase()}${path}${url.search}`;
  } catch {
    return raw.toLowerCase();
  }
}

const normText = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
export const titleCompanyKey = (job) => `${normText(job?.title?.en)}|${normText(job?.employerName)}`;

/**
 * Duplicate detection against the batch itself and against existing records
 * (`existing`: [{id, applicationUrl, titleEn, employerName}]). Any hit is an
 * error for that job; callers must refuse the whole batch when errors exist.
 */
export function findBatchDuplicates(preparedJobs, existing = []) {
  const errors = [];
  const seenIds = new Map();
  const seenUrls = new Map();
  const seenTitles = new Map();
  const existingIds = new Set(existing.map((e) => e.id));
  const existingUrls = new Map();
  const existingTitles = new Map();
  for (const e of existing) {
    const uk = normalizeUrlKey(e.applicationUrl);
    if (uk) existingUrls.set(uk, e.id);
    const tk = normText(e.titleEn) && normText(e.employerName) ? `${normText(e.titleEn)}|${normText(e.employerName)}` : '';
    if (tk) existingTitles.set(tk, e.id);
  }

  preparedJobs.forEach((entry, index) => {
    const { id, job } = entry;
    const push = (field, message) => errors.push({ index, id: id || undefined, field, message });
    if (id) {
      if (seenIds.has(id)) push('id', `duplicate job id in this batch (also job #${seenIds.get(id) + 1})`);
      else seenIds.set(id, index);
      if (existingIds.has(id)) push('id', `job id already exists: ${id}`);
    }
    const urlKey = normalizeUrlKey(job.applicationUrl);
    if (urlKey) {
      if (seenUrls.has(urlKey)) push('applicationUrl', `duplicate applicationUrl in this batch (also job #${seenUrls.get(urlKey) + 1})`);
      else seenUrls.set(urlKey, index);
      if (existingUrls.has(urlKey)) push('applicationUrl', `applicationUrl already used by ${existingUrls.get(urlKey)}`);
    }
    const tcKey = titleCompanyKey(job);
    if (tcKey !== '|') {
      if (seenTitles.has(tcKey)) push('title', `duplicate title + company in this batch (also job #${seenTitles.get(tcKey) + 1})`);
      else seenTitles.set(tcKey, index);
      if (existingTitles.has(tcKey)) push('title', `same title + company already exists: ${existingTitles.get(tcKey)}`);
    }
  });
  return errors;
}
