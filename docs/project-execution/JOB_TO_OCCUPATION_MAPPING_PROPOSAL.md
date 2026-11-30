# FIWFH — Job-to-occupation mapping proposal (NO WRITES)

**Status:** PROPOSAL ONLY — no job record or registry was modified. Human approval required before any write.

## Why a proposal is needed
`src/content/jobs/*` currently carries job-level `occupation` text and `sector`, but not the validated global occupation ID. Linking them would improve Country → Career → Job discovery. However, writing `occupationId` to 29 live records is a bulk mapping change; the master checklist requires human review before such writes.

## Proposed candidates (derived from existing verified job frontmatter, NOT written)
| Occupation ID | Evidence available for global identity? | Candidate job records (examples) | Decision |
|---|---|---|---|
| baker | YES — ISCO-08 7512, two government refs in `occupations.ts` | germany-baker-big-berliner, czech-baker-dee-and-d, canada-baker-* (open ones), france-boulanger-*, italy/poland baker roles | READY for human review |
| chef / cook | NO — no identity EvidenceSet in repo | many `*-chef-*`, `*-cook-*` jobs | BLOCKED — identity evidence required first |
| nurse | NO — no identity EvidenceSet in repo | czech-nurse-masaryk, seychelles-nurse (hidden) | BLOCKED |
| welder | NO — no identity EvidenceSet in repo | czech-welder-kozich | BLOCKED |
| construction labourer / carpenter | NO — no identity EvidenceSet in repo | canada-construction-labourer, norway-carpenter | BLOCKED |

## Guard rails for any approved batch
- Max 10–15 records per batch.
- Only jobs whose `occupation` text is unambiguous and whose source evidence supports the occupation.
- Never map a job to a route category; route facts are never identity evidence.
- Add publication/consistency tests after each batch; never fabricate an occupation.
- Rollback: revert the specific frontmatter commits; no data migration is involved.

## Owner decision required
Approve a **baker-only** first mapping batch (the only occupation with verified identity), or defer until more occupation identities are evidenced.
