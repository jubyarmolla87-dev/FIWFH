# FIWFH v1.9.0 — চূড়ান্ত রিলিজ রিপোর্ট

**তারিখ:** 2026-11-14
**ব্র্যাঞ্চ:** `release/v1.9.0` → `main`
**PR:** #5 · **merge commit:** `a75c893`
**বেস কমিট:** `9f9fc8f` · **ব্যাকআপ:** `backup/pre-1.9.0`
**লাইভ সাইট:** https://fiwfh.vercel.app

> এই রিপোর্টে যা লেখা আছে তার প্রতিটি সংখ্যা এই রিলিজে সত্যিই চালানো কমান্ডের
> আউটপুট থেকে নেওয়া। ডিপ্লয়ের অবস্থা আলাদা করে নিচে §৭-এ লেখা — অনুমান নয়।

---

## ১. এক নজরে

| বিষয় | ফলাফল |
|---|---|
| ডিফল্ট ভাষা | **ইংরেজি** (`/`) — বাংলা `/bn/` |
| ভাষার মোড | **২টি** (`en`, `bn`) — মিশ্র মোড বাদ |
| বিল্ড করা পেজ | **255** (আগে 382; `/en/*` আর আলাদা পেজ নয়) |
| Unit test | **68 / 68** |
| Interaction check | **51 / 51** (আগে 42) |
| Visual render | **158** — 0 problem |
| Cross-browser | **54 render** — Chromium + Firefox + WebKit — 0 problem |
| Internal link | **57,100** — 0 problem |
| `astro check` | 0 error, 0 warning, 0 hint (76 files) |
| `global.css` | 104,690 → 93,285 অক্ষর |

---

## ২. যা ডেলিভার হয়েছে

### ২.১ নতুন হোমপেজ (রেফারেন্স ডিজাইন অনুযায়ী)

উপর থেকে নিচে:

1. **হিরো** — টিল→নেভি গ্রেডিয়েন্ট (`#073a63 → #087f91 → #12a7a7`), নিচে বাঁকা
   SVG ট্রানজিশন, ডানে ভ্রমণ-ছবি (ল্যান্ডমার্ক, বিমান, ফ্লাইট-পাথ)। শিরোনাম
   "Find Trusted International Jobs, **Career Guides & Visa Information** — All in
   One Place." — মাঝের বাক্যাংশ হলুদে। নিচে ৪টি ট্রাস্ট সূচক: Verified Sources,
   Step-by-Step Guides, Global Opportunities, 100% Free। কোথাও "সব চাকরি
   যাচাইকৃত" দাবি করা হয়নি।
2. **সার্চ কার্ড** — হিরোর উপর ওভারল্যাপ, ইনপুট + আসল `SECTORS` থেকে ক্যাটাগরি
   সিলেক্ট + কমলা Search বাটন। সত্যিকারের `GET` → `/jobs/`। নিচে জনপ্রিয় চিপ:
   Saudi Arabia, UAE, Qatar, Germany, Canada, Construction, Healthcare — প্রতিটি
   আসল দেশ/পেশার পেজে যায়। কোনো বানানো সংখ্যা নেই।
3. **৫টি গ্রেডিয়েন্ট কার্ড** — Find Jobs (পার্পল), Career Guides (সবুজ),
   Visa & Migration (কমলা), Countries (পিংক), Join Community (নীল)। Community
   কার্ড `/community/`-তে যায়; কোনো ভুয়া WhatsApp/Telegram লিংক বা Join বাটন নেই।
4. **স্ট্যাটস স্ট্রিপ (৫)** — "3 Listings from official sources" (ডেমো বাদে),
   "61 Destination countries", "11 Published guides", "16 Job categories", এবং
   "No application fee"। নিচে ছোট নোট: প্রতিটি সংখ্যা সাইটের নিজের রেকর্ড থেকে
   গোনা — promotional দাবি নয়। **কোনো visitor count বা "12,500+"/"50,000+"
   নেই।**
5. **Popular Countries** — ৫টি দেশ (Saudi Arabia, UAE, Qatar, Germany, Japan) +
   See All কার্ড; পতাকা, ছবি, আসল চাকরির সংখ্যা; নিচে অঞ্চল-চিপ। সাবটাইটেলে
   স্পষ্ট: ক্রমটি সম্পাদকীয়, চাহিদার র্যাঙ্কিং নয়।
