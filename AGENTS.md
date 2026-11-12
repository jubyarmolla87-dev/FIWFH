# AGENTS.md — FIWFH

Persistent instructions for any future OpenCode session working on this project.

## What this project is

A **static** Astro website (Bengali-first) that lists verified overseas job
information for Bangladeshi job seekers. It is not a recruitment agency, it
never takes money from job seekers, and it has no accounts, no database and no
backend.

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
5. **Bengali first.** All user-facing copy needs Bengali; English is the second
   mode. Keep technical terms in English where that is clearer.

## Architecture in one paragraph

Astro 5 static build. One catch-all route (`src/pages/[...path].astro`)
generates every page in three language modes (`/`, `/bn/`, `/en/`) from shared
"view" components in `src/views/`. Content lives in Markdown collections
(`src/content/jobs`, `src/content/guides`) validated by Zod in
`src/content.config.ts`. Pure logic lives in `src/utils/*` (dates, eligibility,
salary, search, URLs) and is unit tested with `node --test`. Brand, contact and
stage flags live in `src/data/site.ts`; countries, regions and sectors live in
`src/data/*.ts`. Nothing else is hard-coded per page.

## Conventions

- Imports inside `src/utils/*` that are executed by the tests must use explicit
  `.ts` extensions (Node's ESM resolver). Astro-only modules may omit them.
- Dates are `YYYY-MM-DD` strings. Timezone comes from `Asia/Dhaka` unless a job
  declares its own `deadlineTimezone`.
- All colour/spacing tokens are CSS custom properties in `src/styles/global.css`.
- Never add a heavy dependency. No Tailwind, no React, no icon fonts, no CDN.
- New public strings go in `src/i18n/ui.ts` as `[mixed, bn, en]`.

## Commands

```
npm run dev        # local development
npm run build      # production build to dist/
npm run preview    # serve the built site
npm run check      # Astro + TypeScript diagnostics (must be 0 errors)
npm test           # unit tests (must all pass)
npm run check:links # post-build integrity + policy checks
npm run qa:visual  # 156 real Chromium renders + screenshots in docs/screenshots
npm run qa:interaction # 42 click-level checks: theme toggle, language menu
npm run og         # regenerate public/og-default.png
```

## Before declaring work finished

Run all four: `npm run check`, `npm test`, `npm run build`, `npm run check:links`.
Never claim a deployment happened unless it actually did.

## Verified state (2026-11-12, `main`)

These numbers were measured, not estimated. Re-measure after a content change
instead of trusting them.

- `npm run check`: 67 files, 0 errors, 0 warnings, 0 hints.
- `npm test`: 59 / 59 passing.
- `npm run build`: 277 pages.
- `npm run check:links`: 277 HTML files, 35,840 internal links, 0 problems.
- `node scripts/qa-visual.mjs`: 156 Chromium renders at 360/375/390/414/768/
  1024/1366/1440 px, in all three language modes, light and dark; 0 problems,
  body-text contrast >= 4.5:1. Report: `docs/screenshots/QA_REPORT.md`.
  Chromium only — real devices, Safari, Firefox and screen readers are untested.
- `node scripts/qa-interaction.mjs` (after a build): 42 click-level checks —
  theme toggle applies, persists and follows the OS preference; the header
  language menu opens, lists the three UI modes and all 37 job languages with
  country flags (or a globe where no destination country lists the language),
  narrows on search, closes on Escape, marks the active `?language=`, and both
  halves navigate correctly (UI mode reloads the same page; a job language opens
  `/jobs/?language=xx` pre-filtered with a chip that clears just that filter).
  All pass.
- Content: 12 demo jobs (two further records exist only to prove the Level C and
  draft gates), 10 Bengali guides, 20 CC0 photos, 39 flag files (14 PNG + 25 drawn
  SVG, including Bangladesh for the Bengali row), 10 original SVGs. 37 countries,
  37 language codes.
- Live site: `https://fiwfh.vercel.app` (Vercel, Git integration from `main`).
  `node scripts/qa-live.mjs` audits the real URL: routes, canonical/OG/hreflang/
  RSS host, security headers, noindex coherence, links, renders, dark toggle and
  the header language menu (3 modes + 37 job languages + flags) - 22/22 pass. It
  must stay green after every deploy.
- Deployments are blocked by Vercel when the head-commit author email is not
  linked to the Vercel/GitHub account. `git config user.email` here is
  `jubyarmolla87@gmail.com`; changing it re-introduces "Blocked" deploys.
- `PUBLIC_SITE_URL` must equal the real host: it feeds canonical URLs, hreflang,
  Open Graph and RSS. Default is `https://fiwfh.vercel.app`; set the env var when
  a custom domain is connected.
- Header/cache policy: Vercel reads `vercel.json`; `public/_headers` only works
  on Cloudflare Pages. Keep both, edit the one for the host in use.

## Features that are easy to break

- **Dark mode** swaps tokens only, inside `[data-theme="dark"]` in
  `src/styles/global.css`. No component may hard-code a light-only colour.
  The theme is read from `localStorage["fiwfh_theme"]` and `prefers-color-scheme`
  by an inline script in `src/layouts/MainLayout.astro` — keep it inline or the
  page will flash on load.
- **One header language menu, two sections.** `LanguageMenu.astro` is the trigger
  button (`ভাষা` / `Language`) next to the theme switch; `LanguageMenuDrawer.astro`
  is the panel it opens, with:
  - *Site language* — the three interface modes (`/`, `/bn/`, `/en/`) as a
    segmented control. They are navigation links, so choosing one reloads.
  - *Job language* — all 37 codes from `src/data/languages.ts`, each with the
    flags of the countries that use it (`countriesForLanguage()` in
    `src/data/countries.ts`), its job count, and a link to
    `/jobs/?language=xx`. This replaced the old `LanguageDrawer.astro` filter,
    which has been deleted.
  The panel is rendered by `MainLayout` outside `.site-header` on purpose: that
  element's `backdrop-filter` makes it the containing block for `position: fixed`
  children, and a nested drawer gets clipped to the header height. The jobs page
  keeps a hidden `<select id="f-language">` purely as form state, plus a chip in
  `.results-bar` that shows and clears an active `?language=`. The footer keeps
  `LanguageSwitcher.astro` (three inline links) so the modes stay reachable
  without JavaScript.
- **Language requirements** are structured data, not prose:
  `languages: [{ code, level, certificate }]` in `src/content/jobs/*`, with codes
  limited to the 37 entries in `src/data/languages.ts`. They drive the job chips,
  the `?language=xx` header-menu links and the homepage "Popular languages"
  section. Adding a language means adding it to that registry first.
- **Country ↔ language pairs** live in `src/data/countries.ts` (`languages: [...]`
  per country). Country pages link each language into `/jobs/?language=xx`, and
  `tests/countries.test.mjs` fails on an unknown code, a duplicate country or a
  missing flag file.
- **Flags** come from two places: 14 PNG files from flagcdn for the original
  countries, and 25 hand-drawn SVGs (`node scripts/make-flags.mjs`) for the ones
  added later plus Bangladesh, which the language menu shows for the Bengali row
  even though Bangladesh is not a destination country. `flagSrc()` in
  `src/data/images.ts` chooses per code and falls back to `_generic.svg`, so a new
  country can never ship a broken image.

## Where the detail lives

- `docs/AI_CONTEXT.md` — verified current-state context for a new session.
- `docs/THEME_AND_LANGUAGES_BN.md` — how dark mode and language requirements work.
- `docs/VERCEL_DEPLOYMENT_BN.md` — live hosting, env vars, headers, redeploy.
- `PROJECT_STATUS.md` — status table and known limitations (its link count may
  lag behind the latest `npm run check:links` output).
- `docs/IMAGE_ASSET_SOURCES.md` — every image and its licence.
