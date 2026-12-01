# FIWFH — Phase 5 Accessibility & Per-Route SEO Audit

**Date:** 2026-11-30
**Scope:** every built HTML page (323) in both languages, preview and launch builds
**Status:** COMPLETE — 0 defects after fix
**Tool:** `scripts/audit-a11y-seo.mjs` (`npm run qa:a11y`) + a Playwright keyboard/empty-state pass

## What this audit covers

A read-only static pass over `dist/` after `npm run build`, plus a real Chromium
pass over representative routes. It checks, per route:

**SEO**
- `<html lang>` matches the URL (`en`, `bn`)
- non-empty `<title>` and `<meta name="description">`
- exactly one canonical, equal to the route's real production URL
- reciprocal `hreflang` (`en`, `bn-BD`, `x-default`) pointing at the EN/BN pair
- Open Graph (`og:title`, `og:description`, `og:url`, `og:image`) and `twitter:card`
- `og:url` equals the canonical
- every `application/ld+json` block parses
- no duplicate `<title>` across routes
- private account routes are `noindex, nofollow`
- `404.html` has no canonical and is `noindex`

**Accessibility**
- exactly one `<h1>`; no empty headings; no heading-level skips (h1→h3)
- one `<main>`, one banner `<header>`, one `<footer>` landmark
- a skip link to `#main` and a real `id="main"` target
- every `<img>` has an `alt` attribute
- no duplicate `id`s; no positive `tabindex`
- every link and button has an accessible name
- every form control has a label (`label[for]`, wrapping `<label>`, `aria-label`, or `aria-labelledby`)
- no focusable control hidden with `aria-hidden`
- Jobs and Guides indexes ship their empty-state markup

The audit exits non-zero on any finding and is wired as `npm run qa:a11y`.

## Method notes

- Parsing uses `parse5` (already in Astro's dependency tree; now also declared in
  `devDependencies` so it survives a clean install). No network, no writes.
- The audit is build-mode aware through the rendered `meta robots`: a preview
  build reports every page as `noindex`; a launch build (`PUBLIC_SITE_STAGE=launch`,
  `PUBLIC_INDEXING_ENABLED=true`) reports the public routes as indexable.
- Browser checks ran against a local static server over `dist/` so no external
  host or real account was involved.

## Findings and the fix

The first run reported 38 raw hits. Most were tool false positives, confirmed by
inspecting the markup and re-testing:

| Reported rule | Raw count | Verdict |
|---|---|---|
| `header-landmark` | 22 | False positive: guide articles legitimately put an `<h*>`-preceding `<header>` inside `<article>`. The checker now counts only banner-level headers. |
| `form-label` | 8 | False positive: controls were labelled by a wrapping `<label>` (alerts checkboxes) or sit in a hidden filter state (`#f-language`). The checker now accepts both and ignores hidden controls. |
| `aria-hidden-focusable` | 2 | False positive: hidden filter `<select>`s are also `hidden`/`tabindex="-1"`. Excluded correctly. |
| `heading-order` | 6 | **Real defect.** `/guides/`, `/regions/`, `/sectors/` (EN and BN) jumped `h1 → h3` because card titles were `<h3>` directly under the page `<h1>`. |

### Fix

- Guides, Regions and Sectors index cards now use `<h2>`:
  - `src/views/GuidesIndex.astro`
  - `src/views/RegionIndex.astro`
  - `src/views/SectorIndex.astro`
- `src/styles/global.css` styles **both** levels for the shared card classes
  (`.region-card h2, .region-card h3`, `.sector-card h2, .sector-card h3`,
  `.guide-card h2, .guide-card h3`). This keeps the h3 cards used on Home,
  CountryDetail, GuideDetail, RegionDetail and CountryIndex visually unchanged.
- No URL, copy, data or publication-gate change.

## Results

| Build | Pages | Indexable | noindex | Findings | Duplicate titles |
|---|---|---|---|---|---|
| Preview (default) | 323 | 0 | 323 | **0** | 0 |
| Launch | 323 | 308 | 15 | **0** | 0 |

- 15 noindex in the launch build = 14 private account pages (7 routes × EN/BN)
  + `404.html`.
