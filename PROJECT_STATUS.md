# PROJECT_STATUS

> **HISTORICAL SNAPSHOT — do not read the numbers below as current.**
> This file records the 2026-11-20 pre-owner completion pass (HEAD `ee75607`,
> 397 pages, 145 tests, 68 job records). The current measured state lives in
> `docs/project-execution/MASTER_EXECUTION_STATUS.md`: **26 live jobs** on
> 2026-12-11 (review due 2026-12-17), **317 pages**, **256 tests** in this
> working tree (247 in tracked suites + 9 in the untracked collector suite),
> **74,570 internal links**, 0 a11y findings. The jobs filter panel is now
> Country, Sector and Experience level (Min salary removed in `a6443d8`). Where
> this file and the status doc disagree, the status doc and a fresh command win.
>
> The Google sign-in statement below is **intentionally unchanged** as the
> 2026-11-20 record. It is **not** a live contradiction: owner decision **B-11**
> resolved it as a time-based difference (the 2026-11-20 sign-in/logout test
> predates the current auth code). See `FINAL_COMPLETION_STATUS_REPORT.md` §4.

**Project:** FIWFH — Free International Work Finding Helper
**Version:** local implementation at Git HEAD `ee75607` (no new commit); `package.json` still declares 3.1.0
**Workspace:** `D:\OC Ai agent all file\FIWFH all files`
**Last updated:** 2026-11-20 (re-measured after the pre-owner completion pass; see `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md`)

---

## Current state (measured 2026-11-20)

| Item | Status |
|---|---|
| Local implementation | 🟡 Master Plan Phases 1–5 are code-complete locally; **uncommitted and not deployed** by this work |
| TypeScript / Astro diagnostics | ✅ 0 errors, 0 warnings, 0 hints (127 files) |
| Unit tests | ✅ 145 / 145 passing |
| Phase 1 — Firebase & Profile | ✅ CODE COMPLETE — Google-only sign-in/logout, auth state, display-name editing, validation, bilingual errors, loading/empty states. Owner tested live sign-in and logout; the new local code is not deployed. |
| Phase 2 — Saved Jobs & Favorites | ✅ COMPLETE locally — separate per-UID lists on cards and detail pages, Saved/Favorites/Dashboard, duplicate prevention, typed write errors, corrupt-data backup and honest signed-out states. Cross-device sync is **owner action required** (Firestore not enabled). |
| Phase 3 — Job Alerts | ✅ Provider-neutral delivery interface, idempotency, preference matching, bounded retries and status tracking implemented and tested offline; **OWNER ACTION REQUIRED** for a real provider. No notification is generated or sent. |
| Phase 4 — Community | ✅ COMPLETE locally — three honest channel sections, config validation, safe link helper, rules, scam and moderation copy; all invite URLs `null`. **OWNER ACTION REQUIRED** for genuine links. |
| Phase 5 — Career Readiness | ✅ COMPLETE locally — input validation, evidence-backed comparison, source links, visible verified/unknown states, non-guarantee notice; no score or eligibility label. Limited to occupations in the verified registry. |
| Production build | ✅ 397 pages (English at `/`, Bengali under `/bn/`), including 10 private account pages |
| Internal link + policy check | ✅ 93,931 links, 0 problems (397 HTML files) |
| Apply Now audit | ✅ **333 / 333** checks (`qa:apply`) — 66 public real jobs (2 past-deadline records are hidden), 0 public demo records |
| Account journey QA | ✅ **216+ signed-out checks** (`qa:account`) — clicks every account nav link in EN/BN, checks light mode, search visibility at six widths and four community URLs; no fake user is created |
| Account Hub | ✅ `/profile/` redesigned as a light Account Hub with summary panel, sidebar navigation and destination cards; header auth label follows Firebase state (Sign in / My Profile) |
| First-visit welcome | ✅ Local implementation: compact accessible EN/BN dialog with *Continue with Google* (shared Firebase flow) and one supporting line; one-time `fiwfh_welcome_seen` flag, no PII, no auto-dismiss, no repeat prompts, never shown to signed-in users or on private pages |
| Theme | ✅ Global light/dark tokens with a compact Light/Dark control in the Account Hub; light default, saved `fiwfh_theme`, no OS-preference switching, no-flash bootstrap; search icon visible on phones |
| Account routes | ✅ `profile`, `dashboard`, `saved-jobs`, `favorites`, `preferences`, `alerts`, `career-readiness` generated per language; all `noindex` and out of the sitemap |
| Firestore rules | ✅ Compiled and **published** 2026-11-21 to `fiwfh-e4486` `(default)` via Firebase CLI (`--only firestore:rules`) |
| Account code deployment | ⚠️ All account/Firestore code is still **uncommitted**. Vercel builds from GitHub `main` (HEAD `ee75607`), which only contains `/profile/`. Production cannot show the dashboard/saved/favorites/alerts/career/preferences pages until this work is committed and deployed. |
| Storage flag QA | ✅ Built with `PUBLIC_FIREBASE_USE_FIRESTORE=true` and no credentials: `data-firestore="true"` and 106/106 account checks still pass; default build restored |
| Sitemap gate | ✅ Verified with indexing enabled: 384 URLs, **0** private account pages |
| Salary evidence | 🟡 22 of 26 salary-bearing real jobs have verified `salaryEvidence`; 4 remain hidden (3 Singapore JS-only, 1 Mauritius) |
| Occupation profiles | 🟡 1 verified global occupation (`baker`) and 1 country profile (`germany/baker`); additive pages gated by evidence |
| Structured data | ✅ JobPosting has no false `directApply`, has `inLanguage`; BreadcrumbList emitted on country/occupation/job pages |
| Visual QA | ✅ 190 renders, 0 problems (`docs/screenshots/QA_REPORT.md`) |
| Interaction QA | ✅ 70 / 70 |
| Cross-browser testing | ✅ 66 renders + 33 homepage checks in Chromium, Firefox and WebKit, 0 problems |
| Live deployment | Owner-managed: production alias `fiwfh.vercel.app` → `fiwfh-gmf22d6d3-jubayer15.vercel.app` (Ready 2026-11-20 16:10:51 BST); owner confirmed Google sign-in/logout. **This implementation batch performed no deploy, commit, push or env change.** |
| Primary domain (2026-12-12) | `https://fiwfhly.cv` is the canonical production host (code defaults + `PUBLIC_SITE_URL`); `https://fiwfh.vercel.app` remains a working secondary domain on the same Vercel project. Owner steps still required: point the registrar DNS at Vercel, set `PUBLIC_SITE_URL=https://fiwfhly.cv` in Vercel Production env and redeploy, register the `fiwfhly.cv` Firebase authorized domain + its `/__/auth/handler` redirect URI, and add `fiwfhly.cv/*` to the browser API-key referrer restriction. |
| Deferred to owner's future plan | 4 hidden salary records (no new evidence collected); re-verification of all 68 job sources (no bulk reopening or date extensions) |

