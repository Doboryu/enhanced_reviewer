/* ============================================================
   MODULES PAGE (modules.html) — learning workspace (wave 2)
   Content:  js/data/subjects.js  (SUBJECTS, TERMS)
   Progress: js/progress.js       (term progress, subject summary)
   Views: lessons (topic stepper + visuals), flashcards, quiz,
          laboratory lessons (labLessons)
   ============================================================ */

import { initTheme } from './theme.js';
import { escapeHtml, initMobileNav } from './utils.js';
import { SUBJECTS, TERMS } from './data/subjects.js';
import {
  getTermProgress,
  setLessonDone,
  setFlashKnown,
  recordQuizResult,
  setLabStepDone,
  touchActivity,
  getSubjectSummary,
  initProgressSync
} from './progress.js';

initTheme(document.getElementById('themeToggle'));
initMobileNav(document.getElementById('navLinks'), document.getElementById('hamburger'));

/* ---------- Element refs ---------- */
const subjectListEl = document.getElementById('subjectList');
const detailPane = document.getElementById('detailPane');
const subjectCountEl = document.getElementById('subjectCount');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');

/* ---------- Module state ---------- */
let currentId = null;
let currentTerm = 'prelim';
let currentView = 'lessons';
let selectedLesson = 0;
let activeTopicIndex = 0;

let activeLabIndex = 0;
let labContextKey = null;

let lessonCheck = freshCheck();

let flashIndex = 0;
let flashFlipped = false;
let flashClueShown = false;
let activeFlashFlip = null;

let quizIndex = 0;
let quizScore = 0;
let quizAnswers = [];
let quizAnswered = false;
let quizRecorded = false;

let searchActive = false;
let searchQuery = '';

let focusLabStep = null;
let pendingFocus = null;

/* ---------- Small helpers ---------- */
function esc(value) {
  return escapeHtml(value == null ? '' : String(value));
}

function safe(fn, fallback) {
  try {
    return fn();
  } catch (e) {
    return fallback;
  }
}

function focusElement(el) {
  if (!el || typeof el.focus !== 'function') return false;
  try {
    el.focus({ preventScroll: true });
    return true;
  } catch (e) {
    try {
      el.focus();
      return true;
    } catch (e2) {
      return false;
    }
  }
}

function resolveFocusTarget(target) {
  if (!target) return null;
  try {
    if (typeof target === 'function') return target();
    if (Array.isArray(target)) {
      for (let i = 0; i < target.length; i++) {
        const found = resolveFocusTarget(target[i]);
        if (found) return found;
      }
      return null;
    }
    return document.querySelector(target);
  } catch (e) {
    return null;
  }
}

function restorePendingFocus() {
  const target = pendingFocus;
  pendingFocus = null;
  focusElement(resolveFocusTarget(target));
}

function prefersReducedMotion() {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    return false;
  }
}

function scrollPageTo(top) {
  const y = Math.max(0, Number(top) || 0);
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  safe(() => window.scrollTo({ top: y, behavior }), undefined);
}

function navScrollOffset() {
  try {
    const n = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    if (Number.isFinite(n) && n > 0) return n + 12;
  } catch (e) { /* fall through to the historic 72+12 */ }
  return 84;
}

function isStackedWorkspace() {
  try {
    return window.matchMedia('(max-width: 980px)').matches;
  } catch (e) {
    return false;
  }
}

function freshCheck() {
  return { answered: false, picked: null, correct: false };
}

function clampPct(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pluralize(n, one, many) {
  return n + ' ' + (n === 1 ? one : many);
}

function byId(id) {
  return SUBJECTS.find((s) => s && s.id === id) || null;
}

function currentSubject() {
  return byId(currentId);
}

function termsOf(subject) {
  return (subject && subject.terms) || {};
}

function currentTermData() {
  const s = currentSubject();
  return s ? (termsOf(s)[currentTerm] || null) : null;
}

function termKeyValid(key) {
  return TERMS.some((t) => t.key === key);
}

function termLabel(key) {
  const found = TERMS.find((t) => t.key === key);
  return found ? found.label : key;
}

function firstAvailableTerm(subject) {
  const found = TERMS.find((t) => Boolean(termsOf(subject)[t.key]));
  return found ? found.key : null;
}

function otherAvailableTerm(subject, excludeKey) {
  const found = TERMS.find((t) => t.key !== excludeKey && Boolean(termsOf(subject)[t.key]));
  return found ? found.key : null;
}

function subjectFormat(s) {
  const f = s && typeof s.format === 'string' ? s.format.trim() : '';
  return f || 'LEC';
}

function labsOf(tdata) {
  return tdata && Array.isArray(tdata.labLessons) ? tdata.labLessons : [];
}

function labTemplatesOf(lab) {
  return lab && typeof lab === 'object' && Array.isArray(lab.templates)
    ? lab.templates.filter((tpl) => tpl && typeof tpl === 'object' && typeof tpl.code === 'string' && tpl.code.trim() !== '')
    : [];
}

async function copyToClipboard(text) {
  const value = String(text == null ? '' : text);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (err) {
    /* fall back to execCommand below */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.left = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
    ta.select();
    ta.setSelectionRange(0, value.length);
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    document.body.removeChild(ta);
    return ok;
  } catch (err) {
    return false;
  }
}

function labStepsOf(lab) {
  return lab && typeof lab === 'object' && Array.isArray(lab.steps) ? lab.steps : [];
}

function labOffsets(labs) {
  const offsets = [];
  let acc = 0;
  (labs || []).forEach((lab) => {
    offsets.push(acc);
    acc += labStepsOf(lab).length;
  });
  offsets.push(acc);
  return offsets;
}

function doneGlobalSet(prog, totalSteps) {
  const set = new Set();
  if (prog && Array.isArray(prog.labSteps) && totalSteps > 0) {
    prog.labSteps.forEach((raw) => {
      const n = Number(raw);
      if (Number.isInteger(n) && n >= 0 && n < totalSteps) set.add(n);
    });
  }
  return set;
}

function labDoneCount(lab, offset, doneSet) {
  const steps = labStepsOf(lab);
  let count = 0;
  for (let i = 0; i < steps.length; i++) {
    if (doneSet.has(offset + i)) count++;
  }
  return count;
}

function labIsComplete(lab, offset, doneSet) {
  const steps = labStepsOf(lab);
  if (!steps.length) return false;
  for (let i = 0; i < steps.length; i++) {
    if (!doneSet.has(offset + i)) return false;
  }
  return true;
}

function defaultLabIndex(tdata, subjectId, termKey) {
  const labs = labsOf(tdata);
  if (!labs.length) return 0;
  const prog = readProgress(subjectId, termKey);
  const offsets = labOffsets(labs);
  const total = offsets[labs.length];
  const doneSet = doneGlobalSet(prog, total);
  for (let k = 0; k < labs.length; k++) {
    if (labStepsOf(labs[k]).length > 0 && !labIsComplete(labs[k], offsets[k], doneSet)) return k;
  }
  return 0;
}

function initLabContext(tdata, preferred) {
  labContextKey = String(currentId || '') + ':' + String(currentTerm || '');
  const labs = labsOf(tdata);
  if (validIndex(preferred) && preferred < labs.length) activeLabIndex = preferred;
  else activeLabIndex = defaultLabIndex(tdata, currentId, currentTerm);
}

function ensureLabContext(tdata) {
  const key = String(currentId || '') + ':' + String(currentTerm || '');
  if (labContextKey === key) return;
  labContextKey = key;
  activeLabIndex = defaultLabIndex(tdata, currentId, currentTerm);
}

function viewExists(tdata, view) {
  if (!tdata) return false;
  if (view === 'lab') return labsOf(tdata).length > 0;
  return view === 'lessons' || view === 'flashcards' || view === 'quiz';
}

function validIndex(n) {
  return Number.isInteger(n) && n >= 0;
}

function countValid(list, length) {
  const seen = new Set();
  if (Array.isArray(list) && length > 0) {
    list.forEach((raw) => {
      const n = Number(raw);
      if (Number.isInteger(n) && n >= 0 && n < length) seen.add(n);
    });
  }
  return seen.size;
}

/* ---------- Progress wrappers (defensive) ---------- */
function readProgress(subjectId, termKey) {
  const base = {
    lessons: [],
    flashKnown: [],
    quizBest: 0,
    quizAttempts: 0,
    quizTotal: 0,
    labSteps: [],
    last: 0,
    lastView: 'lessons'
  };
  if (!subjectId || !termKey) return base;
  const p = safe(() => getTermProgress(subjectId, termKey), null);
  if (!p || typeof p !== 'object') return base;
  return {
    lessons: Array.isArray(p.lessons) ? p.lessons : [],
    flashKnown: Array.isArray(p.flashKnown) ? p.flashKnown : [],
    quizBest: Number(p.quizBest) || 0,
    quizAttempts: Number(p.quizAttempts) || 0,
    quizTotal: Number(p.quizTotal) || 0,
    labSteps: Array.isArray(p.labSteps) ? p.labSteps : [],
    last: Number(p.last) || 0,
    lastView: typeof p.lastView === 'string' ? p.lastView : 'lessons'
  };
}

function summaryFor(subject) {
  const sm = safe(() => getSubjectSummary(subject), null);
  if (sm && typeof sm === 'object') {
    return { overallPct: clampPct(sm.overallPct) };
  }
  return { overallPct: 0 };
}

function markActivity(view) {
  if (!currentId) return;
  const v = view || currentView || 'lessons';
  safe(() => touchActivity(currentId, currentTerm, v), undefined);
}

function computeTermStats(tdata, prog) {
  const lessons = Array.isArray(tdata.lessons) ? tdata.lessons : [];
  const cards = Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
  const questions = Array.isArray(tdata.quiz) ? tdata.quiz : [];
  const labs = labsOf(tdata);
  const offsets = labOffsets(labs);
  const totalLabSteps = offsets[labs.length];
  const doneSet = doneGlobalSet(prog, totalLabSteps);

  const lessonDone = countValid(prog.lessons, lessons.length);
  const flashDone = countValid(prog.flashKnown, cards.length);
  const quizDone = prog.quizAttempts > 0 ? 1 : 0;
  const labDone = doneSet.size;

  const checkableLabs = labs.filter((lab) => labStepsOf(lab).length > 0);
  let completedLabs = 0;
  checkableLabs.forEach((lab) => {
    const k = labs.indexOf(lab);
    if (k >= 0 && labIsComplete(lab, offsets[k], doneSet)) completedLabs++;
  });

  const total = lessons.length + cards.length + 1 + totalLabSteps;
  const done = lessonDone + flashDone + quizDone + labDone;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return {
    lessons,
    cards,
    questions,
    labs,
    checkableLabs,
    totalLabSteps,
    lessonDone,
    flashDone,
    quizDone,
    labDone,
    completedLabs,
    pct: clampPct(pct),
    lessonsAllDone: lessons.length > 0 && lessonDone >= lessons.length,
    cardsAllKnown: cards.length > 0 && flashDone >= cards.length,
    quizAttempted: prog.quizAttempts > 0,
    labAllDone: checkableLabs.length > 0 && completedLabs >= checkableLabs.length
  };
}

/* ============================================================
   SUBJECT LIST
   ============================================================ */
function renderSubjectList() {
  if (!subjectListEl) return;
  if (subjectCountEl) subjectCountEl.textContent = String(SUBJECTS.length);

  subjectListEl.innerHTML = SUBJECTS.map((s) => {
    const summary = summaryFor(s);
    const pct = clampPct(summary.overallPct);
    const active = s.id === currentId && !searchActive;
    const hasPrelim = Boolean(termsOf(s).prelim);
    return (
      '<li>' +
        '<button class="subject-item' + (active ? ' active' : '') + '" type="button" data-id="' + esc(s.id) + '"' + (active ? ' aria-current="true"' : '') + '>' +
          '<div class="subject-name">' + esc(s.name) + (hasPrelim ? ' <span class="lab-badge">' + esc(subjectFormat(s)) + '</span>' : '') + '</div>' +
          '<div class="subject-cat">' + esc(s.track) + (s.code ? ' · ' + esc(s.code) : '') + '</div>' +
          '<span class="subject-pct">' + pct + '%</span>' +
          '<div class="subject-bar bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '</button>' +
      '</li>'
    );
  }).join('');

  subjectListEl.querySelectorAll('.subject-item').forEach((btn) => {
    btn.addEventListener('click', () => openSubject(btn.dataset.id, { scrollTop: true }));
  });
}

/* ============================================================
   NAVIGATION / STATE TRANSITIONS
   ============================================================ */
function resetTermState() {
  selectedLesson = 0;
  activeTopicIndex = 0;
  lessonCheck = freshCheck();
  activeLabIndex = 0;
  labContextKey = null;
  flashIndex = 0;
  flashFlipped = false;
  flashClueShown = false;
  quizIndex = 0;
  quizScore = 0;
  quizAnswers = [];
  quizAnswered = false;
  quizRecorded = false;
  focusLabStep = null;
}

function clearSearchState() {
  searchActive = false;
  searchQuery = '';
  if (searchInput) searchInput.value = '';
}

function defaultLessonIndex(tdata, subjectId, termKey) {
  const lessons = tdata && Array.isArray(tdata.lessons) ? tdata.lessons : [];
  if (!lessons.length) return 0;
  const prog = readProgress(subjectId, termKey);
  const done = new Set();
  prog.lessons.forEach((raw) => {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0 && n < lessons.length) done.add(n);
  });
  if (done.size >= lessons.length) return 0;
  for (let i = 0; i < lessons.length; i++) {
    if (!done.has(i)) return i;
  }
  return 0;
}

