# FIWFH — QA & Verification Report

**Updated:** 2026-12-10 · **Last audited HEAD:** `ba443f1` (Batch 25 same-origin auth handler; `qa:live` re-run after that deployment finished)

| Check | Result | Note |
|---|---|---|
| `npm test` | PASS 248/248 | Includes evidence, guides, i18n, SEO, community, budget-artifact, governance-doc and account tests. Batch 24 added 6 redirect-primary regression tests. 9 of the 248 live in the untracked collector suite; the committed repository runs 239 (`CLEAN_CLONE_VERIFICATION.md`: 216 vs 225 at `b365003`, 219 vs 228 at `b561a59`, 223 vs 232 at `c8b79e5`, 224 vs 233 at the Batch 16 commit, 226 vs 235 at `10a1e1e`, 227 vs 236 at `ed9bef5`) |
| `npm run check` | PASS 149 files, 0 errors / 0 warnings / 0 hints | Re-measured in Batch 24; the earlier 158 figure was not reproducible on the current tree, the result is 0/0/0 either way |
| `npm run build` | PASS 261 pages, 0 live job pages | Date-driven gate state: on 2026-12-10 every published record is past its 7-day review window. Re-verification is the owner's deferred task |
| `check:links` | PASS 261 HTML files, 60,904 internal links | |
| `qa:a11y` | PASS 0 findings | Per-route accessibility + SEO over all 261 pages; see `PHASE5_ACCESSIBILITY_AUDIT.md` |
| `qa:budget` | PASS 7/7 static limits | `PERFORMANCE_BUDGET.md`; measured 30.69 MB total, median HTML 85.2 KB, JS 0.63 MB. Live LCP/CLS/INP not measured |
| `qa:welcome` | PASS 47/47 | Re-run in Batch 24 with placeholder Firebase config; default build restored afterwards |
| `qa:interaction` | PASS 68/68 | Theme, language drawer, nav, hero search, guide search and the three `?language=` filter checks; pure listing checks skip in the honest zero-job state |
| `qa:account` | PASS 242/242 | Signed-out account journey, no fake user; listing checks skip in the zero-job state |
| `qa:visual` | PASS 190 renders, 0 problems | 19 page types × viewports × languages × themes |
| `qa:cross` | PASS 66 renders + 33 homepage checks, 0 problems | Chromium, Firefox, WebKit; re-run in Batch 24 |
| `qa:live` | PASS 34/34 | Production `https://fiwfh.vercel.app`; re-run on the finished Batch 25 deployment (`ba443f1`). `qa:live` itself does **not** request `/__/auth/*` — those were checked separately (see the Batch 25 section) |

## Batch 25 verification (2026-12-10)

Batch 25 makes the Firebase redirect handler same-origin so the post-redirect
session is not lost to cross-domain storage partitioning.

- **Change:** `authDomain` is derived from `PUBLIC_SITE_URL`
  (`fiwfh.vercel.app`) instead of a separate `PUBLIC_FIREBASE_AUTH_DOMAIN`;
  `vercel.json` proxies `/__/auth/(.*)` to
  `https://fiwfh-e4486.firebaseapp.com/__/auth/$1` while keeping the `/en`
  redirects and all header rules; `completeRedirect()` waits for
  `authStateReady()` and treats a restored `auth.currentUser` as the result when
  `getRedirectResult()` returns `null`.
- **Local gates on the tree:** check 149 files 0/0/0 · tests 250/250 (241 tracked
  + 9 untracked collector) · build 261 pages · links 261 / 60,904 · a11y 0
  findings · budget 7/7 · `qa:account` signed-out journey PASS.
- **Deploy proof (measured after the deployment finished):**
  - `npm run qa:live`: **34/34** against `https://fiwfh.vercel.app`.
  - `/profile/` and `/bn/profile/` emit `"authDomain":"fiwfh.vercel.app"`.
  - `/__/auth/handler` and `/__/auth/iframe` answer **HTTP 200** through the
    Vercel rewrite. Both returned **404** before this deployment, so the proxy is
    genuinely live and not a cached page.
  - The language-filter check that failed on the earlier run now passes:
    `{"hasSelect":true,"value":"ja","cards":0,"chip":"Japanese"}`. That earlier
    failure was production still serving the previous build, **not** a code
    defect — the same check passed on the Batch 24 deploy and the view code did
    not change in Batch 25.
- **Not verified by the agent:** a real Google round trip on Android Chrome or
  desktop. `qa:live` does not cover the OAuth handshake, and the owner's
  current-build logout retest (B-05) is still outstanding.

## Batch 24 verification (2026-12-10)

Batch 24 fixes the desktop (Chrome/Firefox) false
`redirect-result-null` banner that survived Batch 23.

