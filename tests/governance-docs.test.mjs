/**
 * Guards for the Batch 13 governance documents.
 *
 * These tests do not test the site. They stop the read-only proposals from
 * drifting into claims: a triage doc that says an upgrade happened, an
 * automation proposal that reads like an activation, a final report that
 * declares the project complete while owner items are open.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

test('dependency triage records every vulnerable package without applying a fix', () => {
  const doc = read('docs/project-execution/DEPENDENCY_TRIAGE.md');
  for (const name of [
    'astro',
    'cross-spawn',
    '@firebase/firestore',
    '@grpc/grpc-js',
    'firebase',
    'sharp',
    'zod',
    'esbuild',
    'firebase-tools',
    '@opentelemetry/core',
    'uuid',
    'glob',
  ]) {
    assert.ok(doc.includes(`\`${name}\``), `missing package: ${name}`);
  }
  assert.match(doc, /no upgrade applied/i);
  assert.match(doc, /owner approval/i);
  assert.match(doc, /downgrade/i); // npm's suggestions are marked as rejected
});

test('the dependency versions in package.json were not changed by the triage', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.dependencies.astro ?? pkg.devDependencies.astro, /^\^5\./);
  assert.match(pkg.dependencies.firebase, /^\^13\./);
  assert.match(pkg.devDependencies.sharp, /^\^0\.34\./);
  assert.match(pkg.devDependencies['firebase-tools'], /^15\./);
});

test('the automation proposal is explicitly inactive', () => {
  const doc = read('docs/project-execution/AUTOMATION_ARCHITECTURE_PROPOSAL.md');
  assert.match(doc, /PROPOSAL ONLY/);
  assert.match(doc, /nothing activated/i);
  assert.match(doc, /no job record was written/i);
  assert.match(doc, /humanApproved/);
  assert.match(doc, /lastVerifiedAt/);
  assert.match(doc, /pending-closure/);
  assert.match(doc, /never\s+\*{0,2}writes to `src\/content\/jobs\/`/i);
  assert.match(doc, /no auto-merge/i);
});

test('the final report keeps the project open while owner items remain', () => {
  const doc = read('docs/project-execution/FINAL_COMPLETION_STATUS_REPORT.md');
  assert.match(doc, /not complete/i);
  assert.match(doc, /NOT VERIFIED/);
  assert.match(doc, /NEEDS THE OWNER/);
  assert.match(doc, /DEFERRED/);
  assert.match(doc, /not a claim of security certification/i);
  // No unnegated certification claim anywhere in the document.
  const flat = doc.replace(/\s+/g, ' ');
  for (const m of flat.matchAll(/certified|WCAG compliant/gi)) {
    const before = flat.slice(Math.max(0, m.index - 120), m.index);
    assert.match(before, /not|never|no\b/i, `unnegated claim near: ${before}`);
  }
});
