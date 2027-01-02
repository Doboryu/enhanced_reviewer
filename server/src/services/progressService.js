/* ============================================================
   PROGRESS SERVICE — per-user, per-subject, per-term sync.
   Spec: BACKEND_SPEC.md §1 (Progress model), §2 (GET/PUT /api/progress),
   §5.4 (this agent). Shape mirrors js/progress.js term entries.

   Merge semantics (frontend agent 9 MUST follow):
   - PUT body: { data: <term entry>, clientUpdatedAt: <ms number> }.
     clientUpdatedAt should be entry.last (Date.now() at write time).
     If omitted, falls back to a valid data.last > 0; else 400.
   - Last-write-wins PER TERM: the write is applied iff there is no
     stored doc, OR clientUpdatedAt >= stored doc's timestamps.updatedAt
     (falling back to stored clientUpdatedAt, then data.last, then 0).
   - Stale write -> HTTP 200 { applied:false, data:<existing data>, ... }
     and the stored doc is NOT touched. Client should adopt the
     returned data (it is newer).
   - Applied write -> HTTP 200 { applied:true, data:<sanitized input> }.
   - Equal timestamps apply (>=), so a same-ms rewrite wins; a retry of
     the exact same clientUpdatedAt after it landed may return
     applied:false with identical data (server updatedAt is >= it).
   - GET returns pure term data (no clientUpdatedAt inside data);
     clientUpdatedAt is stored on the doc only.
   ============================================================ */

// SYNC: keep in sync with SUBJECTS ids in js/data/subjects.js and
// TERMS keys there. Hardcoded server-side (server cannot import the
// browser modules reliably / they pull in per-subject data files).
export const SUBJECT_IDS = ['mobile', 'python', 'java', 'cpp', 'hci', 'platform'];
export const TERMS = ['prelim', 'midterm', 'prefinals', 'finals'];
export const LAST_VIEWS = ['', 'lessons', 'flashcards', 'quiz', 'lab'];
const DEFAULT_VIEW = 'lessons';
const MAX_LAST_VIEW_LEN = 32;
const MAX_ARRAY_LEN = 500; // body limit is 64kb (agent 1); backstop against Atlas M0 doc bloat.

export class ValidationError extends Error {
  constructor(details) {
    super(details?.length ? details.map((d) => `${(d.path || []).join('.')}: ${d.message}`).join('; ') : 'Validation failed');
    this.name = 'ValidationError';
    this.status = 400;
    this.code = 'VALIDATION_ERROR';
    this.details = details; // zod-style: [{ path: [...], message, code }]
  }
}

function detail(path, message, code = 'invalid_value') {
  return { path, message, code };
}

function toMs(value) {
  if (value instanceof Date) {
    const t = value.getTime();
    return Number.isFinite(t) ? t : null;
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
    const t = Date.parse(value);
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

/**
 * Strict validation + sanitization of one term entry (PUT payload).
 * Collects all errors, throws ValidationError (400) if any.
 * - lessons/flashKnown/labSteps: must be arrays if present; elements are
 *   sanitized (finite numbers >= 0 are truncated to ints, deduped, sorted
 *   ascending like js/progress.js normalizeIndices; negatives, NaN,
 *   infinities and non-numbers are dropped).
 * - quizBest/quizAttempts/quizTotal/last: finite numbers >= 0 if present
 *   (wrong type / negative / non-finite -> 400), preserved as-is.
 * - lastView: string <= 32 chars if present (any short string is accepted
 *   for future-safety, incl. ''); missing -> 'lessons'.
 * - Unknown extra keys are stripped. Missing fields get freshEntry defaults.
 */
export function validateTermData(raw, basePath = ['data']) {
  const details = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new ValidationError([detail(basePath, 'data must be a plain object term entry', 'invalid_type')]);
  }

  const sanitizeArray = (field) => {
    const value = raw[field];
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      details.push(detail([...basePath, field], `${field} must be an array of numbers`, 'invalid_type'));
      return [];
    }
    if (value.length > MAX_ARRAY_LEN) {
      details.push(detail([...basePath, field], `${field} exceeds ${MAX_ARRAY_LEN} entries`, 'too_big'));
    }
    const seen = new Set();
    for (const item of value) {
      if (typeof item === 'number' && Number.isFinite(item) && item >= 0) {
        seen.add(Math.trunc(item));
      }
      // dropped: negatives, NaN/Infinity, non-numbers (mirrors local normalize)
    }
    return Array.from(seen).sort((a, b) => a - b);
  };

  const sanitizeNumber = (field) => {
    const value = raw[field];
    if (value === undefined) return 0;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      details.push(detail([...basePath, field], `${field} must be a number >= 0`, 'invalid_type'));
      return 0;
    }
    return value;
  };

  let lastView = DEFAULT_VIEW;
  if (raw.lastView !== undefined) {
    if (typeof raw.lastView !== 'string') {
      details.push(detail([...basePath, 'lastView'], 'lastView must be a string', 'invalid_type'));
    } else if (raw.lastView.length > MAX_LAST_VIEW_LEN) {
      details.push(detail([...basePath, 'lastView'], `lastView must be at most ${MAX_LAST_VIEW_LEN} characters`, 'too_big'));
    } else {
      lastView = raw.lastView; // '' preserved when explicitly sent
    }
  }

  const data = {
    lessons: sanitizeArray('lessons'),
    flashKnown: sanitizeArray('flashKnown'),
    quizBest: sanitizeNumber('quizBest'),
    quizAttempts: sanitizeNumber('quizAttempts'),
    quizTotal: sanitizeNumber('quizTotal'),
    labSteps: sanitizeArray('labSteps'),
    last: sanitizeNumber('last'),
    lastView,
  };

  if (details.length) throw new ValidationError(details);
  return data;
}

