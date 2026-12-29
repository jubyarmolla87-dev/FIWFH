/**
 * Long-form static page content (Bengali + English).
 * Kept in one file so legal and policy wording can be reviewed in one place.
 */

export interface StaticPage {
  slug: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  bodyBn: string;
  bodyEn: string;
  updatedAt: string;
}

export const STATIC_PAGES: StaticPage[] = [
  /* ------------------------------------------------------------------ about */
  {
    slug: 'about',
    titleBn: 'FIWFH সম্পর্কে',
    titleEn: 'About FIWFH',
    descriptionBn: 'FIWFH কী, কেন বানানো হয়েছে এবং আমরা কী নীতি মেনে চলি।',
    descriptionEn: 'What FIWFH is, why it exists and the principles we follow.',
    updatedAt: '2026-12-19',
    bodyBn: `
<p><strong>FIWFH</strong> (Free International Work Finding Helper, বাংলায় “ফিউফ”) একটি ফ্রি তথ্যপ্ল্যাটফর্ম। এর একমাত্র কাজ, বিদেশে কাজ করতে ইচ্ছুক বাংলাদেশিদের জন্য বিভিন্ন দেশের চাকরির তথ্য এক জায়গায়, বাংলায়, গুছিয়ে দেওয়া।</p>

<h2>পরিচালনায়</h2>
<p>FIWFH পরিচালনা করেন <strong>আব্দুল্লাহ</strong>। এটি একটি সম্পূর্ণ ফ্রি সেবা, আমরা কোনো এজেন্সি নই, চাকরি বা ভিসার জন্য কারো কাছ থেকে টাকা নিই না এবং কোনো নিশ্চয়তাও দিই না।</p>
<p>📍 ঠিকানা: কালাচাঁদপুর, গুলশান-২, ঢাকা-১২১২</p>

<h2>কেন এই সাইট</h2>
<p>বিদেশে চাকরির তথ্য এখন ছড়িয়ে আছে ফেসবুক গ্রুপ, এজেন্সির পোস্ট, বিভিন্ন ওয়েবসাইট আর সরকারি অফিসে। অনেক তথ্য ভুয়া, অনেক পুরোনো, আর প্রায় কিছুই বাংলায় গোছানো নয়। ফলে সাধারণ মানুষ হয় বিভ্রান্ত হন, নয়তো অতিরিক্ত টাকা খোয়ান।</p>
<p>আমরা চাই একজন মানুষ যেন নিজে থেকেই তথ্য যাচাই করে, সঠিক সোর্সে আবেদন করতে পারে এবং প্রতারণার ফাঁদে না পড়ে।</p>

<h2>আমরা কী করি</h2>
<ul>
  <li>প্রকাশ্যে পাওয়া চাকরির তথ্য খুঁজে বের করি।</li>
  <li>সেই তথ্য যাচাইয়ের চেষ্টা করি এবং কতটুকু যাচাই হয়েছে তা স্পষ্ট করে লিখি।</li>
  <li>মূল সোর্সের লিংক দিই, যাতে আপনি নিজে আবেদন করতে পারেন।</li>
  <li>সরকারি প্রক্রিয়া, খরচ ও প্রতারণা চেনার বিষয়ে গাইড লিখি।</li>
</ul>

<h2>আমরা কী করি না</h2>
<ul>
  <li>আমরা কোনো রিক্রুটমেন্ট এজেন্সি নই।</li>
  <li>আমরা আবেদন প্রক্রিয়া করি না, ভিসার ব্যবস্থা করি না।</li>
  <li>আমরা চাকরি বা ভিসার কোনো নিশ্চয়তা দিই না।</li>
  <li>আমরা ইউজারদের কাছ থেকে কোনো টাকা নিই না।</li>
  <li>আমরা কারো পাসপোর্ট, জাতীয় পরিচয়পত্র বা সিভি সংগ্রহ করি না।</li>
</ul>

<h2>যোগাযোগ</h2>
<p>ইমেইল: <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a>, ভুল তথ্য, সন্দেহজনক চাকরি বা প্রতারণার খবর জানাতে এই ঠিকানায় লিখুন, অথবা <a href="/bn/contact/">যোগাযোগ পেজ</a> ব্যবহার করুন।</p>
<h2>কেউ আমাদের নামে টাকা চাইলে</h2>
<p>FIWFH কখনো চাকরি/ভিসার জন্য টাকা চায় না। কেউ আমাদের নাম, লোগো বা ছবি ব্যবহার করে টাকা চাইলে টাকা দেবেন না। সঙ্গে সঙ্গে <a href="/bn/report/">রিপোর্ট করুন</a> এবং প্রয়োজনে BMET (জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো), BOESL (বাংলাদেশ ওভারসিজ এমপ্লয়মেন্ট অ্যান্ড সার্ভিসেস লিমিটেড) বা নিকটস্থ থানায় অভিযোগ করুন। এজেন্সির লাইসেন্স যাচাই করুন BMET-এর অফিসিয়াল সাইটে, সরকারি চাকরির খবর দেখুন BOESL-এর অফিসিয়াল সাইটে।</p>
<h2>আমাদের নীতি</h2>
<p>সাইট চালানোর খরচ ভবিষ্যতে বিজ্ঞাপন বা স্পন্সরড লিস্টিং থেকে উঠতে পারে। সেক্ষেত্রে স্পষ্টভাবে “Sponsored” লেবেল দেওয়া হবে। স্পন্সরশিপ কখনোই যাচাইয়ের ফলাফল বদলাবে না।</p>
<p>কোনো তথ্যে ভুল পেলে বা সন্দেহ হলে আমাদের জানান, আমরা যাচাই করে সংশোধন করব।</p>
`,
    bodyEn: `
<p><strong>FIWFH</strong> (Free International Work Finding Helper) is a free information platform. Its only purpose is to collect overseas job information for Bangladeshi job seekers and present it in one place, in Bengali, in a structured way.</p>

<h2>Who runs FIWFH</h2>
<p>FIWFH is run by <strong>আব্দুল্লাহ</strong>. It is a completely free service, we are not an agency, we never take money for a job or visa, and we give no guarantee.</p>
<p>📍 Location: Kalachandpur, Gulshan-2, Dhaka-1212</p>

<h2>Why this site exists</h2>
<p>Overseas job information is scattered across Facebook groups, agency posts, websites and government offices. Much of it is fake, much is outdated, and almost none of it is organised in Bengali. Ordinary people end up confused, or they lose money to intermediaries.</p>
<p>We want people to be able to check the evidence themselves, apply to the right source, and avoid scams.</p>

<h2>What we do</h2>
<ul>
  <li>We find publicly available job information.</li>
  <li>We try to verify it and state clearly how much has been verified.</li>
  <li>We link to the original source so you can apply yourself.</li>
  <li>We publish guides on official procedures, costs and scam awareness.</li>
</ul>

<h2>What we never do</h2>
<ul>
  <li>We are not a recruitment agency.</li>
  <li>We do not process applications or arrange visas.</li>
  <li>We do not guarantee jobs or visas.</li>
  <li>We never charge job seekers.</li>
  <li>We never collect passports, national ID cards or CVs.</li>
</ul>

<h2>Contact</h2>
<p>Email: <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a>, write to report wrong information, a suspicious job or a scam, or use the <a href="/contact/">contact page</a>.</p>
<h2>If someone asks for money in our name</h2>
<p>FIWFH never asks for money for a job or visa. If anyone uses our name, logo or photos to ask for money, do not pay. <a href="/report/">Report it to us</a> at once, and if needed complain to BMET (Bureau of Manpower, Employment and Training), BOESL (Bangladesh Overseas Employment and Services Ltd) or your nearest police station. Verify agency licences on BMET's official site and check government job notices on BOESL's official site.</p>
<h2>Our principles</h2>
<p>Running costs may later be covered by advertising or clearly labelled sponsored listings. Sponsorship never changes a verification result.</p>
<p>If you find an error or something suspicious, tell us and we will review it.</p>
`,
  },

  /* ------------------------------------------------------------- disclaimer */
  {
    slug: 'disclaimer',
    titleBn: 'ডিসক্লেইমার',
    titleEn: 'Disclaimer',
    descriptionBn: 'FIWFH-এর দায়সীমা, আমাদের ভূমিকা এবং তথ্য ব্যবহারের শর্ত।',
    descriptionEn: 'The limits of FIWFH liability, our role and how information may be used.',
    updatedAt: '2026-11-11',
    bodyBn: `
<div class="alert alert-warning"><strong>সংক্ষেপে</strong><p>আমরা শুধু তথ্য খুঁজে সাজিয়ে দিই। আমরা কোনো এজেন্সি নই, কোনো টাকা নিই না, কোনো নিশ্চয়তা দিই না। সিদ্ধান্ত ও দায় আপনার নিজের।</p></div>

<h2>১. আমাদের ভূমিকা</h2>
<p>FIWFH একটি তথ্যসেবা। আমরা প্রকাশ্যে পাওয়া চাকরির বিজ্ঞপ্তি সংগ্রহ করি, যাচাইয়ের চেষ্টা করি এবং মূল সোর্সের লিংকসহ প্রকাশ করি। আমরা কোনো চাকরির আবেদন গ্রহণ, প্রক্রিয়াকরণ বা সুপারিশ করি না।</p>

<h2>২. কোনো টাকা নেওয়া হয় না</h2>
<p>এই সাইটের কোনো তথ্য দেখার জন্য, আবেদন করতে সাহায্যের জন্য বা কোনো চাকরি পাওয়ার জন্য আমরা ইউজারদের কাছ থেকে কোনো টাকা, উপহার বা সুবিধা নিই না। কেউ যদি FIWFH-এর নাম ব্যবহার করে টাকা চায়, সেটি প্রতারণা, আমাদের জানান।</p>

<h2>৩. যাচাই মানে নিশ্চয়তা নয়</h2>
<p>“স্তর A” বা “স্তর B” মানে আমরা পাওয়া সোর্স ও তথ্য যাচাই করেছি, এতটুকুই। এর অর্থ এই নয় যে:</p>
<ul>
  <li>চাকরিটি এখনো খালি আছে,</li>
  <li>আপনি নির্বাচিত হবেন,</li>
  <li>ভিসা অনুমোদিত হবে,</li>
  <li>নিয়োগকর্তা সঠিকভাবে আচরণ করবেন,</li>
  <li>কোনো খরচ বৈধ বা সঠিক।</li>
</ul>

<h2>৪. তথ্যের নির্ভুলতা</h2>
<p>আমরা সর্বোচ্চ চেষ্টা করি তথ্য সঠিক রাখতে। তবে সোর্সে ভুল থাকলে, বিজ্ঞপ্তি বদলে গেলে বা সময়ের সাথে পরিস্থিতি বদলালে আমরা দায়ী থাকব না। আবেদনের আগে অবশ্যই মূল সোর্সে গিয়ে সব তথ্য নিজে যাচাই করুন।</p>

<h2>৫. টাকা ও কাগজপত্র</h2>
<p>কোনো চাকরি বা ভিসার জন্য কাউকে অগ্রিম টাকা দেবেন না, পাসপোর্ট জমা দেবেন না, যতক্ষণ না আপনি নিজে এজেন্সির লাইসেন্স ও চুক্তি যাচাই করেছেন। এ বিষয়ে সিদ্ধান্ত সম্পূর্ণ আপনার নিজের।</p>

<h2>৬. তৃতীয় পক্ষের সাইট</h2>
<p>আমাদের পেজে থাকা লিংকগুলো বাইরের ওয়েবসাইটে নিয়ে যায়। সেই সাইটগুলোর কনটেন্ট, নিরাপত্তা বা নীতির জন্য আমরা দায়ী নই।</p>

<h2>৭. আইনি পরামর্শ নয়</h2>
<p>এই সাইটের কোনো লেখা আইনি বা অভিবাসন বিষয়ক পেশাদার পরামর্শ নয়। সরকারি নিয়ম, ফি ও প্রক্রিয়া জানতে সংশ্লিষ্ট সরকারি সংস্থার সাথে যোগাযোগ করুন।</p>

<h2>৮. ভবিষ্যতে বিজ্ঞাপন</h2>
<p>সাইট চালানোর খরচ ভবিষ্যতে বিজ্ঞাপন বা স্পন্সরড লিস্টিং থেকে উঠতে পারে। সেগুলো স্পষ্ট লেবেল করা হবে এবং কোনো যাচাইয়ের ফলাফল পরিবর্তন করবে না।</p>
`,
    bodyEn: `
<div class="alert alert-warning"><strong>In short</strong><p>We collect and organise information. We are not an agency, we never take money, and we guarantee nothing. The decision and the risk are yours.</p></div>

<h2>1. Our role</h2>
<p>FIWFH is an information service. We collect publicly available job advertisements, try to verify them, and publish them with links to the original source. We do not accept, process or endorse applications.</p>

<h2>2. We never take money</h2>
<p>We do not charge job seekers for viewing information, for help applying, or for getting a job. If anyone asks for money in the name of FIWFH, that is fraud, please report it.</p>

<h2>3. Verification is not a guarantee</h2>
<p>“Level A” or “Level B” means we checked the available sources and information, nothing more. It does not mean the vacancy is still open, that you will be selected, that a visa will be granted, that the employer will behave properly, or that any cost is lawful.</p>

<h2>4. Accuracy</h2>
<p>We try hard to keep information accurate, but we are not liable if a source is wrong, an advertisement changes, or circumstances change. Always confirm everything on the original source before applying.</p>

<h2>5. Money and documents</h2>
<p>Never pay money in advance or hand over your passport until you have personally verified the agency licence and the contract. That decision is entirely yours.</p>

<h2>6. Third-party sites</h2>
<p>Links on this site lead to external websites. We are not responsible for their content, security or policies.</p>

<h2>7. Not legal advice</h2>
<p>Nothing here is legal or immigration advice. For official rules, fees and procedures, contact the relevant government authority.</p>

<h2>8. Advertising in future</h2>
<p>Running costs may later be covered by advertising or clearly labelled sponsored listings. These will always be labelled and will never change a verification result.</p>
`,
  },

  /* ---------------------------------------------------------------- privacy */
  {
    slug: 'privacy',
    titleBn: 'প্রাইভেসি নীতি',
    titleEn: 'Privacy Policy',
    descriptionBn: 'FIWFH কী তথ্য সংগ্রহ করে, কী করে না এবং আপনার তথ্য কীভাবে ব্যবহৃত হয়।',
    descriptionEn: 'What data FIWFH collects, what it does not collect, and how your information is used.',
    updatedAt: '2026-12-24',
    bodyBn: `
<h2>১. সংক্ষেপে</h2>
<p>FIWFH-তে কোনো পাসওয়ার্ড-ভিত্তিক অ্যাকাউন্ট নেই। /profile/ পেজে শুধু Google দিয়ে সাইন-ইন করা যায়; এতে চাকরি সেভ করা, পছন্দের তালিকা, ড্যাশবোর্ড, পছন্দের দেশ ও পেশা এবং ক্যারিয়ার প্রস্তুতির তথ্য নিজের জন্য রাখা যায়। Google আমাদের আপনার নাম, ইমেইল ঠিকানা ও প্রোফাইল ছবি দেয়। আপনার ব্যক্তিগত তথ্য Firebase Authentication-এ থাকে এবং Firebase Firestore-এ শুধু আপনার নিজের UID-এর অধীনে (/users/{UID}) সংরক্ষিত হয়, অন্য ব্যবহারকারী সেটি দেখতে বা বদলাতে পারে না। আপনার অ্যাকাউন্টের এই তথ্য বিজ্ঞাপনে পাঠানো হয় না; বিজ্ঞাপন কুকি কীভাবে কাজ করে তা ৫ নম্বর অংশে বলা আছে। আমরা পাসপোর্ট, জাতীয় পরিচয়পত্র, ব্যাংক তথ্য বা সিভি সংগ্রহ করি না।</p>

<h2>২. আমরা যা সংগ্রহ করি না</h2>
<ul>
  <li>ঠিকানা বা ফোন নম্বর (যোগাযোগ ফর্মে আপনি নিজে না দিলে)</li>
  <li>নাম বা ইমেইল, শুধু তখনই পাই, যদি আপনি Google দিয়ে সাইন-ইন করেন বা নিজে ইমেইল করেন</li>
  <li>পাসপোর্ট বা জাতীয় পরিচয়পত্রের তথ্য</li>
  <li>ব্যাংক বা মোবাইল ব্যাংকিং তথ্য</li>
  <li>সিভি বা ছবি</li>
  <li>পাসওয়ার্ড (কোনো পাসওয়ার্ড সিস্টেমই নেই)</li>
</ul>

<h2>৩. যোগাযোগ ও রিপোর্ট ফর্ম</h2>
<p>যোগাযোগ বা রিপোর্ট করতে আপনি হয় ইমেইল করতে পারেন, নয়তো ফর্ম ব্যবহার করতে পারেন। ফর্মটি তৃতীয় পক্ষের সেবা (যেমন Google Forms) দিয়ে পরিচালিত হতে পারে। সেক্ষেত্রে আপনার দেওয়া তথ্য সেই সেবা প্রদানকারীর নিজস্ব প্রাইভেসি নীতির অধীনে সংরক্ষিত হয়। ফর্মে অপ্রয়োজনীয় ব্যক্তিগত তথ্য দেবেন না।</p>

<h2>৪. বিশ্লেষণ (analytics)</h2>
<p>সাইটটি কতজন ব্যবহার করছেন তা বোঝার জন্য আমরা Google Analytics 4 (G-MH19HFP8FF) ব্যবহার করি। ট্যাগটি শুধু পাবলিক পেজে একবার লোড হয়; প্রোফাইল, ড্যাশবোর্ড, সংরক্ষিত চাকরি, পছন্দ, অ্যালার্ট ও ক্যারিয়ার প্রস্তুতির মতো ব্যক্তিগত পেজে এটি লোড হয় না। আমরা GA4-এ সংরক্ষণ (storage) বন্ধ রেখেছি, Google সিগন্যাল ও বিজ্ঞাপন-ব্যক্তিগতকরণ সিগন্যাল পাঠাই না, এবং কোনো ইমেইল, নাম, UID, অ্যাকাউন্ট তথ্য বা ফর্মের তথ্য পাঠাই না। কোনো কাস্টম ইভেন্ট বা কনভার্জন ট্র্যাকিং সেট করা নেই। ঐচ্ছিক কুকি-মুক্ত Cloudflare Web Analytics beacon-ও থাকতে পারে; সেটিও শুধু ট্র্যাফিক পরিমাপ করে।</p>

<h2>৫. বিজ্ঞাপন (Google AdSense) ও তৃতীয় পক্ষের কুকি</h2>
<p>সাইট চালানোর খরচ মেটাতে আমরা Google AdSense-এর মাধ্যমে বিজ্ঞাপন দেখাতে পারি। Googleসহ তৃতীয় পক্ষের বিজ্ঞাপনদাতারা (third-party vendors) কুকি ব্যবহার করে আপনার এই সাইটে বা অন্য সাইটে আগের ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে। Google-এর বিজ্ঞাপন কুকি (যেমন DART কুকি) ব্যবহারের মাধ্যমে Google ও তার অংশীদাররা আপনার ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে পারে।</p>
<p>আপনি চাইলে ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ করতে পারেন: Google-এর <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Ads Settings</a> থেকে, অথবা <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>-তে গিয়ে তৃতীয় পক্ষের বিজ্ঞাপনদাতাদের কুকি বন্ধ করে। এছাড়া ব্রাউজারের সেটিংস থেকে কুকি বন্ধ বা মুছে ফেলতে পারেন; তাতে সাইটের মূল সেবা ব্যবহারে সমস্যা হবে না। বিজ্ঞাপনদাতারা আপনার অ্যাকাউন্টের তথ্য (নাম, ইমেইল, সংরক্ষিত চাকরি) পায় না।</p>

<h2>৬. বাহ্যিক লিংক</h2>
<p>চাকরির “আবেদন করুন” বাটনে ক্লিক করলে আপনি মূল সোর্সের ওয়েবসাইটে চলে যাবেন। সেখানে আপনার তথ্য কীভাবে ব্যবহৃত হয়, তা সেই সাইটের নীতিতে নির্ধারিত। আমরা সেই তথ্য পাই না।</p>

<h2>৭. শিশুদের তথ্য</h2>
<p>এই সাইট ১৮ বছরের কম বয়সীদের জন্য নয় এবং আমরা শিশুদের কাছ থেকে সচেতনভাবে কোনো তথ্য সংগ্রহ করি না।</p>

<h2>৮. আপনার অধিকার</h2>
<p>আপনি যদি ইমেইলে কিছু পাঠিয়ে থাকেন এবং সেটি মুছে ফেলতে চান, আমাদের ইমেইলে জানান। আমরা যুক্তিসঙ্গত সময়ের মধ্যে সেই বার্তা মুছে ফেলার চেষ্টা করব।</p>

<h2>৯. প্রথম-দর্শনের স্বাগতম বার্তা</h2>
<p>প্রথমবার সাইটে এলে আমরা একটি স্বাগতম ডায়ালগ দেখাই, যাতে Google দিয়ে অ্যাকাউন্ট তৈরি বা সাইন-ইন করা সহজ হয়। আপনি “লগইন ছাড়াই ওয়েবসাইট দেখুন”, বন্ধ বা Escape দিয়ে এটি বন্ধ করতে পারেন। “একবার দেখা” পছন্দটি আপনার ব্রাউজারে <code>fiwfh_welcome_seen</code> নামক একটি সাধারণ flag হিসেবে রাখা হয়। এতে কোনো UID, ইমেইল বা ব্যক্তিগত তথ্য থাকে না। কোনো ব্যক্তিগত কাজের সময় আপনি সাইন-ইন বাটনে চাপ দিলে একই ডায়ালগ আবার খোলে, কিন্তু স্বয়ংক্রিয়ভাবে নয়।</p>

<h2>১০. অ্যাকাউন্ট তৈরি, সার্ভিস প্রদানকারী ও ডেটা রাখা</h2>
<p>Google দিয়ে Continue করলে Google নতুন ব্যবহারকারীর জন্য অ্যাকাউন্ট তৈরি করে এবং পুরনো ব্যবহারকারীকে একই UID দিয়ে সাইন-ইন করে। FIWFH কখনো আপনার Google পাসওয়ার্ড পায় না। অ্যাকাউন্টের তথ্য Firebase Authentication-এ, আর আপনার সংরক্ষিত চাকরি, পছন্দ ও ক্যারিয়ার তথ্য Firebase Firestore-এ শুধু আপনার নিজের UID-এর অধীনে রাখা হয়। আমরা Google, Firebase (Google Cloud), GA4 এবং বিজ্ঞাপনের জন্য Google AdSense-এর মতো তৃতীয় পক্ষের সেবা ব্যবহার করি; এছাড়া ঐচ্ছিক Cloudflare Analytics থাকতে পারে। অ্যাকাউন্ট বা ডেটা মুছে ফেলতে চাইলে আমাদের ইমেইল করুন; আমরা যুক্তিসঙ্গত সময়ের মধ্যে অনুরোধটি যাচাই করে ডেটা মুছে ফেলব। কুকি ও ব্যক্তিগতকৃত বিজ্ঞাপন ব্রাউজারের সেটিংস এবং Google Ads Settings থেকে নিয়ন্ত্রণ করা যায়।</p>

<h2>১১. পরিবর্তন</h2>
<p>এই নীতি সময় সময় আপডেট হতে পারে। উল্লেখযোগ্য পরিবর্তন হলে সাইটে জানানো হবে।</p>
`,
    bodyEn: `
<h2>1. In short</h2>
<p>FIWFH has no password account. /profile/ offers Google sign-in only. It lets you save jobs, keep a separate favourites list, use a dashboard, store preferred countries and occupations, and keep career-readiness information. Google provides your display name, email address and profile picture. Your identity is held in Firebase Authentication; the data you save is stored in Cloud Firestore only under your own UID (/users/{UID}) and cannot be read or changed by another user. None of this account data is sent to advertising; how advertising cookies work is explained in section 5 below. We do not collect passports, national ID cards, bank details or CVs.</p>

<h2>2. What we do not collect</h2>
<ul>
  <li>Your address or phone number (unless you choose to send it)</li>
  <li>Your name or email, only if you sign in with Google or email us yourself</li>
  <li>Passport or national ID information</li>
  <li>Bank or mobile banking details</li>
  <li>CVs or photographs</li>
  <li>Passwords (there is no password system)</li>
</ul>

<h2>3. Contact and report forms</h2>
<p>You can contact us by email or by using a form. The form may be hosted by a third-party service (for example Google Forms). In that case the information you submit is stored under that provider’s own privacy policy. Do not submit unnecessary personal information.</p>

<h2>4. Analytics</h2>
<p>We use Google Analytics 4 (G-MH19HFP8FF) to understand how many people use the site. The tag loads once on public pages only; it is never loaded on private account pages (profile, dashboard, saved jobs, favourites, preferences, alerts and career readiness). Storage is disabled, Google signals and ad-personalisation signals are off, and we send no email address, name, Firebase UID, account data or form input. No custom events or conversion tracking are configured. An optional cookie-free Cloudflare Web Analytics beacon may also be present; it measures traffic only.</p>

<h2>5. Advertising (Google AdSense) and third-party cookies</h2>
<p>To cover running costs we may show advertising through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies (such as the DART cookie) enables Google and its partners to serve ads based on your visits to this site and other sites on the internet.</p>
<p>You may opt out of personalised advertising by visiting <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>, or opt out of third-party vendor cookies at <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>. You can also block or delete cookies in your browser settings; the core service will still work. Advertisers do not receive your account data (name, email or saved jobs).</p>

<h2>6. External links</h2>
<p>Clicking “Apply at original source” takes you to another website. How your information is handled there is governed by that site’s policy. We do not receive it.</p>

<h2>7. Children</h2>
<p>This site is not intended for anyone under 18, and we do not knowingly collect information from children.</p>

<h2>8. Your rights</h2>
<p>If you have emailed us and want your message deleted, tell us and we will make a reasonable effort to remove it.</p>

<h2>9. First-visit welcome</h2>
<p>On a first visit we show a welcome dialog that makes it easy to create an account or sign in with Google. You can close it, press Escape, or choose “Explore without signing in”. The one-time dismissal is stored in your browser as a simple <code>fiwfh_welcome_seen</code> flag; it contains no UID, email or personal data. Clicking a Sign in control later opens the same dialog, but it never reappears automatically.</p>

<h2>10. Account creation, service providers and retention</h2>
<p>Google handles account creation for new users and sign-in for returning users under the same Firebase UID. FIWFH never receives your Google password. Identity data is held by Firebase Authentication; saved jobs, favourites, preferences and career information are held in Cloud Firestore only under your own UID. Third-party providers include Google, Firebase (Google Cloud), GA4 and Google AdSense for advertising; an optional Cloudflare analytics beacon may also be present. To delete your account or data, email us; we will verify the request and delete the data within a reasonable time. Cookies and personalised ads can be controlled from your browser settings and Google Ads Settings.</p>

<h2>11. Changes</h2>
<p>This policy may be updated from time to time. Significant changes will be announced on the site.</p>
`,
  },

  /* ------------------------------------------------------------------ terms */
  {
    slug: 'terms',
    titleBn: 'শর্তাবলি',
    titleEn: 'Terms and Conditions',
    descriptionBn: 'FIWFH ব্যবহারের শর্ত।',
    descriptionEn: 'Terms for using FIWFH.',
    updatedAt: '2026-12-24',
    bodyBn: `
<h2>১. সম্মতি</h2>
<p>এই ওয়েবসাইট ব্যবহার করার অর্থ আপনি এই শর্তাবলিতে সম্মত হয়েছেন। সম্মত না হলে সাইটটি ব্যবহার করা থেকে বিরত থাকুন।</p>

<h2>২. সেবার ধরন</h2>
<p>FIWFH শুধু তথ্য প্রকাশ করে। এটি কোনো নিয়োগ সংস্থা, ভিসা পরামর্শদাতা বা আইনি সেবা নয়। সাইটে থাকা তথ্য কোনো চাকরি, ভিসা বা চুক্তির প্রস্তাব নয়।</p>

<h2>৩. ব্যবহারের অনুমতি</h2>
<p>আপনি ব্যক্তিগত, অ-বাণিজ্যিক উদ্দেশ্যে সাইটের তথ্য দেখতে ও শেয়ার করতে পারেন। অনুমতি ছাড়া নয়:</p>
<ul>
  <li>পুরো সাইট বা বড় অংশ স্বয়ংক্রিয়ভাবে কপি বা স্ক্র্যাপ করা,</li>
  <li>আমাদের নাম ব্যবহার করে প্রতারণা করা,</li>
  <li>ভুয়া রিপোর্ট বা স্প্যাম পাঠানো,</li>
  <li>সাইটের কোনো অংশ বিক্রি করা বা নিজের নামে প্রকাশ করা।</li>
</ul>

<h2>৪. তথ্যের উৎস ও স্বত্ব</h2>
<p>চাকরির মূল বিজ্ঞপ্তির স্বত্ব সংশ্লিষ্ট নিয়োগকর্তা বা প্রকাশকের। আমরা নিজের ভাষায় সারাংশ ও তথ্য সাজিয়ে প্রকাশ করি এবং মূল সোর্সের লিংক দিই। কোনো স্বত্বাধিকারী আপত্তি করলে আমরা সংশ্লিষ্ট কনটেন্ট সরিয়ে নেব।</p>

<h2>৫. দায়সীমা</h2>
<p>সাইটটি “যেমন আছে তেমন” ভিত্তিতে প্রদান করা হয়। কোনো তথ্য ব্যবহার করে নেওয়া সিদ্ধান্ত, খরচ বা ক্ষতির জন্য FIWFH দায়ী থাকবে না। বিস্তারিত <a href="/disclaimer/">ডিসক্লেইমার</a>-এ দেখুন।</p>

<h2>৬. রিপোর্ট</h2>
<p>ভুল বা সন্দেহজনক তথ্য পেলে আমাদের জানান। যাচাইয়ের পর আমরা সংশোধন, সতর্কতা যোগ বা অপসারণ করতে পারি।</p>

<h2>৭. পাবলিক ব্যবহার ও অ্যাকাউন্ট</h2>
<p>হোমপেজ, চাকরি খোঁজা, চাকরির বিবরণ, দেশ, পেশা, গাইড ও কমিউনিটি সহ সব পাবলিক তথ্য কোনো অ্যাকাউন্ট ছাড়াই দেখা যায়। Google দিয়ে অ্যাকাউন্ট তৈরি বা সাইন-ইন করা সম্পূর্ণ ঐচ্ছিক; এটি শুধু চাকরি সংরক্ষণ, পছন্দের তালিকা, ড্যাশবোর্ড ও ব্যক্তিগত পছন্দের মতো ব্যক্তিগতকৃত সুবিধার জন্য। প্রথম দর্শনে দেখা স্বাগতম বার্তা বন্ধ করে বা “লগইন ছাড়াই ওয়েবসাইট দেখুন” বেছে পাবলিক ব্যবহার চালিয়ে নেওয়া যায়।</p>

<h2>৮. পরিবর্তন</h2>
<p>শর্তাবলি যেকোনো সময় পরিবর্তিত হতে পারে। পরিবর্তনের পর সাইট ব্যবহার চালিয়ে গেলে নতুন শর্ত প্রযোজ্য হবে।</p>
`,
    bodyEn: `
<h2>1. Acceptance</h2>
<p>By using this website you agree to these terms. If you do not agree, please do not use the site.</p>

<h2>2. Nature of the service</h2>
<p>FIWFH publishes information only. It is not a recruitment agency, visa consultant or legal service. Nothing on the site is an offer of a job, visa or contract.</p>

<h2>3. Permitted use</h2>
<p>You may read and share the information for personal, non-commercial use. You may not:</p>
<ul>
  <li>scrape or bulk-copy the site,</li>
  <li>use our name to commit fraud,</li>
  <li>send fake reports or spam,</li>
  <li>sell or republish any part of the site as your own.</li>
</ul>

<h2>4. Source and ownership</h2>
<p>The original job advertisements belong to the relevant employer or publisher. We publish our own summaries and link to the original source. If a rights holder objects, we will remove the material.</p>

<h2>5. Limitation of liability</h2>
<p>The site is provided “as is”. FIWFH is not liable for decisions, costs or losses arising from the use of the information. See the <a href="/disclaimer/">Disclaimer</a> for details.</p>

<h2>6. Reports</h2>
<p>If you find incorrect or suspicious information, tell us. After review we may correct, annotate or remove it.</p>

<h2>7. Public use and accounts</h2>
<p>All public information, the homepage, job search, job details, countries, occupations, guides and community pages, stays available without an account. Creating an account or signing in with Google is entirely optional and is only needed for personalised features such as saved jobs, favourites, the dashboard and personal preferences. You can close the first-visit welcome dialog or choose “Explore without signing in” and keep browsing freely.</p>

<h2>8. Changes</h2>
<p>These terms may change at any time. Continued use after a change means you accept the new terms.</p>
`,
  },

  /* ------------------------------------------------------------------ help */
  {
    slug: 'help',
    titleBn: 'সাহায্য ও সাধারণ প্রশ্ন',
    titleEn: 'Help and FAQ',
    descriptionBn: 'FIWFH ব্যবহার নিয়ে সাধারণ প্রশ্নের উত্তর।',
    descriptionEn: 'Answers to common questions about using FIWFH.',
    updatedAt: '2026-12-19',
    bodyBn: `
<h2>FIWFH কি চাকরি দেয়?</h2>
<p>না। আমরা কোনো চাকরি দিই না, আবেদন করিয়ে দিই না। আমরা শুধু তথ্য খুঁজে সাজিয়ে দিই, আর আপনি মূল সোর্সে নিজে আবেদন করেন।</p>

<h2>এটা কি সত্যিই ফ্রি?</h2>
<p>হ্যাঁ। তথ্য দেখা, সার্চ করা বা আমাদের সাথে যোগাযোগ করা, সবকিছু ফ্রি। আমরা ইউজারদের কাছ থেকে কোনো টাকা নিই না।</p>

<h2>“স্তর A” আর “স্তর B” কী?</h2>
<p>এগুলো আমাদের যাচাইয়ের মাত্রা। স্তর A মানে তথ্যটি সরাসরি প্রাথমিক সোর্স (যেমন নিয়োগকর্তার অফিসিয়াল পেজ বা সরকারি পোর্টাল) থেকে পাওয়া। স্তর B মানে অনুমোদিত সোর্স ও অতিরিক্ত প্রমাণ দিয়ে মিলিয়ে দেখা হয়েছে। বিস্তারিত <a href="/verified/">যাচাই নীতি</a> পেজে।</p>

<h2>চাকরি পুরোনো হলে কী হয়?</h2>
<p>আবেদনের শেষ তারিখ পার হলে চাকরিটি তালিকা থেকে সরে যায়। সরাসরি লিংকে ঢুকলে “মেয়াদ শেষ” লেখা দেখাবে।</p>

<h2>আমার চাকরি কীভাবে যোগ করাব?</h2>
<p>আমাদের ইমেইলে মূল বিজ্ঞপ্তির লিংক পাঠান। আমরা যাচাই করে দেখব, যাচাইযোগ্য হলে সাইটে যোগ করা হবে। কোনো টাকা লাগবে না।</p>

<h2>কেউ টাকা চাইছে, কী করব?</h2>
<p>টাকা দেবেন না। এজেন্সির লাইসেন্স BMET-এ যাচাই করুন। প্রতারণার শিকার হলে আমাদের <a href="/report/">রিপোর্ট</a> পেজে জানান।</p>

<h2>ভিসা পেতে কত খরচ?</h2>
<p>দেশ ও ভিসার ধরন অনুযায়ী খরচ আলাদা এবং সরকার সময় সময় পরিবর্তন করে। চাকরিতে বেতন না থাকলে একই দেশ ও কাজের চাকরি থেকে স্পষ্ট 'আনুমানিক' লিখে ধারণা দেওয়া হয়; খরচের সংখ্যা অনুমান করা হয় না। সঠিক তথ্যের জন্য BMET ও সংশ্লিষ্ট দূতাবাসের অফিসিয়াল সোর্স দেখুন।</p>

<h2>আমার তথ্য কি নিরাপদ?</h2>
<p>চাকরি দেখতে অ্যাকাউন্ট লাগে না, সব পাবলিক তথ্য সাইন-ইন ছাড়াই দেখা যায়। চাইলে Google দিয়ে সাইন-ইন করে চাকরি সেভসহ ব্যক্তিগত সুবিধা ব্যবহার করা যায়; এতে আলাদা পাসওয়ার্ড লাগে না এবং FIWFH কখনো আপনার Google পাসওয়ার্ড পায় না। আমরা পাসপোর্টের তথ্য সংগ্রহ করি না। বিস্তারিত <a href="/privacy/">প্রাইভেসি নীতি</a>-তে।</p>
`,
    bodyEn: `
<h2>Does FIWFH give jobs?</h2>
<p>No. We do not provide jobs or process applications. We organise information so you can apply directly to the original source.</p>

<h2>Is it really free?</h2>
<p>Yes. Browsing, searching and contacting us is free. We never charge job seekers.</p>

<h2>What are Level A and Level B?</h2>
<p>They describe how much we verified. Level A means the information came directly from a primary source such as an employer’s official page or a government portal. Level B means it was cross-checked against an authorised source with supporting evidence. See the <a href="/verified/">verification policy</a>.</p>

<h2>What happens when a job is old?</h2>
<p>Once the deadline passes, the job is removed from listings. Opening the direct link shows a “closed” notice.</p>

<h2>How do I add my job?</h2>
<p>Email us the link to the original advertisement. We will review it, and publish it if it can be verified. There is no charge.</p>

<h2>Someone is asking me for money. What should I do?</h2>
<p>Do not pay. Verify the agency licence with BMET. If you have been targeted, use our <a href="/report/">report</a> page.</p>

<h2>How much does a visa cost?</h2>
<p>Costs vary by country and visa type and change over time. Salary figures not stated in a job are shown only as a clearly labelled estimate from similar published jobs in the same country and sector; costs are never guessed. Check BMET and the relevant embassy’s official source.</p>

<h2>Is my information safe?</h2>
<p>You do not need an account to browse jobs, all public information is available without signing in. If you want, you can sign in with Google to save jobs and use personal features; there is no separate password, and FIWFH never receives your Google password. We do not collect passport data. See the <a href="/privacy/">privacy policy</a>.</p>
`,
  },

  /* --------------------------------------------------------------- contact */
  {
    slug: 'contact',
    titleBn: 'যোগাযোগ',
    titleEn: 'Contact',
    descriptionBn: 'FIWFH-এর সাথে যোগাযোগের উপায়।',
    descriptionEn: 'How to contact FIWFH.',
    updatedAt: '2026-11-11',
    bodyBn: `
<p>যেকোনো সময় মেসেজ পাঠাতে পারেন, আমরা লাইনে থাকলে উত্তর দেব। সাধারণত ২৪ ঘণ্টার মধ্যে সাড়া দেওয়ার চেষ্টা করি, তবে এটি কোনো নিশ্চয়তা নয়।</p>

<h2>কী নিয়ে লিখতে পারেন</h2>
<ul>
  <li>সাইটের কোনো তথ্যে ভুল বা পুরোনো তথ্য</li>
  <li>নতুন চাকরির বিজ্ঞপ্তির লিংক</li>
  <li>সন্দেহজনক বা প্রতারণামূলক বিজ্ঞপ্তি</li>
  <li>সাইট ব্যবহারে সমস্যা বা পরামর্শ</li>
</ul>

<h2>যা পাঠাবেন না</h2>
<ul>
  <li>পাসপোর্ট, জাতীয় পরিচয়পত্র বা ব্যাংক তথ্যের ছবি</li>
  <li>সিভি বা ব্যক্তিগত ছবি</li>
  <li>পাসওয়ার্ড বা ওটিপি কোড</li>
  <li>টাকার লেনদেনের প্রমাণ (আমরা টাকা নিই না)</li>
</ul>

<h2>ইমেইল</h2>
<p><a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a></p>
<p>আরও কী করলে ভালো হবে জানাতে <a href="/bn/feedback/">মতামত ফর্ম</a> ব্যবহার করতে পারেন।</p>

<h2>আমরা যা করতে পারি না</h2>
<p>আমরা কোনো চাকরি পাইয়ে দিতে, ভিসার ব্যবস্থা করতে বা এজেন্সির সাথে কথা বলতে পারি না। আমরা শুধু তথ্য দিতে ও পথ দেখাতে পারি।</p>
`,
    bodyEn: `
<p>You can message us at any time. We reply when we are online, usually within 24 hours, though this is not guaranteed.</p>

<h2>What to write about</h2>
<ul>
  <li>Incorrect or outdated information on the site</li>
  <li>A link to a new job advertisement</li>
  <li>Suspicious or fraudulent advertisements</li>
  <li>Site problems or suggestions</li>
</ul>

<h2>What never to send</h2>
<ul>
  <li>Passport, national ID or bank details</li>
  <li>CVs or personal photographs</li>
  <li>Passwords or OTP codes</li>
  <li>Proof of payments (we never take money)</li>
</ul>

<h2>Email</h2>
<p><a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a></p>
<p>You can also use the <a href="/feedback/">feedback form</a> to tell us what would make FIWFH better.</p>

<h2>What we cannot do</h2>
<p>We cannot get you a job, arrange a visa or speak to an agency on your behalf. We can only provide information and guidance.</p>
`,
  },

  /* ---------------------------------------------------------------- report */
  {
    slug: 'report',
    titleBn: 'কিছু রিপোর্ট করুন',
    titleEn: 'Report an issue',
    descriptionBn: 'ভুল তথ্য, পুরোনো বিজ্ঞপ্তি বা সন্দেহজনক চাকরি রিপোর্ট করুন।',
    descriptionEn: 'Report wrong information, outdated listings or suspicious jobs.',
    updatedAt: '2026-11-11',
    bodyBn: `
<p>আপনার রিপোর্ট আমাদের সবচেয়ে দ্রুত কোয়ালিটি কন্ট্রোল। একটি রিপোর্ট পেলে আমরা যাচাই করে তথ্য সংশোধন করি, সতর্কতা যোগ করি বা চাকরিটি সরিয়ে ফেলি।</p>

<h2>যা রিপোর্ট করবেন</h2>
<ul>
  <li>চাকরিটি আর নেই বা মেয়াদ শেষ</li>
  <li>বেতন, ঠিকানা বা যোগ্যতার তথ্য ভুল</li>
  <li>আবেদনের লিংক কাজ করছে না</li>
  <li>কেউ টাকা চাইছে বা সন্দেহজনক আচরণ করছে</li>
  <li>সম্ভাব্য প্রতারণা বা ভুয়া নিয়োগকর্তা</li>
</ul>

<h2>কীভাবে পাঠাবেন</h2>
<p>চাকরির পেজের লিংকসহ আমাদের ইমেইলে লিখুন: <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a></p>
<p>বিষয় (subject) লাইনে লিখুন: <strong>Report</strong></p>

<div class="alert alert-info">
  <strong>জরুরি নিরাপত্তা ঝুঁকি</strong>
  <p>কেউ যদি আপনাকে আটকে রাখে, পাসপোর্ট কেড়ে নেয় বা জোর করে কাজ করায়, সাথে সাথে স্থানীয় পুলিশ ও বাংলাদেশ দূতাবাসে যোগাযোগ করুন। এই সাইটের রিপোর্ট ফর্ম জরুরি সহায়তার বিকল্প নয়।</p>
</div>
`,
    bodyEn: `
<p>Your report is our fastest quality control. When we receive one, we verify it and then correct the information, add a warning, or remove the listing.</p>

<h2>What to report</h2>
<ul>
  <li>The vacancy no longer exists or has expired</li>
  <li>Wrong salary, address or requirement details</li>
  <li>A broken application link</li>
  <li>Someone asking for money or behaving suspiciously</li>
  <li>Possible fraud or a fake employer</li>
</ul>

<h2>How to send it</h2>
<p>Email us with the job page link: <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a></p>
<p>Use <strong>Report</strong> as the subject line.</p>

<div class="alert alert-info">
  <strong>Immediate safety risk</strong>
  <p>If you are being held, your passport has been taken, or you are being forced to work, contact local police and the Bangladesh embassy immediately. This report form is not a substitute for emergency help.</p>
</div>
`,
  },

  /* -------------------------------------------------------------- verified */
  {
    slug: 'verified',
    titleBn: 'আমরা কীভাবে যাচাই করি',
    titleEn: 'How we verify',
    descriptionBn: 'FIWFH-এর যাচাই নীতি: স্তর A, B, C এবং মানব অনুমোদনের নিয়ম।',
    descriptionEn: 'The FIWFH verification policy: levels A, B, C and the human approval rule.',
    updatedAt: '2026-11-11',
    bodyBn: `
<p>এই পেজটি FIWFH-এর সবচেয়ে গুরুত্বপূর্ণ নীতি ব্যাখ্যা করে। আমরা “১০০% নিরাপদ” বলে কিছু দাবি করি না, আমরা শুধু দেখাই কতটুকু যাচাই করা হয়েছে।</p>

<h2>স্তর A, প্রাথমিক সোর্স</h2>
<p>চাকরিটি সরাসরি প্রাথমিক সোর্সে পাওয়া গেছে, যেমন:</p>
<ul>
  <li>নিয়োগকর্তার নিজের অফিসিয়াল careers পেজ,</li>
  <li>সরকারি নিয়োগ পোর্টাল,</li>
  <li>সেই চাকরিটি প্রকাশ করার জন্য অনুমোদিত সরকারি/আধিকারিক পোর্টাল।</li>
</ul>
<p>এই ক্ষেত্রে আমরা রেকর্ড করি ঠিক কোন কোন তথ্য দেখা হয়েছে।</p>

<h2>স্তর B, সমর্থিত অনুমোদিত সোর্স</h2>
<p>যখন সোর্সটি স্বীকৃত ও যথাযথভাবে অনুমোদিত, এবং চাকরির গুরুত্বপূর্ণ তথ্য অন্য প্রমাণের সাথে মিলিয়ে দেখা গেছে। বাংলাদেশি রিক্রুটিং এজেন্সির ক্ষেত্রে লাইসেন্স সরকারি সোর্সে যাচাই করা হয়।</p>
<p><strong>মনে রাখবেন:</strong> শুধু বৈধ লাইসেন্স থাকা মানে ওই নির্দিষ্ট চাকরিটি সত্যি, এমন নয়।</p>

<h2>স্তর C, পর্যাপ্ত প্রমাণ নেই</h2>
<p>সোর্স নিশ্চিত করা যায়নি, তথ্য অসম্পূর্ণ বা পরস্পরবিরোধী, নিয়োগকর্তার পরিচয় স্পষ্ট নয়, বা আবেদনের ঠিকানা সন্দেহজনক। <strong>স্তর C কখনো সাইটে প্রকাশ করা হয় না।</strong></p>

<h2>মানব অনুমোদন বাধ্যতামূলক</h2>
<p>কোনো নতুন চাকরি স্বয়ংক্রিয়ভাবে প্রকাশিত হয় না। প্রতিটি চাকরি প্রকাশের আগে একজন মানুষ যাচাই করে অনুমোদন দেন।</p>

<h2>যাচাই মানে নিশ্চয়তা নয়</h2>
<p>স্তর A হলেও এর অর্থ এই নয় যে চাকরিটি এখনো খালি, আপনি নির্বাচিত হবেন, ভিসা পাবেন, বা নিয়োগকর্তা সঠিকভাবে আচরণ করবেন।</p>

<h2>সরকারি সোর্স</h2>
<p>আমরা BMET, BOESL ও সংশ্লিষ্ট দপ্তরের অফিসিয়াল তথ্য ব্যবহার করি। কোনো লিংক আমরা অনুমান করি না, যাচাই করার পরই প্রকাশ করি।</p>

<h2>কীভাবে আমাদের সাহায্য করবেন</h2>
<p>কোনো তথ্য ভুল মনে হলে <a href="/report/">রিপোর্ট করুন</a>। একটি রিপোর্ট আমাদের যাচাই প্রক্রিয়াকে দ্রুত করে।</p>
`,
    bodyEn: `
<p>This page explains the most important FIWFH policy. We never claim that anything is “100% safe”, we show how much has been verified.</p>

<h2>Level A, Primary source</h2>
<p>The vacancy was found directly on a primary source, such as the employer’s official careers page, a government recruitment portal, or an officially authorised portal publishing that vacancy. We record exactly which claims were checked.</p>

<h2>Level B, Corroborated authorised source</h2>
<p>The source is recognised and appropriately authorised, and important vacancy details were cross-checked against supporting evidence. For Bangladeshi recruiting agencies, the licence is checked through an official source.</p>
<p><strong>Remember:</strong> a valid licence does not prove that a particular vacancy is genuine.</p>

<h2>Level C, Insufficient evidence</h2>
<p>The source could not be confirmed, details were missing or contradictory, the employer identity was unclear, or the application destination looked suspicious. <strong>Level C is never published.</strong></p>

<h2>Human approval is mandatory</h2>
<p>No new vacancy is published automatically. A human reviewer checks and approves every listing before publication.</p>

<h2>Verification is not a guarantee</h2>
<p>Even Level A does not mean the vacancy is still open, that you will be selected, that a visa will be granted, or that the employer will behave properly.</p>

<h2>Official sources</h2>
<p>We use official information from BMET, BOESL and relevant authorities. We never guess a URL, we publish it only after checking.</p>

<h2>How you can help</h2>
<p>If something looks wrong, <a href="/report/">report it</a>. A single report makes our review faster.</p>
`,
  },

  /* ------------------------------------------------------------- resources */
  /* A hub, not new content: every item here already exists elsewhere on the
     site. It gives the header's "Resources" link a real destination instead of
     a dead one, and it does not add any claim that is not made on the page it
     links to. */
  {
    slug: 'resources',
    titleBn: 'রিসোর্স',
    titleEn: 'Resources',
    descriptionBn: 'FIWFH-এর সব সহায়ক পাতা এক জায়গায়: যাচাই নীতি, গাইড, সাহায্য, রিপোর্ট ও যোগাযোগ।',
    descriptionEn: 'Every FIWFH support page in one place: verification policy, guides, help, reporting and contact.',
    updatedAt: '2026-11-12',
    bodyBn: `
<p>এই পাতাটি একটি সূচি। নিচের প্রতিটি লিংক সাইটের অন্য একটি পাতায় নিয়ে যায়, এখানে নতুন কোনো দাবি বা তথ্য যোগ করা হয়নি।</p>

<h2>শুরু করার আগে</h2>
<ul>
  <li><a href="/verified/">আমরা কীভাবে যাচাই করি</a>, স্তর A, B, C এবং মানব অনুমোদনের নিয়ম।</li>
  <li><a href="/guides/">সব গাইড</a>, খরচ, কাগজপত্র, এজেন্সির লাইসেন্স, ভিসার ধরন ও প্রতারণা চেনা।</li>
  <li><a href="/help/">সাহায্য ও সাধারণ প্রশ্ন</a>, সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নের উত্তর।</li>
</ul>

<h2>চাকরি খোঁজা</h2>
<ul>
  <li><a href="/jobs/">সব চাকরির তালিকা</a>, দেশ, পেশা, ভাষা ও বেতন অনুযায়ী ফিল্টার।</li>
  <li><a href="/countries/">দেশ অনুযায়ী</a>, প্রতিটি গন্তব্য দেশ ও তাদের কাজের ভাষা।</li>
  <li><a href="/sectors/">পেশা অনুযায়ী</a>, নির্মাণ, স্বাস্থ্যসেবা, হোটেল-রেস্তোরাঁসহ সব পেশা।</li>
</ul>

<h2>সমস্যা হলে</h2>
<ul>
  <li><a href="/report/">কিছু রিপোর্ট করুন</a>, ভুল তথ্য, মেয়াদোত্তীর্ণ বিজ্ঞপ্তি বা সন্দেহজনক চাকরি।</li>
  <li><a href="/contact/">যোগাযোগ</a>, ইমেইলে লিখুন।</li>
  <li><a href="/privacy/">প্রাইভেসি নীতি</a>, আমরা কী তথ্য সংগ্রহ করি না।</li>
</ul>

<div class="alert alert-info">
  <strong>জরুরি নিরাপত্তা ঝুঁকি</strong>
  <p>কেউ যদি আপনাকে আটকে রাখে, পাসপোর্ট কেড়ে নেয় বা জোর করে কাজ করায়, সাথে সাথে স্থানীয় পুলিশ ও বাংলাদেশ দূতাবাসে যোগাযোগ করুন।</p>
</div>
`,
    bodyEn: `
<p>This page is an index. Every link below leads to an existing page on the site; nothing new is claimed here.</p>

<h2>Before you start</h2>
<ul>
  <li><a href="/verified/">How we verify</a>, levels A, B, C and the human approval rule.</li>
  <li><a href="/guides/">All guides</a>, costs, documents, agency licences, visa types and scam awareness.</li>
  <li><a href="/help/">Help and FAQ</a>, answers to the most common questions.</li>
</ul>

<h2>Finding work</h2>
<ul>
  <li><a href="/jobs/">All jobs</a>, filter by country, occupation, language and salary.</li>
  <li><a href="/countries/">By country</a>, every destination country and its working languages.</li>
  <li><a href="/sectors/">By occupation</a>, construction, healthcare, hospitality and more.</li>
</ul>

<h2>If something is wrong</h2>
<ul>
  <li><a href="/report/">Report an issue</a>, wrong information, expired listings or suspicious jobs.</li>
  <li><a href="/contact/">Contact</a>, write to us by email.</li>
  <li><a href="/privacy/">Privacy policy</a>, what we do not collect.</li>
</ul>

<div class="alert alert-info">
  <strong>Immediate safety risk</strong>
  <p>If you are being held, your passport has been taken, or you are being forced to work, contact local police and the Bangladesh embassy immediately.</p>
</div>
`,
  },
  /* ---------------------------------------------------------- corrections */
  {
    slug: 'corrections',
    titleBn: 'সংশোধনী ও ভুল জানানো',
    titleEn: 'Corrections',
    descriptionBn: 'FIWFH-তে ভুল পেলে কীভাবে জানাবেন এবং আমরা কীভাবে সংশোধন করি।',
    descriptionEn: 'How to report an error on FIWFH and how we correct it.',
    updatedAt: '2026-12-29',
    bodyBn: `
<p>লিখেছেন: <strong>আব্দুল্লাহ</strong> · সর্বশেষ হালনাগাদ: ২৯ ডিসেম্বর ২০২৬</p>
<p>FIWFH একটি ফ্রি তথ্যসেবা, আমরা কোনো এজেন্সি নই, টাকা নিই না এবং চাকরি বা ভিসার guarantee দিই না। তবু তথ্যে ভুল থাকতে পারে। ভুল ধরা পড়লে আমরা লুকাই না, যাচাই করে ঠিক করি এবং এই পাতায় বড় সংশোধনগুলো লিখে রাখি।</p>
<h2>ভুল পেলে কীভাবে জানাবেন</h2>
<ul>
  <li>চাকরির পাতার লিংকটি কপি করুন।</li>
  <li>কোন তথ্যটি ভুল মনে হচ্ছে লিখুন: বেতন, আবেদনের শেষ তারিখ, শিক্ষা, অভিজ্ঞতা, নাকি বাংলাদেশ থেকে আবেদন করা যাবে কিনা।</li>
  <li>সম্ভব হলে মূল সোর্সের লিংক দিন। পাসপোর্ট, জাতীয় পরিচয়পত্র, ব্যাংক তথ্য বা ওটিপি কখনো পাঠাবেন না।</li>
  <li>ইমেইল করুন <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a> ঠিকানায়, অথবা <a href="/bn/feedback/">মতামত ফর্ম</a> ব্যবহার করুন। সাধারণত ২৪ ঘণ্টার মধ্যে সাড়া দেওয়ার চেষ্টা করি, তবে এটি কোনো নিশ্চয়তা নয়।</li>
</ul>
<h2>আমরা কীভাবে সংশোধন করি</h2>
<ul>
  <li>প্রথমে মূল সোর্স আবার খুলে তথ্যটি মিলিয়ে দেখি।</li>
  <li>ভুল প্রমাণিত হলে চাকরির পাতা ঠিক করি, প্রয়োজনে সতর্কতা যোগ করি বা চাকরিটি সরিয়ে ফেলি।</li>
  <li>সোর্সে তথ্য না থাকলে অনুমান বসাই না, "বিজ্ঞপ্তিতে উল্লেখ নেই, আবেদনের আগে মূল সোর্সে দেখে নিন" লিখি।</li>
  <li>বড় ধরনের সংশোধন এই পাতায় তারিখসহ লিখে রাখি।</li>
</ul>
<h2>সংশোধনের হিসাব</h2>
<ul>
  <li><strong>২৮ ডিসেম্বর ২০২৬:</strong> বেতন দেখানোর নিয়ম ঠিক করা হয়েছে। সোর্সে বেতন থাকলে সেটাই দেখানো হয়, আনুমানিক বেতন শুধু সোর্সে বেতন না থাকলে। আগে কিছু পাতায় দুটোই একসাথে দেখা যেত।</li>
  <li><strong>২৮ ডিসেম্বর ২০২৬:</strong> "যাচাই করা" কথাটি বদলে যা সত্যিই দেখা হয়েছে তাই লেখা হচ্ছে: "মূল সোর্স দেখা হয়েছে" এবং সোর্স শেষ দেখার তারিখ।</li>
  <li><strong>২৮ ডিসেম্বর ২০২৬:</strong> জব অ্যালার্ট পাতা ঠিক করা হয়েছে। ইমেইল অ্যালার্ট এখনো চালু হয়নি, তাই এখন আর ইমেইল নেওয়া হচ্ছে না।</li>
  <li><strong>২৮ ডিসেম্বর ২০২৬:</strong> দেশের সংখ্যা সব পাতায় এক করা হয়েছে এবং যেসব দেশে এখনো চাকরি নেই সেগুলো তালিকা থেকে সরানো হয়েছে।</li>
  <li><strong>২৮ ডিসেম্বর ২০২৬:</strong> সব গাইড বড় করে আবার লেখা ও যাচাই করা হয়েছে, সরকারি সোর্সের লিংকসহ।</li>
</ul>
<p>আমরা কীভাবে যাচাই করি জানতে <a href="/bn/guides/18-how-we-verify/">যাচাই পদ্ধতির গাইড</a> পড়ুন।</p>
`,
    bodyEn: `
<p>By <strong>Abdullah</strong> · Last updated: 29 December 2026</p>
<p>FIWFH is a free information service. We are not an agency, take no money, and guarantee no job or visa. Even so, information can be wrong. When an error is found we do not hide it: we check it, fix it, and record major corrections on this page.</p>
<h2>How to report an error</h2>
<ul>
  <li>Copy the link of the job page.</li>
  <li>Write which detail looks wrong: salary, application deadline, education, experience, or whether you can apply from Bangladesh.</li>
  <li>Add the original source link if you can. Never send passport, national ID, bank details or OTP codes.</li>
  <li>Email <a href="mailto:fiwfhly@gmail.com">fiwfhly@gmail.com</a> or use the <a href="/feedback/">feedback form</a>. We try to reply within 24 hours, though this is not guaranteed.</li>
</ul>
<h2>How we correct</h2>
<ul>
  <li>We reopen the original source and compare the detail.</li>
  <li>If it is wrong, we fix the job page, add a warning, or remove the job.</li>
  <li>If the source does not state it, we do not guess; we write that it is not stated in the notice and to check the original source before applying.</li>
  <li>Major corrections are recorded here with dates.</li>
</ul>
<h2>Correction log</h2>
<ul>
  <li><strong>28 December 2026:</strong> Salary display fixed. A stated source salary is now shown as the salary; an estimate appears only when the source states none. Some pages previously showed both.</li>
  <li><strong>28 December 2026:</strong> "Verified" wording changed to what was actually checked: "original source checked" with the date the source was last seen.</li>
  <li><strong>28 December 2026:</strong> Job alerts page corrected. Email alerts are not running yet, so email addresses are no longer collected.</li>
  <li><strong>28 December 2026:</strong> Country counts made consistent across pages, and countries with no jobs yet removed from the list.</li>
  <li><strong>28 December 2026:</strong> All guides expanded and rechecked, with official source links.</li>
</ul>
<p>Read <a href="/guides/18-how-we-verify/">how we verify</a> for our checking method.</p>
`,
  },
];

export const getStaticPage = (slug: string): StaticPage | undefined =>
  STATIC_PAGES.find((p) => p.slug === slug);
