# FIWFH — Phases 1–5 Pre-Owner-Action Completion Report

**Date:** 20 November 2026
**Baseline:** working tree at Git HEAD `ee75607`; all pre-existing uncommitted work preserved.
**Commit / push / deploy / production change:** NONE by this work.
**Purpose:** every safe repository-side task for Phases 1–5 is finished. The owner
can perform the external setup later without returning for ordinary code fixes.

Status labels used below: **IMPLEMENTED AND TESTED**, **IMPLEMENTED BUT EXTERNAL
ACTIVATION REQUIRED**, **PARTIALLY IMPLEMENTED**, **NOT IMPLEMENTED**, **NOT
VERIFIED**.

---

## 1. Remaining gaps found

A read-only audit of the previous completion report and the actual code found:

| Gap | Diagnosis | Resolution |
|---|---|---|
| `load()` silently returned `null` for corrupt JSON | Recoverable data was effectively discarded | Warning + one-time backup under `fiwfh_user_<uid>_corrupt` |
| A failed local write had no typed error | Callers could mistake it for success | Typed `UserDataError`, previous value preserved |
| UID validation absent | A crafted UID could form an unsafe key/path | Strict `isValidUid()` in code and rules |
| Firestore rules had no structure/ID validation | Only list sizes were checked | `keys().hasOnly`, UID regex, `allow list: if false` |
| Alert duplicate prevention was only a pure helper | No provider seam, retries, status or preference matching | New `src/lib/notifications.ts` with full offline seams |
| Community config had no validation | A bad future URL could ship | `validateCommunityChannels()` + `communityJoinUrl()` |
| Career analysis results were not visibly labelled | Status lived only in a `data-status` attribute | Visible verified/unknown/not-verified text; input validation |
| `refresh()` could reject unhandled | Unhandled promise on a read failure | Wrapped, with an honest toast |
| No emulator tooling | No firebase-tools/Java installed; adding them is out of scope | Static rule assertions instead; documented |

## 2. Repository-side work completed

- **Storage:** hardened normalization, UID validation, typed errors, corrupt-data
  backup, quota/write failure handling, per-UID key isolation, list caps and
  client-side Firestore-shape validation. No automatic migration.
- **Firestore:** strict ownership, reserved-ID rejection, collection-list denial,
  allowed-field validation in `firestore.rules`. Adapter only loads when flagged.
- **Alerts:** provider-independent payload, UID-scoped idempotency keys,
  preference matching (country / occupation / category), bounded retries,
  delivery-status tracking, no-provider/disabled/duplicate/failed states, and a
  safe append-only history helper.
- **Community:** validation of hosts, ids and bilingual copy; safe join-URL
  helper; no placeholder or broken Join buttons.
- **Career Readiness:** required target occupation, 4000-character input cap,
  visible evidence states and non-guarantee notice.
- **QA:** added 15 tests (145 total) and extended the real-browser account
  journey from 84 to 106 checks; verified both storage-flag paths offline.

## 3. Files created or modified

Created: `src/lib/notifications.ts`, `tests/notifications.test.mjs`,
`docs/OWNER_SETUP_GUIDE.md`, this report.

Modified: `src/lib/user-store.ts`, `src/lib/account-session.ts`,
`src/lib/career-readiness.ts`, `src/scripts/job-actions.ts`,
`src/scripts/account-pages.ts`, `src/data/community.ts`,
`src/views/Community.astro`, `src/views/Alerts.astro`,
`src/views/CareerReadiness.astro`, `src/i18n/ui.ts`,
`src/components/AccountBootstrap.astro`, `firestore.rules`,
`scripts/qa-account-journey.mjs`, `tests/user-features.test.mjs`,
`AGENTS.md`, `PROJECT_STATUS.md`, `AI_CONTEXT.md`,
`docs/USER_DATA_SETUP.md`, `docs/PHASES_1_5_report.md`,
`docs/PHASES_1_5_FINAL_COMPLETION_REPORT.md`,
`FIWFH_FINAL_IMPLEMENTATION_REPORT.md`, `docs/screenshots/*`.

No job record, `lastVerifiedAt`, salary gate, review window or production
configuration was modified.

## 4. Saved Jobs and Favorites storage behavior

