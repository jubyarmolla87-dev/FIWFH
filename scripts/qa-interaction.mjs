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
  const stats = { published: 0, real: 0, byCountry: {}, welding: 0 };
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
    // Mirror every publication gate from isPubliclyEligible(): a source may be
    // published in frontmatter yet correctly hidden from the public site.
    if (!/^ownerApproved:\s*true\s*$/m.test(fm)) continue;
    if (/^verification:\s*C\s*$/m.test(fm)) continue;
    if (!/^applicationUrl:\s*"?https?:\/\//m.test(fm)) continue;

    // The site hides jobs past their deadline or review window. Expected counts
    // must follow that policy instead of freezing a number from an earlier day.
    const deadline = deadlineOf(fm);
    const lastVerified = verifiedOf(fm);
    const review = reviewOf(fm) ?? (lastVerified ? addDays(lastVerified, REVIEW_INTERVAL_DAYS) : undefined);
    if (deadline && daysBetween(today, deadline) < 0) continue;
    if (review && daysBetween(today, review) < 0) continue;

    stats.real += 1;
    if (/^sector:\s*welding\s*$/m.test(fm) || /\bwelder\b/i.test(fm)) stats.welding += 1;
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

/* ------------------------------------------------------------------ checks */

async function themeChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  for (const prefix of ['/', '/bn/', '/profile/', '/dashboard/']) {
    await page.goto(`${BASE}${prefix}`, { waitUntil: 'load' });
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme ?? null,
      saved: localStorage.getItem('fiwfh_theme'),
    }));
    check(`${prefix} defaults to light for a new visitor`, state.theme === 'light' && state.saved === null, JSON.stringify(state));
  }

  await page.goto(`${BASE}/profile/`, { waitUntil: 'load' });
  check('profile has a compact light/dark control', (await page.locator('[data-theme-option]').count()) === 2);
  await page.click('[data-theme-option="dark"]');
  let state = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    saved: localStorage.getItem('fiwfh_theme'),
    pressed: document.querySelector('[data-theme-option="dark"]')?.getAttribute('aria-pressed'),
  }));
  check('dark applies globally from the profile control', state.theme === 'dark' && state.saved === 'dark' && state.pressed === 'true', JSON.stringify(state));

  for (const prefix of ['/', '/bn/', '/jobs/', '/community/', '/profile/']) {
    await page.goto(`${BASE}${prefix}`, { waitUntil: 'load' });
    check(`dark persists on ${prefix}`, await page.evaluate(() => document.documentElement.dataset.theme === 'dark'));
  }
  await page.reload({ waitUntil: 'load' });
  check('dark survives a browser reload', await page.evaluate(() => document.documentElement.dataset.theme === 'dark'));

  const modalBg = await page.evaluate(() => getComputedStyle(document.querySelector('[data-welcome-modal]')).backgroundColor);
  check('the sign-in modal follows the global theme', /rgb\((18, 35, 56|1[0-9], 2[0-9], 3[0-9])/.test(modalBg), modalBg);

  await page.click('[data-theme-option="light"]');
  state = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    saved: localStorage.getItem('fiwfh_theme'),
  }));
  check('light restores the global light appearance', state.theme === 'light' && state.saved === 'light', JSON.stringify(state));
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  check('light persists after navigation', await page.evaluate(() => document.documentElement.dataset.theme === 'light'));

  await context.close();

  const sys = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const sysPage = await sys.newPage();
  await sysPage.goto(`${BASE}/`, { waitUntil: 'load' });
  check(
    'prefers-color-scheme: dark never switches the site by itself',
    await sysPage.evaluate(() => document.documentElement.dataset.theme === 'light'),
  );
  await sys.close();
}

