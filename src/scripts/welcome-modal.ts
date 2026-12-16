/**
 * Google sign-in dialog. Uses the single shared Firebase auth controller and
 * listener from account-session. No second app, provider or listener is created.
 */
import {
  authController,
  completeAuthRedirect,
  currentUserWithTimeout,
  isRedirectPending,
  loadUserRecord,
  pageStrings,
  subscribeAuth,
} from '../lib/account-session.ts';
import {
  formatDiagnostic,
  safeAuthCode,
  shortAuthCode,
  type AuthDiagnostic,
} from '../lib/auth-diagnostics.ts';
import {
  markWelcomeSeen,
  shouldShowWelcome,
  takeReturnTarget,
  welcomeSeen,
} from '../lib/welcome.ts';

const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('[data-welcome-modal]'));
if (dialogs.length > 1) for (const extra of dialogs.slice(1)) extra.remove();

const dialog = dialogs[0];
if (dialog && typeof dialog.showModal === 'function') {
  const strings = pageStrings();
  const path = dialog.dataset.page ?? '';
  const configured = Boolean(document.getElementById('auth-config'));
  const googleBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-google]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-close]');
  const exploreBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-explore]');
  const errorEl = dialog.querySelector<HTMLElement>('[data-welcome-error]');
  const statusEl = dialog.querySelector<HTMLElement>('[data-welcome-status]');

  // The server renders a disabled button only when Firebase is unconfigured.
  // Keep that honest state, but never leave a configured button disabled.
  if (configured && googleBtn) googleBtn.disabled = false;
  googleBtn?.setAttribute('data-auth-state', 'idle');

  const redirectPending = configured && isRedirectPending();

  // One guard owns getRedirectResult() for the whole page. The shared promise
  // may already have been started by another component; calling it again is
  // harmless and returns the same outcome. Errors are published as safe codes
  // by account-session and shown in the Profile interface.
  const finishRedirect = async () => {
    const outcome = await completeAuthRedirect();
    if (outcome.user) currentUser = outcome.user;
    if (outcome.error) showError(outcome.error);
  };

  let currentUser: Awaited<ReturnType<typeof currentUserWithTimeout>> = null;
  let cachedUid: string | null = null;
  try {
    cachedUid = localStorage.getItem('fiwfh_account_uid');
  } catch {
    cachedUid = null;
  }
  let authResolved = !cachedUid && !redirectPending;
  let decided = false;
  let lastFocused: HTMLElement | null = null;
  let openTimer: number | null = null;

  const eligible = () => shouldShowWelcome({
    signedIn: Boolean(currentUser),
    seen: welcomeSeen(),
    path,
    configured,
  });

  const cancelScheduledOpen = () => {
    if (openTimer !== null) {
      window.clearTimeout(openTimer);
      openTimer = null;
    }
  };

  const showError = (code: string, diagnostic?: AuthDiagnostic) => {
    if (!errorEl) return;
    errorEl.textContent = strings[code] ?? strings.unknown ?? 'Something went wrong. Please try again.';
    if (diagnostic) {
      const ref = document.createElement('span');
      ref.className = 'welcome-diagnostic';
      ref.textContent = formatDiagnostic(diagnostic);
      errorEl.appendChild(ref);
    }
    errorEl.hidden = false;
  };

  const setStatus = (text: string) => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.hidden = false;
  };

  const clearMessages = () => {
    if (errorEl) errorEl.hidden = true;
    if (statusEl) statusEl.hidden = true;
  };

  // `explicit` is the only way to bypass the first-visit rules (a Sign in
  // click). A scheduled open must re-check eligibility: auth may have resolved
  // as signed-in during the 400ms delay, and a visitor who is already signed
  // in must never see the welcome dialog.
  const open = (explicit = false) => {
    if (dialog.open) return;
    if (!explicit && (decided || !eligible())) {
      decided = true;
      return;
    }
    cancelScheduledOpen();
    markWelcomeSeen();
    decided = true;
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    window.requestAnimationFrame(() => googleBtn?.focus());
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  // Owner-approved redesign: the welcome dialog NEVER auto-opens on page
  // load. It opens only on an explicit click ([data-welcome-open] /
  // [data-auth-profile]) via open(true) below. `decide` therefore never
  // schedules a timer; it only records that the automatic path is closed.
  const decide = () => {
    if (!authResolved || decided) return;
    decided = true;
    cancelScheduledOpen();
  };

  const boot = async () => {
    if (redirectPending) await finishRedirect();
    authResolved = true;
    decide();
  };

  subscribeAuth((user) => {
    currentUser = user;
    if (user) {
      if (dialog.open) close();
      // Auth resolved as signed-in: drop any open scheduled while it was null.
      decided = true;
      cancelScheduledOpen();
    }
    decide();
  });

  void currentUserWithTimeout().then((user) => {
    // The first event can be the pre-restoration `null`. A redirect result (or
    // a later auth event) may already have supplied the real user — never let
    // that transient null overwrite a successful authentication.
    if (user) currentUser = user;
    if (redirectPending) return; // boot() decides after the shared redirect owner settles
    if (!user && cachedUid) {
      decided = true;
      return;
    }
    authResolved = true;
    decide();
  });

  void boot();

  dialog.addEventListener('cancel', () => markWelcomeSeen());
  dialog.addEventListener('close', () => {
    markWelcomeSeen();
    if (lastFocused?.isConnected) lastFocused.focus();
    lastFocused = null;
  });

  closeBtn?.addEventListener('click', () => {
    markWelcomeSeen();
    close();
  });

  // "Explore without signing in" is a dismissal, not an auth action. It keeps
  // the visitor on the public experience and honours the same first-visit flag.
  exploreBtn?.addEventListener('click', () => {
    markWelcomeSeen();
    close();
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const opener = target.closest('[data-welcome-open], [data-auth-profile]');
    if (!opener || dialog.contains(opener)) return;
    if (currentUser) return;
    event.preventDefault();
    open(true);
  });

  googleBtn?.addEventListener('click', async () => {
    if (!configured || googleBtn.disabled) return;
    googleBtn.disabled = true;
    googleBtn.setAttribute('data-auth-state', 'loading');
    clearMessages();
    setStatus(strings['welcome-loading'] ?? 'Signing you in…');

    // A closed/blocked popup does not always reject Firebase's promise. Never
    // leave a visitor trapped in a permanent loading state.
    let signingIn = true;
    const stuckTimer = window.setTimeout(() => {
      if (!signingIn) return;
      googleBtn.disabled = false;
      googleBtn.setAttribute('data-auth-state', 'error');
      clearMessages();
      showError('auth-timeout');
    }, 12000);

    try {
      const controller = await authController();
      if (!controller) throw new Error('auth unavailable');
      const method = await controller.signIn();
      if (method === 'redirect') {
        // The browser is navigating to Google. Do not close the dialog or
        // redirect locally; completeRedirect() handles the return trip.
        signingIn = false;
        window.clearTimeout(stuckTimer);
        googleBtn.setAttribute('data-auth-state', 'redirect');
        setStatus(strings['welcome-redirecting'] ?? 'Redirecting to Google…');
        return;
      }
      signingIn = false;
      window.clearTimeout(stuckTimer);
      const user = await currentUserWithTimeout();
      if (user) await loadUserRecord(user.uid).catch(() => {});
      markWelcomeSeen();
      close();
      const returnTo = takeReturnTarget();
      const home = document.documentElement.lang === 'bn' ? '/bn/' : '/';
      window.location.assign(returnTo || home);
    } catch (error) {
      // Preserve the allow-listed Firebase code as a visible diagnostic. The
      // old code passed the raw `auth/...` string to showError(), which had no
      // matching i18n key and therefore rendered the generic "unknown" text.
      const diagnostic: AuthDiagnostic = (error as { diagnostic?: AuthDiagnostic })?.diagnostic ?? {
        code: safeAuthCode(error),
        stage: 'sign-in-init',
        method: 'redirect',
        redirectResult: 'not-run',
      };
      const code = shortAuthCode(error);
      signingIn = false;
      window.clearTimeout(stuckTimer);
      console.warn('[fiwfh-auth] sign-in failed:', diagnostic.code);
      googleBtn.disabled = false;
      googleBtn.setAttribute('data-auth-state', 'error');
      clearMessages();
      showError(code, diagnostic);
    }
  });
}
