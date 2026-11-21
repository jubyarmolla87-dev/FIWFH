/**
 * FIWFH — interaction QA.
 *
 * The visual QA (qa-visual.mjs) only renders pages; it never clicks anything.
 * This script drives the two interactive features that shipped with 1.2.0 and
 * proves they actually work in a real browser:
 *
 *   1. the dark-mode toggle — applies, persists across reload, and follows the
 *      operating-system preference when the reader has not chosen;
 *   2. the language-requirement filter — narrows the jobs list, writes the
 *      choice to the URL, and restores it on a direct visit; the homepage
 *      "Popular languages" cards lead to the same filtered view.
 *
 * Usage:  node scripts/qa-interaction.mjs   (after `npm run build`)
 * Output: console report; exit code 1 if any check fails.
 */

import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { LANGUAGES } from '../src/data/languages.ts';
import { addDays, dateInZone, daysBetween } from '../src/utils/dates.ts';
import { OPERATIONAL_TIMEZONE, REVIEW_INTERVAL_DAYS } from '../src/utils/policy.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4398;
const BASE = `http://127.0.0.1:${PORT}`;

/* Counts come from the content collection, never from a number copied into the
   test: adding real jobs must not turn a correct site into a red QA run. */
async function publishedCounts() {
  const dir = path.join(ROOT, 'src', 'content', 'jobs');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  const stats = { published: 0, real: 0, byCountry: {} };
  const today = dateInZone(OPERATIONAL_TIMEZONE);
  const dateField = (name) => (fm) => (fm.match(new RegExp(`^${name}:\\s*"?(\\d{4}-\\d{2}-\\d{2})"?`, 'm')) ?? [])[1];
  const deadlineOf = dateField('deadline');
  const reviewOf = dateField('reviewDueAt');
  const verifiedOf = dateField('lastVerifiedAt');
  for (const file of files) {
    const fm = (await readFile(path.join(dir, file), 'utf8')).split('---')[1] ?? '';
    if (!/^status:\s*published\s*$/m.test(fm)) continue;
    stats.published += 1;
    const isDemo = /^demo:\s*true\s*$/m.test(fm);
    if (isDemo) continue;

    // The site hides jobs past their deadline or review window. Expected counts
    // must follow that policy instead of freezing a number from an earlier day.
    const deadline = deadlineOf(fm);
    const lastVerified = verifiedOf(fm);
    const review = reviewOf(fm) ?? (lastVerified ? addDays(lastVerified, REVIEW_INTERVAL_DAYS) : undefined);
    if (deadline && daysBetween(today, deadline) < 0) continue;
    if (review && daysBetween(today, review) < 0) continue;

    stats.real += 1;
    const country = (fm.match(/^country:\s*(\S+)/m) ?? [])[1];
    if (country) stats.byCountry[country] = (stats.byCountry[country] ?? 0) + 1;
  }
  return stats;
}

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

/* --------------------------------------------------------------- reporting */

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

/* ---------------------------------------------------------------- helpers */

const visibleCards = (page) =>
  page.evaluate(() => document.querySelectorAll('[data-job-card]:not([hidden])').length);

const resultCount = (page) =>
  page.evaluate(() => {
    const text = document.querySelector('[data-result-count]')?.textContent ?? '';
    const m = text.match(/(\d+)\s*$/);
    return m ? Number(m[1]) : null;
  });

const bodyBg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

/**
 * Opens the header language drawer and picks a job language.
 *
 * The job language is no longer a filter control on the jobs page: choosing one
 * navigates to `/jobs/?language=xx`, so this waits for the load rather than for
 * the drawer to close.
 */
async function pickJobLanguage(page, code) {
  await page.click('[data-lang-menu-open]');
  await page.waitForSelector('[data-lang-menu]:not([hidden])');
  await page.click(`[data-lang-job="${code}"]`);
  await page.waitForLoadState('load');
}

/** Relative luminance, so "dark" means actually dark rather than a token name. */
function isDark(rgb) {
  const [r, g, b] = rgb.match(/\d+/g).map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
}

