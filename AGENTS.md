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
npm run og         # regenerate public/og-default.png
```

## Before declaring work finished

Run all four: `npm run check`, `npm test`, `npm run build`, `npm run check:links`.
Never claim a deployment happened unless it actually did.
