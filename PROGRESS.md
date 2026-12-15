# PROGRESS — Batch 43/44 (support payments + Bengali default language)

**Status:** COMPLETE and deployed (2026-12-15) · code commits `e789857`
(support), `5352efb` (language)

- **Support payments (Batch 43):** `/support/` + `/bn/support/` now list the
  owner's bKash 01995533516 and Nagad 01942320952 for voluntary website-
  maintenance support, each with a copy button (Clipboard API + textarea
  fallback, copied feedback). The "শীঘ্রই আসছে / Coming soon" box is
  removed; the panel states in both languages that this is voluntary
  maintenance support, not a job fee, with no guarantee, and everything
  stays free regardless.
- **Bengali default language (Batch 44):** owner decision superseding the
  earlier English-default rule. URL architecture unchanged (EN at `/`,
  BN at `/bn/`, canonicals/hreflang intact, x-default now `/bn/`), but a
  pre-paint inline redirect in `MainLayout` (mirrored by the pure
  `defaultLanguageRedirect()` in `src/i18n/routing.ts`, `DEFAULT_LANG='bn'`)
  sends readers with no stored choice from any English URL to its `/bn/`
  twin — homepage, jobs and every other page. ENG/BN clicks (header,
  footer, drawer) store `fiwfh_lang=en|bn` via
  `src/scripts/language-preference.ts` and that choice is honoured on
  every later load. QA harnesses seed the addressed language per
  navigation so page-addressed checks stay deterministic.
- Gates: check 0 errors · test **357/357** (11 new) · build **1056 pages** ·
  check:links 0 problems · qa:a11y 0 findings · qa:account **256/256** ·
  qa:visual **190 renders, 0 problems** · qa:interaction 79/83 (same four
  pre-existing job-count expectations from owner batch drift as before;
  salary snapshot re-measured 209/206 after rebase).
- Live verified in a real browser: `/` → `/bn/` (Bengali home),
  `/jobs/` → `/bn/jobs/`; clicking ENG stores `en` and a later `/bn/jobs/`
  visit returns to English; BN click restores Bengali default behaviour.
  Support page shows both numbers + copy buttons (copied status confirmed),
  disclaimer present, coming-soon text absent.

---

# PROGRESS — Batch 42 (cross-device sync via Firestore)

**Status:** COMPLETE and deployed (2026-12-15) · code commit `a48148d`

- **Sync on by default:** `resolveUseFirestore()` in
  `src/lib/firebase-config.ts` — signed-in user records (saved jobs,
  favorites, alert preferences, career-readiness inputs) live in Firestore
  `/users/{uid}` whenever Firebase is configured; `PUBLIC_FIREBASE_USE_FIRESTORE=false`
  is now only an emergency kill-switch back to browser-local. Unconfigured
  builds and signed-out visitors are unchanged. One-way once-only migration
  (`loadWithMigration`) copies an existing local record up when no cloud
  document exists; cloud always wins afterwards.
- Rules were already published; header comment updated (comment-only, no
  redeploy needed). CSP already allows firestore.googleapis.com (Batch 40).
- Gates: check 0 errors · test **346/346** (3 new sync-selection tests) ·
  build **1012 pages** · check:links 0 problems · qa:a11y 0 findings.
- Live verified: deployed pages carry `data-firestore="true"` (Vercel does
  not set the kill-switch); the profile page shows "সংরক্ষণ: ক্লাউড
  (Firestore)". In the owner's signed-in browser: saved a job, localStorage
  held no `fiwfh_user_*` record, and Saved Jobs loaded the job from
  Firestore after navigation — then unsaved it as cleanup.
  Unauthenticated REST read/write to `/users/*` returns 403.

---

# PROGRESS — Batch 41 (career matching + scholarships)

**Status:** COMPLETE and deployed (2026-12-15) · code commit `818ae9e`

- **Career matching** (`/career-matching/`, `/bn/career-matching/`): public
  BN/EN tool. The visitor states education level, years of experience,
  languages (+level), skills and preferred countries; `src/lib/career-matching.ts`
  compares each dimension against published jobs' *stated* requirements only
  (unstated stays unstated, never invented). Results group jobs into
  "stronger matches" (no stated-requirement gaps) and "with some gaps",
  each with per-job reasons, plus aggregate advice computed from current
  published jobs in the preferred countries (commonly asked languages,
  education levels, experience, skills). No eligibility verdict, no score,
  no visa inference; disclaimer on the page and in the results. Verified in
  a real browser on the live site (degree + 3 yrs + welding produced both
  groups and the advice section).
- **Scholarships** (`/scholarships/`, `/bn/scholarships/`, detail per
  programme): verified registry in `src/data/scholarships.ts` — Chevening,
  Türkiye Scholarships, Stipendium Hungaricum, Erasmus Mundus Joint
  Masters, MEXT — checked against official pages on 2026-12-15. ISO
  deadlines only where the official calendar publishes one (Hungary
  2027-01-15, Türkiye cycle 10 Jan–20 Feb); otherwise null + an honest
  note. Official apply links only (host allowlist pinned in tests);
  GKS/CSC/Australia Awards were excluded because their official pages
  could not be verified this round. Job-style cards (`ScholarshipCard`)
  link to detail pages with deadline, eligibility, coverage and the
  official apply button. Header Tools panel links both new routes.
