/**
 * Browser QA for the first-visit welcome / sign-in dialog.
 * Run after a build with placeholder Firebase config env vars so the dialog
 * is eligible to appear locally (no real account is created or used).
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4406;
const BASE = `http://127.0.0.1:${PORT}`;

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

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });
const seen = () => results.filter((r) => !r.ok).length;

async function freshPage(browser, width = 1280) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  return { context, page };
}

async function dialogState(page) {
  return page.evaluate(() => {
    const dialogs = Array.from(document.querySelectorAll('[data-welcome-modal]'));
    const d = dialogs[0];
    return {
      count: dialogs.length,
      open: Boolean(d?.open),
      support: d?.querySelector('.welcome-support')?.textContent?.trim() ?? '',
      google: d?.querySelector('[data-welcome-google] span')?.textContent?.trim() ?? '',
      focused: document.activeElement?.hasAttribute('data-welcome-google')
        || document.activeElement?.hasAttribute('data-welcome-close'),
      seen: localStorage.getItem('fiwfh_welcome_seen'),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      rect: d?.getBoundingClientRect().toJSON(),
    };
  });
}

const server = await startServer();
const browser = await chromium.launch();
try {
  // First visit, English.
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    let s = await dialogState(page);
    check('first visit shows exactly one welcome dialog', s.count === 1 && s.open, JSON.stringify(s));
    check('compact English sign-in content', /Continue with Google/i.test(s.google) && s.support === 'Sign in to save jobs and manage your profile.', `${s.google} / ${s.support}`);
    check('focus moves into the dialog', s.focused);
    check('dismissal flag stored on first visit', s.seen === '1', String(s.seen));
    await page.waitForTimeout(2500);
    check('modal never auto-dismisses', (await dialogState(page)).open);
    await page.screenshot({ path: path.join(ROOT, 'docs/screenshots/welcome-en-desktop.jpg') });
    await page.keyboard.press('Escape');
    s = await dialogState(page);
    check('Escape closes the dialog', !s.open);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(900);
    s = await dialogState(page);
    check('returning visitor is not interrupted again', !s.open);
    await context.close();
  }

  // Close button; public pages remain usable behind the dismissed dialog.
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    await page.click('[data-welcome-close]');
    let s = await dialogState(page);
    check('close button dismisses the dialog', !s.open);
    check('public jobs page remains usable', (await page.locator('[data-job-card]').count()) > 0);
    await page.goto(`${BASE}/guides/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    s = await dialogState(page);
    check('dismissal survives navigation', !s.open);
    await context.close();
  }

  // Explicit Sign in open after dismissal.
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    await page.click('[data-welcome-close]');
    await page.click('[data-auth-profile]');
    const s = await dialogState(page);
    check('header Sign in opens the shared dialog', s.open && s.count === 1);
    await context.close();
  }

  // Private pages never auto-show; Bengali content is complete.
  for (const [prefix] of [['', 'Welcome to FIWFH'], ['bn/', 'FIWFH-এ স্বাগতম']]) {
    for (const route of ['profile/', 'dashboard/', 'saved-jobs/', 'favorites/', 'preferences/', 'alerts/', 'career-readiness/']) {
      const { context, page } = await freshPage(browser);
      await page.goto(`${BASE}/${prefix}${route}`, { waitUntil: 'load' });
      await page.waitForTimeout(900);
      const s = await dialogState(page);
      check(`${prefix}${route} never auto-shows the modal`, !s.open);
      await context.close();
    }
  }
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/bn/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const s = await dialogState(page);
    check('Bangla route shows compact Bangla sign-in copy', s.open && s.support === 'চাকরি সেভ করতে ও প্রোফাইল পরিচালনা করতে সাইন ইন করুন।' && s.google.includes('Google দিয়ে'), s.support);
    await page.screenshot({ path: path.join(ROOT, 'docs/screenshots/welcome-bn-mobile.jpg') });
    await context.close();
  }

  // Responsive layout at the required widths.
  for (const width of [320, 360, 390, 430, 768, 1280, 1440]) {
    const { context, page } = await freshPage(browser, width);
    await page.goto(`${BASE}/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const s = await dialogState(page);
    const fits = s.rect && s.rect.width <= width && s.rect.height <= 900 && s.rect.left >= 0;
    check(`${width}px dialog fits the viewport`, Boolean(fits) && !s.overflow, JSON.stringify(s.rect));
    const sizes = await page.evaluate(() => ({
      google: document.querySelector('[data-welcome-google]')?.getBoundingClientRect().height ?? 0,
      close: document.querySelector('[data-welcome-close]')?.getBoundingClientRect().height ?? 0,
    }));
    check(`${width}px touch targets are comfortable`, sizes.google >= 44 && sizes.close >= 40, JSON.stringify(sizes));
    if (width === 390) {
      await page.screenshot({ path: path.join(ROOT, 'docs/screenshots/welcome-en-mobile.jpg') });
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
const failed = seen();
console.log(`\n${results.length - failed}/${results.length} welcome checks passed.`);
if (failed) process.exitCode = 1;