6. **How It Works** — ৩টি ধাপ: Find Opportunities, Learn & Prepare, Apply
   Directly — নম্বর-বৃত্ত, আইকন, সংযোগ-তির।
7. **নিচের অংশ অপরিবর্তিত ও অক্ষত** — সর্বশেষ চাকরি, কাজের ধরন, গাইড, ভিসা
   রিসোর্স + জনপ্রিয় ভাষা, যাচাইয়ের ৩ স্তর (A/B/C) + ট্রাস্ট আইটেম + প্রতারণার
   সতর্কতা, কমিউনিটি ব্যান্ড, শেষ CTA, ফুটার।

### ২.২ দুই সারির হেডার

- **সাদা ইউটিলিটি সারি:** লোগো + FIWFH + ট্যাগলাইন, গ্লোবাল সার্চ
  ("Search jobs, guides, countries…"), থিম বাটন, ভাষা বাটন, My profile।
  **নোটিফিকেশন বেল নেই** (চাওয়া হয়নি)।
- **নেভি নেভিগেশন বার:** Home, Jobs, Countries, Guides, Visa & Migration,
  Resources, Community, About FIWFH — প্রতিটির আইকন, একটাই active সূচক (সবচেয়ে
  নির্দিষ্ট রুট জেতে), এবং যেখানে একাধিক আসল পেজ আছে সেখানে `<details>` ড্রপডাউন।
  প্যানেলের প্রতিটি এন্ট্রি আসল রুট; গাইডের শিরোনাম content collection থেকে আসে।
  **JavaScript ছাড়াও ড্রপডাউন কাজ করে**; JS শুধু "অন্যগুলো বন্ধ করা", বাইরে
  ক্লিক ও Escape যোগ করে।
- **<1024px:** নেভি বার মোবাইল প্যানেলে পরিণত হয়, প্রতিটি সেকশনের সাব-লিংকসহ।
  কোনো রুট ফোনে হারায় না।

### ২.৩ ইংরেজি ডিফল্ট

- `Lang = 'en' | 'bn'`; `/` = ইংরেজি, `/bn/` = বাংলা। **মিশ্র ("mixed") মোড
  পুরোপুরি বাদ** — ফলে কোনো পেজে দুই ভাষা মেশানো থাকতে পারে না।
- `src/i18n/ui.ts`-এর অভিধান `[mixed, bn, en]` → `[bn, en]` (299 এন্ট্রি,
  এক-বারের স্ক্রিপ্টে রূপান্তর, হাতে নয়)। `t()`, `navLabel()`, `tb()` নতুন
  ইনডেক্সে।
- `x-default` hreflang এখন ইংরেজি URL-এ; `hreflang('bn') = 'bn-BD'`,
  `hreflang('en') = 'en'`।
- RSS ফিড ইংরেজি (`<language>en</language>`, ইংরেজি শিরোনাম/সারাংশ/URL)।
- `/en` ও `/en/*` → `/` ও `/$1` — `vercel.json`-এ **permanent (301) redirect**।
- `check-links.mjs`-এ নতুন **language-leak check**: `/bn/`-এর বাইরের প্রতিটি
  পেজে বাংলা ইন্টারফেস টেক্সট থাকলে ফেল (শুধু গাইড-বডি ও চাকরির মূল সোর্স-টেক্সট
  ছাড়)।

### ২.৪ CSS পুনর্গঠন (overrides নয়)

- `global.css`-এর **section 4** সম্পূর্ণ নতুন দুই-সারির হেডার; responsive হেডার
  ব্লক প্রতিস্থাপিত; ফাইলের শেষাংশ v1.9.0 প্যালেট + শেয়ার্ড `v18-` প্যানেল।
- **মুছে ফেলা হয়েছে:** `.nav-flat`, `.nav-more*`, পুরোনো হোমপেজের সব
  `v18-quick-*` / `v18-dest*` / `v18-stat*` / `v18-hero*` / `v18-cta` নিয়ম।
- হোমপেজের নিজস্ব স্টাইল এখন `src/views/Home.astro`-এর **scoped `<style>`**-এ,
  `hp-` প্রিফিক্সে। specificity যুদ্ধ নেই।
