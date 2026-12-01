# FIWFH — Blockers & Required User Input

| ID | Blocker / decision | Needed from owner | Status |
|---|---|---|---|
| B-01 | First job re-verification batch selection | Owner chose **oldest verified first** (3 × 2026-11-14 + 12 × 2026-11-17 = 15) | RESOLVED — see DECISION_LOG |
| B-02 | 9 untracked collector/automation files | Keep untouched or approve removal | NEEDS_USER_INPUT — note: their 9 tests are picked up by `npm test` while the files exist, so the recorded 225 includes 9 untracked tests (a clean clone runs 216) |
| B-03 | Firestore remote persistence / cross-device sync | Second authenticated session/device | WAITING_FOR_USER — code-level guards verified (UID isolation, rules uid-scoped, 34/34 tests); no real account touched |
| B-04 | Display-name / Saved / Favorites / Preferences persistence | Owner-authenticated session; harmless test item | WAITING_FOR_USER — code-level only, no migration or user-data write performed |
| B-05 | Logout + fresh login | Owner personally completes Google verification | WAITING_FOR_USER |
| B-06 | GA4 realtime + consent review | GA4 Console access | WAITING_FOR_USER |
| B-07 | Automation activation (schedule writes / publish) | Explicit approval; never default-on | DEFERRED |
| B-08 | Community moderation responsibility | Owner decision on real moderation capacity | NEEDS_USER_INPUT — Batch 10 audit complete (`COMMUNITY_MODERATION_OWNER_REVIEW.md`): 4 links verified live, moderation claim removed, no invite added; "actively moderated" needs named owner, response window, admin rights, report log |
| B-09 | Commit/push/deploy of QA/doc changes | Docs batch (`726c76c`) was explicitly approved, committed and pushed; no deploy required for docs-only | RESOLVED — see DECISION_LOG |
| B-10 | Dependency upgrades (24 vulnerable packages, phases P0–P4) | Owner approves one phase at a time; see `DEPENDENCY_TRIAGE.md` §5 | WAITING_FOR_USER — no upgrade applied |
| B-11 | Real Google sign-in record conflict | Owner confirms which document is current: `PROJECT_STATUS.md`/`DECISION_LOG.md` (verified) or `AGENTS.md`/B-05 (untested) | NEEDS_USER_INPUT — see `FINAL_COMPLETION_STATUS_REPORT.md` §4 |

## Notes
- No password, OTP, token or cookie is ever requested or stored.
- Device Android G26 is ADB-authorized but locks frequently; owner must keep it unlocked for tests.
