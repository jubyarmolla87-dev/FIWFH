# FIWFH — Phases 1–5 Final Completion Report

**Date:** 20 November 2026 (first completion pass; QA figures below are historical)
**Superseded by:** `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md` for the
current code and measured numbers. This document is kept as the audit record of
the earlier pass.
**Baseline:** working tree at Git HEAD `ee75607`; all pre-existing uncommitted work was preserved.
**Commit / push / deploy / env change performed by this work:** NONE.

---

## 1. Initial audit findings

The repository was inspected read-only before any edit: `AGENTS.md`,
`PROJECT_STATUS.md`, `FIWFH_FINAL_IMPLEMENTATION_REPORT.md`,
`docs/PHASES_1_5_report.md`, `docs/USER_DATA_SETUP.md`, the Firebase/Profile
implementation, all five account features, their tests and QA scripts. Status
was taken from the current code, not from earlier reports.

| Area | Status found at audit | Diagnosis |
|---|---|---|
| Google sign-in / logout | NEEDS VERIFICATION (code sound; owner says live-tested) | Preserved unchanged |
| Auth state, signed-in/out UI | PARTIALLY COMPLETE | Signed-out badge showed "Checking…" after state resolved |
| Display-name editing, validation, bilingual errors | COMPLETE | No change needed |
| Saved Jobs / Favorites buttons and pages | COMPLETE | Save failures had no error state |
| Dashboard, empty/loading/signed-out states | PARTIALLY COMPLETE | Signed-out visitors saw "Checking your account…" forever; panels were blank without JS |
| Per-user isolation (`user-store.ts`) | COMPLETE | UID override and normalization already correct |
| `firestore.rules` | COMPLETE (not published) | Correct user scoping; owner must publish |
| Alert preferences / history | PARTIALLY COMPLETE | Only "use" of duplicate prevention was a fake no-op with a `'sample'` id; no enabled/disabled status |
| Community (3 channels, rules, safety, moderation) | COMPLETE | URLs correctly `null` |
| Career Readiness | COMPLETE | Evidence-only, no score or eligibility label |
| Documentation | NEEDS VERIFICATION | `PROJECT_STATUS.md` had stale counts and "no Firebase project" claims; Profile UI said implemented features were "planned, not built" |
| QA coverage | NEEDS VERIFICATION | No automated signed-out account-journey check existed |

Stale documentation was treated as a defect: the audit corrected it rather than
carrying it forward.

## 2. Work completed in each phase

**Phase 1 — Firebase / Profile.** Google-only auth was preserved. Fixed the
signed-out badge to show the bilingual "Signed out" label instead of "Checking
your sign-in status…". Replaced the "Everything below is planned, not built"
section with an honest "Available now" list (linking to the real account pages)
and a separate "Still planned" list (application history, deadline reminders).
Public config remains gated behind all four `PUBLIC_FIREBASE_*` values via
`AccountBootstrap.astro`; no private credential was added.

**Phase 2 — Saved Jobs / Favorites / Dashboard.** Kept the separate per-UID
lists. Added try/catch around saves: a failure now shows an error toast instead
of an unhandled rejection, and a button is disabled while saving. Toasts auto-
dismiss. Signed-out visitors now get a real sign-in prompt with disabled private
controls, and the server-rendered HTML carries honest "sign in to view" text in
every panel.

**Phase 3 — Job Alerts.** Removed the fake `'sample'` duplicate check and
replaced it with `recordNotificationOnce()`, a real, unit-tested append function
that refuses duplicates and caps history at 200. Added visible enabled/disabled
and "delivery not connected" states, plus error handling on save.

**Phase 4 — Community.** Verified all three sections, rules, scam guidance and
moderation copy in both languages. No URL was added; no Join button is rendered.

**Phase 5 — Career Readiness.** Verified the evidence-first comparison: verified
and corroborated claims show source links; missing or unverified facts show
explicit unknown/not-verified states; no score, no eligibility, visa or
sponsorship claim. Added server-rendered "save your information first" state.

