# FIWFH v1.8.0 — চূড়ান্ত রিলিজ রিপোর্ট

**তারিখ:** 2026-11-14
**ব্র্যাঞ্চ:** `release/v1.8.0` → `main`
**PR:** #4 · **merge commit:** `3e11f3b`
**বেস কমিট:** `00e0462` · **ব্যাকআপ:** `backup/pre-1.8.0`
**লাইভ সাইট:** https://fiwfh.vercel.app

---

## ১. এক নজরে

| বিষয় | ফলাফল |
|---|---|
| গন্তব্য দেশ | **61** (আগে 37, সবগুলো অক্ষত) |
| অঞ্চল | **7** (আগে 3) |
| কাজের ভাষা | **46** (আগে 37) |
| গাইড | **11** (বাংলা + ইংরেজি, দুটোই) |
| চাকরির তালিকা | **15** — 3 সত্যিকারের যাচাইকৃত + 12 স্পষ্টভাবে DEMO লেবেলযুক্ত |
| বিল্ড করা পেজ | **382** (আগে 280) |
| Unit test | **68 / 68** (আগে 62) |
| Sitemap URL | **342** |
| `astro check` | 0 error, 0 warning, 0 hint |

---

## ২. যা যা ডেলিভার হয়েছে

### ২.১ নতুন ব্র্যান্ড ও লোগো

- `public/brand/fiwfh-mark.svg` পুরোপুরি নতুন করে আঁকা: গাঢ় নেভি টাইল, সাদা গ্লোব, আর তার ভেতর থেকে উঠে যাওয়া কমলা তির (globe + orange arrow + navy)।
- `npm run brand` দিয়ে favicon, `favicon-32.png`, `apple-touch-icon.png`, 192/512 px PNG এবং `site.webmanifest` — সব একই SVG থেকে তৈরি, তাই কোনোদিন আলাদা হয়ে যেতে পারে না।
- `npm run og` দিয়ে 1200×630 সোশ্যাল কার্ড নতুন প্যালেটে তৈরি।
- `theme-color` এখন দুই থিমেই `#0B1B33`।
- পুরোনো গ্রেডিয়েন্ট ব্যাজ (v1.4.0) বাদ; owner-supplied PNG override আগের মতোই কাজ করে।

### ২.২ নতুন হোমপেজ

নেভি hero (inline globe/arrow illustration), তার উপর overlap করা search card যেটা সত্যিকারের `GET` ফর্ম দিয়ে `/jobs/`-এ যায়, তারপর:

1. derived stats (61 / 7 / 16 / 11)
2. ছয়টি quick action
3. 3×3 destination grid
4. সাতটি region কার্ড
5. জনপ্রিয় পেশা
6. সর্বশেষ চাকরি (আসল চাকরি আগে, DEMO পিছনে)
7. যাচাইয়ের তিন স্তর (A / B / C)
8. যোগ্যতা (eligibility) প্যানেল + প্রক্রিয়া প্যানেল
9. জনপ্রিয় ভাষা
10. গাইড
11. বিশ্বাস ও নিরাপত্তা + প্রতারণার সতর্কতা
12. Community ব্যান্ড
13. My Profile ব্যান্ড
14. শেষ CTA
15. ফুটার

পেজের প্রতিটি সংখ্যা registry বা content collection থেকে আসে — কোনো marketing সংখ্যা নেই।

### ২.৩ হেডার ও নেভিগেশন

- **≥1280px:** এক সারিতে 10টি লিংক, কোনো dropdown নেই।
- **1024–1279px:** ৬টি প্রধান লিংক + keyboard-accessible **"More"** disclosure।
- **<1024px:** মোবাইল প্যানেল, সব লিংক।
- **Search:** হেডারে বাটন → native `<dialog>` → `q`, `country`, `sector` সহ GET ফর্ম → `/jobs/`। ফলে URL শেয়ারযোগ্য থাকে। Escape, backdrop ও close — তিনভাবেই বন্ধ হয়।
- **My Profile** একটি action বাটন (nav item নয়), যাতে 1180px container-এ সারি ভেঙে না যায়।
- 1280–1440px-এ overflow ঠিক করা হয়েছে (nav-এর natural width রাখা, 1400px-এর নিচে brand strapline লুকানো)।

### ২.৪ স্থায়ী Community ও My Profile

