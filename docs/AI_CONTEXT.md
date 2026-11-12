# FIWFH — Project Context

> **Purpose:** Give an AI coding assistant or developer a reliable understanding of FIWFH before making changes.
>
> **Project:** FIWFH — Free International Work Finding Helper
> **Repository:** `jubyarmolla87-dev/FIWFH` (private)
> **Primary audience:** Bangladeshi people exploring overseas work opportunities
> **Last verified:** 11 November 2026, against `main` (numbers re-measured that day)

---

## 1. Project overview

FIWFH is a free, Bangla-first information website that helps people from Bangladesh
explore overseas job opportunities more safely.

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
7. **Language consistency** — preserve the three language modes and never leak text
   from one mode into another.
8. **Responsive design** — usable on mobile, tablet and desktop.
9. **Static-first architecture** — no database, backend, login or payments.

## 3. Technology stack

| Area | Technology |
|---|---|
| Framework | Astro 5 (static output) |
| Language | TypeScript, strict |
| Styling | CSS custom properties / design tokens (`src/styles/global.css`) |
| Interactivity | Vanilla JavaScript only |
| Content | Markdown + Astro Content Collections + Zod |
| Tests | `node --test` + Playwright (Chromium) |
| Hosting target | Vercel (static) — live; Cloudflare Pages kept as an alternative |

### Build and validation commands

```bash
npm run check        # Astro + TypeScript diagnostics
npm test             # unit tests
npm run build        # static build into dist/
npm run check:links  # links, language leaks, img alt, number grammar
node scripts/qa-visual.mjs   # Playwright renders + screenshots + QA_REPORT.md
npm run preview      # serve dist/
```

### Last verified run (`redesign/corporate-ui`, 12 November 2026)

| Check | Result |
|---|---|
| `npm run check` | 0 errors / 0 warnings / 0 hints — **67 files** |
| `npm test` | **59 / 59 passing** |
| `npm run build` | **280 pages** |
| `npm run check:links` | **41,406 links**, 0 problems |
| `node scripts/qa-visual.mjs` | **156 renders** (light + dark), 0 problems |
| `node scripts/qa-interaction.mjs` | **42 / 42 checks** (theme toggle, header language menu: 3 UI modes + 37 job languages with flags) |

These are recorded results, not a guarantee for the current working tree. Re-run
them after any change.

> **Windows note:** invoke npm as `npm.cmd` (or `cmd /c "npm ..."`); `npm.ps1` is
> blocked by execution policy. Git lives at `C:\Program Files\Git\cmd`, not on the
> default PATH. Never use PowerShell `Get-Content`/`Set-Content` on Bengali text —
> it double-encodes to mojibake. Use the editor tools or Node with `utf8`.

## 4. Hosting and deployment

The site is **live on Vercel** at `https://fiwfh.vercel.app` (static output, free
plan) and is rebuilt automatically when `main` is pushed. `node scripts/qa-live.mjs`
audits the real URL after every deploy.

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
| `PUBLIC_DEMO_MODE` | `true` | Demo records visible only while `true` |
| `PUBLIC_INDEXING_ENABLED` | `false` | `noindex` + no sitemap while `false` |
| `PUBLIC_SITE_URL` | `https://fiwfh.vercel.app` | Canonical URLs, hreflang, Open Graph, RSS, `robots.txt` |
| `PUBLIC_CONTACT_EMAIL` | owner address | Footer/contact fallback |
| `PUBLIC_CONTACT_FORM_URL` | empty | Enables the hosted contact form |
| `PUBLIC_REPORT_FORM_URL` | empty | Enables the hosted report form |
| `PUBLIC_CF_ANALYTICS_TOKEN` | empty | Cloudflare Web Analytics, when set |

Launch requires an explicit owner decision:
`PUBLIC_SITE_STAGE=launch`, `PUBLIC_DEMO_MODE=false`,
`PUBLIC_INDEXING_ENABLED=true`.

## 5. Languages and URL modes

| URL | Mode |
|---|---|
| `/` | Bengali + English (mixed) |
| `/bn/` | Bengali only |
| `/en/` | English only |

Preserve these modes across navigation, footer, titles, descriptions, job cards,
job details, country/region/sector pages, guides, utility pages, search, filters,
canonical URLs and `hreflang` alternates.

