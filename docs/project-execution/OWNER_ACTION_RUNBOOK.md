# FIWFH — Owner Action Runbook

**Date:** 2026-12-01 · **For:** the FIWFH owner · **Written against HEAD** `b365003`

This is the single place that turns the open blockers into concrete steps. Each
section says *why it matters*, *where to click*, *what to do*, *what you may
share with an OpenCode session*, *what must stay secret*, and *how to verify*.

> **Rules that apply to every section**
> - An OpenCode session can read this repository and run its commands. It cannot
>   log into your Google, Firebase, Vercel or GA4 account.
> - **Never paste** a password, a 2FA/OTP code, a recovery code, a Firebase
>   service-account JSON, an OAuth client secret, a GitHub personal access token,
>   a Vercel token, or the contents of `.env.local`.
> - Safe to share: the **outcome** ("signed in, header shows My Profile"), an
>   error **code** (`auth/redirect-failed`), a console **screenshot with values
>   blurred**, a date, a device name.
> - Every change below is yours to approve. Nothing in this file has been
>   executed by the agent.

| # | Section | Owner decision | Status |
|---|---|---|---|
| 1 | B-02 — the 9 collector files | — (resolved: kept untracked) | RESOLVED |
| 2 | B-11 (resolved) + B-05 — logout retest on the current build | nothing for B-11; report the B-05 logout outcome | RESOLVED / WAITING_FOR_USER |
| 3 | B-08 — community moderation | — (resolved: explicitly unmoderated) | RESOLVED |
| 4 | B-10 — dependency phases P0–P4 | nothing; **applied in Batch 19** | RESOLVED: `npm audit` 24 → 14, 0 critical / 0 high |
| 5 | B-03 / B-04 — account persistence | enable Firestore + test on a second device | WAITING_FOR_USER |
| 6 | B-06 — GA4 realtime and privacy | observe and confirm | WAITING_FOR_USER |
| 7 | Also open — automation, API-key restriction | approve / restrict | DEFERRED / owner |

---

## 1. B-02 — the 9 collector files (resolved: kept untracked)

**Status.** **Resolved by owner decision B-02 = Option A (2026-12-01).** The files
stay on disk and **untracked**. Nothing is staged, committed, merged, scheduled,
executed or deleted; automation stays `DEFERRED`.

**What that means.** These files are a complete, tested job-collection foundation
(dry-run only) that is deliberately **not in the repository**:

- `npm test` reports **236** on this machine but **227** in a clean clone
  (`CLEAN_CLONE_VERIFICATION.md`: six measurements, 216 → 219 → 223 → 224 → 226 → 227).
- Anyone cloning the repo, or any CI run, cannot see or run them.
- They are the evidence base for `AUTOMATION_ARCHITECTURE_PROPOSAL.md`, so that
  proposal references files that do not exist in `main`.
- `.github/workflows/collect-jobs.yml` staying untracked is what guarantees **no
  daily run exists**.

The 9 entries (10 files inside the two directories): `.github/workflows/collect-jobs.yml`,
`FIWFH_MASTER_PLAN_IMPLEMENTATION_AUDIT.txt`, `docs/JOB_COLLECTION.md`,
`scripts/collect-jobs.mjs`, `scripts/inventory-job-sources.mjs`,
`src/data/job-sources.ts`, `src/lib/collect/` (7 files), `src/lib/collectors/`
(3 files), `tests/job-collection.test.mjs`.

**Where.** Your local repository — no website or console needed.

**If you ever want to change it** (this needs a **new** decision, not a default):

- **Commit them.** Say: *"B-02: commit the collector files."* The agent runs the
  full gate and commits the files. **Merging `collect-jobs.yml` would start a daily
  dry-run job** — say *"commit them but leave the workflow out"* if you want the
  files without the schedule.
- **Remove them.** Say: *"B-02: remove the collector files."* Destructive; the
  agent lists the exact files and asks once before deleting.

Neither is authorised by the current decision.

