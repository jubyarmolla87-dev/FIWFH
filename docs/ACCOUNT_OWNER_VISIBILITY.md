# FIWFH — Where the owner can see accounts and user data

**Date:** 21 November 2026
**Scope:** documentation only. No admin dashboard, public user directory or
analytics provider was added.

## 1. Registered / authenticated accounts — Firebase Authentication

1. Open <https://console.firebase.google.com/> and select project **`fiwfh-e4486`**.
2. In the left menu choose **Build → Authentication → Users**.
3. Each Google sign-in appears with its **UID**, **email**, **provider**
   (`google.com`) and account creation / last sign-in details.
4. Use the search box to find an account by email or UID.

This list is authentication identity only. It does **not** contain saved jobs,
preferences or career inputs.

## 2. User data — Firestore `(default)` database

The application writes **one document per UID**, at exactly:

```
users/{firebaseUid}
```

There are no other collections and no subcollections in this implementation.
The path comes from `src/lib/user-store.ts`:
`doc(getFirestore(getApp()), 'users', uid)`.

To view it:

1. Firebase Console → project `fiwfh-e4486` → **Build → Firestore Database → Data**.
2. Select the **`(default)`** database (location `asia-south1`).
3. Open the **`users`** collection and the document named after the UID.

The document fields are (`src/lib/user-store.ts`, `UserRecord`):

| Field | Contents |
|---|---|
| `uid` | Firebase UID; must equal the document ID |
| `savedJobs` | Array of job IDs |
| `favoriteJobs` | Array of job IDs (separate from saved jobs) |
| `preferences` | `countries`, `occupations`, `categories`, and `alerts` (`enabled`, `countries`, `occupations`, `categories`) |
| `career` | `education`, `qualifications`, `experience`, `skills`, `languages`, `licenses`, `targetCountries`, `targetOccupations`, optional `updatedAt` |
| `notifications` | History records (delivery is not connected, so normally empty) |
| `updatedAt` | Last write timestamp (ISO string) |

The display name lives in **Firebase Authentication**, not in this document.
Email is provided by Google and is not editable on the site.

Published security rules allow a signed-in user to read/write only
`/users/{their own uid}`; collection listing and all other paths are denied.
Rules were compiled and published on 2026-11-21 (see
`docs/FIRESTORE_RULES_CLI_WORKFLOW.md`). Do not weaken them.

## 3. Firestore vs browser-local storage

- With `PUBLIC_FIREBASE_USE_FIRESTORE=true` (the current Vercel Production
  setting), the authoritative store is Firestore. Account pages display
  **"Storage: cloud (Firestore)"**.
- Browser-local data under `fiwfh_user_<uid>` is used **only** as a one-time
  migration source when no remote document exists, and as an offline cache.
  A non-empty local record is copied once; an empty local default never
  overwrites remote data.
- If the flag is off, the site uses browser-local storage only and says
  **"Storage: this browser only"**. No cloud sync is claimed.

## 4. Website analytics

- **Google Analytics 4 is configured** with measurement ID `G-MH19HFP8FF`, but
  the tag is deliberately excluded from every private account page. See
  `docs/GA4_SETUP.md`.
- The site also has an *optional* Cloudflare Web Analytics beacon
  (`PUBLIC_CF_ANALYTICS_TOKEN`); it is empty by default and is traffic-only,
  not account analytics.
- Registered accounts (Firebase Authentication) and website visitors/traffic
  are different measurements. Do not treat one as the other.
- GA4 was added separately (see `docs/GA4_SETUP.md`); it never loads on the
  private account pages described here. Analytics decisions still require a
  privacy review and explicit owner approval.
- The first-visit Welcome dialog records only a local flag
  `fiwfh_welcome_seen` (and a short-lived `fiwfh_return_to` URL when a signed-out
  visitor tries a private action). Neither contains a UID, email or token, and
  neither is stored in Firebase or sent to GA4.

## 5. Manual owner verification still required

Automated QA cannot sign in with a real Google account. After deploying the
account build, the owner should:

1. Sign in on device A, edit the display name, save a job and a favorite,
   save countries/occupations in Preferences, save alert preferences and
   Career Readiness information.
2. Reload, then open Dashboard, Saved Jobs, Favorites, Preferences, Alerts and
   Career Readiness and confirm the values persist.
3. Open the same pages in a signed-in browser on device B; confirm the same
   Firestore-backed data appears.
4. In Firebase Console → Firestore → Data, confirm `users/{UID}` exists and
   contains only that account's data.
5. Sign out and confirm private pages show a sign-in prompt and no data.
6. Sign in again and confirm data reappears.

Nothing in this document exposes private user data to ordinary visitors; there
is no public user directory and no admin dashboard.
