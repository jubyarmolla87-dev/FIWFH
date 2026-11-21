/** Shared client-side helpers for authenticated account features. */

import type { FirebaseWebConfig } from './firebase-config.ts';
import type { AuthController, AuthProfile } from './auth-client.ts';
import {
  createUserStore,
  getCachedUid,
  setCachedUid,
  LocalUserStore,
  loadWithMigration,
  type UserDataStore,
  type UserRecord,
  type ReconciledRecord,
} from './user-store.ts';

export { setCachedUid };

export interface AuthStrings {
  [key: string]: string | undefined;
}

let controllerPromise: Promise<AuthController> | null = null;
let store: UserDataStore | null = null;

export function readJsonElement<T>(id: string): T | null {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById(id);
  if (!el?.textContent) return null;
  try {
    return JSON.parse(el.textContent) as T;
  } catch {
    return null;
  }
}

export function pageConfig(): FirebaseWebConfig | null {
  return readJsonElement<FirebaseWebConfig>('auth-config');
}

export function pageStrings(): AuthStrings {
  return readJsonElement<AuthStrings>('auth-strings') ?? {};
}

export function usesFirestore(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.firestore === 'true';
}

export async function authController(): Promise<AuthController | null> {
  const config = pageConfig();
  if (!config) return null;
  if (!controllerPromise) {
    controllerPromise = import('./auth-client.ts')
      .then((m) => m.createAuthController(config))
      .catch((error) => {
        // A failed SDK import must not poison every later attempt.
        controllerPromise = null;
        throw error;
      });
  }
  return controllerPromise;
}

export type StorageMode = 'local' | 'firestore';

/** Honest description of where private data is stored for the current build. */
export function storageMode(): StorageMode {
  return usesFirestore() ? 'firestore' : 'local';
}

export function userStore(): UserDataStore {
  if (!store) store = createUserStore(usesFirestore());
  return store;
}

/** The browser-local store, used only for one-time migration and offline cache. */
export function localUserStore(): UserDataStore {
  return new LocalUserStore();
}

/**
 * Load the user's record from the authoritative store, migrating a non-empty
 * local record only when no remote document exists yet.
 */
export function loadUserRecord(uid: string): Promise<ReconciledRecord> {
  return loadWithMigration(userStore(), usesFirestore() ? localUserStore() : null, uid);
}

/* Serializes read-modify-write cycles so two quick clicks cannot lose an
   update. Keyed by UID to avoid cross-user interference in one tab. */
const writeQueues = new Map<string, Promise<unknown>>();

export function updateUserRecord(
  uid: string,
  modify: (record: UserRecord) => UserRecord | Promise<UserRecord>,
): Promise<void> {
  const previous = writeQueues.get(uid) ?? Promise.resolve();
  const next = previous
    .catch(() => {})
    .then(async () => {
      const { record } = await loadUserRecord(uid);
      const updated = await modify(record);
      await userStore().save(uid, updated);
    });
  writeQueues.set(uid, next);
  void next.finally(() => {
    if (writeQueues.get(uid) === next) writeQueues.delete(uid);
  }).catch(() => {});
  return next;
}

/** Watch auth state and keep the lightweight UID cache in sync. */
export function watchAccount(callback: (user: AuthProfile | null) => void): () => void {
  let stopped = false;
  let unsubscribe: (() => void) | undefined;
  void authController().then((controller) => {
    if (!controller || stopped) {
      callback(null);
      return;
    }
    unsubscribe = controller.watch((user) => {
      setCachedUid(user?.uid ?? null);
      callback(user);
    });
  }).catch(() => callback(null));
  return () => {
    stopped = true;
    unsubscribe?.();
  };
}

/* One Firebase auth listener shared by every UI consumer on a page. This keeps
   the header and the welcome modal in sync without registering duplicate
   onAuthStateChanged observers. */
type AuthListener = (user: AuthProfile | null) => void;
const authListeners = new Set<AuthListener>();
let sharedAuthUnsubscribe: (() => void) | null = null;
let lastAuthUser: AuthProfile | null = null;

export function subscribeAuth(listener: AuthListener): () => void {
  if (authListeners.size === 0) {
    sharedAuthUnsubscribe = watchAccount((user) => {
      lastAuthUser = user;
      for (const active of [...authListeners]) active(user);
    });
  }
  authListeners.add(listener);
  // Give a new subscriber the latest state immediately (including `null`
  // while Firebase is still restoring a session).
  listener(lastAuthUser);
  return () => {
    authListeners.delete(listener);
    if (authListeners.size === 0 && sharedAuthUnsubscribe) {
      sharedAuthUnsubscribe();
      sharedAuthUnsubscribe = null;
    }
  };
}

/**
 * Kept for callers that only want to know whether to show a hint. It must never
 * gate Private data: Firebase Auth (currentUser/watchAccount) is authoritative.
 */
export function hasCachedAccount(): boolean {
  return Boolean(getCachedUid());
}

/** Resolve the first auth-state event, then stop watching. */
export function currentUser(): Promise<AuthProfile | null> {
  return new Promise((resolve) => {
    let done = false;
    const stop = watchAccount((user) => {
      if (done) return;
      done = true;
      resolve(user);
      stop();
    });
  });
}

/**
 * No endless spinner: if Firebase never reports state (offline, blocked SDK),
 * resolve to null after a bounded wait so the UI can show a clear prompt.
 */
export function currentUserWithTimeout(ms = 10000): Promise<AuthProfile | null> {
  return new Promise((resolve) => {
    let done = false;
    // subscribeAuth may call back synchronously with the last known state, so
    // the unsubscribe holder must exist before the callback can run.
    let stop: (() => void) | null = null;
    const timer = setTimeout(() => finish(null), ms);
    const finish = (user: AuthProfile | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      stop?.();
      resolve(user);
    };
    stop = subscribeAuth(finish);
    if (done) stop();
  });
}