**Share with OpenCode:** the option letter only.
**Keep secret:** nothing in this section is secret.

**Verify.** `git status --short` should list exactly the same 9 untracked entries
and nothing staged; `npm test` reports 236 here and 227 in a clean clone.

---

## 2. B-11 (resolved) + B-05 — the current-build logout retest

**Status.** **B-11 is resolved** by owner decision A (2026-12-01). **B-05 is the
only part still open**, and it is one action: sign out and back in on the current
build.

**Why it matters.** The historical and current statements are now separated:

| Location | What it is |
|---|---|
| `AGENTS.md` §"Verified state (2026-11-14, v3.0.0)" — heading lines 246–250, sign-in bullet 285–286 | **Historical and correctly labelled**, left untouched. It says real OAuth was untested at v3.0.0 — true for that release |
| `PROJECT_STATUS.md` line 45 (2026-11-20) + `DECISION_LOG.md` (2026-11-29) | Superseded record: project `fiwfh-e4486` configured, owner tested sign-in and logout, re-verified on Android G26 |
| `AGENTS.md` line 145 (Community/Profile bullet) | **Updated under decision A** to: sign-in implemented and owner-tested (2026-11-29, current auth code); cross-device persistence and a current-build logout retest remain unverified |
| `BLOCKERS_AND_USER_INPUT.md` B-05 | `WAITING_FOR_USER` — only **logout on the current build** is unverified. The 2026-11-20 logout test predates `c9ee934` |

**Where.** The live site `https://fiwfhly.cv/profile/`.

**Steps**

1. Open `/profile/` on the current live site and sign in with Google if needed.
2. Sign out. Confirm the header returns to **Sign in**.
3. Sign in again, reload the page, confirm the header reads **My Profile**.
4. Report the outcome; the agent records it without adding any other claim.

