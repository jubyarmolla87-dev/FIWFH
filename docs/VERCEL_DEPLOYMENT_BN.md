# Vercel ডিপ্লয় (বাংলা)

> **বর্তমান অবস্থা (১২ ডিসেম্বর ২০২৬):** সাইট লাইভ — প্রাইমারি ডোমেইন
> `https://fiwfhly.cv`; `https://fiwfh.vercel.app` একই Vercel প্রজেক্টে
> সেকেন্ডারি ডোমেইন হিসেবেও কাজ করে (সব canonical/OG/hreflang/RSS লিংক
> প্রাইমারি ডোমেইনের দিকে)। Vercel Production env-এ
> `PUBLIC_SITE_URL=https://fiwfhly.cv` সেট করে redeploy করতে হবে, আর
> রেজিস্ট্রারের DNS Vercel-এর দিকে পয়েন্ট করতে হবে।
> লাইভ অডিট `node scripts/qa-live.mjs` → **২৮/২৮ পাস** (canonical, হেডার,
> noindex, ডার্ক মোড, হেডারের ভাষা মেনু — ৩টি UI মোড + ৪৬টি চাকরির ভাষা সহ,
> `/profile/` noindex, `/community/` indexable, ৩৪২-URL sitemap)। বর্তমানে Vercel
> Git auto-deploy **বন্ধ** (`createDeployments = disabled`) — `main`-এ push করলে
> নতুন deployment তৈরি হয় না; প্রকাশের জন্য `npx.cmd --yes vercel deploy --prod`
> চালাতে হয় (২০২৬-১১-১৭ থেকে এই পদ্ধতি)।
>
> আগের পরিকল্পনা ছিল Cloudflare Pages; সেটি এখনো বিকল্প হিসেবে আছে
> (`docs/CLOUDFLARE_DEPLOYMENT_BN.md`)।

---

## ১. প্রজেক্ট সেটিংস

| সেটিং | মান |
|---|---|
| Framework preset | `Astro` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Root directory | *(খালি)* |
| Production branch | `main` |
| Node version | 20 বা 22 |

`astro.config.mjs`-এ `output: 'static'` ও `build.format: 'directory'`, তাই
Vercel-এর ডিফল্ট আচরণের সাথে মেলে — কোনো `builds` কনফিগ লিখতে হয় না।

---

## ২. Environment variables

Vercel → **Settings → Environment Variables**। Production ও Preview — দুটোতেই
একই মান দিন (না দিলে `src/data/site.ts`-এর ডিফল্ট চলবে)।

> **১.৭.০ থেকে স্টেজ স্বয়ংক্রিয়:** `PUBLIC_SITE_STAGE` না দিলে Vercel-এর নিজের
> `VERCEL_ENV` দেখে সিদ্ধান্ত হয় — production deployment হলে `launch`, বাকি সব
> ক্ষেত্রে `preview`। অর্থাৎ production ডিপ্লয় ইনডেক্স হবে, কিন্তু একই কমিটের
> preview ডিপ্লয় noindex-ই থাকবে। নিচের ভেরিয়েবলগুলো শুধু তখনই দরকার যখন এই
> আচরণ বদলাতে চান।

| নাম | এখনকার মান | নোট |
|---|---|---|
| `PUBLIC_SITE_URL` | `https://fiwfhly.cv` | **সবচেয়ে গুরুত্বপূর্ণ** — canonical, hreflang, OG, RSS সব এখান থেকেই |
| `PUBLIC_SITE_STAGE` | *(খালি)* | খালি থাকলে `VERCEL_ENV` থেকে ঠিক হয়; জোর করে `preview` রাখতে চাইলে এটি দিন |
| `PUBLIC_DEMO_MODE` | `false` (code default) | ২০২৬-১১-১৯ থেকে নিরাপদ ডিফল্ট `false`; ডেমো রেকর্ড প্রকাশের জন্য শুধু লোকাল টেস্টে সেট করুন |
| `PUBLIC_INDEXING_ENABLED` | *(খালি)* | খালি থাকলে launch-এ `true`, preview-তে `false`; জোর করে বন্ধ করতে `false` দিন |
| `PUBLIC_CONTACT_EMAIL` | `tanjilamim904@gmail.com` | |
| `PUBLIC_CONTACT_FORM_URL` | *(খালি)* | Google Form বানালে দিন |
| `PUBLIC_REPORT_FORM_URL` | *(খালি)* | |
| `PUBLIC_CF_ANALYTICS_TOKEN` | *(খালি)* | Cloudflare Web Analytics ব্যবহার করলে |

