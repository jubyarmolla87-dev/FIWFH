# FIWFH — Performance Budget

**Date:** 2026-12-01
**Measured HEAD:** `68cc6f1` (321 pages). Batch 11 (`52f6897`) adds this gate and
the docs only — it does not change `src/`, so the measurements below still hold.
**Status:** budget set; enforced by `npm run qa:budget`
**Not claimed:** Core Web Vitals compliance, Lighthouse score, or "fast" as a
certification. This is a page-weight budget.

The baseline measurements are in `PHASE5_ACCESSIBILITY_AUDIT.md`
("Performance snapshot"). This document turns them into limits and says what is
*not* covered.

## 1. Baseline (2026-12-01, preview build)

| Metric | Baseline |
|---|---|
| Total `dist/` | 38.57 MB across 550 files |
| HTML | 323 files, 29.34 MB, median 93.0 KB, max 206.8 KB, home 146 KB |
| JavaScript | 12 files, 0.91 MB (largest: 677.5 KB lazy Firebase chunk) |
| CSS | 3 files, 0.12 MB |
| Images | 163 files, 8.09 MB (PNG 4.85 MB, WebP 3.24 MB) |
| Fonts | 5 files, 0.04 MB |
| Largest single file | `brand/fiwfh-logo-full.png` 1120.1 KB |
| Live cold load `/` (1280 px) | 46 requests, ~0.8–1.0 MB decoded, DCL ~5.6 s, load ~5.8 s |

The live timings depend on the audit machine and the CDN edge. They are a
sample, not a lab measurement, and there is no live-metric gate.

## 2. Budget (enforced on the build output)

| Metric | Budget | Why this number |
|---|---|---|
| Total `dist/` | ≤ 45 MB | ~17% headroom over 38.57 MB; allows new photos and guides without hiding real growth |
| Median HTML page | ≤ 110 KB | 93 KB baseline + ~18%; the 46-language drawer is already in every page |
| Largest HTML page | ≤ 250 KB | 207 KB baseline + ~20% |
| Total JavaScript | ≤ 1.2 MB | 0.91 MB + ~30%; one more small script is fine, a second SDK is not |
| Total CSS | ≤ 200 KB | 0.12 MB + ~66%; CSS is cheap, this catches runaway duplication |
| Total images | ≤ 12 MB | 8.09 MB + ~48%; images are the only asset class expected to grow |
| Largest single file | ≤ 1.5 MB | 1.12 MB brand PNG + headroom |

`npm run qa:budget` reads `dist/`, prints baseline vs budget vs measured for each
row, and **exits 1** when a limit is exceeded. It never edits the build and never
uses the network.

```powershell
npm run build
npm run qa:budget
```

Raising a limit is allowed, but it must be a deliberate commit: change the number
in `scripts/performance-budget.mjs`, add the new baseline row here with a reason,
and say what grew.

## 3. What the budget does not cover

- **No LCP / CLS / INP / TBT measurement.** Those need a real browser profile and
  a stable network, and would be flaky as a gate.
- **No per-route weight split.** The median and maximum are the guardrail; a
  single heavy route below the max is not flagged.
- **No compression or CDN behaviour.** Budget is on the uncompressed build; Vercel
  compresses at the edge.
- **No third-party cost.** GA4's `gtag.js` (~157 KB) is not in `dist/`; it is
  recorded here, not budgeted.
- **No mobile-network profile.** 3G/4G throttling was not measured.

## 4. Known honest gaps (measured elsewhere, not hidden here)

| Gap | State |
|---|---|
| Forced-colors / high-contrast mode | **NOT TESTED** — no forced-colors render was produced |
| Real screen-reader pass (NVDA / VoiceOver / TalkBack) | **NOT TESTED** — only DOM-level checks in `qa:a11y` |
| Real devices other than the Android G26 used for sign-in | partially tested (Chromium/Firefox/WebKit renders via `qa:cross`, not physical devices) |
| Lighthouse / field data (CrUX) | **NOT MEASURED** |

Consequence: do not describe the site as "accessible certified", "WCAG
compliant", or "screen-reader tested". The accurate claim is: automated
per-route accessibility and SEO checks pass, keyboard-only interaction was
verified in Chromium, and forced-colors plus real assistive-technology passes
remain outstanding.

## 5. Current result (a measurement, not a certification)

At HEAD `68cc6f1` every row is inside its budget: total 38.33 MB, median HTML
92.4 KB, max 203.2 KB, JS 0.91 MB, CSS 0.12 MB, images 8.14 MB, largest file
1.09 MB (`brand/fiwfh-logo-full.png`). One job's EN+BN detail pages expired on
2026-12-01, which is why this build is 321 pages rather than the 323 used for the
original baseline; the budget values were kept, not lowered, to avoid chasing a
date-driven page-count change.
