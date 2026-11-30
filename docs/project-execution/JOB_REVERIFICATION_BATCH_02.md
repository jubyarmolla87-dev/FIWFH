# FIWFH — Job Re-verification Batch 02

**Date:** 2026-11-30 · **Selection:** oldest-first continuation after Batch 01.  
**Batch:** 15 records (2026-11-17 verification date), excluding `canada-baker-bliss-gourmet.md` which was already confirmed EXPIRED in Batch 01.

## Records
1. australia-commis-chef-novotel.md — Accor careers
2. bahrain-head-baker-raffles.md — Accor careers
3. brunei-medical-officer-jpmc.md — JPMC Brunei careers page
4. canada-baker-calgary-italian-restricted.md — Job Bank 50456783
5. canada-baker-sharma-sweets.md — Job Bank 50513158
6. chile-analyst-bhp.md — miningjobboard listing
7. chile-sap-specialist-glencore.md — miningjobboard listing
8. china-k12-kindergarten-teacher.md — echinacities
9. czech-baker-dee-and-d.md — praceaz.cz listing
10. czech-nurse-masaryk.md — praceaz.cz listing
11. czech-welder-kozich.md — praceaz.cz listing
12. france-boulanger-leclerc.md — francetravail
13. france-boulanger-ryder.md — francetravail
14. georgia-dispatcher-north-star.md — findjobs.ge
15. georgia-junior-doctor.md — findjobs.ge

## Verification results (subagent, read-only, 2026-11-30)

| # | Record | Status | Finding | Action |
|---|---|---|---|---|
| 1 | australia-commis-chef-novotel.md | LIVE | Title/employer/location supported; conflict: `jobType: full-time` vs source "Casual"; `experienceLevel: entry` vs source asks prior Chef de Partie experience | FIX jobType/experience + dates |
| 2 | bahrain-head-baker-raffles.md | LIVE | All claims supported, no conflict | KEEP — dates |
| 3 | brunei-medical-officer-jpmc.md | EXPIRED | Application URL says "position has been filled", source 403 | EXPIRED — left hidden |
| 4 | canada-baker-calgary-italian-restricted.md | EXPIRED 410 | Not re-verifiable | EXPIRED — left hidden |
| 5 | canada-baker-sharma-sweets.md | LIVE | Salary/eligibility quote match; conflicts: deadline 2026-11-20 vs live 2026-12-04, LMIA not captured, title mismatch | FIX deadline + visaSupport note + dates |
| 6 | chile-analyst-bhp.md | LIVE detail page | Recorded source URL is stale generic listing | FIX source URL to detail + dates |
| 7 | chile-sap-specialist-glencore.md | LIVE | Claims supported; source has closing date 2026-11-30 not in record | KEEP + add deadline + dates |
| 8 | china-k12-kindergarten-teacher.md | EXPIRED | "This ad has expired" | EXPIRED — left hidden |
| 9 | czech-baker-dee-and-d.md | LIVE | Exact row matches | KEEP — dates |
| 10 | czech-nurse-masaryk.md | LIVE | Exact row matches | KEEP — dates |
| 11 | czech-welder-kozich.md | LIVE | Exact row matches | KEEP — dates |
| 12 | france-boulanger-leclerc.md | LIVE | Employer not visible on offer; experience/full-time unverified | NEEDS_REVIEW — left unchanged |
| 13 | france-boulanger-ryder.md | EXPIRED 404 | Not supported | EXPIRED — left hidden |
| 14 | georgia-dispatcher-north-star.md | LIVE | All claims supported | KEEP — dates |
| 15 | georgia-junior-doctor.md | LIVE | Claims supported; source has apply-before 2026-12-16 not in record | KEEP + add deadline + dates |

## Applied changes
7 KEEP records (2,7,9,10,11,14,15) verification dates; 5 conflict fixes (1,5,6,7,15); 4 EXPIRED/NEEDS_REVIEW left hidden/unchanged.

## Safety
No commit, push or deploy until owner approval. No job restored without evidence.
