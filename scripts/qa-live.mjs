/**
 * FIWFH — live deployment audit.
 *
 * qa-visual.mjs and qa-interaction.mjs test the local build. This script tests
 * the site people actually visit, because a correct `dist/` does not prove a
 * correct deployment: headers can be lost, canonical URLs can point at the wrong
 * host, and an old build can be serving the old code.
 *
 * Usage:  node scripts/qa-live.mjs [https://fiwfhly.cv]
 * Output: console report; exit code 1 if any check fails.
 */

import { chromium, request } from 'playwright';
import { LANGUAGES } from '../src/data/languages.ts';

const BASE = (process.argv[2] ?? 'https://fiwfhly.cv').replace(/\/$/, '');
const HOST = new URL(BASE).host;
/* Canonical/OG/hreflang/RSS always point at the primary domain, even when
   the audit runs against the secondary fiwfh.vercel.app host. */
const PRIMARY_HOST = 'fiwfhly.cv';

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

const get = async (path) => {
  const res = await fetch(`${BASE}${path}`, { redirect: 'follow' });
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
};

/** A live job URL must come from the deployed page, never from a hardcoded
    slug: published listings expire and their pages are correctly removed. */
async function firstLiveJobPath() {
  const { body } = await get('/jobs/');
  const match = body.match(/href="\/jobs\/([a-z0-9-]+)\/"/);
  return match?.[1] ?? null;
}

/* ------------------------------------------------------------ HTTP surface */

async function surfaceChecks() {
  const liveJob = await firstLiveJobPath();
  const routes = [
    '/',
    '/bn/',
    '/jobs/',
    '/bn/jobs/',
    '/verified/',
    '/help/',
    '/contact/',
    '/privacy/',
    '/guides/',
    '/guides/01-official-cost-check/',
    '/occupations/baker/',
    /* Added in 1.8.0: the permanent pages, a new region, a new country, a real
       published job and the new guide. */
    '/community/',
    '/bn/community/',
    '/profile/',
    '/admin/',
    '/regions/north-america/',
    '/countries/canada/',
    ...(liveJob ? [`/jobs/${liveJob}/`] : []),
    '/guides/11-canada-jobbank/',
    /* Retired in 1.9.0 but kept as permanent redirects, so an old bookmark
       still lands on a real page. */
    '/en/',
    '/en/jobs/',
    '/en/profile/',
    '/rss.xml',
    '/robots.txt',
  ];

  const bad = [];
  for (const route of routes) {
    const { status } = await get(route);
    if (status !== 200) bad.push(`${route} → ${status}`);
  }
  check('every required route answers 200', bad.length === 0, bad.join(', '));
  const demoRoute = await get('/jobs/demo-nurse-japan/');
  check('demo job pages are not public in production', demoRoute.status === 404, String(demoRoute.status));

  const missing = await get('/definitely-not-a-real-page-xyz/');
  check('unknown URLs return 404', missing.status === 404, String(missing.status));
}

/* --------------------------------------------------------------- redirects */

async function redirectChecks() {
  /* English moved from /en/... to the root in 1.9.0. A permanent redirect is
     the only thing standing between an old bookmark and a 404, so it is checked
     without following it. Node's global fetch ignores `redirect: 'manual'`
     (undici follows anyway and reports 200), so this uses Playwright's request
     context, which honours `maxRedirects: 0`. */
  const expected = [
    ['/en/', '/'],
    ['/en/jobs/', '/jobs/'],
    ['/en/guides/11-canada-jobbank/', '/guides/11-canada-jobbank/'],
  ];
  const api = await request.newContext({ maxRedirects: 0 });
  try {
    for (const [from, to] of expected) {
      const res = await api.get(`${BASE}${from}`);
      const location = res.headers()['location'] ?? '';
      const ok = [301, 308].includes(res.status()) && location.endsWith(to);
      check(`${from} permanently redirects to ${to}`, ok, `${res.status()} → ${location}`);
    }
  } finally {
    await api.dispose();
  }
}

/* ------------------------------------------------- canonical / OG / hreflang */

