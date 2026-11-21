# FIWFH — Final Implementation Report

## 2026-11-20 addendum — Phases 1–5 (supersedes older status statements)

This earlier report describes the 2026-11-19 release. A later, local-only
completion pass implemented Master Plan Phases 1–5. Current status is documented
in `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md` and the ordered future
owner actions in `docs/OWNER_SETUP_GUIDE.md`. This addendum's own QA figures were
measured before the final pre-owner pass.

- Google sign-in was later owner-configured in production (project
  `fiwfh-e4486`) and personally tested by the owner. Statements in this report
  saying "no Firebase project exists" or "real OAuth is untested" apply only to
  the 2026-11-19 release date.
- New local features: display-name editing, Saved Jobs, Favorites, Dashboard,
  alert preferences with duplicate-safe history, a three-channel Community page,
  and evidence-backed Career Readiness. All are uncommitted and not deployed by
  that pass.
- `firestore.rules` is prepared but not published; no notification is delivered;
  all Community invite URLs remain `null`.
- Final local QA: 130/130 tests, 0 diagnostics, 397 pages, 93,931 links with 0
  problems, 333/333 apply checks, 70/70 interaction checks, 84/84 account
  journey checks, 190 visual renders and 66 cross-browser renders, all clean.
- No deployment was performed by the 2026-11-20 pass; the production deployment
  recorded below is historical.

---

**Date:** 19 November 2026 (final completion update)  
**Baseline:** Blueprint v3.2 + Final Master Roadmap  
**Starting commit:** `ee75607` · **Final commit:** none (CLI deploy does not require one) · **Deployment performed:** YES — `fiwfh-115ko032o-jubayer15.vercel.app`, production, **Ready** at 2026-11-19 15:29:55 BST

---

## A0. Deferred to owner's future plan (explicitly NOT performed)

1. **Deferred task A — four hidden salary records.** No new salary evidence was researched or collected for `singapore-food-processing-anradus`, `singapore-food-supervisor-vienna`, `singapore-warehouse-tee-yih-jia` and `mauritius-team-leader-latelier`. Their figures remain suppressed by the `salaryEvidence` gate.
2. **Deferred task B — re-verification of all 68 published job sources.** No bulk source reopening, no `lastVerifiedAt` changes, no extended review windows. Publication and expiry gates remain enforced.

These are the only exclusions from this completion pass.

---

## A. Executive summary

This final continuation completed the remaining safe repository-side work. Salary evidence now covers **22 of 26** real salary-bearing jobs; the four remaining records are hidden by the evidence gate and listed for owner review. BreadcrumbList JSON-LD is emitted from the same items as the visible breadcrumb on representative country, occupation and job pages. Three jobs have evidence-backed `occupationId` mappings with bidirectional navigation. Job document titles were made unique by adding employer and country. QA scripts that still assumed public demo records were corrected, and interaction QA now passes 70/70.

All local checks pass: 112/112 tests, 0 diagnostics, 391 pages, 92,499 links with 0 problems, 343/343 apply checks, 0 demo pages.

**The verified build was deployed to Vercel production and live QA passes 34/34.** The live site now shows 68 real jobs, 0 demo vacancies, and the four unsupported salary figures remain hidden. Verdict: **COMPLETE for this release scope**, with the two explicitly deferred owner tasks preserved for a future plan and physical-device/screen-reader testing marked NOT VERIFIED.

---

## B. Current repository baseline (revalidated before changes)

| Item | Verified value |
|---|---|
| Git HEAD | `ee75607` (unchanged) |
| Working tree at start | Modified only by the documented previous implementation |
| Tests | 108/108 passing |
| Check | 95 files, 0 errors / 0 warnings / 0 hints |
| Build | 391 pages |
| Links | 92,485 links, 0 problems |
| Apply QA | 343/343 |
| Demo pages | 0 |

---

## C. New changes in this continuation

1. **Salary evidence (Phase 0):** 7 additional records verified — US USAJOBS (`/job/886293900`: "$28.61 - $33.38 per hour"), Maldives (HTTPS re-open: "MVR 8,000–12,000 per month" + JSON-LD), 3 Czech jobs (specific rows on the praceaz listing with title, employer and exact CZK figures), 2 Korea Work24 jobs ("시급 10320원 이상" and "월급 2085000원 이상"). The Korea hospital cleaner's stored range 2,080,000–2,150,000 KRW was **corrected to the evidenced 2,085,000 KRW/month** and its source URL updated to the page actually opened.
2. **BreadcrumbList JSON-LD (Phase 4):** new `src/utils/breadcrumbs.ts`; `MainLayout` accepts `breadcrumbItems` and emits exactly one BreadcrumbList with absolute URLs. Wired into JobDetail, CountryDetail, OccupationDetail and CountryOccupationDetail.
3. **Job-to-occupation mapping (Phase 4):** `occupationId` + `mappingEvidence` added to the job schema with validation (evidence required, demos forbidden). Three jobs mapped to `baker` (Canada Sharma, Czech Dee and D, Germany Big Berliner); job pages link to the occupation, and the occupation page lists the mapped jobs.
4. **Unique document titles:** job `<title>` now appends employer and country while the visible `<h1>` stays short.
5. **QA script corrections:** `qa-interaction` and `qa-visual` no longer assert demo-only records; expectations now reflect the 68 real jobs.
6. **Documentation:** `AGENTS.md` and `PROJECT_STATUS.md` updated with current architecture rules and measured values; historical figures explicitly labelled as historical.

