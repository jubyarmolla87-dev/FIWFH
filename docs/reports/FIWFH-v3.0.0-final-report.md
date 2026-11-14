# FIWFH v3.0.0 — চূড়ান্ত রিলিজ রিপোর্ট

**তারিখ:** 2026-11-14
**ব্র্যাঞ্চ:** `release/v3.0.0` → `main`
**PR:** #7 · **রিলিজ কমিট:** `5f9e850`
**বেস কমিট:** `b16adf4` (`main`, v2.0.0 ডিপ্লয়ের রেকর্ড) · **ব্যাকআপ ব্র্যাঞ্চ:** `backup/pre-3.0.0`
**লাইভ সাইট:** https://fiwfh.vercel.app — এখনো **2.0.0** সার্ভ হচ্ছে; 3.0.0 ডিপ্লয় হয়নি

> এই রিপোর্টের প্রতিটি সংখ্যা এই রিলিজে সত্যিই চালানো কমান্ডের আউটপুট থেকে নেওয়া।
> যা পরীক্ষা করা যায়নি, তা "পরীক্ষা করা হয়নি" বলেই লেখা আছে। কোনো ছবি "তৈরি করা
> হয়েছে" বা "সংগৃহীত হয়েছে" বলে দাবি করা হয়নি, যদি সত্যিই না হয়ে থাকে।

---

## ১. এক নজরে

| বিষয় | ফলাফল | স্ট্যাটাস |
|---|---|---|
| দেশ → কর্মপথ → কাজের ধরন → চাকরি আর্কিটেকচার | ৯টি পথ, ৫টি দেশ, ২৪টি নতুন পেজ | ✅ Completed |
| কর্মপথের পেজ (eligibility, পারমিট, ধাপ, সোর্স, সতর্কতা) | সম্পূর্ণ, দুই ভাষায় | ✅ Completed |
| কাজের ধরন (category) পেজ | ৩টি (কানাডা) — শুধু যেখানে আসল চাকরি আছে | ✅ Completed |
| চাকরি → কর্মপথ ম্যাপিং | ৩টি আসল চাকরি; ডেমো নিষিদ্ধ (schema + test) | ✅ Completed |
| যাচাই হয়নি এমন ৫৬ দেশ | সৎ "তথ্য যাচাই বাকি" প্যানেল, ভিসার নাম নেই | ✅ Completed |
| হোমপেজ রেফারেন্স পাস (CTA, trust, ৫ কার্ড, ৯ গন্তব্য) | সম্পূর্ণ | ✅ Completed |
| ডেমো ডেটা দিয়ে কাউন্টার ফোলানো | বন্ধ (দেশ, সেক্টর, ভাষা) | ✅ Completed |
| হিরো ছবি (দুই ভ্রমণকারী) | এক ভ্রমণকারী — কিছু আনা/বানানো হয়নি | ⛔ Blocked (asset নেই) |
| Country ছবি | ১১/৬১ — বাকি ৫০টিতে ফলব্যাক | 🟡 Deferred |
| Support FIWFH | তথ্যমূলক কার্ড, কোনো ডোনেশন লিংক নেই | ✅ Completed |
| Community লিংক | মালিকের তথ্যের অপেক্ষায়, "Coming Soon" | ⏳ Pending owner information |
| Firebase / Google লগইন | এই রিলিজে **স্পর্শ করা হয়নি** | ⏸ Out of scope |
| Unit test | **90 / 90** | ✅ Completed |
| `astro check` | 0 error / 0 warning / 0 hint (82 files) | ✅ Completed |
| Build | **279 pages** | ✅ Completed |
| Internal link | **63,031** — 0 problem | ✅ Completed |
| Visual QA | **182 render** — 0 problem | ✅ Completed |
| Interaction QA | **51 / 51** | ✅ Completed |
| Cross-browser QA | **66 render** (Chromium + Firefox + WebKit) — 0 problem | ✅ Completed |
| Vercel preview build | সফল; ভেতরের যাচাই SSO-তে আটকে | 🟡 Partially Completed |
| প্রোডাকশন ডিপ্লয় | হয়নি — মালিকের অনুমোদনের অপেক্ষায় | ⏳ Pending owner approval |

---

## ২. ব্র্যাঞ্চ, কমিট ও ফাইল

- **ব্র্যাঞ্চ:** `release/v3.0.0`, `main`-এর `b16adf4` থেকে কাটা।
- **ব্যাকআপ:** `backup/pre-3.0.0` (একই কমিটি) — `main`-এ কিছুই রিসেট বা force-push
  করা হয়নি।
- **পরিবর্তিত / নতুন ফাইল (৮৭টি tracked ফাইল পরিবর্তিত, `.cache/` বাদ):**