- নতুন টোকেন: `--hp-navy #082B50`, `--hp-navy-700 #103B65`, `--hp-teal #087F91`,
  `--hp-turquoise #12A7A7`, `--hp-orange #FF6B0A`, `--hp-yellow #FFD52A`,
  `--hp-bg #F4F7FB`।

### ২.৫ responsive

৭টি প্রস্থে যাচাই: **360, 375, 390, 414, 768, 1024, 1280, 1440 px** — কোনো
horizontal overflow নেই, কিছু কাটা পড়ে না। যেসব নির্দিষ্ট সমন্বয় করা হয়েছে:

- ≥1024px-এ ডুপ্লিকেট সার্চ আইকন বাটন লুকানো (আসল সার্চ ফিল্ড আছে)।
- 1024–1179px-এ নেভ আইকন লুকিয়ে লেবেল রাখা, যাতে ৮টি আইটেম এক সারিতে বসে।
- ≤980px-এ ছবি উপরে, টেক্সট নিচে; ছবির উচ্চতা 340px-এ সীমিত (নইলে ট্যাবলেটে
  শিরোনাম স্ক্রিনের নিচে চলে যায়)।
- ≤560px-এ সার্চ কার্ড এক কলাম, ফিচার/সেক্টর কার্ড এক কলাম, স্ট্যাটস ২ কলাম।
- ≤559px-এ ভাষা বাটন icon-only — 360px-এ FIWFH wordmark কেটে যায় না।
- বাংলা শিরোনাম বড় হয়ে হিরো ফুলে যেত — `html[lang="bn"]`-এ এক ধাপ ছোট ফন্ট।

---

## ৩. QA ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `npm test` | **68 / 68** pass |
| `npm run check` | 0 error, 0 warning, 0 hint (76 files) |
| `npm run build` | **255 pages** |
| `npm run check:links` | 255 file, **57,100** internal link, 0 problem |
| `npm run qa:visual` | **158 renders**, 0 problem (16 page type, light+dark, 8 width, 2 ভাষা) |
| `npm run qa:interaction` | **51 / 51** check pass |
| `npm run qa:cross` | **54 renders** — Chromium, Firefox, WebKit — 0 problem |

### নতুন interaction check (১১টি)

1. নেভি বারে ৮টি প্রাইমারি গন্তব্য আছে
2. তালিকায় Home, Jobs, Countries, Guides, Visa & Migration, Resources,
   Community, About FIWFH — সবগুলো আছে
3. বর্তমান সেকশন একবারই চিহ্নিত, এবং সেটি Jobs
4. নেভি বার সত্যিই গ্রেডিয়েন্ট (পেজ ব্যাকগ্রাউন্ড নয়)
5. কিবোর্ড থেকে ডিসক্লোজার খোলে ও আসল রুট দেখায়
6. Escape খোলা ডিসক্লোজার বন্ধ করে
7. হেডার সার্চ `/jobs/?q=welder`-এ পৌঁছায়
8. ফোনে ডেস্কটপ বার লুকানো
9. মোবাইল প্যানেলে সব গন্তব্য + profile আছে
10. Escape মোবাইল প্যানেল বন্ধ করে
11. ভাষা ড্রয়ারে ২টি সাইট ভাষা (ইংরেজি আগে) ও সঠিক active চিহ্ন

### এই সাইকেলে ধরা পড়া ও ঠিক করা বাগ

1. **ডুপ্লিকেট সার্চ আইকন** — ≥1024px-এ সার্চ ফিল্ডের পাশে আইকন বাটনও দেখা
   যাচ্ছিল। `.header-actions .header-search-btn` দিয়ে লুকানো হয়েছে।
2. **বাংলা ব্র্যান্ড ট্যাগলাইন** — হেডারে ইংরেজি ট্যাগলাইন বাংলা পেজেও দেখাচ্ছিল।
   এখন `SITE.fullNameBn`।
3. **বাংলা হিরো শিরোনাম** — ইংরেজির সমান ফন্টে ৫ লাইনে ভেঙে সার্চ বার fold-এর
   নিচে চলে যাচ্ছিল। বাংলায় এক ধাপ ছোট।
