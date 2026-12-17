/** Save / favorite controls for job cards and job detail pages. */

import {
  authController,
  currentUserWithTimeout,
  loadUserRecord,
  pageStrings,
  updateUserRecord,
} from '../lib/account-session.ts';
import { rememberReturnTarget } from '../lib/welcome.ts';

const strings = pageStrings();
const buttons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-save-job], [data-favorite-job]'),
);

function signInHref(): string {
  const prefix = location.pathname.startsWith('/bn/') ? 'bn/' : '';
  return `/${prefix}profile/`;
}

function toast(text: string, withSignIn = false, isError = false): void {
  document.querySelector('.user-toast')?.remove();
  const box = document.createElement('div');
  box.className = 'user-toast';
  box.setAttribute('role', isError ? 'alert' : 'status');
  box.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,420px);padding:12px 16px;border-radius:12px;background:var(--surface);color:var(--ink);border:1px solid var(--line);box-shadow:var(--shadow-md);font:inherit';
  const span = document.createElement('span');
  span.textContent = text;
  box.appendChild(span);
  if (withSignIn) {
    const link = document.createElement('a');
    link.href = signInHref();
    link.textContent = strings['sign-in-link'] ?? 'Sign in';
    // Keep the visitor's place: the shared welcome dialog reopens here on
    // successful sign-in instead of dropping them at a confusing dead end.
    link.setAttribute('data-welcome-open', '');
    rememberReturnTarget(window.location.href);
    link.style.cssText = 'margin-left:10px;font-weight:700;color:var(--brand-blue-700)';
    box.appendChild(link);
  }
  document.body.appendChild(box);
  window.setTimeout(() => box.remove(), 5000);
}

function paint(button: HTMLButtonElement, on: boolean, kind: 'save' | 'favorite'): void {
  const label = button.querySelector('span') ?? button;
  const onLabel = button.dataset.labelOn ?? (kind === 'save' ? (strings.saved ?? 'Saved') : (strings.favorited ?? 'Favorited'));
  const offLabel = button.dataset.labelOff ?? (kind === 'save' ? (strings.save ?? 'Save') : (strings.favorite ?? 'Favorite'));
  label.textContent = on ? onLabel : offLabel;
  button.setAttribute('aria-pressed', on ? 'true' : 'false');
  button.dataset.state = on ? 'on' : 'off';
}

/** Keep the bottom-nav saved badge in step with the real saved list. */
function paintSavedBadge(count: number): void {
  for (const badge of Array.from(document.querySelectorAll<HTMLElement>('[data-saved-badge]'))) {
    badge.textContent = String(count);
    badge.hidden = count <= 0;
  }
}

function paintAll(jobId: string, kind: 'save' | 'favorite', on: boolean): void {
  const attribute = kind === 'save' ? 'data-save-job' : 'data-favorite-job';
  for (const other of buttons) {
    if (!other.hasAttribute(attribute)) continue;
    const otherId = kind === 'save' ? other.dataset.saveJob : other.dataset.favoriteJob;
    if (otherId === jobId) paint(other, on, kind);
  }
}

async function refresh(): Promise<void> {
  const user = await currentUserWithTimeout();
  if (!user) return;
  if (!(await authController())) return;
  const { record } = await loadUserRecord(user.uid);
  paintSavedBadge(record.savedJobs.length);
  for (const button of buttons) {
    const kind = button.hasAttribute('data-save-job') ? 'save' : 'favorite';
    const jobId = button.dataset.saveJob ?? button.dataset.favoriteJob ?? '';
    paint(button, kind === 'save' ? record.savedJobs.includes(jobId) : record.favoriteJobs.includes(jobId), kind);
  }
}

async function toggle(button: HTMLButtonElement): Promise<void> {
  const kind = button.hasAttribute('data-save-job') ? 'save' : 'favorite';
  const jobId = button.dataset.saveJob ?? button.dataset.favoriteJob ?? '';
  if (!jobId) return;
  const user = await currentUserWithTimeout();
  if (!user) {
    toast(strings['sign-in-required'] ?? 'Sign in to save', true, true);
    return;
  }
  button.disabled = true;
  try {
    let added = false;
    await updateUserRecord(user.uid, (record) => {
      const list = kind === 'save' ? [...record.savedJobs] : [...record.favoriteJobs];
      const index = list.indexOf(jobId);
      added = index === -1;
      if (added) list.push(jobId);
      else list.splice(index, 1);
      return kind === 'save' ? { ...record, savedJobs: list } : { ...record, favoriteJobs: list };
    });
    paintAll(jobId, kind, added);
    if (kind === 'save') {
      const badge = document.querySelector<HTMLElement>('[data-saved-badge]');
      const current = Number(badge?.textContent ?? '0') || 0;
      paintSavedBadge(Math.max(0, current + (added ? 1 : -1)));
    }
    const message = added
      ? (kind === 'save' ? strings['saved-ok'] : strings['favorite-ok'])
      : (kind === 'save' ? strings['unsaved-ok'] : strings['unfavorite-ok']);
    toast(message ?? strings.saved ?? 'Saved');
  } catch {
    toast(strings.error ?? 'Something went wrong', false, true);
  } finally {
    button.disabled = false;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => { void toggle(button); });
}
void refresh().catch(() => {});
