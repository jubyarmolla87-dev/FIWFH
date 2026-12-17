import type { Region } from './regions';
import { EXTRA_COUNTRIES } from './countries-all';

export interface Country {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  region: Region['id'];
  code: string;
  /**
   * Languages a worker is realistically expected to use there, in the order
   * that matters for a job seeker. Every code must exist in `languages.ts`;
   * a unit test enforces that.
   */
  languages: string[];
  /** Extra search terms: local names, common misspellings, currency. */
  aliases: string[];
  descriptionBn: string;
  descriptionEn: string;
}

/**
 * Country registry. Adding a country here is enough for the region, country,
 * sector and job templates to pick it up - no template edits required.
 */
const BASE_COUNTRIES: Country[] = [
  // ---------------------------------------------------------------- Middle East
  {
    id: 'saudi-arabia',
    slug: 'saudi-arabia',
    nameBn: 'সৌদি আরব',
    nameEn: 'Saudi Arabia',
    region: 'middle-east',
    code: 'SA',
    languages: ['ar', 'en'],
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
    languages: ['ar', 'en'],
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
    languages: ['ar', 'en'],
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
    languages: ['ar', 'en'],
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
    languages: ['ar', 'en'],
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
    languages: ['ar', 'en'],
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
    languages: ['de', 'en'],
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
    languages: ['pl', 'en'],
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
    languages: ['ro', 'en'],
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
    languages: ['hr', 'en'],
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
    languages: ['ja'],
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
    languages: ['ko'],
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
    languages: ['ms', 'en'],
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
    languages: ['en', 'zh', 'ms'],
    aliases: ['singapore city', 'সিঙ্গাপুর'],
    descriptionBn:
      'সিঙ্গাপুরে নির্মাণ, জাহাজঘাট, নিরাপত্তা ও সেবাখাতে কাজ আছে। নিয়োগকর্তার অনুমোদিত লাইসেন্স ও সঠিক ওয়ার্ক পারমিট যাচাই করা জরুরি।',
    descriptionEn:
      'Singapore has work in construction, shipyards, security and services. The employer’s licence and the correct work permit must be verified.',
  },
// -------------------------------------------------------------------- Europe
  {
    id: 'italy',
    slug: 'italy',
    nameBn: 'ইতালি',
    nameEn: 'Italy',
    region: 'europe',
    code: 'IT',
    languages: ['it', 'en'],
    aliases: ['rome', 'milan', 'naples', 'turin', 'ইতালি', 'রোম'],
    descriptionBn:
      'ইতালিতে কৃষি, হোটেল-রেস্তোরাঁ, নির্মাণ ও উৎপাদনে কাজের চাহিদা আছে। কাজের অনুমতি সাধারণত নিয়োগকর্তার মাধ্যমে সরকারি কোটা অনুযায়ী আসে; ইতালিয়ান ভাষা জানা সুবিধা দেয়।',
    descriptionEn:
      'Italy has demand in agriculture, hospitality, construction and manufacturing. Work permits usually arrive through the employer under a government quota, and knowing Italian helps.',
  },
  {
    id: 'greece',
    slug: 'greece',
    nameBn: 'গ্রিস',
    nameEn: 'Greece',
    region: 'europe',
    code: 'GR',
    languages: ['el', 'en'],
    aliases: ['athens', 'thessaloniki', 'গ্রিস', 'এথেন্স'],
    descriptionBn:
      'গ্রিসে পর্যটন, কৃষি, হোটেল ও খাদ্য প্রক্রিয়াকরণে মৌসুমি কাজ বেশি। গ্রিক বা ইংরেজি জানলে যোগাযোগ সহজ হয়; মৌসুমি চুক্তির মেয়াদ স্পষ্ট থাকে।',
    descriptionEn:
      'Greece has seasonal work in tourism, agriculture, hotels and food processing. Greek or English helps communication, and seasonal contracts state their dates clearly.',
  },
  {
    id: 'netherlands',
    slug: 'netherlands',
    nameBn: 'নেদারল্যান্ডস',
    nameEn: 'Netherlands',
    region: 'europe',
    code: 'NL',
    languages: ['nl', 'en'],
    aliases: ['holland', 'amsterdam', 'rotterdam', 'নেদারল্যান্ডস', 'হল্যান্ড'],
    descriptionBn:
      'নেদারল্যান্ডসে কৃষি ও গ্রিনহাউস, লজিস্টিকস, খাদ্য প্রক্রিয়াকরণ ও নির্মাণে কাজ আছে। অনুমোদিত নিয়োগকর্তা (recognised sponsor) ছাড়া ওয়ার্ক পারমিট হয় না।',
    descriptionEn:
      'The Netherlands offers work in agriculture and greenhouses, logistics, food processing and construction. A work permit needs a recognised sponsor employer.',
  },
  {
    id: 'belgium',
    slug: 'belgium',
    nameBn: 'বেলজিয়াম',
    nameEn: 'Belgium',
    region: 'europe',
    code: 'BE',
    languages: ['nl', 'fr', 'en'],
    aliases: ['brussels', 'antwerp', 'বেলজিয়াম', 'ব্রাসেলস'],
    descriptionBn:
      'বেলজিয়ামে লজিস্টিকস, নির্মাণ, হোটেল ও পরিচ্ছন্নতা কাজে চাহিদা আছে। অঞ্চলভেদে ডাচ বা ফরাসি ভাষা লাগে, আর আঞ্চলিক নিয়মও আলাদা হয়।',
    descriptionEn:
      'Belgium has demand in logistics, construction, hospitality and cleaning. Depending on the region the working language is Dutch or French, and regional rules differ.',
  },
  {
    id: 'france',
    slug: 'france',
    nameBn: 'ফ্রান্স',
    nameEn: 'France',
    region: 'europe',
    code: 'FR',
    languages: ['fr', 'en'],
    aliases: ['paris', 'lyon', 'marseille', 'ফ্রান্স', 'প্যারিস'],
    descriptionBn:
      'ফ্রান্সে হোটেল-রেস্তোরাঁ, কৃষি, নির্মাণ ও গৃহসেবায় কাজ পাওয়া যায়। ফরাসি ভাষা জানা প্রায়ই শর্ত; চুক্তি ও অনুমতি নিয়োগকর্তা প্রক্রিয়া করে।',
    descriptionEn:
      'France offers work in hospitality, agriculture, construction and domestic services. French is often expected, and the employer processes the contract and permit.',
  },
  {
    id: 'austria',
    slug: 'austria',
    nameBn: 'অস্ট্রিয়া',
    nameEn: 'Austria',
    region: 'europe',
    code: 'AT',
    languages: ['de', 'en'],
    aliases: ['vienna', 'salzburg', 'অস্ট্রিয়া', 'ভিয়েনা'],
    descriptionBn:
      'অস্ট্রিয়ায় পর্যটন, হোটেল, কেয়ার ও কারিগরি কাজে চাহিদা আছে। জার্মান ভাষার প্রাথমিক জ্ঞান সাধারণত দরকার হয়।',
    descriptionEn:
      'Austria has demand in tourism, hotels, care work and skilled trades. Basic German is usually needed.',
  },
  {
    id: 'hungary',
    slug: 'hungary',
    nameBn: 'হাঙ্গেরি',
    nameEn: 'Hungary',
    region: 'europe',
    code: 'HU',
    languages: ['hu', 'en'],
    aliases: ['budapest', 'হাঙ্গেরি', 'বুদাপেস্ট'],
    descriptionBn:
      'হাঙ্গেরিতে কারখানা, অটোমোবাইল যন্ত্রাংশ, নির্মাণ ও গুদামে কাজ আছে। হাঙ্গেরিয়ান বা ইংরেজি জানলে সুবিধা; অনুমতি নিয়োগকর্তা প্রক্রিয়া করে।',
    descriptionEn:
      'Hungary offers factory, automotive-parts, construction and warehouse work. Hungarian or English helps, and the employer processes the permit.',
  },
  {
    id: 'czechia',
    slug: 'czechia',
    nameBn: 'চেক প্রজাতন্ত্র',
    nameEn: 'Czechia',
    region: 'europe',
    code: 'CZ',
    languages: ['cs', 'en'],
    aliases: ['czech republic', 'prague', 'brno', 'চেক', 'প্রাগ'],
    descriptionBn:
      'চেক প্রজাতন্ত্রে অটোমোবাইল, যন্ত্রপাতি, গুদাম ও নির্মাণে কাজের সুযোগ আছে। দীর্ঘমেয়াদি কাজের জন্য কর্মী কার্ড লাগে; চেক বা ইংরেজি কাজে আসে।',
    descriptionEn:
      'Czechia offers automotive, engineering, warehouse and construction work. Longer stays need an employee card, and Czech or English helps.',
  },
  {
    id: 'sweden',
    slug: 'sweden',
    nameBn: 'সুইডেন',
    nameEn: 'Sweden',
    region: 'europe',
    code: 'SE',
    languages: ['sv', 'en'],
    aliases: ['stockholm', 'gothenburg', 'সুইডেন', 'স্টকহোম'],
    descriptionBn:
      'সুইডেনে স্বাস্থ্যসেবা, নির্মাণ, উৎপাদন ও আইটি কাজে চাহিদা আছে। সুইডিশ ভাষা ও স্বীকৃত যোগ্যতা সাধারণত শর্ত; ইউনিয়নের শর্ত মানা হয়।',
    descriptionEn:
      'Sweden has demand in healthcare, construction, manufacturing and IT. Swedish and recognised qualifications are usually required, and union terms apply.',
  },
  {
    id: 'norway',
    slug: 'norway',
    nameBn: 'নরওয়ে',
    nameEn: 'Norway',
    region: 'europe',
    code: 'NO',
    languages: ['no', 'en'],
    aliases: ['oslo', 'bergen', 'নরওয়ে', 'অসলো'],
    descriptionBn:
      'নরওয়েতে স্বাস্থ্যসেবা, নির্মাণ, সি-ফুড ও কারিগরি কাজে চাহিদা আছে। নরওয়েজিয়ান ভাষা ও স্বীকৃত প্রশিক্ষণ সাধারণত দরকার।',
    descriptionEn:
      'Norway has demand in healthcare, construction, seafood and skilled trades. Norwegian and recognised training are usually needed.',
  },
  {
    id: 'denmark',
    slug: 'denmark',
    nameBn: 'ডেনমার্ক',
    nameEn: 'Denmark',
    region: 'europe',
    code: 'DK',
    languages: ['da', 'en'],
    aliases: ['copenhagen', 'ডেনমার্ক', 'কোপেনহেগেন'],
    descriptionBn:
      'ডেনমার্কে কৃষি, হোটেল, স্বাস্থ্যসেবা ও উৎপাদনে কাজ আছে। ড্যানিশ ভাষা জানা বা শিখতে রাজি হওয়া গুরুত্বপূর্ণ।',
    descriptionEn:
      'Denmark offers work in agriculture, hospitality, healthcare and manufacturing. Knowing Danish, or being willing to learn, matters.',
  },
  {
    id: 'finland',
    slug: 'finland',
    nameBn: 'ফিনল্যান্ড',
    nameEn: 'Finland',
    region: 'europe',
    code: 'FI',
    languages: ['fi', 'en'],
    aliases: ['helsinki', 'ফিনল্যান্ড', 'হেলসিংকি'],
    descriptionBn:
      'ফিনল্যান্ডে স্বাস্থ্যসেবা, নির্মাণ, শিল্প ও পরিচ্ছন্নতায় চাহিদা আছে। ফিনিশ ভাষা সাধারণত দরকার; কিছু কাজে ইংরেজি চলে।',
    descriptionEn:
      'Finland has demand in healthcare, construction, industry and cleaning. Finnish is usually needed, though some roles run in English.',
  },
  {
    id: 'switzerland',
    slug: 'switzerland',
    nameBn: 'সুইজারল্যান্ড',
    nameEn: 'Switzerland',
    region: 'europe',
    code: 'CH',
    languages: ['de', 'fr', 'it'],
    aliases: ['zurich', 'geneva', 'bern', 'সুইজারল্যান্ড', 'জুরিখ'],
    descriptionBn:
      'সুইজারল্যান্ডে স্বাস্থ্যসেবা, হোটেল, নির্মাণ ও কারিগরি কাজে চাহিদা আছে। ভাষা অঞ্চলভেদে জার্মান, ফরাসি বা ইতালিয়ান; কোটা ও অনুমতি কঠোরভাবে নিয়ন্ত্রিত।',
    descriptionEn:
      'Switzerland has demand in healthcare, hotels, construction and skilled trades. The language is German, French or Italian by region, and quotas and permits are tightly controlled.',
  },
  {
    id: 'ireland',
    slug: 'ireland',
    nameBn: 'আয়ারল্যান্ড',
    nameEn: 'Ireland',
    region: 'europe',
    code: 'IE',
    languages: ['en'],
    aliases: ['dublin', 'cork', 'আয়ারল্যান্ড', 'ডাবলিন'],
    descriptionBn:
      'আয়ারল্যান্ডে স্বাস্থ্যসেবা, হোটেল, নির্মাণ ও আইটি কাজে চাহিদা আছে। কাজ ইংরেজিতে হয়; নির্দিষ্ট পেশায় স্বীকৃত যোগ্যতা লাগে।',
    descriptionEn:
      'Ireland has demand in healthcare, hospitality, construction and IT. Work runs in English, and regulated professions need recognised qualifications.',
  },
  {
    id: 'lithuania',
    slug: 'lithuania',
    nameBn: 'লিথুয়ানিয়া',
    nameEn: 'Lithuania',
    region: 'europe',
    code: 'LT',
    languages: ['lt', 'en'],
    aliases: ['vilnius', 'kaunas', 'লিথুয়ানিয়া', 'ভিলনিয়াস'],
    descriptionBn:
      'লিথুয়ানিয়ায় উৎপাদন, লজিস্টিকস, নির্মাণ ও গুদামে কাজ আছে। অনুমতি নিয়োগকর্তার মাধ্যমে আসে; লিথুয়ানিয়ান বা ইংরেজি কাজে লাগে।',
    descriptionEn:
      'Lithuania offers manufacturing, logistics, construction and warehouse work. The employer arranges the permit, and Lithuanian or English helps.',
  },
  {
    id: 'latvia',
    slug: 'latvia',
    nameBn: 'লাটভিয়া',
    nameEn: 'Latvia',
    region: 'europe',
    code: 'LV',
    languages: ['lv', 'en'],
    aliases: ['riga', 'লাটভিয়া', 'রিগা'],
    descriptionBn:
      'লাটভিয়ায় উৎপাদন, লজিস্টিকস ও নির্মাণে কাজের সুযোগ আছে। লাটভিয়ান বা রুশ ভাষা কাজে আসে; অনুমতি নিয়োগকর্তা প্রক্রিয়া করে।',
    descriptionEn:
      'Latvia offers manufacturing, logistics and construction work. Latvian or Russian helps, and the employer processes the permit.',
  },

  // ---------------------------------------------------------------------- Asia
  {
    id: 'turkey',
    slug: 'turkey',
    nameBn: 'তুরস্ক',
    nameEn: 'Türkiye',
    region: 'asia',
    code: 'TR',
    languages: ['tr', 'en'],
    aliases: ['turkiye', 'istanbul', 'ankara', 'তুরস্ক', 'ইস্তাম্বুল'],
    descriptionBn:
      'তুরস্কে টেক্সটাইল, নির্মাণ, হোটেল ও উৎপাদনে কাজ আছে। তুর্কি ভাষা জানা গুরুত্বপূর্ণ; অনুমতি নিয়োগকর্তার মাধ্যমে হয়।',
    descriptionEn:
      'Türkiye has textile, construction, hospitality and manufacturing work. Turkish matters, and the employer handles the permit.',
  },
  {
    id: 'vietnam',
    slug: 'vietnam',
    nameBn: 'ভিয়েতনাম',
    nameEn: 'Vietnam',
    region: 'asia',
    code: 'VN',
    languages: ['vi', 'en'],
    aliases: ['hanoi', 'ho chi minh', 'ভিয়েতনাম'],
    descriptionBn:
      'ভিয়েতনামে ইলেকট্রনিকস, পোশাক, জুতা ও উৎপাদনে কাজের চাহিদা আছে। ভিয়েতনামি বা ইংরেজি জানলে সুবিধা; দক্ষ কর্মীর অনুমতি নিয়োগকর্তা করে।',
    descriptionEn:
      'Vietnam has demand in electronics, garments, footwear and manufacturing. Vietnamese or English helps, and the employer arranges permits for skilled staff.',
  },
  {
    id: 'indonesia',
    slug: 'indonesia',
    nameBn: 'ইন্দোনেশিয়া',
    nameEn: 'Indonesia',
    region: 'asia',
    code: 'ID',
    languages: ['id', 'en'],
    aliases: ['jakarta', 'surabaya', 'ইন্দোনেশিয়া', 'জাকার্তা'],
    descriptionBn:
      'ইন্দোনেশিয়ায় উৎপাদন, খাদ্য প্রক্রিয়াকরণ, বাগান ও হোটেলে কাজ আছে। ইন্দোনেশিয়ান বা ইংরেজি কাজে আসে; নিয়ম কঠোরভাবে প্রয়োগ হয়।',
    descriptionEn:
      'Indonesia offers manufacturing, food processing, plantation and hotel work. Indonesian or English helps, and rules are enforced strictly.',
  },
  {
    id: 'thailand',
    slug: 'thailand',
    nameBn: 'থাইল্যান্ড',
    nameEn: 'Thailand',
    region: 'asia',
    code: 'TH',
    languages: ['th', 'en'],
    aliases: ['bangkok', 'থাইল্যান্ড', 'ব্যাংকক'],
    descriptionBn:
      'থাইল্যান্ডে উৎপাদন, কৃষি, নির্মাণ ও হোটেলে কাজ আছে। থাই ভাষা জানা সুবিধা দেয়; বিদেশি কর্মীর জন্য নির্দিষ্ট অনুমতি লাগে।',
    descriptionEn:
      'Thailand has manufacturing, agriculture, construction and hotel work. Thai helps, and foreign workers need a specific permit.',
  },
  {
    id: 'china',
    slug: 'china',
    nameBn: 'চীন',
    nameEn: 'China',
    region: 'asia',
    code: 'CN',
    languages: ['zh', 'en'],
    aliases: ['beijing', 'shanghai', 'shenzhen', 'চীন', 'বেইজিং'],
    descriptionBn:
      'চীনে উৎপাদন, ইলেকট্রনিকস, লজিস্টিকস ও হোটেলে কাজ আছে। চাইনিজ বা ইংরেজি জানলে সুবিধা; অনুমতি ও ভিসার ধরন কঠোরভাবে যাচাই হয়।',
    descriptionEn:
      'China offers manufacturing, electronics, logistics and hotel work. Chinese or English helps, and permits and visa categories are checked strictly.',
  },
  {
    id: 'georgia',
    slug: 'georgia',
    nameBn: 'জর্জিয়া',
    nameEn: 'Georgia',
    region: 'asia',
    code: 'GE',
    languages: ['ka', 'en'],
    aliases: ['tbilisi', 'batumi', 'জর্জিয়া', 'তিবিলিসি'],
    descriptionBn:
      'জর্জিয়ায় পর্যটন, নির্মাণ, কৃষি ও সেবাখাতে কাজ আছে। জর্জিয়ান বা ইংরেজি কাজে আসে; বাজার ছোট, তাই চুক্তি লিখিত নেওয়া জরুরি।',
    descriptionEn:
      'Georgia has tourism, construction, agriculture and service work. Georgian or English helps; it is a small market, so keep the contract in writing.',
  },
  {
    id: 'maldives',
    slug: 'maldives',
    nameBn: 'মালদ্বীপ',
    nameEn: 'Maldives',
    region: 'asia',
    code: 'MV',
    languages: ['dv', 'en'],
    aliases: ['male', 'malé', 'মালদ্বীপ', 'মালে'],
    descriptionBn:
      'মালদ্বীপে রিসোর্ট, নির্মাণ, ডাইভিং ও সেবাখাতে কাজের সুযোগ আছে। ইংরেজি সাধারণত চলে; রিসোর্টের চুক্তিতে থাকা-খাওয়া স্পষ্ট থাকে।',
    descriptionEn:
      'Maldives offers resort, construction, diving and service work. English usually works, and resort contracts state accommodation and meals clearly.',
  },

  // ------------------------------------------------------------ Europe (new)
  {
    id: 'united-kingdom',
    slug: 'united-kingdom',
    nameBn: 'যুক্তরাজ্য',
    nameEn: 'United Kingdom',
    region: 'europe',
    code: 'GB',
    languages: ['en'],
    aliases: ['uk', 'britain', 'england', 'scotland', 'wales', 'london', 'যুক্তরাজ্য', 'লন্ডন'],
    descriptionBn:
      'যুক্তরাজ্যে কাজের জন্য সাধারণত নিয়োগকর্তার স্পনসর লাইসেন্স ও Skilled Worker ভিসা লাগে। স্বাস্থ্য ও কেয়ার, নির্মাণ এবং আতিথেয়তায় চাহিদা আছে; ইংরেজি দক্ষতা ও স্বীকৃত যোগ্যতা যাচাই হয়।',
    descriptionEn:
      'Working in the United Kingdom normally needs a licensed sponsor employer and a Skilled Worker visa. Health and care, construction and hospitality show demand, and English ability and recognised qualifications are checked.',
  },
  {
    id: 'spain',
    slug: 'spain',
    nameBn: 'স্পেন',
    nameEn: 'Spain',
    region: 'europe',
    code: 'ES',
    languages: ['es', 'en'],
    aliases: ['madrid', 'barcelona', 'valencia', 'স্পেন', 'মাদ্রিদ'],
    descriptionBn:
      'স্পেনে কৃষি, পর্যটন, নির্মাণ ও খাদ্য প্রক্রিয়াকরণে মৌসুমি কাজ আছে। স্প্যানিশ ভাষা প্রায়ই শর্ত; কাজের অনুমতি নিয়োগকর্তার আবেদনের ভিত্তিতে সরকারি কোটা অনুযায়ী আসে।',
    descriptionEn:
      'Spain has seasonal work in agriculture, tourism, construction and food processing. Spanish is often required, and work permits follow an employer application under a government quota.',
  },
  {
    id: 'portugal',
    slug: 'portugal',
    nameBn: 'পর্তুগাল',
    nameEn: 'Portugal',
    region: 'europe',
    code: 'PT',
    languages: ['pt', 'en'],
    aliases: ['lisbon', 'porto', 'পর্তুগাল', 'লিসবন'],
    descriptionBn:
      'পর্তুগালে কৃষি, পর্যটন, নির্মাণ ও পরিচ্ছন্নতায় কাজের সুযোগ আছে। কাজের ভিসা বা রেসিডেন্স পারমিট নিয়োগকর্তার চুক্তির ভিত্তিতে হয়; পর্তুগিজ ভাষা জানলে সুবিধা।',
    descriptionEn:
      'Portugal offers work in agriculture, tourism, construction and cleaning. A work visa or residence permit is based on an employer contract, and Portuguese helps.',
  },
  {
    id: 'slovakia',
    slug: 'slovakia',
    nameBn: 'স্লোভাকিয়া',
    nameEn: 'Slovakia',
    region: 'europe',
    code: 'SK',
    languages: ['sk', 'en'],
    aliases: ['bratislava', 'slovak republic', 'স্লোভাকিয়া', 'ব্রাতিস্লাভা'],
    descriptionBn:
      'স্লোভাকিয়ায় অটোমোবাইল, যন্ত্রপাতি ও গুদামের কাজে চাহিদা আছে। অনুমতি নিয়োগকর্তার মাধ্যমে আসে এবং প্রক্রিয়া কয়েক মাস নিতে পারে; স্লোভাক বা ইংরেজি কাজে লাগে।',
    descriptionEn:
      'Slovakia has demand in automotive, engineering and warehouse work. The employer arranges the permit and the process can take months; Slovak or English helps.',
  },
  {
    id: 'slovenia',
    slug: 'slovenia',
    nameBn: 'স্লোভেনিয়া',
    nameEn: 'Slovenia',
    region: 'europe',
    code: 'SI',
    languages: ['sl', 'en'],
    aliases: ['ljubljana', 'স্লোভেনিয়া', 'লুব্লিয়ানা'],
    descriptionBn:
      'স্লোভেনিয়ায় নির্মাণ, উৎপাদন, পরিবহন ও আতিথেয়তায় কাজ আছে। নিয়োগকর্তাকে প্রথমে শ্রম বাজারের অনুমোদন নিতে হয়; স্লোভেনীয় ভাষা জানা সুবিধা দেয়।',
    descriptionEn:
      'Slovenia offers construction, manufacturing, transport and hospitality work. The employer must first obtain a labour market approval, and Slovenian helps.',
  },
  {
    id: 'malta',
    slug: 'malta',
    nameBn: 'মাল্টা',
    nameEn: 'Malta',
    region: 'europe',
    code: 'MT',
    languages: ['mt', 'en'],
    aliases: ['valletta', 'মাল্টা', 'ভালেতা'],
    descriptionBn:
      'মাল্টায় পর্যটন, আতিথেয়তা, আইজেমিং (গেমিং) ও পরিচ্ছন্নতায় কাজের সুযোগ আছে। ইংরেজি ব্যাপকভাবে চলে; কাজের অনুমতি নিয়োগকর্তা প্রক্রিয়া করে এবং আবাসন প্রায়ই চুক্তিতে থাকে।',
    descriptionEn:
      'Malta offers work in tourism, hospitality, iGaming and cleaning. English is widely used, the employer processes the permit, and accommodation is often part of the contract.',
  },
  {
    id: 'luxembourg',
    slug: 'luxembourg',
    nameBn: 'লুক্সেমবার্গ',
    nameEn: 'Luxembourg',
    region: 'europe',
    code: 'LU',
    languages: ['lb', 'fr', 'de'],
    aliases: ['luxemburg', 'লুক্সেমবার্গ'],
    descriptionBn:
      'লুক্সেমবার্গে আর্থিক সেবা, লজিস্টিকস, নির্মাণ ও আতিথেয়তায় কাজ আছে। বাজার ছোট ও প্রতিযোগিতা বেশি; ফরাসি বা জার্মান ভাষা এবং অনুমোদিত নিয়োগকর্তা দরকার।',
    descriptionEn:
      'Luxembourg has work in financial services, logistics, construction and hospitality. The market is small and competitive; French or German and an approved employer are needed.',
  },
  {
    id: 'iceland',
    slug: 'iceland',
    nameBn: 'আইসল্যান্ড',
    nameEn: 'Iceland',
    region: 'europe',
    code: 'IS',
    languages: ['is', 'en'],
    aliases: ['reykjavik', 'আইসল্যান্ড', 'রেইকিয়াভিক'],
    descriptionBn:
      'আইসল্যান্ডে মাছ প্রক্রিয়াকরণ, পর্যটন, নির্মাণ ও পরিচ্ছন্নতায় কাজ আছে। কাজের অনুমতি নিয়োগকর্তার মাধ্যমে হয় এবং ইউনিয়নের শর্ত প্রযোজ্য; আইসল্যান্ডিক বা ইংরেজি দরকার।',
    descriptionEn:
      'Iceland offers work in fish processing, tourism, construction and cleaning. The employer arranges the permit, union terms apply, and Icelandic or English is needed.',
  },
  {
    id: 'estonia',
    slug: 'estonia',
    nameBn: 'এস্তোনিয়া',
    nameEn: 'Estonia',
    region: 'europe',
    code: 'EE',
    languages: ['et', 'en'],
    aliases: ['tallinn', 'এস্তোনিয়া', 'তালিন'],
    descriptionBn:
      'এস্তোনিয়ায় উৎপাদন, লজিস্টিকস, নির্মাণ ও আইটি সাপোর্টে কাজ আছে। নিয়োগকর্তাকে প্রথমে কাজের অনুমতি নিতে হয়; এস্তোনীয় বা ইংরেজি জানলে সুবিধা।',
    descriptionEn:
      'Estonia offers manufacturing, logistics, construction and IT support work. The employer must obtain a work permit first, and Estonian or English helps.',
  },
  {
    id: 'bulgaria',
    slug: 'bulgaria',
    nameBn: 'বুলগেরিয়া',
    nameEn: 'Bulgaria',
    region: 'europe',
    code: 'BG',
    languages: ['bg', 'en'],
    aliases: ['sofia', 'বুলগেরিয়া', 'সোফিয়া'],
    descriptionBn:
      'বুলগেরিয়ায় উৎপাদন, পোশাক, নির্মাণ ও আতিথেয়তায় কাজের সুযোগ আছে। কাজের অনুমতি নিয়োগকর্তা প্রক্রিয়া করে; বুলগেরীয় ভাষা জানা গুরুত্বপূর্ণ এবং ইউরো ব্যবহার চালু হয়েছে।',
    descriptionEn:
      'Bulgaria offers manufacturing, garment, construction and hospitality work. The employer processes the permit, Bulgarian matters, and the euro is now the currency.',
  },
  {
    id: 'cyprus',
    slug: 'cyprus',
    nameBn: 'সাইপ্রাস',
    nameEn: 'Cyprus',
    region: 'europe',
    code: 'CY',
    languages: ['el', 'en'],
    aliases: ['nicosia', 'limassol', 'সাইপ্রাস', 'নিকোশিয়া'],
    descriptionBn:
      'সাইপ্রাসে পর্যটন, আতিথেয়তা, নির্মাণ ও গৃহসেবায় কাজ আছে। ইংরেজি ব্যাপকভাবে চলে; কাজের অনুমতি নিয়োগকর্তার মাধ্যমে আসে এবং নির্দিষ্ট সেক্টরে কোটা থাকে।',
    descriptionEn:
      'Cyprus offers tourism, hospitality, construction and domestic work. English is widely used, the employer arranges the permit, and some sectors have quotas.',
  },

  // ------------------------------------------------------- North America (new)
  {
    id: 'canada',
    slug: 'canada',
    nameBn: 'কানাডা',
    nameEn: 'Canada',
    region: 'north-america',
    code: 'CA',
    languages: ['en', 'fr'],
    aliases: ['toronto', 'vancouver', 'montreal', 'calgary', 'কানাডা', 'টরন্টো'],
    descriptionBn:
      'কানাডায় বেশিরভাগ বিদেশি কর্মী নিয়োগকর্তার স্পনসরশিপ ও LMIA-ভিত্তিক ওয়ার্ক পারমিটে যান। Job Bank-এর বিজ্ঞপ্তিতে "কে আবেদন করতে পারবেন" স্পষ্ট লেখা থাকে; ইংরেজি বা ফরাসি পরীক্ষার স্কোর লাগতে পারে।',
    descriptionEn:
      'Most foreign workers in Canada arrive through employer sponsorship and an LMIA-based work permit. Job Bank advertisements state who can apply, and an English or French test score may be required.',
  },
  {
    id: 'united-states',
    slug: 'united-states',
    nameBn: 'যুক্তরাষ্ট্র',
    nameEn: 'United States',
    region: 'north-america',
    code: 'US',
    languages: ['en'],
    aliases: ['usa', 'us', 'america', 'new york', 'যুক্তরাষ্ট্র', 'আমেরিকা'],
    descriptionBn:
      'যুক্তরাষ্ট্রে কাজের ভিসা (H-2B, H-1B ইত্যাদি) নিয়োগকর্তার আবেদনে হয় এবং সংখ্যা সীমিত। সরাসরি আবেদনের সুযোগ কম; নিয়োগকর্তার নিজের সাইট ও সরকারি লেবার ডিপার্টমেন্টের তথ্যই নির্ভরযোগ্য।',
    descriptionEn:
      'US work visas such as H-2B and H-1B are employer-sponsored and numerically capped. Direct applications are limited; employer sites and official Department of Labor information are the reliable sources.',
  },

  // ------------------------------------------------------------- Asia (new)
  {
    id: 'brunei',
    slug: 'brunei',
    nameBn: 'ব্রুনাই',
    nameEn: 'Brunei',
    region: 'asia',
    code: 'BN',
    languages: ['ms', 'en'],
    aliases: ['bandar seri begawan', 'ব্রুনাই'],
    descriptionBn:
      'ব্রুনাইয়ে তেল-গ্যাস, নির্মাণ, আতিথেয়তা ও খুচরা বিক্রয়ে কাজ আছে। কাজের অনুমতি নিয়োগকর্তার মাধ্যমে আসে এবং দেশটির কোটা নীতি কঠোর; মালয় বা ইংরেজি কাজে লাগে।',
    descriptionEn:
      'Brunei offers oil and gas, construction, hospitality and retail work. The employer arranges the permit under a strict quota policy, and Malay or English helps.',
  },
  {
    id: 'hong-kong',
    slug: 'hong-kong',
    nameBn: 'হংকং',
    nameEn: 'Hong Kong',
    region: 'asia',
    code: 'HK',
    languages: ['zh', 'en'],
    aliases: ['hongkong', 'হংকং'],
    descriptionBn:
      'হংকংয়ে গৃহকর্ম, আতিথেয়তা, নির্মাণ ও সেবাখাতে কাজ আছে। বৈদেশিক গৃহকর্মীর জন্য নির্দিষ্ট চুক্তি ও বেতন নিয়ম প্রযোজ্য; ক্যান্টোনিজ বা ইংরেজি দরকার।',
    descriptionEn:
      'Hong Kong offers domestic work, hospitality, construction and services. Foreign domestic helpers work under a specific contract and wage rule, and Cantonese or English is needed.',
  },
  {
    id: 'taiwan',
    slug: 'taiwan',
    nameBn: 'তাইওয়ান',
    nameEn: 'Taiwan',
    region: 'asia',
    code: 'TW',
    languages: ['zh'],
    aliases: ['taipei', 'তাইওয়ান', 'তাইপেই'],
    descriptionBn:
      'তাইওয়ানে কারখানা, জাহাজ নির্মাণ, নির্মাণ ও গৃহসেবায় বিদেশি কর্মী নেওয়া হয়। সরকারি অনুমোদিত এজেন্সি ও চুক্তি লাগে; ম্যান্ডারিন চাইনিজ জানা গুরুত্বপূর্ণ।',
    descriptionEn:
      'Taiwan hires foreign workers for factories, shipbuilding, construction and domestic care. A government-approved agency and contract are required, and Mandarin Chinese matters.',
  },
  {
    id: 'kazakhstan',
    slug: 'kazakhstan',
    nameBn: 'কাজাখস্তান',
    nameEn: 'Kazakhstan',
    region: 'asia',
    code: 'KZ',
    languages: ['kk', 'ru'],
    aliases: ['almaty', 'astana', 'কাজাখস্তান', 'আলমাটি'],
    descriptionBn:
      'কাজাখস্তানে তেল-গ্যাস, নির্মাণ, খনি ও লজিস্টিকসে কাজ আছে। কাজের অনুমতি নিয়োগকর্তার কোটা অনুযায়ী হয়; কাজাখ বা রুশ ভাষা জানা সাধারণত দরকার।',
    descriptionEn:
      'Kazakhstan offers oil and gas, construction, mining and logistics work. Permits follow an employer quota, and Kazakh or Russian is usually needed.',
  },
  {
    id: 'philippines',
    slug: 'philippines',
    nameBn: 'ফিলিপাইন',
    nameEn: 'Philippines',
    region: 'asia',
    code: 'PH',
    languages: ['en', 'tl'],
    aliases: ['manila', 'ফিলিপাইন', 'ম্যানিলা'],
    descriptionBn:
      'ফিলিপাইনে গৃহকর্ম, নার্সিং, কেয়ারগিভিং, জাহাজ ও আতিথেয়তার কাজের চাহিদা আছে। ইংরেজি ব্যাপকভাবে চলে, যা বাংলাদেশি কর্মীদের জন্য যোগাযোগ সহজ করে। নিয়োগকর্তার লাইসেন্স ও চুক্তি লিখিতভাবে যাচাই করা জরুরি।',
    descriptionEn:
      'The Philippines has demand in domestic work, nursing, caregiving, maritime and hospitality. English is widely used, which makes communication easier for Bangladeshi workers. Verify the employer’s licence and contract in writing before applying.',
  },

  // ----------------------------------------------------------- Oceania (new)
  {
    id: 'australia',
    slug: 'australia',
    nameBn: 'অস্ট্রেলিয়া',
    nameEn: 'Australia',
    region: 'oceania',
    code: 'AU',
    languages: ['en'],
    aliases: ['sydney', 'melbourne', 'brisbane', 'perth', 'অস্ট্রেলিয়া', 'সিডনি'],
    descriptionBn:
      'অস্ট্রেলিয়ায় দক্ষতা-ভিত্তিক ভিসা ও নিয়োগকর্তার স্পনসরশিপই প্রধান পথ। পয়েন্ট, ইংরেজি পরীক্ষা ও স্বীকৃত যোগ্যতা লাগে; পর্যটন ভিসায় কাজ নিষিদ্ধ।',
    descriptionEn:
      'Australia relies on points-based skilled visas and employer sponsorship. Points, an English test and recognised qualifications are required, and working on a visitor visa is prohibited.',
  },
  {
    id: 'new-zealand',
    slug: 'new-zealand',
    nameBn: 'নিউজিল্যান্ড',
    nameEn: 'New Zealand',
    region: 'oceania',
    code: 'NZ',
    languages: ['en'],
    aliases: ['auckland', 'wellington', 'নিউজিল্যান্ড', 'অকল্যান্ড'],
    descriptionBn:
      'নিউজিল্যান্ডে Accredited Employer Work Visa-এর মাধ্যমে নিয়োগ হয়। নিয়োগকর্তাকে প্রথমে অনুমোদিত হতে হয়; ইংরেজি দক্ষতা ও নির্দিষ্ট পেশায় নিবন্ধন লাগে।',
    descriptionEn:
      'New Zealand hires through the Accredited Employer Work Visa. The employer must be accredited first, and English ability plus registration in regulated trades are required.',
  },

  // ------------------------------------------------------------ Africa (new)
  {
    id: 'mauritius',
    slug: 'mauritius',
    nameBn: 'মরিশাস',
    nameEn: 'Mauritius',
    region: 'africa',
    code: 'MU',
    languages: ['en', 'fr'],
    aliases: ['port louis', 'মরিশাস'],
    descriptionBn:
      'মরিশাসে পোশাক, আতিথেয়তা, নির্মাণ ও সেবাখাতে সীমিত সংখ্যায় বিদেশি কর্মী নেওয়া হয়। কাজের অনুমতি নিয়োগকর্তার আবেদনে হয়; ইংরেজি বা ফরাসি কাজে লাগে।',
    descriptionEn:
      'Mauritius hires a limited number of foreign workers in garments, hospitality, construction and services. The employer applies for the permit, and English or French helps.',
  },
  {
    id: 'seychelles',
    slug: 'seychelles',
    nameBn: 'সেশেলস',
    nameEn: 'Seychelles',
    region: 'africa',
    code: 'SC',
    languages: ['en', 'fr'],
    aliases: ['victoria', 'সেশেলস'],
    descriptionBn:
      'সেশেলসে পর্যটন, নির্মাণ, মাছ ধরার কাজ ও সেবাখাতে সীমিত সুযোগ আছে। Gainful Occupation Permit নিয়োগকর্তার মাধ্যমে আসে; ইংরেজি বা ফরাসি দরকার।',
    descriptionEn:
      'Seychelles offers limited work in tourism, construction, fishing and services. A Gainful Occupation Permit is arranged through the employer, and English or French is needed.',
  },
  {
    id: 'south-africa',
    slug: 'south-africa',
    nameBn: 'দক্ষিণ আফ্রিকা',
    nameEn: 'South Africa',
    region: 'africa',
    code: 'ZA',
    languages: ['en'],
    aliases: ['johannesburg', 'cape town', 'durban', 'দক্ষিণ আফ্রিকা'],
    descriptionBn:
      'দক্ষিণ আফ্রিকায় খনি, নির্মাণ, কৃষি ও সেবাখাতে কাজ আছে, তবে বিদেশি কর্মীর জন্য সাধারণ কাজের ভিসা পাওয়া কঠিন। দক্ষতা-ভিত্তিক ভিসা ও নিয়োগকর্তার সমর্থন দরকার।',
    descriptionEn:
      'South Africa has mining, construction, agriculture and service work, but general work visas for foreign staff are hard to obtain. A skills-based visa and employer support are needed.',
  },

  // ------------------------------------------------------- Latin America (new)
  {
    id: 'chile',
    slug: 'chile',
    nameBn: 'চিলি',
    nameEn: 'Chile',
    region: 'latin-america',
    code: 'CL',
    languages: ['es'],
    aliases: ['santiago', 'চিলি', 'সান্তিয়াগো'],
    descriptionBn:
      'চিলিতে খনি, নির্মাণ, কৃষি ও লজিস্টিকসে কাজ আছে। স্প্যানিশ ভাষা ও নিয়োগকর্তার চুক্তি ছাড়া কাজের ভিসা পাওয়া কঠিন; প্রক্রিয়া দেশের বাইরে থেকেও শুরু করা যায়।',
    descriptionEn:
      'Chile offers mining, construction, agriculture and logistics work. A work visa is hard without Spanish and an employer contract, though the process can start from abroad.',
  },
  {
    id: 'panama',
    slug: 'panama',
    nameBn: 'পানামা',
    nameEn: 'Panama',
    region: 'latin-america',
    code: 'PA',
    languages: ['es'],
    aliases: ['panama city', 'পানামা'],
    descriptionBn:
      'পানামায় লজিস্টিকস, নির্মাণ, পর্যটন ও সেবাখাতে কাজ আছে। কাজের অনুমতি নিয়োগকর্তার আবেদনে হয় এবং স্প্যানিশ ভাষা প্রায়ই শর্ত; বাজার ছোট।',
    descriptionEn:
      'Panama offers logistics, construction, tourism and service work. The employer applies for the permit, Spanish is often required, and the market is small.',
  },
  // ----------------------------------------------------------- Remote (pseudo-country)
  {
    id: 'remote',
    slug: 'remote',
    nameBn: 'রিমোট',
    nameEn: 'Remote',
    region: 'remote',
    code: 'XX',
    languages: ['en'],
    aliases: ['remote', 'রিমোট', 'anywhere', 'worldwide'],
    descriptionBn:
      'রিমোট বা দূরস্থান থেকে কাজ কোনো নির্দিষ্ট গন্তব্য দেশের সঙ্গে যুক্ত নয়। নিয়োগকর্তা একাধিক দেশ থেকে লোক নেন এবং যোগ্যতার নিয়ম নিয়োগকর্তার নিজের দেশের শ্রম ও ভিসা আইন থেকে আসে। আবেদনের আগে কাজের সময় অঞ্চল, পেমেন্টের মাধ্যম এবং বাংলাদেশ থেকে কাজ করার অনুমতি লিখিতভাবে নিশ্চিত করুন।',
    descriptionEn:
      'Remote work is not tied to one destination country. An employer hires across borders, and eligibility rules come from the employer’s own country and its labour and tax law. Before applying, confirm in writing the working time zone, payment method, and whether the employer accepts applicants working from Bangladesh.',
  },
];

export const COUNTRIES: Country[] = [...BASE_COUNTRIES, ...EXTRA_COUNTRIES];

export const getCountry = (idOrSlug: string): Country | undefined =>
  COUNTRIES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);

export const countriesByRegion = (regionId: string): Country[] =>
  COUNTRIES.filter((c) => c.region === regionId);

/**
 * ISO codes of the countries that list a language, in registry order.
 *
 * The header language drawer shows these as flags, because "জাপানি" alone does
 * not tell a reader where the job is; the Japanese flag does. A language can be
 * used in many countries (English in most of them), so callers should cap how
 * many flags they draw.
 */
export const countriesForLanguage = (code: string): string[] =>
  COUNTRIES.filter((c) => c.languages.includes(code)).map((c) => c.code);

/** All searchable strings for a country, used by the client-side search index. */
export const countrySearchTerms = (c: Country): string[] => [
  c.nameBn,
  c.nameEn,
  c.slug,
  c.code,
  ...c.aliases,
];