- **`/community/`** — WhatsApp ও Telegram কার্ড, দুটোই "শীঘ্রই আসছে", **কোনো Join বাটন নেই**, কোনো বানানো লিংক নেই। `src/data/community.ts`-এ দুই channel-এর URL `null`; `tests/community.test.mjs` শুধু `wa.me`, `chat.whatsapp.com`, `t.me` ছাড়া অন্য host প্রত্যাখ্যান করে (shortened link বা typo ঢুকতে পারবে না)।
- **`/profile/`** — স্পষ্ট লেখা আছে কোনো account/login নেই, কোনো তথ্য সংগ্রহ হয় না; ভবিষ্যতে কী আসবে তা তারিখ ছাড়া লেখা। পেজটি `noindex` এবং sitemap থেকে বাদ।
- দুটোই হেডার, ফুটার, হোমপেজ ও sitemap-এ স্থায়ীভাবে আছে — ভবিষ্যতে সরানো হবে না।

### ২.৫ ৭ অঞ্চল, ৬১ দেশ

| অঞ্চল | দেশ |
|---|---|
| Middle East | 6 |
| Europe | 31 |
| Asia | 15 |
| North America | 2 |
| Oceania | 2 |
| Africa | 3 |
| Latin America | 2 |
| **মোট** | **61** |

নতুন ২৪ দেশ: United Kingdom, Spain, Portugal, Slovakia, Slovenia, Malta, Luxembourg, Iceland, Estonia, Bulgaria, Cyprus, Canada, United States, Brunei, Hong Kong, Taiwan, Kazakhstan, Australia, New Zealand, Mauritius, Seychelles, South Africa, Chile, Panama.

- প্রতিটি দেশের বাংলা/ইংরেজি নাম, কাজের ভাষা, search alias এবং অন্তত দুই বাক্যের বর্ণনা আছে — শুধু সংখ্যা বাড়ানোর জন্য কোনো খালি entry নেই (একটি test এটা পাহারা দেয়)।
- 24টি public-domain flag PNG (`flagcdn.com/w160`), লাইসেন্স ledger: `docs/IMAGE_ASSET_SOURCES.md`।
- চারটি নতুন অঞ্চলের লাইসেন্স-ক্লিন ছবি নেই, তাই `regionPhoto()` এখন `Photo | undefined` ফেরায় এবং কার্ডে নেভি globe প্যানেল দেখায় — অন্যের অঞ্চলের ছবি ধার করা হয় না। এই ফাঁকটি test-এ pin করা।

### ২.৬ ৯ নতুন ভাষা

`pt, sk, sl, mt, lb, is, et, bg, kk` — বাংলা নামসহ, মোট **46**। সবগুলো হেডার language drawer থেকে পৌঁছানো যায়।

### ২.৭ চাকরির স্কিমা: eligibility ও qualification

- `eligibility`: `explicitly-open` | `unclear` | `restricted` (default `unclear`)
- `qualificationLevel`: `none` | `secondary` | `vocational` | `degree` (optional)
- `superRefine` বাধ্যতামূলক করে: `explicitly-open` বললে `eligibilityEvidence` লাগবে, আর যেকোনো qualification level বললে `qualificationEvidence` লাগবে — অর্থাৎ সোর্সের বাক্য ছাড়া দাবি করা যায় না।
- Job detail পেজে "কে আবেদন করতে পারবেন" ও "শিক্ষাগত স্তর" আলাদা row, নিচে সোর্সের হুবহু উদ্ধৃতি।

### ২.৮ প্রথম ৩টি সত্যিকারের যাচাইকৃত চাকরি

Canada Job Bank, 2026-11-14-এ লাইভ দেখা হয়েছে:

| Job Bank # | নিয়োগকর্তা | পদ | শহর | বেতন | ঘণ্টা | পদসংখ্যা | শেষ তারিখ |
|---|---|---|---|---|---|---|---|
| 50717092 | Bliss Gourmet Baked Goods Inc | Baker | Winnipeg, MB | CAD 18.00 | 30–40 | 1 | 2026-11-26 |
| 50723029 | JMK Constructions | Construction labourer | Edmonton, AB | CAD 28.00 | 35 | 5 | 2026-11-27 |
| 50723030 | Bourbon St Grill | Restaurant manager | Burnaby, BC | CAD 37.00 | 30–40 | 1 | 2026-11-27 |

তিনটিতেই সোর্সে হুবহু লেখা আছে:

> "The employer accepts applications from: Canadian citizens and permanent or
> temporary residents of Canada; other candidates, with or without a valid
> Canadian work permit."

কোনোটিতেই sponsorship, থাকার ব্যবস্থা বা টিকিটের প্রস্তাব নেই — রেকর্ডে ঠিক সেটাই লেখা, বেশি কিছু নয়।

### ২.৯ বাতিল করা বিজ্ঞপ্তি

