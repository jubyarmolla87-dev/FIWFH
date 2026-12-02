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
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

/** The 9 collector entries the owner decided to keep untracked (B-02, Option A). */
const COLLECTOR_PATHS = [
  '.github/workflows/collect-jobs.yml',
  'FIWFH_MASTER_PLAN_IMPLEMENTATION_AUDIT.txt',
  'docs/JOB_COLLECTION.md',
  'scripts/collect-jobs.mjs',
  'scripts/inventory-job-sources.mjs',
  'src/data/job-sources.ts',
  'src/lib/collect/',
  'src/lib/collectors/',
  'tests/job-collection.test.mjs',
];

/**
 * True only inside a real git work tree. A clean clone produced with
 * `git archive` has no `.git`, so git-backed assertions must be skipped there
 * instead of failing the suite.
 */
function hasGitWorkTree() {
  try {
    const out = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out === 'true';
  } catch {
    return false;
  }
}

test('dependency triage records every vulnerable package and the approved remediation', () => {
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
  // Owner decision B-10 was approved and applied; the doc must record the
  // applied phases, the measured result and that the docs are not a
  // certification.
  assert.match(doc, /B-10/);
  assert.match(doc, /applied/i);
  assert.match(doc, /24 → 14/);
  assert.match(doc, /downgrade/i); // npm's suggestions are marked as rejected
  assert.match(doc, /Not claimed/);
  assert.match(doc, /security certification/);
});

test('dependency remediation never downgrades and never ships a rejected version', () => {
  const pkg = JSON.parse(read('package.json'));
  const atLeast = (actual, floor) => {
    const parse = (v) => String(v).replace(/^\^|~/, '').split('.').map(Number);
    const [aMajor, aMinor, aPatch] = parse(actual);
    const [fMajor, fMinor, fPatch] = parse(floor);
    assert.ok(
      aMajor > fMajor ||
        (aMajor === fMajor && (aMinor > fMinor || (aMinor === fMinor && aPatch >= fPatch))),
      `${actual} is below the approved floor ${floor}`,
    );
  };

  // Owner decision B-10 (2026-12-01): phases P0–P4 approved sequentially, with
  // the npm-suggested downgrades explicitly rejected.
  assert.ok(pkg.dependencies.astro, 'astro dependency is missing');
  atLeast(pkg.dependencies.astro, '7.4.13');
  atLeast(pkg.dependencies.firebase, '13.4.0');
  atLeast(pkg.devDependencies.sharp, '0.35.6');
  atLeast(pkg.devDependencies['firebase-tools'], '15.37.0');
  atLeast(pkg.overrides?.['cross-spawn'] ?? '0.0.0', '7.1.2');

  // P3: the Firestore Node transport pulled a vulnerable @grpc/grpc-js ~1.9.0.
  // No firebase release pins a fixed version yet, so the fix is a scoped
  // override. 1.13.6 is the first release above the advisory range.
  const grpcOverride = pkg.overrides?.['@firebase/firestore']?.['@grpc/grpc-js'];
  assert.ok(grpcOverride, 'the @grpc/grpc-js override for @firebase/firestore is missing');
  atLeast(grpcOverride, '1.13.6');
  assert.doesNotMatch(String(grpcOverride), /^~?1\.9\./);

  // P3 dedupe pin: firebase 13.4.0 needs @firebase/app 0.16.7, but the hoisted
  // copy was 0.16.6 and @firebase/auth then failed to build ("_setTrustedScriptSrc
  // is not exported"). Keep the pin until upstream ships a consistent tree.
  atLeast(pkg.overrides?.['@firebase/app'] ?? '0.0.0', '0.16.7');

  // P5 (Batch 21): the critical websocket-driver advisory is cleared by a
  // faye-websocket-scoped override. faye-websocket declares >=0.5.1, so 0.8.3
  // is semver-safe; 0.8.3 in turn requires websocket-extensions >=0.2.0.
  const driverOverride = pkg.overrides?.['faye-websocket']?.['websocket-driver'];
  assert.ok(driverOverride, 'the faye-websocket -> websocket-driver override is missing');
  atLeast(driverOverride, '0.8.3');

  // The two downgrade "fixes" npm suggested must never be taken.
  assert.doesNotMatch(pkg.dependencies.firebase, /9\.14\.0|^9\./);
  assert.doesNotMatch(pkg.devDependencies['firebase-tools'], /13\.11\.2|^13\./);
});

