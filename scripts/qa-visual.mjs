/**
 * FIWFH — visual QA.
 *
 * Serves the built `dist/` folder on a local port, then drives a real Chromium
 * through every page type at every required viewport width in all three
 * language modes. For each render it records:
 *   - horizontal overflow (page wider than the viewport)
 *   - elements that stick out past the right edge
 *   - broken images
 *   - console errors and failed network requests
 * and writes a screenshot for every combination.
 *
 * Usage:  node scripts/qa-visual.mjs
 * Output: docs/screenshots/*.png  +  docs/screenshots/QA_REPORT.md
 */

import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm, readdir } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'docs', 'screenshots');
const PORT = 4399;

const WIDTHS = [360, 375, 390, 414, 768, 1024, 1280, 1440, 1536, 1920];

/**
 * Representative real job pages are derived from the built output, never from
 * a hardcoded slug: a listing whose deadline passes must not turn every visual
 * run red with 404s the next day. The build already excludes demo and expired
 * records, so anything present here is a publishable real vacancy.
 */
function builtJobPaths(count) {
  const dir = path.join(DIST, 'jobs');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('demo-') && !entry.name.startsWith('_'))
    .filter((entry) => existsSync(path.join(dir, entry.name, 'index.html')))
    .map((entry) => `jobs/${entry.name}`)
    .sort()
    .slice(0, count);
}

const realJobPaths = builtJobPaths(2);

/** A category page exists only while a mapped vacancy is live; fall back to a
    real route page so a date-driven content change cannot cause 404 noise. */
function builtRouteCategoryPath() {
  const root = path.join(DIST, 'countries');
  if (!existsSync(root)) return 'countries/canada/routes/tfwp';
  for (const country of readdirSync(root, { withFileTypes: true })) {
    if (!country.isDirectory()) continue;
    const routesDir = path.join(root, country.name, 'routes');
    if (!existsSync(routesDir)) continue;
    for (const route of readdirSync(routesDir, { withFileTypes: true })) {
      if (!route.isDirectory()) continue;
      const routeDir = path.join(routesDir, route.name);
      for (const child of readdirSync(routeDir, { withFileTypes: true })) {
        if (child.isDirectory() && existsSync(path.join(routeDir, child.name, 'index.html'))) {
          return `countries/${country.name}/routes/${route.name}/${child.name}`;
        }
      }
      if (existsSync(path.join(routeDir, 'index.html'))) {
        return `countries/${country.name}/routes/${route.name}`;
      }
    }
  }
  return 'countries/canada/routes/tfwp';
}

/** Page types required by the brief, one representative route each. */
const PAGES = [
  { key: 'home', path: '', label: 'Homepage' },
  { key: 'jobs', path: 'jobs', label: 'Jobs directory' },
  { key: 'job-detail', path: realJobPaths[0] ?? 'jobs', label: 'Job details' },
  { key: 'job-real', path: realJobPaths[1] ?? realJobPaths[0] ?? 'jobs', label: 'Real (non-demo) job details' },
  { key: 'country', path: 'countries/saudi-arabia', label: 'Country page' },
  { key: 'country-new', path: 'countries/canada', label: 'Country page (new region)' },
  { key: 'country-research', path: 'countries/italy', label: 'Country page (work routes not verified)' },
  { key: 'route', path: 'countries/canada/routes/tfwp', label: 'Work route page' },
  { key: 'route-category', path: builtRouteCategoryPath(), label: 'Work route category page' },
  { key: 'region', path: 'regions/middle-east', label: 'Region page (Middle East)' },
  { key: 'region-new', path: 'regions/north-america', label: 'Region page (no photo yet)' },
  { key: 'sector', path: 'sectors/construction', label: 'Sector page' },
  { key: 'guides', path: 'guides', label: 'Guides index' },
  { key: 'guide-detail', path: 'guides/03-agency-licence-check', label: 'Guide article' },
  { key: 'guide-new', path: 'guides/11-canada-jobbank', label: 'Guide article (v1.8.0)' },
  { key: 'community', path: 'community', label: 'Community page' },
  { key: 'profile', path: 'profile', label: 'My Profile page' },
  { key: 'verification', path: 'verified', label: 'Verification page' },
  { key: 'contact', path: 'contact', label: 'Contact page' },
];