### Historical milestones (older figures below were true for earlier releases, not for the current build)
| Live deployment audit | ✅ 3.3.2: `npm run qa:live` — **33 / 33** checks after the `bfcb1e7` deploy (2026-11-17 00:08 BST, deployment `dpl_DvizV8cREtSKkZbhtE29LsPid7U8`, https://fiwfh.vercel.app). Previous 3.3.0 audit: 32 / 32 after `6fe569c` (routes, `/en/*` 308 redirects, English/Bengali `lang`, canonical/OG/hreflang/RSS host, security headers, noindex coherence, `/profile/` noindex, `/community/` indexable, 252-URL sitemap, 115 crawled links, 390/1440 renders, dark mode, language menu) |
| Google sign-in (historical 2.0.0 note) | At 2.0.0 both build states were verified locally and live OAuth was untested. **Superseded 2026-11-20:** the owner configured project `fiwfh-e4486`, added the four Vercel variables, redeployed and personally tested sign-in and logout. See the current-state table above. |
| Dark mode (historical) | Retired in the current implementation: light mode is permanent on every page |
| Interface languages | ✅ 3.3.1: English is the default at `/`, Bengali at `/bn/`; the header carries a two-link `ENG` / `BN` switch (active language filled blue, `aria-current`), each link pointing at the same page in its language. No stored preference, no redirect. The 46 job languages and the two site languages remain reachable from the footer's "All languages" drawer |
| Homepage | ✅ 3.3.2: hero photograph (clean right half of the supplied image: traveller, terminal, Departures sign, tower) at 50% of the band on desktop, top-anchored so the whole head is visible; below 760px the photograph moves directly under the headline as a 4:3 card (381-650px tall at 390px, so both hero buttons sit inside the first screen) instead of sitting below the whole copy column; the working search card (keyword + category) is stacked and full-width on phones; white feature cards with one coloured icon each, the **eight** destinations in one desktop row with always-derived counts ("0 jobs" included), the five-tile quick-tools bar, a five-figure strip (3 verified jobs / 61 destinations / 11 guides / 16 sectors / 5 language filters), region chips; demo records still never inflate a counter |
| Work routes | ✅ 3.0.0: 9 verified routes in 5 countries (Japan SSW/TITP, Germany Ausbildung/Skilled Worker/FSJ/BFD, Korea EPS, Canada TFWP, UK Skilled Worker); route + category pages generated from `src/data/work-routes.ts`; 56 countries show a "research required" panel instead of a guessed visa |
| Language requirements | ✅ Per-job chips, header language menu with country flags, homepage section |
| Destination countries | ✅ 61 in 7 regions (Middle East 6, Europe 31, Asia 15, North America 2, Oceania 2, Africa 3, Latin America 2) with per-country working languages |
| Language registry | ✅ 46 codes, every one reachable from the header language menu |
| Image assets | ✅ 35 CC0 photos (20 shared + 11 country + 4 region photographs), 63 flag files (38 PNG + 25 hand-drawn SVG), 11 original SVG guide illustrations |
| Region imagery | ✅ 2.0.0: all 7 regions have their own CC0 photograph (Toronto, Auckland, Cape Town, São Paulo added); the navy globe panel stays as the fallback |
| Country imagery | 🟡 11 of 61 country pages have a photograph (Ottawa and Oxford added in 3.0.0); the other 50 use the fallback panel — no unlicensed image was invented |
| Brand mark | ✅ 3.3.0: the owner's new artwork is the brand of record. `scripts/make-new-brand.mjs` derives transparent, trimmed assets from the supplied 2172×724 PNG (header lockup, dark-theme re-inked twin, full banner, mark/wordmark crops); the gradient ribbon is cut because the header renders that line as real translated text. A hand-authored vector mark (`public/brand/fiwfh-mark.svg`) feeds the favicon, manifest icons and the compact phone lockup (mark + FIWFH word), so nothing clips below 560px |
| Apply Now | ✅ 3.3.0: two prominent actions per real job (hero + end of the application panel), both opening the verified destination in a new tab with `noopener noreferrer nofollow` and naming the host; `applicationUrl` stays distinct from the verification `sources`; demo/closed records get a disabled control with an honest explanation |
| Community features | ✅ Current: permanent `/community/` page with all four owner-supplied official links — Telegram channel, Telegram discussion group, WhatsApp channel and WhatsApp community. Rules and anti-scam guidance remain visible; `tests/community.test.mjs` pins the exact URLs and allowed hosts |
| My Profile | ✅ Current: permanent `/profile/` page with client-side Firebase Auth (Google only), signed-in card, logout, display-name editing and an honest disabled state when unconfigured; `noindex`, excluded from the sitemap. Real OAuth was owner-tested in production on 2026-11-20 |
| Guide translations | ✅ 1.8.0: all 11 guides have an English body (`src/content/guides-en/`), guarded by 4 tests |
| Launch stage | ✅ 1.7.0: derived from Vercel's `VERCEL_ENV` — production builds are indexable with a sitemap, preview deployments stay `noindex` with the preview bar |
| Official source URLs | ✅ 1.7.0: BMET, BOESL and RAIMS opened and confirmed; RAIMS moved to `raims.oep.gov.bd/agencies` (the old host times out) |
| Security headers | ✅ `vercel.json` + `public/_headers`: HSTS, nosniff, frame options, referrer policy, permissions policy, COOP (`same-origin-allow-popups`) and a CSP that allows the Firebase auth endpoints and the Google frame (see `docs/SECURITY_AUDIT_BN.md`) |
| Git repository | ✅ Initialised locally, initial commit created (`main`) |
| Redesign branch | ✅ `redesign/corporate-ui` kept (not deleted); 2.0.0 released from `release/v2.0.0`, branched from `main` at `9a76c5e`, with `backup/pre-2.0.0` holding that commit |
| Release branch (3.0.0 → 3.1.0) | ✅ `release/v3.0.0`, branched from `main` at `b16adf4` (`backup/pre-3.0.0`); 3.0.0 work plus the 3.1.0 homepage/QA release; PR #7 |
| GitHub remote | ✅ `github.com/jubyarmolla87-dev/FIWFH` (private) |
| Live site (historical 3.3.x note) | That version statement was true for the 3.3.x release. Current alias and deployment facts are in the 2026-11-20 current-state table above. Run `npm run qa:live` only after an actual deploy |
| Vercel config | ✅ `vercel.json` (security headers + cache); launch stage derives from `VERCEL_ENV`, so no dashboard variable is required for indexing |
| Cloudflare Pages deploy | ⏳ Not used — kept as an alternative (`docs/CLOUDFLARE_DEPLOYMENT_BN.md`) |
| Custom domain | ⏳ Not purchased (deliberate) |
| Real verified job listings | ✅ 3.4.0: **68 published real jobs across 37 countries** (39 level A official-source, 29 level B recognised-platform), each with a source opened on 2026-11-17 and a direct application URL; 9 explicitly open to international applicants, 7 explicitly restricted and labelled, 4 with employer visa/work-permit assistance. No source explicitly names Bangladesh, so no job claims Bangladesh eligibility. 12 DEMO records remain clearly labelled and excluded from verified counts, JobPosting markup and the sitemap. Evidence: `docs/job-research/2026-11-17-real-job-audit.md` |
| Google Forms (contact/report) | ⏳ Not configured — email fallback active |

---

## Completed phases

1. **Specification & architecture** — `docs/ARCHITECTURE.md`
2. **Sitemap & UI planning** — implemented directly in views + design tokens
3. **Project setup** — Astro 5, TypeScript strict, content collections, i18n, utils
4. **Homepage & shared components** — header, footer, language switcher, job card
5. **Jobs directory & search** — client-side filtering, Bengali/English search
6. **Job details & verification** — A/B/C gate, evidence panel, JSON-LD rules
7. **Regions, countries, sectors** — all generated from `src/data/*.ts`
8. **Guides, FAQ, forms, legal pages** — 10 guides + 8 static pages
9. **Expiry, SEO, security** — review windows, canonical, hreflang, `_headers`
10. **Testing & deployment preparation** — tests, integrity script, docs
11. **Visual redesign** — design tokens, photography, guide art, 10 redesigned
    page types, 105-render Playwright QA (see `docs/REDESIGN_REPORT_BN.md`)
12. **Language requirements, dark mode, UX polish** — structured per-job
    languages with a filter and homepage section, a persisted dark theme, and
    contrast-checked QA across both themes (see `docs/THEME_AND_LANGUAGES_BN.md`)
13. **Live-deployment corrections** — canonical/hreflang/OG/RSS now point at the
    real host, `vercel.json` restores the security headers that `_headers` only
    gives on Cloudflare, and `scripts/qa-interaction.mjs` proves the theme toggle
    and language filter work by clicking them (see `docs/VERCEL_DEPLOYMENT_BN.md`)
14. **More countries and a real language picker** — 23 new destinations (37 in
    total) each carrying its working languages; the registry grew to 37 codes and
    the job filter became a searchable slide-in drawer; new gradient brand mark,
    hand-drawn SVG flags for the new countries (see `CHANGELOG.md` §1.4.0)
15. **Interface-language menu** — the three UI modes moved out of the header into
    a drawer next to the theme switch; mixed stays the default, the footer keeps
    the inline switcher as the no-JS path (see `CHANGELOG.md` §1.4.1)
16. **One language menu, flags for every job language** — the job-language filter
    left the jobs page and joined the three UI modes in the header drawer, so all
    37 job languages (with the flags of the countries that use them and a live job
    count) are reachable from every page; an active `?language=` now shows as a
    removable chip (see `CHANGELOG.md` §1.5.0)
17. **Corporate redesign (1.6.0)** — navy hero, nine-link header in the required
    order, five-column footer, photo-led destination cards, a `resources` page,
    one shared header pattern for country/region/sector/article pages, a rebuilt
    404, and nine CC0 country photographs (see `CHANGELOG.md` §1.6.0). Merged as
    PR #1 (`43024d4`).
18. **1.7.0 completion pass** — the brand mark became one canonical SVG with a
    generated favicon/icon/manifest set; the community placeholder was removed
    instead of shipped; How It Works grew to the six required steps; homepage
    structured data (WebSite + Organization, factual only) and a tested CSP were
    added; job research, a source re-verification script and the final visual
    review package were produced (see `CHANGELOG.md` §1.7.0,
    `docs/BRAND_LOGO_BN.md`, `docs/SECURITY_AUDIT_BN.md`,
    `docs/job-research/2026-11-13-verified-candidates.md`).
19. **1.8.0 release** — new globe-and-arrow brand mark, corporate homepage,
    header search dialog, permanent Community and My Profile pages, 24 new
    countries in four new regions (61 countries / 7 regions), 9 new languages
    (46 codes), eligibility + qualification schema with mandatory evidence, three
    real Canada Job Bank listings, guide 11 in Bengali and English, and a live
    audit extended to 28 checks. Released from `release/v1.8.0` as **PR #4**
    (merge commit `3e11f3b`), report committed as `ced6488` (see
    `CHANGELOG.md` §1.8.0, `docs/reports/FIWFH-v1.8.0-final-report.md`,
    `docs/job-research/2026-11-14-canada-jobbank.md`).
20. **1.9.0 release** — the homepage was rebuilt against the reference design
    (two-row white/navy header, teal hero with travel photo and curve,
    overlapping search card, five gradient feature cards, derived stats,
    Popular Countries, three-step process), English became the default language
    at `/` with `/bn/` for Bengali, the bilingual "mixed" mode was retired, the
    interface dictionary moved to `[bn, en]`, `/en/*` became permanent redirects,
    `global.css` was reorganised rather than appended to, and the interaction
    suite grew to 51 checks. Released from `release/v1.9.0` as **PR #5** (merge
    commit `a75c893`); the live audit passed 32/32 after the deploy. See
    `CHANGELOG.md` §1.9.0 and `docs/reports/FIWFH-v1.9.0-final-report.md`.
