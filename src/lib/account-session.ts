/** Shared client-side helpers for authenticated account features. */

import type { FirebaseWebConfig } from './firebase-config.ts';
import type { AuthController, AuthProfile } from './auth-client.ts';
import { AUTH_REDIRECT_FLAG } from './auth-client.ts';
import { safeAuthCode, type AuthDiagnostic } from './auth-diagnostics.ts';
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
      // Firebase auth state is authoritative: once a user is present, a stale
      // "result not found" banner (e.g. published while the session was still
      // being restored) is false and must disappear.
      if (user) publishAuthError(null, null);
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

/* ------------------------------------------------------------------ redirect
 * Firebase exposes the OAuth redirect response through getRedirectResult(),
 * which resolves only once per redirect. Every page therefore goes through
 * the single-flight owner below; no component may call completeRedirect()
 * directly. This replaces the previous two competing consumers (the welcome
 * modal and Profile.astro), whose concurrent calls could silently lose the
 * signed-in result.
 */

const AUTH_ERROR_CODES = new Set([
  'popup-blocked',
  'popup-closed',
  'unauthorized-domain',
  'operation-not-allowed',
  'network',
  'too-many-requests',
  'redirect-failed',
  'unknown',
]);

export interface RedirectOutcome {
  user: AuthProfile | null;
  /** Always a stable, allow-listed code suitable for a bilingual UI string. */
  error: string | null;
}

type AuthErrorListener = (code: string | null, diagnostic: AuthDiagnostic | null) => void;
const authErrorListeners = new Set<AuthErrorListener>();
let lastAuthError: string | null = null;
let lastDiagnostic: AuthDiagnostic | null = null;

/** Latest safe diagnostic (allow-listed code, stage, method, redirect state). */
export function authDiagnostic(): AuthDiagnostic | null {
  return lastDiagnostic;
}

function safeRedirectCode(error: unknown): string {
  const raw = (error as { code?: unknown } | null)?.code;
  return typeof raw === 'string' && AUTH_ERROR_CODES.has(raw) && raw !== 'unknown'
    ? raw
    : 'redirect-failed';
}

function publishAuthError(code: string | null, diagnostic: AuthDiagnostic | null = null): void {
  lastAuthError = code;
  lastDiagnostic = diagnostic;
  for (const listener of [...authErrorListeners]) listener(code, diagnostic);
}

/** Subscribe to the latest safe redirect error code and its diagnostic. */
export function subscribeAuthError(listener: AuthErrorListener): () => void {
  authErrorListeners.add(listener);
  listener(lastAuthError, lastDiagnostic);
  return () => authErrorListeners.delete(listener);
}

/** True when this page load follows a redirect that still needs completion. */
export function isRedirectPending(): boolean {
  try {
    return sessionStorage.getItem(AUTH_REDIRECT_FLAG) === '1';
  } catch {
    return false;
  }
}

function clearRedirectFlag(): void {
  try {
    sessionStorage.removeItem(AUTH_REDIRECT_FLAG);
  } catch {
    /* private mode */
  }
}

async function consumeRedirectOnce(): Promise<RedirectOutcome> {
  try {
    const controller = await authController();
    if (!controller) {
      publishAuthError('redirect-failed');
      return { user: null, error: 'redirect-failed' };
    }
    const user = await controller.completeRedirect();
    if (user) {
      publishAuthError(null, null);
    }
    return { user, error: null };
  } catch (error) {
    const code = safeRedirectCode(error);
    const diagnostic: AuthDiagnostic = (error as { diagnostic?: AuthDiagnostic })?.diagnostic ?? {
      code: safeAuthCode(error),
      stage: 'redirect-result',
      method: 'redirect',
      redirectResult: 'failed',
    };
    // Codes only; never expose a token, UID, email or stack trace.
    console.warn('[fiwfh-auth] redirect completion failed:', diagnostic.code);
    publishAuthError(code, diagnostic);
    return { user: null, error: code };
  }
}

/** Reports the honest failure once the bounded retry window is exhausted. */
function reportMissingRedirectResult(diagnostic: AuthDiagnostic): void {
  console.warn('[fiwfh-auth] redirect returned no result after retries');
  publishAuthError('redirect-result-null', diagnostic);
}