> `PUBLIC_SITE_URL` ভুল থাকলে Google ভুল ডোমেইন ইনডেক্স করবে। হোস্ট বদলালে
> এই ভেরিয়েবলটাও বদলাতে **এবং** Redeploy করতে হবে।

---

## ৩. Redeploy

### ড্যাশবোর্ড থেকে (সবচেয়ে সহজ)

1. Vercel → আপনার প্রজেক্ট → **Deployments**
2. সবচেয়ে উপরের (Production) ডিপ্লয়মেন্টের পাশে **⋯ → Redeploy**
3. "Use existing Build Cache" **বন্ধ** রাখুন (এনভায়রনমেন্ট ভেরিয়েবল বদলালে ক্যাশ এড়ানো দরকার)
4. **Redeploy** চাপুন — ১–২ মিনিট

### Git কানেক্ট করা থাকলে

Repo সংযুক্ত আছে, কিন্তু বর্তমানে **auto-deploy বন্ধ** — `main`-এ push করলেই
স্বয়ংক্রিয় বিল্ড হবে না। নতুন কোড/ডেটা প্রকাশ করতে হবে
`npx.cmd --yes vercel deploy --prod` দিয়ে (অথবা dashboard থেকে Redeploy)।
Git integration সাধারণ অবস্থায় ফেরত আনতে Settings → Git-এ setting ঠিক করুন —
সেটি আলাদা অনুমোদনসাপেক্ষ।

### CLI দিয়ে (ঐচ্ছিক)

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## ৪. হেডার ও ক্যাশ — `vercel.json`

