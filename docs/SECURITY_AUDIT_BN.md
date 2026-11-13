# সিকিউরিটি অডিট (Security Audit)

**প্রজেক্ট:** FIWFH · **সংস্করণ:** 1.7.0 · **তারিখ:** ২০২৬-১১-১৩
**ব্রাঞ্চ:** `redesign/corporate-ui` (preview, indexing বন্ধ)

> এই ডকুমেন্টে কোনো কী, টোকেন বা পাসওয়ার্ড নেই — শুধু ফলাফল ও সীমাবদ্ধতা।

---

## ১. Security headers

`vercel.json` (Vercel) এবং `public/_headers` (Cloudflare Pages) — দুই জায়গায় একই
নীতি রাখা হয়েছে, কারণ কোন হোস্টে ডিপ্লয় হবে তা owner নির্ধারণ করবেন:

| Header | মান |
|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `geolocation=(), microphone=(), camera=(), payment=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Content-Security-Policy` | নিচে §২ |

## ২. Content Security Policy

```
default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self';
form-action 'self'; img-src 'self' data:; font-src 'self';
style-src 'self' 'unsafe-inline';
script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com;
connect-src 'self' https://cloudflareinsights.com; manifest-src 'self'
```

**কেন এই মান:** সাইটটি সম্পূর্ণ static; কোনো third-party script, font CDN বা
analytics নেই (Cloudflare beacon শুধু তখনই লোড হয় যখন `SITE.analyticsToken` সেট
থাকে)। `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'` ও
`form-action 'self'` — এগুলো আসল সুরক্ষা দেয় (embedding, base-tag হাইজ্যাক,
ফর্ম অ্যাকশন বদলানো বন্ধ)।

**সীমাবদ্ধতা (সৎভাবে):** `'unsafe-inline'` দুই জায়গায় রাখা হয়েছে —

1. **style:** পেজগুলোতে inline `style` অ্যাট্রিবিউট আছে (যেমন ছবির `object-position`,
   প্রগ্রেস/উইডথ সংক্রান্ত ছোট মান)।
2. **script:** Astro-র ছোট inline `<script>` ব্লক (থিম বুটস্ট্র্যাপ, ফিল্টার লজিক)।

এগুলো বাদ দিতে nonce বা hash-ভিত্তিক বিল্ড ধাপ দরকার, যা এই static সেটআপে নেই।
তাই CSP আংশিক কঠোর — তবে inline script-এর বিষয়বস্তু সবই আমাদের নিজের কোড, এবং
কোনো ব্যবহারকারী-ইনপুট কখনো HTML হিসেবে রেন্ডার হয় না (§৪)। ভবিষ্যতে nonce
সেটআপ যোগ করলে `'unsafe-inline'` সরানো যাবে।

যাচাই: বিল্ডের পরে `dist/_headers`-এ CSP লাইন উপস্থিত (চেক করা হয়েছে)।

## ৩. Dependency vulnerabilities (`npm audit --omit=dev`)

| প্যাকেজ | তীব্রতা | অবস্থা |
|---|---|---|
| `astro` (bundled `zod`) | critical | `define:vars`-এ XSS advisory — **এই কোডবেসে `define:vars` কোথাও ব্যবহার হয়নি**, তাই reachable নয় |
| `zod` / `zod-to-ts` | high | বিল্ড-টাইম ভ্যালিডেশন; ব্রাউজারে যায় না |
| `esbuild` | low | শুধু dev server (Windows-এ arbitrary file read); প্রোডাকশন বিল্ডে প্রভাব নেই |
| `sharp` / libvips | high | শুধু `scripts/`-এ ব্যবহৃত (নিজের অ্যাসেট প্রসেস); বাইরের ছবি প্রসেস করা হয় না |

**সিদ্ধান্ত:** সব fix-ই breaking major (Astro 7, sharp 0.35)। এই রিলিজে আপগ্রেড
করা হয়নি — কারণ ২৮০ পেজের বিল্ড, কনটেন্ট স্কিমা ও কম্পোনেন্ট API Astro 5-এর
উপর নির্ভরশীল; এটা আলাদা, সম্পূর্ণ-টেস্টেড কাজ। কোনো advisory ব্রাউজারে পৌঁছায়
না, তাই ঝুঁকি সীমিত, কিন্তু **শূন্য নয়** — ভবিষ্যতের কাজে priority।

