# FIWFH — Batch 08: Guides + Search gap audit

**Date:** 2026-11-30 · **Scope:** read-only audit, then implementation of only the gaps that could be filled from evidence/code already in the repository.
**Release:** commit `cb589f0`, deploy `dpl_9vrkG7dqSDdy2z5Hiw1JHyKExvNW` (production Ready), `qa:live` 34/34.

## Guides (`src/content/guides`, `src/content/guides-en`)

| Area | Status | Evidence / note |
|---|---|---|
| 11 published Bengali guides with 11 English bodies | COMPLETE | `guides.test.mjs`: every published guide has an EN body, no Bengali in EN bodies, identical `##` heading counts, all illustrations on disk |
| Source links (1–3 per guide, official hosts) | COMPLETE | frontmatter `sources[].url` on every guide; no new claim added |
| EN/BN public strings | COMPLETE | all new strings added to `src/i18n/ui.ts` as `[bn, en]` |
| Keyword search on the guides index | MISSING → IMPLEMENTED | `GuidesIndex.astro` now renders a keyword field and filters existing cards via shared `normalize`/`matchesAll`; search blob is derived from existing slug/title/description only |
| Empty-result path for a guide search | MISSING → IMPLEMENTED | honest `guide.noResults` panel with a working clear button; 5 new checks in `qa-interaction.mjs` |
| New guide content / claims | EVIDENCE-BLOCKED | none added; no fabricated guide or source |

## Search (`src/utils/search.ts`, `src/components/JobCard.astro`, `src/views/JobsIndex.astro`)

| Area | Status | Evidence / note |
|---|---|---|
| Keyword haystack | COMPLETE | `JobCard.astro` already indexes title, employer, country, sector, occupation, city, language, skills, summary, documents and `searchAliases` |
| Skills search | COMPLETE in code; EVIDENCE-BLOCKED in coverage | only 3 pilot real jobs carry `skills` / `searchAliases` / `occupationId`; the remaining live jobs have no verified skills in their sources, so none was invented |
| Occupation aliases / local titles | EVIDENCE-BLOCKED | Phase 1 audit: only Baker has identity evidence; `localTitles` stays empty (`SUBSECTORS` stays empty too) |
| Filters | COMPLETE | region, country, sector, type, verification, qualification, verified-only, international, Bangladesh, visa support, experience, currency/period/min/max salary, job language, sort; each option is offered only when a published job actually has the value |
| Salary-aware filtering | COMPLETE | `salaryMatchesFilter()` refuses to compare unlike currencies/periods |
| Empty-result QA | COMPLETE | jobs: empty panel + clear-all covered in `qa-interaction.mjs`; guides: added this batch; zero-job states use explicit SKIP branches |
| One normalization implementation | MISSING → COMPLETE | `JobsIndex.astro` had a duplicate inline normalizer despite `search.ts` documenting a single shared implementation; it now imports `normalize` + `matchesAll` from `utils/search.ts` |

## Implemented this batch
- `src/i18n/ui.ts`: `guide.searchPlaceholder`, `guide.noResults` (bilingual).
- `src/views/GuidesIndex.astro`: keyword search over existing guide metadata, hidden zero-result panel, clear button, scoped layout style.
- `src/views/JobsIndex.astro`: removed duplicated normalizer; uses shared `normalize` and `matchesAll`.
- `scripts/qa-interaction.mjs`: 5 new guide-search checks (75 → 80 total).

## Not touched
- No job record, occupation registry, country profile, salary, licence or eligibility text was changed.
- Job-to-occupation bulk mapping remains `PROPOSAL ONLY` (`JOB_TO_OCCUPATION_MAPPING_PROPOSAL.md`).
- 9 collector files untouched; automation DEFERRED; account persistence / cross-device / GA4 realtime WAITING_FOR_USER.

## Verification
`npm test` 209/209 · `npm run check` 0 errors/0 warnings/0 hints · `npm run build` 323 pages · `check:links` 323 HTML / 76,466 links · `qa:welcome` 49/49 · `qa:interaction` 80/80 · `qa:account` 256/256 · `qa:visual` 190 renders, 0 problems · `qa:live` 34/34 after deploy.