function openSubject(id, opts) {
  const options = opts || {};
  const s = byId(id);
  if (!s) return;

  currentId = id;

  let termKey = null;
  if (typeof options.term === 'string' && termKeyValid(options.term)) termKey = options.term;
  if (!termKey) termKey = firstAvailableTerm(s) || 'prelim';
  currentTerm = termKey;

  const tdata = termsOf(s)[currentTerm] || null;
  currentView = tdata && typeof options.view === 'string' && viewExists(tdata, options.view)
    ? options.view
    : 'lessons';

  resetTermState();

  if (tdata) {
    initLabContext(tdata, options.labIndex);
    const lessons = Array.isArray(tdata.lessons) ? tdata.lessons : [];
    if (validIndex(options.lessonIndex) && options.lessonIndex < lessons.length) {
      selectedLesson = options.lessonIndex;
    } else {
      selectedLesson = defaultLessonIndex(tdata, id, currentTerm);
    }
    const activeLesson = lessons[selectedLesson];
    const lessonTopics = activeLesson ? topicsOf(activeLesson) : [];
    if (validIndex(options.topicIndex) && options.topicIndex < lessonTopics.length) {
      activeTopicIndex = options.topicIndex;
    }
    const cards = Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
    if (validIndex(options.cardIndex) && options.cardIndex < cards.length) {
      flashIndex = options.cardIndex;
    }
  }

  clearSearchState();
  if (tdata) markActivity(currentView);
  if (options.focus !== false) pendingFocus = '.subject-item.active';
  renderSubjectList();
  renderDetail();

  if (options.scrollToLesson) {
    scrollToElement(detailPane ? detailPane.querySelector('.lesson-reader') : null);
  } else if (options.scrollToLab) {
    scrollToElement(detailPane ? detailPane.querySelector('.lab-reader') : null);
  } else if (options.scrollTop) {
    scrollAfterWorkspaceChange();
  }
}

function selectTerm(key) {
  const s = currentSubject();
  if (!s || !termKeyValid(key)) return;
  currentTerm = key;
  currentView = 'lessons';
  resetTermState();
  const tdata = termsOf(s)[key] || null;
  if (tdata) {
    selectedLesson = defaultLessonIndex(tdata, s.id, key);
    markActivity('lessons');
  }
  pendingFocus = '.term-tab.active';
  renderSubjectList();
  renderDetail();
}

function setView(view, opts) {
  const s = currentSubject();
  if (!s) return;
  const tdata = termsOf(s)[currentTerm] || null;
  if (!tdata) {
    currentView = 'lessons';
    renderDetail();
    return;
  }
  if (!viewExists(tdata, view)) return;
  const options = opts || {};
  if (currentView === view && !options.force) return;
  currentView = view;
  if (view === 'flashcards') {
    const cards = Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
    if (flashIndex < 0 || flashIndex >= cards.length) flashIndex = 0;
    flashClueShown = false;
  }
  markActivity(view);
  pendingFocus = '.path-step.active';
  renderDetail();
}

function goToLesson(index) {
  const tdata = currentTermData();
  if (!tdata) return;
  const lessons = Array.isArray(tdata.lessons) ? tdata.lessons : [];
  if (!validIndex(index) || index >= lessons.length) return;
  if (index === selectedLesson) return;
  selectedLesson = index;
  activeTopicIndex = 0;
  lessonCheck = freshCheck();
  markActivity('lessons');
  pendingFocus = '.lesson-tab.active';
  renderDetail();
}

function scrollToElement(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return;
  const top = el.getBoundingClientRect().top + window.scrollY - navScrollOffset();
  scrollPageTo(top);
}

function scrollAfterWorkspaceChange() {
  // Stacked (mobile) layout: the subject list sits above the detail pane,
  // so scrolling to 0 strands the user at the page top with the new subject
  // below the fold. Land on the detail top under the fixed nav instead
  // (clamped to 0 only when the detail top is already at/above the fold).
  // Desktop keeps the historic go-to-top behavior unchanged.
  if (isStackedWorkspace()) {
    scrollToElement(detailPane);
  } else {
    scrollPageTo(0);
  }
}

/* ============================================================
   DETAIL PANE
   ============================================================ */
function renderDetail() {
  if (!detailPane) return;
  activeFlashFlip = null;

  if (searchActive) {
    renderSearchResults();
    restorePendingFocus();
    return;
  }

  const s = currentSubject();
  if (!s) {
    detailPane.innerHTML =
      '<div class="detail-empty">' +
        '<div class="big">Select a subject to begin.</div>' +
        '<p>Choose a subject from the list to open its lessons, flashcards, quiz and laboratory lessons. You can also search using the box above.</p>' +
      '</div>';
    restorePendingFocus();
    return;
  }

  const terms = termsOf(s);
  if (!termKeyValid(currentTerm)) currentTerm = firstAvailableTerm(s) || 'prelim';
  const tdata = terms[currentTerm] || null;
  if (!viewExists(tdata, currentView)) currentView = 'lessons';
  if (tdata) ensureLabContext(tdata);

  const label = termLabel(currentTerm);

  let prog = null;
  let stats = null;
  if (tdata) {
    prog = readProgress(s.id, currentTerm);
    stats = computeTermStats(tdata, prog);
  }

  let statsPills = '<span class="stat-pill">' + esc(subjectFormat(s)) + '</span>';
  if (stats) {
    statsPills += '<span class="stat-pill">' + esc(pluralize(stats.lessons.length, 'lesson', 'lessons')) + '</span>';
    statsPills += '<span class="stat-pill">' + esc(pluralize(stats.cards.length, 'flashcard', 'flashcards')) + '</span>';
    statsPills += '<span class="stat-pill">' + esc(pluralize(stats.questions.length, 'quiz question', 'quiz questions')) + '</span>';
    if (stats.labs.length) {
      statsPills += '<span class="stat-pill">' + esc(pluralize(stats.labs.length, 'lab lesson', 'lab lessons')) + '</span>';
    }
  }

  const termTabsHtml = TERMS.map((t) => {
    const has = Boolean(terms[t.key]);
    const isActive = t.key === currentTerm;
    return (
      '<button class="term-tab' + (isActive ? ' active' : '') + '" id="termTab-' + esc(t.key) + '" data-term="' + esc(t.key) + '" type="button" role="tab" aria-selected="' + (isActive ? 'true' : 'false') + '" aria-controls="termPanel" tabindex="' + (isActive ? '0' : '-1') + '">' +
        '<span class="term-dot' + (has ? ' has' : '') + '" aria-hidden="true"></span>' + esc(t.label) +
      '</button>'
    );
  }).join('');

  const headHtml =
    '<div class="subject-head">' +
      '<p class="kicker">' + esc(s.track) + (s.code ? ' · ' + esc(s.code) : '') + '</p>' +
      '<h2>' + esc(s.name) + '</h2>' +
      '<p class="desc">' + esc(s.desc) + '</p>' +
      '<div class="subject-stats">' + statsPills + '</div>' +
      '<div class="term-tabs" role="tablist" aria-label="Term">' + termTabsHtml + '</div>' +
    '</div>';

  let panelHtml = '';

  if (tdata && stats) {
    const questions = stats.questions;

    const qTotal = prog.quizTotal || questions.length;
    const quizMeta = stats.quizAttempted
      ? 'Best score ' + prog.quizBest + '/' + qTotal
      : 'Not attempted';

    const stepDefs = [
      {
        view: 'lessons',
        title: 'Lessons',
        meta: stats.lessonDone + ' of ' + stats.lessons.length + ' complete',
        done: stats.lessonsAllDone
      },
      {
        view: 'flashcards',
        title: 'Flashcards',
        meta: 'known ' + stats.flashDone + ' of ' + stats.cards.length,
        done: stats.cardsAllKnown
      },
      {
        view: 'quiz',
        title: 'Quiz',
        meta: quizMeta,
        done: (prog.quizAttempts > 0 && qTotal > 0 && prog.quizBest >= Math.ceil(qTotal * 0.8))
      }
    ];
    if (stats.labs.length > 0) {
      stepDefs.push({
        view: 'lab',
        title: 'Laboratory Lessons',
        meta: stats.checkableLabs.length > 0
          ? stats.completedLabs + ' of ' + stats.checkableLabs.length + ' labs complete'
          : 'Templates',
        done: stats.labAllDone
      });
    }

    const pathHtml = stepDefs.map((step, i) => {
      const active = step.view === currentView;
      return (
        '<li>' +
          '<button class="path-step' + (active ? ' active' : '') + (step.done ? ' done' : '') + '" data-view="' + esc(step.view) + '" type="button"' + (active ? ' aria-current="step"' : '') + '>' +
            '<span class="path-num">' + pad2(i + 1) + '</span>' +
            '<span class="path-info">' +
              '<span class="path-title">' + esc(step.title) + '</span>' +
              '<span class="path-meta">' + esc(step.meta) + '</span>' +
            '</span>' +
            '<span class="path-state" aria-hidden="true">' + (step.done ? '✓' : '') + '</span>' +
          '</button>' +
        '</li>'
      );
    }).join('');

    panelHtml =
      '<div class="term-panel" id="termPanel" role="tabpanel" aria-labelledby="termTab-' + esc(currentTerm) + '">' +
        '<div class="term-progress">' +
          '<div class="term-progress-top"><span class="kicker">' + esc(label) + ' progress</span><strong>' + stats.pct + '%</strong></div>' +
          '<div class="bar" role="progressbar" aria-label="' + esc(label) + ' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + stats.pct + '"><i style="width:' + stats.pct + '%"></i></div>' +
        '</div>' +
        '<ol class="path" aria-label="Learning path">' + pathHtml + '</ol>' +
        '<div class="view-body" id="viewBody"></div>' +
      '</div>';
  } else {
    const altKey = otherAvailableTerm(s, currentTerm);
    panelHtml =
      '<div class="term-empty" id="termPanel" role="tabpanel" aria-labelledby="termTab-' + esc(currentTerm) + '">' +
        '<div class="big">No material yet.</div>' +
        '<p>' + esc(label) + ' for ' + esc(s.name) + ' has not been added yet.</p>' +
        (altKey
          ? '<button class="btn btn-ghost btn-small" id="goTerm" type="button" data-term="' + esc(altKey) + '">Open ' + esc(termLabel(altKey)) + ' →</button>'
          : '') +
      '</div>';
  }

  detailPane.innerHTML = headHtml + panelHtml;

  detailPane.querySelectorAll('.term-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectTerm(btn.dataset.term));
    btn.addEventListener('keydown', (e) => {
      const keys = TERMS.map((t) => t.key);
      const idx = keys.indexOf(btn.dataset.term);
      if (idx < 0) return;
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % keys.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + keys.length) % keys.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = keys.length - 1;
      if (nextIdx === null) return;
      e.preventDefault();
      const nextKey = keys[nextIdx];
      if (nextKey === currentTerm) {
        focusElement(detailPane.querySelector('.term-tab.active'));
      } else {
        selectTerm(nextKey);
      }
    });
  });

  const goTerm = detailPane.querySelector('#goTerm');
  if (goTerm) {
    goTerm.addEventListener('click', () => selectTerm(goTerm.dataset.term));
  }

  detailPane.querySelectorAll('.path-step').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  if (tdata) {
    const body = document.getElementById('viewBody');
    if (body) renderView(body, tdata);
  }
  restorePendingFocus();
}

function renderView(body, tdata) {
  if (currentView === 'lessons') renderLessons(body, tdata);
  else if (currentView === 'flashcards') renderFlashcards(body, tdata);
  else if (currentView === 'quiz') renderQuiz(body, tdata);
  else if (currentView === 'lab') renderLabs(body, tdata);
}

function emptyViewHtml(title, text) {
  return (
    '<div class="detail-empty">' +
      '<div class="big">' + esc(title) + '</div>' +
      '<p>' + esc(text) + '</p>' +
    '</div>'
  );
}

/* ============================================================
   VISUALIZATION RENDERER (7 types + fallbacks)
   ============================================================ */
const VIZ_TYPES = ['flow', 'layers', 'cards', 'compare', 'sort', 'order', 'trace'];
const VIZ_ART_DIR = 'assets/viz/';
const VIZ_FALLBACK_ART = VIZ_ART_DIR + 'fallback.svg';

function vizSafeType(type) {
  return String(type == null ? '' : type).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'unknown';
}

function vizArtFor(safeType) {
  return VIZ_TYPES.indexOf(safeType) >= 0 ? VIZ_ART_DIR + safeType + '.svg' : VIZ_FALLBACK_ART;
}

function vizTypeTitle(safeType) {
  if (!safeType || safeType === 'none' || safeType === 'unknown') return 'Interactive';
  return safeType.charAt(0).toUpperCase() + safeType.slice(1).replace(/[-_]+/g, ' ');
}

