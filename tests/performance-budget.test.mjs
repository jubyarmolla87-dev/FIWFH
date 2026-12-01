/**
 * Meta-guards for the Batch 11 audit artifacts.
 *
 * These do not test the site; they keep the honesty guarantees from silently
 * disappearing. If someone deletes the budget gate, drops the "not certified"
 * wording, or removes the forbidden-claim notes, this test fails instead of the
 * documentation quietly becoming a marketing claim.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

test('the static weight budget is wired as an npm script', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts['qa:budget'], 'node scripts/performance-budget.mjs');
  assert.ok(existsSync(path.join(ROOT, 'scripts', 'performance-budget.mjs')));
});

test('the budget script defines every documented metric', () => {
  const script = read('scripts/performance-budget.mjs');
  for (const key of [
    'totalDist',
    'htmlMedian',
    'htmlMax',
    'jsTotal',
    'cssTotal',
    'imageTotal',
    'largestFile',
  ]) {
    assert.match(script, new RegExp(`${key}:\\s*\\{`), key);
  }
  assert.match(script, /process\.exit\(1\)/, 'a breach must fail the command');
});

test('the performance doc keeps the untested surfaces explicit', () => {
  const doc = read('docs/project-execution/PERFORMANCE_BUDGET.md');
  assert.match(doc, /NOT TESTED/);
  assert.match(doc, /forced-colors/i);
  assert.match(doc, /screen-reader/i);
  // Any "certified/compliant" wording must be inside an instruction not to use it.
  assert.match(doc, /do not describe the site as/i);
});

test('the security doc never claims certification', () => {
  const doc = read('docs/project-execution/SECURITY_AUDIT_2026_12.md');
  const flat = doc.replace(/\s+/g, ' ');
  assert.match(flat, /not a security certification/i);
  assert.match(flat, /unsafe-inline/);
  // Every mention of the phrase must sit inside a negation ("not", "never", "nothing").
  for (const match of flat.matchAll(/security certified/gi)) {
    const before = flat.slice(Math.max(0, match.index - 90), match.index);
    const after = flat.slice(match.index, match.index + 60);
    assert.match(
      before + after,
      /not|never|nothing|no such|do not|don't/i,
      `unnegated claim near: ${before}${after}`,
    );
  }
});

test('the rollback reference keeps the evidence-first restore rule', () => {
  const doc = read('docs/project-execution/ROLLBACK_AND_ARCHITECTURE.md');
  assert.match(doc, /evidence/i);
  assert.match(doc, /lastVerifiedAt/);
  assert.match(doc, /git revert/);
  assert.match(doc, /git reset --hard/);
  assert.match(doc, /Do \*\*not\*\* use/i);
});

test('the handoff marks its old snapshots as historical', () => {
  const doc = read('docs/project-execution/NEXT_SESSION_HANDOFF.md');
  assert.match(doc, /single source of truth/i);
  assert.match(doc, /HISTORICAL SNAPSHOT/);
  assert.match(doc, /323 pages/);
  assert.match(doc, /no longer current/i);
});

test('AGENTS.md documents the budget gate and the no-certification rule', () => {
  const doc = read('AGENTS.md');
  assert.match(doc, /npm run qa:budget/);
  assert.match(doc, /npm run qa:a11y/);
  assert.match(doc, /PERFORMANCE_BUDGET\.md/);
  assert.match(doc, /SECURITY_AUDIT_2026_12\.md/);
  assert.match(doc, /never claim security or accessibility certification/i);
});