- Sitemap: 308 URLs; `/profile/` and `/dashboard/` absent.
- All 14 private pages carry `noindex, nofollow`; none is missing the directive.

## Browser verification (Chromium, local static server)

- First `Tab` on every sampled route lands on **Skip to content** with a visible
  `3px` focus ring; the next stops are the brand link and the Search button,
  each with a visible focus ring.
- No heading-level jump, duplicate id, positive `tabindex`, or image without
  `alt` on `/`, `/jobs/`, a job detail, `/guides/`, a guide article,
  `/countries/germany/`, `/regions/`, `/sectors/`, `/profile/`.
- Exactly one `main`, banner `header` and `footer` landmark per page.
- Jobs: an impossible salary filter (`?currency=CAD&min=999999999`) shows
  “No jobs found…” with a working **Clear all filters** button that restores
  `Results: 29`. An unknown `?q=` shows the same honest empty state.
- Guides: an unknown search shows “No guides found…” with a clear action.

## Performance snapshot (read-only, 2026-12-01)

Measured, not estimated. This is a weight snapshot, not a Lighthouse score; no
performance budget or regression gate exists yet, so item 19's performance leg
stays open.

**Static build weight**

| Group | Files | Size |
|---|---|---|
| Total `dist/` | 550 | 38.57 MB |
| HTML | 323 | 29.34 MB (median 93 KB, max 207 KB, home 146 KB) |
| Images | 163 | 8.09 MB (PNG 4.85 MB, WebP 3.24 MB) |
| JavaScript | 12 | 0.91 MB |
| CSS | 3 | 0.12 MB |
| Fonts | 5 | 0.04 MB |

The largest single assets are brand PNGs (`brand/fiwfh-logo-full.png` 1.12 MB,
`brand/fiwfh-logo.png` 1.10 MB) used for brand/OG output, not the homepage photo
set. The largest JS file is the lazy Firebase chunk (677.5 KB raw), which is not
requested by `/`, `/jobs/` or `/profile/` within a 5 s cold load in Chromium.

**Live cold load, `https://fiwfh.vercel.app/` at 1280 px**

| Metric | Value |
|---|---|
| Requests | 46 |
| Transferred (decoded) | ~0.8–1.0 MB |
| Images | ~657 KB |
| Scripts (header bytes) | ~160 KB |
| Fonts | ~39 KB |
| DOMContentLoaded / load | ~5.6 s / ~5.8 s |

Caveats: these timings depend on the audit network and CDN edge, not a lab
profile; they are recorded as a baseline, not a pass/fail. GA4's `gtag.js`
(~157 KB) loads on public pages and is correctly absent from `/profile/`. The
Firebase SDK stays a lazy account-only chunk in this measurement. Per-route HTML
is heavy mainly because the 46-language drawer is rendered into every page.

## Residual limitations

- This is not a screen-reader test. No NVDA/VoiceOver/TalkBack pass was run.
- It checks the objective, machine-verifiable subset of WCAG (names, labels,
  landmarks, order, alt, lang, skip link). It is not a full audit against every
  WCAG 2.2 success criterion.
- Forced-colors / high-contrast mode and real touch-screen gestures are still
  outside automated coverage; the welcome dialog has its own touch-target QA.
- Weight is now budgeted separately: `PERFORMANCE_BUDGET.md` and
  `npm run qa:budget` enforce seven static limits. Live LCP/CLS/INP are not
  measured, and forced-colors / screen-reader passes remain **NOT TESTED**.

## Verification after the fix

| Check | Result |
|---|---|
| `npm test` | 209/209 |
| `npm run check` | 146 files, 0 errors / 0 warnings / 0 hints |
| `npm run build` | 323 pages |
| `npm run qa:a11y` | 0 findings (preview), 0 findings (launch) |
| `npm run check:links` | 323 HTML files, 76,466 internal links, all pass |
| `npm run qa:visual` | 190 renders, 0 problems |
| `npm run qa:cross` | 66 renders + 33 homepage checks across Chromium, Firefox, WebKit, 0 problems |
| `npm run qa:interaction` | 80/80 |
| `npm run qa:account` | 256/256 |
| `npm run qa:welcome` | 49/49 (placeholder Firebase build) |