function vizShell(type, visual, defaults, bodyHtml) {
  const v = visual && typeof visual === 'object' ? visual : {};
  const d = defaults && typeof defaults === 'object' ? defaults : {};
  const safeType = vizSafeType(type);
  const rawTitle = typeof v.title === 'string' ? v.title.trim() : '';
  const rawHint = typeof v.hint === 'string' ? v.hint.trim() : '';
  const fallbackTitle = typeof d.title === 'string' ? d.title.trim() : '';
  const fallbackHint = typeof d.hint === 'string' ? d.hint.trim() : '';
  const title = rawTitle || fallbackTitle || vizTypeTitle(safeType);
  const hint = rawHint || fallbackHint;
  const art = vizArtFor(safeType);
  const onErrorAttr = art === VIZ_FALLBACK_ART ? '' : ' onerror="this.onerror=null;this.src=\'' + VIZ_FALLBACK_ART + '\'"';
  return (
    // Wrapper keeps only `.viz` + data-viz-type: type-named inner containers
    // (e.g. .viz-cards, .viz-compare) must not match the wrapper itself.
    '<div class="viz" data-viz-type="' + esc(safeType) + '">' +
      '<div class="viz-head">' +
        '<img class="viz-art" src="' + art + '" width="48" height="48" decoding="async" alt="" aria-hidden="true"' + onErrorAttr + '>' +
        '<span class="viz-title">' + esc(title) + '</span>' +
        (hint ? '<span class="viz-hint">' + esc(hint) + '</span>' : '') +
      '</div>' +
      '<div class="viz-body">' + bodyHtml + '</div>' +
    '</div>'
  );
}

function vizEmpty(message) {
  return '<p class="viz-empty">' + esc(message) + '</p>';
}

function deterministicShuffle(n, seedText) {
  const arr = Array.from({ length: n }, (_, i) => i);
  let seed = 2166136261 >>> 0;
  const txt = String(seedText == null ? '' : seedText);
  for (let i = 0; i < txt.length; i++) {
    seed ^= txt.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  seed = (seed + Math.imul(n, 2654435761)) >>> 0;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (n > 1 && arr.every((val, i) => val === i)) {
    const tmp = arr[0];
    arr[0] = arr[n - 1];
    arr[n - 1] = tmp;
  }
  return arr;
}

function renderVisual(container, visual) {
  if (!container) return;
  const v = visual && typeof visual === 'object' ? visual : null;
  if (!v) {
    container.innerHTML = vizShell(
      'none',
      {},
      { title: 'Interactive', hint: 'No interactive activity for this topic.' },
      ''
    );
    return;
  }
  const type = typeof v.type === 'string' ? v.type.trim().toLowerCase() : '';
  if (type === 'flow') renderVizFlow(container, v);
  else if (type === 'layers') renderVizLayers(container, v);
  else if (type === 'cards') renderVizCards(container, v);
  else if (type === 'compare') renderVizCompare(container, v);
  else if (type === 'sort') renderVizSort(container, v);
  else if (type === 'order') renderVizOrder(container, v);
  else if (type === 'trace') renderVizTrace(container, v);
  else {
    const label = typeof v.title === 'string' && v.title.trim() ? v.title.trim() : 'this topic';
    const safeType = vizSafeType(type);
    container.innerHTML = vizShell(
      safeType,
      v,
      { title: vizTypeTitle(safeType), hint: 'Interactive view unavailable.' },
      vizEmpty('The interactive view for "' + label + '" is not available yet.')
    );
  }
}

/* 1. flow ---------------------------------------------------- */
function renderVizFlow(container, v) {
  const defaults = { title: 'Process', hint: 'Click a step to inspect it.' };
  const steps = (Array.isArray(v.steps) ? v.steps : [])
    .filter((s) => s && typeof s === 'object')
    .map((s) => ({
      label: s.label != null ? String(s.label) : '',
      meta: s.meta != null && String(s.meta).trim() !== '' ? String(s.meta) : '',
      detail: s.detail != null ? String(s.detail) : ''
    }));

  if (!steps.length) {
    container.innerHTML = vizShell('flow', v, defaults, vizEmpty('No steps are available for this topic.'));
    return;
  }

  const bodyHtml =
    '<div class="viz-steps">' +
      steps.map((s, i) => (
        '<button class="viz-step' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" type="button" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
          '<span class="viz-step-num">' + pad2(i + 1) + '</span>' +
          '<span class="viz-step-label">' + esc(s.label) + '</span>' +
          (s.meta ? '<span class="viz-step-meta">' + esc(s.meta) + '</span>' : '') +
        '</button>'
      )).join('') +
    '</div>' +
    '<div class="viz-detail" aria-live="polite"><p>' + esc(steps[0].detail) + '</p></div>';

  container.innerHTML = vizShell('flow', v, defaults, bodyHtml);

  const detailP = container.querySelector('.viz-detail p');
  const stepBtns = Array.from(container.querySelectorAll('.viz-step'));
  const selectStep = (i, shouldFocus) => {
    if (!Number.isInteger(i) || !steps[i]) return;
    stepBtns.forEach((b, bi) => {
      const on = bi === i;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (detailP) detailP.textContent = steps[i].detail || '';
    if (shouldFocus && stepBtns[i]) focusElement(stepBtns[i]);
  };
  stepBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectStep(idx, false));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % stepBtns.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + stepBtns.length) % stepBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = stepBtns.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectStep(next, true);
    });
  });
}

/* 2. layers -------------------------------------------------- */
function renderVizLayers(container, v) {
  const defaults = { title: 'Layers', hint: 'Click a layer to inspect it.' };
  const layers = (Array.isArray(v.layers) ? v.layers : [])
    .filter((l) => l && typeof l === 'object')
    .map((l) => ({
      label: l.label != null ? String(l.label) : '',
      meta: l.meta != null && String(l.meta).trim() !== '' ? String(l.meta) : '',
      detail: l.detail != null ? String(l.detail) : ''
    }));

  if (!layers.length) {
    container.innerHTML = vizShell('layers', v, defaults, vizEmpty('No layers are available for this topic.'));
    return;
  }

  const bodyHtml =
    '<div class="viz-layers">' +
      layers.map((l, i) => (
        '<button class="viz-layer' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" type="button" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' +
          '<span class="viz-layer-label">' + esc(l.label) + '</span>' +
          (l.meta ? '<span class="viz-layer-meta">' + esc(l.meta) + '</span>' : '') +
        '</button>'
      )).join('') +
    '</div>' +
    '<div class="viz-detail" aria-live="polite"><p>' + esc(layers[0].detail) + '</p></div>';

  container.innerHTML = vizShell('layers', v, defaults, bodyHtml);

  const detailP = container.querySelector('.viz-detail p');
  const layerBtns = Array.from(container.querySelectorAll('.viz-layer'));
  const selectLayer = (i, shouldFocus) => {
    if (!Number.isInteger(i) || !layers[i]) return;
    layerBtns.forEach((b, bi) => {
      const on = bi === i;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (detailP) detailP.textContent = layers[i].detail || '';
    if (shouldFocus && layerBtns[i]) focusElement(layerBtns[i]);
  };
  layerBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectLayer(idx, false));
    btn.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % layerBtns.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + layerBtns.length) % layerBtns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = layerBtns.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectLayer(next, true);
    });
  });
}

/* 3. cards --------------------------------------------------- */
function renderVizCards(container, v) {
  const defaults = { title: 'Key terms', hint: 'Click a card to flip it.' };
  const cards = (Array.isArray(v.cards) ? v.cards : [])
    .filter((c) => c && typeof c === 'object')
    .map((c) => ({
      front: c.front != null ? String(c.front) : '',
      back: c.back != null ? String(c.back) : ''
    }));

  if (!cards.length) {
    container.innerHTML = vizShell('cards', v, defaults, vizEmpty('No cards are available for this topic.'));
    return;
  }

  const bodyHtml =
    '<div class="viz-cards">' +
      cards.map((c, i) => (
        '<button class="viz-card" data-i="' + i + '" type="button" aria-pressed="false">' +
          '<span class="viz-card-front">' + esc(c.front) + '</span>' +
          '<span class="viz-card-back" aria-hidden="true">' + esc(c.back) + '</span>' +
        '</button>'
      )).join('') +
    '</div>';

  container.innerHTML = vizShell('cards', v, defaults, bodyHtml);

  container.querySelectorAll('.viz-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const on = btn.classList.toggle('flipped');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const front = btn.querySelector('.viz-card-front');
      const back = btn.querySelector('.viz-card-back');
      if (front) {
        if (on) front.setAttribute('aria-hidden', 'true');
        else front.removeAttribute('aria-hidden');
      }
      if (back) {
        if (on) back.removeAttribute('aria-hidden');
        else back.setAttribute('aria-hidden', 'true');
      }
    });
  });
}

/* 4. compare ------------------------------------------------- */
function renderVizCompare(container, v) {
  const defaults = { title: 'Compare', hint: 'Click a side to focus it.' };
  const left = v.left && typeof v.left === 'object' ? v.left : null;
  const right = v.right && typeof v.right === 'object' ? v.right : null;
  const sides = [];
  if (left) sides.push({ key: 'left', data: left });
  if (right) sides.push({ key: 'right', data: right });

  if (!sides.length) {
    container.innerHTML = vizShell('compare', v, defaults, vizEmpty('Nothing to compare in this topic.'));
    return;
  }

  const sideHtml = (side, active) => {
    const d = side.data;
    const points = Array.isArray(d.points)
      ? d.points.filter((p) => p != null && String(p).trim() !== '')
      : [];
    const title = d.title != null && String(d.title).trim() !== ''
      ? String(d.title)
      : (side.key === 'left' ? 'Left' : 'Right');
    return (
      '<button class="viz-compare-side' + (active ? ' active' : '') + '" data-side="' + side.key + '" type="button" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<span class="vc-title">' + esc(title) + '</span>' +
        (d.tagline != null && String(d.tagline).trim() !== '' ? '<span class="vc-tagline">' + esc(d.tagline) + '</span>' : '') +
        '<ul class="vc-points">' + points.map((p) => '<li>' + esc(p) + '</li>').join('') + '</ul>' +
      '</button>'
    );
  };

  const note = v.note != null && String(v.note).trim() !== '' ? String(v.note) : '';
  const bodyHtml =
    '<div class="viz-compare">' +
      sides.map((side, i) => sideHtml(side, i === 0)).join('') +
    '</div>' +
    (note ? '<p class="viz-compare-note">' + esc(note) + '</p>' : '');

  container.innerHTML = vizShell('compare', v, defaults, bodyHtml);

  const sideBtns = Array.from(container.querySelectorAll('.viz-compare-side'));
  const selectSide = (idx, shouldFocus) => {
    if (!sideBtns[idx]) return;
    sideBtns.forEach((b, bi) => {
      const on = bi === idx;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (shouldFocus) focusElement(sideBtns[idx]);
  };
  sideBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectSide(idx, false));
    btn.addEventListener('keydown', (e) => {
      if (sideBtns.length < 2) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectSide((idx + 1) % sideBtns.length, true);
      }
    });
  });
}

/* 5. sort (classification game) ------------------------------ */
function renderVizSort(container, v) {
  const defaults = { title: 'Sort it', hint: 'Sort each item into the right bucket.' };
  const categories = (Array.isArray(v.categories) ? v.categories : [])
    .filter((c) => c != null && String(c).trim() !== '')
    .map((c) => String(c));

  const rawItems = (Array.isArray(v.items) ? v.items : [])
    .filter((it) => it && typeof it === 'object')
    .map((it) => ({
      text: it.text != null ? String(it.text) : '',
      category: Number(it.category),
      explain: it.explain != null ? String(it.explain) : ''
    }))
    .filter((it) => Number.isInteger(it.category) && it.category >= 0 && it.category < categories.length);

  if (categories.length < 2 || !rawItems.length) {
    container.innerHTML = vizShell('sort', v, defaults, vizEmpty('This sorting activity is not available.'));
    return;
  }

  const order = deterministicShuffle(
    rawItems.length,
    (v.title || '') + '|' + rawItems.map((it) => it.text).join('|')
  );
  const items = order.map((i) => rawItems[i]);

  const total = items.length;
  const bodyHtml =
    '<div class="viz-sort">' +
      '<div class="viz-game-progress"><span class="vg-prompt"><strong>' + esc(items[0].text) + '</strong></span><span class="vg-score">0 / ' + total + '</span></div>' +
      '<div class="viz-buckets">' +
        categories.map((c, i) => '<button class="viz-bucket" data-cat="' + i + '" type="button">' + esc(c) + '</button>').join('') +
      '</div>' +
      '<div class="viz-feedback" role="status" aria-live="polite" hidden></div>' +
      '<button class="viz-game-reset btn btn-ghost btn-small" type="button" hidden>Try again</button>' +
    '</div>';

  container.innerHTML = vizShell('sort', v, defaults, bodyHtml);

  let idx = 0;
  let done = false;

  const promptEl = container.querySelector('.vg-prompt');
  const scoreEl = container.querySelector('.vg-score');
  const fbEl = container.querySelector('.viz-feedback');
  const resetEl = container.querySelector('.viz-game-reset');
  const buckets = Array.from(container.querySelectorAll('.viz-bucket'));

  const setFeedback = (kind, text) => {
    if (!fbEl) return;
    fbEl.className = 'viz-feedback' + (kind ? ' ' + kind : '');
    fbEl.textContent = text;
    fbEl.hidden = false;
  };

  const paint = () => {
    if (scoreEl) scoreEl.textContent = idx + ' / ' + total;
    if (!promptEl) return;
    if (done) {
      promptEl.innerHTML = '<strong>All sorted!</strong>';
    } else {
      promptEl.innerHTML = '<strong>' + esc(items[idx].text) + '</strong>';
    }
  };

  const restart = () => {
    idx = 0;
    done = false;
    buckets.forEach((b) => { b.disabled = false; });
    if (fbEl) {
      fbEl.hidden = true;
      fbEl.textContent = '';
      fbEl.className = 'viz-feedback';
    }
    if (resetEl) resetEl.hidden = true;
    paint();
    if (buckets[0]) focusElement(buckets[0]);
  };

  buckets.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (done) return;
      const cat = Number(btn.dataset.cat);
      if (!Number.isInteger(cat)) return;
      const item = items[idx];
      if (!item) return;

      if (cat === item.category) {
        idx++;
        if (idx >= total) {
          done = true;
          buckets.forEach((b) => { b.disabled = true; });
          if (resetEl) resetEl.hidden = false;
          const finishMsg = item.explain
            ? 'Correct. ' + item.explain + ' All items sorted!'
            : 'Correct. All items sorted — great work!';
          setFeedback('correct', finishMsg);
          paint();
          if (resetEl) focusElement(resetEl);
        } else {
          setFeedback('correct', item.explain || 'Correct.');
          paint();
        }
      } else {
        const pickedLabel = categories[cat] ? '“' + categories[cat] + '” isn\u2019t the right bucket. ' : '';
        setFeedback('wrong', 'Not quite — ' + pickedLabel + 'Try another bucket.');
      }
    });
  });

  if (resetEl) resetEl.addEventListener('click', restart);
  paint();
}