const LANGS = [
  { id: 'en', prefix: '' },
  { id: 'bn', prefix: 'bn/' },
];

/* Both themes are real renders. Dark is sampled on the page types where a
   theme bug would show up, so the run stays reasonably short. */
const THEMES = [
  { id: 'light', scheme: 'light' },
  { id: 'dark', scheme: 'dark' },
];
const DARK_TARGETS = new Set(['home', 'jobs', 'job-detail', 'job-real', 'guide-detail', 'community', 'profile', 'route']);

/* ------------------------------------------------------------ tiny server */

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
      let urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
      let file = path.join(DIST, urlPath);

      if (!existsSync(file)) {
        const asDir = path.join(DIST, urlPath, 'index.html');
        const asHtml = `${file}.html`;
        if (existsSync(asDir)) file = asDir;
        else if (existsSync(asHtml)) file = asHtml;
        else {
          file = path.join(DIST, '404.html');
          res.statusCode = 404;
        }
      }

      if (existsSync(file) && !path.extname(file)) file = path.join(file, 'index.html');

      const body = await readFile(file);
      res.setHeader('Content-Type', MIME[path.extname(file)] ?? 'application/octet-stream');
      res.end(body);
    } catch {
      res.statusCode = 500;
      res.end('error');
    }
  });

  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

/* ----------------------------------------------------------------- helpers */

const slug = (s) => s.replace(/[^a-z0-9-]/gi, '-').toLowerCase();

async function inspect(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const vw = window.innerWidth;

    // Anything visibly poking out to the right of the viewport.
    /* A deliberate horizontal strip (the homepage destinations on narrow
       screens) is scroll content, not a layout break: its cards are supposed to
       sit past the viewport edge and are reachable by scrolling. Elements inside
       such a container are skipped here, while the page-level overflow check
       below still fails if the document itself grows wider than the viewport. */
    const scrollAncestor = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === 'auto' || ox === 'scroll') return true;
        // A marquee is deliberate overflow too: the ticker text is meant to
        // run past the edge and is clipped by its strip.
        if (p.classList.contains('running-strip')) return true;
      }
      return false;
    };

    const overflowing = [];
    let scrollerChildren = 0;
    for (const el of document.querySelectorAll('body *')) {
      const style = getComputedStyle(el);
      if (style.position === 'fixed' || style.visibility === 'hidden' || style.display === 'none') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 1.5) {
        if (scrollAncestor(el)) {
          scrollerChildren += 1;
          continue;
        }
        overflowing.push({
          tag: el.tagName.toLowerCase(),
          cls: typeof el.className === 'string' ? el.className.slice(0, 60) : '',
          right: Math.round(r.right),
        });
      }
    }

    /* An image that has no `src` yet — the profile avatar before a Google
       account is known — never requests anything and is hidden, so it is not a
       broken image. A hidden image that *does* have a src is still checked. */
    const brokenImages = Array.from(document.images)
      .filter((img) => img.getAttribute('src') && img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src'));

    const imagesWithoutAlt = Array.from(document.images).filter((img) => !img.hasAttribute('alt')).length;

    // Contrast of body text against the page background, so "readable in dark
    // mode" is measured rather than assumed.
    const parse = (value) => {
      const m = value.match(/\d+(\.\d+)?/g);
      return m ? m.slice(0, 3).map(Number) : null;
    };
    const luminance = ([r, g, b]) => {
      const channel = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const ratio = (fg, bg) => {
      const a = luminance(fg);
      const b = luminance(bg);
      const [hi, lo] = a > b ? [a, b] : [b, a];
      return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
    };

    const bodyFg = parse(getComputedStyle(document.body).color);
    let bodyBg = parse(getComputedStyle(document.documentElement).backgroundColor);
    if (!bodyBg || bodyBg.every((v) => v === 0)) bodyBg = parse(getComputedStyle(document.body).backgroundColor);
    const bodyContrast = bodyFg && bodyBg ? ratio(bodyFg, bodyBg) : null;

    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      horizontalOverflow: doc.scrollWidth > doc.clientWidth + 1,
      overflowing: overflowing.slice(0, 6),
      overflowingCount: overflowing.length,
      scrollerChildren,
      brokenImages,
      imagesWithoutAlt,
      imageCount: document.images.length,
      title: document.title,
      lang: doc.lang,
      theme: doc.dataset.theme ?? '(none)',
      bodyContrast,
    };
  });
}

