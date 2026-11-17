# Changelog

All notable changes to FIWFH are recorded here.

## [3.5.2] - 2026-11-17 — mobile hero image source and layout correction

### Fixed
- **Root cause of the "old collage on mobile" reports:** the hero used
  non-versioned filenames (`hero-480/640/886.webp`, fallback `hero.webp`).
  Those files were originally generated from
  `assets/source/hero-owner-original.jpg` (the Big Ben / Colosseum collage) by
  the old `encode-hero.mjs`, while `make-new-brand.mjs` generated the clean
  airport crop from `docs/new images/new hero image.png`. Two scripts wrote the
  same filenames from two different sources, so a stale CDN/browser copy or a
  future run could reintroduce the old collage.
- Every responsive candidate now comes from **one approved source** (the clean
  airport/traveller crop of `docs/new images/new hero image.png`) and uses
  versioned names: `hero-v2-480.webp`, `hero-v2-640.webp`, `hero-v2-886.webp`
  plus fallback `hero-v2.webp`. Both generator scripts were updated, so a
  rebuild cannot overwrite them with the old image. The legacy non-versioned
  files remain on disk but are no longer referenced.
- `src/data/images.ts` no longer describes Big Ben / the Colosseum as the hero.
- Mobile hero is stacked again instead of the cramped side-by-side layout:
  full-width headline, description directly beneath it, compact 4:3 traveller
  card, a one-line AI disclosure, then both CTAs. The 2×2 trust grid, the
  desktop integrated hero and the arc removal are preserved.

### Verified
- Mobile DPR1 selects `hero-v2-480.webp`, mobile DPR2 and desktop select
  `hero-v2-886.webp`; all return HTTP 200 and derive from the approved source.
  No Big Ben/Colosseum asset is referenced anywhere in `src/`.
- `astro check` 0/0/0; 97/97 tests; 409 pages; 96,271 links clean;
  `qa:visual` 190 renders / 0; `qa:interaction` 70/70; `qa:cross` 66+33 / 0;
  `qa:apply` 379/379; **live QA after deploy 33/33**. Screenshots at
  360/390/430/768/1366/1440 inspected.
- Commit `3b3f3b5`, production deployment
  `dpl_6R9wgtcsL3gULdvsuPmPz5Psziy8` /
  `fiwfh-9pdgb3xzn-jubayer15.vercel.app`, READY at
  https://fiwfh.vercel.app. Live mobile DPR1 selects `hero-v2-480.webp`,
  DPR2 and desktop select `hero-v2-886.webp`; both 200 with the approved
  traveller/airport image.

## [3.5.0] - 2026-11-17 — homepage redesigned to match the reference

### Changed
- The working job search moved from inside the hero to a full-width band
  directly below it, with keyword, **Select Country**, Job Category and a
  **Find Jobs** button. Same GET form, query parameters and `/jobs/` destination
  as before — no duplicate or decorative search component.
- Trust indicators are now four balanced items with short, honest descriptions:
  Verified Sources, Bangladeshi-Friendly Guides, Free & Open for All and
  Application Support ("Guidance for every application step", not a job or visa
  guarantee).
- Popular searches are eight real links: Bäcker (Bakery), Ausbildung, Nursing,
  Caregiver, Electrician, Hotel & Hospitality, Malaysia and Germany.
- Popular Destinations now shows the six reference countries (Germany, UAE,
  Saudi Arabia, Qatar, Malaysia, Singapore) with existing licensed photos,
  flags, derived job counts and a working View All Countries link. No fake job
  counts are implied.
- Mobile hero is compact: the heading sits beside the traveller portrait,
  followed by the description, both CTAs and the trust items. The single
  airport/traveller asset is used at every width; no landmark collage and no
  AI-disclaimer removal (the supplied source is AI-generated).

### Verified
- `astro check` 0/0/0; 97/97 tests; build 409 pages; 96,271 links clean;
  `qa:visual` 190 renders / 0 problems; `qa:interaction` 70/70; `qa:cross`
  66 renders + 33 checks / 0 problems; `qa:apply` 379/379; **live QA 33/33**.
- Commit `f72e4e6` pushed to `main`. Production deployment
  `dpl_2D5UV3w3Dg4PgqHcAixFuXs98hh8` /
  `fiwfh-f84pocqbe-jubayer15.vercel.app` READY at
  https://fiwfh.vercel.app (also auto-created from the git push as
  `dpl_3gsjcejBfGiHvF3XK4Z7DcCSvTKt`). Live pages `/`, `/bn/`, `/jobs/` all
  HTTP 200 with four trust items, six destinations and the new search band;
  no horizontal overflow at 1366/1440/390/430 px.

## [3.4.0] - 2026-11-17 — real international job integration (68 verified jobs)

Phase 1 and 2 of the real-job programme, based on the country-by-country audit
in `docs/job-research/2026-11-17-real-job-audit.md`. Country registry, routes,
SEO, ENG/BN switch, dark mode, Apply Now and the 12 named demo fixtures are
unchanged.

### Added
- 65 real published job records from webfetch-verified live vacancies, bringing
  the directory to **68 real jobs across 37 countries** (the 3 earlier Canada
  postings were re-verified on the original source). 39 records are level A
  (official employer/government source) and 29 are level B (recognised platform
  or data mirror with a named employer). No source was invented and no salary,
  sponsorship or eligibility claim was added without evidence.
- Structured, evidence-backed fields: `internationalApplicants` (+ quoted
  evidence), `bangladeshEligible`, `visaSupport` (+ evidence),
  `experienceLevel`, `sourceKind`, `restrictionNote` and `closedAt`. All default
  to the honest "unknown" / "not stated" values. 9 postings are open to
  international applicants, 7 are explicitly restricted (citizenship, existing
  work rights, local-only), 4 state employer visa/work-permit assistance.
  **No source explicitly names Bangladesh**, so no job claims Bangladesh
  eligibility.
- Four new job filters — international applicants, Bangladesh eligibility, visa
  support and experience level — each shown only when a published job carries
  that value. Restricted postings are labelled on the card and explained on the
  detail page; they are never presented as international opportunities.
- Derived `jobStatus()` (active / expired / closed / verification-required) and
  three new unit tests: derived status, duplicate-vacancy detection and
  evidence requirements for restricted / visa-assisted records.
- QA scripts now derive their expected counts from the content collection
  instead of hard-coded 15/3/1 numbers.

### Verified
- `astro check` 0/0/0; unit tests 97/97; build 409 pages; link/policy check
  409 files and 96,281 links clean; `qa:visual` 190 renders, 0 problems;
  `qa:interaction` 70/70; `qa:cross` 66 renders + 33 checks across Chromium,
  Firefox and WebKit, 0 problems; `qa:apply` 379/379 (68 real jobs, 12 demos).
- **Deployed to production in two steps on 2026-11-17.** `a6829aa` (the job
  integration) as `dpl_Aiw8pNUkevtcHi7aB7dtARdJkYp4` /
  `fiwfh-i1gd7fic3-jubayer15.vercel.app`, then the hero-asset consistency fix
  `e2850e5` as `dpl_CgZqmLmsHKXTQd4pNVWXx9x3MJkM` /
  `fiwfh-r954o5k0k-jubayer15.vercel.app`. Both READY and aliased to
  `https://fiwfh.vercel.app`; `npm run qa:live` **33 / 33** after each deploy.
  Git integration remains unchanged (`createDeployments = disabled`), so the
  CLI was used and `origin/main` is still behind local `main`.
- 29 `docs/screenshots/production/` captures refreshed from the deployed site.

## [3.3.2] - 2026-11-16 — responsive header fix and a compact phone hero

Polish on top of 3.3.1. No job, employer, salary, visa rule, country, sector or
work-route record changed. Every route, canonical URL, hreflang pair, sitemap
entry, RSS item, JSON-LD block and Apply Now destination is unchanged.

### Fixed
- **560–767px header.** Between the phone layout (≤559px) and the desktop header
  (≥768px) the raster lockup, its one-line description and the five controls
  (search, notification, theme, ENG/BN, menu) could not share the row. The
  description shrank to its longest word, wrapped onto four lines and spilled
  out from under the search button — visible at 560–640px, and present in
  production v3.3.0 as well. `.brand-tagline` and `.brand-divider` are now
  hidden below 768px, so the header carries the lockup, the FIWFH wordmark
  inside it and every control, with 41px to spare at 560px and no overlap. The
  row returns to its 64px height (the four-line description had stretched it to
  72px) and the description comes back at 768px, where it fits on two lines.

### Changed
- **The phone hero photograph is 4:3, not 4:5.** At 4:5 the photograph alone was
  taller than a 390×844 screen, so "Find Jobs Now" and "Application Guide" both
  sat below the fold (y≈893 at 390px). The card is now 4:3 with
  `object-position: 58% 14%`: the whole head, the backpack and the Departures
  sign stay in frame, the crop only trims the lower body, and there is no extra
  zoom because `cover` is width-driven. Both buttons are now inside the first
  screen — 680–732 and 744–798 at 360px, 702–754 and 766–820 at 390px — and the
  hero band drops from 1439 to 1248px at 390px. The order is unchanged
  (headline → lede → photograph → CTAs → trust row → search card) and the
  search card keeps its position directly below the trust row.

### Verified
- `astro check` 0 errors / 0 warnings / 0 hints (84 files); unit tests 94/94;
  build 279 pages; link/policy check 279 files and 64,151 links clean;
  `qa:visual` 190 renders, 0 problems; `qa:interaction` 70/70; `qa:cross`
  66 renders + 33 homepage checks in Chromium, Firefox and WebKit, 0 problems;
  `qa:apply` 54/54.
- Header measured at 360, 390, 560, 600, 640, 700, 767 and 768px, in English and
  Bengali, light and dark: 0 horizontal overflow, 0 overlapping controls, 0
  console errors, and the tagline hidden exactly below 768px.
- Screenshots regenerated: 24 homepage phone captures (360/375/390/414, both
  languages, both themes, plus the two 390 full-page captures).
