# FIWFH — চূড়ান্ত Development ও Production Release রিপোর্ট

**প্রজেক্ট:** FIWFH — Free International Work Finding Helper
**রিলিজ:** v3.3.1 (homepage correction — hero crop, phone hero, hero search, ENG/BN)
**তারিখ:** ১৬ নভেম্বর ২০২৬
**Production:** <https://fiwfh.vercel.app> (এখনও v3.3.0)
**রিপোজিটরি:** <https://github.com/jubyarmolla87-dev/FIWFH>
**Branch:** `main` (v3.3.0 = `6fe569c`; v3.3.1 = `2a94e46`, **deploy করা হয়নি**)
**PR:** — (সরাসরি `main`)

> এই রিপোর্টের প্রতিটি সংখ্যা বাস্তবে চালানো কমান্ড ও ডিপ্লয় করা সাইট থেকে
> নেওয়া। কোনো টেস্ট না চালিয়ে "pass" লেখা হয়নি, কোনো তথ্য, ছবি, চাকরি বা
> সাফল্য বানিয়ে লেখা হয়নি।

---

## এক নজরে

| বিষয় | ফলাফল |
|---|---|
| Unit tests | **94 / 94 pass** |
| Astro check | **0 error, 0 warning, 0 hint** (84 ফাইল) |
| Build | **279 page** |
| Internal link check | **64,151 link, 0 problem** |
| Visual QA (Chromium) | **190 render, 0 problem** (360–1920px, 10 width, 2 ভাষা, light+dark) |
| Interaction QA | **70 / 70 check pass** |
| Cross-browser QA | **66 render + 33 homepage check, 0 problem** (Chromium, Firefox, WebKit) |
| Apply Now QA | **54 / 54 check pass** (৩ real job + ১২ demo) |
| Live QA | 3.3.0-এ **32 / 32**; 3.3.1 deploy না হওয়ায় **চালানো হয়নি** |
| Production capture | v3.3.0-এর capture অপরিবর্তিত; v3.3.1-এর QA render `docs/screenshots/`-এ |
| সর্বশেষ কমিট | v3.3.0 = `6fe569c`; v3.3.1 = `2a94e46` (লোকাল) |
| Production স্ট্যাটাস | **v3.3.0 লাইভ; v3.3.1 লোকালি built ও tested, deploy বাকি** |

---

## 0. v3.2.0 — owner-এর reference layout v7 অনুযায়ী rebuild

Owner যে reference ছবি দিয়েছিলেন তার approved v7 mockup অনুযায়ী পুরো homepage
ও header নতুন করে সাজানো হয়েছে। কোনো চাকরি, সংখ্যা বা registry বদলায়নি —

- **Header:** owner-এর PNG logo lockup (`public/brand/fiwfh-logo.png`,
  background remove করে divider-এর আগে crop) + dark variant; divider ও
  "Global Jobs for Bangladeshi Professionals" লাইনটি আসল translated text;
  search এখন icon button যা আগের `#site-search` dialog খোলে (খালি
  country/sector select আর URL-এ যায় না); decorative bell একটি
  non-interactive `span`; nav 8 → **7 destination** (Visa & Migration +
  Resources → "Tools" dropdown)।
- **Homepage:** container 1400px; hero headline ~52px; purple gradient CTA;
  trust labels বড়; owner-এর 886×408 ছবি 56% width + পাতলা arc line;
  feature card-এর icon 34px (circle নেই); destination card বড় এবং সব সময়
  derived count ("0 jobs" সহ); পুরনো stats band-এর জায়গায় destinations-এর
  নিচে **five-figure strip** (3 verified jobs / 61 destinations / 11 guides /
  16 job sectors / 5 language filters); তারপর region chips, তারপর search
  card; 1180px-এর নিচে destination row-র জন্য functional scroll arrow।
- **Font:** Poppins 400–800 latin self-hosted (`public/fonts/`, OFL সহ);
  বাংলা আগের মতোই Hind Siliguri/Noto fallback।
- **Mobile fix:** bell + search icon 560px-এর নিচে লুকানো — না হলে 390px-এ
  search icon logo-র উপর বসে যেত (মাপা: সারিতে ~417px দরকার ছিল)।

---

## 0b. v3.2.1 — homepage quick-tools bar

Owner একটি WhatsApp স্ক্রিনশট দিয়ে জানান যে destination row-এর নিচের ৫টি
quick-tools tile (Job Alert / Save Jobs / Cost Calculator / Verify & Avoid
Scams / Job Insights) এখনো যোগ করা হয়নি। যোগ করা হয়েছে (`nav.hp-tools`,
commit `e114b89`):

| Tile | Link destination | Description-এ যা লেখা |
|---|---|---|
| Job Alert | `/community/` | "Join the update channels" — কোনো alert service নেই, তাই সত্যি বলা হয়েছে |
| Save Jobs | `/profile/` | "Your FIWFH account" — saved-jobs storage নেই, তাই account-এ নেওয়া হয়েছে |
| Cost Calculator | `/guides/01-official-cost-check/` | "Check the official costs" |
| Verify & Avoid Scams | `/verified/` | "Learn how to stay safe" |
| Job Insights | `/sectors/` | "Demand and salary by sector" |

- নতুন i18n key: `home.toolAlert…toolInsights` (bn/en), নতুন SVG icon:
  target/bookmark/calculator/chart (shield reuse)।
- Icon tone: blue/pink/teal/green/purple, dark-theme variant সহ; hover-এ
  tile সাদা।
