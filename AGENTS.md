# AGENTS.md — FIWFH

Persistent instructions for any future OpenCode session working on this project.

## What this project is

A **static** Astro website that lists verified overseas job information for
Bangladeshi job seekers. Bengali is the default language since Batch 43
(2026-12-15, owner decision): visitors with no stored choice opening an
English URL are taken to its `/bn/` twin; English lives at `/` and an
explicit ENG choice is remembered in `localStorage` (`fiwfh_lang`). It is
not a recruitment agency, it never takes money from job seekers,
and it has no accounts, no database and no backend.

## Golden rules — never break these

1. **No CV upload, payments, comments, chat or AI chatbot.** These were
   deliberately removed for legal and trust reasons. The only account surface is
   `/profile/`, and it is Google sign-in only (see the Community/Profile note
   below); there is no database and nothing is stored server-side.
2. **Never fabricate data.** No invented salaries, fees, government rules,
   employers, URLs or verification claims. If a fact is unknown, write
   `বিজ্ঞপ্তিতে উল্লেখ নেই` / "Not stated".
3. **Verification levels are a hard gate:**
   - `A` = primary source, `B` = corroborated authorised source, `C` = not enough evidence.
   - **Level C must never be published.**
   - A job may only be published with `status: published`, `ownerApproved: true`
     and a real `applicationUrl` (demo records are the only exception).
4. **Preview mode is the default.** `PUBLIC_INDEXING_ENABLED=false` keeps
   `noindex, nofollow` on every page and suppresses the sitemap. Only the owner
   may turn indexing on.
5. **Bengali is the default, English is equal.** Since Batch 43 (2026-12-15)
   a reader with no stored preference lands on `/bn/` from any English URL;
   `/` is English and `/bn/` is Bengali; every page is fully in one language
   (the old "mixed" mode was retired in 1.9.0). New public strings need both languages. Keep technical terms in
   English where that is clearer, and keep the Bengali copy idiomatic rather than
   a literal translation.

## Architecture in one paragraph

Astro 5 static build. One catch-all route (`src/pages/[...path].astro`)
generates every page in the two languages (`/`, `/bn/`) from shared "view"
components in `src/views/`; `/` itself is `src/pages/index.astro`. Content lives
in Markdown collections (`src/content/jobs`, `src/content/guides`,
`src/content/guides-en`) validated by Zod in `src/content.config.ts`. Pure logic
lives in `src/utils/*` (dates, eligibility, salary, search, URLs) and is unit
tested with `node --test`. Brand, contact and stage flags live in
`src/data/site.ts`; countries, regions, sectors and work routes live in
`src/data/*.ts`. Nothing else is hard-coded per page.

The site's spine is **country → work route → job category → vacancy**.
`src/data/work-routes.ts` is the middle layer: a verified visa or programme
(Japan SSW/TITP, Germany Ausbildung/Skilled Worker/FSJ/BFD, Korea EPS, Canada
TFWP, UK Skilled Worker) with eligibility, permit, steps, categories and official
sources. A job opts into that layer with two optional frontmatter fields
(`workRoute`, `workCategory`) that the schema validates against the registry and
the job's own country. A country without a verified route renders a "research
required" panel and names no visa.

## Conventions

