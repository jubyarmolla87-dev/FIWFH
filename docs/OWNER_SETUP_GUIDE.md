# FIWFH — owner setup guide (for later)

**Nothing here needs to be done now.** All repository-side Phase 1–5 work is
complete and tested locally. This is the ordered checklist for the owner's
external setup, to be followed only when you choose to activate these features.

## Already configured — no action needed

Google sign-in: Firebase project `fiwfh-e4486`, Web App, Google provider,
authorised domains `fiwfh.vercel.app` (registered) and `fiwfhly.cv`
(primary since 2026-12-12 — add it in Firebase Authentication → Settings →
Authorized domains if not yet done), four `PUBLIC_FIREBASE_*` Vercel variables and a
redeploy. You personally tested sign-in and logout. Do not repeat this.

## Step 1 — Optional cross-device persistence

1. The `(default)` Cloud Firestore database in `fiwfh-e4486` already exists.
2. `firestore.rules` was compiled, dry-run validated and **published** on
   2026-11-21 to `fiwfh-e4486` with `--only firestore:rules` (owner-approved).
   Details: `docs/FIRESTORE_RULES_CLI_WORKFLOW.md`. No further rule action.
3. Add `PUBLIC_FIREBASE_USE_FIRESTORE=true` to Vercel and redeploy. `PUBLIC_*`
   values are inlined at build time, so a redeploy is required.
4. Verify on two signed-in devices. Until then, do not claim cross-device sync.

**Data note:** browser-local data does **not** migrate automatically. A user who
enabled the flag later will start with an empty cloud record; their old browser
data remains under `fiwfh_user_<uid>` until cleared. No automatic copy is
performed because it could overwrite newer data on another device. Re-saving
preferences in the UI is the safe reconciliation path.

## Step 2 — Optional alert delivery

1. Choose a provider and a genuine new-job source. No provider, feed, credential
   or paid service is configured in this repository.
2. Implement `NotificationProvider` from `src/lib/notifications.ts` (`send()`).
   Use the payload's `idempotencyKey`; never generate fake job events.
3. Call `deliverNotification()` only for jobs that pass
   `jobMatchesPreferences()`, append with `appendDeliveryToUserRecord()` and
   persist via `userStore().save()`. Failed or skipped deliveries are never
   recorded as sent.
4. Keep automated job collection and publishing out of scope until separately
   approved.

## Step 3 — Community links (completed 2026-11-21)

The owner supplied four official URLs, now configured in `src/data/community.ts`:

| Entry | Exact URL |
|---|---|
| FIWFH Official Channel | `https://t.me/fiwfhofficial` |
| FIWFH WhatsApp Channel | `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z` |
| Telegram Discussion Group | `https://t.me/+VO3bXku2SJVkYTll` |
| Join FIWFH WhatsApp Community | `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3` |

All four are owner-supplied official links. The host allowlist includes
`whatsapp.com` so official WhatsApp Channels can be linked without accepting
arbitrary hosts. `npm test` pins the exact URLs and rejects any other host.

## Welcome / onboarding (no external setup needed)

The first-visit Welcome dialog uses the existing Firebase Google flow. It shows
once per browser, records only `fiwfh_welcome_seen` in localStorage, and offers
*Explore without signing in*. Public pages never require an account. No new
service, provider or configuration is required. Verify it after release with
`docs/OWNER_PRODUCTION_VERIFICATION.md` §14.

## Step 4 — Release and verification

1. Review the diff, then deploy through your own Vercel flow. No assistant
   commit, push or deploy has been performed.
2. Run `npm run qa:live` after the deploy.
3. Walk the signed-in journey once with your Google account: sign in → edit name
   → open a job → Save → Favorite → Dashboard → alerts preferences → Community
   → Career Readiness → logout → reload and confirm no private data is visible.

## Status labels used in the reports

- **IMPLEMENTED AND TESTED** — code and automated checks pass locally.
- **IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED** — code is ready; an owner
  action above must happen before the feature has live effect.
- **NOT IMPLEMENTED / NOT VERIFIED** — kept honest where a real service or real
  account is required.
