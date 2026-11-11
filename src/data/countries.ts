import type { Region } from './regions';

export interface Country {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  region: Region['id'];
  code: string;
  /** Extra search terms: local names, common misspellings, currency. */
  aliases: string[];
  descriptionBn: string;
  descriptionEn: string;
}

/**
 * Country registry. Adding a country here is enough for the region, country,
 * sector and job templates to pick it up - no template edits required.
 */
export const COUNTRIES: Country[] = [
  // ---------------------------------------------------------------- Middle East
  {
    id: 'saudi-arabia',
    slug: 'saudi-arabia',
    nameBn: 'সৌদি আরব',
    nameEn: 'Saudi Arabia',
    region: 'middle-east',
    code: 'SA',
    aliases: ['saudi', 'ksa', 'riyadh', 'jeddah', 'dammam', 'সৌদি'],
    descriptionBn:
      'সৌদি আরবে নির্মাণ, ড্রাইভিং, হোটেল, নিরাপত্তা ও কারখানার কাজের চাহিদা সবচেয়ে বেশি। নিয়োগ সাধারণত অনুমোদিত এজেন্সি ও সরকারি ডিমান্ড লেটারের মাধ্যমে হয়।',
    descriptionEn:
      'Saudi Arabia has the largest demand for construction, driving, hospitality, security and factory workers. Recruitment normally runs through authorised agencies and government demand letters.',
  },
  {
    id: 'uae',
    slug: 'uae',
    nameBn: 'সংযুক্ত আরব আমিরাত',
    nameEn: 'United Arab Emirates',
    region: 'middle-east',
    code: 'AE',
    aliases: ['uae', 'dubai', 'abu dhabi', 'sharjah', 'আমিরাত', 'দুবাই'],
    descriptionBn:
      'দুবাই ও আবু ধাবিতে নির্মাণ, আতিথেয়তা, খুচরা বিক্রয় ও ড্রাইভিং কাজ বেশি। নিয়োগকর্তার লেবার অ্যাপ্রুভাল ও সঠিক ভিসা প্রক্রিয়া যাচাই করা জরুরি।',
    descriptionEn:
      'Dubai and Abu Dhabi show steady demand in construction, hospitality, retail and driving. Employer labour approval and the correct visa route must always be checked.',
  },
  {
    id: 'qatar',
    slug: 'qatar',
    nameBn: 'কাতার',
    nameEn: 'Qatar',
    region: 'middle-east',
    code: 'QA',
    aliases: ['doha', 'কাতার', 'দোহা'],
    descriptionBn:
      'কাতারে নির্মাণ, অবকাঠামো, হোটেল ও স্বাস্থ্যসেবায় কাজের সুযোগ আছে। চুক্তির শর্ত ও থাকা-খাওয়ার ব্যবস্থা লিখিতভাবে নিশ্চিত করা জরুরি।',
    descriptionEn:
      'Qatar offers work in construction, infrastructure, hotels and healthcare. Contract terms and accommodation arrangements should always be confirmed in writing.',
  },
  {
    id: 'kuwait',
    slug: 'kuwait',
    nameBn: 'কুয়েত',
    nameEn: 'Kuwait',
    region: 'middle-east',
    code: 'KW',
    aliases: ['kuwait city', 'কুয়েত'],
    descriptionBn:
      'কুয়েতে গৃহকর্ম, নির্মাণ, পরিচ্ছন্নতা ও ড্রাইভিং কাজ বেশি। নিয়োগকর্তার নাম ও ঠিকানা যাচাই না করে কোনো ফি দেওয়া উচিত নয়।',
    descriptionEn:
      'Kuwait has demand in domestic work, construction, cleaning and driving. Never pay any fee without confirming the employer’s identity and address.',
  },
  {
    id: 'oman',
    slug: 'oman',
    nameBn: 'ওমান',
    nameEn: 'Oman',
    region: 'middle-east',
    code: 'OM',
    aliases: ['muscat', 'ওমান', 'মাস্কাট'],
    descriptionBn:
      'ওমানে নির্মাণ, কৃষি, মাছ ধরার কাজ ও ড্রাইভিংয়ে সুযোগ আছে। দেশটির শ্রম আইন ও ভিসার ধরন আগে থেকে জেনে নেওয়া ভালো।',
    descriptionEn:
      'Oman offers opportunities in construction, agriculture, fishing and driving. Learn the labour law and visa category before applying.',
  },
  {
    id: 'bahrain',
    slug: 'bahrain',
    nameBn: 'বাহরাইন',
    nameEn: 'Bahrain',
    region: 'middle-east',
    code: 'BH',
    aliases: ['manama', 'বাহরাইন', 'মানামা'],
    descriptionBn:
      'বাহরাইনে ছোট আকারের নির্মাণ, আতিথেয়তা ও সেবাখাতের চাকরি বেশি। মধ্যপ্রাচ্যের মধ্যে এটি সবচেয়ে ছোট বাজার।',
    descriptionEn:
      'Bahrain is the smallest market in the Middle East, with work mainly in construction, hospitality and services.',
  },

  // -------------------------------------------------------------------- Europe
  {
    id: 'germany',
    slug: 'germany',
    nameBn: 'জার্মানি',
    nameEn: 'Germany',
    region: 'europe',
    code: 'DE',
    aliases: ['berlin', 'munich', 'জার্মানি'],
    descriptionBn:
      'জার্মানিতে নার্সিং, কেয়ারগিভিং, হেল্পলাইন ও দক্ষ কারিগরি কাজে চাহিদা আছে। সাধারণত জার্মান ভাষার সার্টিফিকেট ও স্বীকৃত প্রশিক্ষণ লাগে।',
    descriptionEn:
      'Germany needs nurses, caregivers, tradespeople and skilled technicians. German language certification and recognised training are usually required.',
  },
  {
    id: 'poland',
    slug: 'poland',
    nameBn: 'পোল্যান্ড',
    nameEn: 'Poland',
    region: 'europe',
    code: 'PL',
    aliases: ['warsaw', 'krakow', 'পোল্যান্ড'],
    descriptionBn:
      'পোল্যান্ডে কারখানা, গুদাম, নির্মাণ ও কৃষিতে কাজের সুযোগ আছে। ওয়ার্ক পারমিট নিয়োগকর্তা প্রক্রিয়া করে, তবে অনুমোদিত এজেন্সি যাচাই করা জরুরি।',
    descriptionEn:
      'Poland offers factory, warehouse, construction and agricultural work. The employer normally processes the work permit, but agency authorisation must be checked.',
  },
  {
    id: 'romania',
    slug: 'romania',
    nameBn: 'রোমানিয়া',
    nameEn: 'Romania',
    region: 'europe',
    code: 'RO',
    aliases: ['bucharest', 'রোমানিয়া'],
    descriptionBn:
      'রোমানিয়ায় নির্মাণ, হোটেল, ড্রাইভিং ও উৎপাদনে কাজ পাওয়া যায়। কাজের অনুমতি ও ভিসা প্রক্রিয়া কয়েক মাস সময় নিতে পারে।',
    descriptionEn:
      'Romania has work in construction, hotels, driving and manufacturing. The permit and visa process can take several months.',
  },
  {
    id: 'croatia',
    slug: 'croatia',
    nameBn: 'ক্রোয়েশিয়া',
    nameEn: 'Croatia',
    region: 'europe',
    code: 'HR',
    aliases: ['zagreb', 'ক্রোয়েশিয়া'],
    descriptionBn:
      'ক্রোয়েশিয়ায় পর্যটন, নির্মাণ, জাহাজ নির্মাণ ও আতিথেয়তায় মৌসুমি ও দীর্ঘমেয়াদি কাজ আছে। মৌসুমি চুক্তিতে সময়সীমা স্পষ্ট থাকে।',
    descriptionEn:
      'Croatia offers seasonal and long-term work in tourism, construction, shipbuilding and hospitality. Seasonal contracts state clear time limits.',
  },

  // ---------------------------------------------------------------------- Asia
  {
    id: 'japan',
    slug: 'japan',
    nameBn: 'জাপান',
    nameEn: 'Japan',
    region: 'asia',
    code: 'JP',
    aliases: ['tokyo', 'osaka', 'জাপান'],
    descriptionBn:
      'জাপানে দক্ষ কর্মী ও কারখানার কাজে চাহিদা আছে। জাপানি ভাষা শেখা ও নির্দিষ্ট সরকারি কর্মসূচিতে অংশ নেওয়া সাধারণত বাধ্যতামূলক।',
    descriptionEn:
      'Japan needs skilled workers and factory staff. Learning Japanese and joining a recognised government programme is usually mandatory.',
  },
  {
    id: 'south-korea',
    slug: 'south-korea',
    nameBn: 'দক্ষিণ কোরিয়া',
    nameEn: 'South Korea',
    region: 'asia',
    code: 'KR',
    aliases: ['korea', 'seoul', 'eps', 'কোরিয়া'],
    descriptionBn:
      'দক্ষিণ কোরিয়ায় Employment Permit System (EPS) কর্মসূচির মাধ্যমে কাজ পাওয়া যায়। কোরিয়ান ভাষার পরীক্ষা ও সরকারি নিবন্ধন লাগে।',
    descriptionEn:
      'South Korea recruits through the Employment Permit System (EPS). A Korean language test and official registration are required.',
  },
  {
    id: 'malaysia',
    slug: 'malaysia',
    nameBn: 'মালয়েশিয়া',
    nameEn: 'Malaysia',
    region: 'asia',
    code: 'MY',
    aliases: ['kuala lumpur', 'মালয়েশিয়া'],
    descriptionBn:
      'মালয়েশিয়ায় কারখানা, পাম বাগান ও নির্মাণে কাজের সুযোগ আছে। নিয়োগ প্রক্রিয়া সরকারি চ্যানেলে হয় কি না, সেটা অবশ্যই যাচাই করতে হবে।',
    descriptionEn:
      'Malaysia offers factory, plantation and construction work. Always confirm that recruitment is running through official channels.',
  },
  {
    id: 'singapore',
    slug: 'singapore',
    nameBn: 'সিঙ্গাপুর',
    nameEn: 'Singapore',
    region: 'asia',
    code: 'SG',
    aliases: ['singapore city', 'সিঙ্গাপুর'],
    descriptionBn:
      'সিঙ্গাপুরে নির্মাণ, জাহাজঘাট, নিরাপত্তা ও সেবাখাতে কাজ আছে। নিয়োগকর্তার অনুমোদিত লাইসেন্স ও সঠিক ওয়ার্ক পারমিট যাচাই করা জরুরি।',
    descriptionEn:
      'Singapore has work in construction, shipyards, security and services. The employer’s licence and the correct work permit must be verified.',
  },
];

export const getCountry = (idOrSlug: string): Country | undefined =>
  COUNTRIES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);

export const countriesByRegion = (regionId: string): Country[] =>
  COUNTRIES.filter((c) => c.region === regionId);

/** All searchable strings for a country, used by the client-side search index. */
export const countrySearchTerms = (c: Country): string[] => [
  c.nameBn,
  c.nameEn,
  c.slug,
  c.code,
  ...c.aliases,
];