4. **ট্যাবলেটে লম্বা ছবি** — 16:10 ছবি 768px-এ প্রায় পুরো স্ক্রিন নিচ্ছিল।
   `aspect-ratio: 16/9` + `max-height: 340px`।
5. **360px-এ wordmark কাটা** — চারটি বাটন + নাম এক সারিতে বসছিল না। ≤559px-এ
   ভাষা বাটন icon-only; accessible name অপরিবর্তিত।
6. **`/en/report/` ভাঙা লিংক** — ইংরেজি গাইড ০৪-এর body-তে পুরোনো প্রিফিক্স।
   `check:links` ধরেছে, `/report/`-এ ঠিক হয়েছে।
7. **package.json BOM** — PowerShell `Set-Content -Encoding utf8` BOM বসিয়ে
   `astro check` ভেঙেছিল। Node দিয়ে সরানো হয়েছে।

---

## ৪. ইংরেজি-ডিফল্ট যাচাইয়ের বিস্তারিত

- `/` → `html lang="en"`, ইংরেজি শিরোনাম, ভাষা বাটনে "English"।
- `/bn/` → `html lang="bn"`, বাংলা শিরোনাম।
- প্রতিটি পেজে `hreflang="en"` + `hreflang="bn-BD"` + `x-default` (ইংরেজি)।
- ব্রাউজার ভাষা বা আগের পছন্দ কোনোভাবেই বাংলা চাপিয়ে দেয় না — ভাষা শুধু URL
  দিয়ে নির্ধারিত।
- ইংরেজি পেজে বাংলা ইন্টারফেস স্ট্রিং নেই (`check:links` প্রমাণ করে)।
- পুরোনো বুকমার্ক `/en/jobs/` কাজ করে — production-এ 301 → `/jobs/`।

---

## ৫. সীমাবদ্ধতা (সৎভাবে)

1. **হিরো ছবিতে একজন ভ্রমণকারী, দুইজন নয়।** রেফারেন্সে দুইজন তরুণ ভ্রমণকারী
   ছিলেন। ইমেজ-জেনারেশন unavailable ছিল (অ্যাকাউন্টে ক্রেডিট নেই), তাই
   মালিক-সরবরাহকৃত AI কম্পোজিট পুনরায় ব্যবহার করা হয়েছে (ল্যান্ডমার্ক, বিমান,
   **একজন** ব্যাকপ্যাকার)। এটি লেআউট বাগ নয়, ভিজ্যুয়াল-মিলের একটি জ্ঞাত ঘাটতি।
   ছবির Alt ও ক্যাপশন সততাই একজন ভ্রমণকারী বলে।
2. **`/en/*` শুধু redirect।** কোনো static stub তৈরি হয় না, তাই `astro preview`-তে
   `/en/...` 404; production-এ Vercel **308** করে (লাইভ অডিটে যাচাই করা)। লোকাল
   প্রিভিউতে redirect টেস্ট করতে ডিপ্লয় করা হোস্ট লাগে।
3. **CSP-তে এখনো `'unsafe-inline'`।** এই রিলিজকে "security certified" বলা যাবে না।
4. **Community channel এখনো নেই।** পেজ আছে, লিংক নেই — পেজ নিজেই সেটা বলে।
5. **Account/login নেই।** `/profile/` static, `noindex`, কিছু সংগ্রহ করে না।
6. **`npm audit`-এ 5টি build-time advisory** — আগের মতোই, major upgrade ছাড়া ঠিক
   হবে না।
7. **52টি দেশ ও 4টি অঞ্চলের ছবি নেই** — অন্যের ছবি ধার করা হয়নি।
8. **Real device ও screen reader টেস্ট হয়নি** — শুধু Chromium/Firefox/WebKit।

---

## ৬. প্রধান ফাইল

- `src/views/Home.astro` — নতুন হোমপেজ markup + scoped `hp-` স্টাইল
- `src/components/Header.astro` — দুই সারির হেডার, ৮-আইটেম নেভি বার, `<details>`
  ড্রপডাউন, মোবাইল প্যানেল, সার্চ ডায়ালগ, theme/dropdown JS
- `src/styles/global.css` — নতুন section 4, responsive হেডার, v1.9.0 প্যালেট,
  শেয়ার্ড `v18-` কম্পোনেন্ট; পুরোনো হোমপেজ নিয়ম বাদ
