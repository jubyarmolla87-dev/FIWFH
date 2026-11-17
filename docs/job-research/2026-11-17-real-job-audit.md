# FIWFH — Real Job Integration: Country Coverage & Research Evidence

**Research date:** 2026-11-17 (all sources opened on this date)
**Scope:** Phase 1 (existing-site audit) + Phase 2 (real job research) of the
Real International Job Integration task. No source code, routes, country data,
schema or tests were changed by this research. All URLs below were opened and
read by the research agents; a subset was re-checked by the coordinating agent.

## 1. Verification method

- **Verified** = source page opened, live vacancy text visible, and an active
  Apply route present. If a portal was JavaScript-only, returned 403/522, or
  showed only a search-result snippet, the vacancy is **not counted**.
- **Sponsorship is recorded only when the source explicitly states it.**
  Aggregator "visa sponsorship" tags were rejected unless the employer page
  confirmed them.
- **Bangladesh eligibility** is recorded only when the source explicitly names
  Bangladesh or accepts candidates without local work rights/nationality.
- **Restricted** = source explicitly excludes overseas applicants (e.g.
  "U.S. Citizen required", "must have right to work in New Zealand",
  "do not apply if not authorised to work in Canada"). Such records must never
  be presented as opportunities for a Bangladeshi reader.
- **Auth-bearing URLs** (e.g. Korean Work24 open-API links containing an
  `authKey`) are deliberately replaced by the human-facing application URL;
  no credential or key is stored in this report.

## 2. Phase 1 — existing site baseline

- `src/data/countries.ts` — **61 countries** in 7 regions: Middle East 6,
  Europe 31, Asia 15, North America 2, Oceania 2, Africa 3, Latin America 2.
- `src/content/jobs/` — 17 markdown records: **3 real published jobs (Canada
  only)**, 12 demo fixtures, 2 non-published test records. No other country has
  a real job today.
- `src/content.config.ts` — job schema already carries `sources[]`,
  `lastVerifiedAt`, `reviewDueAt`, `deadline`, `applicationUrl` (required for
  real published jobs), `sponsored`, `eligibility` + `eligibilityEvidence`,
  `verification` A/B/C, `ownerApproved`.
- `src/utils/jobs.ts` — `isPubliclyEligible()` is the single gate: published +
  approved + non-demo + application URL + not expired + not past review window.
  `REVIEW_INTERVAL_DAYS = 7`; expiry is build-time only.
- `src/pages/[...path].astro` derives country, region, sector and route pages
  from the registry; empty country pages already show an honest empty state.
- Existing filters: q, region, country, sector, type, language, verification,
  qualification, verified-only, currency, salary. No sponsorship /
  international / Bangladesh / experience filters yet.
- Existing anti-scam and "not a recruitment agency" notices are already in
  `src/i18n/ui.ts`; no new messaging is required for the baseline.

Re-verification of the 3 existing Canada postings on 2026-11-17: all three
returned HTTP 200 with matching titles, deadlines 2026-11-26/27, and the line
"other candidates, with or without a valid Canadian work permit".

## 3. Coverage summary

| Region | Countries | ≥1 verified vacancy | No verified vacancy |
|---|---:|---:|---:|
| Middle East | 6 | 6 | 0 |
| Europe | 31 | 11 | 20 |
| Asia | 15 | 11 | 4 |
| North America | 2 | 2 | 0 |
| Oceania | 2 | 2 | 0 |
| Africa | 3 | 3 | 0 |
| Latin America | 2 | 2 | 0 |
| **Total** | **61** | **37** | **24** |

\* The United States has one webfetch-verified posting but it is explicitly
U.S.-citizen-only, so it yields **no usable opportunity** for this audience.
It is counted as "verified" in the table but must not be published as an
international opportunity.

**61 countries → 37 have at least one webfetch-verified live vacancy; only
Canada has postings explicitly open to candidates without local work rights.**

Countries with **no verified vacancy** (24): Netherlands, Belgium, Austria,
Switzerland, Ireland, Sweden, Denmark, Finland, Iceland, Luxembourg, Malta,
Croatia, Poland, Romania, Lithuania, Latvia, Estonia, Slovakia, Bulgaria,
Cyprus, Indonesia, Japan, Malaysia, Vietnam.

## 4. Verified evidence by region (compact)

