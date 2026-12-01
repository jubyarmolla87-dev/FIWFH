# FIWFH — Clean-Clone Test Verification

**Date:** 2026-12-01
**Verified HEAD:** `b365003` (216), `b561a59` (219), `c8b79e5` (223), `05af136` (224), `10a1e1e` (226) and `ed9bef5` (227); application code last changed by Batch 19
**Environment:** Windows, Node **v26.13.0**, npm **11.20.0**
**Purpose:** answer one question without touching the 9 untracked collector files —
*what does `npm test` report for the repository as committed?*

> This is a test-count verification, not a CI certification. It ran on this
> machine, on this OS, with this Node version. It proves the tracked test suite
> does not depend on untracked files; it does not prove anything about a
> different platform.

---

## 1. Method (exact)

```powershell
$dir = Join-Path $env:TEMP 'fiwfh-cleanclone'
git archive --format=tar HEAD -o "$env:TEMP\fiwfh-head.tar"
tar -xf "$env:TEMP\fiwfh-head.tar" -C $dir
npm ci --prefix $dir --no-audit --no-fund
npm test --prefix $dir
```

`git archive HEAD` contains **only tracked files**: no `.git`, no
`node_modules`, no untracked collector files. The temporary directory was deleted
after the run.

## 2. Result

| Check | Working tree (this machine) | Clean clone of HEAD |
|---|---|---|
| Test files in `tests/` | 24 | **23** |
| `tests/job-collection.test.mjs` | present (untracked) | **absent** |
| `src/lib/collect/`, `src/lib/collectors/`, `src/data/job-sources.ts` | present (untracked) | **absent** |
| `scripts/collect-jobs.mjs`, `scripts/inventory-job-sources.mjs` | present (untracked) | **absent** |
| `.github/workflows/collect-jobs.yml` | present (untracked) | **absent** |
| `npm test` | **225 passed / 0 failed** | **216 passed / 0 failed** |

Delta: **225 − 216 = 9**, exactly the number of tests in
`tests/job-collection.test.mjs`. No tracked test imports the collector modules
(`src/lib/collect/*`, `src/lib/collectors/*`, `src/data/job-sources.ts`), so the
difference is fully explained and nothing else is missing.

**Recorded conclusion:** the committed repository is self-contained at
**216/216** at `b365003`. The 225 figure in the execution docs is only true on a
machine where the untracked collector suite is present.

### 2a. Second measurement after Batch 14 (HEAD `b561a59`)

Batch 14 added three tracked tests (`tests/governance-docs.test.mjs` 4 → 7). The
same method was re-run against `b561a59`:

| Check | Working tree | Clean clone of `b561a59` |
|---|---|---|
| `npm test` | 228 passed / 0 failed | **219 passed / 0 failed** |

219 = 228 − 9, so the delta is still exactly the untracked collector suite and
nothing else. Measured, not inferred.

### 2b. Third measurement after Batch 15 (HEAD `c8b79e5`)

Batch 15 added four tracked tests in the same suite (7 → 11), and the working tree
is now 232:

| Check | Working tree | Clean clone of `c8b79e5` |
|---|---|---|
| `npm test` | 232 passed / 0 failed | **223 passed / 0 failed** |

223 = 232 − 9 again. Three measurements, three identical deltas of 9.

### 2c. Fourth measurement after Batch 16 (HEAD `05af136`)

Batch 16 added one tracked test in the same suite (11 → 12) while applying owner
decision A:

| Check | Working tree | Clean clone of `05af136` |
|---|---|---|
| `npm test` | 233 passed / 0 failed | **224 passed / 0 failed** |

224 = 233 − 9. The delta has not moved across four measurements.

### 2d. Method note after Batch 17 (no count change)

Batch 17 applied owner decision B-02 = Option A (collector files kept untracked) and
changed no tracked test count, so the figures above still hold: **224** committed,
**233** in this working tree.

One honest limitation of this method, found while re-measuring: `git archive` writes
**no `.git` directory**, so the new B-02 guard in `tests/governance-docs.test.mjs`
skips its tracked-file assertion there. That assertion only proves anything inside a
real work tree, which is where it runs. Every other B-02 assertion (RESOLVED status,
the 9 exact paths, "no activation") still runs in both places. The skip is deliberate
and documented, not silent.

### 2e. Fifth measurement after Batch 18 (HEAD `10a1e1e`)

Batch 18 applied owner decision B-08 (the community is explicitly unmoderated) and
added two tracked guards (the channel-string scan and the B-08 governance test).
The public moderation sentence changed in **both languages**; the page count did not
move.

| Check | Working tree | Clean clone of `10a1e1e` |
|---|---|---|
| `npm test` | 235 passed / 0 failed | **226 passed / 0 failed** |

226 = 235 − 9. Five measurements, five identical deltas of 9.

### 2f. Sixth measurement after Batch 19 (HEAD `ed9bef5`)

Batch 19 applied owner decision B-10 (dependency phases P0–P4) and added one
tracked governance test that pins the decision and the no-downgrade rule. No
untracked file was staged, so the 9-file delta is unchanged.

| Check | Working tree | Clean clone of `ed9bef5` |
|---|---|---|
| `npm test` | 236 passed / 0 failed | **227 passed / 0 failed** |

227 = 236 − 9. Six measurements, six identical deltas of 9.

**Method note (Batch 19):** measured with `git archive HEAD` → `npm ci --no-audit
--no-fund` → `npm test` in `%TEMP%\fiwfh-clean-19`. The extracted tree contains no
`.git`, no `src/lib/collectors/` and no collector test, so the count is
tracked-only by construction. `npm ci` printed the same `re2` install-script
approval warning as previous batches; it did not affect the result.

## 3. `npm ci` observations (honest)

- The first `npm ci` attempt exited **1** while npm 11 asked for install-script
  approval (`sharp`, `esbuild` postinstall). `node_modules` was still populated.
- A second `npm ci` exited **0**.
- Warnings recorded, not hidden: `EBADENGINE` for `superstatic@10.0.0`
  (declares Node `20 || 22 || 24`; this machine runs Node 26). It is a
  `firebase-tools` dependency and does not affect tests or the static build.
- Deprecation warnings for `tsconfck` and similar are upstream noise.

None of these change the test result, and none is a reason to change
`package.json` (Batch 19 already applied the approved dependency phases).

## 4. What this verifies, and what it does not

**Verified**

- A fresh checkout of tracked files installs and passes its own suite with no
  reliance on the collector work.
- The 9-test delta is fully accounted for.
- Nothing in the tracked suite imports an untracked module.

**Not verified**

- A different OS (Linux/macOS), a different Node major, or GitHub Actions.
- `npm run build` / `qa:*` in the clone (build output is already verified in the
  working tree at 321 pages, 0 a11y findings, budget 7/7).
- Any behaviour of the collector files themselves — they stay untracked by
  decision (**B-02**), and this batch did not read, edit, delete or add them.

## 5. Consequence for the documentation

Both numbers are now recorded side by side:

| Where | Count | Meaning |
|---|---|---|
| `MASTER_EXECUTION_STATUS.md`, `QA_AND_VERIFICATION_REPORT.md` | **236** | working tree **with** the untracked collector suite |
| this document | **216** at `b365003`, **219** at `b561a59`, **223** at `c8b79e5`, **224** at `05af136`, **226** at `10a1e1e`, **227** at `ed9bef5` | committed repository only, measured six times |

Do not "fix" the discrepancy by committing or deleting the collector files. That
is B-02, an owner decision.
