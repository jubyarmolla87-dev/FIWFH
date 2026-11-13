# ভবিষ্যতের আপডেট গাইড (Future Updates)

**প্রজেক্ট:** FIWFH
**তারিখ:** ২০২৬-১১-১১

এই ফাইলটি বলে দেয় ভবিষ্যতে সাইটে কিছু যোগ বা বদলাতে হলে **কোন ফাইল** সম্পাদনা
করতে হবে, এবং কোন নিয়ম ভাঙা যাবে না।

---

## ১. নতুন আসল চাকরি যোগ করা

1. `src/content/jobs/`-এ নতুন `.md` ফাইল তৈরি করুন (ফাইলের নাম = URL)।
2. `src/content/jobs/demo-construction-kuwait.md` কপি করে শুরু করা সহজ।
3. যেসব ফিল্ড বাধ্যতামূলক:

| ফিল্ড | নিয়ম |
| --- | --- |
| `status` | `published` |
| `verification` | `A` বা `B` (Level C কখনো প্রকাশ হবে না) |
| `demo` | `false` |
| `ownerApproved` | `true` — মানুষ যাচাই করার পরেই |
| `publishedAt`, `lastVerifiedAt` | `YYYY-MM-DD` |
| `deadline` | থাকলে ভবিষ্যতের তারিখ |
| `sources` | অন্তত একটি, `accessedAt` সহ |
| `applicationUrl` | আসল নিয়োগকর্তা/সরকারি লিংক |
| `eligibility` | `explicitly-open` বা `unclear` — `restricted` কখনো প্রকাশ হবে না |
| `eligibilityEvidence` | সোর্সের ঠিক যে বাক্যে যোগ্যতা বলা আছে (হুবহু) |
| `qualificationLevel` | `none` / `secondary` / `vocational` / `degree` |
| `qualificationEvidence` | শিক্ষা/দক্ষতার দাবির সোর্স বাক্য |

4. `summary`, `title`, `occupation`, `city`, `skills` — সব `{ bn, en }` জোড়ায়
   লিখুন, যাতে ইংরেজি পেজে বাংলা না আসে।
5. তারপর:

```powershell
npm run check
npm test
npm run build
npm run check:links
```

> **নিয়ম:** যাচাই না করা, সন্দেহজনক বা Level C চাকরি যোগ করবেন না।
> `demo: true` রেকর্ড আসল চাকরির মতো দেখতে হলেও সাইটে DEMO লেবেল ও `noindex` পায়।

---

## ২. নতুন দেশ যোগ করা

`src/data/countries.ts`-এ একটি এন্ট্রি যোগ করুন:

```ts
{
  id: 'new-country',
  slug: 'new-country',
  nameBn: '...',
  nameEn: '...',
  region: 'middle-east' | 'europe' | 'asia' | 'north-america'
        | 'oceania' | 'africa' | 'latin-america',
  code: 'XX',            // ISO 3166-1 alpha-2
  languages: ['en'],     // src/data/languages.ts-এর কোড
  aliases: ['...'],
  descriptionBn: '...',
  descriptionEn: '...',
}
```

এরপর পতাকা ফাইল নামাতে হবে:

1. `scripts/fetch-images.mjs`-এর `FLAGS` অ্যারেতে `xx` যোগ করুন।
2. `FLAG_NAMES`-এ দেশের নাম যোগ করুন।
3. `node scripts/fetch-images.mjs` চালান।

`src/data/images.ts`-এর `flagSrc()` নিজে থেকেই নতুন কোড ধরবে।

---

## ৩. নতুন পেশা (sector) যোগ করা

1. `src/data/sectors.ts`-এ এন্ট্রি যোগ করুন (`id`, `slug`, `nameBn`, `nameEn`,
   `aliases`, `descriptionBn`, `descriptionEn`, `order`)।
2. ছবি দরকার হলে:
   - `scripts/fetch-images.mjs`-এ `PHOTOS`-এ `sector-<id>` এন্ট্রি যোগ করুন
     (CC0/পাবলিক ডোমেইন হতে হবে, ওয়াটারমার্ক নয়);
   - `src/data/images.ts`-এ `PHOTOS` ও `SECTOR_PHOTOS`-এ একই id যোগ করুন;
   - `node scripts/fetch-images.mjs` চালান।
3. ছবি না দিলে `sectorPhoto()` হিরোর ছবি ফিরিয়ে দেবে — সাইট ভাঙবে না, কিন্তু
   ছবিটি প্রাসঙ্গিক হবে না, তাই ছবি যোগ করাই ভালো।