- **Deployed to production on 2026-11-17 00:08 BST (2026-11-16 18:08 UTC).**
  Deployment `dpl_DvizV8cREtSKkZbhtE29LsPid7U8` at
  `https://fiwfh-uu6vlngqg-jubayer15.vercel.app`, target `production`, state
  READY, source commit `bfcb1e71ddee043a185cd2aca94ddbf9dabec55a`, aliases
  including `https://fiwfh.vercel.app`. Published with
  `npx vercel deploy --prod` because Git-triggered deployments are disabled on
  this Vercel project (`gitProviderOptions.createDeployments = disabled`); that
  setting was deliberately left unchanged. `npm run qa:live`: **33 / 33** checks
  passed. All 29 `docs/screenshots/production/` captures were refreshed from the
  deployed site.

## [3.3.1] - 2026-11-16 — homepage corrections: hero crop, phone hero, hero search, ENG/BN

Corrections to the 3.3.0 homepage. No job, employer, salary, visa rule, country,
sector or work-route record changed. Every route, canonical URL, hreflang pair,
sitemap entry, RSS item, JSON-LD block and Apply Now destination is unchanged.

### Fixed
- **Desktop hero crop.** The portrait photograph was positioned at `58% 24%`,
  which trimmed 19px from the top of the 720×678 desktop band and cut the top of
  the traveller's hair. It is now anchored at `50% 0%`, so the whole head is in
  frame at 1280, 1440 and 1920px; the extra trim comes from the bottom of the
  backpack, where nothing is lost. The stacked 5:4 card below 1180px uses
  `58% 0%` for the same reason.
- **Phone hero photograph.** At 390px the photograph sat after the copy, the
  CTAs, the trust row and the search card — at y≈890, below the first screen —
  so the phone hero looked image-less. Below 760px the two wrappers are flattened
  with `display: contents` and the hero becomes one grid: headline, lede,
  photograph, actions, trust row, search card. The photograph now starts at
  y≈393 and ends at y≈841 on a 390×844 screen, without moving a node in the HTML
  or changing the tablet/desktop composition.
- **Hero search on phones.** `.hp-hero-copy .hp-search` (two classes) outranked
  the plain `.hp-search` rules in the 980px and 560px media queries, so the
  three-column desktop grid survived on a phone: the keyword field collapsed to
  34px and its input to 4px. The stacked rules now match that specificity. At
  390px the field is 328px wide and the form submits `q` + `sector` to `/jobs/`.
- **Dark-mode phone header.** `[data-theme="dark"] .brand-logo-dark`
  (specificity 0,2,0) beat the ≤559px `.brand-logo-img { display: none }`
  (0,1,0), so the full raster lockup came back on a phone in dark mode and
  overlapped the theme and language controls. The phone rule now names both
  variants.

### Changed
- **Language selector is ENG / BN.** The header's `Language: English` dropdown
  trigger is replaced by two always-visible links, `ENG` and `BN`, with the
  active language as a filled blue pill (`aria-current="true"`). Each link points
  at the same page in its language (`alternates(path)`), so switching keeps the
  route. English remains the default at `/`; Bengali stays at `/bn/`; there is no
  stored preference and no redirect.
- **The full language drawer moved to the footer.** The header trigger is gone,
  but the 46 job languages (with flags and live counts) and the two interface
  languages are still reachable from every page through the footer's
  "All languages" button, which opens the same drawer. The footer inline
  switcher now also reads `ENG / BN`.
- The hero's thin arc echo is hidden below 1180px, where the photograph is a
  rounded card and the line used to draw across the picture.

### Verified
- `astro check` 0 errors / 0 warnings / 0 hints (84 files); unit tests 94/94;
  build 279 pages; link/policy check 64,151 links clean; `qa:visual` 190 renders
  clean; `qa:interaction` 70/70 (three new checks: the header switch, the BN→ENG
  round trip on a deep route, and the phone hero search); `qa:cross` 66 renders +
  33 homepage checks across Chromium, Firefox and WebKit, 0 problems; `qa:apply`
  54/54.
- Not deployed in this session. Commit `2a94e46`. `npm run qa:live` must be re-run
  after the deploy.

## [3.3.0] - 2026-11-15 — new logo, clean hero photograph, Apply Now, calmer surfaces

Released straight to `main` and deployed to production. Presentation, branding
and application-flow work only: no job, employer, salary, visa rule or country
registry entry changed, and no new real job was invented.

### Added
- **New FIWFH logo, from the owner's artwork.** `scripts/make-new-brand.mjs`
  turns the supplied 2172×724 PNG into transparent, trimmed assets: the header
  lockup (`fiwfh-logo.png`), a dark-theme re-inked twin
  (`fiwfh-logo-dark.png`), the full banner with its gradient ribbon
  (`fiwfh-logo-full.png`), and mark/wordmark crops. The white background is
  removed by a border flood fill, so the white grid lines inside the globe
  survive; the ribbon is cut away because the header already renders that line
  as real translated text. A hand-authored vector mark
  (`public/brand/fiwfh-mark.svg`) is the source for the favicon, the manifest
  icons and the compact phone lockup — a faithful simplification, not a trace.
- **Phone lockup.** Below 560px the full raster no longer fights the theme,
  language and menu controls: the compact mark plus a plain FIWFH word is shown
  instead, so nothing clips or overlaps. The accessible name stays on the brand
  link.
- **Apply Now.** Every real job now carries two prominent application actions —
  the existing hero button and a new one at the end of the application panel,
  next to the instructions. Both open the verified destination in a new tab
  with `rel="noopener noreferrer nofollow"`, both name the destination host
  ("Opens: jobbank.gc.ca"), and both are disabled with an honest explanation
  when no verified link exists (demo or closed records).
- **`qa:apply`** — 54 checks over the built site: every published real job has
  a working, safe outbound link; the destination host is printed; the in-body
  action matches the hero action; no `javascript:`/`data:` URLs anywhere; demo
  records show the badge, carry no link and explain why.

### Changed
- **Hero photograph.** The supplied hero image carried AI-gibberish headline,
  paragraph, fake logo and fake buttons across its left half. Image credits are
  unavailable (`Insufficient credits`), so the photograph is cropped instead of
  inpainted: only the clean right side (the traveller, the terminal, the
  Departures sign, the control tower) ships, at 480/640/886px WebP. Nothing
  generated is displayed as text; every word on the page is real HTML/CSS.
- **Hero layout.** The search card moved from below the feature cards into the
  hero, where a job seeker looks first (the same working GET form to `/jobs/`,
  same `#hero-q` label). The photograph takes 50% of the band on desktop, a
  centred 640px card at tablet widths and a 4:5 portrait crop on phones, so the
  traveller stays visible at every size.
- **Feature cards.** Five saturated card backgrounds became white surfaces with
  one coloured icon each (tone in the icon circle, border on hover, dark-theme
  variants). The page now has a single visual hierarchy instead of a colour
  wheel.
- **Brand text.** `SITE.fullName` and the web manifest now read "Foreign
  International WorkFinder Hub", matching the owner's logo, instead of "Free
  International Work Finding Helper".
- **Account label.** The header/footer link to the account page says "Sign in"
  ("সাইন ইন") rather than "My profile": Firebase is still unconfigured, so a
  logged-out visitor must not be shown a profile that cannot exist.
- **Search placeholder** shortened so it no longer clips inside the hero card.

### Fixed
- Mobile header no longer clips the wordmark behind the theme toggle.
- The hero photograph is no longer stretched into a 16:9 letterbox that showed
  a forehead at tablet widths.
- `qa:interaction` reset check is no longer flaky: it waits for the list to
  re-render before reading the count.

## [3.2.1] - 2026-11-15 — homepage quick-tools bar

Released straight to `main` and deployed to production. Presentation and
navigation only; no data or feature changed.

### Added
- **Quick-tools bar (`nav.hp-tools`).** The reference layout's five-tile pill
  bar under the destination row: Job Alert, Save Jobs, Cost Calculator,
  Verify & Avoid Scams, Job Insights. Every tile is a real link to a page that
  exists — community (where the update channels live), the account page, the
  official-cost guide, the verification pages and the sectors index. No alert
  service or saved-jobs storage exists, so those two tiles point at the
  community and account pages and their descriptions say so, instead of
  promising features that are not built. New `home.tool*` i18n keys
  (bn/en); icon tones blue/pink/teal/green/purple with dark-theme variants.
  Two tiles per row below 1100px, one below 760px.

## [3.2.0] - 2026-11-15 — owner's reference layout v7: brand lockup, Tools nav, strip

Released straight to `main` (commit `e820986`) and deployed to production.
No job, employer, salary, visa rule or country registry entry changed — this
release is presentation and navigation only, and every number shown is still
derived from the registries.