**IMPLEMENTED AND TESTED** (browser-local path). Two separate lists per UID,
deduplicated and capped at 500 entries each; buttons stay in sync; signed-out
clicks ask for sign-in; failures show an error toast; corrupt data blocks writes
instead of being overwritten. **IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED**
for cross-device sync. No claim of cloud synchronization is made anywhere.

## 5. Firestore readiness and security findings

**IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED.** `firestore.rules` allows only
`get`/`delete`/validated `create`/`update` on `/users/{uid}` when
`request.auth.uid == userId`, rejects collection listing and every other path,
and checks document IDs and allowed fields. Client validation mirrors it. No
database exists, rules are unpublished, and the flag is off in the default
build. The flag-on/offline build produced `data-firestore="true"` and still
passed all 106 account checks. Emulator rules tests: **NOT IMPLEMENTED** (no
firebase-tools or Java; not added). No credentials were added.

## 6. Job Alert delivery readiness

**IMPLEMENTED AND TESTED** as an offline seam: provider interface, payload,
idempotency, preferences, retries, status and history append. **NOT IMPLEMENTED**
as actual delivery: no provider, feed, credential or paid service exists. The UI
says delivery is not connected; no fake notification is generated or shown as
delivered.

## 7. Community readiness

**IMPLEMENTED AND TESTED** for presentation, validation and safe links in both
languages. Join buttons are **IMPLEMENTED BUT EXTERNAL ACTIVATION REQUIRED**:
all three URLs are `null`, and adding a genuine invite is a one-line data change
plus `npm test`. No invented invite or placeholder URL exists.

## 8. Career Readiness verification

**IMPLEMENTED AND TESTED** for the verified registry: all requested input types,
source-linked evidence, verified/unknown/not-verified states, missing-input
handling, validation and non-guarantee notice. No score, eligibility, visa,
sponsorship or licensing claim is produced. Wider occupation coverage is **NOT
IMPLEMENTED** because no evidence exists for it.

## 9. Cross-feature integration results

The automated signed-out journey covers sign-in surface → profile → jobs → Save
→ alerts → Community → Career Readiness → job detail in both languages (106
checks). It verifies navigation, disabled controls, honest empty/error states,
no exposed config, no fake success, safe external links and no private storage
keys in public HTML. The signed-in journey (Google account, data round-trip after
sign-out/sign-in, both storage modes with a real backend) is **NOT VERIFIED**
locally: no real credentials, database or provider may be created here. The
manual steps are in `docs/OWNER_SETUP_GUIDE.md`.

## 10. Exact QA results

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
| Flag-on offline build | `data-firestore="true"`; **106 / 106** account checks pass; default build restored |
| Indexing-enabled build (earlier this release) | **384 sitemap URLs, 0 private account pages** |
| `npm run qa:live` | **NOT RUN** — no deployment was performed |

No valid test was removed or weakened.

## 11. Known limitations

- The authenticated half of the journey and real cloud sync are **NOT VERIFIED**
  without owner setup and a real Google account.
- Firestore rules have static assertions but no emulator run (**NOT IMPLEMENTED**
  tooling).
- Career Readiness covers only Baker / Germany-Baker evidence.
- Browser-local data is lost if site data is cleared and never auto-migrates.
- Real devices, screen readers and the CSP `'unsafe-inline'` trade-off remain
  standing limitations.
- The four deferred salary records and the 68-source re-verification remain
  deferred.

## 12. Owner-action checklist (later, in this order)

1. **Google sign-in:** already configured and owner-tested — no action.
2. **Optional Firestore:** create DB → publish `firestore.rules` → set
   `PUBLIC_FIREBASE_USE_FIRESTORE=true` → redeploy → verify two devices.
3. **Optional alerts:** choose provider/feed → implement `NotificationProvider`
   → wire `deliverNotification()` → never fake a job or delivery.
4. **Community:** create real channels → set three invite URLs and
   `lastCheckedAt` in `src/data/community.ts` → `npm test`.
5. **Release:** review diff → deploy through your own Vercel flow → `qa:live` →
   walk the signed-in journey once.

Full detail: `docs/OWNER_SETUP_GUIDE.md` and `docs/USER_DATA_SETUP.md`.

## 13. Confirmation

No commit, push, Vercel deployment, environment-variable change, Firebase
Console change, Firestore database creation, rules publication, paid service,
automated collection, job edit or fabricated user/job/notification data was
performed. The production site was left exactly as the owner last deployed it.
