/**
 * Job-alert delivery preparation — provider-independent and offline.
 *
 * Nothing here sends a message. A real provider is a *future* implementation
 * of `NotificationProvider`; with no provider the result is an honest
 * `skipped / no-provider`. This module only decides whether a notification is
 * allowed, deduplicates it, retries a provider safely and records status.
 */

import {
  isValidUid,
  notificationKey,
  recordNotificationOnce,
  type AlertPreferences,
  type NotificationKind,
  type NotificationRecord,
  type UserRecord,
} from './user-store.ts';

export interface NotificationPayload {
  /** Unique per user + job + kind. Safe to use as an idempotency key. */
  idempotencyKey: string;
  uid: string;
  jobId: string;
  kind: NotificationKind;
  title: string;
  /** Local job path or an absolute http(s) URL; never a javascript: URL. */
  url: string;
  country: string;
  occupation: string | null;
  category: string | null;
  createdAt: string;
}

/** Implemented later by the owner's chosen provider. No credentials here. */
export interface NotificationProvider {
  readonly id: string;
  send(payload: NotificationPayload): Promise<void>;
}

export type SkipReason =
  | 'no-provider'
  | 'invalid-payload'
  | 'alerts-disabled'
  | 'duplicate'
  | 'preference-mismatch';

export type DeliveryStatus = 'sent' | 'failed' | 'skipped';

export interface DeliveryResult {
  idempotencyKey: string;
  status: DeliveryStatus;
  reason?: SkipReason | 'provider-error';
  attempts: number;
  at: string;
}

export interface DeliveryState {
  sent: Set<string>;
  attempts: Map<string, number>;
  last: Map<string, DeliveryResult>;
}

export interface DeliveryJob {
  country: string;
  occupation: string | null;
  category: string | null;
}

export function createDeliveryState(): DeliveryState {
  return { sent: new Set(), attempts: new Map(), last: new Map() };
}

function clean(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed || null;
}

/**
 * Build a provider-independent payload. Throws on an invalid UID, missing job
 * identity or an unsafe URL, so a bad caller cannot produce a bogus event.
 */
export function makeNotificationPayload(input: {
  uid: string;
  jobId: string;
  kind: NotificationKind;
  title: string;
  url: string;
  country: string;
  occupation?: string | null;
  category?: string | null;
  createdAt?: string;
}): NotificationPayload {
  if (!isValidUid(input.uid)) throw new Error('a valid signed-in UID is required');
  const jobId = clean(input.jobId);
  const title = clean(input.title);
  const url = clean(input.url);
  if (!jobId || !title || !url) throw new Error('jobId, title and url are required');
  if (!url.startsWith('/')) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error('url must be a local path or an absolute http(s) URL');
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('url must be a local path or an absolute http(s) URL');
    }
  }
  const createdAt = input.createdAt ?? new Date().toISOString();
  if (Number.isNaN(new Date(createdAt).getTime())) throw new Error('createdAt must be an ISO date');
  return {
    idempotencyKey: `${input.uid}:${notificationKey(jobId, input.kind)}`,
    uid: input.uid,
    jobId,
    kind: input.kind,
    title,
    url,
    country: clean(input.country) ?? '',
    occupation: clean(input.occupation),
    category: clean(input.category),
    createdAt,
  };
}

/**
 * A job matches when every selected filter group is empty (follow everything)
 * or when it matches at least one selected group. An empty group is not a
 * filter; disabled preferences match nothing.
 */
export function jobMatchesPreferences(job: DeliveryJob, prefs: AlertPreferences): boolean {
  if (!prefs.enabled) return false;
  const groups = [prefs.countries, prefs.occupations, prefs.categories];
  if (groups.every((group) => group.length === 0)) return true;
  return (
    (Boolean(job.country) && prefs.countries.includes(job.country)) ||
    (Boolean(job.occupation) && prefs.occupations.includes(job.occupation ?? '')) ||
    (Boolean(job.category) && prefs.categories.includes(job.category ?? ''))
  );
}

/** All checks that must pass before a provider is called. */
export function deliverySkipReason(
  payload: NotificationPayload,
  prefs: AlertPreferences,
  state: DeliveryState,
  history: NotificationRecord[],
  provider: NotificationProvider | null,
): SkipReason | null {
  if (!provider) return 'no-provider';
  if (!isValidUid(payload.uid) || !payload.idempotencyKey || !payload.jobId) return 'invalid-payload';
  if (!prefs.enabled) return 'alerts-disabled';
  if (
    state.sent.has(payload.idempotencyKey) ||
    history.some((n) => `${n.jobId}:${n.kind}` === notificationKey(payload.jobId, payload.kind))
  ) {
    return 'duplicate';
  }
  if (
    !jobMatchesPreferences(
      { country: payload.country, occupation: payload.occupation, category: payload.category },
      prefs,
    )
  ) {
    return 'preference-mismatch';
  }
  return null;
}

/**
 * Retry-safe delivery: a provider is called at most `maxAttempts` times, and a
 * notification is recorded as sent only after `send()` resolves. A skipped or
 * failed result never produces a fake success record.
 */
export async function deliverNotification(args: {
  payload: NotificationPayload;
  preferences: AlertPreferences;
  provider: NotificationProvider | null;
  state: DeliveryState;
  history: NotificationRecord[];
  maxAttempts?: number;
}): Promise<DeliveryResult> {
  const { payload, preferences, provider, state, history } = args;
  const maxAttempts = Math.max(1, Math.min(5, args.maxAttempts ?? 3));
  const skip = deliverySkipReason(payload, preferences, state, history, provider);
  if (skip) {
    const result: DeliveryResult = {
      idempotencyKey: payload.idempotencyKey,
      status: 'skipped',
      reason: skip,
      attempts: 0,
      at: new Date().toISOString(),
    };
    state.last.set(payload.idempotencyKey, result);
    return result;
  }

  let attempts = 0;
  while (attempts < maxAttempts) {
    attempts += 1;
    try {
      await provider!.send(payload);
      const result: DeliveryResult = {
        idempotencyKey: payload.idempotencyKey,
        status: 'sent',
        attempts,
        at: new Date().toISOString(),
      };
      state.sent.add(payload.idempotencyKey);
      state.attempts.set(payload.idempotencyKey, attempts);
      state.last.set(payload.idempotencyKey, result);
      return result;
    } catch {
      // Retry with the same payload and key; no partial success is recorded.
    }
  }

  const result: DeliveryResult = {
    idempotencyKey: payload.idempotencyKey,
    status: 'failed',
    reason: 'provider-error',
    attempts,
    at: new Date().toISOString(),
  };
  state.attempts.set(payload.idempotencyKey, attempts);
  state.last.set(payload.idempotencyKey, result);
  return result;
}

/** Append a sent notification to the user's history exactly once. */
export function appendDeliveryToUserRecord(
  record: UserRecord,
  payload: NotificationPayload,
  result: DeliveryResult,
): UserRecord {
  if (result.status !== 'sent') return record;
  return recordNotificationOnce(record, {
    id: payload.idempotencyKey,
    jobId: payload.jobId,
    kind: payload.kind,
    createdAt: result.at,
    read: false,
  }).record;
}

export function lastDeliveryStatus(state: DeliveryState, idempotencyKey: string): DeliveryResult | null {
  return state.last.get(idempotencyKey) ?? null;
}
