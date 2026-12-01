# FIWFH — QA & Verification Report

**Updated:** 2026-12-01 · **Last audited HEAD:** `10a1e1e` (docs-only commits after this audit do not change the verified state)

| Check | Result | Note |
|---|---|---|
| `npm test` | PASS 236/236 | Includes evidence, guides, i18n, SEO, community, budget-artifact, governance-doc and account tests. 9 of the 236 live in the untracked collector suite; the committed repository runs 227 (`CLEAN_CLONE_VERIFICATION.md`: 216 vs 225 at `b365003`, 219 vs 228 at `b561a59`, 223 vs 232 at `c8b79e5`, 224 vs 233 at the Batch 16 commit, 226 vs 235 at `10a1e1e`, 227 vs 236 at `ed9bef5`) |
| `npm run check` | PASS 148 files, 0 errors / 0 warnings / 0 hints | |
| `npm run build` | PASS 321 pages | Date-based job and occupation gates preserved |
| `check:links` | PASS 321 HTML files, 75,954 internal links | |
| `qa:a11y` | PASS 0 findings | Per-route accessibility + SEO over all 321 pages; see `PHASE5_ACCESSIBILITY_AUDIT.md` |
| `qa:budget` | PASS 7/7 static limits | `PERFORMANCE_BUDGET.md`; total 38.33 MB, median HTML 92.4 KB, JS 0.91 MB. Live LCP/CLS/INP not measured |
| `qa:welcome` | PASS 49/49 | Verified with placeholder Firebase config (Batch 09 build) |
| `qa:interaction` | PASS 80/80 | Theme, language drawer, nav, hero search, job filters, guide-search checks |
| `qa:account` | PASS 256/256 | Signed-out account journey, no fake user (Batch 09 build) |
| `qa:visual` | PASS 190 renders, 0 problems | 19 page types × viewports × languages × themes |
| `qa:cross` | PASS 66 renders + 33 homepage checks, 0 problems | Chromium, Firefox, WebKit (Batch 09 build) |
| `qa:live` | PASS 34/34 | Production `https://fiwfh.vercel.app` after the Batch 10 deploy and again after the Batch 11 push (`530fdd0`) |

## Live content state
- 28 verified jobs live today; remaining records EXPIRED or NEEDS_REVIEW and intentionally hidden. The Batch 09 figure of 29 dropped by one when `chile-sap-specialist-glencore` reached its `2026-11-30` deadline; production `/jobs/` already reports 28 and the local build agrees.
- Page count fell 323 → 321 for the same reason (one job's EN + BN detail pages). A clean build of the pre-Batch-10 HEAD on 2026-12-01 also produces 321, so no code change caused it.
- Sitemap 308 URLs at the Batch 09 launch audit; `/profile/` and `/dashboard/` excluded; all EN/BN public routes 200.
- JobPosting JSON-LD present with correct canonical; `directApply` honest (application goes to the original source).

## Community link audit (2026-12-01)
- 4 owner-supplied links re-opened read-only: Telegram channel, Telegram discussion group, WhatsApp channel, WhatsApp community — all HTTP 200 with FIWFH identity in the title.
- Link validation now requires an invite-shaped path per host; `whatsapp.com` must be `/channel/<id>`.
- Moderation wording: no claim that FIWFH reads every third-party message. **B-08 resolved (Option A, 2026-12-01): the community is explicitly unmoderated** — the EN and BN sentence now says FIWFH does not moderate the groups, `/report/` stays the single route, and the seven §6 conditions still gate any future "actively moderated" wording. See `COMMUNITY_MODERATION_OWNER_REVIEW.md`.

## Real Android verification (2026-11-29, G26 / Android 13 / Chrome)
- Google sign-in: **VERIFIED** — `SIGNED IN`, identity visible, refresh persists.
- Drawer signed-in state: **VERIFIED** — "My Profile". Dashboard navigation: **VERIFIED**.
- Firestore remote/cross-device: **WAITING_FOR_USER** — single authenticated session only; code-level UID isolation verified by 34/34 account tests.

## Caveat
Zero-job states are intentional safety states, not defects. QA scripts report SKIP rather than crash and never weaken the publication gates. No real owner account was touched in code-level work.

No screen-reader (NVDA/VoiceOver/TalkBack) or forced-colors pass has been run, and no Lighthouse/CrUX field data exists. `qa:budget` enforces static weight only. Do not describe the site as accessibility- or security-certified.
