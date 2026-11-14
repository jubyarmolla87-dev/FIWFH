# Technical limitations

What this static site can and cannot do. Written down so nobody promises a
feature that the architecture cannot deliver.

## By design: not possible

| Limitation | Why | Workaround if ever needed |
|---|---|---|
| Server-side authorisation | No backend; auth is client-side only | Would require a real backend that verifies the Firebase ID token |
| Saved jobs synced across devices | No storage server | Browser `localStorage` only (not implemented) |
| CV upload / storage | Deliberate policy decision + no storage | None — never add |
| Live job search API | Static output | Rebuild on content change (current model) |
| Employer self-service posting | No moderation queue | Would need a backend + moderation |
| Payments / sponsored checkout | No backend, and out of scope for v1 | Featured listings can be added manually as content |
| Real-time chat | No server | Email / Telegram link |
| AI assistant | Deliberate removal (hallucination + cost) | Human reply by email |
| Automatic job discovery | Deliberate removal (accuracy + legal risk) | Manual research + human approval |
| Password-protected pages | Static hosting; Google is the only provider | Cloudflare Access (paid/free tier limits) |

Google sign-in (`/profile/`, v2.0.0) is Firebase Authentication on the client. It
proves *who is looking at their own page*; it does not protect anything. If a
future feature needs private data, verify the Firebase ID token on a server
before returning that data — hiding a control in the browser is not security.

## Constraints that matter in practice

1. **Every job needs a rebuild.** Adding content means `git push` (or the daily
   deploy hook). A new job is not live until the build finishes.
2. **Expiry is build-time.** A deadline that passes between two builds is still
   listed until the next rebuild. The daily rebuild bounds this to ~24 hours.
3. **Search is client-side.** Fine up to a few thousand listings. Beyond that,
   the HTML payload becomes the bottleneck and a build-time search index would be
   needed.
4. **No server-side form handling.** Contact and report go through a third-party
   form or email. There is no spam filtering beyond the provider's.
5. **Preview is not private.** `noindex` stops search engines, not people. Anyone
   with the URL can open the preview site.
6. **Google Jobs eligibility is not guaranteed.** `JobPosting` structured data is
   emitted only for complete, real, eligible jobs — but indexing and rich results
   are always Google's decision.
7. **Bengali font rendering depends on the device.** The site uses a system font
   stack (Nirmala UI on Windows, Noto Sans Bengali on Android). No font is
   downloaded, which keeps the site fast but means glyph quality varies slightly
   by OS.
8. **No offline mode.** No service worker is installed.
9. **Visa and work-route rules are a static snapshot.** A route page records what
   the official portal said on its `lastCheckedAt` date. There is no feed from any
   immigration authority and no automatic change detection, so a rule can go stale
   between two reviews. The page always links the official source and says so.

## Testing gaps

- **Visual testing is Chromium-first.** `npm run qa:visual` renders 190 page
  combinations (19 page types at 10 widths from 360 to 1920 px × 2 languages,
  light and dark), and `npm run qa:interaction` runs 64 click-level checks
  (theme toggle, header language menu, country/sector/verified/salary filters,
  clear-all, header and navigation). `npm run qa:cross` repeats 66 of those
  renders in Firefox and WebKit and adds 33 homepage checks (hero image,
  feature cards, destination row, phone strip, search form, language label,
  dark mode, country filter). Real phones and screen readers have still not
  been tested.
- Manual checklist: `docs/PREVIEW_TESTING_BN.md`.
- **Guide translations are complete but manual.** All 11 guides have an English
  body in `src/content/guides-en/`. A guide without a translation falls back to the
  Bengali article with a notice, and the index shows a "Bengali only" badge for it.
  There is no translation engine and none is planned.
- Lighthouse scores have not been measured here. Run Lighthouse against
  `npm run preview` before claiming any performance number.
- `npm run qa:live` audits the deployed URL (32 checks) and must be re-run after
  every deploy; a green local build does not prove a correct deployment.