export interface RedirectCompletionHooks {
  /** Performs the one Firebase redirect read; may resolve null while pending. */
  consume: () => Promise<RedirectOutcome>;
  /** Clears the session marker once the outcome is final. */
  clearPending: () => void;
  /** Test seam; production reports through publishAuthError. */
  fail?: (diagnostic: AuthDiagnostic) => void;
  /** Test seam; production waits 700 ms between bounded retries. */
  delay?: () => Promise<void>;
}

export interface RedirectCompletion {
  complete: () => Promise<RedirectOutcome>;
  retry: () => Promise<RedirectOutcome | null>;
  /** True once this page load has a definitive outcome (success or real error). */
  isSettled: () => boolean;
}

/**
 * Bounded redirect state machine.
 *
 * Firebase getRedirectResult() is single-consumption: once a successful result
 * has been read, every later call resolves null. Retrying after a success used
 * to publish a false "result not found" banner, so this guard records the
 * definitive outcome and both complete() and retry() return it without asking
 * Firebase again. Only a genuinely empty read (no user, no error) is retried.
 */
export function createRedirectCompletion(hooks: RedirectCompletionHooks): RedirectCompletion {
  const wait =
    hooks.delay ?? (() => new Promise<void>((resolve) => setTimeout(resolve, 700)));
  const fail = hooks.fail ?? reportMissingRedirectResult;

  let redirectInflight: Promise<RedirectOutcome> | null = null;
  let settled: RedirectOutcome | null = null;
  let redirectSucceeded = false;
  let redirectFailed = false;

  async function guardedConsume(): Promise<RedirectOutcome> {
    // A definitive outcome must never be re-read: the result is already consumed.
    if (settled) return settled;
    if (!redirectInflight) {
      redirectInflight = hooks.consume()
        .then((outcome) => {
          if (outcome.user) {
            redirectSucceeded = true;
            settled = { user: outcome.user, error: null };
            hooks.clearPending();
          } else if (outcome.error) {
            redirectFailed = true;
            settled = { user: null, error: outcome.error };
          }
          return outcome;
        })
        .finally(() => {
          redirectInflight = null;
        });
    }
    return redirectInflight;
  }

  async function complete(): Promise<RedirectOutcome> {
    return guardedConsume();
  }

  async function retry(): Promise<RedirectOutcome | null> {
    // Never retry after a success or a real error: a second getRedirectResult()
    // is null and must not replace the truth with a false failure banner.
    if (redirectSucceeded || redirectFailed) return settled;

    let result: RedirectOutcome | null = null;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      if (attempt > 0) await wait();
      result = await guardedConsume();
      if (result.user || result.error) return result;
    }
    // A concurrent caller may have settled the outcome while we waited.
    if (redirectSucceeded || redirectFailed) return settled;
    // Tried and found nothing: make the failure visible instead of silently
    // settling on a signed-out page.
    const diagnostic: AuthDiagnostic = {
      code: 'redirect-result-null',
      stage: 'redirect-result',
      method: 'redirect',
      redirectResult: 'null',
    };
    fail(diagnostic);
    hooks.clearPending();
    return result;
  }

  return {
    complete,
    retry,
    isSettled: () => settled !== null,
  };
}

const redirectCompletion = createRedirectCompletion({
  consume: consumeRedirectOnce,
  clearPending: clearRedirectFlag,
});

/** One authoritative redirect-result consumer for the current page load. */
export function completeAuthRedirect(): Promise<RedirectOutcome> {
  return redirectCompletion.complete();
}

/**
 * Android Chrome can restore the returning page from bfcache or finish writing
 * the Firebase result slightly after page load, so a single early
 * getRedirectResult() can see null. Retry a bounded number of times, then show
 * a safe message if the result truly never appears. After a success or a real
 * error this returns immediately: the result is already consumed.
 */
export async function retryRedirectCompletion(): Promise<RedirectOutcome | null> {
  return redirectCompletion.retry();
}

/** True once this page load has a definitive redirect outcome. */
export function redirectResultSettled(): boolean {
  return redirectCompletion.isSettled();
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
