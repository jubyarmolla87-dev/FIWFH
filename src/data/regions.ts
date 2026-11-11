export interface Region {
  id: 'middle-east' | 'europe' | 'asia';
  nameBn: string;
  nameEn: string;
  shortBn: string;
  shortEn: string;
  descriptionBn: string;
  descriptionEn: string;
  order: number;
}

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
];

export const getRegion = (id: string): Region | undefined =>
  REGIONS.find((r) => r.id === id || r.nameEn.toLowerCase() === id.toLowerCase());
