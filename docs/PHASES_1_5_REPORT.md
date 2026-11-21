# FIWFH Master Plan — Phases 1–5 implementation report

**Date:** 20 November 2026 (final completion pass)
**Baseline:** working tree at `ee75607`; all pre-existing uncommitted work preserved
**Deployment performed by this work:** NONE — no commit, push, env change or deploy.
**Current report:** `docs/PHASES_1_5_PRE_OWNER_ACTION_COMPLETION_REPORT.md`.
The QA figures below are from the earlier pass and are superseded by that report.

---

## 1. Status by phase (honest labels)

| Phase | Status | What is still owner-dependent |
|---|---|---|
| 1 — Firebase / Profile | COMPLETE locally; owner-verified sign-in/logout in production | New local code is not deployed |
| 2 — Saved Jobs & Favorites | COMPLETE locally | Cross-device sync (Firestore flag + rules) |
| 3 — Job Alerts | PARTIALLY COMPLETE — preferences and duplicate-safe history structure done | Real delivery provider and a genuine new-job source |
| 4 — Community | COMPLETE locally, intentionally unconfigured | Genuine invite URLs |
| 5 — Career Readiness | COMPLETE locally, limited to verified registry data | More occupation/country evidence to widen coverage |

## 2. Security and privacy model

- `src/lib/user-store.ts` is the sole data layer. `LocalUserStore` is active by
  default; `FirestoreUserStore` is only constructed when
  `PUBLIC_FIREBASE_USE_FIRESTORE=true`. A real Firebase UID is mandatory; a
  cached UID never grants access and stored JSON cannot override the UID.
- `firestore.rules` (NOT published) scopes a user to `/users/{their own uid}` and
  denies every other path.
- All five account routes are `noindex`, excluded from the sitemap (verified with
  indexing enabled: 384 URLs, 0 private pages).
- No service-account key, admin credential or secret was added. Google remains
  the only provider; public config is emitted only when all four values exist.

## 3. Owner-action checklist — external setup only

1. **Cross-device sync (optional):** create Firestore for `fiwfh-e4486`, publish
   `firestore.rules`, set `PUBLIC_FIREBASE_USE_FIRESTORE=true`, redeploy, verify
   on two devices.
2. **Alerts delivery (optional):** connect an email/push provider and a real
   new-job source. Nothing is sent today.
3. **Community links:** create the real channels and put genuine `wa.me`,
   `chat.whatsapp.com` or `t.me` invites in `src/data/community.ts`.
4. **Release:** review the diff and deploy through your own Vercel flow. No
   assistant commit, push or deploy has been performed.

## 4. Verification (all green, final run)

- `npm test` — **130 / 130** passing.
- `npm run check` — **125 files, 0 errors, 0 warnings, 0 hints**.
- `npm run build` — **397 pages** in both languages.
- `npm run check:links` — **397 HTML files, 93,931 internal links, 0 problems**.
- `npm run qa:apply` — **333 / 333** (66 public real jobs, 0 demo records).
- `npm run qa:interaction` — **70 / 70**.
- `npm run qa:account` — **84 / 84** signed-out journey checks, no fake user.
- `npm run qa:visual` — **190 renders, 0 problems**.
- `npm run qa:cross` — **66 renders + 33 homepage checks** in Chromium, Firefox
  and WebKit, 0 problems.
- Sitemap with `PUBLIC_INDEXING_ENABLED=true` — **384 URLs, 0 private pages**.
- `npm run qa:live` — not run; no deploy was performed by this work.

## 5. Explicitly NOT done

- No commit, push, deployment, production env change, Firebase/Vercel change.
- No automated job collection, publishing, expiry or bulk re-verification.
- No fabricated jobs, accounts, notifications, community links, eligibility or
  visa guarantees.
- The four deferred salary records and the 68-source re-verification remain
  deferred to the owner's future plan.
