import { chromium } from 'playwright';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'docs', 'review', 'v1.8.0');
const targets = process.argv.slice(2);
const jobs = targets.length
  ? targets
  : [
      'http://localhost:4321/|home-1440|1440',
      'http://localhost:4321/|home-390|390',
    ];

const browser = await chromium.launch();
for (const spec of jobs) {
  const [url, name, width] = spec.split('|');
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  console.log(name, errors.length ? `ERRORS: ${errors.join(' | ')}` : 'ok');
  await page.close();
}
await browser.close();