21. **2.0.0 release** — the existing site was restyled to the owner's Design 2
    reference without touching its structure: the `--d2-*` palette replaced the
    old tokens, the navigation became a rounded navy bar inset from the page
    edges with a blue active pill, the hero moved to a light white-to-sky wash,
    and the header language trigger became `Language: English` (the word
    "Language" stays visible at 390/375/360 px). Google sign-in was added on
    `/profile/` through Firebase Authentication (Google provider only, popup with
    a redirect fallback, dynamic import so no other page pays for the SDK, and an
    honest disabled state when unconfigured). Four CC0 photographs completed the
    region set. Released from `release/v2.0.0` (branched from `main` at
    `9a76c5e`; `backup/pre-2.0.0` keeps that commit), merged as **PR #6**
    (`a262bb1`) and deployed; `npm run qa:live` passed 32/32. See
    `CHANGELOG.md` §2.0.0, `docs/reports/FIWFH-v2.0.0-final-report.md` and
    `docs/AUTH_SETUP.md`.
22. **3.0.0 release** — the country page gained the layer it was missing: a
    verified **work route** (visa or programme) between the country and its jobs.
    `src/data/work-routes.ts` holds nine routes in five countries (Japan SSW and
    TITP; Germany Ausbildung, Skilled Worker, FSJ and BFD; South Korea EPS; Canada
    TFWP; United Kingdom Skilled Worker), each with eligibility, education,
    language, an age rule only where the official source states one, pay and
    permit notes, ordered steps, job categories, official sources, warnings and a
    checked date. Route pages and category pages are generated from that registry
    (a category page only when a verified vacancy is mapped to it), jobs gained an
    optional validated `workRoute` / `workCategory` mapping, and the other 56
    countries render an honest "research required" panel instead of a guessed
    visa. The homepage moved closer to the owner's reference: hero CTAs, the
    trust trio, the five reference cards in reference order and colour, and nine
    destination cards; demo records no longer inflate the country or sector
    counters. Two CC0 photographs (Ottawa, Oxford) were added. Released from
    `release/v3.0.0` (branched from `main` at `b16adf4`; `backup/pre-3.0.0` keeps
    that commit). See `CHANGELOG.md` §3.0.0 and
    `docs/reports/FIWFH-v3.0.0-final-report.md`.
