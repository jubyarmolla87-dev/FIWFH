/** Client-side rendering for private account pages. */

import {
  currentUserWithTimeout,
  loadUserRecord,
  pageStrings,
  storageMode,
  subscribeAuth,
  updateUserRecord,
} from '../lib/account-session.ts';
import type { UserRecord } from '../lib/user-store.ts';
import { analyseCareer, validateCareerInput } from '../lib/career-readiness.ts';
import { OCCUPATIONS } from '../data/occupations.ts';
import { COUNTRY_OCCUPATIONS } from '../data/country-occupations.ts';
import { dateInZone } from '../utils/dates.ts';
import { OPERATIONAL_TIMEZONE } from '../utils/policy.ts';
import { COUNTRIES } from '../data/countries.ts';

interface CatalogJob {
  id: string;
  title: string;
  employer: string;
  countryName: string;
  sector: string;
  deadline: string | null;
  salary: string | null;
  url: string;
}

const root = document.querySelector<HTMLElement>('[data-account-page]');
if (root) {
  const pageRoot = root;
  const pageKey = root.dataset.accountPage;
  const strings = pageStrings();
  const status = pageRoot.querySelector<HTMLElement>('[data-account-status]');
  const storageNote = pageRoot.querySelector<HTMLElement>('[data-storage-mode]');
  const catalogRaw = document.getElementById('job-catalog')?.textContent ?? '[]';
  let catalog: CatalogJob[] = [];
  try { catalog = JSON.parse(catalogRaw) as CatalogJob[]; } catch { catalog = []; }

  let renderedUid: string | null = null;
  let stopWatching: (() => void) | null = null;

  function setStatus(text: string): void {
    if (status) status.textContent = text;
  }

  function signInPrompt(container: HTMLElement | null, message: string): void {
    if (!container) return;
    container.textContent = '';
    container.append(document.createTextNode(message + ' '));
    const link = document.createElement('a');
    const prefix = location.pathname.startsWith('/bn/') ? 'bn/' : '';
    link.href = `/${prefix}profile/`;
    link.textContent = strings['sign-in-link'] ?? 'Sign in';
    container.appendChild(link);
  }

  function showStorageMode(migrated: boolean): void {
    if (!storageNote) return;
    const cloud = storageMode() === 'firestore';
    storageNote.textContent = cloud
      ? (migrated
          ? `${strings['storage-cloud'] ?? 'Stored in the cloud'} · ${strings['storage-migrated'] ?? 'Local data moved'}`
          : strings['storage-cloud'] ?? 'Stored in the cloud')
      : strings['storage-local'] ?? 'Stored in this browser only';
  }

  function jobItem(job: CatalogJob): HTMLElement {
    const li = document.createElement('li');
    li.className = 'account-job';
    const link = document.createElement('a');
    link.href = job.url;
    link.textContent = job.title;
    li.appendChild(link);
    const meta = document.createElement('span');
    meta.className = 'muted small';
    meta.textContent = ` — ${job.employer}, ${job.countryName}`;
    li.appendChild(meta);
    if (job.deadline && job.deadline < dateInZone(OPERATIONAL_TIMEZONE)) {
      const badge = document.createElement('span');
      badge.className = 'badge badge-demo';
      badge.textContent = strings.expired ?? 'Expired';
      li.appendChild(badge);
    }
    if (job.salary) {
      const salary = document.createElement('span');
      salary.className = 'muted small';
      salary.textContent = ` · ${job.salary}`;
      li.appendChild(salary);
    }
    return li;
  }

  function renderJobs(container: HTMLElement | null, ids: string[], emptyText: string): void {
    if (!container) return;
    container.textContent = '';
    if (!ids.length) {
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = emptyText;
      container.appendChild(p);
      return;
    }
    const ul = document.createElement('ul');
    for (const id of ids) {
      const job = catalog.find((j) => j.id === id);
      if (!job) {
        const li = document.createElement('li');
        li.textContent = `${id} — ${strings.unavailable ?? 'No longer available'}`;
        ul.appendChild(li);
      } else {
        ul.appendChild(jobItem(job));
      }
    }
    container.appendChild(ul);
  }

  function renderTextList(container: HTMLElement | null, values: string[]): void {
    if (!container) return;
    container.textContent = values.length ? values.join(', ') : (strings['user-unknown'] ?? 'Unknown');
  }

  function checkedNames(name: string): string[] {
    return Array.from(document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`))
      .map((input) => input.value);
  }

  function setChecked(name: string, values: string[]): void {
    document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`).forEach((input) => {
      input.checked = values.includes(input.value);
    });
  }

  function analysisBlock(title: string, items: { label: string; value: string; status: string; evidenceUrl?: string }[]): HTMLElement {
    const section = document.createElement('div');
    const h = document.createElement('h3');
    h.textContent = title;
    section.appendChild(h);
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = strings['no-evidence'] ?? 'No verified information available';
      section.appendChild(p);
      return section;
    }
    const ul = document.createElement('ul');
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = `${item.label}: ${item.value}`;
      if (item.status === 'unknown' || item.status === 'not-verified') li.dataset.status = item.status;
      const statusText =
        item.status === 'verified' ? strings['official-requirement']
        : item.status === 'provided' ? strings['user-provided']
        : item.status === 'unknown' ? strings['user-unknown']
        : strings['not-verified'];
      if (statusText) {
        const badge = document.createElement('span');
        badge.className = 'muted small';
        badge.textContent = ` — ${statusText}`;
        li.appendChild(badge);
      }
      if (item.evidenceUrl) {
        const a = document.createElement('a');
        a.href = item.evidenceUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = ` (${strings.evidence ?? 'Evidence'})`;
        li.appendChild(a);
      }
      ul.appendChild(li);
    }
    section.appendChild(ul);
    return section;
  }

  /* The visitor email-alert form on the alerts page works signed-out, so
     the signed-out lockout must never disable its controls. */
  const isVisitorAlertControl = (el: HTMLElement) =>
    el.closest('[data-alerts-subscribe-form]') !== null;

  function showSignedOut(): void {
    renderedUid = null;
    setStatus(strings['need-sign-in'] ?? 'Sign in first');
    signInPrompt(status, strings['no-access'] ?? 'Sign in to view this information');
    showStorageMode(false);
    pageRoot.querySelectorAll<HTMLElement>('input, select, textarea, button').forEach((el) => {
      if (!isVisitorAlertControl(el)) el.setAttribute('disabled', '');
    });
    for (const container of pageRoot.querySelectorAll<HTMLElement>('[data-account-list], [data-dashboard-profile], [data-dashboard-saved], [data-dashboard-favorites], [data-dashboard-prefs], [data-notification-history], [data-career-report]')) {
      container.textContent = strings['no-access'] ?? 'Sign in to view this information';
    }
  }

  function enableControls(): void {
    pageRoot.querySelectorAll<HTMLElement>('input, select, textarea, button').forEach((el) => {
      el.removeAttribute('disabled');
    });
  }

  /** Preferences page: countries + occupations persisted in the user record. */
  function renderPreferences(record: UserRecord): void {
    const countries = pageRoot.querySelector<HTMLElement>('[data-pref-countries]');
    const occupations = pageRoot.querySelector<HTMLElement>('[data-pref-occupations]');
    const form = pageRoot.querySelector<HTMLFormElement>('[data-prefs-form]');
    const note = pageRoot.querySelector<HTMLElement>('[data-prefs-status]');
    if (countries) {
      countries.textContent = '';
      const options = COUNTRIES.map((c) => {
        const label = document.createElement('label');
        label.className = 'check-row';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = 'pref-country';
        input.value = c.id;
        input.checked = record.preferences.countries.includes(c.id);
        label.append(input, document.createTextNode(` ${location.pathname.startsWith('/bn/') ? c.nameBn : c.nameEn}`));
        return label;
      });
      countries.append(...options);
    }
    if (occupations) {
      occupations.textContent = '';
      const options = OCCUPATIONS.map((o) => {
        const label = document.createElement('label');
        label.className = 'check-row';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = 'pref-occupation';
        input.value = o.id;
        input.checked = record.preferences.occupations.includes(o.id);
        label.append(input, document.createTextNode(` ${location.pathname.startsWith('/bn/') ? o.name.bn : o.name.en}`));
        return label;
      });
      occupations.append(...options);
    }
    if (note) note.textContent = '';
    if (form && !form.dataset.bound) {
      form.dataset.bound = 'true';
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const saveNote = pageRoot.querySelector<HTMLElement>('[data-prefs-status]');
        if (saveNote) saveNote.textContent = strings['user.saving'] ?? 'Saving…';
        try {
          await updateUserRecord(renderedUid!, (current) => ({
            ...current,
            preferences: {
              ...current.preferences,
              countries: checkedNames('pref-country'),
              occupations: checkedNames('pref-occupation'),
            },
            updatedAt: new Date().toISOString(),
          }));
          if (saveNote) saveNote.textContent = strings['prefs-saved'] ?? 'Preferences saved';
          setStatus(`${strings.account ?? 'Account'}: ${renderedUid}`);
        } catch {
          if (saveNote) saveNote.textContent = strings.error ?? 'Something went wrong';
        }
      });
    }
  }

  async function renderForUser(uid: string, email: string, displayName: string): Promise<void> {
    const reconciled = await loadUserRecord(uid);
    const record = reconciled.record;
    renderedUid = uid;
    enableControls();
    showStorageMode(reconciled.source === 'migrated-local');
    setStatus(`${strings.account ?? 'Account'}: ${email || displayName || uid}`);

    if (pageKey === 'saved' || pageKey === 'favorites' || pageKey === 'dashboard') {
      const saved = pageRoot.querySelector<HTMLElement>('[data-account-list]');
      renderJobs(
        saved,
        pageKey === 'saved' ? record.savedJobs : record.favoriteJobs,
        pageKey === 'saved' ? (strings['empty-saved'] ?? 'No saved jobs') : (strings['empty-favorites'] ?? 'No favorites'),
      );
      if (pageKey === 'dashboard') {
        const profileBox = pageRoot.querySelector<HTMLElement>('[data-dashboard-profile]');
        if (profileBox) profileBox.textContent = `${displayName || email || uid} · ${email || ''}`;
        renderJobs(pageRoot.querySelector<HTMLElement>('[data-dashboard-saved]'), record.savedJobs.slice(0, 5), strings['empty-saved'] ?? 'No saved jobs');
        renderJobs(pageRoot.querySelector<HTMLElement>('[data-dashboard-favorites]'), record.favoriteJobs.slice(0, 5), strings['empty-favorites'] ?? 'No favorites');
        const prefs = pageRoot.querySelector<HTMLElement>('[data-dashboard-prefs]');
        if (prefs) {
          prefs.textContent = '';
          const countries = document.createElement('p');
          countries.textContent = `${strings['pref-countries'] ?? 'Countries'}: ${record.preferences.countries.join(', ') || (strings['user-unknown'] ?? 'Unknown')}`;
          const occupations = document.createElement('p');
          occupations.textContent = `${strings['pref-occupations'] ?? 'Occupations'}: ${record.preferences.occupations.join(', ') || (strings['user-unknown'] ?? 'Unknown')}`;
          prefs.append(countries, occupations);
        }
      }
      return;
    }

    if (pageKey === 'preferences') {
      renderPreferences(record);
      return;
    }

    if (pageKey === 'alerts') {
      const enabled = pageRoot.querySelector<HTMLInputElement>('[data-alert-enabled]');
      if (enabled) enabled.checked = record.preferences.alerts.enabled;
      setChecked('alert-country', record.preferences.alerts.countries);
      setChecked('alert-occupation', record.preferences.alerts.occupations);
      setChecked('alert-category', record.preferences.alerts.categories);
      renderTextList(pageRoot.querySelector<HTMLElement>('[data-notification-history]'),
        record.notifications.length
          ? record.notifications.map((n) => `${n.kind}:${n.jobId}`)
          : [strings['notif-empty'] ?? 'No notifications']);
      const alertStatus = pageRoot.querySelector<HTMLElement>('[data-alert-status]');
      const describeState = (on: boolean) => {
        if (alertStatus) {
          alertStatus.textContent = on
            ? (strings['alerts-on-no-delivery'] ?? 'Preferences saved, but delivery is not connected')
            : (strings['alerts-off'] ?? 'Alerts are off');
        }
      };
      describeState(record.preferences.alerts.enabled);

      const saveBtn = pageRoot.querySelector<HTMLButtonElement>('[data-save-alerts]');
      if (saveBtn && !saveBtn.dataset.bound) {
        saveBtn.dataset.bound = 'true';
        saveBtn.addEventListener('click', async () => {
          saveBtn.disabled = true;
          try {
            const on = enabled?.checked ?? false;
            await updateUserRecord(uid!, (current) => ({
              ...current,
              preferences: {
                ...current.preferences,
                alerts: {
                  enabled: on,
                  countries: checkedNames('alert-country'),
                  occupations: checkedNames('alert-occupation'),
                  categories: checkedNames('alert-category'),
                },
              },
              updatedAt: new Date().toISOString(),
            }));
            describeState(on);
          } catch {
            if (alertStatus) alertStatus.textContent = strings.error ?? 'Something went wrong';
          } finally {
            saveBtn.disabled = false;
          }
        });
      }
      return;
    }

    if (pageKey === 'career') {
      const form = pageRoot.querySelector<HTMLFormElement>('[data-career-form]');
      const report = pageRoot.querySelector<HTMLElement>('[data-career-report]');
      if (form) {
        for (const field of ['education', 'qualifications', 'experience', 'skills', 'languages', 'licenses']) {
          const input = form.elements.namedItem(field) as HTMLTextAreaElement | null;
          if (input) input.value = (record.career as unknown as Record<string, string>)[field] ?? '';
        }
        const countries = form.elements.namedItem('targetCountries') as HTMLSelectElement | null;
        const occupations = form.elements.namedItem('targetOccupations') as HTMLSelectElement | null;
        if (countries) Array.from(countries.options).forEach((o) => { o.selected = record.career.targetCountries.includes(o.value); });
        if (occupations) Array.from(occupations.options).forEach((o) => { o.selected = record.career.targetOccupations.includes(o.value); });

        if (!form.dataset.bound) {
          form.dataset.bound = 'true';
          form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const value = (name: string) => (form.elements.namedItem(name) as HTMLTextAreaElement | null)?.value.trim() ?? '';
            const selected = (name: string) => Array.from((form.elements.namedItem(name) as HTMLSelectElement | null)?.selectedOptions ?? [])
              .map((o) => o.value);
            const career = {
              education: value('education'),
              qualifications: value('qualifications'),
              experience: value('experience'),
              skills: value('skills'),
              languages: value('languages'),
              licenses: value('licenses'),
              targetCountries: selected('targetCountries'),
              targetOccupations: selected('targetOccupations'),
              updatedAt: new Date().toISOString(),
            };
            const el = pageRoot.querySelector<HTMLElement>('[data-career-status]');
            const issue = validateCareerInput(career);
            if (issue) {
              if (el) {
                el.textContent = issue === 'too-long'
                  ? (strings['text-too-long'] ?? 'One or more fields are too long')
                  : (strings['select-occupation'] ?? 'Select at least one target occupation');
              }
              return;
            }
            const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
            if (button) button.disabled = true;
            try {
              await updateUserRecord(uid!, (current) => ({ ...current, career, updatedAt: new Date().toISOString() }));
            } catch {
              if (el) el.textContent = strings.error ?? 'Something went wrong';
              if (button) button.disabled = false;
              return;
            }
            if (button) button.disabled = false;
            if (el) el.textContent = strings['career-saved'] ?? 'Information saved';
            if (report) {
              report.textContent = '';
              const analysis = analyseCareer(career, OCCUPATIONS, COUNTRY_OCCUPATIONS, dateInZone(OPERATIONAL_TIMEZONE), location.pathname.startsWith('/bn/') ? 'bn' : 'en');
              report.appendChild(analysisBlock(strings['user-provided'] ?? 'Information you provided', analysis.provided));
              report.appendChild(analysisBlock(strings.matched ?? 'Matches', analysis.matched));
              report.appendChild(analysisBlock(strings.gaps ?? 'Potential gaps', analysis.gaps));
              const notice = document.createElement('p');
              notice.className = 'muted';
              notice.textContent = analysis.disclaimer;
              report.appendChild(notice);
            }
          });
        }
      }
      if (report && !report.dataset.ready) {
        report.dataset.ready = 'true';
        report.textContent = strings['report-empty'] ?? 'Save your information first';
      }
    }
  }

  async function init(): Promise<void> {
    setStatus(strings.checking ?? 'Checking your account…');
    // Firebase Auth is authoritative. The local UID cache is only a hint and
    // must never gate access to private data.
    const user = await currentUserWithTimeout();
    if (!user) {
      showSignedOut();
      return;
    }
    try {
      await renderForUser(user.uid, user.email, user.displayName);
    } catch (error) {
      showSignedOut();
      setStatus(strings.error ?? 'Something went wrong');
      console.warn('[fiwfh-account] could not load user data:', error instanceof Error ? error.message : 'unknown');
    }
  }

  // Keep the page in sync with sign-in / sign-out in another tab, and stop the
  // listener when the page unloads.
  stopWatching = subscribeAuth((user) => {
    if (!user) {
      if (renderedUid !== null) showSignedOut();
      return;
    }
    if (user.uid !== renderedUid) {
      void renderForUser(user.uid, user.email, user.displayName).catch(() => {
        showSignedOut();
        setStatus(strings.error ?? 'Something went wrong');
      });
    }
  });

  window.addEventListener('pagehide', () => stopWatching?.(), { once: true });
  void init().catch(() => {
    showSignedOut();
    setStatus(strings.error ?? 'Something went wrong');
  });
}