async function metadataChecks() {
  for (const path of ['/', '/bn/']) {
    const { body } = await get(path);
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '';
    const ogUrl = body.match(/property="og:url" content="([^"]+)"/)?.[1] ?? '';
    const hreflangs = [...body.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)];

    const wrong = [];
    if (new URL(canonical || BASE).host !== PRIMARY_HOST) wrong.push(`canonical → ${canonical}`);
    if (ogUrl && new URL(ogUrl).host !== PRIMARY_HOST) wrong.push(`og:url → ${ogUrl}`);
    for (const [, code, href] of hreflangs) {
      if (new URL(href).host !== PRIMARY_HOST) wrong.push(`hreflang ${code} → ${href}`);
    }
    check(
      `canonical/OG/hreflang point at ${PRIMARY_HOST} (${path})`,
      wrong.length === 0,
      wrong.join('; '),
    );
  }

  /* English is the default: the root must declare `lang="en"` and the Bengali
     page must declare `lang="bn"`, or a reader with no URL hint gets the wrong
     language. */
  const en = await get('/');
  const bn = await get('/bn/');
  const enLang = en.body.match(/<html[^>]*lang="([^"]+)"/)?.[1] ?? '';
  const bnLang = bn.body.match(/<html[^>]*lang="([^"]+)"/)?.[1] ?? '';
  check('the root page is English', enLang === 'en', enLang);
  check('the /bn/ page is Bengali', bnLang === 'bn', bnLang);

  const rss = await get('/rss.xml');
  const rssHosts = [...new Set([...rss.body.matchAll(/https?:\/\/[^<\s"]+/g)].map((m) => {
    try {
      return new URL(m[0]).host;
    } catch {
      return '';
    }
  }))].filter((h) => h && h !== 'www.w3.org');
  check(
    'RSS item links point at the live host',
    rssHosts.every((h) => h === PRIMARY_HOST),
    rssHosts.join(', '),
  );
}

/* ------------------------------------------------------------------ headers */

async function headerChecks() {
  const { headers } = await get('/');
  const required = [
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
  ];
  const missing = required.filter((h) => !headers.get(h));
  check('security headers are served', missing.length === 0, `missing: ${missing.join(', ') || 'none'}`);
}

/* -------------------------------------------------------------- index state */

async function indexingChecks() {
  const { body } = await get('/');
  const robots = (body.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '').toLowerCase();
  const noindex = robots.includes('noindex');
  const sitemap = await get('/sitemap-index.xml');
  const hasSitemap = sitemap.status === 200;

  check(
    'indexing state is coherent (noindex ⇔ no sitemap)',
    noindex !== hasSitemap,
    `noindex=${noindex} sitemap=${sitemap.status}`,
  );
  /* The homepage only labels demo records when it actually lists jobs. In the
     honest zero-job state (every published record outside its review window)
     there is nothing to label, so the check is not applicable rather than red. */
  const listsJobs = /data-job-card/.test(body);
  check(
    listsJobs
      ? 'demo labelling is visible while demo records are published'
      : 'demo labelling check skipped (no published records)',
    listsJobs ? /demo/i.test(body) : true,
    listsJobs ? (noindex ? 'demo mode' : 'check manually') : '0 published records',
  );

  /* The permanent pages added in 1.8.0 make promises about indexing: Profile is
     reachable but never indexed, Community is a real indexable page. */
  const profile = await get('/profile/');
  const profileRobots = (
    profile.body.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? ''
  ).toLowerCase();
  check(
    'the profile page is served but stays noindex',
    profile.status === 200 && profileRobots.includes('noindex'),
    `status=${profile.status} robots=${profileRobots || 'none'}`,
  );

  /* The owner admin panel: served, noindex, and its API refuses
     unauthenticated calls (the function itself must be deployed). */
  const admin = await get('/admin/');
  const adminRobots = (
    admin.body.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? ''
  ).toLowerCase();
  check(
    'the admin page is served but stays noindex',
    admin.status === 200 && adminRobots.includes('noindex') && adminRobots.includes('nofollow'),
    `status=${admin.status} robots=${adminRobots || 'none'}`,
  );
  const adminApi = await get('/api/admin?resource=status');
  check(
    'the admin API rejects unauthenticated calls',
    adminApi.status === 401,
    `status=${adminApi.status}`,
  );

  const community = await get('/community/');
  check(
    'the community page is a real indexable page',
    community.status === 200 && community.body.length > 5000,
    `status=${community.status} bytes=${community.body.length}`,
  );

  /* A preview deployment has no sitemap on purpose, so nothing below applies. */
  if (!hasSitemap) return;

  let urls = [];
  const child = sitemap.body.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (child) {
    const { body: xml } = await get(new URL(child).pathname);
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  }
  check('the sitemap lists URLs', urls.length > 100, `${urls.length} URLs`);
  check(
    'the sitemap excludes /profile/',
    !urls.some((u) => /\/profile\/$/.test(u)),
    urls.filter((u) => u.includes('/profile')).join(', '),
  );
  check(
    'the sitemap excludes /admin/',
    !urls.some((u) => /\/admin\/$/.test(u)),
    urls.filter((u) => u.includes('/admin')).join(', '),
  );
  check(
    'the sitemap includes the permanent community page',
    urls.some((u) => /\/community\/$/.test(u)),
    '',
  );
  const liveJobForSitemap = await firstLiveJobPath();
  const regionInSitemap = urls.some((u) => u.includes('/regions/north-america/'));
  /* With no eligible job today there is no job URL to expect; the region check
     still runs, so the sitemap cannot silently lose its permanent pages. */
  const jobInSitemap = liveJobForSitemap
    ? urls.some((u) => u.includes(`/jobs/${liveJobForSitemap}/`))
    : true;
  check(
    liveJobForSitemap
      ? 'the sitemap includes a live published job and a new region'
      : 'the sitemap includes a new region (no live job today)',
    regionInSitemap && jobInSitemap,
    liveJobForSitemap ? '' : '0 live jobs',
  );
}

