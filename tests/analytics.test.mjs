/** Static guard rails for the single GA4 integration. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');
const ID = 'G-MH119HFP8F';

test('the measurement ID is configured once in the central site config', () => {
  const site = read('src/data/site.ts');
  assert.match(site, new RegExp(`ga4MeasurementId: env\\.PUBLIC_GA4_MEASUREMENT_ID \\?\\? '${ID}'`));
  const component = read('src/components/Analytics.astro');
  assert.match(component, /SITE\.ga4MeasurementId/);
  assert.equal((component.match(/googletagmanager\.com\/gtag\/js/g) ?? []).length, 1);
});

test('the GA4 component is included once by the shared layout', () => {
  const layout = read('src/layouts/MainLayout.astro');
  assert.equal((layout.match(/<Analytics path=\{path\} \/>/g) ?? []).length, 1);
  const component = read('src/components/Analytics.astro');
  assert.match(component, /gtag\('config'/);
  assert.match(component, /storage: 'none'/);
  assert.match(component, /allow_google_signals: false/);
  assert.match(component, /allow_ad_personalization_signals: false/);
  // No fabricated custom events, conversions or identity linkage.
  assert.equal(/gtag\('event'/.test(component), false);
  assert.equal(/set_user_id|userId|user_id|user_properties/.test(component), false);
});

test('private account pages are excluded from analytics', () => {
  const component = read('src/components/Analytics.astro');
  const privateLine = component.split(/\r?\n/).find((line) => line.includes('PRIVATE_PATH ='));
  assert.ok(privateLine, 'PRIVATE_PATH must be declared');
  for (const path of [
    'profile', 'dashboard', 'saved-jobs', 'favorites',
    'preferences', 'alerts', 'career-readiness',
  ]) {
    assert.ok(privateLine.includes(path), `missing private path ${path}`);
  }
  assert.match(component, /!IS_PREVIEW/);
});

test('both deployment header configs allow the GA4 origins', () => {
  const vercel = JSON.parse(read('vercel.json'));
  const csp = vercel.headers.find((h) => h.source === '/(.*)').headers
    .find((h) => h.key === 'Content-Security-Policy').value;
  for (const origin of [
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://*.google-analytics.com',
    'https://analytics.google.com',
  ]) {
    assert.ok(csp.includes(origin), `Vercel CSP missing ${origin}`);
  }
  const imgSrc = csp.match(/img-src[^;]*/)?.[0] ?? '';
  assert.match(imgSrc, /googletagmanager\.com/, 'GA4 image requests need the tag host in img-src');
  const cf = read('public/_headers');
  for (const origin of ['https://www.googletagmanager.com', 'https://www.google-analytics.com']) {
    assert.ok(cf.includes(origin), `Cloudflare headers missing ${origin}`);
  }
  assert.match(cf.match(/img-src[^\n]*/)?.[0] ?? '', /googletagmanager\.com/);
});

test('privacy policy discloses GA4 and no longer claims no tracking scripts', () => {
  const pages = read('src/data/pages.ts');
  assert.match(pages, new RegExp(ID));
  assert.match(pages, /Google Analytics 4/i);
  assert.equal(/There are currently no third-party advertising or tracking scripts/i.test(pages), false);
  assert.equal(/কোনো তৃতীয় পক্ষের বিজ্ঞাপন বা ট্র্যাকিং স্ক্রিপ্ট নেই/i.test(pages), false);
});

test('the environment example documents the public measurement ID', () => {
  const env = read('.env.example');
  const line = env.split(/\r?\n/).find((l) => l.startsWith('PUBLIC_GA4_MEASUREMENT_ID='));
  assert.ok(line);
  assert.equal(line.split('=')[1].trim(), ID);
});