- Imports inside `src/utils/*` that are executed by the tests must use explicit
  `.ts` extensions (Node's ESM resolver). Astro-only modules may omit them.
- Dates are `YYYY-MM-DD` strings. Timezone comes from `Asia/Dhaka` unless a job
  declares its own `deadlineTimezone`.
- All colour/spacing tokens are CSS custom properties in `src/styles/global.css`.
- Never add a heavy dependency. No Tailwind, no React, no icon fonts, no CDN.
- New public strings go in `src/i18n/ui.ts` as `[bn, en]`.
- **Job → route mapping is opt-in and validated.** Only add `workRoute` /
  `workCategory` to a job when its visa path was actually checked against the
  route's official source. The schema rejects an unknown route, a route from
  another country, an unknown category, and any demo record on a route. A job
  left unmapped is correct, not a bug — do not attach it to the nearest-looking
  route.
- **Route copy avoids volatile numbers.** No salary thresholds, fees or
  processing times in `src/data/work-routes.ts`; state the kind of requirement
  and link the official portal. Add an age rule only where that portal states
  one, and bump `lastCheckedAt` whenever you re-open the sources.
- **Route URLs are `/{lang}/countries/{country}/routes/{route}/`**, with a
  category page only when at least one verified vacancy is mapped to it. Never
  generate an empty category page.

## Design system — do not drift from this

- **Header order is fixed (v2.0.0):** two rows. The white row carries the brand
  and tagline, the global search field, the language button and the auth-aware
  profile entry (Sign in / My Profile); the navy row carries Home, Jobs, Countries, Guides,
  Visa & Migration, Resources, Community, About FIWFH. Each navy item has an
  icon, a single active indicator (the most specific matching route wins) and,
  where more than one real page sits behind it, a `<details>` disclosure that
  works from the keyboard. Below 1024 px the navy row becomes the mobile panel.
  Do not add a fake destination to a panel; every entry is a route that exists.
  Design 2 draws the navy row as a **rounded bar inset from the page edges**
  (`.header-nav-inner`, `width: calc(100% - 2 * var(--gutter))`), so the page
  background shows around it; the active item is a solid blue pill, not an
  underline.
- **The header language control is a two-link ENG / BN switch (v3.3.1).** It
  renders `ENG` and `BN` side by side, marks the current one with
  `aria-current="true"` (filled blue pill) and links each to the same page in its
  language via `alternates(path)`. Bengali is the default (Batch 43);
  clicking ENG/BN stores `fiwfh_lang` and that choice is honoured on every
  page. Do not reintroduce a dropdown trigger or hide either link on phones.
  `tests/auth.test.mjs` pins this, and the widths to re-check by hand are 390,
  375 and 360 px. The 46 job languages stay reachable from the footer's
  "All languages" button, which opens `LanguageMenuDrawer`.
- **The homepage styles are scoped.** `src/views/Home.astro` owns the `hp-`
  prefixed rules for the hero, search card, feature cards, stats, countries and
  steps. `global.css` keeps only shared components. Add new homepage styling
  there, not to the global file.
- **The hero is a light white-to-sky wash** (Design 2): radial blue glows over
  `#ffffff → #f1f8fe → #e7f2fc`, navy headline with a blue accent, and the travel
  photograph filling the right **50%** of the band with a concave left edge. The
  search card is white with a soft shadow and sits **directly below the hero
  band** on all screens (v3.5.0), with keyword, country, category and a Find
  Jobs button. Four trust indicators with one-line descriptions sit in the hero
  copy. A `[data-theme="dark"]` variant keeps the same arrangement on a deep
  navy wash. Below 1180px the band stacks (copy, then a rounded 5:4 card); below
  760px the wrappers are flattened with `display: contents` and the photograph
  becomes a compact **4:3** card between the lede and the CTAs (4:5 made the
  photo taller than a phone screen and pushed both buttons below the fold). Do
  not move the search card back onto the page background, and do not undo the
  phone order — it is what keeps the photo in the first screen.
- **Below 768px the header drops the one-line description (v3.3.2).** Between
  560 and 767px the raster lockup, the description and the five controls cannot
  share the row: the description used to wrap to four lines and spill under the
  search button. `.brand-divider` and `.brand-tagline` are hidden below 768px and
  return at 768px, where they fit on two lines. The ≤559px phone rules still swap
  the raster lockup for the compact mark + word; do not collapse these two
  breakpoints into one.
- **Colour tokens are the `--d2-*` set** in `:root` (`global.css`): background
  `#F4F8FC`, surface `#FFFFFF`, navy `#082B50`/`#103B65`, blue `#0878D1`, sky
  `#39A9F5`, teal `#087F91`, orange `#FF6B0A`, yellow `#FFD52A`, text `#10243A`,
  muted `#526477`, border `#DCE6F0`. The semantic tokens (`--navy`, `--teal`,
  `--brand-blue*`, `--blue-*`, `--link`, `--focus`) are aliases of those, so
  retint by editing the `--d2-*` values rather than by adding overrides. The dark
  theme overrides `--d2-blue-50/100/700` too, because those are used directly as
  hover surfaces and ink.
- **Community and My Profile are permanent.** `/community/` is indexable and
  `/profile/` is `noindex, nofollow` (excluded from the sitemap). The community
  page lists only the four owner-supplied channels in `src/data/community.ts`
  (Telegram channel, Telegram discussion group, WhatsApp channel, WhatsApp
  community); `tests/community.test.mjs` restricts URLs to `wa.me`,
  `chat.whatsapp.com`, `whatsapp.com` and `t.me` **and** requires an invite-shaped
  path per host, so no guessed link can ship. The page does not claim that FIWFH
  moderates those third-party groups, and `/report/` is the single reporting
  route. `/profile/` is the only account surface: **client-side Firebase
  Authentication with the Google provider only** — no email/password, phone,
  Facebook or Apple, no Supabase, and nothing simulated. The SDK is a dynamic
  `import()` on that page alone, with an unconfigured-safe disabled state.
  **Google sign-in is implemented and owner-tested (2026-11-29 Android record, current
  auth code); cross-device persistence and a current-build logout retest remain
  unverified.** See `docs/AUTH_SETUP.md` and keep `tests/auth.test.mjs` green.
- **The hero was a deep navy panel in both themes before v1.9.0**
  (`linear-gradient(158deg, #0b2237 → #1b4062)`). That panel still backs the
  closing CTA and the Community/Profile bands. Whichever ground is used, the
  white search card, the translucent badge, the outline button and the chips are
  styled for a dark surface.
- **One photograph per promoted destination.** `countryPhoto(id)` returns
  `undefined` rather than a fallback, and the homepage renders a card only for
  countries that have their own photo. Never let two country cards share an image.
  `regionPhoto(id)` behaves the same way, and since 2.0.0 **all seven regions**
  have their own CC0 photograph; a future region added without an asset renders
  the navy globe panel, never another region's picture. 11 of 61 countries have a
  photograph (Ottawa and Oxford joined in 3.0.0); the rest keep the fallback panel.
- **Every page type opens with the same panel:** `.page-head` (with `.with-media`
  when there is a photo) for country/region/sector/static pages, `.article-head`
  for guides, `.nf-card` for 404. A new page type should reuse one of them.
- **`.chip` sets `text-decoration: none`** because chips are often links; and any
  `<figure>` must reset the browser's `margin: 16px 40px` (this broke the hero
  once).