| Job Bank # | কারণ |
|---|---|
| 50723032 (ECE level 3) | "Who can apply" খোলা, কিন্তু পোস্টিংটি একটি **licensed third-party**-এর, নিয়োগকর্তার নিজের নয় |
| 50273641, 50024360, 50609936, 50402614 | "Do not apply if you are not authorized to work in Canada" — restricted |
| 50723033, 50723034, 50723031, 50723028 | একই restricted ভাষা |

বিস্তারিত: `docs/job-research/2026-11-14-canada-jobbank.md`।

### ২.১০ নতুন ফিল্টার

- **Qualification level** (none / secondary / vocational / degree)
- **Verified only** — DEMO রেকর্ড বাদ দেয়, শুধু আসল যাচাইকৃত তালিকা দেখায়

### ২.১১ গাইড ১১

"কানাডার Job Bank বিজ্ঞপ্তি পড়ার নিয়ম" / "How to read a Canada Job Bank posting" — বাংলা ও ইংরেজি দুটোই, নিজের generated illustration সহ। বিষয়: "who can apply" ব্লক, employer-specific vs open work permit, LMIA, Direct Apply ও ফি।

---

## ৩. QA ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `npm test` | **68 / 68** pass |
| `npm run check` | 0 error, 0 warning, 0 hint (76 files) |
| `npm run build` | **382 pages** |
| `npm run qa:visual` | **237 renders**, 0 problem (16 page type, light+dark, 8 width, 3 ভাষা) |
| `npm run qa:interaction` | **42 / 42** check pass |
| `npm run qa:cross` | **54 renders** — Chromium, Firefox, WebKit — 0 problem |
| `npm run check:links` | 382 file, **73,748** internal link, 0 problem |
| `npm run qa:live` | **28 / 28** check pass (লাইভ সাইট, নিচের সেকশন) |
| `npm run verify:sources` | 3 / 3 সোর্স HTTP 200, review window-এর ভিতরে |

### এই সাইকেলে ধরা পড়া ও ঠিক করা বাগ

1. **Header overflow (1280–1440px)** — nav flex shrink হয়ে লিংক বাটনের উপর উঠে যাচ্ছিল। nav-কে `flex: 0 0 auto`, 1400px-এর নিচে brand strapline লুকানো, profile-কে action বাটন — ঠিক হয়েছে।
2. **Hero gutter** — `padding: 64px 0` container-এর horizontal padding শূন্য করে দিচ্ছিল; এখন `padding-block` + `padding-inline: var(--gutter)`।
3. **Eligibility badge overflow (360px)** — `.badge`-এর `white-space: nowrap` পুরো বাক্য এক লাইনে রাখছিল, পেজ 69px ডানে বেড়ে যাচ্ছিল। `.badge-wrap` যোগ করা হয়েছে।
4. **Guide card-এ ভুল "Bengali only" ব্যাজ** — ১১টি গাইডেরই ইংরেজি body আছে, তবু কার্ডে "Bengali only" লেখা থাকত। এখন ব্যাজ শুধু তখনই দেখায় যখন সত্যিই অনুবাদ নেই; guides index-এর ভাষা chip-ও এখন গণনা করে ("Bengali and English")।
5. **গাইড ১১-এর illustration ফাইল ছিল না** — `scripts/make-guide-art.mjs`-এ যোগ করে regenerate করা হয়েছে, এবং "প্রতিটি published গাইডের ছবি disk-এ আছে" — এই test যোগ করা হয়েছে।

---

## ৪. লাইভ যাচাই (https://fiwfh.vercel.app)

`npm run qa:live` — **28 / 28** check pass। এর মধ্যে আছে:

- সব পরীক্ষিত URL **HTTP 200**: `/`, `/en/`, `/bn/`, `/jobs/`, তিনটি Canada job, `/community/`, `/profile/`, `/regions/north-america/`, `/countries/canada/`, `/guides/11-canada-jobbank/`, `/en/guides/11-canada-jobbank/`।
- `robots`: index পেজে `index, follow, max-image-preview:large`; `/profile/`-এ `noindex, nofollow`।
- canonical প্রতিটি পেজে নিজের URL; প্রতি পেজে 3টি `hreflang` alternate।
- preview bar **নেই** (production build `launch` stage-এ)।
- Sitemap: **342 URL**, `/profile/` **নেই**, `/community/` আছে, Canada job ও `regions/north-america` আছে।
- `/jobs/`-এ **15 card: 3 real + 12 demo** (`data-demo` attribute দিয়ে যাচাই করা)।
- আসল job পেজে eligibility row, সোর্সের উদ্ধৃতি, `JobPosting` structured data ও Job Bank apply link আছে; DEMO job পেজে `JobPosting` নেই এবং `noindex`।
- Security header: CSP, HSTS (`max-age=63072000; includeSubDomains`), `nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`।
- ছবি: নতুন 24টি flag PNG, গাইড ১১-এর SVG, OG card, favicon, manifest, 512px mark — সব 200, কোনো broken image নেই।
- production স্ক্রিনশট: `docs/review/v1.8.0/production-*.png`।

