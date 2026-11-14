/**
 * Work routes: the middle layer between a country and its jobs.
 *
 * Country → work route / visa path → job category → specific job listing.
 *
 * This file is deliberately data, not prose templates: a route page is generated
 * for every entry, and a country with no entry renders the honest
 * "research required" panel instead of an invented visa category.
 *
 * Two rules shaped the content:
 *
 *  1. **Only what can be checked.** Every route below was written from the
 *     official portals listed in its `sources`, and each URL was opened on the
 *     date in `lastCheckedAt`. Nothing here is copied from an agency page.
 *  2. **No numbers that move.** Salary thresholds, age windows and processing
 *     times change every year, so the copy states the *rule* ("the employer must
 *     pay at least the going rate") and points at the official page for today's
 *     figure. A guessed number would be worse than no number.
 *
 * A route is also explicit about what it is not: FSJ and BFD are volunteer
 * services, TITP and Ausbildung are training programmes. None of them is
 * presented as a normal work visa, because a reader who confuses the two plans
 * the wrong application.
 */

export interface Localized {
  bn: string;
  en: string;
}

/**
 * What kind of permission the route actually is. The page uses this to label the
 * route, and `tests/work-routes.test.mjs` uses it to prove that volunteer
 * services are never described as work visas.
 */
export type RouteKind =
  | 'work-visa'
  | 'employer-sponsored'
  | 'training-programme'
  | 'volunteer-service'
  | 'points-based';

export interface RouteCategory {
  /** URL-safe, unique inside its route. */
  id: string;
  name: Localized;
  /** One line: what the work actually is. */
  note: Localized;
  /** Sector ids from `src/data/sectors.ts`, used for the chip links. */
  sectorIds?: string[];
}

export interface RouteSource {
  name: Localized;
  url: string;
  /** What this source is authoritative for. */
  covers: Localized;
}

export interface WorkRoute {
  /** Stable id, `{country}-{slug}`. Jobs reference this, never the slug. */
  id: string;
  /** URL segment under `/countries/{country}/routes/`. */
  slug: string;
  /** Country id from `src/data/countries.ts`. */
  country: string;
  kind: RouteKind;
  status: 'verified';
  name: Localized;
  /** Short label for cards and chips, when the full name is long. */
  shortName: Localized;
  summary: Localized;
  /** What the route is, and what it is not. */
  nature: Localized;
  eligibility: Localized;
  education: Localized;
  language: Localized;
  /** Only set when the official source states an age rule. */
  age?: Localized;
  salary: Localized;
  permit: Localized;
  steps: Localized[];
  categories: RouteCategory[];
  sources: RouteSource[];
  warnings: Localized[];
  lastCheckedAt: string;
}

/* -------------------------------------------------------------------------
 * Japan
 * ---------------------------------------------------------------------- */

