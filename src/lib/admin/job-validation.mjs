/**
 * Admin job validation — the single rule set shared by the browser form and
 * the server API. It mirrors the Zod schema in `src/content.config.ts`
 * (including every `superRefine` rule) and adds the stricter admin-only
 * guards: https-only URLs, registry-backed country/sector/language codes and
 * a region that must agree with the chosen country.
 *
 * Plain ESM with no imports on purpose: the browser bundles it, the Vercel
 * function imports it, and `node --test` exercises it directly.
 */

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const JOB_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const ENUMS = {
  status: ['draft', 'published'],
  verification: ['A', 'B', 'C'],
  jobType: ['full-time', 'contract', 'seasonal', 'part-time'],
  salaryPeriod: ['month', 'year', 'day', 'hour'],
  accommodation: ['provided', 'allowance', 'not-provided', 'unknown'],
  meals: ['provided', 'allowance', 'not-provided', 'unknown'],
  transport: ['provided', 'allowance', 'not-provided', 'unknown'],
  airfare: ['employer', 'employee', 'shared', 'unknown'],
  gender: ['any', 'male', 'female', 'unknown'],
  eligibility: ['explicitly-open', 'unclear', 'restricted'],
  qualificationLevel: ['none', 'secondary', 'vocational', 'degree'],
  internationalApplicants: ['open', 'restricted', 'unknown'],
  bangladeshEligible: ['yes', 'no', 'unknown'],
  visaSupport: ['employer-assisted', 'not-stated', 'not-available'],
  experienceLevel: ['entry', 'mid', 'senior'],
  sourceKind: ['employer', 'government', 'recognized-platform', 'aggregator'],
  applicationDestinationType: [
    'direct-employer-vacancy',
    'employer-career-page',
    'verified-third-party',
    'aggregator-listing',
    'news-or-article',
    'source-only',
    'broken-or-expired',
  ],
  languageLevel: ['none', 'basic', 'conversational', 'fluent', 'native', 'certified'],
  sourceType: ['employer', 'government', 'agency', 'other'],
};

const isPlainObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function isHttpsUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/** Today (YYYY-MM-DD) in Asia/Dhaka, matching the site's operational zone. */
export function todayInDhaka(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Best-effort clean-up of raw form/API input into the canonical job shape:
 * trimmed strings, numeric strings coerced, empty optionals dropped, dates
 * normalised to YYYY-MM-DD strings. Unknown keys are dropped so a stray
 * field can never reach the Markdown file.
 */
export function normalizeJobInput(raw = {}) {
  const src = isPlainObject(raw) ? raw : {};
  const out = {};

  const str = (key, target = key) => {
    const v = src[key];
    if (typeof v === 'string' && v.trim() !== '') out[target] = v.trim();
  };
  const num = (key) => {
    const v = src[key];
    if (v === undefined || v === null || v === '') return;
    const n = typeof v === 'number' ? v : Number(v);
    if (Number.isFinite(n)) out[key] = n;
  };
  const bool = (key) => {
    if (src[key] === true) out[key] = true;
    else if (src[key] === false) out[key] = false;
  };
  const date = (key) => {
    const v = src[key];
    if (typeof v === 'string' && v.trim() !== '') out[key] = v.trim().slice(0, 10);
    else if (v instanceof Date && !Number.isNaN(v.getTime())) out[key] = v.toISOString().slice(0, 10);
  };
  const pair = (key) => {
    const v = src[key];
    if (typeof v === 'string' && v.trim() !== '') out[key] = { bn: v.trim(), en: v.trim() };
    else if (isPlainObject(v)) {
      const bn = typeof v.bn === 'string' ? v.bn.trim() : '';
      const en = typeof v.en === 'string' ? v.en.trim() : '';
      if (bn !== '' || en !== '') out[key] = { bn, en };
    }
  };
  const pairList = (key) => {
    const v = src[key];
    if (!Array.isArray(v)) return;
    const list = v
      .map((item) => {
        if (typeof item === 'string') return item.trim() ? { bn: item.trim(), en: item.trim() } : null;
        if (!isPlainObject(item)) return null;
        const bn = typeof item.bn === 'string' ? item.bn.trim() : '';
        const en = typeof item.en === 'string' ? item.en.trim() : '';
        return bn !== '' || en !== '' ? { bn, en } : null;
      })
      .filter(Boolean);
    if (list.length > 0) out[key] = list;
  };

  str('status'); str('verification'); str('originalTitle'); str('occupationId');
  str('mappingEvidence'); str('sector'); str('region'); str('country');
  pair('title'); pair('occupation'); pair('city');
  str('jobType'); num('vacancies'); num('contractMonths'); pair('contractNote');
  str('employerName'); str('employerWebsite'); str('employerEvidence');

  num('salaryMin'); num('salaryMax');
  if (typeof src.currency === 'string' && src.currency.trim() !== '') {
    out.currency = src.currency.trim().toUpperCase();
  }
  str('salaryPeriod'); bool('salaryGross');
  num('bdtEstimate'); num('exchangeRate'); str('exchangeRateSource'); date('exchangeRateDate');

  pair('overtime');
  str('accommodation'); str('meals'); str('transport'); str('airfare');

  num('ageMin'); num('ageMax');
  pair('education'); pair('experience'); pair('languageRequirement');
  if (Array.isArray(src.languages)) {
    const list = src.languages
      .filter(isPlainObject)
      .map((l) => {
        const entry = {};
        if (typeof l.code === 'string' && l.code.trim() !== '') entry.code = l.code.trim().toLowerCase();
        entry.level = typeof l.level === 'string' && l.level.trim() !== '' ? l.level.trim() : 'basic';
        if (typeof l.certificate === 'string' && l.certificate.trim() !== '') entry.certificate = l.certificate.trim();
        if (isPlainObject(l.note)) {
          const bn = typeof l.note.bn === 'string' ? l.note.bn.trim() : '';
          const en = typeof l.note.en === 'string' ? l.note.en.trim() : '';
          if (bn !== '' || en !== '') entry.note = { bn, en };
        }
        return entry;
      })
      .filter((l) => l.code);
    if (list.length > 0) out.languages = list;
  }
  pairList('skills');
  str('gender');

  str('eligibility'); str('eligibilityEvidence'); str('qualificationLevel'); str('qualificationEvidence');
  pair('visaType');
  str('internationalApplicants'); str('internationalEvidence');
  str('bangladeshEligible'); str('bangladeshEvidence');
  str('visaSupport'); str('visaEvidence'); str('experienceLevel');
  pair('restrictionNote'); str('sourceKind');

  str('workRoute'); str('workCategory');
  pairList('documents');
  str('applicationUrl'); str('salaryEvidence'); str('applicationDestinationType');
  date('applicationUrlCheckedAt'); pair('applicationNote');
  date('deadline'); date('closedAt'); str('deadlineTimezone');
  pair('deadlineNote'); pair('bmetNote'); pair('govtCostNote');

  pair('summary');
  if (Array.isArray(src.searchAliases)) {
    const list = src.searchAliases.map((s) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean);
    if (list.length > 0) out.searchAliases = list;
  } else if (typeof src.searchAliases === 'string' && src.searchAliases.trim() !== '') {
    out.searchAliases = src.searchAliases.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
  }

  if (Array.isArray(src.sources)) {
    out.sources = src.sources.filter(isPlainObject).map((s) => {
      const entry = {};
      if (typeof s.title === 'string' && s.title.trim() !== '') entry.title = s.title.trim();
      if (typeof s.url === 'string' && s.url.trim() !== '') entry.url = s.url.trim();
      if (typeof s.type === 'string' && s.type.trim() !== '') entry.type = s.type.trim();
      const acc = s.accessedAt instanceof Date ? s.accessedAt.toISOString().slice(0, 10) : s.accessedAt;
      if (typeof acc === 'string' && acc.trim() !== '') entry.accessedAt = acc.trim().slice(0, 10);
      if (typeof s.claims === 'string' && s.claims.trim() !== '') entry.claims = s.claims.trim();
      return entry;
    });
  }

  date('lastVerifiedAt'); date('reviewDueAt');
  bool('ownerApproved'); date('publishedAt'); date('lastUpdatedAt');
  bool('sponsored'); str('sponsorshipLabel'); bool('demo');

  /* Schema defaults, made explicit so the saved file is self-describing. */
  out.status = out.status ?? 'draft';
  out.salaryPeriod = out.salaryPeriod ?? 'month';
  out.accommodation = out.accommodation ?? 'unknown';
  out.meals = out.meals ?? 'unknown';
  out.transport = out.transport ?? 'unknown';
  out.airfare = out.airfare ?? 'unknown';
  out.gender = out.gender ?? 'unknown';
  out.eligibility = out.eligibility ?? 'unclear';
  out.internationalApplicants = out.internationalApplicants ?? 'unknown';
  out.bangladeshEligible = out.bangladeshEligible ?? 'unknown';
  out.visaSupport = out.visaSupport ?? 'not-stated';
  out.sourceKind = out.sourceKind ?? 'employer';
  out.applicationDestinationType = out.applicationDestinationType ?? 'source-only';
  out.deadlineTimezone = out.deadlineTimezone ?? 'Asia/Dhaka';
  out.ownerApproved = out.ownerApproved ?? false;
  out.demo = out.demo ?? false;
  out.sponsored = out.sponsored ?? false;
  return out;
}

/**
 * Validate a normalised job. `registries` = {
 *   countries: [{id, region}], sectors: [ids], languages: [codes],
 *   routes: [{id, country, categories: [ids]}]
 * } — pass `null` to skip registry-membership checks (used only for the
 * server-side unpublish/re-verify transforms of already-schema-valid files).
 * Returns [{field, message}] — empty when valid.
 */
export function validateJob(job, registries = null) {
  const errors = [];
  const err = (field, message) => errors.push({ field, message });
  const j = isPlainObject(job) ? job : {};

  const checkPair = (key, required) => {
    const v = j[key];
    if (v === undefined) {
      if (required) err(key, `${key} is required (English and Bengali)`);
      return;
    }
    if (!isPlainObject(v) || isBlank(v.en) || isBlank(v.bn)) {
      err(key, `${key} needs both en and bn text`);
    }
  };
  const checkEnum = (key, values, required = false) => {
    if (j[key] === undefined) {
      if (required) err(key, `${key} is required`);
      return;
    }
    if (!values.includes(j[key])) err(key, `${key} must be one of: ${values.join(', ')}`);
  };
  const checkDate = (key, required = false) => {
    if (j[key] === undefined) {
      if (required) err(key, `${key} is required (YYYY-MM-DD)`);
      return;
    }
    if (!isValidDateString(j[key])) err(key, `${key} must be a valid YYYY-MM-DD date`);
  };
  const checkHttps = (key, required = false) => {
    if (j[key] === undefined) {
      if (required) err(key, `${key} is required`);
      return;
    }
    if (!isHttpsUrl(j[key])) err(key, `${key} must be a valid https:// URL`);
  };

  /* identity */
  checkEnum('status', ENUMS.status, true);
  checkEnum('verification', ENUMS.verification, true);
  checkPair('title', true);
  checkPair('occupation', true);
  checkPair('city', false);
  if (isBlank(j.sector)) err('sector', 'sector is required');
  if (isBlank(j.country)) err('country', 'country is required');
  if (isBlank(j.region)) err('region', 'region is required');
  if (isBlank(j.employerName) || String(j.employerName).trim().length < 2) {
    err('employerName', 'employerName is required (at least 2 characters)');
  }
  if (j.occupationId && isBlank(j.mappingEvidence)) {
    err('mappingEvidence', 'occupationId requires a mappingEvidence quote from the job source');
  }
  if (j.demo === true && j.occupationId) {
    err('occupationId', 'a demo record cannot be mapped to an occupation');
  }

  /* vacancy / employer */
  checkEnum('jobType', ENUMS.jobType, true);
  for (const key of ['vacancies', 'contractMonths']) {
    if (j[key] !== undefined && (!Number.isInteger(j[key]) || j[key] <= 0)) {
      err(key, `${key} must be a positive whole number`);
    }
  }
  checkPair('contractNote', false);
  if (j.employerWebsite !== undefined) checkHttps('employerWebsite');

  /* salary */
  for (const key of ['salaryMin', 'salaryMax']) {
    if (j[key] !== undefined && !(typeof j[key] === 'number' && Number.isFinite(j[key]) && j[key] >= 0)) {
      err(key, `${key} must be a non-negative number`);
    }
  }
  if (j.salaryMin !== undefined && j.salaryMax !== undefined && j.salaryMax < j.salaryMin) {
    err('salaryMax', 'salaryMax must be greater than or equal to salaryMin');
  }
  if (j.currency !== undefined && !/^[A-Z]{3}$/.test(j.currency)) {
    err('currency', 'currency must be a 3-letter code such as BDT, SAR or USD');
  }
  checkEnum('salaryPeriod', ENUMS.salaryPeriod);
  for (const key of ['bdtEstimate', 'exchangeRate']) {
    if (j[key] !== undefined && !(typeof j[key] === 'number' && j[key] > 0)) {
      err(key, `${key} must be greater than zero`);
    }
  }
  checkDate('exchangeRateDate');

  /* benefits */
  checkPair('overtime', false);
  checkEnum('accommodation', ENUMS.accommodation);
  checkEnum('meals', ENUMS.meals);
  checkEnum('transport', ENUMS.transport);
  checkEnum('airfare', ENUMS.airfare);

  /* requirements */
  for (const key of ['ageMin', 'ageMax']) {
    if (j[key] !== undefined && (!Number.isInteger(j[key]) || j[key] < 16 || j[key] > 70)) {
      err(key, `${key} must be a whole number between 16 and 70`);
    }
  }
  if (j.ageMin !== undefined && j.ageMax !== undefined && j.ageMax < j.ageMin) {
    err('ageMax', 'ageMax must be greater than or equal to ageMin');
  }
  checkPair('education', false);
  checkPair('experience', false);
  checkPair('languageRequirement', false);
  if (j.languages !== undefined) {
    if (!Array.isArray(j.languages)) err('languages', 'languages must be a list');
    else {
      j.languages.forEach((l, i) => {
        if (!isPlainObject(l) || typeof l.code !== 'string' || l.code.length < 2 || l.code.length > 5) {
          err('languages', `languages[${i}].code is required (2–5 characters)`);
          return;
        }
        if (l.level !== undefined && !ENUMS.languageLevel.includes(l.level)) {
          err('languages', `languages[${i}].level must be one of: ${ENUMS.languageLevel.join(', ')}`);
        }
        if (l.note !== undefined && (!isPlainObject(l.note) || isBlank(l.note.bn) || isBlank(l.note.en))) {
          err('languages', `languages[${i}].note needs both bn and en text`);
        }
      });
    }
  }
  if (j.skills !== undefined) {
    if (!Array.isArray(j.skills)) err('skills', 'skills must be a list');
    else j.skills.forEach((s, i) => {
      if (!isPlainObject(s) || isBlank(s.bn) || isBlank(s.en)) err('skills', `skills[${i}] needs both bn and en text`);
    });
  }
  checkEnum('gender', ENUMS.gender);

  /* eligibility — every affirmative/restrictive claim needs its quotation */
  checkEnum('eligibility', ENUMS.eligibility);
  checkEnum('qualificationLevel', ENUMS.qualificationLevel);
  checkPair('visaType', false);
  checkEnum('internationalApplicants', ENUMS.internationalApplicants);
  checkEnum('bangladeshEligible', ENUMS.bangladeshEligible);
  checkEnum('visaSupport', ENUMS.visaSupport);
  checkEnum('experienceLevel', ENUMS.experienceLevel);
  checkPair('restrictionNote', false);
  checkEnum('sourceKind', ENUMS.sourceKind);

  if (j.eligibility === 'explicitly-open' && isBlank(j.eligibilityEvidence)) {
    err('eligibilityEvidence', 'eligibility: explicitly-open requires eligibilityEvidence quoting the source');
  }
  if (j.qualificationLevel !== undefined && isBlank(j.qualificationEvidence)) {
    err('qualificationEvidence', 'qualificationLevel requires qualificationEvidence quoting the source');
  }
  if (
    (j.internationalApplicants === 'open' || j.internationalApplicants === 'restricted') &&
    isBlank(j.internationalEvidence)
  ) {
    err('internationalEvidence', 'internationalApplicants open/restricted requires an internationalEvidence quotation');
  }
  if (j.bangladeshEligible === 'yes' && isBlank(j.bangladeshEvidence)) {
    err('bangladeshEvidence', 'bangladeshEligible: yes requires bangladeshEvidence quoting the source');
  }
  if (j.visaSupport === 'employer-assisted' && isBlank(j.visaEvidence)) {
    err('visaEvidence', 'visaSupport: employer-assisted requires a visaEvidence quotation');
  }
  if (j.internationalApplicants === 'restricted' && j.restrictionNote === undefined) {
    err('restrictionNote', 'internationalApplicants: restricted requires a restrictionNote (English and Bengali)');
  }

  /* work route */
  if (j.workCategory !== undefined && j.workRoute === undefined) {
    err('workCategory', 'workCategory requires workRoute');
  }
  if (j.demo === true && j.workRoute !== undefined) {
    err('workRoute', 'A demo record cannot be attached to a verified work route');
  }

  /* application */
  if (j.documents !== undefined) {
    if (!Array.isArray(j.documents)) err('documents', 'documents must be a list');
    else j.documents.forEach((d, i) => {
      if (!isPlainObject(d) || isBlank(d.bn) || isBlank(d.en)) err('documents', `documents[${i}] needs both bn and en text`);
    });
  }
  if (j.applicationUrl !== undefined) checkHttps('applicationUrl');
  checkEnum('applicationDestinationType', ENUMS.applicationDestinationType);
  checkDate('applicationUrlCheckedAt');
  checkPair('applicationNote', false);
  checkDate('deadline');
  checkDate('closedAt');
  if (j.deadlineTimezone !== undefined && (typeof j.deadlineTimezone !== 'string' || j.deadlineTimezone.trim() === '')) {
    err('deadlineTimezone', 'deadlineTimezone must be an IANA timezone such as Asia/Dhaka');
  }
  checkPair('deadlineNote', false);
  checkPair('bmetNote', false);
  checkPair('govtCostNote', false);

  /* copy + verification */
  checkPair('summary', true);
  if (!Array.isArray(j.sources) || j.sources.length === 0) {
    err('sources', 'at least one source is required');
  } else {
    j.sources.forEach((s, i) => {
      if (!isPlainObject(s)) { err('sources', `sources[${i}] must be an object`); return; }
      if (isBlank(s.title) || String(s.title).trim().length < 2) err('sources', `sources[${i}].title is required`);
      if (!isHttpsUrl(s.url)) err('sources', `sources[${i}].url must be a valid https:// URL`);
      if (!ENUMS.sourceType.includes(s.type)) err('sources', `sources[${i}].type must be one of: ${ENUMS.sourceType.join(', ')}`);
      if (!isValidDateString(s.accessedAt)) err('sources', `sources[${i}].accessedAt must be a valid YYYY-MM-DD date`);
    });
  }
  checkDate('lastVerifiedAt', true);
  checkDate('reviewDueAt');
  checkDate('publishedAt', true);
  checkDate('lastUpdatedAt');
  if (j.sponsorshipLabel !== undefined && j.sponsored !== true) {
    err('sponsorshipLabel', 'sponsorshipLabel requires sponsored: true');
  }

  /* golden publication gates — identical to the Zod superRefine rules */
  if (j.status === 'published' && j.ownerApproved !== true) {
    err('ownerApproved', 'A published job requires ownerApproved: true');
  }
  if (j.status === 'published' && j.verification === 'C') {
    err('verification', 'Verification level C can never be published');
  }
  if (j.status === 'published' && j.demo !== true && isBlank(j.applicationUrl)) {
    err('applicationUrl', 'A published real job requires an applicationUrl');
  }
  if (j.status === 'published' && j.closedAt !== undefined) {
    err('closedAt', 'A closed job cannot be published — set status to draft');
  }

  /* registry membership (admin save path) */
  if (registries) {
    const country = registries.countries.find((c) => c.id === j.country);
    if (!country) {
      err('country', `country "${j.country ?? ''}" is not in the country registry`);
    } else if (j.region !== undefined && country.region !== j.region) {
      err('region', `region must be ${country.region} for country ${country.id}`);
    }
    if (!registries.sectors.includes(j.sector)) {
      err('sector', `sector "${j.sector ?? ''}" is not in the sector registry`);
    }
    if (Array.isArray(j.languages)) {
      for (const l of j.languages) {
        if (l && typeof l.code === 'string' && !registries.languages.includes(l.code)) {
          err('languages', `language code "${l.code}" is not in the language registry`);
        }
      }
    }
    if (j.occupationId !== undefined && Array.isArray(registries.occupations) && !registries.occupations.includes(j.occupationId)) {
      err('occupationId', `occupationId "${j.occupationId}" is not in the occupation registry`);
    }
    if (j.workRoute !== undefined) {
      const route = registries.routes.find((r) => r.id === j.workRoute);
      if (!route) {
        err('workRoute', `Unknown work route "${j.workRoute}"`);
      } else {
        if (route.country !== j.country) {
          err('workRoute', `Work route "${route.id}" belongs to ${route.country}, not ${j.country}`);
        }
        if (j.workCategory !== undefined && !route.categories.includes(j.workCategory)) {
          err('workCategory', `Work route "${route.id}" has no category "${j.workCategory}"`);
        }
      }
    }
  }

  return errors;
}

/** Effective review-due date: explicit `reviewDueAt`, else verification + 7d. */
export function reviewDueDateOf(job) {
  if (job && isValidDateString(job.reviewDueAt)) return job.reviewDueAt;
  if (job && isValidDateString(job.lastVerifiedAt)) return addDays(job.lastVerifiedAt, 7);
  return null;
}

/**
 * Publish-readiness gate for batch approval: the full schema validation of
 * the *transformed* (published) record, plus the freshness rules the public
 * gate applies — a job whose deadline or review window has passed would be
 * committed but instantly hidden, so approval must refuse it instead.
 * `today` is a YYYY-MM-DD string (Asia/Dhaka).
 */
export function validateJobForPublish(job, registries, today) {
  const errors = validateJob(job, registries);
  const err = (field, message) => errors.push({ field, message });
  if (job?.demo === true) {
    err('demo', 'Demo records can never be published from a batch');
  }
  if (job?.closedAt !== undefined) {
    err('closedAt', 'Closed jobs cannot be published');
  }
  if (typeof job?.deadline === 'string' && isValidDateString(job.deadline) && job.deadline < today) {
    err('deadline', `Deadline ${job.deadline} has passed — re-check the original posting before publishing`);
  }
  const due = reviewDueDateOf(job);
  if (due && due < today) {
    err('reviewDueAt', `Review date ${due} has passed — re-verify the original posting first`);
  }
  return errors;
}