/** Lenient version for data already stored (never throws; local-store semantics). */
export function sanitizeStoredTermData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { lessons: [], flashKnown: [], quizBest: 0, quizAttempts: 0, quizTotal: 0, labSteps: [], last: 0, lastView: DEFAULT_VIEW };
  }
  const indices = (v) => {
    if (!Array.isArray(v)) return [];
    const seen = new Set();
    for (const item of v) {
      if (typeof item === 'number' && Number.isFinite(item) && item >= 0) seen.add(Math.trunc(item));
    }
    return Array.from(seen).sort((a, b) => a - b);
  };
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  return {
    lessons: indices(raw.lessons),
    flashKnown: indices(raw.flashKnown),
    quizBest: num(raw.quizBest),
    quizAttempts: num(raw.quizAttempts),
    quizTotal: num(raw.quizTotal),
    labSteps: indices(raw.labSteps),
    last: num(raw.last),
    lastView: typeof raw.lastView === 'string' && raw.lastView.length <= MAX_LAST_VIEW_LEN ? raw.lastView : DEFAULT_VIEW,
  };
}

function parseClientUpdatedAt(value, sanitizedData) {
  const details = [];
  if (value === undefined || value === null || value === '') {
    if (sanitizedData && sanitizedData.last > 0) return Math.trunc(sanitizedData.last);
    throw new ValidationError([detail(['clientUpdatedAt'], 'clientUpdatedAt is required (number, ms epoch)', 'invalid_type')]);
  }
  if (typeof value === 'boolean' || (typeof value === 'object' && !(value instanceof Date))) {
    details.push(detail(['clientUpdatedAt'], 'clientUpdatedAt must be a number (ms epoch)', 'invalid_type'));
  }
  const ms = details.length ? null : toMs(value);
  if (ms === null || ms < 0) {
    details.push(detail(['clientUpdatedAt'], 'clientUpdatedAt must be a finite number >= 0', 'invalid_value'));
  }
  if (details.length) throw new ValidationError(details);
  return Math.trunc(ms);
}

function plainBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError([detail([], 'request body must be a JSON object { data, clientUpdatedAt }', 'invalid_type')]);
  }
  return body;
}

function docData(doc) {
  if (!doc || typeof doc !== 'object') return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return obj && typeof obj === 'object' ? obj : null;
}

/** Timestamp a stored write competes against: updatedAt, else clientUpdatedAt, else data.last. */
function storedWriteTime(doc) {
  const obj = docData(doc);
  if (!obj) return 0;
  const fromData = obj.data && typeof obj.data === 'object' ? obj.data.last : undefined;
  for (const candidate of [obj.updatedAt, obj.clientUpdatedAt, fromData]) {
    const ms = toMs(candidate);
    if (ms !== null && ms >= 0) return ms;
  }
  return 0;
}

function storedClientTime(doc, fallback) {
  const obj = docData(doc);
  if (!obj) return fallback;
  const ms = toMs(obj.clientUpdatedAt);
  return ms !== null && ms >= 0 ? Math.trunc(ms) : fallback;
}

