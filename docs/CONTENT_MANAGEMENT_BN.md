# কনটেন্ট ব্যবস্থাপনা (বাংলা)

এই ডকুমেন্ট পড়ে আপনি কোড না জেনেও নতুন চাকরি যোগ করতে পারবেন।

---

## ১. নতুন চাকরি যোগ করার ধাপ

1. `src/content/jobs/` ফোল্ডারে একটি নতুন `.md` ফাইল তৈরি করুন।
2. ফাইলের নামটাই হবে URL — তাই ইংরেজি ছোট হাতের অক্ষর ও হাইফেন ব্যবহার করুন।
   উদাহরণ: `electrician-saudi-2026-11.md`
3. নিচের টেমপ্লেটটি কপি করে ফিল্ডগুলো পূরণ করুন।
4. `status: draft` রেখে সেভ করুন।
5. `npm run build` চালিয়ে দেখুন কোনো error আছে কি না।
6. যাচাই ও অনুমোদনের পর `status: published` এবং `ownerApproved: true` করুন।

> **নিয়ম:** `status: published` দিলে অবশ্যই `ownerApproved: true` থাকতে হবে,
> নাহলে বিল্ড ব্যর্থ হবে। এটি ইচ্ছাকৃত নিরাপত্তা।

---

## ২. ফাইলের টেমপ্লেট

```yaml
---
status: draft                 # draft | published
verification: A               # A | B | C   (C কখনো প্রকাশ হবে না)
demo: false                   # আসল চাকরি হলে false

title:
  bn: "ইলেকট্রিশিয়ান"
  en: "Electrician"
originalTitle: "Industrial Electrician"   # ঐচ্ছিক
occupation:
  bn: "ইলেকট্রিশিয়ান"
  en: "Electrician"

sector: electrical            # src/data/sectors.ts এর id
region: middle-east           # middle-east | europe | asia
country: saudi-arabia         # src/data/countries.ts এর id
city:                         # ঐচ্ছিক — দুই ভাষায় দিন
  bn: "রিয়াদ"
  en: "Riyadh"

jobType: contract             # full-time | contract | seasonal | part-time
vacancies: 10                 # ঐচ্ছিক
contractMonths: 24            # ঐচ্ছিক

employerName: "কোম্পানির পুরো নাম"
employerWebsite: "https://example.com"    # ঐচ্ছিক
employerEvidence: "কোথায় যাচাই করেছেন"   # ঐচ্ছিক

salaryMin: 1200               # ঐচ্ছিক — না জানলে পুরো লাইন বাদ দিন
salaryMax: 1500
currency: SAR                 # তিন অক্ষরের কোড
salaryPeriod: month           # month | year | day | hour
bdtEstimate: 39000            # ঐচ্ছিক, শুধু যাচাই করা রেটে
exchangeRate: 32.5
exchangeRateSource: "যে সোর্স থেকে নেওয়া"
exchangeRateDate: 2026-11-01

overtime:
  bn: "বিজ্ঞপ্তিতে উল্লেখ নেই"
  en: "Not stated"
accommodation: provided       # provided | allowance | not-provided | unknown
meals: allowance
transport: provided
airfare: employer             # employer | employee | shared | unknown

ageMin: 22
ageMax: 40
education:
  bn: "কারিগরি প্রশিক্ষণ"
  en: "Trade certificate"
experience:
  bn: "কমপক্ষে ২ বছর"
  en: "At least 2 years"
languageRequirement:
  bn: "সাধারণ ইংরেজি"
  en: "Basic English"
skills:
  - bn: "শিল্প ওয়্যারিং"
    en: "Industrial wiring"
gender: any                   # any | male | female — সোর্সে থাকলেই দিন

visaType:
  bn: "ওয়ার্ক ভিসা"
  en: "Work visa"
documents:
  - bn: "পাসপোর্ট"
    en: "Passport"
applicationUrl: "https://employer.example/careers/123"
applicationNote:
  bn: "অনলাইনে আবেদন করতে হবে"
  en: "Apply online"
deadline: 2026-12-20
deadlineTimezone: "Asia/Riyadh"
bmetNote:
  bn: "এজেন্সির লাইসেন্স BMET-এ যাচাই করুন।"
  en: "Verify the agency licence with BMET."
govtCostNote:
  bn: "সরকারি খরচ BMET থেকে যাচাই করুন।"
  en: "Check the official cost with BMET."

summary:
  bn: "৩-৫ লাইনের নিজের ভাষায় সারাংশ।"
  en: "A 3-5 line summary in your own words."
searchAliases: ["electrician", "ইলেকট্রিশিয়ান", "riyadh"]

sources:
  - title: "Employer careers page"
    url: "https://employer.example/careers/123"
    type: employer            # employer | government | agency | other
    accessedAt: 2026-11-11
    claims: "পদ, বেতন ও শেষ তারিখ এই পেজ থেকে নেওয়া"

lastVerifiedAt: 2026-11-11
reviewDueAt: 2026-12-11       # ঐচ্ছিক (না দিলে ৭ দিন পরে ধরা হবে)

ownerApproved: false
publishedAt: 2026-11-11
lastUpdatedAt: 2026-11-11

sponsored: false
---
```

