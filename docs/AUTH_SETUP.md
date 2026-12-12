# Google sign-in setup (Firebase Authentication)

FIWFH uses **Firebase Authentication with the Google provider, and nothing
else**. There is no email/password form, no phone number, no Facebook or Apple
button, and no simulated login anywhere in the codebase.

This document is the owner's checklist. Until every step here is done the site
still builds and deploys normally: `/profile/` shows a **disabled**
"Continue with Google" button and an honest notice, and the Firebase SDK is
never downloaded. That is deliberate — a dead button is better than a fake one.

---

## 1. What the code already does

| Piece | Where | Notes |
| --- | --- | --- |
| Public config reader | `src/lib/firebase-config.ts` | Reads `PUBLIC_FIREBASE_*` at build time, exposes `FIREBASE_CONFIG` / `FIREBASE_CONFIGURED` / `MISSING_FIREBASE_KEYS`. |
| Browser auth module | `src/lib/auth-client.ts` | `initializeApp` + `getAuth`, `GoogleAuthProvider`, redirect flow, `browserLocalPersistence`, error codes, `updateProfile` for the display name. |
| Profile page | `src/views/Profile.astro` | Three honest states (signed out / signed in / unconfigured), scoped styles, the client script. |
| Transport rules | `vercel.json` | `/__/auth/*` is proxied to the Firebase project on the site's own domain; CSP allows Firebase auth endpoints and the Google frame. |
| Variables template | `.env.example` | Placeholder names only, all empty. |
| Guard tests | `tests/auth.test.mjs` | Fails the build if a second provider, Supabase, or a fake signed-in state is introduced. |

The Firebase SDK is loaded with a dynamic `import()` **only** on `/profile/`, so
no other page pays for it. The emitted chunk is about 158 kB (32.5 kB gzip).

---

## 2. Create the Firebase project

1. Open <https://console.firebase.google.com/> and choose **Add project**.
   - Name it for this site, e.g. `fiwfh-production`. Do **not** reuse a project
     that belongs to another application.
   - Google Analytics is not required. Turning it off keeps the setup smaller.
2. Wait for provisioning, then open the project.

## 3. Enable the Google provider

1. **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable**.
3. Set the *public-facing project name* (this is what users see on the consent
   screen) and pick a support email.
4. Save. Leave every other provider **disabled** — the site has no UI for them
   and enabling one would only widen the attack surface.

## 4. Register the web app and copy the config

1. **Project settings (gear) → General → Your apps → Web (`</>`)**.
2. Register the app with a nickname such as `fiwfh-web`. Do **not** tick
   Firebase Hosting — the site is deployed on Vercel.
3. Copy the `firebaseConfig` object. The site uses three Firebase identifiers; `authDomain` is set to the site's host so the redirect handler is same-origin:

```
apiKey            → PUBLIC_FIREBASE_API_KEY
authDomain        → visitor's actual host at runtime (`fiwfhly.cv` primary, `fiwfh.vercel.app` secondary — derived in `createAuthController`, so both origins work)
projectId         → PUBLIC_FIREBASE_PROJECT_ID
appId             → PUBLIC_FIREBASE_APP_ID
```

`messagingSenderId` and `storageBucket` are optional; the site uses them only if
present.

> **These are not secrets.** A Firebase web config identifies the project; it
> authorises nothing on its own. Google's OAuth flow and Firebase Security Rules
> do the authorising. What must **never** be committed is a *service account
> key* (`serviceAccountKey.json`) or any Admin SDK credential — this site has no
> server and never needs them.

## 5. Authorise the domains

**Authentication → Settings → Authorized domains** must list:

- `localhost` — present by default; needed for local development.
- `fiwfhly.cv` — primary production domain and the same-domain Firebase auth handler (`/__/auth/*` is proxied to the Firebase project by Vercel rewrites on either host).
- `fiwfh.vercel.app` — secondary production domain (still working; keep it listed so sign-in works there too).
- Any other custom domain, once it is connected.

**Domain-change owner steps (2026-12-12):** when a new primary domain is
connected, the owner must (1) add it above in Firebase Authentication →
Settings → Authorized domains, (2) register
`https://fiwfhly.cv/__/auth/handler`
as an OAuth redirect URI in Google Cloud Console → APIs & Services →
Credentials, and (3) add `https://fiwfhly.cv/*` to the HTTP-referrer
restriction of the browser API key, otherwise Firebase Auth calls from the
new domain are rejected. No code change is needed: the runtime
`authDomain` follows the visitor's host.
- Every Vercel **preview** domain you intend to test on. Preview URLs change per
  deployment (`fiwfh-<hash>-<team>.vercel.app`), so either add the specific ones
  or skip preview testing.