**নতুন**
```
src/data/work-routes.ts           ৯টি কর্মপথের রেজিস্ট্রি (কেন্দ্রীয় সোর্স)
src/views/RouteDetail.astro       route + category — একই ভিউ, দুই URL
tests/work-routes.test.mjs        ১২টি আর্কিটেকচার/ম্যাপিং টেস্ট
docs/reports/FIWFH-v3.0.0-final-report.md   এই রিপোর্ট
public/images/countries/country-canada*.webp          অটোয়া (CC0)
public/images/countries/country-united-kingdom*.webp  অক্সফোর্ড (CC0)
```

**পরিবর্তিত (প্রধান)**
```
src/content.config.ts             workRoute / workCategory + ৫টি validation নিয়ম
src/pages/[...path].astro         route ও category path generation
src/views/CountryDetail.astro     কর্মপথ কার্ড + "research required" প্যানেল
src/views/JobDetail.astro         কর্মপথ চিপ ও বিস্তারিত সারি
src/views/Home.astro              CTA, trust trio, ৫ কার্ড, ৯ গন্তব্য, ডেমো-মুক্ত কাউন্ট
src/i18n/ui.ts                    route.* ব্লক, routeKindLabel(), নতুন CTA/কার্ড স্ট্রিং
src/content/jobs/canada-*.md      তিনটি আসল চাকরিতে workRoute / workCategory
src/data/images.ts                country-canada, country-united-kingdom
scripts/fetch-images.mjs          দুটি CC0 ছবির এন্ট্রি
scripts/qa-visual.mjs             route, category, research country (182 render)
scripts/qa-cross-browser.mjs      দুটি route পেজ (66 render)
scripts/qa-interaction.mjs        ভাষা কার্ডে চাকরির সংখ্যা প্রত্যাশা বাদ
CHANGELOG / README / AGENTS / PROJECT_STATUS / docs/AI_CONTEXT /
docs/TECHNICAL_LIMITATIONS / docs/IMAGE_ASSET_SOURCES
docs/screenshots/*                182টি নতুন স্ক্রিনশট + QA_REPORT.md
```

**নতুন পেজ (২৪টি):** ৯টি route × ২ ভাষা = ১৮, ৩টি category × ২ ভাষা = ৬।

---

## ৩. নতুন আর্কিটেকচার: দেশ → কর্মপথ → কাজের ধরন → চাকরি

### ৩.১ কেন এই স্তর

আগে সাইটে ছিল শুধু **দেশ** আর তার নিচে **চাকরি**। মাঝের প্রশ্নটির উত্তর কোথাও
ছিল না: *"এই দেশে কোন ভিসা বা কর্মসূচির মাধ্যমে কাজ করা যায়, এবং সেই পথে কোন
ধরনের কাজ পড়ে?"* ব্যবহারকারীকে হয় ভিসার নাম অনুমান করতে হতো, নয়তো বাইরের
সাইটে যেতে হতো। v3.0.0 সেই ফাঁকটা ভরেছে — অনুমান দিয়ে নয়, সরকারি সোর্স দেখে।

### ৩.২ ডেটা মডেল

সব কর্মপথ একটি ফাইলে, `src/data/work-routes.ts`। প্রতিটি এন্ট্রিতে:

| ফিল্ড | কী রাখে |
|---|---|
| `id`, `slug`, `country` | স্থায়ী আইডি (`japan-ssw`), URL-সেফ slug, দেশের আইডি |
| `kind` | `work-visa` / `employer-sponsored` / `training-programme` / `volunteer-service` / `points-based` |
| `name`, `shortName`, `summary` | দুই ভাষার নাম ও সারসংক্ষেপ |
| `nature` | পথটি আসলে কী (FSJ/BFD-তে "এটি স্বেচ্ছাসেবা, ওয়ার্ক ভিসা নয়") |
| `eligibility`, `education`, `language` | কে আবেদন করতে পারেন, শিক্ষা, ভাষা |
| `age` | **শুধু** যেখানে সরকারি সোর্সে বয়স লেখা আছে |
| `salary`, `permit` | বেতনের ধরন ও ভিসা/পারমিটের বর্ণনা |
| `steps[]` | আবেদনের ধাপ, ক্রমে |
| `categories[]` | কাজের ধরন (`id`, দুই ভাষার নাম, নোট, সংশ্লিষ্ট sector) |
| `sources[]` | সরকারি পোর্টাল — নাম, URL, কী কভার করে |
| `warnings[]` | আবেদনের আগে যা জানা দরকার |
| `lastCheckedAt` | সর্বশেষ যাচাইয়ের তারিখ |

**URL কাঠামো**

```
/{lang}/countries/{country}/
/{lang}/countries/{country}/routes/{route}/
/{lang}/countries/{country}/routes/{route}/{category}/     ← শুধু চাকরি থাকলে
```

