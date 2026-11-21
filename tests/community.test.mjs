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

import {
  ALLOWED_COMMUNITY_HOSTS,
  COMMUNITY_CHANNELS,
  ACTIVE_COMMUNITY_CHANNELS,
  isAllowedCommunityUrl,
} from '../src/data/community.ts';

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

test('only the three owner-supplied URLs are configured', () => {
  const byId = new Map(COMMUNITY_CHANNELS.map((c) => [c.id, c]));
  assert.equal(byId.get('telegram').url, 'https://t.me/fiwfhofficial');
  assert.equal(byId.get('telegram').nameEn, 'FIWFH Official Channel');
  assert.equal(byId.get('whatsapp').url, 'https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z');
  assert.equal(byId.get('whatsapp').nameEn, 'FIWFH WhatsApp Channel');
  assert.equal(byId.get('whatsapp-community').url, 'https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3');
  assert.equal(byId.get('whatsapp-community').nameEn, 'Join FIWFH WhatsApp Community');
  assert.equal(byId.get('telegram-group').url, null, 'no Telegram discussion group was supplied');
  assert.equal(ACTIVE_COMMUNITY_CHANNELS.length, 3);
});

test('an unset channel has no url and the page shows no Join button', () => {
  for (const channel of COMMUNITY_CHANNELS) {
    if (channel.url === null) {
      assert.equal(isAllowedCommunityUrl(channel.url), false);
      assert.equal(channel.lastCheckedAt, null);
      assert.ok(channel.descriptionBn.length > 20 && channel.descriptionEn.length > 20);
      assert.ok(channel.purposeBn.length > 0 && channel.purposeEn.length > 0);
    } else {
      assert.ok(channel.lastCheckedAt, 'a live URL needs a check date');
    }
  }
});