> হোমপেজের পেশা কার্ড হাতে লেখা নয় — ডেটা থেকে স্বয়ংক্রিয়ভাবে তৈরি হয়, তাই
> নতুন পেশা যোগ করলে আলাদা কিছু করতে হবে না।

---

## ৪. নতুন অঞ্চল যোগ করা

`src/data/regions.ts`-এ এন্ট্রি + `scripts/fetch-images.mjs`-এ `region-<id>` ছবি +
`src/data/images.ts`-এ `REGION_PHOTOS` ম্যাপিং। দেশগুলোর `region` ফিল্ড নতুন
অঞ্চলের id-তে বদলাতে হবে।

> `src/content.config.ts`-এর region enum `REGION_IDS` থেকে আসে, তাই নতুন অঞ্চল
> যোগ করলে schema আলাদা করে বদলাতে হয় না। ছবি না থাকলে `regionPhoto()` `undefined`
> ফেরায় এবং পেজে নেভি গ্লোব প্যানেল দেখায় — অন্যের ছবি ধার করা যাবে না।

---

## ৫. নতুন গাইড যোগ করা

1. `src/content/guides/`-এ `.md` ফাইল (নামের শুরুতে ক্রম, যেমন `11-...`)।
2. `order` ফিল্ড ক্রম নির্ধারণ করে।
3. ইলাস্ট্রেশন: `scripts/make-guide-art.mjs`-এর `GUIDES` অ্যারেতে
   `{ slug, accent, icon }` যোগ করুন, তারপর `node scripts/make-guide-art.mjs`।
4. `src/data/images.ts`-এর `GUIDE_ART`-এ slug যোগ করুন (না করলে `guideArt()`
   একই slug ধরে নেবে — ফাইলটি থাকলেই চলবে)।

> গাইডের মূল লেখা **বাংলায়** থাকবে। ইংরেজি পেজে স্বচ্ছ নোটিশ দেখানো হয়;
> মেশিন ট্রান্সলেশন যোগ করবেন না। অনুবাদ করলে হাতে, যাচাই করে করুন।

ইংরেজি body যোগ করতে `src/content/guides-en/<same-id>.md` তৈরি করুন। ফাইলটি না
থাকলে `/en/guides/…` বাংলা লেখাটাই নোটিশসহ দেখায়, আর গাইড কার্ডে "Bengali only"
ব্যাজ আসে — সেটাই সঠিক আচরণ।

---

## ৫ক. কমিউনিটি লিংক চালু করা (v1.8.0)

`/community/` পেজ তৈরি, কিন্তু WhatsApp/Telegram লিংক এখনো `null` — তাই কার্ডে
"Coming Soon" দেখায়। আসল লিংক পেলে:

1. `src/data/community.ts`-এ শুধু URL বসান।
2. `npm test` চালান — `tests/community.test.mjs` শুধু `wa.me`,
   `chat.whatsapp.com` ও `t.me` হোস্ট গ্রহণ করবে; অন্য ডোমেইন বিল্ড ফেল করাবে।
3. লিংক অনুমান করবেন না, নিজে গ্রুপ/চ্যানেল খুলে দেখা URL-ই বসান।

---

## ৬. ডিজাইন বদলানো

সব রঙ, ফন্ট, শ্যাডো, রেডিয়াস ও স্পেসিং `src/styles/global.css`-এর
প্রথম অংশে (`:root`) আছে। ব্র্যান্ড রঙ বদলাতে শুধু সেখানেই হাত দিন:

```css
:root {
  --navy: #12304a;
  --teal: #0f766e;
  --bg: #f6f8fa;
  /* ... */
}
```

কার্ডের ধরন বদলাতে সংশ্লিষ্ট ক্লাস (`.job-card`, `.sector-card`, `.guide-card`,
`.region-card`) সম্পাদনা করুন। পেজের গঠন বদলাতে `src/views/*.astro`।

> **নিয়ম:** `color`-এ কখনো `--navy` ব্যবহার করবেন না — শিরোনাম/লেখার জন্য
> `--ink` আছে। `--navy` শুধু গাঢ় প্যানেলের ব্যাকগ্রাউন্ড (ফুটার, CTA)।
> না হলে ডার্ক মোডে লেখা অদৃশ্য হয়ে যাবে।

### ডার্ক মোডের রঙ

ডার্ক থিম শুধু টোকেন বদলায় — `[data-theme="dark"]` ব্লকে:

```css
[data-theme="dark"] {
  --bg: #0a1017;
  --surface: #131d27;
  --ink: #e9f1f8;
  --text: #c4d2df;
  --line: #22303d;
  /* ... */
}
```

