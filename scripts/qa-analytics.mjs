/**
 * Built-output verification for the GA4 tag.
 *
 * Run after a LAUNCH build (PUBLIC_SITE_STAGE=launch npm run build): preview
 * builds intentionally omit analytics and would report the tag as missing.
 *
 * Usage: node scripts/qa-analytics.mjs
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4404;
const BASE = `http://127.0.0.1:${PORT}`;
const ID = 'G-MH19HFP8FF';

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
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

const PUBLIC_PAGES = ['', 'bn/', 'jobs/', 'bn/jobs/', 'countries/', 'guides/', 'community/', '404/'];
const PRIVATE_PAGES = [
  'profile/', 'bn/profile/', 'dashboard/', 'saved-jobs/',
  'favorites/', 'preferences/', 'alerts/', 'career-readiness/',
];

const server = await startServer();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  /* Bengali is the default (Batch 43): keep each addressed page's language. */
  await page.addInitScript(() => {
    try {
      localStorage.setItem('fiwfh_lang', location.pathname.startsWith('/bn/') ? 'bn' : 'en');
    } catch {}
  });
  const collectionRequests = [];
  page.on('request', (request) => {
    if (/google-analytics\.com|analytics\.google\.com/.test(request.url())) {
      collectionRequests.push(request.url());
    }
  });
  for (const route of PUBLIC_PAGES) {
    const response = await page.goto(`${BASE}/${route}`, { waitUntil: 'load' });
    const tags = await page.evaluate(() =>
      Array.from(document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]'))
        .map((el) => el.getAttribute('src') ?? ''),
    );
    const configs = await page.evaluate((id) =>
      (document.documentElement.innerHTML.match(new RegExp(`gtag\\('config', ?"${id}"`, 'g')) ?? []).length, ID);
    check(`${route || '/'} is served`, response.status() === 200 || route === '404/', String(response.status()));
    check(`${route || '/'} loads exactly one gtag script`, tags.length === 1, String(tags.length));
    check(`${route || '/'} loads the correct measurement ID`, tags[0]?.includes(`id=${ID}`) ?? false, tags[0] ?? 'none');
    check(`${route || '/'} issues exactly one gtag config`, configs === 1, String(configs));
  }
  await page.waitForTimeout(1500);
  console.log(
    `INFO  GA collection requests observed: ${collectionRequests.length}` +
      (collectionRequests.length ? ` — ${new URL(collectionRequests[0]).host}` : ' (network may be blocked locally)'),
  );

  for (const route of PRIVATE_PAGES) {
    await page.goto(`${BASE}/${route}`, { waitUntil: 'load' });
    const tags = await page.evaluate(() =>
      document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length,
    );
    check(`${route} has no GA4 tag`, tags === 0, String(tags));
  }
} finally {
  await browser.close();
  server.close();
}

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} analytics checks passed.`);
if (failed.length) process.exitCode = 1;
