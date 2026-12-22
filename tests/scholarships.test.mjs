/**
 * Scholarship registry: every entry must trace to an official programme
 * page checked on a recorded date. No third-party aggregator links, no
 * invented deadlines, bilingual copy everywhere.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SCHOLARSHIPS, getScholarship } from '../src/data/scholarships.ts';
import { COUNTRIES } from '../src/data/countries.ts';

const OFFICIAL_HOSTS = [
  'www.chevening.org',
  'www.turkiyeburslari.gov.tr',
  'stipendiumhungaricum.hu',
  'erasmus-plus.ec.europa.eu',
  'www.studyinjapan.go.jp',
  'www.campuschina.org',
  'www.studyinkorea.go.kr',
  'www.daad.de',
  'cscuk.fcdo.gov.uk',
  'oasis.dfat.gov.au',
  'bd.usembassy.gov',
  'admissions.kaust.edu.sa',
  'ambriga.esteri.it',
  'asian-university.org',
  'biasiswa.mohe.gov.my',
  'cgs.ku.edu.kw',
  'darmasiswa.kemendikdasmen.go.id',
  'edu.gov.az',
  'en.apu.ac.jp',
  'ethz.ch',
  'future.utoronto.ca',
  'hea.ie',
  'kau.edu.sa',
  'knb.kemendikbudristek.net',
  'msmt.gov.cz',
  'oead.at',
  'prosveta.gov.rs',
  'scholarships.unimelb.edu.au',
  'si.se',
  'studyindenmark.dk',
  'taiwanscholarship.moe.gov.tw',
  'web.icetex.gov.co',
  'www.adb.org',
  'www.ashoka.edu.in',
  'www.berea.edu',
  'www.campusfrance.org',
  'www.chula.ac.th',
  'www.gatescambridge.org',
  'www.hec.gov.pk',
  'www.iup.kyoto-u.ac.jp',
  'www.ku.ac.ae',
  'www.kuleuven.be',
  'www.mae.ro',
  'www.mfa.gov.bn',
  'www.otago.ac.nz',
  'www.ox.ac.uk',
  'www.qu.edu.qa',
  'www.sciencespo.fr',
  'www.squ.edu.om',
  'www.studyinnl.org',
  'www.ugc.edu.hk',
];

test('scholarship ids are unique and URL-safe', () => {
  const ids = SCHOLARSHIPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/);
  assert.equal(getScholarship(ids[0])?.id, ids[0]);
  assert.equal(getScholarship('nope'), undefined);
});

test('every apply link is an https official-programme page', () => {
  for (const s of SCHOLARSHIPS) {
    const url = new URL(s.applyUrl);
    assert.equal(url.protocol, 'https:', `${s.id} applyUrl must be https`);
    assert.ok(
      OFFICIAL_HOSTS.includes(url.hostname),
      `${s.id} host ${url.hostname} is not an approved official host`,
    );
  }
});

test('deadlines are real ISO dates or null with an explanation in both languages', () => {
  for (const s of SCHOLARSHIPS) {
    if (s.deadline !== null) {
      assert.match(s.deadline, /^\d{4}-\d{2}-\d{2}$/, `${s.id} deadline must be YYYY-MM-DD`);
      assert.ok(!Number.isNaN(Date.parse(s.deadline)), `${s.id} deadline must parse`);
    }
    assert.ok(s.deadlineNote.bn.length > 10 && s.deadlineNote.en.length > 10, `${s.id} deadlineNote needs both languages`);
  }
});

test('bilingual copy is present and checked dates are recorded', () => {
  for (const s of SCHOLARSHIPS) {
    for (const field of ['countriesLabel', 'levelsLabel', 'eligibility', 'covers']) {
      assert.ok(s[field].bn.trim().length > 0, `${s.id}.${field}.bn missing`);
      assert.ok(s[field].en.trim().length > 0, `${s.id}.${field}.en missing`);
    }
    assert.match(s.lastCheckedAt, /^\d{4}-\d{2}-\d{2}$/, `${s.id} lastCheckedAt`);
    assert.ok(s.name.trim().length > 0, `${s.id} name`);
  }
});

test('country ids exist in the registry or are explicitly multi-country', () => {
  const ids = new Set(COUNTRIES.map((c) => c.id));
  for (const s of SCHOLARSHIPS) {
    assert.ok(s.countryId === null || ids.has(s.countryId), `${s.id} unknown country ${s.countryId}`);
  }
});