- **Google sign-in has no automated end-to-end test.** An OAuth round trip cannot
  be scripted without a real Google account and a real Firebase project, so the
  flow is covered by source-level guards (`tests/auth.test.mjs`) and by two manual
  build inspections. The owner must run the eight-step check in
  `docs/AUTH_SETUP.md` §7 before the feature is called working.

## v3.1.0-specific limitations

- **The hero still shows one traveller, not two.** The reference asks for two
  adults. Image generation was attempted again in this phase and failed — the
  image account has no credits (`Insufficient credits`) — and no licensed
  two-traveller photograph was obtained, so the owner-supplied AI composite is
  kept. Its alt text and caption say it is an illustration, and no claim is made
  that it matches the reference exactly.
- **The hero is an AI illustration, not a photograph of real people.** The
  caption reads "Illustration: AI-generated — not a specific person or
  employer." in both languages; keep that caption if the file is ever replaced.
- **50 of 61 countries still have no photograph.** All seven regions have their
  own CC0 image, and the eleven promoted countries have their own photographs,
  but a further 50 country pages fall back to the globe panel. Wikimedia Commons
  was probed again for CC0 city photographs in this phase; the usable hits were
  sparse, and the well-composed alternatives were CC BY-SA, which would need an
  on-page credit the card design does not carry. No image was borrowed from
  another country and no URL was invented. The final report records this gap.
- **The homepage destination row scrolls horizontally below 1180px.** That is
  the responsive pattern the brief allows; the QA overflow check therefore
  exempts elements inside a deliberate scroll container while still failing any
  document that grows wider than the viewport.
- **The header was audited, not restructured.** The two-row header (utility row
  + navy navigation) already matched the reference's structure, and the eight
  destinations, dropdowns, order and hierarchy are locked by tests. Only the
  hero, feature cards and destination row were redesigned in this release.
- **Firebase, community links and job data are untouched.** See the deferred
  list in `docs/reports/FIWFH-final-production-report.md` §D.

## v3.0.0-specific limitations

- **Nine work routes exist in five countries; 56 countries have none.** Japan
  (SSW, TITP), Germany (Ausbildung, Skilled Worker, FSJ, BFD), South Korea (EPS),
  Canada (TFWP) and the United Kingdom (Skilled Worker) were written from official
  portals opened on 2026-11-14. Every other country page renders a "work routes not
  verified yet" panel and names no visa. The Gulf destinations — the largest share
  of this audience — are in that group, so their route layer is the highest-value
  next research task.
- **Route copy avoids volatile numbers.** Salary thresholds, fees and processing
  times change without notice, so a route describes the *kind* of requirement and
  links the official portal for the current figure. Age rules appear only where
  the official source states one. Each route carries a `lastCheckedAt` date; treat
  a route older than a few months as due for re-checking.
- **Only three vacancies are mapped to a route.** They are the three real Canada
  Job Bank postings, on `canada-tfwp`. The Japan, Germany, Korea and UK route pages
  therefore show their eligibility, permit, steps and sources but an honest "no
  verified vacancy is open" panel. Demo fixtures are unmapped by design and the
  schema rejects a demo record on a route.
- **Category pages exist only where a job exists.** Three Canada categories
  (`food-service`, `construction`, `hospitality`) have a page; every other
  category appears as an anchored section on its route page. An empty category
  page is never generated.
- **The work-route research is desk research, not a legal opinion.** Statements
  were written from the official pages cited on each route page; no immigration
  lawyer or embassy reviewed them, and the site tells users to confirm on the
  official source before applying.
- **Two countries gained a photograph; 50 still have none.** Ottawa (Salwa
  Farwaneh Dameh) and the Bridge of Sighs, Oxford (Michael D Beckwith) are CC0 and
  stored locally. Nothing was borrowed from another country.
- **The hero still shows one traveller.** No image was generated or obtained for
  3.0.0; the owner-supplied composite is kept and documented as the remaining
  visual gap against the reference.
- **Firebase is untouched by 3.0.0.** `Profile.astro`, `auth-client.ts` and
  `firebase-config.ts` were not modified; the unconfigured state remains honest.

