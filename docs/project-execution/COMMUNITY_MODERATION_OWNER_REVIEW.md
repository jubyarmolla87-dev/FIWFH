# FIWFH — Community Readiness Audit & Moderation Owner Review

**Date:** 2026-12-01
**Scope:** `src/data/community.ts`, `src/views/Community.astro`,
`src/i18n/ui.ts` community strings, `tests/community.test.mjs`,
`/report/` and `/contact/` copy
**Status:** AUDIT COMPLETE — links verified, copy corrected, no link added
**Owner decision B-08:** **RESOLVED — Option A (2026-12-01): explicitly UNMODERATED.**
The four owner-supplied invites are informational only; no moderation capacity is
claimed; `/report/` stays the single intake route. Nothing in §4–§6 was waived.
**Released:** code `68cc6f1`, docs `f5f8577`; Vercel auto-deploy verified, `qa:live` 34/34, live `/community/` shows the four owner invites and the corrected moderation wording.

This document records what the audit measured and what the owner decided.
It does **not** publish a moderation claim. The public site states, in English
and Bengali, that FIWFH does not moderate the third-party groups, and that
sentence is enforced by a test.

---

## 1. Link audit (read-only, no link was added, replaced or guessed)

Every URL below was supplied by the owner on 2026-11-21 and re-opened on
2026-12-01 with a desktop user agent, read-only, no join action.

| Channel | URL | Host allowlisted | HTTP | Page title returned | Verdict |
|---|---|---|---|---|---|
| Telegram Official Channel | `https://t.me/fiwfhofficial` | `t.me` | 200 | “Telegram: View @fiwfhofficial”, `og:title` = *FIWFH official channel* | live, correct identity |
| WhatsApp Official Channel | `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z` | `whatsapp.com` | 200 | “FIWFH Official Channel - WhatsApp channel” | live, correct identity |
| WhatsApp Community | `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3` | `chat.whatsapp.com` | 200 | “WhatsApp Group Invite”, `og:title` = *FIWFH* | invite resolves |
| Telegram Discussion Group | `https://t.me/+VO3bXku2SJVkYTll` | `t.me` | 200 | “Telegram: Join Group Chat”, `og:title` = *FIWFH discussion group* | invite resolves |

Limitations that are recorded rather than hidden:

- A 200 response proves the invite page resolves **today**. It does not prove the
  group is active, that members are being approved, or that a private invite has
  not hit a member cap. Re-check before any campaign that promotes the groups.
- Telegram and WhatsApp invite links can be revoked. `lastCheckedAt` stays
  `2026-11-21` in the data (the owner-supplied date); the 2026-12-01 result is
  recorded here, not silently written back as a new owner check.
- The Telegram discussion link is a private `t.me/+…` invite. Anyone who can read
  the page can join; the page therefore carries the safety rules next to it.

## 2. Gate findings and the two code fixes

**Finding 1 — stale “not open yet” copy (fixed).** The data still said
“Safety rules would apply when it opens” and the page said “The rules are fixed
before the group opens” / “Email is the best route until the group opens”, while
all four channels are open and linked. A visitor was being told the opposite of
what the page showed. Both strings were corrected in EN and BN, and a test now
fails if that phrasing returns.

**Finding 2 — host-only link validation was too loose (fixed).** The allowlist
checked the hostname only, so `https://whatsapp.com/` (the marketing site) or
`https://t.me/` would have passed and rendered a Join button to the wrong page.
`whatsapp.com` was the widest host in the list. Validation now also requires an
invite-shaped path per host:

| Host | Required path |
|---|---|
| `wa.me` | `/` + at least 6 digits |
| `chat.whatsapp.com` | `/` + at least 6 alphanumerics |
| `whatsapp.com` | `/channel/` + at least 6 alphanumerics |
| `t.me` | `/` + at least 3 of `A-Z a-z 0-9 _ + -` |

All four live URLs still pass, so no page changed. Nine rejected shapes are
pinned in `tests/community.test.mjs`.

**Moderation wording (changed twice, still honest).** The section heading moved
from “Moderation and reporting” to “Reporting a problem”, and the body now states
in English and Bengali that **FIWFH does not moderate the groups** and cannot read
every message posted there. The earlier phrasing (“cannot read every message”)
could be read as partial reading, so owner decision B-08 replaced it with an
explicit unmoderated statement. No capability is claimed in either version.

## 3. Copy audit result