- **Deploy check:** the live `_astro/account-session.CP6AuwVw.js` contained the
  Batch 23 settled guard (`redirectSucceeded`/`isSettled`), so production was not
  stale. The failure is a real flow issue.
- **Root cause:** desktop was popup-first and fell back to redirect when the
  popup was blocked; and a restored Firebase session could carry a `null`
  `getRedirectResult()`, which `completeRedirect()` treated as a missing result.
- **Fix:** redirect is the primary sign-in on every device; the popup-first
  branch is removed; a null redirect result with a restored session is treated as
  a success; a stale banner is cleared when a user appears; the redirect marker
  is removed if the redirect never starts. Safe diagnostics log the method, flag
  state and allow-listed `auth/*` codes only.
- **Tests:** 6 new cases in `tests/redirect-auth.test.mjs` plus the
  redirect-primary assertions in `tests/auth-diagnostics.test.mjs` and
  `tests/welcome.test.mjs`. Fake outcomes only; no Firebase call.
- **Gates:** check 149 files 0/0/0 · tests 248/248 · build 261 pages · links 261
  / 60,904 · a11y 0 · budget 7/7 · visual 190/0 · interaction 68/68 · account
  242/242 · welcome 47/47 · cross 66 renders + 33 checks, 0 problems · live 34/34
  after deploy.
- **Zero-job follow-up:** `qa:live` caught a real regression in the honest
  zero-job state — with no `#jobs-grid` the filter script never restored URL
  state, so `?language=ja` lost its value and chip. `src/views/JobsIndex.astro`
  now initialises whenever the filter form exists (empty card list), and
  `scripts/qa-live.mjs` treats three listing checks as not-applicable at zero
  jobs. Interaction checks rose 65 → 68 because those three now run.
- **Deploy proof:** `https://fiwfh.vercel.app/_astro/account-session.Cq22lr2A.js`
  serves 200 with 116,789 bytes, contains the restored-session fallback
  (`redirect result was null but a persisted session exists`) and the safe
  `starting sign-in via redirect` log, and contains **no** `signInWithPopup`.
  `_astro/JobsIndex.astro_astro_type_script_index_0_lang.G3ue-8xQ.js` serves 200.
- **Date-driven content state:** 0 jobs are publishable on 2026-12-10 because
  every published record is outside the 7-day review window. This is not a code
  change and re-verification was not performed.
- **Not verified by the agent:** a real desktop OAuth round trip. The owner must
  confirm one desktop sign-in shows **My Profile** with no banner.
| `npm run check` | PASS 149 files, 0 errors / 0 warnings / 0 hints | Re-measured in Batch 23; the earlier 158 figure was not reproducible on the current tree, the result is 0/0/0 either way |
| `npm run build` | PASS 319 pages | Date-based job and occupation gates preserved; the 321 → 319 drop is the `singapore-food-supervisor-vienna` `2026-12-02` deadline |
| `check:links` | PASS 319 HTML files, 75,448 internal links | |
| `qa:a11y` | PASS 0 findings | Per-route accessibility + SEO over all 319 pages; see `PHASE5_ACCESSIBILITY_AUDIT.md` |
| `qa:budget` | PASS 7/7 static limits | `PERFORMANCE_BUDGET.md`; measured 37.36 MB total, median HTML 91.1 KB, JS 0.63 MB. Live LCP/CLS/INP not measured |
| `qa:welcome` | PASS 49/49 | Re-run in Batch 23 on the current build with placeholder Firebase config; default build restored afterwards |
| `qa:interaction` | PASS 80/80 | Theme, language drawer, nav, hero search, job filters, guide-search checks |
| `qa:account` | PASS 256/256 | Signed-out account journey, no fake user; re-run in Batch 23 |
| `qa:visual` | PASS 190 renders, 0 problems | 19 page types × viewports × languages × themes |
| `qa:cross` | PASS 66 renders + 33 homepage checks, 0 problems | Chromium, Firefox, WebKit; re-run in Batch 23 on the current build |
| `qa:live` | PASS 34/34 | Production `https://fiwfh.vercel.app`; Batch 23 run |

## Batch 23 verification (2026-12-03)

Batch 23 fixes the false "Google returned to FIWFH but the sign-in result was not
found" banner that appeared after a **successful** redirect sign-in.

- **Root cause:** `src/scripts/auth-bootstrap.ts` retried unconditionally after
  `completeAuthRedirect()`, and the retry re-read Firebase's
  single-consumption `getRedirectResult()`. The second read is always `null`
  after a success, so the loop published `redirect-result-null` over the truth.
- **Fix:** `src/lib/account-session.ts` records a definitive outcome
  (`settled` / `redirectSucceeded` / `redirectFailed`) and returns it instead of
  re-reading; `retry()` exits immediately after a success or a real error; only
  a genuinely empty read runs the 4 bounded 700 ms attempts and then reports the
  honest failure. `src/scripts/auth-bootstrap.ts` retries only when the first
  outcome has no user and no error, with the same guard on `pageshow`. Success
  still clears the banner.
