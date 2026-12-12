# FIWFH — Project Context

> **Purpose:** Give an AI coding assistant or developer a reliable understanding of FIWFH before making changes.
>
> **Project:** FIWFH — Free International Work Finding Helper
> **Repository:** `jubyarmolla87-dev/FIWFH` (private)
> **Primary audience:** Bangladeshi people exploring overseas work opportunities
> **Historical baseline:** 14 November 2026, against `main` after PR #7 (merge `5554816`). Older counts and deployment details below are historical and were true for that release only.
>
> **Historical state (2026-11-21):** the account/Firestore/GA4/community release was committed as `08879c8` and deployed to `https://fiwfh.vercel.app` (Ready); its report is `docs/RELEASE_2026_11_21_FINAL_REPORT.md`. The local pass described in that report is no longer uncommitted. **Current project state is maintained in `docs/project-execution/MASTER_EXECUTION_STATUS.md` and the dated checkpoint in `docs/project-execution/NEXT_SESSION_HANDOFF.md`.**
>
> **Current state (2026-12-11):** **26 real jobs are live** (Batch 26 `8ac2b1f` = 15 records, Batch 27 `6f441ac` = 11), review due **2026-12-17**. The jobs filter panel is **Country, Sector, Experience level** (the Min salary filter was removed in `a6443d8` because cross-currency comparison without conversion is misleading; old `?min=` URLs are ignored). Apply CTA labels are destination-truthful on detail pages and cards, and the job detail page leads with core facts (`a0f78de`, `77797de`). Google sign-in, logout and re-login were owner-verified on desktop and Android after the missing OAuth redirect URI `https://fiwfh.vercel.app/__/auth/handler` was registered (B-05 closed; Android resolved). GA4 is `G-MH19HFP8FF` with Realtime verified (B-06 closed), and the Firebase browser API key is referrer-restricted to `fiwfh.vercel.app/*` + `localhost` (S-1 done; Vercel preview URLs are not included). Open: B-03/B-04 cross-device sync, B-07 automation (deferred), Google Search Console, job re-verification before 2026-12-17 and the public broadcast. **Primary domain (2026-12-12): `https://fiwfhly.cv`** is canonical everywhere (code defaults); `https://fiwfh.vercel.app` remains a working secondary domain. Production builds must set `PUBLIC_SITE_URL=https://fiwfhly.cv` on Vercel, and the owner must point registrar DNS at Vercel and register the new domain in Firebase authorized domains / OAuth redirect URIs / API-key referrer restrictions. Do not treat the historical dark-mode notes or old QA counts below as current.

---

## 1. Project overview

FIWFH is a free information website that helps people from Bangladesh explore
overseas job opportunities more safely. English is the default language (`/`);
Bengali lives at `/bn/`.

The site organises information about jobs, countries, regions, work sectors and
practical guides. It helps visitors understand a vacancy and verify important
details before applying.

FIWFH is an information platform, **not a recruitment agency**. It does not recruit
workers, promise employment or visas, or collect money from job seekers. Visitors
apply through the channel stated on an individual listing and must independently
verify employers, agencies, costs and official requirements.

## 2. Core product principles

1. **Free access** — no paid access, subscriptions or payment collection.
2. **No recruitment claims** — never imply FIWFH is an employer, agency, visa agent
   or placement service.
3. **No misleading guarantees** — never guarantee a job, visa, salary, work permit
   or a successful application.
4. **Trust and verification** — clearly distinguish verified information from
   unverified, draft, demo or illustrative content.
5. **Safety first** — preserve the scam warnings, agency-licence checks, official
   cost guidance, document checklists, visa types and legal pathways.
6. **No fabricated job details** — never invent employers, application URLs,
   salaries, deadlines, vacancies, eligibility or official requirements.
7. **Language consistency** — every page is fully in one language; English is the
   default (`/`) and Bengali is `/bn/`. Never leak text from one language into
   the other, and never reintroduce a mixed page.
8. **Responsive design** — usable on mobile, tablet and desktop.
9. **Static-first architecture** — no backend or payments. `/profile/` and the
   five private account pages (dashboard, saved jobs, favorites, alerts, career
   readiness) are generated statically; private data is rendered client-side
   only after Firebase Authentication with the **Google provider only**. Storage
   is browser-local by default; Firestore is flag-gated and not activated.

## 3. Technology stack

| Area | Technology |
|---|---|
| Framework | Astro 5 (static output) |
| Language | TypeScript, strict |
| Styling | CSS custom properties / design tokens (`src/styles/global.css`) |
| Interactivity | Vanilla JavaScript only |
| Content | Markdown + Astro Content Collections + Zod |
| Auth | Firebase Authentication (Google provider only), dynamic `import()` on `/profile/` |
| Tests | `node --test` + Playwright (Chromium, Firefox, WebKit) |
| Hosting target | Vercel (static) — live; Cloudflare Pages kept as an alternative |

