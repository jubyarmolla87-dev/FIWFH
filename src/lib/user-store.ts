/**
 * Per-user FIWFH data.
 *
 * One interface, two adapters:
 *  - LocalUserStore: browser-local, namespaced by Firebase UID. Never cross-device.
 *  - FirestoreUserStore: only constructed when the owner enables Firestore and
 *    publishes the matching security rules. No admin credentials in client code.
 *
 * Nothing here grants access by itself: callers must have a real Firebase user
 * and pass its UID. A signed-out visitor has no UID and therefore no data.
 * Reads report non-fatal warnings instead of quietly discarding recoverable
 * data, and writes throw typed errors instead of silently losing an update.
 */

export const MAX_LIST_ITEMS = 500;
export const MAX_NOTIFICATIONS = 200;
export const MAX_CAREER_FIELD = 4000;

export type NotificationKind = 'new-job' | 'deadline';

export interface AlertPreferences {
  enabled: boolean;
  countries: string[];
  occupations: string[];
  categories: string[];
}

export interface NotificationRecord {
  id: string;
  jobId: string;
  kind: NotificationKind;
  createdAt: string;
  read: boolean;
}

export interface CareerProfile {
  education: string;
  qualifications: string;
  experience: string;
  skills: string;
  languages: string;
  licenses: string;
  targetCountries: string[];
  targetOccupations: string[];
  updatedAt?: string;
}

export interface UserRecord {
  uid: string;
  savedJobs: string[];
  favoriteJobs: string[];
  preferences: {
    countries: string[];
    occupations: string[];
    categories: string[];
    alerts: AlertPreferences;
  };
  career: CareerProfile;
  notifications: NotificationRecord[];
  updatedAt: string;
}

export type UserDataWarning = 'corrupt' | 'unavailable';

export interface UserDataLoad {
  record: UserRecord | null;
  warning: UserDataWarning | null;
}

export type UserDataErrorCode =
  | 'invalid-uid'
  | 'storage-unavailable'
  | 'invalid-record'
  | 'write-failed'
  | 'read-failed';

export class UserDataError extends Error {
  readonly code: UserDataErrorCode;

  constructor(code: UserDataErrorCode, message: string) {
    super(message);
    this.name = 'UserDataError';
    this.code = code;
  }
}

export interface UserDataStore {
  load(uid: string): Promise<UserDataLoad>;
  save(uid: string, record: UserRecord): Promise<void>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Firebase Auth UIDs are at most 128 characters. Google-issued UIDs are numeric,
 * custom UIDs may also contain '-' and '_'. Reject path separators and the
 * `__name__` form reserved by Firestore document IDs.
 */
export function isValidUid(uid: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(uid) && !/^__.*__$/.test(uid);
}

function asString(value: unknown, max = MAX_CAREER_FIELD): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function asStringArray(value: unknown, max = MAX_LIST_ITEMS): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

function asDateString(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : value;
}

function normalizeNotification(value: unknown): NotificationRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const id = asString(raw.id, 128);
  const jobId = asString(raw.jobId, 128);
  const kind = raw.kind;
  const createdAt = asDateString(raw.createdAt, '');
  if (!id || !jobId || !createdAt) return null;
  if (kind !== 'new-job' && kind !== 'deadline') return null;
  return { id, jobId, kind, createdAt, read: raw.read === true };
}

