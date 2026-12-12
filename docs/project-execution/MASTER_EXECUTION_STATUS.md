# FIWFH — Master Execution Status

**Updated:** 2026-12-11
**Repository:** `D:\OC Ai agent all file\FIWFH all files`
**Branch:** `main` · **Last audited code HEAD:** `a6443d8` (3-filter jobs panel) · `origin/main` in sync (docs-only commits land after this audit and do not invalidate the recorded state; this file does not chase its own docs-commit hashes)

## Current phase — PHASE 2 COMPLETE; PHASE 1/5 + GUIDES/SEARCH + COMMUNITY + SECURITY + AUTOMATION-ARCHITECTURE + DEPENDENCY REMEDIATION COMPLETE (Batch 19) + POST-REMEDIATION GATES RE-RUN (Batch 20) + P5 CRITICAL ADVISORY CLEARED (Batch 21) + `tar` DEFERRAL ACCEPTED & AGENT-SIDE WORK CLOSED (Batch 22) + FALSE REDIRECT BANNER FIXED (Batch 23) + REDIRECT-PRIMARY SIGN-IN ON EVERY DEVICE (Batch 24) + SAME-ORIGIN AUTH HANDLER + STATE-RESTORE FALLBACK DEPLOYED AND VERIFIED LIVE (Batch 25) + JOBS REPUBLISHED (Batches 26/27) + BASIC FIXES LIVE (2026-12-11)
**26 real jobs are live on 2026-12-11** (Batch 26 `8ac2b1f` = 15 records, Batch 27 `6f441ac` = 11 records), review due **2026-12-17**. Statements that say "0 jobs live on 2026-12-10" describe the Batch 25 tree and are **historical**. The remaining records are EXPIRED or NEEDS_REVIEW and intentionally hidden by the publication gate. Phase 1 registry audit (`PHASE1_REGISTRY_AUDIT.md`), Guides/Search audit (`PHASE_GUIDES_SEARCH_AUDIT.md`), per-route accessibility/SEO audit (`PHASE5_ACCESSIBILITY_AUDIT.md`), community readiness audit (`COMMUNITY_MODERATION_OWNER_REVIEW.md`) and the security/dependency audit (`SECURITY_AUDIT_2026_12.md`) are complete: remaining gaps are evidence-blocked, no fabricated data added. Batch 09 fixed the only real defect found (h1→h3 heading skips on the Guides/Regions/Sectors index cards) and added `npm run qa:a11y`. Batch 10 verified all four owner-supplied community links read-only, removed stale "not open yet" copy, tightened link validation from host-only to host+invite-path, and replaced implied moderation with honest reporting wording. Batch 11 adds the security audit, the rollback/architecture reference and an enforced static page-weight budget (`npm run qa:budget`) — no application behaviour changed. Batch 12 syncs `AGENTS.md` with the real gates. Batch 13 adds the dependency triage, the automation architecture proposal and the final completion report — all read-only, no upgrade, no activation. Job-to-occupation mapping remains `PROPOSAL ONLY` (`JOB_TO_OCCUPATION_MAPPING_PROPOSAL.md`) — no writes.

## Current checkpoint — 2026-12-11 (jobs, basic fixes, auth/GA4 close-out)

Gates measured on the `a6443d8` tree: `npm run check` **150 files 0/0/0** · `npm test` **256/256** (247 tracked + 9 untracked collector) · `npm run build` **317 pages** · `npm run check:links` **317 HTML / 74,570 links, 0 problems** · `qa:a11y` **0 findings** · `qa:budget` **7/7**. `qa:interaction` **82/83**: the only failure is an unrelated helper bug in `publishedCounts()` (it splits frontmatter on `---`, and the Maersk Workday URL contains `---`, so 25 of 26 cards are counted). No code path for the filter change is affected.

### Domain change (2026-12-12)
- **Primary domain is now `https://fiwfhly.cv`** — canonical/OG/hreflang/RSS/sitemap defaults in code (`astro.config.mjs`, `src/data/site.ts`, scripts, tests). **`https://fiwfh.vercel.app` remains a working secondary domain** on the same Vercel project and serves the same build (with canonicals pointing at the primary).
- **Auth is domain-agnostic:** `createAuthController` derives `authDomain` from `window.location.hostname` at runtime, so the same-origin `/__/auth` handler flow works on either host.
- **Owner steps still required:** point registrar DNS for `fiwfhly.cv` at Vercel (public DNS returned NXDOMAIN when checked on 2026-12-12), set `PUBLIC_SITE_URL=https://fiwfhly.cv` in Vercel Production env and redeploy (build-time canonicals), add `fiwfhly.cv` to Firebase authorized domains, register `https://fiwfhly.cv/__/auth/handler` as an OAuth redirect URI, and add `fiwfhly.cv/*` to the browser API-key referrer restriction.