---

## ৫. সীমাবদ্ধতা (সৎভাবে)

1. **CSP-তে এখনো `'unsafe-inline'` আছে।** Astro-র inline script ও inline `style` attribute-এর কারণে nonce/hash build step ছাড়া সরানো যায় না। তাই এই রিলিজকে "hardened CSP" বা "security certified" বলা যাবে না।
2. **52টি দেশ ও 4টি অঞ্চলের ছবি নেই।** ইচ্ছাকৃতভাবে অন্যের ছবি ধার করা হয়নি; কার্ডে নেভি প্যানেল দেখায়।
3. **Community channel এখনো নেই।** পেজ আছে, লিংক নেই — এটাই সত্যি অবস্থা।
4. **Account/login নেই।** Profile পেজ শুধু ভবিষ্যতের পরিকল্পনা ব্যাখ্যা করে; কোনো তথ্য সংগ্রহ করে না।
5. **3টি চাকরিই কানাডার, এবং কোনোটিতেই sponsorship নেই।** বিজ্ঞপ্তি খোলা থাকা মানে ভিসা নয় — গাইডে ও job পেজে এটা স্পষ্ট লেখা।
6. **`npm audit`-এ 5টি build-time advisory** (Astro-র bundled zod, esbuild, sharp/libvips)। ব্রাউজারে কিছুই যায় না; ঠিক করতে major upgrade লাগবে — আলাদা কাজ।
7. **`redesign/corporate-ui` ব্র্যাঞ্চ রাখা হয়েছে** (মুছে ফেলা হয়নি), আর `release/v1.8.0`-ও remote-এ আছে।

---

## ৬. কমিট ও ফাইল

```
3e11f3b  Merge pull request #4 (release/v1.8.0 → main)
a70fd90  chore: stop tracking the owner's local chat dump
cf8c79b  feat(jobs): 3 verified Canada jobs, guide 11, v1.8.0 QA pass
18c53af  feat(brand): new mark, corporate homepage, Community/Profile
8195006  feat(regions): 7 regions, 24 new countries, 9 languages
00e0462  (base, = backup/pre-1.8.0)
```

প্রধান ফাইল:

- `src/data/regions.ts`, `src/data/countries.ts`, `src/data/languages.ts`, `src/data/community.ts`
- `src/content.config.ts` (derived region enum, eligibility/qualification)
- `src/views/Home.astro`, `Community.astro`, `Profile.astro`, `JobDetail.astro`, `JobsIndex.astro`, `GuidesIndex.astro`
- `src/components/Header.astro`, `JobFilters.astro`, `JobCard.astro`, `Logo.astro`, `Footer.astro`
- `src/styles/global.css` (শুধু additive section 23 + দুটি fix; পুরোনো rule বদলানো হয়নি)
- `src/content/jobs/canada-*.md` (3), `src/content/guides/11-canada-jobbank.md`, `src/content/guides-en/11-canada-jobbank.md`
- `public/brand/*`, `public/favicon*`, `public/apple-touch-icon.png`, `public/site.webmanifest`, `public/og-default.png`, `public/images/flags/*.png` (24), `public/images/guides/11-canada-jobbank.svg`
- `tests/community.test.mjs` (নতুন), `tests/guides.test.mjs`, `tests/countries.test.mjs`, `tests/i18n.test.mjs`
- `docs/job-research/2026-11-14-canada-jobbank.md`, `docs/IMAGE_ASSET_SOURCES.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`

---

## ৭. পরের ধাপ

1. প্রতি ৭ দিনে `npm run verify:sources` — তিনটি কানাডা চাকরির মেয়াদ 2026-11-26/27, `reviewDueAt` 2026-11-21।
2. নতুন অঞ্চলের জন্য লাইসেন্স-ক্লিন ছবি (North America, Oceania, Africa, Latin America)।
3. owner যখন আসল WhatsApp/Telegram লিংক দেবেন — `src/data/community.ts`-এ URL বসিয়ে `npm test` চালালেই যথেষ্ট, পেজ নিজেই Join বাটন দেখাবে।
4. CSP থেকে `'unsafe-inline'` সরানোর জন্য nonce/hash build step — আলাদা, testable কাজ।