### Build and validation commands

```bash
npm run check        # Astro + TypeScript diagnostics
npm test             # unit tests
npm run build        # static build into dist/
npm run check:links  # links, language leaks, img alt, number grammar
npm run qa:visual    # Playwright renders + screenshots + QA_REPORT.md
npm run qa:interaction  # light mode, header auth/language, filters, header nav
npm run qa:cross     # Chromium + Firefox + WebKit (needs a server on :4321)
npm run qa:live      # audit the deployed URL (needs network)
npm run verify:sources  # re-open every published job's source URL
npm run preview      # serve dist/
```

### Historical verified run (`main` after PR #7, 14 November 2026 — superseded; current status is in `MASTER_EXECUTION_STATUS.md`)

| Check | Result |
|---|---|
| `npm run check` | 0 errors / 0 warnings / 0 hints — **84 files** |
| `npm test` | **94 / 94 passing** (work-route, Apply Now URL-safety and header-language guards) |
| `npm run build` | **279 pages** |
| `npm run check:links` | **64,151 links** across 279 files, 0 problems |
| `npm run qa:visual` | **190 renders** (light + dark, 2 languages, 19 page types, 10 widths 360–1920), 0 problems |
| `npm run qa:interaction` | **70 / 70 checks** (theme toggle, header ENG/BN switch + BN→ENG round trip, footer language drawer: 2 site languages + 46 job languages with flags, phone hero search, country/sector/verified/salary filters, clear-all, header nav: 7 destinations + dialog search via `[data-search-open]` → `#site-search-q`) |
| `npm run qa:cross` | **66 renders + 33 homepage checks** in Chromium, Firefox and WebKit, 0 problems |
| `npm run qa:live` | **32 / 32 checks** against `https://fiwfh.vercel.app` after the 3.3.0 deploy (`6fe569c`); **not re-run for 3.3.1 because that build is not deployed** |
| Production spot-check | 15 captures (home 1920/1440/390/375/360, bn, dark, country, route, category, real job, jobs, guides, community), 0 problems |
| Google sign-in | At this historical 2026-11-14 snapshot, both build states were verified locally; real OAuth had not run because no Firebase project was then configured. Current Batch 25 owner-reported device results are in `MASTER_EXECUTION_STATUS.md`. |

These are recorded results, not a guarantee for the current working tree. Re-run
them after any change.

> **Windows note:** invoke npm as `npm.cmd` (or `cmd /c "npm ..."`); `npm.ps1` is
> blocked by execution policy. Git lives at `C:\Program Files\Git\cmd`, not on the
> default PATH. Never use PowerShell `Get-Content`/`Set-Content` on Bengali text —
> it double-encodes to mojibake. Use the editor tools or Node with `utf8`.

## 4. Hosting and deployment

The site is **live on Vercel** at `https://fiwfhly.cv` (primary custom domain;
`https://fiwfh.vercel.app` remains a working secondary domain on the same
project) (static output, free plan) and is rebuilt automatically when `main`
is pushed. `node scripts/qa-live.mjs` audits the real URL after every deploy.

Vercel project settings:

- Repository: `jubyarmolla87-dev/FIWFH` (works whether or not Git auto-deploy is
  connected; the dashboard "Redeploy" button always works)