- `src/i18n/routing.ts`, `src/i18n/ui.ts` — দুই ভাষার রাউটিং ও `[bn, en]` অভিধান
- `src/pages/[...path].astro`, `index.astro`, `rss.xml.ts`, `404.astro`
- `src/components/LanguageSwitcher.astro`, `LanguageMenu.astro`,
  `LanguageMenuDrawer.astro`
- `src/layouts/MainLayout.astro` — `x-default` hreflang
- `src/utils/dates.ts`, `src/utils/salary.ts` — `'bn' | 'en'` টাইপ
- `src/data/pages.ts`, `src/content/guides-en/04-scam-signs.md` — `/en/` লিংক সরানো
- `vercel.json` — `/en` redirect
- `scripts/qa-interaction.mjs` (নতুন `navChecks()`), `qa-visual.mjs`,
  `qa-cross-browser.mjs`, `check-links.mjs`
- `tests/utils.test.mjs`, `i18n.test.mjs`, `languages.test.mjs`, `dates.test.mjs`
- `docs/screenshots/` — নতুন 158 স্ক্রিনশট + `QA_REPORT.md`
- `README.md`, `AGENTS.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`,
  `docs/AI_CONTEXT.md`, `docs/IMAGE_ASSET_SOURCES.md`, `package.json` (1.9.0)

---

## ৭. ডিপ্লয়ের অবস্থা — ✅ সম্পন্ন ও যাচাই করা

- `release/v1.9.0` কমিট `1b20b71`, push করা হয়েছে।
- **PR #5** খোলা হয়েছে এবং merge করা হয়েছে — merge commit **`a75c893`**।
- GitHub commit status: **Vercel = success** (production ডিপ্লয় সফল)।
- merge-এর পর `npm run qa:live` চালানো হয়েছে: **32 / 32 pass**।

### লাইভ অডিটের ফলাফল (https://fiwfh.vercel.app)

| চেক | ফলাফল |
|---|---|
| সব প্রয়োজনীয় রুট 200 | ✅ (পুরোনো `/en/…` সহ, redirect হয়ে) |
| `/en/`, `/en/jobs/`, `/en/guides/11-canada-jobbank/` | ✅ **308** → `/`, `/jobs/`, `/guides/11-canada-jobbank/` |
| অজানা URL | ✅ 404 |
| canonical / OG / hreflang হোস্ট | ✅ `fiwfh.vercel.app` |
| `/` = `lang="en"`, `/bn/` = `lang="bn"` | ✅ |
| RSS লিংক | ✅ লাইভ হোস্ট |
| Security header | ✅ সব আছে |
| Indexing coherence | ✅ `noindex=false`, sitemap 200 |
| `/profile/` | ✅ 200, `noindex, nofollow` |
| `/community/` | ✅ 200, indexable (70,056 bytes) |
| Sitemap | ✅ 228 URL, `/profile/` নেই, `/community/` ও Canada job আছে |
| Crawled link | ✅ 123/123 |
| 390px ও 1440px render | ✅ overflow নেই, broken/alt-less ছবি নেই, এক `h1`, console error নেই |
| Dark mode | ✅ চালু ও reload-এ টিকে আছে |
| `?language=ja` ফিল্টার | ✅ pre-applied, 1 card, chip "Japanese" |
| ভাষা মেনু | ✅ ২টি সাইট ভাষা (`en=/`, `bn=/bn/`), 46 job ভাষা, 63 flag |

প্রোডাকশন স্ক্রিনশট: `docs/review/v1.9.0/production-*.png`।

---

## ৮. পরের ধাপ

1. দুই-ভ্রমণকারীর হিরো ছবি — `assets/source/`-এ রেখে `node scripts/encode-hero.mjs`।
2. `/en/*`-এর জন্য static stub বা edge redirect যাচাই।
3. নতুন অঞ্চলের ছবি (North America, Oceania, Africa, Latin America)।
4. CSP থেকে `'unsafe-inline'` সরানোর nonce/hash build step — আলাদা কাজ।
5. owner আসল WhatsApp/Telegram লিংক দিলে `src/data/community.ts`-এ URL বসিয়ে
   `npm test`।