- Responsive: ≤1100px সারিতে ২টি tile (divider বন্ধ), ≤760px এক কলাম।
- যাচাই: astro check 0/0/0, unit test 90/90, build 279 পেজ, link check
  63,593 clean, qa:visual 190 render clean, qa:interaction 64/64,
  cross-browser 33 homepage check 0 problem, live QA 32/32।
- Production screenshot আপডেট: `home-1440-full.png` ও `home-390-full.png` —
  bar-টি দেখা যাচ্ছে (desktop-এ এক সারি, mobile-এ এক কলাম)।
- Deploy: `e114b89` (Vercel success) ও `9156fdc` (screenshot, Vercel success)।

---

## 0c. v3.3.0 — নতুন logo, পরিষ্কার hero ছবি, Apply Now

Owner নতুন logo আর নতুন hero ছবি দিয়েছিলেন (`docs/new images/`)। দুটোই
inspect করা হয়েছে এবং যেটা asset-এ নেই সেটা বানানো হয়নি — spec-এ লেখা
"W-তে orange accent" ও "wordmark-এর উপরে বিমান" আসল logo-তে নেই, তাই
artwork-কেই অনুসরণ করা হয়েছে।

**Logo (`scripts/make-new-brand.mjs`):**
- ২১৭২×৭২৪ PNG → border flood-fill দিয়ে সাদা background সরানো (globe-এর
  ভিতরের সাদা grid line অটুট থাকে), তারপর trim।
- header lockup = mark + divider + FIWFH + sub-line; gradient ribbon কাটা,
  কারণ header ওই লাইনটাই আসল translated text হিসেবে দেখায়।
- dark theme-এর জন্য wordmark পুরো light ink-এ re-ink করা (নীল halo নেই)।
- full banner (`fiwfh-logo-full.png`) OG/footer-এর জন্য রাখা।
- favicon/manifest/compact phone lockup এখন hand-authored vector mark
  (`public/brand/fiwfh-mark.svg`) থেকে — নকল trace নয়, সরলীকরণ।

**Header:** desktop-এ নতুন lockup; ≤559px-এ compact mark + "FIWFH" লেখা —
আগের clipping (wordmark কেটে যাওয়া) আর নেই।

**Hero ছবি:** দেওয়া ছবির বাঁ দিকে ~৪৭% জুড়ে AI gibberish headline,
paragraph, fake logo আর দুটো fake button ছিল। Image edit/regenerate করা যায়নি
(`Insufficient credits`), তাই crop করা হয়েছে — শুধু পরিষ্কার ডান অংশ
(যাত্রী, টার্মিনাল, Departures সাইন, টাওয়ার) 480/640/886px WebP হিসেবে।
পেজে কোনো লেখা ছবির ভিতর থেকে আসে না — সব HTML/CSS।

**Hero layout:** search card feature card-এর নিচ থেকে hero-তে সরানো হয়েছে
(একই কাজ করা GET form, একই `#hero-q`)। desktop-এ ছবি ৫০%, tablet-এ centered
640px card, phone-এ 4:5 portrait crop — সব width-এ মানুষটি দেখা যায়।

**Feature card:** পাঁচটা রঙিন কার্ড → সাদা surface + এক-একটা রঙিন icon।
পেজে এখন একটাই visual hierarchy।

**Apply Now (Phase 7):** ডেটা মডেলে `applicationUrl` আগেই ছিল এবং schema
published real job-এর জন্য বাধ্যতামূলক। এই রিলিজে যোগ হয়েছে:
- application panel-এর শেষে দ্বিতীয় Apply Now (instructions পড়ার জায়গাতেই)।
- দুটোই `target="_blank" rel="noopener noreferrer nofollow"`, দুটোই গন্তব্যের
  host দেখায় ("Opens: jobbank.gc.ca")।
- demo/closed record-এ disabled control + সৎ ব্যাখ্যা।
- নতুন `npm run qa:apply` — **৫৪/৫৪** check (৩ real job, ১২ demo)।

**QA:** astro check 0/0/0 · unit test **93/93** · build 279 page ·
link check **63,593** clean · qa:visual 190 clean · qa:interaction **64/64**
(দুইবার) · qa:cross 66+33 clean · qa:apply **54/54** · live QA **32/32**।

**Deploy:** `6fe569c` → Vercel success; production screenshot নতুন করে তোলা
(`home-1440-full.png`, `home-390-full.png`)।

---

## 0d. v3.3.1 — homepage correction: hero crop, phone hero, hero search, ENG/BN

Owner-এর অনুমোদিত design অনুযায়ী শুধু homepage ও header-এর ভাষা নিয়ন্ত্রণ
ঠিক করা হয়েছে। কোনো চাকরি, নিয়োগকর্তা, বেতন, ভিসা নিয়ম, country/sector/route
record, canonical URL, hreflang, sitemap বা Apply Now গন্তব্য বদলায়নি।

**যা ঠিক করা হয়েছে:**

1. **Desktop hero crop.** ছবিটি `object-position: 58% 24%`-এ ছিল, ফলে 720×678
   band-এ উপরে ১৯px কাটা পড়ে চুলের মাথা কেটে যাচ্ছিল। এখন `50% 0%` — 1280, 1440
   ও 1920px-এ পুরো মাথা দেখা যায়; বাড়তি crop নিচের দিক থেকে (ব্যাগ) হয়।