/* ------------------------------------------------------------
   Repository adapter.
   Canonical repo (preferred, spec §1 Progress model):
     findByUserId(userId) -> Promise<doc[]>
     findByUserSubjectTerm(userId, subjectId, term) -> Promise<doc|null>
     upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt) -> Promise<doc>
   Agent 2's landed repo (repositories/progressRepository.js) uses
   getForUser / getTerm / upsertTerm with the same positional signatures;
   those names are first-class aliases here. Common alias names and
   1-object-arg vs positional calling conventions (by fn.length)
   are also tolerated.
   ------------------------------------------------------------ */

// Agent 2's landed repo is repositories/progressRepository.js exporting
// { getForUser, getTerm, upsertTerm, listByUser, deleteForUser } (default obj).
const LIST_NAMES = ['getForUser', 'listByUser', 'findByUserId', 'findByUser', 'getByUserId', 'listByUserId', 'findAllByUserId', 'getByUser'];
const FIND_NAMES = ['getTerm', 'findByUserSubjectTerm', 'findOneByUserSubjectTerm', 'getByUserSubjectTerm', 'findByUserIdSubjectTerm', 'getByUserIdSubjectTerm', 'findOneForUser', 'findForUser'];
const UPSERT_NAMES = ['upsertTerm', 'upsertByUserSubjectTerm', 'upsertForUser', 'saveForUser', 'setForUserTerm', 'putForUser', 'createOrUpdateForUser', 'updateByUserSubjectTerm', 'upsert', 'save'];

function pickMethod(repo, names) {
  for (const name of names) {
    if (repo && typeof repo[name] === 'function') return { name, fn: repo[name].bind(repo) };
  }
  return null;
}

function firstParamIsObjectArg(fn) {
  // Length-1 ambiguity: findByUserId(userId) [positional] vs findByUserId({userId}) [object].
  // Destructured first param or filter/query/options-style names mean object-arg.
  let src = '';
  try { src = fn.toString(); } catch { return false; }
  const arrow = src.match(/^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/);
  let first = '';
  if (arrow) {
    first = arrow[1].trim();
  } else {
    const parens = src.match(/\(([^)]*)\)/);
    first = parens ? parens[1].split(',')[0].trim() : '';
  }
  if (first.startsWith('{') || first.startsWith('[')) return true;
  return ['filter', 'query', 'options', 'args', 'input', 'params', 'criteria', 'obj', 'payload'].includes(first);
}

async function callRepo(fn, positional, objectArg) {
  if (fn.length === 0) return fn(objectArg);
  if (fn.length === 1) return firstParamIsObjectArg(fn) ? fn(objectArg) : fn(positional[0]);
  return fn(...positional.slice(0, Math.max(fn.length, 1)));
}

function normalizeList(result) {
  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.docs)) return result.docs;
  if (result && Array.isArray(result.items)) return result.items;
  if (result && Array.isArray(result.results)) return result.results;
  return [];
}

export function wrapProgressRepo(repo) {
  if (!repo || typeof repo !== 'object') {
    throw new Error('createProgressService requires a progressRepo');
  }
  return {
    async findByUserId(userId) {
      const picked = pickMethod(repo, LIST_NAMES);
      if (picked) return normalizeList(await callRepo(picked.fn, [userId], { userId }));
      if (typeof repo.find === 'function') return normalizeList(await callRepo(repo.find.bind(repo), [userId], { userId }));
      throw new Error('progressRepo: no list-by-user method (expected findByUserId(userId))');
    },
    async findByUserSubjectTerm(userId, subjectId, term) {
      const picked = pickMethod(repo, FIND_NAMES);
      if (picked) return (await callRepo(picked.fn, [userId, subjectId, term], { userId, subjectId, term })) || null;
      if (typeof repo.findOne === 'function') {
        return (await callRepo(repo.findOne.bind(repo), [{ userId, subjectId, term }], { userId, subjectId, term })) || null;
      }
      throw new Error('progressRepo: no find-by-user-subject-term method (expected findByUserSubjectTerm(userId, subjectId, term))');
    },
    async upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt) {
      const picked = pickMethod(repo, UPSERT_NAMES);
      if (!picked) throw new Error('progressRepo: no upsert method (expected upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt))');
      // Mongoose-model style: upsert(filter, update, options)
      if (picked.name === 'upsert' && picked.fn.length === 3) {
        return picked.fn(
          { userId, subjectId, term },
          { $set: { data, clientUpdatedAt } },
          { upsert: true, new: true },
        );
      }
      return callRepo(picked.fn, [userId, subjectId, term, data, clientUpdatedAt], { userId, subjectId, term, data, clientUpdatedAt });
    },
  };
}

