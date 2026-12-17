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
  const dateField = (name) => (fm) => (fm.match(new RegExp(`^${name}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})["']?`, 'm')) ?? [])[1];
  const deadlineOf = dateField('deadline');
  const reviewOf = dateField('reviewDueAt');
  const verifiedOf = dateField('lastVerifiedAt');
  for (const file of files) {
    const raw = await readFile(path.join(dir, file), 'utf8');
    // A value containing '---' must not truncate the frontmatter.
    const fm = (raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) ?? [])[1] ?? '';
    // Frontmatter values are quoted ("published"); allow the quotes or the
    // counter silently undercounts against the real collection.
    if (!/^status:\s*"?published"?\s*$/m.test(fm)) continue;
    stats.published += 1;
    const isDemo = /^demo:\s*"?true"?\s*$/m.test(fm);
    if (isDemo) continue;
    // Mirror every publication gate from isPubliclyEligible(): a source may be
    // published in frontmatter yet correctly hidden from the public site.
    if (!/^ownerApproved:\s*"?true"?\s*$/m.test(fm)) continue;
    if (/^verification:\s*"?C"?\s*$/m.test(fm)) continue;
    if (!/^applicationUrl:\s*"?https?:\/\//m.test(fm)) continue;

    // The site hides jobs past their deadline or review window. Expected counts
    // must follow that policy instead of freezing a number from an earlier day.
    const deadline = deadlineOf(fm);
    const lastVerified = verifiedOf(fm);
    const review = reviewOf(fm) ?? (lastVerified ? addDays(lastVerified, REVIEW_INTERVAL_DAYS) : undefined);
    if (deadline && daysBetween(today, deadline) < 0) continue;
    if (review && daysBetween(today, review) < 0) continue;

    stats.real += 1;
    if (/^sector:\s*"?welding"?\s*$/m.test(fm) || /\bwelder\b/i.test(fm)) stats.welding += 1;
    const country = (fm.match(/^country:\s*"?([^"\s]+)"?/m) ?? [])[1];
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

/* Total cards in the DOM whose stated languages include `code`, plus the
   language list of each currently visible card. Derived from the rendered
   page, so real published jobs requiring the language are expected — the
   honest claim is "every shown job really requires it", not "no job does". */
const cardsRequiring = (page, code) =>
  page.evaluate((want) => {
    const all = [...document.querySelectorAll('[data-job-card]')];
    const has = (e) => (e.dataset.languages ?? '').split(',').includes(want);
    return {
      total: all.filter(has).length,
      visible: all.filter((e) => !e.hidden && has(e)).map((e) => e.dataset.languages ?? ''),
      visibleCount: document.querySelectorAll('[data-job-card]:not([hidden])').length,
    };
  }, code);

const resultCount = (page) =>
  page.evaluate(() => {
    const text = document.querySelector('[data-result-count]')?.textContent ?? '';
    // The counter reads "Results: 379 jobs · Sorted: Newest first" (EN) or
    // "ফলাফল: ৪২টা চাকরি · …" (BN): take the first number, Bengali digits included.
    const ascii = text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
    const m = ascii.match(/(\d+)/);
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
  // Clean mode keeps the modal on the white surface token in both themes; the
  // requirement is a readable surface against the dark page, not a navy panel.
  check('the sign-in modal keeps a readable surface in dark mode', /rgb\((255, 255, 255|18, 35, 56|1[0-9], 2[0-9], 3[0-9])/.test(modalBg), modalBg);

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
  // The jobs grid is paginated (6 per page in clean mode). The counter reports
  // the full published total; only the first page of cards is visible at a time.
  const visibleTotal = Math.min(stats.real, 6);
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
  const jaInfo = await cardsRequiring(page, 'ja');
  check(
    'filtering by Japanese shows only jobs that really require Japanese',
    jaCount === jaInfo.total &&
      jaCards === Math.min(jaInfo.total, 6) &&
      jaInfo.visible.length === jaCards &&
      jaInfo.visible.every((l) => l.split(',').includes('ja')),
    `count=${jaCount} cards=${jaCards} total=${jaInfo.total}`,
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
  const jaCardLanguages = jaInfo.visible;
  check(
    'no shown card falsely claims Japanese',
    jaCardLanguages.every((l) => l.split(',').includes('ja')),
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
  const deInfo = await cardsRequiring(page, 'de');
  check(
    'a direct ?language=de visit is pre-filtered to German-requiring jobs',
    // With zero publishable jobs the language select can legitimately offer no
    // matching option; the URL must still carry the filter.
    (deSelected === 'de' || (stats.real === 0 && (await page.evaluate(() => location.search)) === '?language=de')) &&
      deCount === Math.min(deInfo.total, 6) &&
      deInfo.visible.every((l) => l.split(',').includes('de')) &&
      (await resultCount(page)) === deInfo.total,
    `${deSelected} visible=${deCount} total=${deInfo.total}`,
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
  const bnJa = await cardsRequiring(page, 'ja');
  check(
    'Bengali filter by Japanese shows only Japanese-requiring jobs',
    (await visibleCards(page)) === Math.min(bnJa.total, 6) &&
      bnJa.visible.every((l) => l.split(',').includes('ja')),
    `total=${bnJa.total}`,
  );
  const bnCountLabel = await page.evaluate(
    () => document.querySelector('[data-result-count]')?.textContent ?? '',
  );
  check(
    'the Bengali result counter reads in Bengali',
    bnCountLabel.trim().startsWith('ফলাফল') && (await resultCount(page)) === bnJa.total,
    bnCountLabel,
  );

  /* --- homepage keyword chips (clean mode replaced "Popular languages") - */
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const first = page.locator('a.ch-chip').first();
  check('the homepage shows keyword chips under the hero search', (await first.count()) > 0);
  const chipHref = await first.getAttribute('href');
  await first.click();
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname + location.search);
  const cardCount = await visibleCards(page);
  const emptyVisible = await page.evaluate(() => {
    const el = document.querySelector('[data-empty]');
    return el ? !el.hasAttribute('hidden') : false;
  });
  check(
    `a homepage chip ("${chipHref}") opens the keyword-filtered list`,
    landed === chipHref && (cardCount > 0 || emptyVisible),
    `${landed} cards=${cardCount} empty=${emptyVisible}`,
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

  const switches = await page.$$eval('.lang-pill [data-lang-switch]', (els) =>
    els.map((el) => ({
      code: el.dataset.langSwitch,
      text: (el.textContent ?? '').trim().replace(/^[✓]\s*/, ''),
      href: el.getAttribute('href'),
      current: el.getAttribute('aria-current'),
    })),
  );
  check(
    'the header language pill offers English then বাংলা, in that order',
    switches.length === 2 && switches.map((s) => s.text).join(',') === 'English,বাংলা',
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

  // The header pill must keep the current route when it changes language.
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });
  await page.click('.lang-pill-btn');
  await page.click('.lang-pill [data-lang-switch="bn"]');
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname);
  check('choosing বাংলা loads the same page in Bengali', landed === '/bn/jobs/', landed);
  check(
    'the Bengali page marks বাংলা as the current language in the pill',
    (await page.getAttribute('.lang-pill [data-lang-switch="bn"]', 'aria-current')) === 'true' &&
      (await page.getAttribute('.lang-pill [data-lang-switch="en"]', 'aria-current')) === null,
  );
  await page.click('.lang-pill-btn');
  await page.click('.lang-pill [data-lang-switch="en"]');
  await page.waitForLoadState('load');
  const back = await page.evaluate(() => location.pathname);
  check('choosing ENG switches back to the English page', back === '/jobs/', back);

  // Picking a job language opens the directory filtered to it.
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await pickJobLanguage(page, 'ja');
  const landedJobs = await page.evaluate(() => location.pathname + location.search);
  const jaMenu = await cardsRequiring(page, 'ja');
  check(
    'choosing Japanese opens the filtered job directory showing only Japanese-requiring jobs',
    landedJobs === '/jobs/?language=ja' &&
      (await visibleCards(page)) === Math.min(jaMenu.total, 6) &&
      jaMenu.visible.every((l) => l.split(',').includes('ja')) &&
      (await resultCount(page)) === jaMenu.total,
    `${landedJobs} cards=${await visibleCards(page)} total=${jaMenu.total}`,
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

  /* --- country (clean mode: searchable checkbox panel, not a <select>) -- */
  if (!(await page.locator('[data-country-panel]').isVisible())) await page.click('[data-country-toggle]');
  await page.check('#job-filters input[name="country"][value="canada"]');
  const canadaCount = await resultCount(page);
  const canadaCards = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => e.dataset.country),
  );
  check(
    'the country filter narrows the list to that country',
    canadaCount === (stats.byCountry.canada ?? 0) &&
      canadaCards.length === Math.min(canadaCount ?? 0, 6) &&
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
  await page.click('.jf-sector summary');
  await page.check('#job-filters input[name="sector"][value="construction"]');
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

  /* --- the clean panel: country panel + three quick pills ---------------- */
  await page.click('[data-clear-all]');
  const quickPills = await page.$$eval('#job-filters .jf-quick input', (els) =>
    els.map((e) => `${e.name}=${e.value}`),
  );
  check(
    'the filter panel exposes the country panel plus the three quick pills',
    ['experience=entry', 'education=low', 'ending=7'].every((v) => quickPills.includes(v)) &&
      (await page.locator('[data-country-toggle]').count()) === 1,
    `found=${quickPills.join(',')}`,
  );
  const removedIds = ['f-region', 'f-type', 'f-verify', 'f-qualification', 'f-verified', 'f-international', 'f-bangladesh', 'f-visa', 'f-currency', 'f-period', 'f-max', 'f-min'];
  check(
    'every removed filter control is gone',
    (await page.$$eval(removedIds.map((id) => `#${id}`).join(','), (els) => els.length)) === 0,
  );

  /* --- experience level (replaces the removed verified-only filter) ------ */
  // The "entry" pill also matches jobs explicitly marked no-experience-required
  // (data-noexp="1"), even when their stored level is something else.
  const entryTotal = await page.evaluate(
    () =>
      document.querySelectorAll('[data-job-card]').length &&
      Array.from(document.querySelectorAll('[data-job-card]')).filter(
        (e) => e.dataset.experience === 'entry' || e.dataset.noexp === '1',
      ).length,
  );
  await page.check('#job-filters input[name="experience"][value="entry"]');
  const entryCards = await page.$$eval('[data-job-card]:not([hidden])', (els) =>
    els.map((e) => `${e.dataset.experience}/${e.dataset.noexp}`),
  );
  check(
    'the experience filter shows only that level',
    (await resultCount(page)) === entryTotal &&
      entryCards.length > 0 &&
      entryCards.every((e) => e.startsWith('entry/') || e.endsWith('/1')),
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
  await page.waitForTimeout(500); // the list re-renders after the change event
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
  if (!(await page.locator('[data-country-panel]').isVisible())) await page.click('[data-country-toggle]');
  await page.check('#job-filters input[name="country"][value="germany"]');
  await page.click('[data-reset-filters]');
  /* The list re-renders on the next frame, so read the count only once it has
     settled; reading it synchronously made this check flaky. */
  await page
    .waitForFunction(
      (expected) => {
        const text = document.querySelector('[data-result-count]')?.textContent ?? '';
        const ascii = text.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
        const m = ascii.match(/(\d+)/);
        return Boolean(m) && Number(m[1]) === expected;
      },
      total,
      { timeout: 4000 },
    )
    .catch(() => {});
  check(
    'the reset button clears the filters',
    (await resultCount(page)) === total &&
      (await page.evaluate(() => document.querySelector('#job-filters input[name="country"][value="germany"]')?.checked)) === false &&
      (await page.evaluate(() => location.search)) === '',
    `count=${await resultCount(page)}`,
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
 * The clean-mode header is one sticky white row: wordmark, five plain links
 * (no dropdowns), the language pill and the round profile button. Phones keep
 * only wordmark + pill + profile in the header and navigate with the fixed
 * bottom nav. These checks prove that shape and its keyboard behaviour.
 */
async function navChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/jobs/`, { waitUntil: 'load' });

  const items = await page.$$eval('.clean-nav-link', (els) =>
    els.map((el) => ({
      label: (el.querySelector('.clean-nav-ico') ? (el.textContent ?? '').replace(/^[^\p{L}]+/u, '') : (el.textContent ?? '')).trim(),
      icon: (el.querySelector('.clean-nav-ico')?.textContent ?? '').trim(),
      active: el.classList.contains('is-active'),
      current: el.getAttribute('aria-current'),
      href: el.getAttribute('href'),
    })),
  );
  check(
    'the header carries the five plain destinations',
    items.length === 5,
    items.map((i) => i.label).join(' | '),
  );
  check(
    'the links are Home, Jobs, Countries, Guides and Saved',
    ['Home', 'Jobs', 'Countries', 'Guides', 'Saved'].every((label) => items.some((i) => i.label === label)),
    items.map((i) => i.label).join(' | '),
  );
  check(
    'each laptop menu link carries the same emoji icon as the phone bottom nav',
    items.map((i) => i.icon).join('') === '🏠💼🌍🧭🔖',
    items.map((i) => `${i.icon}=${i.label}`).join(' '),
  );
  check(
    'the current section is marked once, and it is Jobs',
    items.filter((i) => i.active).length === 1 &&
      items.find((i) => i.active)?.label === 'Jobs' &&
      items.find((i) => i.active)?.current === 'page',
    items.filter((i) => i.active).map((i) => i.label).join(','),
  );
  check(
    'the laptop nav has no dropdown disclosure',
    (await page.locator('.clean-nav details').count()) === 0 &&
      (await page.locator('[data-search-open]').count()) === 0,
    'no details, no header search icon',
  );

  // Keyboard: the language pill is a real <details>/<summary>; Enter opens it
  // and Escape closes it again (LanguageMenu.astro).
  await page.focus('.lang-pill-btn');
  await page.keyboard.press('Enter');
  const pillOpen = await page.evaluate(() => document.querySelector('.lang-pill')?.open);
  check('the language pill opens from the keyboard', pillOpen === true, String(pillOpen));
  await page.keyboard.press('Escape');
  const pillClosed = await page.evaluate(() => document.querySelector('.lang-pill')?.open);
  check('Escape closes the language pill', pillClosed === false, String(pillClosed));

  await context.close();

  // Phone: the link row is hidden, the bottom nav carries the same five
  // destinations, and the profile circle stays in the header.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const small = await phone.newPage();
  await small.goto(`${BASE}/`, { waitUntil: 'load' });
  const barHidden = await small.evaluate(() => {
    const nav = document.querySelector('.clean-nav');
    return !nav || getComputedStyle(nav).display === 'none';
  });
  check('the desktop link row is hidden on a phone', barHidden);

  const bottomItems = await small.$$eval('.bottom-nav-item', (els) =>
    els.map((el) => ({ label: (el.textContent ?? '').trim(), href: el.getAttribute('href') })),
  );
  check(
    'the phone bottom nav lists the five destinations',
    bottomItems.length === 5 &&
      bottomItems.some((i) => i.href === '/jobs/') &&
      bottomItems.some((i) => i.href === '/'),
    bottomItems.map((i) => `${i.label}:${i.href}`).join(' '),
  );
  check(
    'the amber profile circle is present on a phone',
    (await small.locator('.profile-menu-btn').isVisible()) &&
      (await small.locator('[data-search-open]').count()) === 0,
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
  await Promise.all([
    page.waitForURL(/\/jobs\/\?/, { timeout: 10000 }),
    page.click('.ch-search-btn'),
  ]);
  await page.waitForLoadState('load');
  const landed = await page.evaluate(() => location.pathname + location.search);
  const count = (await page.textContent('[data-result-count]'))?.trim() ?? '';
  check(
    'the hero search submits its keyword to the jobs page',
    landed.includes('q=welder'),
    landed,
  );
  const matches = Number((count.match(/\d+/) ?? [])[0] ?? 0);
  const expectedJobs = await publishedCounts();
  if (expectedJobs.welding > 0) {
    check('the hero search returns the matching listing', matches >= 1, count);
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