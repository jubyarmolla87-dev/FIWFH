# FIWFH — Release report, 21 November 2026

## Commit and release identity

| Item | Value |
|---|---|
| Release commit | `08879c88ccc023764a06ae8b173b5fe9acddafb3` |
| Commit message | `Release: complete account/Firestore experience, GA4 and official community links` |
| GitHub push | `ee75607..08879c8  main -> main` (fast-forward, no force) |
| Vercel deployment | `dpl_Aiz15SC3znXrbm2Q33KKDTmZMZ2i` |
| Deployment URL | `https://fiwfh-i62h96y99-jubayer15.vercel.app` |
| Status | **Ready** (`READY`), target `production` |
| Production domain | `https://fiwfh.vercel.app` (alias confirmed) |
| Build duration | 2m 19s |

The CLI deploy was run locally at the release commit. Vercel's `inspect --json`
output does not expose a commit SHA for this deployment, so the SHA is recorded
from the local `git push`/HEAD state rather than claimed as Vercel metadata.

## Scope delivered

- Account/Profile/Dashboard: complete EN/BN routes, Firebase Auth lifecycle,
  display-name editing, serialized writes, safe local→Firestore migration,
  storage-mode disclosure, live auth listener with cleanup, and no cached-UID
  gating of private data.
- Firestore: `users/{uid}` only, UID isolation, published rules unchanged.
  The application uses Firestore when `PUBLIC_FIREBASE_USE_FIRESTORE=true`.
- Community: three owner-supplied official URLs, with safe external-link
  attributes; the Telegram discussion group stays unconfigured.
- GA4: one `gtag.js` tag on public pages, none on private pages, cookieless and
  advertising signals disabled; CSP updated on both hosts.
- Documentation: owner setup, account visibility, GA4 setup, final QA and the
  manual production verification guide.

## Exact QA results (local)

| Command | Result |
|---|---|
| `npm test` | **168 / 168 passing** |
| `npm run check` | 133 files, **0 errors / 0 warnings / 0 hints** |
| `npm run build` | **395 pages** |
| `npm run check:links` | 395 HTML files, **93,419 links, 0 problems** |
| `npm run qa:apply` | **323 / 323** (64 public real jobs, 0 demo) |
| `npm run qa:interaction` | **70 / 70** |
| `npm run qa:account` | **216 / 216** |
| `npm run qa:visual` | **190 renders, 0 problems** |
| `npm run qa:cross` | **66 renders + 33 checks**, 3 engines, 0 problems |
| `npm run qa:analytics` (launch build) | **40 / 40**; one GA collection request observed |

## Live QA (production)

`npm run qa:live`: **34 / 34 passed**. Highlights: required routes 200, demo
pages 404, `/en/*` permanent redirects, correct canonical/hreflang/RSS host,
security headers, noindex coherence, profile noindex, community indexable,
380-URL sitemap, 121 crawled links resolve, no console/network errors at
390/1440px, dark mode and language switch working.

Additional live checks: EN/BN public pages each carry exactly one correct GA4
tag and one config; all eight private account pages carry zero GA4 tags; the
three community links appear exactly once with `target="_blank"` and
`rel="noopener noreferrer nofollow"`. One check expected `/404/` to answer 200;
it correctly answers 404, and its GA4 tag is present — no defect.

## Status by feature

| Feature | Status |
|---|---|
| Account navigation EN/BN | COMPLETE (automated) |
| Firebase Auth lifecycle UI | PARTIALLY COMPLETE (signed-out automated; signed-in owner-only) |
| Firestore persistence & UID isolation | IMPLEMENTED AND TESTED locally; cross-device NOT VERIFIED |
| GA4 tag/deployment | COMPLETE (local + live tag verification); Realtime reporting NOT VERIFIED |
| Community links | COMPLETE (live HTML verified) |
| Alert delivery | NOT IMPLEMENTED (no provider) |
| Consent mechanism | NOT IMPLEMENTED (owner decision pending) |

## Remaining owner actions

See `docs/OWNER_PRODUCTION_VERIFICATION.md`: real Google sign-in, profile
editing, save/favorite round-trip, preferences, second-device sync, Firebase
Console Authentication/Users and Firestore `users/{uid}`, GA4 Realtime/DebugView,
and the three community URLs. The GA4 consent/privacy decision remains open;
no banner was added and no legal compliance is claimed.

No Firebase Rules change, Vercel setting change or further production action
was performed after the authorized release.
