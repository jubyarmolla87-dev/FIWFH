# FIWFH — Final Owner Decision Summary

**Date:** 2026-12-01 · **Audited HEAD:** `0dd40d9` (Batch 21 dependency-only P5; Batch 22 adds documentation and a test guard) · **Status:** one page, no new claims.
**Applied:** decision A (B-11 resolved), B-02 = Option A (collector files kept
untracked), B-08 = Option A (community explicitly unmoderated), B-10 =
dependency phases P0–P4 applied sequentially on 2026-12-01, the critical
`websocket-driver` advisory cleared in P5 (2026-12-02), and B-10 / `tar` =
Option A (2026-12-02, high advisory kept deferred as an owner-accepted risk).
**Next open decision: B-03 / B-04 / B-06.** (B-05 runs whenever you next sign out.)
Everything the repository can verify is green: 321 pages, 236 unit tests in this
working tree (227 in the committed repository), 75,954 internal links,
0 accessibility/SEO findings, 7/7 weight limits, live 34/34.
`npm audit` today: **15 vulnerable packages — 0 critical, 1 high (deferred and
owner-accepted), 14 moderate, 0 low**. The one high is `tar@7.5.23`
(`GHSA-25mm-r35j-6hgm`, Node/CLI-only, absent from `dist/`); both consumers cap
at `tar` 7.x, so it stays deferred rather than forcing a breaking major. The 14
moderate items are `firebase-tools`' own Cloud SDK chain, each already the newest
version its parent range allows, so they wait on upstream, not on you.
What is left is **your decision**, not missing code. Full steps, URLs and
share/secret rules: `OWNER_ACTION_RUNBOOK.md`.

| # | Decision | Reply with | If you do nothing | Runbook |
|---|---|---|---|---|
| 1 | Collector files — **B-02 resolved: kept untracked** | nothing; this row is closed | they stay local and untracked; committed repo 227 tests, this tree 236 | §1 |
| 2 | Sign-in record (**B-11 — resolved** by decision A) and logout re-test (**B-05 — active**) | nothing for B-11; for B-05 report the logout outcome | B-11 stays resolved; current-build logout stays unverified | §2 |
| 3 | Community moderation — **B-08 resolved: unmoderated** | nothing; this row is closed (any "actively moderated" wording needs a new decision) | invites stay informational; `/report/` stays the single route; no moderation claim | §3 |
| 4 | Dependency phases P0–P5 and the `tar` deferral — **B-10 resolved: applied**; `tar` = OPTION A (accepted residual risk) | nothing; P0–P4 are shipped, P4 is a no-op, P5 cleared the critical advisory, and `tar` is deliberately deferred | 1 high `tar` advisory stays (owner-accepted, Node/CLI-only, not in `dist/`) and 14 moderate `firebase-tools`-chain advisories remain until upstream releases a fix; 0 critical | §4 |
| 5 | Cross-device account persistence (B-03/B-04) | approve enabling Firestore, then test on a second device | data stays browser-local; no sync is claimed | §5 |
| 6 | GA4 realtime and privacy (B-06) | confirm what Realtime shows | analytics stays "deployed", not "verified" | §6 |
| 7 | Automation activation (B-07) | *"approve automation Option A"* or *"keep deferred"* | no schedule, no writes, workflow unmerged | §7 |
| 8 | Firebase web API key restriction (S-1) | *"S-1: restricted"* | the key stays unrestricted; recorded as open | §7 |

**Next open decision: B-03 / B-04 / B-06** (account persistence + GA4). Then S-1.
(B-02, B-08, B-10 and B-11 are resolved; B-05 runs whenever you next sign out and
back in. The 1 high `tar` advisory is deferred by your Option A and accepted, and
the 14 remaining moderate advisories need an upstream `firebase-tools` release —
neither needs a decision from you.)

### Not waiting on you

- Phase 1 (occupations, subsectors, extra country profiles), the guides/skills
  coverage gaps and occupation aliases are **EVIDENCE-BLOCKED** — `PHASE1_REGISTRY_AUDIT.md`
  and `PHASE_GUIDES_SEARCH_AUDIT.md` show no verified evidence exists in the repo.
  They will not be filled with invented pages.
- The gates are green. Batch 18 changed exactly one public sentence — the
  community moderation line in `src/i18n/ui.ts`, in English and Bengali — and the
  live site was re-checked afterwards: `/community/` serves "*FIWFH does not
  moderate the third-party Telegram or WhatsApp groups…*", `/bn/community/` serves
  the Bengali equivalent, and neither page claims active moderation.
- Batch 19 changed **no public copy**: it moved dependency versions and two config
  files only, and the 321 built pages were diffed before/after — 0 route changes, 0
  `title`/`canonical`/`hreflang`/`robots`/`lang` differences, identical DOM skeleton.
- Batch 22 changed **no dependency, page, copy, invite, account or Firebase flag**:
  it records the `tar` deferral (Option A) and pins it in the governance test. The
  549-file `dist/` manifest from P5 is unchanged (0 added / 0 removed / 0 changed).

### What this file is not

Not a completion claim, not a security or accessibility certification, and not a
request to approve anything by default. Every row above stays open until you say
otherwise, and "hold everything" is a valid answer (`OWNER_ACTION_RUNBOOK.md` §8).
