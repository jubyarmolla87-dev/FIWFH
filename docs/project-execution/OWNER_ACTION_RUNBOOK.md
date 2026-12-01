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
| 1 | B-02 — the 9 collector files | keep local / commit / remove | NEEDS_USER_INPUT |
| 2 | B-11 + B-05 — sign-in record and logout retest | confirm which doc is current | NEEDS_USER_INPUT / WAITING_FOR_USER |
| 3 | B-08 — community moderation | name the capacity, or say "unmoderated" | NEEDS_USER_INPUT |
| 4 | B-10 — dependency phases P0–P4 | approve one phase at a time | WAITING_FOR_USER |
| 5 | B-03 / B-04 — account persistence | enable Firestore + test on a second device | WAITING_FOR_USER |
| 6 | B-06 — GA4 realtime and privacy | observe and confirm | WAITING_FOR_USER |
| 7 | Also open — automation, API-key restriction | approve / restrict | DEFERRED / owner |

---

## 1. B-02 — the 9 untracked collector files

**Why it matters.** These files are a complete, tested job-collection foundation
(dry-run only) that is **not in the repository**. Consequences today:

- `npm test` reports **232** on your machine but **223** on a clean clone
  (`CLEAN_CLONE_VERIFICATION.md`).
- Anyone cloning the repo, or any CI run, cannot see or run them.
- They are the evidence base for `AUTOMATION_ARCHITECTURE_PROPOSAL.md`, so that
  proposal references files that do not exist in `main`.

The files are: `.github/workflows/collect-jobs.yml`, `scripts/collect-jobs.mjs`,
`scripts/inventory-job-sources.mjs`, `src/data/job-sources.ts`, `src/lib/collect/`
(7 files), `src/lib/collectors/` (3 files), `tests/job-collection.test.mjs`,
`docs/JOB_COLLECTION.md`, plus `FIWFH_MASTER_PLAN_IMPLEMENTATION_AUDIT.txt` at the
repo root.

**Where.** Your local repository — no website or console needed.

**Steps — choose exactly one**

- **Option K — keep them local (status quo).** Do nothing. The docs keep both
  counts (232 working tree / 223 clone). No file is touched.
- **Option C — commit them.** Say: *"B-02: commit the collector files."* The
  agent will run the full gate, commit the 9 files plus the audit text file (or
  exclude that one if you say so), and the clean-clone count becomes 232.
  **Merging `collect-jobs.yml` would start a daily dry-run job** — if you want the
  files but not the schedule, say *"commit them but leave the workflow out"*.
- **Option R — remove them.** Say: *"B-02: remove the collector files."* This is
  destructive and only happens on that explicit instruction; the agent will list
  the exact files first and ask once before deleting.

**Share with OpenCode:** the option letter only.
**Keep secret:** nothing in this section is secret.

**Verify.** After the agent acts, run `npm test` (expect 232 if committed, 223 if
removed or kept-without-collector-tests) and `git status --short` (expect an empty
list except any file you chose to leave untracked).

---

## 2. B-11 + B-05 — the sign-in record (time-based), and the current-build logout retest

**Why it matters.** Two `AGENTS.md` sentences and one `PROJECT_STATUS.md` line look
like they disagree. They mostly do not — the difference is **time**, plus one
duplicate line:

| Location | What it is |
|---|---|
| `AGENTS.md` §"Verified state (2026-11-14, v3.0.0)" — heading lines 246–250, sign-in bullet 285–286 | **Historical and correctly labelled.** It says real OAuth was untested at v3.0.0. True for that release; it is not a current claim |
| `PROJECT_STATUS.md` line 45 (2026-11-20) + `DECISION_LOG.md` (2026-11-29) | The superseding record: project `fiwfh-e4486` configured, owner tested sign-in **and logout**, re-verified on Android G26 |
| `AGENTS.md` line 145 (Community/Profile bullet) | **The only real conflict:** the same "untested" sentence is repeated *outside* the historical section |
| `BLOCKERS_AND_USER_INPUT.md` B-05 | Now scoped to **logout on the current build** only — the recorded logout test (2026-11-20) predates the redirect-first change `c9ee934` (2026-11-29) |

