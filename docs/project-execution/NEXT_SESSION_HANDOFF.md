# FIWFH — Next Session Handoff

**Updated:** 2026-12-10 · **Last audited HEAD:** `ed479ab` (Batch 23 fix; Batch 24 is the redirect-primary auth change, committed after this audit) · branch `main` · origin/main sync after the docs commit

> **CURRENT STATE — `MASTER_EXECUTION_STATUS.md` is the single source of truth.**
> Only **"Current checkpoint"** below is current. Every section titled
> `Batch NN checkpoint` is a **dated archive**: its page counts, test counts,
> link counts and HEAD hashes describe *that batch at that time*, not today. If a
> number here disagrees with `MASTER_EXECUTION_STATUS.md` or a fresh command, the
> status doc and the command win.
>
> Historical examples that are **no longer current**: 323 pages, 209 tests,
> 76,466 links, 29 live jobs, `qa:account` 256/256, HEAD `84944a3`.

## Read first
1. `docs/project-execution/MASTER_EXECUTION_STATUS.md`
2. `docs/project-execution/MASTER_TASK_CHECKLIST.md`
3. `docs/project-execution/DECISION_LOG.md`
4. `docs/project-execution/BLOCKERS_AND_USER_INPUT.md`
5. `docs/project-execution/ROLLBACK_AND_ARCHITECTURE.md` (revert + restore rules)
6. `docs/project-execution/SECURITY_AUDIT_2026_12.md` (security state)
7. `docs/project-execution/PERFORMANCE_BUDGET.md` (weight limits)
8. `docs/project-execution/DEPENDENCY_TRIAGE.md` (which advisories mattered, what Batch 19 applied, what is upstream-only)
9. `docs/project-execution/AUTOMATION_ARCHITECTURE_PROPOSAL.md` (proposed, not active)
10. `docs/project-execution/FINAL_COMPLETION_STATUS_REPORT.md` (what is verified, what is not)

## Completed — do NOT redo
- Welcome modal, compact mobile drawer, Google sign-in with safe diagnostics, redirect retry, real Android authentication verification, main navigation, account UI, Firestore rules, community links, auth QA.

