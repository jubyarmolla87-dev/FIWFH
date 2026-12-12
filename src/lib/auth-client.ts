/**
 * Browser side of the Google sign-in.
 *
 * Loaded with a dynamic `import()` from the profile page only, so no other page
 * pays for the Firebase SDK. The module is deliberately language-agnostic: it
 * reports *what happened* (a user, or a stable error code) and the page turns
 * that into bilingual text.
 *
 * What it does, and why:
 *  - `initializeApp` + `getAuth`: the official modular SDK, nothing custom.
 *  - `browserLocalPersistence`: Firebase's own browser-local persistence.
 *    In the Firebase Web SDK this is the localStorage-backed implementation;
 *    `indexedDBLocalPersistence` is a different, separately exported option.
 *    The session survives a reload and is never written to a hand-rolled
 *    cookie or an application-defined storage key.
 *  - `signInWithRedirect` is the primary flow on every device. It is the one
 *    path verified on a real device (Android, 2026-11-29) and it does not
 *    depend on a popup opening, which desktop Chrome/Firefox may block or
 *    isolate (COOP/third-party storage partitioning). The return trip is
 *    completed by `completeRedirect()` on load.
 *  - `GoogleAuthProvider` with `prompt: 'select_account'`, so a shared device
 *    does not silently reuse the previous Google account.
 *
 * No password is ever seen by this code: Google handles the credential and
 * returns an ID token that Firebase verifies.
 */

import { initializeApp, getApps } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';
import type { FirebaseWebConfig } from './firebase-config';
import { safeAuthCode, type AuthDiagnostic } from './auth-diagnostics.ts';

/** The only profile fields the site displays. Nothing else is requested. */
export interface AuthProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  emailVerified: boolean;
}

export type AuthErrorCode =
  | 'popup-blocked'
  | 'popup-closed'
  | 'unauthorized-domain'
  | 'operation-not-allowed'
  | 'network'
  | 'too-many-requests'
  | 'unknown';

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  /** Safe diagnostic: allow-listed code, stage, method and redirect state. */
  readonly diagnostic: AuthDiagnostic;
  constructor(code: AuthErrorCode, diagnostic?: Partial<AuthDiagnostic>) {
    super(code);
    this.name = 'AuthError';
    this.code = code;
    this.diagnostic = {
      code: diagnostic?.code ?? 'auth/unknown',
      stage: diagnostic?.stage ?? 'sign-in-init',
      method: diagnostic?.method ?? 'popup',
      redirectResult: diagnostic?.redirectResult ?? 'not-run',
    };
  }
}

export interface AuthController {
  /** Fires with the signed-in user, or `null`, and once immediately. */
  watch(callback: (user: AuthProfile | null) => void): () => void;
  /** Resolves 'redirect' when the browser is navigated to Google (mobile). */
  signIn(): Promise<'popup' | 'redirect'>;
  signOut(): Promise<void>;
  /** Update the signed-in user's Firebase Auth display name only. */
  updateDisplayName(name: string): Promise<AuthProfile | null>;
  /** Completes a `signInWithRedirect` round trip. Safe to call on every load. */
  completeRedirect(): Promise<AuthProfile | null>;
  /** Fresh Firebase ID token for the signed-in user, or null when signed out.
   *  Used only by /admin/ to prove identity to the server API on each call. */
  getIdToken(): Promise<string | null>;
}

const GOOGLE_PHOTO_HOSTS = new Set(['googleusercontent.com', 'ggpht.com']);

/** Shared marker so every consumer agrees which redirect is pending. */
export const AUTH_REDIRECT_FLAG = 'fiwfh_auth_redirect';

/** Set before navigating away so the next load waits for getRedirectResult(). */
function markRedirect(): void {
  try {
    sessionStorage.setItem(AUTH_REDIRECT_FLAG, '1');
  } catch {
    /* private mode */
  }
}

/** Remove the marker when the redirect never started (the call threw). */
function clearRedirect(): void {
  try {
    sessionStorage.removeItem(AUTH_REDIRECT_FLAG);
  } catch {
    /* private mode */
  }
}

/**
 * Only an https URL on a Google avatar host is accepted. A profile photo URL
 * comes from the provider, but the page still refuses to put an arbitrary
 * string into `img.src`.
 */
export function safePhotoUrl(value: string | null | undefined): string {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    const ok = [...GOOGLE_PHOTO_HOSTS].some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
    return ok ? url.toString() : '';
  } catch {
    return '';
  }
}

function toProfile(user: User): AuthProfile {
  return {
    uid: user.uid,
    displayName: user.displayName ?? '',
    email: user.email ?? '',
    photoURL: safePhotoUrl(user.photoURL),
    emailVerified: user.emailVerified,
  };
}

