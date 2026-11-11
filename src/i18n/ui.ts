import type { Lang } from '../data/site';

/**
 * All user-facing interface strings, in the three required modes.
 * Order: [mixed, bn, en]
 *
 * mixed = Bengali-first bilingual presentation
 * bn    = Bengali only
 * en    = English only
 */
const D = {
  // ------------------------------------------------------------------ nav
  'nav.home': ['হোম | Home', 'হোম', 'Home'],
  'nav.jobs': ['চাকরি | Jobs', 'চাকরি', 'Jobs'],
  'nav.countries': ['দেশ | Countries', 'দেশ', 'Countries'],
  'nav.sectors': ['পেশা | Sectors', 'পেশা', 'Sectors'],
  'nav.guides': ['গাইড | Guides', 'গাইড', 'Guides'],
  'nav.verified': ['যাচাই | Verification', 'যাচাই নীতি', 'Verification'],
  'nav.help': ['সাহায্য | Help', 'সাহায্য', 'Help'],
  'nav.contact': ['যোগাযোগ | Contact', 'যোগাযোগ', 'Contact'],
  'nav.report': ['রিপোর্ট | Report', 'রিপোর্ট', 'Report'],
  'nav.about': ['পরিচিতি | About', 'পরিচিতি', 'About'],
  'nav.menu': ['মেনু | Menu', 'মেনু', 'Menu'],
  'nav.close': ['বন্ধ করুন | Close', 'বন্ধ করুন', 'Close'],

  // --------------------------------------------------------------- common
  'common.search': ['খুঁজুন | Search', 'খুঁজুন', 'Search'],
  'common.searchPlaceholder': [
    'পেশা, দেশ বা কোম্পানি লিখুন… | Job, country or employer…',
    'পেশা, দেশ বা কোম্পানি লিখুন…',
    'Job, country or employer…',
  ],
  'common.clear': ['মুছুন | Clear', 'মুছুন', 'Clear'],
  'common.reset': ['সব ফিল্টার মুছুন | Reset filters', 'সব ফিল্টার মুছুন', 'Reset filters'],
  'common.filters': ['ফিল্টার | Filters', 'ফিল্টার', 'Filters'],
  'common.sort': ['সাজান | Sort', 'সাজান', 'Sort'],
  'common.sortNewest': ['নতুন আগে | Newest first', 'নতুন আগে', 'Newest first'],
  'common.sortDeadline': ['শেষ তারিখ কাছাকাছি | Closing soon', 'শেষ তারিখ কাছাকাছি', 'Closing soon'],
  'common.results': ['ফলাফল | Results', 'ফলাফল', 'Results'],
  'common.noResults': [
    'কোনো চাকরি পাওয়া যায়নি। | No jobs found.',
    'কোনো চাকরি পাওয়া যায়নি।',
    'No jobs found.',
  ],
  'common.noResultsHelp': [
    'ফিল্টার বদলে আবার চেষ্টা করুন অথবা সার্চ শব্দ ছোট করুন। | Try different filters or a shorter search term.',
    'ফিল্টার বদলে আবার চেষ্টা করুন অথবা সার্চ শব্দ ছোট করুন।',
    'Try different filters or a shorter search term.',
  ],
  'common.viewDetails': ['বিস্তারিত দেখুন | View details', 'বিস্তারিত দেখুন', 'View details'],
  'common.viewAll': ['সব দেখুন | View all', 'সব দেখুন', 'View all'],
  'common.apply': ['মূল সোর্সে আবেদন করুন | Apply at original source', 'মূল সোর্সে আবেদন করুন', 'Apply at original source'],
  'common.back': ['ফিরে যান | Back', 'ফিরে যান', 'Back'],
  'common.share': ['শেয়ার করুন | Share', 'শেয়ার করুন', 'Share'],
  'common.copyLink': ['লিংক কপি করুন | Copy link', 'লিংক কপি করুন', 'Copy link'],
  'common.copied': ['কপি হয়েছে | Copied', 'কপি হয়েছে', 'Copied'],
  'common.reportJob': ['এই চাকরি রিপোর্ট করুন | Report this job', 'এই চাকরি রিপোর্ট করুন', 'Report this job'],
  'common.relatedJobs': ['সম্পর্কিত চাকরি | Related jobs', 'সম্পর্কিত চাকরি', 'Related jobs'],
  'common.latestJobs': ['সর্বশেষ চাকরি | Latest jobs', 'সর্বশেষ চাকরি', 'Latest jobs'],
  'common.notSpecified': ['বিজ্ঞপ্তিতে উল্লেখ নেই | Not stated', 'বিজ্ঞপ্তিতে উল্লেখ নেই', 'Not stated'],
  'common.yes': ['হ্যাঁ | Yes', 'হ্যাঁ', 'Yes'],
  'common.no': ['না | No', 'না', 'No'],
  'common.unknown': ['অজানা | Unknown', 'অজানা', 'Unknown'],
  'common.loadMore': ['আরও দেখুন | Load more', 'আরও দেখুন', 'Load more'],
  'common.showing': ['দেখানো হচ্ছে | Showing', 'দেখানো হচ্ছে', 'Showing'],
  'common.of': ['এর মধ্যে | of', 'এর মধ্যে', 'of'],
  'common.skipToContent': ['মূল অংশে যান | Skip to content', 'মূল অংশে যান', 'Skip to content'],
  'common.language': ['ভাষা | Language', 'ভাষা', 'Language'],
  'common.email': ['ইমেইল | Email', 'ইমেইল', 'Email'],
  'common.optional': ['ঐচ্ছিক | Optional', 'ঐচ্ছিক', 'Optional'],

  // ------------------------------------------------------------- job card
  'job.salary': ['বেতন | Salary', 'বেতন', 'Salary'],
  'job.deadline': ['শেষ তারিখ | Closing date', 'শেষ তারিখ', 'Closing date'],
  'job.verifiedOn': ['যাচাই | Verified', 'যাচাই', 'Verified'],
  'job.daysLeft': ['দিন বাকি', 'দিন বাকি', 'days left'],
  'job.exchangeRate': ['রেট', 'রেট', 'Rate'],
  'job.closed': ['মেয়াদ শেষ | Closed', 'মেয়াদ শেষ', 'Closed'],

  // ---------------------------------------------------------- job details
  'job.overview': ['চাকরির সারসংক্ষেপ | Job overview', 'চাকরির সারসংক্ষেপ', 'Job overview'],
  'job.employer': ['নিয়োগকর্তা | Employer', 'নিয়োগকর্তা', 'Employer'],
  'job.employerWebsite': ['নিয়োগকর্তার ওয়েবসাইট | Employer website', 'নিয়োগকর্তার ওয়েবসাইট', 'Employer website'],
  'job.country': ['দেশ | Country', 'দেশ', 'Country'],
  'job.city': ['শহর | City', 'শহর', 'City'],
  'job.sector': ['পেশা | Sector', 'পেশা', 'Sector'],
  'job.region': ['অঞ্চল | Region', 'অঞ্চল', 'Region'],
  'job.jobType': ['কাজের ধরন | Job type', 'কাজের ধরন', 'Job type'],
  'job.vacancies': ['পদসংখ্যা | Vacancies', 'পদসংখ্যা', 'Vacancies'],
  'job.contract': ['চুক্তির মেয়াদ | Contract', 'চুক্তির মেয়াদ', 'Contract'],
  'job.originalTitle': ['মূল বিজ্ঞপ্তির শিরোনাম | Original title', 'মূল বিজ্ঞপ্তির শিরোনাম', 'Original title'],
  'job.requirements': ['যোগ্যতা | Requirements', 'যোগ্যতা', 'Requirements'],
  'job.age': ['বয়সসীমা | Age limit', 'বয়সসীমা', 'Age limit'],
  'job.education': ['শিক্ষা | Education', 'শিক্ষা', 'Education'],
  'job.experience': ['অভিজ্ঞতা | Experience', 'অভিজ্ঞতা', 'Experience'],
  'job.language': ['ভাষার শর্ত | Language', 'ভাষার শর্ত', 'Language'],
  'job.gender': ['লিঙ্গ | Gender', 'লিঙ্গ', 'Gender'],
  'job.benefits': ['সুবিধা | Benefits', 'সুবিধা', 'Benefits'],
  'job.overtime': ['ওভারটাইম | Overtime', 'ওভারটাইম', 'Overtime'],
  'job.accommodation': ['থাকার ব্যবস্থা | Accommodation', 'থাকার ব্যবস্থা', 'Accommodation'],
  'job.meals': ['খাবারের ব্যবস্থা | Meals', 'খাবারের ব্যবস্থা', 'Meals'],
  'job.transport': ['যাতায়াত | Transport', 'যাতায়াত', 'Transport'],
  'job.airfare': ['বিমান টিকিট | Air ticket', 'বিমান টিকিট', 'Air ticket'],
  'job.application': ['আবেদন প্রক্রিয়া | How to apply', 'আবেদন প্রক্রিয়া', 'How to apply'],
  'job.visaType': ['ভিসার ধরন | Visa type', 'ভিসার ধরন', 'Visa type'],
  'job.documents': ['প্রয়োজনীয় কাগজপত্র | Required documents', 'প্রয়োজনীয় কাগজপত্র', 'Required documents'],
  'job.bmet': ['BMET নিবন্ধন | BMET registration', 'BMET নিবন্ধন', 'BMET registration'],
  'job.govtCost': ['সরকারি নির্ধারিত খরচ | Official cost', 'সরকারি নির্ধারিত খরচ', 'Official cost'],
  'job.applicationSteps': ['আবেদনের ধাপ | Application steps', 'আবেদনের ধাপ', 'Application steps'],
  'job.sourceNote': [
    'আমরা এই চাকরির আবেদন প্রক্রিয়া করি না। নিচের মূল সোর্সে গিয়ে নিজে আবেদন করুন।',
    'আমরা এই চাকরির আবেদন প্রক্রিয়া করি না। নিচের মূল সোর্সে গিয়ে নিজে আবেদন করুন।',
    'We do not process this application. Apply directly at the original source below.',
  ],

  // ---------------------------------------------------------- verification
  'verify.title': ['যাচাইয়ের স্তর | Verification level', 'যাচাইয়ের স্তর', 'Verification level'],
  'verify.levelA': ['স্তর A — প্রাথমিক সোর্স', 'স্তর A — প্রাথমিক সোর্স', 'Level A — Primary source'],
  'verify.levelB': ['স্তর B — সমর্থিত অনুমোদিত সোর্স', 'স্তর B — সমর্থিত অনুমোদিত সোর্স', 'Level B — Corroborated authorised source'],
  'verify.levelC': ['স্তর C — পর্যাপ্ত প্রমাণ নেই', 'স্তর C — পর্যাপ্ত প্রমাণ নেই', 'Level C — Insufficient evidence'],
  'verify.lastVerified': ['সর্বশেষ যাচাই | Last verified', 'সর্বশেষ যাচাই', 'Last verified'],
  'verify.reviewDue': ['পরবর্তী যাচাই | Review due', 'পরবর্তী যাচাই', 'Review due'],
  'verify.sources': ['সোর্স | Sources', 'সোর্স', 'Sources'],
  'verify.whatChecked': ['কী যাচাই করা হয়েছে | What was checked', 'কী যাচাই করা হয়েছে', 'What was checked'],
  'verify.disclaimer': [
    'যাচাই মানে নিশ্চয়তা নয়। আমরা শুধু পাওয়া তথ্য ও সোর্স যাচাই করি — চাকরি পাওয়া, ভিসা অনুমোদন বা নিয়োগকর্তার আচরণের গ্যারান্টি আমরা দিতে পারি না।',
    'যাচাই মানে নিশ্চয়তা নয়। আমরা শুধু পাওয়া তথ্য ও সোর্স যাচাই করি — চাকরি পাওয়া, ভিসা অনুমোদন বা নিয়োগকর্তার আচরণের গ্যারান্টি আমরা দিতে পারি না।',
    'Verification is not a guarantee. We check available information and sources only. We cannot guarantee selection, visa approval or employer conduct.',
  ],

  // -------------------------------------------------------------- homepage
  'home.heroTitle': ['বিদেশে চাকরি খুঁজুন সহজে', 'বিদেশে চাকরি খুঁজুন সহজে', 'Find overseas work, simply'],
  'home.heroSubtitle': [
    'বিদেশের বিভিন্ন দেশের চাকরির তথ্য, বেতন, যোগ্যতা, আবেদন পদ্ধতি ও যাচাইয়ের প্রমাণ এক জায়গায় দেখুন।',
    'বিদেশের বিভিন্ন দেশের চাকরির তথ্য, বেতন, যোগ্যতা, আবেদন পদ্ধতি ও যাচাইয়ের প্রমাণ এক জায়গায় দেখুন।',
    'Job details, salaries, requirements, application procedures and verification evidence from many countries, in one place.',
  ],
  'home.freeNotice': [
    'সম্পূর্ণ ফ্রি — ইউজারদের কাছ থেকে কোনো টাকা নেওয়া হয় না।',
    'সম্পূর্ণ ফ্রি — ইউজারদের কাছ থেকে কোনো টাকা নেওয়া হয় না।',
    'Completely free — we never charge job seekers.',
  ],
  'home.regionsTitle': ['অঞ্চল অনুযায়ী খুঁজুন | Browse by region', 'অঞ্চল অনুযায়ী খুঁজুন', 'Browse by region'],
  'home.howTitle': ['কীভাবে কাজ করে | How FIWFH works', 'কীভাবে কাজ করে', 'How FIWFH works'],
  'home.step1': ['চাকরি খুঁজুন | Find a job', 'চাকরি খুঁজুন', 'Find a job'],
  'home.step1Text': [
    'দেশ, পেশা বা বেতন দিয়ে সার্চ করুন।',
    'দেশ, পেশা বা বেতন দিয়ে সার্চ করুন।',
    'Search by country, occupation or salary.',
  ],
  'home.step2': ['প্রমাণ দেখুন | Check the evidence', 'প্রমাণ দেখুন', 'Check the evidence'],
  'home.step2Text': [
    'যাচাইয়ের স্তর ও সোর্সের লিংক দেখে নিশ্চিত হোন।',
    'যাচাইয়ের স্তর ও সোর্সের লিংক দেখে নিশ্চিত হোন।',
    'Review the verification level and the source links.',
  ],
  'home.step3': ['যোগ্যতা পড়ুন | Read the requirements', 'যোগ্যতা পড়ুন', 'Read the requirements'],
  'home.step3Text': [
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে দেখুন।',
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে দেখুন।',
    'Compare age, education, experience and language requirements.',
  ],
  'home.step4': ['মূল সোর্সে আবেদন করুন | Apply at the source', 'মূল সোর্সে আবেদন করুন', 'Apply at the source'],
  'home.step4Text': [
    'আমরা মধ্যস্থ নই — সরাসরি নিয়োগকর্তা বা সরকারি সোর্সে আবেদন করুন।',
    'আমরা মধ্যস্থ নই — সরাসরি নিয়োগকর্তা বা সরকারি সোর্সে আবেদন করুন।',
    'We are not an intermediary. Apply directly to the employer or official source.',
  ],
  'home.trustTitle': ['আমাদের নীতি | Our policy', 'আমাদের নীতি', 'Our policy'],
  'home.trust1': ['আমরা সম্পূর্ণ ফ্রি', 'আমরা সম্পূর্ণ ফ্রি', 'We are completely free'],
  'home.trust2': ['আমরা রিক্রুটমেন্ট করি না', 'আমরা রিক্রুটমেন্ট করি না', 'We do not recruit'],
  'home.trust3': ['আমরা ভিসার গ্যারান্টি দিই না', 'আমরা ভিসার গ্যারান্টি দিই না', 'We do not guarantee visas'],
  'home.trust4': ['আমরা মূল সোর্সে পাঠাই', 'আমরা মূল সোর্সে পাঠাই', 'We send you to the original source'],
  'home.scamTitle': ['প্রতারণা থেকে সাবধান | Beware of scams', 'প্রতারণা থেকে সাবধান', 'Beware of scams'],
  'home.scamText': [
    'কেউ চাকরি বা ভিসার জন্য অগ্রিম টাকা চাইলে সতর্ক হোন। BMET-এ এজেন্সির লাইসেন্স যাচাই করুন। পাসপোর্ট বা টাকা কারো হাতে দেবেন না।',
    'কেউ চাকরি বা ভিসার জন্য অগ্রিম টাকা চাইলে সতর্ক হোন। BMET-এ এজেন্সির লাইসেন্স যাচাই করুন। পাসপোর্ট বা টাকা কারো হাতে দেবেন না।',
    'Be careful if anyone asks for money in advance for a job or visa. Verify the agency licence with BMET. Never hand over your passport or cash.',
  ],
  'home.lastUpdate': ['সর্বশেষ আপডেট | Last updated', 'সর্বশেষ আপডেট', 'Last updated'],
  'home.viewAllJobs': ['সব চাকরি দেখুন | View all jobs', 'সব চাকরি দেখুন', 'View all jobs'],

  // ---------------------------------------------------------------- filters
  'filter.region': ['অঞ্চল | Region', 'অঞ্চল', 'Region'],
  'filter.country': ['দেশ | Country', 'দেশ', 'Country'],
  'filter.sector': ['পেশা | Sector', 'পেশা', 'Sector'],
  'filter.jobType': ['কাজের ধরন | Job type', 'কাজের ধরন', 'Job type'],
  'filter.minSalary': ['সর্বনিম্ন বেতন | Min salary', 'সর্বনিম্ন বেতন', 'Min salary'],
  'filter.maxSalary': ['সর্বোচ্চ বেতন | Max salary', 'সর্বোচ্চ বেতন', 'Max salary'],
  'filter.currency': ['মুদ্রা | Currency', 'মুদ্রা', 'Currency'],
  'filter.verification': ['যাচাইয়ের স্তর | Verification', 'যাচাইয়ের স্তর', 'Verification'],
  'filter.deadline': ['শেষ তারিখ | Closing date', 'শেষ তারিখ', 'Closing date'],
  'filter.any': ['সব | Any', 'সব', 'Any'],
  'filter.active': ['শুধু চালু চাকরি | Active only', 'শুধু চালু চাকরি', 'Active only'],

  // --------------------------------------------------------------- notices
  'notice.preview': [
    'এটি FIWFH-এর পরীক্ষামূলক সংস্করণ। আপনার মতামত আমাদের উন্নত করতে সাহায্য করবে।',
    'এটি FIWFH-এর পরীক্ষামূলক সংস্করণ। আপনার মতামত আমাদের উন্নত করতে সাহায্য করবে।',
    'This is a preview version of FIWFH. Your feedback will help us improve.',
  ],
  'notice.demo': [
    'ডেমো তথ্য — এটি কোনো আসল চাকরির বিজ্ঞপ্তি নয়।',
    'ডেমো তথ্য — এটি কোনো আসল চাকরির বিজ্ঞপ্তি নয়।',
    'Demo data — this is not a real job advertisement.',
  ],
  'notice.expired': [
    'এই চাকরির আবেদনের সময়সীমা শেষ হয়েছে।',
    'এই চাকরির আবেদনের সময়সীমা শেষ হয়েছে।',
    'The application deadline for this job has passed.',
  ],
  'notice.reviewNeeded': [
    'এই চাকরির তথ্য পুরোনো হতে পারে — পুনরায় যাচাই বাকি।',
    'এই চাকরির তথ্য পুরোনো হতে পারে — পুনরায় যাচাই বাকি।',
    'This listing may be out of date — re-verification is pending.',
  ],
  'notice.emptySection': [
    'এই অংশে এখনো কোনো যাচাইকৃত তথ্য প্রকাশ করা হয়নি।',
    'এই অংশে এখনো কোনো যাচাইকৃত তথ্য প্রকাশ করা হয়নি।',
    'No verified information has been published in this section yet.',
  ],

  // ------------------------------------------------------------- job types
  'jobType.full-time': ['পূর্ণকালীন | Full time', 'পূর্ণকালীন', 'Full time'],
  'jobType.contract': ['চুক্তিভিত্তিক | Contract', 'চুক্তিভিত্তিক', 'Contract'],
  'jobType.seasonal': ['মৌসুমি | Seasonal', 'মৌসুমি', 'Seasonal'],
  'jobType.part-time': ['খণ্ডকালীন | Part time', 'খণ্ডকালীন', 'Part time'],

  // --------------------------------------------------------------- guides
  'guide.checked': ['যাচাই', 'যাচাই', 'Checked'],
  'guide.updated': ['আপডেট', 'আপডেট', 'Updated'],
  'guide.bnOnlyTitle': [
    'এই গাইডটি এখন বাংলায় | This guide is in Bengali for now',
    'এই গাইডটি এখন শুধু বাংলায়',
    'This guide is written in Bengali for now',
  ],
  'guide.bnOnlyBody': [
    'গাইডের মূল লেখাটি বাংলায় লেখা। ইংরেজি সংস্করণ পরে যোগ করা হবে। | The article below is in Bengali. An English version will follow.',
    'গাইডের মূল লেখাটি বাংলায় লেখা। ইংরেজি সংস্করণ পরে যোগ করা হবে।',
    'The article below is in Bengali. An English version will follow.',
  ],
  'guide.readInBn': [
    'বাংলা পেজে দেখুন | Open the Bengali page',
    'বাংলা পেজে দেখুন',
    'Open the Bengali page',
  ],

  // --------------------------------------------------------------- footer
  'footer.quickLinks': ['দ্রুত লিংক | Quick links', 'দ্রুত লিংক', 'Quick links'],
  'footer.policies': ['নীতি | Policies', 'নীতি', 'Policies'],
  'footer.contact': ['যোগাযোগ | Contact', 'যোগাযোগ', 'Contact'],
  'footer.rights': ['সব তথ্য সাধারণ মানুষের জন্য। | Information for everyone.', 'সব তথ্য সাধারণ মানুষের জন্য।', 'Information for everyone.'],
  'footer.disclaimerShort': [
    'FIWFH কোনো রিক্রুটমেন্ট এজেন্সি নয় এবং ইউজারদের কাছ থেকে কোনো টাকা নেয় না।',
    'FIWFH কোনো রিক্রুটমেন্ট এজেন্সি নয় এবং ইউজারদের কাছ থেকে কোনো টাকা নেয় না।',
    'FIWFH is not a recruitment agency and never charges job seekers.',
  ],
} satisfies Record<string, [string, string, string]>;

export type UIKey = keyof typeof D;

export function t(lang: Lang, key: UIKey): string {
  const entry = D[key];
  if (!entry) return String(key);
  return lang === 'mixed' ? entry[0] : lang === 'bn' ? entry[1] : entry[2];
}

/** Bilingual helper used where a label needs both languages at once. */
export function tb(key: UIKey): { bn: string; en: string } {
  const entry = D[key];
  return { bn: entry[1], en: entry[2] };
}

export const UI_KEYS = Object.keys(D) as UIKey[];

/**
 * Job type labels. Kept next to the strings so a new job type only has to be
 * added in one place (`JOB_TYPE_KEYS`) and nowhere else.
 */
const JOB_TYPE_KEYS = {
  'full-time': 'jobType.full-time',
  contract: 'jobType.contract',
  seasonal: 'jobType.seasonal',
  'part-time': 'jobType.part-time',
} as const satisfies Record<string, UIKey>;

export type JobType = keyof typeof JOB_TYPE_KEYS;

/** Fallback is the raw id, never a guessed label. */
export function jobTypeLabel(lang: Lang, id: string): string {
  const key = (JOB_TYPE_KEYS as Record<string, UIKey | undefined>)[id];
  return key ? t(lang, key) : id;
}