- **Footer column headings use `navLabel`, not `t`.** A long bilingual label
  wraps in a ~200px column and pushes that column's links out of line. Links
  inside the footer use the page's language.
- Orange (`btn-accent`) is the main action on a screen (browse, apply); blue
  (`btn-primary`) is an in-card action such as the search submit.
- **The orange CTA label is `--btn-accent-ink` (`#0b1a29`), never white.** White on
  `#f97316` is 2.80:1 and fails WCAG AA. Do not "fix" this by changing the orange:
  the vivid background is the brand, the dark label is what makes it readable
  (6.27:1 at rest, 4.94:1 on hover/active, 7.77:1 in dark mode).
- **Focus rings on navy use `--focus-on-dark` (`#5eead4`).** The normal `--focus`
  ring is only 2.48:1 against navy; the hero, CTA band, community band and footer
  override it. The hero's white search card must keep the normal ring.

## Commands

```
npm run dev        # local development
npm run build      # production build to dist/
npm run preview    # serve the built site
npm run check      # Astro + TypeScript diagnostics (must be 0 errors)
npm test           # unit tests (must all pass)
npm run check:links # post-build integrity + policy checks
npm run qa:a11y    # per-route accessibility + SEO audit over every built page
npm run qa:budget  # static page-weight budget (7 limits, see PERFORMANCE_BUDGET.md)
npm run qa:visual  # 190 real Chromium renders + screenshots in docs/screenshots
npm run qa:interaction # 80 click-level checks: theme, ENG/BN switch, language drawer, filters, header nav, phone hero search
npm run qa:cross   # 66 renders in Chromium, Firefox and WebKit (needs `npm run preview`)
npm run qa:live    # audit the deployed URL (needs network)
npm run verify:sources # re-open every published job's source URL
npm run og         # regenerate public/og-default.png
```

## Before declaring work finished

Run all four: `npm run check`, `npm test`, `npm run build`, `npm run check:links`.
After a build also run `npm run qa:a11y` and `npm run qa:budget` (both read
`dist/`). When UI is involved also run `npm run qa:visual`, `npm run qa:interaction` and
`npm run qa:account` (the signed-out account journey, no fake user); after a
deploy run `npm run qa:live`. Never claim a deployment happened unless it
actually did, and never claim security or accessibility certification — see
`docs/project-execution/SECURITY_AUDIT_2026_12.md` and
`docs/project-execution/PERFORMANCE_BUDGET.md` for what is *not* tested.

## Current implementation notes (2026-11-19)

The static Astro architecture, all existing URLs and the fixed header order remain
unchanged. Additive modules now live in `src/data/evidence.ts`,
`review-policies.ts`, `occupations.ts`, `subsectors.ts`, `country-occupations.ts`
and `src/utils/application-destinations.ts`, with gated views in
`src/views/Occupation*.astro` and `CountryOccupationDetail.astro`.

Non-negotiable rules for these modules:

- `EvidenceRef` requires a URL, a verbatim quote, `accessedAt` and `covers`;
  missing/invalid dates make a claim `unverified`, never current.
- `EvidenceSet.refs` stores each reference once; conflicts use `refIds`, never
  copied evidence objects. All statuses (`ClaimStatus`, `ProfileStatus`) are
  derived, never supplied by hand.
- Only the job-vacancy review policy has a documented 7-day interval; the other
  five are `null` with a written basis. Do not invent intervals.
- Occupation identity and country-specific facts are separate evidence sets.
  Never infer salary, language, licensing, visa or qualifications from a work
  route or a route category.
- `Demo` records must never be public, mapped to an occupation, or carry an
  application URL. Production defaults `PUBLIC_DEMO_MODE=false`.
- Salaries render only with `salaryEvidence`; incompatible currencies/periods
  are never compared. Apply Now appears only for genuine direct application
  destinations; informational, generic-listing and article pages get an honest
  "View original source" label.
- Published occupation/country-profile pages are generated only from verified
  identity and publishable field evidence; no empty or unsupported page.

On 2026-11-19 the verified build was deployed to Vercel production as
`fiwfh-115ko032o-jubayer15.vercel.app` (Ready), with `qa:live` passing 34/34.
The two job-verification tasks deferred to the owner's future plan are: the four
hidden salary records, and re-verification of all 68 job sources. Do not perform
them as part of this release.