/* ------------------------------------------------------------------ checks */

async function themeChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });

  const lightBg = await bodyBg(page);
  check('light is the default with no saved choice', !isDark(lightBg), lightBg);

  const toggle = page.locator('[data-theme-toggle]');
  check('theme toggle is present in the header', (await toggle.count()) === 1);

  await toggle.click();
  const afterClick = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme ?? null,
    saved: localStorage.getItem('fiwfh_theme'),
    pressed: document.querySelector('[data-theme-toggle]')?.getAttribute('aria-pressed'),
  }));
  // The theme swaps over a 250 ms transition, so wait for the paint to settle
  // instead of sampling the background mid-animation.
  await page
    .waitForFunction(
      () => {
        const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
      },
      null,
      { timeout: 3000 },
    )
    .catch(() => {});
  const darkBg = await bodyBg(page);
  check('clicking the toggle switches to dark', afterClick.theme === 'dark' && isDark(darkBg), darkBg);
  check('the choice is stored under fiwfh_theme', afterClick.saved === 'dark', String(afterClick.saved));
  check('aria-pressed reflects dark', afterClick.pressed === 'true', String(afterClick.pressed));

  await page.reload({ waitUntil: 'load' });
  const afterReload = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme ?? null,
    pressed: document.querySelector('[data-theme-toggle]')?.getAttribute('aria-pressed'),
  }));
  check(
    'dark survives a reload',
    afterReload.theme === 'dark' && afterReload.pressed === 'true',
    JSON.stringify(afterReload),
  );
  check('dark background is genuinely dark after reload', isDark(await bodyBg(page)));

  await toggle.click();
  const backToLight = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme ?? null,
    saved: localStorage.getItem('fiwfh_theme'),
  }));
  check(
    'clicking again returns to light and saves it',
    backToLight.theme === 'light' && backToLight.saved === 'light',
    JSON.stringify(backToLight),
  );

  // The toggle must exist in every language mode.
  for (const prefix of ['/', '/bn/']) {
    await page.goto(`${BASE}${prefix}`, { waitUntil: 'load' });
    check(
      `theme toggle present at ${prefix}`,
      (await page.locator('[data-theme-toggle]').count()) === 1,
    );
  }
  await context.close();

  // System preference, with nothing saved.
  const sys = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
  });
  const sysPage = await sys.newPage();
  await sysPage.goto(`${BASE}/`, { waitUntil: 'load' });
  const sysTheme = await sysPage.evaluate(() => document.documentElement.dataset.theme ?? null);
  check(
    'prefers-color-scheme: dark is honoured before a choice is made',
    sysTheme === 'dark' && isDark(await bodyBg(sysPage)),
    `${sysTheme} ${await bodyBg(sysPage)}`,
  );
  await sys.close();
}

