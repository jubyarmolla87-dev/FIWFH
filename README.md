# FIWFH — Free International Work Finding Helper

বিদেশে কাজ করতে ইচ্ছুক বাংলাদেশিদের জন্য একটি ফ্রি, বাংলা-প্রথম তথ্যপ্ল্যাটফর্ম।
এখানে বিভিন্ন দেশের **যাচাইকৃত** চাকরির তথ্য এক জায়গায় সাজানো থাকে, এবং ইউজার
মূল সোর্সে গিয়ে নিজে আবেদন করে।

> FIWFH কোনো রিক্রুটমেন্ট এজেন্সি নয়। আমরা ইউজারদের কাছ থেকে কোনো টাকা নিই না।

---

## প্রযুক্তি

| বিষয় | ব্যবহৃত হয়েছে |
|---|---|
| Framework | Astro 5 (static output) |
| ভাষা | TypeScript (strict) |
| ডিজাইন | সাধারণ CSS (custom properties) + ডিজাইন টোকেন |
| ছবি | CC0 ফটোগ্রাফ → WebP, নিজে আঁকা SVG ইলাস্ট্রেশন |
| কনটেন্ট | Markdown + Astro Content Collections + Zod |
| ইন্টারঅ্যাকশন | Vanilla JavaScript (কোনো framework নয়) |
| হোস্টিং | Vercel (static, ফ্রি) — Cloudflare Pages বিকল্প |
| টেস্ট | `node --test` + Playwright (Chromium) |

কোনো ডেটাবেস, ব্যাকএন্ড, লগইন বা পেমেন্ট নেই।

---

## ডিজাইন (v1.8.0)

- **লোগো** — গাঢ় নেভি টাইল, সাদা গ্লোব ও কমলা তির। একটাই SVG
  (`public/brand/fiwfh-mark.svg`) থেকে favicon, Apple touch icon, ম্যানিফেস্ট
  আইকন ও সোশ্যাল কার্ড তৈরি হয়।
- **হিরো** — নেভি প্যানেল, ইনলাইন গ্লোব/তির ইলাস্ট্রেশন, তার উপর ওভারল্যাপ করা
  সার্চ কার্ড (সত্যিকারের GET ফর্ম → `/jobs/`)।
- **হেডার নেভ** — ১২৮০px-এ এক সারিতে ১০টি লিংক; ১০২৪–১২৭৯px-এ "More"
  ডিসক্লোজার; তার নিচে হ্যামবার্গার প্যানেল। সার্চ বাটন একটি `<dialog>` খোলে,
  আর **My Profile** একটি অ্যাকশন বাটন।
- **দেশের কার্ড** — ৯টি প্রচারিত গন্তব্যের প্রতিটির জন্য আলাদা CC0 ছবি (একই
  ছবি দুই দেশে ব্যবহার হয় না), ছবির উপর পতাকা ও চাকরির সংখ্যা।
- **কমিউনিটি ও প্রোফাইল** — স্থায়ী `/community/` ও `/profile/` পেজ। দুটোই
  সৎ: কোনো গ্রুপ লিংক নেই, কোনো লগইন নেই, কোনো তথ্য সংগ্রহ হয় না।
- **ফুটার** — ৫টি কলাম (ব্র্যান্ড, Explore, Destinations, Job categories,
  Policies), মোবাইলে ৩৭৫px থেকে ২ কলাম।
- **৪০৪** — অন্য সব পেজের মতোই সলিড প্যানেল, মাঝখানে, সাথে ৪টি আসল শুরুর লিংক।
- সব রঙ ও স্পেসিং `src/styles/global.css`-এর CSS custom property; v1.8.0-এর
  নতুন সারফেস শুধু শেষে যোগ করা একটি `v18-` লেয়ারে, পুরোনো নিয়ম বদলানো হয়নি।

বিস্তারিত: [`CHANGELOG.md`](CHANGELOG.md) (1.8.0),
[`docs/reports/FIWFH-v1.8.0-final-report.md`](docs/reports/FIWFH-v1.8.0-final-report.md)
ও [`docs/IMAGE_ASSET_SOURCES.md`](docs/IMAGE_ASSET_SOURCES.md)।

---

## চালানো

```powershell
cd "D:\OC Ai agent all file\FIWFH all files"
npm install
npm run dev          # http://localhost:4321
```

## বিল্ড ও পরীক্ষা

```powershell
npm run check        # TypeScript + Astro diagnostics (0 error হতে হবে)
npm test             # ইউনিট টেস্ট (৬৮টি)
npm run build        # dist/ তৈরি (৩৮২ পেজ)
npm run check:links  # ভাঙা লিংক, ভাষা, alt ও সংখ্যা-ব্যাকরণ
npm run qa:visual        # ২৩৭টি বাস্তব ব্রাউজার রেন্ডার (লাইট + ডার্ক) + স্ক্রিনশট
npm run qa:interaction   # ৪২টি ইন্টারঅ্যাকশন চেক (ডার্ক মোড, ভাষা মেনু)
npm run qa:cross         # Chromium + Firefox + WebKit, ৫৪টি রেন্ডার
npm run qa:live          # লাইভ সাইট অডিট (২৮টি চেক) — নেটওয়ার্ক লাগে
npm run verify:sources   # প্রকাশিত চাকরির সোর্স আবার খুলে দেখা
npm run preview      # বিল্ড করা সাইট লোকালি দেখুন
```