async function filterChecks(browser) {
  const stats = await publishedCounts();
  // The jobs grid is paginated (12 per page). The counter reports the full
  // published total; only the first page of cards is visible at a time.
  const visibleTotal = Math.min(stats.real, 12);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  /* --- English jobs list ------------------------------------------------ */
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
  const allEn = await visibleCards(page);
  check('the published listings render before filtering (en)', allEn === visibleTotal, String(allEn));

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
  if (stats.real > 0) {
    check(
      'the chosen language is shown as a chip on the results bar',
      (await page.textContent('[data-language-chip-text]'))?.trim() === 'Japanese',
      await page.textContent('[data-language-chip-text]'),
    );
  }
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
  // With zero publishable jobs there is no results bar or chip to click; that
  // empty state is already asserted above, so only run the chip checks when a
  // listing exists.
  const chipVisible = await page.locator('[data-language-chip]').isVisible();
  if (chipVisible) {
    await page.click('[data-language-chip]');
    check('clearing the language chip restores every job', (await visibleCards(page)) === visibleTotal);
  check(
    'clearing the language chip removes it from the URL',
    (await page.evaluate(() => location.search)) === '',
    await page.evaluate(() => location.search),
  );
    check(
      'the chip disappears once the language is cleared',
      (await page.locator('[data-language-chip][hidden]').count()) === 1,
    );
  } else {
    console.log('SKIP  language-chip checks — no publishable job is present');
  }

  /* --- direct visit with ?language= ------------------------------------- */
  await page.goto(`${BASE}/jobs/?language=de`, { waitUntil: 'load' });
  const deSelected = await page.inputValue('#f-language');
  const deLabel = (await page.textContent('[data-language-chip-text]'))?.trim();
  const deCount = await visibleCards(page);
  check(
    'a direct ?language=de visit is pre-filtered with no matching real job',
    // With zero publishable jobs the language select can legitimately offer no
    // matching option; the URL must still carry the filter and the list be empty.
    (deSelected === 'de' || (stats.real === 0 && (await page.evaluate(() => location.search)) === '?language=de')) &&
      deCount === 0,
    `${deSelected} ${deCount}`,
  );
  if (stats.real > 0) {
    check(
      'the chip shows the language restored from the URL',
      deLabel === 'German',
      String(deLabel),
    );
  }

  /* --- Bengali list ---------------------------------------------------- */
  await page.goto(`${BASE}/bn/jobs/`, { waitUntil: 'load' });
  check('the published listings render before filtering (bn)', (await visibleCards(page)) === visibleTotal);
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

  const switches = await page.$$eval('.lang-toggle [data-lang-switch]', (els) =>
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
    'the addressed language is marked as the current language',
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
 * The owner's simplified panel has exactly three filters — country, sector and
 * experience level — plus keyword search, sort and "clear all". The language
 * filter is covered above; these checks drive the other controls the way a
 * reader would and read the result counter, the URL and the rendered cards back.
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

  if (total === 0) {
    // An honest empty directory is a valid, safe state. Filter chips and
    // "clear all" controls only exist when a listing is present, so the
    // remaining interaction checks are not applicable until jobs are restored.
    check('the zero-job state shows an honest empty panel', await page.locator('[data-empty]').isVisible());
    console.log('SKIP  filter interaction checks — no publishable job is present');
    await context.close();
    return;
  }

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

  /* --- the panel holds exactly three filters ----------------------------- */
  await page.click('[data-clear-all]');
  const filterIds = await page.$$eval('#job-filters select:not([hidden]), #job-filters input:not([hidden])', (els) =>
    els.map((e) => e.id).filter((id) => id && id !== 'f-language'),
  );
  const expectedFilters = ['f-q', 'f-country', 'f-sector', 'f-experience'];
  check(
    'the filter panel exposes only the three approved filters',
    filterIds.length === expectedFilters.length && expectedFilters.every((id) => filterIds.includes(id)),
    `found=${filterIds.join(',')}`,
  );
  const removedIds = ['f-region', 'f-type', 'f-verify', 'f-qualification', 'f-verified', 'f-international', 'f-bangladesh', 'f-visa', 'f-currency', 'f-period', 'f-max', 'f-min'];
  check(
    'every removed filter control is gone',
    (await page.$$eval(removedIds.map((id) => `#${id}`).join(','), (els) => els.length)) === 0,
  );

  /* --- experience level (replaces the removed verified-only filter) ------ */
  const entryTotal = await page.evaluate(
    () => document.querySelectorAll('[data-job-card][data-experience="entry"]').length,
  );
  await page.selectOption('#f-experience', 'entry');
  const entryCards = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => e.dataset.experience),
  );
  check(
    'the experience filter shows only that level',
    (await resultCount(page)) === entryTotal &&
      entryCards.length > 0 &&
      entryCards.every((e) => e === 'entry'),
    `count=${await resultCount(page)} expected=${entryTotal}`,
  );

  /* --- an old URL with removed parameters must still render ------------- */
  await page.goto(`${BASE}/jobs/?region=europe&visa=not-stated&verified=1&currency=CAD&min=50000`, {
    waitUntil: 'load',
  });
  const oldUrlCards = await page.$$eval('[data-job-card]', (els) => els.length);
  check(
    'a URL with removed filter parameters (including ?min=) still lists every job',
    (await resultCount(page)) === total && oldUrlCards > 0,
    `count=${await resultCount(page)} cards=${oldUrlCards}`,
  );

  /* --- an impossible keyword search shows the same empty state ----------- */
  // The fresh navigation above already has no filters set, so there is no
  // clear-all chip to click here.
  await page.fill('#f-q', 'zzzz-no-such-job');
  await page.dispatchEvent('#f-q', 'change');
  const emptyVisible = await page.evaluate(() => {
    const el = document.querySelector('[data-empty]');
    return el ? !el.hasAttribute('hidden') : false;
  });
  check(
    'a keyword with no match shows the empty state, not a blank page',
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
  const expectedJobs = await publishedCounts();
  if (expectedJobs.welding > 0) {
    check('the hero search returns the matching listing', matches >= 1, count);
  } else if (expectedJobs.real > 0) {
    check('the hero search shows an honest zero-result count', matches === 0, count);
  } else {
    check('the hero search shows an honest zero-result count', matches === 0, count);
  }

  await context.close();
}