/* 6. order (sequence game) ----------------------------------- */
function renderVizOrder(container, v) {
  const defaults = { title: 'Put in order', hint: 'Put the steps in order.' };
  const prompt = v.prompt != null && String(v.prompt).trim() !== '' ? String(v.prompt) : 'Put the steps in order.';
  const steps = (Array.isArray(v.steps) ? v.steps : [])
    .map((s) => {
      if (s == null) return '';
      if (typeof s === 'object') {
        if (s.label != null) return String(s.label);
        if (s.text != null) return String(s.text);
        return '';
      }
      return String(s);
    })
    .filter((s) => s.trim() !== '');

  if (steps.length < 2) {
    container.innerHTML = vizShell('order', v, defaults, vizEmpty('This ordering activity is not available.'));
    return;
  }

  const n = steps.length;
  const shuffled = deterministicShuffle(n, steps.join('|'));

  const bodyHtml =
    '<div class="viz-order">' +
      '<div class="viz-game-progress"><span class="vg-prompt">' + esc(prompt) + '</span><span class="vg-score">0 / ' + n + '</span></div>' +
      '<div class="viz-order-pool">' +
        shuffled.map((orig) => '<button class="viz-order-chip" data-orig="' + orig + '" type="button">' + esc(steps[orig]) + '</button>').join('') +
      '</div>' +
      '<div class="viz-order-slots">' +
        steps.map((_, i) => '<span class="viz-slot">' + (i + 1) + '</span>').join('') +
      '</div>' +
      '<div class="viz-feedback" role="status" aria-live="polite" hidden></div>' +
      '<button class="viz-game-reset btn btn-ghost btn-small" type="button" hidden>Try again</button>' +
    '</div>';

  container.innerHTML = vizShell('order', v, defaults, bodyHtml);

  let placed = 0;
  let done = false;

  const scoreEl = container.querySelector('.vg-score');
  const fbEl = container.querySelector('.viz-feedback');
  const resetEl = container.querySelector('.viz-game-reset');
  const chips = Array.from(container.querySelectorAll('.viz-order-chip'));
  const slots = Array.from(container.querySelectorAll('.viz-slot'));

  const clearProgress = () => {
    placed = 0;
    chips.forEach((c) => { c.disabled = false; });
    slots.forEach((s, i) => {
      s.classList.remove('filled');
      s.textContent = String(i + 1);
    });
    if (scoreEl) scoreEl.textContent = '0 / ' + n;
  };

  const hideFeedback = () => {
    if (!fbEl) return;
    fbEl.hidden = true;
    fbEl.textContent = '';
    fbEl.className = 'viz-feedback';
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (done || chip.disabled) return;
      const orig = Number(chip.dataset.orig);
      if (!Number.isInteger(orig) || orig < 0 || orig >= n) return;

      if (orig === placed) {
        chip.disabled = true;
        const slot = slots[placed];
        if (slot) {
          slot.classList.add('filled');
          slot.textContent = steps[orig];
        }
        placed++;
        if (scoreEl) scoreEl.textContent = placed + ' / ' + n;
        if (placed >= n) {
          done = true;
          if (fbEl) {
            fbEl.className = 'viz-feedback correct';
            fbEl.textContent = 'Correct order — well done!';
            fbEl.hidden = false;
          }
          if (resetEl) resetEl.hidden = false;
          if (resetEl) focusElement(resetEl);
        } else {
          hideFeedback();
          const nextChip = chips.find((c) => !c.disabled);
          if (nextChip) focusElement(nextChip);
        }
      } else {
        clearProgress();
        if (fbEl) {
          fbEl.className = 'viz-feedback wrong';
          fbEl.textContent = 'Not quite — try again from the start.';
          fbEl.hidden = false;
        }
      }
    });
  });

  if (resetEl) {
    resetEl.addEventListener('click', () => {
      done = false;
      clearProgress();
      hideFeedback();
      resetEl.hidden = true;
      if (chips[0]) focusElement(chips[0]);
    });
  }
}

/* 7. trace --------------------------------------------------- */
function renderVizTrace(container, v) {
  const caption = v.caption != null && String(v.caption).trim() !== '' ? String(v.caption) : '';
  const defaults = { title: caption || 'Trace', hint: 'Step through the execution one line at a time.' };

  const rows = (Array.isArray(v.rows) ? v.rows : [])
    .filter((r) => r && typeof r === 'object')
    .map((r) => ({
      line: r.line != null ? String(r.line) : '',
      values: r.values && typeof r.values === 'object' && !Array.isArray(r.values) ? r.values : {},
      note: r.note != null ? String(r.note) : ''
    }));

  if (!rows.length) {
    container.innerHTML = vizShell('trace', v, defaults, vizEmpty('No trace steps are available for this topic.'));
    return;
  }

  let columns = (Array.isArray(v.columns) ? v.columns : [])
    .filter((c) => c != null && String(c).trim() !== '')
    .map((c) => String(c));
  if (!columns.length) {
    const seen = new Set();
    rows.forEach((r) => {
      Object.keys(r.values).forEach((k) => {
        if (!seen.has(k)) {
          seen.add(k);
          columns.push(k);
        }
      });
    });
  }

  const bodyHtml =
    '<div class="viz-trace">' +
      '<div class="viz-trace-code">' +
        rows.map((r, i) => '<div class="viz-trace-line' + (i === 0 ? ' active' : '') + '" data-row="' + i + '">' + esc(r.line) + '</div>').join('') +
      '</div>' +
      '<div class="viz-trace-side">' +
        '<div class="viz-trace-values" aria-live="polite"></div>' +
        '<p class="viz-trace-note" aria-live="polite"></p>' +
        '<div class="viz-trace-controls">' +
          '<button class="btn btn-ghost btn-small viz-trace-prev" type="button">← Prev</button>' +
          '<span class="viz-trace-pos" aria-live="polite">Step 1 of ' + rows.length + '</span>' +
          '<button class="btn btn-primary btn-small viz-trace-next" type="button">Next →</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  container.innerHTML = vizShell('trace', v, defaults, bodyHtml);

  const lines = Array.from(container.querySelectorAll('.viz-trace-line'));
  const valuesEl = container.querySelector('.viz-trace-values');
  const noteEl = container.querySelector('.viz-trace-note');
  const posEl = container.querySelector('.viz-trace-pos');
  const prevBtn = container.querySelector('.viz-trace-prev');
  const nextBtn = container.querySelector('.viz-trace-next');

  let cur = 0;

  const paint = () => {
    lines.forEach((ln, i) => {
      const isActive = i === cur;
      ln.classList.toggle('active', isActive);
      ln.classList.toggle('done', i < cur);
      if (isActive) ln.setAttribute('aria-current', 'step');
      else ln.removeAttribute('aria-current');
    });
    const row = rows[cur] || { values: {}, note: '' };
    const vals = row.values || {};
    const hasValues = vals && typeof vals === 'object' && Object.keys(vals).length > 0;

    if (valuesEl) {
      if (!hasValues) {
        valuesEl.innerHTML = '';
        valuesEl.hidden = true;
      } else {
        const shown = columns
          .filter((k) => Object.prototype.hasOwnProperty.call(vals, k))
          .map((k) => '<span class="vt-var"><b>' + esc(k) + '</b> = ' + esc(vals[k]) + '</span>')
          .join('');
        valuesEl.innerHTML = shown;
        valuesEl.hidden = shown === '';
      }
    }

    if (noteEl) {
      noteEl.textContent = row.note || '';
      noteEl.hidden = !row.note;
    }
    if (posEl) posEl.textContent = 'Step ' + (cur + 1) + ' of ' + rows.length;
    if (prevBtn) prevBtn.disabled = cur <= 0;
    if (nextBtn) nextBtn.disabled = cur >= rows.length - 1;
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (cur > 0) {
        cur--;
        paint();
        if (prevBtn.disabled && nextBtn && !nextBtn.disabled) focusElement(nextBtn);
        else focusElement(prevBtn);
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (cur < rows.length - 1) {
        cur++;
        paint();
        if (nextBtn.disabled && prevBtn && !prevBtn.disabled) focusElement(prevBtn);
        else focusElement(nextBtn);
      }
    });
  }

  paint();
}

/* ============================================================
   LESSONS VIEW (topic stepper)
   ============================================================ */
function topicsOf(lesson) {
  const l = lesson && typeof lesson === 'object' ? lesson : {};
  if (Array.isArray(l.topics) && l.topics.length) {
    return l.topics.map((t, i) => {
      if (t && typeof t === 'object') return t;
      return { title: 'Topic ' + (i + 1), body: [String(t == null ? '' : t)], visual: null };
    });
  }
  // Defensive fallback: legacy lesson without topics -> one pseudo-topic.
  const body = Array.isArray(l.body) ? l.body : (typeof l.body === 'string' ? [l.body] : []);
  return [{
    title: l.title || 'Lesson',
    body,
    code: l.code,
    visual: null
  }];
}

function topicTitleOf(topic, index) {
  const t = topic && typeof topic === 'object' ? topic : {};
  return t.title != null && String(t.title).trim() !== '' ? String(t.title) : 'Topic ' + (index + 1);
}

/* Deterministic per-question option shuffle (kills answer-position bias in quiz/quick-check data). */
function shuffledIndices(count, seedText) {
  const idx = Array.from({ length: count }, (_, i) => i);
  let h = 2166136261;
  const s = String(seedText || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let seed = (h >>> 0) || 1;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    seed >>>= 0;
    return seed / 4294967296;
  };
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = idx[i];
    idx[i] = idx[j];
    idx[j] = t;
  }
  return idx;
}

function scrollFeedbackIntoView(node) {
  if (!node || typeof node.scrollIntoView !== 'function') return;
  try {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  } catch (err) {
    try { node.scrollIntoView(); } catch (e) { /* best-effort */ }
  }
}

const PLAYGROUND_LANG = { mobile: 'dart', python: 'python', java: 'java', cpp: 'cpp' };

function playgroundHref(codeText) {
  const lang = PLAYGROUND_LANG[currentId];
  const text = codeText == null ? '' : String(codeText);
  if (!lang || text.trim() === '' || text.length > 20000) return null;
  return 'programming.html?lang=' + encodeURIComponent(lang) + '&code=' + encodeURIComponent(text);
}

function topicBodyHtml(topic) {
  const t = topic && typeof topic === 'object' ? topic : {};
  const rawBody = Array.isArray(t.body) ? t.body : (typeof t.body === 'string' ? [t.body] : []);
  const paras = rawBody.filter((p) => p != null && String(p).trim() !== '');
  let html = paras.map((p) => '<p>' + esc(p) + '</p>').join('');

  const code = t.code;
  if (code && typeof code === 'object') {
    const codeText = code.code != null ? String(code.code) : '';
    if (codeText !== '' || (code.caption != null && String(code.caption).trim() !== '')) {
      const pgHref = playgroundHref(codeText);
      html +=
        '<div class="code-block">' +
          '<div class="code-cap"><span>' + esc(code.caption || 'Code') + '</span>' +
          '<button class="btn btn-ghost btn-small code-copy" type="button">Copy code</button>' +
          (pgHref ? '<a class="btn btn-ghost btn-small code-open" href="' + esc(pgHref) + '">Open in Programming</a>' : '') +
          '</div>' +
          '<pre><code>' + esc(codeText) + '</code></pre>' +
        '</div>';
    }
  } else if (typeof code === 'string' && code.trim() !== '') {
    const pgHref2 = playgroundHref(code);
    html += '<div class="code-block"><div class="code-cap"><span>Code</span><button class="btn btn-ghost btn-small code-copy" type="button">Copy code</button>' +
      (pgHref2 ? '<a class="btn btn-ghost btn-small code-open" href="' + esc(pgHref2) + '">Open in Programming</a>' : '') +
      '</div><pre><code>' + esc(code) + '</code></pre></div>';
  }

  if (!html) html = '<p>No notes for this topic.</p>';
  return html;
}

