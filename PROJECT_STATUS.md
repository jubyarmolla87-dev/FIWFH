# PROJECT_STATUS

**Project:** FIWFH — Free International Work Finding Helper
**Version:** 1.0 (preview / beta)
**Workspace:** `D:\OC Ai agent all file\FIWFH all files`
**Last updated:** 2026-11-12

---

## Current state

| Item | Status |
|---|---|
| Local implementation | ✅ Complete |
| TypeScript / Astro diagnostics | ✅ 0 errors, 0 warnings, 0 hints (67 files) |
| Unit tests | ✅ 59 / 59 passing |
| Production build | ✅ 280 pages |
| Internal link + policy check | ✅ 41,406 links, 0 problems |
| Visual browser testing | ✅ 156 Chromium renders (light + dark, 8 widths, 3 languages), 0 problems |
| Interaction testing | ✅ 42 / 42 click-level checks (theme toggle, header language menu) |
| Dark mode | ✅ Toggle, persistence, system preference, contrast ≥ 4.5:1 measured |
| Language requirements | ✅ Per-job chips, header language menu with country flags, homepage section |
| Destination countries | ✅ 37 (Middle East 6, Europe 20, Asia 11) with per-country working languages |
| Language registry | ✅ 37 codes, every one reachable from the header language menu |
| Image assets | ✅ 29 CC0 photos (20 shared + 9 country photographs), 39 flag files (14 PNG + 25 hand-drawn SVG), 10 original SVG guide illustrations |
| Brand mark | ✅ Gradient badge logo + matching favicon; `public/images/fiwfh-logo.png` still to be supplied by the owner (SVG fallback in use) |
| Git repository | ✅ Initialised locally, initial commit created (`main`) |
| Redesign branch | ⏳ `redesign/corporate-ui` — 1.6.0 corporate redesign, **not merged, not deployed** (awaiting owner approval) |
| GitHub remote | ✅ `github.com/jubyarmolla87-dev/FIWFH` (private, `main`) |
| Live site | ✅ `https://fiwfh.vercel.app` — latest `main` build (commit `387ebd5`); live audit 22/22 passed |
| Vercel config | ✅ `vercel.json` (security headers + cache); `PUBLIC_SITE_URL` still needs setting in the dashboard |
| Cloudflare Pages deploy | ⏳ Not used — kept as an alternative (`docs/CLOUDFLARE_DEPLOYMENT_BN.md`) |
| Custom domain | ⏳ Not purchased (deliberate) |
| Real verified job listings | ⏳ None yet — only 12 clearly labelled DEMO records |
| Google Forms (contact/report) | ⏳ Not configured — email fallback active |

---

## Completed phases

1. **Specification & architecture** — `docs/ARCHITECTURE.md`
2. **Sitemap & UI planning** — implemented directly in views + design tokens
3. **Project setup** — Astro 5, TypeScript strict, content collections, i18n, utils
4. **Homepage & shared components** — header, footer, language switcher, job card
5. **Jobs directory & search** — client-side filtering, Bengali/English search
6. **Job details & verification** — A/B/C gate, evidence panel, JSON-LD rules
7. **Regions, countries, sectors** — all generated from `src/data/*.ts`
8. **Guides, FAQ, forms, legal pages** — 10 guides + 8 static pages
9. **Expiry, SEO, security** — review windows, canonical, hreflang, `_headers`
10. **Testing & deployment preparation** — tests, integrity script, docs
11. **Visual redesign** — design tokens, photography, guide art, 10 redesigned
    page types, 105-render Playwright QA (see `docs/REDESIGN_REPORT_BN.md`)
12. **Language requirements, dark mode, UX polish** — structured per-job
    languages with a filter and homepage section, a persisted dark theme, and
    contrast-checked QA across both themes (see `docs/THEME_AND_LANGUAGES_BN.md`)
13. **Live-deployment corrections** — canonical/hreflang/OG/RSS now point at the
    real host, `vercel.json` restores the security headers that `_headers` only
    gives on Cloudflare, and `scripts/qa-interaction.mjs` proves the theme toggle
    and language filter work by clicking them (see `docs/VERCEL_DEPLOYMENT_BN.md`)
14. **More countries and a real language picker** — 23 new destinations (37 in
    total) each carrying its working languages; the registry grew to 37 codes and
    the job filter became a searchable slide-in drawer; new gradient brand mark,
    hand-drawn SVG flags for the new countries (see `CHANGELOG.md` §1.4.0)
15. **Interface-language menu** — the three UI modes moved out of the header into
    a drawer next to the theme switch; mixed stays the default, the footer keeps
    the inline switcher as the no-JS path (see `CHANGELOG.md` §1.4.1)
16. **One language menu, flags for every job language** — the job-language filter
    left the jobs page and joined the three UI modes in the header drawer, so all
    37 job languages (with the flags of the countries that use them and a live job
    count) are reachable from every page; an active `?language=` now shows as a
    removable chip (see `CHANGELOG.md` §1.5.0)
17. **Corporate redesign (1.6.0)** — navy hero, nine-link header in the required
    order, five-column footer, photo-led destination cards, a `resources` page,
    one shared header pattern for country/region/sector/article pages, a rebuilt
    404, and nine CC0 country photographs (see `CHANGELOG.md` §1.6.0). Work sits
    on `redesign/corporate-ui` and is **not merged or deployed**.

---

## Files created (high level)

