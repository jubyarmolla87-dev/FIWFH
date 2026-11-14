# FIWFH v2.0.0 — চূড়ান্ত রিলিজ রিপোর্ট

**তারিখ:** 2026-11-14
**ব্র্যাঞ্চ:** `release/v2.0.0` → `main`
**PR:** #6 · **merge commit:** `a262bb1`
**রিলিজ কমিট:** `f4d2ddb` (+ রিপোর্ট কমিট `6a184da`)
**বেস কমিট:** `9a76c5e` (`main`, v1.9.0) · **ব্যাকআপ ব্র্যাঞ্চ:** `backup/pre-2.0.0`
**লাইভ সাইট:** https://fiwfh.vercel.app (2.0.0 ডিপ্লয় হয়েছে)

> এই রিপোর্টের প্রতিটি সংখ্যা এই রিলিজে সত্যিই চালানো কমান্ডের আউটপুট থেকে
> নেওয়া। যা পরীক্ষা করা যায়নি, তা "পরীক্ষা করা হয়নি" বলেই লেখা আছে — অনুমান
> দিয়ে "সম্পন্ন" লেখা হয়নি।

---

## ১. এক নজরে

| বিষয় | ফলাফল | স্ট্যাটাস |
|---|---|---|
| Design 2 ভিজ্যুয়াল থিম | সম্পূর্ণ | ✅ Completed |
| লেআউট / নেভিগেশন / রুট | অপরিবর্তিত | ✅ Completed |
| ভাষা সিলেক্টর (`Language: English`) | ডেস্কটপ + 390/375/360px | ✅ Completed |
| ইংরেজি ডিফল্ট (`/`), বাংলা `/bn/` | অপরিবর্তিত | ✅ Completed |
| Google লগইন (Firebase, শুধু Google) | কোড সম্পূর্ণ, দুই বিল্ড-স্টেট যাচাই | 🟡 Implemented but awaiting configuration |
| আসল Google OAuth পরীক্ষা | Firebase প্রজেক্ট নেই | ⛔ Blocked |
| নতুন region ছবি | ৪টি (সর্বমোট ৭/৭ অঞ্চল) | ✅ Completed |
| Country ছবি | ৯/৬১ — বাকি ৫২টিতে ফলব্যাক | 🟡 Deferred (লাইসেন্স-স্পষ্ট ছবি নেই) |
| হিরো ছবি (দুই ভ্রমণকারী) | এক ভ্রমণকারী — ইমেজ জেনারেশন নেই | ⛔ Blocked |
| Community লিংক | মালিকের তথ্যের অপেক্ষায় | ⏳ Pending owner information |
| Unit test | **78 / 78** | ✅ Completed |
| `astro check` | 0 error / 0 warning / 0 hint (79 files) | ✅ Completed |
| Build | **255 pages** | ✅ Completed |
| Internal link | **57,118** — 0 problem | ✅ Completed |
| Visual QA | **158 render** — 0 problem | ✅ Completed |
| Interaction QA | **51 / 51** | ✅ Completed |
| Cross-browser QA | **54 render** (Chromium + Firefox + WebKit) — 0 problem | ✅ Completed |
| লাইভ অডিট | **32 / 32** — PR #6, merge `a262bb1` (§২৪) | ✅ Completed |

---

## ২. ব্র্যাঞ্চ, কমিট ও ফাইল

- **ব্র্যাঞ্চ:** `release/v2.0.0`, `main`-এর `9a76c5e` থেকে কাটা।
- **ব্যাকআপ:** `backup/pre-2.0.0` (একই কমিটি) — কিছুই রিসেট করা হয়নি।
- **রিলিজ কমিট:** `f4d2ddb`; রিপোর্ট কমিট `6a184da`; **PR #6** হিসেবে `main`-এ
  merge হয়েছে — merge commit `a262bb1`।
- **পরিবর্তিত / নতুন ফাইল (২০৮টি staged, `.cache/` বাদ):**

**নতুন**
```
src/lib/firebase-config.ts        বিল্ড-টাইম PUBLIC_FIREBASE_* পাঠক
src/lib/auth-client.ts            ব্রাউজার auth (popup → redirect)
tests/auth.test.mjs               ৯টি guard test
docs/AUTH_SETUP.md                Firebase সেটআপ চেকলিস্ট
public/images/regions/region-{north-america,oceania,africa,latin-america}*.webp
```

**পরিবর্তিত (প্রধান)**
```
src/styles/global.css             --d2-* টোকেন, হেডার/নেভ, ভাষা বাটন, ড্রয়ার,
                                  ফিল্টার hint, .not-agency, empty-state
src/views/Home.astro              hero/search/feature/stats/step/CTA রিস্টাইল
src/views/Profile.astro           Firebase Google লগইন (তিনটি সৎ অবস্থা)
src/views/JobsIndex.astro         খালি ফলাফলে Clear all filters
src/views/JobDetail.astro         "এজেন্সি নয়" ঘোষণা
src/components/JobFilters.astro   Level A/B লেবেল, বেতন hint ও গ্রুপিং
src/components/LanguageMenu.astro "Language: <current>" লেবেল
src/components/LanguageMenuDrawer.astro  দুই-কলাম ভাষা + টিক
src/i18n/ui.ts                    ~40 auth.* + filter.verify*/salaryHint/job.notAgency*
src/data/images.ts                REGION_PHOTOS ৭/৭
scripts/fetch-images.mjs          ৪টি CC0 region ছবির এন্ট্রি
scripts/qa-visual.mjs             src ছাড়া <img> আর "broken" নয়
scripts/qa-interaction.mjs        নতুন লেবেল ও .header-nav-inner
vercel.json                       COOP + CSP (Firebase/Google origins)
.env.example                      PUBLIC_FIREBASE_* (খালি placeholder)
package.json / package-lock.json  firebase@13.3.0, version 2.0.0
tests/i18n.test.mjs               "প্রতিটি অঞ্চলের নিজস্ব ছবি" নিয়ম
docs/screenshots/*                158টি নতুন স্ক্রিনশট + QA_REPORT.md
CHANGELOG / README / AGENTS / PROJECT_STATUS / docs/AI_CONTEXT /
docs/TECHNICAL_LIMITATIONS / docs/IMAGE_ASSET_SOURCES
```

