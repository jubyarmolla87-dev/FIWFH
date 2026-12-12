# Cloudflare Pages ডিপ্লয় (বাংলা)

> **নোট (১২ ডিসেম্বর ২০২৬):** প্রকল্পটি আপাতত **Vercel**-এ লাইভ
> — প্রাইমারি ডোমেইন `https://fiwfhly.cv`, সেকেন্ডারি `https://fiwfh.vercel.app`।
> এই ডকটি Cloudflare-এ ফিরতে চাইলে বা বিকল্প
> হিসেবে ব্যবহারের জন্য রাখা হলো — ধাপগুলো এখনো বৈধ। Vercel-এর নির্দেশনা:
> [`VERCEL_DEPLOYMENT_BN.md`](VERCEL_DEPLOYMENT_BN.md)।
>
> পার্থক্য: Cloudflare `public/_headers` পড়ে, Vercel `vercel.json` পড়ে।
> `PUBLIC_SITE_URL` সবসময় আসল হোস্টের সাথে মিলতে হবে।

---

## ১. অ্যাকাউন্ট

1. https://dash.cloudflare.com/sign-up — ফ্রি অ্যাকাউন্ট
2. ইমেইল ভেরিফাই করুন, 2FA চালু করুন

---

## ২. প্রজেক্ট তৈরি

1. **Workers & Pages → Create → Pages → Connect to Git**
2. GitHub অ্যাকাউন্ট কানেক্ট করুন, `FIWFH` রিপোজিটরি বেছে নিন
3. বিল্ড সেটিংস:

| সেটিং | মান |
|---|---|
| Project name | `fiwfh` |
| Production branch | `main` |
| Framework preset | `Astro` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | *(খালি রাখুন)* |

4. **Environment variables** (Production ও Preview দুটোতেই):

| নাম | মান |
|---|---|
| `PUBLIC_SITE_STAGE` | `preview` |
| `PUBLIC_DEMO_MODE` | `true` |
| `PUBLIC_INDEXING_ENABLED` | `false` |
| `PUBLIC_SITE_URL` | `https://fiwfh.pages.dev` |
| `PUBLIC_CONTACT_EMAIL` | `tanjilamim904@gmail.com` |
| `PUBLIC_CONTACT_FORM_URL` | *(খালি)* |
| `PUBLIC_REPORT_FORM_URL` | *(খালি)* |

5. **Save and Deploy**

---

## ৩. URL

ডিপ্লয় শেষে Cloudflare একটি ঠিকানা দেবে, সাধারণত:

```
https://fiwfh.pages.dev
```

> নামটি ইতিমধ্যে অন্য কেউ নিয়ে থাকলে Cloudflare অন্য নাম দিতে বলবে
> (যেমন `fiwfh-jobs.pages.dev`)। তখন `PUBLIC_SITE_URL`-ও সেই অনুযায়ী বদলান
> এবং আবার ডিপ্লয় করুন।

**গুরুত্বপূর্ণ:** ডিপ্লয় না হওয়া পর্যন্ত "সাইট লাইভ" বলবেন না। Cloudflare
যে URL দেবে সেটাই আসল।

---

## ৪. দৈনিক রিবিল্ড (Deploy Hook)

1. Pages প্রজেক্ট → **Settings → Builds & deployments → Deploy hooks**
2. **Add deploy hook** → নাম `daily` → branch `main`
3. যে URL পাবেন সেটি কপি করুন
4. GitHub → **Settings → Secrets → Actions** → নতুন secret:
   `CF_PAGES_DEPLOY_HOOK_URL` = ওই URL

এতে প্রতিদিন ০৪:০০ (বাংলাদেশ সময়) সাইট নতুন করে বিল্ড হবে এবং মেয়াদোত্তীর্ণ
চাকরি নিজে থেকে সরে যাবে।

---

## ৫. কাস্টম ডোমেইন (পরে)

যখন `.com` ডোমেইন কিনবেন:

1. Pages → **Custom domains → Set up a domain**
2. DNS রেকর্ড Cloudflare যা বলবে সেটাই দিন
3. Environment variable `PUBLIC_SITE_URL` নতুন ডোমেইনে বদলান
4. `src/data/site.ts`-এ ব্র্যান্ড নাম বদলাতে চাইলে বদলান (এক জায়গা)
5. পুরোনো `pages.dev` ঠিকানা থেকে ৩০১ রিডাইরেক্ট রাখুন (কমপক্ষে ১ বছর)
6. Search Console-এ "Change of address" দিন

---

## ৬. লঞ্চের সময় যে সেটিংস বদলাবে

শুধু তখনই, যখন সত্যিই পাবলিক লঞ্চের সিদ্ধান্ত হবে:

| পরিবর্তন | আগে | পরে |
|---|---|---|
| `PUBLIC_SITE_STAGE` | `preview` | `launch` |
| `PUBLIC_DEMO_MODE` | `true` | `false` |
| `PUBLIC_INDEXING_ENABLED` | `false` | `true` |

এর আগে বদলাবেন না — তাহলে ডেমো তথ্য Google-এ চলে যাবে।

---

## ৭. সাধারণ সমস্যা

| সমস্যা | কারণ |
|---|---|
| Build fails: "InvalidContentEntryDataError" | কোনো `.md` ফাইলে নিয়ম ভাঙা আছে (ownerApproved, তারিখের ফরম্যাট) |
| সাইট খুলছে কিন্তু স্টাইল নেই | output directory `dist` নয় |
| ৪০৪ দেখাচ্ছে | `trailingSlash` অনুযায়ী শেষে `/` দিন |
| ডেমো তথ্য দেখা যাচ্ছে লঞ্চে | `PUBLIC_DEMO_MODE=false` দেননি |
