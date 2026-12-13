/**
 * Community link safety.
 *
 * The Community page may only ever point at a real WhatsApp or Telegram invite
 * on an allowed host. A shortened link, a redirector or a typo would send a job
 * seeker to an unrelated (or malicious) group, so the rule is enforced here
 * rather than trusted to whoever edits `src/data/community.ts`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import {
  ALLOWED_COMMUNITY_HOSTS,
  COMMUNITY_CHANNELS,
  ACTIVE_COMMUNITY_CHANNELS,
  isAllowedCommunityUrl,
  FACEBOOK_PAGE,
  isAllowedFacebookPageUrl,
  facebookPageUrlOrNull,
} from '../src/data/community.ts';
import { t } from '../src/i18n/ui.ts';

const BENGALI = /[\u0980-\u09FF]/;
const ROOT = path.resolve(import.meta.dirname, '..');

test('only real WhatsApp and Telegram invite hosts are allowed', () => {
  for (const url of [
    'https://chat.whatsapp.com/ABC123',
    'https://wa.me/8801700000000',
    'https://t.me/fiwfh',
  ]) {
    assert.equal(isAllowedCommunityUrl(url), true, url);
  }

  for (const url of [
    'http://chat.whatsapp.com/ABC123',
    'https://bit.ly/abc',
    'https://example.com/group',
    'https://chat.whatsapp.com.evil.test/abc',
    'javascript:alert(1)',
    'https://wa.me.evil.test/1',
    '',
    null,
  ]) {
    assert.equal(isAllowedCommunityUrl(url), false, String(url));
  }
});

test('the allowlist contains only the four documented hosts', () => {
  assert.deepEqual([...ALLOWED_COMMUNITY_HOSTS].sort(), [
    'chat.whatsapp.com',
    't.me',
    'wa.me',
    'whatsapp.com',
  ]);
});

test('an allowed host still needs an invite-shaped path', () => {
  for (const url of [
    'https://whatsapp.com/',
    'https://whatsapp.com/channel/',
    'https://whatsapp.com/about',
    'https://chat.whatsapp.com/',
    'https://chat.whatsapp.com/abc',
    'https://wa.me/',
    'https://wa.me/not-a-number',
    'https://t.me/',
    'https://t.me/a',
  ]) {
    assert.equal(isAllowedCommunityUrl(url), false, url);
  }

  for (const url of [
    'https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z',
    'https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3',
    'https://t.me/fiwfhofficial',
    'https://t.me/+VO3bXku2SJVkYTll',
  ]) {
    assert.equal(isAllowedCommunityUrl(url), true, url);
  }
});

test('every configured channel is either unset or on an allowed host', () => {
  assert.ok(COMMUNITY_CHANNELS.length >= 2);
  for (const channel of COMMUNITY_CHANNELS) {
    if (channel.url === null) continue;
    assert.equal(
      isAllowedCommunityUrl(channel.url),
      true,
      `${channel.id}: ${channel.url} is not an allowed invite link`,
    );
  }
  assert.equal(
    ACTIVE_COMMUNITY_CHANNELS.length,
    COMMUNITY_CHANNELS.filter((c) => c.url !== null).length,
  );
});

test('only the four owner-supplied URLs are configured', () => {
  const byId = new Map(COMMUNITY_CHANNELS.map((c) => [c.id, c]));
  assert.equal(byId.get('telegram').url, 'https://t.me/fiwfhofficial');
  assert.equal(byId.get('telegram').nameEn, 'FIWFH Official Channel');
  assert.equal(byId.get('whatsapp').url, 'https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z');
  assert.equal(byId.get('whatsapp').nameEn, 'FIWFH WhatsApp Channel');
  assert.equal(byId.get('whatsapp-community').url, 'https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3');
  assert.equal(byId.get('whatsapp-community').nameEn, 'Join FIWFH WhatsApp Community');
  assert.equal(byId.get('telegram-group').url, 'https://t.me/+VO3bXku2SJVkYTll');
  assert.equal(byId.get('telegram-group').nameEn, 'Telegram Discussion Group');
  assert.equal(ACTIVE_COMMUNITY_CHANNELS.length, 4);
});

test('every configured channel has a real URL and a check date', () => {
  for (const channel of COMMUNITY_CHANNELS) {
    assert.equal(isAllowedCommunityUrl(channel.url), true, channel.id);
    assert.ok(channel.lastCheckedAt, 'a live URL needs a check date');
    assert.ok(channel.descriptionBn.length > 20 && channel.descriptionEn.length > 20);
    assert.ok(channel.purposeBn.length > 0 && channel.purposeEn.length > 0);
  }
});

test('all four owner-supplied channels are open, none is "coming soon"', () => {
  assert.equal(COMMUNITY_CHANNELS.length, 4);
  assert.equal(ACTIVE_COMMUNITY_CHANNELS.length, 4);
  for (const channel of COMMUNITY_CHANNELS) {
    for (const item of [...channel.purposeEn, ...channel.purposeBn]) {
      assert.doesNotMatch(item, /would apply when it opens|when it opens/i, `${channel.id}: ${item}`);
    }
  }
});

test('every channel field is genuinely bilingual', () => {
  for (const channel of COMMUNITY_CHANNELS) {
    for (const [field, value] of Object.entries({
      nameEn: channel.nameEn,
      descriptionEn: channel.descriptionEn,
      joinLabelEn: channel.joinLabelEn,
    })) {
      assert.ok(value.trim(), `${channel.id}.${field} is empty`);
      assert.ok(!BENGALI.test(value), `${channel.id}.${field} must not contain Bengali`);
    }
    for (const [field, value] of Object.entries({
      nameBn: channel.nameBn,
      descriptionBn: channel.descriptionBn,
      joinLabelBn: channel.joinLabelBn,
    })) {
      assert.ok(BENGALI.test(value), `${channel.id}.${field} must contain Bengali`);
    }
    for (const item of channel.purposeEn) {
      assert.ok(!BENGALI.test(item), `${channel.id} purposeEn must be English: ${item}`);
    }
    for (const item of channel.purposeBn) {
      assert.ok(BENGALI.test(item), `${channel.id} purposeBn must contain Bengali: ${item}`);
    }
  }
});

test('public moderation copy states the groups are unmoderated and claims nothing', () => {
  assert.equal(t('en', 'community.moderationTitle'), 'Reporting a problem');
  const en = t('en', 'community.moderationText');
  const bn = t('bn', 'community.moderationText');

  // Owner decision B-08 = Option A (2026-12-01): explicit, not implied.
  assert.match(en, /does not moderate/i);
  assert.match(bn, /মডারেট করে না/);
  assert.doesNotMatch(en, /actively moderated|24\/7|we moderate|moderation team/i);
  // The old sentence implied FIWFH reads *some* messages; it must not return.
  assert.doesNotMatch(en, /cannot read every message in a third-party group/i);
  assert.match(en, /report page|email/i);
  assert.match(bn, /রিপোর্ট পেজ|ইমেইল/);
  assert.ok(BENGALI.test(bn), 'Bengali moderation copy must be Bengali');
});

test('no community string claims moderation, vetting or a reply inside the groups', () => {
  const texts = [
    t('en', 'community.moderationTitle'),
    t('bn', 'community.moderationTitle'),
    t('en', 'community.moderationText'),
    t('bn', 'community.moderationText'),
    t('en', 'community.rulesTitle'),
    t('bn', 'community.rulesTitle'),
  ];
  for (const channel of COMMUNITY_CHANNELS) {
    texts.push(
      channel.nameEn, channel.nameBn,
      channel.descriptionEn, channel.descriptionBn,
      ...channel.purposeEn, ...channel.purposeBn,
    );
  }
  for (const text of texts) {
    assert.doesNotMatch(
      text,
      /actively moderated|24\/7|we moderate|moderation team|vetted group|moderated group|we will remove|reviewed daily/i,
      text,
    );
  }
});

test('the Facebook Page is the owner-supplied fiwfhly page, in both languages', () => {
  assert.equal(FACEBOOK_PAGE.url, 'https://www.facebook.com/fiwfhly');
  assert.equal(facebookPageUrlOrNull(), 'https://www.facebook.com/fiwfhly');
  assert.ok(BENGALI.test(FACEBOOK_PAGE.nameBn));
  assert.ok(!BENGALI.test(FACEBOOK_PAGE.nameEn));
  assert.ok(!BENGALI.test(FACEBOOK_PAGE.descriptionEn));
  assert.ok(BENGALI.test(FACEBOOK_PAGE.descriptionBn));
  assert.equal(isAllowedFacebookPageUrl('https://www.facebook.com/fiwfhly'), true);
  assert.equal(isAllowedFacebookPageUrl('https://facebook.com/fiwfhly'), true);
  for (const url of ['http://www.facebook.com/fiwfhly', 'https://www.facebook.com/', 'https://facebook.com.evil.example/fiwfhly', null]) {
    assert.equal(isAllowedFacebookPageUrl(url), false, String(url));
  }
  // It is a public Page, not an invite channel: the four-channel allowlist is unchanged.
  assert.deepEqual([...ALLOWED_COMMUNITY_HOSTS].sort(), ['chat.whatsapp.com', 't.me', 'wa.me', 'whatsapp.com']);
  assert.equal(COMMUNITY_CHANNELS.length, 4);
});

test('community view has no stale "before the group opens" copy', () => {
  const source = readFileSync(path.join(ROOT, 'src', 'views', 'Community.astro'), 'utf8');
  assert.doesNotMatch(source, /until the group opens|before the group opens|would apply when it opens/i);
});
