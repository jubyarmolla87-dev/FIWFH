# FIWFH — Job Re-verification Batch 01

**Date:** 2026-11-30  
**Selection:** Owner chose **oldest verified first** (DECISION_LOG).  
**Batch:** 3 records from 2026-11-14 + 12 from 2026-11-17 = 15 records.  
**Rule:** No record is republished on assumption. Source evidence decides.

## Confirmed so far (direct webfetch by lead agent)

| # | Record | Source status | Evidence | Recommendation |
|---|---|---|---|---|
| 1 | `canada-restaurant-manager-bourbon-st-grill.md` | LIVE 200 | Bourbon St Grill, restaurant manager, Burnaby BC, CAD $37/hour, 30–40 h, advertised until **2026-12-11**, accepts candidates with/without Canadian work permit, no sponsorship offered | KEEP_PUBLISHABLE — update deadline to 2026-12-11, lastVerifiedAt 2026-11-30, reviewDueAt 2026-12-07 |
| 2 | `canada-baker-bliss-gourmet.md` | **410 EXPIRED** (redirect to `jobpostingexpired`) | Vacancy no longer on Job Bank | EXPIRED — do not republish |
| 3 | `canada-construction-labourer-jmk.md` | LIVE 200 | JMK Constructions, construction labourer, Edmonton AB, CAD $28/hour, 35 h, 5 vacancies, advertised until **2026-12-11**, LMIA requested, accepts candidates with/without work permit | KEEP_PUBLISHABLE — update deadline 2026-12-11, verification dates |
| 4 | `portugal-pasteleiro-nata.md` | LIVE but **generic listing page** | `net-empregos.com/pastelaria` shows 457 offers, not the specific verified vacancy | NEEDS_REVIEW — cannot confirm the specific claim from this URL |
| 5 | `qatar-chef-de-partie-raffles.md` | LIVE 200 | Accor REF92958L, Chef de Partie, Raffles Doha, Full-Time/Permanent, Culinary | KEEP_PUBLISHABLE — verification dates; note stored applicationUrl is SmartRecruiters and needs separate check |

## Remaining 10 — subagent verification complete

| # | Record | Status | Finding | Decision |
|---|---|---|---|---|
| 6 | `saudi-pastry-chef-accor.md` | LIVE | Executive Pastry Chef, Sofitel Jabal Omar Makkah (Accor), REF117140O, Full-Time/Permanent; no visa/eligibility statement | KEEP — verification dates updated |
| 7 | `singapore-food-supervisor-vienna.md` | LIVE | VIENNA F&B, FOOD MANUFACTURING SUPERVISOR, SGD 3200–5500/month, expiry 2026-12-02 matches stored | KEEP — verification dates updated |
| 8 | `singapore-warehouse-tee-yih-jia.md` | CLOSED | API `jobStatus: Closed`, deleted 2026-11-21 | EXPIRED — left hidden |
| 9 | `singapore-food-processing-anradus.md` | CLOSED | API `jobStatus: Closed`, deleted 2026-11-19 | EXPIRED — left hidden |
| 10 | `seychelles-housekeeping-clubmed-restricted.md` | LIVE generic listing | 9-job location page; title corroborated, pay/deadline not shown | NEEDS_REVIEW — left unchanged |
| 11 | `seychelles-nurse-clubmed.md` | LIVE generic listing | Same 9-job listing; title corroborated only | NEEDS_REVIEW — left unchanged |
| 12 | `nz-chef-de-partie-sofitel-restricted.md` | LIVE | Sofitel Queenstown, Chef de Partie, NZD 32.15–33.15/hour, "must have right to work in New Zealand" — matches stored restriction | KEEP — verification dates updated |
| 13 | `oman-chef-de-cuisine-millennium.md` | LIVE | Grand Millennium Muscat, Chef De Cuisine, on site; no visa statement | KEEP — verification dates updated |
| 14 | `norway-carpenter-industri.md` | LIVE | NOK 300/hour, deadline 2026-12-07 matches; stored summary wrongly claimed explicit applicant eligibility | FIXED summary + dates; `internationalApplicants: unknown` retained |
| 15 | `norway-cleaner-achive.md` | LIVE | Source says "Bosatt i Trondheim" (residency), Vikariat deltid 20–50%; stored said full-time + Oslo + open eligibility | FIXED city/jobType/eligibility/restrictionNote/summary + dates |

## Applied changes
- 7 KEEP records: `lastVerifiedAt: 2026-11-30`, `reviewDueAt: 2026-12-07`, `sources[].accessedAt: 2026-11-30`; 2 Canada records also `deadline: 2026-12-11`.
- 2 NEEDS_REVIEW Norway records: claims corrected to match the live source (no new claims invented).
- 3 EXPIRED + 3 generic-listing records: unchanged, remain hidden by the date gate.

## Verification
- `npm test` 209/209, `npm run check` 0 errors, `npm run build` **283 pages** (was 261).

## Safety
- No commit, push or deploy.
- Nothing restored merely because it was historically published.