### Changed
- **Header brand.** The owner-supplied PNG lockup (globe + FIWFH +
  "Foreign International WorkFinder Hub", background removed, cropped before
  the divider at x=719 of the 1224×154 original) is now the brand of record in
  `public/brand/fiwfh-logo.png`, with a light-informed dark-theme twin
  (`fiwfh-logo-dark.png`; the wordmark is re-inked light, the globe keeps its
  colours). The divider and the one-line description ("Global Jobs for
  Bangladeshi Professionals" / Bengali equivalent) are real translated text
  beside the image, hidden below 1180px.
- **Typography.** Poppins 400–800 (latin subset) is self-hosted in
  `public/fonts/` with its OFL file; Bengali still renders in the
  Hind Siliguri/Noto stack. `--font-en` is Poppins-first.
- **Header search.** The always-visible `.header-search` form row is gone; the
  search is an icon button that opens the same `#site-search` dialog phones
  use. Empty "Any country/sector" selects in the dialog no longer reach the URL
  as `country=&sector=`. Below 560px the icon folds away (the measured row
  cannot fit logo + search + theme + language + menu at 390px); real search
  forms remain on the jobs page and the homepage card.
- **Navigation: 8 → 7 destinations.** Visa & Migration and Resources merge into
  a "Tools" dropdown (`nav.tools`, icon: grid) placed between Guides and
  Community, carrying the visa guides, the resources directory and the
  safety pages — every child is a real page. The mobile panel, footer and
  every QA script were updated in lockstep.
- **Decorative bell.** The reference layout's alert bell is a non-interactive
  `span` with a red dot (`aria-hidden`): no alert system exists, so it must not
  look clickable. Hidden below 560px.
- **Homepage (1400px container on `html[data-page="home"]`).**
  - Hero: headline to `clamp(…, 3.25rem)` (~52px), the primary CTA is a purple
    gradient pill (`.hp-hero-cta`, distinct from the site's blue `.btn-accent`),
    trust labels enlarged, and the owner's 886×408 illustration renders at 56%
    width with a thin arc echo outside the curved edge
    (`hero-320/640/886.webp`; the 960/1280/1671 generations were deleted).
  - Feature cards: icons drawn bare at 34px (no circle), cards ~132px tall.
  - Destinations: larger cards with always-derived counts — a country with no
    live listing now reads "0 jobs" instead of its region name.
  - **Strip.** The old stats band is replaced by a five-figure strip under the
    destinations: 3 verified jobs, 61 destinations, 11 guides, 16 job sectors,
    5 quick language filters — bold number, label, one-line description.
  - The search card moved below the strip (off the reference first screen);
    region chips follow the strip.
  - A functional scroll arrow appears next to the destination row below 1180px
    only (at full width the row fits, so an arrow there would be dead).
- **QA scripts** updated in lockstep: `qa-interaction.mjs` expects the seven
  destinations and drives the dialog search (`[data-search-open]` →
  `#site-search-q`); the i18n image test follows the new hero widths.

### Fixed
- Mobile header overlap: with the bell added, 390px could not fit the row and
  the search icon sat on top of the logo (brand measured shrunk to 122px while
  the image overflowed to 148px). The bell and the search icon now fold away
  below 560px and the logo renders full-width.

### Verified
- `npm test` 90/90 · `astro check` 0/0/0 · build 279 pages · `check:links`
  63,583 links clean · `qa:visual` 190 renders clean · `qa:interaction`
  64/64 · `qa:cross` 66 renders + 33 homepage checks across Chromium/Firefox/
  WebKit · `qa:live` 32/32 on production after deploy.

## [3.1.0] - 2026-11-14 — reference hero, eight-destination row, production release

Released from `release/v3.0.0` on top of the 3.0.0 work (PR #7), merged to
`main` and deployed to production at <https://fiwfh.vercel.app>. This release
finishes the homepage redesign against the owner's reference image, hardens the
QA suite, and changes no job, employer, salary, visa rule or country registry
entry. Full detail is in `docs/reports/FIWFH-final-production-report.md`.

### Changed
- **Hero composition.** The photograph is no longer a rounded card next to the
  copy: it fills the whole right side of the band (52% wide, absolutely placed)
  and joins the background through a large concave left edge, as in the
  reference. The copy column is capped at 520px so it can never reach the curve;
  below 1180px the band stacks (copy, then a 16:9 banner) instead of squeezing
  both columns. The eyebrow badge, the decorative bottom curve and the separate
  caption line are gone; the credit is now a translucent pill on the image and a
  plain line under it on narrow screens.
- **Hero copy.** Headline "Find Verified Foreign Jobs & Build Your Global
  Career" (Bengali: "যাচাই করা বিদেশি চাকরি খুঁজুন, গড়ুন আপনার বৈশ্বিক
  ক্যারিয়ার"), the reference lede, briefcase/arrow and book icons on the two
  CTAs, and the three trust items with coloured circular icons (shield green,
  community teal, bolt orange).
- **Five feature cards** are centred (icon, title, text), use a 46px circular
  icon and no longer carry a decorative arrow; the colour set and the
  non-link "Support FIWFH" card are unchanged.
- **Popular Job Destinations** is now the reference's eight-country row in its
  order — UAE, Saudi Arabia, Qatar, Malaysia, Singapore, Germany, Canada, United
  Kingdom — with the flag inside the card body, a short display name (UAE, UK)
  and only a **real** job count (Canada 3); countries without a live vacancy show
  their region instead. Desktop is an 8-up grid; below 1180px the row becomes a
  snap-scrolling strip of 132–148px cards, which the brief allows.
- **Section head** for destinations: a plane tile, the heading, and "View All
  Countries" as a bordered pill button instead of a text link.
- **Search card** no longer overlaps the hero (`margin-top: 24px`, 18px on
  mobile), because the hero photograph now runs to the band's bottom edge.
- **Hero image `sizes`** now matches the real layout (`52vw` above 1180px,
  `100vw` below), so browsers pick the right WebP variant.

### Added
- **`qa:visual` covers 1536px and 1920px** as the brief requires (190 renders)
  and ignores elements inside a deliberate horizontal scroll strip when it looks
  for overflow, while still failing any render whose document is wider than the
  viewport. The report states how many elements were reached by scrolling.
- **Thirteen job-filter checks in `qa:interaction`**: country, sector,
  verified-only, salary range → empty state, "clear all", the empty-state reset,
  the reset button and a filtered Bengali count, on top of the existing theme,
  language-menu, header and navigation checks (64 checks in total).

### Fixed
- **`home.heroTitleTail` / `home.heroKicker` removed** after the redesign left
  them unused; the i18n test that forbids empty strings caught the leftover
  empty value.
- **Duplicate `.hp-feature.is-violet` rule** removed (the purple card uses
  `.is-purple`).

### QA (this release)
- `npm test` 90/90 · `astro check` 0 errors · build 279 pages ·
  `check:links` 63,025 links, 0 problems · `qa:visual` 190 renders, 0 problems ·
  `qa:interaction` 64/64 · `qa:cross` 66 renders + 33 homepage checks across
  Chromium/Firefox/WebKit, 0 problems · `qa:live` **32/32** on the production
  deployment, plus 15 production page captures with 0 problems. Full detail:
  `docs/reports/FIWFH-final-production-report.md`.

## [3.0.0] - 2026-11-14 - country → work route → job, homepage reference pass

Released from `release/v3.0.0` (branched from `main` at `b16adf4`;
`backup/pre-3.0.0` keeps that commit), opened as **PR #7** and pending owner
approval before merge. The release adds the missing middle layer
between a country and its vacancies — a verified **work route** (visa or
programme) with its own page and job categories — and moves the homepage closer
to the owner's reference image. No job data, country registry, route URL or
Firebase state was changed. Full detail is in
`docs/reports/FIWFH-v3.0.0-final-report.md`.

### Added
- **Work-route registry** (`src/data/work-routes.ts`): nine routes across five
  countries, each written from official portals that were opened on 2026-11-14.
  Japan: SSW, TITP. Germany: Ausbildung, Skilled Worker, FSJ, BFD. South Korea:
  EPS. Canada: TFWP. United Kingdom: Skilled Worker. Every route carries a kind
  (`work-visa`, `employer-sponsored`, `training-programme`, `volunteer-service`,
  `points-based`), eligibility, education, language, an age rule **only where the
  official source states one**, pay and permit notes, ordered application steps,
  job categories, official sources, warnings and a `lastCheckedAt` date.
- **Route pages** at `/{lang}/countries/{country}/routes/{route}/` and
  **category pages** at `.../routes/{route}/{category}/`. A category page is
  generated only when at least one verified vacancy is mapped to it (three in
  Canada today), so no empty "jobs" page is published. One view
  (`src/views/RouteDetail.astro`) serves both.
- **Country page routes panel.** Countries with verified routes list them as
  cards with a real open-vacancy count; the other 56 countries render an honest
  "work routes not verified yet / research required" panel that names no visa.
- **Job → route mapping.** `workRoute` / `workCategory` are optional job fields,
  validated in `src/content.config.ts` against the registry *and* the job's own
  country. A demo record is rejected outright, so a fixture can never appear on a
  verified route. The three real Canada jobs are mapped to `canada-tfwp`
  (`food-service`, `construction`, `hospitality`); every demo record stays
  unmapped.
- **`tests/work-routes.test.mjs`** (12 tests): id/slug shape and uniqueness,
  country and sector references, bilingual copy, https sources, kind wording
  (volunteer services and training programmes must not describe themselves as
  ordinary work visas), the lookup helpers, and the job-file mapping rules.
- **Two country photographs**: Ottawa from Parliament Hill (Salwa Farwaneh
  Dameh) and the Bridge of Sighs, Oxford (Michael D Beckwith), both Wikimedia
  Commons **CC0**, stored locally as WebP at 320/640 px, 16:10, with bilingual
  alt text. The licence register is regenerated by
  `node scripts/fetch-images.mjs --only=countries`.
- **Homepage reference elements**: "Find Jobs Now" + "Application Guide" CTAs
  under the hero, the trust trio Verified Sources / Bangladeshi-Friendly Guides /
  Free & Open for All, the five reference cards in reference order and colour
  (Browse Jobs green, Visa & Immigration orange, Guides & Resources blue, Join
  Community purple, Support FIWFH pink), and nine destination cards with
  photographs, flags and counts.

### Changed
- **Homepage headline** flows without a forced line break and the hero CTA pair
  replaces the single-button gap; the hero photograph, copy and caption are
  unchanged.
- **"Support FIWFH" is an informational card, not a link.** There is no donation
  page and no payment system, so the card says the site takes no donations and
  that reporting or sharing a verified listing is the way to help.
- **Demo listings no longer inflate homepage counters.** Destination and sector
  cards count only non-demo vacancies and fall back to the region name / "No live
  listing yet" when there are none. The language panel prints no job count at all
  (those numbers came from demo records); it still links to the language filter
  and falls back to six common destination languages when no listing carries a
  structured language code.
- `qa:visual` now sweeps the route page, a route category page and a
  research-required country page (182 renders); `qa:cross` adds two route pages
  (66 renders). `qa:interaction` no longer expects a job count on the homepage
  language card.

### Verification
- `npm test`: **90 / 90** (12 new).
- `npm run check`: 0 errors, 0 warnings, 0 hints across 82 files.
- `npm run build`: **279 pages** (255 + 24 route/category pages).
- `npm run check:links`: 279 files, 63,031 internal links, 0 problems.
- `npm run qa:visual`: **182 renders** (light + dark, 8 widths, 2 languages),
  0 problems; screenshots inspected.
- `npm run qa:interaction`: **51 / 51** checks.
- `npm run qa:cross`: 66 renders across Chromium, Firefox and WebKit, 0 problems.

### Known limitations
- **Five countries have verified routes; 56 do not.** Their country pages say so
  instead of listing a guessed visa category.
- **Route copy avoids volatile numbers** (salary thresholds, fees, processing
  times) on purpose and points at the official portal for the current figure. Age
  rules appear only where the official source states one.
- **Only three vacancies are mapped to a route.** The other nine published
  records are demo fixtures and are deliberately unmapped; no real vacancy exists
  yet on the Japan, Germany, Korea or UK routes.
- **The hero photograph still shows one traveller.** The owner's approved
  composite is kept; no image was generated or obtained for this release.
- **56 of 61 country pages still use the fallback header panel** (11 now have a
  photograph).
- CSP still contains `'unsafe-inline'`; the Astro build emits inline styles and
  scripts. No security certification is claimed.
- Real Google OAuth is still untested — no Firebase project exists, and this
  release does not touch `Profile.astro`, `auth-client.ts` or `firebase-config.ts`.
- The community groups still do not exist; the page keeps its honest "coming
  soon" state.

## [2.0.0] - 2026-11-14 - Design 2 restyle, Google sign-in, region imagery

Released from `release/v2.0.0` (branched from `main` at `9a76c5e`;
`backup/pre-2.0.0` keeps that commit), merged into `main` as **PR #6** (merge
commit `a262bb1`) and deployed to production at `https://fiwfh.vercel.app`. The
live audit passed **32 / 32** checks after the deploy. The layout, the
information architecture and every route are unchanged: this release restyles
the existing site to the owner's "Design 2" reference and adds one new
capability (Google sign-in). Full detail is in
`docs/reports/FIWFH-v2.0.0-final-report.md`.

### Added
- **Google sign-in through Firebase Authentication** on the existing
  `/profile/` route, Google provider only. `signInWithPopup` with an automatic
  `signInWithRedirect` fallback when the browser blocks the popup,
  `browserLocalPersistence` so a reload keeps the session, `prompt:
  'select_account'`, and a logout. The SDK is loaded with a dynamic `import()`
  and only on `/profile/` (158 kB, 32.5 kB gzip); no other page pays for it.
  Nothing is simulated: with no configuration the button is disabled and the
  page says why. Setup: `docs/AUTH_SETUP.md`.
- **Four region photographs**, so all seven regions now have their own image:
  Toronto (Peter Glyn), Auckland (Daderot), Cape Town City Hall (lumoplank) and
  downtown São Paulo (Wilfredor), all Wikimedia Commons **CC0**. Stored locally
  as WebP at 480 and 800 px plus a JPEG fallback, 4:3, with bilingual alt text.
  The licence register (`docs/IMAGE_ASSET_SOURCES.md`) is regenerated by
  `node scripts/fetch-images.mjs`.
- **`tests/auth.test.mjs`** (9 tests) pinning the release's promises: Google is
  the only provider, Supabase appears nowhere, the unconfigured page never fakes
  a session, the CSP and COOP stay compatible with the popup flow, `.env.example`
  carries placeholders only, the phone header keeps the word "Language", and
  every region has a photograph.
- **UX affordances that were missing**, all inside existing components: the
  verification filter now spells out "Level A — official source" / "Level B —
  cross-checked" instead of bare `A`/`B`; the salary range carries a hint and its
  two boxes look disabled until a currency is chosen; the empty result state
  offers a "Clear all filters" button; and the job application panel states
  plainly that FIWFH is not a recruitment agency.

### Changed
- **Design 2 palette.** `:root` in `global.css` now holds the reference's raw
  tokens (`--d2-*`: background `#F4F8FC`, surface `#FFFFFF`, navy `#082B50` /
  `#103B65`, blue `#0878D1`, sky `#39A9F5`, teal `#087F91`, orange `#FF6B0A`,
  yellow `#FFD52A`, text `#10243A`, muted `#526477`, border `#DCE6F0`) and the
  existing semantic tokens are remapped onto them, so one edit retints the site.
  The dark theme got matching overrides rather than being replaced.
- **Header.** A white utility row with a hairline shadow; the navigation is now a
  rounded navy bar inset from the page edges (same eight destinations, same
  order, same dropdowns) with a solid blue active pill, a blue-topped dropdown
  panel and a blue "My profile" pill. The header search submit is blue.
- **Hero.** The same layout and the same copy, restyled to Design 2's light
  treatment: white-to-sky wash, navy headline with a blue accent, the photograph
  in a rounded white-ringed frame. A dark-theme variant keeps the arrangement.
- **Language selector.** The trigger now reads `Language: English` (globe, word,
  current language, caret). On phones only the current language and the caret
  fold away — **the word "Language" is always visible**, verified at 390, 375 and
  360 px in both themes. The drawer's site-language control is two-up with a tick
  on the current language.
- **Page links and accents** are blue (`--link`), focus rings are blue on light
  and sky on navy panels, and the orange primary action keeps its near-black
  label for contrast.
- `vercel.json`: `Cross-Origin-Opener-Policy` is `same-origin-allow-popups` (the
  popup flow needs it) and the CSP allows the Firebase auth endpoints, the Google
  accounts frame and `googleusercontent.com` avatars. `'unsafe-inline'` is still
  present — see the limitations.
- `npm run qa:visual` no longer counts an `<img>` without a `src` as broken: the
  profile avatar legitimately has none until an account is known.

### Verification
- `npm test`: **78 / 78** (9 new).
- `npm run check`: 0 errors, 0 warnings, 0 hints across 79 files.
- `npm run build`: **255 pages**.
- `npm run check:links`: 255 files, 57,118 internal links, 0 problems.
- `npm run qa:visual`: **158 renders**, 0 problems, screenshots inspected.
- `npm run qa:interaction`: **51 / 51** checks.
- `npm run qa:cross`: 54 renders across Chromium, Firefox and WebKit, 0 problems.
- `npm run qa:live`: **32 / 32** checks against the deployed site after the merge,
  including the `/en/*` 308 redirects, `/` declaring `lang="en"`, `/profile/`
  staying `noindex`, `/community/` being indexable and the 228-URL sitemap
  excluding `/profile/`. A separate production check confirmed the Design 2
  tokens in the live CSS bundle, the visible "Language" word, the four new
  region images and the disabled Google button (no Firebase variables yet).
- Both auth states were built and inspected: unconfigured (disabled button,
  notice, and a network trace proving the Firebase chunk is never requested) and
  configured with placeholder variables (config JSON emitted, button enabled,
  nothing leaked to other routes).

### Known limitations
- **Real Google OAuth is untested in production.** No Firebase project exists
  yet, so the code is complete and both build states are verified, but the live
  popup round trip cannot be claimed as working until the owner adds the four
  `PUBLIC_FIREBASE_*` variables and authorises the domains.
- **The hero photograph still shows one traveller.** Image generation was
  unavailable, so the existing owner-supplied composite is kept. Alt text and the
  caption say it is an illustration.
- **52 of the 61 country pages still use the fallback panel.** Only the nine
  promoted destinations have licence-clear photographs; no unlicensed image was
  invented to fill the gap.
- CSP still contains `'unsafe-inline'`. The Astro build emits inline styles and
  bootstraps scripts inline, so a nonce/hash policy would need a server; this
  release makes no security certification claim.
- Real-device and screen-reader testing remain out of scope; the audits are
  Chromium/Firefox/WebKit at the specified widths.
- The community groups still do not exist; the page keeps its honest "coming
  soon" state and invents no links.

## [1.9.0] - 2026-11-14 - new homepage, English by default, two-row header

Released from `release/v1.9.0` (branched from `main` at `9f9fc8f`;
`backup/pre-1.9.0` keeps that commit), merged into `main` as **PR #5** (merge
commit `a75c893`) and deployed to production at `https://fiwfh.vercel.app`. The
live audit passed **32 / 32** checks after the deploy. Full detail and the QA
numbers are in `docs/reports/FIWFH-v1.9.0-final-report.md`.

### Added
- **A rebuilt homepage.** Teal-to-navy hero with a curved transition and a
  travel photograph, an overlapping search card with a real category select and
  an orange Search button, popular-search chips, five gradient feature cards, a
  five-item stats strip, Popular Countries with region chips, a three-step
  "How it works" band, then the existing editorial sections (latest jobs,
  occupations, guides, visa resources and popular languages, the three
  verification levels, trust items, community band and closing call to action).
- **A two-row header.** A white utility row (brand and tagline, global search
  field, theme, language, My Profile) over a navy navigation bar with eight
  destinations, each with an icon, an active indicator, and a
  keyboard-accessible `<details>` disclosure where more than one real page sits
  behind the link. Below 1024 px the bar becomes the mobile panel, which now
  also lists each section's sub-links.
- **English as the default language.** `/` renders English; `/bn/` renders
  Bengali. `vercel.json` permanently redirects the old `/en` and `/en/*` URLs
  to their unprefixed equivalents, and `x-default` now points at the English
  URL. The RSS feed is English.
- **Homepage-scoped styles.** The new layout lives in a scoped `<style>` block
  inside `src/views/Home.astro` with an `hp-` prefix, so the global stylesheet
  keeps only shared components.
- **11 new interaction checks** for the header and navigation (eight
  destinations, single active item, navy gradient, keyboard disclosure, Escape,
  header search landing on `/jobs/?q=…`, phone panel) and a language-leak check
  in `check:links`.

### Changed
- **The bilingual ("mixed") interface mode is retired.** `Lang` is now
  `'en' | 'bn'`; the interface dictionary is `[bn, en]` (299 entries, rewritten
  by a one-off script rather than by hand). No page can render two interface
  languages at once. `/en/*` routes are no longer generated, which is why the
  build dropped from 382 to 255 pages.
- `global.css` was reorganised rather than appended to: section 4 is the new
  two-row header, the responsive header block was replaced, and the tail of the
  file is the v1.9.0 palette plus the shared `v18-` panels that Community and
  Profile still use. `.nav-flat`, `.nav-more*` and the retired homepage rules
  were deleted (104,690 → ~93,285 characters).
- The brand tagline, hero headline size and phone language button adapt to
  Bengali and to narrow screens; the duplicate search icon button is hidden once
  the real search field is on screen.

### Verification
- `npm test`: **68 / 68**.
- `npm run check`: 0 errors, 0 warnings, 0 hints across 76 files.
- `npm run build`: **255 pages**.
- `npm run check:links`: 255 files, 57,100 internal links, 0 problems.
- `npm run qa:visual`: **158 renders**, 0 problems.
- `npm run qa:interaction`: **51 / 51** checks.
- `npm run qa:cross`: 54 renders across Chromium, Firefox and WebKit, 0 problems.
- `npm run qa:live`: **32 / 32** checks against the deployed site, including the
  `/en/*` → unprefixed 308 redirects, `/` declaring `lang="en"`, `/profile/`
  staying `noindex`, and `/community/` being indexable.

### Known limitations
- **The hero photograph shows one traveller, not two.** Image generation was
  unavailable (the account has no credits), so the release reuses the existing
  owner-supplied AI composite: landmarks, an aeroplane and a single backpacker.
  The reference design has two travellers; this is a visual-fidelity gap, not a
  layout bug.
- `/en/*` is handled by a Vercel redirect only. There are no static stubs, so a
  local `astro preview` returns 404 for those URLs even though production
  redirects them.
- CSP still contains `'unsafe-inline'`; this release makes no security
  certification claim.
- The community groups still do not exist, and there is still no account system.

## [1.8.0] - 2026-11-14 - corporate redesign, new brand, 7 regions / 61 countries, first real jobs

Released from `release/v1.8.0` (branched from `origin/main` at `00e0462`;
`backup/pre-1.8.0` keeps that commit), merged into `main` as **PR #4** (merge
commit `3e11f3b`) and deployed to production at `https://fiwfh.vercel.app`. The
final report and live screenshots were committed afterwards as `ced6488`. Full
detail and the QA numbers are in `docs/reports/FIWFH-v1.8.0-final-report.md`.