function renderLessons(body, tdata) {
  const lessons = Array.isArray(tdata.lessons) ? tdata.lessons : [];
  if (!lessons.length) {
    body.innerHTML = emptyViewHtml('No lessons yet.', 'Lessons for this term have not been added.');
    return;
  }

  if (!validIndex(selectedLesson) || selectedLesson >= lessons.length) selectedLesson = 0;

  const lesson = lessons[selectedLesson] && typeof lessons[selectedLesson] === 'object' ? lessons[selectedLesson] : {};
  const topics = topicsOf(lesson);
  if (!validIndex(activeTopicIndex) || activeTopicIndex >= topics.length) activeTopicIndex = 0;

  const prog = readProgress(currentId, currentTerm);
  const doneSet = new Set();
  prog.lessons.forEach((raw) => {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0 && n < lessons.length) doneSet.add(n);
  });

  const navHtml = lessons.map((item, i) => {
    const l = item && typeof item === 'object' ? item : {};
    const done = doneSet.has(i);
    const active = i === selectedLesson;
    return (
      '<li>' +
        '<button class="lesson-tab' + (active ? ' active' : '') + (done ? ' done' : '') + '" data-i="' + i + '" type="button"' + (active ? ' aria-current="true"' : '') + '>' +
          '<span class="lt-num">' + pad2(i + 1) + '</span>' +
          '<span class="lt-title">' + esc(l.title) + '</span>' +
          (done ? '<span class="lt-mark" aria-hidden="true">✓</span>' : '') +
        '</button>' +
      '</li>'
    );
  }).join('');

  const minsText = lesson.mins != null && lesson.mins !== '' ? ' · ' + esc(lesson.mins) + ' min' : '';
  const kickerText = 'Lesson ' + (selectedLesson + 1) + ' of ' + lessons.length + minsText;

  const objectives = Array.isArray(lesson.objectives)
    ? lesson.objectives.filter((o) => o != null && String(o).trim() !== '')
    : [];
  const objectivesHtml = objectives.length
    ? '<div class="reader-objectives"><h4>Objectives</h4><ul>' + objectives.map((o) => '<li>' + esc(o) + '</li>').join('') + '</ul></div>'
    : '';

  const topicTabsHtml =
    '<div class="topic-tabs" role="tablist" aria-label="Lesson topics">' +
      topics.map((t, i) => {
        const active = i === activeTopicIndex;
        const done = i < activeTopicIndex;
        return (
          '<button class="topic-tab' + (active ? ' active' : '') + (done ? ' done' : '') + '" data-t="' + i + '" id="topicTab-' + i + '" type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" aria-controls="topicPanel" tabindex="' + (active ? '0' : '-1') + '">' +
            '<span class="tt-num">' + pad2(i + 1) + '</span>' +
            '<span class="tt-title">' + esc(topicTitleOf(t, i)) + '</span>' +
          '</button>'
        );
      }).join('') +
    '</div>';

  const keyPoints = Array.isArray(lesson.keyPoints)
    ? lesson.keyPoints.filter((k) => k != null && String(k).trim() !== '')
    : [];
  const keyPointsHtml = keyPoints.length
    ? '<div class="keypoints"><h4>Key takeaways</h4><ul>' + keyPoints.map((k) => '<li>' + esc(k) + '</li>').join('') + '</ul></div>'
    : '';

  let checkHtml = '';
  const check = lesson.check;
  const checkOptions = check && Array.isArray(check.options) ? check.options : [];
  const checkAnswer = check && Number.isInteger(check.answer) ? check.answer : -1;
  const checkValid = Boolean(check && typeof check === 'object' && check.question && checkOptions.length && checkAnswer >= 0 && checkAnswer < checkOptions.length);
  if (checkValid) {
    const answered = lessonCheck.answered;
    const picked = lessonCheck.picked;
    const correct = lessonCheck.correct;
    const checkOrder = shuffledIndices(checkOptions.length, currentId + '|' + currentTerm + '|' + selectedLesson + '|' + check.question);
    const optsHtml = checkOrder.map((origIdx) => {
      const i = origIdx;
      const opt = checkOptions[i];
      let cls = 'check-opt';
      if (answered) {
        if (i === checkAnswer) cls += ' correct';
        else if (i === picked && !correct) cls += ' wrong';
      }
      return '<button class="' + cls + '" data-i="' + i + '" type="button"' + (answered ? ' disabled' : '') + '>' + esc(opt) + '</button>';
    }).join('');
    const verdict = correct ? 'Correct.' : 'Not quite.';
    const feedbackText = check.explain ? verdict + ' ' + String(check.explain) : verdict;
    checkHtml =
      '<div class="inline-check">' +
        '<h4>Quick check</h4>' +
        '<p class="check-q">' + esc(check.question) + '</p>' +
        '<div class="check-opts">' + optsHtml + '</div>' +
        '<div class="check-feedback' + (answered ? (correct ? ' ok' : ' no') : '') + '" role="status" aria-live="polite" tabindex="-1"' + (answered ? '' : ' hidden') + '>' + (answered ? esc(feedbackText) : '') + '</div>' +
      '</div>';
  }

  const done = doneSet.has(selectedLesson);
  const hasNext = selectedLesson < lessons.length - 1;
  let primaryLabel;
  const checkSkipped = checkValid && !lessonCheck.answered;
  if (!done) primaryLabel = checkSkipped ? 'Mark complete (check skipped) &amp; continue' : 'Mark complete &amp; continue';
  else if (hasNext) primaryLabel = 'Next lesson →';
  else primaryLabel = 'Start flashcards →';

  const finishHidden = activeTopicIndex !== topics.length - 1;

  body.innerHTML =
    '<div class="lessons-view">' +
      '<ol class="lesson-nav" aria-label="Lessons">' + navHtml + '</ol>' +
      '<article class="lesson-reader">' +
        '<p class="reader-kicker">' + kickerText + '</p>' +
        '<h3 class="reader-title">' + esc(lesson.title) + '</h3>' +
        objectivesHtml +
        topicTabsHtml +
        '<section class="topic-panel" id="topicPanel" role="tabpanel" aria-labelledby="topicTab-' + activeTopicIndex + '"></section>' +
        '<div class="lesson-finish" id="lessonFinish"' + (finishHidden ? ' hidden' : '') + '>' +
          keyPointsHtml +
          checkHtml +
          '<div class="reader-actions">' +
            '<button class="btn btn-ghost btn-small" id="lessonPrev" type="button"' + (selectedLesson === 0 ? ' disabled' : '') + '>← Previous</button>' +
            '<button class="btn btn-primary" id="lessonPrimary" type="button">' + primaryLabel + '</button>' +
          '</div>' +
        '</div>' +
      '</article>' +
    '</div>';

  const reader = body.querySelector('.lesson-reader');
  const panel = reader ? reader.querySelector('#topicPanel') : null;
  const finishEl = reader ? reader.querySelector('#lessonFinish') : null;

  const paintTopic = (focusId) => {
    if (!reader || !panel) return;
    if (!validIndex(activeTopicIndex) || activeTopicIndex >= topics.length) activeTopicIndex = 0;
    const idx = activeTopicIndex;
    const topic = topics[idx] || {};
    const isFirst = idx === 0;
    const isLast = idx === topics.length - 1;

    reader.querySelectorAll('.topic-tab').forEach((tab) => {
      const i = Number(tab.dataset.t);
      const on = i === idx;
      tab.classList.toggle('active', on);
      tab.classList.toggle('done', i < idx && !on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.setAttribute('tabindex', on ? '0' : '-1');
    });

    panel.setAttribute('aria-labelledby', 'topicTab-' + idx);
    panel.innerHTML =
      '<p class="topic-kicker">Topic ' + (idx + 1) + ' of ' + topics.length + '</p>' +
      '<h4 class="topic-title">' + esc(topicTitleOf(topic, idx)) + '</h4>' +
      '<div class="topic-body">' + topicBodyHtml(topic) + '</div>' +
      '<div class="topic-visual" id="topicVisual"></div>' +
      '<div class="topic-nav">' +
        '<button class="btn btn-ghost btn-small" id="topicPrev" type="button"' + (isFirst ? ' disabled' : '') + '>← Previous topic</button>' +
        '<span class="topic-count">Topic ' + (idx + 1) + ' of ' + topics.length + '</span>' +
        '<button class="btn btn-primary btn-small" id="topicNext" type="button"' + (isLast ? ' disabled' : '') + '>Next topic →</button>' +
      '</div>';

    renderVisual(panel.querySelector('#topicVisual'), topic && typeof topic === 'object' ? topic.visual : null);

    panel.querySelectorAll('.code-copy').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const block = btn.closest('.code-block');
        const codeEl = block ? block.querySelector('pre code') : null;
        if (!codeEl) return;
        const ok = await copyToClipboard(codeEl.textContent || '');
        if (!ok) {
          try {
            const range = document.createRange();
            range.selectNodeContents(codeEl);
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
          } catch (err) { /* selection is a best-effort fallback */ }
        }
        btn.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
        btn.classList.toggle('copied', ok);
        if (btn._codeCopyTimer) clearTimeout(btn._codeCopyTimer);
        btn._codeCopyTimer = setTimeout(() => {
          if (btn.isConnected) {
            btn.textContent = 'Copy code';
            btn.classList.remove('copied');
          }
        }, 1600);
        if (btn.isConnected) focusElement(btn);
      });
    });

    const prevTopic = panel.querySelector('#topicPrev');
    if (prevTopic) {
      prevTopic.addEventListener('click', () => {
        if (activeTopicIndex > 0) {
          activeTopicIndex--;
          paintTopic('prev');
        }
      });
    }
    const nextTopic = panel.querySelector('#topicNext');
    if (nextTopic) {
      nextTopic.addEventListener('click', () => {
        if (activeTopicIndex < topics.length - 1) {
          activeTopicIndex++;
          paintTopic('next');
        }
      });
    }

    if (finishEl) finishEl.hidden = !isLast;

    if (focusId === 'next' || focusId === 'prev') {
      const target = panel.querySelector(focusId === 'next' ? '#topicNext' : '#topicPrev');
      const activeTab = reader.querySelector('.topic-tab.active');
      const focusEl = target && !target.disabled ? target : activeTab;
      focusElement(focusEl);
    }
  };

  paintTopic();

  /* Listeners: lesson nav + topic tabs */
  body.querySelectorAll('.lesson-tab').forEach((btn) => {
    btn.addEventListener('click', () => goToLesson(Number(btn.dataset.i)));
  });
  reader.querySelectorAll('.topic-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const i = Number(tab.dataset.t);
      if (!Number.isInteger(i) || i < 0 || i >= topics.length || i === activeTopicIndex) return;
      activeTopicIndex = i;
      paintTopic();
      focusElement(reader.querySelector('.topic-tab.active'));
    });
    tab.addEventListener('keydown', (e) => {
      const cur = Number(tab.dataset.t);
      if (!Number.isInteger(cur) || cur < 0 || cur >= topics.length) return;
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (cur + 1) % topics.length;
      else if (e.key === 'ArrowLeft') nextIdx = (cur - 1 + topics.length) % topics.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = topics.length - 1;
      if (nextIdx === null) return;
      e.preventDefault();
      if (nextIdx === activeTopicIndex) {
        focusElement(reader.querySelector('.topic-tab.active'));
        return;
      }
      activeTopicIndex = nextIdx;
      paintTopic();
      focusElement(reader.querySelector('.topic-tab.active'));
    });
  });

  const prevBtn = document.getElementById('lessonPrev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (selectedLesson > 0) goToLesson(selectedLesson - 1);
    });
  }

  const primaryBtn = document.getElementById('lessonPrimary');
  if (primaryBtn) {
    primaryBtn.addEventListener('click', () => {
      const t = currentTermData();
      if (!t) return;
      const list = Array.isArray(t.lessons) ? t.lessons : [];
      if (!list.length) return;
      const idx = selectedLesson;
      const p = readProgress(currentId, currentTerm);
      const isDone = p.lessons.map(Number).includes(idx);

      if (!isDone) {
        safe(() => setLessonDone(currentId, currentTerm, idx, true), undefined);
        renderSubjectList();
        if (idx < list.length - 1) {
          selectedLesson = idx + 1;
          activeTopicIndex = 0;
          lessonCheck = freshCheck();
          markActivity('lessons');
          pendingFocus = '.lesson-tab.active';
          renderDetail();
        } else {
          currentView = 'flashcards';
          activeTopicIndex = 0;
          lessonCheck = freshCheck();
          flashFlipped = false;
          flashClueShown = false;
          if (flashIndex < 0 || flashIndex >= (Array.isArray(t.flashcards) ? t.flashcards.length : 0)) flashIndex = 0;
          markActivity('flashcards');
          pendingFocus = ['#flashcard', '.deck-complete #flashRestart', '.path-step.active'];
          renderDetail();
        }
      } else if (idx < list.length - 1) {
        goToLesson(idx + 1);
      } else {
        setView('flashcards', { force: true });
      }
    });
  }

  /* Quick check */
  if (checkValid) {
    body.querySelectorAll('.check-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (lessonCheck.answered) return;
        const picked = Number(btn.dataset.i);
        const correct = picked === checkAnswer;
        lessonCheck = { answered: true, picked, correct };

        const wrap = btn.closest('.inline-check');
        if (!wrap) return;
        wrap.querySelectorAll('.check-opt').forEach((b) => {
          b.disabled = true;
          const i = Number(b.dataset.i);
          if (i === checkAnswer) b.classList.add('correct');
          else if (i === picked && !correct) b.classList.add('wrong');
        });
        const feedback = wrap.querySelector('.check-feedback');
        if (feedback) {
          feedback.hidden = false;
          feedback.classList.add(correct ? 'ok' : 'no');
          feedback.textContent = (correct ? 'Correct.' : 'Not quite.') + (check.explain ? ' ' + String(check.explain) : '');
          scrollFeedbackIntoView(feedback);
          focusElement(feedback);
        }
        if (primaryBtn && !done) {
          primaryBtn.textContent = 'Mark complete & continue';
        }
      });
    });
  }
}

/* ============================================================
   FLASHCARDS VIEW
   ============================================================ */
