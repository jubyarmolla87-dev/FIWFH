/**
 * Core-interface language switcher for the eight extra languages.
 *
 * Bengali/English stay the full page languages; when the visitor picks
 * العربية / Bahasa Melayu / Deutsch / Italiano / 한국어 / 日本語 / हिन्दी /
 * اردو in the header pill, that choice is stored (`fiwfh_ui_lang`), the
 * document's lang/dir follow it (RTL for Arabic/Urdu), and every element
 * annotated `data-core="<key>"` (nav, buttons, hero headline, filters,
 * footer) is re-rendered from CORE_TRANSLATIONS. Picking বাংলা or English
 * clears the extra preference and the normal bn/en navigation takes over.
 * Job descriptions and article bodies keep their bn/en source wording.
 */
import {
  CORE_TRANSLATIONS,
  formatBdtApprox,
  isUiLang,
  uiLangInfo,
  type UiLang,
} from '../lib/ui-languages.ts';

export const UI_LANG_KEY = 'fiwfh_ui_lang';

/** The server-rendered page language (bn/en), captured before any override. */
const SERVER_LANG = document.documentElement.lang === 'en' ? 'en' : 'bn';

function stored(): UiLang | null {
  try {
    const v = localStorage.getItem(UI_LANG_KEY);
    return isUiLang(v) ? v : null;
  } catch {
    return null;
  }
}

function apply(code: UiLang | null): void {
  const dict = code ? CORE_TRANSLATIONS[code] : null;
  const root = document.documentElement;
  if (code && dict) {
    root.lang = code;
    root.dir = uiLangInfo(code).rtl ? 'rtl' : 'ltr';
    document.querySelectorAll<HTMLElement>('[data-core]').forEach((el) => {
      const key = el.dataset.core;
      const text = key ? dict[key as keyof typeof dict] : undefined;
      if (text) el.textContent = text;
    });
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-core-ph]').forEach((el) => {
      const key = el.dataset.corePh;
      const text = key ? dict[key as keyof typeof dict] : undefined;
      if (text) el.placeholder = text;
    });
    document.querySelectorAll<HTMLElement>('[data-core-aria]').forEach((el) => {
      const key = el.dataset.coreAria;
      const text = key ? dict[key as keyof typeof dict] : undefined;
      if (text) el.setAttribute('aria-label', text);
    });
  } else {
    root.removeAttribute('dir');
    root.lang = SERVER_LANG;
  }

  // Approximate BDT salary lines: re-format the same rounded figures in
  // the chosen language; restore the server bn/en text when cleared.
  document.querySelectorAll<HTMLElement>('[data-bdt-salary]').forEach((el) => {
    if (!el.dataset.origBdt) el.dataset.origBdt = el.textContent ?? '';
    if (code) {
      const min = el.dataset.bdtMin ? Number(el.dataset.bdtMin) : undefined;
      const max = el.dataset.bdtMax ? Number(el.dataset.bdtMax) : undefined;
      const formatted = formatBdtApprox(code, min, max);
      if (formatted) el.textContent = formatted;
    } else {
      el.textContent = el.dataset.origBdt;
    }
  });

  // Pill button label + menu check marks follow the active choice.
  const current = document.querySelector<HTMLElement>('[data-ui-lang-current]');
  if (current) {
    current.textContent = code ? uiLangInfo(code).short : current.dataset.defaultShort ?? '';
  }
  const pageLang = SERVER_LANG;
  document.querySelectorAll<HTMLAnchorElement | HTMLButtonElement>('[data-lang-switch], [data-ui-lang]').forEach((el) => {
    const span = el.querySelector('span');
    if (!span) return;
    // Server renders a bare `data-native-text` marker (empty value), so an
    // empty dataset value means "not captured yet" — fall back to the text.
    const native = span.dataset.nativeText || span.textContent?.trim().replace(/^✓\s*/, '') || '';
    span.dataset.nativeText = native;
    const elCode = el.getAttribute('data-ui-lang') ?? el.getAttribute('data-lang-switch');
    const active = code ? elCode === code : elCode === pageLang && !el.hasAttribute('data-ui-lang');
    span.textContent = `${active ? '✓ ' : ''}${native}`;
    if (active) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  });
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  const extra = target?.closest?.('[data-ui-lang]');
  if (extra) {
    const code = extra.getAttribute('data-ui-lang');
    if (!isUiLang(code)) return;
    try {
      localStorage.setItem(UI_LANG_KEY, code);
    } catch { /* private mode: still applies for this view */ }
    apply(code);
    const pill = extra.closest<HTMLDetailsElement>('[data-lang-pill]');
    if (pill) pill.open = false;
    return;
  }
  // বাংলা / English links clear the extra-language preference so the plain
  // bn/en page renders untouched on the next load.
  if (target?.closest?.('[data-lang-switch]')) {
    try {
      localStorage.removeItem(UI_LANG_KEY);
    } catch { /* ignore */ }
  }
});

const initial = stored();
if (initial) apply(initial);
else apply(null);
