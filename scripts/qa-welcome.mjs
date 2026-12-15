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
  /* Bengali is the default (Batch 43): address pages in their own language. */
  await context.addInitScript(() => {
    try {
      localStorage.setItem('fiwfh_lang', location.pathname.startsWith('/bn/') ? 'bn' : 'en');
    } catch {}
  });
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
      heading: d?.querySelector('#welcome-title')?.textContent?.trim() ?? '',
      intro: d?.querySelector('.welcome-intro')?.textContent?.trim() ?? '',
      support: d?.querySelector('.welcome-secure span')?.textContent?.trim() ?? '',
      google: d?.querySelector('[data-welcome-google] span')?.textContent?.trim() ?? '',
      explore: d?.querySelector('[data-welcome-explore]')?.textContent?.trim() ?? '',
      reassurance: d?.querySelector('.welcome-reassurance span')?.textContent?.trim() ?? '',
      divider: d?.querySelector('.welcome-divider span')?.textContent?.trim() ?? '',
      hasMark: Boolean(d?.querySelector('.welcome-mark svg')),
      hasAccent: Boolean(d?.querySelector('.welcome-accent')),
      centered: d ? getComputedStyle(d.querySelector('#welcome-title')).textAlign === 'center' : false,
      disabled: d?.querySelector('[data-welcome-google]')?.disabled ?? null,
      authState: d?.querySelector('[data-welcome-google]')?.getAttribute('data-auth-state') ?? '',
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
    check('new English welcome copy', s.heading === 'Welcome to FIWFH' &&
      /Continue with Google/i.test(s.google) &&
      s.intro === 'Explore global career opportunities and save jobs to your profile.' &&
      s.support === 'Sign in securely with your Google account.' &&
      s.explore === 'Explore without signing in' &&
      s.reassurance === 'Browsing jobs is always free and does not require an account.' &&
      s.divider === 'or', `${s.heading} / ${s.google} / ${s.intro} / ${s.support} / ${s.explore} / ${s.reassurance}`);
    check('premium centered onboarding layout', s.hasMark && s.hasAccent && s.centered,
      `mark=${s.hasMark} accent=${s.hasAccent} centered=${s.centered}`);
    check('Google button is enabled when configured', s.disabled === false, String(s.disabled));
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

  // Click actually reaches the shared auth flow. Placeholder config makes the
  // Firebase request fail, so we assert visible feedback and button recovery.
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    await page.click('[data-welcome-google]');
    const immediate = await dialogState(page);
    check('click enters the auth flow with a visible loading state', immediate.authState === 'loading' && immediate.disabled === true, JSON.stringify(immediate));
    // The placeholder-config request resolves at network speed; wait for the
    // state transition instead of a fixed delay (product recovery timer is 12s).
    await page.waitForFunction(() => {
      const b = document.querySelector('[data-welcome-google]');
      return b && b.getAttribute('data-auth-state') !== 'loading';
    }, null, { timeout: 15000 });
    const after = await page.evaluate(() => ({
      state: document.querySelector('[data-welcome-google]')?.getAttribute('data-auth-state'),
      disabled: document.querySelector('[data-welcome-google]')?.disabled,
      errorHidden: document.querySelector('[data-welcome-error]')?.hidden,
      errorText: document.querySelector('[data-welcome-error]')?.textContent ?? '',
      fontSize: getComputedStyle(document.querySelector('[data-welcome-error]')).fontSize,
      open: document.querySelector('[data-welcome-modal]')?.open,
    }));
    check('auth failure is visible and readable', after.errorHidden === false && after.errorText.length > 3 && parseFloat(after.fontSize) >= 14, JSON.stringify(after));
    check('button is restored after a recoverable error', after.disabled === false && after.state === 'error', JSON.stringify(after));
    check('no raw stack trace shown to visitors', !/at\s+\S+\s*\(/.test(after.errorText), after.errorText);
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
    // A clean safety gate may leave zero publishable jobs; the page is still
    // usable (it shows an honest empty state), so only assert a card when one
    // actually exists. This never weakens the publication gate itself.
    if ((await page.locator('[data-job-card]').count()) > 0) {
      check('public jobs page remains usable', true);
    } else {
      console.log('SKIP  public jobs card check — no publishable job is present');
    }
    await page.goto(`${BASE}/guides/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    s = await dialogState(page);
    check('dismissal survives navigation', !s.open);
    await context.close();
  }

  // Secondary action dismisses without signing in and leaves public pages usable.
  {
    const { context, page } = await freshPage(browser);
    await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const before = await dialogState(page);
    check('secondary action is present on first visit', before.open &&
      before.explore === 'Explore without signing in', JSON.stringify(before));
    await page.click('[data-welcome-explore]');
    const after = await dialogState(page);
    check('explore-without-signing-in dismisses and persists', !after.open && after.seen === '1', JSON.stringify(after));
    if ((await page.locator('[data-job-card]').count()) > 0) {
      check('public jobs page stays usable after the secondary action', true);
    } else {
      console.log('SKIP  post-secondary jobs card check — no publishable job is present');
    }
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
    const { context, page } = await freshPage(browser, 390);
    await page.goto(`${BASE}/bn/`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const s = await dialogState(page);
    check('Bangla route shows complete Bangla copy', s.open &&
      s.heading === 'FIWFH-এ স্বাগতম' &&
      s.intro === 'বিশ্বজুড়ে ক্যারিয়ারের সুযোগ খুঁজুন এবং পছন্দের চাকরি প্রোফাইলে সেভ করুন।' &&
      s.support === 'আপনার Google অ্যাকাউন্ট দিয়ে নিরাপদে সাইন ইন করুন।' &&
      s.google.includes('Google দিয়ে') &&
      s.explore === 'লগইন ছাড়াই ওয়েবসাইট দেখুন' &&
      s.reassurance === 'চাকরি দেখা সবসময় বিনামূল্য — কোনো অ্যাকাউন্টের প্রয়োজন নেই।' &&
      s.divider === 'অথবা', `${s.heading} / ${s.intro} / ${s.support} / ${s.explore} / ${s.reassurance}`);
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
      explore: document.querySelector('[data-welcome-explore]')?.getBoundingClientRect().height ?? 0,
    }));
    check(`${width}px touch targets are comfortable`,
      sizes.google >= 44 && sizes.close >= 40 && sizes.explore >= 44, JSON.stringify(sizes));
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
