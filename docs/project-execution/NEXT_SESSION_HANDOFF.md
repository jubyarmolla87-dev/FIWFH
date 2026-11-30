# FIWFH — Next Session Handoff

**Updated:** 2026-11-30 · **HEAD:** `c9ee934` · branch `main` · origin/main sync

## Read first
1. `docs/project-execution/MASTER_EXECUTION_STATUS.md`
2. `docs/project-execution/MASTER_TASK_CHECKLIST.md`
3. `docs/project-execution/DECISION_LOG.md`
4. `docs/project-execution/BLOCKERS_AND_USER_INPUT.md`

## Completed — do NOT redo
- Welcome modal, compact mobile drawer, Google sign-in with safe diagnostics, redirect retry, real Android authentication verification, main navigation, account UI, Firestore rules, community links, auth QA.

## Current checkpoint (2026-11-30)
- **Batch 01 complete**: 15 oldest job records re-verified; 7 KEEP + 2 Norway claims corrected = 11 publishable again; 3 EXPIRED + 3 NEEDS_REVIEW left hidden. See `JOB_REVERIFICATION_BATCH_01.md`.
- Local uncommitted: QA scripts (interaction/account/welcome), `JobsIndex.astro`, `tests/job-collection.test.mjs`, 9 job frontmatter files, `docs/project-execution/*`.
- QA green: test 209/209, check 0 errors, build 283 pages, welcome 49/49, interaction 75/75, account 256/256, links OK, visual 190.
- `qa:live` 31/34 only because production still serves the pre-batch build (0 jobs).

## Pending user decisions (ask one at a time)
1. Release batch 01 (commit/push/deploy) — required before live QA can pass and jobs appear.
2. Keep or remove the 9 untracked collector/automation files.
3. Next re-verification batch selection after batch 01 is released.

## Blocked
- Firestore remote/cross-device, display-name/Saved/Favorites/Preferences persistence, logout/re-login, GA4 realtime — need owner sessions/access.

## Next exact action
1. Ask owner whether to release batch 01.
2. If approved: stage only intended files, commit, push, deploy, verify production.
3. Never restore stale jobs without evidence; never activate automation without explicit approval.