23. **3.3.1 homepage corrections** — the desktop hero crop is top-anchored so the
    traveller's whole head is visible; below 760px the photograph moves under the
    headline instead of after the whole copy column; the hero search's stacked
    layout now wins the cascade on phones (the keyword field was 4px wide); the
    header language dropdown became a two-link ENG / BN switch with the full
    language drawer moved to the footer; and the dark-mode phone header no longer
    brings back the full raster logo over the controls. Commit `2a94e46`. See
    `CHANGELOG.md` §3.3.1.

---

## Files created (high level)

```
astro.config.mjs, package.json, tsconfig.json, .env.example, .gitignore,
vercel.json (Vercel headers/cache; `_headers` is the Cloudflare equivalent)
AGENTS.md, README.md, PROJECT_STATUS.md, CHANGELOG.md
public/            favicon.svg, favicon-32.png, apple-touch-icon.png,
                   site.webmanifest, og-default.png, _headers
public/brand/      fiwfh-mark.svg (canonical), fiwfh-mark-compact.svg,
                   fiwfh-mark-192.png, fiwfh-mark-512.png
public/images/     35 CC0 photos (20 shared + 11 country + 4 region photographs;
                   WebP variants), 63 flag files (38 PNG + 25 hand-drawn SVG),
                   11 guide SVGs
scripts/           generate-og.mjs, check-links.mjs, fetch-images.mjs,
                   make-flags.mjs, make-guide-art.mjs, make-brand-assets.mjs,
                   verify-job-sources.mjs, qa-visual.mjs, qa-interaction.mjs,
                   qa-cross-browser.mjs, qa-live.mjs (+ `.vercelignore`)
tests/             dates.test.mjs, jobs.test.mjs, utils.test.mjs, i18n.test.mjs,
                   languages.test.mjs, countries.test.mjs, guides.test.mjs,
                   community.test.mjs, auth.test.mjs, work-routes.test.mjs
.github/workflows/ daily-rebuild.yml
docs/              architecture, content, verification, deployment (Vercel +
                   Cloudflare), privacy, redesign report, theme & languages,
                   beta testing, future updates, image sources, AI context,
                   brand & logo decision, security audit
docs/job-research/ 2026-11-13-verified-candidates.md (research record, not
                   published data)
docs/review/       p1-visual-review/, final-website/ (10 labelled PNGs)
docs/screenshots/  198 QA screenshots + QA_REPORT.md
src/data/          site, regions, countries, sectors, sources, pages, images,
                   languages, work-routes
src/i18n/          ui.ts, routing.ts
src/utils/         dates, jobs, salary, search, urls, policy, content, languages
src/components/    Header, Footer, JobCard, JobFilters, LanguageMenu,
                   LanguageMenuDrawer, LanguageSwitcher, Logo,
                   VerificationBadge…
src/layouts/       MainLayout, ArticleLayout
src/views/         Home, JobsIndex, JobDetail, Region*, Country*, RouteDetail,
                   Sector*, Guide*, StaticPage, NotFound
src/pages/         index.astro, [...path].astro, 404.astro, robots.txt.ts, rss.xml.ts
src/content/jobs/  68 real records + 12 demo records + 2 excluded test records
src/content/guides/ 10 published guides
```