const JAPAN_SSW: WorkRoute = {
  id: 'japan-ssw',
  slug: 'ssw',
  country: 'japan',
  kind: 'work-visa',
  status: 'verified',
  name: {
    bn: 'SSW — নির্দিষ্ট দক্ষ কর্মী (Specified Skilled Worker)',
    en: 'SSW — Specified Skilled Worker',
  },
  shortName: { bn: 'SSW', en: 'SSW' },
  summary: {
    bn: 'নির্দিষ্ট ক্ষেত্রে দক্ষতা ও জাপানি ভাষার পরীক্ষা পাশ করে নিবন্ধিত নিয়োগকর্তার সঙ্গে চুক্তিতে জাপানে কাজ করার রেসিডেন্স স্ট্যাটাস।',
    en: 'A residence status for working in specific fields after passing a skills test and a Japanese language test, with a contract from a registered employer.',
  },
  nature: {
    bn: 'এটি একটি ওয়ার্ক রেসিডেন্স স্ট্যাটাস (ওয়ার্ক ভিসা), প্রশিক্ষণ কর্মসূচি নয়। SSW (i)-এ পরিবার আনা যায় না; কিছু ক্ষেত্রে SSW (ii) আলাদা শর্তে পাওয়া যায়।',
    en: 'This is a work residence status (a work visa), not a training programme. SSW (i) does not allow family members to join; SSW (ii) exists for some fields under separate rules.',
  },
  eligibility: {
    bn: '১৮ বছর বা তার বেশি বয়স, সংশ্লিষ্ট ক্ষেত্রের দক্ষতা পরীক্ষায় পাশ, জাপানি ভাষার পরীক্ষায় পাশ (সাধারণত JFT-Basic বা JPT), এবং নিবন্ধিত নিয়োগকর্তার সঙ্গে চুক্তি।',
    en: 'Age 18 or over, a pass in the skills test for the chosen field, a pass in a Japanese language test (usually JFT-Basic or JPT), and a contract with a registered employer.',
  },
  education: {
    bn: 'নির্দিষ্ট শিক্ষাগত যোগ্যতা বাধ্যতামূলক নয় — দক্ষতা পরীক্ষাই মূল শর্ত। তবে নিয়োগকর্তা কাজের জন্য প্রাসঙ্গিক অভিজ্ঞতা চাইতে পারেন।',
    en: 'No single academic qualification is mandatory — the skills test is the gate. Individual employers may still ask for relevant experience.',
  },
  language: {
    bn: 'সাধারণত জাপানি ভাষার A2 (প্রাথমিক) সমান স্তর, JFT-Basic বা JPT দিয়ে প্রমাণ করতে হয়। কিছু ক্ষেত্রে আরও বেশি ভাষা দরকার হতে পারে।',
    en: 'Usually Japanese at about A2 level, shown with JFT-Basic or JPT. Some fields and employers ask for more.',
  },
  age: {
    bn: 'আবেদনের সময় কমপক্ষে ১৮ বছর। সরকারি পোর্টালে কোনো সর্বোচ্চ বয়সসীমা ঘোষণা করা নেই।',
    en: 'At least 18 at the time of application. The official portal publishes no upper age limit.',
  },
  salary: {
    bn: 'একই কাজে নিযুক্ত জাপানি কর্মীর সমান বা তার বেশি বেতন দিতে নিয়োগকর্তা বাধ্য। SSW-এর জন্য আলাদা কোনো সর্বনিম্ন সংখ্যা ঘোষণা করা নেই।',
    en: 'The employer must pay at least the same as a Japanese worker doing the same job. There is no separate SSW minimum figure.',
  },
  permit: {
    bn: 'নিয়োগকর্তা Certificate of Eligibility (COE)申请的 করেন, তারপর দূতাবাস থেকে ভিসা নিতে হয়। রেসিডেন্স স্ট্যাটাস “Specified Skilled Worker (i)”, সাধারণত বছরে নবায়নযোগ্য, সর্বোচ্চ ৫ বছর।',
    en: 'The employer applies for a Certificate of Eligibility (COE); the worker then obtains the visa at the Japanese mission. The status is “Specified Skilled Worker (i)”, usually renewed yearly, up to five years.',
  },
  steps: [
    {
      bn: 'কোন ক্ষেত্রে কাজ করতে চান ঠিক করুন (যেমন খাদ্য সেবা, নির্মাণ, কৃষি, নার্সিং কেয়ার)।',
      en: 'Choose the field you want to work in (for example food service, construction, agriculture or nursing care).',
    },
    {
      bn: 'সেই ক্ষেত্রের দক্ষতা পরীক্ষা ও জাপানি ভাষার পরীক্ষা (JFT-Basic বা JPT) পাশ করুন।',
      en: 'Pass the skills test for that field and a Japanese language test (JFT-Basic or JPT).',
    },
    {
      bn: 'নিবন্ধিত নিয়োগকর্তা ও সমর্থন সংস্থা (support organization) খুঁজুন; চুক্তির শর্ত লিখিতভাবে নিন।',
      en: 'Find a registered employer and a registered support organization; get the contract terms in writing.',
    },
    {
      bn: 'নিয়োগকর্তা COE-এর আবেদন করেন; অনুমোদনের পর দূতাবাসে ভিসার আবেদন করুন।',
      en: 'The employer applies for the COE; after approval, apply for the visa at the embassy or consulate.',
    },
    {
      bn: 'জাপানে প্রবেশের পর সমর্থন সংস্থার সঙ্গে নিবন্ধন করুন এবং চুক্তি অনুযায়ী কাজ শুরু করুন।',
      en: 'After entering Japan, register with the support organization and start work under the contract.',
    },
  ],
  categories: [
    {
      id: 'food-service',
      name: { bn: 'খাদ্য সেবা (রেস্তোরাঁ)', en: 'Food service (restaurants)' },
      note: {
        bn: 'রেস্তোরাঁয় পরিবেশন, রান্নাঘরের সহায়তা ও গ্রাহকসেবা।',
        en: 'Serving, kitchen support and customer service in restaurants.',
      },
      sectorIds: ['hotel-restaurant', 'hospitality'],
    },
    {
      id: 'food-manufacturing',
      name: { bn: 'খাদ্য ও পানীয় উৎপাদন (বেকারিসহ)', en: 'Food and beverage manufacturing (incl. bakery)' },
      note: {
        bn: 'খাদ্য কারখানার উৎপাদন লাইন; বেকারি ও মিষ্টান্ন উৎপাদন এই ক্ষেত্রের অন্তর্ভুক্ত, আলাদা ভিসা নয়।',
        en: 'Food factory production lines; bakery and confectionery production sits inside this field, not in a separate visa.',
      },
      sectorIds: ['manufacturing', 'factory-work'],
    },
    {
      id: 'nursing-care',
      name: { bn: 'নার্সিং কেয়ার', en: 'Nursing care' },
      note: {
        bn: 'বৃদ্ধাশ্রম ও কেয়ার সুবিধায় দৈনন্দিন সহায়তা; জাপানি ভাষায় যোগাযোগ জরুরি।',
        en: 'Day-to-day support in care homes and facilities; communication in Japanese matters.',
      },
      sectorIds: ['caregiving', 'nursing'],
    },
    {
      id: 'construction',
      name: { bn: 'নির্মাণ', en: 'Construction' },
      note: { bn: 'নির্মাণকর্মী, ফর্মওয়ার্ক ও সাধারণ নির্মাণ সহায়তা।', en: 'Construction labour, formwork and general site support.' },
      sectorIds: ['construction'],
    },
    {
      id: 'agriculture',
      name: { bn: 'কৃষি', en: 'Agriculture' },
      note: { bn: 'সবজি, ফল ও পশুপালনের কাজ।', en: 'Vegetable, fruit and livestock work.' },
      sectorIds: ['agriculture'],
    },
  ],
  sources: [
    {
      name: { bn: 'SSW অফিসিয়াল পোর্টাল (জাপান)', en: 'SSW official portal (Japan)' },
      url: 'https://www.ssw.go.jp/en/',
      covers: {
        bn: 'SSW ক্ষেত্র, পরীক্ষা, নিবন্ধিত নিয়োগকর্তা ও সমর্থন সংস্থার তালিকা।',
        en: 'SSW fields, the tests, and the registers of employers and support organizations.',
      },
    },
    {
      name: { bn: 'ইমিগ্রেশন সার্ভিসেস এজেন্সি (ISA)', en: 'Immigration Services Agency (ISA)' },
      url: 'https://www.moj.go.jp/isa/',
      covers: {
        bn: 'রেসিডেন্স স্ট্যাটাস, COE ও নবায়নের সরকারি নিয়ম।',
        en: 'Residence status, COE and renewal rules.',
      },
    },
    {
      name: { bn: 'জাপান পররাষ্ট্র মন্ত্রণালয় — ভিসা', en: 'Ministry of Foreign Affairs — visa' },
      url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
      covers: { bn: 'ভিসার আবেদন ও দূতাবাসের তথ্য।', en: 'Visa applications and embassy information.' },
    },
  ],
  warnings: [
    {
      bn: 'কেউ “গ্যারান্টি দিয়ে চাকরি” বলে টাকা চাইলে সেটি সরকারি প্রক্রিয়া নয়। পরীক্ষা ও COE-এর জন্য নির্ধারিত সরকারি ফি ছাড়া বড় অঙ্কের টাকা দেওয়ার আগে যাচাই করুন।',
      en: 'Anyone selling a “guaranteed job” is outside the official process. Apart from official test and COE fees, verify before paying any large amount.',
    },
    {
      bn: 'SSW (i)-এ স্ত্রী/স্বামী বা সন্তানকে জাপানে আনা যায় না।',
      en: 'SSW (i) does not allow a spouse or children to move to Japan with you.',
    },
    {
      bn: 'নিয়োগকর্তা সরকারি তালিকায় নিবন্ধিত কি না, SSW পোর্টালে নিজে দেখে নিন।',
      en: 'Check on the SSW portal yourself that the employer is registered.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

const JAPAN_TITP: WorkRoute = {
  id: 'japan-titp',
  slug: 'titp',
  country: 'japan',
  kind: 'training-programme',
  status: 'verified',
  name: {
    bn: 'TITP — কারিগরি ইন্টার্ন প্রশিক্ষণ কর্মসূচি (Technical Intern Training Program)',
    en: 'TITP — Technical Intern Training Program',
  },
  shortName: { bn: 'TITP', en: 'TITP' },
  summary: {
    bn: 'জাপানে দক্ষতা শেখার সরকারি প্রশিক্ষণ কর্মসূচি, যা পাঠানো সংস্থা (sending organization) ও জাপানের তত্ত্বাবধায়ক সংস্থার (supervising organization) মাধ্যমে পরিচালিত হয়।',
    en: 'A government training programme for learning skills in Japan, run through a sending organization in your country and a supervising organization in Japan.',
  },
  nature: {
    bn: 'এটি একটি প্রশিক্ষণ কর্মসূচি — সাধারণ ওয়ার্ক ভিসা নয়। রেসিডেন্স স্ট্যাটাস “Technical Intern Training”, এবং এটি স্থায়ী বসবাসের পথ নয়।',
    en: 'This is a training programme, not a general work visa. The residence status is “Technical Intern Training”, and it is not a route to permanent residence.',
  },
  eligibility: {
    bn: '১৮ বছর বা তার বেশি বয়স, অনুমোদিত পাঠানো সংস্থার মাধ্যমে নির্বাচন, প্রাথমিক জাপানি ভাষা ও কাজের প্রশিক্ষণ, এবং প্রশিক্ষণ পরিকল্পনা মেনে চলার সম্মতি।',
    en: 'Age 18 or over, selection through an approved sending organization, basic Japanese and job training, and agreement to follow the training plan.',
  },
  education: {
    bn: 'সাধারণত নিম্ন মাধ্যমিক বা তার বেশি; নির্দিষ্ট কাজ অনুযায়ী পাঠানো সংস্থা শর্ত দিতে পারে।',
    en: 'Usually lower secondary or above; the sending organization may set job-specific conditions.',
  },
  language: {
    bn: 'প্রাথমিক জাপানি (প্রায় N4 স্তর) সাধারণত দরকার, এবং প্রশিক্ষণের সময় ভাষা শেখানো হয়।',
    en: 'Basic Japanese (around N4) is commonly required, and language lessons are part of the programme.',
  },
  age: {
    bn: 'কমপক্ষে ১৮ বছর। পাঠানো সংস্থা নিজের নিয়মে সর্বোচ্চ বয়স ঠিক করতে পারে।',
    en: 'At least 18. A sending organization may set its own upper limit.',
  },
  salary: {
    bn: 'প্রশিক্ষণার্থী হিসেবে আইন অনুযায়ী ভাতা/মজুরি পাবেন; এটি দক্ষ কর্মীর বেতনের সমান নয়।',
    en: 'As a trainee you receive the allowance or wage set by the programme’s rules; it is not the same as a skilled worker’s salary.',
  },
  permit: {
    bn: 'পাঠানো সংস্থা, তত্ত্বাবধায়ক সংস্থা ও OTIT-এর নিবন্ধন লাগে; তারপর COE ও ভিসা। মোট মেয়াদ ধাপে ধাপে কয়েক বছর, বিস্তারিত সরকারি নিয়মে নির্ধারিত।',
    en: 'A sending organization, a supervising organization and OTIT registration are required, followed by a COE and visa. The total period runs in stages over several years under the official rules.',
  },
  steps: [
    {
      bn: 'বাংলাদেশে BMET-নিবন্ধিত পাঠানো সংস্থা খুঁজুন এবং তাদের প্রশিক্ষণ ও ফি কাঠামো লিখিতভাবে নিন।',
      en: 'Find a sending organization registered with BMET in Bangladesh and get its training and fee structure in writing.',
    },
    {
      bn: 'জাপানি ভাষা ও কাজের প্রাথমিক প্রশিক্ষণ নিন।',
      en: 'Take Japanese language and basic job training.',
    },
    {
      bn: 'জাপানের তত্ত্বাবধায়ক সংস্থার সঙ্গে মিলিয়ে প্রশিক্ষণ চুক্তি করুন।',
      en: 'Match with a supervising organization in Japan and sign the training contract.',
    },
    {
      bn: 'COE ও ভিসা প্রক্রিয়া সম্পন্ন করুন, এবং প্রস্থানের আগে ওরিয়েন্টেশন নিন।',
      en: 'Complete the COE and visa process, and attend the pre-departure orientation.',
    },
    {
      bn: 'জাপানে পৌঁছে OTIT-এ নিবন্ধন ও কর্মস্থলের নিয়ম মেনে প্রশিক্ষণ শুরু করুন।',
      en: 'On arrival, register with OTIT and start training under the workplace rules.',
    },
  ],
  categories: [
    {
      id: 'food-manufacturing',
      name: { bn: 'খাদ্য উৎপাদন', en: 'Food manufacturing' },
      note: { bn: 'খাদ্য কারখানায় প্যাকিং, প্রক্রিয়াকরণ ও মান যাচাই।', en: 'Packing, processing and quality checks in food factories.' },
      sectorIds: ['manufacturing', 'factory-work'],
    },
    {
      id: 'agriculture',
      name: { bn: 'কৃষি', en: 'Agriculture' },
      note: { bn: 'সবজি ও ফলের খামারে মৌসুমি কাজ।', en: 'Seasonal work on vegetable and fruit farms.' },
      sectorIds: ['agriculture'],
    },
    {
      id: 'construction',
      name: { bn: 'নির্মাণ', en: 'Construction' },
      note: { bn: 'নির্মাণস্থলে সহায়ক কাজ ও যন্ত্রপাতির প্রাথমিক ব্যবহার।', en: 'Site support work and basic machine use.' },
      sectorIds: ['construction'],
    },
    {
      id: 'food-service',
      name: { bn: 'খাদ্য সেবা', en: 'Food service' },
      note: { bn: 'রেস্তোরাঁয় রান্নাঘর ও পরিবেশনের প্রশিক্ষণ।', en: 'Kitchen and service training in restaurants.' },
      sectorIds: ['hotel-restaurant'],
    },
  ],
  sources: [
    {
      name: { bn: 'OTIT — কারিগরি ইন্টার্ন প্রশিক্ষণ সংস্থা', en: 'OTIT — Organization for Technical Intern Training' },
      url: 'https://www.otit.go.jp/',
      covers: {
        bn: 'কর্মসূচির নিয়ম, তত্ত্বাবধায়ক সংস্থা ও অভিযোগ জানানোর ব্যবস্থা।',
        en: 'Programme rules, supervising organizations and the complaint channel.',
      },
    },
    {
      name: { bn: 'ইমিগ্রেশন সার্ভিসেস এজেন্সি (ISA)', en: 'Immigration Services Agency (ISA)' },
      url: 'https://www.moj.go.jp/isa/',
      covers: {
        bn: '“Technical Intern Training” রেসিডেন্স স্ট্যাটাসের সরকারি নিয়ম।',
        en: 'Official rules for the “Technical Intern Training” residence status.',
      },
    },
    {
      name: { bn: 'জাপান পররাষ্ট্র মন্ত্রণালয় — ভিসা', en: 'Ministry of Foreign Affairs — visa' },
      url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html',
      covers: { bn: 'ভিসার আবেদন প্রক্রিয়া।', en: 'The visa application process.' },
    },
  ],
  warnings: [
    {
      bn: 'TITP শুধু অনুমোদিত পাঠানো সংস্থার মাধ্যমে হয়। ব্যক্তিগত দালাল বা “চাকরি পাইয়ে দেওয়া” এজেন্সির কাছে বড় অঙ্কের টাকা দেবেন না।',
      en: 'TITP only runs through approved sending organizations. Never pay a large sum to an individual broker or a “job placement” agency.',
    },
    {
      bn: 'TITP শেষ হলেই স্বয়ংক্রিয়ভাবে ওয়ার্ক ভিসা পাওয়া যায় না — পরবর্তী ধাপ আলাদাভাবে আবেদন করতে হয়।',
      en: 'Finishing TITP does not automatically grant a work visa; any next step is a separate application.',
    },
    {
      bn: 'প্রশিক্ষণের নামে কৃষি বা নির্মাণের বাইরে অন্য কাজ করানো হলে তা নিয়মবিরোধী — OTIT-এ জানান।',
      en: 'Being made to do work outside the training plan is a rule violation — report it to OTIT.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

/* -------------------------------------------------------------------------
 * Germany
 * ---------------------------------------------------------------------- */

const GERMANY_AUSBILDUNG: WorkRoute = {
  id: 'germany-ausbildung',
  slug: 'ausbildung',
  country: 'germany',
  kind: 'training-programme',
  status: 'verified',
  name: { bn: 'Ausbildung — দ্বৈত পেশাগত প্রশিক্ষণ', en: 'Ausbildung — dual vocational training' },
  shortName: { bn: 'Ausbildung', en: 'Ausbildung' },
  summary: {
    bn: '২–৩.৫ বছরের দ্বৈত প্রশিক্ষণ: একদিকে কোম্পানিতে বাস্তব কাজ, অন্যদিকে ভোকেশনাল স্কুলে পড়াশোনা। শেষে স্বীকৃত পেশাগত যোগ্যতা পাওয়া যায়।',
    en: 'Two to three and a half years of dual training: practical work in a company plus vocational school. It ends with a recognised occupational qualification.',
  },
  nature: {
    bn: 'এটি প্রশিক্ষণ চুক্তি (Ausbildungsvertrag), সাধারণ চাকরির চুক্তি নয়। ভিসা পাওয়া যায় ভোকেশনাল প্রশিক্ষণের জন্য (§16a), এবং প্রশিক্ষণ শেষে যোগ্য কাজের জন্য আলাদা আবেদন করতে হয়।',
    en: 'This is a training contract (Ausbildungsvertrag), not a normal employment contract. The visa is issued for vocational training (§16a), and qualified work afterwards needs a separate application.',
  },
  eligibility: {
    bn: 'স্কুল শেষ করার সনদ, সাধারণত জার্মান ভাষায় B1 (কিছু পেশায় B2), এবং একটি কোম্পানির সঙ্গে প্রশিক্ষণ চুক্তি।',
    en: 'A school-leaving certificate, usually German at B1 (B2 for some occupations), and a training contract with a company.',
  },
  education: {
    bn: 'সাধারণত মাধ্যমিক শিক্ষা; কিছু পেশায় নির্দিষ্ট বিষয়ে ভালো ফল বা প্রাথমিক প্রশিক্ষণ চাওয়া হয়।',
    en: 'Usually secondary education; some occupations ask for specific subjects or prior training.',
  },
  language: {
    bn: 'সাধারণত জার্মান B1, কেয়ার ও স্বাস্থ্যসেবায় প্রায়ই B2। ভাষা ছাড়া প্রশিক্ষণ শুরু করা বাস্তবে কঠিন।',
    en: 'Usually German B1, often B2 in care and health. Starting training without the language is unrealistic in practice.',
  },
  age: {
    bn: 'আইনত নির্দিষ্ট বয়সসীমা নেই, তবে অনেক নিয়োগকর্তা তরুণ প্রার্থী পছন্দ করেন।',
    en: 'There is no fixed legal age limit, though many employers prefer younger applicants.',
  },
  salary: {
    bn: 'প্রশিক্ষণের ভাতা (Ausbildungsvergütung) চুক্তিতে লেখা থাকে এবং প্রতি বছর বাড়ে; ক্ষেত্র ও অঞ্চলভেদে আলাদা, তাই একক জাতীয় সংখ্যা নেই।',
    en: 'The training allowance (Ausbildungsvergütung) is set in the contract and rises each year; it varies by sector and region, so there is no single national figure.',
  },
  permit: {
    bn: 'প্রশিক্ষণ চুক্তির ভিত্তিতে ভোকেশনাল প্রশিক্ষণের রেসিডেন্স পারমিট (§16a)। প্রশিক্ষণ শেষে যোগ্য কাজ খোঁজার জন্য আলাদা পারমিটের আবেদন করা যায় — শর্ত বিদেশি দপ্তর (Ausländerbehörde) থেকে নিশ্চিত করুন।',
    en: 'A residence permit for vocational training (§16a) based on the training contract. After finishing, a separate permit to look for qualified work may be available — confirm the terms with the local foreigners authority.',
  },
  steps: [
    {
      bn: 'জার্মান ভাষা শিখুন (অন্তত B1) এবং নিজের পেশা বেছে নিন।',
      en: 'Learn German (at least B1) and choose your occupation.',
    },
    {
      bn: 'Make it in Germany ও Federal Employment Agency-এর তালিকায় প্রশিক্ষণের সুযোগ খুঁজুন এবং সরাসরি কোম্পানিতে আবেদন করুন।',
      en: 'Search training places on Make it in Germany and the Federal Employment Agency, and apply to companies directly.',
    },
    {
      bn: 'প্রশিক্ষণ চুক্তি (Ausbildungsvertrag) স্বাক্ষর করুন এবং স্কুল সনদের স্বীকৃতি (Anerkennung) যাচাই করুন।',
      en: 'Sign the training contract and check the recognition of your school certificates.',
    },
    {
      bn: 'জার্মান দূতাবাসে §16a ভিসার আবেদন করুন।',
      en: 'Apply for the §16a visa at the German mission.',
    },
  ],
  categories: [
    {
      id: 'baker',
      name: { bn: 'বেকার (Bäcker)', en: 'Baker (Bäcker)' },
      note: { bn: 'রুটি, পেস্ট্রি ও বেকারি উৎপাদনের প্রশিক্ষণ।', en: 'Training in bread, pastry and bakery production.' },
      sectorIds: ['hotel-restaurant', 'manufacturing'],
    },
    {
      id: 'cook',
      name: { bn: 'কুক (Koch)', en: 'Cook (Koch)' },
      note: { bn: 'রেস্তোরাঁর রান্নাঘরে পেশাগত প্রশিক্ষণ।', en: 'Professional training in a restaurant kitchen.' },
      sectorIds: ['hotel-restaurant', 'hospitality'],
    },
    {
      id: 'electronics-technician',
      name: { bn: 'ইলেকট্রনিক্স টেকনিশিয়ান (Elektroniker)', en: 'Electronics technician (Elektroniker)' },
      note: { bn: 'বৈদ্যুতিক ও ইলেকট্রনিক সিস্টেমের ইনস্টলেশন ও মেরামত।', en: 'Installing and repairing electrical and electronic systems.' },
      sectorIds: ['electrical'],
    },
    {
      id: 'nursing',
      name: { bn: 'নার্সিং প্রশিক্ষণ (Pflegefachfrau/-mann)', en: 'Nursing training (Pflegefachfrau/-mann)' },
      note: { bn: 'স্বীকৃত তিন বছরের নার্সিং প্রশিক্ষণ; জার্মান B2 সাধারণত দরকার।', en: 'Recognised three-year nursing training; German B2 is usually needed.' },
      sectorIds: ['nursing', 'caregiving', 'healthcare'],
    },
  ],
  sources: [
    {
      name: { bn: 'Make it in Germany — Ausbildung', en: 'Make it in Germany — Ausbildung' },
      url: 'https://www.make-it-in-germany.com/en/visa-residence/types/ausbildung',
      covers: { bn: 'প্রশিক্ষণের ভিসার শর্ত ও আবেদন প্রক্রিয়া।', en: 'Visa conditions and the application process for training.' },
    },
    {
      name: { bn: 'Federal Employment Agency (Arbeitsagentur)', en: 'Federal Employment Agency (Arbeitsagentur)' },
      url: 'https://www.arbeitsagentur.de/',
      covers: { bn: 'প্রশিক্ষণের সুযোগ ও পেশাগত তথ্য।', en: 'Training places and occupational information.' },
    },
    {
      name: { bn: 'Anerkennung in Deutschland', en: 'Anerkennung in Deutschland' },
      url: 'https://www.anerkennung-in-deutschland.de/html/en/index.php',
      covers: { bn: 'বিদেশি সনদের স্বীকৃতি যাচাই।', en: 'Checking recognition of foreign certificates.' },
    },
  ],
  warnings: [
    {
      bn: 'Ausbildung একটি প্রশিক্ষণ — পূর্ণ বেতনের চাকরি নয়। “প্রশিক্ষণের সুযোগ কিনে দেওয়া” দাবি করা এজেন্সি সাধারণত প্রতারণা।',
      en: 'Ausbildung is training, not a full-salary job. Agencies selling a “guaranteed training place” are usually a scam.',
    },
    {
      bn: 'চুক্তি না পড়ে স্বাক্ষর করবেন না; ভাতা, কর্মঘণ্টা ও ছুটি স্পষ্ট থাকতে হবে।',
      en: 'Do not sign without reading the contract; allowance, hours and holidays must be stated.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

const GERMANY_SKILLED_WORKER: WorkRoute = {
  id: 'germany-skilled-worker',
  slug: 'skilled-worker',
  country: 'germany',
  kind: 'work-visa',
  status: 'verified',
  name: { bn: 'Skilled Worker — দক্ষ কর্মীর ওয়ার্ক ভিসা', en: 'Skilled Worker — work visa for qualified professionals' },
  shortName: { bn: 'Skilled Worker', en: 'Skilled Worker' },
  summary: {
    bn: 'স্বীকৃত পেশাগত বা একাডেমিক যোগ্যতা ও জার্মানির একটি চাকরির প্রস্তাব থাকলে দক্ষ কর্মী হিসেবে কাজের অনুমতি পাওয়া যায়; উচ্চ বেতনের ক্ষেত্রে EU Blue Card।',
    en: 'With a recognised vocational or academic qualification and a job offer in Germany you can get a work permit as a skilled worker; higher-paid roles can use the EU Blue Card.',
  },
  nature: {
    bn: 'এটি একটি ওয়ার্ক ভিসা/রেসিডেন্স পারমিট — প্রশিক্ষণ বা স্বেচ্ছাসেবা নয়।',
    en: 'This is a work visa / residence permit — not training and not volunteer service.',
  },
  eligibility: {
    bn: 'জার্মানিতে স্বীকৃত যোগ্যতা, নির্দিষ্ট পেশার চাকরির প্রস্তাব, এবং পেশা অনুযায়ী ভাষার প্রমাণ। নিয়ন্ত্রিত পেশায় (যেমন নার্সিং) স্বীকৃতি বাধ্যতামূলক।',
    en: 'A qualification recognised in Germany, a job offer in that occupation, and language evidence as the job requires. Regulated professions such as nursing need formal recognition.',
  },
  education: {
    bn: 'স্বীকৃত ভোকেশনাল যোগ্যতা বা বিশ্ববিদ্যালয়ের ডিগ্রি।',
    en: 'A recognised vocational qualification or a university degree.',
  },
  language: {
    bn: 'কাজভেদে ভিন্ন — সাধারণত জার্মান B1/B2; কিছু আইটি ও প্রকৌশল পদে ইংরেজি চলতে পারে।',
    en: 'Varies by job — usually German B1/B2; some IT and engineering roles run in English.',
  },
  age: {
    bn: 'ওয়ার্ক ভিসার জন্য নির্দিষ্ট বয়সসীমা নেই।',
    en: 'There is no fixed age limit for the work visa.',
  },
  salary: {
    bn: 'বেতন নিয়োগকর্তা ঠিক করেন; Blue Card-এর জন্য বছরে একটি সর্বনিম্ন বেতনসীমা থাকে যা প্রতি বছর বদলায় — সর্বশেষ সংখ্যা সরকারি পোর্টালে দেখুন।',
    en: 'The employer sets the salary; the Blue Card requires an annual minimum threshold that changes every year — check the current figure on the official portal.',
  },
  permit: {
    bn: 'চাকরির চুক্তি ও স্বীকৃতির ভিত্তিতে §18a/§18b রেসিডেন্স পারমিট, অথবা Blue Card। মেয়াদ ও নবায়ন চুক্তি ও পারমিটের ধরনের উপর নির্ভর করে।',
    en: 'A §18a/§18b residence permit or a Blue Card, based on the job contract and recognition. Duration and renewal depend on the contract and the permit type.',
  },
  steps: [
    {
      bn: 'আপনার সনদ জার্মানিতে স্বীকৃত কি না Anerkennung পোর্টালে যাচাই করুন।',
      en: 'Check on the Anerkennung portal whether your certificate is recognised in Germany.',
    },
    {
      bn: 'চাকরি খুঁজুন (Make it in Germany, Arbeitsagentur, কোম্পানির ক্যারিয়ার পেজ)।',
      en: 'Find a job (Make it in Germany, Arbeitsagentur, company career pages).',
    },
    {
      bn: 'চুক্তি স্বাক্ষর করে জার্মান দূতাবাসে ওয়ার্ক ভিসা বা Blue Card-এর আবেদন করুন।',
      en: 'Sign the contract and apply for the work visa or Blue Card at the German mission.',
    },
    {
      bn: 'জার্মানিতে পৌঁছে বাসস্থান নিবন্ধন (Anmeldung) ও রেসিডেন্স পারমিট নিন।',
      en: 'On arrival, register your address (Anmeldung) and collect the residence permit.',
    },
  ],
  categories: [
    {
      id: 'nursing',
      name: { bn: 'নার্সিং ও কেয়ার', en: 'Nursing and care' },
      note: { bn: 'স্বীকৃত নার্সিং যোগ্যতা ও জার্মান ভাষার প্রমাণ দরকার।', en: 'A recognised nursing qualification and German language evidence are required.' },
      sectorIds: ['nursing', 'caregiving', 'healthcare'],
    },
    {
      id: 'engineering',
      name: { bn: 'প্রকৌশল ও কারিগরি পেশা', en: 'Engineering and technical trades' },
      note: { bn: 'মেকাট্রনিক্স, ইলেকট্রিক্যাল ও মেশিন নির্মাণের মতো পেশা।', en: 'Occupations such as mechatronics, electrical and machine building.' },
      sectorIds: ['electrical', 'welding', 'manufacturing'],
    },
    {
      id: 'it',
      name: { bn: 'আইটি ও সফটওয়্যার', en: 'IT and software' },
      note: { bn: 'অনেক ক্ষেত্রে ইংরেজি চলতে পারে, তবে ডিগ্রি বা সমমানের অভিজ্ঞতা লাগে।', en: 'English is often enough, but a degree or equivalent experience is required.' },
      sectorIds: ['it-technology'],
    },
    {
      id: 'hospitality',
      name: { bn: 'আতিথেয়তা ও রেস্তোরাঁ', en: 'Hospitality and restaurants' },
      note: { bn: 'স্বীকৃত পেশাগত যোগ্যতা ও জার্মান ভাষা সাধারণত দরকার।', en: 'A recognised vocational qualification and German are usually needed.' },
      sectorIds: ['hospitality', 'hotel-restaurant'],
    },
  ],
  sources: [
    {
      name: { bn: 'Make it in Germany — Skilled Worker', en: 'Make it in Germany — Skilled Worker' },
      url: 'https://www.make-it-in-germany.com/en/visa-residence/types/skilled-worker',
      covers: { bn: 'ওয়ার্ক ভিসার শর্ত ও আবেদন।', en: 'Work visa conditions and the application.' },
    },
    {
      name: { bn: 'Make it in Germany — EU Blue Card', en: 'Make it in Germany — EU Blue Card' },
      url: 'https://www.make-it-in-germany.com/en/visa-residence/types/blue-card',
      covers: { bn: 'Blue Card-এর বর্তমান বেতনসীমা ও শর্ত।', en: 'The current Blue Card salary threshold and conditions.' },
    },
    {
      name: { bn: 'Anerkennung in Deutschland', en: 'Anerkennung in Deutschland' },
      url: 'https://www.anerkennung-in-deutschland.de/html/en/index.php',
      covers: { bn: 'যোগ্যতার স্বীকৃতি যাচাই।', en: 'Checking qualification recognition.' },
    },
  ],
  warnings: [
    {
      bn: 'কোনো এজেন্সি “স্বীকৃতি গ্যারান্টি” দিতে পারে না — স্বীকৃতি সংশ্লিষ্ট কর্তৃপক্ষই দেয়।',
      en: 'No agency can guarantee recognition — only the competent authority decides.',
    },
    {
      bn: 'Blue Card-এর বেতনসীমা প্রতি বছর বদলায়; পুরোনো ব্লগের সংখ্যা বিশ্বাস করবেন না।',
      en: 'The Blue Card salary threshold changes every year; do not trust numbers from old blog posts.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

const GERMANY_FSJ: WorkRoute = {
  id: 'germany-fsj',
  slug: 'fsj',
  country: 'germany',
  kind: 'volunteer-service',
  status: 'verified',
  name: { bn: 'FSJ — স্বেচ্ছাসেবী সামাজিক বছর (Freiwilliges Soziales Jahr)', en: 'FSJ — Voluntary Social Year (Freiwilliges Soziales Jahr)' },
  shortName: { bn: 'FSJ', en: 'FSJ' },
  summary: {
    bn: 'তরুণদের জন্য সাধারণত ১২ মাসের (৬–১৮ মাসও সম্ভব) স্বেচ্ছাসেবী সামাজিক সেবা — বৃদ্ধাশ্রম, হাসপাতাল, কিন্ডারগার্টেন বা প্রতিবন্ধী সহায়তা কেন্দ্রে।',
    en: 'A voluntary social service year for young people, usually 12 months (6–18 possible), in care homes, hospitals, kindergartens or disability support.',
  },
  nature: {
    bn: 'এটি স্বেচ্ছাসেবা (ভলান্টিয়ার সার্ভিস) — চাকরি বা সাধারণ ওয়ার্ক ভিসা নয়। ভিসা হয় স্বেচ্ছাসেবা কর্মসূচির জন্য, এবং এটি দক্ষ কর্মীর ভিসার বিকল্প নয়।',
    en: 'This is volunteer service — not a job and not a standard work visa. The visa is issued for the voluntary service, and it is not a substitute for a skilled worker visa.',
  },
  eligibility: {
    bn: 'সাধারণত ১৬–২৬ বছর (কিছু প্রদানকারী ২৭ পর্যন্ত), স্কুল শেষ, এবং জার্মান ভাষায় যোগাযোগের সামর্থ্য। নির্দিষ্ট বয়সসীমা প্রদানকারী সংস্থাই ঠিক করে।',
    en: 'Usually 16–26 (some providers up to 27), school completed, and the ability to communicate in German. The provider sets the exact age limit.',
  },
  education: {
    bn: 'কোনো নির্দিষ্ট পেশাগত যোগ্যতা লাগে না।',
    en: 'No specific vocational qualification is required.',
  },
  language: {
    bn: 'সাধারণত জার্মান B1; কেয়ার সেটিংসে যোগাযোগের জন্য বেশি দরকার হতে পারে।',
    en: 'Usually German B1; care settings may need more for daily communication.',
  },
  age: {
    bn: 'সাধারণত ১৬ থেকে ২৬ বছর; প্রদানকারীভেদে ভিন্ন।',
    en: 'Usually 16 to 26; it varies by provider.',
  },
  salary: {
    bn: 'বেতন নয় — মাসিক পকেট মানি, থাকা-খাওয়া ও যাতায়াতের ব্যবস্থা বা ভাতা পাওয়া যায়।',
    en: 'Not a salary — you receive monthly pocket money plus accommodation, meals and transport or allowances.',
  },
  permit: {
    bn: 'স্বেচ্ছাসেবা কর্মসূচির জন্য রেসিডেন্স পারমিট; আবাসন ও চুক্তি প্রদানকারী সংস্থা দেয়। শর্ত জার্মান দূতাবাস/দূতাবাসের সাইটে দেখুন।',
    en: 'A residence permit for the voluntary service; the provider supplies the placement and contract. Check the conditions with the German mission.',
  },
  steps: [
    {
      bn: 'FSJ প্রদানকারী সংস্থা খুঁজুন (যেমন Diakonie, Caritas, DRK, AWO) এবং তাদের শর্ত পড়ুন।',
      en: 'Find an FSJ provider (for example Diakonie, Caritas, DRK, AWO) and read its conditions.',
    },
    {
      bn: 'আবেদন করুন, সাক্ষাৎকার দিন এবং চুক্তি নিন।',
      en: 'Apply, interview and receive the contract.',
    },
    {
      bn: 'জার্মান দূতাবাসে স্বেচ্ছাসেবার ভিসার আবেদন করুন।',
      en: 'Apply for the voluntary service visa at the German mission.',
    },
    {
      bn: 'জার্মানিতে পৌঁছে সেমিনার ও কর্মস্থলের নির্ধারিত প্রশিক্ষণে অংশ নিন।',
      en: 'On arrival, attend the required seminars and workplace induction.',
    },
  ],
  categories: [
    {
      id: 'elderly-care',
      name: { bn: 'বৃদ্ধদের সেবা', en: 'Care for older people' },
      note: { bn: 'বৃদ্ধাশ্রম ও ডে-কেয়ার সেন্টারে দৈনন্দিন সহায়তা।', en: 'Daily support in care homes and day-care centres.' },
      sectorIds: ['caregiving'],
    },
    {
      id: 'kindergarten',
      name: { bn: 'কিন্ডারগার্টেন ও শিশু সহায়তা', en: 'Kindergarten and child support' },
      note: { bn: 'শিশুদের সঙ্গে সহায়ক কাজ; ভাষা ও যোগাযোগ গুরুত্বপূর্ণ।', en: 'Support work with children; language and communication matter.' },
      sectorIds: ['caregiving'],
    },
    {
      id: 'hospital',
      name: { bn: 'হাসপাতাল সহায়তা', en: 'Hospital support' },
      note: { bn: 'ওয়ার্ডে সহায়ক কাজ — চিকিৎসা সেবা নয়।', en: 'Ward support work — not medical treatment.' },
      sectorIds: ['healthcare'],
    },
  ],
  sources: [
    {
      name: { bn: 'Bundesfreiwilligendienst — স্বেচ্ছাসেবা বিভাগ', en: 'Federal volunteer services (BMFSFJ)' },
      url: 'https://www.bmbfsfj.bund.de/',
      covers: { bn: 'FSJ/BFD-এর জাতীয় নিয়ম ও আইনি ভিত্তি।', en: 'The national rules and legal basis for FSJ/BFD.' },
    },
    {
      name: { bn: 'Make it in Germany — ভাষা ও প্রস্তুতি', en: 'Make it in Germany — language and preparation' },
      url: 'https://www.make-it-in-germany.com/en/living-in-germany/learn-german',
      covers: { bn: 'জার্মান ভাষার প্রয়োজনীয়তা ও শেখার উপায়।', en: 'German language requirements and how to learn.' },
    },
  ],
  warnings: [
    {
      bn: 'FSJ একটি স্বেচ্ছাসেবা কর্মসূচি — এটি দিয়ে দক্ষ কর্মীর ভিসা বা স্থায়ী বসবাসের দাবি করা যায় না।',
      en: 'FSJ is a volunteer programme — it does not lead to a skilled worker visa or permanent residence by itself.',
    },
    {
      bn: 'FSJ প্লেসমেন্টের জন্য কোনো বড় ফি দেবেন না; প্রদানকারী সংস্থা সরাসরি আবেদন নেয়।',
      en: 'Do not pay a large fee for an FSJ placement; providers accept applications directly.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

const GERMANY_BFD: WorkRoute = {
  id: 'germany-bfd',
  slug: 'bfd',
  country: 'germany',
  kind: 'volunteer-service',
  status: 'verified',
  name: { bn: 'BFD — ফেডারেল স্বেচ্ছাসেবী সেবা (Bundesfreiwilligendienst)', en: 'BFD — Federal Volunteer Service (Bundesfreiwilligendienst)' },
  shortName: { bn: 'BFD', en: 'BFD' },
  summary: {
    bn: '১৬ বছর থেকে সব বয়সের জন্য উন্মুক্ত ফেডারেল স্বেচ্ছাসেবা, সাধারণত ১২ মাস (৬–২৪ মাস), সামাজিক, পরিবেশ, সংস্কৃতি বা ক্রীড়া সংস্থায়।',
    en: 'A federal volunteer service open from age 16 with no upper limit, usually 12 months (6–24), in social, environmental, cultural or sports organisations.',
  },
  nature: {
    bn: 'এটি স্বেচ্ছাসেবা (ভলান্টিয়ার সার্ভিস) — চাকরি নয় এবং সাধারণ ওয়ার্ক ভিসা নয়।',
    en: 'This is volunteer service — not a job and not a standard work visa.',
  },
  eligibility: {
    bn: 'কমপক্ষে ১৬ বছর, কোনো সর্বোচ্চ বয়সসীমা নেই, এবং জার্মান ভাষায় যোগাযোগের সামর্থ্য।',
    en: 'At least 16, no upper age limit, and the ability to communicate in German.',
  },
  education: {
    bn: 'কোনো নির্দিষ্ট যোগ্যতা লাগে না।',
    en: 'No specific qualification is required.',
  },
  language: {
    bn: 'সাধারণত জার্মান B1।',
    en: 'Usually German B1.',
  },
  age: {
    bn: '১৬ বছর বা তার বেশি; কোনো সর্বোচ্চ সীমা নেই।',
    en: '16 or over; there is no upper limit.',
  },
  salary: {
    bn: 'বেতন নয় — পকেট মানি, থাকা-খাওয়া ও যাতায়াতের ভাতা।',
    en: 'Not a salary — pocket money plus accommodation, meals and transport allowances.',
  },
  permit: {
    bn: 'স্বেচ্ছাসেবার জন্য রেসিডেন্স পারমিট; চুক্তি ও আবাসন প্রদানকারী প্রতিষ্ঠান (Einsatzstelle) দেয়।',
    en: 'A residence permit for the voluntary service; the host organisation (Einsatzstelle) provides the contract and accommodation.',
  },
  steps: [
    {
      bn: 'BFD-এর অফিসিয়াল সাইটে Einsatzstelle (হোস্ট প্রতিষ্ঠান) খুঁজুন।',
      en: 'Find an Einsatzstelle (host organisation) on the official BFD site.',
    },
    {
      bn: 'আবেদন করুন এবং চুক্তি (Vereinbarung) নিন।',
      en: 'Apply and receive the agreement (Vereinbarung).',
    },
    {
      bn: 'জার্মান দূতাবাসে স্বেচ্ছাসেবার ভিসার আবেদন করুন।',
      en: 'Apply for the voluntary service visa at the German mission.',
    },
  ],
  categories: [
    {
      id: 'care',
      name: { bn: 'কেয়ার ও সামাজিক সেবা', en: 'Care and social services' },
      note: { bn: 'বৃদ্ধ, প্রতিবন্ধী ও শিশুদের সহায়তায় স্বেচ্ছাসেবা।', en: 'Volunteering with older people, people with disabilities and children.' },
      sectorIds: ['caregiving'],
    },
    {
      id: 'environment',
      name: { bn: 'পরিবেশ ও প্রকৃতি', en: 'Environment and nature' },
      note: { bn: 'সংরক্ষণ, বাগান ও পরিবেশ শিক্ষা প্রকল্প।', en: 'Conservation, gardening and environmental education projects.' },
      sectorIds: ['agriculture'],
    },
    {
      id: 'culture-sport',
      name: { bn: 'সংস্কৃতি ও ক্রীড়া', en: 'Culture and sport' },
      note: { bn: 'সংস্কৃতি কেন্দ্র, জাদুঘর ও ক্রীড়া ক্লাবে সহায়তা।', en: 'Support in cultural centres, museums and sports clubs.' },
    },
  ],
  sources: [
    {
      name: { bn: 'Bundesfreiwilligendienst — অফিসিয়াল সাইট', en: 'Bundesfreiwilligendienst — official site' },
      url: 'https://www.bundesfreiwilligendienst.de/',
      covers: { bn: 'BFD-এর শর্ত, হোস্ট প্রতিষ্ঠান ও আবেদন।', en: 'BFD conditions, host organisations and applications.' },
    },
    {
      name: { bn: 'Bundesfreiwilligendienst — স্বেচ্ছাসেবা বিভাগ', en: 'Federal volunteer services (BMFSFJ)' },
      url: 'https://www.bmbfsfj.bund.de/',
      covers: { bn: 'জাতীয় নিয়ম ও আইনি ভিত্তি।', en: 'National rules and the legal basis.' },
    },
  ],
  warnings: [
    {
      bn: 'BFD কোনো চাকরি নয় — এটি দিয়ে কাজের অভিজ্ঞতা হয়, কিন্তু ওয়ার্ক ভিসা পাওয়া যায় না।',
      en: 'BFD is not a job — it gives experience, but it does not grant a work visa.',
    },
    {
      bn: 'হোস্ট প্রতিষ্ঠানের নাম ও ঠিকানা নিজে যাচাই করুন।',
      en: 'Verify the host organisation’s name and address yourself.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

/* -------------------------------------------------------------------------
 * South Korea
 * ---------------------------------------------------------------------- */

const SOUTH_KOREA_EPS: WorkRoute = {
  id: 'south-korea-eps',
  slug: 'eps',
  country: 'south-korea',
  kind: 'work-visa',
  status: 'verified',
  name: { bn: 'EPS — Employment Permit System (E-9 ভিসা)', en: 'EPS — Employment Permit System (E-9 visa)' },
  shortName: { bn: 'EPS', en: 'EPS' },
  summary: {
    bn: 'সরকার-থেকে-সরকার কর্মসূচি: কোরিয়ান ভাষার পরীক্ষা (EPS-TOPIK) পাশ করে প্রোফাইল জমা দিলে সরকার নিয়োগকর্তার সঙ্গে মিলিয়ে দেয়। বাংলাদেশ এই কর্মসূচিতে অংশগ্রহণ করে।',
    en: 'A government-to-government programme: pass the Korean language test (EPS-TOPIK), submit a profile, and the government matches you with an employer. Bangladesh participates.',
  },
  nature: {
    bn: 'এটি একটি ওয়ার্ক ভিসা (E-9, অ-পেশাদার কর্মসংস্থান), প্রশিক্ষণ বা স্বেচ্ছাসেবা নয়।',
    en: 'This is a work visa (E-9, non-professional employment) — not training and not volunteer service.',
  },
  eligibility: {
    bn: 'সাধারণত আবেদনের সময় ১৮–৩৯ বছর, EPS-TOPIK পাশ, স্বাস্থ্য পরীক্ষা ও অপরাধমুক্ত সনদ; আবেদন BOESL/HRD Korea-এর নির্ধারিত প্রক্রিয়ায়।',
    en: 'Generally 18–39 at application, an EPS-TOPIK pass, a health check and a clean criminal record; apply through the official BOESL/HRD Korea process.',
  },
  education: {
    bn: 'নির্দিষ্ট শিক্ষাগত যোগ্যতা বাধ্যতামূলক নয়; মৌলিক সাক্ষরতা ও প্রশিক্ষণে অংশ নেওয়া লাগে।',
    en: 'No specific academic qualification is mandatory; basic literacy and participation in training are required.',
  },
  language: {
    bn: 'কোরিয়ান ভাষা — EPS-TOPIK পরীক্ষা পাশ করতে হয়।',
    en: 'Korean — you must pass the EPS-TOPIK test.',
  },
  age: {
    bn: 'সাধারণত ১৮–৩৯ বছর; সর্বশেষ সরকারি বিজ্ঞপ্তিতে সংখ্যাটি যাচাই করুন।',
    en: 'Generally 18–39; confirm the current figure in the latest official notice.',
  },
  salary: {
    bn: 'কোরিয়ার সর্বনিম্ন মজুরি আইন প্রযোজ্য; ওভারটাইম আলাদা। থাকার ব্যবস্থা চুক্তি অনুযায়ী নিয়োগকর্তা দেন বা ভাতা দেন।',
    en: 'Korean minimum wage law applies; overtime is paid separately. Accommodation is provided or compensated according to the contract.',
  },
  permit: {
    bn: 'E-9 ভিসা; চুক্তির মেয়াদ সাধারণত সর্বোচ্চ ৪ বছর ১০ মাস পর্যন্ত, সরকারি নিয়ম অনুযায়ী।',
    en: 'An E-9 visa; the contract can run up to about four years and ten months under the official rules.',
  },
  steps: [
    {
      bn: 'BOESL-এ EPS-এর জন্য নিবন্ধন করুন এবং নির্ধারিত ফি ছাড়া অন্য টাকা দেবেন না।',
      en: 'Register for EPS with BOESL and pay nothing beyond the official fees.',
    },
    {
      bn: 'কোরিয়ান ভাষা শিখে EPS-TOPIK পরীক্ষা দিন।',
      en: 'Learn Korean and sit the EPS-TOPIK test.',
    },
    {
      bn: 'প্রোফাইল জমা দিন; সরকারি মিলকরণের অপেক্ষা করুন।',
      en: 'Submit your profile and wait for the government matching.',
    },
    {
      bn: 'নিয়োগকর্তার সঙ্গে চুক্তি করুন, স্বাস্থ্য পরীক্ষা সম্পন্ন করুন এবং E-9 ভিসার আবেদন করুন।',
      en: 'Sign the contract, complete the health check and apply for the E-9 visa.',
    },
    {
      bn: 'কোরিয়ায় পৌঁছে বাধ্যতামূলক ওরিয়েন্টেশন নিন এবং কর্মস্থলে যোগ দিন।',
      en: 'On arrival, attend the mandatory orientation and start at the workplace.',
    },
  ],
  categories: [
    {
      id: 'manufacturing',
      name: { bn: 'উৎপাদন ও কারখানা', en: 'Manufacturing and factories' },
      note: { bn: 'অ্যাসেম্বলি, মেশিন অপারেশন ও প্যাকিং।', en: 'Assembly, machine operation and packing.' },
      sectorIds: ['manufacturing', 'factory-work'],
    },
    {
      id: 'construction',
      name: { bn: 'নির্মাণ', en: 'Construction' },
      note: { bn: 'নির্মাণস্থলে সহায়ক ও দক্ষ কাজ।', en: 'Site support and skilled construction work.' },
      sectorIds: ['construction'],
    },
    {
      id: 'agriculture',
      name: { bn: 'কৃষি ও পশুপালন', en: 'Agriculture and livestock' },
      note: { bn: 'খামার, গ্রিনহাউস ও পশুপালনের কাজ।', en: 'Farm, greenhouse and livestock work.' },
      sectorIds: ['agriculture'],
    },
    {
      id: 'fishing',
      name: { bn: 'মাছ ধরার কাজ', en: 'Fishing' },
      note: { bn: 'জাহাজে মাছ ধরার কাজ — শারীরিক পরিশ্রম বেশি।', en: 'Work on fishing vessels — physically demanding.' },
    },
  ],
  sources: [
    {
      name: { bn: 'EPS — অফিসিয়াল সাইট (ইংরেজি)', en: 'EPS — official site (English)' },
      url: 'https://www.eps.go.kr/eo/main.eo',
      covers: { bn: 'কর্মসূচির নিয়ম, পরীক্ষা ও আবেদন।', en: 'Programme rules, the test and applications.' },
    },
    {
      name: { bn: 'HRD Korea', en: 'HRD Korea' },
      url: 'https://www.hrdkorea.or.kr/',
      covers: { bn: 'EPS-TOPIK ও প্রশিক্ষণ।', en: 'EPS-TOPIK and training.' },
    },
    {
      name: { bn: 'EPS — কর্মীর তথ্য', en: 'EPS — worker information' },
      url: 'https://www.eps.go.kr/eo/eps/worker/workerInfo.eo',
      covers: { bn: 'কর্মীর অধিকার ও চুক্তির নিয়ম।', en: 'Worker rights and contract rules.' },
    },
  ],
  warnings: [
    {
      bn: 'EPS-এ কোনো দালাল নেই — সরকারি তালিকা ও পরীক্ষাই একমাত্র পথ। “গ্যারান্টি চাকরি” বলে টাকা নেওয়া প্রতারণা।',
      en: 'There are no brokers in EPS — the official roster and test are the only route. “Guaranteed job” payments are fraud.',
    },
    {
      bn: 'নিয়োগকর্তা পরিবর্তন ও পুনর্নিবেশনের নিয়ম সরকারি; মুখে বলা কথায় বিশ্বাস করবেন না।',
      en: 'Employer changes and re-entry follow official rules; do not rely on verbal promises.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

/* -------------------------------------------------------------------------
 * Canada
 * ---------------------------------------------------------------------- */

const CANADA_TFWP: WorkRoute = {
  id: 'canada-tfwp',
  slug: 'tfwp',
  country: 'canada',
  kind: 'employer-sponsored',
  status: 'verified',
  name: {
    bn: 'TFWP — অস্থায়ী বিদেশি কর্মী কর্মসূচি (LMIA-ভিত্তিক ওয়ার্ক পারমিট)',
    en: 'TFWP — Temporary Foreign Worker Program (LMIA-based work permit)',
  },
  shortName: { bn: 'TFWP', en: 'TFWP' },
  summary: {
    bn: 'নিয়োগকর্তা-নির্দিষ্ট ওয়ার্ক পারমিট: কানাডার নিয়োগকর্তা LMIA নিলে বা LMIA-মুক্ত প্রস্তাব দিলে কর্মী IRCC-তে আবেদন করেন।',
    en: 'An employer-specific work permit: the Canadian employer obtains an LMIA or an LMIA-exempt offer, and the worker applies to IRCC.',
  },
  nature: {
    bn: 'এটি একটি অস্থায়ী, নিয়োগকর্তা-নির্দিষ্ট ওয়ার্ক পারমিট — স্থায়ী বসবাস (PR) নয়। নিয়োগকর্তা বদলাতে নতুন অনুমতি লাগতে পারে।',
    en: 'This is a temporary, employer-specific work permit — not permanent residence. Changing employer can require a new permit.',
  },
  eligibility: {
    bn: 'কানাডার নিয়োগকর্তার চাকরির প্রস্তাব, নিয়োগকর্তার LMIA বা LMIA-মুক্ত প্রস্তাব, চাকরির শর্ত পূরণ এবং কানাডায় প্রবেশের যোগ্যতা।',
    en: 'A job offer from a Canadian employer, the employer’s LMIA or an LMIA-exempt offer, meeting the job’s requirements, and admissibility to Canada.',
  },
  education: {
    bn: 'চাকরি অনুযায়ী ভিন্ন — Job Bank বিজ্ঞপ্তিতেই শিক্ষাগত শর্ত লেখা থাকে।',
    en: 'Varies by job — the Job Bank posting states the education requirement.',
  },
  language: {
    bn: 'ইংরেজি বা ফরাসি; কিছু পদে ভাষা পরীক্ষার স্কোর চাওয়া হয়।',
    en: 'English or French; some roles ask for a language test score.',
  },
  age: {
    bn: 'ওয়ার্ক পারমিটের জন্য ফেডারেল বয়সসীমা নেই, তবে ১৮ বছরের কম বয়সীদের জন্য আলাদা নিয়ম।',
    en: 'There is no federal age limit for a work permit, though different rules apply under 18.',
  },
  salary: {
    bn: 'ঐ পেশা ও অঞ্চলের প্রচলিত মজুরি (prevailing wage) অনুযায়ী হতে হয়; বিজ্ঞপ্তিতে বেতন লেখা থাকে।',
    en: 'It must meet the prevailing wage for the occupation and region; the posting states the wage.',
  },
  permit: {
    bn: 'নিয়োগকর্তা-নির্দিষ্ট ওয়ার্ক পারমিট, LMIA-এর মেয়াদ অনুযায়ী; কিছু ক্ষেত্রে LMIA-মুক্ত সুবিধা।',
    en: 'An employer-specific work permit, valid according to the LMIA; some offers are LMIA-exempt.',
  },
  steps: [
    {
      bn: 'Job Bank-এ এমন বিজ্ঞপ্তি খুঁজুন যেখানে স্পষ্ট লেখা আছে যে কানাডার বাইরের প্রার্থীরাও আবেদন করতে পারেন।',
      en: 'Find a Job Bank posting that explicitly says applicants outside Canada may apply.',
    },
    {
      bn: 'নিয়োগকর্তা LMIA-এর জন্য আবেদন করেন (বা LMIA-মুক্ত প্রস্তাব দেন)।',
      en: 'The employer applies for the LMIA (or provides an LMIA-exempt offer).',
    },
    {
      bn: 'IRCC-তে ওয়ার্ক পারমিটের আবেদন করুন, বায়োমেট্রিক্স দিন এবং ফি দিন।',
      en: 'Apply to IRCC for the work permit, give biometrics and pay the fees.',
    },
    {
      bn: 'অনুমোদনের পর প্রবেশপথে ওয়ার্ক পারমিট নিন এবং চুক্তি অনুযায়ী কাজ শুরু করুন।',
      en: 'After approval, collect the work permit at the port of entry and start work under the contract.',
    },
  ],
  categories: [
    {
      id: 'construction',
      name: { bn: 'নির্মাণ', en: 'Construction' },
      note: { bn: 'নির্মাণকর্মী, সহায়ক ও ট্রেড কাজ।', en: 'Construction labour, helpers and trades.' },
      sectorIds: ['construction'],
    },
    {
      id: 'food-service',
      name: { bn: 'খাদ্য সেবা ও বেকারি', en: 'Food service and bakery' },
      note: { bn: 'বেকার, রাঁধুনি ও রেস্তোরাঁর কাজ।', en: 'Baking, cooking and restaurant work.' },
      sectorIds: ['hotel-restaurant', 'hospitality'],
    },
    {
      id: 'hospitality',
      name: { bn: 'আতিথেয়তা ও ব্যবস্থাপনা', en: 'Hospitality and management' },
      note: { bn: 'হোটেল, রেস্তোরাঁ ও খুচরা ব্যবস্থাপনা।', en: 'Hotel, restaurant and retail management.' },
      sectorIds: ['hospitality'],
    },
    {
      id: 'agriculture',
      name: { bn: 'কৃষি', en: 'Agriculture' },
      note: { bn: 'খামার, গ্রিনহাউস ও মৌসুমি কৃষিকাজ।', en: 'Farm, greenhouse and seasonal agricultural work.' },
      sectorIds: ['agriculture'],
    },
  ],
  sources: [
    {
      name: { bn: 'IRCC — কানাডায় কাজ', en: 'IRCC — Work in Canada' },
      url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html',
      covers: { bn: 'ওয়ার্ক পারমিটের ধরন ও আবেদন।', en: 'Work permit types and applications.' },
    },
    {
      name: { bn: 'ESDC — অস্থায়ী বিদেশি কর্মী', en: 'ESDC — Temporary foreign workers' },
      url: 'https://www.canada.ca/en/employment-social-development/services/foreign-workers.html',
      covers: { bn: 'LMIA ও নিয়োগকর্তার দায়িত্ব।', en: 'LMIA and employer obligations.' },
    },
    {
      name: { bn: 'Job Bank (কানাডা)', en: 'Job Bank (Canada)' },
      url: 'https://www.jobbank.gc.ca/home',
      covers: { bn: 'প্রকাশিত চাকরি ও “কে আবেদন করতে পারবেন” তথ্য।', en: 'Published vacancies and the “who can apply” statement.' },
    },
  ],
  warnings: [
    {
      bn: 'LMIA-এর খরচ নিয়োগকর্তা বহন করেন — চাকরির জন্য কোনো রিক্রুটারকে টাকা দেবেন না।',
      en: 'The employer pays for the LMIA — never pay a recruiter for a job.',
    },
    {
      bn: 'বিজ্ঞপ্তিতে “কানাডার বাইরের প্রার্থীরা আবেদন করতে পারবেন” স্পষ্ট না থাকলে ধরে নেবেন না।',
      en: 'Unless the posting explicitly accepts applicants outside Canada, do not assume you can apply.',
    },
    {
      bn: 'ওয়ার্ক পারমিট নিয়োগকর্তার সঙ্গে বাঁধা; চাকরি ছাড়লে নতুন অনুমতি লাগতে পারে।',
      en: 'The permit is tied to the employer; leaving the job can require a new permit.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

/* -------------------------------------------------------------------------
 * United Kingdom
 * ---------------------------------------------------------------------- */

const UK_SKILLED_WORKER: WorkRoute = {
  id: 'united-kingdom-skilled-worker',
  slug: 'skilled-worker',
  country: 'united-kingdom',
  kind: 'employer-sponsored',
  status: 'verified',
  name: { bn: 'Skilled Worker ভিসা (যুক্তরাজ্য)', en: 'Skilled Worker visa (United Kingdom)' },
  shortName: { bn: 'Skilled Worker', en: 'Skilled Worker' },
  summary: {
    bn: 'অনুমোদিত স্পনসর নিয়োগকর্তার চাকরির প্রস্তাব, Certificate of Sponsorship, ইংরেজি B1 এবং নির্ধারিত বেতনসীমা — এই শর্তে যুক্তরাজ্যে কাজের ভিসা।',
    en: 'A work visa for the UK with a job offer from a licensed sponsor, a Certificate of Sponsorship, English at B1 and the required salary threshold.',
  },
  nature: {
    bn: 'এটি নিয়োগকর্তা-স্পনসরকৃত ওয়ার্ক ভিসা; নির্দিষ্ট মেয়াদ শেষে বর্ধিতকরণ বা স্থায়ী বসবাসের আবেদন করা যায়, তবে তা স্বয়ংক্রিয় নয়।',
    en: 'This is an employer-sponsored work visa; extension or settlement can be applied for later, but neither is automatic.',
  },
  eligibility: {
    bn: 'অনুমোদিত স্পনসরের চাকরির প্রস্তাব, যোগ্য পেশার তালিকায় কাজ, Certificate of Sponsorship, ইংরেজি B1 এবং বেতনসীমা পূরণ।',
    en: 'A job offer from a licensed sponsor, an eligible occupation, a Certificate of Sponsorship, English at B1 and the salary threshold.',
  },
  education: {
    bn: 'পেশা অনুযায়ী ভিন্ন; অনেক পদে ডিগ্রি বা সমমানের অভিজ্ঞতা লাগে।',
    en: 'Varies by occupation; many roles need a degree or equivalent experience.',
  },
  language: {
    bn: 'ইংরেজি B1 (পড়া, লেখা, শোনা ও বলা) — অনুমোদিত পরীক্ষা বা যোগ্যতা দিয়ে প্রমাণ।',
    en: 'English B1 (reading, writing, speaking and listening), shown with an approved test or qualification.',
  },
  age: {
    bn: 'আবেদনের সময় কমপক্ষে ১৮ বছর।',
    en: 'At least 18 at the time of application.',
  },
  salary: {
    bn: 'সাধারণ বেতনসীমা বা পেশার going rate — যেটি বেশি, সেটি পূরণ করতে হয়; সংখ্যা প্রতি বছর বদলায়, gov.uk-এ দেখুন।',
    en: 'The general threshold or the occupation’s going rate, whichever is higher; the figures change yearly — check gov.uk.',
  },
  permit: {
    bn: 'Certificate of Sponsorship-এর ভিত্তিতে ভিসা, সাধারণত সর্বোচ্চ ৫ বছর পর্যন্ত; নির্দিষ্ট শর্তে স্থায়ী বসবাসের (settlement) পথ আছে।',
    en: 'A visa based on the Certificate of Sponsorship, usually up to five years; settlement is possible under specific rules.',
  },
  steps: [
    {
      bn: 'যুক্তরাজ্যের অনুমোদিত স্পনসর তালিকায় নিয়োগকর্তা খুঁজুন।',
      en: 'Find an employer on the UK register of licensed sponsors.',
    },
    {
      bn: 'চাকরির প্রস্তাব ও Certificate of Sponsorship নিন।',
      en: 'Get the job offer and the Certificate of Sponsorship.',
    },
    {
      bn: 'gov.uk-এ অনলাইনে আবেদন করুন, ফি ও Immigration Health Surcharge দিন, বায়োমেট্রিক্স দিন।',
      en: 'Apply online on gov.uk, pay the fee and the Immigration Health Surcharge, and give biometrics.',
    },
    {
      bn: 'ভিসা পাওয়ার পর নির্ধারিত সময়ের মধ্যে যুক্তরাজ্যে প্রবেশ করুন।',
      en: 'After the visa is granted, travel to the UK within the permitted period.',
    },
  ],
  categories: [
    {
      id: 'health-care',
      name: { bn: 'স্বাস্থ্য ও কেয়ার', en: 'Health and care' },
      note: { bn: 'নার্স, কেয়ার ওয়ার্কার ও স্বাস্থ্য সহায়ক পদ; নিয়ন্ত্রিত পেশায় নিবন্ধন লাগে।', en: 'Nurse, care worker and health support roles; regulated professions need registration.' },
      sectorIds: ['healthcare', 'nursing', 'caregiving'],
    },
    {
      id: 'construction',
      name: { bn: 'নির্মাণ', en: 'Construction' },
      note: { bn: 'নির্মাণ ট্রেড ও প্রকৌশল সহায়ক পদ।', en: 'Construction trades and engineering support roles.' },
      sectorIds: ['construction'],
    },
    {
      id: 'hospitality',
      name: { bn: 'আতিথেয়তা', en: 'Hospitality' },
      note: { bn: 'হোটেল ও রেস্তোরাঁর ব্যবস্থাপনা পদ।', en: 'Hotel and restaurant management roles.' },
      sectorIds: ['hospitality', 'hotel-restaurant'],
    },
    {
      id: 'it',
      name: { bn: 'আইটি ও প্রযুক্তি', en: 'IT and technology' },
      note: { bn: 'সফটওয়্যার, ডেটা ও সাইবার নিরাপত্তা পদ।', en: 'Software, data and cyber security roles.' },
      sectorIds: ['it-technology'],
    },
  ],
  sources: [
    {
      name: { bn: 'GOV.UK — Skilled Worker visa', en: 'GOV.UK — Skilled Worker visa' },
      url: 'https://www.gov.uk/skilled-worker-visa',
      covers: { bn: 'শর্ত, বেতনসীমা, ফি ও আবেদন।', en: 'Conditions, salary threshold, fees and the application.' },
    },
    {
      name: { bn: 'GOV.UK — চাকরির শর্ত', en: 'GOV.UK — your job' },
      url: 'https://www.gov.uk/skilled-worker-visa/your-job',
      covers: { bn: 'যোগ্য পেশা ও স্পনসরের শর্ত।', en: 'Eligible occupations and sponsor requirements.' },
    },
  ],
  warnings: [
    {
      bn: 'স্পনসরশিপ মানে চাকরি নিশ্চিত নয় — ভিসা ও চাকরি দুটোই আলাদা সিদ্ধান্ত।',
      en: 'Sponsorship is not a guarantee — the visa and the job are separate decisions.',
    },
    {
      bn: 'Certificate of Sponsorship-এর জন্য কাউকে টাকা দেবেন না; নিয়োগকর্তা আইনত ফি নিতে পারেন না।',
      en: 'Never pay for a Certificate of Sponsorship; employers are not allowed to charge for it.',
    },
  ],
  lastCheckedAt: '2026-11-14',
};

/* -------------------------------------------------------------------------
 * Registry
 * ---------------------------------------------------------------------- */

export const WORK_ROUTES: WorkRoute[] = [
  JAPAN_SSW,
  JAPAN_TITP,
  GERMANY_AUSBILDUNG,
  GERMANY_SKILLED_WORKER,
  GERMANY_FSJ,
  GERMANY_BFD,
  SOUTH_KOREA_EPS,
  CANADA_TFWP,
  UK_SKILLED_WORKER,
];

/** Route ids, for the content schema. */
export const WORK_ROUTE_IDS = WORK_ROUTES.map((r) => r.id) as [string, ...string[]];

export const routesForCountry = (countryId: string): WorkRoute[] =>
  WORK_ROUTES.filter((route) => route.country === countryId);

export const hasVerifiedRoutes = (countryId: string): boolean =>
  WORK_ROUTES.some((route) => route.country === countryId);

export const getWorkRoute = (id: string): WorkRoute | undefined =>
  WORK_ROUTES.find((route) => route.id === id);

/** Look a route up by its country + URL slug pair. */
export const getWorkRouteByPath = (countryId: string, slug: string): WorkRoute | undefined =>
  WORK_ROUTES.find((route) => route.country === countryId && route.slug === slug);

export const getRouteCategory = (
  route: WorkRoute,
  categoryId: string,
): RouteCategory | undefined => route.categories.find((c) => c.id === categoryId);
