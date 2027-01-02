/* ============================================================
   HOME PAGE (index.html) — landing logic
   Shared nav/theme init, subject cards with progress, and the
   primary CTA that resumes the most recent learning activity.
   ============================================================ */

import { initTheme } from './theme.js';
import { initMobileNav } from './utils.js';
// Lightweight generated index (counts only) keeps the landing page fast.
import { SUBJECTS_INDEX as SUBJECTS, TERMS } from './data/subjects.index.js';
import { getContinueTarget, getPersonalizedTips, getSubjectSummary, initProgressSync } from './progress.js';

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
function hasLabForTerm(subject, termKey) {
  if (!subject || typeof subject !== 'object') return false;
  const fmt = typeof subject.format === 'string' ? subject.format.toUpperCase() : '';
  if (fmt.includes('LAB')) return true;
  const term = subject.terms && subject.terms[termKey];
  if (!term || typeof term !== 'object') return false;
  return Number(term.labSteps) > 0 || (Array.isArray(term.labLessons) && term.labLessons.length > 0);
}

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

  let resolvedTerm = target.term;
  if (subject.terms && !subject.terms[resolvedTerm]) {
    const firstAvail = TERMS.find((term) => Boolean(subject.terms[term.key]));
    if (firstAvail) resolvedTerm = firstAvail.key;
  }

  let viewValid = ['lessons', 'flashcards', 'quiz', 'lab'].includes(target.view) ? target.view : 'lessons';
  if (viewValid === 'lab' && !hasLabForTerm(subject, resolvedTerm)) viewValid = 'lessons';
  return { subject, termKey: resolvedTerm, view: viewValid };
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

/* ---------- Personalized panel ---------- */
const LEVEL_KEY = 'ml-learn-level-v1';
const LEVELS = ['beginner', 'intermediate', 'expert'];
const personalSummary = document.getElementById('personalSummary');
const personalSuggestions = document.getElementById('personalSuggestions');
const levelButtons = Array.prototype.slice.call(document.querySelectorAll('.level-btn[data-level]'));

function sanitizeLevel(value) {
  return LEVELS.includes(value) ? value : 'beginner';
}

function readLevel() {
  try {
    const stored = window.localStorage ? window.localStorage.getItem(LEVEL_KEY) : null;
    return sanitizeLevel(stored);
  } catch (err) {
    return 'beginner';
  }
}

function persistLevel(level) {
  try {
    if (window.localStorage) window.localStorage.setItem(LEVEL_KEY, sanitizeLevel(level));
  } catch (err) {
    // Storage blocked — level still applies for this visit.
  }
}

function personalSummaryText(level, tips) {
  if (!tips || typeof tips !== 'object' || !Array.isArray(tips.suggestions) || !tips.suggestions.length) {
    return 'Tell us your level below and we\u2019ll point you to the best next step. Progress is saved in this browser.';
  }

  const startedCount = Number.isFinite(Number(tips.startedCount)) ? Number(tips.startedCount) : 0;
  if (startedCount > 0 && tips.focusSubjectId) {
    const focus = (Array.isArray(SUBJECTS) ? SUBJECTS : []).find(
      (item) => item && item.id === tips.focusSubjectId
    );
    const focusName = focus ? focus.name || focus.id : tips.focusSubjectId;
    const pct = focus ? safeSummary(focus).overallPct : 0;
    if (pct >= 100) {
      return (
        'You\u2019ve completed ' + focusName + ' (100%). ' +
        'Revisit flashcards or a quiz to stay sharp, or start another subject below.'
      );
    }
    const startedText =
      'You\u2019ve started ' + startedCount + ' ' + (startedCount === 1 ? 'subject' : 'subjects') +
      '. ' + focusName + ' needs the most attention (' + pct + '% complete) \u2014 continue there first.';
    if (level === 'expert') return startedText + ' Labs, templates, and the quiz will stretch you further.';
    if (level === 'intermediate') return startedText + ' Pair the next lessons with flashcards and a quiz check.';
    return startedText + ' Lessons first, then flashcards after each one.';
  }

  if (level === 'expert') {
    return 'Skip the basics: head for labs, templates, and quizzes in a programming subject.';
  }
  if (level === 'intermediate') {
    return 'Ready for a mix? Pair a Prelim lesson with its quiz to check what stuck.';
  }
  return 'New here? Start with Prelim lessons, then try flashcards after each lesson \u2014 small steps, in order.';
}