---

## Verified behaviour (automated)

- Draft records never appear in output (`dist/jobs/_draft-example/` absent).
- Level C records never appear (`dist/jobs/_level-c-example/` absent).
- Expired listings are excluded from listings and sitemap.
- All 409 pages carry title, meta description, canonical and `html lang`.
- Every internal link resolves (63,031 checked).
- Every `<img>` carries an `alt` attribute; every referenced image file exists.
- English pages contain no Bengali interface text (documented exemptions only).
- English counts use correct singular/plural ("1 job", "12 jobs").
- `JobPosting` structured data is emitted only for eligible real jobs (currently
  the three published Canada records; DEMO records never emit it).
- No sitemap is generated while indexing is disabled, and `/profile/` is excluded
  from the sitemap even in a launch build.
- 190 Chromium renders show no horizontal overflow, broken image, console error
  or failed request (light + dark, 19 page types), and 66 cross-engine renders
  pass in Chromium, Firefox and WebKit.
- Every work route references a real country and real sector ids; every mapped
  job points at a route in its own country; a demo record cannot be mapped to a
  verified route (schema + test).
- Every route and category URL that is generated has at least one verified job
  behind a category page, so no empty jobs page is published.
- No interface string is empty in either language, and no raw i18n key reaches
  the built HTML.