For current measured numbers see `PROJECT_STATUS.md` and
`FIWFH_FINAL_IMPLEMENTATION_REPORT.md`. The snapshot below is historical.

## Verified state (2026-11-14, v3.0.0 — `release/v3.0.0` from `main` at `b16adf4`)

These numbers are a historical snapshot of v3.0.0. For the current measured
state see `PROJECT_STATUS.md`. They were measured, not estimated. Re-measure after a content change
instead of trusting them.

- `npm run check`: 82 files, 0 errors, 0 warnings, 0 hints.
- `npm test`: 90 / 90 passing (12 new in `tests/work-routes.test.mjs`).
- `npm run build`: 409 pages.
- `npm run check:links`: 279 HTML files, 63,031 internal links, 0 problems.
- `npm run qa:visual`: 182 Chromium renders at 360/375/390/414/768/1024/1280/1440
  px, across 19 page types, in both languages, light and dark; 0 problems,
  body-text contrast >= 4.5:1. Report: `docs/screenshots/QA_REPORT.md`.
- `npm run qa:interaction` (after a build): 51 click-level checks — theme toggle
  applies, persists and follows the OS preference; the header language menu opens,
  lists both site languages and all 46 job languages with country flags, narrows
  on search, closes on Escape, marks the active `?language=`; the navy bar carries
  the six destinations with one active item, a keyboard disclosure, Escape, a
  header search that lands on `/jobs/?q=…`, and a phone panel listing every
  destination. All pass.
- `npm run qa:cross`: 66 renders in Chromium, Firefox and WebKit; 0 problems.
  Real devices and screen readers remain untested.
- Content: 68 real published jobs across 37 countries (39 level A official-source,
  29 level B recognised-platform; 9 open to international applicants, 7 explicitly
  restricted and labelled, 4 with employer visa assistance, none explicitly
  Bangladesh-eligible) + 12 demo jobs (unmapped; two further records exist only to
  prove the Level C and draft gates). Evidence and source URLs:
  `docs/job-research/2026-11-17-real-job-audit.md`. Job records are Markdown in
  `src/content/jobs/`; eligibility/visa/experience fields are evidence-backed and
  default to "unknown"/"not stated". 11 Bengali guides, 35 CC0 photos, 63 flag
  files, 10 original SVGs. 61 countries in 7 regions, 46 language codes, 9 work
  routes in 5 countries.
- **Never invent a vacancy.** Every real job needs an original source opened on
  `lastVerifiedAt`, a working application URL, and quoted evidence for any
  international-applicant or visa-support claim; unknown fields stay unknown.
  Restricted postings must keep their `restrictionNote`. QA scripts derive
  expected counts from the content collection — do not hardcode listing counts.
- Google sign-in: implemented; both build states verified locally (unconfigured
  shows a disabled button and never requests the SDK chunk; configured with
  placeholder variables emits the config and enables the button). **Real OAuth is
  untested** — no Firebase project exists. See `docs/AUTH_SETUP.md`.