2. **Phone hero ছবি.** 390px-এ ছবিটি copy, CTA, trust row ও search card-এর পরে
   y≈890-এ বসত — প্রথম screen-এ দেখা যেত না। 760px-এর নিচে wrapper দুটো
   `display: contents` দিয়ে flatten করে hero-কে এক grid করা হয়েছে: headline →
   lede → ছবি → CTA → trust → search। ছবি এখন y≈393-এ শুরু হয়ে 390×844
   screen-এ y≈841-এ শেষ হয়। HTML-এর একটি node-ও সরানো হয়নি।
3. **Phone hero search.** `.hp-hero-copy .hp-search` (দুই class) 980px ও 560px
   media query-র সাধারণ `.hp-search`-কে হারিয়ে দিচ্ছিল, তাই desktop-এর তিন
   column phone-এ টিকে থাকত — keyword field ৩৪px, input ৪px। এখন stacked rule-ও
   একই specificity ব্যবহার করে; 390px-এ field ৩২৮px এবং form `q` + `sector`
   নিয়ে `/jobs/`-এ যায়।
4. **Dark-mode phone header.** `[data-theme="dark"] .brand-logo-dark`
   (0,2,0) ≤559px-এর `.brand-logo-img { display:none }` (0,1,0)-কে হারিয়ে
   dark mode-এ পুরো raster logo ফিরিয়ে আনত এবং theme/language control-এর উপর
   overlap করত। phone rule এখন দুই variant-এর নাম নেয়।
5. **ভাষা নির্বাচক ENG / BN.** header-এর `Language: English` dropdown-এর বদলে
   সবসময় দৃশ্যমান দুটি link — `ENG` ও `BN`; চলমান ভাষা নীল pill
   (`aria-current="true"`)। প্রতিটি link একই পৃষ্ঠার নিজের ভাষার URL-এ যায়
   (`alternates(path)`), তাই route বদলায় না। English ডিফল্ট `/`-এ, বাংলা
   `/bn/`-এ; কোনো preference 저장 বা redirect নেই।
6. **পূর্ণ ভাষা drawer footer-এ.** ৪৬টি job language (flag + live count) ও দুটি
   site language আগের মতোই সব পৃষ্ঠা থেকে পাওয়া যায় — footer-এর
   "All languages" button একই drawer খোলে। footer-এর inline switcher-ও এখন
   `ENG / BN`।

**QA:** astro check 0/0/0 (84 ফাইল) · unit test **94/94** · build 279 page ·
link check **64,151** clean · qa:visual **190** clean · qa:interaction **70/70**
(৩টি নতুন check: header switch, deep route-এ BN→ENG round trip, phone hero
search) · qa:cross **66+33** clean · qa:apply **54/54**।

**Deploy:** করা হয়নি। Commit `2a94e46`। `npm run qa:live` deploy-এর পরে
চালাতে হবে; শেষ live audit (32/32) এখনও v3.3.0 (`6fe569c`)।

---

## A. Completed

### A.1 Bug fixing (এই রিলিজে ধরা পড়া ও ঠিক করা)

| # | সমস্যা | গুরুত্ব | সমাধান |
|---|---|---|---|
| 1 | Hero-র নতুন headline-এর পরে `home.heroTitleTail` খালি স্ট্রিং রয়ে যায়; `tests/i18n.test.mjs` খালি অনুবাদ ধরে ফেলে (১টি টেস্ট fail) | High | অব্যবহৃত `home.heroTitleTail` ও `home.heroKicker` key সম্পূর্ণ সরানো হয়েছে; টেস্ট আবার 90/90 |
| 2 | `.hp-feature.is-violet` ও `.hp-feature.is-purple` — একই রঙের দুটি duplicate rule | Low | duplicate rule সরানো হয়েছে |
| 3 | Hero ছবি পুরো প্রস্থ নিলেও `sizes` ছিল `58vw`, তাই ভুল WebP variant ডাউনলোড হচ্ছিল | Medium | `sizes="(min-width:1180px) 52vw, 100vw"` |
| 4 | Search card hero-র উপরে `-46px` overlap করত; নতুন full-bleed ছবির নিচে সেটি ভুল দেখাত | Medium | `margin-top: 24px` (মোবাইলে 18px) |
| 5 | `qa:visual` ইচ্ছাকৃত horizontal scroll strip-এর card-গুলোকে "viewport-এর বাইরে" ভুল রিপোর্ট করত (24 false problem) | Medium | scroll container-এর ভিতরের element exempt; তবে document নিজে viewport-এর চেয়ে চওড়া হলে আগের মতোই fail — ফল **190 render, 0 problem** |
| 6 | 1536px ও 1920px width QA-তে ছিল না (brief-এ বাধ্যতামূলক) | Medium | `WIDTHS`-এ যোগ; নতুন 8টি screenshot |
| 7 | Job filter-এর country/sector/verified/salary/clear-all/reset কোনো automated check ছিল না | Medium | `qa:interaction`-এ ১৩টি নতুন check |

**যাচাই করা কিন্তু কোনো সমস্যা পাওয়া যায়নি:** header-এর ৮টি nav item, সব dropdown ও
submenu destination, keyboard খোলা/বন্ধ, mobile panel, header search, language
drawer (46 ভাষা), theme toggle ও persistence, country/sector/verified/salary
filter, empty state, country → route → category → job লিংক চেইন, breadcrumb,
official source link, DEMO badge (12), expired job লেবেল, apply শর্ত, `JobPosting`
structured data (শুধু real job), canonical/hreflang/RSS, sitemap, console error,
broken image, missing alt, horizontal overflow।

### A.2 Homepage redesign ও Reference Image তুলনা

Reference image-এর সঙ্গে মিল (বাস্তব, দাবি নয়):