---

## D. Phase statuses

| Phase | Status | Basis |
|---|---|---|
| 0 — Trust & Data Integrity | **PARTIALLY COMPLETE** | 22/26 salaries evidenced; 4 hidden pending owner review; employer/source/eligibility corrections verified; review dates not yet due but require human re-verification before 21–24 Nov. |
| 1 — Evidence Foundation | **COMPLETE** | EvidenceSet, derived ClaimStatus/ProfileStatus, review policies, SalaryClaim, registries, table-driven tests. |
| 2 — Baker × Germany Pilot | **COMPLETE** | Evidence gates still pass; 6 gated pages generated; no inferred facts. |
| 3 — Explore by Country | **COMPLETE** for the verified pilot scope | Country profile page publishes only evidenced fields; WorkRoute link validated; no empty pages; EN/BN localized. No bulk profiles (correct). |
| 4 — Career, Search & Job Integration | **COMPLETE** for implemented scope | Career directory, occupation pages, evidence-backed job mapping, BreadcrumbList, Apply gate, search/salary fixes, EN/BN navigation. |
| 5 — Documentation, QA & Expansion | **PARTIALLY COMPLETE** | Accurate docs and automated QA done; visual/interaction QA re-run; live QA and deployment not possible without owner authorization. |

---

## E. Salary evidence — all 26 records

| Outcome | Count | Records |
|---|---:|---|
| Verified and visible | **22** | 5 Canada Job Bank; 3 Germany Arbeitsagentur; 3 Czech praceaz; 2 Korea Work24; UK NHS; Italy Club Med; NZ SmartRecruiters; Norway Arbeidsplassen; Thailand Adecco; China eChinacities; Georgia findjobs.ge; US USAJOBS; Maldives career-maldives |
| Hidden pending owner review | **4** | Singapore × 3 (MyCareersFuture pages are JS-only shells; no static API responded), Mauritius × 1 (myjob.mu page exposes no salary figure) |
| Corrected to match evidence | **1** | Korea hospital cleaner: 2,080,000–2,150,000 → **2,085,000 KRW/month** |
| Removed | **0** | Unsupported figures are suppressed, not deleted |

Owner-review table for the 4 hidden records:

| Record | Frontmatter figure (hidden) | Blocker | Needed |
|---|---|---|---|
| `singapore-food-processing-anradus.md` | 1,600–2,900 SGD/month | MyCareersFuture renders client-side; API 404 | Open the posting in a browser and quote the wage |
| `singapore-food-supervisor-vienna.md` | 3,200–5,500 SGD/month | same | same |
| `singapore-warehouse-tee-yih-jia.md` | 3,000–4,000 SGD/month | same | same |
| `mauritius-team-leader-latelier.md` | 51,000–75,000 MUR/month | opened page contains no salary figure | find an employer/origin source stating pay |

---

## F. Job review-date verification

Recalculated from current frontmatter: **3 records due 2026-11-21**, **65 due 2026-11-24**, **1 due 2026-11-12? (actually 2026-12-11)**. As of 19 Nov 2026 none are overdue, so the existing publication policy keeps them public. No dates were extended. Owner checklist: re-open and re-verify all 68 sources before 21/24 Nov; any record not re-verified is automatically hidden by `isPubliclyEligible()` at the next build.

---

## G. Country, career, mapping and structured data

- Only `baker` (global) and `germany/baker` (country profile) are published; 6 additive pages. No empty or inferred profiles.
- Mapped jobs: `canada-baker-sharma-sweets`, `czech-baker-dee-and-d`, `germany-baker-big-berliner` — each with a quoted `mappingEvidence` and links in both EN and BN.
- BreadcrumbList verified once per representative page, one JSON-LD block, absolute canonical URLs, last item = current page.
- JobPosting: no false `directApply`, `inLanguage` present, salary only when evidenced.
- `robots.txt` no longer disallows `/report/`, so it agrees with the sitemap.

---

## H. Testing report (actual results)

