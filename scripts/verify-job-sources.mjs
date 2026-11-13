/**
 * Source re-verification for real job records.
 *
 * Every published job carries `sources[]` and `lastVerifiedAt`. This script
 * re-opens each source URL and reports records that are stale or whose source no
 * longer answers, so the 7-day review rule in `src/utils/policy.ts` can actually
 * be operated instead of remembered.
 *
 * Demo fixtures are skipped: their source is `https://example.com/demo-source`
 * on purpose, and they are labelled DEMO everywhere.
 *
 * Usage:  npm run verify:sources
 * Exit:   0 = every real source answered and is fresh, 1 = something needs review
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const REVIEW_INTERVAL_DAYS = 7;
const TIMEOUT_MS = 15000;
const jobsDir = path.join(process.cwd(), 'src', 'content', 'jobs');

const files = (await readdir(jobsDir)).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
const today = new Date();
const isoToday = today.toISOString().slice(0, 10);

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

const frontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : '';
};

const records = [];
for (const file of files) {
  const text = await readFile(path.join(jobsDir, file), 'utf8');
  const fm = frontmatter(text);
  const demo = /^demo:\s*true\s*$/m.test(fm);
  const status = (fm.match(/^status:\s*(\w+)/m) ?? [])[1] ?? 'draft';
  const lastVerifiedAt = (fm.match(/^lastVerifiedAt:\s*"?([0-9-]+)"?/m) ?? [])[1] ?? '';
  const deadline = (fm.match(/^deadline:\s*"?([0-9-]+)"?/m) ?? [])[1] ?? '';
  const urls = [...fm.matchAll(/^\s+url:\s*"?([^"\s]+)"?\s*$/gm)].map((m) => m[1]);
  records.push({ file, demo, status, lastVerifiedAt, deadline, urls });
}

const real = records.filter((r) => !r.demo && r.status === 'published');

if (real.length === 0) {
  console.log('No published real jobs yet — nothing to re-verify.');
  console.log(`${records.length} record(s) on disk: ${records.filter((r) => r.demo).length} demo, ${records.filter((r) => !r.demo).length} other.`);
  process.exit(0);
}

let problems = 0;
for (const record of real) {
  const age = record.lastVerifiedAt ? daysBetween(record.lastVerifiedAt, isoToday) : Infinity;
  const expired = record.deadline ? daysBetween(isoToday, record.deadline) < 0 : false;
  const stale = age > REVIEW_INTERVAL_DAYS;

  console.log(`\n${record.file}`);
  console.log(`  lastVerifiedAt ${record.lastVerifiedAt || '(missing)'} → ${age} day(s) ago${stale ? '  ⚠ STALE' : ''}`);
  if (record.deadline) console.log(`  deadline ${record.deadline}${expired ? '  ⚠ EXPIRED' : ''}`);
  if (stale || expired) problems += 1;

  for (const url of new Set(record.urls)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let line;
    try {
      const res = await fetch(url, { redirect: 'follow', signal: controller.signal });
      line = `${res.status} ${res.ok ? 'ok' : '⚠ FAILED'}  ${url}`;
      if (!res.ok) problems += 1;
    } catch (error) {
      line = `⚠ UNREACHABLE  ${url}  (${error.name === 'AbortError' ? 'timeout' : error.message})`;
      problems += 1;
    } finally {
      clearTimeout(timer);
    }
    console.log(`  ${line}`);
  }
}

console.log(problems === 0 ? '\nAll real sources answered and are inside the review window.' : `\n${problems} item(s) need review.`);
process.exit(problems === 0 ? 0 : 1);