---

## ৩. Design 2 — কী বদলেছে (শুধু চেহারা)

| এলিমেন্ট | আগে (1.9.0) | এখন (2.0.0) |
|---|---|---|
| ব্যাকগ্রাউন্ড | `#F7F9FC` | `#F4F8FC` (`--d2-bg`) |
| নেভি | `#12304A` / `#1B4062` | `#082B50` / `#103B65` |
| প্রাইমারি ব্লু | `#2563EB` | `#0878D1` (`--d2-blue`) |
| টিল | `#0F766E` | `#087F91` |
| কমলা | `#F97316` | `#FF6B0A` |
| টেক্সট / মিউটেড | `#263442` / `#64748B` | `#10243A` / `#526477` |
| বর্ডার | `#E2E8F0` | `#DCE6F0` |
| নেভিগেশন বার | পেজ-প্রস্থ নেভি বার | **ভেতরে বসানো গোলাকার নেভি বার** |
| সক্রিয় নেভ আইটেম | হালকা টিন্ট + হলুদ বার | **সলিড ব্লু পিল** |
| ড্রপডাউন প্যানেল | সাদা, সাধারণ বর্ডার | সাদা, **নীল টপ-এজ**, নীল hover |
| My profile বাটন | সাদা আউটলাইন | **ব্লু পিল** |
| হেডার সার্চ বাটন | কমলা | **ব্লু** |
| হিরো | টিল→নেভি গ্রেডিয়েন্ট | **সাদা→আকাশি ওয়াশ, নেভি শিরোনাম, নীল অ্যাকসেন্ট** |
| হিরো ছবি | সাধারণ শ্যাডো | **সাদা রিং-ঘেরা গোলাকার ফ্রেম** |
| লিংক | টিল | **ব্লু `--link`** (`#0B63B0`, 5.9:1) |
| ফোকাস রিং | টিল / মিন্ট | **ব্লু `#0878D1`** / নেভিতে **স্কাই `#8FD0FF`** |
| ফিচার কার্ড গ্রেডিয়েন্ট | গাঢ়, ভারী | হালকা, Design 2-র সাথে সামঞ্জস্যপূর্ণ |
| স্ট্যাটস ব্যান্ড | সমতল সাদা | সাদা→হালকা নীল গ্রেডিয়েন্ট |

**গুরুত্বপূর্ণ:** কোনো নতুন সেকশন, কার্ড, মেনু আইটেম বা কাউন্টার যোগ করা হয়নি।
বেল আইকন, "Tools" নেভ, পঞ্চম "Support FIWFH" কার্ড, নিচের feature strip বা
"2,350+ Jobs" ধরনের বানোয়া সংখ্যা — রেফারেন্স ছবিতে থাকলেও **কপি করা হয়নি**।

### ডার্ক মোড
আগের ডার্ক থিম অক্ষত। Design 2-র যে টোকেনগুলো সরাসরি hover সারফেস ও টেক্সট হিসেবে
ব্যবহৃত হয় (`--d2-blue-50/100/700`), শুধু সেগুলোর জন্য ডার্ক মান বসানো হয়েছে
(`#0d1b2e` / `#16304d` / `#93c5fd`)। একমাত্র ফিল-ব্যবহার (`.hp-country-all`
গ্রেডিয়েন্ট) লিটারেল স্টপে লেখা, যাতে সাদা লেখার কনট্রাস্ট দুই থিমেই থাকে।

---

## ৪. লেআউট অপরিবর্তিত — প্রমাণ

| যাচাই | ফলাফল |
|---|---|
| দুই-সারি হেডার | ✅ একই (সাদা ইউটিলিটি রো + নেভি নেভ বার) |
| ৮টি নেভ আইটেম ও ক্রম | ✅ Home, Jobs, Countries, Guides, Visa & Migration, Resources, Community, About FIWFH |
| সব ড্রপডাউন/সাবমেনু | ✅ কনটেন্ট, ক্রম ও গন্তব্য অপরিবর্তিত (`qa:interaction`: disclosure links `/jobs/`, `/sectors/`, `/regions/`) |
| রুট | ✅ কোনো রুট বাদ যায়নি — বিল্ড **২৫৫ পেজ** (1.9.0-এর সমান) |
| হোমপেজ সেকশন ক্রম | ✅ হিরো → সার্চ কার্ড → ৫ ফিচার কার্ড → স্ট্যাটস → Popular Countries → How It Works → Latest jobs → কাজের ধরন → গাইড → ভিসা রিসোর্স + জনপ্রিয় ভাষা → যাচাইয়ের ৩ স্তর → ট্রাস্ট → কমিউনিটি ব্যান্ড → CTA → ফুটার |
| হিরো লেআউট | ✅ বাঁয়ে লেখা, ডানে ছবি, ওভারল্যাপিং সার্চ কার্ড — শুধু রঙ বদলেছে |
| ৫টি ফিচার কার্ড | ✅ একই ৫টি, একই ক্রম |
| মোবাইল নেভিগেশন | ✅ একই প্যানেল, একই ২৯টি লিংক (`qa:interaction` যাচাই করেছে) |
| ফুটার | ✅ একই কলাম, একই লিংক |

