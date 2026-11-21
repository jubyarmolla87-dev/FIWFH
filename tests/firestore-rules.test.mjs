/**
 * Firestore rules guard rails.
 *
 * These tests do NOT claim the ruleset was compiled by Firebase. They are a
 * deterministic local analyzer that catches the defect this file was written
 * to prevent: a rules function referencing a wildcard (`userId`) that is only
 * bound in a nested `match` block. Firebase Rules functions are lexically
 * scoped, so that reference fails at publish time.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  MAX_CAREER_FIELD,
  MAX_LIST_ITEMS,
  MAX_NOTIFICATIONS,
  emptyUserRecord,
} from '../src/lib/user-store.ts';

const SOURCE = readFileSync('firestore.rules', 'utf8');

/** Blank out string literals and line comments so braces/regex text are inert. */
function stripLiterals(source) {
  let out = '';
  let quote = null;
  let comment = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (comment) {
      if (ch === '\n') { comment = false; out += '\n'; } else out += ' ';
      continue;
    }
    if (quote) {
      if (ch === '\\') { out += '  '; i += 1; continue; }
      if (ch === quote) { out += ch; quote = null; } else out += ' ';
      continue;
    }
    if (ch === '/' && source[i + 1] === '/') { comment = true; out += '  '; i += 1; continue; }
    if (ch === "'" || ch === '"') { quote = ch; out += ch; continue; }
    out += ch;
  }
  return out;
}