| Check | Result |
|---|---|
| Every channel field exists in EN and BN | pass |
| BN fields contain Bengali, EN fields contain none | pass (tested) |
| Owner-supplied URLs only, no guessed link | pass (tested) |
| Anti-scam rules visible on the page | pass — no fees, never send passport/cash, verify agency licence with BMET, verified information only, privacy |
| Emergency escalation present | pass — `/report/` and `/resources/` say to contact local police and the Bangladesh embassy |
| Reporting route visible | pass — email button, `/report/` link, moderation band |
| A public claim of active moderation | **none** (test-enforced) |
| Per-channel “last checked” label shown to visitors | **no** — not implemented; recorded as a gap below |

Remaining honest gap: the page does not show visitors when a link was last
checked. Adding that needs an owner-confirmed check date per channel, so it is
left as an owner decision rather than invented.

## 4. Owner review — what a report must contain

The public `/report/` page asks for the job page link and the subject
“Report”. That is enough to open a case, but not enough to act on a community
message. For a report about a group or channel post, the reviewer needs:

1. **Where** — channel or group name, and the platform (Telegram / WhatsApp).
2. **When** — date and time of the post, with the reporter's timezone if known.
3. **What** — the message text or a screenshot, and the sender's display name
   or handle as shown (never ask for the reporter's password, OTP or ID).
4. **Why** — which rule was broken: a fee demand, a passport or cash request, a
   fake employer, a forwarded “personal number” offer, harassment, or privacy
   abuse.
5. **Evidence already held** — whether the post is still visible, and whether
   the reporter has already contacted police or the embassy (for safety cases).
6. **Contact preference** — a reply address the reporter is willing to use. No
   account is required and none is created.

A report that omits the platform, the message and the rule broken cannot be
actioned; the reviewer should ask once, then close it.

## 5. What FIWFH can and cannot act on

| Situation | FIWFH can | FIWFH cannot |
|---|---|---|
| A wrong or expired **job listing** on this site | correct, warn or remove the record; re-check the source | force an employer to answer, or restore an expired vacancy |
| A **suspicious job** claim | add a scam warning, hide the record, publish a channel warning | investigate an employer, recover money, or act as police |
| A post **inside a third-party group** | ask a platform admin to remove it, warn the group, and block repeat offenders where admin rights exist | read every message, remove content without admin rights, or moderate 24/7 |
| A **fee demand** or passport retention | publish a warning, point to BMET and the embassy | recover a payment, cancel a contract, or issue a legal finding |
| A **crime in progress** (detention, passport seizure, forced labour) | point to local police and the Bangladesh embassy | intervene, rescue, or replace emergency services |

Nothing in this table authorises a public claim that FIWFH moderates the groups.

## 6. Capacity required before calling the community “actively moderated”

Do not use that phrase, in copy or in a channel bio, until all of the following
are true and written down:

1. **A named responsible person** (not “the team”) who owns community reports.
2. **A stated response window** the owner can actually meet, e.g. “reports are
   reviewed within 48 hours on working days”. If it cannot be met every week,
   do not state it.
3. **Admin or moderator rights** on each platform, confirmed by the owner, with
   at least two people holding them so one absence does not stop moderation.
4. **A single intake path** (the report email or form) and a log of every report:
   date, platform, rule, action, outcome.
5. **A published escalation path** for safety cases: local police, Bangladesh
   embassy, BMET — already on `/report/`.
6. **A written rule set** the moderators apply, matching the four rules already
   shown on `/community/`.
7. **A review date**, after which the claim is re-checked or withdrawn.

Until 1–7 exist, the honest wording is the current one: rules are published,
reports are accepted, and FIWFH does not claim continuous moderation.

## 7. State left by this batch

- No invite link was added, changed or guessed.
- No moderation capability was claimed.

## 8. Owner decision B-08 (2026-12-01) — explicitly UNMODERATED

| Item | State after the decision |
|---|---|
| The four invites | unchanged; **informational only** (no join, no admin action, no third-party content read or modified) |
| Public copy | states plainly, in EN and BN, that FIWFH does not moderate the groups and cannot read every message; no "moderated" claim anywhere |
| `/report/` | remains the single intake route; the can/cannot table in §5 is unchanged |
| Capacity required for "actively moderated" (§6, seven conditions) | **not satisfied and not waived** — any future claim needs a new owner decision plus all seven |
| B-08 status | **RESOLVED (Option A)** — `BLOCKERS_AND_USER_INPUT.md`, `DECISION_LOG.md` |
| Guards | `tests/community.test.mjs` (no moderation claim, invite hosts/paths) and `tests/governance-docs.test.mjs` (B-08 RESOLVED, seven conditions still listed) |

Account items stay `WAITING_FOR_USER`; automation stays `DEFERRED`; bulk
job→occupation mapping stays `PROPOSAL ONLY`; the 9 collector files remain
untouched and untracked by decision B-02.
