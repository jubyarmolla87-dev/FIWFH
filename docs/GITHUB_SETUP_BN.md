# GitHub সেটআপ (বাংলা)

লক্ষ্য: প্রাইভেট রিপোজিটরি তৈরি করে কোড আপলোড করা, যাতে Cloudflare Pages
সেখান থেকে সাইট বানাতে পারে।

---

## ১. অ্যাকাউন্ট

1. https://github.com এ ফ্রি অ্যাকাউন্ট খুলুন।
2. **Settings → Password and authentication**-এ দুই ধাপের যাচাই (2FA) চালু করুন।

---

## ২. নতুন প্রাইভেট রিপোজিটরি

1. উপরে ডানে **+ → New repository**
2. নাম: `FIWFH`
3. **Private** নির্বাচন করুন
4. "Add a README file" টিক দেবেন **না** (আমাদের নিজের README আছে)
5. **Create repository**

---

## ৩. কোড আপলোড

Git ইনস্টল থাকলে PowerShell-এ:

```powershell
cd "D:\OC Ai agent all file\FIWFH all files"

git init
git add .
git commit -m "FIWFH 1.0 initial implementation"

git branch -M main
git remote add origin https://github.com/<আপনার-ইউজারনেম>/FIWFH.git
git push -u origin main
```

> `git` কমান্ড না পাওয়া গেলে Git for Windows ইনস্টল করে PowerShell বন্ধ করে
> আবার খুলুন। ইনস্টল: https://git-scm.com/download/win

---

## ৪. যা কখনো পুশ করবেন না

`.gitignore` ইতিমধ্যে এগুলো বাদ দেয়:

- `node_modules/`
- `dist/`
- `.env` (আসল গোপন তথ্য)
- `.astro/`

কোনো token, পাসওয়ার্ড বা API key কোডে লিখবেন না।

---

## ৫. ভবিষ্যতে পরিবর্তন

```powershell
git add .
git commit -m "কী বদলালো সংক্ষেপে"
git push
```

Cloudflare Pages প্রতিবার push-এ সাইট নিজে থেকে নতুন করে বানাবে।

---

## ৬. দৈনিক রিবিল্ডের সিক্রেট

GitHub-এ: **Settings → Secrets and variables → Actions → New repository secret**

- নাম: `CF_PAGES_DEPLOY_HOOK_URL`
- মান: Cloudflare Pages-এ তৈরি করা Deploy Hook URL

এটি ছাড়া দৈনিক ওয়ার্কফ্লো কিছুই করবে না (নিরাপভাবে স্কিপ করবে)।

---

## ৭. যাচাই

- রিপোজিটরি Private দেখাচ্ছে কি?
- `main` ব্রাঞ্চে ফাইলগুলো দেখা যাচ্ছে কি?
- Actions ট্যাবে "Daily rebuild" ওয়ার্কফ্লো আছে কি?
