# FIWFH Admin Panel — Owner Setup Guide

The admin panel lives at **https://fiwfhly.cv/admin/** (owner-only,
`noindex`, never linked from the public site). This guide is the exact list of
things only the owner can configure. Everything else is already in the code.

## How it works (and why)

- **Jobs stay Markdown files** in `src/content/jobs/`. The public site is still
  a pure static Astro build — there is no database for job data.
- When you save in `/admin/`, a small **Vercel serverless function**
  (`api/admin.js`) commits the updated Markdown file to GitHub `main`.
  Vercel then rebuilds the site automatically. Every save is a normal,
  reviewable Git commit — that is also the audit trail (message format:
  `admin: create job <id> (…) by jubyarmolla87@gmail.com`).
- **Why GitHub commits and not Firestore:** Firestore can store drafts, but
  the public site is built from Markdown at build time — writes there would
  not publish without a build trigger or a backend, and would create a
  second source of truth. A Git commit is the publish step, the history,
  and the undo button (revert the commit) in one.
- **Access control is server-side.** Every API call verifies your Firebase
  ID token against Google's signing keys and requires the email
  `jubyarmolla87@gmail.com` (hard-coded in `api/_lib/auth.mjs`). Any other
  Google account receives **403 Forbidden** before anything is read or
  written — the panel UI merely mirrors that decision.
- **The GitHub token exists only on the server.** It is read from the
  Vercel environment variable `ADMIN_GITHUB_TOKEN`. It is never inside this
  repository and never sent to the browser. Never rename it with a
  `PUBLIC_` prefix.

No Firebase settings change is needed for the panel itself: the existing
Google provider is reused, and the sign-in code follows the visitor's host,
so it works on both `fiwfhly.cv` (primary) and `fiwfh.vercel.app`
(secondary) — provided `fiwfhly.cv` is added to Firebase authorized domains
(owner step, see `docs/AUTH_SETUP.md`).

## Step 1 — Create the GitHub token (5 minutes)

1. Open <https://github.com/settings/tokens?type=beta> (Fine-grained tokens).
2. **Generate new token**. Suggested name: `FIWFH admin panel`.
3. Expiration: choose a date you will remember (90 days is a good default —
   the panel tells you clearly when it stops working).
4. **Repository access:** select **Only select repositories** →
   `jubyarmolla87-dev/FIWFH`.
5. **Repository permissions:** set **Contents → Read and write**.
   (Metadata read-only is granted automatically. Nothing else.)
6. Generate and **copy the token now** — GitHub shows it only once.

## Step 2 — Set the server variables in Vercel

1. Open the Vercel dashboard → project **fiwfh** → **Settings →
   Environment Variables**.
2. Add these for **Production** (leave Preview/Development unset):

   | Name | Value |
   |---|---|
   | `ADMIN_GITHUB_TOKEN` | the token from Step 1 (mark **Sensitive** if offered) |
   | `FIREBASE_PROJECT_ID` | `fiwfh-e4486` |

   Optional (defaults already correct, add only if ever needed):
   `ADMIN_GITHUB_REPO` = `jubyarmolla87-dev/FIWFH`,
   `ADMIN_GITHUB_BRANCH` = `main`.

3. **Redeploy:** Deployments → latest production deployment → ⋯ →
   **Redeploy**. Environment changes apply to new deployments.

The existing `PUBLIC_FIREBASE_*` variables stay exactly as they are — do not
change or remove them.

## Step 3 — First sign-in and a safe test

1. On your phone open <https://fiwfhly.cv/admin/> and sign in with
   **jubyarmolla87@gmail.com** (use “Switch account” if the phone offers a
   different Google account).
2. You should see the Dashboard (published count, expiring in 7 days, past
   review, counts by country/sector/level).
3. Safe tests that change nothing public:
   - Open **Review queue** and tap **Open source** on any job — it opens the
     employer’s original posting.
   - In **Settings**, type a test announcement, save, wait ~1 minute for the
     rebuild, check the homepage banner — then clear it and save again.
   - Create a **draft** job with slug `test-admin-draft`, save it, confirm it
     appears in the Jobs list but **not** on the public site, then leave it
     as a draft (or edit it later). Draft files are never published.
4. Signing in with any other Google account must show the red
   **Access denied** screen. That is the lock working.

## What you can do in the panel

- **Dashboard:** published / live-now counts, deadlines within 7 days,
  records past `reviewDueAt`, drafts, closed, level-C count, and counts by
  country, sector and verification level.
- **Jobs:** search and filter (status, level, country, sector); create and
  edit every schema field in English + Bengali (saving an invalid record is
  impossible — the same rules run in the form and again on the server);
  **Unpublish / expire** (sets draft + `closedAt` today); **Re-verify today**
  (only after you opened the original posting — sets the 7-day window).