- The two brand marks on a page (header + footer) carry unique gradient ids, so
  neither falls back to an unfilled shape.
- No `target="_blank"` link is missing `rel="noopener"`; the built output
  contains no API-key-like string.

---

## Known limitations / next actions

1. ~~No real jobs yet.~~ **Resolved in 1.8.0:** three real Canada Job Bank
   postings are published, each with the source's "who can apply" sentence
   quoted; the 12 DEMO fixtures stay labelled and are excluded from verified
   counts, `JobPosting` markup and the sitemap.
2. **Contact/report forms are not live.** `PUBLIC_CONTACT_FORM_URL` and
   `PUBLIC_REPORT_FORM_URL` are empty, so the site shows an email fallback.
3. ~~Official source links are unconfirmed.~~ **Resolved in 1.7.0:** all three
   were opened on 2026-11-13 and marked `urlConfirmed: true`. RAIMS moved to
   `https://raims.oep.gov.bd/agencies`, because `raims.bmet.gov.bd` no longer
   answers and the new address is the one BMET's own homepage links to.
4. **Deployment is now automated.** `main` is the production branch on Vercel;
   a merge triggers the production build. `docs/GITHUB_SETUP_BN.md` and
   `docs/CLOUDFLARE_DEPLOYMENT_BN.md` remain as reference.
5. **Visual QA covered Chromium, Firefox and WebKit.** 190 Chromium renders at
   360–1440px plus 66 cross-engine renders pass; real devices and screen readers
   have still not been tested. See `docs/BETA_TESTING_BN.md` §6.
6. ~~Guide articles are Bengali only.~~ **Resolved in 1.7.0:** every guide has an
   English body in `src/content/guides-en/`, rendered on the unprefixed
   `/guides/…` routes; the "Bengali only" notice now appears only if a
   translation is ever missing. The English bodies are translations of the
   Bengali originals — same sections, same official sources, no new claims.
7. **Deploys require the right Git author.** Vercel blocks every deployment whose
   head-commit author email is not linked to the Vercel/GitHub account. The
   local `user.email` is now `jubyarmolla87@gmail.com` and the site deploys
   automatically from `main`; if commits are made with a different identity,
   deployments show "Blocked" again — see `docs/VERCEL_DEPLOYMENT_BN.md` §9.
8. ~~The 1.6.0 redesign is not live.~~ **Resolved:** 1.6.0 merged as PR #1,
   1.7.0 as PR #2 (`9e27a87`) and 1.8.0 from `release/v1.8.0`; production now
   serves 1.8.0.
9. ~~The real logo file is missing.~~ **Resolved in 1.7.0:** the approved
   v1.4.0 concept (gradient badge + globe + arrow) is now one canonical SVG with
   a generated favicon, Apple touch icon, 192/512 px PNGs and a web manifest.
   `public/images/fiwfh-logo.png` is still read first if the owner ever supplies a
   custom wordmark — see `docs/BRAND_LOGO_BN.md`.