## Current checkpoint (2026-12-10, after Batch 24)
- **PHASE 2 COMPLETE**: all 82 job records re-verified across Batches 01–05 (docs/project-execution/JOB_REVERIFICATION_BATCH_0{1..5}.md). **0 verified jobs are live today**: on 2026-12-10 every published record is past its 7-day review window (`lastVerifiedAt` ≤ 2026-11-30 → review due ≤ 2026-12-07). This is the honest publication gate, not a defect, and re-verification is the owner's deferred task.
- **Batch 19 applied owner decision B-10** (dependency phases P0–P4, sequentially, each committed and pushed on its own after a full gate run): `59d7179` P0 cross-spawn 7.1.2 · `f5e6ae6` P1 sharp 0.35.6 · `cec7567` P2 astro 7.4.13 (+ `astro/zod` schema API, CSS target pin) · `9937ecb` P3 firebase 13.4.0 + scoped `@grpc/grpc-js` override. P4 is a no-op: `firebase-tools` 15.37.0 is already the newest release. `npm audit`: **24 → 14** vulnerable packages, **0 critical, 0 high, 14 moderate, 0 low**; every remaining one is `firebase-tools`' own Cloud SDK chain, already at the newest version its parent range allows, so it is **WAITING FOR UPSTREAM**, not for an agent. The rejected downgrades (`firebase@9.14.0`, `firebase-tools@13.11.2`) were never taken.
- Current HEAD chain: Batch 19 dependency commits through `9937ecb`, Batch 21 P5 `0dd40d9`, Batch 22 docs `a4a49e6`, Batch 23 auth fix `8f91d93` + `ed479ab`, Batch 24 redirect-primary auth fix (this batch). **Batch 24 measured:** build 261 pages / 0 live jobs, links 60,904, a11y 0, visual 190, interaction 65/65, account 242/242, tests 248/248 (239 tracked + 9 untracked collector), budget 7/7.
- Page count moved 323 → 321 → 319 → 261 for date reasons only: job deadlines and the 7-day review window. Every drop is reproducible from the content dates, not from a code change.
- Open owner items: **B-03/B-04/B-06** (account persistence + GA4) and **B-05** (current-build logout) `WAITING_FOR_USER`; automation `DEFERRED`; mapping `PROPOSAL ONLY`; the 9 collector files are **kept untracked by decision B-02 (Option A)** — committed repo 239 tests, working tree 248; B-08 is **resolved as explicitly unmoderated**; B-10 is **resolved and applied**.
- **Batch 20 (2026-12-02, post-remediation verification, no `src/` change)**: ran the two gates Batch 19 could not — `qa:cross` **66 renders + 33 checks across Chromium/Firefox/WebKit, 0 problems** and `qa:welcome` **49/49** (placeholder Firebase build; default build restored, no placeholder config in `dist/`). Re-ran every other gate on the current build: check **158 files 0/0/0**, tests **236/236**, build **321 pages**, links **321 HTML / 75,954**, a11y **0**, budget **7/7**, visual **190/0**, interaction **80/80**, account **256/256**, and `qa:live` **34/34** after the docs push. The P2 `<li>` anomaly is **accepted** as whitespace-only normalisation with pixel evidence (8 breadcrumb items only; header/panel 0 differing pixels). Overrides re-verified installed (`@grpc/grpc-js 1.13.6`, `@firebase/app 0.16.7`, `cross-spawn 7.1.2`, `firebase 13.4.0`, `firebase-tools 15.37.0`, `sharp 0.35.6`, `astro 7.4.13`), no downgrade. `npm audit` re-measured **16 (1 critical / 1 high / 14 moderate / 0 low)**: two advisories published 2026-12-01, both dev/Node-only and absent from `dist/`, recorded as deviations with no new bump (`DEPENDENCY_TRIAGE.md` §9).
- **Batch 21 (owner-approved phase P5, 2026-12-02)**: cleared **only** the critical `GHSA-v36f-rjg3-3v46` (`websocket-driver`). Confirmed path `firebase → @firebase/database → faye-websocket@0.11.4 → websocket-driver@0.7.5`, with `faye-websocket` declaring `>=0.5.1`, so the fix is semver-safe. Applied a `faye-websocket`-scoped override to **0.8.3** (`0dd40d9`); 0.8.3 requires `websocket-extensions >=0.2.0`, so that entry moved 0.1.4 → 0.3.0 as a required consequence. `npm audit` **16 → 15 (critical 1 → 0)**; the `tar` high advisory and the 14 moderate CLI items are unchanged and still deferred. A 549-file `dist/` sha256 manifest showed **0 added / 0 removed / 0 changed**; no `dist/` file references `websocket-driver`. All gates re-ran green (`DEPENDENCY_TRIAGE.md` §10).
- **Batch 22 (owner decision B-10 / `tar` = OPTION A, 2026-12-02)**: the remaining high advisory `GHSA-25mm-r35j-6hgm` (`tar@7.5.23`) is **kept deferred as an OWNER-ACCEPTED residual risk**. **No dependency, lockfile, page, copy, account, Firebase flag or invite changed** — docs and the governance test only. No breaking-major override was forced: `firebase-tools@15.37.0` declares `^7.5.21` and `node-gyp@13.1.0` declares `^7.5.7`, both capping at 7.x; `tar` is Node/CLI-only and absent from `dist/`. Final audit truth pinned: **15 (0 critical / 1 high deferred / 14 moderate / 0 low)**. **All agent-side work is complete**: Phase 0–5, Guides/Search, Community (unmoderated), Security/A11y/SEO/budget gates, dependency P0–P5, automation `PROPOSAL ONLY`, mapping `PROPOSAL ONLY`. Remaining is owner-only: B-03/B-04/B-06 `WAITING_FOR_USER`, B-05 logout retest, B-07 automation `DEFERRED`. Detail: `DEPENDENCY_TRIAGE.md` §11.

## Batch 24 checkpoint (desktop redirect-primary fix, 2026-12-10)
- **Symptom:** desktop Chrome and Firefox still showed the false `redirect-result-null · redirect-result · redirect · redirect:null` banner after Batch 23.
- **Deploy check first:** the live `_astro/account-session.CP6AuwVw.js` contained the Batch 23 settled guard (`redirectSucceeded`/`isSettled`), so production was **not** stale. The failure is a real flow issue, not a cache/CDN problem.
- **Root cause:** (1) `signIn()` was **popup-first on desktop** and only fell back to `signInWithRedirect` when the popup was blocked; desktop popups are blocked/isolated often (Chrome/Firefox popup blockers, COOP, third-party storage partitioning), so desktop ran the redirect fallback. (2) On return, `getRedirectResult()` can resolve `null` while the Firebase session was restored from persistence; `completeRedirect()` returned only `result?.user`, so a restored session was treated as a missing result and the bounded retry published `redirect-result-null`.
- **Fix:** `signIn()` now uses `signInWithRedirect` + `markRedirect()` on **every** device; the popup-first branch and the `signInWithPopup` import were removed. `clearRedirect()` removes the marker if the redirect never starts. `completeRedirect()` falls back to `auth.currentUser` when the redirect result is null but a session exists. `watchAccount()` clears a stale banner as soon as a user is present. Safe diagnostics log only the method, flag state and allow-listed `auth/*` codes — never tokens, UIDs, emails or URLs.
- **Tests:** 248/248 (239 tracked + 9 untracked collector). 6 new in `tests/redirect-auth.test.mjs` (redirect return → no banner, real error preserved, honest null after 4 attempts, null + persisted session → no banner, stale-banner clear, safe logging); redirect-primary flow pinned in `tests/auth-diagnostics.test.mjs` and `tests/welcome.test.mjs`. Fake outcomes only — no Firebase call, no fake sign-in.
- **Gates:** check 149 files 0/0/0 · tests 248/248 · build 261 pages · links 261/60,904 · a11y 0 · budget 7/7 · visual 190/0 · interaction 65/65 · account 242/242 · welcome 47/47 · cross 66 renders + 33 checks, 0 problems · live 34/34 before deploy.
- **Why 0 live jobs:** on 2026-12-10 every published record is outside the 7-day review window, so the publication gate hides them. This is date-driven, not code, and re-verification was **not** performed (owner task).
- **Owner action still owed:** one real desktop Google sign-in (Chrome and/or Firefox) after the deploy — the returning page must show **My Profile**, keep the session after refresh, and show **no** false banner. The agent did **not** run a real desktop OAuth round trip.