- **Tests:** 6 new cases in `tests/redirect-auth.test.mjs` drive the production
  factory with fake outcomes (success→retry publishes nothing, genuine null still
  reports after 4 attempts, a real Firebase code is preserved, a late result is
  picked up, the bootstrap guard is pinned, retry idempotence is pinned). No
  Firebase call, no fake sign-in.
- **Gates:** check 149 files 0/0/0 · tests 242/242 · build 319 pages · links 319
  / 75,448 · a11y 0 · budget 7/7 · visual 190/0 · interaction 80/80 · account
  256/256 · welcome 49/49 · cross 66 renders + 33 checks, 0 problems · live 34/34.
- **Scope:** three source/test files plus docs. No Firebase API change, no
  dependency, no credential, no public copy, no page change, no owner decision.
- **Not verified by the agent:** a real Google redirect round trip. The owner must
  confirm one phone sign-in shows **My Profile** with no banner after deploy.

## Batch 20 verification (2026-12-02)

Batch 20 closed the three evidence gaps Batch 19 left. No `src/`, `public/`,
`package.json` or `package-lock.json` file changed.

- **Cross-browser:** `qa:cross` — 66 renders + 33 homepage checks in Chromium,
  Firefox and WebKit, **0 problems**. The first attempt failed with "Could not
  connect to server" because the preview process had been stopped; restarting
  `npm run preview` on 4321 produced a clean run. No code change.
- **Welcome modal:** `qa:welcome` — **49/49**. It requires a build with four
  placeholder `PUBLIC_FIREBASE_*` values, otherwise the Google button is
  correctly disabled and the click times out. The default build was restored
  afterwards; `dist/` contains no placeholder config. No account was created.
- **P2 `<li>` anomaly — accepted as whitespace normalisation.** Re-measured
  against the pre-Astro-7 build: 8 of 50 items differ, all breadcrumb `<li>`s on
  `/jobs/` and `/guides/` at 390 and 1280 px, each 3.4219 px narrower. Astro 7
  drops whitespace-only text nodes, so the collapsed space before the `/`
  separator disappears; `gap`, `::after` margin and the text itself are
  unchanged. Header screenshot, open phone panel and breadcrumb crop show **0
  differing pixels**, and there is no horizontal overflow at 390 px. Decision:
  accept, add no CSS.
- **Overrides installed:** `@grpc/grpc-js 1.13.6` (root; the `firebase-tools`
  chain keeps 1.14.7 copies), `@firebase/app 0.16.7`, `cross-spawn 7.1.2`,
  `firebase 13.4.0`, `firebase-tools 15.37.0`, `sharp 0.35.6`, `astro 7.4.13`.
  No downgrade; the grpc range exception keeps its revert trigger.
- **Re-audit:** `npm audit` = **16 (1 critical / 1 high / 14 moderate / 0 low)**
  against the unchanged lockfile. `websocket-driver 0.7.5` (critical, Node-only)
  and `tar 7.5.23` (high, CLI chain) were published 2026-12-01, after the Batch 19
  result of 14. Neither is referenced by any file in `dist/`; non-force
  `npm audit fix` leaves 16 and the force path is the rejected
  `firebase-tools@13.11.2` downgrade. Recorded as a deviation, not fixed —
  `DEPENDENCY_TRIAGE.md` §9.
- **Live:** `qa:live` **34/34** against `https://fiwfh.vercel.app` after the docs
  push (2026-12-02). The docs commit does not change the built output, so this
  verifies the same Batch 19 build the local gates measured.

## Batch 21 verification (owner-approved P5, 2026-12-02)

P5 fixed **only** the critical `websocket-driver` advisory. `tar` was explicitly
left alone; no downgrade and no other package upgrade.

- **Path:** `firebase@13.4.0 → @firebase/database@1.1.6 →
  faye-websocket@0.11.4 → websocket-driver@0.7.5`. `faye-websocket` declares
  `websocket-driver: ">=0.5.1"`, so 0.8.3 is semver-safe inside the parent range.
- **Change:** scoped override `faye-websocket.websocket-driver = 0.8.3`
  (`0dd40d9`). `websocket-driver@0.8.3` requires `websocket-extensions >=0.2.0`,
  so that entry moved 0.1.4 → 0.3.0; exactly two lockfile entries changed and no
  other installed package moved.
- **Audit:** **16 (1 critical / 1 high / 14 moderate / 0 low)** →
  **15 (0 critical / 1 high / 14 moderate / 0 low)**. `GHSA-v36f-rjg3-3v46` is
  cleared; `GHSA-25mm-r35j-6hgm` (`tar 7.5.23`) remains open and deferred.