- Live site: `https://fiwfh.vercel.app` (Vercel, Git integration from `main`).
  `npm run qa:live` audits the real URL: **32 / 32** passed for 2.0.0 after the
  merge (PR #6, `a262bb1`), including the `/en/*` 308 redirects, `/` declaring
  `lang="en"`, `/profile/` staying `noindex`, `/community/` being indexable and
  the 228-URL sitemap excluding `/profile/`. It must stay green after every
  deploy.
- `/en` and `/en/*` are permanent redirects in `vercel.json` (Vercel answers
  308); no static stub is built, so those paths 404 under `astro preview`.
- Deployments are blocked by Vercel when the head-commit author email is not
  linked to the Vercel/GitHub account. `git config user.email` here is
  `jubyarmolla87@gmail.com`; changing it re-introduces "Blocked" deploys.
- `PUBLIC_SITE_URL` must equal the real host: it feeds canonical URLs, hreflang,
  Open Graph and RSS. Default is `https://fiwfh.vercel.app`; set the env var when
  a custom domain is connected.
- Header/cache policy: Vercel reads `vercel.json`; `public/_headers` only works
  on Cloudflare Pages. Keep both, edit the one for the host in use.
- The CSP still contains `'unsafe-inline'`. Never describe the site as
  security-certified.
- Google sign-in needs three `PUBLIC_FIREBASE_*` variables (`API_KEY`,
  `PROJECT_ID`, `APP_ID`). `authDomain` is derived from `PUBLIC_SITE_URL` (the
  production host is `fiwfh.vercel.app`) and `/__/auth/*` is proxied to the
  Firebase project by `vercel.json`. Astro inlines `PUBLIC_*` at build time, so
  changing them in Vercel requires a **redeploy**. These are public identifiers,
  not secrets; a service-account key must never be added. Missing required values
  are not fatal: the build warns once and `/profile/` renders a disabled button.
  Checklist: `docs/AUTH_SETUP.md`.

## Features that are easy to break

- **Global light/dark theme.** Light is the default; `MainLayout` applies the
  saved `fiwfh_theme` (light|dark) before first paint and never reads
  `prefers-color-scheme`. One global controller (`src/scripts/theme-toggle.ts`)
  handles every `[data-theme-option]` control; the compact Light/Dark control
  lives in the Account Hub. Dark mode swaps `--d2-*` tokens only in
  `src/styles/global.css`; add no per-page theme scripts or inline hacks.
- **One header language menu, two sections.** `LanguageMenu.astro` is the trigger
  button (`Language: English`, or `ভাষা: বাংলা`) next to the search control;
  `LanguageMenuDrawer.astro` is the panel it opens, with:
  - *Site language* — the two interface languages (`/`, `/bn/`) as a segmented
    control. They are navigation links, so choosing one reloads.
  - *Job language* — all 46 codes from `src/data/languages.ts`, each with the
    flags of the countries that use it (`countriesForLanguage()` in
    `src/data/countries.ts`), its job count, and a link to
    `/jobs/?language=xx`. This replaced the old `LanguageDrawer.astro` filter,
    which has been deleted.
  The panel is rendered by `MainLayout` outside `.site-header` on purpose: that
  element's `backdrop-filter` makes it the containing block for `position: fixed`
  children, and a nested drawer gets clipped to the header height. The jobs page
  keeps a hidden `<select id="f-language">` purely as form state, plus a chip in
  `.results-bar` that shows and clears an active `?language=`. The footer keeps
  `LanguageSwitcher.astro` (two inline links) so the languages stay reachable
  without JavaScript.
- **Language requirements** are structured data, not prose:
  `languages: [{ code, level, certificate }]` in `src/content/jobs/*`, with codes
  limited to the 46 entries in `src/data/languages.ts`. They drive the job chips,
  the `?language=xx` header-menu links and the homepage "Popular languages"
  section. Adding a language means adding it to that registry first.
- **Country ↔ language pairs** live in `src/data/countries.ts` (`languages: [...]`
  per country). Country pages link each language into `/jobs/?language=xx`, and
  `tests/countries.test.mjs` fails on an unknown code, a duplicate country or a
  missing flag file.
- **Flags** come from two places: 38 PNG files from flagcdn (the 14 original
  countries plus the 24 added in 1.8.0), and 25 hand-drawn SVGs
  (`node scripts/make-flags.mjs`) including Bangladesh, which the language menu
  shows for the Bengali row even though Bangladesh is not a destination country.
  `flagSrc()` in `src/data/images.ts` chooses per code and falls back to
  `_generic.svg`, so a new country can never ship a broken image.
- **Region IDs drive the job schema.** `src/content.config.ts` derives its region
  enum from `REGION_IDS` in `src/data/regions.ts`, so adding a region cannot leave
  the Zod schema stale. The 1.8.0 regions are `middle-east`, `europe`, `asia`,
  `north-america`, `oceania`, `africa`, `latin-america`.
- **The work-route layer (3.0.0) is generated, not hand-written per page.**
  `src/pages/[...path].astro` loops `routesForCountry(country.id)` and adds a
  route path per verified route, plus a category path only when
  `routeJobs.some(j => j.data.workCategory === category.id)`. One view
  (`src/views/RouteDetail.astro`) serves both, so eligibility, permit, warning and
  source blocks cannot drift between a route and its category URLs. The country
  panel and the job chips read the same registry. Adding a route means adding it
  to `src/data/work-routes.ts` and re-running `tests/work-routes.test.mjs`; adding
  a route whose country has no jobs is fine, and the page then shows an honest
  "no verified vacancy is open" panel. Do not hand-write a route page.
- **A demo record must never sit on a verified route.** The schema rejects it, and
  `tests/work-routes.test.mjs` re-checks the frontmatter. The route page presents
  its jobs as real vacancies from official sources; a fixture there would be a
  false claim, not a placeholder.
- **"Research required" is a feature, not a gap to fill with a guess.** 56 of 61
  country pages render that panel and name no visa. Copying another country's
  categories into them (e.g. calling every Gulf state "skilled worker") would be
  fabricated data under golden rule 2.

## Account / user-data features (2026-11-20)

Phases 1–5 are additive and client-side. They do **not** change the static
architecture, the public URLs or the Google-only sign-in policy.

- **Auth stays Google-only.** `src/lib/auth-client.ts` is dynamically imported by
  `/profile/` and the account pages. Public config is emitted by
  `src/components/AccountBootstrap.astro` only when the Firebase API key, project
  ID and app ID exist; `authDomain` is derived from `PUBLIC_SITE_URL`, and Vercel
  proxies `/__/auth/*` to the Firebase project. No service-account key or private
  secret belongs in `src/`.
- **Per-user data interface.** `src/lib/user-store.ts` is the only place that
  reads or writes user records. Since Batch 42 (2026-12-15, owner-requested
  cross-device sync) `FirestoreUserStore` is active whenever Firebase is
  configured (`resolveUseFirestore` in `src/lib/firebase-config.ts`);
  `PUBLIC_FIREBASE_USE_FIRESTORE=false` is only an emergency kill-switch back
  to `LocalUserStore` (browser-local, `fiwfh_user_<uid>`), which remains the
  fallback for unconfigured builds. Callers must pass
  a real Firebase UID — a cached UID only triggers verification, never grants
  access, and stored JSON can never override the authenticated UID. `load()`
  returns `{ record, warning }`: a corrupt payload is backed up once under
  `fiwfh_user_<uid>_corrupt` and reported, never silently replaced; failed writes
  throw typed `UserDataError`s and leave the previous value intact. Client-side
  `validateUserRecordForFirestore()` mirrors `firestore.rules`.
- **Migration is one-way, once-only.** `loadWithMigration()` copies a
  non-empty browser-local record up when no cloud document exists yet; an
  existing cloud record always wins and is never merged over or overwritten
  by local data.
- **Firestore rules are published** (2026-11-21; alertSubscriptions +
  isIsoDate full-match fix added 2026-12-15) to project `fiwfh-e4486`:
  a user may touch only `/users/{their own uid}`, collection listing and
  every other path are denied, document IDs and allowed fields are checked.
  Emulator rules tests are **not** included (no Java in this environment).
  Static validation lives in `tests/user-features.test.mjs` and
  `tests/firestore-rules.test.mjs`.
- **Alerts have a provider-neutral seam.** `src/lib/notifications.ts` defines
  `NotificationProvider`, a payload with a UID-scoped idempotency key,
  preference matching, bounded retries, status tracking and a no-provider skip.
  With no provider, nothing is sent and nothing is reported as delivered.
- **Community config is data-only.** `validateCommunityChannels()` rejects bad
  hosts, duplicate ids and missing bilingual copy; `communityJoinUrl()` returns
  `null` unless a real invite exists. Four owner-supplied URLs are live:
  Telegram channel `https://t.me/fiwfhofficial`, discussion group
  `https://t.me/+VO3bXku2SJVkYTll`, WhatsApp channel
  `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z` and WhatsApp community
  `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3`.
- **First-visit welcome modal.** `src/components/WelcomeModal.astro` is rendered
  once by `MainLayout` and driven by `src/scripts/welcome-modal.ts`. It offers
  *Continue with Google* using the shared Firebase flow and one supporting
  sentence. It is compact, never auto-dismisses, and closes only via X or Escape.
  Dismissal is `fiwfh_welcome_seen` in localStorage — no UID,
  email or token. It never auto-shows for a signed-in user, on private account
  pages, or after dismissal; an explicit Sign in click always opens it. The
  header and modal share the one Firebase listener via `subscribeAuth()` in
  `account-session.ts`. Public pages stay free; saved jobs/favorites show a
  contextual prompt that remembers the return target.
- **Profile is the Account Hub.** `src/views/Profile.astro` renders an auth-aware
  summary, sidebar navigation and destination cards. The header label is driven
  by Firebase Auth in `src/scripts/header-auth.ts` (not by a cached UID); the
  public config lives once in `MainLayout` via `AccountBootstrap`.
- **Career Readiness validates input.** At least one target occupation is
  required, fields are capped at 4000 characters, and verified/unknown states
  are visible text, not only a data attribute.
- **Saved Jobs and Favorites are separate lists** (`src/scripts/job-actions.ts`).
  A failed save shows an error toast; a signed-out click asks for sign-in and
  never reports success. Empty/expired states are derived from real job records.
- **Alerts save preferences only.** No provider exists and no notification is
  generated. `recordNotificationOnce()` is the single duplicate-safe append
  point for a future delivery integration — never fabricate a notification to
  make a UI look successful.
- **Community URLs come only from the owner.** The four configured invites in
  `src/data/community.ts` are owner-supplied and verified live; an unconfigured
  channel must stay `null` rather than receive a guessed link. Tests reject every
  host outside `wa.me` / `chat.whatsapp.com` / `whatsapp.com` / `t.me`, reject a
  bare or non-invite path on those hosts, and fail if any public copy claims
  active moderation. B-08 is **resolved as explicitly unmoderated** (owner
  decision A, 2026-12-01): the invites are informational, and any "actively
  moderated" wording needs a new decision plus all seven conditions in
  `docs/project-execution/COMMUNITY_MODERATION_OWNER_REVIEW.md` §6.
- **Career Readiness compares evidence only.** `src/lib/career-readiness.ts`
  reports verified / unknown / not-verified states with source links. No score,
  no eligible/ineligible label, no visa or sponsorship inference. Only
  occupations actually present in the verified registry can be analysed.
- All five account routes are `noindex`, excluded from the sitemap, and verified
  by `tests/user-features.test.mjs` and `npm run qa:account`. Full state and
  owner setup: `docs/PHASES_1_5_FINAL_COMPLETION_REPORT.md` and
  `docs/USER_DATA_SETUP.md`.

## Owner admin panel (2026-12-11)

`/admin/` (`src/pages/admin.astro` → `src/views/Admin.astro`) is the single
owner tool: English UI with Bengali helper labels, `noindex`, unlinked, and
excluded from the sitemap. It is **not** part of the bilingual catch-all
route and has no Bengali twin.

- **Writes go through one Vercel function** (`api/admin.js` →
  `api/_lib/handler.mjs`), never from the browser. Each save is a GitHub
  Contents-API commit to `main` (`admin: … by jubyarmolla87@gmail.com`) —
  the commit is the publish step (Vercel rebuilds) and the audit trail.
  Firestore was rejected for job data: the static build publishes from
  Markdown, so a second store would never go live without a build trigger.
- **Access is enforced server-side.** The handler verifies the Firebase ID
  token against Google's JWKS (`api/_lib/auth.mjs`, Node crypto, no new
  dependency) and requires the hard-coded `ADMIN_EMAIL`
  (`jubyarmolla87@gmail.com`) **before** the GitHub client is constructed.
  Any other account gets 403 and can change nothing; the UI denied screen
  only mirrors this. `tests/admin.test.mjs` proves the denial with
  self-signed tokens (expired/wrong-aud/tampered rejected, non-owner 403
  with zero GitHub calls).
