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
 *  - `signInWithPopup` first, `signInWithRedirect` when the browser blocks the
 *    popup. The redirect path is completed by `completeRedirect()` on load.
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
  signInWithPopup,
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
  const app = getApps()[0] ?? initializeApp(config);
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
      /* Mobile browsers frequently block or immediately close OAuth popups.
         Use Firebase's redirect flow there; the page navigates to Google and
         completeRedirect() finishes the flow when it returns. */
      const mobile =
        typeof navigator !== 'undefined' &&
        (/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent) ||
          (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)));
      if (mobile) {
        markRedirect();
        try {
          await signInWithRedirect(auth, provider);
          return 'redirect';
        } catch (error) {
          // Preserve the original Firebase code as a safe diagnostic instead of
          // letting an unmapped `auth/...` string reach the UI as `unknown`.
          throw new AuthError(mapError(error), {
            code: safeAuthCode(error),
            stage: 'redirect-init',
            method: 'redirect',
            redirectResult: 'not-run',
          });
        }
      }
      try {
        await signInWithPopup(auth, provider);
        return 'popup';
      } catch (error) {
        const code = mapError(error);
        if (code === 'popup-blocked') {
          markRedirect();
          try {
            await signInWithRedirect(auth, provider);
            return 'redirect';
          } catch (redirectError) {
            throw new AuthError(mapError(redirectError), {
              code: safeAuthCode(redirectError),
              stage: 'redirect-init',
              method: 'redirect',
              redirectResult: 'not-run',
            });
          }
        }
        throw new AuthError(code, {
          code: safeAuthCode(error),
          stage: 'popup',
          method: 'popup',
          redirectResult: 'not-run',
        });
      }
    },

    async signOut() {
      await firebaseSignOut(auth);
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
          method: 'popup',
          redirectResult: 'not-run',
        });
      }
    },

    async completeRedirect() {
      try {
        const result = await getRedirectResult(auth);
        return result?.user ? toProfile(result.user) : null;
      } catch (error) {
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