`src/pages/[...path].astro` রেজিস্ট্রি লুপ করে পথগুলো তৈরি করে। **category পেজ
তখনই তৈরি হয় যখন সেই ক্যাটাগরিতে অন্তত একটি যাচাইকৃত চাকরি ম্যাপ করা আছে** —
ফাঁকা "চাকরি" পেজ কখনো প্রকাশ হয় না। একই ভিউ (`RouteDetail.astro`) route ও
category দুই URL-এ কাজ করে, তাই যোগ্যতা/পারমিট/সতর্কতা ব্লক দুই জায়গায় আলাদা
হয়ে যেতে পারে না।

### ৩.৩ কোন ৯টি পথ, কীভাবে যাচাই করা হলো

সবগুলো 2026-11-14 তারিখে খোলা হয়েছে; প্রতিটির `lastCheckedAt` = `2026-11-14`।

| # | কর্মপথ | দেশ | ধরন | কাজের ধরন | সোর্স |
|---|---|---|---|---|---|
| 1 | SSW (Specified Skilled Worker) | জাপান | ওয়ার্ক ভিসা | food-service, food-manufacturing, nursing-care, construction, agriculture | ssw.go.jp, moj.go.jp/isa, mofa.go.jp |
| 2 | TITP (Technical Intern Training) | জাপান | প্রশিক্ষণ কর্মসূচি | food-manufacturing, agriculture, construction, food-service | otit.go.jp, moj.go.jp/isa, mofa.go.jp |
| 3 | Ausbildung | জার্মানি | প্রশিক্ষণ কর্মসূচি | baker, cook, electronics-technician, nursing | make-it-in-germany.com, arbeitsagentur.de, anerkennung-in-deutschland.de |
| 4 | Skilled Worker | জার্মানি | ওয়ার্ক ভিসা | nursing, engineering, it, hospitality | make-it-in-germany.com (skilled worker + Blue Card), anerkennung-in-deutschland.de |
| 5 | FSJ (Freiwilliges Soziales Jahr) | জার্মানি | **স্বেচ্ছাসেবা** | elderly-care, kindergarten, hospital | bmbfsfj.bund.de, make-it-in-germany.com |
| 6 | BFD (Bundesfreiwilligendienst) | জার্মানি | **স্বেচ্ছাসেবা** | care, environment, culture-sport | bundesfreiwilligendienst.de, bmbfsfj.bund.de |
| 7 | EPS (Employment Permit System) | দক্ষিণ কোরিয়া | ওয়ার্ক ভিসা | manufacturing, construction, agriculture, fishing | eps.go.kr (২ পেজ), hrdkorea.or.kr |
| 8 | TFWP (Temporary Foreign Worker Program) | কানাডা | নিয়োগকর্তা-স্পনসরকৃত | construction, food-service, hospitality, agriculture | canada.ca (IRCC + ESDC), jobbank.gc.ca |
| 9 | Skilled Worker | যুক্তরাজ্য | নিয়োগকর্তা-স্পনসরকৃত | health-care, construction, hospitality, it | gov.uk (visa + your job) |

**যাচাইয়ের নিয়ম**

- প্রতিটি URL HTTP দিয়ে খোলা হয়েছে। যে দুটি URL কাজ করেনি সেগুলো **সোর্স হিসেবে
  রাখা হয়নি**: `bamf.de/EN/` (ফেইল করে) এবং `ssw.go.jp/en/fields/` ও
  `otit.go.jp/english/` (404)। `bmfsfj.de` এখন `bmbfsfj.bund.de`-এ রিডাইরেক্ট
  করে, তাই নতুন ঠিকানাটাই লেখা হয়েছে।
- **বয়স** শুধু যেখানে সরকারি সোর্সে স্পষ্ট (যেমন SSW, EPS); বাকি পথে বয়সের ঘর
  বাদ দেওয়া হয়েছে, অনুমান করা হয়নি।
- **বেতনসীমা, ফি, প্রসেসিং সময়** ইচ্ছাকৃতভাবে লেখা হয়নি — এগুলো বদলায়। পথের
  পেজ "কী ধরনের শর্ত" বলে সরকারি পোর্টালে পাঠায়, যেখানে সর্বশেষ সংখ্যা থাকে।
- **FSJ ও BFD** `volunteer-service` ধরনের, এবং `nature` ফিল্ডে দুই ভাষায় স্পষ্ট
  লেখা যে এটি চাকরি বা সাধারণ ওয়ার্ক ভিসা নয়। একটি টেস্ট এটা পাহারা দেয়।
- **TITP ও Ausbildung** `training-programme` — "প্রশিক্ষণ" শব্দটি বাধ্যতামূলক,
  একটি টেস্ট তা যাচাই করে।

### ৩.৪ যাচাই হয়নি এমন ৫৬ দেশ