| Reference-এর অংশ | FIWFH-এ কী হয়েছে |
|---|---|
| দুই সারির header (উপরে logo/tagline/search/language/profile, নিচে rounded navy nav) | আগে থেকেই ছিল; ৮টি item, dropdown ও hierarchy অপরিবর্তিত, সব width-এ যাচাই করা |
| Hero-র ডান দিক জুড়ে বড় ছবি, background-এর সঙ্গে মিশে যাওয়া | **নতুন:** ছবি এখন hero band-এর ডান **52%** জুড়ে absolute, বাঁ দিকে বড় concave curve — rounded card আর নেই |
| বাঁ দিকে headline + description + ২টি CTA + trust | "Find Verified Foreign Jobs & Build **Your Global Career**"; brief-এর description; কমলা **Find Jobs Now** (briefcase + arrow) ও সাদা outline **Application Guide** (book) |
| ৩টি trust item | Verified Sources (সবুজ shield), Bangladeshi-Friendly Guides (teal community), Free & Open for All (কমলা bolt) — রঙিন গোল icon |
| ৫টি রঙিন কার্ড | Browse Jobs (সবুজ), Visa & Immigration (কমলা), Guides & Resources (নীল), Join Community (বেগুনি), Support FIWFH (গোলাপি) — centered, 46px গোল icon |
| এক সারিতে ৮টি দেশের কার্ড | UAE, Saudi Arabia, Qatar, Malaysia, Singapore, Germany, Canada, UK — পতাকা, সংক্ষিপ্ত নাম, **শুধু বাস্তব** job count |
| "View All Countries" | বর্ডারযুক্ত pill button, দেশের সূচি পেজে যায় |

Hero-র ছবি: hero band-এর নিচ পর্যন্ত বিস্তৃত, caption এখন ছবির উপর translucent
pill ("Illustration: AI-generated — not a specific person or employer."),
1180px-এর নিচে ছবিটি 16:9 banner হিসেবে নিচে নামে এবং caption সাধারণ লাইনে যায়।

#### Reference থেকে ইচ্ছাকৃত পার্থক্য (কপি করা হয়নি)

নিচের প্রতিটি পার্থক্য সচেতন সিদ্ধান্ত — অসম্পূর্ণতা নয়। কারণসহ লেখা হলো, যাতে
কেউ ভুলে "১০০% হুবহু মিল" না ভাবে।

| Reference-এ আছে | FIWFH-এ সিদ্ধান্ত | কারণ |
|---|---|---|
| Bell / notification icon | **যোগ করা হয়নি** | owner-এর আগের স্পষ্ট নির্দেশ; বাস্তব notification system নেই, তাই icon-টি fake হতো |
| "Tools" menu | **যোগ করা হয়নি** | FIWFH-এ "Tools" নামে কোনো বাস্তব feature নেই; nav-এর ৮টি item অপরিবর্তিত |
| নিচের ৫-আইটেম information strip (Job Alert, Save Jobs, Cost Calculator, Verify & Avoid Scams, Job Insights) | **তৈরি করা হয়নি**; সেই জায়গায় আগের ৫-আইটেম **বাস্তব** stats band আছে | Job Alert, Save Jobs ও Cost Calculator — তিনটিরই কোনো functionality নেই; শুধু দেখতে মিলিয়ে button বসানো মানে fake feature। Job Insights-ও আংশিক |
| Purple hero CTA | **কমলা** ("Find Jobs Now") | কমলা FIWFH-র নিজস্ব brand/logo-orbit রঙ; রঙ বদলালে বাকি site-এর primary button-এর সঙ্গেই অমিল হতো |
| "2,350+ Jobs" (UAE), "1,820+" (Saudi) ইত্যাদি | **কপি করা হয়নি**; Canada-তে **3** (বাস্তব), বাকি ৭ দেশে region নাম | Reference-এর সংখ্যাগুলো FIWFH-র যাচাই করা সংখ্যা নয়; ভুয়া job count নিষিদ্ধ |
| দুইজন traveller | **একজন** | brief-এ বলা আছে দুইজন বাধ্যতামূলক নয়; দুই-যাত্রীর licensed/AI ছবি পাওয়া যায়নি (F.1) |
| Globe logo, blue globe + orange orbit, tagline, vertical divider, brand description | **মূল asset-ই রাখা হয়েছে** | নতুন logo বানানো হয়নি; header-এর গঠনও অপরিবর্তিত |
| Header-এ search icon | **সম্পূর্ণ search bar** (input + button) | icon-only করলে বাস্তব search functionality লুকিয়ে যেত; header-এর বাকি সব উপাদান (language pill, My Profile) reference-এর মতোই |

সব মিলিয়ে: layout, রঙ, typography, spacing, card ও hero composition reference
অনুসরণ করে; যেখানে reference-এ ভুয়া data বা অস্তিত্বহীন feature ছিল, শুধু সেখানেই
সচেতনভাবে ভিন্ন।

### A.3 Header ও Navigation

- ৮টি item অপরিবর্তিত: Home, Jobs, Countries, Guides, Visa & Migration, Resources, Community, About FIWFH।
- সব dropdown/submenu-র নাম, ক্রম, destination ও hierarchy আগের মতোই; কোনো item যোগ, বাদ বা পুনর্বিন্যাস হয়নি।
- `qa:interaction`: nav bar-এ ৮টি item, active section, keyboard-এ disclosure খোলা, Escape-এ বন্ধ, mobile panel-এ সব link + profile, header search → `/jobs/?q=…` — সব pass।
- Reference-এর bell icon বা "Tools" যোগ করা হয়নি (owner-এর নির্দেশ)।

