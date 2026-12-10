# PROGRESS — Batch 24 (desktop redirect sign-in fix)

**Status:** IN PROGRESS
**Started:** 2026-12-10

## Task

Desktop Chrome and Firefox still showed the false
`redirect-result-null · redirect-result · redirect · redirect:null` banner after
a Google sign-in, even though the mobile (Android) redirect flow was verified
working on 2026-11-29.

Owner direction (accepted baseline): make the **proven redirect flow the primary
path on desktop too**, keep the Batch 23 settled/bounded-retry guard, add safe
diagnostics that name the actual method, and re-run every gate.

## Root cause (diagnosed)

1. `src/lib/auth-client.ts` `signIn()` used **popup-first on desktop** and only
   fell back to `signInWithRedirect` when the popup was blocked. Desktop popups
   are blocked/isolated often (Chrome/Firefox popup blockers, COOP, third-party
   storage partitioning), so the desktop path ended in the redirect fallback.
2. On return, `getRedirectResult()` can resolve `null` while the Firebase
   session was nonetheless restored from persistence. `completeRedirect()` only
   returned `result?.user`, so the restored session was treated as a missing
   result; the bounded retry then published `redirect-result-null`.

## Done so far

- `src/lib/auth-client.ts`
  - `signIn()` is now **redirect-primary on every device** (`signInWithRedirect`
    + `markRedirect()`); the popup-first branch and the `signInWithPopup` import
    were removed.
  - Safe diagnostics added: logs the chosen method and whether the redirect flag
    was set, plus the failure slug on redirect-init failure (allow-listed
    `auth/*` codes only, no tokens/UIDs/emails/URLs).
  - `clearRedirect()` removes the marker if `signInWithRedirect` throws, so a
    later load cannot report a false pending redirect.
  - `completeRedirect()` now falls back to `auth.currentUser` when
    `getRedirectResult()` returns `null` but a persisted session exists (the
    desktop storage-partitioning case) and logs the outcome.
  - Module docstring and the `method` diagnostic label updated to `redirect`.
- `src/scripts/welcome-modal.ts`: fallback diagnostic `method` is `redirect`.
- `src/lib/account-session.ts`: `watchAccount()` clears a stale auth-error banner
  (`publishAuthError(null, null)`) as soon as a user is present, because Firebase
  auth state is authoritative.
- Tests updated: `tests/auth-diagnostics.test.mjs` and `tests/welcome.test.mjs`
  now pin the redirect-primary flow.

## Files changed so far

- `src/lib/auth-client.ts`
- `src/scripts/welcome-modal.ts`
- `src/lib/account-session.ts`
- `tests/auth-diagnostics.test.mjs`
- `tests/welcome.test.mjs`

## Remaining

1. Update the preserved-flow test in `tests/redirect-auth.test.mjs` (it still
   asserts `signInWithPopup` / `popup-blocked`) and add the regression cases:
   - redirect initiated + flag set → return → user → **no banner**
   - return with a real redirect auth error → honest code preserved
   - null after bounded retries → honest `redirect-result-null`
   - persisted session with a null redirect result → **no banner**
2. Run targeted tests, then the full gates: `npm test`, `check`, `build`,
   `check:links`, `qa:a11y`, `qa:budget`, `qa:visual`, `qa:interaction`,
   `qa:account`, `qa:welcome`, `qa:cross`, `qa:live`.
3. Confirm the deployed `account-session.*.js` bundle hash matches HEAD and
   contains the Batch 23 settled guard.
4. Commit + push; confirm production serves the new bundle.
5. Update `DECISION_LOG`, `MASTER_EXECUTION_STATUS`, `NEXT_SESSION_HANDOFF`,
   `QA_AND_VERIFICATION_REPORT` (owner decisions untouched).
6. Report: failing path + evidence, exact change, deploy proof, tests, gates,
   and the owner's 3-step live desktop re-test.