`qa:interaction`-এর চেক: "the navy bar carries the eight primary destinations —
Home | Jobs | Countries | Guides | Visa & Migration | Resources | Community |
About FIWFH" — **PASS**।

---

## ৫. ভাষা সিলেক্টর

### ডেস্কটপ
`🌐 Language: English ▼` — গ্লোব আইকন, শব্দ, কোলন, বর্তমান ভাষা, তীর।
বাংলায়: `🌐 ভাষা: বাংলা ▼`।

### মোবাইল (ম্যান্ডেটরি রিকোয়ারমেন্ট)
ফোনে শুধু **বর্তমান ভাষা + কোলন + তীর** লুকোয়। **"Language" শব্দটি কখনো
লুকোয় না।** ফোনে দেখায়: `🌐 Language`।

স্বয়ংক্রিয় যাচাই (`getBoundingClientRect` + `getComputedStyle`, শুধু DOM-এ
উপস্থিতি নয়):

| প্রস্থ | থিম | লেখা | display | প্রস্থ×উচ্চতা | বাটনের ভেতরে | ক্লিপড |
|---|---|---|---|---|---|---|
| 390px | light | `Language` | block | 53×20 | ✅ | না |
| 390px | dark | `Language` | block | 53×20 | ✅ | না |
| 375px | light | `Language` | block | 53×20 | ✅ | না |
| 375px | dark | `Language` | block | 53×20 | ✅ | না |
| 360px | light | `Language` | block | 53×20 | ✅ | না |
| 360px | dark | `Language` | block | 53×20 | ✅ | না |

তিনটি প্রস্থেই horizontal overflow **0px**। ৪০০px-এর নিচে হেডারের gap ও
আইকন-বাটন ২–৪px টাইট করা হয়েছে যাতে কিছুই ভাঙতে না হয় — শব্দ বাদ দিয়ে নয়।

`tests/auth.test.mjs` এই নিয়মটি পিন করে: `@media (max-width: 559px)` ব্লকে
`.lang-menu-current`, `.lang-menu-sep`, `.lang-menu-chevron` লুকোয়, কিন্তু
`.lang-menu-label` বা `.lang-menu-word` **কখনো** নয়।

### ড্রপডাউন
English ও বাংলা — বর্তমান ভাষায় টিক (✓) ও নীল হাইলাইট; দুটোই ক্লিকযোগ্য লিংক,
সঠিক লোকালাইজড রুটে যায় (`/jobs/` → `/bn/jobs/`)। কিবোর্ড, Escape, ফোকাস রিং,
৪৪px+ টাচ টার্গেট।

---

## ৬. ইংরেজি ডিফল্ট

- `/` = ইংরেজি, `/bn/` = বাংলা। ব্রাউজার ভাষা বা পুরোনো পছন্দ থেকে বাংলা
  জোর করে বসানো হয় না (কোনো `navigator.language` চেক বা ভাষা-কুকি নেই)।
- `hreflang` (`en`, `bn-BD`), `x-default` (ইংরেজি URL) ও canonical অপরিবর্তিত।
- RSS ইংরেজি, sitemap আগের মতোই।
- `check:links`-এর language-leak চেক পাস — কোনো মিশ্র-ভাষার পেজ নেই।
- `qa:interaction`: "choosing Bengali loads the same page in Bengali —
  `/bn/jobs/`" — PASS।

---

## ৭. UX উন্নতি (কাঠামো না বদলে)

1. **ভেরিফিকেশন ফিল্টার** — শুধু `A` / `B` বোঝা যেত না। এখন
   "Level A — official source" / "Level B — cross-checked" (বাংলায়
   "লেভেল A — সরকারি বা নিয়োগকর্তার সোর্স")। ফিল্টার-চিপও এখন পুরো লেবেল দেখায়,
   শুধু অক্ষর নয়।
2. **বেতন ফিল্টার** — hint: "Choose a currency first — a salary range only
   compares one currency at a time." মুদ্রা না বাছা পর্যন্ত min/max বক্স
   **disabled** এবং disabled-এর মতোই দেখায় (সanken surface, ড্যাশড বর্ডার,
   `not-allowed` কার্সর)। তিনটি কন্ট্রোল একটি গ্রিড ইউনিটে, তাই min আর max কখনো
   আলাদা সারিতে ভাগ হয় না। যাচাই: মুদ্রা বাছার আগে `minDisabled: true`, পরে
   `false`।
3. **খালি ফলাফল** — আগে শুধু "No jobs found" ছিল, বেরোনোর পথ ছিল না। এখন
   "Clear all filters" বাটন, চাপলে ফিল্টার রিসেট হয়ে সার্চ বক্সে ফোকাস ফেরে।
   যাচাই: `?q=zzzzzz` → 0 ফলাফল + বাটন; চাপার পরে `Results: 15`, empty state
   লুকিয়ে যায়।
4. **চাকরির আবেদন প্যানেল** — ধাপগুলোর নিচে স্পষ্ট ঘোষণা: "FIWFH is not a
   recruitment agency — We do not hire, sponsor visas or charge any fee. Follow
   the steps below and apply directly to the employer or the official source."