### Added
- **A new brand mark.** `public/brand/fiwfh-mark.svg` is redrawn as a deep-navy
  tile carrying a white globe and an orange rising arrow. `npm run brand`
  regenerates the favicon, the two manifest PNGs, the Apple touch icon and
  `site.webmanifest` from it; `npm run og` regenerates the 1200x630 social card
  in the same palette. `theme-color` is now `#0B1B33` in both schemes.
- **A corporate homepage.** Navy hero with an inline globe/arrow illustration,
  an overlapping search card that submits a real GET to `/jobs/`, derived stats,
  six quick actions, a 3x3 destination grid, the seven regions, occupations,
  latest listings, the three verification levels, an eligibility panel, the
  language section, guides, trust and safety, community/profile bands and a
  closing call to action. Every number comes from the registries or the content
  collection.
- **Header search.** A button opens a native `<dialog>` with a GET form
  (`q`, `country`, `sector`) pointing at `/jobs/`, so the result URL stays
  shareable. Escape, the backdrop and the close button all dismiss it.
- **Permanent Community and Profile pages.** `/community/` describes the planned
  WhatsApp and Telegram channels with honest "coming soon" cards and no Join
  button; `/profile/` explains that no account or login exists yet, and is
  `noindex` plus excluded from the sitemap. `src/data/community.ts` holds both
  channel URLs as `null`, and `tests/community.test.mjs` rejects any host other
  than `wa.me`, `chat.whatsapp.com` and `t.me`.