The mode is switched from the header button next to the theme toggle
(`LanguageMenu.astro` opens `LanguageMenuDrawer.astro`). That one drawer has two
sections: **site language** (the three modes, current one marked, mixed default)
and **job language** (all 37 registry languages, each with the flags of the
countries that use it and a link to `/jobs/?language=xx`). The footer keeps the
inline three-link switcher (`LanguageSwitcher.astro`) as the no-JS path.

Never hard-code a Bengali string into an English-only page or the reverse. Use
`src/i18n/ui.ts` (`t`, `navLabel`, `countLabel`, `daysLeftLabel`,
`readingTimeLabel`, `jobTypeLabel`).

`scripts/check-links.mjs` enforces this: Bengali text on an English page fails the
build, with documented exemptions for guide bodies, job source titles, the
language names written in their own script (`data-native-name`, used by the footer
switcher and the header language drawer), `data-*` search attributes and `৳`.

## 6. Content areas and routes

Home · Jobs · Job details · Regions (Middle East, Europe, Asia) · Countries ·
Sectors · Guides · Guide details · Resources · About · Disclaimer · Privacy ·
Terms · Help · Contact · Report · Verified · custom 404.

280 static pages in total. Confirm the current route list from `src/pages/` and
`dist/` before changing routing.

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
- `JobPosting` JSON-LD is emitted only for complete, real, eligible jobs. Currently
  there are none, so the built output contains zero `JobPosting` blocks — that is
  correct, not a bug.

Detailed policy: `docs/VERIFICATION_POLICY_BN.md`.

## 9. Repository structure

```text
src/
  content/jobs/       one Markdown file per job
  content/guides/     guide articles
  data/               site, regions, countries, sectors, sources, pages, images, languages
  i18n/               ui.ts (dictionary), routing.ts
  utils/              dates, jobs, salary, search, urls, policy, content, languages
  components/         Header, Footer, JobCard, JobFilters, VerificationBadge…
  layouts/            MainLayout, ArticleLayout
  views/              page-level components
  pages/              index, [...path], 404, robots.txt, rss.xml
  styles/             global.css (whole design system)
public/images/        photos (WebP), flags, guide SVGs — all local
scripts/              fetch-images, make-guide-art, check-links, qa-visual
docs/                 Bengali documentation + screenshots/ + QA_REPORT.md
tests/                node:test suites
.cache/               downloaded image originals (gitignored, never deployed)
```

This is a guide, not a full inventory.

## 10. Design and visual direction

- One light editorial design system, navy `#12304A` + teal `#0F766E`, plus the
  corporate accents `--brand-blue` / `--brand-purple` / `--brand-orange` /
  `--brand-sky`, all as CSS custom properties in `src/styles/global.css`.
- **The hero is a deep navy panel in both themes** (`linear-gradient(158deg,
  #0b2237 → #1b4062)` with two glows and a horizon line). Its white search card,
  translucent badge, outline button and chips are styled for that dark ground —
  do not move the hero back onto the page background.
- **Header order is fixed:** Home, Jobs, Countries, Regions, Sectors, Guides,
  Resources, Community, About FIWFH (Home first, desktop row from 1024px).
- **Every page type opens with the same panel:** `.page-head` (`.with-media` when
  a photo exists) for country/region/sector/static pages, `.article-head` for
  guides, `.nf-card` for 404.
- 29 CC0 photographs — 20 shared (hero, regions, sectors) and **9 country
  photographs, one per promoted destination** — 39 flag files (14 PNG from
  flagcdn, 25 hand-drawn SVG — including Bangladesh, shown for the Bengali row of
  the language menu) and 10 original SVG guide illustrations, all stored locally.
  Nothing is hotlinked; `docs/IMAGE_ASSET_SOURCES.md` records every source and
  licence. `countryPhoto(id)` returns `undefined` instead of a fallback, so a
  destination card can never show another country's picture.
- **Dark mode** exists: `[data-theme="dark"]` swaps tokens only; the toggle lives in
  the header and persists in `localStorage["fiwfh_theme"]`, falling back to
  `prefers-color-scheme`. A no-flash inline script in `MainLayout` sets the theme
  before first paint.