5. **ভাষা ড্রয়ার** — সাইট ভাষা এখন দুই-কলাম গ্রিড + বর্তমান ভাষায় টিক, যাতে
   কোনটি চালু আছে তা রঙ ছাড়াও বোঝা যায়।
6. **ফোকাস রিং** — সব ইন্টারঅ্যাকটিভ এলিমেন্টে দৃশ্যমান ব্লু রিং; নেভি প্যানেলে
   স্কাই রিং (কনট্রাস্টের জন্য)।
7. **মৃত কন্ট্রোল নেই** — Firebase কনফিগার না থাকলে বাটন সত্যিই `disabled`, আর
   কোনো ভুয়া সফলতা দেখানো হয় না।

**যা ইচ্ছাকৃতভাবে করা হয়নি:** নতুন ফিল্টার, নতুন নেভ আইটেম, নতুন সেকশন, পপআপ
বা অতিরিক্ত অ্যানিমেশন — কাঠামো লকের বাইরে।

---

## ৮. হিরো ছবি — স্ট্যাটাস: ⛔ Blocked

| দিক | অবস্থা |
|---|---|
| হিরো লেআউট / টেক্সট পজিশন | ✅ অপরিবর্তিত |
| ল্যান্ডমার্ক + বিমান | ✅ আছে |
| দুইজন ভ্রমণকারী | ❌ নেই — ছবিতে একজন |
| Alt / ক্যাপশন | ✅ সৎ: "Illustration: AI-generated — not a specific person or employer." |

**কারণ:** এই পরিবেশে ইমেজ জেনারেশন উপলব্ধ নয় (কোনো ক্রেডিট নেই)। তাই মালিকের
দেওয়া বিদ্যমান AI কম্পোজিটই রাখা হয়েছে — নতুন লেআউট বা ভাঙা পাথ তৈরি করার চেয়ে
সৎভাবে সীমাবদ্ধতা লেখা ভালো। **মালিকের করণীয়:** দুই ভ্রমণকারীসহ একটি
লাইসেন্স-ক্লিয়ার ছবি দিলে শুধু ফাইলটি বদলালেই হবে (কোড নয়)।

---

## ৯. Region ছবি — ✅ Completed

আগে ৭টি অঞ্চলের ৪টিতে ছবি ছিল না (নেভি গ্লোব প্যানেল দেখাত)। এখন **৭/৭**।

| অঞ্চল | ছবি | উৎস | লাইসেন্স | ক্রেডিট |
|---|---|---|---|---|
| North America | Toronto skyline (CN Tower) | Wikimedia Commons | **CC0 1.0** | Peter Glyn |
| Oceania | Auckland harbour + Sky Tower | Wikimedia Commons | **CC0 1.0** | Daderot |
| Africa | Cape Town City Hall + Table Mountain | Wikimedia Commons | **CC0 1.0** | lumoplank |
| Latin America | Downtown São Paulo | Wikimedia Commons | **CC0 1.0** | Wilfredor |

- লোকাল স্টোরেজ, WebP 480/800 + JPEG fallback, **4:3** (সব অঞ্চলে একই ratio),
  quality 72।
- দ্বিভাষিক alt টেক্সট (`alt.bn` / `alt.en`)।
- `docs/IMAGE_ASSET_SOURCES.md` স্বয়ংক্রিয়ভাবে regenerate হয়েছে।
- চোখে দেখে যাচাই করা হয়েছে (crop-এ ভবন কাটা পড়েনি)।
- region নাম, দেশ-বণ্টন, রুট বা ডেটা **বদলায়নি**। ফলব্যাক প্যানেল কোডে রয়ে
  গেছে ভবিষ্যতের জন্য।

---

## ১০. Country ছবি — 🟡 Deferred (আংশিক)

| দিক | অবস্থা |
|---|---|
| প্রচারিত ৯টি দেশের ছবি | ✅ সবগুলো আছে (আগেই ছিল) |
| হোমপেজে দেখানো ৫টি | ✅ saudi, uae, qatar, germany, japan |
| বাকি ৫২টি দেশের পেজ | 🟡 ফলব্যাক প্যানেল (আগের মতোই) |
| ভাঙা পাথ / বানোয়া URL | ✅ নেই |

**কেন বাকিগুলো যোগ করা হয়নি:** প্রতিটি দেশের জন্য **লাইসেন্স-স্পষ্ট** ও
দেশ-প্রাসঙ্গিক ছবি খুঁজে পাওয়া যায়নি, আর অনুমান করে URL বসানো বা এক দেশের ছবি
অন্য দেশে ধার দেওয়া নিষিদ্ধ। লাইসেন্সহীন ছবি দিয়ে গর্ত ভরার চেয়ে ফলব্যাক রাখা
সৎ। **মালিকের করণীয়:** ছবি দিলে `scripts/fetch-images.mjs`-এ এন্ট্রি +
`src/data/images.ts`-এ ম্যাপিং — বাকিটা পাইপলাইন করে দেবে।

---

## ১১. Firebase Google Authentication

### আর্কিটেকচার
Astro `output: 'static'` অপরিবর্তিত — কোনো সার্ভার, ব্যাকএন্ড বা ডেটাবেস যোগ করা
হয়নি। Auth সম্পূর্ণ ক্লায়েন্ট-সাইড, এবং রিপোর্টে কোথাও "server-side
authorisation আছে" দাবি করা হয়নি।

