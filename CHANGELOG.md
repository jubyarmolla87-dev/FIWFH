# Changelog

All notable changes to FIWFH are recorded here.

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
