# FIWFH — Automation Architecture Proposal (read-only)

**Date:** 2026-12-01
**Audited HEAD:** `0510f0e`; the guard test for this document landed in `512f78a`
**Status:** **PROPOSAL ONLY — nothing activated, nothing scheduled, no file written.**
The collector files described below are **untracked** on this machine (9 files).
They were read as evidence, not modified, committed or merged.

> Scope discipline: this document answers *how* automated job discovery could work
> without breaking FIWFH's evidence rules. It does not approve automation, does
> not add a schedule, does not create secrets, and does not authorise a write to
> `src/content/jobs/`. Automating collection is not the same as automating
> publication, and this proposal keeps those two apart on purpose.

---

## 1. Evidence: what already exists (untracked)

| File | What it does (verified by reading) |
|---|---|
| `src/data/job-sources.ts` | Human-curated source registry. One source: `greenhouse-langan` (Panama), `trustLevel: 'new'`, `reviewRequired: true`, API capability verified 2026-11-20 |
| `src/lib/collectors/types.ts` | `Collector`, `RawJob`, injectable `FetchLike`, timeout constant |
| `src/lib/collectors/greenhouse.ts` | Public Greenhouse board API adapter; accepts only `https://boards-api.greenhouse.io/v1/boards/<token>/jobs`; reads `id`, `title`, `absolute_url`, dates, location, content; strips HTML; derives no claims |
| `src/lib/collectors/index.ts` | Adapter lookup; unsupported sources return a reason, never a silent success |
| `src/lib/collect/inventory.ts` | Read-only classification of the 68 existing job records; does not re-open URLs and treats a host guess as planning data |
| `src/lib/collect/normalize.ts` | Maps ATS fields to FIWFH vocabulary; never sets a claim field; leaves `humanApproved` false |
| `src/lib/collect/dedupe.ts` | Provider-id → canonical URL → employer+title+country(+city). A text-only match is returned with `confident: false` |
| `src/lib/collect/lifecycle.ts` | `active` / `pending-review` / `pending-closure` / `expired` / `closed` / `reopened` / `source-unavailable` |
| `src/lib/collect/publication.ts` | Publication gate (see §2) |
| `src/lib/collect/run.ts` | Orchestrator; `dryRun` defaults to **true**; `totals.applied = 0` in **both** modes; never writes content, dates, commits or deploys |
| `src/lib/collect/report.ts` | Stable Markdown/JSON report |
| `scripts/collect-jobs.mjs` | CLI: dry run by default, `--write` stages only, `--emit` writes to `.cache/collection/` (gitignored) |
| `scripts/inventory-job-sources.mjs` | CLI for the read-only inventory |
| `.github/workflows/collect-jobs.yml` | Daily cron `0 23 * * *` (05:00 Asia/Dhaka) + `workflow_dispatch`, `permissions: contents: read`, dry run, prints report to the step summary, then `git status --porcelain` to prove the tree stayed clean |
| `tests/job-collection.test.mjs` | 9 tests: connector parsing, failed fetch, dedupe strictness, no invented claims, publication gate, lifecycle, unsupported sources, dry run applies nothing, inventory modifies nothing |

The 9 tests pass (`node --test tests/job-collection.test.mjs` → 9/9) and are
currently picked up by `npm test` on this machine, which is why the recorded
count is 221 rather than 212: **9 of those tests live in an untracked suite.**
A clean clone would run 212. That is a bookkeeping risk to close before any
merge, not a defect.

---

## 2. The gate that already exists (and must not be relaxed)

`validatePublication()` rejects a record unless **all** hold:

1. source `enabled`, `trustLevel === 'trusted'`, `reviewRequired === false`;
2. the record carries `humanApproved`;
3. `title.bn`, `title.en`, `occupation.bn`, `occupation.en`, `summary.bn`,
   `summary.en` are all non-empty (BN is not optional);
4. the application URL parses and is `https:`;
5. the country is in the registry;
6. the deadline is a valid, future `YYYY-MM-DD`;
7. **no** salary / visa / international-applicant / education / language /
   licensing field is set without its own evidence.

`evaluateLifecycle()` additionally keeps a listing public when the source is
unavailable or the response is incomplete, hides it only after a published
deadline passes, and marks an absent listing `pending-closure` **without hiding
it** until a human approves.

Because raw ATS records carry no Bengali copy and no evidence, **the gate alone
guarantees that automation cannot publish a vacancy.** Every automated path below
must keep that property.

---

## 3. The three candidate architectures

### A. Scheduled static rebuild (GitHub Actions → report → review PR → merge → Vercel)

```
cron (daily) → npm ci → collect:jobs --emit (dry run)
             → report.md in the run summary + staged.json artifact
             → [human] opens a PR with selected records
             → CI gates (test, check, build, check:links, qa:a11y, qa:budget)
             → [human] review: evidence, BN copy, deadline, source URL
             → merge to main → Vercel builds → live
```

- Keeps the site 100% static; no backend, no database, no runtime data plane.
- Nothing publishes without a merged human-authored commit.
- Failure is visible as a red run or a missing PR, not as a wrong vacancy online.
- Cost: GitHub Actions minutes (public repo: free tier) + one Vercel build per merge.
- Weakness: freshness is bounded by human review time. That is the *point*.

### B. Firestore delivery (collected records published to the client at read time)

Currently Firestore is an **optional per-user data store** for signed-in users
(`PUBLIC_FIREBASE_USE_FIRESTORE`, still `false` in production). Option B would add
a second role: a **public content database**.

- Would make vacancies appear without a rebuild.
- Requires a trusted writer with admin credentials — a service-account key, which
  this project has deliberately never had — plus rules for public reads, and a
  client-side render path that no page currently has.