বিস্তারিত ফলাফল: [`docs/BETA_TESTING_BN.md`](docs/BETA_TESTING_BN.md)।

## ফোল্ডার

```
src/
  content/jobs/     প্রতিটি চাকরি = একটি .md ফাইল
  content/guides/   বাংলা গাইড আর্টিকেল
  content/guides-en/ ইংরেজি গাইড আর্টিকেল (থাকলে)
  data/             site, regions, countries, sectors, sources, pages, images, languages
  i18n/             তিন ভাষার টেক্সট ও রাউটিং
  utils/            তারিখ, eligibility, বেতন, সার্চ, URL (সব টেস্টেড)
  components/       Header, Footer, JobCard, JobFilters…
  layouts/          MainLayout, ArticleLayout
  views/            প্রতিটি পেজের আসল কোড
  pages/            রাউট (catch-all + 404 + robots + rss)
  styles/           global.css — পুরো ডিজাইন সিস্টেম
public/images/      ফটো, পতাকা ও গাইড ইলাস্ট্রেশন (সব লোকাল)
scripts/            ছবি আনা, গাইড আর্ট, লিংক চেক, Playwright QA
docs/               সব নির্দেশনা (বাংলায়)
docs/screenshots/   QA স্ক্রিনশট ও রিপোর্ট
tests/              ইউনিট টেস্ট
```

## তিন ভাষা

| URL | মোড |
|---|---|
| `/` | বাংলা + English (মিশ্র) |
| `/bn/` | শুধু বাংলা |
| `/en/` | English only |

## ভাষার শর্ত ও ডার্ক মোড

- প্রতিটি চাকরিতে **ভাষার শর্ত** স্ট্রাকচার্ড ডেটা হিসেবে থাকে (যেমন
  `জাপানি · N4`, `জার্মান · B1`)। চাকরির কার্ডে চিপ, চাকরির পেজে বিস্তারিত,
  হেডারের ভাষা মেনুতে **৪৬টি চাকরির ভাষা — প্রতিটির দেশের পতাকা ও চাকরির
  সংখ্যা সহ** (`/jobs/?language=ja`), এবং হোমপেজে **জনপ্রিয় ভাষা** বিভাগ।
- **৬১টি দেশ, ৭টি অঞ্চলে** (মধ্যপ্রাচ্য ৬, ইউরোপ ৩১, এশিয়া ১৫,
  উত্তর আমেরিকা ২, ওশেনিয়া ২, আফ্রিকা ৩, ল্যাটিন আমেরিকা ২), প্রতিটির সাথে
  কাজের ভাষাগুলো বাঁধা; দেশের পেজ থেকে সরাসরি ভাষা ফিল্টারে যাওয়া যায়।
- যে ৪টি নতুন অঞ্চলের এখনো নিজস্ব ছবি নেই, তাদের পেজে নেভি গ্লোব প্যানেল
  দেখানো হয় — অন্য অঞ্চলের ছবি ধার করা হয় না।
- সাইটের ভাষা (মিক্সড / বাংলা / ইংরেজি) আর চাকরির ভাষা — দুটোই এখন হেডারের
  একটাই ড্রয়ারে, থিম বাটনের পাশের `ভাষা` বাটনে। মিক্সড ডিফল্ট; ফুটারে
  তিন-লিংকের সুইচার JavaScript ছাড়াও কাজ করে।
- হেডারে **ডার্ক মোড** বাটন। পছন্দ `localStorage`-এ থাকে; কিছু না বাছলে
  সিস্টেমের থিম অনুসরণ করে। পেজ লোডের আগেই থিম বসে, তাই সাদা ঝলক নেই।
- কীভাবে কাজ করে ও নতুন ভাষা যোগ করবেন:
  [`docs/THEME_AND_LANGUAGES_BN.md`](docs/THEME_AND_LANGUAGES_BN.md)।

## নীতি (সংক্ষেপে)

- যাচাইয়ের স্তর A / B / C — **স্তর C কখনো প্রকাশ হয় না**
- ড্রাফট কখনো স্বয়ংক্রিয়ভাবে প্রকাশ হয় না
- ডেডলাইন পার হলে চাকরি তালিকা থেকে সরে যায়
- প্রিভিউ মোডে সব পেজ `noindex` এবং কোনো sitemap নেই

বিস্তারিত: [`docs/VERIFICATION_POLICY_BN.md`](docs/VERIFICATION_POLICY_BN.md) এবং
[`AGENTS.md`](AGENTS.md)।

## ডিপ্লয়

লাইভ: `https://fiwfh.vercel.app` — ধাপ, env ভেরিয়েবল ও যাচাইয়ের চেকলিস্ট:
[`docs/VERCEL_DEPLOYMENT_BN.md`](docs/VERCEL_DEPLOYMENT_BN.md)।
Cloudflare Pages-এ ফিরতে চাইলে:
[`docs/CLOUDFLARE_DEPLOYMENT_BN.md`](docs/CLOUDFLARE_DEPLOYMENT_BN.md)।
