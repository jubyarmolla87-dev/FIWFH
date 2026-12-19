/**
 * Verified scholarship programmes relevant to Bangladeshi applicants.
 *
 * Every entry was checked against the programme's official page on
 * `lastCheckedAt`. Only facts stated on that official page are recorded:
 * a concrete ISO `deadline` appears only where the official calendar or
 * timeline publishes one for the next cycle; otherwise `deadline` is null
 * and `deadlineNote` explains where the current date is announced. FIWFH
 * does not offer these scholarships — আবেদন সবসময় official link থেকে।
 *
 * To refresh an entry: re-open `applyUrl`, update the facts and
 * `lastCheckedAt` together. Tests pin official-host allowlists so a
 * guessed or third-party link can never ship here.
 */

export interface Scholarship {
  id: string;
  name: string;
  /** Registry country id, or null for multi-country programmes. */
  countryId: string | null;
  countriesLabel: { bn: string; en: string };
  levelsLabel: { bn: string; en: string };
  /** Next known application deadline (YYYY-MM-DD) or null when the
   *  official cycle date is announced elsewhere / has closed. */
  deadline: string | null;
  deadlineNote: { bn: string; en: string };
  eligibility: { bn: string; en: string };
  covers: { bn: string; en: string };
  /** Official application/info page. */
  applyUrl: string;
  lastCheckedAt: string;
}

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: 'chevening',
    name: 'Chevening Scholarship',
    countryId: 'united-kingdom',
    countriesLabel: { bn: 'যুক্তরাজ্য', en: 'United Kingdom' },
    levelsLabel: { bn: 'মাস্টার্স (এক বছর)', en: "Master's (one year)" },
    deadline: null,
    deadlineNote: {
      bn: '2027–28 cycle-এর আবেদন 6 October 2026, 11:00 UTC-তে বন্ধ হয়েছে। পরের cycle সাধারণত আগস্টে খোলে — তারিখ official timeline-এ ঘোষণা হবে, ধরে নেবেন না।',
      en: 'Applications for the 2027–28 cycle closed on 6 October 2026 at 11:00 UTC. The next cycle usually opens in August — dates will be announced on the official timeline, do not assume them.',
    },
    eligibility: {
      bn: 'যুক্তরাজ্যে এক বছরের মাস্টার্সের জন্য outstanding emerging leaders খোঁজা হয়। স্নাতক সার্টিফিকেট ও কাজের অভিজ্ঞতাসহ যোগ্যতার শর্ত official eligibility page-এ যাচাই করুন।',
      en: "For a one-year master's in the UK, aimed at outstanding emerging leaders. Check the degree and work-experience requirements on the official eligibility page.",
    },
    covers: {
      bn: 'কোর্স ফি ও অন্যান্য সুবিধার বিস্তারিত official apply page-এ দেখুন।',
      en: 'See the official apply page for course fees and what else the award covers.',
    },
    applyUrl: 'https://www.chevening.org/apply/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'turkiye-scholarships',
    name: 'Türkiye Scholarships',
    countryId: 'turkey',
    countriesLabel: { bn: 'তুরস্ক', en: 'Türkiye' },
    levelsLabel: {
      bn: 'Associate, স্নাতক, মাস্টার্স, PhD ও গবেষণা',
      en: "Associate, bachelor's, master's, PhD and research",
    },
    deadline: '2027-02-20',
    deadlineNote: {
      bn: 'সাধারণ আবেদনকাল প্রতি বছর 10 জানুয়ারি – 20 ফেব্রুয়ারি (official calendar); 2027-এর নির্দিষ্ট announcement এলে TBBS portal-এ তারিখ মিলিয়ে নিন।',
      en: 'General application period every year, 10 January – 20 February (official calendar).',
    },
    eligibility: {
      bn: 'প্রতিযোগিতামূলক ও merit-based — academic excellence-এর ওপর জোর দেওয়া হয় (official site)।',
      en: 'Competitive and merit-based, with strong emphasis on academic excellence (official site).',
    },
    covers: {
      bn: 'Monthly stipend, থাকার ব্যবস্থা, health insurance, flight ticket ও language course-এর সুবিধা official site-এ তালিকাভুক্ত।',
      en: 'Monthly stipend, accommodation, health insurance, flight ticket and a language course are listed on the official site.',
    },
    applyUrl: 'https://www.turkiyeburslari.gov.tr/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'stipendium-hungaricum',
    name: 'Stipendium Hungaricum Scholarship',
    countryId: 'hungary',
    countriesLabel: { bn: 'হাঙ্গেরি', en: 'Hungary' },
    levelsLabel: { bn: 'BA/BSc, MA/MSc ও Doctoral', en: 'BA/BSc, MA/MSc and doctoral' },
    deadline: '2027-01-15',
    deadlineNote: {
      bn: 'Deadline 15 January 2027, দুপুর 2টা CET (বাংলাদেশ সময় সন্ধ্যা 7টা)। Tempus Public Foundation ও sending partner — দুই জায়গাতেই জমা দিতে হয়; sending partner-এর তারিখ আগেও হতে পারে।',
      en: 'Deadline for submitting to both the Tempus Public Foundation and the sending partner. One application round per year.',
    },
    eligibility: {
      bn: 'আবেদনকারীকে নিজ দেশের sending partner-এর মাধ্যমে nominate হতে হবে; সরাসরি university-তে আবেদন হয় না (official FAQ)।',
      en: 'Applicants must be nominated through their home country’s sending partner; applying straight to a university is not possible (official FAQ).',
    },
    covers: {
      bn: 'Monthly stipend ও accommodation contribution host university-এর মাধ্যমে দেওয়া হয়; বিস্তারিত Call for Applications-এ।',
      en: 'Monthly stipend and accommodation contribution are arranged through the host university; details in the Call for Applications.',
    },
    applyUrl: 'https://stipendiumhungaricum.hu/apply/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'erasmus-mundus',
    name: 'Erasmus Mundus Joint Masters',
    countryId: null,
    countriesLabel: { bn: 'ইউরোপের একাধিক দেশ', en: 'Several European countries' },
    levelsLabel: { bn: 'Joint Masters', en: 'Joint Masters' },
    deadline: null,
    deadlineNote: {
      bn: 'সাধারণত October–January-এর মধ্যে আবেদন করতে হয় (official page); প্রতিটি programme-এর নিজস্ব তারিখ catalogue-এ দেখুন।',
      en: 'In most cases applications are submitted between October and January (official page); each programme’s own dates are in the catalogue.',
    },
    eligibility: {
      bn: "স্নাতক ডিগ্রি থাকতে হবে, অথবা স্নাতকের শেষ বর্ষে থাকলে আবেদন করা যায় — degree programme শুরুর আগেই পাশ করতে হবে (official page)।",
      en: "You must hold a bachelor's degree, or be in your last year of bachelor studies and graduate before the programme starts (official page).",
    },
    covers: {
      bn: 'সেরা শিক্ষার্থীদের full scholarship: participation cost, travel, visa ও মাসিক €1,400 living allowance (official page)।',
      en: 'Full scholarships for the best-ranked students cover participation costs and contribute to travel, visa and a living allowance (official page).',
    },
    applyUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'mext-japan',
    name: 'Japanese Government (MEXT) Scholarship',
    countryId: 'japan',
    countriesLabel: { bn: 'জাপান', en: 'Japan' },
    levelsLabel: {
      bn: 'স্নাতক (Undergraduate), গবেষণা/মাস্টার্স/PhD (Research), Specialized Training ও College of Technology (KOSEN)',
      en: 'Undergraduate, Research (master\'s/PhD), Specialized Training College and College of Technology (KOSEN)',
    },
    deadline: null,
    deadlineNote: {
      bn: '2027 সালের Embassy Recommendation আবেদন বন্ধ (ঢাকার জাপান দূতাবাস, যাচাই 19 Dec 2026)। বাংলাদেশ থেকে আবেদন বাংলাদেশের শিক্ষা মন্ত্রণালয়ে জমা দিতে হয়, সরাসরি দূতাবাসে নয়। পরের ডাক সাধারণত এপ্রিল–মে মাসে আসে — মার্চ থেকে দূতাবাস ও শিক্ষা মন্ত্রণালয়ের নোটিশ দেখুন, নির্দিষ্ট তারিখ ঘোষণা ছাড়া ধরে নেবেন না।',
      en: 'The 2027 Embassy Recommendation round is closed (Embassy of Japan in Bangladesh, checked 19 Dec 2026). From Bangladesh, applications are submitted to the Ministry of Education, Bangladesh — not directly to the Embassy. The next call usually comes in April–May; watch Embassy and Ministry notices from March and do not assume an exact date before it is announced.',
    },
    eligibility: {
      bn: 'শুধু বাংলাদেশি নাগরিক (Embassy Recommendation)। Undergraduate: HSC পাশ, বয়সসীমা ও লিখিত পরীক্ষা (Japanese, English, Mathematics; বিজ্ঞান বিভাগে আরও বিজ্ঞান বিষয়) থাকে। Research: স্নাতক বা তার বেশি ডিগ্রি, নিজের পড়া বিষয় বা কাছাকাছি বিষয়ে গবেষণা; 2027 ডাকে জন্ম 2 April 1992 বা তার পরে হতে হয়েছে। প্রতিটি ক্যাটাগরির বয়স/যোগ্যতা প্রতি বছর guideline-এ বদলাতে পারে — আবেদনের আগে সেই বছরের guideline পড়ুন।',
      en: "Bangladeshi citizens only (Embassy Recommendation). Undergraduate: HSC passed, with an age limit and written exams (Japanese, English, Mathematics; science fields add science papers). Research: bachelor's degree or higher, in the same or a related field you studied; for the 2027 call applicants had to be born on or after 2 April 1992. Age and eligibility rules can change each year — read that year's guideline before applying.",
    },
    covers: {
      bn: 'টিউশন ফি মওকুফ, মাসিক ভাতা (2027 ডাকে Undergraduate ¥117,000; Research ¥143,000–¥145,000) ও বিমান ভাড়া — পরিমাণ প্রতি বছর বদলাতে পারে, official guideline-এ যাচাই করুন। দালালকে টাকা দেবেন না; আবেদন official পথেই হয়।',
      en: 'Tuition waived, a monthly allowance (2027 call: Undergraduate ¥117,000; Research ¥143,000–¥145,000) and airfare — amounts can change each year, verify in the official guideline. Never pay an agent; apply only through the official route.',
    },
    applyUrl: 'https://www.studyinjapan.go.jp/en/planning/scholarships/',
    lastCheckedAt: '2026-12-19',
  },

  {
    id: 'chinese-government-csc',
    name: 'Chinese Government Scholarship (CSC, Type A)',
    countryId: 'china',
    countriesLabel: { bn: 'চীন', en: 'China' },
    levelsLabel: { bn: 'স্নাতক, মাস্টার্স, PhD, General ও Senior Scholar', en: "Bachelor's, master's, PhD, general and senior scholar" },
    deadline: '2027-01-10',
    deadlineNote: {
      bn: 'বাংলাদেশের জন্য Type A আবেদনের শেষ তারিখ 10 January 2027 (ঢাকার চীন দূতাবাসের নোটিশ, 16 Nov 2026)। campuschina.org-এ Type A বেছে Agency Number 0501 দিতে হয়।',
      en: 'Type A deadline for Bangladesh is 10 January 2027 (Embassy of China in Dhaka notice, 16 Nov 2026). On campuschina.org choose Type A and enter Agency Number 0501.',
    },
    eligibility: {
      bn: 'বাংলাদেশি আবেদনকারী; স্তর অনুযায়ী বয়স ও শিক্ষাগত যোগ্যতা থাকে, স্নাতক আবেদনকারীদের CSCA পরীক্ষার শর্ত থাকতে পারে — official নোটিশে যাচাই করুন।',
      en: 'Bangladeshi applicants; age and education rules apply by level, and bachelor applicants may face a CSCA test requirement — verify in the official notice.',
    },
    covers: {
      bn: 'টিউশন, থাকা ও medical insuranceসহ সুবিধা official নোটিশে তালিকাভুক্ত; বিস্তারিত campuschina.org-এ দেখুন।',
      en: 'Tuition, accommodation and medical insurance are listed in the official notice; see campuschina.org for details.',
    },
    applyUrl: 'https://www.campuschina.org/',
    lastCheckedAt: '2026-12-19',
  },
  {
    id: 'global-korea-gks',
    name: 'Global Korea Scholarship (GKS)',
    countryId: 'south-korea',
    countriesLabel: { bn: 'দক্ষিণ কোরিয়া', en: 'South Korea' },
    levelsLabel: { bn: 'স্নাতক (GKS-U) ও মাস্টার্স/PhD (GKS-G)', en: "Undergraduate (GKS-U) and master's/PhD (GKS-G)" },
    deadline: null,
    deadlineNote: {
      bn: '2027 স্নাতক (Embassy Track) আবেদন 30 September 2026-এ বন্ধ হয়েছে। Graduate ডাক সাধারণত ফেব্রুয়ারিতে আসে, তবে পরের নির্দিষ্ট তারিখ এখনো ঘোষণা হয়নি — Study in Korea নোটিশ দেখুন।',
      en: 'The 2027 undergraduate Embassy Track closed on 30 September 2026. The graduate call usually comes in February, but the next exact dates are not announced yet — watch Study in Korea notices.',
    },
    eligibility: {
      bn: 'স্নাতক: HSC শেষ, বয়স 25-এর নিচে (2027 ডাকে জন্ম 1 March 2002-এর পরে); Graduate: স্নাতক ডিগ্রি, বয়স 40-এর নিচে। Embassy Track ও University Track — দুই পথ থাকে।',
      en: "Undergraduate: HSC finished, under 25 (2027 call: born after 1 March 2002); Graduate: bachelor's degree, under 40. There are Embassy and University tracks.",
    },
    covers: {
      bn: 'বিমান ভাড়া, কোরিয়ান ভাষা প্রশিক্ষণ, টিউশন ও মাসিক ভাতা official guideline-এ তালিকাভুক্ত।',
      en: 'Airfare, Korean language training, tuition and a monthly allowance are listed in the official guideline.',
    },
    applyUrl: 'https://www.studyinkorea.go.kr/',
    lastCheckedAt: '2026-12-19',
  },
  {
    id: 'daad-epos',
    name: 'DAAD EPOS Scholarship (Germany)',
    countryId: 'germany',
    countriesLabel: { bn: 'জার্মানি', en: 'Germany' },
    levelsLabel: { bn: 'Development-related মাস্টার্স (কিছু PhD)', en: "Development-related master's (some PhD)" },
    deadline: null,
    deadlineNote: {
      bn: 'একটাই deadline নেই — প্রতিটি EPOS কোর্সের নিজস্ব তারিখ থাকে এবং আবেদন সরাসরি কোর্সে করতে হয়, DAAD-তে নয়। 2027/28-এর অনেক কোর্সের তারিখ পার হয়ে গেছে; official DAAD তালিকায় কোর্স ধরে তারিখ যাচাই করুন।',
      en: 'There is no single deadline — each EPOS course sets its own date and you apply directly to the course, not to DAAD. Many 2027/28 course dates have passed; check each course on the official DAAD list.',
    },
    eligibility: {
      bn: 'স্নাতক ডিগ্রির পর অন্তত 2 বছরের পেশাগত অভিজ্ঞতা লাগে; বাংলাদেশ DAC তালিকায় আছে কিনা কোর্সের কাছে নিশ্চিত করুন।',
      en: "At least two years of professional experience after your bachelor's degree; confirm Bangladesh's eligibility on the DAC list with the course.",
    },
    covers: {
      bn: 'মাসিক €992 (মাস্টার্স) / ডক্টরালদের বেশি, insurance ও travel allowance official DAAD পেজে তালিকাভুক্ত।',
      en: '€992/month for master\'s students (more for doctoral candidates), insurance and a travel allowance are listed on the official DAAD page.',
    },
    applyUrl: 'https://www.daad.de/go/en/stipa50076777',
    lastCheckedAt: '2026-12-19',
  },
  {
    id: 'commonwealth-scholarships',
    name: 'Commonwealth Scholarships (UK)',
    countryId: 'united-kingdom',
    countriesLabel: { bn: 'যুক্তরাজ্য', en: 'United Kingdom' },
    levelsLabel: { bn: 'মাস্টার্স, PhD ও Shared Scholarships (মাস্টার্স)', en: "Master's, PhD and Shared Scholarships (master's)" },
    deadline: null,
    deadlineNote: {
      bn: '2027/28 মাস্টার্স ও PhD আবেদন 20 October 2026 এবং Shared Scholarships 10 December 2026-এ বন্ধ হয়েছে। পরের cycle-এর তারিখ CSC এখনো ঘোষণা করেনি।',
      en: "2027/28 Master's and PhD applications closed on 20 October 2026 and Shared Scholarships on 10 December 2026. CSC has not announced the next cycle dates yet.",
    },
    eligibility: {
      bn: 'বাংলাদেশ যোগ্য দেশের তালিকায় আছে। মাস্টার্স/PhD-তে nominating body-র মাধ্যমে যেতে হয়; Shared-এ CSC Central-এ আবেদন ও আলাদা করে university admission লাগে। UK-তে নিজের খরচে পড়া সম্ভব নয় — এমন প্রার্থীদের জন্য।',
      en: "Bangladesh is on the eligible list. Master's/PhD go through a nominating body; Shared applicants apply on CSC Central and separately for university admission. For candidates who cannot afford UK study without the award.",
    },
    covers: {
      bn: 'সম্পূর্ণ টিউশন ফি, ফিরতি বিমান ভাড়া ও মাসিক ভাতা (£1,712; London-এ £2,000, 2027/28 হার) official CSC পেজে তালিকাভুক্ত।',
      en: 'Full tuition, return airfare and a monthly stipend (£1,712; £2,000 in London, 2027/28 rates) are listed on the official CSC page.',
    },
    applyUrl: 'https://cscuk.fcdo.gov.uk/',
    lastCheckedAt: '2026-12-19',
  },
  {
    id: 'australia-awards',
    name: 'Australia Awards Scholarship',
    countryId: 'australia',
    countriesLabel: { bn: 'অস্ট্রেলিয়া', en: 'Australia' },
    levelsLabel: { bn: 'মাস্টার্স (Coursework ও Research)', en: "Master's by coursework and by research" },
    deadline: null,
    deadlineNote: {
      bn: '2027 সালে পড়া শুরুর আবেদন 30 April 2026-এ বন্ধ হয়েছে; পরের আবেদন early 2027-এ আবার খুলবে বলে official Bangladesh পেজে বলা আছে (সাধারণত 1 February – 30 April)। নির্দিষ্ট তারিখ ঘোষণা হলে যাচাই করুন।',
      en: 'Applications for study starting in 2027 closed on 30 April 2026; the official Bangladesh page says applications reopen in early 2027 (usually 1 February – 30 April). Verify the exact dates when announced.',
    },
    eligibility: {
      bn: 'বাংলাদেশ অংশগ্রহণকারী দেশ; priority area ও target group-এর শর্ত থাকে — Bangladesh country profile পড়ুন। পড়া শেষে অন্তত 2 বছর অস্ট্রেলিয়ার বাইরে থাকার শর্ত আছে।',
      en: 'Bangladesh is a participating country; priority areas and target-group conditions apply — read the Bangladesh country profile. Scholars must leave Australia for at least two years after the award.',
    },
    covers: {
      bn: 'সম্পূর্ণ ফি, ফিরতি বিমান ভাড়া, establishment ও living allowance এবং health cover official পেজে তালিকাভুক্ত।',
      en: 'Full fees, return airfare, establishment and living allowances and health cover are listed on the official page.',
    },
    applyUrl: 'https://oasis.dfat.gov.au/',
    lastCheckedAt: '2026-12-19',
  },
  {
    id: 'fulbright-foreign-student',
    name: 'Fulbright Foreign Student Program (USA)',
    countryId: 'united-states',
    countriesLabel: { bn: 'যুক্তরাষ্ট্র', en: 'United States' },
    levelsLabel: { bn: 'মাস্টার্স (1–2 বছর)', en: "Master's (one to two years)" },
    deadline: null,
    deadlineNote: {
      bn: '2027–28 আবেদন 11 July 2026, রাত 11:59 (বাংলাদেশ সময়) বন্ধ হয়েছে (ঢাকার মার্কিন দূতাবাস)। পরের ডাকের তারিখ এখনো ঘোষণা হয়নি — দূতাবাসের ওয়েবসাইট দেখুন।',
      en: 'The 2027–28 round closed on 11 July 2026 at 11:59 p.m. Bangladesh time (U.S. Embassy Dhaka). Next call dates are not announced yet — watch the Embassy website.',
    },
    eligibility: {
      bn: 'বাংলাদেশি নাগরিক ও আবেদনের সময় বাংলাদেশে বসবাস, স্বীকৃত বিশ্ববিদ্যালয় থেকে 4 বছরের স্নাতক ডিগ্রি; কাজের অভিজ্ঞতা ও English score-এর শর্ত official announcement-এ যাচাই করুন।',
      en: "Bangladeshi citizen residing in Bangladesh at application, with a four-year bachelor's degree from a recognised university; check work-experience and English-score requirements in the official announcement.",
    },
    covers: {
      bn: '1–2 বছরের মাস্টার্স grant; সুবিধার বিস্তারিত official announcement ও award terms-এ দেখুন।',
      en: 'A one-to-two-year master\'s grant; see the official announcement and award terms for what is covered.',
    },
    applyUrl: 'https://bd.usembassy.gov/fulbright-foreign-student-program-announcement',
    lastCheckedAt: '2026-12-19',
  },
];

export function getScholarship(id: string): Scholarship | undefined {
  return SCHOLARSHIPS.find((s) => s.id === id);
}
