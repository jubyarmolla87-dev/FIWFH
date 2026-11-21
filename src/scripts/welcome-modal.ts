/**
 * First-visit welcome / shared sign-in dialog.
 *
 * Uses the one Firebase auth listener in account-session, never a second auth
 * system. The modal is rendered once by MainLayout on every page; this script
 * guards against accidental duplicate instances and never auto-shows for a
 * signed-in user.
 */
import {
  authController,
  currentUserWithTimeout,
  loadUserRecord,
  pageStrings,
  subscribeAuth,
} from '../lib/account-session.ts';
import {
  markWelcomeSeen,
  shouldShowWelcome,
  takeReturnTarget,
  welcomeSeen,
} from '../lib/welcome.ts';

const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('[data-welcome-modal]'));
if (dialogs.length > 1) {
  for (const extra of dialogs.slice(1)) extra.remove();
}
const dialog = dialogs[0];
if (dialog && typeof dialog.showModal === 'function') {
  const strings = pageStrings();
  const path = dialog.dataset.page ?? '';
  const configured = Boolean(document.getElementById('auth-config'));
  const googleBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-google]');
  const exploreBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-explore]');
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-welcome-close]');
  const errorEl = dialog.querySelector<HTMLElement>('[data-welcome-error]');
  const statusEl = dialog.querySelector<HTMLElement>('[data-welcome-status]');

  let currentUser: Awaited<ReturnType<typeof currentUserWithTimeout>> = null;
  // The UID cache is only a hint: it decides whether to WAIT for Firebase,
  // never whether someone is actually signed in. A first-time visitor has no
  // cache, so the welcome appears without waiting for a slow SDK round trip.
  let cachedUid: string | null = null;
  try {
    cachedUid = localStorage.getItem('fiwfh_account_uid');
  } catch {
    cachedUid = null;
  }
  let authResolved = !cachedUid;
  let decided = false;
  let lastFocused: HTMLElement | null = null;

  const showError = (code: string) => {
    if (!errorEl) return;
    errorEl.textContent = strings[code] ?? strings.unknown ?? 'Something went wrong';
    errorEl.hidden = false;
  };

  const open = (explicit: boolean) => {
    if (dialog.open) return;
    // Either way this is the one and only automatic/explicit prompt: remember
    // the dismissal so navigation never re-triggers it.
    markWelcomeSeen();
    decided = true;
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    const focusTarget = explicit ? googleBtn : closeBtn;
    window.requestAnimationFrame(() => (focusTarget ?? closeBtn)?.focus());
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  const decide = () => {
    if (!authResolved || decided) return;
    if (shouldShowWelcome({
      signedIn: Boolean(currentUser),
      seen: welcomeSeen(),
      path,
      configured,
    })) {
      // A short delay avoids competing with first paint and the header's own
      // auth restoration.
      window.setTimeout(() => open(false), 400);
    } else {
      decided = true;
    }
  };

  subscribeAuth((user) => {
    currentUser = user;
    if (user && dialog.open) close();
    decide();
  });

  void currentUserWithTimeout().then((user) => {
    currentUser = user;
    if (!user && cachedUid) {
      // A previously signed-in browser whose SDK cannot be reached must not
      // suddenly get a welcome prompt; stay quiet until a real state arrives.
      decided = true;
      return;
    }
    authResolved = true;
    decide();
  });

  // Escape / backdrop / native close all restore focus and keep the dismissal.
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

  exploreBtn?.addEventListener('click', () => {
    markWelcomeSeen();
    close();
  });

  // Clicking any Sign in control (including a dynamically created toast link)
  // opens this same dialog. A signed-in user keeps the normal profile link.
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
    if (exploreBtn) exploreBtn.disabled = true;
    if (errorEl) errorEl.hidden = true;
    if (statusEl) {
      statusEl.textContent = strings['welcome-loading'] ?? 'Signing you in…';
      statusEl.hidden = false;
    }
    try {
      const controller = await authController();
      if (!controller) throw new Error('auth unavailable');
      await controller.signIn();
      const user = await currentUserWithTimeout();
      if (user) {
        // Remote-first load: never overwrite a valid Firestore record with an
        // empty local default. Failures do not block the sign-in experience.
        await loadUserRecord(user.uid).catch(() => {});
      }
      markWelcomeSeen();
      close();
      const returnTo = takeReturnTarget();
      const home = document.documentElement.lang === 'bn' ? '/bn/' : '/';
      window.location.assign(returnTo || home);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? 'unknown';
      showError(code);
      googleBtn.disabled = false;
      if (exploreBtn) exploreBtn.disabled = false;
      if (statusEl) statusEl.hidden = true;
    }
  });
}