যে দেশের কোনো যাচাইকৃত পথ নেই, তার পেজে একটি ড্যাশড "তথ্য যাচাই বাকি /
Research required" প্যানেল থাকে। সেখানে **কোনো ভিসার নাম লেখা হয় না** — শুধু
বলা হয় যে আমরা এখনো সরকারি সোর্সে যাচাই করিনি, নিচের সরকারি সোর্স নিজে দেখতে
পারেন, অথবা যাচাই করা লিংক পাঠাতে পারেন। প্রতিবেশী দেশের ক্যাটাগরি কপি করা
হয়নি।

### ৩.৫ চাকরি → পথ ম্যাপিং

`workRoute` ও `workCategory` **ঐচ্ছিক** জব ফিল্ড। `src/content.config.ts` এ
পাঁচটি নিয়ম বলবৎ:

1. অজানা route id → বিল্ড ফেল।
2. route-এর দেশ আর চাকরির দেশ আলাদা → ফেল।
3. অজানা category → ফেল।
4. `workRoute` ছাড়া `workCategory` → ফেল।
5. **ডেমো রেকর্ড কোনো যাচাইকৃত পথে যুক্ত হতে পারবে না** → ফেল।

আজ মাত্র **৩টি আসল চাকরি** ম্যাপ করা: `canada-tfwp` → `food-service` (বেকার),
`construction` (নির্মাণ শ্রমিক), `hospitality` (রেস্টুরেন্ট ম্যানেজার)। ১২টি ডেমো
রেকর্ড ইচ্ছাকৃতভাবে unmapped।

---

## ৪. কর্মপথের পেজে কী থাকে (চাহিদা অনুযায়ী)

| চাহিদা | কোথায় |
|---|---|
| পথের নাম | `h1` + `shortName` চিপ |
| বর্ণনা | `summary` (লিড) + `nature` প্যানেল |
| যোগ্যতা | "কে আবেদন করতে পারেন" `dl` |
| শিক্ষাগত যোগ্যতা | `education` সারি |
| ভাষার প্রয়োজন | `language` সারি |
| বয়স (যদি প্রযোজ্য) | শুধু `age` থাকলে সারি |
| বেতন (নির্ভরযোগ্য হলে) | `salary` প্যানেল — সংখ্যা নয়, ধরন |
| ভিসা/পারমিট তথ্য | `permit` প্যানেল |
| আবেদনের প্রক্রিয়া | ক্রমিক `steps` |
| সংশ্লিষ্ট নির্দিষ্ট কাজ | `categories` গ্রিড (চাকরি থাকলে লিংক) |
| সরকারি তথ্য | `sources` তালিকা + `lastCheckedAt` |
| সরকারি নিয়োগকর্তা/আবেদন সোর্স | Job Bank / GOV.UK / canada.ca লিংক |
| সতর্কতা | `warnings` ব্লক + FIWFH পলিসি লাইন |

পেজের নিচে একই দেশের অন্য পথগুলোর চিপ এবং দেশের পেজে ফেরার লিংক থাকে।

---

## ৫. চাকরির পেজে কী যোগ হলো

- হিরোতে **কর্মপথ চিপ** (route পেজে লিংক) এবং **কাজের ধরন চিপ** (category
  পেজে লিংক, শুধু চাকরি খোলা থাকলে)।
- বিস্তারিত `dl`-এ **"কর্মপথ" সারি**: পথের নাম + কাজের ধরন।
- পুরোনো সব তথ্য অপরিবর্তিত: শিরোনাম, দেশ, নিয়োগকর্তা, শহর, বেতন, ঘণ্টা,
  অভিজ্ঞতা, শিক্ষা, ভাষা, স্পনসরশিপ (শুধু যাচাই থাকলে), বর্ণনা, ডেডলাইন, মূল
  নিয়োগকর্তার লিংক, ভেরিফিকেশন স্তর, সর্বশেষ যাচাইয়ের তারিখ।

---

## ৬. হোমপেজ — রেফারেন্স ছবির সাথে মিল

### ৬.১ যা যোগ বা বদলেছে

