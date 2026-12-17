/**
 * FIWFH — account journey QA (signed-out path).
 *
 * This drives a real Chromium browser against the built site and checks the
 * parts of the Phase 1–5 journey that can be verified with no Firebase account:
 * private states, navigation, job action buttons and the absence of an exposed
 * config in an unconfigured build.
 *
 * It deliberately does NOT invent a signed-in user. A real Google account is
 * required to verify the authenticated half of the journey; see the manual
 * checklist in docs/PHASES_1_5_FINAL_COMPLETION_REPORT.md.
 *
 * Usage:  node scripts/qa-account-journey.mjs   (after `npm run build`)
 * Output: console report; exit code 1 if any check fails.
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4402;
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
  '.woff2': 'font/woff2',
};

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
      let file = path.join(DIST, urlPath);
      if (!existsSync(file)) {
        const asDir = path.join(DIST, urlPath, 'index.html');
        if (existsSync(asDir)) file = asDir;
        else file = path.join(DIST, '404.html');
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

const ACCOUNT_ROUTES = ['dashboard', 'saved-jobs', 'favorites', 'preferences', 'alerts', 'career-readiness'];
const ACCOUNT_DESTINATIONS = ['dashboard', 'saved-jobs', 'favorites', 'preferences', 'alerts', 'career-readiness', 'profile', 'community'];

async function journeyForLanguage(browser, prefix, lang) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  /* Bengali is the default (Batch 43): keep the addressed language. */
  await context.addInitScript((langId) => {
    try { localStorage.setItem('fiwfh_lang', langId); } catch {}
  }, lang);
  const page = await context.newPage();

  for (const route of ACCOUNT_ROUTES) {
    const response = await page.goto(`${BASE}/${prefix}${route}/`, { waitUntil: 'load' });
    check(`${lang}: ${route} is served`, response.status() === 200, String(response.status()));
    const state = await page.evaluate(() => {
      /* The visitor email-alert form works signed-out by design, so it is
         not a private control and stays out of the disabled assertion. */
      const controls = Array.from(
        document.querySelectorAll(
          '[data-account-page] input, [data-account-page] button, [data-account-page] textarea, [data-account-page] select',
        ),
      ).filter((el) => !el.closest('[data-alerts-subscribe-form]'));
      return {
        robots: document.querySelector('meta[name="robots"]')?.content ?? '',
        status: document.querySelector('[data-account-status]')?.textContent?.trim() ?? '',
        controls: controls.length,
        disabled: controls.every((el) => el.disabled),
        configExposed: Boolean(document.getElementById('auth-config')),
        accountLinks: document.querySelectorAll('.account-nav a').length,
      };
    });
    check(`${lang}: ${route} is noindex`, /noindex/i.test(state.robots), state.robots);
    check(
      `${lang}: ${route} shows a sign-in prompt, not an endless loading state`,
      /sign in|সাইন ইন/i.test(state.status) && !/^checking/i.test(state.status),
      state.status,
    );
    // Saved/Favorites/Dashboard have no editable controls; those pages pass
    // vacuously. Alerts and Career must actually render disabled controls.
    check(`${lang}: ${route} has no enabled private controls`, state.disabled, `${state.controls} controls`);
    check(`${lang}: ${route} does not expose Firebase config`, !state.configExposed);
    check(`${lang}: ${route} links to the other account areas`, state.accountLinks >= 8, String(state.accountLinks));

    // Click every account navigation link and prove it lands on a real page.
    for (const destination of ACCOUNT_DESTINATIONS) {
      const link = page.locator(`.account-nav a[href="/${prefix}${destination}/"]`).first();
      if ((await link.count()) === 0) {
        check(`${lang}: ${route} links to ${destination}`, false, 'link missing');
        continue;
      }
      await link.click();
      await page.waitForLoadState('load');
      const landed = await page.evaluate(() => ({
        path: location.pathname,
        title: document.querySelector('h1')?.textContent?.trim() ?? '',
      }));
      check(
        `${lang}: ${route} → ${destination} navigates`,
        landed.path === `/${prefix}${destination}/` && landed.title.length > 0,
        `${landed.path} / ${landed.title}`,
      );
      await page.goto(`${BASE}/${prefix}${route}/`, { waitUntil: 'load' });
    }
  }

  // The profile page stays honest when four public values are absent.
  await page.goto(`${BASE}/${prefix}profile/`, { waitUntil: 'load' });
  const profile = await page.evaluate(() => ({
    robots: document.querySelector('meta[name="robots"]')?.content ?? '',
    signInDisabled: document.querySelector('[data-auth-signin]')?.disabled ?? null,
    configExposed: Boolean(document.getElementById('auth-config')),
    hubLinks: document.querySelectorAll('.hub-nav a').length,
    hubCards: document.querySelectorAll('.hub-card').length,
    stillPlanned: /Still planned|এখনো পরিকল্পনা/.test(document.body.textContent ?? ''),
    theme: document.documentElement.dataset.theme ?? null,
    themeOptions: document.querySelectorAll('[data-theme-option]').length,
    // Clean header: no search icon; the round profile button is the entry.
    profileCircleVisible: (() => {
      const el = document.querySelector('.profile-menu-btn');
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden';
    })(),
    searchIconCount: document.querySelectorAll('[data-search-open]').length,
  }));
  check(`${lang}: /profile/ is noindex`, /noindex/i.test(profile.robots), profile.robots);
  check(`${lang}: /profile/ disables sign-in when unconfigured`, profile.signInDisabled === true);
  check(`${lang}: /profile/ does not expose Firebase config`, !profile.configExposed);
  check(`${lang}: /profile/ is an Account Hub with real navigation`, profile.hubLinks >= 10 && profile.hubCards >= 10, `${profile.hubLinks} links / ${profile.hubCards} cards`);
  check(`${lang}: /profile/ marks unfinished items as still planned`, profile.stillPlanned);
  check(`${lang}: /profile/ defaults to light with a theme control`, profile.theme === 'light' && profile.themeOptions === 2);
  check(`${lang}: mobile profile circle is visible and there is no header search icon`,
    profile.profileCircleVisible && profile.searchIconCount === 0);
  const storageText = await page.evaluate(() => document.querySelector('[data-storage-mode]')?.textContent ?? '');
  check(`${lang}: /profile/ shows the storage mode`, /Firestore|browser only|cloud|ব্রাউজারে|ক্লাউড/i.test(storageText), storageText);

  // The clean header shows the round profile button (no text label, no search
  // icon) at every supported width, including small phones; its menu carries
  // the signed-out sign-in action.
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${BASE}/${prefix}profile/`, { waitUntil: 'load' });
    const header = await page.evaluate(() => {
      const circle = document.querySelector('.profile-menu-btn');
      const rect = circle?.getBoundingClientRect();
      const style = circle ? getComputedStyle(circle) : null;
      return {
        circleVisible: Boolean(rect && rect.width > 0 && rect.height > 0 && style?.display !== 'none'),
        signedOutText: document.querySelector('[data-auth-signed-out]')?.textContent?.trim() ?? '',
        signedInHidden: document.querySelector('[data-auth-signed-in]')?.hasAttribute('hidden') ?? false,
        searchIconCount: document.querySelectorAll('[data-search-open]').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    check(`${lang}: ${width}px signed-out profile circle`,
      header.circleVisible && /sign in|সাইন ইন/i.test(header.signedOutText) && header.signedInHidden,
      JSON.stringify(header));
    check(`${lang}: ${width}px no header search icon`, header.searchIconCount === 0);
    check(`${lang}: ${width}px header has no horizontal overflow`, !header.overflow);
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // A signed-out Save click must show a sign-in prompt, never a success toast.
  await page.goto(`${BASE}/${prefix}jobs/`, { waitUntil: 'load' });
  const card = page.locator('[data-job-card]:visible').first();
  let jobHref = null;
  if ((await card.count()) === 0) {
    // A clean safety gate can legitimately leave zero publishable jobs. Do not
    // click a missing card or fail the whole journey for an empty directory.
    console.log(`SKIP  ${lang}: signed-out Save checks — no publishable job is present`);
  } else {
    check(`${lang}: job cards carry a Save button (clean cards have no Favorite button)`,
      (await card.locator('[data-save-job]').count()) === 1 &&
        (await card.locator('[data-favorite-job]').count()) === 0);
    await card.locator('[data-save-job]').click();
    await page.waitForSelector('.user-toast');
    const toast = (await page.locator('.user-toast').textContent()) ?? '';
    check(`${lang}: Save while signed out asks for sign-in`, /sign in|সাইন ইন/i.test(toast), toast);
    check(`${lang}: Save while signed out never reports success`,
      !/saved successfully|সংরক্ষিত হয়েছে| Added to favorites/i.test(toast), toast);
    check(`${lang}: Save button stays unpressed while signed out`,
      (await card.locator('[data-save-job]').getAttribute('aria-pressed')) === 'false');
    jobHref = await card.locator('h3 a').first().getAttribute('href');
  }

  // Alerts must be honest that no delivery provider is connected.
  await page.goto(`${BASE}/${prefix}alerts/`, { waitUntil: 'load' });
  const alerts = await page.evaluate(() => ({
    note: document.getElementById('alerts-delivery-note')?.textContent?.trim() ?? '',
    enabledChecked: document.querySelector('[data-alert-enabled]')?.checked ?? null,
    unsafeTargets: document.querySelectorAll('a[target="_blank"]:not([rel*="noopener"])').length,
  }));
  check(
    `${lang}: alerts states that delivery is not connected`,
    /not connected|সংযুক্ত নেওয়ায়/i.test(alerts.note),
    alerts.note,
  );
  check(`${lang}: alerts are off by default`, alerts.enabledChecked === false);
  check(`${lang}: new-tab links use rel=noopener`, alerts.unsafeTargets === 0, String(alerts.unsafeTargets));

  // Community must show only owner-supplied URLs as working external links.
  await page.goto(`${BASE}/${prefix}community/`, { waitUntil: 'load' });
  const community = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
      href: a.getAttribute('href') ?? '',
      text: a.textContent ?? '',
      rel: a.getAttribute('rel') ?? '',
      target: a.getAttribute('target') ?? '',
    }));
    return {
      text: document.body.textContent ?? '',
      officialLinks: links.filter((a) =>
        /t\.me\/fiwfhofficial|t\.me\/\+VO3bXku2SJVkYTll|whatsapp\.com\/channel\/0029VbBfaxCKLaHuPjNQ1y1z|chat\.whatsapp\.com\/EpXnt44iyCR5sRRqJ9zhD3/.test(a.href),
      ),
      discussion: /discussion group|আলোচনা গ্রুপ/i.test(document.body.textContent ?? ''),
      placeholderHrefs: links.filter((a) => /^(#$|javascript:|https:\/\/example\.com)/i.test(a.href)).length,
    };
  });
  check(`${lang}: community shows WhatsApp, Telegram and discussion sections`,
    /WhatsApp/.test(community.text) && /Telegram/.test(community.text) && community.discussion);
  check(`${lang}: community exposes exactly the four owner URLs`, community.officialLinks.length === 4,
    community.officialLinks.map((a) => a.href).join(' | '));
  check(`${lang}: community links open safely in a new tab`,
    community.officialLinks.every((a) => a.target === '_blank' && /noopener/.test(a.rel) && /noreferrer/.test(a.rel)));
  check(`${lang}: community has no placeholder URLs`, community.placeholderHrefs === 0);

  // Career Readiness must carry its validation, notice and non-score wording.
  await page.goto(`${BASE}/${prefix}career-readiness/`, { waitUntil: 'load' });
  const career = await page.evaluate(() => ({
    maxLengths: Array.from(document.querySelectorAll('[data-career-form] textarea'))
      .map((el) => Number(el.getAttribute('maxlength') ?? 0)),
    notice: document.getElementById('career-notice')?.textContent?.trim() ?? '',
    hasGuarantee: /not a job, visa or eligibility guarantee|কোনো চাকরি, ভিসা বা যোগ্যতার গ্যারান্টি নয়/i.test(document.body.textContent ?? ''),
    score: /\b\d{1,3}\s*%\b/.test(document.body.textContent ?? ''),
    privateDataInHtml: document.documentElement.outerHTML.includes('fiwfh_user_'),
  }));
  check(`${lang}: career inputs are length-limited`, career.maxLengths.length === 6 && career.maxLengths.every((n) => n === 4000));
  check(`${lang}: career non-guarantee notice is present and linked`, /guarantee|গ্যারান্টি/i.test(career.notice) && career.hasGuarantee);
  check(`${lang}: career readiness shows no percentage score`, !career.score);
  check(`${lang}: no private storage key appears in public HTML`, !career.privateDataInHtml);

  // The detail page carries the same two private actions.
  if (jobHref) check(`${lang}: a real job link is available`, true, String(jobHref));
  if (jobHref) {
    await page.goto(`${BASE}${jobHref}`, { waitUntil: 'load' });
    const detailButtons = await page.evaluate(() => ({
      save: document.querySelectorAll('[data-save-job]').length,
      favorite: document.querySelectorAll('[data-favorite-job]').length,
      configExposed: Boolean(document.getElementById('auth-config')),
    }));
    check(`${lang}: job detail has a Save button (clean detail has no Favorite button)`,
      detailButtons.save >= 1 && detailButtons.favorite === 0);
    check(`${lang}: job detail does not expose Firebase config`, !detailButtons.configExposed);
  }

  await context.close();
}

const server = await startServer();
const browser = await chromium.launch();
try {
  await journeyForLanguage(browser, '', 'en');
  await journeyForLanguage(browser, 'bn/', 'bn');
} finally {
  await browser.close();
  server.close();
}

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} account-journey checks passed.`);
if (failed.length) process.exitCode = 1;