**Where.** Nothing to click for B-11 — it is a statement about your own testing.
For B-05: the live site `https://fiwfh.vercel.app/profile/`.

**Steps**

1. State the current fact once, for example: *"Sign-in was verified on 2026-11-20
   and again on Android G26 on 2026-11-29; the logout test was on the earlier
   build."* Or: *"Only placeholder config was ever tested; OAuth is still
   untested."*
2. The agent then corrects **only the stale line 145 copy** (and B-05), never the
   historical v3.0.0 snapshot, and adds no new claim.
3. B-05 retest: open `/profile/` on the current live site, sign out, sign in with
   Google, reload, confirm the header reads **My Profile**.

**Share with OpenCode:** the sentence above, the dates, the device name, the
outcome ("SIGNED IN", "header shows My Profile"). Error codes are fine.
**Keep secret:** your Google password, 2FA codes, recovery codes, the browser
session cookie, any token from the URL.

**Verify.** After the agent's doc update, `git grep -n "untested" -- AGENTS.md`
should return only the historical snapshot lines, and `npm test` should still pass
(the governance tests pin the wording and the untouched snapshot sentence).

---

## 3. B-08 — community moderation responsibility

**Why it matters.** `/community/` links to four owner-supplied channels (Telegram
channel, Telegram group, WhatsApp channel, WhatsApp community). The page currently
says FIWFH **cannot read every message** in a third-party group. That is honest,
but it means the page must not be described as "moderated" anywhere — and today
nobody is named as responsible for scams posted there. Job seekers are the people
who get hurt.

**Where.** Wherever the four channels are administered:
Telegram group/channel admin settings, WhatsApp channel/community admin settings.
The public page is `https://fiwfh.vercel.app/community/`.

**Steps — choose exactly one**

- **Option U — unmoderated, stated plainly.** Say: *"B-08: unmoderated."* The
  agent keeps the current honest wording and records the decision. Nothing else
  changes.
- **Option M — actively moderated.** You must supply, in writing: a **named
  moderator** (a role or handle, not a personal phone number), a **response
  window** (e.g. "within 48 hours"), confirmation that the moderator holds
  **admin rights** in all four channels, where **reports go** (`/report/` is the
  site route), and a **report log** location. Only then may the page say
  "moderated".
- **Option X — close the channels.** Removal is a destructive, externally visible
  step; the agent will confirm once, then remove links and keep the page honest.

**Share with OpenCode:** the option, the role names, the response window.
**Keep secret:** moderators' personal phone numbers, email addresses, passwords,
admin recovery codes.

**Verify.** `https://fiwfh.vercel.app/community/` shows no "actively moderated"
claim unless Option M was supplied with all five facts; `npm test` includes
`tests/community.test.mjs`, which fails on an unverified moderation claim.

---

## 4. B-10 — dependency phases (24 vulnerable packages)

**Why it matters.** `npm audit` reports 24 vulnerable packages. `DEPENDENCY_TRIAGE.md`
classifies them: none has a confirmed exploitable path in the shipped static site,
but two are critical by severity and one is a build-tool command injection on
Windows. Upgrading is **not** risk-free here — the only offered fixes are major
bumps (Astro 5 → 7) or outright downgrades (Firebase, firebase-tools), which will
break the build if applied blindly.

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

**Why it matters.** One `gtag.js` tag (`G-MH119HFP8F`) ships on public pages and is
excluded from private account pages. Nobody has yet looked at Realtime to confirm
the tag fires and that private routes stay out. Until then the analytics claim is
"deployed", not "verified".

**Where.** `https://analytics.google.com/` → property `G-MH119HFP8F` → Reports →
**Realtime**.

**Steps**

1. Open Realtime in one tab.
2. In a private window, visit `https://fiwfh.vercel.app/`, then `/jobs/`.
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
  `fiwfh.vercel.app/*` (and any custom domain), keep only the Identity Toolkit /
  Token Service APIs enabled. Share only "restricted, saved"; never the key value.

---

## 8. If you are not sure

Say *"hold everything"*. The agent will keep the repository green, keep every
claim conservative, and change nothing that needs your account. A held blocker is
recorded as held — it is never silently "done".
