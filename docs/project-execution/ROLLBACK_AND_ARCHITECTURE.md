# FIWFH — Rollback & Architecture Reference

**Date:** 2026-12-01
**Audited HEAD:** `bdbfeeb` (code state `68cc6f1`)
**Purpose:** let a future session answer three questions without guessing:
1. What did Batches 01–10 actually change?
2. How do I undo one batch safely?
3. How do I bring a hidden job back **only** with fresh evidence?

This is an operational reference, not a copy of the status doc. The single source
of truth for *current* numbers is `MASTER_EXECUTION_STATUS.md`.

---

## 1. Architecture in one page

- **Shape:** fully static Astro 5 build. No server, no database, no API routes.
  `npm run build` writes plain HTML/CSS/JS to `dist/`, and Vercel serves it.
- **Routing:** `src/pages/index.astro` is `/`; `src/pages/[...path].astro` is a
  catch-all that emits every other page in both languages (`/x/` and `/bn/x/`)
  from shared views in `src/views/`.
- **Content:** Markdown collections validated by Zod in `src/content.config.ts`:
  `src/content/jobs/*.md` (82 records), `src/content/guides/*` (Bengali guides),
  `src/content/guides-en/*` (English bodies).
- **Data registries:** `src/data/*.ts` — countries, regions, sectors, languages,
  work routes, occupations, country profiles, evidence, static pages, community,
  site constants. Pure logic lives in `src/utils/*` with `node --test` coverage.
- **Public gates.** A job is public only if `isPubliclyEligible()` in
  `src/utils/jobs.ts` passes: `status: published`, `ownerApproved: true`,
  verification not `C`, not a demo record (unless demo mode), a real
  `applicationUrl`, deadline not passed, and review window not expired.
- **Account layer.** Client-side Firebase Auth (Google only) plus
  `src/lib/user-store.ts` for per-user data. Firestore is **off** unless
  `PUBLIC_FIREBASE_USE_FIRESTORE=true`; `firestore.rules` is published but the
  deployed app still writes browser-local data.
- **Build flags.** `PUBLIC_SITE_STAGE`, `PUBLIC_DEMO_MODE`,
  `PUBLIC_INDEXING_ENABLED`, `PUBLIC_SITE_URL`, the four `PUBLIC_FIREBASE_*`
  values. Preview is the default: every page `noindex, nofollow`, no sitemap.

---

## 2. Batch map — what each batch changed

Only commits that touch `src/`, `scripts/`, `tests/`, config or docs. Docs-only
commits are listed with `docs:` so they are obviously reversible on their own.

| Batch | Scope | Code commit(s) | Docs / release commits |
|---|---|---|---|
| 01 | Re-verify oldest 15 job records; harden QA for the zero-job state | `5777156` | — |
| 02 | Re-verify second job batch; make QA pagination-aware | `c97ff75` | — |
| 03 | Re-verify third job batch | `b52227f` | — |
| 04 | Re-verify fourth job batch | `9bc1d16` | `976e3c0` (track Batch 04 report + screenshots) |
| 05 | Re-verify fifth (final) job batch | `4b55ff5` | `70866c9` (record completed phase) |
| 06 | Phase 1 registry audit + occupation-mapping proposal (no data writes) | — | `e6050a4` |
| 07 | No registry data change: every remaining gap evidence-blocked | — | decision recorded in `e6050a4` + `DECISION_LOG.md` |
| 08 | Guides keyword search + honest empty state; shared job-search normalizer | `cb589f0` | `4ea239a` |
| 09 | `h1→h3` heading-skip fix; `qa:a11y` script + `parse5` devDependency | `84944a3` | `8d004a3`, `2a34712`, `ff237b5`, `8ccaf17` |
| 10 | Community honesty: stale "not open yet" copy, invite-path link gate, moderation wording | `68cc6f1` | `f5f8577`, `bdbfeeb` |
| 11 | Security/dependency audit docs, rollback reference, static page-weight budget gate | `52f6897` | `530fdd0`, `a6dc5ee` |
| 12 | `AGENTS.md` command set + doc index sync | — | `92dc613`, `0510f0e` |
| 13 | Dependency triage, automation architecture proposal, final completion report | `512f78a` (guard tests only) | `b365003` |
| 14 | Historical banners, clean-clone verification, owner action runbook | `c653698` (docs + guard tests) | `b561a59`, `31352e2` |
| 15 | B-11 time-based classification, B-05 narrowing, next-action correction, owner decision summary | `c8b79e5` (docs + guard tests) | `0974618` |
| 16 | Owner decision A: B-11 resolved, AGENTS.md line 145 corrected, B-05 stays open | `05af136` (docs + guard tests) | `422c7b7` |
| 17 | Owner decision B-02 = Option A: collector files stay untracked, automation stays DEFERRED | `4b11e75` (docs + guard tests) | `9fcbdd8`, `87c2339` |
| 18 | Owner decision B-08 = Option A: community explicitly unmoderated; EN+BN copy states it | `10a1e1e` (copy + guard tests + docs) | this docs commit |