| এলিমেন্ট | আগে | এখন (3.0.0) |
|---|---|---|
| হিরো CTA | একটি বাটন, নিচে ফাঁকা | **"Find Jobs Now" + "Application Guide"** জোড়া |
| ট্রাস্ট আইটেম | ৪টি (Sources, Guides, Global, Free) | **৩টি** — Verified Sources / Bangladeshi-Friendly Guides / Free & Open for All |
| ফিচার কার্ড | ৫টি, ক্রম ও রঙ ভিন্ন | **রেফারেন্স ক্রমে ৫টি**: Browse Jobs (সবুজ), Visa & Immigration (কমলা), Guides & Resources (নীল), Join Community (বেগুনি), Support FIWFH (গোলাপি) |
| Support FIWFH | ছিল না | তথ্যমূলক কার্ড — **লিংক নয়**, "No donations" ট্যাগ |
| জনপ্রিয় গন্তব্য | ৫টি দেশ, "all countries" কার্ড গ্রিডে | **৯টি দেশ** (সৌদি, আমিরাত, কাতার, ওমান, মালয়েশিয়া, সিঙ্গাপুর, জাপান, জার্মানি, কানাডা), গ্রিডের ভেতরের all-countries কার্ড বাদ; হেডারে "View All" আছে |
| দেশ/সেক্টর কাউন্ট | ডেমো সহ | **শুধু আসল চাকরি**; কিছু না থাকলে অঞ্চলের নাম / "No live listing yet" |
| ভাষা প্যানেল | প্রতি ভাষায় চাকরির সংখ্যা | **সংখ্যা নেই** (ডেমো থেকে আসত), লিংক অপরিবর্তিত |
| শিরোনাম | জোর করে `<br />` | স্বাভাবিক প্রবাহ |

### ৬.২ রেফারেন্স থেকে যা **কপি করা হয়নি**

- বেল আইকন (কোনো নোটিফিকেশন সিস্টেম নেই)।
- "Tools" নেভ আইটেম (কোনো টুল পেজ নেই)।
- "2,350+ Jobs" ধরনের বানোয়া সংখ্যা — সাইটের প্রতিটি সংখ্যা নিজের রেকর্ড থেকে
  গোনা।
- নিচের অতিরিক্ত feature strip — একই তথ্য দুইবার দেখানোর দরকার নেই।

### ৬.৩ হিরো ছবি

**এই রিলিজে কোনো ছবি তৈরি বা সংগ্রহ করা হয়নি।** মালিকের দেওয়া আগের
এক-ভ্রমণকারী কম্পোজিটই রাখা হয়েছে (ল্যান্ডমার্ক, প্লেন, ব্যাকপ্যাকার)। রেফারেন্সে
দুই ভ্রমণকারী; এটি এই রিলিজের একমাত্র পরিচিত ভিজ্যুয়াল ঘাটতি, এবং কোথাও
"দুই ভ্রমণকারীর ছবি যোগ হয়েছে" বলে দাবি করা হয়নি।

### ৬.৪ ভিজ্যুয়াল তুলনা

`docs/screenshots/home-en-1440-full.png`, `home-bn-1440-full.png`,
`home-en-390-full.png` এবং ডার্ক ভ্যারিয়েন্ট সরাসরি দেখা হয়েছে। হেডার, হিরো,
কার্ড সারি ও গন্তব্য গ্রিড রেফারেন্সের ক্রম অনুসরণ করে; টেক্সট কাটা পড়েনি,
বাটন ভাঙেনি, ৩৬০px-এ অনুভূমিক স্ক্রল নেই (QA রিপোর্টে ০ problem)।

---

## ৭. ডেটা: কতগুলো চাকরি সত্যিই সক্রিয়

| ধরন | সংখ্যা | অবস্থা |
|---|---|---|
| আসল, যাচাইকৃত (Level A), `ownerApproved: true` | **৩** | প্রকাশিত, `JobPosting` JSON-LD সহ |
| ডেমো রেকর্ড | ১২ | প্রকাশিত কিন্তু স্পষ্টভাবে "DEMO" লেবেল, `JobPosting` নেই, sitemap-এ নেই |
| শুধু টেস্টের জন্য | ২ | `_draft-example`, `_level-c-example` — কখনো প্রকাশিত নয় |

`DEMO_MODE` ডিফল্টে `true`, তাই `/jobs/` এখন **১৫টি** তালিকা দেখায় (৩ আসল +
১২ ডেমো, প্রতিটি লেবেলযুক্ত)। `PUBLIC_DEMO_MODE=false` দিলে শুধু ৩টি আসল থাকে।
তিনটি আসল চাকরিই কানাডার Job Bank থেকে, এবং কোনোটিতেই স্পনসরশিপের দাবি নেই।

---

## ৮. রেসপন্সিভ ও ভিজ্যুয়াল যাচাই

`npm run qa:visual` — **১৮২ রেন্ডার**, ০ সমস্যা। ৮টি প্রস্থ
(360/375/390/414/768/1024/1280/1440), ২ ভাষা, হালকা + ডার্ক, **১৯ পেজ টাইপ**।
নতুন যুক্ত: route পেজ, route category পেজ, এবং "research required" দেশের পেজ
(ইতালি)।

`npm run qa:cross` — **৬৬ রেন্ডার** Chromium, Firefox, WebKit-এ (৩৯০ ও ১৪৪০px),
০ সমস্যা; দুটি নতুন route পেজ যুক্ত।

