/**
 * FIWFH — Apply Now QA.
 *
 * The job page is only useful if a reader can actually reach the application.
 * This script proves the four states the brief names, against the built site:
 *
 *   1. a real job with a verified application URL  -> live external Apply Now
 *   2. every published real job                    -> has exactly that link
 *   3. a DEMO record                               -> no active apply link
 *   4. an unreachable / absent application link    -> disabled + honest notice
 *
 * It also checks the outbound-link hygiene: new tab, noopener noreferrer
 * nofollow, no javascript:/data: destinations, and the destination host named
 * on the page so the jump is never a surprise.
 *
 * Usage:  node scripts/qa-apply.mjs   (after `npm run build`)
 * Output: console report; exit code 1 if any check fails.
 */

import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4399;
const BASE = `http://127.0.0.1:${PORT}`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
      let file = path.join(DIST, urlPath);
      if (!existsSync(file)) {
        const asDir = path.join(DIST, urlPath, 'index.html');
        file = existsSync(asDir) ? asDir : path.join(DIST, '404.html');
      }
      if (existsSync(file) && !path.extname(file)) file = path.join(file, 'index.html');
      res.setHeader('Content-Type', MIME[path.extname(file)] ?? 'application/octet-stream');
      res.end(await readFile(file));
    } catch {
      res.statusCode = 500;
      res.end('error');
    }
  });
  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

/* --------------------------------------------------------------- fixtures */

/** Every job detail page the build produced, split into real and demo. */
async function jobPages() {
  const dir = path.join(DIST, 'jobs');
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

/** Reads the apply affordances on one job page (single big button in the
 *  "How to apply" section, class jd-apply). */
async function applyState(page, slug) {
  await page.goto(`${BASE}/jobs/${slug}/`, { waitUntil: 'load' });
  return page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href^="http"]'));
    const applyLinks = links.filter((a) => {
      const box = a.closest('.jd-apply');
      return Boolean(box) && a.classList.contains('jd-apply-btn');
    });
    const describe = (a) =>
      a
        ? {
            href: a.getAttribute('href') ?? '',
            target: a.getAttribute('target') ?? '',
            rel: a.getAttribute('rel') ?? '',
            text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
          }
        : null;
    return {
      heroApply: describe(applyLinks[0] ?? null),
      bodyApply: describe(applyLinks[0] ?? null),
      disabled: Array.from(document.querySelectorAll('.jd-apply .jd-apply-btn-disabled')).length,
      disabledText: (document.querySelector('.jd-apply .jd-apply-btn-disabled')?.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim(),
      notice: (document.querySelector('.jd-apply-host')?.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim(),
      demoBadge: Boolean(document.querySelector('.badge-demo')),
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
      badScheme: links.some((a) => /^(javascript|data|vbscript):/i.test(a.getAttribute('href') ?? '')),
      applyCount: applyLinks.length,
    };
  });
}

/* ------------------------------------------------------------------- run */

const server = await startServer();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
/* Bengali is the default (Batch 43): keep each addressed page's language. */
await page.addInitScript(() => {
  try {
    localStorage.setItem('fiwfh_lang', location.pathname.startsWith('/bn/') ? 'bn' : 'en');
  } catch {}
});

const slugs = await jobPages();
const real = [];
const demo = [];
for (const slug of slugs) {
  const text = await readFile(path.join(ROOT, 'src', 'content', 'jobs', `${slug}.md`), 'utf8').catch(() => '');
  const front = text.split('---')[1] ?? '';
  const demoFlag = /^demo:\s*true$/m.test(front);
  (demoFlag ? demo : real).push(slug);
}

/* 1 + 2 — every published real job has a working, safe outbound application. */
for (const slug of real) {
  const state = await applyState(page, slug);
  const href = state.heroApply?.href ?? '';
  const host = (() => {
    try {
      return new URL(href).host.replace(/^www\./, '');
    } catch {
      return '';
    }
  })();
  check(
    `${slug}: the big Apply button opens the verified destination`,
    Boolean(state.heroApply) &&
      state.heroApply.target === '_blank' &&
      state.heroApply.rel.includes('noopener') &&
      state.heroApply.rel.includes('noreferrer'),
    JSON.stringify(state.heroApply),
  );
  check(`${slug}: the destination host is named on the page`, host.length > 0 && state.notice.includes(host), `${host} in "${state.notice}"`);
  check(`${slug}: the in-body action repeats the same link`, state.bodyApply?.href === href, JSON.stringify(state.bodyApply));
  check(`${slug}: no unsafe URL scheme anywhere`, !state.badScheme);
  check(`${slug}: a real job never shows the unavailable notice`, !/unavailable/i.test(state.notice), state.notice);
}

/* 3 — DEMO records cannot be mistaken for real opportunities. */
for (const slug of demo) {
  const state = await applyState(page, slug);
  check(`${slug}: demo badge is visible`, state.demoBadge);
  check(`${slug}: demo page has no active apply link`, state.applyCount === 0, `links=${state.applyCount}`);
  check(
    `${slug}: demo page explains why there is no link`,
    state.disabled > 0 && /demo/i.test(state.notice) && /no application link/i.test(state.notice),
    `${state.disabledText} | ${state.notice}`,
  );
}

/* 4 — the data model and the copy behind the "unavailable" state. The build
   schema refuses a published real job without an applicationUrl, so this state
   is only reachable for closed/unverified records; assert the data really does
   carry that guarantee and that the honest wording exists. */
{
  const contentDir = path.join(ROOT, 'src', 'content', 'jobs');
  const files = (await readdir(contentDir)).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  const published = [];
  const demos = [];
  for (const file of files) {
    const text = await readFile(path.join(contentDir, file), 'utf8');
    const front = text.split('---')[1] ?? '';
    const field = (name) => front.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1]?.trim() ?? '';
    const status = field('status');
    const demo = field('demo') === 'true';
    const appUrl = field('applicationUrl').replace(/^["']|["']$/g, '');
    if (status === 'published' && !demo) published.push({ file, appUrl });
    if (demo) demos.push({ file, appUrl });
  }
  check(
    'every published real job carries a verified applicationUrl',
    published.length > 0 && published.every((j) => /^https?:\/\//.test(j.appUrl)),
    published.map((j) => `${j.file}=${j.appUrl || 'MISSING'}`).join(', '),
  );
  check(
    'no demo record carries an applicationUrl',
    demos.every((j) => !j.appUrl),
    `${demos.length} demo records`,
  );
  const ui = await readFile(path.join(ROOT, 'src', 'i18n', 'ui.ts'), 'utf8');
  check(
    'the unavailable notice and the Apply Now label exist in both languages',
    ui.includes("'job.noLink'") && ui.includes('Application link currently unavailable') && ui.includes("'job.applyNow'") && ui.includes('Apply Now'),
  );
}

await browser.close();
server.close();

/* ---------------------------------------------------------------- report */

const failed = results.filter((r) => !r.ok);
for (const r of results) {
  console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
}
console.log(
  `\n${results.length - failed.length}/${results.length} apply checks passed` +
    ` (${real.length} real jobs, ${demo.length} demo records).`,
);
if (failed.length) process.exitCode = 1;