- **Review queue:** published jobs due for re-verification, oldest first,
  one tap to the original application page.
- **Settings:** homepage announcement (English + Bengali; empty hides it)
  and the four community invite links (only real WhatsApp/Telegram invite
  URLs on the allowed hosts can be saved).
- **Audit:** the recent admin commits, newest first. Full history is the
  repository’s commit history.

Saving takes effect when Vercel finishes rebuilding from the new commit —
about a minute. The panel says so after every save.

## Batch approve — one-click publish

For batches of verified jobs (10–12 at a time) the **Approve jobs** section
at the top of the panel is the whole flow — the admin click is the final
approval, no second approval elsewhere is needed:

1. **Import:** paste JSON or choose a `.json` file, then **Preview +
   validate**. Format: an array of `{"id": "…", "job": { …full job fields… }}`
   entries (or `{"id": "batch-…", "title": "…", "jobs": […]}`). Set the
   batch title/id, preview per-job errors, then **Save as pending batch**.
   Any invalid or duplicate job (same job id, applicationUrl, or
   title+company as another batch job or an existing job) refuses the
   **whole** batch — nothing is saved partially.
2. Pending jobs are saved as **drafts** (never on the public site) and are
   grouped by batch in the Approve section. Every job starts ticked;
   untick to keep one pending, or **Reject** it to delete its draft.
3. Tap the big **“সব Approve করে Publish করো (Nটা)”** button and confirm the
   dialog (it lists what will publish and what stays pending). All ticked
   jobs publish together in **one GitHub commit**; partial publish is
   impossible. A job that is Level C, past its deadline or review date,
   closed, a demo record, or missing/invalid data blocks the whole publish
   with a per-job error — fix or untick it, then retry.
4. Success shows the commit link. The public site goes live when Vercel
   finishes rebuilding from that commit (~1 minute). A batch closes as
   `approved` once its last pending job publishes; unticked jobs stay
   pending for a later click.

## Troubleshooting

| Symptom | Meaning / fix |
|---|---|
| “Server setup needed” panel | `ADMIN_GITHUB_TOKEN` (or `FIREBASE_PROJECT_ID`) is missing in Vercel Production, or the latest code has not been deployed yet. Repeat Step 2 and redeploy. |
| Access denied screen | You signed in with a non-owner Google account. Sign out and use `jubyarmolla87@gmail.com`. |
| Everything fails after working for a while | The GitHub token likely expired (check its date) or was revoked. Create a new one (Step 1) and replace the Vercel variable. |
| “This job changed since you loaded it” | The file was edited elsewhere (e.g. a manual commit) between load and save. Reload the list and edit again — the sha guard prevents overwriting. |
| Save succeeds but the site does not change | Wait for the Vercel rebuild of the new `main` commit (Deployments tab). If Git auto-deploy is off for the project, redeploy manually. |
| Local `npm run preview` shows no admin data | Expected: the preview server does not run `/api`. Use the deployed site, or `npx vercel dev` locally. |

## Security notes

- Rotate the token if it is ever exposed: revoke it on GitHub, create a new
  one, replace the Vercel variable, redeploy. Revoking takes effect
  immediately.
- The token can only touch this one repository’s file contents. It cannot
  change repository settings, collaborators, or any other repo.
- If you ever change the owner email, the allowlist in `api/_lib/auth.mjs`
  (`ADMIN_EMAIL`) must change in the same commit — it is deliberately not
  an environment variable, so no dashboard typo can widen access.
- Removing the panel: revert the admin commit(s), or delete `api/`,
  `src/pages/admin.astro`, `src/views/Admin.astro`, `src/lib/admin/` and
  restore the four URLs in `src/data/community.ts`. The public static site
  does not depend on any of it. Also delete the Vercel variables and revoke
  the token.

## For developers

- Rules shared by form + server: `src/lib/admin/job-validation.mjs`,
  `src/lib/admin/settings-validation.mjs`; Markdown read/write:
  `src/lib/admin/job-markdown.mjs` (round-trips all real job files in tests).
- Server: `api/_lib/auth.mjs` (JWKS token verification, no new dependency),
  `api/_lib/github.mjs`, `api/_lib/handler.mjs`.
- After changing a registry (country/sector/language/occupation/route), run
  `node scripts/generate-admin-registries.mjs` — `tests/admin.test.mjs`
  fails if the snapshot drifts.
- Gates: `npm run check`, `npm test`, `npm run build`,
  `npm run check:links`, and after deploy `npm run qa:live` (includes
  `/admin/` noindex and unauthenticated-API checks).
