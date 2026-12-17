import type { Lang } from '../data/site';
import { toBnDigits } from '../utils/dates.ts';

/**
 * All user-facing interface strings, in the two site languages.
 * Order: [bn, en]
 *
 * bn = Bengali only (`/bn/`)
 * en = English only (`/`, the default)
 *
 * The bilingual ("mixed") presentation was retired in v1.9.0: every page is
 * now fully in one language, which is also what the language-leak check in
 * `scripts/check-links.mjs` enforces.
 */
const D = {
  // ------------------------------------------------------------------ nav
  'nav.home': ['হোম', 'Home'],
  'nav.jobs': ['চাকরি', 'Jobs'],
  'nav.countries': ['দেশ', 'Countries'],
  'nav.regions': ['অঞ্চল', 'Regions'],
  'nav.sectors': ['পেশা', 'Sectors'],
  'nav.guides': ['গাইড', 'Guides'],
  'nav.verified': ['যাচাই নীতি', 'Verification'],
  'nav.help': ['সাহায্য', 'Help'],
  'nav.contact': ['যোগাযোগ', 'Contact'],
  'nav.report': ['রিপোর্ট', 'Report'],
  'nav.about': ['পরিচিতি', 'About FIWFH'],
  'nav.visa': ['ভিসা ও অভিবাসন', 'Visa & Migration'],
  'nav.overview': ['সারসংক্ষেপ', 'Overview'],
  'nav.resources': ['রিসোর্স', 'Resources'],
  'nav.menu': ['মেনু', 'Menu'],
  'nav.close': ['বন্ধ করুন', 'Close'],
  'nav.more': ['আরও', 'More'],
  'nav.community': ['কমিউনিটি', 'Community'],
  'nav.profile': ['সাইন ইন', 'Sign in'],
  'nav.search': ['খুঁজুন', 'Search'],
  'nav.openSearch': ['চাকরি খুঁজুন', 'Search jobs'],
  /* The reference layout's sixth destination. No standalone tools page exists,
     so the dropdown lists the real working pages behind the label. */
  'nav.tools': ['টুলস', 'Tools'],
  'nav.saved': ['সেভ করা', 'Saved'],
  'nav.signInGoogle': ['Google দিয়ে সাইন ইন করুন', 'Sign in with Google'],
  'nav.myProfile': ['আমার প্রোফাইল', 'My Profile'],
  'nav.signOut': ['সাইন আউট', 'Sign out'],
  'strip.text': ['🌍 বাংলাদেশিদের জন্য যাচাই করা বিদেশের চাকরি — সম্পূর্ণ ফ্রি, আমরা agency না। বিশ্বের বিভিন্ন সোর্স থেকে verified চাকরি এনে দিই, যাতে দালাল ছাড়া নিজে apply করে প্রতারিত না হয়ে বিদেশ যেতে পারেন ✨', '🌍 Verified jobs abroad for Bangladeshis — completely free, we are not an agency. We bring verified jobs from sources around the world so you can apply yourself, without a middleman, and go abroad without being cheated ✨'],
  'nav.study': ['পড়াশোনা', 'Study'],
  'nav.careerShort': ['আমার জন্য চাকরি', 'Jobs for me'],
  'bottomNav.more': ['আরো', 'More'],
  'footer.noAgency': ['আমরা agency না, টাকা নিই না।', 'We are not an agency, and we take no money.'],
  'footer.noDalal': ['নিজে যাচাই করে আবেদন করুন।', 'Verify it yourself before you apply.'],
  'home.pathTitle': ['আপনি কী চান?', 'What do you want?'],
  'home.pathJobs': ['কাজ চাই', 'I want a job'],
  'home.pathStudy': ['পড়াশোনা (Scholarship)', 'Study (Scholarship)'],
  'home.pathStudyText': ['বিদেশে পড়ার বৃত্তি দেখুন', 'See scholarships abroad'],
  'home.pathRules': ['নিয়ম জানতে চাই (গাইড)', 'I want to know the rules (Guides)'],
  'home.pathRulesText': ['খরচ, কাগজ ও ভিসার নিয়ম পড়ুন', 'Read costs, documents and visa rules'],
  'home.pathJobsText': ['যাচাই করা চাকরি দেখুন', 'See verified jobs'],
  'home.moreTitle': ['আরো যা যা পাবেন', 'More things you will find'],
  'home.featScholarships': ['Scholarship', 'Scholarship'],
  'home.featScholarshipsText': ['বিদেশে পড়ার বৃত্তি', 'Scholarships to study abroad'],
  'home.featMatching': ['আমার জন্য চাকরি (Career Matching)', 'Jobs for me (Career Matching)'],
  'home.featMatchingText': ['আপনার যোগ্যতা অনুযায়ী মিলিয়ে দেখুন', 'Match jobs to your qualifications'],
  'home.featAlert': ['Job Alert', 'Job Alert'],
  'home.featAlertText': ['নতুন চাকরি এলে খবর পান', 'Get news when a new job appears'],
  'home.featGuides': ['গাইড', 'Guides'],
  'home.featGuidesText': ['ধাপে ধাপে সহজ বাংলায় গাইড', 'Step-by-step guides in easy Bengali'],
  'home.featCountries': ['দেশ অনুযায়ী চাকরি', 'Jobs by country'],
  'home.featCountriesText': ['দেশ বেছে চাকরি দেখুন', 'Pick a country to see its jobs'],
  'home.featCommunity': ['Community', 'Community'],
  'home.featCommunityText': ['অন্য বাংলাদেশিদের সঙ্গে যোগাযোগ', 'Connect with other Bangladeshis'],
  'home.heroShort': [
    'বিদেশের যাচাই করা চাকরি — বাংলাদেশিদের জন্য, সম্পূর্ণ ফ্রি। আমরা agency না, টাকা নিই না।',
    'Verified jobs abroad — for Bangladeshis, completely free. We are not an agency, and we take no money.',
  ],
  'home.heroJobsCount': ['টি যাচাই করা চাকরি', 'verified jobs'],
  'home.heroCountriesCount': ['টি দেশে চাকরি আছে', 'countries with jobs'],
  'jobs.clearAllShort': ['সব মুছুন', 'Clear all'],
  'jobs.loadMoreCount': ['আরো চাকরি দেখুন', 'Show more jobs'],
  'jobs.sortSalary': ['বেতন বেশি আগে', 'Highest salary'],
  'jobs.expNone': ['অভিজ্ঞতা লাগবে না', 'No experience needed'],
  'jobs.countrySearch': ['দেশ খুঁজুন…', 'Search a country…'],
  'jobs.suggestPrefix': ['আপনি কি খুঁজছিলেন:', 'Did you mean:'],
  'jobs.alertCta': ['Job Alert চালু করুন', 'Turn on Job Alerts'],
  'jobs.voice': ['কণ্ঠে খুঁজুন', 'Search by voice'],
  'job.checklistTitle': ['আবেদনের আগে যা যা লাগবে', 'What you need before applying'],
  'job.summaryTitle': ['সারসংক্ষেপ', 'Summary'],
  'job.newBadge': ['নতুন', 'New'],
  'job.shareWa': ['WhatsApp-এ শেয়ার', 'Share on WhatsApp'],
  'job.shareFb': ['Facebook-এ শেয়ার', 'Share on Facebook'],
  'footer.support': ['সাপোর্ট', 'Support'],
  'footer.feedback': ['মতামত দিন', 'Feedback'],
  'home.heroLedeShort': [
    'সাইন ইন ছাড়াই সব চাকরি দেখা ও পড়া যাবে — সেভ করতে চাইলে Google দিয়ে অ্যাকাউন্ট খুলুন।',
    'You can browse and read every job without signing in — open a Google account only if you want to save jobs.',
  ],

  /* The one-line description the reference layout prints beside the brand
     divider. `\n` renders as a line break (white-space: pre-line). */
  'brand.desc': [
    'বাংলাদেশি পেশাজীবীদের জন্য\nবিশ্বজুড়ে চাকরির সুযোগ',
    'Global Jobs for\nBangladeshi Professionals',
  ],

  // --------------------------------------------------------------- common
  'common.search': ['খুঁজুন', 'Search'],
  'common.searchPlaceholder': ['পেশা, দেশ বা কোম্পানি…', 'Job, country or employer…'],
  'common.clear': ['মুছুন', 'Clear'],
  'common.reset': ['সব ফিল্টার মুছুন', 'Reset filters'],
  'common.filters': ['ফিল্টার', 'Filters'],
  'common.sort': ['সাজান', 'Sort'],
  'common.sortNewest': ['নতুন আগে', 'Newest first'],
  'common.sortDeadline': ['আবেদনের শেষ তারিখ কাছাকাছি', 'Application deadline: soonest'],
  'common.results': ['ফলাফল', 'Results'],
  'common.noResults': ['কোনো চাকরি পাওয়া যায়নি।', 'No jobs found.'],
  'common.noResultsHelp': [
    'ফিল্টার বদলে আবার চেষ্টা করুন অথবা সার্চ শব্দ ছোট করুন।',
    'Try different filters or a shorter search term.',
  ],
  'common.viewDetails': ['বিস্তারিত দেখুন', 'View details'],
  'common.viewAll': ['সব দেখুন', 'View all'],
  'common.apply': ['মূল সোর্সে আবেদন করুন', 'Apply at original source'],
  'common.back': ['ফিরে যান', 'Back'],
  'common.share': ['শেয়ার করুন', 'Share'],
  'common.copyLink': ['লিংক কপি করুন', 'Copy link'],
  'common.copied': ['কপি হয়েছে', 'Copied'],
  'common.reportJob': ['এই চাকরি রিপোর্ট করুন', 'Report this job'],
  'common.relatedJobs': ['সম্পর্কিত চাকরি', 'Related jobs'],
  'common.latestJobs': ['সর্বশেষ চাকরি', 'Latest jobs'],
  'common.notSpecified': ['বিজ্ঞপ্তিতে উল্লেখ নেই', 'Not stated'],
  'common.yes': ['হ্যাঁ', 'Yes'],
  'common.no': ['না', 'No'],
  'common.unknown': ['অজানা', 'Unknown'],
  'common.loadMore': ['আরও দেখুন', 'Load more'],
  'common.showing': ['দেখানো হচ্ছে', 'Showing'],
  'common.of': ['এর মধ্যে', 'of'],
  'common.skipToContent': ['মূল অংশে যান', 'Skip to content'],
  'common.language': ['ভাষা', 'Language'],
  'common.email': ['ইমেইল', 'Email'],
  'common.optional': ['ঐচ্ছিক', 'Optional'],

  // ------------------------------------------------------------- job card
  'job.salary': ['বেতন', 'Salary'],
  'job.deadline': ['আবেদনের শেষ তারিখ', 'Application deadline'],
  'job.verifiedOn': ['যাচাই', 'Verified'],
  'job.daysLeft': ['দিন বাকি', 'days left'],
  'job.exchangeRate': ['রেট', 'Rate'],
  'job.closed': ['মেয়াদ শেষ', 'Closed'],

  // ---------------------------------------------------------- job details
  'job.overview': ['চাকরির সারসংক্ষেপ', 'Job overview'],
  'job.employer': ['নিয়োগকর্তা', 'Employer'],
  'job.employerWebsite': ['নিয়োগকর্তার ওয়েবসাইট', 'Employer website'],
  'job.country': ['দেশ', 'Country'],
  'job.city': ['শহর', 'City'],
  'job.sector': ['পেশা', 'Sector'],
  'job.region': ['অঞ্চল', 'Region'],
  'job.jobType': ['কাজের ধরন', 'Job type'],
  'job.vacancies': ['পদসংখ্যা', 'Vacancies'],
  'job.contract': ['চুক্তির মেয়াদ', 'Contract'],
  'job.originalTitle': ['মূল বিজ্ঞপ্তির শিরোনাম', 'Original title'],
  'job.requirements': ['যোগ্যতা', 'Requirements'],
  'job.age': ['বয়সসীমা', 'Age limit'],
  'job.education': ['শিক্ষা', 'Education'],
  'job.experience': ['অভিজ্ঞতা', 'Experience'],
  'job.language': ['ভাষার শর্ত', 'Language'],
  'job.gender': ['লিঙ্গ', 'Gender'],
  'job.eligibility': ['কে আবেদন করতে পারবেন', 'Who can apply'],
  'job.qualification': ['শিক্ষাগত স্তর', 'Qualification level'],
  'job.evidence': ['সোর্সের ভাষ্য', 'Source wording'],
  'eligibility.explicitly-open': [
    'সব দেশের প্রার্থী আবেদন করতে পারবেন',
    'Open to applicants from any country',
  ],
  'eligibility.unclear': ['বিজ্ঞপ্তিতে স্পষ্ট নয়', 'Not stated in the advertisement'],
  'eligibility.restricted': ['শুধু নির্দিষ্ট গ্রুপের জন্য', 'Restricted to a specific group'],
  'qualification.none': ['কোনো ডিগ্রি বা সার্টিফিকেট লাগে না', 'No degree or certificate required'],
  'qualification.secondary': ['মাধ্যমিক (হাই স্কুল)', 'Secondary (high school)'],
  'qualification.vocational': ['ভোকেশনাল / কলেজ ডিপ্লোমা', 'Vocational or college diploma'],
  'qualification.degree': ['বিশ্ববিদ্যালয় ডিগ্রি', 'University degree'],
  'job.benefits': ['সুবিধা', 'Benefits'],
  'job.overtime': ['ওভারটাইম', 'Overtime'],
  'job.accommodation': ['থাকার ব্যবস্থা', 'Accommodation'],
  'job.meals': ['খাবারের ব্যবস্থা', 'Meals'],
  'job.transport': ['যাতায়াত', 'Transport'],
  'job.airfare': ['বিমান টিকিট', 'Air ticket'],
  'job.application': ['আবেদন প্রক্রিয়া', 'How to apply'],
  'job.visaType': ['ভিসার ধরন', 'Visa type'],
  'job.documents': ['প্রয়োজনীয় কাগজপত্র', 'Required documents'],
  'job.bmet': ['BMET নিবন্ধন', 'BMET registration'],
  'job.govtCost': ['সরকারি নির্ধারিত খরচ', 'Official cost'],
  'job.applicationSteps': ['আবেদনের ধাপ', 'Application steps'],
  'job.sourceNote': [
    'আমরা এই চাকরির আবেদন প্রক্রিয়া করি না। নিচের মূল সোর্সে গিয়ে নিজে আবেদন করুন।',
    'We do not process this application. Apply directly at the original source below.',
  ],

  // ---------------------------------------------------------- verification
  'verify.title': ['যাচাইয়ের স্তর', 'Verification level'],
  'verify.levelA': ['স্তর A — প্রাথমিক সোর্স', 'Level A — Primary source'],
  'verify.levelB': ['স্তর B — সমর্থিত অনুমোদিত সোর্স', 'Level B — Corroborated authorised source'],
  'verify.levelC': ['স্তর C — পর্যাপ্ত প্রমাণ নেই', 'Level C — Insufficient evidence'],
  'verify.lastVerified': ['সর্বশেষ যাচাই', 'Last verified'],
  'verify.reviewDue': ['পরবর্তী যাচাই', 'Review due'],
  'verify.sources': ['সোর্স', 'Sources'],
  'verify.whatChecked': ['কী যাচাই করা হয়েছে', 'What was checked'],
  'verify.disclaimer': [
    'যাচাই মানে নিশ্চয়তা নয়। আমরা শুধু পাওয়া তথ্য ও সোর্স যাচাই করি — চাকরি পাওয়া, ভিসা অনুমোদন বা নিয়োগকর্তার আচরণের গ্যারান্টি আমরা দিতে পারি না।',
    'Verification is not a guarantee. We check available information and sources only. We cannot guarantee selection, visa approval or employer conduct.',
  ],

  // -------------------------------------------------------------- homepage
  'home.heroTitle': ['বিদেশে চাকরি খুঁজুন সহজে', 'Find overseas work, simply'],
  'home.heroSubtitle': [
    'বিদেশের বিভিন্ন দেশের চাকরির তথ্য, বেতন, যোগ্যতা, আবেদন পদ্ধতি ও যাচাইয়ের প্রমাণ এক জায়গায় দেখুন।',
    'Job details, salaries, requirements, application procedures and verification evidence from many countries, in one place.',
  ],
  'home.freeNotice': [
    'সম্পূর্ণ ফ্রি — ইউজারদের কাছ থেকে কোনো টাকা নেওয়া হয় না।',
    'Completely free — we never charge job seekers.',
  ],
  'home.regionsTitle': ['অঞ্চল অনুযায়ী খুঁজুন', 'Browse by region'],
  'home.howTitle': ['কীভাবে কাজ করে', 'How It Works'],
  'home.step1': ['চাকরি খুঁজুন', 'Find a job'],
  'home.step1Text': [
    'দেশ, পেশা, বেতন বা ভাষা দিয়ে সার্চ করুন।',
    'Search by country, occupation, salary or language.',
  ],
  'home.step2': ['যোগ্যতা পড়ুন', 'Read the requirements'],
  'home.step2Text': [
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে দেখুন।',
    'Compare age, education, experience and language requirements.',
  ],
  'home.step3': ['নিয়োগকর্তা ও সোর্স যাচাই করুন', 'Verify the employer and source'],
  'home.step3Text': [
    'যাচাইয়ের স্তর, নিয়োগকর্তার নাম ও প্রতিটি সোর্সের লিংক দেখুন।',
    'Check the verification level, the employer name and every source link.',
  ],
  'home.step4': ['কাগজপত্র প্রস্তুত করুন', 'Prepare your documents'],
  'home.step4Text': [
    'পাসপোর্ট, সনদ, সিভি ও নিয়োগকর্তার চাওয়া লাইসেন্স ঠিক করুন।',
    'Get your passport, certificates, CV and any licence the employer asks for ready.',
  ],
  'home.step5': ['মূল সোর্সে আবেদন করুন', 'Apply at the original source'],
  'home.step5Text': [
    'সরাসরি নিয়োগকর্তা বা সরকারি পোর্টালে আবেদন করুন। FIWFH কোনো আবেদন বা ফি নেয় না।',
    'Apply directly to the employer or official portal. FIWFH takes no application and no fee.',
  ],
  'home.step6': ['সরকারি ভিসা প্রক্রিয়া অনুসরণ করুন', 'Follow the official visa process'],
  'home.step6Text': [
    'ওয়ার্ক পারমিট ও ভিসার ধাপ সরকারি কর্তৃপক্ষের মাধ্যমে — এই সাইটের মাধ্যমে নয়।',
    'Work permit and visa steps go through the government authority — never through this site.',
  ],
  'home.howNote': [
    'FIWFH একটি স্বতন্ত্র তথ্য প্ল্যাটফর্ম, কোনো রিক্রুটমেন্ট এজেন্সি নয়।',
    'FIWFH is an independent information platform, not a recruitment agency.',
  ],
  'home.trustTitle': ['আমাদের নীতি', 'Our policy'],
  'home.trust1': ['আমরা সম্পূর্ণ ফ্রি', 'We are completely free'],
  'home.trust2': ['আমরা রিক্রুটমেন্ট করি না', 'We do not recruit'],
  'home.trust3': ['আমরা ভিসার গ্যারান্টি দিই না', 'We do not guarantee visas'],
  'home.trust4': ['আমরা মূল সোর্সে পাঠাই', 'We send you to the original source'],
  'home.scamTitle': ['প্রতারণা থেকে সাবধান', 'Beware of scams'],
  'home.scamText': [
    'কেউ চাকরি বা ভিসার জন্য অগ্রিম টাকা চাইলে সতর্ক হোন। BMET-এ এজেন্সির লাইসেন্স যাচাই করুন। পাসপোর্ট বা টাকা কারো হাতে দেবেন না।',
    'Be careful if anyone asks for money in advance for a job or visa. Verify the agency licence with BMET. Never hand over your passport or cash.',
  ],
  'home.lastUpdate': ['সর্বশেষ আপডেট', 'Last updated'],
  'home.viewAllJobs': ['সব চাকরি দেখুন', 'View all jobs'],

  // ------------------------------------------- homepage (corporate redesign)
  'home.heroTitleLong': [
    'বিদেশের চাকরি খুঁজুন, প্রমাণসহ দেখুন',
    'Find jobs abroad, with the evidence',
  ],
  'home.exploreGuides': ['গাইড দেখুন', 'Explore guides'],
  'home.quickTitle': ['কোথা থেকে শুরু করবেন?', 'Where would you like to start?'],
  'home.quickSub': ['এক ক্লিকে আপনার প্রয়োজনীয় অংশে যান।', 'Jump straight to the part you need.'],
  'home.quickJobs': ['চাকরি দেখুন', 'Browse jobs'],
  'home.quickJobsText': [
    'দেশ, পেশা ও বেতন অনুযায়ী ফিল্টার করুন।',
    'Filter by country, occupation and salary.',
  ],
  'home.quickCountries': ['দেশ দেখুন', 'Explore countries'],
  /* `{n}` is replaced with COUNTRIES.length at the call site, so the sentence
     can never drift from the registry again. */
  'home.quickCountriesText': [
    '{n}টি গন্তব্য দেশ ও তাদের কাজের ভাষা।',
    '{n} destination countries and their working languages.',
  ],
  'home.quickGuides': ['ক্যারিয়ার গাইড', 'Career guides'],
  'home.quickGuidesText': [
    'খরচ, কাগজপত্র ও প্রক্রিয়া ধাপে ধাপে।',
    'Costs, documents and procedures, step by step.',
  ],
  'home.quickVisa': ['ভিসা ও অভিবাসন', 'Visa and immigration'],
  'home.quickVisaText': [
    'ভিসার ধরন ও অনুমোদিত পথগুলো বুঝে নিন।',
    'Understand visa types and lawful pathways.',
  ],
  'home.quickScams': ['প্রতারণা চিনুন', 'Avoid recruitment scams'],
  'home.quickScamsText': [
    'টাকা চাওয়া ও ভুয়া এজেন্সির লক্ষণ জানুন।',
    'Know the signs of fee demands and fake agencies.',
  ],
  'home.quickVerify': ['যাচাই করুন', 'Check a listing'],
  'home.quickVerifyText': [
    'কোনো বিজ্ঞপ্তি কতটা যাচাই করা, দেখে নিন।',
    'See how a listing is checked before you trust it.',
  ],
  'home.destTitle': ['জনপ্রিয় গন্তব্য', 'Popular Job Destinations'],
  'home.destSub': [
    'বাংলাদেশি পেশাজীবীদের জন্য শীর্ষ দেশগুলোতে কাজের সুযোগ দেখুন।',
    'Explore job opportunities in top countries for Bangladeshi professionals.',
  ],
  'home.destAll': ['সব দেশ দেখুন', 'View All Countries'],
  'home.destOpen': ['দেশের পাতা', 'Country page'],
  'home.categoriesTitle': ['জনপ্রিয় কাজের ধরন', 'Popular job categories'],
  'home.categoriesSub': [
    'পেশা বেছে নিন, তারপর দেখুন কোন দেশে সুযোগ আছে।',
    'Pick an occupation, then see where the opportunities are.',
  ],
  /* Counted from the published records themselves. Demo fixtures are excluded
     from the job number, so the band never inflates the vacancy count. */
  'home.statsJobs': ['অফিসিয়াল সোর্সের চাকরি', 'Listings from official sources'],
  'home.statsLabel': ['সংখ্যায় FIWFH', 'FIWFH in numbers'],
  'home.statsCountries': ['গন্তব্য দেশ', 'Destination countries'],
  'home.statsGuides': ['প্রকাশিত গাইড', 'Published guides'],
  'home.statsSectors': ['কাজের ধরন', 'Job categories'],
  'home.statsNoFee': ['আবেদন ফি নেই', 'No application fee'],
  'home.statsNote': [
    'প্রতিটি সংখ্যা এই সাইটের নিজের রেকর্ড থেকে গোনা — কোনো প্রচারমূলক দাবি নয়।',
    'Every number is counted from this site’s own records — no promotional claims.',
  ],

  /* The bold-number strip under the destinations row (reference layout). Each
     `{n}` is replaced at the call site from the registries, so the figures can
     never drift from the data. */
  'home.stripJobs': ['যাচাই করা চাকরি', 'Verified jobs'],
  'home.stripJobsText': ['অফিসিয়াল সোর্সের বিজ্ঞপ্তি', 'Listings from official sources'],
  'home.stripDest': ['গন্তব্য দেশ', 'Destinations'],
  'home.stripDestText': ['{n}টি দেশের কাজের তথ্য', 'Work info for {n} countries'],
  'home.stripGuides': ['গাইড', 'Guides'],
  'home.stripGuidesText': ['ধাপে ধাপে ক্যারিয়ার গাইড', 'Step-by-step career guides'],
  'home.stripSectors': ['কাজের ধরন', 'Job sectors'],
  'home.stripSectorsText': ['পেশা অনুযায়ী খুঁজুন', 'Browse by occupation'],
  'home.stripLanguages': ['ভাষা', 'Languages'],
  'home.stripLanguagesText': ['চাকরির ভাষার দ্রুত ফিল্টার', 'Quick language filters'],

  /* The quick-tools bar under the destination row (reference layout). Every
     tile links to a page that really exists — no alert service or saved-jobs
     storage exists yet, so those tiles point at the community and account
     pages instead of pretending. */
  'home.toolAlert': ['জব অ্যালার্ট', 'Job Alert'],
  'home.toolAlertText': ['আপডেট চ্যানেলে যুক্ত হোন', 'Join the update channels'],
  'home.toolSave': ['সেভড জবস', 'Save Jobs'],
  'home.toolSaveText': ['আপনার FIWFH অ্যাকাউন্ট', 'Your FIWFH account'],
  'home.toolCost': ['খরচ ক্যালকুলেটর', 'Cost Calculator'],
  'home.toolCostText': ['অফিসিয়াল খরচ যাচাই করুন', 'Check the official costs'],
  'home.toolVerify': ['যাচাই ও প্রতারণা এড়ান', 'Verify & Avoid Scams'],
  'home.toolVerifyText': ['নিরাপদ থাকার উপায় জানুন', 'Learn how to stay safe'],
  'home.toolInsights': ['জব ইনসাইট', 'Job Insights'],
  'home.toolInsightsText': ['পেশা অনুযায়ী চাহিদা ও বেতন', 'Demand and salary by sector'],

  // ----------------------------------------------------------- jobs filters
  'jobs.activeFilters': ['চালু ফিল্টার', 'Active filters'],
  'jobs.clearAll': ['সব ফিল্টার মুছুন', 'Clear all filters'],
  'jobs.removeFilter': ['এই ফিল্টার সরান', 'Remove this filter'],
  'jobs.filterTitle': ['চাকরি খুঁজুন', 'Find a job'],
  'jobs.filterSub': [
    'দেশ, পেশা ও অভিজ্ঞতা স্তর দিয়ে তালিকা ছোট করুন।',
    'Narrow the list by country, occupation and experience level.',
  ],

  // ------------------------------------------------ homepage (redesign v2)
  'home.searchTitle': ['কী খুঁজছেন?', 'What are you looking for?'],
  /* Short form for the hero field label: the long question wraps onto three
     lines and pushes the whole search row out of alignment. */
  'home.searchLabel': ['কী খুঁজছেন?', 'Keyword'],
  'home.searchHint': ['দ্রুত খোঁজ', 'Quick searches'],
  'home.factFree': ['কোনো ফি নেই', 'No fees, ever'],
  'home.factVerified': ['সোর্স যাচাই করা', 'Sources checked'],
  'home.factSource': ['মূল সোর্সের লিংক', 'Original source links'],
  'home.photoCaption': [
    'চিত্র: AI-নির্মিত প্রতীকী ছবি — নির্দিষ্ট কোনো ব্যক্তি বা নিয়োগকর্তা নয়।',
    'Illustration: AI-generated — not a specific person or employer.',
  ],
  'home.regionLink': ['সুযোগ দেখুন', 'View opportunities'],
  'home.sectorsTitle': ['জনপ্রিয় পেশা', 'Popular job sectors'],
  'home.sectorsSub': [
    'পেশা অনুযায়ী দেখুন কোন দেশে কী ধরনের কাজ বেশি পাওয়া যায়।',
    'See which kinds of work are most common in each destination.',
  ],
  'home.sectorsAll': ['সব পেশা', 'All sectors'],
  'home.latestSub': [
    'নতুন ও সম্প্রতি যাচাই করা বিজ্ঞপ্তি আগে দেখানো হচ্ছে।',
    'Newest and most recently checked listings first.',
  ],
  'home.howSub': [
    'আমরা চাকরি দিই না — তথ্য খুঁজে পাওয়া, যাচাই করা ও সরাসরি আবেদন করা সহজ করি।',
    'We do not place workers. We make it easier to find, check and apply directly.',
  ],
  'home.trustSub': [
    'এই চারটি নীতি আমাদের প্রতিটি পেজে প্রযোজ্য।',
    'These four rules apply on every page of this site.',
  ],
  'home.guidesTitle': ['মাইগ্রেশন গাইড', 'Migration guides'],
  'home.guidesSub': [
    'আবেদনের আগে পড়ে নিন — এজেন্সি যাচাই, খরচ, কাগজপত্র ও প্রতারণা চেনার উপায়।',
    'Read before you apply — agency checks, official costs, documents and scam warning signs.',
  ],
  'home.guidesAll': ['সব গাইড', 'All guides'],
  'home.ctaTitle': ['আজই শুরু করুন — সম্পূর্ণ ফ্রি', 'Start today, completely free'],
  'home.ctaText': [
    'চাকরি দেখুন, যাচাইয়ের নিয়ম বুঝে নিন, আর প্রতারণা এড়াতে গাইড পড়ুন। কোনো নিবন্ধন বা অ্যাকাউন্ট লাগবে না।',
    'Browse the jobs, understand how verification works, and read the safety guides. No sign-up and no account needed.',
  ],
  'home.ctaBrowse': ['চাকরি দেখুন', 'Browse jobs'],
  'home.ctaGuides': ['গাইড পড়ুন', 'Read the guides'],
  'home.ctaVerification': ['যাচাই নীতি', 'Verification policy'],

  // ---------------------------------------------------- shared page chrome
  'page.jobsInSection': ['এই অংশে চাকরি', 'Jobs in this section'],
  'page.countriesTitle': ['দেশসমূহ', 'Countries'],
  'page.sectorsHere': ['এই দেশে যেসব পেশা আছে', 'Sectors in this country'],
  'page.languagesHere': ['কাজে যে ভাষা লাগে', 'Languages for work'],
  'page.officialSources': ['সরকারি সোর্স', 'Official sources'],
  'page.workRoutes': ['কর্মপথ ও ভিসা', 'Work routes and visa paths'],
  'page.researchRequired': ['তথ্য যাচাই বাকি', 'Research required'],
  'route.noOpenJobs': ['এখন কোনো খোলা চাকরি নেই', 'No open job right now'],
  'job.workRoute': ['কর্মপথ', 'Work route'],
  'job.workCategory': ['কর্মপথের কাজের ধরন', 'Job category on this route'],
  'page.relatedGuides': ['সম্পর্কিত গাইড', 'Related guides'],
  'page.countryCode': ['দেশ কোড', 'Country code'],
  'page.coveredCountries': ['আমরা যেসব দেশ কভার করি', 'Countries covered'],
  'page.countriesInRegion': ['এই অঞ্চলের দেশগুলো', 'Countries in this region'],
  'page.guidesIntro': [
    'আবেদনের আগে পড়ে নিন। এজেন্সি যাচাই, কাগজপত্র ও প্রতারণা চেনার বিষয়গুলো এখানে সহজ ভাষায় লেখা।',
    'Read before you apply. These guides explain how to check an agency, what documents you need and how to spot a scam.',
  ],
  'page.countriesIntro': [
    'আমরা এখন যেসব দেশ কভার করি। নতুন যাচাইকৃত চাকরি যোগ হলে নতুন দেশও যুক্ত হবে।',
    'Every country we currently cover. More countries are added as verified listings appear.',
  ],
  'page.regionsIntro': [
    'একটি অঞ্চল বেছে নিন — কোন দেশগুলো আছে এবং এখন কী কী চাকরি প্রকাশিত আছে দেখুন।',
    'Choose a region to see the countries we cover and the jobs currently published.',
  ],
  'page.sectorsIntro': [
    'পেশা অনুযায়ী দেখুন। সংখ্যাগুলো এখন প্রকাশিত চাকরির হিসাব।',
    'Browse by occupation. Counts come from the jobs currently published.',
  ],
  'page.jobsIntro': [
    'দেশ, পেশা ও অভিজ্ঞতা স্তর দিয়ে ফিল্টার করুন। প্রতিটি চাকরির সাথে যাচাইয়ের স্তর, আবেদনের শেষ তারিখ ও মূল সোর্সের লিংক আছে।',
    'Filter by country, sector and experience level. Every listing shows its verification level, application deadline and the original source.',
  ],
  'page.notFoundTitle': ['পেজটি পাওয়া যায়নি', 'Page not found'],
  'page.notFoundBody': [
    'আপনি যে পেজটি খুঁজছেন সেটি নেই বা সরিয়ে ফেলা হয়েছে।',
    'The page you are looking for does not exist or has been moved.',
  ],
  'page.tryInstead': ['অথবা এখান থেকে শুরু করুন', 'Or start here'],
  'page.breadcrumbHome': ['হোম', 'Home'],

  // ------------------------------------------------------------ job detail
  'job.demoEmployer': ['নমুনা নিয়োগকর্তা (ডেমো)', 'Sample employer (demo)'],
  'job.demoBanner': [
    'এটি একটি ডেমো রেকর্ড — আসল চাকরির বিজ্ঞপ্তি নয়। কোনো আবেদন লিংক নেই এবং যাচাইয়ের স্তর দেখানো হয়েছে শুধু পরীক্ষার জন্য।',
    'This is a demo record, not a real vacancy. There is no application link and the verification level is shown for testing only.',
  ],
  'job.detailsTitle': ['চাকরির বিবরণ', 'Job details'],
  'job.note': ['নোট', 'Note'],
  'job.opensAt': ['খুলবে', 'Opens'],
  'job.viewSource': ['মূল সোর্স দেখুন', 'View original source'],
  /* The Apply CTA is labelled by destination type, so a reader never reads
     "Apply Now" on a page that is not a direct application form.
     - direct vacancy      → Apply Now
     - employer career page → Apply on the employer site
     - aggregator / article → Apply at original source */
  'job.applyCareerPage': [
    'নিয়োগকর্তার সাইটে আবেদন করুন',
    'Apply on the employer site',
  ],
  'job.applyAtSource': ['মূল সোর্সে আবেদন করুন', 'Apply at original source'],
  'job.applyCareerPageNote': [
    'এই লিংকটি নিয়োগকর্তার ক্যারিয়ার পেজ — সরাসরি এই পদের আবেদন ফর্ম নয়।',
    'This link is the employer career page, not a direct application form for this vacancy.',
  ],
  'job.coreFacts': ['মূল তথ্য', 'Key facts'],
  'job.coreFactsHint': [
    'সংক্ষেপে সবচেয়ে জরুরি তথ্য। বিস্তারিত নিচে।',
    'The essentials at a glance. Full details below.',
  ],
  'job.coreSalary': ['বেতন', 'Salary'],
  'job.coreDeadline': ['আবেদনের শেষ তারিখ', 'Apply by'],
  'job.coreLocation': ['দেশ ও স্থান', 'Country & location'],
  'job.coreRequirement': ['অভিজ্ঞতা ও শিক্ষা', 'Experience & education'],
  'job.coreLanguage': ['ভাষার শর্ত', 'Language'],
  'job.viewOccupation': ['এই পেশা সম্পর্কে', 'About this occupation'],
  'job.applyUnverified': [
    'এই লিংকটি সরাসরি আবেদন পেজ কি না তা যাচাই করা যায়নি। মূল সোর্সে গিয়ে আবেদন প্রক্রিয়া দেখুন।',
    'This link could not be verified as a direct application page. Check the application process on the original source.',
  ],
  'job.noLink': ['আবেদনের লিংক এখন পাওয়া যাচ্ছে না', 'Application link currently unavailable'],
  'job.demoNoLink': ['ডেমো রেকর্ড — আবেদন লিংক নেই', 'Demo record — no application link'],
  'job.applyNow': ['এখনই আবেদন করুন', 'Apply Now'],
  'job.noFee': [
    'এই তথ্যের জন্য আমরা কোনো টাকা নিই না।',
    'We never charge you for this information.',
  ],
  'job.applyStep1': [
    'নিচের মূল সোর্সে গিয়ে দেখুন চাকরিটি এখনো চালু আছে কি না।',
    'Open the original source below and confirm the vacancy is still open.',
  ],
  'job.applyStep2': [
    'বয়স, শিক্ষা, অভিজ্ঞতা ও ভাষার শর্ত মিলিয়ে নিন।',
    'Check the age, education, experience and language requirements.',
  ],
  'job.applyStep3': ['উপরে তালিকাভুক্ত কাগজপত্র তৈরি করুন।', 'Prepare the documents listed above.'],
  'job.applyStep4': [
    'শুধু অফিসিয়াল ঠিকানায় আবেদন করুন। কোনো ব্যক্তিকে হাতে টাকা দেবেন না।',
    'Apply only at the official destination. Never pay an individual in cash.',
  ],
  'job.copyPrompt': ['লিংক কপি করুন', 'Copy link'],
  /* The one thing a first-time reader must not misunderstand: FIWFH is a
     directory, not an agency, and it cannot hire, sponsor or guarantee
     anything. Stated on the application panel where it matters most. */
  'job.notAgencyTitle': ['FIWFH কোনো রিক্রুটমেন্ট এজেন্সি নয়', 'FIWFH is not a recruitment agency'],
  'job.notAgencyText': [
    'আমরা চাকরি দিই না, ভিসার গ্যারান্টি দিই না এবং কোনো ফি নিই না। নিচের ধাপগুলো অনুসরণ করে মূল নিয়োগকর্তা বা সরকারি সোর্সে নিজে আবেদন করুন।',
    'We do not hire, sponsor visas or charge any fee. Follow the steps below and apply directly to the employer or the official source.',
  ],

  // ---------------------------------------------------------------- filters
  'filter.region': ['অঞ্চল', 'Region'],
  'filter.country': ['দেশ', 'Country'],
  'filter.sector': ['পেশা', 'Sector'],
  'filter.jobType': ['কাজের ধরন', 'Job type'],
  'filter.maxSalary': ['সর্বোচ্চ বেতন', 'Max salary'],
  'filter.currency': ['মুদ্রা', 'Currency'],
  'filter.salaryPeriod': ['বেতনের সময়কাল', 'Pay period'],
  'filter.verification': ['যাচাইয়ের স্তর', 'Verification'],
  'filter.qualification': ['শিক্ষাগত স্তর', 'Qualification'],
  'filter.verifiedOnly': ['শুধু যাচাইকৃত', 'Verified only'],
  'filter.verifiedOnlyAll': ['সব তালিকা', 'All listings'],
  'filter.verifiedOnlyYes': ['শুধু যাচাইকৃত (ডেমো বাদে)', 'Verified only (no demos)'],
  'filter.anyQualification': ['যেকোনো স্তর', 'Any level'],
  'filter.deadline': ['আবেদনের শেষ তারিখ', 'Application deadline'],
  'filter.any': ['সব', 'Any'],
  /* The hero search is narrow, so its "all" option drops the second language
     instead of truncating to "সব | Ar" in a 150px select. */
  'filter.anyShort': ['সব', 'Any'],
  'filter.active': ['শুধু চালু চাকরি', 'Active only'],
  'filter.language': ['ভাষা', 'Language'],
  'jobs.clearLanguage': ['ভাষা ফিল্টার মুছুন', 'Clear the language filter'],
  /* "A" and "B" alone told a first-time visitor nothing, so the options spell
     out what the level means. */
  'filter.verifyA': ['লেভেল A — সরকারি বা নিয়োগকর্তার সোর্স', 'Level A — official source'],
  'filter.verifyB': ['লেভেল B — একাধিক সোর্সে মিলেছে', 'Level B — cross-checked'],
  'filter.international': ['আন্তর্জাতিক আবেদন', 'International applicants'],
  'filter.internationalOpen': ['বিদেশি আবেদনকারী গ্রহণযোগ্য', 'Open to international applicants'],
  'filter.internationalRestricted': ['সীমিত (স্থানীয় অধিকার আবশ্যক)', 'Restricted (local rights required)'],
  'filter.internationalUnknown': ['উল্লেখ নেই', 'Not specified in source'],
  'filter.bangladesh': ['বাংলাদেশি আবেদনযোগ্য', 'Bangladesh eligible'],
  'filter.bangladeshYes': ['স্পষ্টভাবে গ্রহণযোগ্য', 'Explicitly eligible'],
  'filter.bangladeshNo': ['গ্রহণযোগ্য নয়', 'Not eligible'],
  'filter.bangladeshUnknown': ['প্রমাণ নেই', 'No evidence'],
  'filter.visa': ['ভিসা সহায়তা', 'Visa support'],
  'filter.visaEmployer': ['নিয়োগকর্তা ভিসা/ওয়ার্ক পারমিটে সাহায্য করেন', 'Employer assists with visa / work permit'],
  'filter.visaNotStated': ['উল্লেখ নেই', 'Not stated'],
  'filter.visaNotAvailable': ['সহায়তা নেই', 'No support offered'],
  'filter.experience': ['অভিজ্ঞতা স্তর', 'Experience level'],
  'filter.entry': ['এন্ট্রি লেভেল', 'Entry level'],
  'filter.mid': ['মধ্যম স্তর', 'Mid level'],
  'filter.senior': ['সিনিয়র', 'Senior'],
  'job.restrictedNotice': [
    'এই বিজ্ঞাপনে স্পষ্টভাবে কিছু শর্ত দেওয়া আছে (যেমন দেশের নাগরিকত্ব বা কাজের অনুমতি)। আবেদনের আগে মূল সোর্স যাচাই করুন।',
    'This posting states explicit restrictions (such as citizenship or existing work rights). Verify the original source before applying.',
  ],
  'filter.salaryHint': [
    'বেতন পরিসীমা কাজ করাতে আগে মুদ্রা বেছে নিন।',
    'Choose a currency first — a salary range only compares one currency at a time.',
  ],
  // -------------------------------------------------------------- languages
  'language.required': ['ভাষার শর্ত', 'Language requirement'],
  'language.noneRequired': [
    'এই চাকরিতে নির্দিষ্ট কোনো ভাষার শর্ত নেই।',
    'No specific language is required for this job.',
  ],
  'language.level.none': ['প্রয়োজন নেই', 'Not required'],
  'language.level.basic': ['প্রাথমিক', 'Basic'],
  'language.level.conversational': ['মাঝারি', 'Conversational'],
  'language.level.fluent': ['সাবলীল', 'Fluent'],
  'language.level.native': ['মাতৃভাষার মতো', 'Native'],
  'language.level.certified': ['সার্টিফিকেটসহ', 'Certified'],
  'language.filterHint': [
    'যে ভাষায় কাজ করতে হবে সেই ভাষা বেছে নিন।',
    'Pick the language the job requires.',
  ],
  'home.languagesTitle': ['জনপ্রিয় ভাষা', 'Popular languages'],
  'home.languagesLede': [
    'বিদেশের কাজে কোন ভাষা কতটা দরকার, সেটা এখন এক জায়গায় দেখা যায়। ভাষা বেছে নিলে শুধু সেই শর্তের চাকরিগুলো দেখাবে।',
    'See at a glance which languages overseas jobs ask for. Pick one to see only the jobs that require it.',
  ],

  // ------------------------------------------------- homepage (v3.1.0 hero)
  'home.heroTitleLead': ['যাচাই করা বিদেশি চাকরি খুঁজুন,', 'Find Verified Foreign Jobs & Build'],
  'home.heroTitleAccent': ['গড়ুন আপনার বৈশ্বিক ক্যারিয়ার', 'Your Global Career'],
  'home.heroLede': [
    'নতুন চাকরির খবর, আবেদনের গাইড, ভিসার তথ্য ও দেশভিত্তিক পরামর্শ — বাংলাদেশিদের জন্য সব এক জায়গায়।',
    'Trusted job updates, application guides, visa information and country insights — all in one place for Bangladeshis.',
  ],
  'home.heroTrustSources': ['যাচাই করা সোর্স', 'Verified Sources'],
  'home.heroTrustGuides': ['বাংলাদেশিদের জন্য সহায়ক গাইড', 'Bangladeshi-Friendly Guides'],
  'home.heroTrustFree': ['সবার জন্য ফ্রি ও উন্মুক্ত', 'Free & Open for All'],
  'home.heroTrustSupport': ['আবেদন সহায়তা', 'Application Support'],
  'home.heroTrustSourcesDetail': ['বিশ্বস্ত ও দাপ্তরিক উৎস থেকে', 'From trusted and official sources'],
  'home.heroTrustGuidesDetail': ['ধাপে ধাপে গাইড ও পরামর্শ', 'Guides, tips and step-by-step help'],
  'home.heroTrustFreeDetail': ['কোনো সদস্যতা ফি নেই', 'No membership fee'],
  'home.heroTrustSupportDetail': ['প্রতিটি আবেদনের ধাপের গাইড', 'Guidance for every application step'],
  'home.heroCtaJobs': ['এখনই চাকরি খুঁজুন', 'Find Jobs Now'],
  'home.heroCtaGuide': ['আবেদনের গাইড', 'Application Guide'],
  'home.heroSearchPlaceholder': ['চাকরি বা গাইড খুঁজুন…', 'Search jobs or guides…'],
  'home.heroCategory': ['ক্যাটাগরি', 'Job Category'],
  'home.heroAllCategories': ['সব ক্যাটাগরি', 'All categories'],
  'home.heroCountry': ['দেশ', 'Select Country'],
  'home.heroAllCountries': ['সব দেশ', 'All countries'],
  'home.searchButton': ['চাকরি খুঁজুন', 'Find Jobs'],
  'home.heroChips': ['জনপ্রিয় খোঁজ', 'Popular searches'],
  'home.featureJobs': ['চাকরি দেখুন', 'Browse Jobs'],
  'home.featureJobsText': [
    'দেশ, পেশা ও ভাষা অনুযায়ী ফিল্টার করা যাচাই করা বিজ্ঞপ্তি।',
    'Checked listings, filtered by country, occupation and language.',
  ],
  'home.featureGuides': ['গাইড ও রিসোর্স', 'Guides & Resources'],
  'home.featureGuidesText': [
    'খরচ, কাগজপত্র ও প্রক্রিয়া — ধাপে ধাপে লেখা গাইড।',
    'Costs, documents and procedures, written step by step.',
  ],
  'home.featureVisa': ['ভিসা ও অভিবাসন', 'Visa & Immigration'],
  'home.featureVisaText': [
    'ভিসার ধরন, ওয়ার্ক পারমিট ও অনুমোদিত পথ।',
    'Visa types, work permits and the lawful pathways.',
  ],
  'home.featureCountries': ['দেশ', 'Countries'],
  'home.featureCountriesText': [
    'প্রতিটি গন্তব্য দেশের প্রোফাইল ও কাজের ভাষা।',
    'A profile and working languages for every destination.',
  ],
  'home.featureCommunity': ['কমিউনিটিতে যোগ দিন', 'Join Community'],
  'home.featureCommunityText': [
    'প্রশ্ন করুন, অভিজ্ঞতা ভাগ করুন — গ্রুপ লিংক আসলে যোগ হবে।',
    'Ask questions and share experience — real group links when they exist.',
  ],
  'home.featureSupport': ['FIWFH-কে সহায়তা করুন', 'Support FIWFH'],
  'home.featureSupportText': [
    'আমরা সম্পূর্ণ free service দিই। ভালো লাগলে support করতে পারো — website চালাতে খরচ হয়।',
    'We provide a completely free service. If it helps you, you can support us — running the website costs money.',
  ],
  'home.supportTag': ['স্বেচ্ছায় সাপোর্ট', 'Voluntary support'],
  'home.stepFind': ['সুযোগ খুঁজুন', 'Find Opportunities'],
  'home.stepFindText': [
    'দেশ, পেশা বা ভাষা দিয়ে যাচাই করা বিজ্ঞপ্তি খুঁজুন।',
    'Search checked listings by country, occupation or language.',
  ],
  'home.stepLearn': ['শিখুন ও প্রস্তুত হন', 'Learn & Prepare'],
  'home.stepLearnText': [
    'খরচ, কাগজপত্র ও ভিসার পথ গাইডে পড়ে নিন।',
    'Read the guides on costs, documents and the visa route.',
  ],
  'home.stepApply': ['সরাসরি আবেদন করুন', 'Apply Directly'],
  'home.stepApplyText': [
    'নিয়োগকর্তা বা সরকারি পোর্টালে আবেদন করুন — FIWFH কোনো ফি নেয় না।',
    'Apply to the employer or official portal — FIWFH takes no fee.',
  ],
  'home.visaTitle': ['ভিসা ও অভিবাসন রিসোর্স', 'Visa & migration resources'],
  'home.visaSub': [
    'ভিসার ধরন, ওয়ার্ক পারমিট, বৈধ পথ ও প্রস্থানের আগে করণীয়।',
    'Visa types, work permits, lawful pathways and what to do before departure.',
  ],
  'home.regionsLede': ['অঞ্চল বেছে নিন', 'Or start from a region'],
  'home.communityText': [
    'কমিউনিটিতে যোগ দিন — আমাদের WhatsApp ও Telegram গ্রুপে প্রশ্ন করুন আর চাকরির আপডেট পান।',
    'Join the community — ask questions and get job updates in our WhatsApp and Telegram groups.',
  ],
  'home.communityNote': [
    'গ্রুপগুলো WhatsApp ও Telegram-এ চলে; FIWFH সেগুলো মডারেট করে না এবং প্রতিটি বার্তা পড়তে পারে না।',
    'The groups run on WhatsApp and Telegram; FIWFH does not moderate them and cannot read every message.',
  ],
  'home.communityCta': ['কমিউনিটি পেজ দেখুন', 'Visit the community page'],

  // ------------------------------------------------------------ work routes
  // The middle layer between a country and its jobs. Labels here are shared by
  // the route page, the country panel, the job chips and the category page, so
  // one wording change reaches every surface.
  'route.kicker': ['কর্মপথ', 'Work route'],
  'route.kindLabel': ['ধরন', 'Route type'],
  'route.kind.work-visa': ['ওয়ার্ক ভিসা', 'Work visa'],
  'route.kind.employer-sponsored': ['নিয়োগকর্তা-স্পনসরকৃত', 'Employer-sponsored'],
  'route.kind.training-programme': ['প্রশিক্ষণ কর্মসূচি', 'Training programme'],
  'route.kind.volunteer-service': ['স্বেচ্ছাসেবা', 'Volunteer service'],
  'route.kind.points-based': ['পয়েন্ট-ভিত্তিক', 'Points-based'],
  'route.nature': ['এই কর্মপথটি কী', 'What this route is'],
  'route.eligibility': ['কে আবেদন করতে পারেন', 'Who can apply'],
  'route.education': ['শিক্ষাগত যোগ্যতা', 'Education'],
  'route.language': ['ভাষার প্রয়োজন', 'Language'],
  'route.age': ['বয়স', 'Age'],
  'route.salary': ['বেতন', 'Pay'],
  'route.permit': ['ভিসা ও পারমিট', 'Visa and permit'],
  'route.steps': ['আবেদনের ধাপ', 'Application process'],
  'route.categories': ['এই কর্মপথের কাজের ধরন', 'Job categories on this route'],
  'route.categoryJobs': ['এই ধরনের যাচাইকৃত চাকরি', 'Verified jobs in this category'],
  'route.jobsTitle': ['এই কর্মপথে যাচাইকৃত চাকরি', 'Verified jobs on this route'],
  'route.jobsSub': [
    'শুধু সেই বিজ্ঞপ্তিগুলো দেখানো হচ্ছে যেগুলো এই কর্মপথের সঙ্গে মিলিয়ে যাচাই করা হয়েছে এবং এখনো খোলা।',
    'Only listings checked against this route and still open are shown.',
  ],
  'route.noJobs': [
    'এই কর্মপথে এখন কোনো যাচাইকৃত চাকরি খোলা নেই। নতুন বিজ্ঞপ্তি যাচাই হলে এখানে দেখা যাবে — জায়গা ভরাতে কোনো ভুয়া চাকরি যোগ করা হয় না।',
    'No verified vacancy is open on this route right now. Checked listings appear here when they exist — no fake jobs are added to fill the space.',
  ],
  'route.sources': ['সরকারি তথ্যসূত্র', 'Official information'],
  'route.sourcesNote': [
    'প্রতিটি লিংক সংশ্লিষ্ট সরকারি পোর্টালে নিয়ে যায়। ফি, বেতনসীমা ও সময়সীমা বদলায়, তাই আবেদনের আগে সর্বশেষ সংখ্যা সেখানেই দেখুন।',
    'Every link opens the relevant government portal. Fees, salary thresholds and deadlines change, so check the latest figures there before applying.',
  ],
  'route.warnings': ['আবেদনের আগে জেনে নিন', 'Before you apply'],
  'route.lastChecked': ['কর্মপথের তথ্য যাচাই', 'Route checked'],
  'route.countryRoutes': ['এই দেশের কর্মপথ ও ভিসা', 'Work routes and visa paths in this country'],
  'route.countryRoutesSub': [
    'শুধু সেই কর্মপথগুলো দেখানো হয় যেগুলোর সরকারি সোর্স যাচাই করা হয়েছে। একটি বেছে নিলে যোগ্যতা, পারমিট ও সেই পথের চাকরি দেখা যাবে।',
    'Only routes whose official sources have been checked are listed. Open one to see eligibility, the permit and the jobs on that path.',
  ],
  'route.viewRoute': ['কর্মপথ দেখুন', 'View route'],
  'route.researchTitle': [
    'এই দেশের কর্মপথ এখনো যাচাই করা হয়নি',
    'Work routes for this country are not verified yet',
  ],
  'route.researchBody': [
    'আমরা এই দেশের ভিসা বা ওয়ার্ক পারমিটের ধরন এখনো সরকারি সোর্সে যাচাই করিনি। তাই এখানে কোনো ভিসার নাম অনুমান করে লেখা হয়নি।',
    'We have not yet checked this country’s visa or work-permit categories against an official source, so no visa name is guessed here.',
  ],
  'route.researchNote': [
    'নিচের সরকারি সোর্স থেকে নিজে দেখতে পারেন, অথবা আমাদের কাছে যাচাই করা লিংক পাঠাতে পারেন।',
    'You can check the official sources below yourself, or send us a verified link.',
  ],
  'route.otherRoutes': ['এই দেশের অন্য কর্মপথ', 'Other routes in this country'],
  'route.backToCountry': ['দেশের পাতা', 'Country page'],
  'route.policy': [
    'FIWFH কোনো এজেন্সি নয়, কোনো ফি নেয় না এবং চাকরি বা ভিসার নিশ্চয়তা দেয় না। আবেদন সবসময় মূল নিয়োগকর্তা বা সরকারি সোর্সে।',
    'FIWFH is not an agency, charges no fee and guarantees no job or visa. Always apply through the original employer or official source.',
  ],
  'route.categoryKicker': ['কাজের ধরন', 'Job category'],
  'route.categoryJobsSub': [
    'এই ধরনের কাজের যে বিজ্ঞপ্তিগুলো এই কর্মপথের সঙ্গে যাচাই করা হয়েছে এবং এখনো খোলা আছে।',
    'Listings in this category that were checked against this route and are still open.',
  ],
  'route.categoryEmpty': [
    'এই ধরনের কাজের কোনো যাচাইকৃত বিজ্ঞপ্তি এখন খোলা নেই।',
    'No verified listing in this category is open right now.',
  ],
  'route.openJobs': ['খোলা চাকরি', 'Open jobs'],

  // -------------------------------------------------------- language drawer
  'drawer.languageTitle': ['ভাষা বেছে নিন', 'Choose a language'],
  'drawer.searchLanguages': ['ভাষা খুঁজুন…', 'Search languages…'],
  'drawer.anyLanguage': ['সব ভাষা', 'Any language'],
  'drawer.allJobs': ['সব চাকরি', 'Every job'],
  'drawer.noMatch': ['এই নামে কোনো ভাষা পাওয়া যায়নি।', 'No language matches that name.'],
  'drawer.close': ['ভাষার তালিকা বন্ধ করুন', 'Close the language list'],

  // -------------------------------------------------------------- languages
  // One drawer, two jobs: the site's two interface languages and every job
  // language in the registry. A reader who opens an English page still has to
  // recognise "বাংলা", so language names stay in their own script and are marked
  // `data-native-name`; only these labels and descriptions are translated.
  'langMenu.title': ['ভাষা', 'Language'],
  'langMenu.hint': [
    'সাইটের ভাষা বদলান, অথবা চাকরির ভাষা বেছে নিন।',
    'Change the site language, or pick the language a job requires.',
  ],
  'langMenu.button': ['ভাষা', 'Language'],
  'langMenu.open': ['ভাষা মেনু খুলুন', 'Open the language menu'],
  'langMenu.close': ['ভাষার তালিকা বন্ধ করুন', 'Close the language list'],
  'langMenu.siteLanguage': ['সাইটের ভাষা', 'Site language'],
  'langMenu.jobLanguage': ['চাকরির ভাষা', 'Job language'],
  'langMenu.jobHint': [
    'ভাষা বেছে নিলে শুধু সেই ভাষার চাকরিগুলো দেখাবে।',
    'Picking one shows only the jobs that require it.',
  ],
  'langMenu.bnOnly': ['শুধু বাংলা (ডিফল্ট)', 'Bengali only (default)'],
  'langMenu.enOnly': ['শুধু ইংরেজি', 'English only'],
  'langMenu.bnName': ['বাংলা', 'Bengali'],
  'langMenu.enName': ['ইংরেজি', 'English'],
  'langMenu.allLanguages': ['সব ভাষা', 'All languages'],

  // ------------------------------------------------------------------ theme
  'theme.toggle': ['থিম বদলান', 'Toggle theme'],
  'theme.toDark': ['ডার্ক মোডে দেখুন', 'Switch to dark mode'],
  'theme.toLight': ['লাইট মোডে দেখুন', 'Switch to light mode'],

  // --------------------------------------------------------------- notices
  'notice.preview': [
    'এটি FIWFH-এর পরীক্ষামূলক সংস্করণ। আপনার মতামত আমাদের উন্নত করতে সাহায্য করবে।',
    'This is a preview version of FIWFH. Your feedback will help us improve.',
  ],
  'notice.demo': [
    'ডেমো তথ্য — এটি কোনো আসল চাকরির বিজ্ঞপ্তি নয়।',
    'Demo data — this is not a real job advertisement.',
  ],
  'notice.expired': [
    'এই চাকরির আবেদনের সময়সীমা শেষ হয়েছে।',
    'The application deadline for this job has passed.',
  ],
  'notice.reviewNeeded': [
    'এই চাকরির তথ্য পুরোনো হতে পারে — পুনরায় যাচাই বাকি।',
    'This listing may be out of date — re-verification is pending.',
  ],
  'notice.emptySection': [
    'এই অংশে এখনো কোনো যাচাইকৃত তথ্য প্রকাশ করা হয়নি।',
    'No verified information has been published in this section yet.',
  ],

  // ------------------------------------------------------------- job types
  'jobType.full-time': ['পূর্ণকালীন', 'Full time'],
  'jobType.contract': ['চুক্তিভিত্তিক', 'Contract'],
  'jobType.seasonal': ['মৌসুমি', 'Seasonal'],
  'jobType.part-time': ['খণ্ডকালীন', 'Part time'],

  // --------------------------------------------------------------- guides
  'guide.searchPlaceholder': ['গাইডের নাম বা বিষয় খুঁজুন…', 'Search by guide title or topic…'],
  'guide.noResults': ['কোনো গাইড পাওয়া যায়নি।', 'No guides found.'],
  'guide.checked': ['যাচাই', 'Checked'],
  'guide.updated': ['আপডেট', 'Updated'],
  'guide.bnOnlyTitle': ['এই গাইডটি এখন শুধু বাংলায়', 'This guide is written in Bengali for now'],
  'guide.bnOnlyBody': [
    'গাইডের মূল লেখাটি বাংলায় লেখা। ইংরেজি সংস্করণ পরে যোগ করা হবে।',
    'The article below is in Bengali. An English version will follow.',
  ],
  'guide.readInBn': ['বাংলা পেজে দেখুন', 'Open the Bengali page'],
  'guide.minRead': ['মিনিট পড়া', 'min read'],
  'guide.readGuide': ['গাইডটি পড়ুন', 'Read the guide'],
  'guide.bnOnlyBadge': ['শুধু বাংলায়', 'Bengali only'],
  'guide.disclaimer': [
    'এই গাইড সাধারণ তথ্য, আইনি পরামর্শ নয়। সর্বশেষ নিয়ম সবসময় সংশ্লিষ্ট সরকারি সংস্থা থেকে যাচাই করুন।',
    'This guide is general information, not legal advice. Always confirm the current rule with the official authority.',
  ],

  // --------------------------------------------------------------- footer
  'footer.quickLinks': ['দ্রুত লিংক', 'Quick links'],
  'footer.policies': ['নীতি', 'Policies'],
  'footer.contact': ['যোগাযোগ', 'Contact'],
  'footer.explore': ['ঘুরে দেখুন', 'Explore'],
  'footer.destinations': ['গন্তব্য', 'Destinations'],
  'footer.categories': ['কাজের ধরন', 'Job categories'],
  'footer.aboutUs': ['আমাদের সম্পর্কে', 'About FIWFH'],
  'footer.emailLabel': ['ইমেইল', 'Email'],
  'footer.rights': ['সব তথ্য সাধারণ মানুষের জন্য।', 'Information for everyone.'],
  'footer.disclaimerShort': [
    'FIWFH কোনো রিক্রুটমেন্ট এজেন্সি নয় এবং ইউজারদের কাছ থেকে কোনো টাকা নেয় না।',
    'FIWFH is not a recruitment agency and never charges job seekers.',
  ],

  // -------------------------------------------------------------- account
  // Google is the only way in. The button label stays in English in both
  // languages because it is the exact label the owner specified and it matches
  // Google's own button wording; everything around it is translated.
  'auth.kicker': ['অ্যাকাউন্ট', 'Account'],
  'auth.title': ['আমার প্রোফাইল', 'My Profile'],
  'auth.lede': [
    'Google অ্যাকাউন্ট দিয়ে সাইন ইন করলে আপনার নাম, ইমেইল ও ছবি দেখা যাবে। পাসওয়ার্ড তৈরি করতে হয় না, এবং FIWFH কখনো আপনার Google পাসওয়ার্ড দেখে না।',
    'Signing in with a Google account shows your name, email and picture here. There is no password to create, and FIWFH never sees your Google password.',
  ],
  'auth.signInTitle': ['Google দিয়ে সাইন ইন করুন', 'Sign in with Google'],
  'auth.signInWhy': [
    'কেন অ্যাকাউন্ট? ভবিষ্যতে পছন্দের চাকরি সেভ করা, আবেদনের ইতিহাস রাখা এবং আবেদনের শেষ তারিখের সতর্কতা — সবকিছুর জন্য একটি পরিচয় দরকার। আজকের সব চাকরি ও গাইড অ্যাকাউন্ট ছাড়াই দেখা যায়।',
    'Why an account? Saved jobs, an application history and deadline reminders all need a way to recognise you. Every job and guide on the site stays readable without one.',
  ],
  'auth.cta': ['Continue with Google', 'Continue with Google'],
  'auth.ctaNote': [
    'শুধু Google সাইন-ইন। কোনো ইমেইল-পাসওয়ার্ড, ফোন নম্বর বা অন্য লগইন নেই।',
    'Google sign-in only. There is no email/password, phone or other login.',
  ],
  'auth.signingIn': ['সাইন ইন করা হচ্ছে…', 'Signing you in…'],
  'auth.checking': ['সাইন-ইন অবস্থা দেখা হচ্ছে…', 'Checking your sign-in status…'],
  'auth.signedIn': ['সাইন ইন করা আছে', 'Signed in'],
  'auth.signedOut': ['সাইন ইন করা নেই', 'Signed out'],
  'auth.nameLabel': ['নাম', 'Name'],
  'auth.emailLabel': ['ইমেইল', 'Email'],
  'auth.signOut': ['লগ আউট', 'Log out'],
  'auth.signingOut': ['লগ আউট করা হচ্ছে…', 'Logging you out…'],
  'auth.avatarAlt': ['আপনার Google প্রোফাইল ছবি', 'Your Google profile picture'],
  'auth.dataNote': [
    'আমরা শুধু আপনার নাম, ইমেইল ঠিকানা ও প্রোফাইল ছবি পাই। পাসপোর্ট, বায়োমেট্রিক বা পেমেন্ট তথ্য কখনো চাওয়া হয় না।',
    'We receive only your name, email address and profile picture. No passport, biometric or payment details are ever requested.',
  ],
  'auth.editName': ['নাম সম্পাদনা', 'Edit name'],
  'auth.nameHint': [
    'নাম বদলালে Firebase Auth-এ সংরক্ষিত নাম আপডেট হবে; FIWFH-এর কোনো সার্ভারে কিছু পাঠানো হয় না।',
    'Changing your name updates it in Firebase Auth; nothing is sent to an FIWFH server.',
  ],
  'auth.saveName': ['নাম সংরক্ষণ', 'Save name'],
  'auth.savingName': ['সংরক্ষণ করা হচ্ছে…', 'Saving…'],
  'auth.nameSaved': ['নাম সংরক্ষিত', 'Name saved'],
  'auth.nameRequired': ['নাম লিখুন', 'Enter a name'],
  'auth.nameTooLong': ['নাম ৮০ অক্ষরের বেশি হওয়া যাবে না', 'Name must be 80 characters or fewer'],
  'auth.errorTitle': ['সাইন ইন সম্পন্ন হয়নি', 'Sign-in did not complete'],
  'auth.errPopupBlocked': [
    'ব্রাউজার পপআপ আটকে দিয়েছে। আবার চেষ্টা করুন অথবা পপআপ অনুমতি দিন।',
    'The browser blocked the popup. Try again, or allow popups for this site.',
  ],
  'auth.errPopupClosed': [
    'সাইন ইন বাতিল হয়েছে। আবার চেষ্টা করতে পারেন।',
    'Sign-in was cancelled. You can try again.',
  ],
  'auth.errUnauthorizedDomain': [
    'এই ডোমেইনটি Firebase-এ অনুমোদিত নয়। সাইট মালিককে Authorized domains তালিকায় এটি যোগ করতে হবে।',
    'This domain is not authorised in Firebase. The site owner has to add it to the Authorized domains list.',
  ],
  'auth.errOperationNotAllowed': [
    'Firebase প্রজেক্টে Google সাইন-ইন চালু নেই। সাইট মালিককে Authentication → Sign-in method-এ Google চালু করতে হবে।',
    'Google sign-in is not enabled in the Firebase project. The site owner has to enable it under Authentication → Sign-in method.',
  ],
  'auth.errNetwork': [
    'নেটওয়ার্ক সমস্যা হয়েছে। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
    'There was a network problem. Check your connection and try again.',
  ],
  'auth.errTooManyRequests': [
    'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
    'Too many attempts. Please wait a moment and try again.',
  ],
  'auth.errTimeout': [
    'সাইন ইন করতে বেশি সময় লাগছে। Google উইন্ডোটি বন্ধ হয়ে গেলে আবার চেষ্টা করুন।',
    'Sign-in is taking longer than expected. If the Google window closed, please try again.',
  ],
  'auth.errUnknown': [
    'সাইন ইন করা যায়নি। আবার চেষ্টা করুন; সমস্যা থাকলে যোগাযোগ করুন।',
    'Sign-in could not be completed. Try again, and contact us if it keeps failing.',
  ],
  'auth.errRedirect': [
    'Google থেকে ফেরার পর সাইন ইন সম্পন্ন করা যায়নি। দয়া করে আবার চেষ্টা করুন।',
    'Sign-in could not be completed after returning from Google. Please try again.',
  ],
  'auth.errRedirectNull': [
    'Google থেকে ফিরে এসেও সাইন ইন তথ্য পাওয়া যায়নি। দয়া করে আবার "Continue with Google" চাপুন।',
    'Google returned to FIWFH but the sign-in result was not found. Please try "Continue with Google" again.',
  ],
  'auth.unconfiguredTitle': ['Google সাইন-ইন এখনো চালু হয়নি', 'Google sign-in is not configured yet'],
  'auth.unconfiguredText': [
    'এই ডিপ্লয়মেন্টে Firebase কনফিগারেশন নেই, তাই বাটনটি নিষ্ক্রিয়। মালিক Firebase প্রজেক্ট ও Google প্রোভাইডার যোগ করলে এটি চালু হবে — কোনো ভুয়া লগইন দেখানো হয় না।',
    'This deployment has no Firebase configuration, so the button is disabled. It starts working once the owner adds the Firebase project and the Google provider — nothing is simulated in the meantime.',
  ],
  // ------------------------------------------------------- welcome / onboarding
  'welcome.title': ['FIWFH-এ স্বাগতম', 'Welcome to FIWFH'],
  'welcome.lede': [
    'আন্তর্জাতিক চাকরির সুযোগ খুঁজুন এবং আপনার বৈশ্বিক ক্যারিয়ার গড়ে তুলুন।',
    'Find international job opportunities and build your global career.',
  ],
  'welcome.description': [
    'বিনামূল্যে অ্যাকাউন্ট তৈরি করে চাকরি সংরক্ষণ, পছন্দের দেশ নির্বাচন এবং ব্যক্তিগত Dashboard ব্যবহার করুন।',
    'Create a free account to save jobs, manage your preferences and access your personal dashboard.',
  ],
  'welcome.google': ['Google দিয়ে Continue করুন', 'Continue with Google'],
  'welcome.explore': ['লগইন ছাড়াই ওয়েবসাইট দেখুন', 'Explore without signing in'],
  'welcome.privacy': [
    'চালিয়ে যাওয়ার মাধ্যমে আপনি FIWFH-এর Terms এবং Privacy Policy সম্পর্কে অবগত হচ্ছেন।',
    "By continuing, you agree to FIWFH's Terms and acknowledge its Privacy Policy.",
  ],
  'welcome.terms': ['Terms', 'Terms'],
  'welcome.privacyLink': ['Privacy Policy', 'Privacy Policy'],
  'welcome.close': ['বন্ধ করুন', 'Close'],
  'welcome.open': ['সাইন ইন করুন', 'Sign in'],
  'welcome.accountNote': [
    'নতুন ব্যবহারকারী Google দিয়ে অ্যাকাউন্ট তৈরি করেন; আগের ব্যবহারকারীরা একই বাটন দিয়ে সাইন ইন করেন। FIWFH কখনো আপনার Google পাসওয়ার্ড পায় না।',
    'New users create an account with Google; returning users sign in with the same button. FIWFH never receives your Google password.',
  ],
  'welcome.loading': ['সাইন ইন করা হচ্ছে…', 'Signing you in…'],
  'welcome.intro': ['বিশ্বজুড়ে ক্যারিয়ারের সুযোগ খুঁজুন এবং পছন্দের চাকরি প্রোফাইলে সেভ করুন।', 'Explore global career opportunities and save jobs to your profile.'],
  'welcome.or': ['অথবা', 'or'],
  'welcome.free': [
    'চাকরি দেখা সবসময় বিনামূল্য — কোনো অ্যাকাউন্টের প্রয়োজন নেই।',
    'Browsing jobs is always free and does not require an account.',
  ],
  'welcome.secure': ['আপনার Google অ্যাকাউন্ট দিয়ে নিরাপদে সাইন ইন করুন।', 'Sign in securely with your Google account.'],
  'welcome.redirecting': ['Google-এ পাঠানো হচ্ছে…', 'Redirecting to Google…'],
  'welcome.support': ['চাকরি সেভ করতে ও প্রোফাইল পরিচালনা করতে সাইন ইন করুন।', 'Sign in to save jobs and manage your profile.'],
  'welcome.dialogLabel': ['FIWFH-এ সাইন ইন', 'Sign in to FIWFH'],
  'theme.light': ['লাইট মোড', 'Light Mode'],
  'theme.dark': ['ডার্ক মোড', 'Dark Mode'],
  'theme.label': ['থিম', 'Theme'],
  // ------------------------------------------------------ user account areas
  'user.signInRequired': ['সেভ করতে সাইন ইন করুন', 'Sign in to save'],
  'user.save': ['সেভ করুন', 'Save'],
  'user.saved': ['সংরক্ষিত', 'Saved'],
  'user.saving': ['সংরক্ষণ করা হচ্ছে…', 'Saving…'],
  'user.savedOk': ['সংরক্ষিত হয়েছে', 'Saved successfully'],
  'user.unsavedOk': ['সংরক্ষণ বাতিল হয়েছে', 'Removed from saved jobs'],
  'user.favorite': ['পছন্দ', 'Favorite'],
  'user.favorited': ['পছন্দ তালিকায় আছে', 'Favorited'],
  'user.favoriteOk': ['পছন্দ তালিকায় যোগ হয়েছে', 'Added to favorites'],
  'user.unfavoriteOk': ['পছন্দ তালিকা থেকে বাদ দেওয়া হয়েছে', 'Removed from favorites'],
  'user.error': ['একটি সমস্যা হয়েছে', 'Something went wrong'],
  'user.checking': ['অ্যাকাউন্ট যাচাই করা হচ্ছে…', 'Checking your account…'],
  'user.noAccess': ['এই তথ্য দেখতে সাইন ইন করুন', 'Sign in to view this information'],
  'user.signInLink': ['সাইন ইন করুন', 'Sign in'],
  'user.emptySaved': ['এখনো কোনো চাকরি সংরক্ষণ করেননি', 'No saved jobs yet'],
  'user.emptyFavorites': ['এখনো কোনো পছন্দের চাকরি নেই', 'No favorite jobs yet'],
  'user.available': ['উপলব্ধ', 'Available'],
  'user.unavailable': ['আর উপলব্ধ নয়', 'No longer available'],
  'user.expired': ['মেয়াদোত্তীর্ণ', 'Expired'],
  'user.dashboard': ['ড্যাশবোর্ড', 'Dashboard'],
  'user.savedJobs': ['সংরক্ষিত চাকরি', 'Saved jobs'],
  'user.favorites': ['পছন্দের চাকরি', 'Favorite jobs'],
  'user.alerts': ['জব অ্যালার্ট', 'Job alerts'],
  'user.career': ['ক্যারিয়ার প্রস্তুতি', 'Career readiness'],
  'user.settings': ['অ্যাকাউন্ট সেটিংস', 'Account settings'],
  'user.signOut': ['লগ আউট', 'Log out'],
  'user.account': ['আমার অ্যাকাউন্ট', 'My account'],
  'user.profileSummary': ['প্রোফাইল সারসংক্ষেপ', 'Profile summary'],
  'user.prefCountries': ['পছন্দের দেশ', 'Preferred countries'],
  'user.prefOccupations': ['পছন্দের পেশা', 'Preferred occupations'],
  'user.prefCategories': ['পছন্দের কাজের ধরন', 'Preferred job categories'],
  'user.savePrefs': ['পছন্দ সংরক্ষণ', 'Save preferences'],
  'user.prefsSaved': ['পছন্দ সংরক্ষিত', 'Preferences saved'],
  'user.alertsEnableLabel': ['অ্যালার্ট চালু রাখুন', 'Enable alerts'],
  'user.alertsHelp': ['এটি অপেক্ষা-তালিকা (waitlist): ইমেইল পাঠানো চালু হলে আপনার পছন্দ অনুযায়ী নতুন চাকরির খবর পাবেন। এখনো কোনো ইমেইল পাঠানো হচ্ছে না।', 'This is a waitlist: once email sending starts, you will get new-job emails matching your choices. No email is being sent yet.'],
  'user.notifEmpty': ['এখনো কোনো নোটিফিকেশন নেই', 'No notifications yet'],
  'user.notifHistory': ['নোটিফিকেশন ইতিহাস', 'Notification history'],
  'user.notifNoDelivery': ['বিতরণ পরিষেবা সংযুক্ত নেওয়ায় নোটিফিকেশন পাঠানো হয়নি', 'No notifications delivered because a delivery service is not connected'],
  'user.careerTitle': ['ক্যারিয়ার প্রস্তুতি ও দক্ষতার ফাঁক', 'Career readiness and skill gap'],
  'user.careerIntro': ['আপনার তথ্য FIWFH-এর যাচাই করা পেশার তথ্যের সাথে তুলনা করা হয়। এটি কোনো যোগ্যতা বা ভিসার সিদ্ধান্ত নয়।', 'Your information is compared with verified FIWFH occupation data. This is not an eligibility or visa decision.'],
  'user.edu': ['শিক্ষা', 'Education'],
  'user.qual': ['যোগ্যতা ও সার্টিফিকেট', 'Qualifications and certificates'],
  'user.exp': ['কাজের অভিজ্ঞতা', 'Work experience'],
  'user.skills': ['দক্ষতা', 'Skills'],
  'user.lang': ['ভাষা দক্ষতা', 'Language ability'],
  'user.licenses': ['লাইসেন্স বা নিবন্ধন', 'Licenses or registration'],
  'user.targetCountries': ['লক্ষ্য দেশ', 'Target countries'],
  'user.targetOccupations': ['লক্ষ্য পেশা', 'Target occupations'],
  'user.saveCareer': ['তথ্য সংরক্ষণ ও বিশ্লেষণ', 'Save and analyse'],
  'user.careerSaved': ['তথ্য সংরক্ষিত', 'Information saved'],
  'user.careerReport': ['প্রস্তুতি প্রতিবেদন', 'Readiness report'],
  'user.matched': ['আপনার তথ্যের সাথে মেলে', 'Matches your information'],
  'user.gaps': ['সম্ভাব্য ফাঁক', 'Potential gaps'],
  'user.unknown': ['অজানা', 'Unknown'],
  'user.notVerified': ['যাচাই করা হয়নি', 'Not verified'],
  'user.evidence': ['প্রমাণ', 'Evidence'],
  'user.noGuarantee': ['এটি কোনো চাকরি, ভিসা বা যোগ্যতার গ্যারান্টি নয়। অফিসিয়াল সোর্সে সবকিছু নিশ্চিত করুন।', 'This is not a job, visa or eligibility guarantee. Confirm everything on the official source.'],
  'user.needSignIn': ['বিশ্লেষণ দেখতে সাইন ইন করুন', 'Sign in to view the analysis'],
  'user.noEvidence': ['এই বিষয়ে কোনো যাচাইকৃত তথ্য FIWFH-এ নেই', 'No verified FIWFH information is available for this item'],
  'user.reportEmpty': ['বিশ্লেষণের জন্য প্রথমে আপনার তথ্য সংরক্ষণ করুন', 'Save your information first to see an analysis'],
  'user.userProvided': ['আপনার দেওয়া তথ্য', 'Information you provided'],
  'user.officialRequirement': ['সোর্সে উল্লেখিত তথ্য', 'Information stated in the source'],
  'user.dataCorrupt': ['আপনার সংরক্ষিত তথ্য পড়া যায়নি। কিছু পরিবর্তন করা হয়নি।', 'Your saved data could not be read. Nothing was changed.'],
  'user.selectOccupation': ['বিশ্লেষণ দেখতে অন্তত একটি লক্ষ্য পেশা নির্বাচন করুন', 'Select at least one target occupation to see the analysis'],
  'user.textTooLong': ['এক বা একাধিক ঘরে লেখা অনেক দীর্ঘ। সংক্ষিপ্ত করে আবার চেষ্টা করুন।', 'One or more fields are too long. Shorten them and try again.'],
  'user.alertsOff': ['অ্যালার্ট বন্ধ আছে', 'Alerts are off'],
  'user.alertsOnNoDelivery': ['পছন্দ সংরক্ষিত হয়েছে — ইমেইল চালু হলে খবর পাবেন', 'Preferences saved — you will get emails once sending starts'],
  'user.alertVisitorTitle': ['Email-এ জব অ্যালার্ট নিন', 'Get job alerts by email'],
  'user.alertVisitorHelp': ['নতুন job publish হলে আপনার বাছাই করা দেশ বা sector-এর সঙ্গে মিললে প্রতিদিনের digest email পাবেন। Google অ্যাকাউন্ট লাগবে না — শুধু email দিন।', 'When a new job is published that matches a country or sector you pick, you get a daily digest email. No Google account needed — just your email.'],
  'user.alertEmail': ['Email ঠিকানা', 'Email address'],
  'user.alertSubscribe': ['Subscribe করুন', 'Subscribe'],
  'user.alertSubscribed': ['Subscribe সম্পন্ন — মিললে নতুন job-এর email পাবেন।', 'Subscribed — matching new jobs will be emailed to you.'],
  'user.alertInvalidEmail': ['সঠিক email ঠিকানা দিন।', 'Please enter a valid email address.'],
  'user.alertSubscribeError': ['এখন subscribe করা গেল না। আবার চেষ্টা করুন।', 'Could not subscribe right now. Please try again.'],
  'user.alertUnsubscribed': ['Alert বন্ধ করা হয়েছে। আর email পাবেন না।', 'Alerts turned off. You will not receive more emails.'],
  'user.alertUnsubscribeError': ['লিংকটি কাজ করল না। আবার চেষ্টা করুন বা আমাদের জানান।', 'That link did not work. Please try again or let us know.'],
  'user.alertDeliveryOn': ['Email digest চালু আছে — নতুন মিললে email পাবেন।', 'Email digest is on — matching new jobs will be emailed.'],
  'user.alertDeliveryOff': ['আপনি অপেক্ষা-তালিকায় আছেন: ইমেইল পাঠানো চালু হলে নতুন চাকরির খবর পাবেন। এখনো ইমেইল যাচ্ছে না।', 'You are on the waitlist: once email sending starts you will get new-job emails. No email is being sent yet.'],
  'nav.scholarships': ['স্কলারশিপ', 'Scholarships'],
  'nav.careerMatching': ['ক্যারিয়ার ম্যাচিং', 'Career matching'],
  'scholarships.title': ['স্কলারশিপ', 'Scholarships'],
  'scholarships.intro': ['বিভিন্ন দেশের সরকারি ও আন্তর্জাতিক scholarship programme-এর যাচাই করা তালিকা। প্রতিটি তথ্য official source থেকে নেওয়া — আবেদনের আগে মূল পেজে তারিখ ও যোগ্যতা আবার যাচাই করুন।', 'A verified list of government and international scholarship programmes. Every fact comes from the official source — re-check dates and eligibility on the official page before applying.'],
  'scholarships.deadline': ['আবেদনের শেষ তারিখ', 'Application deadline'],
  'scholarships.eligibility': ['যোগ্যতা', 'Eligibility'],
  'scholarships.covers': ['কী কী কভার করে', 'What it covers'],
  'scholarships.levels': ['পড়াশোনার স্তর', 'Study levels'],
  'scholarships.apply': ['Official apply page', 'Official apply page'],
  'scholarships.checked': ['শেষ যাচাই', 'Last checked'],
  'scholarships.backAll': ['সব scholarship', 'All scholarships'],
  'support.copyNumber': ['নম্বর কপি করুন', 'Copy number'],
  'support.copied': ['কপি হয়েছে', 'Copied'],
  'support.payNote': ['এটা স্বেচ্ছায় website maintenance support। চাকরি পাওয়ার জন্য কোনো টাকা নয়, কোনো guarantee নেই। Support না করলেও FIWFH-এর সব সার্ভিস সম্পূর্ণ free থাকবে।', 'This is voluntary support for website maintenance. It is not a fee for a job and comes with no guarantee. Everything on FIWFH stays completely free whether you support us or not.'],
  'support.numberCopied': ['নম্বর কপি হয়েছে', 'Number copied'],
  'scholarships.disclaimer': ['FIWFH scholarship দেয় না এবং আবেদনও করে না — এটি শুধু তথ্য সংগ্রহ। কোনো scholarship-এই জায়গা বা নির্বাচনের গ্যারান্টি নেই।', 'FIWFH does not offer or apply for scholarships — this is information only. No scholarship guarantees a place or selection.'],
  'careerMatch.title': ['ক্যারিয়ার ম্যাচিং', 'Career matching'],
  'careerMatch.intro': ['আপনার শিক্ষা, অভিজ্ঞতা, ভাষা ও দক্ষতা লিখুন — সাইটের প্রকাশিত চাকরিগুলোর লেখা শর্তের সঙ্গে মিলিয়ে দেখাব কোনগুলো আপনার তথ্যের সঙ্গে বেশি মিলে, আর ভবিষ্যতে কোন যোগ্যতা বাড়ালে মিল বাড়তে পারে।', 'Write your education, experience, languages and skills — we compare them with the written requirements of published jobs on this site, show which ones line up best, and what to build next time.'],
  'careerMatch.education': ['সর্বোচ্চ শিক্ষা', 'Highest education'],
  'careerMatch.years': ['কাজের অভিজ্ঞতা (বছর)', 'Work experience (years)'],
  'careerMatch.languages': ['যে ভাষাগুলো জানেন', 'Languages you know'],
  'careerMatch.level': ['ভাষার স্তর (বাছাই করা সব ভাষার জন্য)', 'Language level (for all selected)'],
  'careerMatch.skills': ['দক্ষতা (comma দিয়ে আলাদা করে লিখুন)', 'Skills (separated by commas)'],
  'careerMatch.countries': ['পছন্দের দেশ (খালি রাখলে সব দেশ)', 'Preferred countries (leave empty for all)'],
  'careerMatch.submit': ['মিল দেখুন', 'See my matches'],
  'careerMatch.strongTitle': ['আপনার তথ্যের সঙ্গে বেশি মিল', 'Stronger matches for you'],
  'careerMatch.partialTitle': ['কিছু ঘাটতি আছে এমন চাকরি', 'Jobs with some gaps'],
  'careerMatch.adviceTitle': ['ভবিষ্যতের জন্য পরামর্শ', 'What to build next'],
  'careerMatch.deadline': ['আবেদনের শেষ তারিখ', 'Application deadline'],
  'careerMatch.viewJob': ['চাকরি দেখুন', 'View job'],
  'careerMatch.noResults': ['কোনো চাকরি পাওয়া যায়নি — পছন্দ বদলে আবার চেষ্টা করুন।', 'No jobs found — try different choices.'],
  'careerMatch.seeAllJobs': ['সব চাকরি দেখুন', 'See all jobs'],
  'careerMatch.eduAligned': ['শিক্ষার যোগ্যতা মিলেছে', 'Education lines up'],
  'careerMatch.expAligned': ['অভিজ্ঞতার স্তর মিলেছে', 'Experience level lines up'],
  'careerMatch.langAligned': ['ভাষার শর্ত মিলেছে', 'Language requirements line up'],
  'careerMatch.eduBelow': ['এই চাকরিতে শিক্ষার স্তর বেশি চাওয়া হয়েছে', 'This job asks for a higher education level'],
  'careerMatch.expBelow': ['এই চাকরিতে অভিজ্ঞতা বেশি চাওয়া হয়েছে', 'This job asks for more experience'],
  'careerMatch.langMissing': ['এই ভাষা চাওয়া হয়েছে', 'Language asked for'],
  'careerMatch.langWeaker': ['এই ভাষায় স্তর বাড়ানো দরকার', 'This language needs a higher level'],
  'careerMatch.skillsMatched': ['মিলেছে এমন দক্ষতা', 'Matching skills'],
  'user.storageCloud': ['সংরক্ষণ: আপনার অ্যাকাউন্টে — অন্য ডিভাইসে দেখা যাবে', 'Storage: in your account — visible on other devices'],
  'user.storageLocal': ['সংরক্ষণ: শুধু এই ব্রাউজারে — অন্য ডিভাইসে দেখা যাবে না', 'Storage: this browser only — not visible on other devices'],
  'user.storageMigrated': ['পুরনো ব্রাউজার তথ্য ক্লাউডে সরানো হয়েছে', 'Previous browser data was moved to the cloud'],
  'user.preferencesTitle': ['দেশ ও ভাষার পছন্দ', 'Country and language preferences'],
  'user.preferencesIntro': ['আপনার পছন্দের দেশ ও পেশা সংরক্ষিত হয় এবং ড্যাশবোর্ডে দেখানো হয়।', 'Your preferred countries and occupations are saved and shown on the dashboard.'],
  'user.siteLanguageNote': ['সাইটের ভাষা পৃষ্ঠার ENG / BN বাটন দিয়ে বদলান; এই পছন্দ শুধু এই ব্রাউজারে মনে রাখা হয়।', 'Change the site language with the ENG / BN buttons on the page; that choice is remembered only in this browser.'],
  'user.savedOkShort': ['সংরক্ষিত', 'Saved'],
  'user.savedRemovedShort': ['সরানো হয়েছে', 'Removed'],
  'page.dashboardDesc': ['আপনার FIWFH অ্যাকাউন্টের সারসংক্ষেপ। মালিক স্থায়ী ডেটা স্টোর কনফিগার না করলে তথ্য ব্রাউজারেই থাকে।', 'Your FIWFH account summary. Your data stays in your browser unless a persistent store is configured by the site owner.'],
  'page.savedDesc': ['আপনি পরে দেখার জন্য সংরক্ষণ করা চাকরি। নিজের তালিকা দেখতে সাইন ইন করুন।', 'Jobs you saved for later. Sign in to see your own list.'],
  'page.favoritesDesc': ['আপনার পছন্দের চাকরি — সংরক্ষিত চাকরি থেকে আলাদা একটি তালিকা।', 'Your favorite jobs, kept separately from saved jobs.'],
  'account.availableNow': ['এখন ব্যবহার করতে পারেন', 'Available now'],
  'account.availableIntro': ['নিচের কাজগুলো আপনার অ্যাকাউন্টে এখনই করা যায়।', 'These things work in your account now.'],
  'account.savedNow': ['চাকরি সংরক্ষণ ও পছন্দের তালিকা — আলাদা দুটি তালিকা, সাইন ইন করা প্রতিটি ব্যবহারকারীর জন্য আলাদা।', 'Save jobs and keep a separate list of favorites, each private to the signed-in user.'],
  'account.dashboardNow': ['ড্যাশবোর্ডে প্রোফাইল, সংরক্ষিত চাকরি এবং পছন্দের এক ঝলক।', 'A dashboard with your profile, saved jobs and favorites at a glance.'],
  'account.prefsNow': ['দেশ ও পেশার পছন্দ সংরক্ষণ করা যায়।', 'You can save preferred countries and occupations.'],
  'account.alertsNow': ['অ্যালার্টের পছন্দ সংরক্ষিত হয়; ইমেইল পাঠানো চালু না হওয়া পর্যন্ত কোনো বার্তা পাঠানো হয় না।', 'Alert preferences are saved; no message is sent until email sending starts.'],
  'account.careerNow': ['ক্যারিয়ার প্রস্তুতি যাচাইকৃত প্রমাণের সাথে তুলনা করে — কোনো যোগ্যতার সিদ্ধান্ত নয়।', 'Career readiness compares your information with verified evidence — it is not an eligibility decision.'],
  'account.stillPlanned': ['এখনো পরিকল্পনা', 'Still planned'],
  'account.plannedIntro': ['নিচের দুটি এখনো তৈরি হয়নি। কোনো তারিখ প্রতিশ্রুতি দেওয়া হয় না।', 'The two items below are not built yet. No date is promised.'],
  'account.plannedHistory': ['আবেদনের ইতিহাস', 'Application history'],
  'account.plannedHistoryText': ['কোথায় কবে আবেদন করেছেন, নিজের জন্য লিখে রাখার ব্যবস্থা।', 'A way to record where and when you applied, for your own reference.'],
  'account.plannedReminders': ['মেয়াদ শেষের সতর্কতা', 'Deadline reminders'],
  'account.plannedRemindersText': ['শুধু আপনি চাইলে আবেদনের শেষ তারিখের আগে মনে করিয়ে দেওয়া — বিতরণ পরিষেবা ছাড়া এটি সম্ভব নয়।', 'A reminder before a deadline, only if you ask — this needs a delivery service first.'],
  'account.hubIntro': ['আপনার FIWFH অ্যাকাউন্ট, সংরক্ষিত চাকরি ও পছন্দ এক জায়গায় পরিচালনা করুন।', 'Manage your FIWFH account, saved jobs and preferences from one place.'],
  'account.cardProfileDesc': ['আপনার Google প্রোফাইল তথ্য ও নাম দেখুন এবং সম্পাদনা করুন।', 'View and edit the name and details Google provides.'],
  'account.cardFavoritesDesc': ['আপনার পছন্দের চাকরি আলাদা তালিকায় রাখুন।', 'Keep the jobs you favour in a separate list.'],
  'account.cardCommunityDesc': ['অফিসিয়াল চ্যানেল ও কমিউনিটি লিংক দেখুন।', 'See the official channels and community links.'],
  'account.cardSettingsDesc': ['প্রোফাইল নাম ও অ্যাকাউন্ট সেটিংস সম্পাদনা করুন।', 'Edit your display name and account details.'],
  'account.cardCareerPrefsDesc': ['লক্ষ্য পেশা ও দেশ নির্বাচন করে প্রস্তুতি দেখুন।', 'Choose target occupations and countries to see your readiness.'],
  'account.editProfile': ['প্রোফাইল সম্পাদনা', 'Edit Profile'],
  'account.storageLabel': ['ডেটা সংরক্ষণ', 'Data storage'],
  'community.whatsappChannel': ['WhatsApp চ্যানেল', 'WhatsApp channel'],
  'community.telegramChannel': ['Telegram চ্যানেল', 'Telegram channel'],
  'community.telegramGroup': ['Telegram আলোচনা গ্রুপ', 'Telegram discussion group'],
  'community.notConfigured': ['এই চ্যানেলটি এখনো কনফিগার করা হয়নি', 'This channel is not configured yet'],
  'community.realLinksOnly': ['শুধু real আমন্ত্রণ লিংক যোগ করা হবে; অনুমান করা লিংক কখনো দেখানো হবে না', 'Only genuine invitation links will be added; guessed links are never shown'],
  'community.rulesTitle': ['কমিউনিটি নিয়ম', 'Community rules'],
  'community.safetyTitle': ['নিরাপত্তা ও প্রতারণা সতর্কতা', 'Safety and scam awareness'],
  'community.moderationTitle': ['সমস্যা জানানো', 'Reporting a problem'],
  'community.moderationText': ['তৃতীয় পক্ষের Telegram বা WhatsApp গ্রুপ FIWFH মডারেট করে না এবং সেখানে পোস্ট করা প্রতিটি বার্তা FIWFH পড়তে পারে না। নিয়ম ভাঙা পোস্ট রিপোর্ট পেজ বা ইমেইলে জানান। FIWFH কোনো ফি নেয় না এবং কোনো চাকরি বা ভিসার গ্যারান্টি দেয় না।', 'FIWFH does not moderate the third-party Telegram or WhatsApp groups and cannot read every message posted there. Report rule-breaking posts through the Report page or email. FIWFH never charges a fee and gives no job or visa guarantee.'],
} satisfies Record<string, [string, string]>;