async function filterChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  /* --- English jobs list ------------------------------------------------ */
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
  const allEn = await visibleCards(page);
  check('12 demo jobs render before filtering (en)', allEn === 12, String(allEn));

  const offered = await page.$$eval('[data-lang-job]', (els) =>
    els.map((e) => e.dataset.langJob).filter(Boolean),
  );
  check(
    'the header language menu lists every language in the registry',
    offered.length === LANGUAGES.length,
    `${offered.length}/${LANGUAGES.length}`,
  );

  // The drawer searches by name in either language, and closes on Escape.
  await page.click('[data-lang-menu-open]');
  await page.waitForSelector('[data-lang-menu]:not([hidden])');
  await page.fill('#language-search', 'italian');
  const searched = await page.$$eval('[data-lang-job]', (els) =>
    els.filter((e) => !e.hidden).map((e) => e.dataset.langJob),
  );
  check(
    'searching the language menu narrows it to the matching language',
    searched.includes('it') && searched.length < 5,
    searched.join(','),
  );
  await page.keyboard.press('Escape');
  check(
    'Escape closes the language menu',
    (await page.locator('[data-lang-menu][hidden]').count()) === 1,
  );

  await pickJobLanguage(page, 'ja');
  const jaCount = await resultCount(page);
  const jaCards = await visibleCards(page);
  check(
    'filtering by Japanese honestly shows no real job (language data was demo-only)',
    jaCount === 0 && jaCards === 0,
    `count=${jaCount} cards=${jaCards}`,
  );
  check(
    'the chosen language is shown as a chip on the results bar',
    (await page.textContent('[data-language-chip-text]'))?.trim() === 'Japanese',
    await page.textContent('[data-language-chip-text]'),
  );
  check(
    'the filter is written to the URL',
    (await page.evaluate(() => location.search)) === '?language=ja',
    await page.evaluate(() => location.search),
  );
  const jaCardLanguages = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => e.dataset.languages),
  );
  check(
    'no card falsely claims Japanese after demo removal',
    jaCardLanguages.length === 0,
    jaCardLanguages.join(' | '),
  );

  // Dropping the chip clears the language without clearing every other filter.
  await page.click('[data-language-chip]');
  check('clearing the language chip restores every job', (await visibleCards(page)) === 12);
  check(
    'clearing the language chip removes it from the URL',
    (await page.evaluate(() => location.search)) === '',
    await page.evaluate(() => location.search),
  );
  check(
    'the chip disappears once the language is cleared',
    (await page.locator('[data-language-chip][hidden]').count()) === 1,
  );

  /* --- direct visit with ?language= ------------------------------------- */
  await page.goto(`${BASE}/jobs/?language=de`, { waitUntil: 'load' });
  const deSelected = await page.inputValue('#f-language');
  const deLabel = (await page.textContent('[data-language-chip-text]'))?.trim();
  const deCount = await visibleCards(page);
  check(
    'a direct ?language=de visit is pre-filtered with no matching real job',
    deSelected === 'de' && deCount === 0,
    `${deSelected} ${deCount}`,
  );
  check(
    'the chip shows the language restored from the URL',
    deLabel === 'German',
    String(deLabel),
  );

  /* --- Bengali list ---------------------------------------------------- */
  await page.goto(`${BASE}/bn/jobs/`, { waitUntil: 'load' });
  check('12 demo jobs render before filtering (bn)', (await visibleCards(page)) === 12);
  await pickJobLanguage(page, 'ja');
  check('Bengali filter by Japanese shows no real job', (await visibleCards(page)) === 0);
  const bnCountLabel = await page.evaluate(
    () => document.querySelector('[data-result-count]')?.textContent ?? '',
  );
  check(
    'the Bengali result counter reads in Bengali',
    bnCountLabel.trim().startsWith('ফলাফল') && bnCountLabel.includes('0'),
    bnCountLabel,
  );

  /* --- homepage "Popular languages" card ------------------------------- */
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const first = page.locator('a[data-language]').first();
  check('the homepage shows popular-language cards', (await first.count()) > 0);
  const code = await first.getAttribute('data-language');
  await first.click();
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname + location.search);
  const cardCount = await visibleCards(page);
  /* The card deliberately prints no job count (in demo mode those numbers came
     from DEMO records), so the check is that the link opens the language filter
     and that the filtered page either lists jobs or shows its empty state. */
  const emptyState = await page.locator('.empty-state').count();
  check(
    `a homepage card for "${code}" opens the filtered list`,
    landed.includes(`language=${code}`) && (cardCount > 0 || emptyState > 0),
    `${landed} cards=${cardCount} empty=${emptyState}`,
  );

  await context.close();
}

/* ------------------------------------------------------- header menu */

/**
 * The header carries a two-link ENG / BN switch. The full language drawer — the
 * two interface languages plus all job languages with country flags — is opened
 * from the footer's "All languages" button.
 * The checks cover both: the switch links and the current-language marker, then
 * the drawer's languages, flags, search, Escape and job-language navigation.
 */