## Batch 23 checkpoint (false redirect banner fixed, 2026-12-03)
- **Symptom reported by the owner:** after a **successful** Google redirect sign-in the page showed the error banner *"Google returned to FIWFH but the sign-in result was not found"* with diagnostic `redirect-result-null · redirect-result · redirect · redirect:null`.
- **Root cause (code-level, not a guess):** `src/scripts/auth-bootstrap.ts` called `retryRedirectCompletion()` unconditionally after `completeAuthRedirect()`. The retry loop re-entered `guardedConsume()`, which cleared `redirectInflight` after every settle, so it called `controller.completeRedirect()` → Firebase `getRedirectResult()` a second time. That API is **single-consumption**: after a success it resolves `null`, so the loop published `redirect-result-null` over a real success. The retry existed for the genuine Android case where the first read is empty; it was not guarded by the first outcome.
- **Fix:** `src/lib/account-session.ts` builds the consumer through `createRedirectCompletion(hooks)` and records a definitive outcome (`settled`, `redirectSucceeded`, `redirectFailed`). `guardedConsume()` returns that outcome instead of re-reading Firebase; `retry()` returns immediately after a success or a real error; only a genuinely empty read runs the **4 bounded 700 ms attempts** and then reports the honest `redirect-result-null`. New exported `redirectResultSettled()`. `src/scripts/auth-bootstrap.ts` retries only when `!outcome.user && !outcome.error && !redirectResultSettled()`, and the `pageshow`/bfcache path has the same guard. A success still clears the banner via `publishAuthError(null, null)`.
- **Tests:** 6 new cases in `tests/redirect-auth.test.mjs` drive the production factory with fake outcomes (no Firebase call): success → retry publishes no failure and reads Firebase once; a genuine null reports after 4 attempts; a real Firebase code is preserved and not overwritten; a late-arriving result is picked up; the bootstrap guard is pinned; retry idempotence is pinned. Working tree **242/242** (233 tracked + 9 untracked collector).
- **Gates:** check 149 files 0/0/0 · tests 242/242 · build 319 pages · links 319 / 75,448 · a11y 0 (319 pages) · budget 7/7 · visual 190/0 · interaction 80/80 · account 256/256 · welcome 49/49 · cross 66 renders + 33 checks, 0 problems · live 34/34.
- **Page/job count 321→319 and 28→27 live jobs is date-driven, not code:** `singapore-food-supervisor-vienna` reached its `2026-12-02` deadline at the 2026-12-03 rollover, removing its EN + BN detail pages.
- **Scope:** `src/lib/account-session.ts`, `src/scripts/auth-bootstrap.ts`, `tests/redirect-auth.test.mjs` and docs only. No Firebase API change, no dependency, no credential, no public copy, no page change, no owner decision touched.
- **Owner action still owed:** one real Google sign-in on a phone after the deploy — the returning page must show **My Profile** and **no** false banner. The agent did **not** run a real OAuth round trip, so the fix is code- and test-verified, not live-verified.

