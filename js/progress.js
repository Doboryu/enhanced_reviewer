/* ============================================================
   PROGRESS STORE — localStorage persistence
   Key: ml-progress-v1
   Standalone module: no imports, safe on the landing page and
   when localStorage is missing, corrupt, or blocked.
   ============================================================ */

const STORAGE_KEY = 'ml-progress-v1';
const DEFAULT_VIEW = 'lessons';

/** Return localStorage if accessible, otherwise null (never throws). */
function getStorage() {
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage
      ? globalThis.localStorage
      : null;
  } catch (e) {
    return null;
  }
}

function isKey(value) {
  return typeof value === 'string' && value.length > 0;
}

function isIndex(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function getOwn(obj, key) {
  return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

function toNumber(value, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

/** Filter to non-negative integers, dedupe, and sort ascending. */
function normalizeIndices(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  for (const item of value) {
    if (isIndex(item)) seen.add(item);
  }
  return Array.from(seen).sort((a, b) => a - b);
}

function emptyStore() {
  return { subjects: {} };
}

function freshEntry() {
  return {
    lessons: [],
    flashKnown: [],
    quizBest: 0,
    quizAttempts: 0,
    quizTotal: 0,
    labSteps: [],
    last: 0,
    lastView: DEFAULT_VIEW
  };
}

/** Normalize one stored term entry; returns null if it is not an object. */
function normalizeEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  return {
    lessons: normalizeIndices(raw.lessons),
    flashKnown: normalizeIndices(raw.flashKnown),
    quizBest: toNumber(raw.quizBest, 0),
    quizAttempts: toNumber(raw.quizAttempts, 0),
    quizTotal: toNumber(raw.quizTotal, 0),
    labSteps: normalizeIndices(raw.labSteps),
    last: toNumber(raw.last, 0),
    lastView: typeof raw.lastView === 'string' && raw.lastView
      ? raw.lastView
      : DEFAULT_VIEW
  };
}

/** Normalize the whole stored shape; anything invalid becomes empty. */
function normalizeStore(raw) {
  const store = emptyStore();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return store;

  const rawSubjects = getOwn(raw, 'subjects');
  if (!rawSubjects || typeof rawSubjects !== 'object' || Array.isArray(rawSubjects)) {
    return store;
  }

  for (const subjectId of Object.keys(rawSubjects)) {
    const rawSubject = rawSubjects[subjectId];
    if (!rawSubject || typeof rawSubject !== 'object' || Array.isArray(rawSubject)) {
      continue;
    }
    const terms = {};
    for (const termKey of Object.keys(rawSubject)) {
      const entry = normalizeEntry(rawSubject[termKey]);
      if (entry) terms[termKey] = entry;
    }
    if (Object.keys(terms).length > 0) {
      store.subjects[subjectId] = terms;
    }
  }

  return store;
}

function readStore() {
  let raw;
  try {
    const storage = getStorage();
    if (!storage) return emptyStore();
    raw = storage.getItem(STORAGE_KEY);
  } catch (e) {
    return emptyStore();
  }
  if (typeof raw !== 'string' || !raw) return emptyStore();

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return emptyStore();
  }
  return normalizeStore(parsed);
}

function writeStore(store) {
  try {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    // Storage blocked or full — keep the app working without persistence.
  }
}

/**
 * Read the current store, apply `mutate(entry)`, refresh `last`, and persist.
 * Returns false when the subject/term keys are invalid.
 */
function updateTerm(subjectId, termKey, mutate) {
  if (!isKey(subjectId) || !isKey(termKey)) return false;

  const store = readStore();
  const subjects = store.subjects;

  let subject = getOwn(subjects, subjectId);
  if (!subject || typeof subject !== 'object') {
    subject = {};
    subjects[subjectId] = subject;
  }

  let entry = getOwn(subject, termKey);
  if (!entry || typeof entry !== 'object') entry = freshEntry();

  mutate(entry);

  const normalized = normalizeEntry(entry) || freshEntry();
  normalized.last = Date.now();
  subject[termKey] = normalized;

  writeStore(store);
  return true;
}

function setIndexFlag(list, index, active) {
  const has = list.includes(index);
  if (active) {
    return has ? list : [...list, index].sort((a, b) => a - b);
  }
  return has ? list.filter((n) => n !== index) : list;
}

/* ------------------------------------------------------------
   Public API — reads
   ------------------------------------------------------------ */

/** Return a copy of one term's progress with defaults for missing data. */
export function getTermProgress(subjectId, termKey) {
  if (!isKey(subjectId) || !isKey(termKey)) return freshEntry();

  const store = readStore();
  const subject = getOwn(store.subjects, subjectId);
  const entry = subject ? getOwn(subject, termKey) : undefined;

  if (!entry) return freshEntry();

  return {
    lessons: entry.lessons.slice(),
    flashKnown: entry.flashKnown.slice(),
    quizBest: entry.quizBest,
    quizAttempts: entry.quizAttempts,
    quizTotal: entry.quizTotal,
    labSteps: entry.labSteps.slice(),
    last: entry.last,
    lastView: entry.lastView
  };
}

/** True when any stored entry for the subject has real activity (not merely a viewed term). */
function hasEntryProgress(entry) {
  if (!entry) return false;
  return (
    entry.lessons.length > 0 ||
    entry.flashKnown.length > 0 ||
    entry.labSteps.length > 0 ||
    entry.quizAttempts > 0 ||
    entry.quizBest > 0
  );
}

/** Count items from either a real array (full data) or a numeric summary (landing index). */
function countOf(value) {
  if (Array.isArray(value)) return value.length;
  return Number.isInteger(value) && value > 0 ? value : 0;
}

/**
 * Compute a subject's progress summary from subject.terms + stored progress.
 * Blank (null/undefined) terms are reported as unavailable.
 */
export function getSubjectSummary(subject) {
  const termDefs = subject && subject.terms && typeof subject.terms === 'object' && !Array.isArray(subject.terms)
    ? subject.terms
    : {};
  const termKeys = Object.keys(termDefs);
  const subjectId = subject && isKey(subject.id) ? subject.id : null;

  const store = readStore();
  const storedSubject = subjectId ? getOwn(store.subjects, subjectId) : undefined;

  let started = false;
  if (storedSubject && typeof storedSubject === 'object') {
    for (const key of Object.keys(storedSubject)) {
      if (hasEntryProgress(storedSubject[key])) {
        started = true;
        break;
      }
    }
  }

  const terms = {};
  let pctSum = 0;
  let availableCount = 0;
  let bestTerm = null;
  let bestPct = -1;

  for (const termKey of termKeys) {
    const term = termDefs[termKey];
    if (!term || typeof term !== 'object' || Array.isArray(term)) {
      terms[termKey] = { available: false, pct: 0, done: false };
      continue;
    }

    // Supports full subject data (arrays) and the lightweight landing index (numeric counts).
    const lessonsLen = countOf(term.lessons);
    const flashLen = countOf(term.flashcards);
    let labStepsLen = 0;
    if (Array.isArray(term.labLessons)) {
      for (const lab of term.labLessons) {
        if (lab && Array.isArray(lab.steps)) labStepsLen += lab.steps.length;
      }
    } else if (term.lab && Array.isArray(term.lab.steps)) {
      labStepsLen = term.lab.steps.length;
    } else {
      labStepsLen = countOf(term.labSteps);
    }
    const total = lessonsLen + flashLen + 1 + labStepsLen;

    const entry = storedSubject ? getOwn(storedSubject, termKey) : undefined;
    let done = 0;
    if (entry) {
      done += entry.lessons.filter((i) => i < lessonsLen).length;
      done += entry.flashKnown.filter((i) => i < flashLen).length;
      done += entry.quizAttempts > 0 ? 1 : 0;
      done += entry.labSteps.filter((i) => i < labStepsLen).length;
    }

    const pct = total ? Math.round((done / total) * 100) : 0;
    terms[termKey] = { available: true, pct, done: pct >= 100 };

    pctSum += pct;
    availableCount += 1;
    if (pct > bestPct) {
      bestPct = pct;
      bestTerm = termKey;
    }
  }

  return {
    started,
    overallPct: availableCount ? Math.round(pctSum / availableCount) : 0,
    terms,
    bestTerm
  };
}

/** Latest term entry with last > 0 as { subjectId, term, view }, or null. */
export function getContinueTarget() {
  const store = readStore();
  let latest = null;
  let latestLast = 0;

  for (const subjectId of Object.keys(store.subjects)) {
    const subject = store.subjects[subjectId];
    if (!subject || typeof subject !== 'object') continue;

    for (const termKey of Object.keys(subject)) {
      const entry = subject[termKey];
      if (!entry || !(entry.last > 0)) continue;
      if (!latest || entry.last > latestLast) {
        latestLast = entry.last;
        latest = {
          subjectId,
          term: termKey,
          view: entry.lastView || DEFAULT_VIEW
        };
      }
    }
  }

  return latest;
}

/* ------------------------------------------------------------
   Public API — mutations (each refreshes last = Date.now())
   ------------------------------------------------------------ */

export function setLessonDone(subjectId, termKey, index, done) {
  if (!isIndex(index)) return;
  updateTerm(subjectId, termKey, (entry) => {
    entry.lessons = setIndexFlag(entry.lessons, index, Boolean(done));
  });
}

export function setFlashKnown(subjectId, termKey, index, known) {
  if (!isIndex(index)) return;
  updateTerm(subjectId, termKey, (entry) => {
    entry.flashKnown = setIndexFlag(entry.flashKnown, index, Boolean(known));
  });
}

export function recordQuizResult(subjectId, termKey, score, total) {
  updateTerm(subjectId, termKey, (entry) => {
    const s = toNumber(score, 0);
    const t = toNumber(total, 0);
    entry.quizAttempts = toNumber(entry.quizAttempts, 0) + 1;
    entry.quizBest = Math.max(toNumber(entry.quizBest, 0), s);
    entry.quizTotal = t;
  });
}

export function setLabStepDone(subjectId, termKey, index, done) {
  if (!isIndex(index)) return;
  updateTerm(subjectId, termKey, (entry) => {
    entry.labSteps = setIndexFlag(entry.labSteps, index, Boolean(done));
  });
}

export function resetTermProgress(subjectId, termKey) {
  if (!isKey(subjectId) || !isKey(termKey)) return;

  const store = readStore();
  const subject = getOwn(store.subjects, subjectId);
  if (!subject || !Object.prototype.hasOwnProperty.call(subject, termKey)) return;

  delete subject[termKey];
  if (Object.keys(subject).length === 0) delete store.subjects[subjectId];
  writeStore(store);
}

export function touchActivity(subjectId, termKey, view) {
  updateTerm(subjectId, termKey, (entry) => {
    if (typeof view === 'string' && view) entry.lastView = view;
  });
}

/* ------------------------------------------------------------
   Personalized tips (landing page)
   ------------------------------------------------------------ */

const LEARN_LEVELS = ['beginner', 'intermediate', 'expert'];

function sanitizeLevel(level) {
  return typeof level === 'string' && LEARN_LEVELS.includes(level) ? level : 'beginner';
}

function subjectNameOf(subject) {
  const name = subject && typeof subject.name === 'string' ? subject.name.trim() : '';
  if (name) return name;
  const id = subject && isKey(subject.id) ? subject.id : '';
  return id ? id.charAt(0).toUpperCase() + id.slice(1) : 'this subject';
}

/** First available term for a subject (prefers prelim), else null. */
function pickTerm(subject) {
  const fallback = { key: 'prelim', term: null };
  try {
    const terms = subject && subject.terms && typeof subject.terms === 'object' && !Array.isArray(subject.terms)
      ? subject.terms
      : null;
    if (!terms) return fallback;
    const prelim = terms.prelim;
    if (prelim && typeof prelim === 'object' && !Array.isArray(prelim)) {
      return { key: 'prelim', term: prelim };
    }
    for (const key of Object.keys(terms)) {
      const term = terms[key];
      if (term && typeof term === 'object' && !Array.isArray(term)) return { key, term };
    }
  } catch (e) {
    // Fall through to prelim default.
  }
  return fallback;
}

/** True for LEC+LAB subjects: format field, or any lab-step counts/arrays. */
function isLabSubject(subject) {
  try {
    const format = subject && typeof subject.format === 'string' ? subject.format.toUpperCase() : '';
    if (format.includes('LAB')) return true;
    const { term } = pickTerm(subject);
    if (!term) return false;
    if (countOf(term.labSteps) > 0) return true;
    if (Array.isArray(term.labLessons)) {
      for (const lab of term.labLessons) {
        if (lab && Array.isArray(lab.steps) && lab.steps.length > 0) return true;
      }
    }
    if (term.lab && Array.isArray(term.lab.steps) && term.lab.steps.length > 0) return true;
  } catch (e) {
    // Ignore malformed subjects.
  }
  return false;
}

function tipHref(subjectId, termKey, view) {
  return (
    'modules.html?subject=' + encodeURIComponent(subjectId) +
    '&term=' + encodeURIComponent(termKey) +
    '&view=' + encodeURIComponent(view)
  );
}

function makeTip(subject, termKey, view, title, blurb) {
  return {
    subjectId: subject.id,
    term: termKey,
    view,
    title,
    blurb,
    href: tipHref(subject.id, termKey, view)
  };
}

/**
 * Personalized next-step suggestions for the landing panel.
 * Defensive: bad/missing index, unknown ids, corrupt storage, and
 * counts-vs-arrays term shapes are all handled via getSubjectSummary.
 * Never throws.
 * @returns {{startedCount:number, totalPctAvg:number, level:string,
 *   focusSubjectId:(string|null), focusSubject:(string|null),
 *   suggestions:Array<{subjectId:string, term:string, view:string,
 *     title:string, blurb:string, href:string}>}}
 */
export function getPersonalizedTips(subjectsIndex, level) {
  const safeLevel = sanitizeLevel(level);
  const empty = {
    startedCount: 0,
    totalPctAvg: 0,
    level: safeLevel,
    focusSubjectId: null,
    focusSubject: null,
    suggestions: []
  };
  try {
    const list = (Array.isArray(subjectsIndex) ? subjectsIndex : [])
      .filter((s) => s && typeof s === 'object' && isKey(s.id));

    if (!list.length) return empty;

    // Summaries per subject (each guarded so one bad subject can't break all).
    const summaries = list.map((subject) => {
      try {
        const raw = getSubjectSummary(subject);
        const pct = Number(raw && raw.overallPct);
        return {
          started: Boolean(raw && raw.started),
          overallPct: Number.isFinite(pct) ? Math.min(100, Math.max(0, Math.round(pct))) : 0
        };
      } catch (e) {
        return { started: false, overallPct: 0 };
      }
    });

    const startedIdx = [];
    summaries.forEach((summary, i) => {
      if (summary.started) startedIdx.push(i);
    });

    const suggestions = [];
    const seenHrefs = new Set();
    const push = (tip) => {
      if (!tip || suggestions.length >= 3 || seenHrefs.has(tip.href)) return;
      seenHrefs.add(tip.href);
      suggestions.push(tip);
    };

    const labSubjects = list.filter((s) => isLabSubject(s));
    const firstLab = labSubjects[0] || list[0];
    const secondLab = labSubjects[1] || list.find((s) => s !== firstLab) || firstLab;
    const termOf = (s) => pickTerm(s).key;

    if (!startedIdx.length) {
      const firstName = subjectNameOf(firstLab);
      const secondName = subjectNameOf(secondLab);

      if (safeLevel === 'expert') {
        push(makeTip(firstLab, termOf(firstLab), isLabSubject(firstLab) ? 'lab' : 'quiz',
          'Jump into labs & templates — ' + firstName,
          'Skip the basics. Work the hands-on labs and templates in ' + firstName + ', then test yourself with its quiz.'));
        push(makeTip(secondLab, termOf(secondLab), isLabSubject(secondLab) ? 'lab' : 'lessons',
          'More labs — ' + secondName,
          'Keep the momentum with the ' + secondName + ' labs and templates, and check your understanding as you go.'));
        push(makeTip(firstLab, termOf(firstLab), 'quiz',
          'Challenge the ' + firstName + ' quiz',
          'Use the Prelim quiz to find gaps fast, then revisit only the lessons you missed.'));
      } else if (safeLevel === 'intermediate') {
        push(makeTip(firstLab, termOf(firstLab), 'lessons',
          'Start ' + firstName + ' Prelim lessons',
          'Work through the Prelim lessons in ' + firstName + ' — one focused topic at a time.'));
        push(makeTip(firstLab, termOf(firstLab), 'quiz',
          'Check yourself with the ' + firstName + ' quiz',
          'After the lessons, take the Prelim quiz for instant feedback on what stuck.'));
        push(makeTip(secondLab, termOf(secondLab), 'lessons',
          'Then try ' + secondName,
          'Apply the same pattern in ' + secondName + ': Prelim lessons first, then its flashcards and quiz.'));
      } else {
        push(makeTip(firstLab, termOf(firstLab), 'lessons',
          'Start with ' + firstName + ' lessons',
          'Begin with the Prelim lessons in ' + firstName + '. Read one at a time — no rush.'));
        push(makeTip(secondLab, termOf(secondLab), 'lessons',
          'Also try ' + secondName + ' lessons',
          'The Prelim lessons in ' + secondName + ' are a friendly second subject to explore.'));
        push(makeTip(firstLab, termOf(firstLab), 'flashcards',
          'Try flashcards after each lesson',
          'After each lesson, flip the ' + firstName + ' flashcards to lock in the key ideas before moving on.'));
      }

      return { ...empty, level: safeLevel, suggestions };
    }

    // Focus = started subject with the lowest overall % (tie -> first).
    let focusIdx = startedIdx[0];
    for (const i of startedIdx) {
      if (summaries[i].overallPct < summaries[focusIdx].overallPct) focusIdx = i;
    }
    const focus = list[focusIdx];
    const focusName = subjectNameOf(focus);
    const focusTerm = termOf(focus);
    const focusLab = isLabSubject(focus);
    const focusPct = summaries[focusIdx].overallPct;
    const totalPctAvg = startedIdx.length
      ? Math.round(startedIdx.reduce((sum, i) => sum + summaries[i].overallPct, 0) / startedIdx.length)
      : 0;

    const continueTitle =
      safeLevel === 'expert' ? 'Finish ' + focusName + ' lessons fast' :
      safeLevel === 'intermediate' ? 'Continue ' + focusName + ' lessons' :
      'Continue ' + focusName + ' — one lesson at a time';
    const continueBlurb =
      safeLevel === 'expert'
        ? 'You are at ' + focusPct + '% in ' + focusName + '. Skim the remaining Prelim lessons you need, then move on to labs and the quiz.'
        : 'You are at ' + focusPct + '% in ' + focusName + '. Pick up the next Prelim lesson right where you left off.';
    push(makeTip(focus, focusTerm, 'lessons', continueTitle, continueBlurb));

    push(makeTip(focus, focusTerm, 'flashcards',
      'Review ' + focusName + ' flashcards',
      safeLevel === 'beginner'
        ? 'Flip through the flashcards after your lessons to lock in what you just read.'
        : 'Refresh the Prelim flashcards in ' + focusName + ' — mark what you know and revisit the rest.'));

    if (safeLevel === 'expert' && focusLab) {
      push(makeTip(focus, focusTerm, 'lab',
        'Stretch with ' + focusName + ' labs & templates',
        'Apply it hands-on: work the ' + focusName + ' labs and templates step by step.'));
    } else {
      push(makeTip(focus, focusTerm, 'quiz',
        'Test yourself with the ' + focusName + ' quiz',
        safeLevel === 'expert'
          ? 'Use the Prelim quiz to expose gaps, then target your remaining study time.'
          : 'Take the Prelim quiz for instant feedback and explanations.'));
    }

    // Fill (only if a duplicate was dropped) without ever using lab wrongly.
    if (suggestions.length < 3) {
      push(makeTip(focus, focusTerm, focusLab && safeLevel !== 'expert' ? 'lab' : 'lessons',
        focusLab ? 'Try the ' + focusName + ' labs' : 'Keep going in ' + focusName,
        focusLab
          ? 'When you are ready, apply the lessons in the hands-on ' + focusName + ' labs.'
          : 'Continue through the remaining Prelim topics in ' + focusName + ' at your own pace.'));
    }

    return {
      startedCount: startedIdx.length,
      totalPctAvg,
      level: safeLevel,
      focusSubjectId: focus.id,
      focusSubject: focus.id,
      suggestions
    };
  } catch (e) {
    return empty;
  }
}

/** Wipe all saved progress for this site. */
export function clearAllProgress() {
  try {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(STORAGE_KEY);
  } catch (e) {
    // Ignore blocked storage.
  }
}
