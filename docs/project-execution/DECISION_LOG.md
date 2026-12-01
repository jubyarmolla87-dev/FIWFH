# FIWFH — Decision Log

> **HISTORICAL RECORD — entries are append-only, and the counts inside them
> describe that day, not today.** Examples that are no longer current:
> `qa:interaction` 60/60, "75 → 80", "68 jobs", the 2026-11-30 test totals.
> Current measured state: `MASTER_EXECUTION_STATUS.md` — 28 publishable jobs of
> 82 records, 321 pages, 235 tests (226 tracked + 9 untracked collector tests).
> Older entries are **not** rewritten to match the current build.
>
> The sign-in / logout entries below are left exactly as recorded. B-11 was
> **resolved by owner decision A (2026-12-01)**: the historical v3.0.0 snapshot is
> untouched and the non-historical copy now carries the current-state note. Only
> the current-build logout retest (B-05) is still open.

| Date | Decision | Source | Impact |
|---|---|---|---|
| 2026-11-29 | Release compact mobile drawer (`d9e2257`) | Owner: "release approve" | Deployed; real device verified |
| 2026-11-29 | Release popup-first auth diagnostics (`86fd1a3`) | Owner: "ok koro" | Later found unsuitable for Android (Custom Tab timeout) |
| 2026-11-29 | Replace popup-first with redirect-first + bounded retry (`c9ee934`) | Owner: "ok ok" | Deployed; real Android sign-in verified |
| 2026-11-30 | Adapt QA scripts to honest zero-job state instead of failing on missing cards | Autonomous, within approved QA work | `qa:interaction` 60/60, `qa:account` 242/242 |
| 2026-11-30 | Remove hardcoded `68` from automation fixture test; derive counts from content | Autonomous ("final fixture" instruction) | Test stays correct as data changes |
| 2026-11-30 | Add `data-empty` to zero-job static panel | Autonomous, existing architecture | QA can assert honest empty state |
| 2026-11-30 | First job re-verification batch = **oldest verified first** (3 from 2026-11-14 + 12 from 2026-11-17 = 15 records) | Owner selected "Oldest first (Recommended)" | Begin source re-verification in bounded batch; never restore stale jobs without evidence |
| 2026-11-30 | Batch 07: no registry data change — every remaining Phase 1 gap is evidence-blocked; job-to-occupation mapping proposal only | Autonomous, master prompt "complete only evidence-backed gaps" | Pilot stays minimal; no fabricated identity/subsector/profile claims |
| 2026-11-30 | Batch 08: add guides keyword search + honest empty state from existing guide metadata; remove duplicated job-search normalizer; no job/occupation writes | Autonomous, master prompt "implement only gaps backed by existing repo evidence/code" | Two bilingual i18n strings only; QA interaction extended 75 → 80; no fabricated content |
| 2026-12-01 | Batch 10: keep all four owner-supplied community links, fix stale "not open yet" copy, add invite-path validation, replace implied moderation with honest reporting wording | Autonomous ("verify, never invent"); B-08 moderation responsibility left to owner | No invite added or changed; `whatsapp.com` pinned to `/channel/<id>`; public page no longer implies FIWFH reads group messages |
| 2026-12-01 | Batch 11: record security/dependency state, add rollback reference, enforce a static weight budget; do not upgrade dependencies or change CSP | Autonomous read-only audit; major upgrades and CSP redesign need their own regression batch | 24 advisories stay open and documented; `qa:budget` added; no `src/` change, deployed site unchanged |
| 2026-12-01 | Batch 12: sync `AGENTS.md` with the real command set and the new audit docs; test-enforce it | The agent instructions should not describe a gate that does not exist, or omit one that does | `qa:a11y`/`qa:budget` documented, stale interaction count corrected, doc index points at the single source of truth |
| 2026-12-01 | Batch 13: classify the 24 vulnerable packages and propose an automation architecture; change nothing | Read-only brief; dependency majors and any activation need owner approval | No upgrade, no `package.json` change, no workflow merged, no schedule; npm's downgrade suggestions recorded as rejected; final report keeps the project open |
| 2026-12-01 | Batch 14: historical banners on stale status docs, clean-clone test count, owner action runbook | Read-only safe batch; B-02/B-05/B-08/B-10/B-11 remain owner decisions | Old status numbers marked historical, sign-in claim untouched; clean clone measured 216/216; runbook contains no credential |
| 2026-12-01 | Batch 15: classify B-11 as time-based, not a factual contradiction, and narrow B-05 to a current-build logout re-test | The historical `AGENTS.md` snapshot is correctly labelled; no new verification was run | `AGENTS.md` text untouched at that point; `PROJECT_STATUS.md` line 45 (2026-11-20) read as superseding the v3.0.0 snapshot; B-11 stayed `NEEDS_USER_INPUT` because a second copy of the sentence sits outside the historical section (line 145); B-05 logout evidence is from 2026-11-20, before `c9ee934` |
| 2026-12-01 | Batch 16: **owner decision A** applied — the current fact is that Google sign-in works on the current auth code (2026-11-29 Android record); the 2026-11-20 "sign-in and logout" record predates `c9ee934` and is historical; B-11 resolved as a time-based classification | Owner supplied OPTION A explicitly | `AGENTS.md` line 145 (the non-historical copy) now carries the current-state note; the v3.0.0 snapshot is untouched; B-05 stays `WAITING_FOR_USER` for a current-build logout retest; no new verification run and no account touched |
| 2026-12-01 | Batch 17: **owner decision B-02 = Option A applied** — keep the 9 collector/automation files on disk but untracked; no activation, no schedule, no merge | Owner supplied OPTION A explicitly | 0 stages and 0 commits touching those files; `.github/workflows/collect-jobs.yml` stays untracked so no daily run exists; committed repository runs **224** tests, the working tree shows 233 only because the 9 untracked collector tests run here; automation remains DEFERRED and a future ingestion feature needs a new owner decision |
| 2026-12-01 | Batch 18: **owner decision B-08 = Option A applied** — the community is **explicitly UNMODERATED**; the four owner-supplied invites stay as they are, informational only; `/report/` remains the single intake route | Owner supplied OPTION A explicitly | No invite URL, `src/data/community.ts` entry or honest page copy changed; only the moderation sentence in `src/i18n/ui.ts` was replaced (EN + BN) because "cannot read every message" implied partial reading — it now states plainly that FIWFH does not moderate the groups. The seven conditions in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §6 are untouched and still required for any future "actively moderated" claim. No group joined, no admin action, no third-party content read or modified |