- **24 new destination countries** across four new regions, taking the registry
  from 37 to **61 countries in 7 regions**: United Kingdom, Spain, Portugal,
  Slovakia, Slovenia, Malta, Luxembourg, Iceland, Estonia, Bulgaria, Cyprus,
  Canada, United States, Brunei, Hong Kong, Taiwan, Kazakhstan, Australia, New
  Zealand, Mauritius, Seychelles, South Africa, Chile and Panama.
- **9 new languages** (pt, sk, sl, mt, lb, is, et, bg, kk) with Bengali names,
  taking the job-language registry from 37 to **46 codes**.
- **24 public-domain flag PNGs** from `flagcdn.com/w160`, recorded in
  `docs/IMAGE_ASSET_SOURCES.md`.
- **Job schema: eligibility and qualification.** `eligibility`
  (`explicitly-open` | `unclear` | `restricted`) and `qualificationLevel`
  (`none` | `secondary` | `vocational` | `degree`), each with an evidence field
  that `superRefine` requires whenever the claim is made. The job detail page
  shows both, with the quoted source sentence underneath.
- **Two job filters**: qualification level and "verified only", which excludes
  the DEMO fixtures.
- **Three real, verified Canada jobs** published from live Job Bank postings
  (Baker in Winnipeg, Construction labourer in Edmonton, Restaurant manager in
  Burnaby), each with the source's "who can apply" sentence quoted. Research and
  the four rejected postings: `docs/job-research/2026-11-14-canada-jobbank.md`.
- **Guide 11, "How to read a Canada Job Bank posting"**, in Bengali and English,
  with its own generated illustration.

### Changed
- The job schema's `region` enum is now **derived from `REGIONS`**, so adding a
  region cannot leave validation behind.
- `regionPhoto()` returns `Photo | undefined`. The four new regions have no
  licence-clear photograph, so their cards render a navy globe panel instead of
  borrowing another region's picture; `tests/i18n.test.mjs` pins that gap.
- Hardcoded "37 countries" / "37 languages" strings are gone. The homepage
  sentence uses a `{n}` placeholder filled from `COUNTRIES.length`, and the
  guides index derives its language chip from the translations that exist.
- The guides index no longer stamps "Bengali only" on every English guide card;
  the badge now appears only for a guide without an English body.
- `global.css` gains an additive section 23 (`v18-*` tokens and components) plus
  the header-fit and badge-wrap fixes. No existing rule was rewritten.

### Fixed
- The header row no longer overflows between 1280 and 1440 px: the nav keeps its
  natural width, the brand strapline is hidden below 1400 px, and My Profile is
  an action button rather than an eleventh nav link.
- The hero grid keeps the container gutter instead of resetting it to zero.
- The eligibility badge wraps at 360 px instead of pushing the job page 69 px
  past the viewport.

### Verification
- `npm test`: **68 / 68** (was 62).
- `npm run check`: 0 errors, 0 warnings, 0 hints across 76 files.
- `npm run build`: **382 pages** (was 280).
- `npm run qa:visual`: **237 renders**, 0 problems.
- `npm run qa:interaction`: 42 / 42 checks.
- `npm run qa:cross`: 54 renders across Chromium, Firefox and WebKit, 0 problems.
- `npm run check:links`: 382 files, 73,748 internal links, 0 problems.
- `npm run qa:live`: **28 / 28** checks against the deployed site, including
  `/profile/` staying `noindex`, `/community/` being indexable, and the 342-URL
  sitemap excluding `/profile/`.
- `npm run verify:sources`: all three published sources answered 200 inside the
  review window.

### Known limitations
- The CSP still contains `'unsafe-inline'` for style and script, so this release
  does not claim a hardened content-security posture (see
  `docs/TECHNICAL_LIMITATIONS.md`).
- Four regions have no photograph yet.
- There is still no account system, no saved jobs and no community channel; the
  pages say so rather than pretending.

## [1.7.0] - 2026-11-13 - brand asset set, community removal, six-step process, CSP

Released from `redesign/corporate-ui` (commit `0a3b293`), merged into `main` as
**PR #2** (merge commit `9e27a87`) and deployed to production at
`https://fiwfh.vercel.app`. The live deployment was verified afterwards: indexable
metadata, sitemap, security headers, English guides, filters and the DEMO
`noindex` behaviour all checked on the real site.

### Added
- **All ten guides now have a real English body.** Each Bengali guide keeps its
  metadata (title, description, order, sources, dates) and gains a translated
  body in `src/content/guides-en/<same id>.md`, a separate collection so a
  missing translation is detectable: the English route falls back to the Bengali
  article with the "Bengali only" notice instead of pretending. Reading time,
  the table of contents and the section structure come from whichever body is
  rendered. Three tests guard it (`tests/guides.test.mjs`): every published guide
  has a translation, the English body carries no Bengali, and the English body
  keeps the Bengali section count.
- **Guide source titles and notes are bilingual** (`bilingual` schema field), so
  the Sources block on an English guide is in English instead of Bengali.
- **Launch stage is derived from the platform.** `astro.config.mjs` reads
  Vercel's own `VERCEL_ENV` and passes it to `src/data/site.ts`; a production
  deployment builds as `launch` (indexable, sitemap, no preview bar) while a
  preview deployment of the same commit stays `preview` (noindex, no sitemap,
  preview bar). `PUBLIC_SITE_STAGE` / `PUBLIC_INDEXING_ENABLED` still override.
- **The production sitemap excludes the DEMO job pages**, which are `noindex` on
  purpose: asking a crawler to index a page that says noindex is a contradiction.
  243 URLs (81 mixed + 81 Bengali + 81 English) in a launch build.