function renderFlashcards(body, tdata) {
  const cards = Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
  if (!cards.length) {
    body.innerHTML = emptyViewHtml('No flashcards yet.', 'Flashcards for this term have not been added.');
    return;
  }

  if (flashIndex < 0 || flashIndex >= cards.length) flashIndex = 0;

  const prog = readProgress(currentId, currentTerm);
  const knownSet = new Set();
  prog.flashKnown.forEach((raw) => {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0 && n < cards.length) knownSet.add(n);
  });
  const knownCount = knownSet.size;
  const pct = cards.length ? Math.round((knownCount / cards.length) * 100) : 0;
  const allKnown = knownCount >= cards.length;

  const progressHtml =
    '<div class="flash-progress">' +
      '<span class="lbl">Known ' + knownCount + ' of ' + cards.length + '</span>' +
      '<div class="bar" role="progressbar" aria-label="Flashcards known" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
    '</div>';

  if (allKnown) {
    body.innerHTML =
      '<div class="flash-wrap">' +
        progressHtml +
        '<div class="deck-complete">' +
          '<p class="kicker">Flashcards</p>' +
          '<h3>Deck complete.</h3>' +
          '<p>You marked all ' + cards.length + ' card' + (cards.length === 1 ? '' : 's') + ' as known. Keep the streak going with a quick quiz.</p>' +
          '<div class="flow-footer">' +
            '<button class="btn btn-ghost" id="flashRestart" type="button">Review again</button>' +
            '<button class="btn btn-accent" id="toQuiz" type="button">Continue to quiz →</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const restart = document.getElementById('flashRestart');
    if (restart) {
      restart.addEventListener('click', () => resetFlashDeck(cards.length));
    }
    const toQuiz = document.getElementById('toQuiz');
    if (toQuiz) toQuiz.addEventListener('click', () => setView('quiz'));
    return;
  }

  const card = cards[flashIndex] || {};
  const clueRaw = typeof card.clue === 'string' && card.clue.trim() ? card.clue : (typeof card.hint === 'string' ? card.hint : '');
  const hintText = clueRaw.trim();

  body.innerHTML =
    '<div class="flash-wrap">' +
      progressHtml +
      '<div class="flash-status">' +
        '<span class="pos">Card ' + (flashIndex + 1) + ' of ' + cards.length + '</span>' +
        '<button class="reset" id="flashReset" type="button">Reset deck</button>' +
      '</div>' +
      '<div class="flashcard' + (flashFlipped ? ' flipped' : '') + '" id="flashcard" role="group" aria-label="Flashcard" tabindex="0">' +
        '<div class="flashcard-inner">' +
          '<div class="card-face card-front"' + (flashFlipped ? ' aria-hidden="true"' : '') + '>' +
            '<span class="face-label">Question</span>' +
            '<span class="face-text">' + esc(card.front) + '</span>' +
          '</div>' +
          '<div class="card-face card-back"' + (flashFlipped ? '' : ' aria-hidden="true"') + '>' +
            '<span class="face-label">Answer</span>' +
            '<span class="face-text">' + esc(card.back) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (hintText ?
        '<div class="flash-clue"' + (flashFlipped ? ' hidden' : '') + ' id="flashClueWrap">' +
          '<button class="btn btn-ghost btn-small flash-clue-btn" id="flashClueBtn" type="button" aria-expanded="' + (flashClueShown && !flashFlipped ? 'true' : 'false') + '" aria-controls="flashClue">' + (flashClueShown && !flashFlipped ? 'Hide clue' : 'Show clue') + '</button>' +
          '<p class="flash-clue-text" id="flashClue"' + (flashClueShown && !flashFlipped ? '' : ' hidden') + '>' + esc(hintText) + '</p>' +
          '<span class="flash-clue-live" id="flashClueLive" role="status" aria-live="polite"></span>' +
        '</div>' : '') +
      '<p class="flash-hint">Click the card or press Space / Enter to flip · ← / → to navigate.</p>' +
      '<div class="flash-assess" id="flashAssess"' + (flashFlipped ? '' : ' hidden') + '>' +
        '<button class="btn btn-ghost btn-small" id="flashReview" type="button">Needs review</button>' +
        '<button class="btn btn-accent btn-small" id="flashKnown" type="button">Got it</button>' +
      '</div>' +
      '<div class="flash-nav">' +
        '<button class="btn btn-ghost btn-small" id="flashPrev" type="button"' + (flashIndex === 0 ? ' disabled' : '') + '>← Prev</button>' +
        '<button class="btn btn-primary btn-small" id="flashFlip" type="button" aria-expanded="' + (flashFlipped ? 'true' : 'false') + '" aria-controls="flashcard">Flip card</button>' +
        '<button class="btn btn-ghost btn-small" id="flashNext" type="button"' + (flashIndex === cards.length - 1 ? ' disabled' : '') + '>Next →</button>' +
      '</div>' +
      '<div class="flow-footer">' +
        '<span class="note">Mark cards you know to finish the deck.</span>' +
        '<button class="btn btn-accent" id="toQuiz" type="button">Continue to quiz →</button>' +
      '</div>' +
    '</div>';

  const cardEl = document.getElementById('flashcard');
  const assessEl = document.getElementById('flashAssess');
  const flipBtn = document.getElementById('flashFlip');
  const clueWrap = document.getElementById('flashClueWrap');
  const clueBtn = document.getElementById('flashClueBtn');
  const clueEl = document.getElementById('flashClue');
  const clueLive = document.getElementById('flashClueLive');

  const setClueShown = (shown, announce) => {
    flashClueShown = shown;
    if (clueEl) clueEl.hidden = !shown;
    if (clueBtn) {
      clueBtn.setAttribute('aria-expanded', shown ? 'true' : 'false');
      clueBtn.textContent = shown ? 'Hide clue' : 'Show clue';
    }
    if (announce && clueLive) clueLive.textContent = shown ? 'Clue shown.' : 'Clue hidden.';
  };

  if (clueBtn) {
    clueBtn.addEventListener('click', () => {
      setClueShown(!flashClueShown, true);
      focusElement(clueBtn);
    });
  }
  const frontFace = cardEl ? cardEl.querySelector('.card-front') : null;
  const backFace = cardEl ? cardEl.querySelector('.card-back') : null;

  const flip = () => {
    flashFlipped = !flashFlipped;
    if (cardEl) cardEl.classList.toggle('flipped', flashFlipped);
    if (frontFace) {
      if (flashFlipped) frontFace.setAttribute('aria-hidden', 'true');
      else frontFace.removeAttribute('aria-hidden');
    }
    if (backFace) {
      if (flashFlipped) backFace.removeAttribute('aria-hidden');
      else backFace.setAttribute('aria-hidden', 'true');
    }
    if (flipBtn) flipBtn.setAttribute('aria-expanded', flashFlipped ? 'true' : 'false');
    if (assessEl) assessEl.hidden = !flashFlipped;
    /* Flipping always re-hides the clue (front-only aid). */
    if (clueWrap) clueWrap.hidden = flashFlipped;
    setClueShown(false, false);
  };

  activeFlashFlip = flip;

  if (cardEl) {
    cardEl.addEventListener('click', flip);
  }

  if (flipBtn) flipBtn.addEventListener('click', flip);

  const prevBtn = document.getElementById('flashPrev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (flashIndex > 0) {
        flashIndex--;
        flashFlipped = false;
        flashClueShown = false;
        pendingFocus = '#flashcard';
        renderDetail();
      }
    });
  }

  const nextBtn = document.getElementById('flashNext');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (flashIndex < cards.length - 1) {
        flashIndex++;
        flashFlipped = false;
        flashClueShown = false;
        pendingFocus = '#flashcard';
        renderDetail();
      }
    });
  }

  const resetBtn = document.getElementById('flashReset');
  if (resetBtn) resetBtn.addEventListener('click', () => resetFlashDeck(cards.length));

  const knownBtn = document.getElementById('flashKnown');
  if (knownBtn) {
    knownBtn.addEventListener('click', () => {
      const idx = flashIndex;
      safe(() => setFlashKnown(currentId, currentTerm, idx, true), undefined);
      renderSubjectList();

      const p = readProgress(currentId, currentTerm);
      const known = new Set();
      p.flashKnown.forEach((raw) => {
        const n = Number(raw);
        if (Number.isInteger(n) && n >= 0 && n < cards.length) known.add(n);
      });

      let next = -1;
      for (let step = 1; step <= cards.length; step++) {
        const j = (idx + step) % cards.length;
        if (!known.has(j)) {
          next = j;
          break;
        }
      }
      if (next !== -1) flashIndex = next;
      flashFlipped = false;
      flashClueShown = false;
      pendingFocus = ['#flashcard', '.deck-complete #flashRestart', '.path-step.active'];
      renderDetail();
    });
  }

  const reviewBtn = document.getElementById('flashReview');
  if (reviewBtn) {
    reviewBtn.addEventListener('click', () => {
      const idx = flashIndex;
      safe(() => setFlashKnown(currentId, currentTerm, idx, false), undefined);
      renderSubjectList();
      flashIndex = (idx + 1) % cards.length;
      flashFlipped = false;
      flashClueShown = false;
      pendingFocus = '#flashcard';
      renderDetail();
    });
  }

  const toQuiz = document.getElementById('toQuiz');
  if (toQuiz) toQuiz.addEventListener('click', () => setView('quiz'));
}

function resetFlashDeck(count) {
  const total = typeof count === 'number' ? count : (Array.isArray((currentTermData() || {}).flashcards) ? currentTermData().flashcards.length : 0);
  for (let i = 0; i < total; i++) {
    safe(() => setFlashKnown(currentId, currentTerm, i, false), undefined);
  }
  flashIndex = 0;
  flashFlipped = false;
  flashClueShown = false;
  pendingFocus = ['#flashcard', '.deck-complete #flashRestart', '.path-step.active'];
  renderSubjectList();
  renderDetail();
}

/* ============================================================
   QUIZ VIEW
   ============================================================ */
function renderQuiz(body, tdata) {
  const questions = Array.isArray(tdata.quiz) ? tdata.quiz : [];
  if (!questions.length) {
    body.innerHTML = emptyViewHtml('No quiz yet.', 'Quiz questions for this term have not been added.');
    return;
  }
  const total = questions.length;

  if (quizIndex >= total) {
    if (!quizRecorded) {
      quizRecorded = true;
      safe(() => recordQuizResult(currentId, currentTerm, quizScore, total), undefined);
      renderSubjectList();
      /* Re-render so the path step, term progress and overall % reflect the attempt. */
      renderDetail();
      return;
    }
    renderQuizResult(body, tdata);
    return;
  }

  if (quizIndex < 0) quizIndex = 0;

  const q = questions[quizIndex] || {};
  const options = Array.isArray(q.options) ? q.options : [];
  const answerIdx = Number.isInteger(q.answer) && q.answer >= 0 && q.answer < options.length ? q.answer : -1;
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const pickedSaved = quizAnswers[quizIndex];
  const alreadyAnswered = quizAnswered;

  const quizOrder = shuffledIndices(options.length, currentId + '|' + currentTerm + '|quiz|' + quizIndex + '|' + (q.q || ''));
  const optsHtml = quizOrder.map((origIdx, pos) => {
    const i = origIdx;
    const opt = options[i];
    let cls = 'quiz-opt';
    if (alreadyAnswered) {
      if (i === answerIdx) cls += ' correct';
      else if (i === pickedSaved && pickedSaved !== answerIdx) cls += ' wrong';
    }
    return (
      '<button class="' + cls + '" data-i="' + i + '" type="button"' + (alreadyAnswered ? ' disabled' : '') + '>' +
        '<span class="opt-letter">' + esc(letters[pos] || String(pos + 1)) + '</span>' + esc(opt) +
      '</button>'
    );
  }).join('');

  let feedbackHtml = '';
  if (alreadyAnswered) {
    const isCorrect = pickedSaved === answerIdx && answerIdx >= 0;
    const fbText = q.explain ? String(q.explain) : (isCorrect ? 'Well done.' : 'Review the explanation and try again.');
    feedbackHtml =
      '<div class="quiz-feedback">' +
        '<span class="fb-verdict ' + (isCorrect ? 'ok' : 'no') + '">' + (isCorrect ? 'Correct' : 'Incorrect') + '</span>' +
        '<p>' + esc(fbText) + '</p>' +
      '</div>';
  }

  const isLast = quizIndex === total - 1;
  const progressPct = total ? Math.round(((quizIndex + (alreadyAnswered ? 1 : 0)) / total) * 100) : 0;

  body.innerHTML =
    '<div class="quiz-wrap">' +
      '<div class="quiz-status">' +
        '<span class="pos">Question ' + (quizIndex + 1) + ' of ' + total + '</span>' +
        '<span class="pos">Score ' + quizScore + '</span>' +
      '</div>' +
      '<div class="quiz-score-track" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progressPct + '"><div class="quiz-score-fill" style="width:' + progressPct + '%"></div></div>' +
      '<div class="quiz-q">' + esc(q.q) + '</div>' +
      '<div class="quiz-opts" id="quizOpts">' + optsHtml + '</div>' +
      '<div id="quizFeedback" aria-live="polite">' + feedbackHtml + '</div>' +
      '<div class="flow-footer">' +
        '<span class="note" id="quizNote">' + (alreadyAnswered ? (isLast ? 'Ready to see your results.' : 'Press Next to continue.') : 'Select an answer to continue.') + '</span>' +
        '<button class="btn btn-primary" id="quizNext" type="button"' + (alreadyAnswered ? '' : ' disabled') + '>' + (isLast ? 'See results' : 'Next question →') + '</button>' +
      '</div>' +
    '</div>';

  const optsEl = document.getElementById('quizOpts');
  const nextBtn = document.getElementById('quizNext');

  if (optsEl && !alreadyAnswered) {
    optsEl.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        const picked = Number(btn.dataset.i);
        if (!Number.isInteger(picked)) return;
        quizAnswered = true;
        quizAnswers[quizIndex] = picked;
        const correct = answerIdx >= 0 && picked === answerIdx;
        if (correct) quizScore++;

        optsEl.querySelectorAll('.quiz-opt').forEach((b) => {
          b.disabled = true;
          const i = Number(b.dataset.i);
          if (i === answerIdx) b.classList.add('correct');
          else if (i === picked && !correct) b.classList.add('wrong');
        });

        const fb = document.getElementById('quizFeedback');
        const fbText = q.explain ? String(q.explain) : (correct ? 'Well done.' : 'Review the explanation and try again.');
        if (fb) {
          fb.innerHTML =
            '<div class="quiz-feedback">' +
              '<span class="fb-verdict ' + (correct ? 'ok' : 'no') + '">' + (correct ? 'Correct' : 'Incorrect') + '</span>' +
              '<p>' + esc(fbText) + '</p>' +
            '</div>';
        }

        const statusPos = body.querySelectorAll('.quiz-status .pos');
        if (statusPos.length > 1) statusPos[1].textContent = 'Score ' + quizScore;

        const nextPct = total ? Math.round(((quizIndex + 1) / total) * 100) : 0;
        const track = body.querySelector('.quiz-score-track');
        const fill = body.querySelector('.quiz-score-fill');
        if (track) track.setAttribute('aria-valuenow', String(nextPct));
        if (fill) fill.style.width = nextPct + '%';

        const note = document.getElementById('quizNote');
        if (note) note.textContent = isLast ? 'Ready to see your results.' : 'Press Next to continue.';
        if (nextBtn) nextBtn.disabled = false;
        scrollFeedbackIntoView(fb ? fb.querySelector('.quiz-feedback') || fb : null);
        focusElement(nextBtn);
      });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!quizAnswered) return;
      quizIndex++;
      quizAnswered = false;
      pendingFocus = quizIndex >= total ? '.quiz-result' : '.quiz-opt';
      renderDetail();
    });
  }
}