### A.4 Hero

- নতুন composition: full-bleed ডান ছবি, বাঁ দিকে বাঁকা edge, কোনো আলাদা card বা shadow নেই।
- Copy column সর্বোচ্চ **520px**, তাই কোনো width-এ লেখা ছবির বাঁকা edge-এ ঢোকে না (QA-তে geometry যাচাই করা)।
- 1180px-এ stack breakpoint; 1024/768-এ ছবি নিচে banner, মোবাইলে copy আগে।
- Bengali headline-এর জন্য আলাদা font-size ও line-height।
- ছবির alt দুই ভাষায়, caption দুই ভাষায়, `fetchpriority="high"`, `decoding="async"`, responsive `srcset` (640/960/1280/1671)।

### A.5 পাঁচটি Feature Card

- সব কার্ড centered: icon → title → short description; কোনো arrow নেই।
- Hover/focus state, dark mode, reduced-motion respect করে।
- **Support FIWFH** তথ্যমূলক কার্ড — কোনো donation button বা link নেই, বরং "NO DONATIONS" ট্যাগ ও লেখায় স্পষ্ট।
- **Join Community** কার্ড `/community/` পেজে যায়, যেখানে WhatsApp/Telegram "Coming Soon"।

### A.6 Country Destination Cards

- Desktop-এ ৮টি কার্ড এক সারিতে (grid 8 column)।
- প্রতিটি কার্ডে: নিজের দেশের ছবি, পতাকা, সংক্ষিপ্ত নাম, এবং **শুধুমাত্র বাস্তব** job count।
- Canada-এ **3 jobs** (৩টি verified Canada Job Bank posting); বাকি ৭টিতে বাস্তব vacancy নেই বলে job সংখ্যার বদলে region নাম দেখানো হয় — **কোনো ভুয়া সংখ্যা নেই**।
- 1180px-এর নিচে snap-scroll horizontal strip (132–148px কার্ড), partial card দেখিয়ে scroll বোঝানো হয়।
- নিচে "Or start from a region" chip সারি (৭টি region, বাস্তব country সংখ্যা)।

### A.7 Country → Work Route → Category → Job

- ৯টি route registry অপরিবর্তিত: Japan (SSW, TITP), Germany (Ausbildung, Skilled Worker, FSJ, BFD), South Korea (EPS), Canada (TFWP), United Kingdom (Skilled Worker)।
- **FSJ ও BFD** স্পষ্টভাবে "Volunteer service" — কাজ বা সাধারণ work visa নয়; পেজে ও warning-এ লেখা।
- Country page: overview, work routes, route description, eligibility, related guides, official sources, এবং যেখানে route নেই সেখানে "Research required"।
- Route page: route name, description, route type, eligibility, education, language, age (শুধু official source-এ থাকলে), visa/permit, application steps, job categories, specific jobs, official sources, warnings, last checked date।
- Category page শুধু সেখানে তৈরি যেখানে বাস্তব job আছে (Canada TFWP-এর ৩টি) — খালি category page নেই।
- বাকি **৫৬টি দেশে** "Work routes for this country are not verified yet" প্যানেল; অন্য দেশের visa system কপি করা হয়নি (Italy পেজে যাচাই করা)।
- নতুন real job যোগ করা হয়নি; ৩টি real + ১২টি DEMO অপরিবর্তিত।

### A.8 Country ও Region Image

- **সব ৭টি region**-এর নিজস্ব CC0 ছবি আছে (Middle East, Europe, Asia, North America, Oceania, Africa, Latin America) — লোকাল WebP, alt ও attribution সহ।
- **৬১টির মধ্যে ১১টি দেশের** নিজস্ব ছবি আছে; এক দেশের ছবি অন্য দেশে ব্যবহার করা হয়নি।
- এই phase-এ নতুন দেশের ছবি যোগ করার চেষ্টা করা হয়েছে (Wikimedia Commons CC0 probe); উপযুক্ত ও নিশ্চিত-লাইসেন্স ছবি পাওয়া যায়নি, তাই **কোনো অনিশ্চিত ছবি যোগ করা হয়নি** — বিস্তারিত F.3-এ।

### A.9 সব Page-এর Design Consistency

- Homepage-এর visual language (navy + sky gradient, rounded card, navy heading, কমলা primary button) বাকি সব page-এ আগে থেকেই ছিল; নতুন hero শুধু homepage-এর জন্য, অন্য page-এ জোর করে বসানো হয়নি।
- যাচাই করা page type: Homepage, Jobs, Job detail (demo + real), Country (route সহ ও research-required), Region, Work route, Route category, Sector, Guides index, Guide detail, Community, Profile, Verification, Contact, 404।
- 190টি render-এ কোনো page-এ horizontal overflow, broken image, missing alt বা console error নেই।

### A.10 UX ও Content Clarity

- প্রথমবার আসা ব্যবহারকারী বোঝে: FIWFH কী, এজেন্সি নয়, কোন দেশ/route/চাকরি বেছে নেবে, কী কী লাগবে, কোথায় আবেদন করবে, এবং scam থেকে কীভাবে বাঁচবে।
- Site-এ স্পষ্ট: FIWFH চাকরি দেয় না, visa guarantee করে না, কোনো application fee নেয় না; আবেদন original employer/official source-এ।
- নতুন popup, modal, animation বা অপ্রয়োজনীয় filter যোগ করা হয়নি।
- Empty state (job filter-এ শূন্য ফল), loading/disabled state (salary box currency না নিলে disabled + hint), error/404 page, এবং "no verified vacancy" state — সবই বাস্তব render-এ যাচাই করা।