export type UIKey = keyof typeof D;

export function t(lang: Lang, key: UIKey): string {
  const entry = D[key];
  if (!entry) return String(key);
  return lang === 'bn' ? entry[0] : entry[1];
}

/**
 * Header navigation labels.
 *
 * Kept as its own helper because the nav is the one place where a label must
 * stay short enough for the bar; the mobile panel uses the same value, so the
 * two never disagree.
 */
export function navLabel(lang: Lang, key: UIKey): string {
  return t(lang, key);
}

/** Both languages of one key, for copy that needs them side by side. */
export function tb(key: UIKey): { bn: string; en: string } {
  const entry = D[key];
  return { bn: entry[0], en: entry[1] };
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

/**
 * Work-route kind labels ("Work visa", "Volunteer service" …).
 *
 * Kept here for the same reason as job types: one table, one fallback. The raw
 * id is returned when a new kind has no label yet, so a route can never render
 * an empty badge.
 */
const ROUTE_KIND_KEYS = {
  'work-visa': 'route.kind.work-visa',
  'employer-sponsored': 'route.kind.employer-sponsored',
  'training-programme': 'route.kind.training-programme',
  'volunteer-service': 'route.kind.volunteer-service',
  'points-based': 'route.kind.points-based',
} as const satisfies Record<string, UIKey>;

export function routeKindLabel(lang: Lang, kind: string): string {
  const key = (ROUTE_KIND_KEYS as Record<string, UIKey | undefined>)[kind];
  return key ? t(lang, key) : kind;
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
 * Bengali pages use Bengali digits consistently.
 */
export function countLabel(lang: Lang, n: number, kind: CountKind): string {
  const noun = COUNT_NOUNS[kind];
  if (lang === 'en') return `${n} ${n === 1 ? noun.en[0] : noun.en[1]}`;
  return `${toBnDigits(n)}টি ${noun.bn}`;
}

/** "5 days left" / "1 day left" / "৫ দিন বাকি". */
export function daysLeftLabel(lang: Lang, n: number): string {
  if (lang === 'en') return `${n} ${n === 1 ? 'day' : 'days'} left`;
  return `${toBnDigits(n)} দিন বাকি`;
}

/** Reading time for a guide body, rounded up and never below one minute. */
export function readingTimeLabel(lang: Lang, words: number): string {
  const minutes = Math.max(1, Math.round(words / 180));
  return `${lang === 'bn' ? toBnDigits(minutes) : minutes} ${t(lang, 'guide.minRead')}`;
}