```
src/lib/firebase-config.ts   ← বিল্ড-টাইম PUBLIC_FIREBASE_* পাঠক
src/lib/auth-client.ts       ← initializeApp, getAuth, GoogleAuthProvider,
                               signInWithPopup → (popup-blocked) signInWithRedirect,
                               getRedirectResult, onAuthStateChanged,
                               browserLocalPersistence, signOut
src/views/Profile.astro      ← তিনটি অবস্থা + scoped style + client script
vercel.json                  ← COOP + CSP
.env.example                 ← খালি placeholder
```

### শুধু Google — প্রমাণ
- `GoogleAuthProvider` ব্যবহৃত; `signInWithPassword`,
  `createUserWithEmailAndPassword`, `signInWithPhoneNumber`, `FacebookAuthProvider`,
  `OAuthProvider`, `TwitterAuthProvider`, `GithubAuthProvider` — **কোথাও নেই**
  (`tests/auth.test.mjs` এনফোর্স করে)।
- **Supabase** কোনো dependency-তে নেই এবং `src/`-এর কোনো ফাইলে নামটিও নেই
  (টেস্ট সব সোর্স ফাইল স্ক্যান করে)।

### ফ্লো
1. `/profile/` → **Continue with Google** (একমাত্র বাটন, মালিকের নির্দিষ্ট লেবেল)।
2. `signInWithPopup` — ব্লক হলে স্বয়ংক্রিয়ভাবে `signInWithRedirect`।
3. ফিরে এসে `getRedirectResult()` সেশন সম্পূর্ণ করে।
4. `onAuthStateChanged` → নাম, ইমেইল, ছবি দেখায়; **Log out**।
5. পুনরায় লোডে সেশন থাকে (`browserLocalPersistence`, Firebase-এর নিজের IndexedDB)।

### তিনটি সৎ অবস্থা
| অবস্থা | যা দেখা যায় |
|---|---|
| **signed out** | সক্রিয় "Continue with Google" + কেন দরকার + "Google sign-in only. There is no email/password, phone or other login." |
| **signed in** | Google নাম, ইমেইল, প্রোফাইল ছবি, Log out |
| **unconfigured** | **disabled** বাটন + হলুদ নোটিফিকেশন: কেন এখনো চালু নয়, কিছুই সিমুলেট হয় না |

### নিরাপত্তা
- কখনো Google পাসওয়ার্ড দেখা বা নেওয়া হয় না।
- অ্যাভাটার URL শুধু `https` এবং `googleusercontent.com` / `ggpht.com` হোস্টে
  গ্রহণ করা হয় (`safePhotoUrl`)।
- কোনো সার্ভিস-অ্যাকাউন্ট কী, Admin SDK ক্রেডেনশিয়াল বা ব্যাকএন্ড সিক্রেট নেই —
  সাইটে সার্ভারই নেই।
- Firestore বা অন্য ডেটাবেস **যোগ করা হয়নি** (প্রয়োজন নেই)।
- **সীমাবদ্ধতা স্পষ্ট:** ক্লায়েন্ট-সাইড auth ভবিষ্যতের গোপন ডেটার জন্য
  authorization নয়। ভবিষ্যতে দরকার হলে সার্ভারে ID token যাচাই করতে হবে —
  `docs/TECHNICAL_LIMITATIONS.md`-এ লেখা আছে।

### যাচাই যা সত্যিই করা হয়েছে
| পরীক্ষা | ফলাফল |
|---|---|
| বিল্ড (env ছাড়া) | `auth-config` নেই, বাটন `disabled`, নোট উপস্থিত, `state="unconfigured"` |
| নেটওয়ার্ক ট্রেস (env ছাড়া) | Firebase/auth চাঙ্ক **একবারও request হয়নি**; শুধু ছোট Profile স্ক্রিপ্ট লোড হয়েছে |
| বিল্ড (placeholder env সহ) | `auth-config` JSON উপস্থিত, বাটন সক্রিয়, নোট নেই, `state="loading"` |
| অন্য রুটে leak | `/jobs/`-এ config বা SDK — **নেই** |
| কনফিগার থাকলে বিল্ড ওয়ার্নিং | আর প্রিন্ট হয় না |
| বান্ডল সাইজ | `auth-client` 158.29 kB / **32.54 kB gzip** — শুধু `/profile/`-এ |

---

## ১২. আসল Google OAuth — ⛔ Blocked (পরীক্ষা করা হয়নি)

**পরিষ্কারভাবে:** আসল Google লগইন **পরীক্ষা করা হয়নি** এবং "কাজ করছে" বলা হচ্ছে
না। কারণ: কোনো Firebase প্রজেক্ট, OAuth client বা অনুমোদিত ডোমেইন নেই, তাই
popup কখনো Google-এর সার্ভারে যায়নি। কোড সম্পূর্ণ ও দুই বিল্ড-স্টেট যাচাই করা,
কিন্তু লাইভ round-trip মালিকের সেটআপ ছাড়া অসম্ভব।

---

## ১৩. Firebase — মালিকের বাকি কাজ (⏳ Pending owner configuration)

বিস্তারিত: **`docs/AUTH_SETUP.md`**। সংক্ষেপে:

1. Firebase Console-এ **নতুন প্রজেক্ট** (অন্য অ্যাপের প্রজেক্ট পুনর্ব্যবহার নয়)।
2. **Authentication → Sign-in method → Google → Enable**। অন্য provider বন্ধ।
3. **Project settings → Your apps → Web** রেজিস্টার করে কনফিগ কপি।
4. Vercel → **Settings → Environment Variables** (Production, চাইলে Preview):
   ```
   PUBLIC_FIREBASE_API_KEY
   PUBLIC_FIREBASE_AUTH_DOMAIN
   PUBLIC_FIREBASE_PROJECT_ID
   PUBLIC_FIREBASE_APP_ID
   ```