### Job republication (supersedes every "0 live jobs" statement)
- **Batch 26 — `8ac2b1f`** re-verified and republished **15 real job records**.
- **Batch 27 — `6f441ac`** re-verified and republished **11 real job records**.
- Total **26 live** on 2026-12-11; `reviewDueAt` **2026-12-17**. Re-verification is required before that date or the publication gate hides them again. Nothing was fabricated; each record carries its opened source.

### Basic-fixes batch (live)
- **Jobs filters: 15 → 4 → 3.** The final panel is **Country, Sector, Experience level**. Keyword search, sort, result count, clear/reset, empty state and URL state keep working. The Min salary filter was removed in the 3-filter step (`a6443d8`) because comparing listings in different currencies without conversion is misleading; an old `?min=` URL is ignored, not broken. Salary display on cards and detail pages is unchanged.
- **Truthful Apply CTA labels** (`a0f78de`, `77797de`): direct vacancy → **Apply Now**, employer career page → **Apply on the employer site**, aggregator/article → **Apply at original source**, each with its Bengali equivalent, on the job detail page **and** job cards.
- **Job detail core facts first** (`a0f78de`): salary, apply-by date, country/location, experience/education and language, plus the Apply action, appear before the full detail sections.

### Batch-numbering clash (annotated, history not rewritten)
"Batch 26" was used twice. **`8ac2b1f` = job-republication batch (15 records)** and **`a0f78de` = basic-fixes batch**. They are different commits with different scope and both keep their original messages. **`6f441ac` = Batch 27 (11 records).**

### Auth, GA4 and API-key close-out (owner-verified)
- **B-05 CLOSED; Android `redirect-result-null` RESOLVED.** Root cause was the missing OAuth redirect URI, not a code defect: `https://fiwfh.vercel.app/__/auth/handler` was not registered in Firebase. After registering it the owner verified **sign-in, logout and re-login on desktop and Android**.
- **Firebase authorized domains confirmed:** `localhost`, `fiwfh-e4486.firebaseapp.com`, `fiwfh-e4486.web.app`, `fiwfh.vercel.app`. (`fiwfhly.cv` must be added by the owner for the new primary domain — see Domain change above.)
- **B-06 CLOSED.** The GA4 measurement ID was corrected to `G-MH19HFP8FF` (`1d1e425`); the owner verified **Realtime is receiving events**.
- **S-1 done.** The Firebase browser API key is HTTP-referrer restricted to `fiwfh.vercel.app/*` and `localhost`. **Vercel preview deployment URLs are not included** in the restriction. (`fiwfhly.cv/*` must be added by the owner, or Firebase calls from the primary domain will be rejected.)

### Still open (owner)
- **B-03 / B-04** — cross-device Firestore sync and cross-device account persistence remain **unverified**.
- **B-07** — automation activation stays **DEFERRED** and needs explicit owner approval.
- **Google Search Console** — not set up.
- **Job re-verification** — required before **2026-12-17** for the 26 live records.
- **Public broadcast** — pending the owner; the announcement copy is ready.

See `JOB_REVERIFICATION_BATCH_01.md` … `JOB_REVERIFICATION_BATCH_05.md`.