function buildSuggestionCard(tip) {
  if (!tip || typeof tip !== 'object') return null;
  if (typeof tip.href !== 'string' || !tip.href || /^[a-z][a-z0-9+.-]*:/i.test(tip.href.trim())) return null;
  if (typeof tip.subjectId !== 'string' || !tip.subjectId) return null;

  const subject = (Array.isArray(SUBJECTS) ? SUBJECTS : []).find(
    (item) => item && item.id === tip.subjectId
  );

  const card = el('a', 'personal-card');
  card.href = tip.href;

  const topic = subject
    ? [subject.code, subject.track].filter(Boolean).join(' · ') || subject.name || tip.subjectId
    : tip.subjectId;
  card.appendChild(el('span', 'personal-card-topic', topic));
  card.appendChild(el('h3', 'personal-card-title', String(tip.title || 'Next step')));
  card.appendChild(el('p', 'personal-card-blurb', String(tip.blurb || '')));

  const cta = el('span', 'personal-card-cta');
  cta.append('Open ');
  const arrow = el('span', 'personal-card-arrow', '→');
  arrow.setAttribute('aria-hidden', 'true');
  cta.appendChild(arrow);
  card.appendChild(cta);
  return card;
}

function renderPersonal(level) {
  const safeLevel = sanitizeLevel(level);

  levelButtons.forEach((btn) => {
    const active = btn.getAttribute('data-level') === safeLevel;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  let tips = null;
  try {
    tips = getPersonalizedTips(SUBJECTS, safeLevel);
  } catch (err) {
    tips = null;
  }

  if (personalSummary) {
    personalSummary.textContent = personalSummaryText(safeLevel, tips);
  }

  if (!personalSuggestions) return;
  personalSuggestions.textContent = '';

  const list = tips && Array.isArray(tips.suggestions) ? tips.suggestions : [];
  const cards = list.slice(0, 3).map(buildSuggestionCard).filter(Boolean);

  if (!cards.length) {
    const fallback = el('a', 'personal-card');
    fallback.href = 'modules.html';
    fallback.appendChild(el('span', 'personal-card-topic', 'Modules'));
    fallback.appendChild(el('h3', 'personal-card-title', 'Browse subjects'));
    fallback.appendChild(el(
      'p',
      'personal-card-blurb',
      'Pick a subject and start with its Prelim lessons — progress is saved in this browser.'
    ));
    const cta = el('span', 'personal-card-cta');
    cta.append('Open subjects ');
    const arrow = el('span', 'personal-card-arrow', '→');
    arrow.setAttribute('aria-hidden', 'true');
    cta.appendChild(arrow);
    fallback.appendChild(cta);
    personalSuggestions.appendChild(fallback);
    return;
  }

  cards.forEach((card) => personalSuggestions.appendChild(card));
}

levelButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const level = sanitizeLevel(btn.getAttribute('data-level'));
    persistLevel(level);
    renderPersonal(level);
    const live = document.getElementById('personalLive');
    if (live) live.textContent = 'Showing ' + level + ' suggestions.';
  });
});

function refreshHomeView() {
  try {
    renderSubjects();
    renderPersonal(readLevel());
    setupCta();
  } catch (err) { /* keep last rendered summaries */ }
}

renderPersonal(readLevel());
renderSubjects();
setupCta();

/* Progress sync, bfcache restore, and cross-tab updates: keep summaries fresh. */
try {
  window.addEventListener('ml-progress-synced', refreshHomeView);
  window.addEventListener('pageshow', (event) => {
    if (event && event.persisted) refreshHomeView();
  });
  window.addEventListener('storage', (event) => {
    if (!event || event.key === null || event.key === 'ml-progress-v1' || event.key === LEVEL_KEY) {
      refreshHomeView();
    }
  });
} catch (err) { /* progress sync is best-effort */ }
try { initProgressSync(); } catch (err) { /* guest/offline flow unchanged */ }