`npm run qa:interaction` — **৫১/৫১** চেক পাস (থিম, ভাষা মেনু, ফিল্টার, হেডার নেভ,
মোবাইল প্যানেল)।

যা দেখা হয়েছে: ৩৬০/৩৭৫/৩৯০px-এ "Language" শব্দটি দৃশ্যমান, কোনো টেক্সট/বাটন
কাটা পড়েনি, অনুভূমিক ওভারফ্লো নেই, ভাঙা ছবি বা কনসোল এরর নেই।

---

## ৯. টেস্ট, বিল্ড ও লিংক

| কমান্ড | ফলাফল |
|---|---|
| `npm test` | **90 / 90** (১২টি নতুন `tests/work-routes.test.mjs`) |
| `npm run check` | 0 error / 0 warning / 0 hint — **82 files** |
| `npm run build` | **279 pages** (255 + 24) |
| `npm run check:links` | **279 HTML**, **63,031** internal link, **0 problem** |
| `npm run qa:visual` | 182 render, 0 problem |
| `npm run qa:interaction` | 51 / 51 |
| `npm run qa:cross` | 66 render, 0 problem |

**নতুন ১২টি টেস্ট কী পাহারা দেয়:** id/slug-এর অনন্যতা ও URL-safety, দেশ ও সেক্টর
রেফারেন্স, দুই ভাষার কপি, https সোর্স, kind-এর ভাষা (স্বেচ্ছাসেবা ও প্রশিক্ষণ
নিজেকে সাধারণ ওয়ার্ক ভিসা বলতে পারবে না), lookup helper, চাকরির ম্যাপিং, ডেমো
নিষেধ, এবং প্রতিটি category পেজের পেছনে আসল চাকরি থাকা।

**জানা ব্যতিক্রম:** PowerShell-এ `npm run build`-এর exit code 1 দেখায়, কারণ
Firebase-অনুপস্থিতির একটি warning stderr-এ যায়; বিল্ড নিজে "Complete!" বলে এবং
279 পেজ তৈরি করে। এটি নতুন নয়।

---

## ১০. SEO, লিংক ও পলিসি অডিট

- ২৭৯টি পেজেই title, meta description, canonical, `html lang` আছে
  (`check:links` যাচাই করে)।
- নতুন route/category URL দুই ভাষায় hreflang সহ canonical পায়; sitemap-এ
  যুক্ত হয় (indexing চালু থাকলে)।
- `/profile/` এখনো sitemap-এর বাইরে, `noindex`; `/community/` indexable।
- প্রতিটি `<img>`-এ `alt` আছে; নতুন দুটি দেশের ছবিতে দুই ভাষার alt ও CC0
  লাইসেন্স রেকর্ড (`docs/IMAGE_ASSET_SOURCES.md`)।
- `JobPosting` JSON-LD শুধু তিনটি আসল চাকরির জন্য; ডেমো বা মেয়াদোত্তীর্ণ
  রেকর্ডে নেই।
- `target="_blank"` লিংকে `rel="noopener noreferrer nofollow"` আছে; বিল্ড
  আউটপুটে API-key-সদৃশ স্ট্রিং নেই।
- ভাষা-লিক চেক পাস: ইংরেজি পেজে বাংলা ইন্টারফেস টেক্সট নেই (তালিকাভুক্ত
  ব্যতিক্রম ছাড়া)।

---

## ১১. নিরাপত্তা ও সীমাবদ্ধতা

- **CSP-তে `'unsafe-inline'` এখনো আছে** — static বিল্ডে nonce/hash সম্ভব নয়।
  কোনো নিরাপত্তা সার্টিফিকেশনের দাবি নেই।
- `npm audit`-এ ৫টি build-time advisory (Astro/zod/esbuild/sharp); কোনোটিই
  ব্রাউজারে যায় না। ঠিক করতে Astro 7-এ major upgrade লাগবে — আলাদা কাজ।
- **৯টি পথ শুধু ৫টি দেশে; ৫৬টি দেশে নেই।** উপসাগরীয় দেশগুলো (সৌদি, আমিরাত,
  কাতার, ওমান, কুয়েত, বাহরাইন) এখনো যাচাই হয়নি — এটাই পরের সবচেয়ে দরকারি কাজ।
- **শুধু ৩টি চাকরি কোনো পথে যুক্ত।** জাপান/জার্মানি/কোরিয়া/যুক্তরাজ্যের পথে
  সৎভাবে "এখন কোনো যাচাইকৃত চাকরি খোলা নেই"।
- **কর্মপথের গবেষণা ডেস্ক-রিসার্চ, আইনি মতামত নয়।** কোনো অভিবাসন আইনজীবী বা
  দূতাবাস এটি পর্যালোচনা করেনি; পেজে ব্যবহারকারীকে সরকারি সোর্সে নিশ্চিত করতে
  বলা হয়।