### Middle East — 8 candidates
Saudi Arabia: Executive Pastry Chef, Sofitel Jabal Omar Makkah (Accor) —
https://careers.accor.com/global/en/job/executive-pastry-chef-in-sofitel-jabal-omar-makkah-makkah-saudi-arabia-jid-108139
UAE: Commis I, Rixos Al Mairid Ras Al Khaimah —
https://careers.accor.com/global/en/job/commis-i-in-rixos-al-mairid-ras-al-khaimah-ras-al-khaimah-unit-jid-113062
Qatar: Chef de Partie, Raffles Doha —
https://careers.accor.com/global/en/job/chef-de-partie-in-raffles-doha-doha-qatar-jid-82672
Kuwait: Commis I, Marriott Executive Apartments Kuwait City —
https://careers.marriott.com/commis-i/job/P1-7705927-0
Oman: Commis 2 Pastry (<1 yr), St. Regis Al Mouj Muscat —
https://careers.marriott.com/commis-2-pastry/job/P1-7707360-0 ; Chef de Cuisine,
Grand Millennium Muscat —
https://grand-millennium-muscat.millenniumhotelscareers.com/jobs/8025005-chef-de-cuisine
Bahrain: Head Baker, Raffles Al Areen Palace —
https://careers.accor.com/global/en/job/head-baker-in-raffles-al-areen-palace-bahrain-manama-bahrain-jid-114783
No Gulf posting states visa sponsorship or Bangladesh eligibility.

### Europe — 32 candidates across 11 countries
Germany (3, official Arbeitsagentur): baker roles incl. 16–18 €/hr with the
explicit line "eine gültige Arbeitserlaubnis ist erforderlich" (**restricted**);
big Berliner GmbH 37–40 k€/yr; Manufacture Delicate 18 €/hr (career changers OK).
Norway (2, NAV arbeidsplassen): cleaner (English/Norwegian OK), carpenter
7 Dec deadline, NOK 300/hr (English/Norwegian OK).
UK (2, NHS Jobs): Healthcare Assistant ×2, closing 30 Nov / 6 Dec.
France (3, France Travail): baker/pastry roles posted 17 Nov, **listing-level
only** (JS-rendered body) → lower verification level.
Italy (2, Club Med): Sous Chef / Demi Chef, "110 nationalities", English
mandatory; no sponsorship statement.
Hungary (4, MÁV-csoport official careers), Czechia (4, ÚP ČR data mirror:
baker 27,500 Kč, welder 30,000 Kč, nurse 35,274 Kč, dairy worker 36,000 Kč),
Portugal (4, Net-Empregos: pastry/baker/food engineer), Spain (4, SAE data
mirror: baker, chef, cook, electrician with deadlines 20–25 Nov), Greece (1,
Domes Resorts cook via third-party). **Slovenia (3, Salax via raditi.eu) is the
only European source with explicit visa support**: "assistance with arranging
a work permit and visa" / "free processing of the necessary work permit and
visa" for cook, caregiver and production technologist.

### Asia — 12 candidates across 6 countries
South Korea (3, Work24/MoEL): manufacturing (F5/F6 residents eligible),
hospital cleaner (30 Nov), elderly-care social worker (30 Nov, Korean licence).
Singapore (3, MyCareersFuture official API, status Open): Warehouse Executive
S$3,000–4,000 (expires 21 Nov), Food Processing Worker S$1,600–2,900 (expires
19 Nov), Food Manufacturing Supervisor S$3,200–5,500 (expires 2 Dec).
Türkiye (3, İŞKUR): construction technician (30 Nov, in-person application),
elderly-care worker (13 Dec), waiter ×10 (12 Dec; online apply needs Turkish ID).
Thailand (2): MAHLE BOI Officer (official employer), Adecco BOI Staff
฿30,000–40,000/month. China (1): Beijing K12 kindergarten teacher, 26–32 k CNY,
work-visa support stated but **native English speaker required**. Taiwan (1):
TSMC "Southeast Asia & India" IT Engineer. Kazakhstan (2): Eurogroup Engineering
lead construction supervision engineer + mechanical engineer (email apply).