---

## ৩. যাচাইয়ের প্রমাণ কীভাবে লিখবেন

`sources`-এ প্রতিটি সোর্সের জন্য লিখুন:

- `title` — সোর্সের নাম
- `url` — সরাসরি লিংক (অনুমান করবেন না)
- `type` — employer / government / agency / other
- `accessedAt` — যেদিন আপনি লিংকটি খুলেছেন
- `claims` — এই সোর্স কোন কোন তথ্য প্রমাণ করে

---

## ৪. অনুমোদন ও প্রকাশ

1. `npm run build` — error নেই তো এগিয়ে যান
2. তথ্য আবার মিলিয়ে দেখুন (বেতন, শেষ তারিখ, আবেদনের লিংক)
3. `status: published` এবং `ownerApproved: true` করুন
4. আবার বিল্ড করুন

**কখনো `status: published` করবেন না** যদি:
- আবেদনের আসল লিংক না থাকে
- সোর্স যাচাই না হয়ে থাকে
- বেতন/শর্ত অনুমান করে লেখা হয়

---

## ৫. তথ্য আপডেট

- শুধু যে ফিল্ড বদলেছেন সেটাই এডিট করুন
- `lastVerifiedAt` নতুন তারিখ দিন
- `lastUpdatedAt`-ও আপডেট করুন
- বিল্ড করে দেখুন

---

## ৬. চাকরি বন্ধ/মেয়াদ শেষ

দুটি উপায়:

- **স্বাভাবিক:** `deadline` পার হলে সাইট নিজে থেকেই তালিকা থেকে সরিয়ে দেবে।
- **আগে বন্ধ করতে:** `status: draft` করে দিন (পেজ থাকবে না)।

---

## ৭. দেশ ও পেশা যোগ করা

`src/data/countries.ts` বা `src/data/sectors.ts`-এ একটি এন্ট্রি যোগ করুন।
কোনো পেজ টেমপ্লেট বদলাতে হবে না — নতুন দেশ/পেশার পেজ নিজে থেকে তৈরি হবে।

---

## ৮. গাইড যোগ করা

`src/content/guides/`-এ নতুন `.md` ফাইল। ফ্রন্টম্যাটারে `status: published`,
`title`, `description`, `order`, `lastCheckedAt`, `updatedAt`, `sources` দিন।
মূল লেখাটি ফাইলের নিচে সাধারণ Markdown হিসেবে লিখুন।

---

## ৯. ভাষা

প্রতিটি নতুন টেক্সটের দুটি ভার্সন দিতে হবে: `bn` এবং `en`।
ইন্টারফেসের নতুন শব্দ `src/i18n/ui.ts`-এ যোগ করুন (তিনটি ভার্সন)।

---

## ১০. সাধারণ ভুল

| ভুল | ফলাফল |
|---|---|
| `ownerApproved` ছাড়া publish | বিল্ড ব্যর্থ |
| `verification: C` + publish | বিল্ড ব্যর্থ |
| আসল চাকরিতে `applicationUrl` নেই | বিল্ড ব্যর্থ |
| তারিখ `11/11/2026` ফরম্যাটে | বিল্ড ব্যর্থ (YYYY-MM-DD লাগবে) |
| বেতন অনুমান করে লেখা | নীতি লঙ্ঘন — কখনো করবেন না |
