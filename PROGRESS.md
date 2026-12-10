# PROGRESS — Batch 26 (jobs filter simplification + Apply CTA + job detail core facts)

**Status:** IN PROGRESS (uncommitted) · local changes only

## Task

Three owner-requested changes to the FIWFH jobs UI:

1. Simplify jobs page filters to exactly four: Country, Sector, Min salary, Experience level.
2. Make the Apply button label clear — "Apply Now" style, truthful to destination type.
3. Job detail page: show core facts + Apply button first, full details below.

## The 3 changes and their status

| # | Change | Status | Files changed | Evidence from diff |
|---|--------|--------|---------------|-------------------|
| 1 | Jobs page filters reduced to 4 (country, sector, min salary, experience) | ✅ DONE | `src/components/JobFilters.astro`, `src/views/JobsIndex.astro`, `scripts/qa-interaction.mjs`, `src/i18n/ui.ts` | `JobFilters.astro` now renders only `f-q`, `f-country`, `f-sector`, `f-min`, `f-experience` (language stays as hidden state). Removed: region, job type, verification, qualification, verified-only, international applicants, Bangladesh eligibility, visa support, currency, pay period, max salary. `JobsIndex.astro` passes only `experienceValues` to `JobFilters`. QA test `scripts/qa-interaction.mjs` asserts exactly 4 filter controls and that removed controls are absent from DOM. |
| 2 | Apply button label clear ("Apply Now" style, truthful by destination) | ⚠️ PARTLY DONE | `src/views/JobDetail.astro`, `src/utils/application-destinations.ts`, `src/i18n/ui.ts` | `JobDetail.astro` now computes `applyLabel` via new `applyCtaKind()`: direct vacancy → "Apply Now", employer career page → "Apply on the employer site", aggregator/article → "Apply at original source". Translation strings added in `src/i18n/ui.ts`. **NOT YET DONE:** `src/components/JobCard.astro` still uses the old hard-coded label — no change in its diff. |
| 3 | Job detail page: core facts + Apply button first, full details below | ✅ DONE | `src/views/JobDetail.astro`, `src/i18n/ui.ts` | `JobDetail.astro` now renders a `coreFacts` section (salary, apply-by deadline, country & location, experience & education, language) before the rest of the page. New CSS `.core-facts`, `.core-facts-grid`, `.core-facts-cta` styles added. Apply button block appears after core facts. Translation strings `job.coreFacts`, `job.coreFactsHint`, `job.coreSalary`, `job.coreDeadline`, `job.coreLocation`, `job.coreRequirement`, `job.coreLanguage` added. |

## What remains to finish the batch

1. **Apply button label in JobCard** — `src/components/JobCard.astro` needs the same `applyLabel`/`applyCtaKind` treatment as `JobDetail.astro` so job cards also show truthful CTA wording.
2. **Run QA gates** — `npm run check`, `npm run build`, `npm run smoke`, `npm run test:auth`, and interaction QA (`scripts/qa-interaction.mjs`) to confirm nothing broke.
3. **Commit** — Stage and commit all 7 modified files with a descriptive message.
4. **Deploy (owner decision)** — Push to GitHub `main` and/or run `npx vercel deploy --prod` if the owner wants the changes live.

## Notes

- No project code was deleted or rewritten outside the 7 files above.
- Untracked new files exist (logs, scripts, docs) but are not part of this batch.
- The previous PROGRESS.md entries (Batch 24, Batch 25) are preserved below for history.

---

**Status:** COMPLETE and deployed (2026-12-10) · commit `ba443f1`

## Task

On Android Chrome a Google sign-in returned but settled as signed out
(`redirect-result-null`). Owner direction: serve Firebase's redirect handler on
the site's own domain, keep the Batch 23/24 single-owner and settled-result
guards, and wait for Firebase to restore its persisted session before treating a
`null` redirect result as a failure.

## What was done

- `src/lib/firebase-config.ts`: `authDomain` is derived from `PUBLIC_SITE_URL`
  (fallback `https://fiwfh.vercel.app`) instead of the separate
  `PUBLIC_FIREBASE_AUTH_DOMAIN` variable, so the handler is same-origin. Only
  `API_KEY`, `PROJECT_ID` and `APP_ID` remain required; `.env.example`,
  `docs/AUTH_SETUP.md` and `AGENTS.md` were updated to match.
- `vercel.json`: added the rewrite `/__/auth/(.*)` →
  `https://fiwfh-e4486.firebaseapp.com/__/auth/$1`. The existing `/en` and
  `/en/(.*)` redirects, the security headers and the CSP are unchanged.
- `src/lib/auth-client.ts`: `resolveRedirectUser()` awaits `auth.authStateReady()`
  and returns `auth.currentUser` when `getRedirectResult()` resolves `null`;
  `completeRedirect()` uses it. The redirect marker and single-flight consumer
  are unchanged.
- Tests: `tests/redirect-auth.test.mjs` covers the restore path (success after
  `authStateReady`, no banner), `tests/auth.test.mjs` pins the new config
  derivation and the Vercel rewrite, `tests/welcome.test.mjs` follows the new
  client behaviour.

## Gates

check 149 files 0/0/0 · tests 250/250 (241 tracked + 9 untracked collector) ·
build 261 pages · links 261 / 60,904 · a11y 0 findings · budget 7/7 ·
`qa:account` signed-out journey PASS.

## Deploy proof

Measured after the deployment finished, not while it was still building:

- `npm run qa:live`: **34/34** on `https://fiwfh.vercel.app`.
- `/profile/` and `/bn/profile/` emit `"authDomain":"fiwfh.vercel.app"`.
- `/__/auth/handler` → **200**, `/__/auth/iframe` → **200** (both were 404 on the
  previous deployment), served through the Vercel rewrite.
- The `?language=ja` filter check that failed on the pre-deployment run now passes
  (`value=ja`, `cards=0`, `chip=Japanese`). That failure was production serving
  the previous build, not a code defect.

## Remaining (owner only)

1. One real Android Chrome sign-in and one desktop sign-in on this build: after
   returning, the header must show **My Profile**, the session must survive a
   refresh, and no banner may appear. Then log out once (B-05).
2. Job re-verification: 0 jobs are publishable on 2026-12-10 because every
   published record is outside the 7-day review window. Deferred owner task, not
   performed.

`qa:live` does not perform the OAuth handshake, so a successful real sign-in is
**not** claimed here.

---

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