- **Language requirements** exist: each job carries
  `languages: [{ code, level, certificate }]` from `src/data/languages.ts` (37
  entries), shown as chips on cards and detail pages, as the job-language half of
  the header language menu (each with country flags) leading to
  `/jobs/?language=ja`, and as a "Popular languages" section on the home page.
- **Countries carry their languages**: `src/data/countries.ts` lists 37 countries,
  each with the `languages` a worker is expected to use there; country pages link
  each language to the filtered job list. A unit test keeps every code valid.

Rules when changing UI:

- Reuse the tokens. `--ink` is heading text; `--navy` is a dark panel background.
  Using `--navy` for text breaks dark mode.
- Never hard-code `#fff` or a brand hex in a component; use `--surface`, `--line`,
  `--ink`, `--muted`.
- The orange CTA (`.btn-accent`) takes its label from `--btn-accent-ink`
  (`#0b1a29`), not white: white on `#f97316` is 2.80:1 and fails WCAG AA. Measured
  with the dark label: 6.27:1 at rest, 4.94:1 on hover/active, 7.77:1 in dark mode.
- On navy panels use `--focus-on-dark` for the focus ring; the normal `--focus`
  ring is only 2.48:1 against navy. The hero's white search card keeps `--focus`.
- Keep Bengali typography readable (line-height ≥ 1.7 for body text).
- Check focus states, contrast, hover states, touch targets and 360px width.
- Do not introduce a second design system.

Key documents: `PROJECT_STATUS.md`, `CHANGELOG.md`, `docs/REDESIGN_REPORT_BN.md`,
`docs/BETA_TESTING_BN.md`, `docs/FUTURE_UPDATES_BN.md`,
`docs/THEME_AND_LANGUAGES_BN.md`, `docs/IMAGE_ASSET_SOURCES.md`,
`docs/VERIFICATION_POLICY_BN.md`, `docs/screenshots/QA_REPORT.md`,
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

`main` is the default branch and auto-deploys to Vercel. `redesign/corporate-ui`
carries the 1.6.0 corporate redesign and is **deliberately unmerged and
undeployed** until the owner approves it. Git Credential Manager holds the token in
Windows Credential Manager, so `git push` needs no token in the URL. `.git/config`
contains no secret.

Before any deployment change: `git status`, `git branch --show-current`,
`git log -5 --oneline`, `git remote -v`.

Never force-push. Never commit `.env`, tokens or credentials.

## 13. Known limitations

FIWFH does **not** have, and should not be described as having: a database,
server-side API, user accounts, authentication, payments, an admin dashboard, a
job-submission backend, automatic employer verification, or a live government
database connection.

Still unverified or unfinished:

- **Live deployment is verified.** `node scripts/qa-live.mjs https://fiwfh.vercel.app`
  passed 22/22 checks (routes, canonical/OG/hreflang/RSS host, security headers,
  noindex coherence, 119 links, renders at 390 and 1440 px, dark toggle and the
  header language menu — 3 UI modes + 37 job languages with flags — on the real
  site).
- Visual QA is Chromium-only. Real devices, Safari, Firefox and screen readers are
  untested.
- Lighthouse and throttled-network performance are unmeasured.
- Guide articles are Bengali only; English pages show an explicit notice.
- All 12 job records are demo records.
- `npm audit` reports 5 build-time advisories (documented in
  `docs/TECHNICAL_LIMITATIONS.md`); the only fix is a major Astro upgrade.

Before launch, verify: the deployed commit is the intended one, `PUBLIC_SITE_URL`
matches the real host, all three language modes work, deep links and 404 work on
the real domain, assets load, search and filters work, no draft/demo/expired
listing is public, utility pages are reachable, mobile and desktop layouts are
usable, and preview deployments are not indexed.

## 14. Instructions to the next AI assistant

Treat this file, the repository documentation and the source code as the source of
truth. If they conflict, inspect the code, then explain the discrepancy instead of
guessing.

Make focused, safe, testable changes. Preserve the free, informational,
safety-first purpose, the three language modes, the publication rules and the
static Astro architecture unless the owner explicitly approves a change.

When guiding the owner through GitHub, Vercel or Cloudflare, give one actionable
step at a time, use the exact labels on their screen, and wait for confirmation.
