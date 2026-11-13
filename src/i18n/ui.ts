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
  'nav.regions': ['অঞ্চল | Regions', 'অঞ্চল', 'Regions'],
  'nav.sectors': ['পেশা | Sectors', 'পেশা', 'Sectors'],
  'nav.guides': ['গাইড | Guides', 'গাইড', 'Guides'],
  'nav.verified': ['যাচাই | Verification', 'যাচাই নীতি', 'Verification'],
  'nav.help': ['সাহায্য | Help', 'সাহায্য', 'Help'],
  'nav.contact': ['যোগাযোগ | Contact', 'যোগাযোগ', 'Contact'],
  'nav.report': ['রিপোর্ট | Report', 'রিপোর্ট', 'Report'],
  'nav.about': ['পরিচিতি | About', 'পরিচিতি', 'About'],
  'nav.resources': ['রিসোর্স | Resources', 'রিসোর্স', 'Resources'],
  'nav.menu': ['মেনু | Menu', 'মেনু', 'Menu'],
  'nav.close': ['বন্ধ করুন | Close', 'বন্ধ করুন', 'Close'],
  'nav.more': ['আরও | More', 'আরও', 'More'],
  'nav.community': ['কমিউনিটি | Community', 'কমিউনিটি', 'Community'],
  'nav.profile': ['আমার প্রোফাইল | My profile', 'আমার প্রোফাইল', 'My profile'],
  'nav.search': ['খুঁজুন | Search', 'খুঁজুন', 'Search'],
  'nav.openSearch': ['চাকরি খুঁজুন | Search jobs', 'চাকরি খুঁজুন', 'Search jobs'],

  // --------------------------------------------------------------- common
  'common.search': ['খুঁজুন | Search', 'খুঁজুন', 'Search'],
  'common.searchPlaceholder': [
    'পেশা, দেশ বা কোম্পানি…',
    'পেশা, দেশ বা কোম্পানি…',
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
  'job.eligibility': ['কে আবেদন করতে পারবেন | Who can apply', 'কে আবেদন করতে পারবেন', 'Who can apply'],
  'job.qualification': ['শিক্ষাগত স্তর | Qualification level', 'শিক্ষাগত স্তর', 'Qualification level'],
  'job.evidence': ['সোর্সের ভাষ্য | Source wording', 'সোর্সের ভাষ্য', 'Source wording'],
  'eligibility.explicitly-open': ['সব দেশের প্রার্থী আবেদন করতে পারবেন', 'সব দেশের প্রার্থী আবেদন করতে পারবেন', 'Open to applicants from any country'],
  'eligibility.unclear': ['বিজ্ঞপ্তিতে স্পষ্ট নয়', 'বিজ্ঞপ্তিতে স্পষ্ট নয়', 'Not stated in the advertisement'],
  'eligibility.restricted': ['শুধু নির্দিষ্ট গ্রুপের জন্য', 'শুধু নির্দিষ্ট গ্রুপের জন্য', 'Restricted to a specific group'],
  'qualification.none': ['কোনো ডিগ্রি বা সার্টিফিকেট লাগে না', 'কোনো ডিগ্রি বা সার্টিফিকেট লাগে না', 'No degree or certificate required'],
  'qualification.secondary': ['মাধ্যমিক (হাই স্কুল)', 'মাধ্যমিক (হাই স্কুল)', 'Secondary (high school)'],
  'qualification.vocational': ['ভোকেশনাল / কলেজ ডিপ্লোমা', 'ভোকেশনাল / কলেজ ডিপ্লোমা', 'Vocational or college diploma'],
  'qualification.degree': ['বিশ্ববিদ্যালয় ডিগ্রি', 'বিশ্ববিদ্যালয় ডিগ্রি', 'University degree'],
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
    'দেশ, পেশা, বেতন বা ভাষা দিয়ে সার্চ করুন।',
    'দেশ, পেশা, বেতন বা ভাষা দিয়ে সার্চ করুন।',
    'Search by country, occupation, salary or language.',
  ],
  'home.step2': ['যোগ্যতা পড়ুন | Read the requirements', 'যোগ্যতা পড়ুন', 'Read the requirements'],
  'home.step2Text': [
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে দেখুন।',
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে দেখুন।',
    'Compare age, education, experience and language requirements.',
  ],
  'home.step3': [
    'নিয়োগকর্তা ও সোর্স যাচাই করুন | Verify the employer and source',
    'নিয়োগকর্তা ও সোর্স যাচাই করুন',
    'Verify the employer and source',
  ],
  'home.step3Text': [
    'যাচাইয়ের স্তর, নিয়োগকর্তার নাম ও প্রতিটি সোর্সের লিংক দেখুন।',
    'যাচাইয়ের স্তর, নিয়োগকর্তার নাম ও প্রতিটি সোর্সের লিংক দেখুন।',
    'Check the verification level, the employer name and every source link.',
  ],
  'home.step4': ['কাগজপত্র প্রস্তুত করুন | Prepare your documents', 'কাগজপত্র প্রস্তুত করুন', 'Prepare your documents'],
  'home.step4Text': [
    'পাসপোর্ট, সনদ, সিভি ও নিয়োগকর্তার চাওয়া লাইসেন্স ঠিক করুন।',
    'পাসপোর্ট, সনদ, সিভি ও নিয়োগকর্তার চাওয়া লাইসেন্স ঠিক করুন।',
    'Get your passport, certificates, CV and any licence the employer asks for ready.',
  ],
  'home.step5': ['মূল সোর্সে আবেদন করুন | Apply at the original source', 'মূল সোর্সে আবেদন করুন', 'Apply at the original source'],
  'home.step5Text': [
    'সরাসরি নিয়োগকর্তা বা সরকারি পোর্টালে আবেদন করুন। FIWFH কোনো আবেদন বা ফি নেয় না।',
    'সরাসরি নিয়োগকর্তা বা সরকারি পোর্টালে আবেদন করুন। FIWFH কোনো আবেদন বা ফি নেয় না।',
    'Apply directly to the employer or official portal. FIWFH takes no application and no fee.',
  ],
  'home.step6': [
    'সরকারি ভিসা প্রক্রিয়া অনুসরণ করুন | Follow the official visa process',
    'সরকারি ভিসা প্রক্রিয়া অনুসরণ করুন',
    'Follow the official visa process',
  ],
  'home.step6Text': [
    'ওয়ার্ক পারমিট ও ভিসার ধাপ সরকারি কর্তৃপক্ষের মাধ্যমে — এই সাইটের মাধ্যমে নয়।',
    'ওয়ার্ক পারমিট ও ভিসার ধাপ সরকারি কর্তৃপক্ষের মাধ্যমে — এই সাইটের মাধ্যমে নয়।',
    'Work permit and visa steps go through the government authority — never through this site.',
  ],
  'home.howNote': [
    'FIWFH একটি স্বতন্ত্র তথ্য প্ল্যাটফর্ম, কোনো রিক্রুটমেন্ট এজেন্সি নয়।',
    'FIWFH একটি স্বতন্ত্র তথ্য প্ল্যাটফর্ম, কোনো রিক্রুটমেন্ট এজেন্সি নয়।',
    'FIWFH is an independent information platform, not a recruitment agency.',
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

  // ------------------------------------------- homepage (corporate redesign)
  'home.heroTitleLong': [
    'বিদেশের চাকরি খুঁজুন, প্রমাণসহ দেখুন | Jobs abroad, with evidence',
    'বিদেশের চাকরি খুঁজুন, প্রমাণসহ দেখুন',
    'Find jobs abroad, with the evidence',
  ],
  'home.exploreGuides': ['গাইড দেখুন | Explore guides', 'গাইড দেখুন', 'Explore guides'],
  'home.quickTitle': ['কোথা থেকে শুরু করবেন? | Where would you like to start?', 'কোথা থেকে শুরু করবেন?', 'Where would you like to start?'],
  'home.quickSub': [
    'এক ক্লিকে আপনার প্রয়োজনীয় অংশে যান। | Jump straight to the part you need.',
    'এক ক্লিকে আপনার প্রয়োজনীয় অংশে যান।',
    'Jump straight to the part you need.',
  ],
  'home.quickJobs': ['চাকরি দেখুন | Browse jobs', 'চাকরি দেখুন', 'Browse jobs'],
  'home.quickJobsText': ['দেশ, পেশা ও বেতন অনুযায়ী ফিল্টার করুন।', 'দেশ, পেশা ও বেতন অনুযায়ী ফিল্টার করুন।', 'Filter by country, occupation and salary.'],
  'home.quickCountries': ['দেশ দেখুন | Explore countries', 'দেশ দেখুন', 'Explore countries'],
  /* `{n}` is replaced with COUNTRIES.length at the call site, so the sentence
     can never drift from the registry again. */
  'home.quickCountriesText': ['{n}টি গন্তব্য দেশ ও তাদের কাজের ভাষা।', '{n}টি গন্তব্য দেশ ও তাদের কাজের ভাষা।', '{n} destination countries and their working languages.'],
  'home.quickGuides': ['ক্যারিয়ার গাইড | Career guides', 'ক্যারিয়ার গাইড', 'Career guides'],
  'home.quickGuidesText': ['খরচ, কাগজপত্র ও প্রক্রিয়া ধাপে ধাপে।', 'খরচ, কাগজপত্র ও প্রক্রিয়া ধাপে ধাপে।', 'Costs, documents and procedures, step by step.'],
  'home.quickVisa': ['ভিসা ও অভিবাসন | Visa and immigration', 'ভিসা ও অভিবাসন', 'Visa and immigration'],
  'home.quickVisaText': ['ভিসার ধরন ও অনুমোদিত পথগুলো বুঝে নিন।', 'ভিসার ধরন ও অনুমোদিত পথগুলো বুঝে নিন।', 'Understand visa types and lawful pathways.'],
  'home.quickScams': ['প্রতারণা চিনুন | Avoid recruitment scams', 'প্রতারণা চিনুন', 'Avoid recruitment scams'],
  'home.quickScamsText': ['টাকা চাওয়া ও ভুয়া এজেন্সির লক্ষণ জানুন।', 'টাকা চাওয়া ও ভুয়া এজেন্সির লক্ষণ জানুন।', 'Know the signs of fee demands and fake agencies.'],
  'home.quickVerify': ['যাচাই করুন | Check a listing', 'যাচাই করুন', 'Check a listing'],
  'home.quickVerifyText': [
    'কোনো বিজ্ঞপ্তি কতটা যাচাই করা, দেখে নিন। | See how a listing is checked before you trust it.',
    'কোনো বিজ্ঞপ্তি কতটা যাচাই করা, দেখে নিন।',
    'See how a listing is checked before you trust it.',
  ],
  'home.destTitle': ['জনপ্রিয় গন্তব্য | Popular destinations', 'জনপ্রিয় গন্তব্য', 'Popular destinations'],
  'home.destSub': [
    'যেসব দেশে বাংলাদেশি কর্মীরা সবচেয়ে বেশি যান। | Where Bangladeshi workers most often go.',
    'যেসব দেশে বাংলাদেশি কর্মীরা সবচেয়ে বেশি যান।',
    'Where Bangladeshi workers most often go.',
  ],
  'home.destAll': ['সব দেশ | All countries', 'সব দেশ', 'All countries'],
  'home.destOpen': ['দেশের পাতা | Country page', 'দেশের পাতা', 'Country page'],
  'home.categoriesTitle': ['জনপ্রিয় কাজের ধরন | Popular job categories', 'জনপ্রিয় কাজের ধরন', 'Popular job categories'],
  'home.categoriesSub': [
    'পেশা বেছে নিন, তারপর দেখুন কোন দেশে সুযোগ আছে। | Pick an occupation, then see where the opportunities are.',
    'পেশা বেছে নিন, তারপর দেখুন কোন দেশে সুযোগ আছে।',
    'Pick an occupation, then see where the opportunities are.',
  ],
  /* The homepage band counts demo records, so it must not claim they are
     published vacancies. The number stays (it is the real record count); only
     the label is honest about what it counts. */
  'home.statsJobs': ['ডেমো চাকরির তালিকা', 'ডেমো চাকরির তালিকা', 'Demo job listings'],
  'home.statsLabel': ['সংখ্যায় FIWFH | FIWFH in numbers', 'সংখ্যায় FIWFH', 'FIWFH in numbers'],
  'home.statsCountries': ['গন্তব্য দেশ', 'গন্তব্য দেশ', 'Destination countries'],
  'home.statsGuides': ['গাইড', 'গাইড', 'Guides'],
  'home.statsSectors': ['কাজের ধরন', 'কাজের ধরন', 'Job categories'],

  // ----------------------------------------------------------- jobs filters
  'jobs.activeFilters': ['চালু ফিল্টার | Active filters', 'চালু ফিল্টার', 'Active filters'],
  'jobs.clearAll': ['সব ফিল্টার মুছুন | Clear all filters', 'সব ফিল্টার মুছুন', 'Clear all filters'],
  'jobs.removeFilter': ['এই ফিল্টার সরান | Remove this filter', 'এই ফিল্টার সরান', 'Remove this filter'],
  'jobs.filterTitle': ['চাকরি খুঁজুন | Find a job', 'চাকরি খুঁজুন', 'Find a job'],
  'jobs.filterSub': [
    'দেশ, পেশা, ভাষা বা বেতন দিয়ে তালিকা ছোট করুন।',
    'দেশ, পেশা, ভাষা বা বেতন দিয়ে তালিকা ছোট করুন।',
    'Narrow the list by country, occupation, language or salary.',
  ],

  // ------------------------------------------------ homepage (redesign v2)
  'home.searchTitle': ['কী খুঁজছেন? | What are you looking for?', 'কী খুঁজছেন?', 'What are you looking for?'],
  /* Short form for the hero field label: the long question wraps onto three
     lines and pushes the whole search row out of alignment. */
  'home.searchLabel': ['কী খুঁজছেন? | Keyword', 'কী খুঁজছেন?', 'Keyword'],
  'home.searchHint': ['দ্রুত খোঁজ | Quick searches', 'দ্রুত খোঁজ', 'Quick searches'],
  'home.factFree': ['কোনো ফি নেই', 'কোনো ফি নেই', 'No fees, ever'],
  'home.factVerified': ['সোর্স যাচাই করা', 'সোর্স যাচাই করা', 'Sources checked'],
  'home.factSource': ['মূল সোর্সের লিংক', 'মূল সোর্সের লিংক', 'Original source links'],
  'home.photoCaption': [
    'চিত্র: AI-নির্মিত প্রতীকী ছবি — নির্দিষ্ট কোনো ব্যক্তি বা নিয়োগকর্তা নয়। | AI-generated illustration — not a specific person or employer.',
    'চিত্র: AI-নির্মিত প্রতীকী ছবি — নির্দিষ্ট কোনো ব্যক্তি বা নিয়োগকর্তা নয়।',
    'Illustration: AI-generated — not a specific person or employer.',
  ],
  'home.regionLink': ['সুযোগ দেখুন | View opportunities', 'সুযোগ দেখুন', 'View opportunities'],
  'home.sectorsTitle': ['জনপ্রিয় পেশা | Popular job sectors', 'জনপ্রিয় পেশা', 'Popular job sectors'],
  'home.sectorsSub': [
    'পেশা অনুযায়ী দেখুন কোন দেশে কী ধরনের কাজ বেশি পাওয়া যায়। | See which kinds of work are most common in each destination.',
    'পেশা অনুযায়ী দেখুন কোন দেশে কী ধরনের কাজ বেশি পাওয়া যায়।',
    'See which kinds of work are most common in each destination.',
  ],
  'home.sectorsAll': ['সব পেশা | All sectors', 'সব পেশা', 'All sectors'],
  'home.latestSub': [
    'নতুন ও সম্প্রতি যাচাই করা বিজ্ঞপ্তি আগে দেখানো হচ্ছে। | Newest and most recently checked listings first.',
    'নতুন ও সম্প্রতি যাচাই করা বিজ্ঞপ্তি আগে দেখানো হচ্ছে।',
    'Newest and most recently checked listings first.',
  ],
  'home.howSub': [
    'আমরা চাকরি দিই না — তথ্য খুঁজে পাওয়া, যাচাই করা ও সরাসরি আবেদন করা সহজ করি।',
    'আমরা চাকরি দিই না — তথ্য খুঁজে পাওয়া, যাচাই করা ও সরাসরি আবেদন করা সহজ করি।',
    'We do not place workers. We make it easier to find, check and apply directly.',
  ],
  'home.trustSub': [
    'এই চারটি নীতি আমাদের প্রতিটি পেজে প্রযোজ্য।',
    'এই চারটি নীতি আমাদের প্রতিটি পেজে প্রযোজ্য।',
    'These four rules apply on every page of this site.',
  ],
  'home.guidesTitle': ['মাইগ্রেশন গাইড | Migration guides', 'মাইগ্রেশন গাইড', 'Migration guides'],
  'home.guidesSub': [
    'আবেদনের আগে পড়ে নিন — এজেন্সি যাচাই, খরচ, কাগজপত্র ও প্রতারণা চেনার উপায়।',
    'আবেদনের আগে পড়ে নিন — এজেন্সি যাচাই, খরচ, কাগজপত্র ও প্রতারণা চেনার উপায়।',
    'Read before you apply — agency checks, official costs, documents and scam warning signs.',
  ],
  'home.guidesAll': ['সব গাইড | All guides', 'সব গাইড', 'All guides'],
  'home.ctaTitle': [
    'আজই শুরু করুন — সম্পূর্ণ ফ্রি | Start today, completely free',
    'আজই শুরু করুন — সম্পূর্ণ ফ্রি',
    'Start today, completely free',
  ],
  'home.ctaText': [
    'চাকরি দেখুন, যাচাইয়ের নিয়ম বুঝে নিন, আর প্রতারণা এড়াতে গাইড পড়ুন। কোনো নিবন্ধন বা অ্যাকাউন্ট লাগবে না।',
    'চাকরি দেখুন, যাচাইয়ের নিয়ম বুঝে নিন, আর প্রতারণা এড়াতে গাইড পড়ুন। কোনো নিবন্ধন বা অ্যাকাউন্ট লাগবে না।',
    'Browse the jobs, understand how verification works, and read the safety guides. No sign-up and no account needed.',
  ],
  'home.ctaBrowse': ['চাকরি দেখুন | Browse jobs', 'চাকরি দেখুন', 'Browse jobs'],
  'home.ctaGuides': ['গাইড পড়ুন | Read the guides', 'গাইড পড়ুন', 'Read the guides'],
  'home.ctaVerification': ['যাচাই নীতি | Verification policy', 'যাচাই নীতি', 'Verification policy'],

  // ---------------------------------------------------- shared page chrome
  'page.jobsInSection': ['এই অংশে চাকরি | Jobs in this section', 'এই অংশে চাকরি', 'Jobs in this section'],
  'page.countriesTitle': ['দেশসমূহ | Countries', 'দেশসমূহ', 'Countries'],
  'page.sectorsHere': ['এই দেশে যেসব পেশা আছে | Sectors in this country', 'এই দেশে যেসব পেশা আছে', 'Sectors in this country'],
  'page.languagesHere': [
    'কাজে যে ভাষা লাগে | Languages for work',
    'কাজে যে ভাষা লাগে',
    'Languages for work',
  ],
  'page.officialSources': ['সরকারি সোর্স | Official sources', 'সরকারি সোর্স', 'Official sources'],
  'page.relatedGuides': ['সম্পর্কিত গাইড | Related guides', 'সম্পর্কিত গাইড', 'Related guides'],
  'page.countryCode': ['দেশ কোড | Country code', 'দেশ কোড', 'Country code'],
  'page.coveredCountries': ['আমরা যেসব দেশ কভার করি | Countries covered', 'আমরা যেসব দেশ কভার করি', 'Countries covered'],
  'page.countriesInRegion': [
    'এই অঞ্চলের দেশগুলো | Countries in this region',
    'এই অঞ্চলের দেশগুলো',
    'Countries in this region',
  ],
  'page.guidesIntro': [
    'আবেদনের আগে পড়ে নিন। এজেন্সি যাচাই, কাগজপত্র ও প্রতারণা চেনার বিষয়গুলো এখানে সহজ ভাষায় লেখা।',
    'আবেদনের আগে পড়ে নিন। এজেন্সি যাচাই, কাগজপত্র ও প্রতারণা চেনার বিষয়গুলো এখানে সহজ ভাষায় লেখা।',
    'Read before you apply. These guides explain how to check an agency, what documents you need and how to spot a scam.',
  ],
  'page.countriesIntro': [
    'আমরা এখন যেসব দেশ কভার করি। নতুন যাচাইকৃত চাকরি যোগ হলে নতুন দেশও যুক্ত হবে।',
    'আমরা এখন যেসব দেশ কভার করি। নতুন যাচাইকৃত চাকরি যোগ হলে নতুন দেশও যুক্ত হবে।',
    'Every country we currently cover. More countries are added as verified listings appear.',
  ],
  'page.regionsIntro': [
    'একটি অঞ্চল বেছে নিন — কোন দেশগুলো আছে এবং এখন কী কী চাকরি প্রকাশিত আছে দেখুন।',
    'একটি অঞ্চল বেছে নিন — কোন দেশগুলো আছে এবং এখন কী কী চাকরি প্রকাশিত আছে দেখুন।',
    'Choose a region to see the countries we cover and the jobs currently published.',
  ],
  'page.sectorsIntro': [
    'পেশা অনুযায়ী দেখুন। সংখ্যাগুলো এখন প্রকাশিত চাকরির হিসাব।',
    'পেশা অনুযায়ী দেখুন। সংখ্যাগুলো এখন প্রকাশিত চাকরির হিসাব।',
    'Browse by occupation. Counts come from the jobs currently published.',
  ],
  'page.jobsIntro': [
    'দেশ, পেশা, বেতন ও শেষ তারিখ দিয়ে ফিল্টার করুন। প্রতিটি চাকরির সাথে যাচাইয়ের স্তর ও মূল সোর্সের লিংক আছে।',
    'দেশ, পেশা, বেতন ও শেষ তারিখ দিয়ে ফিল্টার করুন। প্রতিটি চাকরির সাথে যাচাইয়ের স্তর ও মূল সোর্সের লিংক আছে।',
    'Filter by country, sector, salary and closing date. Every listing shows its verification level and the original source.',
  ],
  'page.notFoundTitle': ['পেজটি পাওয়া যায়নি | Page not found', 'পেজটি পাওয়া যায়নি', 'Page not found'],
  'page.notFoundBody': [
    'আপনি যে পেজটি খুঁজছেন সেটি নেই বা সরিয়ে ফেলা হয়েছে।',
    'আপনি যে পেজটি খুঁজছেন সেটি নেই বা সরিয়ে ফেলা হয়েছে।',
    'The page you are looking for does not exist or has been moved.',
  ],
  'page.tryInstead': ['অথবা এখান থেকে শুরু করুন | Or start here', 'অথবা এখান থেকে শুরু করুন', 'Or start here'],
  'page.breadcrumbHome': ['হোম | Home', 'হোম', 'Home'],

  // ------------------------------------------------------------ job detail
  'job.demoEmployer': ['নমুনা নিয়োগকর্তা (ডেমো)', 'নমুনা নিয়োগকর্তা (ডেমো)', 'Sample employer (demo)'],
  'job.demoBanner': [
    'এটি একটি ডেমো রেকর্ড — আসল চাকরির বিজ্ঞপ্তি নয়। কোনো আবেদন লিংক নেই এবং যাচাইয়ের স্তর দেখানো হয়েছে শুধু পরীক্ষার জন্য।',
    'এটি একটি ডেমো রেকর্ড — আসল চাকরির বিজ্ঞপ্তি নয়। কোনো আবেদন লিংক নেই এবং যাচাইয়ের স্তর দেখানো হয়েছে শুধু পরীক্ষার জন্য।',
    'This is a demo record, not a real vacancy. There is no application link and the verification level is shown for testing only.',
  ],
  'job.detailsTitle': ['চাকরির বিবরণ | Job details', 'চাকরির বিবরণ', 'Job details'],
  'job.note': ['নোট | Note', 'নোট', 'Note'],
  'job.opensAt': ['খুলবে | Opens', 'খুলবে', 'Opens'],
  'job.noLink': ['যাচাইকৃত আবেদন লিংক নেই | No verified application link', 'যাচাইকৃত আবেদন লিংক নেই', 'No verified application link'],
  'job.demoNoLink': ['ডেমো রেকর্ড — আবেদন লিংক নেই | Demo record — no application link', 'ডেমো রেকর্ড — আবেদন লিংক নেই', 'Demo record — no application link'],
  'job.noFee': [
    'এই তথ্যের জন্য আমরা কোনো টাকা নিই না। | We never charge you for this information.',
    'এই তথ্যের জন্য আমরা কোনো টাকা নিই না।',
    'We never charge you for this information.',
  ],
  'job.applyStep1': [
    'নিচের মূল সোর্সে গিয়ে দেখুন চাকরিটি এখনো চালু আছে কি না।',
    'নিচের মূল সোর্সে গিয়ে দেখুন চাকরিটি এখনো চালু আছে কি না।',
    'Open the original source below and confirm the vacancy is still open.',
  ],
  'job.applyStep2': [
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে নিন।',
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে নিন।',
    'Check the age, education, experience and language requirements.',
  ],
  'job.applyStep3': [
    'উপরে তালিকাভুক্ত কাগজপত্র তৈরি করুন।',
    'উপরে তালিকাভুক্ত কাগজপত্র তৈরি করুন।',
    'Prepare the documents listed above.',
  ],
  'job.applyStep4': [
    'শুধু অফিসিয়াল ঠিকানায় আবেদন করুন। কোনো ব্যক্তিকে হাতে টাকা দেবেন না।',
    'শুধু অফিসিয়াল ঠিকানায় আবেদন করুন। কোনো ব্যক্তিকে হাতে টাকা দেবেন না।',
    'Apply only at the official destination. Never pay an individual in cash.',
  ],
  'job.copyPrompt': ['লিংক কপি করুন | Copy link', 'লিংক কপি করুন', 'Copy link'],

  // ---------------------------------------------------------------- filters
  'filter.region': ['অঞ্চল | Region', 'অঞ্চল', 'Region'],
  'filter.country': ['দেশ | Country', 'দেশ', 'Country'],
  'filter.sector': ['পেশা | Sector', 'পেশা', 'Sector'],
  'filter.jobType': ['কাজের ধরন | Job type', 'কাজের ধরন', 'Job type'],
  'filter.minSalary': ['সর্বনিম্ন বেতন | Min salary', 'সর্বনিম্ন বেতন', 'Min salary'],
  'filter.maxSalary': ['সর্বোচ্চ বেতন | Max salary', 'সর্বোচ্চ বেতন', 'Max salary'],
  'filter.currency': ['মুদ্রা | Currency', 'মুদ্রা', 'Currency'],
  'filter.verification': ['যাচাইয়ের স্তর | Verification', 'যাচাইয়ের স্তর', 'Verification'],
  'filter.qualification': ['শিক্ষাগত স্তর | Qualification', 'শিক্ষাগত স্তর', 'Qualification'],
  'filter.verifiedOnly': ['শুধু যাচাইকৃত | Verified only', 'শুধু যাচাইকৃত', 'Verified only'],
  'filter.verifiedOnlyAll': ['সব তালিকা | All listings', 'সব তালিকা', 'All listings'],
  'filter.verifiedOnlyYes': ['শুধু যাচাইকৃত (ডেমো বাদে) | Verified only (no demos)', 'শুধু যাচাইকৃত (ডেমো বাদে)', 'Verified only (no demos)'],
  'filter.anyQualification': ['যেকোনো স্তর | Any level', 'যেকোনো স্তর', 'Any level'],
  'filter.deadline': ['শেষ তারিখ | Closing date', 'শেষ তারিখ', 'Closing date'],
  'filter.any': ['সব | Any', 'সব', 'Any'],
  /* The hero search is narrow, so its "all" option drops the second language
     instead of truncating to "সব | Ar" in a 150px select. */
  'filter.anyShort': ['সব', 'সব', 'Any'],
  'filter.active': ['শুধু চালু চাকরি | Active only', 'শুধু চালু চাকরি', 'Active only'],
  'filter.language': ['ভাষা | Language', 'ভাষা', 'Language'],
  'jobs.clearLanguage': [
    'ভাষা ফিল্টার মুছুন | Clear the language filter',
    'ভাষা ফিল্টার মুছুন',
    'Clear the language filter',
  ],

  // -------------------------------------------------------------- languages
  'language.required': ['ভাষার শর্ত | Language requirement', 'ভাষার শর্ত', 'Language requirement'],
  'language.noneRequired': [
    'এই চাকরিতে নির্দিষ্ট কোনো ভাষার শর্ত নেই। | No specific language is required for this job.',
    'এই চাকরিতে নির্দিষ্ট কোনো ভাষার শর্ত নেই।',
    'No specific language is required for this job.',
  ],
  'language.level.none': ['প্রয়োজন নেই | Not required', 'প্রয়োজন নেই', 'Not required'],
  'language.level.basic': ['প্রাথমিক | Basic', 'প্রাথমিক', 'Basic'],
  'language.level.conversational': ['মাঝারি | Conversational', 'মাঝারি', 'Conversational'],
  'language.level.fluent': ['সাবলীল | Fluent', 'সাবলীল', 'Fluent'],
  'language.level.native': ['মাতৃভাষার মতো | Native', 'মাতৃভাষার মতো', 'Native'],
  'language.level.certified': ['সার্টিফিকেটসহ | Certified', 'সার্টিফিকেটসহ', 'Certified'],
  'language.filterHint': [
    'যে ভাষায় কাজ করতে হবে সেই ভাষা বেছে নিন। | Pick the language the job requires.',
    'যে ভাষায় কাজ করতে হবে সেই ভাষা বেছে নিন।',
    'Pick the language the job requires.',
  ],
  'home.languagesTitle': ['জনপ্রিয় ভাষা | Popular languages', 'জনপ্রিয় ভাষা', 'Popular languages'],
  'home.languagesLede': [
    'বিদেশের কাজে কোন ভাষা কতটা দরকার, সেটা এখন এক জায়গায় দেখা যায়। ভাষা বেছে নিলে শুধু সেই শর্তের চাকরিগুলো দেখাবে।',
    'বিদেশের কাজে কোন ভাষা কতটা দরকার, সেটা এখন এক জায়গায় দেখা যায়। ভাষা বেছে নিলে শুধু সেই শর্তের চাকরিগুলো দেখাবে।',
    'See at a glance which languages overseas jobs ask for. Pick one to see only the jobs that require it.',
  ],

  // -------------------------------------------------------- language drawer
  'drawer.languageTitle': ['ভাষা বেছে নিন | Choose a language', 'ভাষা বেছে নিন', 'Choose a language'],
  'drawer.searchLanguages': [
    'ভাষা খুঁজুন… | Search languages…',
    'ভাষা খুঁজুন…',
    'Search languages…',
  ],
  'drawer.anyLanguage': ['সব ভাষা | Any language', 'সব ভাষা', 'Any language'],
  'drawer.allJobs': ['সব চাকরি | Every job', 'সব চাকরি', 'Every job'],
  'drawer.noMatch': [
    'এই নামে কোনো ভাষা পাওয়া যায়নি। | No language matches that name.',
    'এই নামে কোনো ভাষা পাওয়া যায়নি।',
    'No language matches that name.',
  ],
  'drawer.close': ['ভাষার তালিকা বন্ধ করুন | Close the language list', 'ভাষার তালিকা বন্ধ করুন', 'Close the language list'],

  // -------------------------------------------------------------- languages
  // One drawer, two jobs: the site's three interface modes and every job
  // language in the registry. A reader who opens an English page still has to recognise
  // "বাংলা", so language names stay in their own script and are marked
  // `data-native-name`; only these labels and descriptions are translated.
  'langMenu.title': ['ভাষা | Language', 'ভাষা', 'Language'],
  'langMenu.hint': [
    'সাইটের ভাষা বদলান, অথবা চাকরির ভাষা বেছে নিন। | Change the site language, or pick the language a job requires.',
    'সাইটের ভাষা বদলান, অথবা চাকরির ভাষা বেছে নিন।',
    'Change the site language, or pick the language a job requires.',
  ],
  'langMenu.button': ['ভাষা | Language', 'ভাষা', 'Language'],
  'langMenu.open': [
    'ভাষা মেনু খুলুন | Open the language menu',
    'ভাষা মেনু খুলুন',
    'Open the language menu',
  ],
  'langMenu.close': [
    'ভাষার তালিকা বন্ধ করুন | Close the language list',
    'ভাষার তালিকা বন্ধ করুন',
    'Close the language list',
  ],
  'langMenu.siteLanguage': ['সাইটের ভাষা | Site language', 'সাইটের ভাষা', 'Site language'],
  'langMenu.jobLanguage': ['চাকরির ভাষা | Job language', 'চাকরির ভাষা', 'Job language'],
  'langMenu.jobHint': [
    'ভাষা বেছে নিলে শুধু সেই ভাষার চাকরিগুলো দেখাবে। | Picking one shows only the jobs that require it.',
    'ভাষা বেছে নিলে শুধু সেই ভাষার চাকরিগুলো দেখাবে।',
    'Picking one shows only the jobs that require it.',
  ],
  'langMenu.default': ['ডিফল্ট | Default', 'ডিফল্ট', 'Default'],
  'langMenu.bnOnly': ['শুধু বাংলা | Bengali only', 'শুধু বাংলা', 'Bengali only'],
  'langMenu.enOnly': ['শুধু ইংরেজি | English only', 'শুধু ইংরেজি', 'English only'],
  'langMenu.mixedName': ['বাংলা + English', 'বাংলা + ইংরেজি', 'Bengali + English'],
  'langMenu.bnName': ['বাংলা', 'বাংলা', 'Bengali'],
  'langMenu.enName': ['English', 'ইংরেজি', 'English'],

  // ------------------------------------------------------------------ theme
  'theme.toggle': ['থিম বদলান | Toggle theme', 'থিম বদলান', 'Toggle theme'],
  'theme.toDark': ['ডার্ক মোডে দেখুন | Switch to dark mode', 'ডার্ক মোডে দেখুন', 'Switch to dark mode'],
  'theme.toLight': ['লাইট মোডে দেখুন | Switch to light mode', 'লাইট মোডে দেখুন', 'Switch to light mode'],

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
  'guide.minRead': ['মিনিট পড়া | min read', 'মিনিট পড়া', 'min read'],
  'guide.readGuide': ['গাইডটি পড়ুন | Read the guide', 'গাইডটি পড়ুন', 'Read the guide'],
  'guide.bnOnlyBadge': ['শুধু বাংলায় | Bengali only', 'শুধু বাংলায়', 'Bengali only'],
  'guide.disclaimer': [
    'এই গাইড সাধারণ তথ্য, আইনি পরামর্শ নয়। সর্বশেষ নিয়ম সবসময় সংশ্লিষ্ট সরকারি সংস্থা থেকে যাচাই করুন।',
    'এই গাইড সাধারণ তথ্য, আইনি পরামর্শ নয়। সর্বশেষ নিয়ম সবসময় সংশ্লিষ্ট সরকারি সংস্থা থেকে যাচাই করুন।',
    'This guide is general information, not legal advice. Always confirm the current rule with the official authority.',
  ],

  // --------------------------------------------------------------- footer
  'footer.quickLinks': ['দ্রুত লিংক | Quick links', 'দ্রুত লিংক', 'Quick links'],
  'footer.policies': ['নীতি | Policies', 'নীতি', 'Policies'],
  'footer.contact': ['যোগাযোগ | Contact', 'যোগাযোগ', 'Contact'],
  'footer.explore': ['ঘুরে দেখুন | Explore', 'ঘুরে দেখুন', 'Explore'],
  'footer.destinations': ['গন্তব্য | Destinations', 'গন্তব্য', 'Destinations'],
  'footer.categories': ['কাজের ধরন | Job categories', 'কাজের ধরন', 'Job categories'],
  'footer.aboutUs': ['আমাদের সম্পর্কে | About FIWFH', 'আমাদের সম্পর্কে', 'About FIWFH'],
  'footer.emailLabel': ['ইমেইল | Email', 'ইমেইল', 'Email'],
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

/**
 * Header navigation labels.
 *
 * `mixed` mode would normally use the bilingual "চাকরি | Jobs" form, but the
 * header carries eight links and that form pushes the last one off screen
 * between 1024px and 1440px. The nav therefore uses the Bengali label in
 * `mixed` mode; the rest of the page stays bilingual and the language switcher
 * is always one click away. Mobile menus have room, so they use `t()`.
 */
export function navLabel(lang: Lang, key: UIKey): string {
  const entry = D[key];
  if (!entry) return String(key);
  return lang === 'en' ? entry[2] : entry[1];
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

/* ------------------------------------------------------------------ counts */

type CountKind = 'job' | 'country' | 'sector' | 'guide' | 'region';

/**
 * Bengali does not inflect nouns for number, English does. Centralising the
 * rule here is what stops "1 jobs" from ever reaching a page again.
 */
const COUNT_NOUNS: Record<CountKind, { bn: string; en: [string, string] }> = {
  job: { bn: 'চাকরি', en: ['job', 'jobs'] },
  country: { bn: 'দেশ', en: ['country', 'countries'] },
  sector: { bn: 'পেশা', en: ['sector', 'sectors'] },
  guide: { bn: 'গাইড', en: ['guide', 'guides'] },
  region: { bn: 'অঞ্চল', en: ['region', 'regions'] },
};

/**
 * "1 job" / "12 jobs" in English, "১টি চাকরি" style in Bengali.
 * Latin digits are used in both modes because they read better for numbers.
 */
export function countLabel(lang: Lang, n: number, kind: CountKind): string {
  const noun = COUNT_NOUNS[kind];
  if (lang === 'en') return `${n} ${n === 1 ? noun.en[0] : noun.en[1]}`;
  return `${n}টি ${noun.bn}`;
}

/** "5 days left" / "1 day left" / "৫ দিন বাকি". */
export function daysLeftLabel(lang: Lang, n: number): string {
  if (lang === 'en') return `${n} ${n === 1 ? 'day' : 'days'} left`;
  return `${n} দিন বাকি`;
}

/** Reading time for a guide body, rounded up and never below one minute. */
export function readingTimeLabel(lang: Lang, words: number): string {
  const minutes = Math.max(1, Math.round(words / 180));
  return `${minutes} ${t(lang, 'guide.minRead')}`;
}