### North America / Oceania — 6 candidates
Canada: 3 existing published jobs re-verified today + SHARMA SWEETS baker
(Calgary, $37.50/hr, deadline 20 Nov, "other candidates, with or without a
valid Canadian work permit"). Calgary Italian Bakery posting is
**restricted** ("do not apply if not authorised to work in Canada").
USA: VA Boston Cook ($28.61–33.38/hr) — **restricted, U.S. citizens only**.
Australia: Casual Commis Chef, Novotel Sydney (Accor). New Zealand: Chef de
Partie, Sofitel Queenstown — **restricted, "must have right to work in NZ"**.
Two Workforce Australia postings whose snippets stated sponsorship were NOT
counted because the pages could not be loaded.

### Africa / Latin America — 12 candidates
Mauritius (2, myjob.mu: Team Leader Rs 51–75k, Room Attendant), Seychelles
(2, Club Med: housekeeping lead marked "Seychelles, local" = restricted; nurse
"resorts Seychelles or overseas"), South Africa (2, work.net.za: Eskom artisan
electrician 26 Nov, Gauteng admin officer 27 Nov), Chile (2, mining job board:
Glencore SAP specialist, BHP analytics specialist), Panama (2: Langan
geotechnical engineer via Greenhouse, Maersk procurement via Workday). None
state sponsorship or Bangladesh eligibility.

## 5. Deliberately rejected / not publishable

- Aggregator "visa sponsorship available" tags (Bulgaria, Australia snippets)
  where the original source could not be opened.
- Korean Work24 **open-API URL containing an authKey** — never store keys in
  content; use the human-facing `empDetailView.do` URL instead.
- Stacked/legacy listings: Croatian salary in kuna (euro adopted 2023), expired
  EURES/Lithuania results, Guidable Japan offers marked closed, LACHA Korea
  ("private company, not a government office").
- Any posting that explicitly requires local citizenship/work rights.

## 6. Proposed data architecture (for approval before implementation)

1. **No country/route redesign.** Keep `COUNTRIES`, all 61 slugs, existing
   routes, SEO metadata, ENG/BN and dark mode unchanged.
2. **One file per job** in existing `src/content/jobs/` Markdown collection.
   Add only these optional, evidence-backed fields to `jobSchema`:
   - `internationalApplicants: 'open' | 'restricted' | 'unknown'` +
     `internationalEvidence` (short source quotation, required when "open");
   - `bangladeshEligible: 'yes' | 'no' | 'unknown'` (default `unknown`; set
     `yes` only with an explicit source statement);
   - `visaSupport: 'employer-assisted' | 'not-stated' | 'not-available'` +
     `sponsorshipEvidence`;
   - `experienceLevel: 'entry' | 'mid' | 'senior'`;
   - `sourceKind: 'employer' | 'government' | 'recognized-platform' |
     'aggregator'` to justify verification level A/B.
   Existing `sponsored`, `eligibility`, `sources[]`, `lastVerifiedAt`,
   `reviewDueAt`, `deadline` remain the backbone.
3. **Derived job status** (no new stored field): `active` when the existing
   `isPubliclyEligible()` gate passes, else `expired` / `closed` /
   `verification-required`. Only `active` appears in search and country pages.
4. **Filters**: extend `JobFilters.astro` and the filter script with
   sponsorship, international applicants, Bangladesh eligibility and
   experience level, following the existing pattern of only offering a value
   when at least one published job has it (so no empty/misleading filter).
5. **Duplicate detection**: a script + unit test keyed on normalised
   employer + title + country + city + external posting id; run in CI.
6. **Freshness**: keep the 7-day review rule and `npm run verify:sources`;
   document that static builds cannot remove a job the moment its deadline
   passes — it disappears at the next build (existing documented limitation).
7. **Staging**: land schema + tests + filters first; then publish only
   A-level official-source jobs (employer/government portals); then B-level
   recognised-platform records. Restricted postings are either omitted or
   clearly labelled "restricted — not open to overseas applicants".
8. **Documentation**: this evidence file, a final per-country coverage report,
   and a data-freshness/verification policy are committed with the work.

## 7. Implementation outcome (2026-11-17, local only)

Owner decision: publish **both A and B levels**, keep restricted postings with
an explicit label, and commit this evidence file (`30349a4`). The proposed
architecture was implemented in `3.4.0`:

- 65 new job records added; directory now has **68 published real jobs across
  37 countries** (39 level A, 29 level B) plus 12 named demo fixtures.
- Evidence-backed fields added to the schema; 9 postings are open to
  international applicants, 7 restricted and labelled, 4 state employer
  visa/work-permit assistance. **No source named Bangladesh**, so none of the
  68 records claims Bangladesh eligibility.
- Four new filters plus a restriction badge on cards and a restriction/visa
  notice on job detail pages. Empty filters are hidden until data exists.
- QA: astro check 0/0/0, 97/97 tests, 409 pages, 96,281 links clean, 190 visual
  renders with 0 problems, 70/70 interaction, 66 renders + 33 cross-engine
  checks with 0 problems, 379/379 Apply Now checks.

Production received this work on 2026-11-17 in two CLI deployments:
`dpl_Aiw8pNUkevtcHi7aB7dtARdJkYp4` (jobs, commit `a6829aa`) and
`dpl_CgZqmLmsHKXTQd4pNVWXx9x3MJkM` (hero asset fix, `e2850e5`). Both are READY
at `https://fiwfh.vercel.app`, live QA 33/33. No Git push was made; Vercel Git
auto-deploy is still disabled.
