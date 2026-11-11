import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  addDays,
  daysBetween,
  dateInZone,
  formatDate,
  isDeadlinePassed,
  isValidDateString,
} from '../src/utils/dates.ts';

test('dateInZone formats a fixed instant in a timezone', () => {
  const instant = new Date('2026-11-11T20:30:00Z');
  assert.equal(dateInZone('Asia/Dhaka', instant), '2026-11-12');
  assert.equal(dateInZone('UTC', instant), '2026-11-11');
});

test('addDays handles month and year boundaries', () => {
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('daysBetween counts whole calendar days', () => {
  assert.equal(daysBetween('2026-11-11', '2026-11-18'), 7);
  assert.equal(daysBetween('2026-11-18', '2026-11-11'), -7);
  assert.equal(daysBetween('2026-11-11', '2026-11-11'), 0);
});

test('the deadline day itself is not expired', () => {
  const now = new Date('2026-11-11T10:00:00Z'); // 16:00 in Dhaka
  assert.equal(isDeadlinePassed('2026-11-11', 'Asia/Dhaka', now), false);
  assert.equal(isDeadlinePassed('2026-11-10', 'Asia/Dhaka', now), true);
  assert.equal(isDeadlinePassed(undefined, 'Asia/Dhaka', now), false);
});

test('isValidDateString rejects impossible dates', () => {
  assert.equal(isValidDateString('2026-02-28'), true);
  assert.equal(isValidDateString('2026-02-30'), false);
  assert.equal(isValidDateString('11-11-2026'), false);
  assert.equal(isValidDateString(''), false);
});

test('formatDate renders Bengali and English months', () => {
  assert.equal(formatDate('2026-11-11', 'bn'), '11 নভেম্বর 2026');
  assert.equal(formatDate('2026-11-11', 'en'), '11 November 2026');
  assert.equal(formatDate('2026-01-05', 'mixed'), '5 জানুয়ারি 2026');
});