/* -------------------------------------------------------------------- links */

async function linkChecks() {
  const seen = new Set(['/', '/bn/']);
  const bad = [];
  for (const start of ['/', '/bn/']) {
    const { body } = await get(start);
    for (const [, raw] of body.matchAll(/href="([^"#?]+)/g)) {
      if (raw.startsWith('//') || raw.startsWith('/_')) continue;
      if (raw.startsWith('http')) {
        const u = new URL(raw);
        if (u.host !== HOST) continue;
        seen.add(u.pathname);
      } else if (raw.startsWith('/')) {
        seen.add(raw);
      }
    }
  }

  const list = [...seen].slice(0, 160);
  for (let i = 0; i < list.length; i += 10) {
    const batch = list.slice(i, i + 10);
    const statuses = await Promise.all(
      batch.map(async (p) => {
        try {
          return { p, s: (await fetch(`${BASE}${p}`, { redirect: 'follow' })).status };
        } catch {
          return { p, s: 0 };
        }
      }),
    );
    for (const { p, s } of statuses) if (s !== 200) bad.push(`${p} → ${s}`);
  }

  check(`${list.length} crawled links resolve`, bad.length === 0, bad.slice(0, 8).join(', '));
}

/* ------------------------------------------------- browser render + features */

async function browserChecks(browser) {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    // Seed the stored language: without it the Bengali-default head script
    // redirects / to /bn/ mid-load and the cancelled subresources abort.
    await context.addInitScript(() => localStorage.setItem('fiwfh_lang', 'en'));
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));

    await page.goto(`${BASE}/`, { waitUntil: 'load' });
    const state = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
      noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      h1: document.querySelectorAll('h1').length,
    }));
    check(`no horizontal overflow at ${width}px`, !state.overflow);
    check(`no broken or alt-less images at ${width}px`, state.broken === 0 && state.noAlt === 0,
      `broken=${state.broken} noAlt=${state.noAlt}`);
    check(`single h1 at ${width}px`, state.h1 === 1, String(state.h1));
    check(`no console or network errors at ${width}px`, errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  }

  /* --- theme control and language filter on the live site --------------- */
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.addInitScript(() => localStorage.setItem('fiwfh_lang', 'en'));
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });

  const theme = await page.evaluate(() => ({
    active: document.documentElement.dataset.theme ?? null,
    stored: localStorage.getItem('fiwfh_theme'),
  }));
  check('the live site defaults to light for a new visitor', theme.active === 'light' && theme.stored === null, JSON.stringify(theme));
  await page.goto(`${BASE}/profile/`, { waitUntil: 'load' });
  check('live profile exposes the light/dark control', (await page.locator('[data-theme-option]').count()) === 2);

  await page.goto(`${BASE}/jobs/?language=ja`, { waitUntil: 'load' });
  const filter = await page.evaluate(() => ({
    hasSelect: Boolean(document.getElementById('f-language')),
    value: document.getElementById('f-language')?.value ?? null,
    cardLangs: [...document.querySelectorAll('[data-job-card]:not([hidden])')].map(
      (e) => e.dataset.languages ?? '',
    ),
    chip: document.querySelector('[data-language-chip-text]')?.textContent?.trim() ?? null,
  }));
  check(
    'job-language filter is deployed and every shown job really requires Japanese',
    filter.hasSelect && filter.value === 'ja' &&
      (filter.chip === 'Japanese' || filter.chip === 'জাপানি') &&
      filter.cardLangs.every((l) => l.split(',').includes('ja')),
    JSON.stringify(filter),
  );

  // Owner redesign (2026-12-16): the header carries a 🌐 language pill whose
  // menu offers বাংলা (✓ when current) and English; the full language drawer
  // (site languages plus every job language and its flags) opens from the
  // footer. A fresh visitor lands on the Bengali default page.
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const headerPill = await page.evaluate(() => {
    const pill = document.querySelector('.lang-pill');
    const items = [...pill.querySelectorAll('[data-lang-switch]')].map((el) => ({
      code: el.dataset.langSwitch,
      text: (el.textContent ?? '').trim(),
      current: el.getAttribute('aria-current'),
      href: el.getAttribute('href'),
    }));
    return { pillText: pill?.querySelector('.lang-pill-btn')?.textContent?.replace(/\s+/g, ' ').trim() ?? '', items };
  });
  check(
    'the header language pill offers বাংলা / English with the current one marked',
    /^🌐(বাং|EN)▾$/.test(headerPill.pillText) &&
      headerPill.items.length === 2 &&
      headerPill.items.some((i) => i.code === 'bn' && i.text.includes('বাংলা') && i.href === '/bn/') &&
      headerPill.items.some((i) => i.code === 'en' && i.text.includes('English') && i.href === '/') &&
      headerPill.items.filter((i) => i.current === 'true').length === 1,
    JSON.stringify(headerPill),
  );

  await page.click('[data-lang-menu-open]');
  const menu = await page
    .waitForSelector('[data-lang-menu]:not([hidden])', { timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  const modes = await page.$$eval('[data-lang-option]', (els) =>
    els.map((el) => `${el.dataset.langOption}=${el.getAttribute('href')}`),
  );
  const jobLanguages = await page.$$eval('[data-lang-job]', (els) => els.length);
  const flagMarks = await page.$$eval(
    '[data-lang-job] .lang-flags img, [data-lang-job] .lang-flags-none',
    (els) => els.length,
  );
  check(
    `the language menu opens with both languages, ${LANGUAGES.length} job languages and flags`,
    menu &&
      modes.length === 2 &&
      modes.join(' ') === 'en=/ bn=/bn/' &&
      jobLanguages === LANGUAGES.length &&
      flagMarks >= LANGUAGES.length,
    `open=${menu} modes=${modes.join(' ')} languages=${jobLanguages}/${LANGUAGES.length} flags=${flagMarks}`,
  );
  await page.keyboard.press('Escape');

  await context.close();
}

/* -------------------------------------------------------------------- main */

const browser = await chromium.launch();
try {
  await surfaceChecks();
  await redirectChecks();
  await metadataChecks();
  await headerChecks();
  await indexingChecks();
  await linkChecks();
  await browserChecks(browser);
} finally {
  await browser.close();
}

console.log(`Live audit of ${BASE}\n`);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} live checks passed.`);
if (failed.length) process.exitCode = 1;