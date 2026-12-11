/**
 * Markdown frontmatter read/write for admin job records.
 *
 * The serializer emits one canonical field order with JSON-quoted strings
 * (valid YAML double-quoted scalars), bare YYYY-MM-DD dates, and block
 * sequences. The parser reads that canonical form plus the variations
 * already present in `src/content/jobs/` (flow sequences such as
 * `searchAliases: ["a", "b"]`, plain or quoted scalars, nested bn/en maps,
 * sequence-of-map entries). `tests/admin.test.mjs` round-trips every real
 * job file through parse → normalise → serialise → parse to keep the two
 * in lock-step. Plain ESM, no dependencies: browser, Vercel function and
 * tests all import this same file.
 */

const DATE_KEYS = new Set([
  'deadline', 'closedAt', 'exchangeRateDate', 'applicationUrlCheckedAt',
  'lastVerifiedAt', 'reviewDueAt', 'publishedAt', 'lastUpdatedAt', 'accessedAt',
]);

/** Canonical emission order, following the schema's field groups. */
export const FIELD_ORDER = [
  'status', 'verification', 'demo',
  'title', 'originalTitle', 'occupation', 'occupationId', 'mappingEvidence',
  'sector', 'region', 'country', 'city',
  'jobType', 'vacancies', 'contractMonths', 'contractNote',
  'employerName', 'employerWebsite', 'employerEvidence',
  'salaryMin', 'salaryMax', 'currency', 'salaryPeriod', 'salaryGross',
  'bdtEstimate', 'exchangeRate', 'exchangeRateSource', 'exchangeRateDate',
  'overtime', 'accommodation', 'meals', 'transport', 'airfare',
  'ageMin', 'ageMax', 'education', 'experience', 'languageRequirement',
  'languages', 'skills', 'gender',
  'eligibility', 'eligibilityEvidence', 'qualificationLevel', 'qualificationEvidence',
  'internationalApplicants', 'internationalEvidence',
  'bangladeshEligible', 'bangladeshEvidence',
  'visaSupport', 'visaEvidence', 'experienceLevel', 'restrictionNote', 'sourceKind',
  'visaType', 'workRoute', 'workCategory', 'documents',
  'applicationUrl', 'salaryEvidence', 'applicationDestinationType',
  'applicationUrlCheckedAt', 'applicationNote', 'deadline', 'closedAt',
  'deadlineTimezone', 'deadlineNote', 'bmetNote', 'govtCostNote',
  'summary', 'searchAliases',
  'sources', 'lastVerifiedAt', 'reviewDueAt',
  'ownerApproved', 'publishedAt', 'lastUpdatedAt',
  'sponsored', 'sponsorshipLabel',
];

const SOURCE_ORDER = ['title', 'url', 'type', 'accessedAt', 'claims'];
const LANGUAGE_ORDER = ['code', 'level', 'certificate', 'note'];

/* ------------------------------------------------------------------ parser */

function coercePlain(text) {
  const v = text.trim();
  if (v === '' || v === 'null' || v === '~') return null;
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+$/.test(v)) return Number(v);
  if (/^-?\d+\.\d+$/.test(v)) return Number(v);
  return v;
}

function parseDoubleQuoted(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n');
  }
}

/** Split a flow collection body on top-level commas (quote/bracket aware). */
function splitFlow(body) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let current = '';
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (quote) {
      current += ch;
      if (ch === '\\' && quote === '"' && i + 1 < body.length) { current += body[i + 1]; i += 1; }
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; current += ch; continue; }
    if (ch === '[' || ch === '{') depth += 1;
    if (ch === ']' || ch === '}') depth -= 1;
    if (ch === ',' && depth === 0) { parts.push(current); current = ''; continue; }
    current += ch;
  }
  if (current.trim() !== '') parts.push(current);
  return parts;
}

export function parseScalar(text) {
  const v = text.trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    if (inner === '') return [];
    return splitFlow(inner).map((part) => parseScalar(part));
  }
  if (v.startsWith('{') && v.endsWith('}')) {
    const inner = v.slice(1, -1).trim();
    const obj = {};
    if (inner === '') return obj;
    for (const part of splitFlow(inner)) {
      const idx = part.indexOf(':');
      if (idx === -1) continue;
      const key = part.slice(0, idx).trim().replace(/^["']|["']$/g, '');
      obj[key] = parseScalar(part.slice(idx + 1));
    }
    return obj;
  }
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) return parseDoubleQuoted(v);
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
  return coercePlain(v);
}

const KEY_RE = /^([^:\s][^:]*?):(?:\s+(.*))?$/;

function toLines(text) {
  const lines = [];
  for (const raw of text.split('\n')) {
    if (raw.trim() === '' || raw.trim().startsWith('#')) continue;
    const expanded = raw.replace(/\t/g, '  ');
    const indent = expanded.length - expanded.trimStart().length;
    lines.push({ indent, text: expanded.trim() });
  }
  return lines;
}