- Framework preset: Astro
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/`
- Production branch: `main`

**Headers differ per host.** Vercel reads `vercel.json` (security headers +
`/_astro/*` immutable cache). `public/_headers` only works on Cloudflare Pages.
Keep both files; edit the one for the host actually in use.

**Cloudflare Pages is an alternative**, not the current target. Its steps are in
`docs/CLOUDFLARE_DEPLOYMENT_BN.md`; the live-hosting guide is
`docs/VERCEL_DEPLOYMENT_BN.md`.

### Environment variables (they exist — this file previously said none did)

Declared in `.env.example`, read in `src/data/site.ts` and `astro.config.mjs`.
All have safe defaults, so a build works without a `.env`; but they are what switch
the site between preview and launch.

| Variable | Default | Effect |
|---|---|---|
| `PUBLIC_SITE_STAGE` | `preview` | Stage label shown on the site |
| `PUBLIC_DEMO_MODE` | `false` | Safe default as of 2026-11-19: demo records are never public unless explicitly enabled for local testing |
| `PUBLIC_INDEXING_ENABLED` | `false` | `noindex` + no sitemap while `false` |
| `PUBLIC_SITE_URL` | `https://fiwfhly.cv` | Canonical URLs, hreflang, Open Graph, RSS, `robots.txt` (must be set to this on Vercel Production; the secondary `fiwfh.vercel.app` host serves the same build) |
| `PUBLIC_CONTACT_EMAIL` | owner address | Footer/contact fallback |
| `PUBLIC_CONTACT_FORM_URL` | empty | Enables the hosted contact form |
| `PUBLIC_REPORT_FORM_URL` | empty | Enables the hosted report form |
| `PUBLIC_CF_ANALYTICS_TOKEN` | empty | Cloudflare Web Analytics, when set |

Launch stage and indexing are derived from `VERCEL_ENV` (production ⇒ launch,
indexable, sitemap on). Demo mode now defaults to `false` in code, so no
environment variable is required to keep demo fixtures unpublished. The
owner's separate Vercel production deployment uses these safe defaults.

## 5. Languages and URL modes

| URL | Language |
|---|---|
| `/` | English (default) |
| `/bn/` | Bengali |

Preserve this split across navigation, footer, titles, descriptions, job cards,
job details, country/region/sector pages, guides, utility pages, search, filters,
canonical URLs and `hreflang` alternates. `/en` and `/en/*` are permanent
redirects to the unprefixed URL (declared in `vercel.json`); no static stub is
built for them.

The interface language is switched from the header's two-link **ENG / BN**
control (`LanguageMenu.astro`): each link points at the same page in its
language, the current one is marked with `aria-current`, and no preference is
stored. The full language drawer (`LanguageMenuDrawer.astro`) still holds two
sections — **site language** (the two languages, current one marked, English
default) and **job language** (all 46 registry languages, each with the flags of
the countries that use it and a link to `/jobs/?language=xx`) — and opens from
the footer's "All languages" button. The footer also keeps the inline ENG / BN
switcher (`LanguageSwitcher.astro`) as the no-JS path.

Never hard-code a Bengali string into an English-only page or the reverse. Use
`src/i18n/ui.ts` (`t`, `navLabel`, `countLabel`, `daysLeftLabel`,
`readingTimeLabel`, `jobTypeLabel`).

`scripts/check-links.mjs` enforces this: Bengali interface text on an English page
fails the build, with documented exemptions for guide bodies, job source titles,
the language names written in their own script (`data-native-name`), `data-*`
search attributes and `৳`.

## 6. Content areas and routes

Home · Jobs · Job details · Regions (7: Middle East, Europe, Asia, North
America, Oceania, Africa, Latin America) · Countries (61) · Sectors · Guides ·
Guide details · Resources · Community · My Profile · About · Disclaimer ·
Privacy · Terms · Help · Contact · Report · Verified · custom 404.

**317** static pages in total on 2026-12-11 (26 live jobs add their EN+BN detail pages; the count moves with deadlines and the 7-day review window). Confirm
the current route list from `src/pages/` and `dist/` before changing routing.

**3.0.0 adds the work-route layer.** Every country page now links to
`/{lang}/countries/{country}/routes/{route}/` for each route in
`src/data/work-routes.ts`, and to `.../routes/{route}/{category}/` only when a
verified vacancy is mapped to that category. In 3.0.0, 279 pages were built: 9 routes × 2
languages + 3 category pages × 2 languages added to the 255 above. The current
build is **317 pages** on 2026-12-11 (the job detail pages follow the live set). Nine routes
exist in five countries — Japan SSW and TITP, Germany Ausbildung, Skilled Worker,
FSJ and BFD, South Korea EPS, Canada TFWP, United Kingdom Skilled Worker. The
other 56 countries render a "work routes not verified yet" panel that names no
visa.

**Community and My Profile are permanent pages** (added in 1.8.0). `/community/`
is indexable; `/profile/` is `noindex, nofollow` and excluded from the sitemap.
Community integration is incomplete: the WhatsApp/Telegram cards say "Coming
Soon" on purpose, and no real invitation links are configured. `src/data/community.ts`
is the single source for those channel URLs, and they are `null` until the owner
supplies real ones;
`tests/community.test.mjs` only allows `wa.me`, `chat.whatsapp.com` and `t.me`.
`/profile/` is the one sign-in surface: **Firebase Authentication, Google
provider only**, popup with a redirect fallback, `browserLocalPersistence`,
display-name editing and a logout. It stores nothing server-side and shows only
the Google name, email and picture. The unconfigured state is safe (disabled
button, config not emitted). As of 2026-11-20 the owner configured project
`fiwfh-e4486`, added the four Vercel variables and personally tested sign-in and
logout; the newer account features remain local-only. `docs/AUTH_SETUP.md` and
`docs/USER_DATA_SETUP.md` are the setup checklists.

## 7. Job publication and visibility rules

Established by `tests/jobs.test.mjs` and `src/utils/jobs.ts`:

- A complete, owner-approved job at **level A or level B** may be public.
- Draft jobs are never public.
- Unapproved jobs (`ownerApproved: false`) are never public.
- **Level C jobs are never public.**
- Demo jobs disappear when `PUBLIC_DEMO_MODE=false`.
- A real (non-demo) job without an `applicationUrl` is not publishable.
- Expired jobs are not public.
- Jobs past `reviewDueAt` are not public.
- A job without a deadline may stay public inside its review window.
- Sorting is stable and deadline-aware.
- Missing salary returns no value; a single salary is never rendered as a range.

Do not weaken these checks to make more listings appear. A Markdown file existing
does not make a listing publishable.

## 8. Trust, privacy and indexing policy

- **Level A and B are shown publicly** as a badge (`VerificationBadge.astro`,
  "Level A" / "স্তর A"). Only **level C** is never published. (An earlier version of
  this file wrongly said all levels were hidden — do not remove the public badges.)
- Drafts are never exposed in HTML, JSON, search data or sitemaps.
- Expired listings are removed from listings and from the sitemap.
- Preview mode uses `noindex, nofollow` and generates no sitemap.
- Never expose private contact details, internal review notes or draft content.
- `JobPosting` JSON-LD is emitted only for complete, real, eligible jobs. Demo
  records never emit it. On 2026-12-11, 26 real records are live; the count is a
  publication-gate result, not a fixed number.
- A job may only be published when its `eligibility` is evidenced:
  `explicitly-open` or `unclear` with recorded `eligibilityEvidence`, never
  `restricted`. `qualificationLevel` likewise needs `qualificationEvidence`.
- A posting republished by a licensed third-party agency is rejected even when
  the employer is named — see `docs/job-research/2026-11-14-canada-jobbank.md`.
- **A job may optionally declare `workRoute` / `workCategory`.** The schema
  rejects an unknown route, a route belonging to another country, an unknown
  category, `workCategory` without `workRoute`, and any demo record on a route.
  Only the three real Canada jobs are mapped today (`canada-tfwp` →
  `food-service`, `construction`, `hospitality`). An unmapped real job is valid;
  attaching it to a route that has not been checked is not.

Detailed policy: `docs/VERIFICATION_POLICY_BN.md`.

## 9. Repository structure

```text
src/
  content/jobs/       one Markdown file per job
  content/guides/     Bengali guide articles
  content/guides-en/  English guide articles (optional, mirrors a Bengali slug)
  data/               site, regions, countries, sectors, sources, pages, images, languages, community, work-routes
  i18n/               ui.ts (dictionary), routing.ts
  utils/              dates, jobs, salary, search, urls, policy, content, languages
  components/         Header, Footer, JobCard, JobFilters, VerificationBadge…
  layouts/            MainLayout, ArticleLayout
  views/              page-level components
  pages/              index, [...path], 404, robots.txt, rss.xml
  styles/             global.css (whole design system)
public/brand/         fiwfh-mark.svg — the one logo source
public/images/        photos (WebP), flags, guide SVGs — all local
scripts/              fetch-images, make-guide-art, check-links, qa-visual, qa-live
docs/                 Bengali documentation + screenshots/ + QA_REPORT.md + reports/
tests/                node:test suites
.cache/               downloaded image originals (gitignored, never deployed)
```

This is a guide, not a full inventory.

## 10. Design and visual direction

- One light editorial design system. **v2.0.0 adopted the owner's "Design 2"
  reference** and the raw palette now lives in `:root` as `--d2-*` in
  `src/styles/global.css`: background `#F4F8FC`, surface `#FFFFFF`, navy
  `#082B50` / `#103B65`, blue `#0878D1`, sky `#39A9F5`, teal `#087F91`, orange
  `#FF6B0A`, yellow `#FFD52A`, text `#10243A`, muted `#526477`, border
  `#DCE6F0`. The older semantic tokens (`--navy`, `--teal`, `--brand-blue*`,
  `--blue-*`, `--link`, `--focus`) are aliases of those, so retint by editing the
  `--d2-*` values. The homepage's own rules stay in a scoped `<style>` block in
  `src/views/Home.astro` (`hp-` prefix, mapped onto the `--d2-*` tokens);
  `global.css` keeps only shared components.
- **The logo is the owner's PNG lockup (3.2.0)** — `public/brand/fiwfh-logo.png`
  (globe + FIWFH + "Foreign International WorkFinder Hub", background removed,
  cropped before the divider) with a dark-theme twin (`fiwfh-logo-dark.png`,
  wordmark re-inked light, globe untouched). The divider and the one-line
  description beside it are real translated text (`brand.desc`), hidden below
  1180px. The redrawn SVG mark (`fiwfh-mark.svg`, 1.8.0) still drives the footer
  badge, favicon, Apple touch icon and web manifest. Do not reintroduce the
  1.7.0 gradient badge.
- **The homepage hero (v2.0.0) is a light white-to-sky wash** (`#ffffff →
  #f1f8fe → #e7f2fc` with two blue radial glows), a navy headline with a blue
  accent, and the travel photograph in a rounded white-ringed frame in the right
  column. A `[data-theme="dark"]` variant keeps the same arrangement on a deep
  navy wash. The overlapping white search card is a real `GET` form posting to
  `/jobs/`. The closing CTA and the Community/Profile bands keep the older
  deep-navy panel (`#0b2237 → #1b4062`).
- **3.0.0 moved the homepage closer to the owner's reference** without a
  rewrite: "Find Jobs Now" + "Application Guide" CTAs under the hero, the trust
  trio (Verified Sources / Bangladeshi-Friendly Guides / Free & Open for All),
  five cards in reference order and colour (Browse Jobs green, Visa & Immigration
  orange, Guides & Resources blue, Join Community purple, Support FIWFH pink —
  the last one deliberately not a link, because no donation page exists), and nine
  destination cards. Demo records no longer inflate the country or sector
  counters, and the language panel prints no job count.
- **3.1.0 replaced the rounded hero card with the reference composition.** The
  photograph is absolutely placed in the right **52%** of the hero band with a
  large concave left edge (`border-top-left-radius: 220px 50%`), the copy column
  is capped at **520px**, the caption is a translucent pill on the image, and
  below **1180px** the band stacks (copy, then a 16:9 banner) instead of squeezing
  two columns. The eyebrow badge, the decorative bottom curve and the separate
  caption line were removed; the search card no longer overlaps the hero. The
  destination row is now the reference's **eight** countries (UAE, Saudi Arabia,
  Qatar, Malaysia, Singapore, Germany, Canada, United Kingdom) in one desktop row
  with a flag inside the card body, a short display name and **only real** job
  counts — Canada 3, every other card shows its region. Below 1180px the row is a
  snap-scrolling strip (132–148px cards), which is why `qa-visual` exempts
  elements inside a deliberate scroll container from its overflow check while
  still failing a document wider than the viewport. The five feature cards are
  centred with 46px circular icons.
- **3.2.0 follows the approved v7 mockup end to end.** Poppins is self-hosted
  (`public/fonts/`, OFL included). The homepage container widens to **1400px**
  via `html[data-page="home"] { --container: 1400px }`. The hero headline tops
  out near 52px, the primary CTA is a **purple gradient pill** (`.hp-hero-cta`,
  deliberately not `.btn-accent`, which other pages still use), trust labels are
  enlarged, and the owner's **886×408** illustration renders at **56%** width
  with a thin arc echo outside the curved edge; sources are `hero-320/640/886`
  (the 960/1280/1671 generations were deleted). Feature icons are drawn bare at
  34px. Destination cards are larger and always print a derived count — a
  country with no live listing reads "0 jobs". The old stats band is replaced by
  a **five-figure strip** under the destinations (3 verified jobs / 61
  destinations / 11 guides / 16 job sectors / 5 quick language filters, from
  `home.strip*` keys with `{n}` replaced at the call site), region chips follow,
  and the search card sits after the strip. A functional scroll arrow exists
  next to the destination row **below 1180px only** — at full width the row
  fits, so an arrow there would be a dead control. `qa-interaction` expects the
  **seven** destinations and drives the dialog search.
- **3.3.0 gave the hero the owner's new photograph and moved the search into it.**
  `scripts/make-new-brand.mjs` crops the clean right side of
  `docs/new images/new hero image.png` to 480/640/886px WebP (the left half held
  AI-gibberish text); the photograph takes 50% of the band on desktop. The
  search card moved from below the feature cards into the hero (same GET form to
  `/jobs/`, same `#hero-q`).
- **3.3.1 corrected the hero on both ends.** Desktop anchors the crop at
  `object-position: 50% 0%` so the traveller's whole head is visible (it used to
  trim 19px off the top). Below 760px `.hp-hero-inner` becomes a single grid and
  `.hp-hero-container`/`.hp-hero-copy` use `display: contents`, so the photo sits
  between the lede and the CTAs (y≈393 on a 390×844 screen) instead of below the
  whole copy column. The phone search card stacks correctly because the media
  queries now use `.hp-hero-copy .hp-search`, matching the specificity of the
  desktop rule. The arc echo is hidden once the photo becomes a rounded card
  (below 1180px), and the dark-mode phone header keeps the compact logo because
  the ≤559px rule names both raster variants.
- **3.3.2 made the phone photograph 4:3 and fixed the 560–767px header.** At 4:5
  the photo alone was taller than a 390×844 screen, so both hero buttons sat
  below the fold; the card is now 4:3 with `object-position: 58% 14%`, which
  keeps the head, the backpack and the Departures sign while putting the buttons
  at y≈702–820. Between 560 and 767px the header could not fit the lockup, the
  description and the five controls, so `.brand-divider`/`.brand-tagline` are
  hidden below 768px and return at 768px. Re-check 560/600/640/700/767/768px
  after touching the header.
- **Header (3.2.0) is two rows:** a white utility row (owner PNG lockup +
  divider + translated one-line description, search **icon** that opens the
  `#site-search` dialog, theme, language, decorative bell `span`, **My
  Profile**) and a **rounded navy bar inset from the page edges** with Home,
  Jobs, Countries, Guides, Tools, Community, About FIWFH — Visa & Migration and
  Resources merged into the Tools dropdown, every child a real page. Each navy
  item has an icon, one active indicator (a solid blue pill) and, where several
  real pages sit behind it, a keyboard-accessible `<details>` panel with a blue
  top edge. Below 1024 px the bar becomes the mobile panel; below 560 px the
  bell and the search icon fold away (the 390px row cannot fit them — measured).
- **The header language control is a two-link ENG / BN switch (3.3.1)**
  (`.lang-toggle`, `src/components/LanguageMenu.astro`). The current language is a
  filled blue pill with `aria-current="true"`; each link points at the same page in
  its language (`alternates(path)`), so switching keeps the route. English is the
  default at `/`, Bengali at `/bn/`; there is no stored preference. Both links
  stay visible at 390, 375 and 360 px in both themes, pinned by
  `tests/auth.test.mjs`. The full language drawer (2 site languages + 46 job
  languages with flags) now opens from the footer's "All languages" button.
- **Every page type opens with the same panel:** `.page-head` (`.with-media` when
  a photo exists) for country/region/sector/static pages, `.article-head` for
  guides, `.nf-card` for 404.
- 35 CC0 photographs — 20 shared (hero, sectors), **4 region photographs added in
  2.0.0** (Toronto, Auckland, Cape Town, São Paulo) and **11 country photographs**
  (Ottawa and Oxford added in 3.0.0) — plus **63 flag files** (38 public-domain
  PNGs from flagcdn `w160`, 25 hand-drawn SVGs) and 10 original SVG guide
  illustrations, all stored locally. Nothing is hotlinked;
  `docs/IMAGE_ASSET_SOURCES.md` records every source and licence. The hero is the
  owner-supplied AI composite already in `assets/source/` (landmarks, aeroplane,
  one traveller); image generation was unavailable again in 3.1.0 (`Insufficient
  credits`), so the two-traveller reference shot was not produced in 1.9.0, 2.0.0,
  3.0.0 or 3.1.0. The caption and alt text always say it is an illustration.
  `countryPhoto(id)` returns `undefined` instead of a fallback; `regionPhoto(id)`
  does the same, so a region added without an asset renders a navy globe panel
  instead of borrowing another region's image. All seven current regions have
  their own photograph.
- **Dark mode** exists: `[data-theme="dark"]` swaps tokens only; the toggle lives in
  the header and persists in `localStorage["fiwfh_theme"]`, falling back to
  `prefers-color-scheme`. A no-flash inline script in `MainLayout` sets the theme
  before first paint.
- **Language requirements** exist: each job carries
  `languages: [{ code, level, certificate }]` from `src/data/languages.ts` (46
  entries), shown as chips on cards and detail pages, as the job-language half of
  the header language menu (each with country flags) leading to
  `/jobs/?language=ja`, and as a "Popular languages" section on the home page.
- **Countries carry their languages**: `src/data/countries.ts` lists 61 countries
  in 7 regions, each with the `languages` a worker is expected to use there;
  country pages link each language to the filtered job list. A unit test keeps
  every code valid and every flag file present.

Rules when changing UI:

- Reuse the tokens. `--ink` is heading text; `--navy` is a dark panel background.
  Using `--navy` for text breaks dark mode.
- Never hard-code `#fff` or a brand hex in a component; use `--surface`, `--line`,
  `--ink`, `--muted`.
- The orange CTA (`.btn-accent`) takes its label from `--btn-accent-ink`
  (`#0b1a29`), not white: white on `#FF6B0A` fails WCAG AA. Keep the dark label.
- On navy panels use `--focus-on-dark` for the focus ring; the normal `--focus`
  ring is not visible enough against navy. The hero's white search card keeps
  `--focus`.
- Keep Bengali typography readable (line-height ≥ 1.7 for body text).
- Check focus states, contrast, hover states, touch targets and 360px width.
- Do not introduce a second design system.

Key documents: `PROJECT_STATUS.md`, `CHANGELOG.md`,
`docs/reports/FIWFH-v3.0.0-final-report.md`, `docs/reports/FIWFH-v2.0.0-final-report.md`,
`docs/AUTH_SETUP.md`, `docs/REDESIGN_REPORT_BN.md`, `docs/BETA_TESTING_BN.md`,
`docs/FUTURE_UPDATES_BN.md`, `docs/THEME_AND_LANGUAGES_BN.md`,
`docs/IMAGE_ASSET_SOURCES.md`, `docs/VERIFICATION_POLICY_BN.md`,
`docs/job-research/2026-11-14-canada-jobbank.md`, `docs/screenshots/QA_REPORT.md`,
`docs/CLOUDFLARE_DEPLOYMENT_BN.md`, `docs/TECHNICAL_LIMITATIONS.md`.

## 11. Workflow for AI assistants

Before changing code:

1. Read `README.md`, `PROJECT_STATUS.md` and the relevant `docs/` file.
2. Inspect `package.json` and the files you will touch.
3. Check branch and working tree (`git status`, `git branch --show-current`).
4. Find the existing component/utility/content that already owns the behaviour.
5. Follow existing naming, TypeScript, Astro, CSS, content and i18n conventions.
6. Prefer a targeted change over a refactor.

After changing code:

1. `npm run check`
2. `npm test`
3. `npm run build`
4. `npm run check:links` and `node scripts/qa-visual.mjs` when UI is involved
5. `git diff` — read it before committing
6. Report exactly what changed and which checks passed

Never claim a test, build, deployment or browser check succeeded unless it was run
and its output observed.

## 12. Git and deployment context

```text
https://github.com/jubyarmolla87-dev/FIWFH   (private)
```

Recorded history:

- `e71d603` — FIWFH 1.0 initial implementation
- `4a1158f` — Polish bilingual output and fix English-mode leaks
- `0ad3dbe` — Fix 404 canonical and asset cache rule
- `5559f56` — Visual redesign: design system, CC0 photography, 105-render QA
- `f1b8995` — Harden JSON-LD output and record dependency advisories
- `643071d` — Language requirements, dark mode and UX polish
- `8195006` — 1.8.0 regions/countries/languages/flags/schema
- `18c53af` — 1.8.0 brand, homepage, header, Community/Profile
- `cf8c79b` — 1.8.0 real jobs, guide 11, filters, release metadata
- `a70fd90` — stop tracking the owner's local chat dump
- `3e11f3b` — **PR #4** merges `release/v1.8.0` into `main` (v1.8.0 shipped)
- `ced6488` — v1.8.0 final report and live production screenshots
- `1b20b71` — 1.9.0 homepage, two-row header, English by default
- `a75c893` — **PR #5** merges `release/v1.9.0` into `main` (v1.9.0 shipped)
- `f4d2ddb` — 2.0.0 Design 2 restyle, Firebase Google sign-in, region photographs
- `a262bb1` — **PR #6** merges `release/v2.0.0` into `main` (v2.0.0 shipped)
- `b16adf4` — 2.0.0 deploy record and the 32/32 live audit
- `5f9e850` — 3.0.0 country → work route → job layer
- `f4fc7b4` — 3.0.0 final report and PR #7 record
- `b80a832` — 3.1.0 reference hero, eight-destination row, stronger QA suite
- `5554816` — **PR #7** merges `release/v3.0.0` into `main` (3.1.0 shipped)

`main` is the default branch and auto-deploys to Vercel. `release/v2.0.0` was
branched from `main` at `9a76c5e`; `backup/pre-2.0.0` keeps that commit.
`release/v3.0.0` was branched from `main` at `b16adf4`; `backup/pre-3.0.0` keeps
that one, and the 3.1.0 work was added on top of it. `redesign/corporate-ui` still
exists and is intentionally left unmerged. Git Credential Manager holds the token
in Windows Credential Manager, so `git push` needs no token in the URL.
`.git/config` contains no secret.

Before any deployment change: `git status`, `git branch --show-current`,
`git log -5 --oneline`, `git remote -v`.

Never force-push. Never commit `.env`, tokens or credentials.

## 13. Known limitations

FIWFH does **not** have, and should not be described as having: a database, a
server-side API, stored user profiles, payments, an admin dashboard, a
job-submission backend, automatic employer verification, or a live government
database connection. It **does** have Google sign-in on `/profile/` (Firebase
Authentication, Google provider only), which reads the Google profile in the
browser and stores nothing.

Still unverified or unfinished:

- **Live deployment was last verified for 3.1.0 in this file's historical
  snapshot.** `npm run qa:live` passed 32/32 checks after that merge (PR #7,
  `5554816`): routes, the `/en/*` 308 redirects, English/Bengali `lang`,
  canonical/OG/hreflang/RSS host, security headers, noindex coherence,
  `/profile/` noindex, `/community/` indexable, sitemap excluding `/profile/`,
  crawled links, renders at 390 and 1440 px, dark toggle, job-language filter and
  the two-language header menu. Current live state is recorded in
  `docs/project-execution/MASTER_EXECUTION_STATUS.md`; run `qa:live` only after a
  real deploy.
- **Five countries have verified work routes; 56 do not.** Japan, Germany, South
  Korea, Canada and the United Kingdom were written from official portals opened
  on 2026-11-14. The other country pages say "work routes not verified yet" and
  name no visa. The Gulf destinations (Saudi Arabia, UAE, Qatar, Oman, Kuwait,
  Bahrain) are in that group and are the highest-value next research task.
- **Route copy deliberately omits volatile numbers.** No salary thresholds, fees
  or processing times; each route links the official portal for the current
  figure and carries a `lastCheckedAt` date. Age rules appear only where the
  official source states one.
- **Only three vacancies are mapped to a route** (the real Canada jobs, on
  `canada-tfwp`). The Japan, Germany, Korea and UK route pages show eligibility,
  permit, steps and sources but an honest "no verified vacancy is open" panel.
- **Sign-in is owner-verified on the current build (desktop and Android).** The
  earlier popup/redirect notes are historical. The remaining failure was the
  unregistered OAuth redirect URI `https://fiwfh.vercel.app/__/auth/handler`, not
  code; after registering it the owner verified sign-in, logout and re-login on
  both platforms (B-05 closed). Firebase authorized domains: `localhost`,
  `fiwfh-e4486.firebaseapp.com`, `fiwfh-e4486.web.app`, `fiwfh.vercel.app`.
  `fiwfhly.cv` (primary since 2026-12-12) must still be added by the owner,
  together with its `https://fiwfhly.cv/__/auth/handler` OAuth redirect URI.
  Setup details: `docs/AUTH_SETUP.md`.
- **The hero shows one traveller, not two.** Image generation was unavailable (no
  credits), so the owner-supplied AI composite is reused. This is the one known
  visual-fidelity gap against the reference design.
- **`/en/*` is a redirect, not a route.** `vercel.json` sends those URLs to the
  unprefixed path with a 301; `astro preview` therefore 404s on them locally.
- Visual QA is Chromium-first; `qa:cross` covers Firefox and WebKit, but real
  devices and screen readers are untested.
- Lighthouse and throttled-network performance are unmeasured.
- All 11 guides have a Bengali and an English body (`src/content/guides-en/`
  mirrors `src/content/guides/`). A missing English body falls back to the Bengali
  article with an explicit notice, and the "Bengali only" badge only appears then.
- **26 real jobs are live on 2026-12-11** (review due 2026-12-17); the older
  "3 real Canada jobs" note is historical. No demo record is public while
  `PUBLIC_DEMO_MODE=false`, and a demo record never emits `JobPosting`.
- **All 7 regions now have a photograph** (2.0.0 added North America, Oceania,
  Africa and Latin America). **11 of 61 country pages** have one (Ottawa and
  Oxford joined in 3.0.0); the other 50 render the fallback panel, because no
  licence-clear image was found for them.
- Community has no WhatsApp/Telegram link yet; the cards say "Coming Soon".
- The CSP still contains `'unsafe-inline'`; do not describe the site as
  security-certified.
- `npm audit` reports 5 build-time advisories (documented in
  `docs/TECHNICAL_LIMITATIONS.md`); the only fix is a major Astro upgrade.

Before launch, verify: the deployed commit is the intended one, `PUBLIC_SITE_URL`
matches the real host, both language versions work, deep links and 404 work on
the real domain, `/en/*` redirects, assets load, search and filters work, no
draft/demo/expired listing is public, utility pages are reachable, mobile and
desktop layouts are usable, and preview deployments are not indexed.

## 14. Instructions to the next AI assistant

Treat this file, the repository documentation and the source code as the source of
truth. If they conflict, inspect the code, then explain the discrepancy instead of
guessing.

Make focused, safe, testable changes. Preserve the free, informational,
safety-first purpose, the two-language structure (English default at `/`, Bengali
at `/bn/`), the publication rules and the static Astro architecture unless the
owner explicitly approves a change.

When guiding the owner through GitHub, Vercel or Cloudflare, give one actionable
step at a time, use the exact labels on their screen, and wait for confirmation.