| 2026-12-01 | Batch 19: **owner decision B-10 applied — dependency phases P0–P4 sequentially**, each committed and pushed alone after its own full gate run | Owner approved the phases explicitly, with one standing rule: never take npm's suggested downgrades (`firebase@9.14.0`, `firebase-tools@13.11.2`) | P0 `59d7179` cross-spawn 7.1.2 (lockfile-only, 321-page `dist` byte-identical); P1 `f5e6ae6` sharp 0.35.6 as devDependency **plus** override so Astro's own optional copy moved (`npm run og` output byte-identical); P2 `cec7567` astro 7.4.13 with `astro/zod` + `z.url()` and a CSS-target pin so Lightning CSS keeps `max-width` queries; P3 `9937ecb` firebase 13.4.0 + scoped `@grpc/grpc-js 1.13.6` override (no firebase release ships a fixed grpc-js) + `@firebase/app 0.16.7` dedupe pin after a real `MISSING_EXPORT` build failure; P4 no change — `firebase-tools 15.37.0` is already the newest release. `npm audit` 24 → 14 (0 critical, 0 high); the 14 are `firebase-tools`' Cloud SDK chain, already at the newest version each parent range allows → **WAITING FOR UPSTREAM**. No downgrade taken, no override invented for the CLI. Guarded by `tests/governance-docs.test.mjs` |

## Pending owner decisions
- Which first job re-verification batch (10–15 records) to prioritize.
- Whether to keep or remove the 9 unrelated untracked collector/automation files.
- Whether to activate any automation schedule or write behavior (currently dry-run only).
