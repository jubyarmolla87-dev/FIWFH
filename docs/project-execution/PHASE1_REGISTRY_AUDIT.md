# FIWFH — Phase 1 Global Data Foundation audit

**Date:** 2026-11-30 · **Scope:** read-only audit of registries under `src/data/`. No working module was recreated or rewritten.

## Exact counts (imported at runtime)
| Registry | Count | Status |
|---|---:|---|
| languages.ts | 46 | COMPLETE — codes drive job chips, menu links, filters |
| countries.ts | 61 | COMPLETE — region/sector/language/flag relationships validated by tests |
| sectors.ts | 16 | COMPLETE — job schema enum derives from registry |
| regions.ts | 7 | COMPLETE — job schema enum derives from registry |
| official sources (sources.ts) | 3 | COMPLETE — BMET, BOESL, BMET RAIMS, all urlConfirmed |
| evidence.ts | — | COMPLETE — required URL/quote/accessedAt/covers, derived statuses, conflict-by-ID |
| review-policies.ts | 6 policies | COMPLETE — only job-vacancy has a 7-day interval; others null with written basis |
| occupations.ts | 1 (baker) | FOUNDATION ONLY — identity evidence verified/corroborated from 2 government sources |
| subsectors.ts | 0 | INTENTIONALLY EMPTY — evidence-gated; no subsector evidence in repo |
| country-occupations.ts | 1 (baker × germany) | FOUNDATION ONLY — route applicability from one government posting |

## Complete
- Evidence model + validation + deterministic claim-status derivation.
- Language, country, sector, region, official-source registries and schema coupling.
- Baker global identity and Baker×Germany profile with separate country-specific evidence.
- Gating functions: `publishableOccupations`, `publishableProfiles`, `profileHasInvalidEvidence`.

## Missing / evidence-blocked (do NOT fill without new evidence)
- Second occupation identity: repo contains **no** verified/corroborated identity evidence for any occupation other than Baker. Job titles in `src/content/jobs/` are vacancy claims, not occupation-identity evidence; WorkRoute categories must never be used as identity evidence.
- Subsectors: zero evidence records; `SUBSECTORS` must stay empty.
- Baker `localTitles`, `overview`, `related`: no evidence sets exist for these optional claims. Adding them would create a new published fact, which the pilot gate forbids.
- Additional country-occupation profiles: no country-specific evidence besides Baker×Germany.
- Occupation aliases beyond Baker's ISCO-08 / NOC 7512 and Bengali forms: no verified source in repo.

## Safe completion in this batch
**None.** Every remaining Phase 1 gap is evidence-blocked; no existing verified evidence can fill it without inventing a claim. The correct action is to leave the pilot minimal, as the tests `evidence-model.test.mjs` and `seo-dom.test.mjs` pin. See `JOB_TO_OCCUPATION_MAPPING_PROPOSAL.md` for the separate, approval-gated mapping proposal.

## Owner action required to unlock
Open and record identity evidence for candidate occupations (verification-grade, with verbatim quote, URL, accessedAt, covers) and country-specific evidence per country. Until then: NOT VERIFIED / research required.
