/* ============================================================
   PROGRESS STORE — localStorage persistence + server sync
   Key: ml-progress-v1
   Local store is the offline cache; when logged in, progress is
   merged with /api/progress (per-term last-write-wins by `last`)
   and local writes are PUT back debounced. Guest flow is a no-op
   sync-wise and never throws. No static imports: auth.js is loaded
   lazily (dynamic import + window globals) so a missing auth.js or
   a future auth.js -> progress.js edge can never break this module.
   ============================================================ */

const STORAGE_KEY = 'ml-progress-v1';
const DEFAULT_VIEW = 'lessons';
const SYNC_DEBOUNCE_MS = 800;

/* ---------- Sync state (in-memory only) ---------- */
let syncInitialized = false;
let syncPromise = null;
let loggedInFlag = null; // null=unknown, true=authed GET ok, false=401/logout
let flushTimer = null;
let flushPromise = null;
let authModulePromise = null;
let authApiBase = null;
let authTokenFn = null;
let authRefreshFn = null;
const dirtyTerms = new Map(); // "subjectId\0termKey" -> { subjectId, termKey }

function dirtyKey(subjectId, termKey) {
  return subjectId + '\0' + termKey;
}

function syncWarn(message, err) {
  try {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[progress-sync] ' + message, err || '');
    }
  } catch (e) { /* ignore */ }
}

function normalizeApiBase(value) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '';
}

function metaApiBase() {
  try {
    if (typeof document !== 'undefined' && document && typeof document.querySelector === 'function') {
      const meta = document.querySelector('meta[name="ml-api-base"]');
      if (meta) {
        return normalizeApiBase(typeof meta.getAttribute === 'function' ? meta.getAttribute('content') : meta.content);
      }
    }
  } catch (e) { /* fall through */ }
  return '';
}

/** API base: auth.js export/global, window.ML_API_BASE, <meta name="ml-api-base">, else localhost dev default. */
function getApiBase() {
  if (authApiBase) return authApiBase;
  try {
    const w = typeof window !== 'undefined' ? window : null;
    if (w) {
      const fromGlobal = normalizeApiBase(w.ML_API_BASE) || normalizeApiBase(w.__ML_API_BASE__);
      if (fromGlobal) return fromGlobal;
    }
    const fromMeta = metaApiBase();
    if (fromMeta) return fromMeta;
    if (w) {
      const fromAuth = w.mlAuth && normalizeApiBase(w.mlAuth.API_BASE);
      if (fromAuth) return fromAuth;
      const host = w.location && w.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
        return 'http://localhost:5000';
      }
    }
  } catch (e) { /* fall through */ }
  return '';
}

function getAccessToken() {
  try {
    if (typeof authTokenFn === 'function') {
      const token = authTokenFn();
      if (typeof token === 'string' && token) return token;
    }
    const w = typeof window !== 'undefined' ? window : null;
    if (w && w.mlAuth && typeof w.mlAuth.getAccessToken === 'function') {
      const token = w.mlAuth.getAccessToken();
      if (typeof token === 'string' && token) return token;
    }
    if (w && typeof w.__mlGetAccessToken__ === 'function') {
      const token = w.__mlGetAccessToken__();
      if (typeof token === 'string' && token) return token;
    }
  } catch (e) { /* cookies-only auth still works */ }
  return null;
}

/** Lazily load auth.js for API_BASE/token/refresh accessors; never rejects. */
function ensureAuthModule() {
  if (authModulePromise) return authModulePromise;
  authModulePromise = (async () => {
    try {
      const mod = await import('./auth.js');
      if (mod && typeof mod.API_BASE === 'string') {
        const base = normalizeApiBase(mod.API_BASE);
        if (base) authApiBase = base;
      }
      const fn = mod && (mod.getAccessToken || mod.getToken || mod.getAuthToken);
      if (typeof fn === 'function') authTokenFn = fn;
      if (mod && typeof mod.refresh === 'function') authRefreshFn = mod.refresh;
    } catch (e) {
      // auth.js not landed / blocked: window globals + default base apply.
    }
  })();
  return authModulePromise;
}

/** Attempt one access-token refresh via auth.js; resolves to new token string or null (never throws). */
async function refreshAccessToken() {
  try {
    await ensureAuthModule();
    let fn = typeof authRefreshFn === 'function' ? authRefreshFn : null;
    if (!fn) {
      const w = typeof window !== 'undefined' ? window : null;
      if (w && w.mlAuth && typeof w.mlAuth.refresh === 'function') fn = w.mlAuth.refresh;
    }
    if (typeof fn !== 'function') return null;
    const token = await fn();
    return typeof token === 'string' && token ? token : null;
  } catch (e) {
    return null;
  }
}

/* Guests never touch the network: sync only runs with a session flag
   (set by auth.js on login) or an in-memory user/token. */
function hasSyncSession() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('ml-auth-session-v1') === '1') return true;
  } catch (e) { /* ignore */ }
  try {
    const w = typeof window !== 'undefined' ? window : null;
    if (w && w.mlAuth && typeof w.mlAuth.getCurrentUser === 'function' && w.mlAuth.getCurrentUser()) return true;
  } catch (e) { /* ignore */ }
  return !!getAccessToken();
}