**Cross-feature.** Added `scripts/qa-account-journey.mjs` (84 real-browser checks)
covering the signed-out half of the journey in English and Bengali. It creates
no fake user and reports no fake success. The signed-in half requires the
owner's real Google account and is listed for manual verification below.

## 3. Files created or modified

Created: `src/lib/user-store.ts`, `src/lib/account-session.ts`,
`src/lib/career-readiness.ts`, `src/scripts/job-actions.ts`,
`src/scripts/account-pages.ts`, `src/components/AccountBootstrap.astro`,
`src/components/AccountPageShell.astro`, `src/views/Dashboard.astro`,
`src/views/SavedJobs.astro`, `src/views/Favorites.astro`, `src/views/Alerts.astro`,
`src/views/CareerReadiness.astro`, `firestore.rules`,
`tests/user-features.test.mjs`, `scripts/qa-account-journey.mjs`,
`docs/USER_DATA_SETUP.md`, `docs/PHASES_1_5_report.md`, this report.

Modified: `src/views/Profile.astro`, `src/views/JobDetail.astro`,
`src/views/JobsIndex.astro`, `src/components/JobCard.astro`,
`src/views/Community.astro`, `src/data/community.ts`, `src/i18n/ui.ts`,
`src/lib/auth-client.ts`, `src/lib/firebase-config.ts`, `src/layouts/MainLayout.astro`,
`src/pages/[...path].astro`, `src/styles/global.css`, `astro.config.mjs`,
`package.json`, `.env.example`, `tests/auth.test.mjs`,
`tests/user-features.test.mjs`, `AGENTS.md`, `PROJECT_STATUS.md`,
`FIWFH_FINAL_IMPLEMENTATION_REPORT.md`, `docs/screenshots/*` (regenerated).

No job record, `lastVerifiedAt` value, salary gate or review window was touched.

## 4. Security and privacy findings

- **UID isolation:** every read/write goes through `userStore().load/save(uid)`
  with a real Firebase UID. `normalizeUserRecord()` always overwrites `uid`
  from the authenticated value; a tampered localStorage entry cannot address
  another user's key.
- **Cached UID:** `fiwfh_account_uid` only triggers SDK verification; it is never
  an access grant. Signed-out visitors cannot load or save records.
- **Firestore rules (not published):** `/users/{userId}` allows read/delete and
  validated create/update only when `request.auth.uid == userId`; all other
  paths are denied. No database was created and the rules were not deployed.
- **Configuration:** only public Web App identifiers are emitted, and only when
  all four values exist. No service-account key, admin credential or private
  secret exists in `src/` or the repository.
- **CSP/COOP:** still compatible with the Google popup flow; CSP still contains
  `'unsafe-inline'`, so the site must not be described as security-certified.
- **Routing/noindex:** all five account routes and `/profile/` are `noindex,
  nofollow`. With indexing enabled the sitemap held 384 URLs and zero private
  pages.
- **Accessibility:** form labels, `aria-pressed`, `role="status"`/`"alert"`,
  focus-visible styles, disabled states and responsive/dark tokens were checked
  by 190 visual renders and 84 journey checks. Physical devices and screen
  readers remain untested.

## 5. Tests executed and exact results

| Command | Result |
|---|---|
| `npm test` | **130 / 130 passing** |
| `npm run check` | **125 files, 0 errors, 0 warnings, 0 hints** |
| `npm run build` | **397 pages**, completed |
| `npm run check:links` | **397 HTML files, 93,931 internal links, 0 problems** |
| `npm run qa:apply` | **333 / 333** (66 public real jobs, 0 demo records) |
| `npm run qa:interaction` | **70 / 70** |
| `npm run qa:account` (new) | **84 / 84** signed-out journey checks |
| `npm run qa:visual` | **190 renders, 0 problems** |
| `npm run qa:cross` | **66 renders + 33 homepage checks** in Chromium, Firefox and WebKit, 0 problems |
| Indexing-enabled build | **384 sitemap URLs, 0 private account pages** |
| `npm run qa:live` | NOT RUN — no deployment was performed |