test('owner decision B-10 is recorded as applied with its measured audit result', () => {
  const triage = read('docs/project-execution/DEPENDENCY_TRIAGE.md');
  const blockers = read('docs/project-execution/BLOCKERS_AND_USER_INPUT.md');
  const audit = read('docs/project-execution/SECURITY_AUDIT_2026_12.md');

  // One record per applied phase, with the commit hash so a revert is traceable.
  for (const phase of ['P0', 'P1', 'P2', 'P3', 'P4']) {
    assert.ok(triage.includes(`### ${phase}`), `triage is missing the ${phase} record`);
  }
  for (const sha of ['59d7179', 'f5e6ae6', 'cec7567', '9937ecb']) {
    assert.ok(triage.includes(sha), `triage is missing commit ${sha}`);
  }
  assert.match(triage, /24 → 14/);
  assert.match(triage, /WAITING FOR UPSTREAM/);
  assert.match(blockers, /B-10 \|[^\n]*RESOLVED AND APPLIED/);
  assert.match(audit, /14 vulnerable/i);
  // Batch 20 re-audit: the count rose to 16 because two advisories were
  // published after the Batch 19 audit. The record must stay traceable and
  // must not quietly disappear.
  assert.match(triage, /## 9\. Re-audit 2026-12-02/);
  assert.match(triage, /GHSA-v36f-rjg3-3v46/);
  assert.match(triage, /GHSA-25mm-r35j-6hgm/);
  assert.match(triage, /\*\*16\*\*/);
  assert.match(audit, /Re-audit, 2026-12-02/);
  assert.match(audit, /websocket-driver/);
  assert.match(audit, /tar 7\.5\.23/);
  // P5 (Batch 21) cleared the critical advisory only: 16 -> 15, tar deferred.
  assert.match(triage, /## 10\. Applied: owner-approved phase P5/);
  assert.match(triage, /16 → 15/);
  assert.match(triage, /\*\*15\*\*/);
  assert.match(triage, /0dd40d9/);
  assert.match(audit, /15 vulnerable packages/);
  assert.match(audit, /0 critical/);
  assert.match(audit, /GHSA-25mm-r35j-6hgm/);

  // Batch 22 (owner decision B-10 / tar = OPTION A): the remaining high
  // advisory is DEFERRED as an owner-accepted residual risk. The record must
  // state all four severity counts, both GHSA ids, and the explicit
  // "no breaking-major tar override" decision -- never that it was fixed.
  assert.match(triage, /## 11\. Owner decision: `tar` stays DEFERRED/);
  assert.match(triage, /OPTION A/);
  assert.match(triage, /owner-accepted residual risk/i);
  assert.match(triage, /GHSA-25mm-r35j-6hgm/);
  assert.match(triage, /tar@7\.5\.23/);
  assert.match(triage, /0 critical[\s\S]{0,80}1 high[\s\S]{0,80}14 moderate[\s\S]{0,40}0 low/i);
  assert.match(triage, /no[\s\S]{0,20}breaking-major override/i);
  assert.match(blockers, /OWNER-ACCEPTED residual risk/i);
  assert.match(blockers, /GHSA-25mm-r35j-6hgm/);
  assert.match(audit, /owner-accepted residual risk/i);
  assert.match(audit, /1 high \(deferred\/accepted\)/i);

  // Pin the actual tree: tar stays at 7.5.23 and NO tar override exists.
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.overrides?.tar, undefined, 'a tar override must not be added (Option A)');
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.packages['node_modules/tar']?.version, '7.5.23');

  // The audit doc must keep saying what it is not.
  assert.match(audit, /not a security certification/i);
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

  // B-02 (owner decision A, 2026-12-01): keep untracked. No collector path may
  // become tracked, and no doc may describe automation as active.
  //
  // This assertion needs git metadata, which a `git archive` extraction (the
  // clean-clone method recorded in CLEAN_CLONE_VERIFICATION.md) does not have.
  // Skip only the tracked-file check there; every wording assertion still runs.
  if (hasGitWorkTree()) {
    // Prove the check is not vacuous: these paths really exist, untracked.
    for (const p of COLLECTOR_PATHS) {
      assert.ok(existsSync(path.join(ROOT, p)), `B-02 path is missing on disk: ${p}`);
    }
    const tracked = execFileSync('git', ['ls-files', '--', ...COLLECTOR_PATHS], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
    assert.equal(tracked, '', `collector paths must not be tracked: ${tracked}`);
  }

  const blockers = read('docs/project-execution/BLOCKERS_AND_USER_INPUT.md');
  assert.match(blockers, /B-02[\s\S]{0,500}RESOLVED \(owner decision A/);
  assert.match(blockers, /keep untracked/i);
  for (const p of COLLECTOR_PATHS) {
    assert.ok(blockers.includes(p), `missing B-02 path: ${p}`);
  }

  const log = read('docs/project-execution/DECISION_LOG.md');
  assert.match(log, /Batch 17[\s\S]{0,400}Option A/);
  assert.match(log, /no activation|no schedule/i);

  const status = read('docs/project-execution/MASTER_EXECUTION_STATUS.md');
  assert.match(status, /DEFERRED/);
  // The committed count must always be exactly 9 below the working-tree count,
  // because the 9 untracked collector tests only run on this machine.
  const delta = status.match(/committed repository runs (\d+), not (\d+)\./);
  assert.ok(delta, 'the committed-vs-working-tree test count sentence is missing');
  assert.equal(
    Number(delta[2]) - Number(delta[1]),
    9,
    `${delta[1]} committed vs ${delta[2]} working tree is not a delta of 9`,
  );
  assert.equal(Number(delta[1]), Number(delta[2]) - 9);
});

test('the final report keeps the project open while owner items remain', () => {
  const doc = read('docs/project-execution/FINAL_COMPLETION_STATUS_REPORT.md');
  assert.match(doc, /not complete/i);
  assert.match(doc, /NOT VERIFIED/);
  assert.match(doc, /NEEDS THE OWNER/);
  assert.match(doc, /DEFERRED/);
  // Batch 22: the tar high advisory is deferred/accepted, never quietly fixed.
  assert.match(doc, /owner-accepted/);
  assert.match(doc, /GHSA-25mm-r35j-6hgm/);
  assert.match(doc, /0 critical, 1 high \(deferred and\s+owner-accepted\), 14 moderate/);
  assert.doesNotMatch(doc, /tar[^\n]{0,40}\bfixed\b/i);
  assert.match(doc, /not a claim of security certification/i);
  // No unnegated certification claim anywhere in the document.
  const flat = doc.replace(/\s+/g, ' ');
  for (const m of flat.matchAll(/certified|WCAG compliant/gi)) {
    const before = flat.slice(Math.max(0, m.index - 120), m.index);
    assert.match(before, /not|never|no\b/i, `unnegated claim near: ${before}`);
  }
});

test('the owner runbook covers every open blocker and contains no secret', () => {
  const doc = read('docs/project-execution/OWNER_ACTION_RUNBOOK.md');
  for (const section of ['B-02', 'B-11', 'B-05', 'B-08', 'B-10', 'GA4', 'persistence']) {
    assert.ok(doc.includes(section), `missing runbook section: ${section}`);
  }
  assert.match(doc, /Keep secret:/);
  assert.match(doc, /Share with OpenCode:/);
  assert.match(doc, /Verify\./);
  // No credential-shaped literals may appear in the runbook.
  for (const pattern of [
    /AIza[0-9A-Za-z_-]{30,}/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /ghp_[A-Za-z0-9]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /sk-[A-Za-z0-9]{20,}/,
    /AKIA[0-9A-Z]{16}/,
    /1\/\/[A-Za-z0-9_-]{20,}/,
  ]) {
    assert.doesNotMatch(doc, pattern);
  }
});

test('the clean-clone record states both counts and the method', () => {
  const doc = read('docs/project-execution/CLEAN_CLONE_VERIFICATION.md');
  assert.match(doc, /git archive/);
  assert.match(doc, /216/);
  assert.match(doc, /219/);
  assert.match(doc, /223/);
  assert.match(doc, /224/);
  assert.match(doc, /225/);
  assert.match(doc, /untracked/i);
  assert.match(doc, /four times|four measurements/i);
  // 233 is a working-tree figure only; it must never be called the clean-clone count.
  assert.doesNotMatch(doc, /clean clone[^\n]{0,60}233|233[^\n]{0,60}clean clone/i);
});

test('PROJECT_STATUS and DECISION_LOG carry a historical banner without rewriting the sign-in claim', () => {
  const status = read('PROJECT_STATUS.md');
  const log = read('docs/project-execution/DECISION_LOG.md');
  assert.match(status, /HISTORICAL SNAPSHOT/);
  assert.match(status, /MASTER_EXECUTION_STATUS\.md/);
  assert.match(log, /HISTORICAL RECORD/);
  assert.match(log, /MASTER_EXECUTION_STATUS\.md/);
  // The original owner-tested sign-in sentence must survive untouched.
  assert.match(status, /Owner tested live sign-in and logout/);
});

test('the AGENTS.md historical snapshot keeps its v3.0.0 sign-in sentence', () => {
  const agents = read('AGENTS.md');
  const start = agents.indexOf('## Verified state (2026-11-14');
  assert.ok(start > 0, 'historical snapshot heading missing');
  const snapshot = agents.slice(start, start + 6000);
  assert.match(snapshot, /Real OAuth is\s+\*{0,2}untested/);
  assert.match(snapshot, /historical snapshot of v3\.0\.0/);
});

test('B-11 is recorded as resolved and B-05 stays open for a current-build logout test', () => {
  const blockers = read('docs/project-execution/BLOCKERS_AND_USER_INPUT.md');
  assert.match(blockers, /B-11[\s\S]{0,400}RESOLVED \(owner decision A/);
  assert.match(blockers, /B-11[\s\S]{0,400}time-based classification, not a factual contradiction/);
  assert.match(blockers, /246.250/);
  assert.match(blockers, /line 145/);
  assert.match(blockers, /B-05[\s\S]{0,700}WAITING_FOR_USER/);
  assert.match(blockers, /B-05[\s\S]{0,700}not verified/);
  assert.match(blockers, /B-05[\s\S]{0,700}2026-11-20/);
  const log = read('docs/project-execution/DECISION_LOG.md');
  assert.match(log, /Batch 16[\s\S]{0,300}decision A/i);
  assert.match(log, /Batch 15[\s\S]{0,200}time-based/);
});

test('decision A corrects only the non-historical OAuth sentence in AGENTS.md', () => {
  const agents = read('AGENTS.md');
  const bulletStart = agents.indexOf('**Community and My Profile are permanent.**');
  assert.ok(bulletStart > 0, 'Community/Profile bullet missing');
  const bullet = agents.slice(bulletStart, bulletStart + 1200);
  assert.match(bullet, /Google sign-in is implemented and owner-tested/);
  assert.match(bullet, /2026-11-29 Android record/);
  assert.match(bullet, /cross-device persistence and a current-build logout retest remain/);
  assert.doesNotMatch(bullet, /No real Firebase project is configured/);
  // The historical v3.0.0 snapshot must still carry its own sentence.
  const snapshotStart = agents.indexOf('## Verified state (2026-11-14');
  const snapshot = agents.slice(snapshotStart, snapshotStart + 6000);
  assert.match(snapshot, /Real OAuth is\s+\*{0,2}untested/);
  // No certification-style claim was introduced.
  assert.doesNotMatch(bullet, /certified|fully verified/i);
});

test('B-08 is recorded as resolved (option A: unmoderated) and the seven conditions survive', () => {
  const blockers = read('docs/project-execution/BLOCKERS_AND_USER_INPUT.md');
  assert.match(blockers, /B-08[\s\S]{0,400}RESOLVED \(owner decision A/);
  assert.match(blockers, /B-08[\s\S]{0,400}explicitly UNMODERATED/);
  assert.match(blockers, /seven conditions/);
  assert.match(blockers, /neither satisfies nor waives/);

  const review = read('docs/project-execution/COMMUNITY_MODERATION_OWNER_REVIEW.md');
  assert.match(review, /RESOLVED — Option A \(2026-12-01\)/);
  assert.doesNotMatch(review, /NEEDS_USER_INPUT/);
  // All seven evidence conditions must stay listed, verbatim enough to be checked.
  for (const condition of [
    'A named responsible person',
    'A stated response window',
    'Admin or moderator rights',
    'A single intake path',
    'A published escalation path',
    'A written rule set',
    'A review date',
  ]) {
    assert.ok(review.includes(condition), `missing moderation condition: ${condition}`);
  }
  // The can/cannot table and the single report route are unchanged.
  assert.match(review, /single intake route/i);
  assert.match(review, /read every message, remove content without admin rights/i);

  const log = read('docs/project-execution/DECISION_LOG.md');
  assert.match(log, /Batch 18[\s\S]{0,400}Option A/);
  assert.match(log, /UNMODERATED/);

  const status = read('docs/project-execution/MASTER_EXECUTION_STATUS.md');
  assert.match(status, /B-08[\s\S]{0,300}explicitly UNMODERATED/);
});

test('the next exact action is owner decisions, not fabricated expansion of evidence-blocked pages', () => {
  const doc = read('docs/project-execution/MASTER_EXECUTION_STATUS.md');
  const start = doc.indexOf('## Next exact action');
  assert.ok(start > 0, 'Next exact action section missing');
  const next = doc.slice(start, start + 2600);
  assert.match(next, /EVIDENCE-BLOCKED/);
  assert.match(next, /PHASE1_REGISTRY_AUDIT\.md/);
  assert.match(next, /PHASE_GUIDES_SEARCH_AUDIT\.md/);
  assert.match(next, /B-08/);
  assert.match(next, /B-10/);
  assert.match(next, /FINAL_OWNER_DECISION_SUMMARY\.md/);
  assert.doesNotMatch(next, /Continue the next independent/i);
  // B-02 is resolved; it must not reappear as a pending next action.
  assert.doesNotMatch(next, /B-02\s*[—-]\s*(keep|commit|remove)/i);
});

test('the owner decision summary is one page, ordered and links the runbook', () => {
  const doc = read('docs/project-execution/FINAL_OWNER_DECISION_SUMMARY.md');
  assert.match(doc, /OWNER_ACTION_RUNBOOK\.md/);
  for (const id of ['B-02', 'B-11', 'B-08', 'B-10', 'B-03']) {
    assert.ok(doc.includes(id), `missing decision: ${id}`);
  }
  for (const section of ['§1', '§2', '§3', '§4', '§5']) {
    assert.ok(doc.includes(section), `missing runbook link: ${section}`);
  }
  assert.match(doc, /no new claims/i);
  assert.match(doc, /EVIDENCE-BLOCKED/);
  assert.match(doc, /Not a completion claim/i);
  // B-02, B-08 and B-10 are applied: the summary marks them resolved and names
  // the account decisions as the next owner input.
  assert.match(doc, /B-02 resolved: kept untracked/);
  assert.match(doc, /B-08 resolved: unmoderated/);
  assert.match(doc, /B-10 resolved: applied/);
  assert.match(doc, /Next open decision: B-03 \/ B-04 \/ B-06/);
  // Batch 22: the tar high advisory is deferred as an owner-accepted risk, not
  // reported as fixed, and the summary must not claim the audit is clean.
  assert.match(doc, /`tar` = OPTION A/);
  assert.match(doc, /owner-accepted/);
  assert.match(doc, /1 high \(deferred and\s+owner-accepted\)/);
  assert.doesNotMatch(doc, /clean of critical\/high|0 high/);
});