5. **Authorized domains:** `fiwfh.vercel.app`, `localhost`, (কাস্টম ডোমেইন),
   (প্রয়োজনে নির্দিষ্ট preview ডোমেইন)।
6. **Redeploy** — Astro `PUBLIC_*` বিল্ড-টাইমে ইনলাইন করে, তাই নতুন বিল্ড ছাড়া
   ভেরিয়েবল কাজ করবে না।
7. `docs/AUTH_SETUP.md` §৭-এর ৮-ধাপ চেকলিস্ট চালান (sign-in → refresh →
   persistence → logout → mobile → Bengali)।

> এই চারটি মান **সিক্রেট নয়** — Firebase web config শুধু প্রজেক্ট চেনায়।
> সার্ভিস-অ্যাকাউন্ট কী কখনো `.env`-এ যোগ করবেন না।

---

## ১৪. Community — ⏳ Pending owner information

- পেজ ও হোমপেজ কার্ড **অপরিবর্তিত ও সক্রিয়**।
- WhatsApp / Telegram URL এখনো `null`; কার্ডে সৎভাবে "Coming Soon"।
- **কোনো ভুয়া Join বাটন বা বানোয়া লিংক নেই** — `tests/community.test.mjs`
  শুধু `wa.me`, `chat.whatsapp.com`, `t.me` গ্রহণ করে।
- **মালিকের করণীয়:** `src/data/community.ts`-এ আসল URL বসালেই কার্ড নিজে থেকে
  Join বাটনে বদলে যাবে।

---

## ১৫. রেসপনসিভ ফলাফল

| প্রস্থ | Horizontal overflow | ভাষার শব্দ | মন্তব্য |
|---|---|---|---|
| 1440px | 0px | ✅ `Language: English` | পূর্ণ দুই-সারি হেডার, গোলাকার নেভ বার |
| 1280px | 0px | ✅ | একই |
| 1024px | 0px | ✅ | নেভ বার এখনো ডেস্কটপ মোড |
| 768px | 0px | ✅ | মোবাইল প্যানেল, ২-কলাম কার্ড |
| 390px | 0px | ✅ শুধু `Language` | হিরো এক-কলাম, ছবি আগে |
| 375px | 0px | ✅ শুধু `Language` | একই |
| 360px | 0px | ✅ শুধু `Language` | সবচেয়ে টাইট; gap/আইকন ২–৪px ছোট |

`qa:visual` মোট **158 render** (১৬ পেজ টাইপ × ৮ প্রস্থ × ২ ভাষা, light + dark)
— **0 problem**। কোনো ক্লিপড টেক্সট, ওভারল্যাপিং কন্ট্রোল বা ভাঙা ছবি নেই।

---

## ১৬–২২. টেস্ট, বিল্ড ও অডিট ফলাফল

| চেক | কমান্ড | ফলাফল |
|---|---|---|
| Unit test | `npm test` | **78 / 78** (৯টি নতুন `tests/auth.test.mjs`) |
| Astro check | `npm run check` | **0 error / 0 warning / 0 hint** — 79 ফাইল |
| Production build | `npm run build` | **255 পেজ**, exit 0 |
| Link + policy | `npm run check:links` | 255 HTML, **57,118** internal link, **0 problem** |
| Visual QA | `npm run qa:visual` | **158 render**, **0 problem** |
| Interaction QA | `npm run qa:interaction` | **51 / 51** |
| Cross-browser | `npm run qa:cross` | **54 render** × Chromium/Firefox/WebKit, **0 problem** |

### নতুন টেস্ট (`tests/auth.test.mjs`)
1. env ছাড়া "not configured" রিপোর্ট করে, ৪টি কী-ই missing দেখায়
2. `.env.example`-এ চারটি ভেরিয়েবল **খালি placeholder** হিসেবে আছে
3. Google একমাত্র provider; ৮টি নিষিদ্ধ API কোথাও নেই
4. Supabase dependency বা সোর্সে নেই
5. Profile পেজ কখনো ভুয়া signed-in অবস্থা দেখায় না
6. CSP-তে Firebase/Google origin-গুলো আছে
7. COOP ঠিক `same-origin-allow-popups`
8. হেডার ভাষা বাটনে দৃশ্যমান "Language" শব্দ (bn/en দুটোই)
9. ফোন breakpoint শুধু current/sep/chevron লুকোয়
10. রেজিস্ট্রির প্রতিটি অঞ্চলের নিজস্ব ছবি আছে

### Visual QA-তে ধরা পড়া ও ঠিক করা
`profile` পেজে "1 broken img" — কারণ অ্যাভাটার `<img>`-এর `src` নেই যতক্ষণ
অ্যাকাউন্ট না জানা যায়। সমাধান: `qa-visual.mjs` এখন **`src` ছাড়া** `<img>`-কে
broken ধরে না (এমন ছবি কিছুই request করে না)। পুনরায় চালিয়ে 158/158 পরিষ্কার।

### Interaction QA-তে ধরা পড়া ও ঠিক করা (৩টি)
| চেক | কারণ | সমাধান |
|---|---|---|
| ভাষা বাটনের লেবেল | লেবেল এখন `Language : English` | regex-এ আপডেট, শব্দ + ভাষা দুটোই দাবি করে |
| বাংলা লেবেল | একই | `ভাষা : বাংলা` |
| নেভি গ্রেডিয়েন্ট | গ্রেডিয়েন্ট এখন `.header-nav-inner`-এ | selector আপডেট |

---

