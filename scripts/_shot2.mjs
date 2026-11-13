import { chromium } from 'playwright';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'docs', 'review', 'v1.8.0');

const browser = await chromium.launch();
const cases = [
  { url: 'http://localhost:4321/', name: 'header-1440', width: 1440, height: 760 },
  { url: 'http://localhost:4321/', name: 'header-1100', width: 1100, height: 700 },
  { url: 'http://localhost:4321/', name: 'header-390', width: 390, height: 760 },
  { url: 'http://localhost:4321/community/', name: 'community-1440', width: 1440, height: 1000 },
  { url: 'http://localhost:4321/profile/', name: 'profile-1440', width: 1440, height: 1000 },
];
for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: c.width, height: c.height } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(c.url, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(out, `${c.name}.png`) });
  console.log(c.name, errors.length ? `ERRORS: ${errors.join(' | ')}` : 'ok');
  await page.close();
}
await browser.close();
