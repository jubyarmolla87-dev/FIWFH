# FIWFH — Security & Dependency Audit (December 2026)

**Date:** 2026-12-01 (initial) · 2026-12-02 (P5 dependency update) · 2026-12-02 (`tar` deferral recorded as owner-accepted, Batch 22)
**Audited HEAD:** `52f6897` (application code unchanged since `68cc6f1`; this batch adds the budget gate and docs only)
**Scope:** tracked repository (807 files), `dist/` output, dependency tree, Firebase
rules, Vercel headers/CSP, environment files
**Method:** read-only static review + `npm audit --json`. For this batch: no rule
was weakened, no key added, no dependency upgraded. (Batch 19, later the same day,
applied the owner-approved P0–P4 upgrades — see §2 and `DEPENDENCY_TRIAGE.md` §8.)
**Verdict:** no credential leak found in the repository. After phase P5
(2026-12-02) `npm audit` reports **15 vulnerable packages: 0 critical, 1 high,
14 moderate, 0 low**. The critical `websocket-driver` advisory
(`GHSA-v36f-rjg3-3v46`, Node-only, `firebase → @firebase/database →
faye-websocket`) was **cleared** by the scoped P5 override; the high `tar`
advisory (`GHSA-25mm-r35j-6hgm`, `firebase-tools` CLI chain) is **deferred by
owner decision B-10 / OPTION A and recorded as an owner-accepted residual risk**
(Batch 22) — not fixed, not hidden — and the 14 moderate items are upstream-only.
Neither affected package is referenced by `dist/`. One **structural CSP
limitation** is also recorded below.

> This is not a security certification. FIWFH is a static site with a
> client-side Firebase SDK and no backend. Passing this review means "these
> specific checks were run and produced these results", nothing more. Nothing
> here should be described to a user as "security certified" or "audited by a
> third party".

## 1. Exposed-secret scan

| Check | Method | Result |
|---|---|---|
| Private keys / service-account JSON | `git grep` for `BEGIN … PRIVATE KEY`, `service_account`, `private_key` | **0 matches** in code or config |
| Cloud/GitHub/Slack/OpenAI tokens | `git grep` for `AKIA…`, `ghp_…`, `github_pat_…`, `xox…`, `sk-…`, `AIza…` | no key value; the only `AIza` hit is `tests/auth-diagnostics.test.mjs`, which asserts such tokens never appear in UI text |
| `.env` files ever committed | `git log --all -- .env .env.local .env.production` + `git rev-list --all --objects` | **never committed**; only `.env.example` exists in history |
| Real Firebase web config in source | `src/lib/firebase-config.ts` | reads `PUBLIC_FIREBASE_*` from env at build time; no literal key |
| Real project id in repo | `git grep fiwfh-e4486` | docs, `.firebaserc`, `firestore.rules` header — a project **identifier**, not a credential |
| Token/UID/email in client logs | `git grep console.*` in `src/` | only allow-listed diagnostic codes (`[fiwfh-auth] redirect completion failed: redirect-failed`) |
| Token in localStorage | `src/lib/*` | Firebase SDK keeps its own session in IndexedDB; the app caches only `fiwfh_account_uid` for display and `fiwfh_theme`; no token, email or password is written by our code |

`.env.local` exists on this machine, is listed in `.gitignore`, and currently
contains **only** `VERCEL_OIDC_TOKEN` (written by the Vercel CLI). It is not
tracked. Treat it as a credential: do not copy it into docs, screenshots or chat,
and rotate it in Vercel if it is ever shared.

**Public-by-design values (not leaks):** the Firebase web config (api key,
auth domain, project id, app id) and the GA4 measurement ID are compiled into the
page on purpose. A Firebase web API key identifies a project; it does not grant
data access — Firestore rules and Google's OAuth flow do. The GA4 id
`G-MH119HFP8F` is public.

**Owner check that code cannot perform:** confirm in Google Cloud Console that the
Firebase web API key is restricted to the production HTTP referrers and to the
Identity Toolkit / Token Service APIs. An unrestricted web key is not a data
breach by itself, but it should be restricted. Recorded as an owner action, not a
code defect (see §6).

## 2. Dependency audit (`npm audit`, run 2026-12-01)

`npm audit` had registry access and returned **24 vulnerable dependency packages**
across 1,199 dependency nodes (411 prod, 686 dev, 117 optional). Packages, not
advisories: one package can carry several advisory entries. Per-package
classification (runtime / build-time / dev-only, which copies are vulnerable and
which are in the shipped bundle) is in `DEPENDENCY_TRIAGE.md`:

| Severity | Count | Notable packages |
|---|---|---|
| Critical | 2 | `astro` (direct, build tool), `cross-spawn` (transitive) |
| High | 7 | `firebase` → `@firebase/firestore`, `@grpc/grpc-js`; `sharp` (direct, dev); `zod`, `zod-to-ts` (via Astro) |
| Moderate | 14 | `firebase-tools` and its Cloud SDK chain (`glob`, `minimatch`, `rimraf`, `uuid`, `archiver`, …) |
| Low | 1 | `esbuild` via Astro (dev server file read on Windows) |