## ২৩. নিরাপত্তা — যা করা হয়েছে ও যা সীমা

### করা হয়েছে
- **COOP:** `same-origin` → `same-origin-allow-popups` (popup OAuth-এর জন্য
  প্রয়োজনীয়; `same-origin` থাকলে popup সেশন হারায়)।
- **CSP:** ঠিক যতটুকু দরকার ততটুকু origin যোগ —
  `script-src`: `apis.google.com`, `www.gstatic.com`, `www.google.com`;
  `connect-src`: `identitytoolkit`, `securetoken`, `www.googleapis.com`,
  `firebaseinstallations`; `frame-src`: `*.firebaseapp.com`,
  `accounts.google.com`, `apis.google.com`, `www.google.com`;
  `img-src`: `https://*.googleusercontent.com`, `www.gstatic.com`;
  `worker-src 'self' blob:`।
- **কোনো নতুন ডেটাবেস নেই**, তাই Firestore Rules-এর প্রশ্নই ওঠে না। ভবিষ্যতে
  যোগ করলে Rules বাধ্যতামূলক — ডকুমেন্টে লেখা।
- সিক্রেট ফ্রন্টএন্ডে নেই; `PUBLIC_*` শুধু পাবলিক আইডেন্টিফায়ার।

### সীমা (সৎভাবে)
- **`'unsafe-inline'` এখনো আছে।** Astro-র static বিল্ড inline `<style>` ও inline
  bootstrap script তৈরি করে; nonce/hash নীতির জন্য per-request সার্ভার দরকার।
  তাই **nonce/hash প্রয়োগ করা হয়নি** — এটা ভাঙত, আর "সার্টিফায়েড" দাবি করা
  হয়নি।
- **`npm audit`: ৫টি build-time advisory** (Astro-র zod/zod-to-ts, esbuild,
  sharp/libvips)। প্রতিটির সমাধান breaking major (Astro 7 / sharp 0.35) —
  **unsafe major upgrade করা হয়নি**, কারণ এটি এই রিলিজের পরিধির বাইরে ও আলাদা
  টেস্টযোগ্য কাজ। কোনোটি ব্রাউজারে পৌঁছায় না; Astro-র `define:vars` XSS
  advisory আমাদের কোডে reachable নয় (কোথাও `define:vars` নেই)।
- আসল ডিভাইস ও স্ক্রিন-রিডার টেস্ট হয়নি।

---

## ২৪. ডিপ্লয়মেন্ট

| ধাপ | স্ট্যাটাস |
|---|---|
| ব্র্যাঞ্চ ও কমিট | ✅ `release/v2.0.0` @ `f4d2ddb` (+ রিপোর্ট কমিট `6a184da`) |
| Push / PR | ✅ **PR #6** — https://github.com/jubyarmolla87-dev/FIWFH/pull/6 |
| Vercel preview build | ✅ সফল (`F7WD2R3LqGTLKBcQFt7oJdroPR4B`) |
| Merge to `main` | ✅ merge commit **`a262bb1`** |
| Vercel production build | ✅ সফল (`F47DDQvs1eivr6v4NTjjFPtFKE1f`) |
| `npm run qa:live` | ✅ **32 / 32** |
| প্রোডাকশন যাচাই | ✅ 2.0.0 সত্যিই সার্ভ হচ্ছে (§২৪.২) |

লাইভ অডিটে যা যাচাই হয়েছে: রুট, `/en/*` 308 redirect, `lang`, canonical/hreflang/OG/RSS
হোস্ট, নিরাপত্তা হেডার, noindex সমন্বয়, `/profile/` noindex, `/community/`
indexable, ২২৮-URL sitemap, ১২৩টি crawled link, 390/1440 render, dark mode,
ভাষা মেনু ও চাকরির ভাষা ফিল্টার।

### ২৪.১ `qa:live` — ৩২টি চেকের ফলাফল

```
PASS  every required route answers 200
PASS  unknown URLs return 404  — 404
PASS  /en/ permanently redirects to /  — 308 → /
PASS  /en/jobs/ permanently redirects to /jobs/  — 308 → /jobs/
PASS  /en/guides/11-canada-jobbank/ permanently redirects to /guides/11-canada-jobbank/  — 308
PASS  canonical/OG/hreflang point at fiwfh.vercel.app (/)
PASS  canonical/OG/hreflang point at fiwfh.vercel.app (/bn/)
PASS  the root page is English  — en
PASS  the /bn/ page is Bengali  — bn
PASS  RSS item links point at the live host  — fiwfh.vercel.app
PASS  security headers are served  — missing: none
PASS  indexing state is coherent (noindex ⇔ no sitemap)  — noindex=false sitemap=200
PASS  demo labelling is visible while demo records are published
PASS  the profile page is served but stays noindex  — robots=noindex, nofollow
PASS  the community page is a real indexable page  — 200, 74,146 bytes
PASS  the sitemap lists URLs  — 228 URLs
PASS  the sitemap excludes /profile/
PASS  the sitemap includes the permanent community page
PASS  the sitemap includes the published Canada job and a new region
PASS  123 crawled links resolve
PASS  no horizontal overflow at 390px
PASS  no broken or alt-less images at 390px  — broken=0 noAlt=0
PASS  single h1 at 390px  — 1
PASS  no console or network errors at 390px
PASS  no horizontal overflow at 1440px
PASS  no broken or alt-less images at 1440px  — broken=0 noAlt=0
PASS  single h1 at 1440px  — 1
PASS  no console or network errors at 1440px
PASS  dark-mode toggle is deployed and works  — dark
PASS  the theme choice persists on reload  — dark
PASS  job-language filter is deployed and pre-applied from the URL  — ja, 1 card, chip "Japanese"
PASS  the language menu opens with both languages, 46 job languages and flags  — 46/46, 63 flags

32/32 live checks passed.
```

