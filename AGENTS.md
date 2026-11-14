# AGENTS.md — FIWFH

Persistent instructions for any future OpenCode session working on this project.

## What this project is

A **static** Astro website that lists verified overseas job information for
Bangladeshi job seekers. English is the default language (`/`); Bengali lives at
`/bn/`. It is not a recruitment agency, it never takes money from job seekers,
and it has no accounts, no database and no backend.

## Golden rules — never break these

1. **No accounts, login, CV upload, payments, comments, chat or AI chatbot.**
   These were deliberately removed for legal and trust reasons.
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
5. **English is the default, Bengali is equal.** `/` is English and `/bn/` is
   Bengali; every page is fully in one language (the old "mixed" mode was retired
   in 1.9.0). New public strings need both languages. Keep technical terms in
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
`src/data/site.ts`; countries, regions and sectors live in `src/data/*.ts`.
Nothing else is hard-coded per page.

## Conventions

- Imports inside `src/utils/*` that are executed by the tests must use explicit
  `.ts` extensions (Node's ESM resolver). Astro-only modules may omit them.
- Dates are `YYYY-MM-DD` strings. Timezone comes from `Asia/Dhaka` unless a job
  declares its own `deadlineTimezone`.
- All colour/spacing tokens are CSS custom properties in `src/styles/global.css`.
- Never add a heavy dependency. No Tailwind, no React, no icon fonts, no CDN.
- New public strings go in `src/i18n/ui.ts` as `[bn, en]`.

## Design system — do not drift from this

- **Header order is fixed (v1.9.0):** two rows. The white row carries the brand
  and tagline, the global search field, the theme button, the language button and
  **My Profile**; the navy row carries Home, Jobs, Countries, Guides,
  Visa & Migration, Resources, Community, About FIWFH. Each navy item has an
  icon, a single active indicator (the most specific matching route wins) and,
  where more than one real page sits behind it, a `<details>` disclosure that
  works from the keyboard. Below 1024 px the navy row becomes the mobile panel.
  Do not add a fake destination to a panel; every entry is a route that exists.
- **The homepage styles are scoped.** `src/views/Home.astro` owns the `hp-`
  prefixed rules for the hero, search card, feature cards, stats, countries and
  steps. `global.css` keeps only shared components. Add new homepage styling
  there, not to the global file.
- **The hero is a teal-to-navy gradient** (`#073a63 → #087f91 → #12a7a7` with
  two glows) with a curved SVG transition into `--bg`, and the travel photograph
  sits in the right column. The overlapping search card is white and needs the
  dark ground behind it; do not move it onto the page background.
- **Community and My Profile are permanent.** `/community/` is indexable and
  `/profile/` is `noindex, nofollow` (excluded from the sitemap). Neither has a
  login, an account, a stored form or an invented social link; the WhatsApp and
  Telegram cards say "Coming Soon". Channel URLs come only from
  `src/data/community.ts`, and `tests/community.test.mjs` restricts them to
  `wa.me`, `chat.whatsapp.com` and `t.me`.
- **The hero was a deep navy panel in both themes before v1.9.0**
  (`linear-gradient(158deg, #0b2237 → #1b4062)`). That panel still backs the
  closing CTA and the Community/Profile bands; the homepage hero is now the
  teal/navy gradient described above. Whichever ground is used, the white search
  card, the translucent badge, the outline button and the chips are styled for a
  dark surface.
- **One photograph per promoted destination.** `countryPhoto(id)` returns
  `undefined` rather than a fallback, and the homepage renders a card only for
  countries that have their own photo. Never let two country cards share an image.
  `regionPhoto(id)` behaves the same way: the four regions added in 1.8.0 without
  their own photo render a navy globe panel, never another region's picture.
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
npm run qa:visual  # 158 real Chromium renders + screenshots in docs/screenshots
npm run qa:interaction # 51 click-level checks: theme, language menu, filters, header nav
npm run qa:cross   # 54 renders in Chromium, Firefox and WebKit
npm run qa:live    # audit the deployed URL (needs network)
npm run verify:sources # re-open every published job's source URL
npm run og         # regenerate public/og-default.png
```

## Before declaring work finished

Run all four: `npm run check`, `npm test`, `npm run build`, `npm run check:links`.
When UI is involved also run `npm run qa:visual` and `npm run qa:interaction`; after
a deploy run `npm run qa:live`. Never claim a deployment happened unless it
actually did.

## Verified state (2026-11-14, `main` at `a75c893`, v1.9.0)

These numbers were measured, not estimated. Re-measure after a content change
instead of trusting them.

- `npm run check`: 76 files, 0 errors, 0 warnings, 0 hints.
- `npm test`: 68 / 68 passing.
- `npm run build`: 255 pages.
- `npm run check:links`: 255 HTML files, 57,100 internal links, 0 problems.
- `npm run qa:visual`: 158 Chromium renders at 360/375/390/414/768/1024/1280/1440
  px, across 16 page types, in both languages, light and dark; 0 problems,
  body-text contrast >= 4.5:1. Report: `docs/screenshots/QA_REPORT.md`.
- `npm run qa:interaction` (after a build): 51 click-level checks — theme toggle
  applies, persists and follows the OS preference; the header language menu opens,
  lists both site languages and all 46 job languages with country flags, narrows
  on search, closes on Escape, marks the active `?language=`; the navy bar carries
  the eight destinations with one active item, a keyboard disclosure, Escape, a
  header search that lands on `/jobs/?q=…`, and a phone panel listing every
  destination. All pass.
- `npm run qa:cross`: 54 renders in Chromium, Firefox and WebKit; 0 problems.
  Real devices and screen readers remain untested.
- Content: 3 real Canada jobs (published, with `JobPosting`) + 12 demo jobs (two
  further records exist only to prove the Level C and draft gates), 11 Bengali
  guides (all 11 also have an English body), 29 CC0 photos (20 shared + 9 country
  photographs), 63 flag files (38 PNG from flagcdn + 25 drawn SVG, including
  Bangladesh for the Bengali row), 10 original SVGs. 61 countries in 7 regions,
  46 language codes.
- Live site: `https://fiwfh.vercel.app` (Vercel, Git integration from `main`).
  `npm run qa:live` audits the real URL: **32 / 32** pass for 1.9.0, including
  the `/en/*` 308 redirects, `/` declaring `lang="en"`, `/profile/` staying
  `noindex`, `/community/` being indexable and the 228-URL sitemap excluding
  `/profile/`. It must stay green after every deploy.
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

## Features that are easy to break

- **Dark mode** swaps tokens only, inside `[data-theme="dark"]` in
  `src/styles/global.css`. No component may hard-code a light-only colour.
  The theme is read from `localStorage["fiwfh_theme"]` and `prefers-color-scheme`
  by an inline script in `src/layouts/MainLayout.astro` — keep it inline or the
  page will flash on load.
- **One header language menu, two sections.** `LanguageMenu.astro` is the trigger
  button (`ভাষা` / `Language`) next to the theme switch; `LanguageMenuDrawer.astro`
  is the panel it opens, with:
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

## Where the detail lives

- `docs/AI_CONTEXT.md` — verified current-state context for a new session.
- `docs/THEME_AND_LANGUAGES_BN.md` — how dark mode and language requirements work.
- `docs/VERCEL_DEPLOYMENT_BN.md` — live hosting, env vars, headers, redeploy.
- `PROJECT_STATUS.md` — status table and known limitations (its link count may
  lag behind the latest `npm run check:links` output).
- `docs/IMAGE_ASSET_SOURCES.md` — every image and its licence.