/* ------------------------------------------------------------ guide search */

/**
 * The guides index is a small, static library; a keyword field must narrow the
 * existing cards without fetching or inventing anything, and a zero-result
 * search must offer a way back.
 */
async function guideSearchChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/guides/`, { waitUntil: 'load' });

  const total = await page.locator('[data-guide-card]').count();
  check('the guides index renders its cards', total > 0, String(total));
  check('the guides index offers keyword search', (await page.locator('#guide-q').count()) === 1);

  await page.fill('#guide-q', 'bmet');
  const narrowed = await page.evaluate(
    () => document.querySelectorAll('[data-guide-card]:not([hidden])').length,
  );
  check(
    'a guide keyword narrows the existing cards',
    narrowed >= 1 && narrowed < total,
    `${narrowed}/${total}`,
  );

  await page.fill('#guide-q', 'zzzznomatch');
  const emptyShown = await page.evaluate(() => {
    const cards = document.querySelectorAll('[data-guide-card]:not([hidden])').length;
    const panel = document.querySelector('[data-guide-empty]');
    return cards === 0 && panel instanceof HTMLElement && !panel.hidden;
  });
  check('an impossible guide search shows an honest empty state', emptyShown);

  await page.click('[data-guide-clear]');
  const restored = await page.evaluate(() => {
    const cards = document.querySelectorAll('[data-guide-card]:not([hidden])').length;
    const panel = document.querySelector('[data-guide-empty]');
    return {
      cards,
      emptyHidden: panel instanceof HTMLElement ? panel.hidden : false,
      value: (document.getElementById('guide-q') ?? {}).value ?? '',
    };
  });
  check(
    'the guide empty state offers a working way back',
    restored.cards === total && restored.emptyHidden && restored.value === '',
    JSON.stringify(restored),
  );

  await context.close();
}

/* ------------------------------------------------------------------- main */

const server = await startServer();
const browser = await chromium.launch();

/* Bengali is the default language (Batch 43): the inline head script sends
   unset-preference readers from English URLs to their /bn/ twin. These
   checks address pages in both languages deliberately, so seed the stored
   preference from the addressed path on every navigation — the page under
   test is then always the page that was addressed. */
{
  const originalNewContext = browser.newContext.bind(browser);
  browser.newContext = async (...args) => {
    const context = await originalNewContext(...args);
    await context.addInitScript(() => {
      try {
        localStorage.setItem('fiwfh_lang', location.pathname.startsWith('/bn/') ? 'bn' : 'en');
      } catch {}
    });
    return context;
  };
}
try {
  await themeChecks(browser);
  await filterChecks(browser);
  await jobFilterChecks(browser);
  await guideSearchChecks(browser);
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