- আসল ডিভাইস ও স্ক্রিন-রিডার পরীক্ষা এখনো বাইরে।
- কমিউনিটি গ্রুপ নেই — "Coming Soon", কোনো ভুয়া লিংক নেই।
- Firebase/Google লগইন এই রিলিজে **স্পর্শ করা হয়নি**; আগের সৎ unconfigured
  অবস্থাই আছে।

---

## ১২. ডিপ্লয়মেন্ট স্ট্যাটাস

- **প্রোডাকশন:** https://fiwfh.vercel.app — এখনো **2.0.0** (PR #6, merge
  `a262bb1`)। 3.0.0 ডিপ্লয় হয়নি।
- **PR #7** — https://github.com/jubyarmolla87-dev/FIWFH/pull/7
  (`release/v3.0.0` → `main`)।
- **Vercel preview build সফল** — `fiwfh-git-release-v300-jubayer15.vercel.app`
  ডিপ্লয় হয়েছে (Vercel status: success)।
- **Preview-এর ভেতরের বিষয়বস্তু যাচাই করা যায়নি:** প্রজেক্টে Vercel Deployment
  Protection (SSO) চালু, তাই unauthenticated রিকোয়েস্ট `vercel.com/sso-api`-তে
  302 হয় এবং পেজের বদলে "Log in to Vercel" আসে। এটা সাইটের বাগ নয় — সুরক্ষা।
  মালিক নিজের অ্যাকাউন্টে preview খুলে দেখতে পারবেন; অথবা bypass token /
  protection বন্ধ করলে স্বয়ংক্রিয় যাচাই চালানো যাবে।
- লোকাল বিল্ডের উপর পূর্ণ অডিট হয়েছে (২৭৯ পেজ, ১৮২ + ৬৬ + ৫১ ব্রাউজার চেক,
  ৬৩,০৩১ লিংক) — preview-এর জন্য আলাদা করে শুধু "বিল্ড সফল" প্রমাণিত।
- **মালিকের অনুমোদন ছাড়া `main`-এ merge করা হবে না।** অনুমোদনের পরে merge →
  প্রোডাকশন বিল্ড → `npm run qa:live` চালিয়ে ফলাফল জানানো হবে।

---

## ১৩. মালিকের জন্য পরবর্তী কাজ

1. **Preview দেখে অনুমোদন দিন** (PR লিংক), তারপর `main`-এ merge।
2. **উপসাগরীয় দেশগুলোর কর্মপথ** যাচাই করতে বলুন — সৌদি আরব, আমিরাত, কাতার,
   ওমান, কুয়েত, বাহরাইন। এগুলো ছাড়া অডিয়েন্সের বড় অংশ এখনো "তথ্য যাচাই বাকি"
   দেখছে।
3. **দুই ভ্রমণকারীর হিরো ছবি** দিন (অথবা বানানোর অনুমতি দিন) — একমাত্র পরিচিত
   ভিজ্যুয়াল ঘাটতি।
4. **WhatsApp/Telegram গ্রুপ লিংক** দিন — Community পেজ তখনই সত্যিকারের "Join"
   দেখাতে পারবে।
5. **Firebase প্রজেক্ট** (আলাদা ফেজ): `PUBLIC_FIREBASE_*` ও অনুমোদিত ডোমেইন
   যোগ না করা পর্যন্ত Google লগইন "কাজ করছে" বলা যাবে না।
6. ইচ্ছা হলে বাকি ৫০টি দেশের CC0 ছবি যোগ করা যেতে পারে — একটি করে, লাইসেন্স
   রেকর্ড সহ।

---

## ১৪. স্ট্যাটাস সারসংক্ষেপ

### ✅ Completed
- দেশ → কর্মপথ → কাজের ধরন → চাকরি আর্কিটেকচার, ৯টি পথ, ৫টি দেশ।
- route ও category পেজ (২৪টি নতুন পেজ), এক ভিউ থেকে।
- চাকরি → পথ ম্যাপিং, schema + test দিয়ে সুরক্ষিত।
- ৫৬টি দেশের সৎ "research required" প্যানেল।
- হোমপেজ রেফারেন্স পাস (CTA, trust trio, ৫ কার্ড, ৯ গন্তব্য)।
- ডেমো-মুক্ত কাউন্টার, ভাষা প্যানেলে সংখ্যা বাদ।
- দুটি নতুন CC0 দেশের ছবি (অটোয়া, অক্সফোর্ড) + লাইসেন্স রেকর্ড।
- ১২টি নতুন টেস্ট; ৯০/৯০ পাস; ২৭৯ পেজ বিল্ড; ০ লিংক সমস্যা; ১৮২ + ৬৬ + ৫১
  ব্রাউজার চেক পাস।
