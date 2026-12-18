/* ============================================================
   HOME PAGE (index.html) — landing logic
   Shared nav/theme init, subject cards with progress, and the
   primary CTA that resumes the most recent learning activity.
   ============================================================ */

import { initTheme } from './theme.js';
import { initMobileNav } from './utils.js';
// Lightweight generated index (counts only) keeps the landing page fast.
import { SUBJECTS_INDEX as SUBJECTS, TERMS } from './data/subjects.index.js';
import { getContinueTarget, getSubjectSummary } from './progress.js';

initTheme(document.getElementById('themeToggle'));
initMobileNav(document.getElementById('navLinks'), document.getElementById('hamburger'));

const subjectsGrid = document.getElementById('subjectsGrid');
const primaryCta = document.getElementById('primaryCta');
const primaryCtaLabel = document.getElementById('primaryCtaLabel');
const ctaNote = document.getElementById('ctaNote');

/* ---------- Small helpers ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function termLabel(key) {
  const found = TERMS.find((term) => term.key === key);
  if (found) return found.label;
  const text = String(key || '').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'Term';
}

function plural(count, singular, pluralForm) {
  return count + ' ' + (count === 1 ? singular : pluralForm);
}

/* ---------- Progress (defensive against empty/broken storage) ---------- */
function safeSummary(subject) {
  const fallback = { started: false, overallPct: 0, terms: {}, bestTerm: null };
  try {
    const raw = getSubjectSummary(subject);
    if (!raw || typeof raw !== 'object') return fallback;

    const pctRaw = Number(raw.overallPct);
    const overallPct = Number.isFinite(pctRaw)
      ? Math.min(100, Math.max(0, Math.round(pctRaw)))
      : 0;

    return {
      started: Boolean(raw.started),
      overallPct,
      terms: raw.terms && typeof raw.terms === 'object' ? raw.terms : {},
      bestTerm: raw.bestTerm || null,
    };
  } catch (err) {
    return fallback;
  }
}

function availabilityText(subject, summary) {
  const labels = TERMS.filter((term) => {
    const summaryTerm = summary.terms && summary.terms[term.key];
    if (summaryTerm) return Boolean(summaryTerm.available);
    return Boolean(subject.terms && subject.terms[term.key]);
  }).map((term) => term.label);

  const format = subject.format ? subject.format + ' · ' : '';
  if (!labels.length) return subject.format || 'No material yet';
  if (labels.length === 1) return format + labels[0] + ' available';
  return format + labels.length + ' terms available';
}

function progressLabel(summary) {
  if (!summary.started) return 'Not started';
  return summary.overallPct > 0 ? summary.overallPct + '% complete' : 'In progress';
}

/* ---------- Subject cards ---------- */
function buildSubjectCard(subject, index) {
  const summary = safeSummary(subject);
  const pct = summary.overallPct;
  const nameText = subject.name || subject.id || 'Untitled subject';
  const trackText = [subject.track, subject.code].filter(Boolean).join(' · ');

  const card = el('a', 'subject-card');
  card.href = 'modules.html?subject=' + encodeURIComponent(subject.id);

  const top = el('div', 'sc-top');
  top.appendChild(el('span', 'sc-track', trackText));
  const num = el('span', 'sc-num', String(index + 1).padStart(2, '0'));
  num.setAttribute('aria-hidden', 'true');
  top.appendChild(num);

  const name = el('h3', 'sc-name', nameText);
  const desc = el('p', 'sc-desc', subject.desc || '');

  const progress = el('div', 'sc-progress');
  const bar = el('div', 'bar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', nameText + ' overall progress');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', String(pct));
  const fill = document.createElement('i');
  fill.style.width = pct + '%';
  bar.appendChild(fill);

  const meta = el('div', 'sc-meta');
  meta.appendChild(el('span', 'sc-pct', progressLabel(summary)));
  meta.appendChild(el('span', 'sc-status', availabilityText(subject, summary)));
  progress.append(bar, meta);

  const cta = el('span', 'sc-cta');
  cta.append('Open subject ');
  const arrow = el('span', 'sc-arrow', '→');
  arrow.setAttribute('aria-hidden', 'true');
  cta.appendChild(arrow);

  card.append(top, name, desc, progress, cta);
  return card;
}

function renderSubjects() {
  if (!subjectsGrid) return;
  subjectsGrid.textContent = '';

  const list = Array.isArray(SUBJECTS) ? SUBJECTS.filter((s) => s && s.id) : [];
  if (!list.length) {
    subjectsGrid.appendChild(el('p', 'subjects-empty', 'No subjects are available yet.'));
    return;
  }

  list.forEach((subject, index) => {
    subjectsGrid.appendChild(buildSubjectCard(subject, index));
  });
}

/* ---------- Hero CTA ---------- */
function getSafeContinueTarget() {
  let target = null;
  try {
    target = getContinueTarget();
  } catch (err) {
    return null;
  }
  if (!target || typeof target !== 'object') return null;

  const subject = (Array.isArray(SUBJECTS) ? SUBJECTS : []).find(
    (item) => item && item.id === target.subjectId
  );
  if (!subject) return null;

  const termValid = TERMS.some((term) => term.key === target.term);
  if (!termValid) return null;

  const viewValid = ['lessons', 'flashcards', 'quiz', 'lab'].includes(target.view) ? target.view : 'lessons';
  return { subject, termKey: target.term, view: viewValid };
}

function defaultCtaNote() {
  const list = Array.isArray(SUBJECTS) ? SUBJECTS : [];
  const count = list.length;
  if (!count) return 'Course library';
  const labels = TERMS
    .filter((term) => list.some((subject) => subject && subject.terms && subject.terms[term.key]))
    .map((term) => term.label);
  if (!labels.length) return plural(count, 'subject', 'subjects') + ' · learning paths coming soon';
  return plural(count, 'subject', 'subjects') + ' · ' + labels.join(', ') + ' available';
}

function setupCta() {
  if (!primaryCta) return;

  const target = getSafeContinueTarget();
  if (target) {
    const subjectName = target.subject.name || target.subject.id;
    const label = termLabel(target.termKey);
    primaryCta.href =
      'modules.html?subject=' + encodeURIComponent(target.subject.id) +
      '&term=' + encodeURIComponent(target.termKey) +
      '&view=' + encodeURIComponent(target.view);
    if (primaryCtaLabel) primaryCtaLabel.textContent = 'Continue learning';
    if (ctaNote) ctaNote.textContent = label + ' · ' + subjectName;
    primaryCta.setAttribute('aria-label', 'Continue learning: ' + subjectName + ', ' + label);
    return;
  }

  primaryCta.href = 'modules.html';
  if (primaryCtaLabel) primaryCtaLabel.textContent = 'Start learning';
  if (ctaNote) ctaNote.textContent = defaultCtaNote();
  primaryCta.removeAttribute('aria-label');
}

renderSubjects();
setupCta();