## Batch 20 checkpoint (post-remediation gates, evidence sign-off, re-audit)
- **Why this batch exists:** Batch 19 shipped four dependency commits and recorded 14 moderate advisories, but could not run `qa:cross` or `qa:welcome` and left the P2 `<li>` delta unexplained. Batch 20 closes those three evidence gaps without touching `src/`.
- **`qa:cross`:** 66 renders + 33 homepage checks in Chromium, Firefox and WebKit, **0 with problems**. The first attempt failed only because the preview server had been killed; after restarting it on 4321 the full run passed. No code was changed for it.
- **`qa:welcome`:** **49/49** after rebuilding with four placeholder `PUBLIC_FIREBASE_*` values. The default (unconfigured) build disables the Google button by design, so the gate cannot pass against it; the default build was rebuilt afterwards and `dist/` contains no placeholder string. No real account was created or touched.
- **P2 `<li>` sign-off:** 8 of 50 measured items differ, all breadcrumb `<li>`s (`/jobs/` and `/guides/`, 390 and 1280 px), each **3.4219 px narrower**. Cause: Astro 7 drops whitespace-only text nodes, so the collapsed space before the `::after` separator disappears; the `ol` gap and `::after` margin are unchanged. Evidence: header screenshot 0 differing pixels, open phone panel 0 differing pixels, breadcrumb crop identical size, no horizontal overflow at 390 px. **Decision: accept; add no CSS.**
- **Override verification:** installed tree unchanged — `@grpc/grpc-js 1.13.6` at the root (the `firebase-tools` chain keeps its own 1.14.7 copies), `@firebase/app 0.16.7`, `cross-spawn 7.1.2`, `firebase 13.4.0`, `firebase-tools 15.37.0`, `sharp 0.35.6`, `astro 7.4.13`. No downgrade was taken; the grpc range exception and its revert trigger stay recorded.
- **Re-audit:** `npm audit` = **16 (1 critical / 1 high / 14 moderate / 0 low)** against the same lockfile. `websocket-driver 0.7.5` (critical, Node-only) and `tar 7.5.23` (high, CLI chain) were published 2026-12-01 and were not in the Batch 19 result. Neither is referenced by `dist/`; `npm audit fix` (non-force) leaves 16, and the force path is the rejected `firebase-tools@13.11.2` downgrade. **No bump, no override** — recorded as a deviation pending a new approved phase.
- **Gates:** check 158 files 0/0/0 · tests 236/236 · build 321 pages · links 321/75,954 · a11y 0 · budget 7/7 · visual 190/0 · interaction 80/80 · account 256/256 · cross 0 problems · welcome 49/49.
- **Scope:** documentation only. `src/`, `public/`, `package.json` and `package-lock.json` are unchanged, so the deployed site is byte-identical to the Batch 19 build apart from any Vercel rebuild of the same tree.

## Batch 21 checkpoint (owner-approved P5 — critical advisory only, 2026-12-02)
- **Scope approved by the owner:** new dependency phase **P5**, fixing **only** `GHSA-v36f-rjg3-3v46` (critical, `websocket-driver`). The `tar` high advisory (`GHSA-25mm-r35j-6hgm`) was explicitly left untouched; no npm-suggested downgrade and no other package upgrade.
- **Path and safety check:** `firebase@13.4.0 → @firebase/database@1.1.6 → faye-websocket@0.11.4 → websocket-driver@0.7.5`. `faye-websocket` declares `websocket-driver: ">=0.5.1"`, so 0.8.3 is inside the parent range — the override is semver-safe, not a constraint break.
- **Change:** one scoped override, `"faye-websocket": { "websocket-driver": "0.8.3" }` (`0dd40d9`; `package.json` + `package-lock.json` only). `websocket-driver@0.8.3` declares `websocket-extensions >=0.2.0`, so `websocket-extensions` moved 0.1.4 → 0.3.0 as a **required** consequence, not a discretionary bump. Exactly two lockfile entries changed.
- **Audit:** before **16 (1 critical / 1 high / 14 moderate / 0 low)** → after **15 (0 critical / 1 high / 14 moderate / 0 low)**. `websocket-driver` no longer appears in `npm audit`. `tar 7.5.23` is unchanged and still needs a separate breaking-major decision.
- **Dist proof:** full sha256 manifest of 549 files before → after: **0 added, 0 removed, 0 changed**; the same holds after the placeholder-Firebase build was replaced by the final default rebuild. Text scan: **0** `dist/` files reference `websocket-driver`.
- **Gates:** check 158 files 0/0/0 · tests 236/236 · build 321 pages · links 321/75,954 · a11y 0 · budget 7/7 · visual 190/0 · interaction 80/80 · account 256/256 · welcome 49/49 · cross 66 renders + 33 checks, 0 problems · live 34/34.
- **Still open and not claimed:** `tar` high advisory, the 14 moderate `firebase-tools` chain advisories, and the CSP `'unsafe-inline'` limitation. This is not a security certification.

## Batch 11 checkpoint (security, rollback, performance budget, doc hygiene)
- Read-only security audit: `SECURITY_AUDIT_2026_12.md`. No private key, service account or token in tracked files; `.env` never committed; `.env.local` is local-only (`VERCEL_OIDC_TOKEN`). `npm audit`: 24 advisories (2 critical / 7 high / 14 moderate / 1 low) — all fixes are major upgrades, none applied in a read-only batch.
- Firestore rules reviewed: default deny, per-user only, `list` denied, field allowlist, uid bound to the document id. Client-side per-element validation gap unchanged.
- CSP still allows `'unsafe-inline'` for script/style (Astro inline scripts + inline styles); documented as a structural limitation, not fixed.
- Rollback reference: `ROLLBACK_AND_ARCHITECTURE.md` — batch-to-commit map, revert commands, evidence-first job restoration, docs commit vs deploy.
- Performance budget: `PERFORMANCE_BUDGET.md` + `npm run qa:budget` (`scripts/performance-budget.mjs`) enforcing 7 static limits. Forced-colors and real screen readers remain **NOT TESTED**; no "accessible certified" claim.
- `NEXT_SESSION_HANDOFF.md` historical sections are now labelled and `MASTER_EXECUTION_STATUS.md` is declared the single source of truth.
- Released: gate `52f6897`, docs `530fdd0`, pushed to `origin/main`; live `qa:live` 34/34 afterwards. Deployment Ready state was not read from the Vercel API (403 with the local OIDC token), so only the live response was verified.

