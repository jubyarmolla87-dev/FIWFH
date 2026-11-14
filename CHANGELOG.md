# Changelog

All notable changes to FIWFH are recorded here.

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