- **The only credential is server-side:** `ADMIN_GITHUB_TOKEN` (fine-grained
  PAT, Contents read/write on this repo only) plus `FIREBASE_PROJECT_ID`,
  set by the owner in Vercel Production env vars — never `PUBLIC_`-prefixed,
  never in the repo, never in client code. Missing token ⇒ honest 503 /
  "server setup needed" panel. Setup: `docs/ADMIN_PANEL_SETUP.md`.
- **Validation is one shared rule set** (`src/lib/admin/job-validation.mjs`)
  used by the form and the server, mirroring the Zod schema + superRefine
  gates (level C never published, published needs approval + applicationUrl,
  restricted postings keep `restrictionNote`, evidence quotations required)
  plus https-only URLs and registry-backed country/sector/language/route
  checks. `src/lib/admin/job-markdown.mjs` parses/serialises frontmatter and
  round-trips every real job file in tests; `src/lib/admin/registries.mjs`
  is a generated snapshot for the server (regenerate with
  `scripts/generate-admin-registries.mjs` after registry changes; the test
  fails on drift). Unpublish = draft + `closedAt` today; re-verify =
  `lastVerifiedAt` today + 7-day `reviewDueAt`, applied server-side to the
  file as stored in GitHub.
- **Site settings without code** live in `src/data/admin-settings.ts`
  (homepage announcement EN+BN, rendered by `Home.astro` only when both are
  set; the four community URLs read by `src/data/community.ts`). The admin
  API rewrites that one file; invite URLs must pass the same allowlist as
  `community.ts`.