## Batch 12 checkpoint (agent-doc hygiene)
- `AGENTS.md`: `qa:a11y` and `qa:budget` added to the command block and to the "Before declaring work finished" list; the stale `qa:interaction` count corrected to 80; the "Where the detail lives" section now indexes `MASTER_EXECUTION_STATUS.md` (single source of truth), `ROLLBACK_AND_ARCHITECTURE.md`, `SECURITY_AUDIT_2026_12.md` and `PERFORMANCE_BUDGET.md`.
- Guarded by `tests/performance-budget.test.mjs` (now 221 tests) so the instructions cannot silently forget a gate or the no-certification rule.
- Reference scan: 69 Markdown files, 0 missing `docs/`/`src/`/`scripts/`/`tests/` targets.
- Docs only; no `src/` change and no new deployment behaviour.

## Batch 13 checkpoint (read-only proposals: dependency triage, automation, final report)
- `DEPENDENCY_TRIAGE.md`: all 24 vulnerable packages classified runtime / build-time / dev-only / Node-only, with the vulnerable copy version from the lockfile. Only the Firebase trio (`firebase`, `@firebase/firestore`, `@firebase/firestore-compat`) reaches a shipped chunk, and the advisory's vulnerable module (`@grpc/grpc-js`) is absent from all 12 built JS files. npm's `firebase@9.14.0` and `firebase-tools@13.11.2` suggestions are **downgrades** — recorded as rejected. Phases P0–P4 need owner approval; **no upgrade applied**.
- `AUTOMATION_ARCHITECTURE_PROPOSAL.md`: compares scheduled static rebuild (A), Firestore delivery (B) and a separate ingestion service (C). Recommends A with the human-merge gate; rejects B (would add a runtime data plane and a service-account key); C only if ingestion must leave GitHub. Confirms the existing gates: `humanApproved`, evidence-only claims, provider-id → URL → strict-text dedupe, deadline + 7-day review window, `pending-closure` keeps a listing public. **Nothing activated**; the workflow file stays untracked and unmerged.
- `FINAL_COMPLETION_STATUS_REPORT.md`: VERIFIED / VERIFIED WITH LIMITS / NOT VERIFIED / DEFERRED / NEEDS THE OWNER, a definition of done, and an explicit "the project is not complete". Records a documentation conflict about real Google sign-in (`PROJECT_STATUS.md` + `DECISION_LOG.md` say verified; `AGENTS.md` says untested) without picking a winner.
- `tests/governance-docs.test.mjs` (4 tests) pins: no upgrade applied, package majors unchanged, proposal still inactive, final report still open and still free of unnegated certification claims.
- Test-count honesty: `npm test` = 235, of which **9 come from the untracked collector suite**; the committed repository runs 226. `CLEAN_CLONE_VERIFICATION.md` measured 216 vs 225 at `b365003`, 219 vs 228 at `b561a59`, 223 vs 232 at `c8b79e5` and 224 vs 233 at the Batch 16 commit. Close this with the B-02 decision.

## Batch 14 checkpoint (owner runbook, historical banners, clean-clone proof)
- Historical banners added to `PROJECT_STATUS.md` and `DECISION_LOG.md`; both now name `MASTER_EXECUTION_STATUS.md` as current and list the stale numbers (68 jobs, 397/323 pages, 145/209 tests). **No sign-in claim was edited**; B-11 remains `NEEDS_USER_INPUT`.
- Clean-clone proof: `git archive` of `b365003` into a temp dir, `npm ci`, `npm test` → **216/216, 0 failed**, with no `src/lib/collect/`, no `job-collection.test.mjs`, no collector scripts. Working tree was 225, so the 9-test delta is fully explained. `npm ci` needed a second attempt (install-script approval prompt) and reported `EBADENGINE` for `superstatic` on Node 26 — both recorded in `CLEAN_CLONE_VERIFICATION.md`. The temp copy was deleted; the collector files were never touched (B-02 stays open).
- `OWNER_ACTION_RUNBOOK.md`: one section per blocker — B-02 collectors, B-11/B-05 sign-in record and logout retest, B-08 moderation (resolved: explicitly unmoderated), B-10 dependency phases P0–P4, B-03/B-04 persistence, B-06 GA4, plus B-07 automation and S-1 API-key restriction. Each has why / URL / steps / shareable / keep-secret / verify. No password, token or key appears in the file (test-enforced).
- Gates after the change: check 148 files 0/0/0, tests 228/228, build 321 pages, links 75,954, a11y 0, budget 7/7.
- Docs + tests only; `src/` unchanged, so the deployed site is unchanged by this batch.