What the advisories actually mean for this site:

- **`astro` critical (XSS in `define:vars`, server-island replay).** This project
  uses **no** `define:vars` (verified by `git grep`) and ships **no** server
  islands or SSR; the output is fully static HTML. The advisory is still real for
  the package, and the only offered fix is a **major** Astro upgrade. Not applied
  in this read-only batch.
- **`sharp` high (libvips/libheif CVEs).** `sharp` runs at build time to resize
  images. It is not shipped to visitors. Fix is a major `sharp` bump.
- **`firebase` high via `@grpc/grpc-js`.** The browser only imports
  `firebase/app`, `firebase/auth` and `firebase/firestore` from the lazy account
  chunk; the advisory sits in a Node-oriented part of the tree. That reasoning is
  **not** a runtime verification, so it stays recorded as unresolved rather than
  dismissed. Fix offered is a downgrade to `firebase@9.14.0`, which is wrong for
  this code (it imports the modular v13 API) — do not take that "fix".
- **`firebase-tools` moderates.** Local CLI only (`firestore:rules:publish`); not
  part of the build output.
- **`cross-spawn`, `esbuild`, `glob`, `minimatch`, `uuid`.** Build/dev tooling on
  the developer machine, not shipped.

Decision for that batch (2026-12-01, before approval): **no dependency changes.**
Every offered fix was a major version bump of Astro, Firebase or sharp, which
cannot be validated in a read-only audit and would risk the 321-page build.

**Update, same day, after owner decision B-10:** the owner approved P0–P4 and
Batch 19 applied them sequentially. `npm audit` then measured **14 vulnerable
packages, all moderate, all in the local `firebase-tools` CLI chain** — 0 critical,
0 high, 0 low. What cleared, and the per-phase evidence (byte-identical builds for
P0/P1, a 321-page route/SEO/DOM diff for P2, the `@grpc/grpc-js` override for P3,
and the "already latest, no fix exists" result for P4), is recorded in
`DEPENDENCY_TRIAGE.md` §8. The 14 remaining items are upstream-only: every one is
already the newest version its parent range allows.

**Re-audit, 2026-12-02 (Batch 20, no dependency change):** `npm audit` now reports
**16** vulnerable packages against the same lockfile — the 14 moderate CLI items
above plus **1 critical** (`websocket-driver 0.7.5`, Node-only, reached through
`firebase → @firebase/database → faye-websocket`) and **1 high** (`tar 7.5.23`,
`firebase-tools`/`node-gyp` chain). Both advisories were published to the GitHub
Advisory Database on 2026-12-01, after the Batch 19 audit; neither package is
referenced by any file in `dist/`. No bump or override was taken in Batch 20 —
this is a recorded deviation, not a fix. Detail: `DEPENDENCY_TRIAGE.md` §9.

**P5 applied, 2026-12-02 (Batch 21):** the owner approved a new phase for the
**critical advisory only**. `websocket-driver` moved 0.7.5 → **0.8.3** through a
`faye-websocket`-scoped override (`0dd40d9`), which also requires
`websocket-extensions` 0.1.4 → 0.3.0 because 0.8.3 declares `>=0.2.0`.
`faye-websocket@0.11.4` itself declares `websocket-driver: ">=0.5.1"`, so no
parent range was broken. `npm audit` went **16 → 15 (critical 1 → 0)**; the `tar`
high advisory is untouched and still awaits a separate breaking-major decision.
A full 549-file `dist/` sha256 manifest showed **0 added / 0 removed / 0 changed**
files across the change. Detail: `DEPENDENCY_TRIAGE.md` §10.

**`tar` decision recorded, 2026-12-02 (Batch 22):** by owner decision **B-10 /
`tar` = OPTION A**, the remaining high advisory `GHSA-25mm-r35j-6hgm`
(`tar@7.5.23`) stays **deferred as an owner-accepted residual risk**. No
breaking-major override was forced, because `firebase-tools@15.37.0` declares
`tar: "^7.5.21"` and `node-gyp@13.1.0` declares `^7.5.7` — both cap at 7.x. The
package is Node/CLI-only and is not referenced by any file in `dist/`, so a
browser visiting the site cannot exercise it; that bounds the exposure, it does
**not** make the advisory harmless. Final audit truth is unchanged from P5:
**15 vulnerable packages — 0 critical, 1 high (deferred/accepted), 14 moderate
(CLI chain, waiting upstream), 0 low.** The CSP still allows `'unsafe-inline'`;
nothing here is a security certification. Record: `DEPENDENCY_TRIAGE.md` §11.

## 3. Firestore rules review (read-only)

`firestore.rules` — published 2026-11-21 to `fiwfh-e4486` (default database);
`PUBLIC_FIREBASE_USE_FIRESTORE` is still **false** in the deployed app, so no user
data reaches Firestore today.

| Property | Rule | Result |
|---|---|---|
| Default deny | `match /{document=**} { allow read, write: if false; }` | pass |
| Per-user isolation | only `match /users/{userId}`; `signedInAs(userId)` requires `request.auth.uid == userId` | pass |
| Listing users | `allow list: if false` | pass (no enumeration; `get` only) |
| Delete | `signedInAs(userId)` only | pass |
| Write validation | field allowlist + `uid == userId` + ISO date + bounded lists | pass |
| Wildcard scope bug | helpers take `userId` as a parameter instead of relying on an out-of-scope wildcard | pass (documented in-file) |