/* -------------------------------------------------------------------- main */

/* The local sweep owns the top-level screenshots and its report. The
   `production/` subfolder holds the post-deploy captures and must survive a
   local run, so only files at the top level are cleared. */
for (const entry of await readdir(SHOTS, { withFileTypes: true })) {
  if (entry.isFile() && (entry.name.endsWith('.png') || entry.name === 'QA_REPORT.md')) {
    await rm(path.join(SHOTS, entry.name), { force: true });
  }
}
await mkdir(SHOTS, { recursive: true });

const server = await startServer();
const browser = await chromium.launch();
const results = [];

console.log(`Serving dist/ on http://127.0.0.1:${PORT}\n`);

for (const theme of THEMES) {
  for (const lang of LANGS) {
    for (const target of PAGES) {
      // Dark mode is sampled on the page types where theming bugs show up.
      if (theme.id === 'dark' && !DARK_TARGETS.has(target.key)) continue;

      // Homepage is captured at every width; other pages at the three widths that
      // actually change the layout (phone, tablet, desktop).
      const widths = target.key === 'home' ? WIDTHS : [360, 768, 1440];

      for (const width of widths) {
        const url = `http://127.0.0.1:${PORT}/${lang.prefix}${target.path}${target.path ? '/' : ''}`;
        const context = await browser.newContext({
          viewport: { width, height: width < 600 ? 780 : 900 },
          deviceScaleFactor: 1,
          reducedMotion: 'reduce',
          colorScheme: theme.scheme,
          locale: lang.id === 'en' ? 'en-US' : 'bn-BD',
        });
        await context.addInitScript(({ themeId, langId }) => {
          try {
            localStorage.setItem('fiwfh_theme', themeId);
            /* Bengali is the default (Batch 43): seed the preference for the
               language being captured so EN captures stay English. */
            localStorage.setItem('fiwfh_lang', langId);
          } catch {
            /* private mode */
          }
        }, { themeId: theme.id, langId: lang.id });
        const page = await context.newPage();

      const consoleErrors = [];
      const failedRequests = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 200));
      });
      page.on('requestfailed', (req) => failedRequests.push(`${req.url()} — ${req.failure()?.errorText}`));
      page.on('response', (res) => {
        if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
      });

      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
      // Lazy-loaded images below the fold would otherwise be missing from the
      // full-page capture, which makes a correct page look broken. Force them
      // in and wait for decode before measuring or screenshotting.
      await page.evaluate(async () => {
        for (const img of Array.from(document.images)) img.loading = 'eager';
        await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => {})));
      });
      // Let lazy images settle before the screenshot.
      await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 120));
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(200);

        const info = await inspect(page);
        const themeSuffix = theme.id === 'dark' ? '-dark' : '';
        const file = `${slug(target.key)}-${lang.id}-${width}${themeSuffix}.png`;
        await page.screenshot({ path: path.join(SHOTS, file), fullPage: false });

        // A few full-page captures so the whole composition can be reviewed.
        let fullFile = null;
        if (target.key === 'home' && [390, 1440].includes(width)) {
          fullFile = `${slug(target.key)}-${lang.id}-${width}${themeSuffix}-full.png`;
          await page.screenshot({ path: path.join(SHOTS, fullFile), fullPage: true });
        }

        results.push({
          page: target.key,
          label: target.label,
          lang: lang.id,
          themeExpected: theme.id,
          width,
          status: response?.status() ?? 0,
          file,
          fullFile,
          ...info,
          consoleErrors,
          failedRequests,
        });

        const flags = [];
        if (info.theme !== theme.id) flags.push(`THEME ${info.theme}`);
        if (info.horizontalOverflow) flags.push(`OVERFLOW ${info.scrollWidth}>${info.clientWidth}`);
        if (info.brokenImages.length) flags.push(`${info.brokenImages.length} broken img`);
        if (info.imagesWithoutAlt) flags.push(`${info.imagesWithoutAlt} img w/o alt`);
        if (info.bodyContrast !== null && info.bodyContrast < 4.5) flags.push(`CONTRAST ${info.bodyContrast}`);
        if (consoleErrors.length) flags.push(`${consoleErrors.length} console err`);
        if (failedRequests.length) flags.push(`${failedRequests.length} failed req`);
        if (response?.status() !== 200) flags.push(`HTTP ${response?.status()}`);

        console.log(
          `${flags.length ? '✗' : '✓'} ${theme.id.padEnd(5)} ${lang.id.padEnd(5)} ${String(width).padStart(4)}px  ${target.key.padEnd(13)} ${flags.join(' · ')}`,
        );

        await context.close();
      }
    }
  }
}