async function menuChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  await page.goto(`${BASE}/`, { waitUntil: 'load' });

  const switches = await page.$$eval('[data-lang-switch]', (els) =>
    els.map((el) => ({
      code: el.dataset.langSwitch,
      text: (el.textContent ?? '').trim(),
      href: el.getAttribute('href'),
      current: el.getAttribute('aria-current'),
    })),
  );
  check(
    'the header carries a two-link ENG / BN language switch',
    switches.length === 2 && switches.map((s) => s.text).join(',') === 'ENG,BN',
    switches.map((s) => `${s.code}:${s.text}`).join(' '),
  );
  check(
    'English is the default and is marked as the current language',
    switches.find((s) => s.code === 'en')?.current === 'true' &&
      switches.find((s) => s.code === 'bn')?.current === null,
    switches.map((s) => `${s.code}=${s.current ?? '-'}`).join(' '),
  );
  check(
    'each switch link points at the same page in its language',
    switches.find((s) => s.code === 'en')?.href === '/' &&
      switches.find((s) => s.code === 'bn')?.href === '/bn/',
    switches.map((s) => `${s.code}:${s.href}`).join(' '),
  );

  const trigger = page.locator('[data-lang-menu-open]');
  check('the footer carries the full-language-list trigger', (await trigger.count()) === 1);

  await trigger.click();
  await page.waitForSelector('[data-lang-menu]:not([hidden])');
  const options = await page.$$eval('[data-lang-option]', (els) =>
    els.map((el) => ({
      code: el.dataset.langOption,
      href: el.getAttribute('href'),
      current: el.getAttribute('aria-current'),
    })),
  );
  check(
    'the drawer lists both site languages, English first',
    options.length === 2 && options.map((o) => o.code).join(',') === 'en,bn',
    options.map((o) => `${o.code}:${o.href}`).join(' '),
  );
  check(
    'the language you are reading is marked and the other is not',
    options.filter((o) => o.current === 'true').length === 1 &&
      options.find((o) => o.current === 'true')?.code === 'en',
    options.map((o) => `${o.code}=${o.current ?? '-'}`).join(' '),
  );

  // Every job language is here, with flags of the countries that use it.
  const jobRows = await page.$$eval('[data-lang-job]', (els) =>
    els.map((el) => ({
      code: el.dataset.langJob,
      href: el.getAttribute('href'),
      flags: Array.from(el.querySelectorAll('img')).map((img) => img.getAttribute('src')),
    })),
  );
  check(
    'every job language in the registry is listed',
    jobRows.length === LANGUAGES.length,
    `${jobRows.length}/${LANGUAGES.length}`,
  );
  check(
    'each job-language row links to the filtered directory',
    jobRows.every((r) => r.href?.endsWith(`/jobs/?language=${r.code}`)),
    jobRows.slice(0, 3).map((r) => r.href).join(' '),
  );
  const japanese = jobRows.find((r) => r.code === 'ja');
  const arabic = jobRows.find((r) => r.code === 'ar');
  check(
    'job-language rows carry the flags of the countries that use them',
    japanese?.flags.includes('/images/flags/jp.png') && (arabic?.flags.length ?? 0) > 0,
    `ja=${japanese?.flags.join(',')} ar=${arabic?.flags.length}`,
  );
  check(
    'a language with no destination country gets a globe instead of a hole',
    (await page.locator('[data-lang-job] .lang-flags img').count()) > 20 &&
      (await page.locator('[data-lang-job] .lang-flags-none').count()) >= 1,
    `flags=${await page.locator('[data-lang-job] .lang-flags img').count()} placeholders=${await page.locator('[data-lang-job] .lang-flags-none').count()}`,
  );

  await page.keyboard.press('Escape');
  check(
    'Escape closes the language drawer',
    (await page.locator('[data-lang-menu][hidden]').count()) === 1,
  );

  // The header switch must keep the current route when it changes language.
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
  await page.click('[data-lang-switch="bn"]');
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname);
  check('choosing BN loads the same page in Bengali', landed === '/bn/jobs/', landed);
  check(
    'the Bengali page marks BN as the current language',
    (await page.getAttribute('[data-lang-switch="bn"]', 'aria-current')) === 'true' &&
      (await page.getAttribute('[data-lang-switch="en"]', 'aria-current')) === null,
  );
  await page.click('[data-lang-switch="en"]');
  await page.waitForLoadState('load');
  const back = await page.evaluate(() => location.pathname);
  check('choosing ENG switches back to the English page', back === '/jobs/', back);

  // Picking a job language opens the directory filtered to it.
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await pickJobLanguage(page, 'ja');
  const landedJobs = await page.evaluate(() => location.pathname + location.search);
  check(
    'choosing Japanese opens the filtered job directory with an honest empty result',
    landedJobs === '/jobs/?language=ja' && (await visibleCards(page)) === 0,
    `${landedJobs} cards=${await visibleCards(page)}`,
  );

  await context.close();
}

