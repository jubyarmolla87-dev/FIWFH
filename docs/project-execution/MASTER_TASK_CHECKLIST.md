# FIWFH — Consolidated Remaining Task Checklist

Source: owner's Final Master Project Checklist (2026-11-29/30) + live repo audit 2026-11-30.  
Status values: NOT_STARTED · AUDITING · IN_PROGRESS · NEEDS_USER_INPUT · BLOCKED · IMPLEMENTED · TESTING · FAILED · VERIFIED · DEFERRED · CANCELLED

| # | Task | Status | Note |
|---|---|---|---|
| 1 | Core vision, EN/BN, static Astro, main entry points | VERIFIED | Do not redo |
| 2 | Compact mobile drawer + pinned Sign in | VERIFIED | Deployed `d9e2257` |
| 3 | Welcome modal first-visit/dismissal | VERIFIED | Deployed earlier |
| 4 | Firebase Google sign-in + real Android verification | VERIFIED | Real device 2026-11-29 |
| 5 | Auth diagnostics + safe codes + single-owner redirect | VERIFIED | Deployed `fdec26f`, `c9ee934` |
| 6 | Zero-job QA robustness (interaction/account/welcome) | VERIFIED | 49/49 + 80/80 + 256/256 green |
| 7 | Automation fixture finalization (dynamic counts) | IMPLEMENTED | `tests/job-collection.test.mjs` (untracked, untouched) |
| 8 | Docs: current state / maintenance process | IN_PROGRESS | `docs/project-execution/` kept current each batch |
| 9 | Job source re-verification (68 real records, batches of 10–15) | VERIFIED | 82 records across Batches 01–05; 29 live |
| 10 | Re-audit job counts / homepage consistency after refresh | VERIFIED | 323 HTML / 76,466 links; live 34/34 |
| 11 | Account remote persistence / Firestore cross-device | BLOCKED | Needs 2nd authenticated session |
| 12 | Display-name, Saved/Favorites/Preferences persistence | BLOCKED | Needs real authenticated session |
| 13 | Logout / re-login test on Android | BLOCKED | Owner Google verification needed |
| 14 | Global occupation/country/sector registry completion | AUDITED | `PHASE1_REGISTRY_AUDIT.md`; remaining gaps evidence-blocked |
| 15 | Country & career discovery full coverage | DEFERRED | Depends on #14; no new profile without evidence |
| 16 | Search/filter completion + salary-aware filtering | VERIFIED | `PHASE_GUIDES_SEARCH_AUDIT.md`; filters complete, skills coverage evidence-blocked |
| 17 | Guides & tools content audit | VERIFIED | 11/11 EN/BN guides; keyword search + empty state added |
| 18 | Community link/moderation readiness | AUDIT COMPLETE | Batch 10: 4 owner links verified live, stale "not open yet" copy fixed, host+path link gate, honest moderation wording; B-08 stays NEEDS_USER_INPUT |
| 19 | Final SEO/accessibility/performance/cross-browser audit | VERIFIED | Batch 09 a11y/SEO 0 findings + `qa:cross` 66 renders clean; Batch 11 adds `PERFORMANCE_BUDGET.md` + `qa:budget` (7 limits). Forced-colors and real screen readers remain **NOT TESTED** |
| 20 | GA4 realtime/privacy verification | BLOCKED | Owner GA4 access |
| 21 | Automation activation (schedule/writes) | DEFERRED | Owner approval required — never auto-activate |
| 22 | 9 unrelated collector files decision | NEEDS_USER_INPUT | Keep untouched until decision |
| 23 | Security + dependency audit, rollback reference, performance budget | VERIFIED | Batch 11: `SECURITY_AUDIT_2026_12.md`, `ROLLBACK_AND_ARCHITECTURE.md`, `PERFORMANCE_BUDGET.md`; 24 npm advisories recorded, none fixed (major upgrades need their own batch) |
| 24 | Agent-facing docs kept in sync (`AGENTS.md` commands + doc index) | VERIFIED | Batch 12: `qa:a11y`/`qa:budget` added to commands and the pre-finish list, the four current-state docs indexed, `qa:interaction` count corrected 70 → 80; test-enforced |
| 25 | Dependency triage (24 vulnerable packages) | VERIFIED | Batch 13 read-only: `DEPENDENCY_TRIAGE.md`; **no upgrade applied**, npm's downgrade suggestions rejected, phases P0–P4 need owner approval |
| 26 | Automation architecture proposal | VERIFIED | Batch 13 read-only: `AUTOMATION_ARCHITECTURE_PROPOSAL.md`; Option A (scheduled rebuild + human merge) recommended, Firestore delivery rejected, nothing activated |
| 27 | Final completion/status report | VERIFIED | Batch 13: `FINAL_COMPLETION_STATUS_REPORT.md` — VERIFIED / VERIFIED WITH LIMITS / NOT VERIFIED / DEFERRED / NEEDS THE OWNER; states the project is **not** complete |
| 28 | Historical banners on stale status docs | VERIFIED | Batch 14: `PROJECT_STATUS.md` and `DECISION_LOG.md` now open with a historical banner pointing at `MASTER_EXECUTION_STATUS.md`; the sign-in claim text is untouched (B-11 stays owner) |
| 29 | Clean-clone test count | VERIFIED | Batch 14: `CLEAN_CLONE_VERIFICATION.md` — `git archive` of `b365003` + `npm ci` + `npm test` → **216/216** with no collector files; working tree was 225, delta = the 9 untracked tests |
| 30 | Owner action runbook | VERIFIED | Batch 14: `OWNER_ACTION_RUNBOOK.md` — one section per open blocker, with why / URL / steps / shareable / secret / verify; test-checked for missing sections and credential-shaped strings |
| 31 | B-11 classified as time-based | VERIFIED | Batch 15: historical `AGENTS.md` v3.0.0 snapshot (lines 246–250 / bullet 285–286) marked correctly historical in `BLOCKERS_AND_USER_INPUT.md` and `DECISION_LOG.md`; the non-historical duplicate at line 145 keeps B-11 `NEEDS_USER_INPUT`; no `AGENTS.md` text edited and no new verification claimed |
| 32 | B-05 narrowed to a current-build logout retest | VERIFIED | Batch 15: recorded logout evidence is the 2026-11-20 test, before `c9ee934` (2026-11-29); sign-in has a 2026-11-29 record on the current auth code |
| 33 | "Next exact action" corrected | VERIFIED | Batch 15: `MASTER_EXECUTION_STATUS.md` now states Phase 1/3/4 coverage is EVIDENCE-BLOCKED per `PHASE1_REGISTRY_AUDIT.md` and `PHASE_GUIDES_SEARCH_AUDIT.md`, and lists the owner decisions in order |
| 34 | One-page owner decision summary | VERIFIED | Batch 15: `FINAL_OWNER_DECISION_SUMMARY.md` — 8 ordered decisions, runbook section links, defaults if nothing is chosen, no new product claim |
| 35 | Owner decision A: B-11 resolved, B-05 left open | VERIFIED | Batch 16: current fact recorded (Google sign-in owner-tested 2026-11-29 on the current auth code); `AGENTS.md` line 145 rewritten, the v3.0.0 snapshot untouched, and B-05 stays `WAITING_FOR_USER` for a current-build logout retest |
| 36 | Owner decision B-02 = Option A: collector files kept untracked | VERIFIED | Batch 17: 0 stages, 0 commits, no merge or schedule; committed repo 224 tests then, working tree 233; `tests/governance-docs.test.mjs` fails if a collector path becomes tracked (git-backed, skipped only outside a work tree) |
| 37 | Owner decision B-08 = Option A: community explicitly unmoderated | VERIFIED | Batch 18: invite URLs untouched, `/report/` the single route, EN+BN copy states FIWFH does not moderate the groups, and the seven §6 conditions remain listed for any future "actively moderated" claim |

## Priority (owner's master prompt)
1 automation pending fix → 2 state/regression/data integrity → 3 account persistence → 4 job re-verification → 5 global data → 6 discovery → 7 search → 8 guides → 9 community → 10 SEO/QA → 11 docs/security → 12 approved automation architecture.

## Rules reminder
- Never restore stale jobs without source evidence.
- Max 10–15 records per data batch without explicit approval.
- No commit/push/deploy without separate approval.
- Ask one decisive question at a time; continue independent work meanwhile.