async function syncFetch(path, options) {
  await ensureAuthModule();
  const buildInit = (token) => {
    const headers = Object.assign({}, (options && options.headers) || {});
    if (token) headers.Authorization = 'Bearer ' + token;
    return Object.assign({}, options, {
      credentials: 'include',
      headers
    });
  };
  const url = getApiBase() + path;
  const res = await fetch(url, buildInit(getAccessToken()));
  if (res && res.status === 401 && loggedInFlag !== false && hasSyncSession()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return fetch(url, buildInit(newToken));
    }
  }
  return res;
}

function markDirty(subjectId, termKey) {
  if (!isKey(subjectId) || !isKey(termKey)) return;
  dirtyTerms.set(dirtyKey(subjectId, termKey), { subjectId, termKey });
  scheduleFlush();
}

function scheduleFlush() {
  if (!syncInitialized) return;
  try {
    if (flushTimer !== null) clearTimeout(flushTimer);
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flushDirtyTerms().catch((e) => syncWarn('flush failed', e));
    }, SYNC_DEBOUNCE_MS);
  } catch (e) { /* timers unavailable: next write/online/login retries */ }
}

async function putTerm(subjectId, termKey, entry) {
  const res = await syncFetch('/api/progress/' + encodeURIComponent(subjectId) + '/' + encodeURIComponent(termKey), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: entry, clientUpdatedAt: entry.last })
  });
  if (res.status === 401) {
    loggedInFlag = false;
    return 'guest';
  }
  if (!res.ok) {
    syncWarn('PUT ' + subjectId + '/' + termKey + ' failed (HTTP ' + res.status + ')');
    return false;
  }
  return true;
}

/** PUT every queued term once; failures stay queued for online/next write. */
async function flushDirtyTerms() {
  if (flushPromise) return flushPromise;
  if (!dirtyTerms.size) return;
  if (loggedInFlag === false) return; // guest: no-op, keep queue
  if (!hasSyncSession()) return; // no session yet: keep queue, no network
  if (typeof fetch !== 'function') return;
  let done = false;
  const promise = (async () => {
    try {
      const pending = Array.from(dirtyTerms.values());
      for (const item of pending) {
        const store = readStore();
        const subject = getOwn(store.subjects, item.subjectId);
        const entry = subject ? getOwn(subject, item.termKey) : undefined;
        const key = dirtyKey(item.subjectId, item.termKey);
        if (!entry) { dirtyTerms.delete(key); continue; }
        let result;
        try {
          result = await putTerm(item.subjectId, item.termKey, entry);
        } catch (e) {
          syncWarn('PUT ' + item.subjectId + '/' + item.termKey + ' failed', e);
          return; // keep remaining queue for online/next write
        }
        if (result === 'guest') return; // keep queue
        if (result === true) {
          const now = readStore();
          const nowSubject = getOwn(now.subjects, item.subjectId);
          const nowEntry = nowSubject ? getOwn(nowSubject, item.termKey) : undefined;
          if (nowEntry && nowEntry.last === entry.last) dirtyTerms.delete(key);
        }
        // result===false: entry stays dirty, retried on next write/online
      }
    } catch (e) {
      syncWarn('flush failed', e);
    } finally {
      done = true;
      if (flushPromise === promise) flushPromise = null;
    }
  })();
  if (!done) flushPromise = promise;
  return promise;
}

/** Flush queued writes now (exported for integrations/tests). Never rejects. */
export function flushProgressSync() {
  return flushDirtyTerms().catch(() => undefined);
}

function serverSubjectsOf(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {};
  const subjects = getOwn(body, 'subjects');
  if (subjects && typeof subjects === 'object' && !Array.isArray(subjects)) return subjects;
  return body; // tolerate a bare subjects map
}

/**
 * Merge server subjects into a local store (pure-ish; writable for tests).
 * Per subject/term the entry with greater `last` wins; tie -> server.
 * With no second argument the current local store is the base.
 */
export function mergeServerProgress(serverSubjects, localStore) {
  const local = localStore !== undefined ? normalizeStore(localStore) : readStore();
  const server = normalizeStore({ subjects: serverSubjects || {} });
  const merged = emptyStore();
  const subjectIds = new Set([
    ...Object.keys(local.subjects),
    ...Object.keys(server.subjects)
  ]);
  for (const subjectId of subjectIds) {
    const localSubject = getOwn(local.subjects, subjectId) || {};
    const serverSubject = getOwn(server.subjects, subjectId) || {};
    const termKeys = new Set([...Object.keys(localSubject), ...Object.keys(serverSubject)]);
    const terms = {};
    for (const termKey of termKeys) {
      const localEntry = getOwn(localSubject, termKey);
      const serverEntry = getOwn(serverSubject, termKey);
      let winner;
      if (!serverEntry) winner = localEntry;
      else if (!localEntry) winner = serverEntry;
      else winner = serverEntry.last >= localEntry.last ? serverEntry : localEntry;
      if (winner) terms[termKey] = winner;
    }
    if (Object.keys(terms).length > 0) merged.subjects[subjectId] = terms;
  }
  return merged;
}