/** Resolve the redirect response, then wait for Firebase's persisted auth state
 * before treating a null result as signed out. This is important when the SDK
 * restores its browser-local session just after getRedirectResult() returns. */
export async function resolveRedirectUser(
  getResult: () => Promise<{ user: User } | null>,
  auth: Pick<Auth, 'authStateReady' | 'currentUser'>,
): Promise<User | null> {
  const result = await getResult();
  if (result?.user) return result.user;
  await auth.authStateReady();
  return auth.currentUser;
}

function mapError(error: unknown): AuthErrorCode {
  const code = (error as { code?: string } | null)?.code ?? '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'popup-blocked';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
    case 'auth/redirect-cancelled-by-user':
      return 'popup-closed';
    case 'auth/unauthorized-domain':
      return 'unauthorized-domain';
    case 'auth/operation-not-allowed':
      return 'operation-not-allowed';
    case 'auth/network-request-failed':
      return 'network';
    case 'auth/too-many-requests':
      return 'too-many-requests';
    default:
      return 'unknown';
  }
}

export function createAuthController(config: FirebaseWebConfig): AuthController {
  /* Domain-agnostic auth: the redirect handler is served same-origin via the
     /__/auth rewrite on whichever host the visitor is on (primary fiwfhly.cv
     or secondary fiwfh.vercel.app), so the authDomain must follow the actual
     page host, not only the build-time PUBLIC_SITE_URL. Server-side/prerender
     contexts (no window) keep the configured value. */
  const runtimeConfig: FirebaseWebConfig =
    typeof window !== 'undefined' && window.location.hostname
      ? { ...config, authDomain: window.location.hostname }
      : config;
  const app = getApps()[0] ?? initializeApp(runtimeConfig);
  const auth: Auth = getAuth(app);
  /* Match Google's consent screen to the page the reader is on. */
  auth.languageCode = document.documentElement.lang === 'bn' ? 'bn' : 'en';

  /* Explicit rather than implicit: the default already persists, but saying so
     here documents that the session lives in Firebase's IndexedDB store. */
  void setPersistence(auth, browserLocalPersistence).catch(() => {
    /* Private-mode browsers may refuse; the in-memory session still works. */
  });

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  return {
    watch(callback) {
      return onAuthStateChanged(auth, (user) => callback(user ? toProfile(user) : null));
    },

    async signIn(): Promise<'popup' | 'redirect'> {
      /* Mobile and desktop browsers both use the proven redirect flow as primary.
         This eliminates popup blocking, COOP/COEP window isolation issues, and
         cross-origin popup failures across Chrome, Firefox and Safari. */
      markRedirect();
      const flagSet = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(AUTH_REDIRECT_FLAG) === '1';
      console.info('[fiwfh-auth] starting sign-in via redirect; flag set:', flagSet);
      try {
        await signInWithRedirect(auth, provider);
        return 'redirect';
      } catch (error) {
        const safeCode = safeAuthCode(error);
        console.warn('[fiwfh-auth] signInWithRedirect failed:', safeCode);
        // The navigation never happened, so a later page load must not treat
        // this as a pending redirect and report a false "result not found".
        clearRedirect();
        throw new AuthError(mapError(error), {
          code: safeCode,
          stage: 'redirect-init',
          method: 'redirect',
          redirectResult: 'not-run',
        });
      }
    },

    async signOut() {
      await firebaseSignOut(auth);
    },

    async getIdToken() {
      const user = auth.currentUser;
      if (!user) return null;
      return user.getIdToken();
    },

    async updateDisplayName(name) {
      const user = auth.currentUser;
      if (!user) return null;
      const clean = name.trim().slice(0, 80);
      if (!clean) throw new AuthError('unknown');
      try {
        await updateProfile(user, { displayName: clean });
        return toProfile(auth.currentUser ?? user);
      } catch (error) {
        throw new AuthError(mapError(error), {
          code: safeAuthCode(error),
          stage: 'sign-in-init',
          method: 'redirect',
          redirectResult: 'not-run',
        });
      }
    },

    async completeRedirect() {
      try {
        const user = await resolveRedirectUser(() => getRedirectResult(auth), auth);
        if (user) {
          console.info('[fiwfh-auth] redirect result or restored session found');
          return toProfile(user);
        }
        console.info('[fiwfh-auth] redirect result was null and no session was restored');
        return null;
      } catch (error) {
        console.warn('[fiwfh-auth] redirect completion failed:', safeAuthCode(error));
        throw new AuthError(mapError(error), {
          code: safeAuthCode(error),
          stage: 'redirect-result',
          method: 'redirect',
          redirectResult: 'failed',
        });
      }
    },
  };
}