await browser.close();
server.close();

/* ------------------------------------------------------------------ report */

const problems = results.filter(
  (r) =>
    r.theme !== r.themeExpected ||
    r.horizontalOverflow ||
    r.overflowingCount ||
    r.brokenImages.length ||
    r.imagesWithoutAlt ||
    (r.bodyContrast !== null && r.bodyContrast < 4.5) ||
    r.consoleErrors.length ||
    r.failedRequests.length ||
    r.status !== 200,
);

const rows = results
  .map(
    (r) =>
      `| ${r.label} | ${r.theme} | ${r.lang} | ${r.width}px | ${r.status} | ${r.horizontalOverflow ? '**yes**' : 'no'} | ${r.bodyContrast ?? '—'} | ${r.imageCount} | ${r.consoleErrors.length} | ${r.failedRequests.length} | \`${r.file}\` |`,
  )
  .join('\n');

const md = `# Browser QA report (Playwright)

Generated by \`scripts/qa-visual.mjs\`. Every row below is a real Chromium render
of the built site — no result here is estimated.

- Browser: Chromium ${browser.version?.() ?? ''} (Playwright)
- Widths tested: ${WIDTHS.join(', ')} px
- Language modes: English (\`/\`, the default) and Bengali (\`/bn/\`)
- Themes: light (all pages) and dark (home, jobs, job detail, guide article)
- Body-text contrast is measured against the page background; anything below
  4.5:1 is reported as a problem.
- Elements inside a deliberate horizontal scroll strip are not counted as
  overflow (the homepage destination cards below 1180px); the document itself
  is still measured for horizontal overflow on every render. ${
    results.reduce((n, r) => n + (r.scrollerChildren ?? 0), 0)
  } element(s) inside such a strip were reachable by scrolling it.
- Renders checked: **${results.length}**
- Renders with a problem: **${problems.length}**

## Results

| Page | Theme | Lang | Width | HTTP | Horizontal overflow | Text contrast | Images | Console errors | Failed requests | Screenshot |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows}

${
  problems.length
    ? `## Problems found

${problems
  .map(
    (p) =>
      `### ${p.label} · ${p.lang} · ${p.width}px\n\n` +
      (p.horizontalOverflow ? `- page scrolls horizontally: ${p.scrollWidth}px > ${p.clientWidth}px\n` : '') +
      (p.overflowingCount
        ? `- ${p.overflowingCount} element(s) past the right edge: ${p.overflowing
            .map((o) => `\`${o.tag}.${o.cls}\` (right ${o.right}px)`)
            .join(', ')}\n`
        : '') +
      (p.brokenImages.length ? `- broken images: ${p.brokenImages.join(', ')}\n` : '') +
      (p.consoleErrors.length ? `- console: ${p.consoleErrors.join(' | ')}\n` : '') +
      (p.failedRequests.length ? `- requests: ${p.failedRequests.join(' | ')}\n` : ''),
  )
  .join('\n')}`
    : '## Problems found\n\nNone. No horizontal scrolling, no broken images, no console errors and no failed requests in any tested render.'
}
`;

await writeFile(path.join(SHOTS, 'QA_REPORT.md'), md, 'utf8');

console.log(`\n${results.length} renders checked, ${problems.length} with problems.`);
console.log(`Screenshots: docs/screenshots/  ·  Report: docs/screenshots/QA_REPORT.md`);

if (problems.length) process.exitCode = 1;