- A **single canonical brand mark with a complete generated asset set.**
  `public/brand/fiwfh-mark.svg` (the approved 1.4.0 gradient badge: globe + vertical
  arrow) is now the only source; `fiwfh-mark-compact.svg` is the same badge without
  the arrow. `scripts/make-brand-assets.mjs` (`npm run brand`) derives
  `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (opaque for iOS),
  `fiwfh-mark-192.png`, `fiwfh-mark-512.png` and `site.webmanifest`. The layout now
  links the SVG icon, the 32px PNG, the Apple touch icon and the manifest, and
  declares `theme-color` for light and dark separately. Decision record:
  `docs/BRAND_LOGO_BN.md`.
- **Homepage structured data:** one `WebSite` + one `Organization` block, factual
  only (name, url, logo, e-mail, description). No ratings, reviews, prices or
  vacancy counts — the site cannot prove those.
- **A Content Security Policy** in both `vercel.json` and `public/_headers`
  (`object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`,
  `form-action 'self'`, no third-party scripts). `'unsafe-inline'` is kept for
  Astro's inline script/style blocks; that limitation and the audit are written up
  in `docs/SECURITY_AUDIT_BN.md`.
- **A job-source re-verification script:** `npm run verify:sources`
  (`scripts/verify-job-sources.mjs`) walks every non-demo record, re-requests each
  source URL and flags records past the 7-day review window. It currently reports
  "no published real jobs", which is the honest state.
- **Job research record:** `docs/job-research/2026-11-13-verified-candidates.md`
  documents the sources opened on 2026-11-13, the one genuinely open posting whose
  eligibility was stated in the source (Bliss Gourmet, Winnipeg — Canada is outside
  the 37-country registry), a rejected posting used as an example of the rule
  working, and the exact conditions that would make the next batch publishable.
- **A final visual review package:** `docs/review/final-website/` — nine labelled
  full-page captures (homepage mobile BN/EN, desktop mixed, desktop dark,
  destination, job listing, job detail, guide, logo sheet) plus a contact sheet.
- Six-step "How FIWFH works" copy (`home.step1–6`, `home.howNote`) in all three
  modes, including the explicit "FIWFH is an independent information platform, not
  a recruitment agency" line.

### Changed
- **The three official source URLs were opened and confirmed** on 2026-11-13:
  `bmet.gov.bd` and `boesl.gov.bd` both return 200 with the expected official
  titles, and RAIMS moved to `https://raims.oep.gov.bd/agencies` — the licence
  lookup BMET's own homepage links to, which returns the recruiting-agents list.
  The old `raims.bmet.gov.bd` host times out. All three are now
  `urlConfirmed: true`, so country pages stop showing "link to be confirmed".
- **How It Works is now six steps** (find → read requirements → verify employer and
  source → prepare documents → apply at the original source → follow the official
  visa process). `.steps-6` uses three columns from 1024px so both rows stay full;
  the four-column rule for the old four-step list would have left a ragged row.
- **The homepage quick-action card that pointed at the community placeholder is now
  a real `/verified` card** ("Check a listing — see how a listing is checked before
  you trust it"), so every card on that row leads to a page that exists.
- `Logo.astro` inlines the canonical SVG instead of holding its own copy, and
  replaces **all** gradient ids. The old `replace()` only rewrote the first
  occurrence, so the second mark on a page (footer) referenced a gradient that no
  longer existed and lost its fill.

### Removed
- **Community, entirely** (Part 11 of the brief): the header nav entry, the
  homepage section, the quick card, the `.community-band`/`.channel-card` CSS and
  the `home.community*` strings are gone. No WhatsApp/Telegram group or channel
  link, no dead button, no "coming soon" panel; the homepage HTML contains none of
  those words. (The job-detail page keeps its existing per-listing **share**
  buttons — `wa.me/?text=…` and `t.me/share/url?…` — which post a link to the
  reader's own contacts; they are not FIWFH community channels and predate this
  release.)
- The `.community-*` focus-ring rules and the responsive overrides that only
  existed for that band.

### Fixed
- Two capture-time defects found while producing the review package: the contact
  sheet cropped tall mobile pages, and lazy-loaded card images (sectors, guides)
  were captured as empty boxes because a full-page screenshot does not scroll. The
  capture script now forces eager loading, scrolls the document and waits for every
  rendered image before shooting.

## [1.6.0] — 2026-11-12 — corporate redesign, country photographs, 404 rework

Merged into `main` as **PR #1** (merge commit `43024d4`) and superseded by 1.7.0.

### Changed
- **The homepage was rebuilt around a deep-navy hero.** The light radial-gradient
  hero is gone: the headline, lede, popular searches, search card and the two
  calls to action now sit on a `linear-gradient(158deg, #0b2237 → #1b4062)` panel
  with two colour glows and a faint horizon line, in both themes (dark mode only
  deepens the panel). The hero image keeps a 16:10 crop and a 62% focal point so
  the two workers stay in frame at every width. The white search card, the
  translucent badge, the outline button and the chips were all restyled for the
  dark ground.
- **Header navigation is now nine links in a fixed order:** Home, Jobs, Countries,
  Regions, Sectors, Guides, Resources, Community, About FIWFH. Home is first and
  immediately left of Jobs, there is no second Home anywhere, the current page is
  marked with `aria-current`, and the desktop row appears from 1024px. Below that
  the hamburger opens a full panel that closes on a link, on Escape, on resize and
  on its own X button.
- **Footer rebuilt as five balanced columns:** brand + free badge + email, Explore,
  Destinations, Job categories, Policies/legal. Column headings use `navLabel`
  instead of `t`, because the bilingual form (`কাজের ধরন | Job categories`) wrapped
  to two lines in a ~200px column and pushed that column's links out of line with
  the other four. Mobile switches to two columns from 375px instead of five long
  stacks.
- **Job detail consolidated into one hero panel.** Salary, closing date and the
  single orange `btn-accent` "Apply at original source" now share
  `.job-hero-side`; the separate `.salary-box` and `.apply-box` are gone. When a
  job has no related listings, `.job-layout.is-single` drops the empty 340px
  sidebar instead of leaving a hole.
- **Jobs directory gained removable filter chips.** Every active filter is shown
  in `.results-bar` with its own `×`, plus a "Clear all" action; `clearField()`
  clears one filter without disturbing the others.
- **Country, region and sector pages share one header pattern.** All three now use
  `.page-head.with-media` with the entity's photograph on the right (country pages
  previously had no picture). Article pages use the same panel for their title and
  metadata, so guides no longer open with a bare heading on the page background.
- **404 rebuilt.** The old dashed placeholder box pinned to the top of an otherwise
  empty page is replaced by a centred panel in the same visual language as every
  other page header: a gradient 404, the title and body, Jobs/Home buttons, and
  four real starting points (Countries, Guides, Resources, Help) under a rule.
- **`.chip` no longer inherits the browser underline.** Chips that were links
  (sector and language lists on country pages, popular searches) were underlined
  site-wide.
- **`.hero-media` lost the browser's default `figure` margin.** A `<figure>` carries
  `margin: 16px 40px`, which inset the hero image 40px and broke its alignment with
  the text column. Every other `figure` in the stylesheet already reset it.
- Brand tokens added (`--brand-blue`, `--brand-purple`, `--brand-orange`,
  `--brand-sky` with dark-mode variants), page background moved to `#f7f9fc`,
  buttons raised to 48px/54px, job cards, filter panel, stats, quick actions,
  destination cards and community band restyled.

### Added
- **A `resources` static page in all three language modes** (277 → 280 pages).
  It is an index of pages that already exist — verification, guides, help, jobs,
  countries, sectors, report, contact, privacy — with no new claims.
- **Nine CC0 country photographs, one per promoted destination** (Saudi Arabia,
  UAE, Qatar, Oman, Malaysia, Singapore, Germany, Japan, South Korea) from
  rawpixel, Wikimedia Commons and the WordPress Photo Directory. Each is a
  different city; no skyline is reused under another country's name. They live in
  `public/images/countries/` (320/640px WebP), are registered in
  `src/data/images.ts` and `scripts/fetch-images.mjs`, and are listed with their
  licences in `docs/IMAGE_ASSET_SOURCES.md` (29 photo rows now).
- `countryPhoto()` returns `undefined` for a country with no photograph rather
  than falling back to the hero image, and the homepage destination grid renders a
  card only for countries that have one — so a card can never borrow another
  country's picture.
- `scripts/fetch-images.mjs --only=<group>` re-encodes a single group (used to add
  the country set without rewriting every existing WebP). The sources document is
  still generated from the complete list.
- Homepage sections: stats strip, six quick actions, popular destinations with
  photos and job counts, regions, job categories, latest jobs, how it works,
  trust, popular languages, guides, community band and a closing call to action.
- New i18n keys for navigation, resources, community, the homepage sections, the
  jobs filter chips and the footer headings, in all three modes.

### Verified
- `npm run check`: 67 files, 0 errors, 0 warnings, 0 hints.
- `npm test`: 59 / 59 passing.
- `npm run build`: 280 pages.
- `npm run check:links`: 280 HTML files, 41,406 internal links, 0 problems.
- `npm run qa:visual`: 156 Chromium renders, 0 problems; report regenerated at
  `docs/screenshots/QA_REPORT.md`.
- `npm run qa:interaction`: 42 / 42 checks.
- Manual review at 360/390/768/1024/1440px in light and dark: no horizontal
  overflow on any page type, footer columns aligned, destination cards even per
  row, no repeated country photo.

### Known limitations
- `public/images/fiwfh-logo.png` does not exist yet. `Logo.astro` supports it and
  falls back to the inline SVG badge, so the header is not broken — but the real
  artwork still has to be supplied by the owner.
- Orange buttons (`btn-accent`) used white text on `#f97316` (2.80:1) — **fixed
  in 1.6.1**, see below.
- `sharp` was used by `scripts/fetch-images.mjs` without being declared in
  `package.json` — **fixed in 1.6.1**, see below.

## [1.6.1] — 2026-11-12 — accessible orange CTA, declared image dependency

### Fixed
- **The orange call-to-action now passes WCAG AA.** White on `#f97316` measured
  2.80:1, below the 4.5:1 needed for normal-size text. The button keeps exactly
  the same vivid orange, size (48px, 54px for `btn-lg`), padding and shadow; only
  the label changes to a near-black navy (`--btn-accent-ink: #0b1a29`). Measured
  in Chromium: 6.27:1 at rest, 4.94:1 on the darker `#ea580c` hover/active, 7.77:1
  at rest in dark mode and 10.43:1 on its lighter hover. All three `.btn-accent`
  uses (hero, CTA band, job-detail apply) share the rule, so the change is
  site-wide and consistent.
- A dedicated `.btn-accent:active` state was added: the button returns to
  `translateY(0)` and drops its lift, so a press now feels different from a hover
  instead of inheriting the hover style.