export function parseFrontmatter(text) {
  let lines = toLines(text);
  let pos = 0;

  const peek = () => lines[pos];

  function parseBlock(minIndent) {
    const first = peek();
    if (!first || first.indent < minIndent) return null;
    if (first.text === '-' || first.text.startsWith('- ')) return parseSequence(first.indent);
    if (KEY_RE.test(first.text)) return parseMapping(first.indent);
    pos += 1;
    return parseScalar(first.text);
  }

  function parseMapping(indent) {
    const obj = {};
    while (pos < lines.length) {
      const line = peek();
      if (!line || line.indent !== indent) break;
      const m = KEY_RE.exec(line.text);
      if (!m) break;
      const key = m[1].trim();
      const rest = m[2];
      pos += 1;
      if (rest !== undefined && rest.trim() !== '') {
        let value = rest.trim();
        /* Folded plain-scalar continuations: deeper lines that cannot be a
           nested block under a scalar key are wrapped text. */
        const isPlain = !value.startsWith('"') && !value.startsWith("'") && !value.startsWith('[') && !value.startsWith('{');
        if (isPlain) {
          while (pos < lines.length && lines[pos].indent > indent) {
            value += ` ${lines[pos].text.trim()}`;
            pos += 1;
          }
        }
        obj[key] = parseScalar(value);
      } else {
        const next = peek();
        if (!next || next.indent < indent) { obj[key] = null; continue; }
        if ((next.text === '-' || next.text.startsWith('- ')) && next.indent >= indent) {
          obj[key] = parseSequence(next.indent);
        } else if (next.indent > indent) {
          obj[key] = parseBlock(next.indent);
        } else {
          obj[key] = null;
        }
      }
    }
    return obj;
  }

  function parseSequence(indent) {
    const arr = [];
    while (pos < lines.length) {
      const line = peek();
      if (!line || line.indent !== indent || !(line.text === '-' || line.text.startsWith('- '))) break;
      const itemText = line.text === '-' ? '' : line.text.slice(2).trim();
      pos += 1;
      if (itemText === '') {
        const next = peek();
        arr.push(next && next.indent > indent ? parseBlock(next.indent) : null);
        continue;
      }
      if (KEY_RE.test(itemText)) {
        /* Sequence-of-maps: rewrite the dash line at its virtual indent and
           parse the mapping segment that follows it. */
        const virtual = { indent: indent + 2, text: itemText };
        const segment = [virtual];
        while (pos < lines.length && lines[pos].indent > indent) {
          segment.push(lines[pos]);
          pos += 1;
        }
        // Parse the segment in isolation by temporarily swapping the line list.
        const outerLines = lines;
        const outerPos = pos;
        lines = segment;
        pos = 0;
        const item = parseMapping(indent + 2);
        lines = outerLines;
        pos = outerPos;
        arr.push(item);
        continue;
      }
      arr.push(parseScalar(itemText));
    }
    return arr;
  }

  const result = parseBlock(0);
  return result && typeof result === 'object' && !Array.isArray(result) ? result : {};
}

/** Split a Markdown file into frontmatter data and body text. */
export function parseJobMarkdown(markdown) {
  const text = String(markdown ?? '').replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/.exec(text);
  if (!match) throw new Error('job file has no frontmatter block');
  return { data: parseFrontmatter(match[1]), body: match[2] ?? '' };
}

/* --------------------------------------------------------------- serializer */

function scalarFor(key, value) {
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  if (DATE_KEYS.has(key)) return String(value);
  return JSON.stringify(String(value));
}

function orderedKeys(obj, preferred) {
  const keys = Object.keys(obj).filter((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '');
  return [...preferred.filter((k) => keys.includes(k)), ...keys.filter((k) => !preferred.includes(k))];
}

function emitPair(lines, indent, key, value) {
  lines.push(`${indent}${key}:`);
  emitMap(lines, `${indent}  `, value, ['bn', 'en']);
}

function emitMap(lines, indent, obj, preferred) {
  for (const key of orderedKeys(obj, preferred)) {
    const value = obj[key];
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      lines.push(`${indent}${key}:`);
      emitSequence(lines, `${indent}  `, value);
    } else if (value && typeof value === 'object') {
      emitPair(lines, indent, key, value);
    } else {
      lines.push(`${indent}${key}: ${scalarFor(key, value)}`);
    }
  }
}

function emitSequence(lines, indent, arr) {
  for (const item of arr) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const preferred = 'title' in item ? SOURCE_ORDER : 'code' in item ? LANGUAGE_ORDER : ['bn', 'en'];
      const keys = orderedKeys(item, preferred);
      if (keys.length === 0) continue;
      keys.forEach((key, i) => {
        const value = item[key];
        const prefix = i === 0 ? `${indent}- ` : `${indent}  `;
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          lines.push(`${prefix}${key}:`);
          emitMap(lines, `${indent}    `, value, ['bn', 'en']);
        } else if (Array.isArray(value)) {
          lines.push(`${prefix}${key}:`);
          emitSequence(lines, `${indent}    `, value);
        } else {
          lines.push(`${prefix}${key}: ${scalarFor(key, value)}`);
        }
      });
    } else if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
      lines.push(`${indent}- ${scalarFor('', item)}`);
    }
  }
}

/** Serialise a normalised job to a complete Markdown file. */
export function serializeJobMarkdown(job, body = '') {
  const lines = ['---'];
  for (const key of orderedKeys(job, FIELD_ORDER)) {
    const value = job[key];
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      lines.push(`${key}:`);
      emitSequence(lines, '  ', value);
    } else if (value && typeof value === 'object') {
      emitPair(lines, '', key, value);
    } else {
      lines.push(`${key}: ${scalarFor(key, value)}`);
    }
  }
  lines.push('---');
  const head = lines.join('\n');
  const trail = String(body ?? '').replace(/\s+$/, '');
  return trail ? `${head}\n${trail}\n` : `${head}\n`;
}