A domain that is missing here produces `auth/unauthorized-domain`, which the
profile page reports with the exact instruction to add it.

## 6. Configure the environment

### Vercel (production and preview)

**Project → Settings → Environment Variables**, add the three required values
(`PUBLIC_FIREBASE_API_KEY`, `PUBLIC_FIREBASE_PROJECT_ID`, and
`PUBLIC_FIREBASE_APP_ID`) for the Production (and Preview, if wanted) environment,
then **redeploy**. `authDomain` is derived from `PUBLIC_SITE_URL`; no
`PUBLIC_FIREBASE_AUTH_DOMAIN` variable is used. Astro inlines `PUBLIC_*` variables
at build time, so an existing deployment does not pick them up without a new build.

### Local development

```powershell
Copy-Item .env.example .env
# then edit .env and fill the three required PUBLIC_FIREBASE_* values
npm run dev
```

`.env` is git-ignored. Never commit it.

### Confirming the build picked the values up

```powershell
npm run build
# look for:  [fiwfh] Google sign-in is not configured. Missing: ...
```

That warning appearing means the variables were **not** seen. It is printed once
per build, and only for the English pass.

You can also inspect the built page:

```powershell
Select-String -Path dist\profile\index.html -Pattern 'auth-config'
```

- **Configured:** one `<script type="application/json" id="auth-config">` block
  exists and the button has no `disabled` attribute.
- **Unconfigured:** no `auth-config` block, the button is `disabled`, and the
  amber notice is present.

## 7. Verify the real flow

Do this on the deployed site, in a private window, signed out of Google first.

1. Open `https://fiwfhly.cv/profile/`.
2. The button must read **Continue with Google** and be enabled.
3. Click it. A Google account chooser opens (in a popup; if the browser blocks
   it, the code retries with a full-page redirect).
4. Choose an account. You return to `/profile/` with your name, email and
   picture.
5. **Refresh.** The session must survive — this is `browserLocalPersistence`.
   In the Firebase Web SDK that is the **localStorage-backed** persistence
   implementation; `indexedDBLocalPersistence` is a different, separately
   exported option. The code uses the former. No cookie or application-defined
   storage key is written by hand.
6. Click **Log out**. The page returns to the signed-out state.
7. Repeat on a phone at 390 px: the button is full width and the popup opens.
8. Open `/bn/profile/` and check the Bengali copy around the same button. The
   button label itself stays "Continue with Google" in both languages.

If step 3 fails, the message on the page names the cause:

| Message | Cause |
| --- | --- |
| Domain not authorised | The host is missing from Authorized domains (§5). |
| Google sign-in is not enabled | The provider is off (§3). |
| The browser blocked the popup | Popup blocker; the redirect fallback should have run. Allow popups for the site and retry. |

## 8. What this release does *not* do

- **No database.** Sign-in needs no Firestore; the site stores nothing. Do not
  add a database just to have one. If a future feature needs private data, add
  Firebase Security Rules **and** server-side verification at the same time —
  hiding a control in the browser is not authorisation.
- **No header account state.** The header keeps its single "My profile" entry
  (structure lock). The signed-in name lives on `/profile/` only.
- **No password, phone, Facebook or Apple login.** Adding one would fail
  `tests/auth.test.mjs` on purpose.
- **No server-side session.** This is a static Astro build (`output: 'static'`).
  Client-side auth is enough for "show me my own Google profile"; it is not, and
  is not presented as, an access-control mechanism.

## 9. If something looks wrong

| Symptom | Likely cause |
| --- | --- |
| Button disabled in production | Variables missing in Vercel, or no redeploy after adding them. |
| `auth/unauthorized-domain` | Host missing from Authorized domains. |
| Popup opens then closes immediately | The OAuth client has no consent screen configured, or the browser blocked third-party storage. |
| Signed in, then signed out after refresh | Browser set to clear site data on exit, or a private window. |
| CSP violation in the console | A new Google/Firebase origin is needed in `vercel.json` `connect-src` / `frame-src`. Add the specific origin; do not loosen the policy wholesale. |