Known limitation, unchanged: Firestore rules cannot iterate a list, so per-element
string types and notification idempotency are enforced **client-side** in
`validateUserRecordForFirestore()`. A malicious client could write a list of
wrongly-typed elements under the size cap. This is a data-quality gap on a
user's **own** document, not a cross-user access path. No emulator test exists
(no Java / firebase-tools emulator in this environment), so this is reasoned from
the rules text, not executed.

## 4. Transport & header posture

`vercel.json` sets, on `/(.*)`:

| Header | Value | Note |
|---|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | no `preload`; fine |
| `X-Content-Type-Options` | `nosniff` | |
| `X-Frame-Options` | `SAMEORIGIN` | plus `frame-ancestors 'self'` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | geolocation/microphone/camera/payment disabled | |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | needed for Google popup flow |
| `Content-Security-Policy` | see below | |

**CSP limitation — `'unsafe-inline'` remains in `script-src` and `style-src`.**
This is structural, not an oversight:

1. Astro inlines several small module scripts (theme init, header behaviour,
   language drawer) directly into every page; `is:inline` scripts and the GA4
   snippet also execute inline.
2. Removing `'unsafe-inline'` requires a nonce or hash pipeline. A static build
   served from a CDN has no per-request nonce, and Astro's inline bundles change
   on every build, so hashes would have to be generated and injected at build
   time — a larger change than a documentation batch.
3. `style-src 'unsafe-inline'` covers inline `style="…"` attributes used
   throughout the views.

Consequence, stated plainly: if an attacker could inject markup into a page, the
CSP would not stop an inline script from running. The defence that matters here
is that **no user-supplied content is ever rendered** — there are no comments, no
accounts publishing text, no query-string echo into HTML, no `innerHTML` writes
in client scripts, and JSON islands escape `<` as `\u003c`. That is a design
property, not a guarantee against a future feature.

Also absent (acceptable but recorded): no `Cross-Origin-Resource-Policy`, no
`Cache-Control` for HTML (Vercel default), no `upgrade-insecure-requests`
(HSTS + HTTPS-only hosting covers it).

## 5. Client-side XSS surface review

| Surface | Finding |
|---|---|
| `innerHTML` / `insertAdjacentHTML` / `outerHTML` writes in `src/` | **none** (matches are read-only QA scripts) |
| `eval`, `new Function` | none |
| `define:vars` | none |
| `set:html` | 35 uses across 8 components/views: inline SVG icon constants, authored policy-page HTML from `src/data/pages.ts`, JSON islands (`JSON.stringify(...).replace(/</g, '\\u003c')`), and the GA4 `gtag` template built from a constant id |
| Query-string → DOM | filters read `?q=`, `?language=`, `?currency=` etc. and set `hidden`/text via `textContent`; no HTML injection path found |
| Third-party scripts | GA4 `gtag.js` only, on public pages, absent from `/profile/` and other private routes |

## 6. Open items (owner decisions, not code defects)

| # | Item | Why it is not fixed here |
|---|---|---|
| S-1 | Restrict the Firebase web API key to production referrers in Google Cloud | Requires owner console access; cannot be verified from the repo |
| S-2 | Major dependency upgrades (`astro`, `sharp`, `firebase`) to clear advisories | **Resolved 2026-12-01 by owner decision B-10 + Batch 19**: astro 7.4.13, sharp 0.35.6, firebase 13.4.0 with a scoped `@grpc/grpc-js 1.13.6` override. 14 moderate `firebase-tools`-chain items remain, with no upstream release that fixes them |
| S-3 | CSP nonce/hash pipeline to drop `'unsafe-inline'` | Build-system change; needs its own design and QA |
| S-4 | Firestore emulator tests for the rules | No Java / emulator in this environment |
| S-5 | Verify `/profile/` and private routes never ship the Firebase config to a signed-out visitor's cache in a way that matters | Config is public by design; no action expected, recorded for completeness |

## 7. What changed in this batch

Nothing in application code or configuration. The only additions are this
document, `ROLLBACK_AND_ARCHITECTURE.md`, `PERFORMANCE_BUDGET.md`,
`scripts/performance-budget.mjs` (+ `npm run qa:budget`) and doc updates.

Batch 19 (same date, separate commits) then applied owner decision B-10: P0
`cross-spawn` 7.1.2, P1 `sharp` 0.35.6, P2 `astro` 7.4.13 (+ the `astro/zod` and
`z.url()` schema changes and a CSS-target pin), P3 `firebase` 13.4.0 + the
`@grpc/grpc-js 1.13.6` override, P4 no change because `firebase-tools` 15.37.0 is
already the newest release. Per-phase evidence: `DEPENDENCY_TRIAGE.md` §8.

**Not claimed:** security certification, penetration testing, third-party audit,
"no vulnerabilities", or CSP compliance with a nonce-based policy.