**Share with OpenCode:** the outcome ("signed out to Sign in, signed back in to My
Profile"), the date, the device name. Error codes are fine.
**Keep secret:** your Google password, 2FA codes, recovery codes, the browser
session cookie, any token from the URL.

**Verify.** After the retest, B-05 is marked RESOLVED with the date; `npm test`
keeps the wording honest (`tests/governance-docs.test.mjs` pins the corrected line
145 text, the untouched v3.0.0 bullet, and B-05 staying open until then).

---

## 3. B-08 — community moderation (resolved: explicitly unmoderated)

**Status.** **Resolved by owner decision B-08 = Option A (2026-12-01): the
community is explicitly UNMODERATED.** Nothing was joined, removed or changed in
the groups, and no admin action was taken.

**What that means.**

- The four owner-supplied invites (Telegram channel, Telegram group, WhatsApp
  channel, WhatsApp community) stay exactly as they are and are **informational
  links only**.
- FIWFH does **not** moderate, vet or respond inside the third-party groups, and
  no public string may say or imply that it does. The public sentence now reads
  plainly that FIWFH does not moderate the groups, in English and Bengali.
- `/report/` remains the **single** intake route. What FIWFH can and cannot act on
  (listing corrections vs. a group post vs. a crime in progress) is unchanged and
  recorded in `COMMUNITY_MODERATION_OWNER_REVIEW.md` §5.
- The **seven conditions** in §6 of that document remain the evidence
  requirements for **any** future "actively moderated" wording. This decision does
  not satisfy or waive them.

**Where.** `https://fiwfhly.cv/community/` — nothing to click.

**If you ever change it** (this needs a **new** decision, not a default):

- **Claim active moderation.** You must supply, in writing, all seven conditions:
  a named responsible role, a response window you can meet, admin rights for at
  least two people on each platform, one intake path plus a report log, the
  escalation path, the written rule set, and a review date. Only then may the
  page say "moderated".
- **Close a channel.** Removal is destructive and externally visible; the agent
  would confirm once, then remove the link and keep the page honest.

Neither is authorised by the current decision.

**Share with OpenCode:** the option letter only.
**Keep secret:** moderators' personal phone numbers, email addresses, passwords,
admin recovery codes.

**Verify.** `tests/community.test.mjs` fails if any public string claims active
moderation or implies FIWFH reads the groups' messages, and if an invite URL
leaves the allowlist; `tests/governance-docs.test.mjs` pins that B-08 stays
RESOLVED (Option A) and that the seven conditions are still listed.

---

## 4. B-10 — dependency phases (RESOLVED AND APPLIED; `tar` = OPTION A accepted)

**Status:** this section is kept as the record of the approved plan. The owner
approved P0–P4 on 2026-12-01 and Batch 19 applied them sequentially, one commit
and push per green phase: `59d7179` (P0), `f5e6ae6` (P1), `cec7567` (P2),
`9937ecb` (P3), P4 a no-op because `firebase-tools@15.37.0` is already the newest
release. `npm audit` went from **24 (2 critical / 7 high / 14 moderate / 1 low)** to
**14 (0 / 0 / 14 / 0)**; the 14 left are the CLI's own Cloud SDK chain, each already
at the newest version its parent range allows, so they wait for **upstream**, not
for you. Full evidence: `DEPENDENCY_TRIAGE.md` §8.

**Then P5 (Batch 21, 2026-12-02)** cleared the critical `websocket-driver` advisory
(`GHSA-v36f-rjg3-3v46`) with a `faye-websocket`-scoped override (`0dd40d9`), taking
the audit from 16 to **15 (0 critical)**.

**`tar` = OPTION A (Batch 22, 2026-12-02).** The remaining high advisory
`GHSA-25mm-r35j-6hgm` (`tar@7.5.23`) is **kept deferred as an owner-accepted
residual risk**. No breaking-major override was forced: `firebase-tools@15.37.0`
declares `tar: "^7.5.21"` and `node-gyp@13.1.0` declares `^7.5.7`, so both cap at
7.x. `tar` is Node/CLI-only and is not referenced by `dist/`, so the shipped site
cannot exercise it — a bound on exposure, not a claim it is harmless. **Final audit
truth: 15 — 0 critical / 1 high (deferred and accepted) / 14 moderate (upstream) /
0 low.** Nothing below needs a reply, and this is not a security certification
(the CSP still allows `'unsafe-inline'`). Evidence: `DEPENDENCY_TRIAGE.md` §10–§11.

**Why it mattered.** `npm audit` reported 24 vulnerable packages. `DEPENDENCY_TRIAGE.md`
classifies them: none had a confirmed exploitable path in the shipped static site,
but two were critical by severity and one was a build-tool command injection on
Windows. Upgrading was **not** risk-free here — the only offered fixes were major
bumps (Astro 5 → 7) or outright downgrades (Firebase, firebase-tools), which break
the build if applied blindly.

**Where.** Your repository. Nothing external, nothing paid.

**Steps.** Approve **one** phase at a time. Reply with the phase only:

| Reply | What the agent does | Risk |
|---|---|---|
| *"B-10: approve P0"* | patch-level `cross-spawn` bump, lockfile only, full gate | low |
| *"B-10: approve P1"* | `sharp` 0.35.x + regenerate images via the existing scripts | medium |
| *"B-10: approve P2"* | Astro 7 + integrations, page-diff review | **high** |
| *"B-10: approve P3"* | Firebase to the first release with a fixed gRPC dependency | medium |
| *"B-10: approve P4"* | `firebase-tools` to a release with a fixed chain | low |
| *"B-10: hold"* | nothing changes; the audit stays documented | none |

The agent will resolve the actual fixed version at that moment (never guess a
version number), run `npm test`, `npm run check`, `npm run build`,
`npm run check:links`, `npm run qa:a11y`, `npm run qa:budget`, and report the diff.

**Share with OpenCode:** the phase reply.
**Keep secret:** nothing here is secret.

**Verify.** `npm audit --json` after the phase; `node -p "require('./package.json').dependencies"`
to see the resolved range; the six gates above must be green, and the build must
stay at **321 pages**.

---

## 5. B-03 / B-04 — account persistence and cross-device

**Why it matters.** Saved jobs, favorites, display name and preferences are stored
**in this browser only** (`LocalUserStore`). The site says so, and it does not
claim cross-device sync. `PUBLIC_FIREBASE_USE_FIRESTORE` is `false` in production,
so turning it on is a real behaviour change, not a test toggle.

**Where.**
- Firebase console → project `fiwfh-e4486` → Authentication → Users:
  `https://console.firebase.google.com/project/fiwfh-e4486`
- Vercel → project → Settings → Environment Variables: `https://vercel.com/dashboard`

**Steps (only if you want cross-device)**

1. Decide to enable Firestore for user data. **This is the irreversible-ish step**
   (data starts leaving the browser); the agent will not do it without your words.
2. In Vercel, add `PUBLIC_FIREBASE_USE_FIRESTORE=true` to Production, then
   **redeploy** — `PUBLIC_*` values are baked in at build time.
3. On device A: sign in, save one job, set a display name.
4. On device B: sign in with the **same** Google account, open `/saved-jobs/` and
   `/profile/`.
5. Confirm the record appears on B, and that a *different* Google account does
   **not** see it.

**Share with OpenCode:** "device A saved X, device B shows / does not show X", and
the Firebase Users list **count** (not emails).
**Keep secret:** user emails, UIDs, passwords, Firestore export files, the
service-account JSON (which this project should never need).

**Verify.** Reload both devices; `npm run qa:account` still passes signed-out;
no page displays another user's data. Record the outcome in
`docs/USER_DATA_SETUP.md` — not a claim of sync until device B actually shows it.

---

## 6. B-06 — GA4 realtime and privacy

**Why it matters.** One `gtag.js` tag (`G-MH19HFP8FF`) ships on public pages and is
excluded from private account pages. Nobody has yet looked at Realtime to confirm
the tag fires and that private routes stay out. Until then the analytics claim is
"deployed", not "verified".

**Where.** `https://analytics.google.com/` → property `G-MH19HFP8FF` → Reports →
**Realtime**.

**Steps**

1. Open Realtime in one tab.
2. In a private window, visit `https://fiwfhly.cv/`, then `/jobs/`.
3. Confirm events appear with page paths `/` and `/jobs/`.
4. Visit `/profile/` while signed out and confirm **no** event for that path.
5. Check Admin → Data settings → Data collection for the retention/consent
   defaults you are willing to stand behind. There is **no consent banner**; that
   is a decision, not an oversight.

**Share with OpenCode:** "Realtime showed /jobs/, no /profile/ event", plus a
screenshot with the property id and any personal data blurred.
**Keep secret:** your Google account password/2FA, billing details, and any
exported audience containing personal data.

**Verify.** Realtime shows the public paths and not the private ones after 24–48 h;
`npm test` keeps the tag out of private pages (`tests/analytics.test.mjs`).

---

## 7. Also open (short)

- **B-07 — automation.** Read `AUTOMATION_ARCHITECTURE_PROPOSAL.md` §5 and reply
  *"approve automation Option A"* or *"keep automation deferred"*. Merging
  `collect-jobs.yml` starts a recurring external run.
- **S-1 — restrict the Firebase web API key** to your production hostnames in
  Google Cloud → APIs & Services → Credentials:
  `https://console.cloud.google.com/apis/credentials?project=fiwfh-e4486`.
  Select the browser key, add HTTP referrer restrictions for
  `fiwfhly.cv/*` and `fiwfh.vercel.app/*` (both production hosts), keep only the Identity Toolkit /
  Token Service APIs enabled. Share only "restricted, saved"; never the key value.

---

## 8. If you are not sure

Say *"hold everything"*. The agent will keep the repository green, keep every
claim conservative, and change nothing that needs your account. A held blocker is
recorded as held — it is never silently "done".
