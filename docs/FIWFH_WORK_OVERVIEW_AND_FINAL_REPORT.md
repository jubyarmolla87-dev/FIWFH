# FIWFH — Work Overview and Final Report

**Prepared:** 21 November 2026
**Covers:** all repository-side work for Master Plan Phases 1–5
**Git baseline:** HEAD `ee75607`; all work remains uncommitted and undeployed.
**Status:** COMPLETE for everything achievable inside the repository. Only the
owner's external setup and release remain.

---

## 1. Executive summary

FIWFH is a static Astro site (English at `/`, Bengali at `/bn/`) that lists
verified overseas jobs for Bangladeshi job seekers. The work delivered in this
engagement added the five account-related phases of the Master Plan without
changing the existing architecture, public URLs, Google-only sign-in policy or
any of the 68 real job records.

Everything that can be built, tested and documented without a Firebase Console,
Vercel, a notification provider or real Community groups has been completed and
verified locally. Nothing was committed, pushed, deployed or reconfigured in
production.

Feature status at completion:

| Feature | Status |
|---|---|
| Google sign-in / logout / display-name editing | IMPLEMENTED AND TESTED (live OAuth owner-tested) |
| Signed-out handling, loading / empty / error states | IMPLEMENTED AND TESTED |
| Saved Jobs, Favorites, Dashboard | IMPLEMENTED AND TESTED (browser-local) |
| Cross-device user data | IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED (Firestore) |
| Alert preferences, history, duplicate guard | IMPLEMENTED AND TESTED |
| Real alert delivery | NOT IMPLEMENTED (no provider/feed/credentials) |
| Community page, rules, safety content | IMPLEMENTED AND TESTED |
| Community Join buttons | IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED (real invites) |
| Career Readiness (evidence-backed) | IMPLEMENTED AND TESTED (limited registry) |
| Authenticated end-to-end journey | NOT VERIFIED locally (needs real Google account) |

---

## 2. What was done, phase by phase

### Phase 1 — Firebase Authentication and Profile

- Preserved the existing Google-only Firebase Auth implementation: popup with
  redirect fallback, `browserLocalPersistence`, `select_account`, domain-safe
  photo URLs, bilingual error codes, redirect-result completion and logout.
- Fixed the signed-out badge, which showed "Checking your sign-in status…"
  after the auth state had already resolved; it now shows "Signed out".
- Replaced stale Profile copy that called implemented features "planned, not
  built" with an honest "Available now" section linking to the real account
  pages, plus a separate "Still planned" section.
- Centralised public config and bilingual strings in `AccountBootstrap.astro`;
  config is emitted only when all four `PUBLIC_FIREBASE_*` values exist. No
  service-account key or private secret was ever added.

### Phase 2 — Saved Jobs, Favorites and Dashboard

- Separate Save/Unsave and Favorite/Unfavorite controls on job cards and detail
  pages; Saved Jobs, Favorites and Dashboard pages built from real job records
  with honest empty, expired and unavailable states.
- Per-user isolation through `src/lib/user-store.ts`; the authenticated Firebase
  UID is the only key, and stored JSON can never override it.
- Hardening added in the final pass: strict UID validation, deduplicated and
  capped lists, typed `UserDataError`s, one-time backup of corrupt JSON,
  preserved old values on failed writes, error toasts with `role="alert"`,
  disabled buttons while saving, synchronised duplicate controls, and a block
  on writes when stored data is unreadable.
- No automatic local→Firestore migration: copying old browser data could
  overwrite newer data on another device. Re-saving preferences is the safe
  reconciliation path.

### Phase 3 — Job Alerts and notifications

- Per-user preferences (enabled, countries, occupations, categories), visible
  enabled/disabled/delivery-unavailable states, notification-history structure
  and a duplicate-notification guard.
- Removed an earlier fake no-op check that used a `'sample'` notification and
  replaced it with real, tested infrastructure.
- Added `src/lib/notifications.ts`: provider-independent payload, UID-scoped
  idempotency keys, country/occupation/category preference matching, bounded
  retries (1–5), delivery-status tracking, no-provider skip, and an append-only
  history helper that records success only after a provider resolves.
- No provider, feed, credential or paid service was added. The UI states clearly
  that delivery is not connected; no fake notification is ever shown.

### Phase 4 — Community

- Landing page with three honest sections — WhatsApp channel, Telegram channel
  and Telegram discussion group — plus rules, scam-prevention guidance,
  moderation expectations and mobile/responsive EN/BN copy.
- `src/data/community.ts` keeps all three invite URLs `null`.
- Added `validateCommunityChannels()` (host allowlist, unique IDs, complete
  bilingual copy) and `communityJoinUrl()`, which returns `null` unless a real
  invite exists — so no broken Join button or placeholder URL can be rendered.
- Genuine invite links are a one-line data change plus `npm test`, not a code
  change.

### Phase 5 — Career Readiness

- Collects education, qualifications, experience, skills, language ability,
  licences, target countries and target occupations.
- Compares them only with verified occupation and country evidence, showing
  sources, explicit verified/unknown/not-verified states, missing-information
  states and a non-guarantee notice. No score, eligibility, visa, sponsorship or
  licensing claim is produced.
- Final refinement: at least one target occupation required, 4000-character
  field caps, visible evidence-state labels (previously only a data attribute),
  `aria-describedby` linking to the non-guarantee notice, and explicit error
  handling.

### Cross-feature QA

- Added `scripts/qa-account-journey.mjs` (`npm run qa:account`), which drives 106
  real-browser checks in both languages across the signed-out journey: profile,
  account pages, jobs, Save, alerts, Community, Career Readiness and job detail.
  It creates no fake user and reports no fake success.

---