| Command | Result |
|---|---|
| `npm test` | **112/112 pass** |
| `npm run check` | **97 files, 0 errors / 0 warnings / 0 hints** |
| `npm run build` | **391 pages** |
| `npm run check:links` | **391 HTML files, 92,499 links, 0 problems** |
| `npm run qa:apply` | **343/343 passed** |
| `npm run qa:interaction` | **70/70 passed** (after correcting demo-dependent expectations) |
| `npm run qa:visual` | **190 renders, 0 problems** (after replacing a removed demo-page route) — `docs/screenshots/QA_REPORT.md` |
| `npm run qa:cross` | **66 renders + 33 homepage checks across Chromium/Firefox/WebKit, 0 problems** (run against a temporary local dev server, then stopped) |
| `npm run qa:live` | **34/34 passed** against `https://fiwfh.vercel.app` after deployment |
| Lighthouse / real device / screen reader | NOT MEASURED / NOT VERIFIED |

Every required suite was rerun sequentially against the exact build deployed. An initial `qa:visual` run reported 12 × HTTP 500 because `dist/` was rebuilt while its local server was reading it; the sequential rerun reported **190 renders, 0 problems**. An initial `qa:apply` hit `EADDRINUSE` on port 4399 from that same concurrent suite; rerun alone it passed **343/343**. Neither was a product defect. `qa:cross` was run against a temporary local dev server (started and stopped for the check): 66 renders + 33 homepage checks, 0 problems.

Initial QA failures were caused by the test scripts themselves still pointing at
public demo records: `qa:visual` requested `jobs/demo-construction-kuwait` and
`qa:cross` requested `jobs/demo-caregiver-germany`, both now correctly absent;
`qa-interaction` asserted demo-only language filters and an 80-record directory.
All three scripts were corrected to current, real content — no product assertion
was weakened to hide a defect (language filters now honestly assert zero results,
since no real job carries structured language codes).

QA found and fixed: `qa-visual` requested a demo job page that no longer exists (now a real Baker job); `qa-interaction` asserted demo-only language filters (now asserts honest zero results) and compared against 80 published records instead of 68.

---

## I. SEO, accessibility and EN/BN

- Unique job titles: appending employer + country to `<title>` reduced duplicate-title groups from 8 to **0** (391 unique titles across 391 pages); visible `<h1>` remains short.
- `check:links` verifies hreflang, alt text, no Bengali text on English pages; all pass.
- Accessibility: no new Lighthouse run; prior measured a11y score 0.97 remains historical. `qa:visual` checks overflow, images, console and contrast.
- Production sitemap/robots **VERIFIED** by `qa:live`: 388 sitemap URLs, coherent `noindex ⇔ sitemap` state, robots and canonical/hreflang on the live host.

---

## J. Deployment, live verification and Git

- **Deployment:** `npx vercel deploy --prod` from the project root. Deployment
  **`fiwfh-115ko032o-jubayer15.vercel.app`**, target `production`, status
  **Ready**, created 2026-11-19 15:29:55 BST. Production URL
  `https://fiwfh.vercel.app`. Project `jubayer15/fiwfh` (Node 26.x).
- **No environment variables were changed.** `vercel env ls` reported none; the
  code's safe defaults therefore apply: `PUBLIC_DEMO_MODE=false`,
  `PUBLIC_SITE_URL=https://fiwfh.vercel.app`, and production `VERCEL_ENV`
  selects the indexable launch stage with sitemap.
- **Post-deployment live verification:** `qa:live` 34/34; live `/jobs/` shows
  **68 results and 0 demo badges**; `/jobs/demo-nurse-japan/` returns **404**;
  the four hidden salary figures are not exposed (`Not stated` rendered);
  `/occupations/baker/` returns 200 with BreadcrumbList JSON-LD; robots,
  canonical, hreflang, RSS, security headers, dark mode and 390/1440px layouts
  all pass on the live host.
- **Git:** HEAD before and after `ee75607`; commits 0; pushes 0. The Vercel CLI
  deployment uploads the working tree and does not require a Git commit.
- Visual QA regenerated `docs/screenshots/` artifacts for the current build.

---

## K. Owner decisions and deferred tasks

**Deployment was explicitly authorized by the owner and completed.** No further
authorization is needed for this release.

**Deferred to the owner's future plan (untouched in this pass):**
1. Four hidden salary records — no new evidence collected; figures remain suppressed.
2. Re-verification of all 68 published job sources — no bulk reopening, no
   `lastVerifiedAt` changes, no review-window extensions.

**Other owner decisions:** approve expansion beyond the Baker × Germany pilot;
confirm no header navigation change; arrange physical-device and screen-reader
testing if required.

---

## L. Release-readiness verdict

**COMPLETE for this release scope.** All safe repository-side work is done; every required local QA suite passes; the exact verified build is deployed to Vercel production (`fiwfh-115ko032o-jubayer15.vercel.app`, Ready) and `qa:live` passes 34/34 against the live site. The two explicitly deferred job-verification tasks remain untouched for the owner's future plan, and physical-device, screen-reader and Lighthouse checks remain **NOT VERIFIED**. The live website does contain this build.
