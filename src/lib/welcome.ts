/** First-visit welcome policy — pure and testable, with no personal data. */

export const WELCOME_SEEN_KEY = 'fiwfh_welcome_seen';
/** A public page URL saved when a signed-out visitor tries a private action. */
export const WELCOME_RETURN_KEY = 'fiwfh_return_to';

const PRIVATE_PATH = /^(profile|dashboard|saved-jobs|favorites|preferences|alerts|career-readiness)(?:\/|$)/;

export interface WelcomeDecisionInput {
  signedIn: boolean;
  seen: boolean;
  /** Logical path without a language prefix, e.g. `jobs/foo`. */
  path: string;
  configured: boolean;
  /** True only for an explicit click on a Sign in control. */
  explicitlyOpened?: boolean;
}

/**
 * Show once for anonymous visitors on public pages. Never for a signed-in
 * user, never on private account pages, never when Firebase is unconfigured,
 * and never again after dismissal/skip. An explicit Sign in click always opens
 * the shared sign-in experience regardless of the dismissal flag.
 */
export function shouldShowWelcome(input: WelcomeDecisionInput): boolean {
  if (!input.configured) return false;
  if (input.signedIn) return false;
  if (isPrivateWelcomePath(input.path)) return false;
  if (input.explicitlyOpened) return true;
  return !input.seen;
}

export function isPrivateWelcomePath(path: string): boolean {
  const normalized = path.replace(/^\/+|\/+$/g, '').replace(/^bn\//, '');
  return PRIVATE_PATH.test(normalized);
}

interface SimpleStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function storage(): SimpleStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function welcomeSeen(): boolean {
  return storage()?.getItem(WELCOME_SEEN_KEY) === '1';
}

export function markWelcomeSeen(): void {
  storage()?.setItem(WELCOME_SEEN_KEY, '1');
}

/** Remember where a signed-out visitor wanted to go after signing in. */
export function rememberReturnTarget(href: string): void {
  storage()?.setItem(WELCOME_RETURN_KEY, href);
}

export function takeReturnTarget(): string | null {
  const store = storage();
  if (!store) return null;
  const value = store.getItem(WELCOME_RETURN_KEY);
  store.removeItem(WELCOME_RETURN_KEY);
  return value;
}