### A.11 Responsive

- 1920, 1536, 1440, 1280, 1024, 768, 414, 390, 375, 360px — সব width-এ render (মোট 190)।
- কোনো গুরুত্বপূর্ণ লেখা, icon বা button কাটা যায়নি; document কোথাও viewport-এর চেয়ে চওড়া নয়।
- 1024/768-এ hero stack, 760-এ section head stack, 560-এ feature/sector এক কলাম, mobile-এ destination strip।

### A.12 Language

- English ডিফল্ট `/`, Bengali `/bn/`; browser language দেখে জোর করে Bengali করা হয় না।
- কোনো mixed page নেই — `/bn/` পেজে nav, hero, button, footer সব বাংলা (production screenshot-এ যাচাই)।
- Language control সবসময় লেবেলযুক্ত: English-এ "Language: English", Bengali-তে "ভাষা: বাংলা" (icon-only নয়; mixed-language এড়াতে বাংলা পেজে বাংলা শব্দ)।
- 390/375/360px-এ header, language drawer, nav — সব যাচাই।
- canonical, hreflang, sitemap, RSS অপরিবর্তিত ও লাইভে যাচাই করা।

### A.13 SEO

- Production-এ `robots: index, follow, max-image-preview:large`, preview bar নেই।
- Sitemap **252 URL**, `/profile/` বাদ, `/community/` ও নতুন route/category পেজ অন্তর্ভুক্ত।
- canonical/OG/hreflang সব `fiwfh.vercel.app` হোস্টে; `/en/*` → 308 permanent redirect।
- `JobPosting` structured data শুধু সম্পূর্ণ, real, eligible job-এ; demo নয়।

### A.14 Documentation

- `CHANGELOG.md` — 3.1.0 এন্ট্রি।
- `PROJECT_STATUS.md` — নতুন সংখ্যা ও অবস্থা।
- `docs/TECHNICAL_LIMITATIONS.md` — v3.1.0 limitation সেকশন।
- `docs/screenshots/QA_REPORT.md` — 190 render-এর টেবিল।
- এই রিপোর্ট: `docs/reports/FIWFH-final-production-report.md`।

---

## B. Testing Results

### B.1 Automated

| কমান্ড | ফলাফল |
|---|---|
| `npm.cmd test` | **90 / 90 pass**, 0 fail |
| `npm.cmd run check` | **0 error, 0 warning, 0 hint** (82 ফাইল) |
| `npm.cmd run build` | **279 page** built, "Complete!" |
| `npm.cmd run check:links` | 279 HTML, **63,025 internal link**, সব integrity check pass |
| `npm.cmd run qa:visual` | **190 render, 0 problem** |
| `npm.cmd run qa:interaction` | **64 / 64 check pass** |
| `npm.cmd run qa:cross` | **66 render + 33 homepage check** (Chromium/Firefox/WebKit), 0 problem |
| `npm.cmd run qa:live` | **32 / 32 check pass** (production) |

> নোট: PowerShell-এ `npm run build`-এর exit code 1 দেখায়, কারণ Firebase
> সম্পর্কিত একটি warning stderr-এ যায়; build নিজে "279 page(s) built" ও
> "Complete!" বলে এবং `dist/` সম্পূর্ণ।

### B.2 Visual QA (Chromium, 190 render)

- Width: 360, 375, 390, 414, 768, 1024, 1280, 1440, **1536**, **1920**
- ভাষা: English ও Bengali; theme: light (সব page) + dark (home, jobs, job detail, guide)
- Page type: 19 (home, jobs, job detail demo/real, country, country-new, research-required country, route, route category, region, region-new, sector, guides, guide detail, guide-new, community, profile, verification, contact)
- ফল: **horizontal overflow 0, broken image 0, missing alt 0, console error 0, failed request 0, contrast সব ≥ 4.5:1**

### B.3 Interaction QA (64 check)

Theme toggle (apply, persist, system preference, দুই ভাষায়), header language
drawer (2 site language + 46 job language + flag + search + Escape + Bengali
switch), language filter ও chip, homepage language card, country filter, sector
filter, verified-only filter (demo লুকায়), salary range → empty state, empty-state
reset, clear-all, reset button, Bengali filtered count, header search, ৮-item nav,
keyboard disclosure, Escape, mobile panel — সব pass।

### B.4 Cross-browser QA

11টি route × 2 width (390, 1440) × 3 engine = **66 render**, এবং প্রতিটি engine-এ
**11টি homepage check** (মোট **33**) — Chromium, Firefox, WebKit। যাচাই করা:
hero ছবি লোড ও ডান দিক জুড়ে থাকা (1440-এ 749px, right edge 1440/1440), ৫টি feature
card, Support card link নয়, ৮টি destination এক সারিতে ও 1440-এ scroll করে না,
390-এ strip সত্যিই scroll করে (৮টি card), search `GET /jobs/` form, "Language"
লেবেল, dark mode apply, country filter = 3। কোনো engine-এ horizontal overflow,
unloaded image, console error, failed request বা missing h1 নেই।

### B.5 Responsive ফল

| Width | ফল |
|---|---|
| 1920 | hero full-bleed, copy 520px, ৮টি destination এক সারি, overflow নেই |
| 1536 | একই, কোনো element কাটা নেই |
| 1440 | reference composition, ৮টি কার্ড, trust এক লাইনে |
| 1280 | একই, nav ও search ঠিক |
| 1024 | hero stack, destination snap strip, search ২-সারি |
| 768 | section head stack, ৩-কলাম feature grid, strip |
| 390 / 375 / 360 | header, hero, search, feature, destination strip, job card, footer — কোনো overflow বা কাটা লেখা নেই |