/** Never trust stored JSON: it can be edited by anyone with browser access. */
export function normalizeUserRecord(value: unknown, uid: string): UserRecord {
  const raw = (value && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}) as Record<string, unknown>;
  const prefs = (raw.preferences && typeof raw.preferences === 'object' && !Array.isArray(raw.preferences)
    ? raw.preferences
    : {}) as Record<string, unknown>;
  const alerts = (prefs.alerts && typeof prefs.alerts === 'object' && !Array.isArray(prefs.alerts)
    ? prefs.alerts
    : {}) as Record<string, unknown>;
  const career = (raw.career && typeof raw.career === 'object' && !Array.isArray(raw.career)
    ? raw.career
    : {}) as Record<string, unknown>;
  const now = new Date().toISOString();

  const notifications: NotificationRecord[] = [];
  const seen = new Set<string>();
  if (Array.isArray(raw.notifications)) {
    for (const item of raw.notifications) {
      const notification = normalizeNotification(item);
      if (!notification) continue;
      const key = notificationKey(notification.jobId, notification.kind);
      if (seen.has(key)) continue;
      seen.add(key);
      notifications.push(notification);
      if (notifications.length >= MAX_NOTIFICATIONS) break;
    }
  }

  return {
    uid,
    savedJobs: asStringArray(raw.savedJobs),
    favoriteJobs: asStringArray(raw.favoriteJobs),
    preferences: {
      countries: asStringArray(prefs.countries),
      occupations: asStringArray(prefs.occupations),
      categories: asStringArray(prefs.categories),
      alerts: {
        enabled: alerts.enabled === true,
        countries: asStringArray(alerts.countries),
        occupations: asStringArray(alerts.occupations),
        categories: asStringArray(alerts.categories),
      },
    },
    career: {
      education: asString(career.education),
      qualifications: asString(career.qualifications),
      experience: asString(career.experience),
      skills: asString(career.skills),
      languages: asString(career.languages),
      licenses: asString(career.licenses),
      targetCountries: asStringArray(career.targetCountries),
      targetOccupations: asStringArray(career.targetOccupations),
      ...(asDateString(career.updatedAt, '') ? { updatedAt: asDateString(career.updatedAt, '') } : {}),
    },
    notifications,
    updatedAt: asDateString(raw.updatedAt, now),
  };
}

export function emptyUserRecord(uid: string): UserRecord {
  return normalizeUserRecord({ uid }, uid);
}

/**
 * Client-side mirror of firestore.rules: a record that fails this check is
 * never written, so a client bug cannot create a document the rules reject.
 * Returns human-readable problems; an empty list means the record is valid.
 */
export function validateUserRecordForFirestore(record: UserRecord, uid: string): string[] {
  const problems: string[] = [];
  if (!isValidUid(uid)) problems.push('uid is not a valid Firebase UID');
  if (record.uid !== uid) problems.push('record uid does not match the authenticated user');
  for (const [name, list] of [
    ['savedJobs', record.savedJobs],
    ['favoriteJobs', record.favoriteJobs],
    ['preferences.countries', record.preferences.countries],
    ['preferences.occupations', record.preferences.occupations],
    ['preferences.categories', record.preferences.categories],
    ['preferences.alerts.countries', record.preferences.alerts.countries],
    ['preferences.alerts.occupations', record.preferences.alerts.occupations],
    ['preferences.alerts.categories', record.preferences.alerts.categories],
    ['career.targetCountries', record.career.targetCountries],
    ['career.targetOccupations', record.career.targetOccupations],
  ] as [string, string[]][]) {
    if (!Array.isArray(list) || list.length > MAX_LIST_ITEMS || list.some((v) => typeof v !== 'string')) {
      problems.push(`${name} must be a list of at most ${MAX_LIST_ITEMS} strings`);
    }
  }
  if (!Array.isArray(record.notifications) || record.notifications.length > MAX_NOTIFICATIONS) {
    problems.push(`notifications must be a list of at most ${MAX_NOTIFICATIONS} records`);
  } else {
    const keys = new Set<string>();
    for (const n of record.notifications) {
      if (!n || typeof n !== 'object' || (n.kind !== 'new-job' && n.kind !== 'deadline')) {
        problems.push('notifications contain an unsupported kind');
      } else {
        const key = notificationKey(n.jobId, n.kind);
        if (keys.has(key)) problems.push('notifications contain an idempotency-key duplicate');
        keys.add(key);
      }
    }
  }
  for (const [name, value] of Object.entries(record.career)) {
    if (name === 'targetCountries' || name === 'targetOccupations' || name === 'updatedAt') continue;
    if (typeof value !== 'string' || value.length > MAX_CAREER_FIELD) {
      problems.push(`career.${name} must be text under ${MAX_CAREER_FIELD} characters`);
    }
  }
  if (typeof record.updatedAt !== 'string' || Number.isNaN(new Date(record.updatedAt).getTime())) {
    problems.push('updatedAt must be a valid ISO date');
  }
  return problems;
}

