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

/** True when any stored entry for the subject has activity or progress. */
function hasEntryProgress(entry) {
  if (!entry) return false;
  return (
    entry.last > 0 ||
    entry.lessons.length > 0 ||
    entry.flashKnown.length > 0 ||
    entry.labSteps.length > 0 ||
    entry.quizAttempts > 0 ||
    entry.quizBest > 0 ||
    entry.quizTotal > 0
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