নতুন কম্পোনেন্ট বানানোর সময় শুধু টোকেন ব্যবহার করুন (`var(--surface)`,
`var(--line)`, `var(--ink)`) — হার্ডকোড করা `#fff` বা `#12304A` দিলে ডার্ক
মোডে ভাঙবে। `npm run build && node scripts/qa-visual.mjs` চালালে ডার্ক
মোডের স্ক্রিনশট ও কনট্রাস্ট মাপা হয়।

---

## ৭. ভাষা/লেখা বদলানো

সব ইন্টারফেস স্ট্রিং `src/i18n/ui.ts`-এ, তিনটি রূপে: `[mixed, bn, en]`।

- নতুন স্ট্রিং যোগ করলে তিনটি রূপই দিতে হবে (খালি রাখা যাবে না — টেস্ট ফেল করবে)।
- সংখ্যা/বহুবচন লিখতে `countLabel()` ব্যবহার করুন, হাতে `jobs` লিখবেন না।
- দিন বাকি: `daysLeftLabel()`; পড়ার সময়: `readingTimeLabel()`।

### চাকরিতে ভাষার শর্ত

```yaml
languageRequirement:
  bn: "জাপানি N4 বা তার বেশি"
  en: "Japanese N4 or above"
languages:
  - code: ja
    level: certified
    certificate: "N4"
```

নতুন ভাষা লাগলে `src/data/languages.ts`-এ এক লাইন যোগ করুন
(`code`, `nameBn`, `nameEn`, `native`)। কোডটি চাকরির ফাইলে ব্যবহার করলে
`npm test` যাচাই করবে সেটি রেজিস্ট্রিতে আছে কি না।

---

## ৮. ছবি বদলানো বা যোগ করা

1. ছবিটি অবশ্যই CC0, পাবলিক ডোমেইন বা স্পষ্টভাবে বাণিজ্যিক ব্যবহারের অনুমতিপ্রাপ্ত।
2. ওয়াটারমার্কযুক্ত বা সন্দেহজনক ছবি নয়।
3. `scripts/fetch-images.mjs`-এর `PHOTOS`-এ যোগ করুন (উৎস URL, লাইসেন্স,
   স্রষ্টা, পেজ, `alt` বাংলা+ইংরেজি)।
4. `src/data/images.ts`-এ একই এন্ট্রি।
5. `node scripts/fetch-images.mjs` — WebP ভ্যারিয়েন্ট তৈরি হবে এবং
   `docs/IMAGE_ASSET_SOURCES.md` নিজে থেকেই হালনাগাদ হবে।

---

## ৯. লঞ্চ করার আগে (owner action)

প্রিভিউ মোড এখন ইচ্ছাকৃতভাবে চালু আছে: `noindex`, ডেমো ডেটা, সাইটম্যাপ বন্ধ।
আসল লঞ্চের সময় `.env`-এ **শুধুমাত্র owner-এর অনুমতির পর**:

```
PUBLIC_SITE_STAGE=launch
PUBLIC_DEMO_MODE=false
PUBLIC_INDEXING_ENABLED=true
```

আরও:

1. সব ডেমো রেকর্ড সরানো বা `demo: false` না করা (আসল ডেটা দিয়ে প্রতিস্থাপন)।
2. `src/data/sources.ts`-এ BMET / BOESL / RAIMS-এর `urlConfirmed: true` করা।
3. `PUBLIC_CONTACT_FORM_URL` ও `PUBLIC_REPORT_FORM_URL` সেট করা।
4. `docs/CLOUDFLARE_DEPLOYMENT_BN.md` অনুযায়ী deploy।
5. deploy-এর পর আসল URL-এ আবার `qa-visual.mjs` চালানো (স্ক্রিপ্টে base URL
   বদলাতে হবে)।

---

## ১০. যা কখনো করবেন না

- লগইন, অ্যাকাউন্ট, CV আপলোড, পেমেন্ট, ব্যাকএন্ড/ডেটাবেস যোগ করা।
- চাকরিপ্রার্থীর কাছ থেকে টাকা নেওয়া বা “গ্যারান্টি” দাবি করা।
- Level C বা owner approval ছাড়া চাকরি প্রকাশ করা।
- ডেমো রেকর্ডকে আসল বলে দেখানো।
- মেশিন ট্রান্সলেশন দিয়ে গাইড অনুবাদ করে প্রকাশ করা।
- লাইসেন্সহীন ছবি ব্যবহার করা বা ছবি হটলিংক করা।
- `1 jobs` ধরনের সংখ্যা-ব্যাকরণ রেখে দেওয়া (চেক ধরবে)।
