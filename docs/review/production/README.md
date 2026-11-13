# Production verification captures — FIWFH 1.7.0

Captured **2026-11-13** from the live production deployment
`https://fiwfh.vercel.app` with Playwright/Chromium, after PR #2 (`0a3b293`) was
merged into `main` as `9e27a87` and Vercel finished the production build. Every
file is a real render of the deployed site, not a mock-up or a local build.

| File | What it shows | Viewport |
|---|---|---|
| `01-production-home-desktop.png` | Homepage, mixed (default) mode, full page | 1440 px |
| `02-production-home-mobile-bengali.png` | Homepage, Bengali, full page | 390 px |
| `03-production-home-desktop-dark.png` | Homepage, dark theme, full page | 1440 px |
| `04-production-guide-english.png` | `/en/guides/04-scam-signs/` — the translated English body | 1440 px |
| `05-production-jobs-germany.png` | `/jobs/?country=germany` — filter chip, one DEMO card | 1440 px |
| `06-production-404.png` | A missing URL — the rebuilt 404 page | 1440 px |

What these captures confirm on the live site:

- **Indexable production build.** The `<meta name="robots">` value is
  `index, follow, max-image-preview:large`, `/sitemap-index.xml` returns 200 with
  243 URLs and `/robots.txt` advertises it. The preview bar is absent.
- **Preview protection still works.** The same commit deployed as a preview would
  build with `VERCEL_ENV=preview`, which yields `noindex, nofollow`, no sitemap
  and the preview bar. DEMO job pages stay `noindex` in production on purpose.
- **English guides are real translations.** `/en/guides/04-scam-signs/` renders
  the English body with an English table of contents, English sources and no
  Bengali article text; the Bengali route keeps the Bengali body.
- **Filters and chips work.** `/jobs/?country=germany` shows the removable
  `দেশ: জার্মানি` chip, `Results: 1` and exactly one card — which is still marked
  DEMO and offers only "View details", never an Apply link.
- **Brand assets resolve.** `/brand/fiwfh-mark.svg`, `/favicon-32.png` and
  `/site.webmanifest` all return 200 with the expected content types.

Capture notes (they change nothing on the site):

- Lazy images are switched to `eager` and the document is scrolled before the
  shot, because a full-page screenshot does not itself trigger lazy loading.
- The sticky header is made `position: static` for the capture only; otherwise
  Chromium paints it at the current scroll offset in the middle of the image.
- Dark mode uses the site's own stored preference key (`fiwfh_theme`), i.e. the
  same path a visitor takes with the toggle.

The capture script was a temporary file and has been deleted; these PNGs are the
artefact. To re-capture, drive Playwright against the same routes with those
three rules.
