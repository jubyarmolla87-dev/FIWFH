# FIWFH — QA & Verification Report

**Updated:** 2026-12-01 · **Last audited HEAD:** `84944a3` (docs-only commits after this audit do not change the verified state)

| Check | Result | Note |
|---|---|---|
| `npm test` | PASS 209/209 | Includes evidence, guides, i18n, SEO and account tests |
| `npm run check` | PASS 146 files, 0 errors / 0 warnings / 0 hints | |
| `npm run build` | PASS 323 pages | Date-based job and occupation gates preserved |
| `check:links` | PASS 323 HTML files, 76,466 internal links | |
| `qa:a11y` | PASS 0 findings | Per-route accessibility + SEO over all 323 pages; see `PHASE5_ACCESSIBILITY_AUDIT.md` |
| `qa:welcome` | PASS 49/49 | Verified with placeholder Firebase config |
| `qa:interaction` | PASS 80/80 | Theme, language drawer, nav, hero search, job filters, guide-search checks |
| `qa:account` | PASS 256/256 | Signed-out account journey, no fake user |
| `qa:visual` | PASS 190 renders, 0 problems | 19 page types × viewports × languages × themes |
| `qa:cross` | PASS 66 renders + 33 homepage checks, 0 problems | Chromium, Firefox, WebKit (local preview) |
| `qa:live` | PASS 34/34 | Production `https://fiwfh.vercel.app` after Batch 09 release |

## Live content state
- 29 verified jobs live; remaining records EXPIRED or NEEDS_REVIEW and intentionally hidden.
- Sitemap 308 URLs; `/profile/` and `/dashboard/` excluded; all EN/BN public routes 200.
- JobPosting JSON-LD present with correct canonical; `directApply` honest (application goes to the original source).

## Real Android verification (2026-11-29, G26 / Android 13 / Chrome)
- Google sign-in: **VERIFIED** — `SIGNED IN`, identity visible, refresh persists.
- Drawer signed-in state: **VERIFIED** — "My Profile". Dashboard navigation: **VERIFIED**.
- Firestore remote/cross-device: **WAITING_FOR_USER** — single authenticated session only; code-level UID isolation verified by 34/34 account tests.

## Caveat
Zero-job states are intentional safety states, not defects. QA scripts report SKIP rather than crash and never weaken the publication gates. No real owner account was touched in code-level work.
