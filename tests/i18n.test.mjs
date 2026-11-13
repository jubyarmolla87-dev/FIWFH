import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';

import {
  t,
  UI_KEYS,
  countLabel,
  daysLeftLabel,
  readingTimeLabel,
  jobTypeLabel,
} from '../src/i18n/ui.ts';
import { SECTORS } from '../src/data/sectors.ts';
import { REGIONS } from '../src/data/regions.ts';
import { COUNTRIES } from '../src/data/countries.ts';
import {
  PHOTOS,
  photoSrc,
  photoSrcset,
  sectorPhoto,
  regionPhoto,
  guideArt,
  flagSrc,
} from '../src/data/images.ts';

const BENGALI = /[\u0980-\u09FF]/;
const ROOT = path.resolve(import.meta.dirname, '..');

/* ------------------------------------------------------------------ counts */

test('English job counts use the singular for exactly one job', () => {
  assert.equal(countLabel('en', 0, 'job'), '0 jobs');
  assert.equal(countLabel('en', 1, 'job'), '1 job');
  assert.equal(countLabel('en', 2, 'job'), '2 jobs');
});

test('English country and sector counts are pluralised correctly', () => {
  assert.equal(countLabel('en', 1, 'country'), '1 country');
  assert.equal(countLabel('en', 3, 'country'), '3 countries');
  assert.equal(countLabel('en', 1, 'sector'), '1 sector');
  assert.equal(countLabel('en', 5, 'sector'), '5 sectors');
  assert.equal(countLabel('en', 1, 'guide'), '1 guide');
});

test('Bengali counts never use an English plural', () => {
  for (const kind of ['job', 'country', 'sector', 'guide', 'region']) {
    for (const n of [0, 1, 2, 10]) {
      const label = countLabel('bn', n, kind);
      assert.ok(label.startsWith(`${n}টি `), `${kind}/${n} → ${label}`);
      assert.ok(!/jobs?|countries|sectors|guides|regions/.test(label), label);
    }
  }
});

test('days-left never says "1 days left"', () => {
  assert.equal(daysLeftLabel('en', 1), '1 day left');
  assert.equal(daysLeftLabel('en', 0), '0 days left');
  assert.equal(daysLeftLabel('en', 9), '9 days left');
  assert.equal(daysLeftLabel('bn', 9), '9 দিন বাকি');
});

test('reading time is at least one minute', () => {
  assert.match(readingTimeLabel('en', 5), /^1 min read$/);
  assert.match(readingTimeLabel('bn', 5), /^1 মিনিট পড়া$/);
  assert.match(readingTimeLabel('en', 900), /^5 min read$/);
});

/* -------------------------------------------------------------- dictionary */

test('every English interface string is free of Bengali characters', () => {
  const offenders = UI_KEYS.filter((key) => BENGALI.test(t('en', key)));
  assert.deepEqual(offenders, [], `untranslated keys: ${offenders.join(', ')}`);
});

test('every interface string is non-empty in all three modes', () => {
  for (const key of UI_KEYS) {
    for (const lang of ['mixed', 'bn', 'en']) {
      assert.ok(t(lang, key).trim().length > 0, `${key} is empty in ${lang}`);
    }
  }
});

test('unknown job types fall back to the raw id, never a guessed label', () => {
  assert.equal(jobTypeLabel('en', 'full-time'), 'Full time');
  assert.equal(jobTypeLabel('en', 'internship'), 'internship');
});

/* ------------------------------------------------------------------ images */

test('every sector has a photograph and every region is explicit about one', () => {
  for (const sector of SECTORS) {
    const photo = sectorPhoto(sector.id);
    assert.ok(photo && photo.id, `sector ${sector.id} has no photo`);
    assert.ok(photo.group === 'sectors', `${sector.id} → ${photo.group}`);
  }
  /* The four regions added in v1.8.0 have no licence-clear photograph yet and
     render a plain panel instead. That gap is deliberate and pinned here, so a
     future region cannot quietly borrow another region's picture. */
  const withoutPhoto = new Set(['north-america', 'oceania', 'africa', 'latin-america']);
  for (const region of REGIONS) {
    const photo = regionPhoto(region.id);
    if (withoutPhoto.has(region.id)) {
      assert.equal(photo, undefined, `${region.id} should not have a photo yet`);
      continue;
    }
    assert.ok(photo && photo.group === 'regions', region.id);
  }
});

test('every referenced image file exists on disk', () => {
  const missing = [];

  for (const photo of Object.values(PHOTOS)) {
    const fallback = photoSrc(photo);
    if (!existsSync(path.join(ROOT, 'public', fallback))) missing.push(fallback);
    for (const entry of photoSrcset(photo).split(', ')) {
      const url = entry.split(' ')[0];
      if (!existsSync(path.join(ROOT, 'public', url))) missing.push(url);
    }
  }

  for (const sector of SECTORS) {
    const src = photoSrc(sectorPhoto(sector.id));
    if (!existsSync(path.join(ROOT, 'public', src))) missing.push(src);
  }

  for (const code of COUNTRIES.map((c) => c.code)) {
    const src = flagSrc(code);
    if (!existsSync(path.join(ROOT, 'public', src))) missing.push(src);
  }

  assert.deepEqual(missing, []);
});

test('every guide has an illustration', () => {
  const slugs = [
    '01-official-cost-check',
    '02-bmet-registration',
    '03-agency-licence-check',
    '04-scam-signs',
    '05-visa-types',
    '06-documents-checklist',
    '07-ad-verification-checklist',
    '08-legal-pathways',
    '09-predeparture-process',
    '10-if-cheated',
  ];
  for (const slug of slugs) {
    const src = guideArt(slug);
    assert.ok(existsSync(path.join(ROOT, 'public', src)), `missing art for ${slug}`);
  }
});

test('every photograph has alt text in both languages', () => {
  for (const [id, photo] of Object.entries(PHOTOS)) {
    assert.ok(photo.alt.bn.trim().length > 12, `${id} has no Bengali alt`);
    assert.ok(photo.alt.en.trim().length > 12, `${id} has no English alt`);
    assert.ok(!BENGALI.test(photo.alt.en), `${id} English alt contains Bengali`);
  }
});
