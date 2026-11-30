# FIWFH — Blockers & Required User Input

| ID | Blocker / decision | Needed from owner | Status |
|---|---|---|---|
| B-01 | First job re-verification batch selection | Owner chose **oldest verified first** (3 × 2026-11-14 + 12 × 2026-11-17 = 15) | RESOLVED — see DECISION_LOG |
| B-02 | 9 untracked collector/automation files | Keep untouched or approve removal | NEEDS_USER_INPUT |
| B-03 | Firestore remote persistence / cross-device sync | Second authenticated session/device | BLOCKED |
| B-04 | Display-name / Saved / Favorites / Preferences persistence | Real authenticated session and harmless test approval | BLOCKED |
| B-05 | Logout + fresh login | Owner personally completes Google verification | BLOCKED |
| B-06 | GA4 realtime + consent review | GA4 Console access | BLOCKED |
| B-07 | Automation activation (schedule writes / publish) | Explicit approval; never default-on | DEFERRED |
| B-08 | Community moderation responsibility | Owner decision on real moderation capacity | DEFERRED |
| B-09 | Commit/push/deploy of current local QA/doc changes | Separate explicit approval | BLOCKED |

## Notes
- No password, OTP, token or cookie is ever requested or stored.
- Device Android G26 is ADB-authorized but locks frequently; owner must keep it unlocked for tests.
