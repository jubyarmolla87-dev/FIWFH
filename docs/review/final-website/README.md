# Final visual review — FIWFH 1.7.0

Captured **2026-11-13** from the local dev build (`http://localhost:4321`) with
Playwright/Chromium, branch `redesign/corporate-ui`. Nothing here is a mock-up:
each file is a real render of the built site.

| File | What it shows | Viewport |
|---|---|---|
| `00-contact-sheet.png` | All nine captures in one labelled sheet (page tops) | — |
| `01-home-mobile-bengali.png` | Homepage, Bengali, full page | 390 px |
| `02-home-mobile-english.png` | Homepage, English, full page | 390 px |
| `03-home-desktop-mixed.png` | Homepage, mixed (default) mode, full page | 1440 px |
| `04-home-desktop-dark.png` | Homepage, dark theme, full page | 1440 px |
| `05-destination-germany.png` | `/countries/germany/`, full page | 1440 px |
| `06-jobs-listing.png` | `/jobs/` directory with filters, full page | 1440 px |
| `07-job-detail.png` | A DEMO job detail page (DEMO banner, no Apply button) | 1440 px |
| `08-guide-scam-signs.png` | `/guides/04-scam-signs/`, full page | 1440 px |
| `09-logo-branding-preview.png` | Mark at 64/48/38/32/16 px, light + dark lockups, app icon | — |

Notes for the reviewer:

- The four homepage captures are **full page**, so every section is visible in the
  file (destinations, regions, sectors, latest jobs, six-step process, trust,
  languages, guides, CTA, footer). The contact sheet caps each page at its top
  520 px so the sheet stays readable.
- The mobile shots are the same page at 390 px — no separate mobile build.
- `07-job-detail.png` is a DEMO record on purpose: it is the only kind of listing
  the site currently has, and it shows the DEMO banner and the absence of an Apply
  button.
- Dark mode was captured by setting the site's own stored theme preference
  (`fiwfh_theme`), i.e. the same path a visitor takes with the toggle.
- The generator script was a temporary file and has been deleted; these PNGs are
  the artefact. To re-capture, drive Playwright with the same routes and the same
  three rules: full page, `fiwfh_theme` pre-set, and wait for every rendered image.
