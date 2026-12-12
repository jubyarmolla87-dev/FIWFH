# Google Analytics 4 — FIWFH

**Status:** repository integration complete; not deployed by this work.
**Property / Measurement ID:** `G-MH19HFP8FF`. This is a public identifier, not a secret.

## 1. What was integrated

- The official **Google tag (`gtag.js`)** from
  `https://www.googletagmanager.com/gtag/js?id=G-MH19HFP8FF`.
- A single component `src/components/Analytics.astro`, included once in
  `src/layouts/MainLayout.astro` `<head>`, so every rendered page gets exactly
  one tag. No other GA4 tag or gtag snippet exists in the repository.
- The default `gtag('config', …)` sends **one `page_view` per full page load**.
  FIWFH is a static Astro site with no client-side router, so there is no SPA
  navigation hook and no duplicate `page_view` path. No manual `page_view` is
  sent.
- English and Bengali routes are both covered because the shared layout is used
  by both languages.

## 2. Where it does NOT load

- Preview/local builds (`IS_PREVIEW`), matching the existing Cloudflare beacon
  policy, so test traffic does not enter the production property.
- Private account pages: `profile`, `dashboard`, `saved-jobs`, `favorites`,
  `preferences`, `alerts`, `career-readiness` (and their `/bn/` equivalents).
  This keeps authentication state, UIDs, profile details and form inputs out of
  analytics. Public 404 pages are measured.

## 3. Privacy defaults

The config sets:

```js
storage: 'none',
allow_google_signals: false,
allow_ad_personalization_signals: false
```

No email, name, Firebase UID, account field, form value or user property is
sent. No custom events, conversions, audiences or advertising features were
added. The privacy policy (`src/data/pages.ts`) discloses GA4 and no longer
claims that no third-party tracking scripts exist.

**Consent requirement:** GA4 may require prior consent under GDPR/ePrivacy and
similar laws, depending on where visitors are located. This integration uses
cookieless storage and disables advertising signals, but it still transmits
usage events to Google. A lawful, properly worded consent mechanism is the
owner's decision; **no consent banner was added**, because a misleading or
non-functional banner would be worse than none. Report this to legal/privacy
review before relying on the data for decisions.

## 4. Existing analytics coexistence

An optional Cloudflare Web Analytics beacon exists
(`PUBLIC_CF_ANALYTICS_TOKEN`) and is empty by default. It was **kept**, not
removed: it is cookieless traffic measurement and does not duplicate GA4 tag
injection. Both can coexist; the owner may disable either via configuration.

## 5. CSP

`vercel.json` (production host) and `public/_headers` (Cloudflare alternative)
now allow the GA4 script and collection origins:

- `script-src`: `https://www.googletagmanager.com`
- `connect-src`: `https://www.googletagmanager.com`, `https://www.google-analytics.com`,
  `https://*.google-analytics.com`, `https://analytics.google.com`
- `img-src`: the Google Analytics hosts

The CSP still contains `'unsafe-inline'`; this is a documented existing
trade-off, not a security certification.

## 6. Verification already performed locally

- `npm run build` with `PUBLIC_SITE_STAGE=launch` (so analytics is enabled).
- `npm run qa:analytics` — **40 / 40** checks: one gtag script and one config on
  8 public pages (EN + BN, including 404), zero tags on 8 private account pages.
- One request to `www.google-analytics.com` was observed in a headless browser
  with network access.

That confirms tag deployment and a collection request from a **local launch
build**. It does **not** prove production Realtime reporting.

## 7. Exact owner steps for production verification

1. Review and deploy this code (deployment is not performed by this work).
   `PUBLIC_GA4_MEASUREMENT_ID` is optional: the repository default is already
   `G-MH19HFP8FF`. No new Vercel variable is required.
2. Open `https://fiwfhly.cv/` and `/bn/` in a browser with the Network
   panel open; confirm one request to
   `https://www.googletagmanager.com/gtag/js?id=G-MH19HFP8FF` and a request to
   `www.google-analytics.com` (or a regional endpoint).
3. Confirm no GA4 request on `/profile/`, `/dashboard/`, `/saved-jobs/` etc.
   while signed in.
4. In GA4 Admin → Data Streams → web stream (created for `fiwfh.vercel.app`; renamed properties keep the same stream — events from `fiwfhly.cv` land in the same property), use
   **DebugView** or **Realtime** to confirm incoming `page_view` events. Realtime
   may take minutes; absence of an event at first is not proof of failure.
5. Check for duplicate `page_view` counts: one page load should produce one
   `page_view`.
6. Decide the consent/privacy question above with the responsible reviewer.

Do not claim conversion tracking or campaign attribution is configured — it is not.