- **Drafts are never embedded in the page.** Job data is fetched from the
  API only after owner verification, so removing `api/` + the admin page
  leaves the public static site working unchanged (documented rollback).
- **Batch approve/publish (Batch 33):** pending batches live as draft job
  files plus `src/data/pending-batches.json` (imported by nothing public, so
  pending jobs can never leak into listings/sitemap/RSS/counts). Intake
  (`src/lib/admin/batch.mjs`) forces drafts, refuses demo/Level-C records,
  and blocks the whole batch on any duplicate (id, applicationUrl,
  title+company) or validation error. Approve re-validates every selected
  job from its stored file (`validateJobForPublish`: expired deadline,
  overdue review, closed, demo all block), then commits all files +
  manifest in **one** Git Data commit (`commitFiles` in `github.mjs`, ref
  update `force: false` = compare-and-swap; a moved `main` aborts 409 with
  zero files changed). Reject deletes the never-published draft + manifest
  entry in one commit, and refuses published jobs. The big top-of-panel
  “Approve & Publish” button + confirmation dialog is the owner's final
  approval — no second approval elsewhere. Tests: `tests/admin-batch.test.mjs`.

## Primary domain (2026-12-12)

`https://fiwfhly.cv` is the canonical production host everywhere (code
defaults in `astro.config.mjs` / `src/data/site.ts`, `PUBLIC_SITE_URL`);
`https://fiwfh.vercel.app` remains a working **secondary** domain on the same
Vercel project and serves the same build with canonicals pointing at the
primary. Auth is domain-agnostic: `createAuthController` derives
`authDomain` from `window.location.hostname` at runtime, so the same-origin
`/__/auth` handler works on either host — but the owner must still (a) point
registrar DNS at Vercel, (b) set `PUBLIC_SITE_URL=https://fiwfhly.cv` in
Vercel Production env and redeploy, (c) add `fiwfhly.cv` to Firebase
authorized domains + register its `/__/auth/handler` OAuth redirect URI, and
(d) add `fiwfhly.cv/*` to the browser API-key referrer restriction. Dated
deployment records in historical docs keep the host that was live at the time.