### B.6 Console, Image, Link

- Console/JS error: **0** (190 local render + 15 production capture)
- Broken image: **0**; alt ছাড়া image: **0**
- Broken internal link: **0** (63,025 link); live crawl: **115 link resolve**
- Production-এ preview bar নেই, `noindex` নেই, sitemap 200

### B.7 Production Page যাচাই (লাইভ)

`/`, `/bn/`, `/jobs/`, `/guides/`, `/community/`, `/countries/canada/`,
`/countries/canada/routes/tfwp/`, `/countries/canada/routes/tfwp/food-service/`,
`/jobs/canada-baker-bliss-gourmet/` — সব **200**, single h1, canonical ঠিক,
broken image 0, overflow 0, console error 0। `/jobs/`-এ ১৫টি কার্ড, তার মধ্যে
১২টি DEMO badge সহ।

এর সঙ্গে ১৪টি page type × ২ width (1440 ও 390) = **২৮টি render** sweep —
homepage, `/resources/`, `/regions/middle-east/`, `/sectors/construction/`,
`/verified/`, `/community/`, `/bn/guides/` সহ — সবগুলোতেই overflow 0, broken
image 0, console error 0। এদের **১৫টি production capture** (কয়েকটির full-page
সহ) `docs/screenshots/production/`-এ আছে।

### B.8 Screenshot

- Local sweep: `docs/screenshots/` (190টি render, `QA_REPORT.md` টেবিল সহ)
- Production: `docs/screenshots/production/` — home 1920/1440/390/375/360,
  home bn 1440/390, dark 1440, country, route, category, real job, jobs, guides,
  community (প্রতিটির full-page সহ)

---

## C. Deployment Results

| ধাপ | ফল |
|---|---|
| Branch | `release/v3.0.0` (v3.0.0 base + 3.1.0 commit) |
| Release commit | `b80a832` — "feat: reference hero, eight-destination row and a stronger QA suite (3.1.0)" |
| Push | `f4fc7b4..b80a832` → `origin/release/v3.0.0` |
| PR | **#7** — 3 commit, +4,017 / −467, Vercel check **success** |
| Merge | PR #7 → `main`, merge commit `5554816fcf1c6c1cea15566cc32456fde84dcf7c` |
| Vercel Preview | build **success** (`https://fiwfh-git-release-v300-jubayer15.vercel.app`) — Vercel Deployment Protection (SSO) চালু, তাই preview-র ভিতরের content যাচাই করা যায়নি; কোনো bypass করা হয়নি |
| Production deploy | merge-এর পর স্বয়ংক্রিয় build; ১৬:১৩ UTC-এ লাইভ সাইট নতুন বিল্ড দেখাতে শুরু করে |
| Docs deploy | `3f00eb4` (final report + docs) ও `da1a399` (QA tooling + report polish) → production deployment **success**; site code অপরিবর্তিত, লাইভ সাইটে 3.1.0-ই আছে |
| Production URL | <https://fiwfh.vercel.app> |
| Live QA | **32 / 32** pass — তিনবার চালানো হয়েছে (`3f00eb4` ও `da1a399` deploy-এর পরেও) |
| Production spot-check | 14 page type × 2 width = **28 render**, 0 problem |
| Production screenshot | `docs/screenshots/production/` (১৫টি capture + full-page) |

**Deployment blocker:** কোনোটি নেই। Preview-এর SSO protection একটি সীমাবদ্ধতা
(নিচে F.4), ডিপ্লয়ের বাধা নয়।

---

## D. Deferred for Later (ইচ্ছাকৃতভাবে বাদ)

এই তিনটি কাজ এই phase-এর scope-এর বাইরে ছিল এবং ইচ্ছাকৃতভাবে বাদ দেওয়া হয়েছে —
কোনো bug বা ভুলে বাদ পড়েনি।

1. **Firebase / Google Login** — Firebase project নেই, provider enable করা হয়নি,
   credential চাওয়া হয়নি, কোনো fake login বানানো হয়নি। `Profile.astro`,
   `auth-client.ts`, `firebase-config.ts` অপরিবর্তিত; সাইটে login সৎভাবে
   "unconfigured/disabled" অবস্থায় আছে। Production-এ login কাজ করছে বলে দাবি করা
   হয় না।
2. **WhatsApp / Telegram / Community integration** — কোনো group, channel, invite
   link বা fake Join button তৈরি করা হয়নি। `/community/` পেজ ও homepage কার্ড
   "Coming Soon" অবস্থায় আছে।
3. **Real Job Collection & Publication** — নতুন employer, salary, sponsorship
   claim, apply link বা job publish করা হয়নি। ৩টি real + ১২টি DEMO job অপরিবর্তিত;
   `ownerApproved`, verification level, DEMO/expired rule ও job schema অটুট।

---

## E. Pending Owner Information

| বিষয় | Owner-এর কী দরকার |
|---|---|
| Firebase | একটি Firebase project, Google provider enable, web app config (apiKey, authDomain, projectId) — `.env.local`-এ রাখতে হবে, commit নয় |
| Community | আসল WhatsApp/Telegram group বা channel-এর invite link; তারপর `src/data/community.ts`-এ URL যোগ করে "Coming Soon" সরানো যাবে |
| Real jobs | যাচাই করা employer/source ও publication approval; প্রতিটি job-এর official apply link, deadline ও evidence |
| Hero image | দুই traveller সহ licensed ছবি, অথবা image-generation credit — তাহলে reference-এর সঙ্গে শেষ visual gap-টাও বন্ধ হবে |
| Country photos | বাকি ৫০টি দেশের জন্য licensed ছবি (অথবা অনুমোদিত source), নাহলে fallback panel-ই থাকবে |

