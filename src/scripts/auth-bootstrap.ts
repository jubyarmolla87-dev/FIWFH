/**
 * One authoritative redirect-result consumer for every page load.
 *
 * A Firebase signInWithRedirect round trip can return to any public route, and
 * the sessionStorage marker can be lost on mobile browsers that restore the
 * tab after visiting Google. Waiting for that marker (or for a specific page)
 * left Android visitors signed out even though Google had authenticated them.
 *
 * Calling the shared single-flight owner on every configured page guarantees
 * getRedirectResult() is consumed exactly once per page load, wherever the
 * redirect lands. Concurrent callers (welcome modal, Profile) share the result.
 * Failures are surfaced as a visible bilingual banner instead of silently
 * leaving a visitor on a signed-out page.
 */
import {
  completeAuthRedirect,
  isRedirectPending,
  pageStrings,
  redirectResultSettled,
  retryRedirectCompletion,
  subscribeAuthError,
} from '../lib/account-session.ts';
import { formatDiagnostic } from '../lib/auth-diagnostics.ts';

if (document.getElementById('auth-config')) {
  const strings = pageStrings();
  const banner = document.querySelector<HTMLElement>('[data-auth-banner]');

  subscribeAuthError((code, diagnostic) => {
    if (!banner) return;
    if (!code) {
      banner.hidden = true;
      banner.textContent = '';
      delete banner.dataset.authError;
      delete banner.dataset.authDiagnostic;
      return;
    }
    // Stable allow-listed code only — never a message, token or account value.
    banner.dataset.authError = code;
    banner.textContent = strings[code] ?? strings.unknown ?? 'Sign-in could not be completed.';
    if (diagnostic) {
      banner.dataset.authDiagnostic = formatDiagnostic(diagnostic);
      const ref = document.createElement('span');
      ref.className = 'auth-banner-diagnostic';
      ref.textContent = formatDiagnostic(diagnostic);
      banner.appendChild(ref);
    }
    banner.hidden = false;
  });

  const redirectWasPending = isRedirectPending();
  void completeAuthRedirect().then((outcome) => {
    if (!redirectWasPending) return;
    // getRedirectResult() is single-consumption: retrying after a success (or
    // after a real error) reads null and would replace the truth with a false
    // "result not found" banner. Retry only when the first read was genuinely
    // empty — no user and no error.
    if (outcome.user || outcome.error || redirectResultSettled()) return;
    // The redirect result can arrive slightly after page load, or the page can
    // be restored from bfcache. Retry within a bounded window before reporting
    // a failure to the visitor.
    void retryRedirectCompletion();
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    if (!isRedirectPending() || redirectResultSettled()) return;
    void retryRedirectCompletion();
  });
}