## Batch 15 checkpoint (false conflict closed, next action corrected)
- **B-11 reclassified, not resolved by an agent.** `AGENTS.md`'s two "real OAuth is untested" sentences are not the same status: the one inside §"Verified state (2026-11-14, v3.0.0)" (heading lines 246–250, bullet 285–286) is historical and correctly labelled, and `PROJECT_STATUS.md` line 45 (2026-11-20) supersedes it. The duplicate at `AGENTS.md` line 145 (Community/Profile bullet) sits outside that snapshot and is the only real staleness — so B-11 remains `NEEDS_USER_INPUT`, and **no `AGENTS.md` text was edited and no verification was re-run**.
- **B-05 narrowed** to a logout re-test on the current build. Sign-in has a 2026-11-29 real-Android record on the current auth code (`c9ee934`); the recorded **logout** evidence is the 2026-11-20 test, which predates `c9ee934`.
- **"Next exact action" corrected.** Phase 1 (occupations/subsectors/profiles/aliases) and the Phase 3/4 coverage gaps are EVIDENCE-BLOCKED in `PHASE1_REGISTRY_AUDIT.md` and `PHASE_GUIDES_SEARCH_AUDIT.md`; the status file no longer proposes expanding them, and lists the owner decisions (B-02 → B-11/B-05 → B-08 → B-10 → B-03/04/06) instead.
- **`FINAL_OWNER_DECISION_SUMMARY.md`** is the one-page, ordered decision list with runbook section links and the "if you do nothing" state for each.
- `tests/governance-docs.test.mjs` grew 7 → 11 tests: the v3.0.0 snapshot sentence must survive, B-11 must stay classified time-based, the next action must not revert to "expand Phase 3/4/5", and the summary must stay linked to the runbook and free of completion claims.
- Gates: check 148 files 0/0/0, tests 232/232, build 321 pages, links 75,954, a11y 0, budget 7/7. Docs + tests only; deployed site unchanged.

## Batch 16 checkpoint (owner decision A applied)
- **Decision A applied**, docs only. Current fact: Google sign-in works on the current auth code (2026-11-29 Android record). The 2026-11-20 "sign-in and logout" record predates `c9ee934` and is historical evidence.
- **B-11 RESOLVED** as a time-based classification. The v3.0.0 snapshot in `AGENTS.md` (heading 246–250, bullet 285–286) is untouched. The only non-historical copy at `AGENTS.md` line 145 was updated in place to: sign-in implemented and owner-tested; cross-device persistence and a current-build logout retest remain unverified. No other `AGENTS.md` section was rewritten.
- **B-05 remains `WAITING_FOR_USER`**: logout on the current build is **not verified**. Sign-in ≠ logout, and the only logout evidence is the pre-`c9ee934` test.
- `FINAL_OWNER_DECISION_SUMMARY.md` keeps the same one-page order with B-11 marked resolved and B-05 active; the next owner decision is **B-02** (the 9 collector files).
- `tests/governance-docs.test.mjs` grew 11 → 12: the corrected line 145 wording is pinned, the phrase "No real Firebase project is configured" must not return outside the snapshot, B-11 must read RESOLVED and B-05 must stay `WAITING_FOR_USER`, and the v3.0.0 guard is unchanged.
- No `src/`, `public/` or config change; no account touched; no new verification claimed. Gates: tests 232→233, check 0/0/0, docs-only.

## Batch 17 checkpoint (owner decision B-02 = Option A: keep untracked)
- **Decision applied**: the 9 collector/automation files stay **on disk and untracked**. Nothing was staged, committed, merged, scheduled, executed or deleted. `.github/workflows/collect-jobs.yml` remains untracked, so **no daily run exists**.
- The 9 git-status entries (10 files inside the two directories): `.github/workflows/collect-jobs.yml`, `FIWFH_MASTER_PLAN_IMPLEMENTATION_AUDIT.txt`, `docs/JOB_COLLECTION.md`, `scripts/collect-jobs.mjs`, `scripts/inventory-job-sources.mjs`, `src/data/job-sources.ts`, `src/lib/collect/` (7 files), `src/lib/collectors/` (3 files), `tests/job-collection.test.mjs`.
- **Test counts, stated the same way everywhere:** committed repository = **226** (after Batch 18 added two guards); this working tree = **235** because the 9 untracked collector tests run here. `CLEAN_CLONE_VERIFICATION.md` remains the authority (four measurements: 216 → 219 → 223 → 224). 233 is never clean-clone truth.
- Keeping them untracked is a **deliberate owner choice**, not an oversight. Automation stays `DEFERRED`; a future ingestion/automation feature needs a **new** owner decision and this one authorises no activation, publishing or daily run.
- Next open owner decision: **B-10** (dependency phases), then the account sessions (B-03/04/06); B-05 logout retest runs whenever the owner next signs out and in.
- No `src/`, `public/` or config change. Gates: tests 233/233 at the time (224 tracked + 9 untracked), check 0/0/0, build 321 pages, links 75,954, a11y 0, budget 7/7.
- Method note: the new B-02 guard runs `git ls-files`, which a `git archive` extraction cannot do (no `.git`). It therefore skips that one assertion outside a work tree and keeps every wording assertion; `CLEAN_CLONE_VERIFICATION.md` §2d records it. The guard also asserts the 9 paths exist on disk, so it cannot pass vacuously.

