/**
 * Career matching: requirement-by-requirement comparison between a
 * visitor's self-description and published jobs' stated requirements.
 * The module must never produce an eligibility verdict or a guarantee —
 * these tests pin the honest wording as well as the matching logic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  CAREER_MATCH_DISCLAIMER,
  evaluateJob,
  experienceLevelFromYears,
  normalizeSkillKeywords,
  rankCareerMatches,
} from '../src/lib/career-matching.ts';

const job = (overrides = {}) => ({
  id: 'job-1',
  title: 'Welder', employer: 'Example Co',
  countryId: 'malaysia', countryName: 'Malaysia',
  sector: 'welding', qualificationLevel: 'secondary', experienceLevel: 'mid',
  languages: [{ code: 'en', level: 'conversational' }],
  skills: ['welding', 'fabrication'],
  deadline: '2027-01-31',
  ...overrides,
});

const profile = (overrides = {}) => ({
  qualificationLevel: 'degree',
  yearsExperience: 3,
  languages: [{ code: 'en', level: 'fluent' }],
  skillKeywords: ['welding'],
  preferredCountries: ['malaysia'],
  ...overrides,
});

test('a job whose stated requirements all line up is a strong match', () => {
  const ev = evaluateJob(job(), profile());
  assert.equal(ev.strong, true);
  assert.equal(ev.education, 'aligned');
  assert.equal(ev.experience, 'aligned');
  assert.deepEqual(ev.missingLanguages, []);
  assert.deepEqual(ev.matchedSkills, ['welding']);
});

test('below-level education or experience is a gap, not a silent pass', () => {
  const ev = evaluateJob(job(), profile({ qualificationLevel: 'none', yearsExperience: 0 }));
  assert.equal(ev.education, 'below');
  assert.equal(ev.experience, 'below');
  assert.equal(ev.strong, false);
  assert.ok(ev.gapDims >= 2);
});

test('missing or weaker languages are reported by code', () => {
  const missing = evaluateJob(job(), profile({ languages: [] }));
  assert.deepEqual(missing.missingLanguages, ['en']);
  assert.equal(missing.strong, false);
  const weaker = evaluateJob(
    job({ languages: [{ code: 'en', level: 'fluent' }] }),
    profile({ languages: [{ code: 'en', level: 'basic' }] }),
  );
  assert.deepEqual(weaker.weakerLanguages, ['en']);
});

test('a requirement the job does not state is never invented as a gap', () => {
  const unstated = job({ qualificationLevel: null, experienceLevel: null, languages: [] });
  const ev = evaluateJob(unstated, profile({ qualificationLevel: 'none', yearsExperience: 0, languages: [] }));
  assert.equal(ev.education, 'not-stated');
  assert.equal(ev.experience, 'not-stated');
  assert.equal(ev.statedDims, 0);
  // No stated dimension means it cannot be a "strong" claim either.
  assert.equal(ev.strong, false);
});

test('country preference is a gap dimension; empty preference follows all', () => {
  const elsewhere = evaluateJob(job({ countryId: 'canada' }), profile());
  assert.equal(elsewhere.countryAligned, false);
  assert.equal(elsewhere.strong, false);
  const anywhere = evaluateJob(job({ countryId: 'canada' }), profile({ preferredCountries: [] }));
  assert.equal(anywhere.countryAligned, true);
});

test('experience thresholds map years onto the jobs scale', () => {
  assert.equal(experienceLevelFromYears(0), 'entry');
  assert.equal(experienceLevelFromYears(1), 'entry');
  assert.equal(experienceLevelFromYears(2), 'mid');
  assert.equal(experienceLevelFromYears(4), 'mid');
  assert.equal(experienceLevelFromYears(5), 'senior');
  assert.equal(experienceLevelFromYears(Number.NaN), 'entry');
});

test('skill keywords are normalised, deduped and capped', () => {
  assert.deepEqual(normalizeSkillKeywords(' Welding, welding; রাজমিস্ত্রি, , x '), ['welding', 'রাজমিস্ত্রি']);
  assert.deepEqual(normalizeSkillKeywords(''), []);
});

test('ranking puts strong matches first and partials by fewest gaps', () => {
  const jobs = [
    job({ id: 'weak-edu', qualificationLevel: 'degree' }),
    job({ id: 'strong-1' }),
    job({ id: 'lang-gap', languages: [{ code: 'ar', level: 'basic' }] }),
  ];
  // secondary + 3 years (mid) + fluent English: strong-1 lines up fully;
  // weak-edu misses education, lang-gap misses a language.
  const result = rankCareerMatches(jobs, profile({ qualificationLevel: 'secondary' }), 'en');
  assert.deepEqual(result.strong.map((e) => e.job.id), ['strong-1']);
  assert.deepEqual(result.partial.map((e) => e.job.id).sort(), ['lang-gap', 'weak-edu']);
  assert.ok(result.partial[0].gapDims <= result.partial[1].gapDims);
});

test('advice is aggregate-only and carries no guarantee language', () => {
  const jobs = [
    job({ id: 'a', qualificationLevel: 'degree', languages: [{ code: 'ja', level: 'basic' }] }),
    job({ id: 'b', qualificationLevel: 'degree', languages: [{ code: 'ja', level: 'basic' }] }),
    job({ id: 'c', qualificationLevel: 'degree', languages: [{ code: 'ko', level: 'basic' }] }),
    job({ id: 'd', qualificationLevel: 'degree', languages: [{ code: 'ko', level: 'basic' }] }),
  ];
  const bnProfile = profile({ qualificationLevel: 'secondary', languages: [], preferredCountries: ['malaysia'] });
  for (const lang of ['bn', 'en']) {
    const result = rankCareerMatches(jobs, bnProfile, lang);
    const texts = result.advice.map((a) => a.text).join(' ');
    assert.ok(!/eligible|guarantee/i.test(texts), `${lang} advice must not promise eligibility: ${texts}`);
    assert.ok(!texts.includes('গ্যারান্টি'), `${lang} advice must not mention guarantees`);
    assert.ok(texts.length > 0, `${lang} advice should exist for this pool`);
  }
  const empty = rankCareerMatches([], bnProfile, 'bn');
  assert.deepEqual(empty.advice, []);
});

test('disclaimer negates guarantees in both languages', () => {
  assert.match(CAREER_MATCH_DISCLAIMER.bn, /গ্যারান্টি নয়/);
  assert.match(CAREER_MATCH_DISCLAIMER.en, /not a guarantee/);
});