function renderQuizResult(body, tdata) {
  const questions = Array.isArray(tdata.quiz) ? tdata.quiz : [];
  const total = questions.length;
  const pct = total ? Math.round((quizScore / total) * 100) : 0;
  const msg = pct === 100
    ? 'Perfect score — excellent work.'
    : pct >= 60
      ? 'Solid effort. Review the explanations for anything you missed.'
      : 'Keep going — revisit the lessons and flashcards, then try again.';

  const reviewHtml = questions.map((q, i) => {
    const item = q || {};
    const options = Array.isArray(item.options) ? item.options : [];
    const answerIdx = Number.isInteger(item.answer) && item.answer >= 0 && item.answer < options.length ? item.answer : -1;
    const picked = quizAnswers[i];
    const hasPicked = Number.isInteger(picked) && picked >= 0 && picked < options.length;
    const ok = answerIdx >= 0 && hasPicked && picked === answerIdx;
    const pickedText = hasPicked ? options[picked] : 'Not answered';
    const correctText = answerIdx >= 0 ? options[answerIdx] : '—';
    return (
      '<div class="qr-item ' + (ok ? 'ok' : 'no') + '">' +
        '<div class="qr-q">' + esc(item.q) + '</div>' +
        '<div class="qr-line"><strong>Your answer:</strong> ' + esc(pickedText) + '</div>' +
        '<div class="qr-line"><strong>Correct answer:</strong> ' + esc(correctText) + '</div>' +
        (item.explain ? '<div class="qr-explain">' + esc(item.explain) + '</div>' : '') +
      '</div>'
    );
  }).join('');

  const hasLab = labsOf(tdata).length > 0;

  body.innerHTML =
    '<div class="quiz-wrap">' +
      '<div class="quiz-result" tabindex="-1">' +
        '<p class="kicker">Quiz complete</p>' +
        '<div class="score-num">' + quizScore + '<span class="of"> / ' + total + '</span></div>' +
        '<p class="msg">' + esc(msg) + '</p>' +
        '<div class="quiz-review">' + reviewHtml + '</div>' +
        '<div class="flow-footer">' +
          '<button class="btn btn-accent" id="quizRetry" type="button">Retry quiz</button>' +
          (hasLab ? '<button class="btn btn-primary" id="toLab" type="button">Next: Lab →</button>' : '') +
          '<button class="btn btn-ghost" id="quizBackLessons" type="button">Back to lessons</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  const retry = document.getElementById('quizRetry');
  if (retry) {
    retry.addEventListener('click', () => {
      quizIndex = 0;
      quizScore = 0;
      quizAnswers = [];
      quizAnswered = false;
      quizRecorded = false;
      pendingFocus = '.quiz-opt';
      renderDetail();
    });
  }

  const toLab = document.getElementById('toLab');
  if (toLab) toLab.addEventListener('click', () => setView('lab'));

  const back = document.getElementById('quizBackLessons');
  if (back) back.addEventListener('click', () => setView('lessons'));
}

/* ============================================================
   LABORATORY LESSONS VIEW (labLessons)
   ============================================================ */
function renderLabs(body, tdata) {
  const labs = labsOf(tdata);
  if (!labs.length) {
    body.innerHTML = emptyViewHtml('No laboratory lessons for this term.', 'This term has no laboratory lessons.');
    return;
  }

  ensureLabContext(tdata);
  if (!validIndex(activeLabIndex) || activeLabIndex >= labs.length) {
    activeLabIndex = defaultLabIndex(tdata, currentId, currentTerm);
    if (!validIndex(activeLabIndex) || activeLabIndex >= labs.length) activeLabIndex = 0;
  }

  const prog = readProgress(currentId, currentTerm);
  const offsets = labOffsets(labs);
  const totalSteps = offsets[labs.length];
  const doneSet = doneGlobalSet(prog, totalSteps);

  const navHtml = labs.map((rawLab, k) => {
    const lab = rawLab && typeof rawLab === 'object' ? rawLab : {};
    const complete = labIsComplete(lab, offsets[k], doneSet);
    const active = k === activeLabIndex;
    const kind = typeof lab.kind === 'string' && lab.kind.trim() ? lab.kind.trim() : 'Laboratory';
    return (
      '<li>' +
        '<button class="lab-tab' + (active ? ' active' : '') + (complete ? ' done' : '') + '" data-i="' + k + '" type="button"' + (active ? ' aria-current="true"' : '') + '>' +
          '<span class="lt-num">' + pad2(k + 1) + '</span>' +
          '<span class="lt-info">' +
            '<span class="lt-kind">' + esc(kind) + '</span>' +
            '<span class="lt-title">' + esc(lab.title || 'Laboratory lesson') + '</span>' +
          '</span>' +
          '<span class="lt-mark" aria-hidden="true">✓</span>' +
        '</button>' +
      '</li>'
    );
  }).join('');

  const rawLab = labs[activeLabIndex];
  const lab = rawLab && typeof rawLab === 'object' ? rawLab : {};
  const steps = labStepsOf(lab);
  const materials = Array.isArray(lab.materials)
    ? lab.materials.filter((m) => m != null && String(m).trim() !== '')
    : [];
  const offset = offsets[activeLabIndex] || 0;
  const localDone = labDoneCount(lab, offset, doneSet);
  const allDone = labIsComplete(lab, offset, doneSet);
  const kind = typeof lab.kind === 'string' && lab.kind.trim() ? lab.kind.trim() : 'Laboratory';
  const minsText = lab.mins != null && lab.mins !== '' ? ' · ' + esc(lab.mins) + ' min' : '';
  const isFirst = activeLabIndex === 0;
  const isLast = activeLabIndex >= labs.length - 1;

  const introHtml =
    '<div class="lab-intro">' +
      '<p class="kicker">' + esc(kind) + minsText + '</p>' +
      '<h3>' + esc(lab.title || 'Laboratory lesson') + '</h3>' +
      (lab.objective
        ? '<p class="objective"><strong>Objective:</strong> ' + esc(lab.objective) + '</p>'
        : '') +
    '</div>';

  const materialsHtml = materials.length
    ? '<div class="lab-section">' +
        '<div class="lab-h">Materials</div>' +
        '<ul class="materials">' + materials.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' +
      '</div>'
    : '';

  const stepsHtml = steps.length
    ? '<div class="lab-section">' +
        '<div class="lab-h">Steps to follow</div>' +
        '<ul class="lab-steps" id="labSteps">' +
          steps.map((step, i) => {
            const done = doneSet.has(offset + i);
            return (
              '<li class="' + (done ? 'done' : '') + '">' +
                '<label>' +
                  '<input type="checkbox" data-gi="' + (offset + i) + '"' + (done ? ' checked' : '') + '>' +
                  '<span class="step-n">' + pad2(i + 1) + '</span>' +
                  '<span class="step-text">' + esc(step) + '</span>' +
                '</label>' +
              '</li>'
            );
          }).join('') +
        '</ul>' +
      '</div>'
    : '';

  const safetyText = typeof lab.safety === 'string' ? lab.safety.trim().replace(/^tip:\s*/i, '') : '';
  const safetyHtml = safetyText
    ? '<div class="lab-safety"><strong>Tip:</strong> ' + esc(safetyText) + '</div>'
    : '';

  const templates = labTemplatesOf(lab);
  const templatesHtml = templates.length
    ? '<div class="lab-section lab-templates">' +
        '<div class="lab-h">Code templates</div>' +
        '<p class="template-intro">Copy a template, paste it into your IDE or the Programming playground, and run it. Each one starts from scratch — from Hello World up to loops.</p>' +
        '<span class="template-copy-status" id="templateCopyStatus" role="status" aria-live="polite" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;"></span>' +
        '<div class="template-grid">' +
          templates.map((tpl, i) => {
            const title = typeof tpl.title === 'string' && tpl.title.trim() ? tpl.title.trim() : 'Code template ' + (i + 1);
            const caption = typeof tpl.caption === 'string' && tpl.caption.trim() ? tpl.caption.trim() : 'Copy & paste';
            return (
              '<article class="template-card">' +
                '<div class="template-head">' +
                  '<div class="template-titles">' +
                    '<span class="template-kicker">' + pad2(i + 1) + ' · ' + esc(caption) + '</span>' +
                    '<h4 class="template-title">' + esc(title) + '</h4>' +
                  '</div>' +
                  '<button class="btn btn-ghost btn-small template-copy" type="button" data-template="' + i + '" aria-label="Copy code: ' + esc(title) + '">Copy code</button>' +
                  (() => { const href = playgroundHref(tpl.code || ''); return href ? '<a class="btn btn-ghost btn-small template-open" href="' + esc(href) + '">Open in Programming</a>' : ''; })() +
                '</div>' +
                '<pre class="template-code" tabindex="0"><code>' + esc(tpl.code) + '</code></pre>' +
              '</article>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    : '';

  const completeHtml = steps.length > 0 && allDone
    ? '<div class="lab-complete"><strong>Lab complete.</strong> You finished all steps for this laboratory lesson.</div>'
    : '';
  const footerNote = steps.length > 0
    ? localDone + ' of ' + steps.length + ' steps complete.'
    : (templates.length
        ? pluralize(templates.length, 'template', 'templates') + ' ready to copy.'
        : 'Reference lesson.');

  body.innerHTML =
    '<div class="labs-view">' +
      '<ol class="lab-nav" aria-label="Laboratory lessons">' + navHtml + '</ol>' +
      '<article class="lab-reader">' +
        introHtml +
        materialsHtml +
        stepsHtml +
        safetyHtml +
        templatesHtml +
        completeHtml +
        '<div class="flow-footer">' +
          '<span class="note">' + esc(footerNote) + '</span>' +
          '<div class="lab-actions">' +
            '<button class="btn btn-ghost btn-small" id="labPrev" type="button"' + (isFirst ? ' disabled' : '') + '>← Previous</button>' +
            '<button class="btn btn-primary btn-small" id="labNext" type="button"' + (isLast ? ' disabled' : '') + '>Next lab →</button>' +
          '</div>' +
        '</div>' +
      '</article>' +
    '</div>';

  /* Lab tabs */
  body.querySelectorAll('.lab-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.i);
      if (!validIndex(i) || i >= labs.length || i === activeLabIndex) return;
      activeLabIndex = i;
      markActivity('lab');
      pendingFocus = '.lab-tab.active';
      renderDetail();
    });
  });

  /* Step checkboxes */
  const stepsEl = document.getElementById('labSteps');
  if (stepsEl) {
    stepsEl.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const gi = Number(cb.dataset.gi);
        if (!Number.isInteger(gi) || gi < 0 || gi >= totalSteps) return;
        const savedY = window.scrollY;
        safe(() => setLabStepDone(currentId, currentTerm, gi, cb.checked), undefined);
        focusLabStep = gi;
        renderSubjectList();
        renderDetail();
        if (Math.abs(window.scrollY - savedY) > 2) {
          safe(() => window.scrollTo(0, savedY), undefined);
        }
      });
    });
  }

  if (focusLabStep != null) {
    const gi = focusLabStep;
    focusLabStep = null;
    const target = document.querySelector('#labSteps input[type="checkbox"][data-gi="' + gi + '"]');
    focusElement(target);
  }

  /* Prev / next lab */
  const prevBtn = document.getElementById('labPrev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (activeLabIndex > 0) {
        activeLabIndex--;
        markActivity('lab');
        pendingFocus = '.lab-tab.active';
        renderDetail();
      }
    });
  }
  const nextBtn = document.getElementById('labNext');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (activeLabIndex < labs.length - 1) {
        activeLabIndex++;
        markActivity('lab');
        pendingFocus = '.lab-tab.active';
        renderDetail();
      }
    });
  }

  /* Copy code templates */
  if (templates.length) {
    const copyStatusEl = document.getElementById('templateCopyStatus');
    body.querySelectorAll('.template-copy').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const i = Number(btn.dataset.template);
        const tpl = templates[i];
        if (!tpl) return;
        const title = typeof tpl.title === 'string' && tpl.title.trim() ? tpl.title.trim() : 'Code template ' + (i + 1);
        const ok = await copyToClipboard(tpl.code || '');
        if (!ok) {
          // Clipboard blocked: select the template so the user can press Ctrl/⌘+C.
          try {
            const card = btn.closest('.template-card');
            const codeEl = card ? card.querySelector('.template-code code') || card.querySelector('.template-code') : null;
            if (codeEl) {
              const range = document.createRange();
              range.selectNodeContents(codeEl);
              const sel = window.getSelection();
              if (sel) {
                sel.removeAllRanges();
                sel.addRange(range);
              }
            }
          } catch (err) {
            /* selection is a best-effort fallback */
          }
        }
        btn.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
        btn.setAttribute('aria-label', ok
          ? 'Copied code: ' + title
          : 'Press Ctrl+C to copy code: ' + title);
        btn.classList.toggle('copied', ok);
        if (btn.isConnected) focusElement(btn);
        if (copyStatusEl) {
          if (copyStatusEl._statusTimer) clearTimeout(copyStatusEl._statusTimer);
          copyStatusEl.textContent = '';
          copyStatusEl._statusTimer = setTimeout(() => {
            if (!copyStatusEl.isConnected) return;
            copyStatusEl.textContent = ok
              ? 'Copied code: ' + title + '.'
              : 'Clipboard blocked. Code selected — Press Ctrl+C to copy ' + title + '.';
          }, 60);
        }
        if (btn._copyTimer) clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          if (!btn.isConnected) return;
          btn.textContent = 'Copy code';
          btn.setAttribute('aria-label', 'Copy code: ' + title);
          btn.classList.remove('copied');
        }, 1800);
      });
    });
  }
}

