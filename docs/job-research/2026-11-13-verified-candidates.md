# Job research - verified candidates (2026-11-13)

**Status:** research record only. **Nothing in this file is published on the site.**

**Superseded in part:** the Canada research that did lead to publication is
recorded separately in `docs/job-research/2026-11-14-canada-jobbank.md`
(three Job Bank postings published on 2026-11-14). The candidates below were
either restricted to Canadian citizens/residents or could not be confirmed at
the time, so none of them was published.

Why: `docs/VERIFICATION_POLICY_BN.md` requires a human `ownerApproved: true` on
every published record, and `src/content.config.ts` fails the build without it.
An AI or a script may research and prepare a record; it may not publish one.

---

## 1. Method

- Date of research: **2026-11-13** (Asia/Dhaka).
- Sources consulted, in the order the brief requires (official first):

| Source | Type | Result |
|---|---|---|
| `https://eures.europa.eu/` | EU official (EURES) | Reachable. The vacancy search itself is a JavaScript application; individual postings could not be captured as stable text without a session. |
| `https://www.make-it-in-germany.com/en/` | German federal government | Reachable, but served a **CAPTCHA / bot-protection** page. The check was **not** solved or bypassed, and no data was taken from it. |
| `https://tyomarkkinatori.fi/en` | Finnish official (KEHA Centre) | Reachable. Vacancy search is also a JavaScript application. |
| `https://www.jobbank.gc.ca/` | Government of Canada | Reachable and server-rendered. Individual postings expose employer, wage, hours, language, experience, closing date **and an explicit "who can apply" statement** — the only source that let eligibility be verified rather than assumed. |

- No social-media advertisement, no aggregator-only listing and no paid
  recruitment page was used as evidence.
- Rate limits and terms were respected: a handful of page requests, no scraping
  loop, no account creation.

## 2. Candidate verified as open (not publishable yet)

### Bliss Gourmet Baked Goods Inc — Baker

| Field | Value (as published by the source) |
|---|---|
| Title | baker |
| Employer | Bliss Gourmet Baked Goods Inc (employer site: `https://blissgourmet.ca/`) |
| Country / city | Canada — Winnipeg, MB (R2W 3B2) |
| Sector | Bakery / food production |
| Employment type | Permanent, full-time, 30–40 hours per week |
| Salary | CAD 18.00 per hour |
| Experience | 1 year to less than 2 years |
| Education | Secondary (high) school graduation certificate |
| Language | English |
| Vacancies | 1 |
| On site | Yes — no remote option |
| Posted | 2026-11-12 |
| Advertised until | **2026-11-26** |
| Source | Job Bank posting `50717092`, Job Bank job number `3718796` |
| Source URL | `https://www.jobbank.gc.ca/jobsearch/jobposting/50717092` |
| Who can apply (verbatim) | "Canadian citizens and permanent or temporary residents of Canada" **and** "other candidates, with or without a valid Canadian work permit" |
| Work-permit / sponsorship | **Not stated.** The posting does not offer or promise sponsorship, relocation, accommodation or airfare. |
| How to apply | "Direct Apply" on the Job Bank posting (free Job Bank account required). No employer e-mail address is published. |
| Last verified | 2026-11-13 |

**Eligibility for a Bangladesh-based applicant:** the posting explicitly accepts
"other candidates, with or without a valid Canadian work permit", so an
application from Bangladesh is permitted by the advertisement. That is **not** a
job offer, a visa or a work permit, and the employer makes no sponsorship claim.

**Why it is not published:**

1. Canada is not in the 37-country registry (`src/data/countries.ts`), and the
   job schema's `region` enum only allows `middle-east`, `europe`, `asia`. Adding
   Canada would change the site's stated country count and the region
   architecture, which the current brief says to preserve.
2. Publishing needs the owner's `ownerApproved: true` after a human read.

If the owner decides to add Canada (or another non-registry country), this record
can be promoted as-is once the closing date is re-checked (it expires on
2026-11-26, i.e. 13 days after this research).

## 3. Candidate rejected during research (example of the rule working)

**Sobeys Westlock — bakery supervisor**, Westlock AB, CAD 18.00/h, posted
2026-11-13, advertised until 2026-11-27, Job Bank `50720722`.

Its "who can apply" block says: *"You can apply if you are a Canadian citizen, a
permanent resident of Canada, or a temporary resident of Canada with a valid work
permit. Do not apply if you are not authorized to work in Canada."*

→ **Excluded.** It is a real, open job, but not one a Bangladesh-based applicant
may apply for. It is recorded here so the exclusion is auditable.

## 4. What would make the next batch publishable

1. A country that already exists in `src/data/countries.ts` **and** a source that
   states third-country eligibility in the posting itself.
2. A stable, citable URL per posting plus the date it was opened.
3. A closing date (or a `lastVerifiedAt` no older than 7 days).
4. The owner's review and `ownerApproved: true`.

Portal notes for the next attempt (all official):

- Germany: `make-it-in-germany.com` is CAPTCHA-protected from this network; use a
  normal browser session, not automation.
- EU: EURES postings often target EU/EEA citizens; check the posting's own
  eligibility text before recording anything.
- Finland: `tyomarkkinatori.fi` vacancy pages render client-side; open them in a
  browser and copy the fields.
- Gulf states: prefer the employer's own careers page or the national labour
  authority; do not use agency Facebook posts.

## 5. Re-verification

`npm run verify:sources` walks every **non-demo** job file, re-requests each
source URL and flags any record whose `lastVerifiedAt` is older than the 7-day
review window. Today it reports that there are no real jobs to verify — which is
the honest state of the data.