/** Lazily load agent 2's repo (`repositories/progressRepo.js`) on first use. */
let lazyRepoPromise = null;
async function loadRealRepo() {
  if (!lazyRepoPromise) {
    lazyRepoPromise = (async () => {
      const candidates = ['../repositories/progressRepository.js', '../repositories/progressRepo.js'];
      let lastErr = null;
      for (const specifier of candidates) {
        let mod;
        try {
          mod = await import(specifier);
        } catch (err) {
          lastErr = err;
          continue;
        }
        const named = mod.progressRepo || mod.progressRepository || mod.repository || mod.repo;
        if (named && typeof named === 'object') return wrapProgressRepo(named);
        const factory = mod.createProgressRepository || mod.createProgressRepo || (typeof mod.default === 'function' ? mod.default : null);
        if (factory) {
          const made = factory();
          if (made && typeof made === 'object') return wrapProgressRepo(made);
        }
        if (mod.default && typeof mod.default === 'object') return wrapProgressRepo(mod.default);
        const Klass = mod.ProgressRepository || mod.ProgressRepo;
        if (Klass) return wrapProgressRepo(new Klass());
        throw new Error(`progress repo module ${specifier} exposes no usable repository export (canonical: progressRepo with findByUserId/findByUserSubjectTerm/upsertByUserSubjectTerm)`);
      }
      throw new Error(`Progress repository not landed yet (expected ${candidates.join(' or ')}): ${lastErr?.message || 'not found'}`);
    })();
  }
  return lazyRepoPromise;
}

const lazyProgressRepo = {
  async findByUserId(userId) { return (await loadRealRepo()).findByUserId(userId); },
  async findByUserSubjectTerm(userId, subjectId, term) { return (await loadRealRepo()).findByUserSubjectTerm(userId, subjectId, term); },
  async upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt) { return (await loadRealRepo()).upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt); },
};

/* ------------------------------------------------------------
   Service factory
   ------------------------------------------------------------ */

export function createProgressService({ progressRepo } = {}) {
  const repo = wrapProgressRepo(progressRepo || lazyProgressRepo);

  function validateSubjectTerm(subjectId, term) {
    const details = [];
    if (!SUBJECT_IDS.includes(subjectId)) {
      details.push(detail(['subjectId'], `subjectId must be one of: ${SUBJECT_IDS.join(', ')}`, 'invalid_enum'));
    }
    if (!TERMS.includes(term)) {
      details.push(detail(['term'], `term must be one of: ${TERMS.join(', ')}`, 'invalid_enum'));
    }
    if (details.length) throw new ValidationError(details);
  }

  /** GET /api/progress -> { subjects: { [subjectId]: { [term]: data } } } */
  async function getProgress(userId) {
    const docs = await repo.findByUserId(userId);
    const subjects = {};
    for (const rawDoc of docs || []) {
      const doc = docData(rawDoc);
      if (!doc) continue;
      if (!SUBJECT_IDS.includes(doc.subjectId) || !TERMS.includes(doc.term)) continue;
      if (!subjects[doc.subjectId]) subjects[doc.subjectId] = {};
      subjects[doc.subjectId][doc.term] = sanitizeStoredTermData(doc.data);
    }
    return { subjects };
  }

  /**
   * PUT /api/progress/:subjectId/:term
   * @returns {{applied:boolean, subjectId:string, term:string, data:object, clientUpdatedAt:number}}
   *   data is the winning (applied input, or existing stored) sanitized term entry.
   */
  async function putProgress(userId, subjectId, term, body) {
    validateSubjectTerm(subjectId, term);
    const payload = plainBody(body);
    const data = validateTermData(payload.data);
    const clientUpdatedAt = parseClientUpdatedAt(payload.clientUpdatedAt, data);

    const existing = await repo.findByUserSubjectTerm(userId, subjectId, term);
    if (existing) {
      const existingObj = docData(existing);
      if (clientUpdatedAt < storedWriteTime(existing)) {
        return {
          applied: false,
          subjectId,
          term,
          data: sanitizeStoredTermData(existingObj?.data),
          clientUpdatedAt: storedClientTime(existing, storedWriteTime(existing)),
        };
      }
    }

    await repo.upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt);
    return { applied: true, subjectId, term, data, clientUpdatedAt };
  }

  return { getProgress, putProgress, validateSubjectTerm, validateTermData };
}

/** Default instance (lazy real repo; tests inject a fake via the factory). */
export const progressService = createProgressService({ progressRepo: lazyProgressRepo });
export const defaultProgressService = progressService;
export default progressService;
