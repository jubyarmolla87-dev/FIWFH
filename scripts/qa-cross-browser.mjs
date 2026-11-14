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

const argBase = process.argv.indexOf('--base');
const BASE = argBase > -1 ? process.argv[argBase + 1] : 'http://localhost:4321';

const ROUTES = [
  ['/', 'home · en (default)'],
  ['/bn/', 'home · bn'],
  ['/jobs/', 'jobs · en'],
  ['/jobs/?language=de', 'jobs · filtered'],
  ['/bn/jobs/', 'jobs · bn'],
  ['/jobs/demo-caregiver-germany/', 'job detail'],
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

for (const [engineName, engine] of ENGINES) {
  let browser;
  try {
    browser = await engine.launch();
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

  await browser.close();
}

console.log(`\n${renders} renders checked across ${ENGINES.length} engines, ${failures} with problems.`);
process.exit(failures === 0 ? 0 : 1);