- **Focus rings on navy panels are visible.** The light-theme ring
  (`--focus: #0f766e`) only reaches 2.48:1 against the navy hero, CTA band,
  community band and footer. Those surfaces now use `--focus-on-dark`
  (`#5eead4`, 9.2:1 on navy); the hero's white search card keeps the normal ring,
  because mint on white is only 1.48:1. The dark theme's `--focus` now references
  the same token, so the mint value lives in one place.
- **`sharp` is declared.** It was only present as an optional dependency of
  Astro, so a clean install could omit it and break `scripts/fetch-images.mjs`
  and `scripts/generate-og.mjs`. It is now a direct devDependency (`^0.34.5`)
  and `package-lock.json` records it as such.

### Changed
- **The supplied-PNG logo path no longer risks a squashed wordmark on phones.**
  The `max-width: 559px` rule forced `.brand-mark` to 32×32, which would have
  overridden `.brand-logo-img`'s aspect-ratio-preserving sizing for a wide PNG.
  `.brand-logo-img` now re-declares `width: auto; height: 32px` after that rule.
  No effect today: the PNG is still absent and the square SVG fallback is
  unchanged.

### Verified
- `npm run check`: 67 files, 0 errors, 0 warnings, 0 hints.
- `npm test`: 59 / 59 passing.
- `npm run build`: 280 pages.
- `npm run check:links`: 280 HTML files, 41,406 internal links, 0 problems.
- `npm run qa:visual`: 156 renders, 0 problems.
- `npm run qa:interaction`: 42 / 42 checks.
- CTA contrast measured in Chromium at 1440px and 390px, light and dark, in the
  rest, hover, active and focus states (numbers above).
- Logo: header mark renders as inline SVG at 38px (32px under 560px), footer at
  36px, `0` `<img>` references to the missing PNG in `dist/`, no broken images.
- Image pipeline: `node scripts/fetch-images.mjs --docs-only` regenerates the
  sources document byte-identically and leaves every asset untouched; a
  `sharp` resize + WebP encode of an existing asset succeeds.

## [1.5.0] — 2026-11-12 — one language menu, flags for every job language

### Changed
- **The job-language filter left the jobs page.** All 37 job languages now live in
  the same header drawer as the three interface modes, in two clearly separated
  sections: *Site language* (a compact segmented control, unchanged behaviour) and
  *Job language* (every code in `src/data/languages.ts`, ordered by job count and
  then alphabetically, each linking to `/jobs/?language=xx`).
- The header button is now labelled `ভাষা` / `Language` instead of naming the
  current interface mode, because the drawer covers more than the interface
  language.
- `JobFilters.astro` no longer renders a language control. The hidden
  `<select id="f-language">` stays as the form's state holder, so `?language=xx`
  still restores the filter and the reset button still clears it.
- An active job-language filter now shows as a removable chip in `.results-bar`
  (`Language: Japanese ✕`), which clears only the language, not the other filters.
- `LanguageDrawer.astro` was deleted; `LanguageMenuDrawer.astro` is the only
  drawer. `MainLayout` computes the per-language job counts once and passes them
  in, so the drawer works on every page, not just `/jobs/`.

### Added
- **Country flags on every job-language row** — up to three flags of the countries
  that list the language, then `+N`. "জাপানি" alone does not say where the job is;
  the flag does. New helper `countriesForLanguage()` in `src/data/countries.ts`.
- A globe glyph for the nine languages no destination country lists (bn, es, he,
  hi, ne, ru, si, tl, ur), so the column never has a hole — except Bengali, which
  shows the Bangladesh flag because that is where the reader is. `bd.svg` was
  added to `scripts/make-flags.mjs` for this (25 drawn SVGs now).
- `langMenu.siteLanguage` / `langMenu.jobLanguage` / `langMenu.jobHint` and
  `jobs.clearLanguage` strings in all three modes.
- A test for `countriesForLanguage()` and the Bangladesh flag file.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints (67 files).
- `npm test`: 59 / 59 passing.
- `npm run build`: 277 pages.
- `npm run check:links`: 35,840 links, 0 problems (the drawer adds ~40 links to
  every page; accepted).
- `npm run qa:visual`: 156 renders, 0 problems.
- `npm run qa:interaction`: 42 / 42 checks — new ones cover 37 job-language rows
  with flags, the globe fallback, the search box, the chip, and that picking a job
  language really lands on `/en/jobs/?language=ja` with one card.
- `npm run qa:live`: 22 / 22 on `https://fiwfh.vercel.app` (the old separate job
  drawer and interface-menu checks are now one menu check), including the drawer
  opening with 3 modes, 37 job languages and 49 flag/globe marks.

## [1.4.1] — 2026-11-12 — interface-language drawer in the header

### Changed
- The three interface modes (mixed Bengali+English, Bengali only, English only)
  no longer sit in the header as a pill of links. The header now shows **one
  button next to the theme switch** with the mode you are reading in
  (`বাংলা + EN`, `বাংলা`, `EN`); the other modes live in a slide-in drawer, and
  mixed stays the default.
- The drawer is rendered by `MainLayout` **outside** `.site-header`: the header's
  `backdrop-filter` makes it the containing block for `position: fixed`
  children, so a nested drawer was clipped to the header's height.
- `LanguageMenu.astro` is now the trigger only; the drawer is
  `LanguageMenuDrawer.astro`. The footer keeps the inline three-link switcher, so
  every mode stays reachable without JavaScript.

### Added
- Interface-menu strings (`langMenu.*`) in all three modes. Option names stay in
  their own script (`বাংলা + English`) and are marked `data-native-name`, so the
  English-page Bengali scan still passes; only the descriptions are translated.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints (69 files).
- `npm test`: 58 / 58 passing.
- `npm run build`: 277 pages.
- `npm run check:links`: 14,234 links, 0 problems.
- `npm run qa:visual`: 156 renders, 0 problems.
- `npm run qa:interaction`: 36 / 36 checks — 7 new ones drive the header menu
  (button present, names the current mode, three options listed, current one
  marked, Escape closes, Bengali loads `/bn/jobs/`, label follows the mode).
- `npm run qa:live`: 23 / 23 on `https://fiwfh.vercel.app`, including the new
  menu opening with all three modes.

## [1.4.0] — 2026-11-12 — more countries, a real language drawer, new brand mark

### Added
- **23 new destination countries** — 16 in Europe (Italy, France, Netherlands,
  Austria, Switzerland, Hungary, Czechia, Sweden, Norway, Denmark, Finland,
  Lithuania, Latvia, Ireland, Belgium, Greece) and 7 in Asia (Türkiye, Vietnam,
  Indonesia, Thailand, China, Georgia, Maldives). The registry is now
  **37 countries**, still every entry generic and factual — no invented salary,
  fee, employer or government rule.
- **15 new languages** in `src/data/languages.ts` (Croatian, Greek, Dutch,
  Hungarian, Czech, Swedish, Norwegian, Danish, Finnish, Lithuanian, Latvian,
  Vietnamese, Indonesian, Dhivehi, Georgian) — **37 codes** in total.
- `languages: string[]` on the `Country` interface: each country now states the
  languages a worker is expected to use there, and its page shows them as chips
  that link into `/jobs/?language=xx`.
- **Language drawer** (`src/components/LanguageDrawer.astro`): the jobs filter now
  opens a slide-in panel with a search box, one row per language, a live job count
  and `aria-current` on the selected language. Every one of the 37 registry
  languages is listed — used codes first by job count, the rest alphabetically —
  so a language with no jobs yet is visible and explains itself with "–".
  Escape, the backdrop and the close button all dismiss it; Tab is trapped.
- `scripts/make-flags.mjs` — draws 23 country flags as public-domain SVG
  geometry plus a `_generic.svg` fallback. `flagSrc()` picks PNG (original 14) or
  SVG (new) per code and never guesses a path.
- `tests/countries.test.mjs` — 9 tests: unique ids/slugs/codes, ISO format, known
  regions, every language code resolves, bilingual names/descriptions, real flag
  artwork on disk, fallback behaviour, and region coverage.
- `scripts/fetch-images.mjs --docs-only` — regenerates
  `docs/IMAGE_ASSET_SOURCES.md` (two-source flags section included) without
  re-encoding any photograph.

### Changed
- **Logo redesigned.** `Logo.astro` is now a gradient badge with a globe and a
  vertical ascending arrow, replacing the flat disc. Diagonal-arrow variants were
  rejected because a circle with a diagonal bar reads as a "no entry" sign.
  `public/favicon.svg` matches. Footer/header pass unique `gradientId` values so
  two marks on one page cannot collide, and the white-disc workaround on the navy
  footer is gone.
- `JobFilters.astro` renders the drawer instead of a `<select>`; the `<select>` is
  kept hidden as the state holder so the existing filter script and `?language=`
  URL handling keep working unchanged.
- `JobsIndex.astro` computes per-language job counts and dispatches
  `fiwfh:filter-sync` after a URL restore and after a reset, so the button label
  can never disagree with the hidden select.
- Dark-mode overrides for the drawer were dropped in favour of token swaps
  (`teal-50/100` are dark surfaces in the dark theme, `teal-800/900` are light
  inks), consistent with the rest of the stylesheet.
- `scripts/check-links.mjs` now strips any element carrying `data-native-name`,
  not just `<a>`, so the drawer's native-language names do not read as Bengali
  leaking into English pages.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints (66 files).
- `npm test`: 58 / 58 passing.
- `npm run build`: 277 pages.
- `npm run check:links`: 14,234 links, 0 problems.
- `npm run qa:visual`: 156 renders, 0 problems.
- `npm run qa:interaction`: 29 / 29 checks (drawer opens, lists 37/37 languages,
  search narrows, Escape closes, label and `?language=` stay in sync).

### Known at this release
- **No real jobs yet.** All 12 listings are still clearly labelled DEMO fixtures;
  `JobPosting` structured data is emitted only for eligible real jobs (none).
- The new country entries describe working conditions in general terms only.
  Salaries, visa fees and government procedures are deliberately absent until a
  human verifies them against an official source.

## [1.3.0] — 2026-11-11 — live-host corrections and interaction QA

