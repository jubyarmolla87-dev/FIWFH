/**
 * Public career matching: a visitor describes their own education,
 * experience, languages, skills and preferred countries, and this module
 * compares that self-description against the stated requirements of FIWFH's
 * published jobs — requirement by requirement, with the source job linked.
 *
 * Hard limits (by design, same honesty rules as the rest of the site):
 *  - No eligibility verdict and no score-as-promise. Results say which
 *    stated requirements line up with what the visitor typed, and which
 *    do not; the word for that is "মিল" (alignment), never a guarantee.
 *  - Nothing is inferred about visas, sponsorship or hiring chances.
 *  - "Not stated" stays not stated: a job that does not publish a
 *    requirement contributes no comparison on that dimension.
 *  - Forward-looking advice is aggregate-only: counts of what current
 *    published jobs in the visitor's preferred countries commonly ask for.
 */

export type QualificationLevel = 'none' | 'secondary' | 'vocational' | 'degree';
export type ExperienceLevel = 'entry' | 'mid' | 'senior';
export type LanguageLevel = 'basic' | 'conversational' | 'fluent' | 'native' | 'certified';

export interface MatchLanguage {
  code: string;
  level: string;
}

/**
 * One job as the matcher sees it, in the page's own language only
 * (title/country/skills labels are rendered for the visitor's language,
 * so an English page never carries Bengali catalog text and vice versa).
 */
export interface MatchJob {
  id: string;
  title: string;
  employer: string;
  countryId: string;
  countryName: string;
  sector: string;
  qualificationLevel: QualificationLevel | null;
  experienceLevel: ExperienceLevel | null;
  languages: MatchLanguage[];
  /** Job skill labels in the page language (capped server-side). */
  skills: string[];
  deadline: string | null;
  sectorLabel?: string;
  salaryText?: string | null;
}

export interface VisitorProfile {
  qualificationLevel: QualificationLevel;
  yearsExperience: number;
  languages: { code: string; level: LanguageLevel }[];
  /** Free-text skills the visitor typed, comma-separated normalised to keywords. */
  skillKeywords: string[];
  preferredCountries: string[];
  preferredSectors?: string[];
}

export type DimStatus = 'aligned' | 'below' | 'not-stated';

export interface JobEvaluation {
  job: MatchJob;
  countryAligned: boolean;
  sectorAligned: boolean;
  education: DimStatus;
  experience: DimStatus;
  missingLanguages: string[];
  weakerLanguages: string[];
  matchedSkills: string[];
  /** Dimensions the job actually states (so "no gaps" is meaningful). */
  statedDims: number;
  /** Dimensions with a stated requirement the visitor does not meet. */
  gapDims: number;
  strong: boolean;
}

export interface CareerAdvice {
  kind: 'language' | 'education' | 'experience' | 'skills';
  /** Localised, ready-to-render sentence. */
  text: string;
}

const QUAL_RANK: Record<QualificationLevel, number> = { none: 0, secondary: 1, vocational: 2, degree: 3 };
const EXP_RANK: Record<ExperienceLevel, number> = { entry: 0, mid: 1, senior: 2 };
const LANG_RANK: Record<string, number> = { none: 0, basic: 1, conversational: 2, fluent: 3, native: 4, certified: 5 };

export const QUALIFICATION_LABEL: Record<QualificationLevel, { bn: string; en: string }> = {
  none: { bn: 'প্রাতিষ্ঠানিক শিক্ষা নেই', en: 'No formal education' },
  secondary: { bn: 'মাধ্যমিক (SSC)', en: 'Secondary (SSC)' },
  vocational: { bn: 'ভোকেশনাল / ডিপ্লোমা', en: 'Vocational / diploma' },
  degree: { bn: 'স্নাতক ডিগ্রি', en: "Bachelor's degree" },
};

/** Visitor's self-described experience mapped onto the jobs' own scale. */
export function experienceLevelFromYears(years: number): ExperienceLevel {
  if (!Number.isFinite(years) || years < 2) return 'entry';
  if (years < 5) return 'mid';
  return 'senior';
}

export function normalizeSkillKeywords(text: string, max = 30): string[] {
  const parts = text
    .split(/[,;।\n]/)
    .map((p) => p.trim().toLowerCase())
    .filter((p) => p.length >= 2);
  return [...new Set(parts)].slice(0, max);
}

function skillMatches(keywords: string[], label: string): boolean {
  const haystack = label.toLowerCase();
  return keywords.some((kw) => haystack.includes(kw) || kw.includes(haystack));
}