## 3. Architecture and key files

| Area | Files |
|---|---|
| Auth | `src/lib/auth-client.ts`, `src/lib/firebase-config.ts`, `src/components/AccountBootstrap.astro`, `src/views/Profile.astro` |
| User data | `src/lib/user-store.ts`, `src/lib/account-session.ts`, `src/scripts/job-actions.ts`, `src/scripts/account-pages.ts` |
| Private pages | `src/components/AccountPageShell.astro`, `src/views/{Dashboard,SavedJobs,Favorites,Alerts,CareerReadiness}.astro` |
| Notifications | `src/lib/notifications.ts`, `tests/notifications.test.mjs` |
| Career | `src/lib/career-readiness.ts`, `src/data/{occupations,country-occupations,evidence,review-policies}.ts` |
| Community | `src/data/community.ts`, `src/views/Community.astro`, `tests/community.test.mjs` |
| Firestore | `firestore.rules`, `astro.config.mjs` (sitemap exclusion), `src/pages/[...path].astro` (routes) |
| QA | `scripts/qa-account-journey.mjs`, `tests/user-features.test.mjs`, `tests/auth.test.mjs` |

All five account routes and `/profile/` are `noindex, nofollow`, excluded from
the sitemap, and reachable from the profile navigation.

---

## 4. Security and privacy findings

- UID isolation on every read/write; a cached UID only triggers verification and
  is never an access grant.
- `firestore.rules` (unpublished): only `/users/{uid}` for the signed-in owner;
  collection listing and all other paths denied; document ID pattern and allowed
  fields validated. Client validation mirrors the rules.
- Public Firebase identifiers emitted only when all four values exist; no
  private credential, service-account key or admin SDK in the repository.
- Corrupt data is preserved, failed writes are reported, and no success is shown
  for a failed operation.
- External links use `target="_blank"` with `rel="noopener noreferrer"`; Community
  links are restricted to `wa.me`, `chat.whatsapp.com` and `t.me`.
- CSP still contains `'unsafe-inline'` — the site must not be described as
  security-certified. Real devices and screen readers remain untested.

---

## 5. Exact QA results (final run, 21 November 2026)

| Command | Result |
|---|---|
| `npm test` | **145 / 145 passing** |
| `npm run check` | **127 files, 0 errors, 0 warnings, 0 hints** |
| `npm run build` | **397 pages**, completed |
| `npm run check:links` | **397 HTML files, 93,931 internal links, 0 problems** |
| `npm run qa:apply` | **333 / 333** (66 public real jobs, 0 demo records) |
| `npm run qa:interaction` | **70 / 70** |
| `npm run qa:account` | **106 / 106** |
| `npm run qa:visual` | **190 renders, 0 problems** |
| `npm run qa:cross` | **66 renders + 33 homepage checks** in Chromium, Firefox and WebKit, 0 problems |
| Storage flag verification | Offline build with `PUBLIC_FIREBASE_USE_FIRESTORE=true` → `data-firestore="true"`, 106/106 account checks pass; default build restored |
| Sitemap verification | 384 URLs with indexing enabled, 0 private account pages |
| `npm run qa:live` | **NOT RUN** — no deployment was performed |

No valid test was deleted or weakened to obtain a green result.

---

## 6. Documentation set

- `docs/FIWFH_WORK_OVERVIEW_AND_FINAL_REPORT.md` — this consolidated report.
- `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md` — detailed final audit
  with per-feature status labels and exact QA results.
- `docs/OWNER_SETUP_GUIDE.md` — the single ordered checklist for later external
  actions; nothing to do now.
- `docs/USER_DATA_SETUP.md` — storage adapters, Firestore flag, delivery seam,
  community validation and career notes.
- `AGENTS.md`, `PROJECT_STATUS.md`, `docs/AI_CONTEXT.md`,
  `docs/PHASES_1_5_report.md`, `docs/PHASES_1_5_FINAL_COMPLETION_REPORT.md` and
  `FIWFH_FINAL_IMPLEMENTATION_REPORT.md` were updated so all status statements
  agree; stale counts and "no Firebase project" claims were removed or marked
  historical.

---

## 7. Owner action checklist (for later, in order)

1. **Google sign-in** — already configured and owner-tested; no action.
2. **Optional cross-device storage** — create Firestore for `fiwfh-e4486`,
   publish `firestore.rules`, set `PUBLIC_FIREBASE_USE_FIRESTORE=true`, redeploy,
   verify on two devices.
3. **Optional alert delivery** — choose a provider and genuine job feed,
   implement `NotificationProvider`, wire `deliverNotification()`; never fake a
   job or a delivery.
4. **Community** — create real channels, set three invite URLs and
   `lastCheckedAt` in `src/data/community.ts`, run `npm test`.
5. **Release** — review the diff, deploy through your own Vercel flow, run
   `qa:live`, walk the signed-in journey once with your Google account.

---

## 8. Known limitations

- The authenticated half of the journey and real cloud sync are **NOT VERIFIED**
  without owner setup and a real Google account.
- Firestore rules have static assertions but no emulator run (tooling absent).
- Career Readiness currently covers only Baker / Germany-Baker evidence.
- Browser-local data is lost if site data is cleared and never auto-migrates.
- Real-device, screen-reader and CSP `'unsafe-inline'` limitations stand.
- The four deferred salary records and re-verification of all 68 job sources
  remain deferred to the owner's future plan.

---

## 9. Confirmation of non-actions

No commit, push, Vercel deployment, environment-variable change, Firebase
Console change, Firestore database creation, rules publication, paid service,
automated collection, job edit, `lastVerifiedAt` change, salary-gate change or
fabricated user/job/notification was performed. The production site was left
exactly as the owner last deployed it.
