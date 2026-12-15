/**
 * Cross-browser smoke test.
 *
 * `qa-visual.mjs` is the deep Chromium sweep (156 renders, screenshots, contrast
 * measurement). This script answers a different question: does the same build
 * survive in the other two engines — Firefox (Gecko) and WebKit (the engine
 * behind Safari)? It checks the things a layout regression shows up as first:
 * horizontal overflow, unloaded images, console errors, failed requests and a
 * missing `h1`.
 *
 * Usage:  node scripts/qa-cross-browser.mjs [--base http://localhost:4321]
 * Exit:   0 = every render clean, 1 = something failed
 */
import { chromium, firefox, webkit } from 'playwright';
import { readdir, readFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { addDays, dateInZone, daysBetween } from '../src/utils/dates.ts';
import { OPERATIONAL_TIMEZONE, REVIEW_INTERVAL_DAYS } from '../src/utils/policy.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');

/** Only jobs that are actually built today count; expired ones are hidden. */
async function publishedInCountry(country) {
  const dir = path.join(ROOT, 'src', 'content', 'jobs');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  const today = dateInZone(OPERATIONAL_TIMEZONE);
  const field = (name) => (fm) => (fm.match(new RegExp('^' + name + ':\\s*"?(\\d{4}-\\d{2}-\\d{2})"?', 'm')) ?? [])[1];
  const deadlineOf = field('deadline');
  const verifiedOf = field('lastVerifiedAt');
  let count = 0;
  for (const file of files) {
    const fm = (await readFile(path.join(dir, file), 'utf8')).split('---')[1] ?? '';
    if (!/^status:\s*published\s*$/m.test(fm)) continue;
    if (!new RegExp('^country:\\s*' + country + '\\s*$', 'm').test(fm)) continue;
    const deadline = deadlineOf(fm);
    const verified = verifiedOf(fm);
    const review = (fm.match(/^reviewDueAt:\s*"?(\d{4}-\d{2}-\d{2})"?/m) ?? [])[1]
      ?? (verified ? addDays(verified, REVIEW_INTERVAL_DAYS) : undefined);
    if (deadline && daysBetween(today, deadline) < 0) continue;
    if (review && daysBetween(today, review) < 0) continue;
    count += 1;
  }
  return count;
}

/** A real job page that exists in this build, never a hardcoded expired slug. */
function builtJobRoute() {
  const dir = path.join(DIST, 'jobs');
  if (!existsSync(dir)) return '/jobs/';
  const slug = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('demo-') && !entry.name.startsWith('_'))
    .filter((entry) => existsSync(path.join(dir, entry.name, 'index.html')))
    .map((entry) => entry.name)
    .sort()[0];
  return slug ? `/jobs/${slug}/` : '/jobs/';
}

const argBase = process.argv.indexOf('--base');
const BASE = argBase > -1 ? process.argv[argBase + 1] : 'http://localhost:4321';

const ROUTES = [
  ['/', 'home · en (default)'],
  ['/bn/', 'home · bn'],
  ['/jobs/', 'jobs · en'],
  ['/jobs/?language=de', 'jobs · filtered'],
  ['/bn/jobs/', 'jobs · bn'],
  [builtJobRoute(), 'job detail'],
  ['/countries/germany/', 'country'],
  ['/countries/germany/routes/ausbildung/', 'work route'],
  ['/bn/countries/canada/routes/tfwp/', 'work route · bn'],
  ['/guides/', 'guides index'],
  ['/guides/04-scam-signs/', 'guide · en'],
];

const WIDTHS = [390, 1440];

const ENGINES = [
  ['chromium', chromium],
  ['firefox', firefox],
  ['webkit', webkit],
];

let failures = 0;
let renders = 0;
let homepageChecksRun = 0;

/* ---------------------------------------------------------- homepage areas */

/**
 * The release brief names the homepage areas that must survive every engine:
 * the hero image, the five feature cards, the eight-destination row and its
 * mobile scroll strip, the search form, the filters, the language control and
 * dark mode. These are clicked or measured, not assumed.
 */