function dispatchProgressSynced(reason) {
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined'
      && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ml-progress-synced', { detail: { reason } }));
    }
  } catch (e) { /* best-effort */ }
}

/** GET /api/progress, merge (migration upload when server empty), dispatch. */
async function syncFromServer(reason) {
  if (typeof fetch !== 'function') return { ok: false, skipped: true };
  if (!hasSyncSession()) return { ok: false, skipped: true }; // guest: no network at all
  let res;
  try {
    res = await syncFetch('/api/progress');
  } catch (e) {
    syncWarn('GET /api/progress failed (offline?)', e);
    return { ok: false, offline: true };
  }
  if (res.status === 401) { loggedInFlag = false; return { ok: false, guest: true }; }
  if (!res.ok) {
    syncWarn('GET /api/progress failed (HTTP ' + res.status + ')');
    return { ok: false, status: res.status };
  }
  loggedInFlag = true;

  let body;
  try { body = await res.json(); } catch (e) { body = {}; }
  const serverSubjects = serverSubjectsOf(body);
  const server = normalizeStore({ subjects: serverSubjects });
  const local = readStore();
  const serverEmpty = Object.keys(server.subjects).length === 0;
  const merged = mergeServerProgress(serverSubjects, local);

  // Uploads: every local term when the server is empty (first-login
  // migration, clientUpdatedAt = entry.last), otherwise local-newer terms.
  const uploads = [];
  for (const subjectId of Object.keys(local.subjects)) {
    for (const termKey of Object.keys(local.subjects[subjectId])) {
      const localEntry = local.subjects[subjectId][termKey];
      const serverSubject = getOwn(server.subjects, subjectId);
      const serverEntry = serverSubject ? getOwn(serverSubject, termKey) : undefined;
      if (serverEmpty || !serverEntry || localEntry.last > serverEntry.last) {
        uploads.push({ subjectId, termKey, entry: localEntry });
      }
    }
  }

  const changed = JSON.stringify(merged) !== JSON.stringify(local);
  if (changed) {
    writeStore(merged, { skipDirty: true });
    dispatchProgressSynced(reason);
  }

  for (const upload of uploads) {
    let result;
    try {
      result = await putTerm(upload.subjectId, upload.termKey, upload.entry);
    } catch (e) {
      syncWarn('migration PUT ' + upload.subjectId + '/' + upload.termKey + ' failed', e);
      dirtyTerms.set(dirtyKey(upload.subjectId, upload.termKey), { subjectId: upload.subjectId, termKey: upload.termKey });
      continue;
    }
    if (result === 'guest') break;
    if (result === true) dirtyTerms.delete(dirtyKey(upload.subjectId, upload.termKey));
    else dirtyTerms.set(dirtyKey(upload.subjectId, upload.termKey), { subjectId: upload.subjectId, termKey: upload.termKey });
  }
  return { ok: true, changed, uploaded: uploads.length };
}

function isLogoutDetail(detail) {
  if (!detail || typeof detail !== 'object') return false;
  if (detail.loggedIn === false || detail.authenticated === false || detail.isLoggedIn === false) return true;
  if (detail.state === 'logged-out' || detail.state === 'logout' || detail.type === 'logout') return true;
  if (Object.prototype.hasOwnProperty.call(detail, 'user') && detail.user === null) return true;
  return false;
}

/**
 * Start server sync (idempotent): fetch+merge now, re-sync on
 * ml-auth-changed login, flush the write queue on 'online'.
 * Never throws; guest (401) is a silent no-op.
 */
export function initProgressSync() {
  if (syncInitialized) return syncPromise || Promise.resolve(undefined);
  syncInitialized = true;
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('ml-auth-changed', (event) => {
        try {
          if (isLogoutDetail(event && event.detail)) {
            loggedInFlag = false;
            return;
          }
          loggedInFlag = null;
          syncPromise = syncFromServer('auth-changed').catch((e) => syncWarn('sync failed', e));
        } catch (e) { syncWarn('auth-change handling failed', e); }
      });
      window.addEventListener('online', () => {
        flushDirtyTerms().catch((e) => syncWarn('online flush failed', e));
      });
    }
  } catch (e) { syncWarn('listener setup failed', e); }
  syncPromise = syncFromServer('init').catch((e) => syncWarn('initial sync failed', e));
  return syncPromise;
}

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

function writeStore(store, opts) {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    // Storage blocked or full — keep the app working without persistence.
    return false;
  }
  return true;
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
  markDirty(subjectId, termKey);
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

/**
 * First available term for a subject, in subject.terms key order
 * (termDefs order from the index), else the prelim fallback.
 * Tip hrefs use this so subjects without a prelim link correctly.
 */
function pickTerm(subject) {
  const fallback = { key: 'prelim', term: null };
  try {
    const terms = subject && subject.terms && typeof subject.terms === 'object' && !Array.isArray(subject.terms)
      ? subject.terms
      : null;
    if (!terms) return fallback;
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
  dirtyTerms.clear();
  try {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(STORAGE_KEY);
  } catch (e) {
    // Ignore blocked storage.
  }
}
