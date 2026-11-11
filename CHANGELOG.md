# Changelog

All notable changes to FIWFH are recorded here.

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