/* ============================================================
   SEARCH
   ============================================================ */
function flattenText(parts) {
  const out = [];
  const skipKeys = { type: true, category: true };
  const push = (v) => {
    if (v == null) return;
    if (Array.isArray(v)) {
      v.forEach(push);
    } else if (typeof v === 'object') {
      Object.keys(v).forEach((k) => {
        if (!skipKeys[k]) push(v[k]);
      });
    } else {
      out.push(String(v));
    }
  };
  parts.forEach(push);
  return out.join(' ').toLowerCase();
}

function collectSearchResults(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const results = [];

  SUBJECTS.forEach((s) => {
    if (!s) return;
    const subjectHay = flattenText([s.name, s.track, s.code, s.desc, s.format]);
    if (subjectHay.includes(q)) {
      results.push({
        subjectId: s.id,
        subjectName: s.name,
        term: null,
        termLabel: '',
        type: 'Subject',
        title: s.name,
        snippet: s.desc || ''
      });
    }

    const terms = termsOf(s);
    TERMS.forEach((t) => {
      const tdata = terms[t.key];
      if (!tdata) return;
      let termHasResult = false;

      const lessons = Array.isArray(tdata.lessons) ? tdata.lessons : [];
      lessons.forEach((lesson, li) => {
        if (!lesson) return;
        const check = lesson.check && typeof lesson.check === 'object' ? lesson.check : null;
        const hay = flattenText([
          lesson.title,
          lesson.body,
          lesson.objectives,
          lesson.keyPoints,
          lesson.code,
          lesson.topics,
          check ? [check.question, check.options, check.explain] : null
        ]);
        if (q && hay.includes(q)) {
          termHasResult = true;
          const bodyArr = Array.isArray(lesson.body) ? lesson.body : [];
          const objArr = Array.isArray(lesson.objectives) ? lesson.objectives : [];
          const topicArr = Array.isArray(lesson.topics) ? lesson.topics : [];
          const directHay = flattenText([lesson.title, lesson.objectives, lesson.body]);
          let matchedTopicIndex = 0;
          let snippet = '';
          if (topicArr.length && !directHay.includes(q)) {
            const idx = topicArr.findIndex((tp) => flattenText([tp]).includes(q));
            if (idx >= 0) matchedTopicIndex = idx;
          }
          const snippetTopic = topicArr[matchedTopicIndex] || topicArr[0];
          if (snippetTopic && typeof snippetTopic === 'object') {
            const tb = Array.isArray(snippetTopic.body)
              ? snippetTopic.body
              : (typeof snippetTopic.body === 'string' ? [snippetTopic.body] : []);
            snippet = tb[0] || snippetTopic.title || '';
          }
          if (!snippet) snippet = bodyArr[0] || objArr[0] || '';
          results.push({
            subjectId: s.id,
            subjectName: s.name,
            term: t.key,
            termLabel: t.label,
            type: 'Lesson',
            title: lesson.title || 'Lesson',
            snippet,
            view: 'lessons',
            lessonIndex: li,
            topicIndex: matchedTopicIndex
          });
        }
      });

      const cards = Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
      cards.forEach((card, ci) => {
        if (!card) return;
        const hay = flattenText([card.front, card.back, card.clue, card.hint]);
        if (q && hay.includes(q)) {
          termHasResult = true;
          results.push({
            subjectId: s.id,
            subjectName: s.name,
            term: t.key,
            termLabel: t.label,
            type: 'Flashcard',
            title: card.front || 'Flashcard',
            snippet: card.back || '',
            view: 'flashcards',
            cardIndex: ci
          });
        }
      });

      const quiz = Array.isArray(tdata.quiz) ? tdata.quiz : [];
      quiz.forEach((item) => {
        if (!item) return;
        const hay = flattenText([item.q, item.options, item.explain]);
        if (q && hay.includes(q)) {
          termHasResult = true;
          results.push({
            subjectId: s.id,
            subjectName: s.name,
            term: t.key,
            termLabel: t.label,
            type: 'Quiz',
            title: item.q || 'Quiz question',
            snippet: item.explain || '',
            view: 'quiz'
          });
        }
      });

      const labLessons = labsOf(tdata);
      labLessons.forEach((lab, li) => {
        if (!lab || typeof lab !== 'object') return;
        const labTemplates = labTemplatesOf(lab);
        const hay = flattenText([
          lab.kind,
          lab.title,
          lab.objective,
          lab.materials,
          lab.steps,
          lab.safety,
          labTemplates.map((tpl) => [tpl.title, tpl.caption, tpl.code])
        ]);
        if (q && hay.includes(q)) {
          termHasResult = true;
          const tplNames = labTemplates.map((tpl) => tpl.title).filter(Boolean).join(', ');
          results.push({
            subjectId: s.id,
            subjectName: s.name,
            term: t.key,
            termLabel: t.label,
            type: 'Lab',
            title: lab.title || 'Laboratory lesson',
            snippet: lab.objective || (tplNames ? 'Code templates: ' + tplNames : ''),
            view: 'lab',
            labIndex: li
          });
        }
      });

      if (!termHasResult && String(t.label || '').toLowerCase().includes(q)) {
        results.push({
          subjectId: s.id,
          subjectName: s.name,
          term: t.key,
          termLabel: t.label,
          type: 'Term',
          title: t.label + ' — ' + s.name,
          snippet: s.desc || '',
          view: 'lessons'
        });
      }
    });
  });

  return { items: results.slice(0, 60), total: results.length };
}

function renderSearchResults() {
  const { items: results, total } = collectSearchResults(searchQuery);
  const count = results.length;
  const countText = total > count
    ? 'Showing first ' + count + ' of ' + total + ' matches'
    : count + ' match' + (count === 1 ? '' : 'es');

  let html =
    '<div class="search-results">' +
      '<div class="search-results-head">' +
        '<p class="kicker">Search</p>' +
        '<h2>Results for “' + esc(searchQuery) + '”</h2>' +
        '<div class="search-results-meta">' +
          '<span>' + esc(countText) + '</span>' +
          '<button class="link-btn" id="clearSearch" type="button">Clear search</button>' +
        '</div>' +
      '</div>';

  if (!count) {
    html +=
      '<div class="search-empty">' +
        '<div class="big">Nothing found.</div>' +
        '<p>Try a different keyword — for example a subject, a term like “Prelim”, or a topic like “arrays”.</p>' +
      '</div>';
  } else {
    html += '<ul class="search-list">' + results.map((r, i) =>
      '<li>' +
        '<button class="search-result" data-i="' + i + '" type="button">' +
          '<span class="sr-kicker">' + esc(r.subjectName) + (r.termLabel ? ' · ' + esc(r.termLabel) : '') + ' · ' + esc(r.type) + '</span>' +
          '<span class="sr-title">' + esc(r.title) + '</span>' +
          (r.snippet ? '<span class="sr-snippet">' + esc(r.snippet) + '</span>' : '') +
        '</button>' +
      '</li>'
    ).join('') + '</ul>';
  }

  html += '</div>';
  detailPane.innerHTML = html;

  const clear = document.getElementById('clearSearch');
  if (clear) {
    clear.addEventListener('click', () => {
      clearSearchState();
      pendingFocus = '#searchInput';
      renderSubjectList();
      renderDetail();
    });
  }

  detailPane.querySelectorAll('.search-result').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = results[Number(btn.dataset.i)];
      if (!r) return;
      const isLesson = r.type === 'Lesson' && validIndex(r.lessonIndex);
      const isLab = r.type === 'Lab' && validIndex(r.labIndex);
      openSubject(r.subjectId, {
        term: r.term || undefined,
        view: r.view || undefined,
        lessonIndex: isLesson ? r.lessonIndex : undefined,
        topicIndex: isLesson && validIndex(r.topicIndex) ? r.topicIndex : undefined,
        labIndex: isLab ? r.labIndex : undefined,
        cardIndex: r.type === 'Flashcard' && validIndex(r.cardIndex) ? r.cardIndex : undefined,
        scrollToLesson: isLesson,
        scrollToLab: isLab,
        scrollTop: !isLesson && !isLab
      });
    });
  });
}

if (searchInput) {
  searchInput.addEventListener('search', () => {
    if (searchActive && !searchInput.value.trim()) {
      clearSearchState();
      renderSubjectList();
      renderDetail();
    }
  });
}

function isEditableTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(target.isContentEditable);
}

function isInteractiveControl(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest('button, a, summary, [role="button"], [role="tab"], [role="link"]'));
}

function hasOpenDialog() {
  try {
    if (document.querySelector('.glass-backdrop:not([hidden])')) return true;
    const dialogs = document.querySelectorAll('[role="dialog"]');
    for (let i = 0; i < dialogs.length; i++) {
      if (!dialogs[i].closest('[hidden]')) return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}

document.addEventListener('keydown', (e) => {
  if (searchActive || currentView !== 'flashcards') return;
  if (!e || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isEditableTarget(e.target) || hasOpenDialog()) return;

  const tdata = currentTermData();
  const cards = tdata && Array.isArray(tdata.flashcards) ? tdata.flashcards : [];
  if (!cards.length) return;
  if (!document.getElementById('flashcard')) return;

  if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
    if (isInteractiveControl(e.target)) return;
    e.preventDefault();
    if (typeof activeFlashFlip === 'function') activeFlashFlip();
    return;
  }

  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('[role="tablist"]')) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft' && flashIndex > 0) {
      flashIndex--;
      flashFlipped = false;
      flashClueShown = false;
      pendingFocus = '#flashcard';
      renderDetail();
    } else if (e.key === 'ArrowRight' && flashIndex < cards.length - 1) {
      flashIndex++;
      flashFlipped = false;
      flashClueShown = false;
      pendingFocus = '#flashcard';
      renderDetail();
    }
  }
});

if (searchForm) {
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = searchInput ? searchInput.value.trim() : '';
    if (!q) {
      clearSearchState();
      renderSubjectList();
      renderDetail();
      return;
    }
    searchActive = true;
    searchQuery = q;
    renderSubjectList();
    renderDetail();
    scrollAfterWorkspaceChange();
  });
}

/* ============================================================
   INIT (subject list + URL params)
   ============================================================ */
function init() {
  let params = null;
  safe(() => { params = new URLSearchParams(window.location.search); }, undefined);

  const subjectParam = params ? params.get('subject') : null;
  const termParam = params ? params.get('term') : null;
  const viewParam = params ? params.get('view') : null;

  if (subjectParam && byId(subjectParam)) {
    openSubject(subjectParam, {
      term: termParam || undefined,
      view: viewParam || undefined,
      scrollTop: false,
      focus: false
    });
  } else {
    currentId = null;
    renderSubjectList();
    renderDetail();
  }

  /* Progress sync: on merge, refresh list/detail in place (state vars and
     scroll position preserved; pendingFocus stays null so no focus jump). */
  try {
    window.addEventListener('ml-progress-synced', () => {
      try {
        const y = window.scrollY;
        renderSubjectList();
        renderDetail();
        try { window.scrollTo(0, y); } catch (e) { /* best-effort */ }
      } catch (e) { /* keep current view on re-render failure */ }
    });
  } catch (e) { /* progress sync is best-effort */ }
  try { initProgressSync(); } catch (e) { /* guest/offline flow unchanged */ }
}

init();