- Gates: check 0 errors · test **343/343** (15 new) · build **1012 pages** ·
  check:links 0 problems · qa:a11y 0 findings. `qa:interaction` 79/83 —
  the 4 failures are pre-existing job-count expectations in
  `scripts/qa-interaction.mjs` drifting from owner batch publishes
  (files untouched by this batch; a quoted-frontmatter regex gap in that
  script's counter was identified but left for a separate fix).

---

# PROGRESS — Batch 40 (visitor email job alerts)

**Status:** COMPLETE and deployed (2026-12-15) · code commits `1beff71`,
`04544e7`, `4b9dc51` · **owner email-service setup still required** (below)

- **Subscribe (works now):** visitor form on `/alerts/` + `/bn/alerts/`
  (email + country/sector picks, no account) writes to Firestore
  `alertSubscriptions` under create-only public rules; reads are denied to
  every client. Token-based unsubscribe works from the email link
  (`?unsub=&t=`) and from the same browser. Verified end-to-end in a real
  browser on the live site (subscribe → success text → unsubscribe →
  confirmation text), then test docs were deleted and tight rules restored.
- **Digest sender (built, dormant until env set):** `api/alerts-cron`
  (daily Vercel Cron 03:00 UTC) fetches `/alerts-feed.json`, matches new
  jobs per subscriber (country OR sector; empty = everything; never before
  the subscription date; never twice via `sentJobIds`), and sends one
  digest per subscriber through the Resend REST API with an unsubscribe
  link in every message. Needs `RESEND_API_KEY`, `ALERTS_FROM_EMAIL`,
  `FIREBASE_SERVICE_ACCOUNT_JSON` (+ optional `CRON_SECRET`) — all free
  tier (Resend 3k/mo·100/day, Firestore Spark, Vercel Hobby cron).
  `GET /api/alerts-cron?status=1` honestly reports
  `{armed:false, missing:[...]}` until then; steps in
  `docs/JOB_ALERTS_SETUP.md`. The alerts page shows the same state.
- **Rules published** to `fiwfh-e4486` (2026-12-15, firebase CLI).
  Live debugging found and fixed a latent bug: Firestore `matches()`
  requires full-string match, so `isIsoDate`'s prefix-only regex rejected
  every ISO datetime — this also affected the pre-existing `/users` rule.
- CSP: `firestore.googleapis.com` added to connect-src in `vercel.json`
  and `public/_headers` (the client SDK needs it; previously absent).
- Gates: check 0 errors · test **328/328** (12 new alert tests) · build
  **998 pages** · check:links 0 problems · qa:a11y 0 findings.
- Known limitation: no double opt-in (anyone can subscribe any email; the
  sender only sends FIWFH digests and unsubscribe is one click). Account
  alert preferences remain separate, preference-only records as before.

---

# PROGRESS — Batch 39 (monthly BDT salary conversion)

**Status:** COMPLETE and deployed (2026-12-15) · code commit `9fdffcf`

- **Exchange-rate config:** `src/data/exchange-rates.ts` — dated snapshot
  (15 Dec 2026, ExchangeRate-API open endpoint) with BDT-per-unit for every
  currency used by published jobs, `EXCHANGE_RATES_AS_OF`, monthly-conversion
  assumptions and `isExchangeRateStale()` (>30 days). Refresh = re-fetch,
  recompute, update values + date together.
- **Conversion:** `formatMonthlyBdt()` in `src/utils/salary.ts` renders
  `≈ ৳X–Y/মাস (আনুমানিক)` / `≈ ৳X–Y/month (approximate)` next to the stated
  salary on every job card and detail page — always labelled, fresh or stale.
  Periods: month ×1, year ÷12, week ×52/12, day ×26, hour × stated
  hours/week from the contract note (`hoursPerWeekFromContractNote()`) else
  the documented 40h/week default. Per-record `exchangeRate` wins over the
  snapshot; reviewed monthly `bdtEstimate` is the fallback for unknown
  currencies; already-BDT monthly salaries show no duplicate. Estimate
  salaries (`salaryEstimateText`) carry the same conversion appended.
- **Detail rate note:** when a record has no own rate, the detail page shows
  `Rate: 1 CAD = ৳86.5083 · 15 December 2026 · approximate` from the snapshot.
- Gates: check 0 errors (1 pre-existing hint from an untracked tmp file) ·
  test **316/316** (4 new conversion tests) · build **998 pages** ·
  check:links 0 problems · qa:a11y 0 findings. Salary-count snapshot in
  `tests/seo-dom.test.mjs` re-measured from files after owner batch publishes
  (205 with salary / 202 evidenced at commit time; owner batches move this).
- Live: BN detail shows `৩৯ CAD ঘণ্টাপ্রতি ≈ ৳৫৮৪,৭৯৬/মাস (আনুমানিক)`; EN shows
  `39 CAD per hour ≈ ৳584,796/month (approximate)` plus the dated rate note;
  jobs listing carries the conversion on cards.

---

# PROGRESS — Batch 38 (country photos for all + five new guides)

**Status:** COMPLETE and deployed (2026-12-15) · code commit `9797de8`

- **Country images:** the remaining 51 real countries (of 63 registry entries;
  `remote` uses the region photo) now have a landmark/city photograph from
  Wikimedia Commons under free licences (CC0 / Public domain / CC BY /
  CC BY-SA), each recorded in `docs/IMAGE_ASSET_SOURCES.md` (regenerated by
  `scripts/fetch-images.mjs`, which now also carries the 51 entries).
  Encoded as small WebP 320/640 variants (~23 KB average; all 186 country
  WebPs ≈ 4.3 MB). Homepage destination cards are unchanged (fixed promoted
  list); country pages now show the header photo for every country. Spot
  checks: Sydney Opera House, Eiffel Tower underside, Limassol marina.
- **Five new guides (BN + EN mirrors, orders 12–16):** Malaysia work rules,
  applying through BOESL, spotting a broker, making a CV, and a pre-departure
  cost notebook. Simple Bangla, no guarantees and no invented fees/amounts;
  official sources cited (BMET, BOESL, Malaysia Immigration). Original SVG
  illustrations added via `scripts/make-guide-art.mjs`.
- Gates: check 179 files 0 errors (incl. temp scripts at run time) · test
  **312/312** · build **916 pages** · check:links 916 HTML / 222,123 links,
  0 problems · qa:a11y 0 findings.
- Live: `https://fiwfhly.cv/bn/countries/australia/` shows the new photo
  (image itself HTTP 200) and `/bn/guides/12-malaysia-work-rules/` is live.

---

# PROGRESS — Batch 37 (estimates, numeral/sort fixes, feedback + support pages)

**Status:** COMPLETE and deployed (2026-12-14) · code commit `28b7ff9`

- **No bare placeholder on cards/detail:** missing salary → labelled estimate
  from evidenced siblings (`src/utils/estimates.ts`: country+sector → country →
  sector, ≥3 samples; BDT range only from reviewed `bdtEstimate` — currently
  **zero** published records carry one, so estimates render in the dominant
  original currency and say “সোর্সে নির্দিষ্ট নেই”); missing deadline →
  “খোলা আছে — তাড়াতাড়ি আবেদন করো”; missing education/experience → labelled
  “সাধারণত:” typicals (sector mode text / mode experience level, generic
  fallback). Authored record text is display-cleaned only (leading
  missing-info prefixes stripped; no job data edited). **Schema has no
  working-hours/weekly-day-off fields** — hours only from an explicit
  per-week contract-note statement, day-off never derived (reported).
- **Card polish:** region-tinted card gradient + country pill, BN title first
  with EN subtitle on BN pages, salary/deadline pills (deadline red when
  ≤7 days; today reads “আজই শেষ দিন”).
- **Fixes:** newest-first sort now uses real activity date
  (`lastUpdatedAt ?? publishedAt`) server + client; homepage baker chip →
  “বেকারি কর্মী (রুটি বানানো)”; salary ranges that round to one figure
  collapse (“16–16” → “16”) and symbol currencies prefix ($16, €16–18);
  Bengali digits consistent on BN pages (dates, salary, counts, days left,
  jobs-index result count).
- **Feedback page** `/feedback/` (+`/bn/feedback/`, linked from Contact):
  optional name + message, submits via the visitor's email app to
  `fiwfhly@gmail.com` (no backend). **Support page** `/support/`
  (+`/bn/support/`, home card now links there; “donation নিই না” copy
  replaced): free-service text, experience form (benefit / country / applied),
  payment-method box deliberately empty (“শীঘ্রই আসছে”).
- Gates: check 176 files 0 errors · test **310/310** (incl. new
  estimates/salary-format coverage; salary snapshot re-measured 182/179 after
  owner's Dec 13–15 batch publishes) · build **916 pages** · check:links
  916 HTML / 222,123 links, 0 problems · qa:a11y 0 findings.
- Live: new pages + estimates confirmed on `https://fiwfhly.cv`; old
  placeholder text absent from BN job pages.

---

# PROGRESS — Batch 36 (job card/detail visual polish)

**Status:** COMPLETE and deployed (2026-12-14) · code commit `a4b3740`

- Visual polish only (no data/schema/logic): bigger 52px section icons with
  soft tinted gradient backgrounds (each section its own color + matching
  5px top accent), amber gradient salary pill, green/red gradient deadline
  pills, prominent flag (34px) + country pill on cards, 20px rounded cards
  with soft shadows, gentle hover/tap motion (reduced-motion respected),
  and a green gradient Apply button. Big Bangla type, short sections and
  the “তথ্য দেওয়া হয়নি” placeholder unchanged; EN mirrors BN.
- Gates: check 170 files 0 errors · test **304/304** · build **760 pages** ·
  check:links 760 HTML / 183,833 links, 0 problems · qa:a11y 0 findings.
  (Salary-count snapshot unchanged at 145/142 on this tree.)
- Mobile 390px screenshots (BN card list, detail head, deadline+apply):
  icons 52px, salary/apply gradients computed live in browser, no overflow,
  no console errors. Live: polished markup confirmed on
  `https://fiwfhly.cv/bn/jobs/canada-welder-quality-assured-manufacturing/`.

---

# PROGRESS — Batch 35 (job card + detail plain-language redesign)

**Status:** COMPLETE and deployed (2026-12-14) · code commit `8be44fa`
(rebased over the owner's panel batch publishes through `0ae838a`).

- **Job card** (`src/components/JobCard.astro`): only flag + country name,
  localized title, salary (original currency + approx BDT when evidenced),
  exact education, exact experience, deadline (+ days left). Unstated fields
  read “তথ্য দেওয়া হয়নি” / “Not stated”. Filter/search data attributes
  unchanged; Save/Favorite remain as small icon-only buttons so the account
  feature keeps working (no text clutter).
- **Detail page** (`src/views/JobDetail.astro`): seven short colorful icon
  sections in order — কাজটা কী (summary's opening sentence), এক নজরে (country,
  city, salary, working hours, weekly day off), কারা আবেদন করতে পারবে (exact
  education/experience/language/age, documents, restriction note kept),
  সুবিধা (only stated benefits), শেষ তারিখ (big + days left), কীভাবে আবেদন
  করবে (3 steps + one big green button to the original posting, destination-
  truthful wording kept), সতর্কতা (free / never pay). Big readable Bangla,
  mobile-first; EN mirrors the same structure. Header keeps verification
  badge; related jobs + save/share row kept below.
- **Missing structured fields (reported, not invented):** the schema has no
  working-hours or weekly-days-off field. Hours are shown only when the
  contract note explicitly states hours-per-week; weekly day off is shown
  only on an explicit statement (currently no record states one → “তথ্য
  দেওয়া হয়নি”). No schema/job-data change was made.
- Salary-count snapshot test updated for the owner's intervening batch
  publishes (measured 145 salary / 142 evidenced). `qa-apply` selectors
  updated to the single-button structure (equivalent checks: 878/878).
- Gates: check 170 files 0 errors · test **304/304** · build **760 pages** ·
  check:links 760 HTML / 183,833 links, 0 problems · qa:a11y 0 findings ·
  qa:apply **878/878** · mobile 390px screenshots (list card + BN detail +
  apply section) clean, no overflow/console errors.
- Live: redesign confirmed on the secondary host; primary `fiwfhly.cv` DNS
  now resolves and default `qa:live` passes **37/37**.

---

# PROGRESS — Batch 34 (per-batch sticky publish button layout)

**Status:** COMPLETE and deployed (2026-12-12) · code commit `c416506`
(rebased over the owner's panel commits `3cec960`/`134e73f`/`06a8d66`).

- Each pending batch card now renders: batch title + date/count, then the big
  orange “সব Approve করে Publish করো (Nটা)” button **inside the card, sticky**
  (`position: sticky; top: 8px`), then the job list. Clicking a batch button
  opens the confirm dialog for that batch only; untick/re-tick updates that
  batch's count live; zero ticked disables its button. The old single global
  button is gone. Approve/validation/one-commit logic unchanged.
- Root-cause fix found during mobile verification: Admin styles are now
  `is:global` because Astro-scoped styles missed JS-created elements (the
  sticky rule computed `position: static` on runtime-created buttons).
- The evening pending batch (12 jobs, `06a8d66`) was **not** approved or
  published by this work — it remains pending exactly as imported. Owner's
  own publish of `first-batch-remaining-10` (`134e73f`) during this session
  updated the salary-count snapshot test (104→114 / 101→111, measured).
- Gates: check 170 files 0 errors · test **303/303** · build **602 pages** ·
  check:links 602 HTML / 145,053 links, 0 problems · qa:a11y 0 findings ·
  mobile 390px: orderOK, button pinned at top:8px after 500px scroll, no
  overflow, no console errors. Live: admin bundle contains per-batch button.

---

# PROGRESS — Batch 33 (admin one-click batch approve/publish) — IN PROGRESS

**Status:** COMPLETE and deployed (2026-12-12) · code commit `f2195d2`

## Task

One-click batch job approval in `/admin/`: Muse hands over a batch of
10–12 verified jobs as pending; the owner clicks one prominent
“সব Approve করে Publish করো (Nটা)” button in the admin panel and **that click
is the final approval + publish** — no second approval in chat. All selected
jobs publish in **exactly one GitHub commit** (Git Data API), or none do.

## Current state (verified at start)

- Admin UI `src/views/Admin.astro`; API `api/admin.js` + `api/_lib/handler.mjs`;
  GitHub client `api/_lib/github.mjs`; shared rules
  `src/lib/admin/job-validation.mjs` + `job-markdown.mjs`.
- Review queue today only re-verifies old *published* jobs. Jobs are saved one
  at a time; no batch approve/publish exists.
- Owner already uses the panel (remote commit `77d1b74` created a job via the
  panel) — `ADMIN_GITHUB_TOKEN` is configured on Vercel. Local HEAD `8e452aa`.

## Plan (what will change)

1. **Batch intake** (`src/lib/admin/batch.mjs`, shared client+server):
   JSON paste/file import → preview with per-job validation errors →
   save as **draft** job files + a pending-batch manifest
   (`src/data/pending-batches.json`, not imported by the public site, so
   pending jobs can never appear publicly). Duplicate checks by job id,
   applicationUrl and title+company (within batch, against existing jobs and
   other pending batches) block the **whole** import — no partial save.
2. **Approve section** at the top of `/admin/`: pending batches grouped, each
   job card shows title/company/country/deadline/salary/source/Apply link/
   verification/eligibility+visa caveat; all default-selected; big mobile
   button with live count; confirmation `<dialog>` listing publishing vs
   excluded jobs; per-job Reject (draft file deleted + removed from batch,
   never public).
3. **Batch approve API** (`POST ?resource=batches`): existing owner-only
   server auth unchanged; re-validate every selected job from its stored
   file (Level C, expired deadline, overdue review, closed, demo, missing
   applicationUrl, invalid EN/BN all block with per-job errors); on success
   set `status=published, ownerApproved=true, publishedAt/lastUpdatedAt=today
   (Asia/Dhaka)` and publish **all files + manifest update in one Git Trees/
   Blobs/Commits commit**; ref update is compare-and-swap (`force:false`) so a
   moved `main` aborts safely with 409 — partial publish is impossible.
4. **No regressions:** individual save/unpublish/re-verify/settings/audit and
   owner-only security untouched; no secret in repo/browser; no demo/fixture
   job published by tests (fakes only); the first real batch's remaining jobs
   are **not** re-added here — feature only.
5. **Tests** (`tests/admin-batch.test.mjs`): import formats, duplicate
   rejection, C/expired blocks, non-owner 403 with zero GitHub calls,
   selected/unselected, reject, one-commit publish, conflict handling,
   no-partial-on-failure. Then check/test/build/check:links/a11y, mobile
   smoke, commit+push, live-verify the Approve section.

## Result (2026-12-12)

- `src/lib/admin/batch.mjs` (intake/manifest/duplicates), `validateJobForPublish`
  in `job-validation.mjs`, `commitFiles` (Git Data API, CAS ref update) in
  `api/_lib/github.mjs`, batch routes in `handler.mjs`, Approve + import UI in
  `Admin.astro`, initial `src/data/pending-batches.json`, docs in
  `docs/ADMIN_PANEL_SETUP.md` + AGENTS.md.
- Gates: `check` 170 files 0 errors · `npm test` **303/303** (283 + 20 batch) ·
  `build` **582 pages** · `check:links` 582 HTML / 140,151 links, 0 problems ·
  `qa:a11y` 0 findings. Mobile smoke at 390px: Approve section renders, big
  button 340×66px, no horizontal overflow, no console errors.
- Deploy proof: `f2195d2` pushed; live `/admin/` (secondary host) contains the
  Approve section; unauthenticated `GET ?resource=batches` → 401;
  `qa:live` **37/37** against the secondary host. Primary-host `qa:live` still
  blocked only by the Batch 32 DNS item (NXDOMAIN, owner registrar step).
- No real/demo job was published by this work; tests use fakes. The first real
  batch's remaining jobs were not touched — import them via the panel's
  JSON/file import when ready.

## Remaining

- [x] `batch.mjs` + publish-readiness validation
- [x] GitHub `commitFiles` (one-commit) in `api/_lib/github.mjs`
- [x] Batch routes in handler (import / list / approve / reject)
- [x] Approve UI + import UI in `Admin.astro`
- [x] `tests/admin-batch.test.mjs`
- [x] Gates, mobile smoke, commit/push, live verification, this entry updated

---

# PROGRESS — Batch 32 (primary domain fiwfhly.cv)

**Status:** CODE COMPLETE and deployed (2026-12-12) · code commit `b3fcc9b` ·
**DNS pending (owner)** — see below.

## Task

Make `https://fiwfhly.cv` the canonical host everywhere (custom domain on
Vercel; `fiwfh.vercel.app` stays a working secondary), keep Auth working on
both origins, update living docs, and re-run every gate. No job content,
filter or design change.

## What changed

- Site URL defaults: `astro.config.mjs`, `src/data/site.ts`, `src/lib/firebase-config.ts`,
  `.env.example`, `scripts/qa-live.mjs`, `scripts/audit-a11y-seo.mjs` and the
  seo-dom/auth test fixtures now use `https://fiwfhly.cv`. Built output verified:
  canonical/hreflang/OG/RSS all on the primary host, zero `fiwfh.vercel.app`
  anywhere in `dist/`.
- **Auth is domain-agnostic:** `createAuthController` now derives `authDomain`
  from `window.location.hostname` at runtime (build-time value remains the
  fallback), so the same-origin `/__/auth` handler flow works on fiwfhly.cv and
  fiwfh.vercel.app alike. Pinned by `tests/auth.test.mjs`.
- `qa-live` canonical/OG/hreflang/RSS assertions now target the primary host
  constant, so auditing the secondary host proves canonical consolidation
  instead of failing by design.
- Living docs updated (README, AI_CONTEXT current-state/hosting/env, AGENTS
  Primary-domain section, PROJECT_STATUS, MASTER_EXECUTION_STATUS current
  checkpoint, NEXT_SESSION_HANDOFF, AUTH_SETUP, VERCEL_DEPLOYMENT_BN,
  ADMIN_PANEL_SETUP, GA4/owner guides). Dated historical records (CHANGELOG,
  version final reports, QA/deployment snapshots, past PROGRESS batches) keep
  the host that was live at the time — intentionally.

## Gates (this tree)

`npm run check` 168 files, 0 errors (1 pre-existing untracked hint) ·
`npm test` **283/283** · `npm run build` **580 pages** ·
`npm run check:links` 580 HTML / 139,661 links, 0 problems ·
`qa:a11y` 580 pages, 0 findings.

## Deploy proof / DNS state

`b3fcc9b` pushed to `main`; deployed build on the secondary host already
canonicalises to `https://fiwfhly.cv/`. `qa:live` against
`https://fiwfh.vercel.app`: **37/37 passed** (canonical checks now assert the
primary host). Against the primary host it currently fails with
`getaddrinfo ENOTFOUND fiwfhly.cv`: public DNS (Cloudflare DoH) returns
NXDOMAIN — no A/CNAME records exist yet.

## Remaining (owner only)

1. At the registrar, add the DNS records Vercel shows for `fiwfhly.cv`
   (apex + `www`), then re-run `npm run qa:live` (default host) — expected
   37/37 on the same deployment.
2. Confirm `PUBLIC_SITE_URL=https://fiwfhly.cv` in Vercel Production env
   (deployed canonicals already show the primary host, so the code default
   is in effect; set it explicitly to be safe against future env edits).
3. Firebase: add `fiwfhly.cv` to Authorized domains, register
   `https://fiwfhly.cv/__/auth/handler` as an OAuth redirect URI, and add
   `fiwfhly.cv/*` to the browser API-key referrer restriction — otherwise
   sign-in/API calls from the primary domain will be rejected.

---

# PROGRESS — Batch 31 (owner admin panel /admin/)

**Status:** COMPLETE and deployed (2026-12-11) · code commit `eccc841`

## Task

Build a complete owner-only admin panel: dashboard, full-schema job
management, review queue, site settings and audit trail — without breaking
the static architecture or any golden rule.

## Architecture chosen

**GitHub-commit writes through one Vercel serverless function** (`api/admin.js`),
not Firestore. Jobs remain Markdown in `src/content/jobs/`; each save commits
the file to `main` via the GitHub Contents API, Vercel rebuilds, and the commit
message (`admin: … by jubyarmolla87@gmail.com`) is the audit trail. Firestore was
rejected: the static site publishes from Markdown at build time, so a second
store would need a build trigger and would fork the source of truth.

- **Server-side lock:** every API call verifies the Firebase ID token against
  Google's JWKS (Node crypto, no new dependency) and requires the hard-coded
  owner email in `api/_lib/auth.mjs` *before* the GitHub client exists. Any
  other account gets 403 on read and write; the UI “Access denied” screen only
  mirrors that.
- **Credential:** one fine-grained GitHub PAT (`ADMIN_GITHUB_TOKEN`, Contents
  read/write on this repo only) held only in Vercel Production env vars — never
  `PUBLIC_`, never in the repo, never in the browser. Missing ⇒ honest 503 /
  “server setup needed” panel. Owner steps: `docs/ADMIN_PANEL_SETUP.md`.
- **One rule set:** `src/lib/admin/job-validation.mjs` mirrors the Zod schema +
  superRefine gates (level C never published; published needs approval +
  applicationUrl; restricted keeps `restrictionNote`; evidence quotations) plus
  https-only URLs and registry-backed country/sector/language/route checks —
  enforced in the form *and* again on the server.
  `src/lib/admin/job-markdown.mjs` round-trips all 218 real job files in tests.
- **Settings without code:** `src/data/admin-settings.ts` holds the homepage
  announcement (EN+BN; empty hides the banner in `Home.astro`) and the four
  community URLs now read by `community.ts` (defaults unchanged).
- `/admin/` is standalone (no Bengali twin), `noindex`, unlinked, excluded from
  the sitemap; drafts are fetched only after owner verification, never embedded
  in HTML. Deleting `api/` + the admin page leaves the public site untouched.

## Gates (this tree)

`npm run check` 168 files, 0 errors (1 hint from the pre-existing untracked
`tmp-batch31-audit.mjs`) · `npm test` **283/283** (256 baseline + 27 new in
`tests/admin.test.mjs`, including self-signed-token denial proofs) ·
`npm run build` **584 pages** (includes `/admin/`) · `npm run check:links`
584 HTML / 140,637 links, 0 problems · `qa:a11y` 584 pages, 0 findings ·
mobile smoke (Playwright, 390px): login panel renders, no horizontal overflow,
no console errors. `qa:budget` reports 2 pre-existing overages not caused by
this batch (total dist 70.59 MB > 45 MB and largest HTML `/bn/jobs/` 737 KB >
250 KB — both from the HEAD 136-record batch, 305 → 584 pages; `/admin/` itself
is 46 KB). Limits left unchanged for an owner decision.

## Deploy proof

`eccc841` pushed to `main`; Vercel served the new build and:
`/admin/` → 200 with `noindex, nofollow`; unauthenticated
`/api/admin?resource=status` → **401** `{"error":"unauthorized"}` (function
deployed). `npm run qa:live` **37/37** (34 previous + admin noindex + API 401 +
sitemap-excludes-admin).

## Remaining (owner only)

1. Create the fine-grained GitHub token and set `ADMIN_GITHUB_TOKEN` +
   `FIREBASE_PROJECT_ID` in Vercel Production, then redeploy
   (`docs/ADMIN_PANEL_SETUP.md` Steps 1–2). Until then the panel shows the
   honest setup panel and can change nothing.
2. Sign in at `/admin/` with `jubyarmolla87@gmail.com`; confirm the denied
   screen with a second Google account.

---

# PROGRESS — Batch 30 (expire 6 closed postings, re-verify 19 live records)

**Status:** COMPLETE (2026-12-11) · content commit `a03af70`

## Task

Owner-approved, job records only (no code, schema, homepage or layout change):

1. Unpublish six records whose original postings were re-checked on 2026-12-11
   and had closed.
2. Correct two deadlines and refresh the verification dates of the 19 live
   records so they stay published through the next weekly cycle.

## Part 1 — six closed records unpublished

`canada-baker-sharma-sweets`, `chile-analyst-bhp`,
`china-k12-kindergarten-teacher`, `norway-cleaner-achive`,
`nz-chef-de-partie-sofitel-restricted`, `uae-commis-i-rixos`:

- `status: published` → `draft` (the schema has no separate "expired" status;
  draft is its only unpublished value).
- `closedAt: 2026-12-11` added, the schema's own marker for "the employer has
  closed the vacancy; never shown as active".
- `lastVerifiedAt` → 2026-12-11 and `reviewDueAt` removed (a closed record has
  no review cycle).
- `sources[].accessedAt` → 2026-12-11; the claims line now says the posting was
  re-checked on 2026-12-11 and had closed. Summary dates in both languages
  updated to 2026-12-11.
- Files kept, not deleted. Their `/jobs/<id>/` and `/bn/jobs/<id>/` pages are no
  longer generated.

## Part 2 — deadline corrections and the 19 live records

- `canada-restaurant-manager-bourbon-st-grill`: `deadline` 2026-12-11 →
  **2026-12-23** (original posting).
- `bahrain-head-baker-raffles`: `deadline: 2026-12-19` added (original
  validThrough).
- The other 17 live records, plus those two: `lastVerifiedAt` 2026-12-10 →
  **2026-12-11**, `reviewDueAt` 2026-12-17 → **2026-12-18**,
  `sources[].accessedAt` → 2026-12-11, and the claims/summary verification dates
  in EN and BN updated to 2026-12-11. No employer, salary, eligibility,
  restriction, URL or application field changed.
- `korea-manufacturing-work24` is **UNCERTAIN**: its dates are deliberately
  unchanged (still 2026-12-10 / 2026-12-17). It remains listed today but needs
  an owner decision at the next cycle. Flagged, not silently altered.

## Gates (this tree)

`npm run check` 152 files 0/0/0 · `npm test` 256/256 (247 tracked + 9 untracked
collector) · `npm run build` **305 pages** (12 fewer: 6 records × 2 languages) ·
`npm run check:links` 305 HTML / 71,616 links, 0 problems · `qa:a11y` 305 pages /
0 findings · `qa:budget` 7/7.

Built output: `/jobs/` and `/bn/jobs/` each link exactly **20** vacancy pages;
none of the six closed records has an EN or BN job page left.

## Notes

- No schema, view, style, i18n or route file changed.
- Untracked collector/log files remain untouched (owner decision B-02).

---

# PROGRESS — Batch 29 (homepage community band: open, not "coming soon")

**Status:** COMPLETE and deployed (2026-12-11) · commit `4702ca9`

## Task

The four community channels have been live since Batch 10, but the homepage
band still carried a "Coming soon / শীঘ্রই আসছে" tag and said the WhatsApp and
Telegram groups were not open. Owner-approved fix: announce the open community
and link to its page. No other homepage change.

## What changed

- `src/views/Home.astro` — the community band drops the `hp-tag` "Coming soon"
  badge and the stale "not open yet" paragraph. It now shows the heading, one
  sentence inviting people to ask questions and get job updates in the WhatsApp
  and Telegram groups, and a smaller honest note that FIWFH does not moderate
  those third-party groups. The first action is a `btn-primary` link to
  `link('community')` (localised `/community/` or `/bn/community/`); the profile
  link is unchanged. The now-unused `.hp-tag` rule is deleted; `.hp-band-note`
  is added for the note line.
- `src/i18n/ui.ts` — `home.communitySoon` is replaced by three bilingual pairs:
  `home.communityText`, `home.communityNote` and `home.communityCta`. The copy
  adds no member counts, no fees and no moderation promise.
- No change to `src/data/community.ts`, `src/views/Community.astro`, the channel
  URLs or the routes. The band links to the existing community page; the four
  owner-supplied invites stay where they were.

## Gates (this tree, before deploy)

`npm run check` 150 files 0/0/0 · `npm test` 256/256 (247 tracked + 9 untracked
collector) · `npm run build` 317 pages · `npm run check:links` 317 HTML / 74,570
links, 0 problems · `qa:a11y` 317 pages / 0 findings · `qa:budget` 7/7 ·
`qa:visual` 190 renders / 0 problems · `qa:account` 256/256.

`qa:interaction` 82/83: the same pre-existing, unrelated failure recorded in
Batch 28 (`publishedCounts()` splits frontmatter on `---` and the Maersk Workday
URL contains `---`, so it counts 25 of 26 cards). Not caused by this change and
not fixed here.

## Deploy proof

`4702ca9` pushed to `main`; Vercel served the new build within 15 seconds
(polled). Live checks on `https://fiwfh.vercel.app`:

- `/` contains no "Coming soon" (0 matches), links `href="/community/"`, and
  shows "Join the community" plus the non-moderation note.
- `/bn/` contains no "শীঘ্রই আসছে" (0 matches), links
  `href="/bn/community/"`, and shows the Bengali invite and note.
- `npm run qa:live` **34/34** passed after the deploy.

## Notes

- Untracked collector/log files remain untouched (owner decision B-02).
- `docs/screenshots/` was regenerated by `qa:visual` and restored, so the QA
  artifacts are not part of this commit.

---

# PROGRESS — Batch 28 (3-filter jobs panel + documentation sync)

**Status:** COMPLETE (2026-12-11) · Task 1 code `a6443d8` · Task 2 docs this commit

## Task

Two owner-approved tasks in one batch:

1. Remove the **Min salary** filter so the jobs panel ends with exactly Country,
   Sector and Experience level.
2. Sync the project status docs with the verified reality of 2026-12-10/11.

## Task 1 — Min salary filter removed

- `src/components/JobFilters.astro`: the `f-min` number input and its hint are
  gone; only `f-q`, `f-country`, `f-sector` and `f-experience` remain (the
  hidden `f-language` state-holder is not a filter).
- `src/views/JobsIndex.astro`: `collect()`, filtering, active-filter chips and
  clear-field handling no longer read or clear `min`. An old `?min=` URL is
  ignored gracefully. Keyword search, sort, result count, empty state,
  clear/reset and URL state stay wired for the remaining filters.
- `src/components/JobCard.astro`: the now-dead `data-salary-min` attribute is
  removed. Salary display is untouched.
- `src/i18n/ui.ts`: `filter.minSalary` and `filter.salaryHintSimple` deleted
  (nothing else referenced them); the jobs intro, filter subtitle and page
  description stop advertising a salary filter.
- `tests/jobs-ui.test.mjs`: asserts the three-filter panel, all twelve removed
  controls absent, `collect()` not reading `min`, the ignored `?min=` URL and
  the removed card attribute. **Test count is unchanged at 6 in this file** —
  the assertions were updated in place; the repo-wide working-tree total is
  256 (247 tracked + 9 untracked collector).
- `scripts/qa-interaction.mjs`: expects three filters, checks `f-min` is gone,
  loads `?region=…&min=50000` to prove old links still render, and replaces the
  impossible-salary empty-state check with an impossible-keyword one (same
  number of checks: 83).

## Task 2 — Documentation sync

Docs only, no further `src/` change. Updated
`docs/project-execution/MASTER_EXECUTION_STATUS.md`,
`docs/project-execution/NEXT_SESSION_HANDOFF.md`, `docs/AI_CONTEXT.md` and the
current-state banner/notes in `PROJECT_STATUS.md` with: 26 live jobs (Batch 26 =
15 records `8ac2b1f`; Batch 27 = 11 records `6f441ac`, review due 2026-12-17),
B-06 closed (GA4 `G-MH19HFP8FF`, Realtime verified), S-1 done (referrer
restriction), B-05 closed / Android resolved (missing OAuth redirect URI), the
Firebase authorized domains, the basic-fixes batch, the duplicate "Batch 26"
label (annotated, not rewritten) and the still-open owner items.

## Deploy

Task 1 `a6443d8` and Task 2 `8c5c16d` pushed to `main`. Vercel served the new
build within a minute (polled at 12:06:47 → 12:07:08): live `/jobs/` and
`/bn/jobs/` no longer contain `id="f-min"` and still contain `f-country`,
`f-sector`, `f-experience`. `npm run qa:live` **34/34** against
`https://fiwfh.vercel.app`.

## Gates (this tree)

`npm run check` 150 files 0/0/0 · `npm test` 256/256 (247 tracked + 9 untracked
collector) · `npm run build` 317 pages · `npm run check:links` 317 HTML / 74,570
links, 0 problems · `qa:a11y` 0 findings · `qa:budget` 7/7.

`qa:interaction` 82/83: the single failure is **unrelated to this batch** —
`publishedCounts()` in the QA helper splits frontmatter on `---`, and the Maersk
Workday application URL contains `---`, so it counts 25 of the 26 visible cards.
Reported, not fixed here.

---

# PROGRESS — Batch 26 (basic fixes: Apply CTA + job detail core facts)

**Status:** COMPLETE · committed and pushed · commit `a0f78de`

## Task

Three owner-requested changes to the FIWFH jobs UI:

1. Simplify jobs page filters to exactly four: Country, Sector, Min salary, Experience level.
2. Make the Apply button label clear — "Apply Now" style, truthful to destination type.
3. Job detail page: show core facts + Apply button first, full details below.

## The 3 changes and their status

| # | Change | Status | Files changed | Evidence from diff |
|---|--------|--------|---------------|-------------------|
| 1 | Jobs page filters reduced to 4 (country, sector, min salary, experience) — **superseded by Batch 28: min salary removed, now 3 filters** | ✅ DONE | `src/components/JobFilters.astro`, `src/views/JobsIndex.astro`, `scripts/qa-interaction.mjs`, `src/i18n/ui.ts` | `JobFilters.astro` now renders only `f-q`, `f-country`, `f-sector`, `f-min`, `f-experience` (language stays as hidden state). Removed: region, job type, verification, qualification, verified-only, international applicants, Bangladesh eligibility, visa support, currency, pay period, max salary. `JobsIndex.astro` passes only `experienceValues` to `JobFilters`. QA test `scripts/qa-interaction.mjs` asserts exactly 4 filter controls and that removed controls are absent from DOM. |
| 2 | Apply button label clear ("Apply Now" style, truthful by destination) | ✅ DONE | `src/views/JobDetail.astro`, `src/components/JobCard.astro`, `src/utils/application-destinations.ts`, `src/i18n/ui.ts` | `JobDetail.astro` and `JobCard.astro` compute `applyLabel` via `applyCtaKind()`: direct vacancy → "Apply Now", employer career page → "Apply on the employer site", aggregator/article → "Apply at original source". Translation strings added in `src/i18n/ui.ts`. |
| 3 | Job detail page: core facts + Apply button first, full details below | ✅ DONE | `src/views/JobDetail.astro`, `src/i18n/ui.ts` | `JobDetail.astro` now renders a `coreFacts` section (salary, apply-by deadline, country & location, experience & education, language) before the rest of the page. New CSS `.core-facts`, `.core-facts-grid`, `.core-facts-cta` styles added. Apply button block appears after core facts. Translation strings `job.coreFacts`, `job.coreFactsHint`, `job.coreSalary`, `job.coreDeadline`, `job.coreLocation`, `job.coreRequirement`, `job.coreLanguage` added. |

## QA gate results (all pass)

| Gate | Result |
|------|--------|
| `npm run check` | 0 errors, 0 warnings, 0 hints (150 files) ✅ |
| `npm test` | 256/256 passing ✅ |
| `npm run build` | 317 pages built ✅ |
| `npm run check:links` | 74,570 internal links, all passed ✅ |

## Deploy

Commit `a0f78de` pushed to `main`. **Note:** Vercel Git auto-deploy is disabled (per project history), so the owner must run `npx vercel deploy --prod` manually from a clean checkout. After deploy, run `npm run qa:live` against `https://fiwfh.vercel.app`.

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
