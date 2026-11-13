# Technical limitations

What this static site can and cannot do. Written down so nobody promises a
feature that the architecture cannot deliver.

## By design: not possible

| Limitation | Why | Workaround if ever needed |
|---|---|---|
| User accounts / login | No backend, no database | Would require a real backend + auth provider |
| Saved jobs synced across devices | No storage server | Browser `localStorage` only (not implemented) |
| CV upload / storage | Deliberate policy decision + no storage | None — never add |
| Live job search API | Static output | Rebuild on content change (current model) |
| Employer self-service posting | No auth, no moderation queue | Would need a backend + moderation |
| Payments / sponsored checkout | No backend, and out of scope for v1 | Featured listings can be added manually as content |
| Real-time chat | No server | Email / Telegram link |
| AI assistant | Deliberate removal (hallucination + cost) | Human reply by email |
| Automatic job discovery | Deliberate removal (accuracy + legal risk) | Manual research + human approval |
| Password-protected pages | Static hosting | Cloudflare Access (paid/free tier limits) |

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

## Testing gaps

- **Visual testing is Chromium-only.** `npm run qa:visual` renders 156 pages
  (8 widths × 3 languages, light and dark), and `npm run qa:interaction` clicks
  through the theme toggle and the header language menu, but real phones, Safari,
  Firefox and screen readers have not been tested.
- Manual checklist: `docs/PREVIEW_TESTING_BN.md`.
- **Guide articles exist only in Bengali.** The English guide pages show a
  notice and the Bengali article. This is a content gap, not a translation
  engine.
- Lighthouse scores have not been measured here. Run Lighthouse against
  `npm run preview` before claiming any performance number.
- **Nothing has been tested on the deployed URL** — the site is not live yet.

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
