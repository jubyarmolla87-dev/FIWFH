export interface Sector {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  aliases: string[];
  descriptionBn: string;
  descriptionEn: string;
  order: number;
}

export const SECTORS: Sector[] = [
  {
    id: 'construction',
    slug: 'construction',
    nameBn: 'নির্মাণ',
    nameEn: 'Construction',
    aliases: ['building', 'mason', 'রাজমিস্ত্রি', 'নির্মাণকর্মী'],
    descriptionBn:
      'রাজমিস্ত্রি, রড বাইন্ডার, কাঠমিস্ত্রি, পেইন্টার ও সাধারণ নির্মাণকর্মীর কাজ।',
    descriptionEn: 'Masons, steel fixers, carpenters, painters and general construction labour.',
    order: 1,
  },
  {
    id: 'electrical',
    slug: 'electrical',
    nameBn: 'ইলেকট্রিক্যাল',
    nameEn: 'Electrical',
    aliases: ['electrician', 'ইলেকট্রিশিয়ান', 'তারবিহীন'],
    descriptionBn: 'ইলেকট্রিশিয়ান, ওয়্যারিং, ইলেকট্রিক্যাল মেইনটেন্যান্স ও টেকনিশিয়ান।',
    descriptionEn: 'Electricians, wiring, electrical maintenance and technicians.',
    order: 2,
  },
  {
    id: 'welding',
    slug: 'welding',
    nameBn: 'ওয়েল্ডিং',
    nameEn: 'Welding',
    aliases: ['welder', 'ওয়েল্ডার', 'ফেব্রিকেটর'],
    descriptionBn: 'MIG/TIG ওয়েল্ডার, পাইপ ফিটার ও ফেব্রিকেটর।',
    descriptionEn: 'MIG/TIG welders, pipe fitters and fabricators.',
    order: 3,
  },
  {
    id: 'plumbing',
    slug: 'plumbing',
    nameBn: 'প্লাম্বিং',
    nameEn: 'Plumbing',
    aliases: ['plumber', 'প্লাম্বার', 'পাইপ ফিটার'],
    descriptionBn: 'প্লাম্বার, স্যানিটারি ইনস্টলেশন ও পাইপলাইন কাজ।',
    descriptionEn: 'Plumbers, sanitary installation and pipeline work.',
    order: 4,
  },
  {
    id: 'driving',
    slug: 'driving',
    nameBn: 'ড্রাইভিং',
    nameEn: 'Driving',
    aliases: ['driver', 'ড্রাইভার', 'গাড়ি চালক', 'lorry driver', 'heavy vehicle'],
    descriptionBn: 'হালকা ও ভারী যানবাহনের ড্রাইভার, ডেলিভারি ড্রাইভার।',
    descriptionEn: 'Light and heavy vehicle drivers, delivery drivers.',
    order: 5,
  },
  {
    id: 'manufacturing',
    slug: 'manufacturing',
    nameBn: 'উৎপাদন',
    nameEn: 'Manufacturing',
    aliases: ['factory', 'production', 'ম্যানুফ্যাকচারিং', 'উৎপাদন'],
    descriptionBn: 'উৎপাদন লাইন, মেশিন অপারেটর ও কোয়ালিটি কন্ট্রোল।',
    descriptionEn: 'Production lines, machine operators and quality control.',
    order: 6,
  },
  {
    id: 'factory-work',
    slug: 'factory-work',
    nameBn: 'কারখানার কাজ',
    nameEn: 'Factory Work',
    aliases: ['factory worker', 'কারখানা', 'গার্মেন্টস'],
    descriptionBn: 'সাধারণ কারখানা কর্মী, প্যাকিং, অ্যাসেম্বলি ও গুদাম।',
    descriptionEn: 'General factory workers, packing, assembly and warehouse.',
    order: 7,
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    nameBn: 'স্বাস্থ্যসেবা',
    nameEn: 'Healthcare',
    aliases: ['hospital', 'doctor', 'স্বাস্থ্য', 'হাসপাতাল'],
    descriptionBn: 'হাসপাতাল ও ক্লিনিকের টেকনিশিয়ান, থেরাপিস্ট ও সহায়ক কর্মী।',
    descriptionEn: 'Hospital and clinic technicians, therapists and support staff.',
    order: 8,
  },
  {
    id: 'nursing',
    slug: 'nursing',
    nameBn: 'নার্সিং',
    nameEn: 'Nursing',
    aliases: ['nurse', 'নার্স', 'সিনিয়র নার্স'],
    descriptionBn: 'রেজিস্টার্ড নার্স, স্টাফ নার্স ও নার্সিং সহকারী।',
    descriptionEn: 'Registered nurses, staff nurses and nursing assistants.',
    order: 9,
  },
  {
    id: 'caregiving',
    slug: 'caregiving',
    nameBn: 'কেয়ারগিভিং',
    nameEn: 'Caregiving',
    aliases: ['caregiver', 'কেয়ারগিভার', 'বৃদ্ধ সেবা', 'elderly care'],
    descriptionBn: 'বৃদ্ধ, শিশু ও বিশেষ চাহিদাসম্পন্ন মানুষের যত্ন।',
    descriptionEn: 'Care for elderly people, children and people with special needs.',
    order: 10,
  },
  {
    id: 'domestic-work',
    slug: 'domestic-work',
    nameBn: 'গৃহকর্ম',
    nameEn: 'Domestic Work',
    aliases: ['housemaid', 'গৃহকর্মী', 'ঘরের কাজ', 'domestic helper'],
    descriptionBn: 'গৃহস্থালির কাজ, রান্না ও শিশু দেখাশোনা।',
    descriptionEn: 'Household work, cooking and childcare.',
    order: 11,
  },
  {
    id: 'hospitality',
    slug: 'hospitality',
    nameBn: 'আতিথেয়তা',
    nameEn: 'Hospitality',
    aliases: ['hotel', 'hospitality', 'হোটেল', 'রিসেপশন'],
    descriptionBn: 'হোটেল, রিসর্ট ও রেস্টুরেন্টের সেবা ও ব্যবস্থাপনা।',
    descriptionEn: 'Hotel, resort and restaurant service and management.',
    order: 12,
  },
  {
    id: 'hotel-restaurant',
    slug: 'hotel-restaurant',
    nameBn: 'হোটেল ও রেস্টুরেন্ট',
    nameEn: 'Hotel and Restaurant',
    aliases: ['chef', 'cook', 'waiter', 'বাবুর্চি', 'ওয়েটার'],
    descriptionBn: 'বাবুর্চি, ওয়েটার, হাউসকিপিং ও কিচেন হেল্পার।',
    descriptionEn: 'Cooks, waiters, housekeeping and kitchen helpers.',
    order: 13,
  },
  {
    id: 'agriculture',
    slug: 'agriculture',
    nameBn: 'কৃষি',
    nameEn: 'Agriculture',
    aliases: ['farm', 'কৃষিকাজ', 'খামার', 'plantation'],
    descriptionBn: 'খামার, বাগান, পশুপালন ও মৌসুমি কৃষিকাজ।',
    descriptionEn: 'Farm, plantation, livestock and seasonal agricultural work.',
    order: 14,
  },
  {
    id: 'it-technology',
    slug: 'it-technology',
    nameBn: 'আইটি ও প্রযুক্তি',
    nameEn: 'IT and Technology',
    aliases: ['it', 'software', 'developer', 'আইটি', 'প্রোগ্রামার'],
    descriptionBn: 'সফটওয়্যার, নেটওয়ার্ক, ডেটা ও টেকনিক্যাল সাপোর্ট।',
    descriptionEn: 'Software, networking, data and technical support.',
    order: 15,
  },
  {
    id: 'other',
    slug: 'other',
    nameBn: 'অন্যান্য',
    nameEn: 'Other',
    aliases: ['misc', 'অন্যান্য'],
    descriptionBn: 'উপরের কোনো ক্যাটাগরিতে না পড়া অন্যান্য পেশা।',
    descriptionEn: 'Other occupations not covered by the categories above.',
    order: 99,
  },
];

export const getSector = (idOrSlug: string): Sector | undefined =>
  SECTORS.find((s) => s.id === idOrSlug || s.slug === idOrSlug);

export const sectorSearchTerms = (s: Sector): string[] => [
  s.nameBn,
  s.nameEn,
  s.slug,
  ...s.aliases,
];