- **Dist proof:** 549-file sha256 manifest before → after = **0 added / 0 removed
  / 0 changed**, including the final default rebuild after the `qa:welcome`
  placeholder build. `dist/` text scan: **0** references to `websocket-driver`.
- **Gates:** check 158 files 0/0/0 · tests 236/236 · build 321 pages · links
  321/75,954 · a11y 0 · budget 7/7 · visual 190/0 · interaction 80/80 · account
  256/256 · welcome 49/49 · cross 66 renders + 33 checks, 0 problems · live 34/34.
- **Not claimed:** the `tar` advisory, the 14 moderate CLI advisories and the CSP
  `'unsafe-inline'` limitation remain open. This is not a security certification.

## Batch 22 verification (`tar` = OPTION A, docs/test only, 2026-12-02)

No dependency, lockfile, page, copy, account, Firebase flag or invite changed.
`git diff --stat -- package.json package-lock.json` is **empty**, and `npm audit`
is unchanged at **15 (0 critical / 1 high / 14 moderate / 0 low)** with `tar`
still at 7.5.23.

- **Recorded decision:** owner **B-10 / `tar` = OPTION A** — the high
  `GHSA-25mm-r35j-6hgm` stays deferred as an **owner-accepted residual risk**.
  No breaking-major override; both consumers cap at `tar` 7.x.
- **Governance pin:** `tests/governance-docs.test.mjs` now asserts the four
  severity counts, both GHSA ids, `tar@7.5.23`, `pkg.overrides.tar === undefined`
  and the "no breaking-major override" wording. No false "fixed" claim exists.
- **Dist proof:** the 549-file `dist/` sha256 manifest is **0 added / 0 removed /
  0 changed** against the Batch 21 final build, before and after the
  `qa:welcome` placeholder rebuild.
- **Gates:** check **149 files** 0/0/0 (the earlier 158 figure was not
  reproducible; the result is 0/0/0 either way) · tests **236/236** · build **321
  pages** · links **321 / 75,954** · a11y **0** · budget **7/7** · visual
  **190/0** · interaction **80/80** · account **256/256** · welcome **49/49** ·
  cross **66 renders + 33 checks, 0 problems** · live **34/34**.
- **Not claimed:** `tar` is **not fixed**, the 14 moderate CLI advisories remain
  upstream, and the CSP `'unsafe-inline'` limitation is unchanged. This is not a
  security certification.

## Live content state
- **0 verified jobs are live on 2026-12-10.** Every published record (latest `lastVerifiedAt` 2026-11-30) is outside the 7-day review window, so `isPubliclyEligible()` hides all of them. The Batch 09 figure of 29 fell to 28, then 27, then 0 for date reasons only (deadlines plus the review window). Re-verification is the owner's deferred task and was not performed.
- Page count fell 323 → 321 → 319 → 261 for the same reason (each hidden job removes its EN + BN detail pages). Every drop is reproducible from the content dates, so no code change caused them.
- Sitemap 308 URLs at the Batch 09 launch audit; `/profile/` and `/dashboard/` excluded; all EN/BN public routes 200.
- JobPosting JSON-LD present with correct canonical; `directApply` honest (application goes to the original source).

## Community link audit (2026-12-01)
- 4 owner-supplied links re-opened read-only: Telegram channel, Telegram discussion group, WhatsApp channel, WhatsApp community — all HTTP 200 with FIWFH identity in the title.
- Link validation now requires an invite-shaped path per host; `whatsapp.com` must be `/channel/<id>`.
- Moderation wording: no claim that FIWFH reads every third-party message. **B-08 resolved (Option A, 2026-12-01): the community is explicitly unmoderated** — the EN and BN sentence now says FIWFH does not moderate the groups, `/report/` stays the single route, and the seven §6 conditions still gate any future "actively moderated" wording. See `COMMUNITY_MODERATION_OWNER_REVIEW.md`.

## Real Android verification (2026-11-29, G26 / Android 13 / Chrome)
- Google sign-in: **VERIFIED** — `SIGNED IN`, identity visible, refresh persists.
- Drawer signed-in state: **VERIFIED** — "My Profile". Dashboard navigation: **VERIFIED**.
- Firestore remote/cross-device: **WAITING_FOR_USER** — single authenticated session only; code-level UID isolation verified by 34/34 account tests.

## Caveat
Zero-job states are intentional safety states, not defects. QA scripts report SKIP rather than crash and never weaken the publication gates. No real owner account was touched in code-level work.

No screen-reader (NVDA/VoiceOver/TalkBack) or forced-colors pass has been run, and no Lighthouse/CrUX field data exists. `qa:budget` enforces static weight only. Do not describe the site as accessibility- or security-certified.