/* ------------------------------------------------------- jobs filters */

/**
 * The brief asks specifically for the country, sector, salary and verification
 * filters and for "clear all". The language filter is covered above; these
 * checks drive the other controls the way a reader would and read the result
 * counter, the URL and the rendered cards back.
 */
async function jobFilterChecks(browser) {
  const stats = await publishedCounts();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });

  const total = await page.evaluate(
    () => document.querySelectorAll('[data-job-card]').length,
  );
  // Demo fixtures are no longer public, so only real published records appear.
  check('the directory holds every published real listing', total === stats.real, `${total} vs ${stats.real}`);
  check('the unfiltered counter matches the listings', (await resultCount(page)) === total);

  /* --- country ---------------------------------------------------------- */
  await page.selectOption('#f-country', 'canada');
  const canadaCount = await resultCount(page);
  const canadaCards = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => e.dataset.country),
  );
  check(
    'the country filter narrows the list to that country',
    canadaCount === (stats.byCountry.canada ?? 0) &&
      canadaCards.length === canadaCount &&
      canadaCards.every((c) => c === 'canada'),
    `count=${canadaCount} cards=${canadaCards.join(',')}`,
  );
  check(
    'the country filter is written to the URL',
    (await page.evaluate(() => location.search)) === '?country=canada',
    await page.evaluate(() => location.search),
  );
  check(
    'the country filter gets a removable chip',
    (await page.locator('[data-clear-filter="country"]').count()) === 1,
  );

  /* --- clear all -------------------------------------------------------- */
  await page.click('[data-clear-all]');
  check('clear all restores every listing', (await resultCount(page)) === total);
  check(
    'clear all empties the query string',
    (await page.evaluate(() => location.search)) === '',
    await page.evaluate(() => location.search),
  );

  /* --- sector ----------------------------------------------------------- */
  const constructionTotal = await page.evaluate(
    () => document.querySelectorAll('[data-job-card][data-sector="construction"]').length,
  );
  await page.selectOption('#f-sector', 'construction');
  const sectorCards = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => e.dataset.sector),
  );
  check(
    'the sector filter shows only that sector',
    (await resultCount(page)) === constructionTotal &&
      sectorCards.length > 0 &&
      sectorCards.every((s) => s === 'construction'),
    `count=${await resultCount(page)} expected=${constructionTotal} cards=${sectorCards.join(',')}`,
  );

  /* --- verified only ---------------------------------------------------- */
  await page.click('[data-clear-all]');
  await page.selectOption('#f-verified', '1');
  const verifiedDemo = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.filter((e) => e.dataset.demo === '1').length,
  );
  check(
    'the verified-only filter hides every demo record',
    (await resultCount(page)) === stats.real && verifiedDemo === 0,
    `count=${await resultCount(page)} demos=${verifiedDemo}`,
  );

  /* --- salary range ----------------------------------------------------- */
  await page.click('[data-clear-all]');
  await page.selectOption('#f-currency', 'CAD');
  await page.fill('#f-min', '999999');
  await page.dispatchEvent('#f-min', 'change');
  const emptyVisible = await page.evaluate(() => {
    const el = document.querySelector('[data-empty]');
    return el ? !el.hasAttribute('hidden') : false;
  });
  check(
    'an impossible salary range shows the empty state, not a blank page',
    (await resultCount(page)) === 0 && emptyVisible,
    `count=${await resultCount(page)} empty=${emptyVisible}`,
  );
  await page.click('[data-clear-all-empty]');
  check(
    'the empty state offers a way back to every listing',
    (await resultCount(page)) === total &&
      (await page.evaluate(() => document.querySelector('[data-empty]')?.hasAttribute('hidden'))),
    `count=${await resultCount(page)}`,
  );

  /* --- reset button ----------------------------------------------------- */
  await page.selectOption('#f-country', 'germany');
  await page.click('[data-reset-filters]');
  /* The list re-renders on the next frame, so read the count only once it has
     settled; reading it synchronously made this check flaky. */
  await page
    .waitForFunction(
      (expected) => {
        const text = document.querySelector('[data-result-count]')?.textContent ?? '';
        const m = text.match(/(\d+)\s*$/);
        return Boolean(m) && Number(m[1]) === expected;
      },
      total,
      { timeout: 4000 },
    )
    .catch(() => {});
  check(
    'the reset button clears the filters',
    (await resultCount(page)) === total &&
      (await page.inputValue('#f-country')) === '' &&
      (await page.evaluate(() => location.search)) === '',
    `count=${await resultCount(page)} country=${await page.inputValue('#f-country')}`,
  );

  /* --- Bengali control labels ------------------------------------------ */
  await page.goto(`${BASE}/bn/jobs/?country=canada`, { waitUntil: 'load' });
  const bnCount = await resultCount(page);
  const bnLabel = await page.evaluate(
    () => document.querySelector('[data-result-count]')?.textContent ?? '',
  );
  check(
    'a filtered Bengali page counts in Bengali',
    bnCount === (stats.byCountry.canada ?? 0) && bnLabel.trim().startsWith('ফলাফল'),
    bnLabel,
  );

  await context.close();
}

