# Job research and publication record - Canada (2026-11-14)

**Status:** three records published, four checked and rejected.
**Source:** Job Bank, Government of Canada (`jobbank.gc.ca`). Government source,
opened directly with no CAPTCHA and no login.

This file records what was checked, what was published and what was rejected, so a
later reviewer can see the reasoning instead of re-opening every posting.

---

## 1. Method

1. Opened the live Job Bank search (`/jobsearch/jobsearch?sort=D`) and read the
   newest postings.
2. For every candidate, read the posting page and captured: title, employer,
   location, wage, hours, vacancies, terms of employment, education, experience,
   work language, NOC code, posted date, closing date and the exact text of the
   **"Who can apply for this job?"** block.
3. Published only postings that satisfied **all** of the following:
   - the posting is made by the **employer itself**, not by a licensed
     third-party recruiter;
   - the "who can apply" block explicitly accepts *"other candidates, with or
     without a valid Canadian work permit"*;
   - every field in our record is stated by the source, with nothing inferred;
   - the closing date is still in the future.
4. Recorded the eligibility sentence verbatim in `eligibilityEvidence` and the
   education sentence in `qualificationEvidence`, because
   `src/content.config.ts` refuses to build an `explicitly-open` record without
   that quotation.

`npm run verify:sources` re-opened all three published URLs afterwards and got
HTTP 200 for each, inside the review window.

---

## 2. Published (3)

| Job Bank # | Employer | Title | Location | Wage | Hours | Vacancies | Closing |
|---|---|---|---|---|---|---|---|
| 50717092 | Bliss Gourmet Baked Goods Inc | Baker | Winnipeg, MB | CAD 18.00/h | 30-40 | 1 | 2026-11-26 |
| 50723029 | JMK Constructions | Construction labourer | Edmonton, AB | CAD 28.00/h | 35 | 5 | 2026-11-27 |
| 50723030 | Bourbon St Grill | Restaurant manager | Burnaby, BC | CAD 37.00/h | 30-40 | 1 | 2026-11-27 |

All three carry the same eligibility sentence on the source:

> "The employer accepts applications from: Canadian citizens and permanent or
> temporary residents of Canada; other candidates, with or without a valid
> Canadian work permit."

Other verified facts:

- **50717092** - posted 2026-11-12, permanent full-time, secondary (high) school
  graduation certificate, 1-2 years of experience, English, NOC 63202.
- **50723029** - posted 2026-11-13, permanent full-time, no degree/certificate/
  diploma, no experience (will train), English, NOC 75110. Outdoor work, on the
  road, weight handling up to 45 kg.
- **50723030** - posted 2026-11-13, permanent full-time, College/CEGEP, 2-3 years
  of experience, English, NOC 60030. Supervises 11-15 people.

None of the three offers sponsorship, relocation, accommodation, meals or an air
ticket, and none publishes an employer e-mail address. The published records say
exactly that instead of implying more.

---

## 3. Rejected (4 checked in detail, plus the restricted group)

| Job Bank # | Title | Reason for rejection |
|---|---|---|
| 50723032 | Early childhood educator (ECE) level 3 | "Who can apply" is open, **but** the posting is made by a *licensed third-party* for Kids3 Lacombe Daycare Center Inc. We publish the employer's own vacancy, not a recruiter-mediated copy, so this was left out. |
| 50273641 | (newest posting, checked 2026-11-14) | "Do not apply if you are not authorized to work in Canada." Restricted. |
| 50024360 | (checked 2026-11-14) | Same restricted block. |
| 50609936 | (checked 2026-11-14) | Same restricted block. |
| 50402614 | (checked 2026-11-14) | Same restricted block. |

Also seen and skipped for the same restricted wording: 50723033 (nanny, Oakville
ON), 50723034 (food service supervisor), 50723031 (landscape worker, Bromont QC),
50723028 (food counter attendant).

The restricted block reads:

> "You can apply if you are: a Canadian citizen; a permanent resident of Canada;
> a temporary resident of Canada with a valid work permit. Do not apply if you
> are not authorized to work in Canada."

A reader in Bangladesh cannot apply to those, so publishing them would only waste
their time. Nothing from a rejected posting appears on the site.

---

## 4. What the publication changed in the code

- `src/content/jobs/canada-baker-bliss-gourmet.md`
- `src/content/jobs/canada-construction-labourer-jmk.md`
- `src/content/jobs/canada-restaurant-manager-bourbon-st-grill.md`

Each is `verification: A`, `ownerApproved: true`, `demo` absent, with
`applicationUrl` pointing at the Job Bank posting and `sources[]` naming the
government page that was opened.

The job detail page now shows **"Who can apply"** and **"Qualification level"** as
their own rows, each with the quoted source wording underneath, so the reader sees
the sentence the claim is based on.

---

## 5. New guide: reading a Job Bank posting

`src/content/guides/11-canada-jobbank.md` (Bengali) and
`src/content/guides-en/11-canada-jobbank.md` (English) explain the "who can
apply" block, the difference between an employer-specific and an open work
permit, what an LMIA is, and that Direct Apply is free. Sources: Job Bank's
foreign-candidates page and two IRCC pages (work permits, LMIA), all opened on
2026-11-14.

Artwork: `public/images/guides/11-canada-jobbank.svg`, generated by
`scripts/make-guide-art.mjs` (same template as the other ten).

---

## 6. Limits of this record

- Job Bank says on every posting that the Government of Canada "cannot guarantee
  its authenticity". A verified listing here means *the source says this*, not
  *the job is guaranteed*.
- A work permit is a separate process from the posting. None of the three
  employers offers sponsorship.
- Postings can be withdrawn before their closing date. `reviewDueAt` is set to
  2026-11-21 so all three are re-checked before they expire.