function balancedBlock(source, openBraceIndex) {
  let depth = 0;
  for (let i = openBraceIndex; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error('unbalanced braces in firestore.rules');
}

function blocks(source, opener) {
  const regex = new RegExp(opener.source, 'g');
  const found = [];
  let match;
  while ((match = regex.exec(source))) {
    const openBrace = match.index + match[0].length - 1;
    const end = balancedBlock(source, openBrace);
    found.push({
      start: match.index,
      bodyStart: openBrace + 1,
      end,
      groups: match.slice(1),
    });
  }
  return found;
}

function matchBlocks(source) {
  return blocks(source, MATCH_OPENER).map((b) => ({
    ...b,
    header: b.groups[0] ?? '',
  }));
}

function functionBlocks(source) {
  return blocks(source, FUNCTION_OPENER).map((b) => ({
    ...b,
    name: b.groups[0] ?? '',
    params: b.groups[1] ?? '',
  }));
}

function wildcardsIn(path) {
  return [...path.matchAll(/\{([A-Za-z_]\w*)(?:=\*\*)?\}/g)].map((m) => m[1]);
}

// Captures the full path INCLUDING wildcards such as {userId}, stopping at the
// final brace that opens the match block.
const MATCH_OPENER = /\bmatch\s+([^\n{]*(?:\{[^\n{}]*\}[^\n{]*)*)\{/;
const FUNCTION_OPENER = /\bfunction\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{/;

const KEYWORDS = new Set([
  'return', 'true', 'false', 'null', 'is', 'in', 'string', 'list', 'map', 'bool',
  'int', 'float', 'number', 'timestamp', 'duration', 'path', 'latlng', 'let',
  'if', 'else', 'service', 'rules_version', 'match', 'allow', 'function',
  'get', 'list', 'create', 'update', 'delete', 'read', 'write',
]);

/** Bare identifiers only: not property accesses and not method calls. */
function bareIdentifiers(body) {
  const out = [];
  const regex = /\b([A-Za-z_]\w*)\b/g;
  let match;
  while ((match = regex.exec(body))) {
    const name = match[1];
    const index = match.index;
    let before = index - 1;
    while (before >= 0 && /\s/.test(body[before])) before -= 1;
    if (body[before] === '.') continue;
    let after = index + name.length;
    while (after < body.length && /\s/.test(body[after])) after += 1;
    if (body[after] === '(') continue;
    if (KEYWORDS.has(name)) continue;
    out.push(name);
  }
  return out;
}

/** Find functions that use a wildcard not bound where the function is defined. */
function outOfScopeWildcardUses(rulesText) {
  const source = stripLiterals(rulesText);
  const matches = matchBlocks(source);
  const functions = functionBlocks(source);
  const allWildcards = new Set(matches.flatMap((m) => wildcardsIn(m.header)));
  const violations = [];

  for (const fn of functions) {
    const available = new Set(
      fn.params.split(',').map((p) => p.trim()).filter(Boolean),
    );
    for (const match of matches) {
      if (match.start < fn.start && match.end > fn.end) {
        for (const wildcard of wildcardsIn(match.header)) available.add(wildcard);
      }
    }
    const body = source.slice(fn.bodyStart, fn.end);
    for (const identifier of bareIdentifiers(body)) {
      if (allWildcards.has(identifier) && !available.has(identifier)) {
        violations.push({ function: fn.name, identifier });
      }
    }
  }
  return { matches, functions, violations };
}

function functionBody(rulesText, name) {
  const fn = functionBlocks(stripLiterals(rulesText)).find((b) => b.name === name);
  assert.ok(fn, `function ${name}() is missing`);
  // stripLiterals preserves length, so the offsets also index the raw source.
  return rulesText.slice(fn.start, fn.end);
}

function quotedValues(text) {
  return [...text.matchAll(/'([^']*)'/g)].map((m) => m[1]);
}

test('no rules function uses an out-of-scope wildcard', () => {
  const { violations } = outOfScopeWildcardUses(SOURCE);
  assert.deepEqual(violations, [], 'a function references a wildcard outside its definition scope');
});

test('the analyzer detects the exact original validUser() defect', () => {
  // Negative control: reintroduce the bug and prove this suite fails on it.
  const broken = SOURCE
    .replace('function validUser(userId) {', 'function validUser() {')
    .replace('if signedInAs(userId) && validUser(userId);', 'if signedInAs(userId) && validUser();');
  assert.notEqual(broken, SOURCE, 'the negative-control rewrite must apply');
  const { violations } = outOfScopeWildcardUses(broken);
  assert.ok(
    violations.some((v) => v.function === 'validUser' && v.identifier === 'userId'),
    'the analyzer must flag the original validUser() scoping defect',
  );
});

test('validUser takes userId and the /users rule passes it explicitly', () => {
  assert.match(SOURCE, /function validUser\(userId\)\s*\{/);
  assert.match(SOURCE, /allow create, update: if signedInAs\(userId\) && validUser\(userId\);/);
  assert.equal(/allow create, update:[^\n]*validUser\(\)/.test(SOURCE), false);
});

test('ownership and denial invariants are intact', () => {
  assert.match(SOURCE, /request\.auth\.uid == userId/);
  assert.match(SOURCE, /allow get: if signedInAs\(userId\);/);
  assert.match(SOURCE, /allow delete: if signedInAs\(userId\);/);
  assert.match(SOURCE, /allow list: if false;/);
  assert.match(SOURCE, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.equal(/allow\s+(read|write|get|list|create|update|delete)\s*:\s*if\s+true\s*;/i.test(SOURCE), false);
  assert.equal(/allow read,?\s*write:\s*if\s+request\.auth\s*!=\s*null\s*;/.test(SOURCE), false);
});

test('top-level schema matches the client record exactly', () => {
  const clientFields = Object.keys(emptyUserRecord('user-a')).sort();
  const body = functionBody(SOURCE, 'validUser');
  const firstHasOnly = body.match(/keys\(\)\.hasOnly\(\[([\s\S]*?)\]\)/);
  assert.ok(firstHasOnly, 'validUser() must restrict top-level keys');
  assert.deepEqual(quotedValues(firstHasOnly[1]).sort(), clientFields);
  assert.match(body, /keys\(\)\.hasAll\(\[/);
  assert.match(body, /request\.resource\.data\.uid == userId/);
});

test('nested schemas match preferences, alerts and career', () => {
  const record = emptyUserRecord('user-a');
  // `career.updatedAt` is optional in the client record, so it is allowed but
  // not required by the rules. All other keys are always present.
  const expectations = [
    ['validPreferences', Object.keys(record.preferences), []],
    ['validAlerts', Object.keys(record.preferences.alerts), []],
    ['validCareer', Object.keys(record.career), ['updatedAt']],
  ];
  for (const [functionName, clientKeys, optionalKeys] of expectations) {
    const body = functionBody(SOURCE, functionName);
    const hasOnly = body.match(/keys\(\)\.hasOnly\(\[([\s\S]*?)\]\)/);
    const hasAll = body.match(/keys\(\)\.hasAll\(\[([\s\S]*?)\]\)/);
    assert.ok(hasOnly, `${functionName}() must restrict keys`);
    assert.ok(hasAll, `${functionName}() must require client keys`);
    assert.deepEqual(quotedValues(hasOnly[1]).sort(), [...clientKeys, ...optionalKeys].sort());
    assert.deepEqual(quotedValues(hasAll[1]).sort(), [...clientKeys].sort());
  }
  assert.match(functionBody(SOURCE, 'validAlerts'), /alerts\.enabled is bool/);
  assert.match(functionBody(SOURCE, 'validCareer'), /career\.skills is string/);
});

test('size limits mirror the client constants', () => {
  assert.equal(MAX_LIST_ITEMS, 500);
  assert.equal(MAX_NOTIFICATIONS, 200);
  assert.equal(MAX_CAREER_FIELD, 4000);
  assert.match(functionBody(SOURCE, 'validStringList'), /list\.size\(\) <= 500/);
  assert.match(functionBody(SOURCE, 'validNotifications'), /notifications\.size\(\) <= 200/);
  const career = functionBody(SOURCE, 'validCareer');
  const careerStringChecks = [...career.matchAll(/career\.\w+ is string && career\.\w+\.size\(\) <= 4000/g)];
  assert.equal(careerStringChecks.length, 6, 'all six text fields need a 4000-char cap');
});