/* ---------------------------------------------------------- header and nav */

/**
 * The v3.2.0 header is two rows: a white utility row with the brand lockup and
 * a search icon (which opens the `#site-search` dialog), and a navy navigation
 * bar with seven destinations. These checks prove the bar is really there, that
 * a disclosure opens from the keyboard, that the search dialog still lands on
 * the real filter, and that the mobile panel still lists everything.
 */
async function navChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });

  const items = await page.$$eval('.nav-bar > .nav-item', (els) =>
    els.map((el) => ({
      label: (el.querySelector('.nav-label')?.textContent ?? '').trim(),
      active: el.classList.contains('is-active'),
      tag: el.tagName.toLowerCase(),
    })),
  );
  check(
    'the navy bar carries the seven primary destinations',
    items.length === 7,
    items.map((i) => i.label).join(' | '),
  );
  check(
    'the bar lists Home, Jobs, Countries, Guides, Tools, Community and About FIWFH',
    ['Home', 'Jobs', 'Countries', 'Guides', 'Tools', 'Community', 'About FIWFH'].every(
      (label) => items.some((i) => i.label === label),
    ),
    items.map((i) => i.label).join(' | '),
  );
  check(
    'the current section is marked once, and it is Jobs',
    items.filter((i) => i.active).length === 1 && items.find((i) => i.active)?.label === 'Jobs',
    items.filter((i) => i.active).map((i) => i.label).join(','),
  );

  /* Design 2 draws the navy bar as a rounded panel inset from the page edges,
     so the gradient lives on `.header-nav-inner`, not on `.header-nav`. */
  const bar = await page.evaluate(() => {
    const nav = document.querySelector('.header-nav-inner');
    return nav ? getComputedStyle(nav).backgroundImage : '';
  });
  check('the navigation bar is a navy gradient, not the page background', /gradient/.test(bar), bar.slice(0, 80));

  // Keyboard: focus the Jobs summary, open it with Enter, Escape it shut.
  const summary = page.locator('.nav-bar details .nav-link').first();
  await summary.focus();
  await page.keyboard.press('Enter');
  const opened = await page.evaluate(() => {
    const drop = document.querySelector('.nav-bar details');
    if (!drop) return null;
    const links = Array.from(drop.querySelectorAll('.nav-panel a')).map((a) => a.getAttribute('href'));
    return { open: drop.open, links };
  });
  check(
    'a disclosure opens from the keyboard and lists real routes',
    opened?.open === true && (opened?.links.length ?? 0) >= 2 && opened.links.every((h) => h?.startsWith('/')),
    JSON.stringify(opened),
  );

  await page.keyboard.press('Escape');
  const closed = await page.evaluate(() => document.querySelector('.nav-bar details')?.open);
  check('Escape closes the open disclosure', closed === false, String(closed));

  // The header search icon opens the shared dialog, whose form is the real
  // GET form pointing at the jobs filter.
  await page.click('[data-search-open]');
  await page.waitForSelector('#site-search[open]');
  await page.fill('#site-search-q', 'welder');
  await page.press('#site-search-q', 'Enter');
  await page.waitForLoadState('load');
  const searched = await page.evaluate(() => location.pathname + location.search);
  check('the header search dialog lands on the filtered jobs page', searched === '/jobs/?q=welder', searched);

  await context.close();

  // Phone: the bar collapses into the panel, and nothing is lost.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const small = await phone.newPage();
  await small.goto(`${BASE}/`, { waitUntil: 'load' });
  const barHidden = await small.evaluate(() => {
    const nav = document.querySelector('.header-nav');
    return !nav || getComputedStyle(nav).display === 'none';
  });
  check('the desktop bar is hidden on a phone', barHidden);

  await small.click('[data-menu-toggle]');
  await small.waitForSelector('#mobile-nav:not([hidden])');
  const mobileLinks = await small.$$eval('#mobile-nav a', (els) => els.map((a) => a.getAttribute('href')));
  check(
    'the mobile panel lists every destination plus profile',
    mobileLinks.length >= 9 && mobileLinks.includes('/jobs/') && mobileLinks.includes('/profile/'),
    mobileLinks.join(' '),
  );
  await small.keyboard.press('Escape');
  check(
    'Escape closes the mobile panel',
    (await small.locator('#mobile-nav[hidden]').count()) === 1,
  );
  await phone.close();
}

