/**
 * Career matching page logic: read the visitor's self-description, compare
 * it with the published-job catalog embedded by the page, and render the
 * alignment reasons + aggregate advice. All comparison rules live in
 * src/lib/career-matching.ts (pure, unit-tested); this file only collects
 * the form and paints the result. Nothing is sent anywhere.
 */

import {
  normalizeSkillKeywords,
  rankCareerMatches,
  type MatchJob,
  type VisitorProfile,
  type JobEvaluation,
} from '../lib/career-matching.ts';
import { formatDate } from '../utils/dates.ts';

const form = document.querySelector<HTMLFormElement>('[data-career-form]');
if (form) {
  const parseJson = <T,>(id: string): T | null => {
    try {
      const el = document.getElementById(id);
      return el?.textContent ? (JSON.parse(el.textContent) as T) : null;
    } catch {
      return null;
    }
  };
  const catalog = parseJson<MatchJob[]>('career-catalog') ?? [];
  const strings = parseJson<Record<string, string>>('career-strings') ?? {};
  const lang = location.pathname.startsWith('/bn/') ? 'bn' : 'en';
  const prefix = lang === 'bn' ? '/bn' : '';

  const resultsRoot = document.querySelector<HTMLElement>('[data-career-results]');
  const strongBox = document.querySelector<HTMLElement>('[data-cm-strong]');
  const partialBox = document.querySelector<HTMLElement>('[data-cm-partial]');
  const adviceBox = document.querySelector<HTMLElement>('[data-cm-advice]');

  const checkedValues = (name: string): string[] =>
    [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((el) => el.value);

  function jobCard(ev: JobEvaluation): HTMLElement {
    const { job } = ev;
    const article = document.createElement('article');
    article.className = 'panel cm-result-card';

    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.href = `${prefix}/jobs/${job.id}/`;
    link.textContent = job.title;
    title.appendChild(link);
    article.appendChild(title);

    const meta = document.createElement('p');
    meta.className = 'muted';
    const bits = [
      job.employer,
      job.countryName,
      job.sectorLabel ?? null,
      job.salaryText ? `💰 ${job.salaryText}` : null,
      job.deadline ? `${strings.deadline ?? 'Deadline'}: ${formatDate(job.deadline, lang)}` : null,
    ].filter(Boolean);
    meta.textContent = bits.join(' · ');
    article.appendChild(meta);

    const reasons: string[] = [];
    if (ev.countryAligned) reasons.push(job.countryName);
    if (ev.education === 'aligned') reasons.push(strings.eduAligned ?? '');
    if (ev.experience === 'aligned') reasons.push(strings.expAligned ?? '');
    if (ev.education === 'below') reasons.push(strings.eduBelow ?? '');
    if (ev.experience === 'below') reasons.push(strings.expBelow ?? '');
    if (ev.missingLanguages.length > 0) {
      reasons.push(`${strings.langMissing ?? ''}: ${ev.missingLanguages.join(', ')}`);
    }
    if (ev.weakerLanguages.length > 0) {
      reasons.push(`${strings.langWeaker ?? ''}: ${ev.weakerLanguages.join(', ')}`);
    }
    if (ev.matchedSkills.length > 0) {
      reasons.push(`${strings.skillsMatched ?? ''}: ${ev.matchedSkills.join(', ')}`);
    }

    if (reasons.length > 0) {
      const ul = document.createElement('ul');
      for (const reason of reasons.filter(Boolean)) {
        const li = document.createElement('li');
        li.textContent = reason;
        ul.appendChild(li);
      }
      article.appendChild(ul);
    }

    const view = document.createElement('p');
    const viewLink = document.createElement('a');
    viewLink.href = `${prefix}/jobs/${job.id}/`;
    viewLink.textContent = strings.viewJob ?? 'View job';
    view.appendChild(viewLink);
    article.appendChild(view);
    return article;
  }

  function section(box: HTMLElement | null, heading: string, items: JobEvaluation[], limit: number): void {
    if (!box) return;
    box.textContent = '';
    if (items.length === 0) return;
    const h2 = document.createElement('h2');
    h2.textContent = `${heading} (${items.length})`;
    box.appendChild(h2);
    for (const ev of items.slice(0, limit)) box.appendChild(jobCard(ev));
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const education = form.querySelector<HTMLSelectElement>('[data-cm-education]')?.value ?? 'secondary';
    const yearsRaw = Number(form.querySelector<HTMLSelectElement>('[data-cm-years]')?.value ?? 0);
    const years = Number.isFinite(yearsRaw) ? Math.min(60, Math.max(0, Math.floor(yearsRaw))) : 0;
    const level = (form.querySelector<HTMLSelectElement>('[data-cm-level]')?.value ?? 'conversational') as VisitorProfile['languages'][number]['level'];
    const skillsText = [form.querySelector<HTMLInputElement>('[data-cm-skills]')?.value ?? '', ...checkedValues('cm-skill')].join(',');

    const profile: VisitorProfile = {
      qualificationLevel: (['none', 'secondary', 'vocational', 'degree'].includes(education)
        ? education
        : 'secondary') as VisitorProfile['qualificationLevel'],
      yearsExperience: years,
      languages: checkedValues('cm-language').map((code) => ({ code, level })),
      skillKeywords: normalizeSkillKeywords(skillsText),
      preferredCountries: (() => {
        const sel = form.querySelector<HTMLSelectElement>('[data-cm-country-select]');
        if (sel) return sel.value ? [sel.value] : [];
        return checkedValues('cm-country');
      })(),
      preferredSectors: checkedValues('cm-sector'),
    };

    const result = rankCareerMatches(catalog, profile, lang);
    if (resultsRoot) resultsRoot.hidden = false;
    // Summary first: how many matching jobs, in plain words.
    if (strongBox) {
      const summary = document.createElement('div');
      summary.className = 'panel cm-summary';
      const h = document.createElement('h2');
      h.textContent = `🎯 ${strings.summary ?? ''}`;
      const line = document.createElement('p');
      const countryName = profile.preferredCountries.length
        ? (catalog.find((j) => j.countryId === profile.preferredCountries[0])?.countryName ?? profile.preferredCountries[0])
        : (lang === 'bn' ? 'সব দেশ' : 'All countries');
      line.textContent = `${countryName} · ✅ ${strings.strongCount ?? ''}: ${result.strong.length} · 🟡 ${strings.partialCount ?? ''}: ${result.partial.length}`;
      summary.append(h, line);
      strongBox.textContent = '';
      strongBox.appendChild(summary);
    }

    if (result.strong.length === 0 && result.partial.length === 0) {
      if (strongBox) {
        strongBox.textContent = '';
        const p = document.createElement('p');
        p.textContent = strings.noResults ?? '';
        strongBox.appendChild(p);
      }
    } else {
      // Keep the summary panel, then append the strong-match section.
      const summaryEl = strongBox?.querySelector('.cm-summary');
      section(strongBox, strings.strongTitle ?? '', result.strong, 12);
      if (strongBox && summaryEl) strongBox.prepend(summaryEl);
      section(partialBox, strings.partialTitle ?? '', result.partial, 12);
    }

    if (adviceBox) {
      adviceBox.textContent = '';
      {
        const h2 = document.createElement('h2');
        h2.textContent = strings.adviceTitle ?? '';
        adviceBox.appendChild(h2);
        const scope = document.createElement('p');
        scope.className = 'muted';
        scope.textContent = lang === 'en' ? result.poolLabel.en : result.poolLabel.bn;
        adviceBox.appendChild(scope);
        const ul = document.createElement('ul');
        for (const item of result.advice) {
          const li = document.createElement('li');
          li.textContent = item.text;
          ul.appendChild(li);
        }
        adviceBox.appendChild(ul);
        const betterH = document.createElement('h3');
        betterH.textContent = strings.betterTitle ?? '';
        adviceBox.appendChild(betterH);
        const steps = document.createElement('ul');
        for (const key of ['betterSkills', 'betterLanguage', 'betterExperience', 'betterDocs']) {
          if (!strings[key]) continue;
          const li = document.createElement('li');
          li.textContent = strings[key];
          steps.appendChild(li);
        }
        adviceBox.appendChild(steps);
      }
    }

    resultsRoot?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