## ৪. Untrusted data ও unsafe HTML

`set:html` চার জায়গায় ব্যবহৃত:

| ফাইল | কী ইনজেক্ট হয় | উৎস |
|---|---|---|
| `Logo.astro` | আমাদের নিজের SVG | repo ফাইল |
| `MainLayout.astro` | JSON-LD | `JSON.stringify` + `.replace(/</g, '\\u003c')` — `</script>` ভাঙতে পারে না |
| `Home.astro` | আইকন SVG | আমাদের স্ট্রিং |
| `StaticPage.astro` | রেন্ডার করা markdown | নিজের কনটেন্ট কালেকশন |

কোনো ব্যবহারকারী-জেনারেটেড কনটেন্ট, কমেন্ট, ফর্ম সাবমিশন বা API রেসপন্স HTML
হিসেবে রেন্ডার হয় না। কাজের ডেটা (job record) বিল্ডের সময় ফাইল থেকে পড়া হয়।

## ৫. External link safety

- সব `target="_blank"` লিংকে `rel="noopener noreferrer"` — স্ক্রিপ্ট দিয়ে পুরো
  `src/` স্ক্যান করে যাচাই (0টি ব্যতিক্রম)।
- মূল সোর্স/আবেদন লিংক আলাদা রঙ ও লেবেল দিয়ে চিহ্নিত; কোনো লিংক নিজে থেকে
  খোলে না, কোনো ফি বা রিডাইরেক্ট নেই।

## ৬. ফর্ম ও যোগাযোগ

- `PUBLIC_CONTACT_FORM_URL` / `PUBLIC_REPORT_FORM_URL` খালি ⇒ সাইটে **কোনো ফর্ম
  নেই** (বিল্ড আউটপুটে `/report/`-এ `<form>` = 0)। ভুয়া ফর্ম দেখানো হয় না।
- ফলব্যাক হিসেবে শুধু `mailto:` (৩টি লিংক) — ঠিকানা `src/data/site.ts`-এ।
- কোনো সাবমিশন এন্ডপয়েন্ট, সার্ভার-সাইড কোড বা ডেটাবেস নেই ⇒ injection পৃষ্ঠ
  নেই।

## ৭. Secrets

- `opencode.jsonc`-এর কী কখনো পড়া/প্রিন্ট/কপি করা হয়নি (workspace নিয়ম)।
- `dist/` পুরো স্ক্যান: `sk-…`, `AIza…`, `ghp_…`, `xox…`, private key — **০ ম্যাচ**।
- `.env.local` শুধু `PUBLIC_*` ভেরিয়েবল রাখে; সেগুলো ইচ্ছাকৃতভাবে পাবলিক।
- `.gitignore` `.env*` বাদ দেয় (`.env.example` বাদে)।

## ৮. Static asset exposure

`dist/`-এ শুধু পাবলিক অ্যাসেট। `.vercelignore` স্ক্রিপ্ট, ডকুমেন্টেশন ও সোর্স
ফাইল ডিপ্লয় থেকে বাদ দেয়; `_headers`, `_drafts` বা ভেতরের নোট কোনো পাবলিক
পাথে নেই।

## ৯. যা এখনো করা হয়নি (সীমাবদ্ধতা)

1. CSP-তে `'unsafe-inline'` (উপরের §২)।
2. Dependency major আপগ্রেড (উপরের §৩)।
3. কোনো WAF/rate-limit নিজে থেকে কনফিগার করা হয়নি — হোস্ট (Vercel/Cloudflare)
   স্তরে owner চাইলে চালু করবেন।
4. Security header বাস্তবে যাচাই করতে ডিপ্লয় দরকার; এই রিলিজে ডিপ্লয় করা হয়নি,
   তাই শুধু কনফিগারেশন ও বিল্ড আউটপুট যাচাই করা গেছে।