## Batch 18 checkpoint (owner decision B-08 = Option A: explicitly unmoderated)
- **Decision applied**: the community is **explicitly UNMODERATED**. The four owner-supplied invite URLs and `src/data/community.ts` are byte-identical; no group was joined, no admin action taken, no third-party content read or modified.
- **One honest-copy correction**, EN + BN in `src/i18n/ui.ts`: the old sentence "FIWFH cannot read every message in a third-party group" implied partial reading, so it now states that FIWFH **does not moderate** the Telegram/WhatsApp groups and cannot read every message. `/report/` stays the single intake route; the §5 can/cannot table is unchanged.
- The **seven conditions** in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §6 are untouched and are still the requirement for **any** future "actively moderated" wording. New §8 records the decision state.
- Guards: `tests/community.test.mjs` pins that no public string claims active moderation or implies FIWFH reads group messages; `tests/governance-docs.test.mjs` pins B-08 RESOLVED (Option A), the seven conditions, and that no collector file is tracked.
- Next open owner decision after this batch: **B-10** (dependency phases) — answered in Batch 19.

## Batch 19 checkpoint (owner decision B-10 = dependency phases P0–P4, applied sequentially)

- **Rule followed**: smallest change per phase, one commit and push per green phase, stop at the first failure. npm's suggested downgrades (`firebase@9.14.0`, `firebase-tools@13.11.2`) were never taken; they are rejected by `tests/governance-docs.test.mjs`.
- **P0** `59d7179` — `overrides.cross-spawn = 7.1.2`. Cleared the second critical advisory. Lockfile-only change (6 lines, one package entry); the 321-page `dist/` stayed byte-identical.
- **P1** `f5e6ae6` — `sharp` `^0.35.6` as a devDependency **plus** `overrides.sharp = 0.35.6`, because Astro 5 kept its own optional `0.34.5` copy. `npm run og` regenerated `public/og-default.png` to the same sha256; `dist/` byte-identical; `qa:visual` 190/0.
- **P2** `cec7567` — `astro` `7.4.13`. `src/content.config.ts` now imports `z` from `astro/zod` and uses `z.url()` (4 call sites). `astro.config.mjs` pins `build.cssTarget` / `css.lightningcss.targets` to `chrome103/edge103/firefox101/safari16.3` so Lightning CSS keeps `max-width` media queries instead of emitting the Level 4 `(width<=…)` form that old browsers drop. Output diff: 321 → 321 routes, 0 SEO-field differences across all 321 pages, DOM skeleton identical 321/321, sitemap/robots/rss byte-identical, 0 broken `_astro` references, compressed `dist` ~40.2 MB → ~39.4 MB.
- **P3** `9937ecb` — `firebase` `13.4.0` plus `overrides["@firebase/firestore"]["@grpc/grpc-js"] = "1.13.6"` (no firebase release pins a fixed grpc-js; the advisory covers `<=1.13.5`) and `overrides["@firebase/app"] = "0.16.7"`. The second pin was **required**: the first attempt failed the build with `[MISSING_EXPORT] "_setTrustedScriptSrc" is not exported by @firebase/app` because npm hoisted `0.16.6` while firebase 13.4.0 needs `0.16.7`. Cleared all 4 high advisories.
- **P4** no change — `firebase-tools@15.37.0` is already the newest published release; its 14 moderate advisories are its own Cloud SDK chain, each already at the newest version its parent range allows. Status **WAITING FOR UPSTREAM**; no override was invented for the CLI this repo uses only for `firestore:rules:publish`.
- **Measured audit trail**: 24 (2 critical/7 high/14 moderate/1 low) → 23 → 22 → 18 → **14 (0/0/14/0)**. Recorded in `DEPENDENCY_TRIAGE.md` §8 and `SECURITY_AUDIT_2026_12.md` §2.
- **Gates after P3** (the last code phase): check 151 files 0/0/0, tests 235/235 (226 tracked + 9 untracked), build 321 pages, links 321 HTML / 75,954, a11y 0, budget 7/7, visual 190/0, interaction 80/80, account 256/256.
- **Not claimed**: no security certification; the CSP still contains `'unsafe-inline'`; no real old-device browser (Safari 16.3 / Chrome 103) was tested, so the CSS target pin is reasoning from emitted syntax, not a device test. `@grpc/grpc-js 1.13.6` sits outside `@firebase/firestore`'s declared `~1.9.0` range and must be reverted once upstream pins a fixed version.
- **Live after the batch**: `npm run qa:live` **34/34**. Served `/` references `_astro/Home.DZiq-AiW.css` + `_astro/MainLayout.B9vtQbvD.css`, both with 0 `width<=` queries and 46/16 `max-width` rules — proof the deployed build is the Astro 7 output with the pinned targets, not a stale cache. `/profile/` still `noindex`. Vercel dashboard state unreadable from here (403 with the local OIDC token); only live responses were verified.