async function homepageChecks(engineName, browser) {
  const checks = [];
  const add = (name, ok, detail = '') => checks.push({ name, ok, detail });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
    const desktop = await page.evaluate(() => {
      const hero = document.querySelector('.hp-hero-media img');
      const cards = Array.from(document.querySelectorAll('.hp-feature'));
      const strip = document.querySelector('.hp-country-grid');
      const tops = Array.from(document.querySelectorAll('.hp-country')).map((c) =>
        Math.round(c.getBoundingClientRect().top),
      );
      const form = document.querySelector('.hp-search');
      return {
        heroLoaded: !!hero && hero.complete && hero.naturalWidth > 0,
        heroWidth: hero ? Math.round(hero.getBoundingClientRect().width) : 0,
        heroRight: hero ? Math.round(hero.getBoundingClientRect().right) : 0,
        viewport: window.innerWidth,
        features: cards.length,
        supportIsLink: cards.some((c) => c.tagName === 'A' && /support/i.test(c.textContent ?? '')),
        countryCount: tops.length,
        oneRow: new Set(tops).size === 1,
        stripScroll: strip ? strip.scrollWidth - strip.clientWidth : -1,
        form: form ? `${form.tagName}|${form.getAttribute('method')}|${form.getAttribute('action')}` : '',
        langSwitch: Array.from(document.querySelectorAll('[data-lang-switch]'))
          .map((el) => (el.textContent ?? '').trim())
          .join('/'),
      };
    });
    add('hero image loads', desktop.heroLoaded);
    add(
      'hero image spans the right side of the band',
      desktop.heroWidth >= desktop.viewport * 0.45 && Math.abs(desktop.heroRight - desktop.viewport) <= 1,
      `${desktop.heroWidth}px wide, right edge ${desktop.heroRight}/${desktop.viewport}`,
    );
    add('five feature cards render', desktop.features === 5, String(desktop.features));
    add('the Support card is not a link', !desktop.supportIsLink);
    add(
      'six destinations share one row at 1440',
      desktop.countryCount === 6 && desktop.oneRow,
      `${desktop.countryCount} cards, one row=${desktop.oneRow}`,
    );
    add('the destination row does not scroll at 1440', desktop.stripScroll === 0, String(desktop.stripScroll));
    add(
      'the homepage search is a GET form to the jobs filter',
      /^FORM\|get\|.*\/jobs\/$/.test(desktop.form),
      desktop.form,
    );
    add('the header language switch reads ENG / BN', desktop.langSwitch === 'ENG/BN', desktop.langSwitch);

    const theme = await page.evaluate(() => ({
      active: document.documentElement.dataset.theme ?? '',
      stored: localStorage.getItem('fiwfh_theme'),
    }));
    add('the site defaults to light with no stored theme', theme.active === 'light' && theme.stored === null, JSON.stringify(theme));

    await page.goto(`${BASE}/jobs/`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.selectOption('#f-country', 'canada');
    const count = (await page.evaluate(() => document.querySelector('[data-result-count]')?.textContent ?? '')).trim();
    const expectedCanada = await publishedInCountry('canada');
    add('the country filter works', new RegExp('\\b' + expectedCanada + '$').test(count), count);
  } catch (error) {
    add('homepage checks completed', false, error.message.split('\n')[0]);
  } finally {
    await context.close();
  }

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const small = await phone.newPage();
  try {
    await small.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
    const strip = await small.evaluate(async () => {
      const el = document.querySelector('.hp-country-grid');
      if (!el) return { present: false };
      const before = el.scrollLeft;
      el.scrollLeft = 400;
      await new Promise((resolve) => setTimeout(resolve, 120));
      return {
        present: true,
        overflow: el.scrollWidth > el.clientWidth,
        scrolled: el.scrollLeft > before,
        cards: el.querySelectorAll('.hp-country').length,
      };
    });
    add(
      'the destination strip scrolls on a phone',
      strip.present && strip.overflow && strip.scrolled && strip.cards === 6,
      JSON.stringify(strip),
    );
  } catch (error) {
    add('phone strip check completed', false, error.message.split('\n')[0]);
  } finally {
    await phone.close();
  }

  for (const c of checks) {
    homepageChecksRun += 1;
    if (!c.ok) failures += 1;
    console.log(`${c.ok ? 'ok  ' : 'FAIL'}  ${engineName} · ${c.name}${c.detail ? `  — ${c.detail}` : ''}`);
  }
  return checks;
}

for (const [engineName, engine] of ENGINES) {
  let browser;
  try {
    browser = await engine.launch();
    /* Bengali is the default (Batch 43): keep each addressed page's language. */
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
  } catch (error) {
    console.log(`SKIP ${engineName}: ${error.message.split('\n')[0]}`);
    failures += 1;
    continue;
  }

  for (const width of WIDTHS) {
    for (const [route, label] of ROUTES) {
      renders += 1;
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const problems = [];
      const consoleErrors = [];

      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 160));
      });
      page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message.slice(0, 160)}`));
      page.on('requestfailed', (request) => {
        problems.push(`failed request: ${request.url().slice(-70)}`);
      });

      try {
        const response = await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 45000 });
        if (!response || !response.ok()) problems.push(`status ${response ? response.status() : 'none'}`);

        /* Scroll the document so lazy images are requested, then come back. */
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 60));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(250);

        const metrics = await page.evaluate(() => {
          const doc = document.documentElement;
          const visibleImages = Array.from(document.images).filter((img) => img.getClientRects().length > 0);
          return {
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            h1: document.querySelectorAll('h1').length,
            brokenImages: visibleImages
              .filter((img) => img.complete && img.naturalWidth === 0)
              .map((img) => img.currentSrc || img.src),
            title: document.title,
          };
        });

        if (metrics.scrollWidth > metrics.clientWidth + 1) {
          problems.push(`horizontal overflow ${metrics.scrollWidth}>${metrics.clientWidth}`);
        }
        if (metrics.h1 !== 1) problems.push(`h1 count ${metrics.h1}`);
        if (metrics.brokenImages.length) problems.push(`broken images: ${metrics.brokenImages.length}`);
        if (!metrics.title.trim()) problems.push('empty title');
      } catch (error) {
        problems.push(`navigation: ${error.message.split('\n')[0]}`);
      }

      if (consoleErrors.length) problems.push(`console: ${consoleErrors[0]}`);

      if (problems.length) {
        failures += 1;
        console.log(`FAIL  ${engineName} ${width}px ${label}  → ${problems.join(' | ')}`);
      } else {
        console.log(`ok    ${engineName} ${width}px ${label}`);
      }

      await context.close();
    }
  }

  await homepageChecks(engineName, browser);

  await browser.close();
}

console.log(
  `\n${renders} renders and ${homepageChecksRun} homepage checks across ${ENGINES.length} engines, ${failures} with problems.`,
);
process.exit(failures === 0 ? 0 : 1);
