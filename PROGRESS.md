# PROGRESS — Batch 24 (desktop redirect sign-in fix)

**Status:** COMPLETE (2026-12-10)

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

The deployed Batch 23 bundle was checked first: production served the settled
guard, so the deploy was **not** stale — this was a real flow issue.

## What was done

- `src/lib/auth-client.ts`
  - `signIn()` is now **redirect-primary on every device** (`signInWithRedirect`
    + `markRedirect()`); the popup-first branch and the `signInWithPopup` import
    were removed.
  - Safe diagnostics: logs only the chosen method, whether the redirect flag was
    set and the allow-listed `auth/*` failure slug. No tokens, UIDs, emails or
    URLs.
  - `clearRedirect()` removes the marker if `signInWithRedirect` throws, so a
    later load cannot report a false pending redirect.
  - `completeRedirect()` falls back to `auth.currentUser` when
    `getRedirectResult()` returns `null` but a persisted session exists.
- `src/lib/account-session.ts`: `watchAccount()` clears a stale auth-error banner
  (`publishAuthError(null, null)`) as soon as a user is present.
- `src/scripts/welcome-modal.ts`: fallback diagnostic `method` is `redirect`.
- `src/views/JobsIndex.astro` (follow-up caught by `qa:live`): the filter script
  now initialises whenever the filter form exists, with an empty card list, so
  `?language=ja` keeps its select value and chip in the honest zero-job state.
- `scripts/qa-live.mjs`: three listing checks become not-applicable at zero jobs
  (the established honest-state pattern) instead of failing.
- Tests: `tests/redirect-auth.test.mjs` (+6 regression cases),
  `tests/auth-diagnostics.test.mjs` and `tests/welcome.test.mjs` pin the
  redirect-primary flow. Fake outcomes only; no Firebase call.

## Gates (all green)

check 149 files 0/0/0 · tests 248/248 (239 tracked + 9 untracked collector) ·
build 261 pages · links 261 / 60,904 · a11y 0 · budget 7/7 · visual 190/0 ·
interaction 68/68 · account 242/242 · welcome 47/47 · cross 66 renders + 33
checks, 0 problems · live **34/34 after deploy**.

## Deploy proof

Production serves `_astro/account-session.Cq22lr2A.js` (200, 116,789 bytes):
contains the restored-session fallback and `starting sign-in via redirect`, and
contains **no** `signInWithPopup`.
`_astro/JobsIndex.astro_astro_type_script_index_0_lang.G3ue-8xQ.js` serves 200.

Commits: `577a8e6` (auth fix), `4be7e63` (docs), `fcf6742` (zero-job filter fix
+ qa:live adaptation) and the final docs commit.

## Remaining (owner only)

1. One real desktop Google sign-in (Chrome and/or Firefox) on the production
   build: the returning page must show **My Profile**, keep the session after a
   refresh, and show **no** banner. The agent did not run a real desktop OAuth
   round trip.
2. Job re-verification: 0 jobs are publishable on 2026-12-10 because every
   published record is outside the 7-day review window. This is the deferred
   owner task and was not performed.

## Notes

- Page count 319 → 261 and live jobs 27 → 0 are date-driven (review window), not
  code. No content was re-verified or fabricated.
- Owner decisions untouched: B-02 untracked, B-08 unmoderated, B-03/04/06
  WAITING, B-05 logout retest, B-07 DEFERRED, tar deferred, mapping PROPOSAL ONLY.