10. **Only 11 of 61 countries have a photograph.** The homepage destination grid
    shows nine of them; the other 50 country pages keep the plain header, and the
    four regions added in 1.8.0 render a navy globe panel instead of borrowing
    another region's picture. Adding a photo means adding it to
    `scripts/fetch-images.mjs` **and** `src/data/images.ts` (`countryPhoto()` has
    no fallback on purpose).
11. ~~Orange button labels are below WCAG AA.~~ **Fixed in 1.6.1:** the label is
    now `--btn-accent-ink` (`#0b1a29`), measured at 6.27:1 at rest and 4.94:1 on
    hover/active (7.77:1 in dark mode).
12. ~~`sharp` is undeclared.~~ **Fixed in 1.6.1:** it is a direct devDependency
    (`^0.34.5`) and recorded in `package-lock.json`.
13. **The CSP still allows inline styles and inline scripts.** Astro emits small
    inline `<script>` blocks (theme bootstrap, filters) and the pages carry inline
    `style` attributes, so removing `'unsafe-inline'` needs a nonce/hash build step
    that this static setup does not have. The policy is still a real improvement
    (no third-party scripts, `object-src 'none'`, `frame-ancestors 'self'`,
    `form-action 'self'`). Details and the exact policy are in
    `docs/SECURITY_AUDIT_BN.md`.
14. **`npm audit` reports 5 advisories in build-time dependencies** (Astro 5's
    bundled `zod`/`zod-to-ts`, `esbuild`, `sharp`/libvips). Every fix requires a
    breaking major (Astro 7, sharp 0.35). None of them ships to the browser and
    the Astro `define:vars` XSS advisory is not reachable — the codebase never uses
    `define:vars`. Upgrading is a separate, testable task, not a pre-merge fix.
15. **(Historical 2026-11-20 note — superseded.) Community channels do not exist yet, and the page says so.** `/community/`
    describes the planned WhatsApp channel, Telegram channel and Telegram
    discussion group with "coming soon" cards, no Join button and no invented
    link; `src/data/community.ts` holds all three URLs as `null` and a test
    rejects any host other than `wa.me`, `chat.whatsapp.com` and `t.me`.
    Genuine invite links are owner-dependent. **Current:** four owner-supplied
    invites are live on `/community/` (owner decision B-08, explicitly
    unmoderated) — see `MASTER_EXECUTION_STATUS.md`.
16. **(Historical 1.8.0 note.) Three real jobs were published then.** The
    directory now holds 68 real records; 66 are public because two have past
    deadlines. No job record was modified by the Phase 1–5 work.
17. **The hero photograph still shows one traveller, not two.** Image generation
    was unavailable (no credits on the account), so 1.9.0, 2.0.0 and 3.0.0 all
    reuse the owner-supplied AI composite: world landmarks, an aeroplane and a
    single backpacker. The reference design has two travellers; this is the one
    known visual-fidelity gap in the release. No image was generated or obtained
    for 3.0.0.
18. **`/en/*` is a redirect, not a route.** `vercel.json` sends `/en` and
    `/en/*` to their unprefixed URLs with a 301, but no static stub is emitted,
    so `astro preview` returns 404 for those paths locally. Production is
    correct; a local check of the redirect needs the deployed host.
19. **(Historical 2026-11-20 note — superseded.) Google sign-in is owner-verified in production, but the newer local code is
    not deployed.** The owner configured Firebase project `fiwfh-e4486`, added the
    four `PUBLIC_FIREBASE_*` Vercel variables, redeployed and personally tested
    sign-in and logout on 2026-11-20. Display-name editing and the account pages
    described in this status exist only in the local, uncommitted working tree.
    **Current (2026-12-11):** the account code is deployed; sign-in, logout and
    re-login are owner-verified on desktop and Android after the missing OAuth
    redirect URI was registered (B-05 closed). `docs/AUTH_SETUP.md` remains the
    checklist for any future Firebase change.
20. **50 of 61 country pages still use the fallback panel.** Only the eleven
    promoted destinations have licence-clear photographs. Adding images for the
    rest needs either a CC0/public-domain source per country or an owner-supplied
    asset; inventing URLs or borrowing another country's picture was rejected.
21. **CSP still contains `'unsafe-inline'`.** Astro's static build emits inline
    `<style>` blocks and inline bootstrap scripts, so a nonce/hash policy needs a
    server to generate the nonce per request. `vercel.json` now also allows the
    Firebase auth endpoints, the Google accounts frame and `googleusercontent.com`
    avatars, which widens `script-src`, `connect-src`, `frame-src` and `img-src`
    by exactly those origins. This is a documented trade-off, not a certification.
22. **Real-device and screen-reader testing remain out of scope.** The audits are
    Chromium, Firefox and WebKit at 360–1440 px with contrast measured
    programmatically; no physical phone and no screen reader were used.