/** Stable idempotency key; one notification per job and kind per user. */
export function notificationKey(jobId: string, kind: NotificationKind): string {
  return `${jobId}:${kind}`;
}

export function isDuplicateNotification(
  history: NotificationRecord[],
  jobId: string,
  kind: NotificationKind,
): boolean {
  const key = notificationKey(jobId, kind);
  return history.some((n) => `${n.jobId}:${n.kind}` === key);
}

/**
 * The single entry point a delivery integration must use to add a notification.
 * It refuses a duplicate and caps history, so no provider can flood a user's
 * account. Nothing is generated here: this is infrastructure, not an event.
 */
export function recordNotificationOnce(
  record: UserRecord,
  notification: NotificationRecord,
): { record: UserRecord; added: boolean } {
  if (isDuplicateNotification(record.notifications, notification.jobId, notification.kind)) {
    return { record, added: false };
  }
  const notifications = [...record.notifications, notification].slice(-MAX_NOTIFICATIONS);
  return { record: { ...record, notifications }, added: true };
}

/** True when a record carries anything the user actually saved. */
export function hasUserData(record: UserRecord | null): boolean {
  if (!record) return false;
  return (
    record.savedJobs.length > 0 ||
    record.favoriteJobs.length > 0 ||
    record.preferences.countries.length > 0 ||
    record.preferences.occupations.length > 0 ||
    record.preferences.categories.length > 0 ||
    record.preferences.alerts.enabled ||
    record.preferences.alerts.countries.length > 0 ||
    record.preferences.alerts.occupations.length > 0 ||
    record.preferences.alerts.categories.length > 0 ||
    record.career.education.length > 0 ||
    record.career.qualifications.length > 0 ||
    record.career.experience.length > 0 ||
    record.career.skills.length > 0 ||
    record.career.languages.length > 0 ||
    record.career.licenses.length > 0 ||
    record.career.targetCountries.length > 0 ||
    record.career.targetOccupations.length > 0 ||
    record.notifications.length > 0
  );
}

export type RecordSource = 'remote' | 'migrated-local' | 'new';

export interface ReconciledRecord {
  record: UserRecord;
  source: RecordSource;
}

/**
 * Read the authoritative store first (Firestore when enabled). Only when the
 * remote document does not exist do we copy a non-empty browser-local record
 * into it once. An empty local default NEVER overwrites valid remote data, and
 * a failed read is thrown rather than silently downgraded to local storage.
 */
export async function loadWithMigration(
  primary: UserDataStore,
  fallback: UserDataStore | null,
  uid: string,
): Promise<ReconciledRecord> {
  const loaded = await primary.load(uid);
  if (loaded.warning === 'corrupt') {
    throw new UserDataError('invalid-record', 'stored data is unreadable');
  }
  if (loaded.record) return { record: loaded.record, source: 'remote' };

  if (fallback) {
    const local = await fallback.load(uid);
    if (local.warning === 'corrupt') {
      throw new UserDataError('invalid-record', 'local backup is unreadable');
    }
    if (hasUserData(local.record)) {
      await primary.save(uid, local.record!);
      return { record: local.record!, source: 'migrated-local' };
    }
  }
  return { record: emptyUserRecord(uid), source: 'new' };
}

export class LocalUserStore implements UserDataStore {
  private readonly storage: StorageLike | undefined;

  constructor(storage: StorageLike | undefined = undefined) {
    this.storage = storage;
  }

  private store(): StorageLike | null {
    if (this.storage) return this.storage;
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  }

  private key(uid: string): string {
    return `fiwfh_user_${uid}`;
  }

  private corruptKey(uid: string): string {
    return `${this.key(uid)}_corrupt`;
  }

