# প্রাইভেসি ও ফর্ম কনফিগারেশন (বাংলা)

---

## ১. যোগাযোগের ইমেইল

`src/data/site.ts` এবং `.env`-এ `PUBLIC_CONTACT_EMAIL` দিয়ে নিয়ন্ত্রিত।

বর্তমান মান: `tanjilamim904@gmail.com`

**পরামর্শ:** Gmail-এ একটি ফিল্টার বানান —
`to:(+fiwfh@gmail.com)` বা subject-এ `FIWFH` — যাতে সাইটের মেইল আলাদা ফোল্ডারে
জমা হয়।

---

## ২. Google Forms (যোগাযোগ ও রিপোর্ট)

সাইটে কোনো সার্ভার নেই, তাই ফর্ম তৃতীয় পক্ষের সেবায় হোস্ট করতে হয়।

### ধাপ

1. https://forms.google.com এ নতুন ফর্ম তৈরি করুন
2. ফিল্ড:
   - নাম (ঐচ্ছিক)
   - ইমেইল বা ফোন (ঐচ্ছিক)
   - বার্তা (আবশ্যক)
3. **Settings**:
   - "Collect email addresses" — আপনার প্রয়োজন অনুযায়ী
   - "Limit to 1 response" — **বন্ধ** রাখুন
   - "File upload" — **কখনো চালু করবেন না**
   - "Require sign-in" — **বন্ধ** করুন, নাহলে সাধারণ মানুষ ফর্ম পূরণ করতে পারবে না
4. **Send → Link** → লিংক কপি করুন
5. `.env`-এ বসান:

```
PUBLIC_CONTACT_FORM_URL=https://docs.google.com/forms/d/e/XXXX/viewform?embedded=true
PUBLIC_REPORT_FORM_URL=https://docs.google.com/forms/d/e/YYYY/viewform?embedded=true
```

6. `npm run build` করে দেখুন ফর্ম লোড হচ্ছে কি না

### লিংক না থাকলে

সাইট একটি স্পষ্ট বার্তা দেখায় এবং ইমেইল ফলব্যাক দেয় — ভুয়া "কাজ করছে" ফর্ম
দেখায় না।

### যা মনে রাখবেন

- Google আপনার ফর্মের ডেটা তার নিজস্ব নীতিতে রাখে — প্রাইভেসি পেজে এটি লেখা আছে
- ফর্মে পাসপোর্ট, NID, ব্যাংক তথ্য বা সিভি **চাইবেন না**
- রিপোর্ট ফর্ম কোনো চাকরি স্বয়ংক্রিয়ভাবে মুছে দেয় না

---

## ৩. বিশ্লেষণ (Analytics)

কুকি-মুক্ত Cloudflare Web Analytics ব্যবহার করা যায়।

1. Cloudflare Dashboard → **Web Analytics** → Add site
2. Beacon token কপি করুন
3. `.env`-এ:

```
PUBLIC_CF_ANALYTICS_TOKEN=আপনার_টোকেন
```

শুধু `PUBLIC_SITE_STAGE=launch` হলে স্ক্রিপ্ট লোড হবে। প্রিভিউতে নয়।

---

## ৪. কোন তথ্য সংগ্রহ হয় না

- পাসপোর্ট / NID / ব্যাংক তথ্য
- সিভি বা ছবি
- পাসওয়ার্ড (কোনো পাসওয়ার্ড সিস্টেম নেই)
- ট্র্যাকিং কুকি

---

## ৫. রিপোর্ট এলে কী করবেন

1. চাকরির পেজ খুলুন
2. সোর্সে গিয়ে দেখুন তথ্য এখনো সঠিক কি না
3. ভুল হলে সংশোধন করুন (`lastVerifiedAt` আপডেট)
4. পুরোনো হলে `status: draft`
5. প্রতারণা হলে চাকরিটি সরান এবং প্রয়োজনে BMET/প্রশাসনকে জানান

---

## ৬. আইনি নথি

| পেজ | ফাইল |
|---|---|
| ডিসক্লেইমার | `src/data/pages.ts` → `disclaimer` |
| প্রাইভেসি | `src/data/pages.ts` → `privacy` |
| শর্তাবলি | `src/data/pages.ts` → `terms` |

কোনো নীতি বদলালে `updatedAt` তারিখও বদলান।