```
astro.config.mjs, package.json, tsconfig.json, .env.example, .gitignore,
vercel.json (Vercel headers/cache; `_headers` is the Cloudflare equivalent)
AGENTS.md, README.md, PROJECT_STATUS.md, CHANGELOG.md
public/            favicon.svg, og-default.png, _headers
public/images/     29 CC0 photos (20 shared + 9 country photographs; 87 WebP
                   variants), 39 flag files (14 PNG + 25 hand-drawn SVG),
                   10 guide SVGs
scripts/           generate-og.mjs, check-links.mjs, fetch-images.mjs,
                   make-flags.mjs, make-guide-art.mjs, qa-visual.mjs,
                   qa-interaction.mjs, qa-live.mjs (+ `.vercelignore`)
tests/             dates.test.mjs, jobs.test.mjs, utils.test.mjs, i18n.test.mjs,
                   languages.test.mjs, countries.test.mjs
.github/workflows/ daily-rebuild.yml
docs/              architecture, content, verification, deployment (Vercel +
                   Cloudflare), privacy, redesign report, theme & languages,
                   beta testing, future updates, image sources, AI context
docs/screenshots/  169 QA screenshots + QA_REPORT.md
src/data/          site, regions, countries, sectors, sources, pages, images,
                   languages
src/i18n/          ui.ts, routing.ts
src/utils/         dates, jobs, salary, search, urls, policy, content, languages
src/components/    Header, Footer, JobCard, JobFilters, LanguageMenu,
                   LanguageMenuDrawer, LanguageSwitcher, Logo,
                   VerificationBadge…
src/layouts/       MainLayout, ArticleLayout
src/views/         Home, JobsIndex, JobDetail, Region*, Country*, Sector*, Guide*, StaticPage, NotFound
src/pages/         index.astro, [...path].astro, 404.astro, robots.txt.ts, rss.xml.ts
src/content/jobs/  12 demo records + 2 excluded test records
src/content/guides/ 10 published guides
```

---

## Verified behaviour (automated)

- Draft records never appear in output (`dist/jobs/_draft-example/` absent).
- Level C records never appear (`dist/jobs/_level-c-example/` absent).
- Expired listings are excluded from listings and sitemap.
- All 280 pages carry title, meta description, canonical and `html lang`.
- Every internal link resolves (41,406 checked).
- Every `<img>` carries an `alt` attribute; every referenced image file exists.
- English pages contain no Bengali interface text (documented exemptions only).
- English counts use correct singular/plural ("1 job", "12 jobs").
- `JobPosting` structured data is emitted only for eligible real jobs (currently none).
- No sitemap is generated while indexing is disabled.
- 156 Chromium renders show no horizontal overflow, broken image, console error
  or failed request (105 light + 51 dark).

---

## Known limitations / next actions

1. **No real jobs yet.** All listings are DEMO fixtures. Adding the first real
   verified job requires a human review and `ownerApproved: true`.
2. **Contact/report forms are not live.** `PUBLIC_CONTACT_FORM_URL` and
   `PUBLIC_REPORT_FORM_URL` are empty, so the site shows an email fallback.
3. **Official source links are unconfirmed.** `src/data/sources.ts` marks
   BMET / BOESL / RAIMS with `urlConfirmed: false`. Confirm each URL before launch.
4. **Git remote and deployment are owner actions.** See
   `docs/GITHUB_SETUP_BN.md` and `docs/CLOUDFLARE_DEPLOYMENT_BN.md`.
5. **Visual QA is Chromium-only.** 156 renders at 360–1440px pass, but real
   devices, Safari, Firefox and screen readers have not been tested. See
   `docs/BETA_TESTING_BN.md` §6.
6. **Guide articles are Bengali only.** English guide pages carry an explicit
   notice and still show the Bengali article. Translating the 10 guides is the
   next content task; nothing is auto-translated.
7. **Deploys require the right Git author.** Vercel blocks every deployment whose
   head-commit author email is not linked to the Vercel/GitHub account. The
   local `user.email` is now `jubyarmolla87@gmail.com` and the site deploys
   automatically from `main`; if commits are made with a different identity,
   deployments show "Blocked" again — see `docs/VERCEL_DEPLOYMENT_BN.md` §9.
8. **The 1.6.0 redesign is not live.** It sits on `redesign/corporate-ui`, which
   is deliberately unmerged; `main` still auto-deploys 1.5.0. Merging is the
   owner's decision.
9. **The real logo file is missing.** `Logo.astro` prefers
   `public/images/fiwfh-logo.png` and falls back to the inline SVG badge, so
   nothing is broken — but the owner still has to drop the artwork in.
10. **Only 9 of 37 countries have a photograph.** The homepage destination grid
    shows those nine; the other 28 country pages keep the plain header. Adding a
    photo means adding it to `scripts/fetch-images.mjs` **and**
    `src/data/images.ts` (`countryPhoto()` has no fallback on purpose).
11. **Orange button labels are below WCAG AA.** White on `#f97316` is ~2.8:1.
    The automated QA measures body text only, so it does not flag this. Darkening
    the background or using navy text would fix it.
12. **`sharp` is undeclared.** `scripts/fetch-images.mjs` needs it, but it is not
    in `package.json`, so the image pipeline fails on a clean `npm install`.

---

## How to resume work

```powershell
cd "D:\OC Ai agent all file\FIWFH all files"
npm install          # only if node_modules is missing
npm run dev
```

Then read `AGENTS.md` for the rules that must not be broken.
