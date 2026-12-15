# FIWFH user data setup (owner checklist)

Phases 1–5 are implemented and tested **locally** as of 2026-11-20. This file
states exactly what works now and what still needs the owner's external access.
Nothing below has been performed by the implementation pass. The single ordered
checklist is `docs/OWNER_SETUP_GUIDE.md`.

## 1. Storage choice and behavior

One `UserDataStore` interface in `src/lib/user-store.ts`:

- **Active when Firebase is configured: FirestoreUserStore (cross-device).**
  Since Batch 42 (2026-12-15) signed-in records — saved jobs, favorites,
  alert preferences and career inputs — live in Firestore under
  `/users/{uid}`, so they follow the user across devices. The database and
  `firestore.rules` were published in 2026-11-21/12-15. Signed-out visitors
  never touch this store; nothing changes for them.
- **Fallback/kill-switch: LocalUserStore.** Used when no Firebase project is
  configured (previews, tests) or when the owner sets
  `PUBLIC_FIREBASE_USE_FIRESTORE=false` as an emergency switch back to
  browser-local storage (`fiwfh_user_<firebase-uid>`). See `.env.example`.

Called with a real Firebase UID only. `load()` returns `{ record, warning }`:
unreadable JSON is backed up once to `fiwfh_user_<uid>_corrupt` and reported as
`corrupt`, so nothing is silently overwritten; unavailable storage is reported
as `unavailable`. Failed writes throw typed `UserDataError`s and leave the
previous value intact. Records are normalized on every read and write (dedup,
type filtering, size caps), and `validateUserRecordForFirestore()` mirrors the
rules. Migration is one-way and once-only: when the cloud document does not
exist yet, a non-empty browser-local record is copied up (`loadWithMigration`);
when a cloud record exists it always wins and local data on that device is
not merged over it.

## 2. Cross-device persistence (enabled 2026-12-15)

1. The `(default)` Firestore database in `fiwfh-e4486` exists and
   `firestore.rules` are published (2026-11-21, updated 2026-12-15). The
   rules allow a signed-in user to read/delete only `/users/{their own uid}`,
   deny collection listing and all other paths, and validate document IDs,
   fields and sizes.
2. The app uses Firestore automatically whenever Firebase is configured
   (`resolveUseFirestore` in `src/lib/firebase-config.ts`). No Vercel env var
   is required; `PUBLIC_FIREBASE_USE_FIRESTORE=false` is only the emergency
   kill-switch back to browser-local storage (then redeploy — `PUBLIC_*` is
   inlined at build time).
3. Verify: sign in, save a job/alert preference/career input, then sign in on
   another device (or clear site data and sign in again) and confirm the same
   values load.

Static rule assertions live in `tests/firestore-rules.test.mjs` and catch the
`validUser()` scope defect; `tests/user-features.test.mjs` pins the security
invariants. The CLI is pinned (`firebase-tools` 15.37.0) and configured for
`firestore:rules` only. **Official CLI validation passed**: `npm run firestore:rules:validate`
reported `rules file firestore.rules compiled successfully` for `fiwfh-e4486`
and a successful dry run. The rules were then **published** to `fiwfh-e4486`
on 2026-11-21 with `--only firestore:rules` (updated 2026-12-15 for the
alertSubscriptions collection and the `isIsoDate` full-match fix). The
application now defaults to Firestore whenever Firebase is configured.
Emulator-based tests need Java, which is absent.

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
- Four owner-supplied official URLs are live: `https://t.me/fiwfhofficial`,
  `https://t.me/+VO3bXku2SJVkYTll`,
  `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z` and
  `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3`. The host allowlist is
  `t.me`, `wa.me`, `whatsapp.com` and `chat.whatsapp.com`.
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