  async load(uid: string): Promise<UserDataLoad> {
    if (!uid) return { record: null, warning: null };
    if (!isValidUid(uid)) throw new UserDataError('invalid-uid', 'invalid Firebase UID');
    const storage = this.store();
    if (!storage) return { record: null, warning: 'unavailable' };

    let raw: string | null;
    try {
      raw = storage.getItem(this.key(uid));
    } catch {
      return { record: null, warning: 'unavailable' };
    }
    if (!raw) return { record: null, warning: null };

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      this.preserveCorrupt(storage, uid, raw);
      return { record: null, warning: 'corrupt' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      this.preserveCorrupt(storage, uid, raw);
      return { record: null, warning: 'corrupt' };
    }
    return { record: normalizeUserRecord(parsed, uid), warning: null };
  }

  /** Keep the first bad payload so support can recover it; never overwrite it. */
  private preserveCorrupt(storage: StorageLike, uid: string, raw: string): void {
    const key = this.corruptKey(uid);
    try {
      if (!storage.getItem(key)) storage.setItem(key, raw);
    } catch {
      // The original key is untouched; recovery is best-effort only.
    }
  }

  async save(uid: string, record: UserRecord): Promise<void> {
    if (!uid) throw new UserDataError('invalid-uid', 'a signed-in user is required');
    if (!isValidUid(uid)) throw new UserDataError('invalid-uid', 'invalid Firebase UID');
    const storage = this.store();
    if (!storage) throw new UserDataError('storage-unavailable', 'local storage is unavailable');
    const normalized = normalizeUserRecord(record, uid);
    const problems = validateUserRecordForFirestore(normalized, uid);
    if (problems.length) throw new UserDataError('invalid-record', problems.join('; '));
    try {
      // setItem replaces the old value only after the new one is accepted.
      storage.setItem(this.key(uid), JSON.stringify(normalized));
    } catch {
      throw new UserDataError('write-failed', 'the browser could not store this record');
    }
  }
}

/**
 * Firestore adapter (cross-device sync). Constructed when USE_FIRESTORE is
 * on — i.e. a Firebase project is configured and the kill-switch env var is
 * not 'false' — so an unconfigured build never loads or bills the service.
 */
export class FirestoreUserStore implements UserDataStore {
  async load(uid: string): Promise<UserDataLoad> {
    if (!uid) return { record: null, warning: null };
    if (!isValidUid(uid)) throw new UserDataError('invalid-uid', 'invalid Firebase UID');
    try {
      const { getApp } = await import('firebase/app');
      const { getFirestore, doc, getDoc } = await import('firebase/firestore');
      const snapshot = await getDoc(doc(getFirestore(getApp()), 'users', uid));
      return { record: snapshot.exists() ? normalizeUserRecord(snapshot.data(), uid) : null, warning: null };
    } catch (error) {
      throw new UserDataError('read-failed', `Firestore read failed: ${String(error)}`);
    }
  }

  async save(uid: string, record: UserRecord): Promise<void> {
    if (!uid) throw new UserDataError('invalid-uid', 'a signed-in user is required');
    if (!isValidUid(uid)) throw new UserDataError('invalid-uid', 'invalid Firebase UID');
    const normalized = normalizeUserRecord(record, uid);
    const problems = validateUserRecordForFirestore(normalized, uid);
    if (problems.length) throw new UserDataError('invalid-record', problems.join('; '));
    try {
      const { getApp } = await import('firebase/app');
      const { getFirestore, doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(getFirestore(getApp()), 'users', uid), normalized);
    } catch (error) {
      throw new UserDataError('write-failed', `Firestore write failed: ${String(error)}`);
    }
  }
}

export function createUserStore(useFirestore: boolean, storage?: StorageLike): UserDataStore {
  return useFirestore ? new FirestoreUserStore() : new LocalUserStore(storage);
}

/** Cached UID only decides whether to load the SDK; it is never an access grant. */
export function getCachedUid(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem('fiwfh_account_uid');
}

export function setCachedUid(uid: string | null): void {
  if (typeof localStorage === 'undefined') return;
  if (uid) localStorage.setItem('fiwfh_account_uid', uid);
  else localStorage.removeItem('fiwfh_account_uid');
}
