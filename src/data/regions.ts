export type RegionId =
  | 'middle-east'
  | 'europe'
  | 'asia'
  | 'north-america'
  | 'oceania'
  | 'africa'
  | 'latin-america'
  | 'remote';

export interface Region {
  id: RegionId;
  nameBn: string;
  nameEn: string;
  shortBn: string;
  shortEn: string;
  descriptionBn: string;
  descriptionEn: string;
  order: number;
}

/**
 * Canonical region registry.
 *
 * This array is the single source of truth for region ids: the job schema
 * (`src/content.config.ts`) derives its `region` enum from it, so adding a
 * region here is enough for validation, routing and templates to accept it.
 */
export const REGIONS: Region[] = [
  {
    id: 'middle-east',
    nameBn: 'মধ্যপ্রাচ্য',
    nameEn: 'Middle East',
    shortBn: 'মধ্যপ্রাচ্য',
    shortEn: 'Middle East',
    descriptionBn:
      'সৌদি আরব, সংযুক্ত আরব আমিরাত, কাতার, কুয়েত, ওমান ও বাহরাইন — বাংলাদেশি কর্মীদের জন্য সবচেয়ে বড় গন্তব্য অঞ্চল। এখানে নির্মাণ, ড্রাইভিং, হোটেল, নিরাপত্তা ও কারখানার কাজ বেশি দেখা যায়।',
    descriptionEn:
      'Saudi Arabia, the United Arab Emirates, Qatar, Kuwait, Oman and Bahrain are the largest destinations for Bangladeshi workers. Construction, driving, hospitality, security and factory work are most common here.',
    order: 1,
  },
  {
    id: 'europe',
    nameBn: 'ইউরোপ',
    nameEn: 'Europe',
    shortBn: 'ইউরোপ',
    shortEn: 'Europe',
    descriptionBn:
      'ইউরোপে কাজের জন্য সাধারণত নিয়োগকর্তার স্পনসরশিপ, নির্দিষ্ট ভিসা ও ভাষার যোগ্যতা লাগে। জার্মানি, পোল্যান্ড, রোমানিয়া ও ক্রোয়েশিয়ায় দক্ষ কর্মী ও স্বাস্থ্যসেবার চাহিদা বেশি।',
    descriptionEn:
      'Working in Europe usually requires employer sponsorship, a specific visa route and language ability. Germany, Poland, Romania and Croatia show steady demand for skilled workers and healthcare staff.',
    order: 2,
  },
  {
    id: 'asia',
    nameBn: 'এশিয়া',
    nameEn: 'Asia',
    shortBn: 'এশিয়া',
    shortEn: 'Asia',
    descriptionBn:
      'জাপান, দক্ষিণ কোরিয়া, মালয়েশিয়া ও সিঙ্গাপুর — দক্ষতা ও ভাষা শিখে যাওয়ার সুযোগ বেশি। কোরিয়া ও জাপানে সরকারি কর্মসূচির মাধ্যমে যাওয়া যায়।',
    descriptionEn:
      'Japan, South Korea, Malaysia and Singapore offer strong routes for workers who invest in skills and language. Korea and Japan have government-run programmes.',
    order: 3,
  },
  {
    id: 'north-america',
    nameBn: 'উত্তর আমেরিকা',
    nameEn: 'North America',
    shortBn: 'উত্তর আমেরিকা',
    shortEn: 'North America',
    descriptionBn:
      'কানাডা ও যুক্তরাষ্ট্রে বেশিরভাগ কাজের জন্য নিয়োগকর্তার স্পনসরশিপ বা লেবার মার্কেট টেস্ট লাগে এবং ইংরেজি বা ফরাসি দক্ষতা যাচাই হয়। সরাসরি আবেদনের সুযোগ কম, তাই সরকারি চাকরির ব্যাংক ও নিয়োগকর্তার নিজের সাইটই ভরসার জায়গা।',
    descriptionEn:
      'Most jobs in Canada and the United States require employer sponsorship or a labour market test, and English or French ability is assessed. Direct applications are limited, so official job banks and employer sites are the reliable sources.',
    order: 4,
  },
  {
    id: 'oceania',
    nameBn: 'ওশেনিয়া',
    nameEn: 'Oceania',
    shortBn: 'ওশেনিয়া',
    shortEn: 'Oceania',
    descriptionBn:
      'অস্ট্রেলিয়া ও নিউজিল্যান্ডে দক্ষতা-ভিত্তিক অভিবাসন ও নিয়োগকর্তার স্পনসরশিপই প্রধান পথ। পয়েন্ট, ইংরেজি পরীক্ষা ও স্বীকৃত যোগ্যতা লাগে; পর্যটন ভিসায় কাজ করা যায় না।',
    descriptionEn:
      'Australia and New Zealand rely on points-based skilled migration and employer sponsorship. Points, an English test and recognised qualifications are required, and working on a visitor visa is not allowed.',
    order: 5,
  },
  {
    id: 'africa',
    nameBn: 'আফ্রিকা',
    nameEn: 'Africa',
    shortBn: 'আফ্রিকা',
    shortEn: 'Africa',
    descriptionBn:
      'মরিশাস, সেশেলস ও দক্ষিণ আফ্রিকা ছোট কিন্তু নির্দিষ্ট কিছু খাতে বিদেশি কর্মী নেয়। চাকরির বাজার সীমিত, তাই নিয়োগকর্তার অনুমোদন ও কাজের অনুমতি আগে লিখিতভাবে নিশ্চিত করতে হয়।',
    descriptionEn:
      'Mauritius, Seychelles and South Africa are smaller markets that hire foreign workers in selected sectors. Demand is limited, so employer approval and a work permit must be confirmed in writing first.',
    order: 6,
  },
  {
    id: 'latin-america',
    nameBn: 'ল্যাটিন আমেরিকা',
    nameEn: 'Latin America',
    shortBn: 'ল্যাটিন আমেরিকা',
    shortEn: 'Latin America',
    descriptionBn:
      'চিলি ও পানামায় স্প্যানিশ ভাষা ও নিয়োগকর্তার স্পনসরশিপ ছাড়া কাজের অনুমতি পাওয়া কঠিন। নির্মাণ, লজিস্টিকস ও সেবাখাতে সীমিত সুযোগ আছে; ভিসার নিয়ম দেশভেদে আলাদা।',
    descriptionEn:
      'In Chile and Panama a work permit is hard without Spanish and an employer sponsor. Construction, logistics and services offer limited openings, and visa rules differ by country.',
    order: 7,
  },
  {
    id: 'remote',
    nameBn: 'রিমোট',
    nameEn: 'Remote',
    shortBn: 'রিমোট',
    shortEn: 'Remote',
    descriptionBn:
      'রিমোট কাজ কোনো নির্দিষ্ট গন্তব্য দেশের সঙ্গে যুক্ত নয় — নিয়োগকর্তা একাধিক দেশ থেকে লোক নেন, আর যোগ্যতার নিয়ম আসে নিয়োগকর্তার নিজের দেশের শ্রম ও ভিসা আইন থেকে। আবেদনের আগে কাজের সময় অঞ্চল (টাইম জোন), পেমেন্টের মাধ্যম এবং বাংলাদেশ থেকে কাজ করার অনুমতি আছে কি না তা নিয়োগকর্তার কাছেই লিখিতভাবে নিশ্চিত করুন।',
    descriptionEn:
      'Remote roles are not tied to one destination country: an employer hires across borders, and the eligibility rules come from the employer’s own country and its labour and tax law. Before applying, confirm in writing the working time zone, how you are paid, and whether the employer accepts applicants working from Bangladesh.',
    order: 8,
  },
];

export const REGION_IDS = REGIONS.map((r) => r.id) as [RegionId, ...RegionId[]];

export const getRegion = (id: string): Region | undefined =>
  REGIONS.find((r) => r.id === id || r.nameEn.toLowerCase() === id.toLowerCase());