No test was deleted or weakened to obtain a pass. `tests/auth.test.mjs`'s
config assertion was redirected to `AccountBootstrap.astro` when config emission
moved there, and was strengthened to require `FIREBASE_CONFIGURED && FIREBASE_CONFIG`.

## 6. Features that work locally

- Google sign-in and logout (owner-verified in production; local code is newer).
- Display-name editing with bilingual validation, saving, success and error states.
- Correct signed-in, signed-out and unconfigured states; no endless loading.
- Save/Unsave and Favorite/Unfavorite on cards and detail pages; Saved Jobs,
  Favorites and Dashboard with real job records and honest empty/expired states.
- Per-user isolation with browser-local storage, keyed by Firebase UID.
- Alert preferences, visible enabled/disabled/unavailable states, notification
  history structure and tested duplicate prevention.
- Community page with three honest unconfigured channels, rules, safety and
  moderation content in both languages.
- Career Readiness evidence comparison with sources, unknown/not-verified states
  and a non-guarantee notice.
- All QA above, including the signed-out account journey in both languages.

## 7. Features that require Firestore activation

- Cross-device saved jobs, favorites, preferences, career inputs and alert
  preferences. Until the owner creates the database, publishes
  `firestore.rules` and sets `PUBLIC_FIREBASE_USE_FIRESTORE=true`, data stays in
  the current browser only. No cloud persistence is claimed.

## 8. Features that require external notification delivery

- Any actual new-job or deadline message. Preferences and a duplicate-safe
  history function exist; a provider, a real new-job source and (if chosen)
  scheduled delivery must be configured by the owner. Automated collection,
  publishing and expiry remain out of scope.

## 9. Features that require genuine Community links

- The WhatsApp channel, Telegram channel and Telegram discussion group Join
  buttons. All URLs are `null`; the page says "Coming soon" and shows no button.
  Only `wa.me`, `chat.whatsapp.com` and `t.me` invites are accepted by tests.

## 10. Owner-action checklist (concise)

1. **Persistence (optional):** create Firestore for `fiwfh-e4486`, publish
   `firestore.rules`, set `PUBLIC_FIREBASE_USE_FIRESTORE=true`, redeploy, verify
   on two devices.
2. **Alerts (optional):** connect a delivery provider and a genuine new-job
   source; do not claim alerts are being received before then.
3. **Community:** create the real channels/groups and add genuine invite URLs to
   `src/data/community.ts`, then run `npm test`.
4. **Release:** review the diff and deploy via your own Vercel flow. No assistant
   commit, push or deploy has been performed.
5. **Manual signed-in journey** (needs your Google account, after deploying this
   code): sign in → edit display name → open a job → Save → Favorite → Dashboard
   → configure alerts → open Community → save Career Readiness information and
   review the report → sign out → reload and confirm no private data is visible.

## 11. Remaining bugs or limitations

- No known failing check at the time of this report.
- The authenticated half of the journey cannot be automated without real
  credentials; it is listed for manual verification above.
- Career Readiness is limited to Baker / Germany-Baker evidence; other
  occupations honestly report "no verified information".
- Browser-local storage is cleared if the user clears site data; cross-device
  sync requires item 1.
- Real devices, screen readers and the CSP `'unsafe-inline'` trade-off remain
  standing limitations (see `docs/TECHNICAL_LIMITATIONS.md`).
- The four deferred salary records and the 68-source re-verification remain
  deferred to the owner's future plan.
- `qa:live` was not run because nothing was deployed in this batch.

## 12. Confirmation of non-actions

No commit, push, Vercel deployment, Vercel environment-variable change,
Firebase production change, Firestore database creation, rules publication,
paid-service connection, automated collection run, job edit, or fabricated
user/notification/community data was performed by this implementation batch.
The production site was left as the owner last deployed it.