---

## F. Limitations (সৎ সীমাবদ্ধতা)

1. **Hero ছবি crop করা, retouch নয়।** Owner-এর দেওয়া নতুন ছবির বাঁ দিকে ~৪৭%
   জুড়ে AI gibberish headline, paragraph, fake logo ও দুটো fake button ছিল।
   Image edit/regeneration এই account-এ সম্ভব নয় (`Insufficient credits`), তাই
   বাঁ ৭৮০px কেটে শুধু পরিষ্কার ডান অংশ রাখা হয়েছে। ফলে **উড়ন্ত বিমানটি** আর
   ফ্রেমে নেই (সেটি কাটা অংশে ছিল), আর "Departures" সাইনটি ছবির ভিতরের AI-লেখা
   (পঠনযোগ্য ও সঠিক, কিন্তু site UI নয়)। কোনো পেজ-লেখা ছবি থেকে আসে না।
2. **Hero ছবি AI-নির্মিত, বাস্তব মানুষের ছবি নয়।** Caption দুই ভাষায় বলে
   "Illustration: AI-generated — not a specific person or employer." ছবি বদলালে
   caption-ও বদলাতে হবে।
3. **৬১টির মধ্যে ৫০টি দেশে নিজস্ব ছবি নেই।** ৭টি region ও ১১টি দেশের নিজস্ব CC0
   ছবি আছে; বাকি দেশ fallback globe প্যানেল দেখায়। এই phase-এ Wikimedia Commons-এ
   CC0 ছবি খোঁজা হয়েছে, কিন্তু ব্যবহারযোগ্য ও নিশ্চিত-লাইসেন্স ছবি মেলেনি;
   সুন্দর বিকল্পগুলো CC BY-SA ছিল, যার জন্য কার্ডে on-page credit দরকার — তাই
   কিছু যোগ করা হয়নি। এক দেশের ছবি অন্য দেশে বসানো হয়নি, কোনো URL বানানো হয়নি।
4. **Vercel Preview SSO-protected।** Preview deployment সফল, কিন্তু এর ভিতরের
   পেজ শুধু sign-in করা owner দেখতে পারেন; তাই preview-র content "verified" বলা
   হয়নি। Production-এ একই commit যাচাই করা হয়েছে।
5. **Google sign-in production-tested নয়।** Firebase project না থাকায় OAuth round
   trip চালানো সম্ভব নয়; শুধু unconfigured state ও source-level guard যাচাই করা।
6. **ভিসা/route তথ্য static snapshot।** প্রতিটি route-এ `lastCheckedAt` তারিখ আছে;
   immigration authority থেকে কোনো live feed নেই, তাই কয়েক মাস পরে তথ্য পুরোনো হতে
   পারে। পেজে official source link ও "check the latest figure" নোট আছে।
7. **Real job মাত্র ৩টি।** বাকি ১২টি DEMO, স্পষ্ট badge সহ; production-এও DEMO_MODE
   চালু, তাই এগুলো দেখা যায় — brief অনুযায়ীই রাখা হয়েছে।
8. **Header redesign নয়, reference-অনুযায়ী rebuild (v3.2.0)।** v3.1.0-এ header
   অপরিবর্তিত ছিল; v3.2.0-এ owner-এর reference অনুযায়ী PNG logo lockup, Tools
   dropdown (8→7 destination) ও decorative bell যোগ করা হয়েছে — bell-টি
   non-interactive `span`, কারণ বাস্তব alert system নেই।
9. **Lighthouse/performance score মাপা হয়নি।** ভুয়া performance সংখ্যা এড়াতে কোনো
   score দাবি করা হচ্ছে না।
10. **Real device ও screen reader test হয়নি।** QA সবই Playwright (Chromium,
    Firefox, WebKit) — বাস্তব ফোন বা NVDA/VoiceOver দিয়ে যাচাই বাকি।
11. **Bengali label:** "Language" শব্দটি English পেজে হুবহু আছে; Bengali পেজে
    mixed-language এড়াতে "ভাষা" ব্যবহৃত — control সবসময় লেবেলযুক্ত, icon-only নয়।

---

## শেষ কথা

এই রিলিজে FIWFH-এর homepage owner-এর reference-এর অনেক কাছাকাছি এসেছে, Country →
Work Route → Category → Job সিস্টেম সম্পূর্ণ ও যাচাই করা, সব page-এ design ও
responsive consistency বজায় আছে, এবং সাইটটি **সফলভাবে production-এ deploy হয়ে
লাইভ যাচাই করা হয়েছে** — <https://fiwfh.vercel.app>।

উপরের F সেকশনের সীমাবদ্ধতাগুলো (বিশেষত দুই-যাত্রীর hero ছবি, ৫০টি দেশের ছবি,
Firebase login, community link ও নতুন real job) পরের phase-এ owner-এর input নিয়ে
সম্পন্ন করার কাজ। v3.2.1-এ reference layout-এর শেষ missing অংশ — destination
row-র নিচের ৫-tile quick-tools bar — যোগ হয়েছে; এখন homepage-এর দৃশ্যমান
কাঠামো reference-এর সঙ্গে সম্পূর্ণ মিলে গেছে (শুধু ছবি-সংক্রান্ত সীমাবদ্ধতা
F.1–F.3 বাকি)।