export function evaluateJob(job: MatchJob, profile: VisitorProfile): JobEvaluation {
  const countryAligned =
    profile.preferredCountries.length === 0 || profile.preferredCountries.includes(job.countryId);

  let education: DimStatus = 'not-stated';
  if (job.qualificationLevel) {
    education =
      QUAL_RANK[profile.qualificationLevel] >= QUAL_RANK[job.qualificationLevel] ? 'aligned' : 'below';
  }

  let experience: DimStatus = 'not-stated';
  if (job.experienceLevel) {
    const mine = EXP_RANK[experienceLevelFromYears(profile.yearsExperience)];
    experience = mine >= EXP_RANK[job.experienceLevel] ? 'aligned' : 'below';
  }

  const missingLanguages: string[] = [];
  const weakerLanguages: string[] = [];
  for (const req of job.languages) {
    const mine = profile.languages.find((l) => l.code === req.code);
    if (!mine) missingLanguages.push(req.code);
    else if ((LANG_RANK[mine.level] ?? 0) < (LANG_RANK[req.level] ?? 1)) weakerLanguages.push(req.code);
  }

  const matchedSkills = job.skills.filter((s) => skillMatches(profile.skillKeywords, s));

  let statedDims = 0;
  let gapDims = 0;
  if (job.qualificationLevel) { statedDims += 1; if (education === 'below') gapDims += 1; }
  if (job.experienceLevel) { statedDims += 1; if (experience === 'below') gapDims += 1; }
  if (job.languages.length > 0) {
    statedDims += 1;
    if (missingLanguages.length > 0 || weakerLanguages.length > 0) gapDims += 1;
  }
  const sectorAligned = !profile.preferredSectors?.length || profile.preferredSectors.includes(job.sector);
  if (!countryAligned) gapDims += 1;
  if (!sectorAligned) gapDims += 1;

  return {
    job,
    countryAligned,
    sectorAligned,
    education,
    experience,
    missingLanguages,
    weakerLanguages,
    matchedSkills,
    statedDims,
    gapDims,
    strong: gapDims === 0 && statedDims > 0,
  };
}

export interface CareerMatchResult {
  strong: JobEvaluation[];
  partial: JobEvaluation[];
  /** Jobs whose stated requirements the visitor falls short of somewhere,
   *  kept for transparency (never hidden, never labelled hopeless). */
  advice: CareerAdvice[];
  poolSize: number;
  poolLabel: { bn: string; en: string };
}

export function rankCareerMatches(
  jobs: MatchJob[],
  profile: VisitorProfile,
  lang: 'bn' | 'en' = 'bn',
): CareerMatchResult {
  const evaluated = jobs.map((job) => evaluateJob(job, profile));
  const byDeadline = (a: JobEvaluation, b: JobEvaluation) =>
    (a.job.deadline ?? '9999').localeCompare(b.job.deadline ?? '9999');
  const strong = evaluated
    .filter((e) => e.strong)
    .sort((a, b) => b.matchedSkills.length - a.matchedSkills.length || byDeadline(a, b));
  const partial = evaluated
    .filter((e) => !e.strong)
    .sort((a, b) => a.gapDims - b.gapDims || b.matchedSkills.length - a.matchedSkills.length || byDeadline(a, b));

  const preferred = profile.preferredCountries.length > 0
    ? jobs.filter((j) => profile.preferredCountries.includes(j.countryId))
    : [];
  const pool = preferred.length > 0 ? preferred : jobs;
  return {
    strong,
    partial,
    advice: lang === 'en' ? buildAdviceEn(pool, profile) : buildAdvice(pool, profile),
    poolSize: pool.length,
    poolLabel:
      preferred.length > 0
        ? { bn: 'আপনার পছন্দের দেশগুলোর বর্তমান প্রকাশিত চাকরি থেকে', en: 'from current published jobs in your preferred countries' }
        : { bn: 'সাইটের সব বর্তমান প্রকাশিত চাকরি থেকে', en: 'from all current published jobs on the site' },
  };
}

function topCounts(values: string[], min = 2, max = 3): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= min)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([value, count]) => ({ value, count }));
}