`public/_headers` ফাইলটি **Cloudflare Pages-এর ফরম্যাট**; Vercel সেটি পড়ে না।
তাই Vercel-এর জন্য আলাদা `vercel.json` আছে, যেটি দেয়:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()`
- `Cross-Origin-Opener-Policy: same-origin`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `/_astro/*` → `public, max-age=31536000, immutable`
- `/images/*`, `/rss.xml`, `/robots.txt` → এক সপ্তাহ/এক ঘণ্টা ক্যাশ

> `_headers` ফাইলটা Cloudflare-এ ফিরলে কাজে লাগবে, তাই মুছবেন না।
> দুটো ফাইল আলাদা হোস্টের জন্য, একসাথে ক্ষতিকর নয়।

### যাচাই

```bash
curl -sI https://fiwfhly.cv/en/ | findstr /i "x-content-type x-frame referrer permissions"
```

CSP ইচ্ছাকৃতভাবে দেওয়া হয়নি: সাইটে ইনলাইন স্ক্রিপ্ট (থিম no-flash, JSON-LD) আছে,
তাই `unsafe-inline` ছাড়া CSP ভাঙবে, আর `unsafe-inline` দিলে সুরক্ষা নামমাত্র।

---

## ৫. ডিপ্লয়ের পরে যা যাচাই করবেন

1. **ক্যানোনিক্যাল** — `/en/` পেজের সোর্সে
   `<link rel="canonical" href="https://fiwfhly.cv/en/">` থাকতে হবে
   (`pages.dev` নয়)।
2. **hreflang** — তিনটি (`x-default`, `bn-BD`, `en`) এবং সবই `fiwfhly.cv`।
3. **RSS** — `https://fiwfhly.cv/rss.xml`-এ লিংক `fiwfhly.cv` হতে হবে।
4. **নতুন ফিচার** — হোমপেজে "জনপ্রিয় ভাষা" বিভাগ, হেডারে ডার্ক-মোড বাটন,
   `/jobs/?language=ja` ফিল্টার।
5. **হেডার** — উপরের `curl` কমান্ডে security হেডারগুলো দেখা যাবে।
6. **noindex** — লঞ্চের আগে প্রতিটি পেজে `noindex, nofollow` থাকবে, sitemap থাকবে না।
7. **টেস্ট** — লোকালি `npm run check && npm test && npm run build && npm run check:links && npm run qa:interaction`।

---

## ৬. ডোমেইন বদলালে (custom domain)

1. Vercel → Settings → **Domains** → ডোমেইন যোগ করুন, DNS নির্দেশনা অনুসরণ করুন।
2. `PUBLIC_SITE_URL` নতুন ডোমেইনে বদলান (যেমন `https://fiwfh.com`)।
3. **Redeploy** — নাহয় canonical পুরোনো হোস্টেই থাকবে।

---

## ৭. সাধারণ ভুল

| ভুল | ফল |
|---|---|
| `PUBLIC_SITE_URL` সেট না করা | canonical/OG/RSS ভুল হোস্টে (এখনকার অবস্থা) |
| শুধু env বদলে Redeploy না করা | পুরোনো বিল্ডই চলতে থাকবে |
| "Use existing Build Cache" চালু রেখে Redeploy | env পরিবর্তন নাও ধরা পড়তে পারে |
| `PUBLIC_INDEXING_ENABLED=true` তাড়াহুড়ো করে | ডেমো চাকরি সার্চে চলে আসবে |
| Vercel-এ `_headers` খোঁজা | ওটা Cloudflare-এর ফাইল, এখানে `vercel.json` |

---

## ৮. Cloudflare-এ ফিরতে চাইলে

`docs/CLOUDFLARE_DEPLOYMENT_BN.md` ধাপে ধাপে আছে। মনে রাখবেন:

- সেখানে `_headers` কাজ করবে, `vercel.json` করবে না।
- `PUBLIC_SITE_URL` তখন `https://fiwfh.pages.dev` (বা কাস্টম ডোমেইন) হবে।
- একই সময়ে দুই হোস্টে আলাদা canonical রাখবেন না — একটা বেছে নিন।

---

## ৯. "Blocked" ডিপ্লয়মেন্ট (আসল সমস্যা, ১২ নভেম্বর ২০২৬)

Vercel ড্যাশবোর্ডে ডিপ্লয়মেন্টের অবস্থা **Blocked** দেখালে এবং
`vercel inspect <url>` বললে:

> The deployment was blocked because Vercel couldn't find a Git account for the
> commit author.

কারণ: গিট কমিটের author ইমেইল Vercel/GitHub অ্যাকাউন্টের সাথে যুক্ত নয়।
এই প্রকল্পে কমিট হচ্ছিল `FIWFH Owner <tanjilamim904@gmail.com>` দিয়ে, কিন্তু
Vercel অ্যাকাউন্টের GitHub ইমেইল `jubyarmolla87@gmail.com` — তাই প্রতিটি
push ব্লক হচ্ছিল, সাইট ৮ ঘণ্টা পুরোনো বিল্ডেই ছিল।

**সমাধান (একবারই):**

```bash
git config user.name  "jubyarmolla87-dev"
git config user.email "jubyarmolla87@gmail.com"
git commit --amend --no-edit --reset-author   # যদি শেষ কমিটই ব্লকড হয়
git push --force-with-lease origin main
```

নতুন কমিট থেকে ডিপ্লয় স্বাভাবিকভাবে Ready হবে। যাচাই:

```bash
npx vercel ls
npx vercel inspect <deployment-url>
```

---

## ১০. v3.3.2 প্রোডাকশন ডিপ্লয় (১৭ নভেম্বর ২০২৬)

| আইটেম | মান |
|---|---|
| ভার্সন | v3.3.2 |
| কমিট | `bfcb1e71ddee043a185cd2aca94ddbf9dabec55a` |
| ডিপ্লয়মেন্ট ID | `dpl_DvizV8cREtSKkZbhtE29LsPid7U8` |
| ডিপ্লয় URL | `https://fiwfh-uu6vlngqg-jubayer15.vercel.app` |
| প্রোডাকশন URL | `https://fiwfhly.cv` |
| সময় | ২০২৬-১১-১৭ ০০:০৮ BST (২০২৬-১১-১৬ ১৮:০৮ UTC) |
| অবস্থা | READY, target `production` |
| Live QA | `npm run qa:live` — **33 / 33** |
| স্ক্রিনশট | ২৯টি production capture refresh করা হয়েছে |

Git-auto deploy কাজ না করার কারণ: Vercel-এ `gitProviderOptions.createDeployments = disabled`
এবং `disableRepositoryDispatchEvents = true` — অর্থাৎ repository সংযুক্ত ও Production Branch
`main` সঠিক হলেও push থেকে deployment তৈরি হচ্ছিল না (`e47f0d4`-এর পরে কোনো deployment নেই)।
এই সেটিং **পরিবর্তন করা হয়নি**; clean local checkout থেকে
`npx.cmd --yes vercel deploy --prod` চালিয়ে বিদ্যমান v3.3.2 কোড publish করা হয়েছে।
ভবিষ্যতে Git auto-deploy চাইলে dashboard-এ Git setting ঠিক করতে হবে — সেটি আলাদা অনুমোদনের অপেক্ষায়।