### Added
- `vercel.json` — security headers (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS) and
  long-lived caching for `/_astro/*`, images, `rss.xml` and `robots.txt`. Vercel
  does not read `public/_headers`, so the site was serving no security headers.
- `scripts/qa-interaction.mjs` (`npm run qa:interaction`) — 25 click-level checks:
  theme toggle applies/persists/follows the OS preference, and the language filter
  narrows the list, writes `?language=`, restores on direct visit, and the homepage
  popular-language cards land on the filtered view.
- `docs/VERCEL_DEPLOYMENT_BN.md` — live hosting guide: env vars, redeploy, domain
  changes, header/cache split between Vercel and Cloudflare.

### Changed
- `PUBLIC_SITE_URL` default (and `astro.config.mjs`'s `site`) is now
  `https://fiwfh.vercel.app`. Previously every canonical, hreflang link, Open
  Graph URL and RSS item pointed at `https://fiwfh.pages.dev`, a host that does
  not resolve.
- `README.md`, `PROJECT_STATUS.md`, `docs/AI_CONTEXT.md` and `AGENTS.md` now
  describe the real host, the Vercel/Cloudflare header split, and the 25
  interaction checks.
- `docs/CLOUDFLARE_DEPLOYMENT_BN.md` carries a note that the site is currently on
  Vercel and the steps remain valid only as an alternative.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints (61 files).
- `npm test`: 48 / 48 passing.
- `npm run build`: 208 pages.
- `npm run check:links`: 10,562 links, all pass.
- `npm run qa:interaction`: 25 / 25 checks pass (run twice).

### Known at this release
- The first production deploy from `main` was blocked for hours because the
  commit-author email was not linked to the Vercel account; the local
  `user.email` was corrected and `scripts/qa-live.mjs` now audits the live URL
  (21/21 checks pass on `fiwfh.vercel.app`).

## [1.2.0] — 2026-11-11 — language requirements, dark mode, UX polish

### Added
- **Structured language requirements.** `languages: [{ code, level,
  certificate }]` on every job, backed by `src/data/languages.ts` (22 languages
  with Bengali, English and native names). 12 demo jobs updated.
- Language chips on job cards and job detail pages, ordered by how demanding the
  requirement is (native → fluent → basic).
- **Language filter** on the jobs directory (`?language=ja`), listing only the
  languages that published jobs actually require.
- **Popular languages** section on the homepage, built from published jobs and
  linking straight into the filtered directory.
- Language names are searchable in Bengali, English and their own script.
- **Dark mode** with a header toggle, `localStorage` persistence, system
  preference fallback and a no-flash inline script in `<head>`.
- `scripts/qa-visual.mjs` now renders both themes, verifies `data-theme` really
  applied, and measures body-text contrast (fails below 4.5:1).
- `tests/languages.test.mjs` — 12 tests covering the registry, translations,
  ordering, counting, search text and content integrity.
- `docs/THEME_AND_LANGUAGES_BN.md` — how the feature works and how to extend it.

### Changed
- Colour tokens split into roles: `--ink` (heading text) is now separate from
  `--navy` (dark panel background), so a dark theme can flip text without
  breaking the footer, CTA band and header button.
- `--white` replaced by `--surface`; header backdrop uses `--header-bg`.
- Literal colours in badges, alerts and the salary panel moved to tokens
  (`--green-ink`, `--blue-ink`, `--teal-800/900`, `--amber-*`).
- Focus ring uses a new `--focus` token (mint on dark, teal on light).
- Theme switching animates background and text colour over 250ms.
- Header: below 390px the wordmark is hidden so the three-way language switch,
  the theme button and the menu button fit without clipping.

### Fixed
- Employer name on the job detail page used an inline `var(--navy)` and was
  unreadable in dark mode.
- The 404 numeral had the same problem.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints (61 files).
- `npm test`: 48 / 48 passing.
- `npm run build`: 208 pages.
- `npm run check:links`: 10,562 links, all pass.
- `node scripts/qa-visual.mjs`: 156 renders (light + dark), 0 problems.

## [1.1.0] — 2026-11-11 — visual redesign (`fiwfh-visual-redesign`)

### Added
- A complete design-token system in `src/styles/global.css`: brand palette
  (navy `#12304A`, teal `#0F766E`), type scale, spacing scale, five-step shadow
  scale, radius scale, and responsive rules at 560/768/960/1180px.
- 20 CC0 / public-domain photographs (hero, 3 regions, 16 sectors) with
  responsive WebP variants, plus 14 country flags. No image is hotlinked.
- 10 original SVG illustrations for the guides, generated by
  `scripts/make-guide-art.mjs`.
- `src/data/images.ts` — single registry for photos, alt text, srcset, sector
  and region mapping, guide art and flag paths.
- `scripts/fetch-images.mjs` — downloads, crops and encodes every image and
  regenerates `docs/IMAGE_ASSET_SOURCES.md` from one source of truth.
- `scripts/qa-visual.mjs` — Playwright harness: 105 real Chromium renders across
  8 widths and 3 languages, checking overflow, broken images, console errors and
  failed requests, writing screenshots and `docs/screenshots/QA_REPORT.md`.
- `tests/i18n.test.mjs` — 12 new tests for pluralisation, days-left, reading
  time, dictionary completeness, image registry and alt text.
- Rich four-column footer, sticky header with a Regions link, homepage sections
  (regions, sectors, latest jobs, how it works, trust, guides, CTA).
- Guide reading-time estimate, table of contents and related guides.
- `docs/REDESIGN_REPORT_BN.md`, `docs/BETA_TESTING_BN.md`,
  `docs/FUTURE_UPDATES_BN.md`.

### Changed
- Every view rebuilt on the new system: `Home`, `JobsIndex`, `JobDetail`,
  `RegionIndex`, `RegionDetail`, `CountryIndex`, `CountryDetail`,
  `SectorIndex`, `SectorDetail`, `GuidesIndex`, `GuideDetail`, `StaticPage`,
  `NotFound`, `ArticleLayout`.
- `JobCard` now shows a flag, a salary block, last-verified/deadline context and
  a DEMO badge instead of a verification badge on demo records.
- Homepage sector cards are derived from published jobs instead of a hard-coded
  list, so sectors with no listings are no longer advertised.
- Guides index uses a two-up grid of stacked cards instead of a full-width row
  with a 200px image column.
- Header navigation uses Bengali labels in `mixed` mode so eight links fit at
  1024–1440px; mobile menus keep the bilingual labels.
- The disabled apply button on a demo/closed job is visually inert
  (`.btn-disabled`) instead of a faded primary button.

### Fixed
- `scripts/check-links.mjs` now fails the build on: an `<img>` without `alt`,
  Bengali text on an English page, and "1 jobs"-style number grammar. Bengali is
  exempted only for guide bodies, job source titles, the language switcher's
  native names, `data-*` search attributes and the `৳` symbol.
- The English header/footer no longer print the Bengali brand reading (`ফিউফ`).
- Reading time said "১ মিনিটে পড়া যায়" ("can be read in minutes"), which does
  not compose with a number; it is now "১ মিনিট পড়া".
- The hero photo emitted a 1920px variant from a 1300px source (pure upscaling);
  it now stops at 1280px.
- Brand wordmark no longer wraps on 360px screens; footer logo is visible on the
  navy footer background.
- Filter selects stay on a common baseline when labels wrap on narrow screens.

### Verified
- `npm run check`: 0 errors / 0 warnings / 0 hints.
- `npm test`: 36 / 36 passing.
- `npm run build`: 208 pages.
- `npm run check:links`: 10,544 links, all pass.
- `node scripts/qa-visual.mjs`: 105 renders, 0 problems.

## [1.0.0] — 2026-11-11

### Added
- Astro 5 static site with three interface modes: bilingual (`/`), Bengali only
  (`/bn/`) and English only (`/en/`).
- 208 generated pages: home, job directory, job details, regions, countries,
  sectors, guides, verification policy, help, contact, report, about, privacy,
  disclaimer, terms and a custom 404.
- Job content collection with a Zod schema covering identity, salary, benefits,
  requirements, application details, sources and verification metadata.
- Verification gate: Level A / B / C, with Level C and unapproved drafts
  excluded from every public surface.
- Deadline and review-window logic (7-day re-verification default) driven by
  `Asia/Dhaka`, with per-job timezone overrides.
- Client-side search and filters (country, region, sector, job type, salary,
  currency, verification) with URL state, sorting and progressive loading.
- Bengali-aware search normalisation (combining marks preserved, Bengali digits
  folded to Latin).
- Job detail page with salary panel, requirements, benefits, application steps,
  evidence panel, scam warning, share buttons and safe outbound links.
- 10 published guides on costs, BMET registration, agency licences, scams,
  visa types, documents, ad verification, legal pathways, departure and fraud.
- Preview mode: persistent notice, demo fixtures, `noindex, nofollow`, no
  sitemap until indexing is explicitly enabled.
- Cloudflare `_headers` with conservative security headers.
- RSS feed, robots.txt, canonical URLs and hreflang alternates.
- Daily rebuild GitHub Actions workflow using a Cloudflare deploy hook.
- 24 unit tests, a post-build link/policy checker and 9 documentation files.

### Fixed
- Job type badges and filter options were printed as raw ids (`contract`) in
  Bengali and mixed modes; they now use shared `jobTypeLabel()` strings.
- `city` and `skills` were single strings, so English pages showed Bengali city
  names and Bengali pages showed English skill names. Both fields now accept a
  `{ bn, en }` pair (plain strings are still accepted for older records).
- The English home page had a Bengali `<title>` and meta description.
- English guide pages now show an explicit "this guide is in Bengali" notice
  instead of silently switching language.
- Stray non-Bengali characters (one Korean word in the terms page and one in the
  README) were removed.
- Double spaces around `·` separators in the region index, region detail and
  guide list.
- The mixed-mode deadline chip ended with `· 39 দিন বাকি | days left`.

### Deliberately not included
- Accounts, login, CV upload, payments, comments, chat, AI chatbot, database,
  backend API, admin panel, advertising infrastructure.