## Batch 10 checkpoint — previous batch (superseded by Batch 11; 321 pages · 214 tests at the time)
- Last audited HEAD `68cc6f1`; report `COMMUNITY_MODERATION_OWNER_REVIEW.md`.
- All four owner-supplied links opened read-only on 2026-12-01: Telegram channel, Telegram discussion group, WhatsApp channel, WhatsApp community — all HTTP 200 with FIWFH identity in the page title. No link was added, changed or guessed.
- Fixed stale copy that said the groups were not open yet ("would apply when it opens", "until the group opens") in EN and BN.
- Tightened `isAllowedCommunityUrl()` from host-only to host + invite-shaped path (`whatsapp.com` must be `/channel/<id>`); nine rejected shapes are pinned in `tests/community.test.mjs`.
- Moderation copy no longer implies the groups are watched: heading is "Reporting a problem" and the body says FIWFH cannot read every message in a third-party group (test-enforced).
- B-08 stays **NEEDS_USER_INPUT**. The owner-review doc lists what a report must contain, what FIWFH can/cannot act on, and the seven conditions required before any "actively moderated" claim.
- QA green: test 214/214, check 146 files 0/0/0, build 321, links 321 HTML/75,954, a11y 0 findings, visual 190 renders, interaction 80/80.
- Released: code `68cc6f1`, docs `f5f8577`, Vercel Git auto-deploy verified; live `/community/` serves the four owner invite URLs and the new wording, `qa:live` 34/34.
- Account items WAITING_FOR_USER; mapping PROPOSAL ONLY; 9 collector files untouched; automation DEFERRED.

## Batch 09 checkpoint — HISTORICAL SNAPSHOT (323 pages · 209 tests · HEAD `84944a3`)
- Last audited HEAD `84944a3`; workspace hygiene committed `976e3c0` (Batch 04 report + current screenshots tracked).
- `PHASE5_ACCESSIBILITY_AUDIT.md`: read-only audit of all 323 pages with `npm run qa:a11y` (`scripts/audit-a11y-seo.mjs`).
- Only real defect: `h1 → h3` heading skips on `/guides/`, `/regions/`, `/sectors/` (EN/BN). Fixed by promoting card titles to `<h2>` and styling both `h2`/`h3` for the shared card classes; no visual or URL change.
- Audit is clean on preview (0 indexable / 323 noindex) and launch (308 indexable / 15 noindex = 14 private + 404) builds; 0 duplicate titles.
- Added `qa:a11y` and declared `parse5` in devDependencies. `npm run check` now reports 146 files.
- QA green: test 209/209, check 0/0/0, build 323, links 76,466, a11y 0, welcome 49/49, interaction 80/80, account 256/256, visual 190, cross-browser 66 renders + 33 checks (0 problems).
- Released: code `84944a3`, docs `8d004a3`, Vercel Git auto-deploy; `qa:live` 34/34 and live `/regions/` serves the `<h2>` cards.
- Job-to-occupation mapping still PROPOSAL ONLY; 9 collector files untouched; automation DEFERRED; account items WAITING_FOR_USER.

## Batch 08 checkpoint — HISTORICAL SNAPSHOT (323 pages · 209 tests · HEAD `e6050a4`)
- Last audited HEAD `e6050a4`; status doc no longer chases docs-only hashes.
- `PHASE_GUIDES_SEARCH_AUDIT.md`: guides 11/11 EN/BN complete; guides keyword search + honest empty state implemented from existing metadata; job search uses shared `normalize`/`matchesAll`; filters and empty-result QA complete; skills/alias/local-title coverage remains EVIDENCE-BLOCKED.
- i18n: `guide.searchPlaceholder`, `guide.noResults` added bilingually.
- QA green: test 209/209, check 0, build 323, links 76,466, welcome 49/49, interaction 80/80, account 256/256, visual 190.
- Released: commit `cb589f0`, deploy `dpl_9vrkG7dqSDdy2z5Hiw1JHyKExvNW` Ready, `qa:live` 34/34.
- Job-to-occupation mapping still PROPOSAL ONLY; 9 collector files untouched; automation DEFERRED; account items WAITING_FOR_USER.

## Next exact action
1. If user says continue: next independent approved gap (remaining discovery work / owner-assisted account persistence) in a small verified batch.
2. Never restore stale jobs without evidence (see `ROLLBACK_AND_ARCHITECTURE.md`); never activate automation; never write bulk occupation mappings without approval; never claim active community moderation (B-08 is resolved as explicitly unmoderated; any "actively moderated" wording needs a new decision plus all seven conditions in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §6); never claim security or accessibility certification.