## Verified facts — HISTORICAL (re-checked 2026-12-10, Batch 25; superseded by the 2026-12-11 checkpoint above)
- `npm test`: **250/250** (241 tracked + 9 in the untracked collector suite) · `npm run check`: 149 files, 0 errors/warnings/hints. The 9 collector tests remain intentionally untracked by owner decision B-02.
- `npm run build`: **261 pages and 0 live job pages**. This is a date-driven gate state, not code: on 2026-12-10 every published record is past its 7-day review window (`lastVerifiedAt` ≤ 2026-11-30 → review due ≤ 2026-12-07), so `isPubliclyEligible()` hides them. Re-verification is the owner's deferred task and was **not** performed.
- Batch 25 gates: `check:links` 261 HTML / 60,904 links · `qa:a11y` 0 findings · `qa:budget` 7/7. The wider visual/interaction/account/cross-browser/welcome suites were last measured on the Batch 24 tree: visual 190/0, interaction 68/68, account 242/242, cross 66 renders + 33 homepage checks (0 problems), welcome 47/47. Zero-job listing checks skip by design; the Batch 24 filter fix restored the three `?language=` checks (65 → 68).
- `qa:live` against production: **34/34 after the Batch 25 deploy** (`ba443f1`); `/profile/` and `/bn/profile/` emit `"authDomain":"fiwfh.vercel.app"`, and `/__/auth/handler` + `/__/auth/iframe` answer HTTP 200 through the Vercel rewrite. See the Batch 25 proof below; `qa:live` does not exercise a real Google OAuth round trip.
- `npm audit` after P5: **15 (0 critical / 1 high / 14 moderate / 0 low)** — the critical `websocket-driver` advisory is cleared; the 1 high `tar` advisory is **deferred by owner decision and accepted as residual risk** (Batch 22, `GHSA-25mm-r35j-6hgm`).
- Production `https://fiwfh.vercel.app/` answers HTTP 200 and has **0 live jobs** on 2026-12-10: all published records are past their 7-day review window (`singapore-food-supervisor-vienna` crossed `2026-12-02`; the rest were verified by 2026-11-30). Owner re-verification is the unblocking task and was **not** performed here.
- **Owner-reported real-device results on the Batch 25 build:** desktop Chrome Google sign-in **WORKS**. Android Chrome still shows `redirect-result-null` after returning from Google; the owner is handling the Android-specific fix separately. These are owner reports, not agent-run OAuth tests. Current-build logout retest **B-05 remains open**.
- Batch 09 release: code `84944a3`, docs `8d004a3`, Vercel Git auto-deploy; live `/regions/` serves the `<h2>` cards
- Batch 10 code: `68cc6f1` (community copy + link gate); docs `f5f8577`, Vercel Git auto-deploy verified — live `/community/` serves all four owner invite URLs, the new moderation wording and no stale "group opens" copy; `qa:live` 34/34 after the deploy
- Batch 11: docs + `scripts/performance-budget.mjs` + `tests/performance-budget.test.mjs` only; no `src/`, `public/` or config change, so the served HTML is identical to the Batch 10 build
- Batch 11 release: gate `52f6897`, docs `530fdd0`; later docs-only commits (Batch 12 `92dc613`, Batch 13 `512f78a` and this record) follow. Vercel builds `main` through its Git integration. Verified from here: the live site answered HTTP 200 and `qa:live` 34/34 after the push. **Not verified from here:** the new deployment's Ready state in the Vercel dashboard — the local `VERCEL_OIDC_TOKEN` is not accepted by the Vercel REST API (403), so the deployment record itself was not read
- Page count moved 323 → 321 for a date reason, not a code change: `chile-sap-specialist-glencore` had `deadline: 2026-11-30` and its EN+BN detail pages are no longer generated on 2026-12-01. A clean build of the pre-Batch-10 HEAD today also produces 321, so the drop is not caused by Batch 10.
- Security: no private key, service account or token in the tracked tree; `.env` never committed; after Batch 19 `npm audit` measured **14 vulnerable packages (0 critical / 0 high / 14 moderate / 0 low)**, all in the local `firebase-tools` CLI chain with no upstream fixed release; the pre-Batch-19 count was 24 (2/7/14/1). **Batch 20 re-audit (same lockfile): 16 — 1 critical (`websocket-driver` 0.7.5, Node-only) + 1 high (`tar` 7.5.23, CLI chain) + the same 14 moderate.** **Batch 21 / phase P5 (`0dd40d9`) cleared the critical advisory only: `websocket-driver` 0.8.3 via a `faye-websocket`-scoped override (which forces `websocket-extensions` 0.3.0), audit now 15 (0 critical / 1 high / 14 moderate / 0 low).** The `tar` high advisory stays deferred pending a separate breaking-major decision. Per-package classification, the applied phases and the P5 evidence are in `DEPENDENCY_TRIAGE.md` §8–§10; CSP still allows `'unsafe-inline'` (structural)
- Batch 12 (doc hygiene): `AGENTS.md` lists `qa:a11y` + `qa:budget` in its commands and pre-finish checklist, the stale `qa:interaction` count is corrected to 80, and its doc index points at this file, `ROLLBACK_AND_ARCHITECTURE.md`, `SECURITY_AUDIT_2026_12.md` and `PERFORMANCE_BUDGET.md`; `tests/performance-budget.test.mjs` fails if those lines vanish. Reference scan over 69 Markdown files: 0 missing `docs/`/`src/`/`scripts/`/`tests/` targets. Docs only.
- **Batch 13 (read-only proposals)**: `DEPENDENCY_TRIAGE.md` classifies all 24 vulnerable packages as runtime / build-time / dev-only and confirms only the Firebase trio reaches a shipped chunk, with `@grpc/grpc-js` absent from every JS file in `dist/`; **no upgrade and no `package.json`/lockfile change**. `AUTOMATION_ARCHITECTURE_PROPOSAL.md` compares scheduled rebuild vs Firestore delivery vs separate ingestion, recommends the scheduled rebuild with the human-merge gate, and states that nothing was activated (the workflow file stays untracked and unmerged). `FINAL_COMPLETION_STATUS_REPORT.md` splits VERIFIED / VERIFIED WITH LIMITS / NOT VERIFIED / DEFERRED / NEEDS THE OWNER and says explicitly that the project is **not** complete. Guarded by `tests/governance-docs.test.mjs` (4 tests then, 7 after Batch 14).
- `npm test` counts include **9 tests from the untracked collector suite**, so the committed repository runs 227, not 236. Measured: 216 vs 225 at `b365003`; 219 vs 228 at `b561a59`; 223 vs 232 at `c8b79e5`; 224 vs 233 at the Batch 16 commit; unchanged in Batch 17 (no tracked test added); 226 vs 235 at the Batch 18 commit; 227 vs 236 at the Batch 19 commit (`CLEAN_CLONE_VERIFICATION.md`). Since Batch 17 this is the **documented, owner-chosen state** (B-02 = keep untracked), not a bookkeeping risk: 236 is the working-tree number only.
- Documentation conflict **resolved by owner decision A (Batch 16)**: see B-11 in `BLOCKERS_AND_USER_INPUT.md`. The `AGENTS.md` "Real OAuth is untested" bullet inside §"Verified state (2026-11-14, v3.0.0)" (heading lines 246–250, bullet 285–286) stays untouched — it is correctly historical. The non-historical duplicate at `AGENTS.md` line 145 was updated in place to: Google sign-in implemented and owner-tested (2026-11-29, current auth code), with cross-device persistence and a current-build logout retest still unverified. **No new verification was run**; B-05 remains `WAITING_FOR_USER` for that logout retest.
- **Batch 14 (owner runbook + clean clone)**: `PROJECT_STATUS.md` and `DECISION_LOG.md` now open with a historical banner that points at this file and says the old numbers (68 jobs, 397/323 pages, 145/209 tests) are not current — **the sign-in claim text itself was not edited** (B-11 stays with the owner). `CLEAN_CLONE_VERIFICATION.md` records a real `git archive` of `b365003` + `npm ci` + `npm test`: **216/216 with zero collector files** (working tree was 225; delta = the 9 untracked tests). `OWNER_ACTION_RUNBOOK.md` gives one section per open blocker (B-02, B-11/B-05, B-08, B-10, account persistence, GA4, plus automation and API-key restriction) with why / URL / steps / what is shareable / what must stay secret / how to verify, and contains no credential. Guarded by `tests/governance-docs.test.mjs` (7 tests).
- **Batch 15 (conflict classified, next action corrected)**: B-11 is recorded as a **time-based classification, not a factual contradiction** — the `AGENTS.md` "real OAuth is untested" sentence inside §"Verified state (2026-11-14, v3.0.0)" (heading 246–250, bullet 285–286) is historical and correctly labelled, while `PROJECT_STATUS.md` line 45 (2026-11-20) supersedes it. The same sentence also survives at `AGENTS.md` line 145 outside that section, so B-11 stays `NEEDS_USER_INPUT`; **no `AGENTS.md` text was edited and no new verification was claimed**. B-05 is narrowed to a **logout re-test on the current build** (recorded logout evidence is 2026-11-20, before `c9ee934`; sign-in has a 2026-11-29 record). `MASTER_EXECUTION_STATUS.md` "Next exact action" no longer asks for Phase 3/4/5 expansion: those gaps are EVIDENCE-BLOCKED in `PHASE1_REGISTRY_AUDIT.md` and `PHASE_GUIDES_SEARCH_AUDIT.md`, so the next action is the ordered owner decisions. `FINAL_OWNER_DECISION_SUMMARY.md` lists them on one page with runbook links. Guarded by `tests/governance-docs.test.mjs` (11 tests).
- **Batch 16 (owner decision A)**: B-11 is **RESOLVED** as a time-based classification. Current fact: Google sign-in works on the current auth code (2026-11-29 Android record); the 2026-11-20 sign-in/logout record predates `c9ee934` and is historical. `AGENTS.md` line 145 (the only non-historical copy) now reads *"Google sign-in is implemented and owner-tested (2026-11-29 Android record, current auth code); cross-device persistence and a current-build logout retest remain unverified."* The v3.0.0 snapshot is untouched. **B-05 stays `WAITING_FOR_USER`** — current-build logout is not verified. No `src/`, `public/` or config change, no account touched, no new verification claimed.
- **Batch 17 (owner decision B-02 = Option A)**: the 9 collector/automation files stay on disk and **untracked by choice**. Nothing was staged, committed, merged, scheduled, executed or deleted; `.github/workflows/collect-jobs.yml` remains untracked so no daily run exists. Committed repository: **224 tests**; working tree: **233** (the difference is exactly the 9 untracked collector tests). Automation stays `DEFERRED`, and a future ingestion/automation feature needs a new owner decision — this one authorises no activation, publishing or daily run.
- **Batch 18 (owner decision B-08 = Option A)**: the community is **explicitly UNMODERATED**. The four owner-supplied invite URLs and `src/data/community.ts` are unchanged (informational links only); `/report/` stays the single intake route; no group was joined, no admin action taken, no third-party content read or modified. One honest-copy correction was made in **both languages** in `src/i18n/ui.ts`: "FIWFH cannot read every message…" implied partial reading, so it now states plainly that FIWFH does not moderate the groups. The seven conditions in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §6 are unchanged and still gate any future "actively moderated" wording. Guarded by `tests/community.test.mjs` and `tests/governance-docs.test.mjs`.
- **Batch 19 (owner decision B-10 = dependency phases P0–P4, applied sequentially)**:
  P0 `cross-spawn` 7.1.2 (override; 321-page build byte-identical) → P1 `sharp`
  0.35.6 (override so Astro's optional copy also moved; `npm run og` byte-identical)
  → P2 `astro` 7.4.13 with `src/content.config.ts` moved to `astro/zod` + `z.url()`
  and a CSS-target pin (`chrome103/edge103/firefox101/safari16.3`) so Astro 7's
  Lightning CSS does not rewrite breakpoints into `@media (width<=…)` → P3
  `firebase` 13.4.0 plus scoped `@firebase/firestore → @grpc/grpc-js 1.13.6`
  (no firebase release ships a fixed grpc-js yet) and a `@firebase/app` 0.16.7
  dedupe pin → P4 no change: `firebase-tools` 15.37.0 is already the newest
  release and its 14 moderate chain advisories have no upstream fix. `npm audit`:
  24 → 14, 0 critical, 0 high. No downgrade was taken (`firebase@9.14.0` and
  `firebase-tools@13.11.2` remain rejected). Every phase was committed, pushed and
  gate-checked on its own (`59d7179`, `f5e6ae6`, `cec7567`, `9937ecb`).
  Guarded by `tests/governance-docs.test.mjs`.
- **Batch 19 live verification (2026-12-01)**: after the four dependency commits
  plus the docs commit were pushed, `npm run qa:live` passed **34/34**. The served
  build is the Astro 7 output, not a cached older one: `/` links
  `_astro/Home.DZiq-AiW.css` and `_astro/MainLayout.B9vtQbvD.css` (the pre-Batch-19
  names were `_path_.*.css`), both stylesheets contain **0** `width<=` range
  queries and 46/16 `max-width` rules, `/profile/` is still `noindex`, and the
  header language switch still reads ENG / BN with all 46 job languages in the
  menu. The Vercel dashboard "Ready" state itself was **not** read (the local
  OIDC token returns 403), so only the live responses were verified.
- **Batch 20 (post-remediation verification, 2026-12-02, no `src/` change)**:
  - `qa:cross` **66 renders + 33 homepage checks, 3 engines, 0 problems** and
    `qa:welcome` **49/49** — the two gates Batch 19 could not run. The welcome
    gate needs a placeholder Firebase build; the default build was restored
    afterwards and `dist/` contains no placeholder config.
  - The Batch 19 P2 anomaly (50 `<li>` items 3.42 px narrower) is **accepted as
    harmless whitespace normalisation**: Astro 7 drops whitespace-only text nodes,
    which removes one collapsed space before the breadcrumb separator. Measured
    evidence: only 8 of 50 items differ (the two breadcrumb items on `/jobs/` and
    `/guides/` at 390 and 1280 px); every affected `<li>` is a breadcrumb; the
    header, the open phone panel and the breadcrumb crop render **0 differing
    pixels**; no overflow at 390 px. No CSS was added.
  - Overrides re-verified installed: `@grpc/grpc-js 1.13.6` (root; nested copies in
    the `firebase-tools` chain stay 1.14.7), `@firebase/app 0.16.7`, `cross-spawn
    7.1.2`, `firebase 13.4.0`, `firebase-tools 15.37.0`, `sharp 0.35.6`, `astro
    7.4.13`. No downgrade. The grpc range exception remains recorded with its
    revert trigger (`DEPENDENCY_TRIAGE.md` §9).
  - `npm audit` re-measured: **16 (1 critical / 1 high / 14 moderate / 0 low)**,
    two advisories newer than the Batch 19 audit; both dev/Node-only, neither in
    `dist/`, no new bump or override (`DEPENDENCY_TRIAGE.md` §9).
  - `qa:live` after the docs push: **34/34** against
    `https://fiwfh.vercel.app` (the docs commit does not change the built output).
- **Batch 21 (owner-approved dependency phase P5, 2026-12-02)**: cleared **only**
  the critical `GHSA-v36f-rjg3-3v46` advisory. Path confirmed as
  `firebase → @firebase/database → faye-websocket@0.11.4 → websocket-driver`;
  `faye-websocket` declares `websocket-driver >=0.5.1`, so the fix is semver-safe.
  Applied a `faye-websocket`-scoped override to `websocket-driver 0.8.3`
  (`0dd40d9`); 0.8.3 requires `websocket-extensions >=0.2.0`, so that entry moved
  0.1.4 → 0.3.0 as a required consequence. `npm audit` **16 → 15 (critical 1 →
  0)**; the `tar` high advisory and the 14 moderate CLI advisories are unchanged.
  A 549-file `dist/` sha256 manifest showed **0 added / 0 removed / 0 changed**
  files, and no `dist/` file references `websocket-driver`. All gates passed
  (236 tests, 321 pages, 75,954 links, a11y 0, budget 7/7, visual 190/0,
  interaction 80/80, account 256/256, welcome 49/49, cross 0 problems,
  live 34/34). Detail: `DEPENDENCY_TRIAGE.md` §10.
- **Batch 22 (owner decision B-10 / `tar` = OPTION A, 2026-12-02)**: the remaining
  high advisory `GHSA-25mm-r35j-6hgm` (`tar@7.5.23`) is **kept deferred as an
  OWNER-ACCEPTED residual risk** — **no dependency, lockfile, page, copy, account,
  Firebase flag or invite changed**. No breaking-major `tar` override was forced:
  `firebase-tools@15.37.0` declares `^7.5.21` and `node-gyp@13.1.0` declares
  `^7.5.7`, so both parents cap at 7.x. `tar` is Node/CLI-only and absent from
  `dist/`, which bounds exposure without making the advisory harmless. Final audit
  truth pinned: **15 (0 critical / 1 high deferred / 14 moderate / 0 low)**.
  Recorded as accepted (not hidden) in `BLOCKERS_AND_USER_INPUT.md`,
  `DEPENDENCY_TRIAGE.md` §11, `SECURITY_AUDIT_2026_12.md`,
  `FINAL_OWNER_DECISION_SUMMARY.md`, `OWNER_ACTION_RUNBOOK.md` §4,
  `FINAL_COMPLETION_STATUS_REPORT.md` and `tests/governance-docs.test.mjs`.
  Docs/test-only; CSP `'unsafe-inline'` unchanged; not a security certification.
- **Batch 23 (owner-reported defect, 2026-12-03)**: fixed the false
  **"Google returned to FIWFH but the sign-in result was not found"** banner
  (`redirect-result-null · redirect-result · redirect · redirect:null`) that
  appeared after a **successful** redirect sign-in. Root cause: the global
  bootstrap retried unconditionally, and the retry loop re-read the
  single-consumption `getRedirectResult()`, which resolves `null` after a success,
  so a real success was replaced by a false failure. Fix in
  `src/lib/account-session.ts` (definitive outcome recorded by
  `createRedirectCompletion`; `retry()` returns immediately after success or a
  real error; only a genuinely empty read runs the bounded retries; new
  `redirectResultSettled()`) and `src/scripts/auth-bootstrap.ts` (retry only when
  the first outcome has no user and no error, same guard on `pageshow`). Success
  still clears the banner. 6 new regression tests in
  `tests/redirect-auth.test.mjs`; **no Firebase API, dependency, credential,
  copy or page change**. Gates: 242 tests, 319 pages, 75,448 links, a11y 0,
  budget 7/7, visual 190/0, interaction 80/80, account 256/256, welcome 49/49,
  cross 0 problems, live 34/34. **Real Google redirect not retested by the agent**
  — owner verification pending.
- **Batch 24 (owner-reported desktop defect, 2026-12-10)**: desktop Chrome and
  Firefox still showed the false `redirect-result-null` banner after Batch 23.
  Diagnosis, in order: (1) the live `_astro/account-session.CP6AuwVw.js` served
  the Batch 23 settled guard, so the deploy was **not** stale; (2) `signIn()` was
  popup-first on desktop and only fell back to redirect when the popup was
  blocked — the failing desktop path; (3) `getRedirectResult()` can resolve
  `null` on return while the Firebase session was restored from persistence, and
  `completeRedirect()` treated that as a missing result. **Fix:** redirect is now
  the primary sign-in on **every** device (`signInWithRedirect` + `markRedirect`,
  popup-first removed); `clearRedirect()` removes the marker if the redirect
  never starts; `completeRedirect()` falls back to `auth.currentUser` when the
  redirect result is null but a session exists; `watchAccount()` clears a stale
  banner as soon as a user is present. Safe diagnostics log only the method, the
  flag state and allow-listed `auth/*` codes. 6 new regression tests; **no
  Firebase API, dependency, credential, persistence or page change**. Gates:
  248 tests, 261 pages (0 live jobs — date-driven review window, see above),
  60,904 links, a11y 0, budget 7/7, visual 190/0, interaction 68/68, account
  242/242, welcome 47/47, cross 0 problems, live 34/34 after deploy. A follow-up
  in the same batch keeps `?language=` filter state in the zero-job state
  (the grid is absent, so the script now runs on the form) and teaches
  `scripts/qa-live.mjs` to treat three listing checks as not-applicable at zero
  jobs rather than red. **Real desktop OAuth not run by the agent** — owner live
  check pending.
- **Batch 25 (same-origin Firebase auth handler + restored-session fallback, deployed 2026-12-10)**:
  `ba443f1` is live. `authDomain` is now derived from `PUBLIC_SITE_URL` (site host)
  instead of a separate `PUBLIC_FIREBASE_AUTH_DOMAIN`, so Firebase's redirect
  handler is served same-origin; `vercel.json` gained a `/__/auth/(.*)` →
  `https://fiwfh-e4486.firebaseapp.com/__/auth/$1` rewrite and kept the existing
  `/en` + `/en/(.*)` redirects and every header rule unchanged;
  `completeRedirect()` now waits for `authStateReady()` and falls back to a
  restored `auth.currentUser` when `getRedirectResult()` resolves `null`, so a
  restored session is not reported as a missing result. Gates on this tree:
  `npm run check` 149 files 0/0/0 · `npm test` 250/250 (241 tracked + the 9
  untracked collector tests) · `npm run build` 261 pages · `check:links` 261 HTML
  / 60,904 links · `qa:a11y` 0 findings · `qa:budget` 7/7 limits.
  **Deploy proof, measured after the deployment finished:** `qa:live`
  **34/34** against `https://fiwfh.vercel.app`; `/profile/` and `/bn/profile/`
  emit `"authDomain":"fiwfh.vercel.app"`; `/__/auth/handler` and
  `/__/auth/iframe` answer **HTTP 200** through the Vercel rewrite (both returned
  404 on the pre-Batch-25 deployment). The earlier Batch 25 `qa:live` run failed
  only the `?language=ja` filter check while production still served the previous
  build; on the finished deploy the same check passes
  (`value=ja`, `cards=0`, `chip=Japanese`), so it was deploy timing, not a code
  defect. **Not covered by `qa:live`:** `/__/auth/*` endpoints and emitted
  `authDomain` were verified separately. **Owner-reported real-device results on
  the Batch 25 build:** desktop Chrome Google sign-in **WORKS**; Android Chrome
  still shows `redirect-result-null` after return, and the owner is handling the
  Android-specific fix separately. These are owner reports, not agent-run OAuth
  tests. The current-build logout retest (B-05) remains open.
- Real Android G26 (Android 13, Chrome): Google sign-in verified 2026-11-29 (SIGNED IN, identity visible, refresh persists, drawer shows My Profile)
- Content: 82 job files, 68 historically published + 14 demo; **26 live on 2026-12-11** (Batches 26/27), review due 2026-12-17. The older "28 currently publishable" and "0 live on 2026-12-10" figures are historical.

## Open security/performance items (not defects fixed here)
- `SECURITY_AUDIT_2026_12.md` §6: API-key referrer restriction (owner), CSP nonce/hash pipeline (design change), Firestore emulator tests (no Java here). Major dependency upgrades were resolved in Batch 19 (B-10); the 14 remaining moderate advisories are upstream `firebase-tools` chain items with no fixed release. Phase P5 (Batch 21) cleared the critical `websocket-driver` advisory; the high `tar` advisory (`GHSA-25mm-r35j-6hgm`) is **deferred by owner decision B-10 / OPTION A and recorded as an owner-accepted residual risk** (Batch 22) — not fixed, not hidden. Both `tar` consumers cap at `tar` 7.x, so the fixed 8.x needs a separate breaking-major decision, and the package is absent from `dist/`. Evidence: `DEPENDENCY_TRIAGE.md` §10–§11.
- `PERFORMANCE_BUDGET.md` §4: forced-colors mode and real screen-reader passes are **NOT TESTED**; no Lighthouse/CrUX field data. Never claim accessibility or security certification.

## Completed earlier (do not redo)
Welcome modal, compact mobile drawer, Google sign-in + safe diagnostics, redirect retry single-owner, main navigation, EN/BN, account UI, Firestore rules, community links, visual QA, zero-job QA robustness, automation fixture.

## Agent-side work — COMPLETE as of Batch 25 (2026-12-10)
Every item the agent can build or verify from the repository is done and green.
This is **not** a project-completion claim; what remains is listed under
"Pending — WAITING_FOR_USER" and "Deferred" below, and it is owner-only.

- **Phase 0–5**: complete. Phase 1 registry audit and Phase 5 accessibility/SEO
  audit are written; the remaining Phase 1/3/4 coverage gaps are **EVIDENCE-BLOCKED**
  (`PHASE1_REGISTRY_AUDIT.md`, `PHASE_GUIDES_SEARCH_AUDIT.md`) and will not be
  filled with invented facts.
- **Guides / Search**: complete (Batch 08), including the honest empty state.
- **Community**: complete and **explicitly UNMODERATED** (B-08, Option A); the four
  owner-supplied invites are informational only and `/report/` is the single route.
- **Security / accessibility / SEO / performance gates**: complete and recorded in
  `SECURITY_AUDIT_2026_12.md`, `QA_AND_VERIFICATION_REPORT.md` and
  `PERFORMANCE_BUDGET.md`; `qa:a11y` 0 findings, `qa:budget` 7/7. Real screen
  readers, forced-colors and field Core Web Vitals remain **NOT TESTED** and are
  never claimed.
- **Dependencies P0–P5**: complete. P0–P4 (Batch 19) plus P5 (Batch 21, critical
  `websocket-driver` cleared). The one remaining high `tar` advisory is
  **owner-accepted and deferred** (Batch 22, Option A), and the 14 moderate
  `firebase-tools`-chain advisories are **WAITING FOR UPSTREAM**.
- **Automation architecture**: **PROPOSAL ONLY** — nothing activated, no schedule,
  no writes, no merged workflow (`AUTOMATION_ARCHITECTURE_PROPOSAL.md`).
- **Sign-in redirect banner**: fixed in Batch 23, hardened in Batch 24 and
  deployed same-origin in Batch 25. Redirect is now the primary path on every
  device, the handler is proxied on `fiwfh.vercel.app/__/auth/*`, and a restored
  session is no longer reported as a missing redirect result. **Resolved
  2026-12-11:** the remaining failure was the unregistered OAuth redirect URI
  (`https://fiwfh.vercel.app/__/auth/handler`), not the code. After registering
  it the owner verified sign-in, logout and re-login on desktop and Android.
- **Job → occupation mapping**: **PROPOSAL ONLY** — `JOB_TO_OCCUPATION_MAPPING_PROPOSAL.md`;
  no bulk mapping applied.

## Pending — WAITING_FOR_USER
- Cross-device Firestore sync (B-03) and display-name/Saved/Favorites/Preferences persistence on another device (B-04) remain **unverified**; they require owner-authenticated sessions. No real owner account was touched in code-level work.
- **B-05 is CLOSED and the Android issue is RESOLVED** (owner verified sign-in, logout and re-login on desktop and Android after the missing redirect URI `https://fiwfh.vercel.app/__/auth/handler` was registered). **B-06 is CLOSED** (`G-MH19HFP8FF`, Realtime verified by the owner). **S-1 is done** (browser API key referrer-restricted to `fiwfh.vercel.app/*` and `localhost`; Vercel preview URLs are not included).
- **Google Search Console** — not set up.
- **Job re-verification** — required before **2026-12-17** for the 26 live records.
- **Public broadcast** — pending the owner; the announcement copy is ready.
- Automation activation (B-07): `DEFERRED`; needs an explicit owner approval before any schedule, write or publish path exists.

## Deferred
- Automation activation (schedule writes / publish) — requires explicit owner approval; collector files remain untouched and untracked by decision B-02. No workflow is merged, so no scheduled run exists.
- 9 collector files — **kept untracked by owner decision B-02 (Option A)**; never modified, staged or committed. Automation remains `DEFERRED`: this decision does not authorise activation, publishing or a daily run.
- Community moderation responsibility (B-08) — **RESOLVED by owner decision A (2026-12-01): the community is explicitly UNMODERATED.** Invites are informational only; no public string may say or imply FIWFH moderates, vets or responds inside the third-party groups. The seven conditions in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §6 remain the evidence requirements for any future "actively moderated" wording.

## Next exact action
**Nothing on the site needs building.** Phase 1 (second occupation identity, subsectors, extra country profiles, aliases), the Phase 3/4 coverage gaps (skills on live jobs, aliases/local titles) and any new guide content are **EVIDENCE-BLOCKED**, not unfinished work: `PHASE1_REGISTRY_AUDIT.md` §"Missing / evidence-blocked" records that the repo holds no verified evidence for them, and `PHASE_GUIDES_SEARCH_AUDIT.md` marks new guide content and occupation aliases `EVIDENCE-BLOCKED`. Filling them would mean inventing a fact (golden rule 2). Do **not** generate pages for those gaps.

The next action is an **owner decision**, in this order:
1. **Job re-verification before 2026-12-17** — the 26 live records are inside their 7-day window until then.
2. **B-03 / B-04** — cross-device account persistence, requiring a real authenticated session on a second device.
3. **B-07** — automation stays `DEFERRED`; activating it needs an explicit approval.
4. **Google Search Console** setup and the **public broadcast** (announcement copy ready).

**All agent-side work is complete as of 2026-12-11.** Nothing else is waiting on an
agent. (B-02, B-05, B-06, B-08, B-10, B-11 and S-1 are resolved; the dependency
P0–P5 work is done. The 14 moderate `firebase-tools` advisories are upstream-only
and are re-checked when that CLI publishes a release, not by an owner decision.
Phase P5 closed the critical `websocket-driver` advisory on 2026-12-02. The
remaining high `tar` advisory (`GHSA-25mm-r35j-6hgm`) is an **owner-accepted
residual risk** by decision B-10 / OPTION A: both consumers cap at `tar` 7.x, so
clearing it needs a separate breaking-major decision, and the package never
reaches `dist/`.)

**Owner checks still owed:**
1. **Job re-verification before 2026-12-17** — 26 records are live today; the
   publication gate hides them once the 7-day window closes.
2. **Google Search Console** — not configured.

One-page summary: `FINAL_OWNER_DECISION_SUMMARY.md`; steps, URLs and share/secret rules: `OWNER_ACTION_RUNBOOK.md`. After any approved change, run the gates and update this file. No question unless an irreversible, paid or externally visible action is required. For any revert or job restore, follow `ROLLBACK_AND_ARCHITECTURE.md`; for weight, run `npm run qa:budget` against `PERFORMANCE_BUDGET.md`.