23. **Five countries have verified work routes; 56 do not.** Japan (SSW, TITP),
    Germany (Ausbildung, Skilled Worker, FSJ, BFD), South Korea (EPS), Canada
    (TFWP) and the United Kingdom (Skilled Worker) were written from official
    portals opened on 2026-11-14. Every other country page says "work routes not
    verified yet" and names no visa, rather than copying a category from a
    neighbouring country. Saudi Arabia, the UAE, Qatar and the other Gulf
    destinations — the largest share of the audience — are in that group, so their
    route layer is the highest-value next research task.
24. **Route copy avoids volatile numbers on purpose.** Salary thresholds, fees
    and processing times change without notice, so a route states the *kind* of
    requirement and links to the official portal for the current figure. Age rules
    appear only where the official source states one (for example SSW and EPS);
    elsewhere the age field is omitted rather than guessed. Each route carries a
    `lastCheckedAt` date and needs re-checking before it is presented as current.
25. **Only three vacancies are mapped to a route.** They are the three real Canada
    Job Bank postings, on `canada-tfwp` (`food-service`, `construction`,
    `hospitality`). The Japan, Germany, Korea and UK route pages therefore show
    their eligibility, permit, steps and sources but an honest "no verified
    vacancy is open" panel. The nine demo fixtures remain unmapped by design and
    the schema rejects a demo record on a route.
26. **Work-route research was desk research, not a legal opinion.** Eligibility,
    permit and pay statements were written from the official pages cited on each
    route page; no immigration lawyer or embassy reviewed them. Users are told to
    confirm on the official source before applying.

27. **3.3.2 responsive header and phone hero** - between 560px and 767px the
    header could not fit the raster lockup, its one-line description and the five
    controls: the description wrapped to four lines and spilled out from under the
    search button (that is how 3.3.0 shipped). Below 768px the header now shows
    the lockup and the controls only, and the description returns at 768px. The
    phone hero photograph is a 4:3 card instead of 4:5, so "Find Jobs Now" and
    "Application Guide" sit inside the first screen (390px: 702-754 and 766-820)
    while the whole head, the backpack and the Departures sign stay in frame.

28. **3.3.2 was deployed manually.** Vercel's Git integration is connected to
    `jubyarmolla87-dev/FIWFH` on `main`, but
    `gitProviderOptions.createDeployments` is `disabled`, so pushes after
    `e47f0d4` created no deployments. The release was published with
    `npx vercel deploy --prod` from the clean local checkout at `bfcb1e7`; the
    Git setting was deliberately left unchanged. Live QA 33/33, and all 29
    production screenshots were refreshed.

29. **3.4.0 real job integration (local only).** 65 new webfetch-verified job
    records were added to the existing collection; the directory now holds 68
    real jobs across 37 countries (39 level A, 29 level B). Four new filters
    (international applicants, Bangladesh eligibility, visa support, experience
    level) only appear when real data carries that value. No source explicitly
    names Bangladesh, so no job claims Bangladesh eligibility; 7 restricted
    postings are labelled, not advertised as international opportunities.
    Build 409 pages, tests 97/97, `qa:apply` 379/379. Deployed to production
    2026-11-17 as `dpl_Aiw8pNUkevtcHi7aB7dtARdJkYp4` (jobs) followed by
    `dpl_CgZqmLmsHKXTQd4pNVWXx9x3MJkM` (hero asset consistency fix); live QA
    33/33 and 29 production captures refreshed. Git push was not used — Vercel
    Git auto-deploy remains disabled, both releases went out via `vercel --prod`.

30. **Vercel production has no automatic daily refresh.** The scheduled
    `.github/workflows/daily-rebuild.yml` calls a **Cloudflare Pages** deploy
    hook; production is hosted on Vercel, where Git auto-deploy is disabled.
    An expired job can therefore stay visible on `https://fiwfhly.cv`
    until someone runs `npx.cmd --yes vercel deploy --prod`. Do not describe the
    daily workflow as a Vercel rebuild or claim automatic production expiry.

31. **3.5.0 homepage redesign was pushed and deployed.** Commit `f72e4e6`
    moved the working search below the hero, added a country field, four trust
    items with honest descriptions, eight functional popular-search chips and
    six reference destinations; the mobile hero pairs the heading with the
    airport/traveller portrait. Production deployment
    `dpl_2D5UV3w3Dg4PgqHcAixFuXs98hh8` is READY at
    `https://fiwfh.vercel.app`; live QA 33/33, and `/`, `/bn/`, `/jobs/` all
    return 200. Screenshots: `docs/screenshots/` (190 renders) and the
    1366/1440/390/430 review captures listed in the deployment report.

---

## How to resume work

```powershell
cd "D:\OC Ai agent all file\FIWFH all files"
npm install          # only if node_modules is missing
npm run dev
```

Then read `AGENTS.md` for the rules that must not be broken.