- ডকুমেন্টেশন হালনাগাদ (CHANGELOG, README, AGENTS, PROJECT_STATUS,
  AI_CONTEXT, TECHNICAL_LIMITATIONS)।

### 🟡 Partially Completed
- **দেশের ছবি ১১/৬১** — বাকি ৫০টিতে ফলব্যাক প্যানেল (লাইসেন্স-স্পষ্ট ছবি নেই)।
- **ভিজ্যুয়াল ফিডেলিটি** — হেডার/হিরো/কার্ড/গ্রিড মিলে, কিন্তু হিরোতে এক
  ভ্রমণকারী।
- **চাকরির কভারেজ** — ৩টি আসল চাকরি একটিমাত্র পথে (কানাডা); বাকি ৮টি পথে
  চাকরি নেই।
- **Vercel preview** — বিল্ড সফল, কিন্তু Deployment Protection (SSO) থাকায়
  স্বয়ংক্রিয় ব্রাউজারে পেজের বিষয়বস্তু যাচাই করা যায়নি; মালিকের অ্যাকাউন্টে
  খুলে দেখা দরকার।

### ⏳ Pending Owner Information
- WhatsApp/Telegram গ্রুপ URL (`src/data/community.ts`)।
- দুই ভ্রমণকারীর হিরো ছবি (অথবা বানানোর অনুমতি)।
- Contact/Report ফর্ম URL (`PUBLIC_CONTACT_FORM_URL`, `PUBLIC_REPORT_FORM_URL`)।
- প্রোডাকশন merge-এর অনুমোদন।

### ⏸ Deferred (এই ফেজের বাইরে, ইচ্ছাকৃত)
- Firebase প্রজেক্ট তৈরি, Google provider চালু, আসল OAuth পরীক্ষা।
- বাকি ৫০টি দেশের ছবি।
- উপসাগরীয় ও অন্যান্য দেশের কর্মপথ গবেষণা।
- স্কলারশিপ/বিশ্ববিদ্যালয় সেকশন।
- Astro 7 major upgrade।

### ⛔ Blocked
- **আসল Google লগইন** — Firebase প্রজেক্ট নেই; এই রিলিজে কোড অপরিবর্তিত।
- **দুই ভ্রমণকারীর হিরো ছবি** — অনুমোদিত অ্যাসেট নেই, ইমেজ জেনারেশন ব্যবহার
  করা হয়নি।
- **Community "Join" বাটন** — আসল গ্রুপ লিংক নেই, তাই ভুয়া লিংক বসানো হয়নি।
- **Preview-এর বিষয়বস্তু যাচাই** — Vercel SSO প্রোটেকশন; bypass token বা মালিকের
  সেশন ছাড়া অসম্ভব।

---

## ১৫. যাচাই করা বনাম যাচাই না করা

| যাচাই করা হয়েছে | কীভাবে |
|---|---|
| ৯টি কর্মপথের প্রতিটি সোর্স URL | HTTP খোলা, 2026-11-14 |
| প্রতিটি পথের eligibility/permit/steps | সরকারি পেজ থেকে লেখা, দুই ভাষায় |
| FSJ/BFD স্বেচ্ছাসেবা, TITP/Ausbildung প্রশিক্ষণ | `nature` কপি + টেস্ট |
| ৩টি আসল চাকরির সোর্স ও "who can apply" | আগের রিলিজের Job Bank রেকর্ড |
| প্রতিটি নতুন route/category URL | build + `check:links` + ব্রাউজার রেন্ডার |
| দুই দেশের ছবির লাইসেন্স | Wikimedia Commons CC0, রেকর্ডে লেখা |
| ৩৬০–১৪৪০px লেআউট, দুই থিম, দুই ভাষা | ১৮২ + ৬৬ রেন্ডার |

| যাচাই করা **হয়নি** | কারণ |
|---|---|
| আসল Google OAuth | Firebase প্রজেক্ট নেই |
| উপসাগরীয় দেশগুলোর ভিসা ক্যাটাগরি | এখনো গবেষণা করা হয়নি — তাই লেখাও হয়নি |
| বাকি ৫০টি দেশের ছবি | লাইসেন্স-স্পষ্ট সোর্স পাওয়া যায়নি |
| আসল ফোন ও স্ক্রিন-রিডার | এই ফেজের বাইরে |
| Lighthouse / throttled network | পরিমাপ করা হয়নি |
| কর্মপথের আইনি নির্ভুলতা | ডেস্ক-রিসার্চ; আইনজীবী/দূতাবাস যাচাই করেনি |

---

*এই রিপোর্টটি `CHANGELOG.md` §3.0.0, `PROJECT_STATUS.md` এবং
`docs/screenshots/QA_REPORT.md`-এর সাথে মিলিয়ে লেখা। কোনো সংখ্যা অনুমান নয়।*