export function buildAdvice(pool: MatchJob[], profile: VisitorProfile): CareerAdvice[] {
  const advice: CareerAdvice[] = [];
  const bn = (s: string) => s;

  // Languages: jobs commonly require codes the visitor has not listed.
  const myCodes = new Set(profile.languages.map((l) => l.code));
  const wanted = topCounts(pool.flatMap((j) => j.languages.map((l) => l.code)).filter((c) => !myCodes.has(c)));
  for (const { value, count } of wanted) {
    advice.push({
      kind: 'language',
      text: bn(`এই মুহূর্তের প্রকাশিত ${count}টি চাকরিতে “${value}” ভাষা চাওয়া হয়েছে — আপনি তালিকায় রাখেননি। সময় থাকলে এই ভাষা শেখা উপকারে আসতে পারে।`),
    });
  }

  // Education: many pool jobs ask above the visitor's stated level.
  const myRank = QUAL_RANK[profile.qualificationLevel];
  const above = pool.filter((j) => j.qualificationLevel && QUAL_RANK[j.qualificationLevel] > myRank);
  if (pool.length > 0 && above.length >= Math.max(2, Math.ceil(pool.length * 0.25))) {
    const topLevel = topCounts(above.map((j) => j.qualificationLevel as QualificationLevel), 1, 1)[0];
    if (topLevel) {
      advice.push({
        kind: 'education',
        text: bn(`প্রকাশিত চাকরির বড় অংশে আপনার বর্তমান শিক্ষার চেয়ে উঁচু যোগ্যতা (যেমন ${QUALIFICATION_LABEL[topLevel.value as QualificationLevel].bn}) চাওয়া হয়েছে — ভবিষ্যতের জন্য এই স্তরে পড়া ভাবতে পারেন।`),
      });
    }
  }

  // Experience: pool jobs asking mid/senior while visitor is early.
  const myExp = EXP_RANK[experienceLevelFromYears(profile.yearsExperience)];
  const expAbove = pool.filter((j) => j.experienceLevel && EXP_RANK[j.experienceLevel] > myExp);
  if (expAbove.length >= 3) {
    advice.push({
      kind: 'experience',
      text: bn(`${expAbove.length}টি প্রকাশিত চাকরিতে আপনার বর্তমান অভিজ্ঞতার স্তরের চেয়ে বেশি অভিজ্ঞতা চাওয়া হয়েছে — কাজের অভিজ্ঞতা বাড়ানোই এখানে সবচেয়ে কাজে লাগবে।`),
    });
  }

  // Skills: frequent job skills the visitor did not mention.
  const frequent = topCounts(
    pool.flatMap((j) => j.skills).filter((name) => !skillMatches(profile.skillKeywords, name)),
    3,
    3,
  );
  if (frequent.length > 0) {
    const names = frequent.map((f) => f.value).join(', ');
    advice.push({
      kind: 'skills',
      text: bn(`বারবার চাওয়া হয়েছে এমন দক্ষতা — ${names} — আপনার তালিকায় নেই। এগুলোর প্রশিক্ষণ নিলে মিল বাড়তে পারে।`),
    });
  }

  return advice;
}

/** Localised advice (EN twin of buildAdvice's BN sentences). */
export function buildAdviceEn(
  pool: MatchJob[],
  profile: VisitorProfile,
): CareerAdvice[] {
  const advice: CareerAdvice[] = [];
  const myCodes = new Set(profile.languages.map((l) => l.code));
  for (const { value, count } of topCounts(pool.flatMap((j) => j.languages.map((l) => l.code)).filter((c) => !myCodes.has(c)))) {
    advice.push({
      kind: 'language',
      text: `“${value}” is asked for in ${count} currently published jobs and is not in your list yet — learning it could help over time.`,
    });
  }
  const myRank = QUAL_RANK[profile.qualificationLevel];
  const above = pool.filter((j) => j.qualificationLevel && QUAL_RANK[j.qualificationLevel] > myRank);
  if (pool.length > 0 && above.length >= Math.max(2, Math.ceil(pool.length * 0.25))) {
    const topLevel = topCounts(above.map((j) => j.qualificationLevel as QualificationLevel), 1, 1)[0];
    if (topLevel) {
      advice.push({
        kind: 'education',
        text: `A large share of published jobs ask for a higher qualification than your current level (often ${QUALIFICATION_LABEL[topLevel.value as QualificationLevel].en}) — studying towards that level is worth considering.`,
      });
    }
  }
  const myExp = EXP_RANK[experienceLevelFromYears(profile.yearsExperience)];
  const expAbove = pool.filter((j) => j.experienceLevel && EXP_RANK[j.experienceLevel] > myExp);
  if (expAbove.length >= 3) {
    advice.push({
      kind: 'experience',
      text: `${expAbove.length} published jobs ask for more experience than your current level — building work experience is the most useful step here.`,
    });
  }
  const frequent = topCounts(
    pool.flatMap((j) => j.skills).filter((name) => !skillMatches(profile.skillKeywords, name)),
    3,
    3,
  );
  if (frequent.length > 0) {
    advice.push({
      kind: 'skills',
      text: `Skills asked for again and again — ${frequent.map((f) => f.value).join(', ')} — are not in your list. Training in these could improve your match.`,
    });
  }
  return advice;
}

export const CAREER_MATCH_DISCLAIMER = {
  bn: 'এটি আপনার দেওয়া তথ্যের সঙ্গে চাকরির লেখা শর্তের মিল যাচাই মাত্র — চাকরি, ভিসা বা নির্বাচনের কোনো গ্যারান্টি নয়। আবেদনের আগে প্রতিটি চাকরির মূল সোর্সে শর্ত যাচাই করুন।',
  en: 'This only compares what you typed with the requirements written on each job — it is not a guarantee of a job, visa or selection. Verify every job on its original source before applying.',
};