## Where the detail lives

- `docs/AI_CONTEXT.md` — verified current-state context for a new session.
- `docs/project-execution/MASTER_EXECUTION_STATUS.md` — the single source of truth
  for current numbers, HEAD and open states. Every other status snapshot is
  historical; if they disagree, this file and a fresh command win.
- `docs/project-execution/ROLLBACK_AND_ARCHITECTURE.md` — batch-to-commit map,
  how to revert one batch, and the evidence-first rule for restoring a hidden job.
- `docs/project-execution/SECURITY_AUDIT_2026_12.md` — exposed-secret scan,
  `npm audit` advisories, Firestore rules review and the CSP `'unsafe-inline'`
  limitation. A record of checks run, never a security certification.
- `docs/project-execution/PERFORMANCE_BUDGET.md` — the seven static weight limits
  enforced by `npm run qa:budget`, plus the surfaces that are **NOT TESTED**
  (forced-colors, real screen readers, Lighthouse/CrUX).
- `docs/project-execution/DEPENDENCY_TRIAGE.md` — the vulnerable packages
  classified runtime / build-time / dev-only, with the rejected downgrade fixes.
  Batch 19 applied owner decision B-10 (P0–P4): `npm audit` went 24 → 14, with 0
  critical and 0 high; the 14 left are the local `firebase-tools` CLI chain and
  wait on upstream releases, not on an owner decision.
- `docs/project-execution/AUTOMATION_ARCHITECTURE_PROPOSAL.md` — proposed only:
  scheduled rebuild + human merge recommended, Firestore delivery rejected,
  nothing activated.
- `docs/project-execution/FINAL_COMPLETION_STATUS_REPORT.md` — VERIFIED /
  VERIFIED WITH LIMITS / NOT VERIFIED / DEFERRED / NEEDS THE OWNER, and the
  definition of done. The project is **not** declared complete.
- `docs/project-execution/FINAL_OWNER_DECISION_SUMMARY.md` — the one-page, ordered
  decision list (B-02 → B-11/B-05 → B-08 → B-10 → B-03/04/06 → B-07/S-1) with
  runbook section links and the state if nothing is decided.
- `docs/project-execution/OWNER_ACTION_RUNBOOK.md` — one section per open blocker:
  why it matters, where to click, exact steps, what may be shared, what must stay
  secret, and how to verify. No credential is stored in it.
- `docs/project-execution/CLEAN_CLONE_VERIFICATION.md` — measured proof that the
  committed repository passes **227/227** without the 9 untracked collector tests
  (working tree: 236 = 227 tracked + 9 untracked).
- `docs/reports/FIWFH-v3.0.0-final-report.md` — the 3.0.0 release record (Bengali):
  what was built, what was verified, what is still open.
- `docs/AUTH_SETUP.md` — Firebase project, Google provider, authorised domains,
  Vercel variables, and the exact steps to verify a real sign-in.
- `docs/ADMIN_PANEL_SETUP.md` — /admin/ architecture (GitHub-commit writes via
  the Vercel function, server-side owner allowlist), the owner's exact
  GitHub-token + Vercel env steps, troubleshooting and rollback.
- `docs/USER_DATA_SETUP.md` — storage adapters, the Firestore flag and the
  owner's external setup steps for persistence, alerts and community links.
- `docs/OWNER_SETUP_GUIDE.md` — the single ordered checklist for the owner's
  future external actions (nothing to do now).
- `docs/PHASES_1_5_FINAL_COMPLETION_REPORT.md` — the earlier 2026-11-20 audit.
- `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md` — the current measured
  audit, status labels, QA results and the owner-action checklist.
- `docs/FIRESTORE_RULES_CLI_WORKFLOW.md` — rules-only Firebase CLI workflow
  (project `fiwfh-e4486`, `(default)` database); rules were published 2026-11-21.
- `docs/ACCOUNT_OWNER_VISIBILITY.md` — where registered users and their
  Firestore document (`users/{uid}`) appear in the Firebase Console.
- `docs/GA4_SETUP.md` — GA4 property `G-MH19HFP8FF`, single `gtag.js` tag in
  `MainLayout`, private-page exclusion, privacy defaults and owner verification.
  Analytics is off in preview builds; no consent banner was added.
- `docs/TECHNICAL_LIMITATIONS.md` — the standing gaps (hero image, country
  imagery, CSP, device testing, unverified routes).
- `docs/THEME_AND_LANGUAGES_BN.md` — how dark mode and language requirements work.
- `docs/VERCEL_DEPLOYMENT_BN.md` — live hosting, env vars, headers, redeploy.
- `PROJECT_STATUS.md` — status table and known limitations (its link count may
  lag behind the latest `npm run check:links` output).
- `docs/IMAGE_ASSET_SOURCES.md` — every image and its licence.