- Breaks the static guarantee, makes each page's content depend on a live read,
  and puts an unverified record one bad write away from being public.
- The evidence gate lives in the build today; in this model it would have to be
  re-implemented server-side and could not be reviewed as a diff.

**Verdict: reject.** It trades the project's strongest safety property (a
reviewable static diff) for freshness it does not need, and adds credentials the
owner has deliberately avoided.

### C. Separate ingestion service (external worker → GitHub API PR)

```
worker (own host) → collect → normalise → open PR via API → same human gate
```

- Same publication gate and same diff review as A, but outside GitHub Actions.
- Adds a hosting surface, a long-lived token with PR write scope, its own
  monitoring, and a second place where "which code is running" can drift from
  `main`.
- No capability that A lacks; more to keep secure.

**Verdict: not now.** It is the right shape only if the owner later wants
ingestion independent of GitHub (multiple sources, higher frequency, non-GitHub
CI).

---

## 4. Comparison

| Dimension | A. Scheduled static rebuild | B. Firestore delivery | C. Separate ingestion |
|---|---|---|---|
| Fits static Astro architecture | **Yes** | No — adds a runtime data plane | Yes, but adds a service |
| Content freshness | Per review cycle (hours–days) | Near-real-time | Per review cycle |
| Human approval before public | **Yes, structural (PR merge)** | Must be re-built server-side | Yes |
| Reviewable as a diff | **Yes** | No | Yes |
| New secrets | None for dry run; none for PR opened by a human | Service-account key (**new class of secret**) | PR-write token |
| Blast radius of a bug | A bad report / a red build | A wrong vacancy online | A wrong PR |
| Reversible | Delete the workflow / revert the PR | Rules + data cleanup | Kill the service |
| Extra cost | Actions minutes + Vercel builds | Firestore reads + a writer | Hosting + monitoring |
| Owner effort to run | Low (read a report, review a PR) | High (schema, rules, writer, monitoring) | Medium–high |

---

## 5. Recommendation

**Option A, with these non-negotiable constraints:**

1. **Dry run by default, everywhere.** `runCollection()` keeps `dryRun = true`
   and `totals.applied = 0`. `--write` continues to mean "stage for export",
   never "publish".
2. **Automation never writes to `src/content/jobs/`.** A PR is opened by a human
   (copy from `staged.json`), or by a bot that can only *propose* a branch — never
   merge. No auto-merge, no `GITHUB_TOKEN` with `contents: write` in the
   collection workflow.
3. **`lastVerifiedAt` and `verification` are never set by collection.** A
   successful fetch is not verification. Only a human who opened the source may
   set the date and level.
4. **A source becomes `trusted` only after a human reviews real output** and the
   publication gate passes on real records. `greenhouse-langan` stays
   `new`/`reviewRequired` until then.
5. **Expiry stays code-driven.** Deadline → hidden; no deadline → hidden 7 days
   after `lastVerifiedAt` (`REVIEW_INTERVAL_DAYS = 7`); absent from a complete
   source → `pending-closure` (still public) pending review; source down → keep
   the listing.
6. **Every proposed record needs** an opened source URL, quoted evidence, a real
   `https` application URL, Bengali copy written by a human, and `ownerApproved`.
7. **The workflow file merges only with owner approval.** Merging it activates a
   daily scheduled run — an externally visible, recurring action.

### What must be built before any activation

| Gap | Why it blocks activation |
|---|---|
| A write path that produces valid Markdown with bilingual copy | does not exist; the collector deliberately stops at `staged` |
| A review surface (PR template or a small admin page) | the owner must be able to accept/reject per record |
| Evidence capture (source URL opened, quote, date) | the current normaliser deliberately sets none |
| Translation step (human, not machine) | BN copy is a publication requirement |
| Rate limiting / User-Agent / robots policy per source | only one verified public API so far |
| Monitoring for "workflow silently stopped" | GitHub disables scheduled workflows in inactive repos; a stale run must alert |
| A decision on where `staged.json` lives | `.cache/` is gitignored, so nothing survives a runner |

---

## 6. Failure modes and how each is contained

| Failure | Contained by | Visible as |
|---|---|---|
| Source API changes shape | adapter returns `failed`; listing stays public | report line + red/amber run |
| Source returns partial data | `sourceComplete === false` → `source-unavailable` | report |
| Vacancy disappears from a complete response | `pending-closure`, still public | report action |
| Duplicate across sources | provider-id / URL / strict text; uncertain match flagged `confident: false` | report action |
| Deadline passes | existing gate hides it | page removed at next build |
| Reviewer merges a stale record | CI gates + review diff | live page with an old date — fixable by revert |
| Workflow stops running | unmonitored today | **needs the monitoring item above** |

---

## 7. Owner decisions (none taken here)

| # | Decision | Consequence |
|---|---|---|
| A-1 | Merge `collect-jobs.yml` (activates a daily dry run) or keep it local | merging is an externally visible recurring action |
| A-2 | Approve a write/PR path and who may merge it | defines who can publish |
| A-3 | Promote `greenhouse-langan` from `new` to `trusted` after reviewing output | enables its records to reach the gate |
| A-4 | Approve additional sources (Lever, Ashby, RSS, employer pages) | each needs a verified endpoint |
| A-5 | Decide whether the 9 collector files are committed at all | reverting Batch 13 leaves them untracked |

## 8. What this document does not do

No workflow was merged, no cron was activated, no secret was created, no
`staged.json` was produced, no job record was written, and no source was
promoted. `AUTOMATION` remains `DEFERRED`.
