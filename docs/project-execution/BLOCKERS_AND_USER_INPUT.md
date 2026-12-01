# FIWFH — Blockers & Required User Input

| ID | Blocker / decision | Needed from owner | Status |
|---|---|---|---|
| B-01 | First job re-verification batch selection | Owner chose **oldest verified first** (3 × 2026-11-14 + 12 × 2026-11-17 = 15) | RESOLVED — see DECISION_LOG |
| B-02 | 9 untracked collector/automation files | Keep untouched or approve removal | NEEDS_USER_INPUT — note: their 9 tests are picked up by `npm test` while the files exist, so the recorded 232 includes 9 untracked tests (a clean clone runs 223; measured 216 at `b365003`, 219 at `b561a59` and 223 at the Batch 15 commit) |
| B-03 | Firestore remote persistence / cross-device sync | Second authenticated session/device | WAITING_FOR_USER — code-level guards verified (UID isolation, rules uid-scoped, 34/34 tests); no real account touched |
| B-04 | Display-name / Saved / Favorites / Preferences persistence | Owner-authenticated session; harmless test item | WAITING_FOR_USER — code-level only, no migration or user-data write performed |
| B-05 | Logout re-test on the current build | Owner signs out, signs in again and reloads `https://fiwfh.vercel.app/profile/` | WAITING_FOR_USER — scope narrowed: sign-in has a 2026-11-29 real-Android record on the current auth code (`c9ee934`); the recorded **logout** evidence is the 2026-11-20 test, which predates `c9ee934` (2026-11-29), so only logout needs a current-build re-test |
| B-06 | GA4 realtime + consent review | GA4 Console access | WAITING_FOR_USER |
| B-07 | Automation activation (schedule writes / publish) | Explicit approval; never default-on | DEFERRED |
| B-08 | Community moderation responsibility | Owner decision on real moderation capacity | NEEDS_USER_INPUT — Batch 10 audit complete (`COMMUNITY_MODERATION_OWNER_REVIEW.md`): 4 links verified live, moderation claim removed, no invite added; "actively moderated" needs named owner, response window, admin rights, report log |
| B-09 | Commit/push/deploy of QA/doc changes | Docs batch (`726c76c`) was explicitly approved, committed and pushed; no deploy required for docs-only | RESOLVED — see DECISION_LOG |
| B-10 | Dependency upgrades (24 vulnerable packages, phases P0–P4) | Owner approves one phase at a time; see `DEPENDENCY_TRIAGE.md` §5 | WAITING_FOR_USER — no upgrade applied |
| B-11 | `AGENTS.md` sign-in wording vs the owner-tested record | Owner states the current fact once; no agent edit before that | NEEDS_USER_INPUT — **time-based classification, not a factual contradiction**: `AGENTS.md` §"Verified state (2026-11-14, v3.0.0)" (heading lines 246–250, sign-in bullet at 285–286) is explicitly historical and correctly describes v3.0.0; `PROJECT_STATUS.md` line 45 (2026-11-20) supersedes it with the owner-tested sign-in/logout record. A second, non-historical copy of the same sentence remains at `AGENTS.md` line 145 (Community/Profile bullet), which is why this stays open until the owner confirms — see `FINAL_COMPLETION_STATUS_REPORT.md` §4 |

## Notes
- No password, OTP, token or cookie is ever requested or stored.
- Device Android G26 is ADB-authorized but locks frequently; owner must keep it unlocked for tests.
