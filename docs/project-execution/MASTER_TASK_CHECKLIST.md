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
| 6 | Zero-job QA robustness (interaction/account/welcome) | TESTING | Implemented locally; final QA pending |
| 7 | Automation fixture finalization (dynamic counts) | IMPLEMENTED | `tests/job-collection.test.mjs` |
| 8 | Docs: current state / maintenance process | IN_PROGRESS | This directory created |
| 9 | Job source re-verification (68 real records, batches of 10–15) | NOT_STARTED | NEEDS owner batch choice |
| 10 | Re-audit job counts / homepage consistency after refresh | BLOCKED | Depends on #9 |
| 11 | Account remote persistence / Firestore cross-device | BLOCKED | Needs 2nd authenticated session |
| 12 | Display-name, Saved/Favorites/Preferences persistence | BLOCKED | Needs real authenticated session |
| 13 | Logout / re-login test on Android | BLOCKED | Owner Google verification needed |
| 14 | Global occupation/country/sector registry completion | DEFERRED | Large evidence-backed content work |
| 15 | Country & career discovery full coverage | DEFERRED | Depends on #14 |
| 16 | Search/filter completion + salary-aware filtering | DEFERRED | Depends on #9/#14 |
| 17 | Guides & tools content audit | DEFERRED | Content work |
| 18 | Community link/moderation readiness | DEFERRED | Owner decision needed |
| 19 | Final SEO/accessibility/performance/cross-browser audit | DEFERRED | After content freeze |
| 20 | GA4 realtime/privacy verification | BLOCKED | Owner GA4 access |
| 21 | Automation activation (schedule/writes) | DEFERRED | Owner approval required — never auto-activate |
| 22 | 9 unrelated collector files decision | NEEDS_USER_INPUT | Keep untouched until decision |

## Priority (owner's master prompt)
1 automation pending fix → 2 state/regression/data integrity → 3 account persistence → 4 job re-verification → 5 global data → 6 discovery → 7 search → 8 guides → 9 community → 10 SEO/QA → 11 docs/security → 12 approved automation architecture.

## Rules reminder
- Never restore stale jobs without source evidence.
- Max 10–15 records per data batch without explicit approval.
- No commit/push/deploy without separate approval.
- Ask one decisive question at a time; continue independent work meanwhile.
