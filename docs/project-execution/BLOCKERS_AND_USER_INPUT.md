# FIWFH — Blockers & Required User Input

| ID | Blocker / decision | Needed from owner | Status |
|---|---|---|---|
| B-01 | First job re-verification batch selection | Owner chose **oldest verified first** (3 × 2026-11-14 + 12 × 2026-11-17 = 15) | RESOLVED — see DECISION_LOG |
| B-02 | 9 untracked collector/automation files | — | RESOLVED (owner decision A, 2026-12-01) — **keep untracked**. The 9 entries are `.github/workflows/collect-jobs.yml`, `FIWFH_MASTER_PLAN_IMPLEMENTATION_AUDIT.txt`, `docs/JOB_COLLECTION.md`, `scripts/collect-jobs.mjs`, `scripts/inventory-job-sources.mjs`, `src/data/job-sources.ts`, `src/lib/collect/` (7 files), `src/lib/collectors/` (3 files) and `tests/job-collection.test.mjs`. Deliberately not committed, not deleted; automation stays `DEFERRED` (no schedule, no merge, no publish). A future ingestion feature needs a **new** owner decision. The committed repository runs **224** tests; `npm test` shows 233 here only because the 9 untracked collector tests run on this machine |
| B-03 | Firestore remote persistence / cross-device sync | Second authenticated session/device | WAITING_FOR_USER — code-level guards verified (UID isolation, rules uid-scoped, 34/34 tests); no real account touched |
| B-04 | Display-name / Saved / Favorites / Preferences persistence | Owner-authenticated session; harmless test item | WAITING_FOR_USER — code-level only, no migration or user-data write performed |
| B-05 | Logout re-test on the current build | Owner signs out, signs in again and reloads `https://fiwfh.vercel.app/profile/` | WAITING_FOR_USER — current-build logout is **not verified**: sign-in has a 2026-11-29 record on the current auth code (`c9ee934`), while the only logout evidence is the 2026-11-20 test that predates it |
| B-06 | GA4 realtime + consent review | GA4 Console access | WAITING_FOR_USER |
| B-07 | Automation activation (schedule writes / publish) | Explicit approval; never default-on | DEFERRED |
| B-08 | Community moderation responsibility | Owner decision on real moderation capacity | NEEDS_USER_INPUT — Batch 10 audit complete (`COMMUNITY_MODERATION_OWNER_REVIEW.md`): 4 links verified live, moderation claim removed, no invite added; "actively moderated" needs named owner, response window, admin rights, report log |
| B-09 | Commit/push/deploy of QA/doc changes | Docs batch (`726c76c`) was explicitly approved, committed and pushed; no deploy required for docs-only | RESOLVED — see DECISION_LOG |
| B-10 | Dependency upgrades (24 vulnerable packages, phases P0–P4) | Owner approves one phase at a time; see `DEPENDENCY_TRIAGE.md` §5 | WAITING_FOR_USER — no upgrade applied |
| B-11 | `AGENTS.md` sign-in wording vs the owner-tested record | — | RESOLVED (owner decision A, 2026-12-01) — **time-based classification, not a factual contradiction**: the `AGENTS.md` v3.0.0 snapshot (heading 246–250, bullet 285–286) stays untouched as correctly historical, `PROJECT_STATUS.md` line 45 supersedes it, and the non-historical duplicate at `AGENTS.md` line 145 was updated in place to the current-state note. No new verification was run |

## Notes
- No password, OTP, token or cookie is ever requested or stored.
- Device Android G26 is ADB-authorized but locks frequently; owner must keep it unlocked for tests.