### ২৪.২ প্রোডাকশন সত্যিই 2.0.0 — আলাদা যাচাই

লাইভ HTML ও CSS বান্ডল সরাসরি খুলে দেখা হয়েছে (`https://fiwfh.vercel.app`):

| যাচাই | ফলাফল |
|---|---|
| CSS বান্ডলে Design 2 টোকেন | ✅ ২০টি `--d2-*`; `--d2-bg:#f4f8fc`, `--d2-blue:#0878d1`, `--d2-navy:#082b50`, `--d2-sky:#39a9f5`, `--d2-teal:#087f91`, `--d2-orange:#ff6b0a`, `--d2-yellow:#ffd52a`, `--d2-text:#10243a`, `--d2-muted:#526477`, `--d2-line:#dce6f0` — সব মিলে গেছে |
| হেডারে দৃশ্যমান "Language" | ✅ `lang-menu-word` উপস্থিত, লেবেল `Language: English` |
| `/profile/` অবস্থা | ✅ `disabled` বাটন + "Google sign-in is not configured" নোট, `auth-config` নেই (Vercel-এ env এখনো যোগ হয়নি — প্রত্যাশিত) |
| `/profile/` robots | ✅ `<meta name="robots" content="noindex, nofollow">` |
| `/regions/` নতুন ছবি | ✅ north-america, oceania, africa, latin-america — চারটিই 480px WebP রেফারেন্স করে |
| ছবির ফাইল | ✅ `region-oceania-480.webp` → 200, `image/webp` |
| hreflang | ✅ `/bn/`-এ `hreflang="bn` উপস্থিত |

> **সৎ নোট:** প্রোডাকশনে Google লগইন এখনো **নিষ্ক্রিয়** — কারণ চারটি
> `PUBLIC_FIREBASE_*` ভেরিয়েবল Vercel-এ যোগ করা হয়নি (§১৩)। এটি ব্যর্থতা নয়,
> ডিজাইন অনুযায়ী সৎ অবস্থা: বাটন disabled, কিছুই সিমুলেট হয় না।

---

## ২৫. বাকি কাজ — মালিকের জন্য

### ✅ সম্পন্ন (এই রিলিজে)
- Design 2 ভিজ্যুয়াল থিম, লেআউট/নেভিগেশন/রুট অপরিবর্তিত
- ভাষা সিলেক্টরে "Language" শব্দ — ডেস্কটপ ও 390/375/360px
- Google-only Firebase auth কোড, তিনটি সৎ অবস্থা, logout, persistence
- ৪টি নতুন region ছবি (৭/৭), লাইসেন্স রেজিস্টার
- UX: Level A/B লেবেল, বেতন hint, Clear-all, "এজেন্সি নয়" ঘোষণা
- ডকুমেন্টেশন: CHANGELOG, README, AGENTS, PROJECT_STATUS, AI_CONTEXT,
  TECHNICAL_LIMITATIONS, AUTH_SETUP, IMAGE_ASSET_SOURCES
- সব টেস্ট, বিল্ড, লিংক, visual/interaction/cross-browser অডিট

### 🟡 কোড সম্পূর্ণ, কনফিগারেশনের অপেক্ষায়
- **Google লগইন চালু করা** — ৪টি `PUBLIC_FIREBASE_*` + Google provider +
  authorized domains + redeploy। তারপর `docs/AUTH_SETUP.md` §৭।

### ⏳ মালিকের তথ্যের অপেক্ষায়
- WhatsApp ও Telegram গ্রুপ/চ্যানেল URL (Community)
- হিরোর দুই-ভ্রমণকারী ছবি (ঐচ্ছিক — লাইসেন্স-ক্লিয়ার হতে হবে)
- বাকি ৫২টি দেশের ছবি (ঐচ্ছিক)
- Google Form URL (contact/report) — এখনো ইমেইল ফলব্যাক

### 🟡 মুলতুবি (Deferred)
- ৫২টি দেশের ছবি — লাইসেন্স-স্পষ্ট সোর্স না পাওয়া পর্যন্ত
- CSP থেকে `'unsafe-inline'` সরানো — static আর্কিটেকচারে সম্ভব নয়
- ৫টি build-time advisory — আলাদা ব্র্যাঞ্চে major upgrade দরকার

### ⛔ ব্লকড
- **আসল Google OAuth পরীক্ষা** — Firebase প্রজেক্ট ছাড়া অসম্ভব
- **দুই ভ্রমণকারীর হিরো ছবি** — ইমেজ জেনারেশন উপলব্ধ নয়

---

## ২৬. সৎ সীমাবদ্ধতার সারসংক্ষেপ

1. আসল Google লগইন পরীক্ষা করা হয়নি — শুধু কোড ও দুই বিল্ড-স্টেট।
2. হিরোতে একজন ভ্রমণকারী (রেফারেন্সে দুজন)।
3. ৫২/৬১ দেশে ফলব্যাক প্যানেল।
4. CSP-তে `'unsafe-inline'` আছে; নিরাপত্তা সার্টিফিকেশন দাবি নেই।
5. আসল ফোন ও স্ক্রিন-রিডার টেস্ট হয়নি।
6. Lighthouse/performance মাপা হয়নি।
7. Community লিংক এখনো নেই — পেজ সৎভাবে "Coming Soon"।