/* --------------------------------------------------------- hero search */

/**
 * The hero search moved into the hero in 3.3.0 but its keyword field collapsed
 * to a few pixels on phones (a more specific desktop rule won the cascade), so
 * the form looked like a category dropdown with a Search button. These checks
 * drive it at 390px the way a reader would.
 */
async function heroSearchChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });

  const field = await page.locator('#hero-q').boundingBox();
  check(
    'the hero keyword field is usable on a phone',
    (field?.width ?? 0) >= 180 && (field?.height ?? 0) >= 28,
    `${Math.round(field?.width ?? 0)}x${Math.round(field?.height ?? 0)}`,
  );

  await page.fill('#hero-q', 'welder');
  await page.selectOption('#hero-sector', 'welding');
  await Promise.all([
    page.waitForURL(/\/jobs\/\?/, { timeout: 10000 }),
    page.click('.hp-search-btn'),
  ]);
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname + location.search);
  const count = (await page.textContent('[data-result-count]'))?.trim() ?? '';
  check(
    'the hero search submits its keyword and category to the jobs page',
    landed.includes('q=welder') && landed.includes('sector=welding'),
    landed,
  );
  const matches = Number((count.match(/\d+/) ?? [])[0] ?? 0);
  check('the hero search returns the matching listing', matches >= 1, count);

  await context.close();
}

/* ------------------------------------------------------------------- main */

const server = await startServer();
const browser = await chromium.launch();
try {
  await themeChecks(browser);
  await filterChecks(browser);
  await jobFilterChecks(browser);
  await menuChecks(browser);
  await heroSearchChecks(browser);
  await navChecks(browser);
} finally {
  await browser.close();
  server.close();
}

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} interaction checks passed.`);
if (failed.length) process.exitCode = 1;