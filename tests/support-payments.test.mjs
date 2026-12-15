/**
 * Support page payment panel: owner-supplied voluntary-support numbers with
 * copy buttons, and the "coming soon" placeholder gone. The disclaimer that
 * this is maintenance support — not a job fee, no guarantee — must stay
 * attached to the numbers in both languages.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const view = readFileSync('src/views/Support.astro', 'utf8');
const ui = readFileSync('src/i18n/ui.ts', 'utf8');

test('both owner payment numbers are listed with copy buttons', () => {
  assert.ok(view.includes("number: '01995533516'"), 'bKash number missing');
  assert.ok(view.includes("number: '01942320952'"), 'Nagad number missing');
  assert.match(view, /bKash/);
  assert.match(view, /Nagad/);
  assert.match(view, /data-copy-number=\{m\.number\}/);
  assert.match(view, /navigator\.clipboard\.writeText/);
  assert.match(view, /data-copy-status/);
});

test('the coming-soon placeholder is gone', () => {
  assert.ok(!view.includes('শীঘ্রই আসছে'), 'Bengali coming-soon box must be removed');
  assert.ok(!view.includes('Coming soon'), 'English coming-soon box must be removed');
  assert.ok(!view.includes('sup-pay-empty'), 'empty placeholder styles/markup must be removed');
});

test('the voluntary-support disclaimer is explicit in both languages', () => {
  assert.match(ui, /'support\.payNote': \[[\s\S]*?স্বেচ্ছায় website maintenance support/);
  assert.match(ui, /চাকরি পাওয়ার জন্য কোনো টাকা নয়, কোনো guarantee নেই/);
  assert.match(ui, /'support\.payNote': \[[\s\S]*?voluntary support for website maintenance/);
  assert.match(ui, /not a fee for a job and comes with no guarantee/);
  assert.match(view, /support\.payNote/);
});

test('copy and copied labels exist in both languages', () => {
  for (const key of ['support.copyNumber', 'support.copied', 'support.numberCopied']) {
    assert.ok(ui.includes(`'${key}': [`), `${key} missing from ui.ts`);
  }
  assert.match(view, /support\.copyNumber/);
  assert.match(view, /support\.copied/);
});
