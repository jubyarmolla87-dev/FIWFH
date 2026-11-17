# Architecture

## Shape

A single static build. No server, no database, no runtime secrets.

```
Markdown content ──┐
Data tables ───────┤──> Astro build ──> dist/ (HTML + CSS + tiny JS) ──> Cloudflare Pages
Pure utils ────────┘
```

## Routing model

`src/pages/[...path].astro` is the only dynamic route. Its `getStaticPaths`
enumerates **every** page in **all three** language modes and returns a
discriminator (`page`) plus the data that page needs. The template then picks a
view from a static map:

```ts
const VIEWS = { home, jobs, job, region, country, sector, guide, static, ... };
const View = VIEWS[props.page];
```

Why a catch-all instead of ~60 route files:

- one place to add a new page type,
- no risk of the three language variants drifting apart,
- route generation is testable pure logic.

Logical paths never contain a language prefix. `src/i18n/routing.ts` converts:

| logical | mixed | bn | en |
|---|---|---|---|
| `''` | `/` | `/bn/` | `/en/` |
| `jobs` | `/jobs/` | `/bn/jobs/` | `/en/jobs/` |
| `jobs/abc` | `/jobs/abc/` | `/bn/jobs/abc/` | `/en/jobs/abc/` |

`trailingSlash: 'always'` and `build.format: 'directory'` keep one canonical
form for every URL.

## Content model

`src/content.config.ts` defines two collections with Zod schemas.

- **jobs** — one Markdown file per vacancy. `id` is the filename, which becomes
  the URL slug. The body is optional and only used for extra notes.
- **guides** — one Markdown file per article; the body is the article.

The schema enforces the safety rules at build time, not at runtime:

- `status: published` requires `ownerApproved: true`
- `verification: C` cannot be published
- a published non-demo job requires `applicationUrl`
- `salaryMax >= salaryMin`
- dates are normalised to `YYYY-MM-DD` (YAML turns unquoted dates into `Date`)

An invalid record **fails the build**. Bad content cannot reach production.

## Eligibility

`src/utils/jobs.ts` is the single source of truth:

```
published && ownerApproved && verification !== 'C'
&& (demoMode || !demo) && (demo || applicationUrl)
&& !expired && !needsReview
```

`expired` uses the job's own `deadlineTimezone`. When a job has no deadline, the
review window (`lastVerifiedAt + 7 days`) is used instead, so an undated listing
cannot live forever without being re-checked.

## Search

No search server. Every job card is server-rendered with normalised `data-*`
attributes; the browser filters those cards, then paginates 12 at a time.
Progressive enhancement: without JavaScript the full list is still visible and
readable.

Salary filtering is currency-aware — minimum/maximum inputs are disabled until a
currency is selected, so different currencies are never compared.

`normalize()` in `src/utils/search.ts` is shared by the build and the client. It
preserves Unicode combining marks (`\p{M}`), which is essential for Bengali
conjuncts, and folds Bengali digits to Latin so `২০২৬` matches `2026`.

## Design system

All tokens are CSS custom properties in `src/styles/global.css`: brand colours,
spacing, radii, shadows, breakpoints, typography. Retheming means editing that
one file.

Typography uses a system font stack with Bengali fallbacks
(`Nirmala UI`, `Noto Sans Bengali`) — no font downloads, no CDN.

## Safety rails

| Rail | Where |
|---|---|
| Verification gate | `src/utils/jobs.ts` |
| Draft/Level-C exclusion | same + `scripts/check-links.mjs` |
| Safe outbound links | `src/utils/urls.ts` (`http`/`https` only, `rel="noopener noreferrer nofollow"`) |
| Security headers | `public/_headers` |
| Preview `noindex` | `src/layouts/MainLayout.astro` |
| No sitemap while previewing | `astro.config.mjs` |
| Structured data only for real eligible jobs | `src/views/JobDetail.astro` |

## Build pipeline

```
npm run check      → astro check (TypeScript)
npm test           → node --test tests/
npm run build      → astro build → dist/
npm run check:links→ integrity + policy checks on dist/
```

`check-links.mjs` verifies 208 pages and ~9000 internal links, confirms every
page has title/description/canonical/lang, and fails if a draft or Level-C
record leaks into the output.

## Deployment

Cloudflare Pages builds from the private GitHub repository:
`npm run build` → `dist`. A GitHub Actions workflow triggers a daily deploy hook
so expiry dates are recalculated without any editorial automation. **Current
production is Vercel, not Cloudflare Pages:** Vercel Git auto-deploy is disabled,
so publishing to `https://fiwfh.vercel.app` requires an authenticated
`npx.cmd --yes vercel deploy --prod`; the Cloudflare daily hook does not refresh
Vercel production.