## v2.0.0-specific limitations

- **All seven regions have a photograph, but only 11 of 61 countries do.** The
  other 50 country pages render the fallback panel. Filling them needs a
  licence-clear source per country or an owner-supplied asset; borrowing another
  country's picture or inventing a URL was rejected.
- **The hero photograph still shows one traveller.** Image generation was
  unavailable, so the owner-supplied AI composite is kept; the caption and alt
  text call it an illustration.
- **Google sign-in is implemented, not production-tested.** See the testing gap
  above and `docs/AUTH_SETUP.md`.
- **The CSP now allows more origins than before** — the Firebase auth endpoints,
  `apis.google.com`, `www.gstatic.com`, `accounts.google.com` (frame) and
  `*.googleusercontent.com` (avatar). That is the minimum the popup flow needs,
  and it is still a permissive policy: `'unsafe-inline'` remains, so do not
  describe the site as security-certified.
- **The header keeps one "My profile" entry.** The owner's structure lock forbids
  adding a nav item or an account menu, so the header shows no signed-in state;
  the Google name lives on `/profile/` only.

## v1.8.0-specific limitations

- ~~**Four of the seven regions have no photograph.**~~ Fixed in 2.0.0: all seven
  regions now have their own CC0 photograph. `regionPhoto()` still returns
  `undefined` for a region added without an asset, so the navy globe panel remains
  the honest fallback.
- **Community has no WhatsApp or Telegram link yet.** `src/data/community.ts`
  holds `null` URLs and the cards say "Coming Soon". No link will be invented.
- ~~**There are no accounts.**~~ Changed in 2.0.0: `/profile/` now has a real
  Google sign-in through Firebase. It still has no saved jobs and no form that
  stores data.
- **The CSP still allows `'unsafe-inline'`.** Astro's inlined theme script and
  styles require it today. Do not describe the site as security-certified or as
  having a strict CSP.
- **`/profile/` is deliberately excluded from the sitemap** while `/community/` is
  indexed. Changing either one requires editing the sitemap filter in
  `astro.config.mjs` and the assertions in `tests/` and `scripts/qa-live.mjs`.

## Dependency advisories (`npm audit`, 2026-11-11)

`npm audit` reports 5 advisories. All of them are in **build-time** packages; the
published output is static HTML, CSS, images and a little vanilla JS, so none of
these are reachable at runtime:

| Package | Severity | Advisory | Reachable here? |
|---|---|---|---|
| `astro` | critical | XSS via `define:vars` | **No** — `define:vars` is never used (verified: 0 occurrences) |
| `sharp` | high | libvips CVEs | No — a declared devDependency, used only by `scripts/fetch-images.mjs` and `scripts/generate-og.mjs` on trusted downloads |
| `zod` | high | memory exhaustion on oversized input | No — validates our own content at build time |
| `zod-to-ts` | high | via `zod` | No — build-time types only |
| `esbuild` | low | dev-server file read (Windows) | No — `npm run dev` only, not the built site |

The only offered fix is **Astro 7**, a major upgrade. Do that deliberately in its
own branch and re-run the whole suite (`check`, `test`, `build`, `check:links`,
`qa-visual`) afterwards; do not run `npm audit fix --force` on the redesign
branch.

One related hardening is already in place: `JobPosting` JSON-LD escapes `<` as
`\u003c`, so a `</script>` inside a title cannot end the block early.

## Legal / editorial constraints (not technical, but binding)

- We do not publish Level C records, drafts, or unverified application links.
- We never invent salaries, government fees, or official procedures.
- We never charge job seekers, and we are not a recruitment agency.
- Official source URLs in `src/data/sources.ts` are marked
  `urlConfirmed: false` until a human opens and confirms each one. All three
  (BMET, BOESL, RAIMS) were opened and confirmed on 2026-11-13; the RAIMS entry
  moved to `raims.oep.gov.bd/agencies`, because the old `raims.bmet.gov.bd`
  host no longer answers and the new address is the one BMET's own homepage
  links to.