Batches 01–05 changed **content only** (`src/content/jobs/*.md` `lastVerifiedAt`,
deadlines, evidence notes) plus QA scripts. They did not change routes, schema,
views or styles. Reverting one of them restores older verification dates, which
will usually make those records *less* publishable, not more.

---

## 3. How to revert a batch

### 3.1 Docs-only commits

Docs-only commits (`docs:` prefix, `docs/**` + `AGENTS.md`) never reach
production behaviour. Revert freely:

```powershell
git revert --no-edit <commit>
git push origin main
```

Vercel will still run a build because `main` moved, but the output is byte-for-byte
the same site (unless the commit also changed screenshots that are not served).

### 3.2 A single code batch (safe default: revert, do not reset)

```powershell
git revert --no-edit 68cc6f1      # example: Batch 10 code
npm run check
npm test
npm run build
npm run check:links
npm run qa:a11y
npm run qa:budget
git push origin main
```

`git revert` keeps history and is safe on a shared branch. Do **not** use
`git reset --hard` on `main`: it rewrites already-deployed history and requires a
force-push.

### 3.3 Reverting a content batch (jobs)

Reverting `5777156`…`4b55ff5` restores older `lastVerifiedAt` dates. That is the
opposite of verification. Only do it if the batch itself was wrong (for example a
source was misread). After reverting, rebuild and confirm the job count did not
silently increase with stale dates.

### 3.4 If a revert conflicts

The usual conflict is `MASTER_EXECUTION_STATUS.md` / `NEXT_SESSION_HANDOFF.md`
because every batch appends to them. Resolve by keeping the **newest** status
text and reverting only the code files:

```powershell
git revert --no-commit <commit>
git checkout --ours docs/project-execution/MASTER_EXECUTION_STATUS.md
git commit -m "revert: <batch> (keep current status docs)"
```

### 3.5 Emergency production rollback (no code change)

Vercel keeps every deployment. Fastest safe rollback is to promote the previous
Ready deployment in the Vercel dashboard ("Instant Rollback"). That does not
change `main`, so the next push will redeploy the current code — use it to stop
bleeding, then revert properly in git.

---

## 4. Restoring a hidden job — evidence first, always

A hidden job is hidden because `isPubliclyEligible()` failed. Never edit
`isPubliclyEligible()`, never flip `status` on its own, and never restore a record
to make a page look fuller.

Required for every restore:

1. **Open the original source again**, today. Employer careers page, government
   portal, or the authorised portal that published it.
2. **Record the check:** set `lastVerifiedAt` to today's date (`YYYY-MM-DD`,
   `Asia/Dhaka`) and keep `verification` at `A` or `B` with the same evidence
   basis. Level `C` cannot be published at all.
3. **Update the facts the source shows** — deadline, salary, location, language
   requirement. If a fact is not shown, it stays `Not stated`; do not infer it
   from a similar job.
4. **Confirm the application URL still resolves** to the vacancy (not a generic
   careers homepage, not a search page).
5. **Keep the gates:** `status: published`, `ownerApproved: true`, a real
   `applicationUrl`, and no demo flag on a real record.
6. **Deadline vs review window:** a record with a future `deadline` is public
   until that deadline. A record **without** a deadline hides 7 days after
   `lastVerifiedAt` (`REVIEW_INTERVAL_DAYS`). Restoring such a record without a
   new verification date will hide it again tomorrow — by design.
7. **Rebuild and re-check:** `npm run build`, `npm run check:links`,
   `npm run qa:a11y`, `npm run qa:budget`, then confirm the count changed by
   exactly the number of records restored (each record adds 2 pages: EN + BN).

Do not restore a record whose only evidence is "it was live before". That is the
exact failure this gate exists to prevent.

---

## 5. Docs-only commit vs production deploy

| Action | Changes `main`? | Triggers Vercel build? | Changes the live site? |
|---|---|---|---|
| `docs:` commit pushed to `main` | yes | yes (Git integration) | only if a file under `public/`, `src/` or config changed — docs do not |
| Code commit pushed to `main` | yes | yes | yes, after the build turns Ready |
| Commit on a branch / PR | no (until merged) | preview deployment only | no |
| Vercel "Instant Rollback" | no | no | yes, to an older build |
| Local `npm run build` | no | no | no |

Practical consequence: **a docs commit can still break the deploy** if it
accidentally edits `vercel.json`, `public/_headers`, `package.json` or an import
path. After every push, confirm the deployment is Ready and the site still
answers 200 before calling the batch released.

---

## 6. Where the current facts live

| Question | File |
|---|---|
| Current numbers, last audited HEAD, open states | `MASTER_EXECUTION_STATUS.md` |
| Per-item status | `MASTER_TASK_CHECKLIST.md` |
| What is blocked and what the owner must supply | `BLOCKERS_AND_USER_INPUT.md` |
| Decisions and their reasons | `DECISION_LOG.md` |
| Security posture and dependency advisories | `SECURITY_AUDIT_2026_12.md` |
| Page-weight budget and how to check it | `PERFORMANCE_BUDGET.md` |
| Accessibility/SEO audit method and results | `PHASE5_ACCESSIBILITY_AUDIT.md` |
| Community links and moderation capacity | `COMMUNITY_MODERATION_OWNER_REVIEW.md` |
