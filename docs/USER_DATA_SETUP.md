# FIWFH user data setup (owner checklist)

Phases 1–5 are implemented and tested **locally** as of 2026-11-20. This file
states exactly what works now and what still needs the owner's external access.
Nothing below has been performed by the implementation pass. The single ordered
checklist is `docs/OWNER_SETUP_GUIDE.md`.

## 1. Storage choice and behavior

One `UserDataStore` interface in `src/lib/user-store.ts`:

- **Default (active): LocalUserStore.** Saved jobs, favorites, preferences and
  career inputs live in the browser under `fiwfh_user_<firebase-uid>`. This is
  per-user and signed-in only, but **not cross-device**. No cloud persistence is
  claimed.
- **Optional: FirestoreUserStore.** Constructed only when
  `PUBLIC_FIREBASE_USE_FIRESTORE=true` (see `.env.example`). No database or
  billing is configured by this repository.

Called with a real Firebase UID only. `load()` returns `{ record, warning }`:
unreadable JSON is backed up once to `fiwfh_user_<uid>_corrupt` and reported as
`corrupt`, so nothing is silently overwritten; unavailable storage is reported
as `unavailable`. Failed writes throw typed `UserDataError`s and leave the
previous value intact. Records are normalized on every read and write (dedup,
type filtering, size caps), and `validateUserRecordForFirestore()` mirrors the
rules. No automatic migration copies browser-local data into Firestore — that
could overwrite newer data on another device; re-saving preferences is the safe
reconciliation path.

## 2. To enable cross-device persistence

1. The `(default)` Firestore database in `fiwfh-e4486` already exists.
2. Publish `firestore.rules` using the **official Firebase CLI workflow** in
   `docs/FIRESTORE_RULES_CLI_WORKFLOW.md` (dry-run validation first). The rules
   allow a signed-in user to read/delete only `/users/{their own uid}`, deny
   collection listing and all other paths, and validate document IDs, fields
   and sizes. They have **not** been published.
3. Add `PUBLIC_FIREBASE_USE_FIRESTORE=true` in Vercel and redeploy (`PUBLIC_*` is
   inlined at build time).
4. Verify on two signed-in devices. Until then, do not claim cross-device sync.

Static rule assertions live in `tests/firestore-rules.test.mjs` and catch the
`validUser()` scope defect; `tests/user-features.test.mjs` pins the security
invariants. The CLI is pinned (`firebase-tools` 15.37.0) and configured for
`firestore:rules` only. **Official CLI validation passed**: `npm run firestore:rules:validate`
reported `rules file firestore.rules compiled successfully` for `fiwfh-e4486`
and a successful dry run. The rules were then **published** to `fiwfh-e4486`
on 2026-11-21 with `--only firestore:rules`; the application flag remains off.
Emulator-based tests need Java, which is absent. The flag path was verified offline: a build
with the flag on and no credentials produced `data-firestore="true"` and passed
all 106 account-journey checks.

## 3. Saved jobs, favorites and dashboard

- Separate Save/Unsave and Favorite/Unfavorite actions on cards and detail pages;
  Saved Jobs, Favorites and Dashboard show real job records with empty and
  expired states, and controls update in sync across duplicate buttons.
- Failed saves show an error toast; corrupt data blocks any write until resolved;
  signed-out clicks ask for sign-in and never report success.

## 4. Alerts and notifications

- Preferences: enabled, countries, occupations and categories. The
  enabled/disabled/unavailable state is visible, and the page says no delivery
  service is connected.
- `src/lib/notifications.ts` defines a provider-independent payload and
  `NotificationProvider` interface, UID-scoped idempotency keys, preference
  matching, bounded retries, delivery-status tracking and a no-provider skip.
  Only a successful `send()` is recorded via `appendDeliveryToUserRecord()`.
- **No notification has been generated or delivered.** A provider, a real
  new-job source and (if chosen) a scheduler are still required. Automated
  collection and publishing remain out of scope. Do not claim users receive
  alerts.

## 5. Community

- Community page: WhatsApp channel, Telegram channel and Telegram discussion
  group, with rules, scam guidance and moderation copy in both languages.
- Three owner-supplied official URLs are live: `https://t.me/fiwfhofficial`,
  `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z` and
  `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3`. The host allowlist is
  `t.me`, `wa.me`, `whatsapp.com` and `chat.whatsapp.com`. The Telegram
  discussion group has no URL and renders no Join button.
- `validateCommunityChannels()` checks every host, label and check-date;
  `communityJoinUrl()` returns `null` unless a real invite exists. Any future
  link change is a data-only edit in `src/data/community.ts` plus `npm test`.

## 6. Career readiness

- At least one target occupation is required; text fields are capped at 4000
  characters. Verified, unknown and not-verified states are visible text with
  source links, plus a non-guarantee notice.
- Only occupations present in the verified registry can be analysed (currently
  Baker, Germany/Baker pilot). No score or eligible/ineligible label.

## 7. Verification and security notes

- `npm run qa:account` runs 106 real-browser checks of the signed-out journey
  in both languages without inventing a user. The authenticated half needs a
  real Google account.
- `PUBLIC_FIREBASE_*` values are public Web App identifiers, never secrets. No
  service-account key or private credential exists in `src/`.
- Google is the only sign-in provider. All account pages and `/profile/` are
  `noindex, nofollow` and absent from the sitemap (384 URLs with indexing on).
- CSP still contains `'unsafe-inline'`; the site is not security-certified.
