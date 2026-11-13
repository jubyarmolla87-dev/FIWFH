import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * English guide bodies.
 *
 * The Bengali file owns a guide's metadata; `src/content/guides-en/<same id>.md`
 * supplies the translated body. These checks keep the two in step: a guide that
 * is published without a translation, or a translation that silently lost a
 * section, fails here instead of reaching a reader.
 */

const ROOT = path.resolve(import.meta.dirname, '..');
const BN_DIR = path.join(ROOT, 'src', 'content', 'guides');
const EN_DIR = path.join(ROOT, 'src', 'content', 'guides-en');
const BENGALI = /[\u0980-\u09FF]/;

const ids = (dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => f.replace(/\.md$/, ''));

const body = (file) => {
  const text = readFileSync(file, 'utf8');
  const match = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]*)$/);
  return match ? match[1] : text;
};

const isPublished = (file) => /^status:\s*published\s*$/m.test(readFileSync(file, 'utf8'));

test('every published guide has an English body', () => {
  const missing = ids(BN_DIR)
    .filter((id) => isPublished(path.join(BN_DIR, `${id}.md`)))
    .filter((id) => !ids(EN_DIR).includes(id));
  assert.deepEqual(missing, [], `guides without an English translation: ${missing.join(', ')}`);
});

test('English guide bodies carry no Bengali text', () => {
  const offenders = ids(EN_DIR).filter((id) =>
    BENGALI.test(body(path.join(EN_DIR, `${id}.md`))),
  );
  assert.deepEqual(offenders, [], `English bodies containing Bengali: ${offenders.join(', ')}`);
});

test('every English guide keeps the Bengali section structure', () => {
  for (const id of ids(EN_DIR)) {
    const bn = body(path.join(BN_DIR, `${id}.md`));
    const en = body(path.join(EN_DIR, `${id}.md`));
    const bnHeadings = (bn.match(/^##\s+/gm) || []).length;
    const enHeadings = (en.match(/^##\s+/gm) || []).length;
    assert.equal(enHeadings, bnHeadings, `${id}: ${enHeadings} English sections vs ${bnHeadings} Bengali`);
    assert.ok(en.trim().length > 500, `${id}: English body looks truncated`);
  }
});

test('every published guide has an illustration on disk', () => {
  /* The card renders `/images/guides/<id>.svg`; a missing file is a broken
     image on the homepage and the guides index. */
  const ART = path.join(ROOT, 'public', 'images', 'guides');
  const missing = ids(BN_DIR)
    .filter((id) => isPublished(path.join(BN_DIR, `${id}.md`)))
    .filter((id) => !readdirSync(ART).includes(`${id}.svg`));
  assert.deepEqual(missing, [], `guides without artwork: ${missing.join(', ')}`);
});
