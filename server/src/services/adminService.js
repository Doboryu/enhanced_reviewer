// Admin service: student list / detail / patch (requireAdmin enforced in routes
// AND re-checked here against the actor, so service-level tests can cover 403).
// Factory pattern: createAdminService({ userRepo, progressRepo }) with fakes.
//
// Expected progressRepo interface (aliases accepted):
//   findByUser(userId) | listByUser | findByUserId | getByUser -> Progress doc[]
// Docs: { subjectId, term, data, clientUpdatedAt?, updatedAt? } (or a
// { subjects: { [subjectId]: { [term]: data } } } map — both are normalized).
//
// subjectsStarted is counts-based ONLY: the server has no subject lesson totals
// (those live in the frontend subjects index), so no overallPct is invented.
// Shape per subject: { subjectId, terms, lessonsDone, flashKnown, labSteps,
//   quizBest, quizTotal, quizAttempts, lastActive, bestTerm }
//   - lessonsDone/flashKnown/labSteps: summed deduped index counts across terms
//   - quizBest/quizTotal: from the term with the highest quizBest
//     (tie: higher quizTotal, then later activity)
//   - bestTerm: term with most activity = lessons+flashKnown+labSteps counts
//     (tie: higher quizBest, then later activity); null if no term has activity
//   - lastActive: max(data.last, clientUpdatedAt, updatedAt) as ISO string, or null

import {
  HttpError,
  toPublicUser,
  wrapUserRepo,
  defaultUserRepo,
} from './profileService.js';

export { HttpError };

const ADMIN_PATCHABLE = ['role', 'displayName'];
const TERMS = ['prelim', 'midterm', 'prefinals', 'finals'];

const validationError = (message) => new HttpError(400, message, 'VALIDATION_ERROR');
const forbidden = () => new HttpError(403, 'Admin access required', 'FORBIDDEN');

/* ---------------------------------------------------------------- helpers */

function assertAdmin(actor) {
  if (!actor || actor.role !== 'admin') throw forbidden();
}

const actorId = (actor) => String(actor?.id ?? actor?._id ?? actor?.userId ?? '');

function toCount(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0;
}

function normIndices(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((i) => Number.isInteger(i) && i >= 0))].sort((a, b) => a - b);
}

function toTime(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && value) {
    const t = Date.parse(value);
    return Number.isFinite(t) ? t : 0;
  }
  return 0;
}

/** Sanitize one term entry to exactly the progress-API data shape (mirrors frontend normalizeEntry). */
export function sanitizeTermData(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  return {
    lessons: normIndices(r.lessons),
    flashKnown: normIndices(r.flashKnown),
    quizBest: num(r.quizBest),
    quizAttempts: num(r.quizAttempts),
    quizTotal: num(r.quizTotal),
    labSteps: normIndices(r.labSteps),
    last: num(r.last),
    lastView: typeof r.lastView === 'string' && r.lastView ? r.lastView : 'lessons',
  };
}

/** Normalize repo output (doc array OR {subjects:{...}} map) to [{subjectId, term, data, clientUpdatedAt, updatedAt}]. */
export function normalizeProgressDocs(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .filter((d) => d && typeof d === 'object' && typeof d.subjectId === 'string')
      .map((d) => ({
        subjectId: d.subjectId,
        term: typeof d.term === 'string' ? d.term : '',
        data: sanitizeTermData(d.data ?? {}),
        clientUpdatedAt: d.clientUpdatedAt ?? null,
        updatedAt: d.updatedAt ?? null,
      }));
  }
  if (typeof raw === 'object' && raw.subjects && typeof raw.subjects === 'object') {
    const docs = [];
    for (const [subjectId, terms] of Object.entries(raw.subjects)) {
      if (!terms || typeof terms !== 'object') continue;
      for (const [term, data] of Object.entries(terms)) {
        docs.push({ subjectId, term, data: sanitizeTermData(data), clientUpdatedAt: null, updatedAt: null });
      }
    }
    return docs;
  }
  return [];
}

function docTime(doc) {
  return Math.max(toTime(doc.data?.last), toTime(doc.clientUpdatedAt), toTime(doc.updatedAt));
}

/** Aggregate one subject's term docs into the subjectsStarted summary entry. */
export function summarizeSubject(subjectId, docs) {
  const names = [...new Set(docs.map((d) => d.term).filter(Boolean))]
    .sort((a, b) => termOrder(a) - termOrder(b));
  let lessonsDone = 0;
  let flashKnown = 0;
  let labSteps = 0;
  let quizAttempts = 0;
  let quizBest = 0;
  let quizTotal = 0;
  let quizBestTime = -1;
  let bestTerm = null;
  let bestScore = -1;
  let bestQuiz = -1;
  let bestTime = -1;
  let lastActiveMs = 0;

  for (const doc of docs) {
    const d = doc.data;
    lessonsDone += d.lessons.length;
    flashKnown += d.flashKnown.length;
    labSteps += d.labSteps.length;
    quizAttempts += d.quizAttempts;
    const t = docTime(doc);
    if (t > lastActiveMs) lastActiveMs = t;

    // quizBest/quizTotal: term with highest quizBest (tie: quizTotal, then activity time)
    const betterQuiz =
      d.quizBest > quizBest ||
      (d.quizBest === quizBest && d.quizTotal > quizTotal) ||
      (d.quizBest === quizBest && d.quizTotal === quizTotal && t > quizBestTime);
    if (betterQuiz) {
      quizBest = d.quizBest;
      quizTotal = d.quizTotal;
      quizBestTime = t;
    }

    const score = d.lessons.length + d.flashKnown.length + d.labSteps.length;
    const betterTerm =
      score > bestScore ||
      (score === bestScore && d.quizBest > bestQuiz) ||
      (score === bestScore && d.quizBest === bestQuiz && t > bestTime);
    if (betterTerm && doc.term) {
      bestScore = score;
      bestQuiz = d.quizBest;
      bestTime = t;
      bestTerm = doc.term;
    }
  }
  if (bestScore <= 0) bestTerm = null;

  return {
    subjectId,
    terms: names,
    lessonsDone,
    flashKnown,
    labSteps,
    quizBest,
    quizTotal,
    quizAttempts,
    lastActive: lastActiveMs > 0 ? new Date(lastActiveMs).toISOString() : null,
    bestTerm,
  };
}

function termOrder(term) {
  const i = TERMS.indexOf(term);
  return i === -1 ? TERMS.length : i;
}

export function summarizeSubjects(docs) {
  const bySubject = new Map();
  for (const doc of docs) {
    if (!bySubject.has(doc.subjectId)) bySubject.set(doc.subjectId, []);
    bySubject.get(doc.subjectId).push(doc);
  }
  return [...bySubject.entries()]
    .map(([subjectId, subjectDocs]) => summarizeSubject(subjectId, subjectDocs))
    .sort((a, b) => a.subjectId.localeCompare(b.subjectId));
}

/** Plain validation mirroring patchAdminStudentSchema (strict; email rejected). */
export function validatePatchAdminStudent(patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    throw validationError('Body must be a JSON object');
  }
  const unknown = Object.keys(patch).filter((k) => !ADMIN_PATCHABLE.includes(k));
  if (unknown.length) {
    throw validationError(`Unknown or forbidden field(s): ${unknown.join(', ')}`);
  }
  const clean = {};
  if (patch.role !== undefined) {
    if (patch.role !== 'student' && patch.role !== 'admin') {
      throw validationError("role must be 'student' or 'admin'");
    }
    clean.role = patch.role;
  }
  if (patch.displayName !== undefined) {
    if (patch.displayName === null) {
      clean.displayName = null; // cleared (e.g. empty string transformed by validation)
    } else if (typeof patch.displayName !== 'string') {
      throw validationError('displayName must be a string');
    } else {
      const v = patch.displayName.trim();
      if (v.length > 60) throw validationError('displayName must be at most 60 characters after trimming');
      clean.displayName = v === '' ? null : v; // empty clears the name
    }
  }
  if (!Object.keys(clean).length) throw validationError('No updatable fields provided');
  return clean;
}

function normalizePagination({ page, limit } = {}) {
  const p = Number.isFinite(Number(page)) && Number(page) >= 1 ? Math.trunc(Number(page)) : 1;
  const lRaw = Number(limit);
  const l = Number.isFinite(lRaw) && lRaw >= 1 ? Math.min(100, Math.trunc(lRaw)) : 20;
  return { page: p, limit: l };
}

/* ------------------------------------------------------------------ repos */

function pick(obj, names) {
  for (const name of names) {
    if (obj && typeof obj[name] === 'function') return obj[name].bind(obj);
  }
  return null;
}

export function wrapProgressRepo(repo) {
  const findByUser = pick(repo, ['findByUser', 'listByUser', 'getForUser', 'findByUserId', 'getByUser', 'findAllByUser', 'listByUserId']);
  return {
    async findByUser(userId) {
      if (!findByUser) throw new Error('progressRepo.findByUser is not implemented');
      return normalizeProgressDocs(await findByUser(userId));
    },
  };
}

async function defaultProgressRepo() {
  try {
    const repoMod = await import('../repositories/progressRepository.js');
    for (const name of ['progressRepository', 'ProgressRepository', 'default']) {
      const value = repoMod[name];
      if (value == null) continue;
      const instance = typeof value === 'function' ? new value() : value;
      return wrapProgressRepo(instance);
    }
  } catch { /* fall through to model */ }
  const modelMod = await import('../models/Progress.js');
  const Progress = modelMod.default ?? modelMod.Progress;
  if (!Progress) throw new Error('Cannot resolve Progress model or progressRepository');
  return wrapProgressRepo({
    findByUser: async (userId) => {
      const q = Progress.find({ userId });
      return q && typeof q.lean === 'function' ? q.lean() : q;
    },
  });
}

/* ---------------------------------------------------------------- service */

export function createAdminService({ userRepo, progressRepo } = {}) {
  let usersPromise = null;
  let progressPromise = null;
  const users = () => {
    if (userRepo) return Promise.resolve(wrapUserRepo(userRepo));
    usersPromise ??= defaultUserRepo();
    return usersPromise;
  };
  const progress = () => {
    if (progressRepo) return Promise.resolve(wrapProgressRepo(progressRepo));
    progressPromise ??= defaultProgressRepo();
    return progressPromise;
  };

  async function subjectsStartedFor(userId, progRepo) {
    const docs = await progRepo.findByUser(userId);
    return summarizeSubjects(docs);
  }

  return {
    /**
     * GET /api/admin/students — students ONLY (admins excluded).
     * Sort: createdAt desc (tie: username asc). Search: case-insensitive
     * substring over username/displayName/email.
     * Returns { items, total, page, limit, pages } where pages = ceil(total/limit).
     */
    async listStudents(actor, { search = '', page = 1, limit = 20 } = {}) {
      assertAdmin(actor);
      const { page: pg, limit: lim } = normalizePagination({ page, limit });
      const q = String(search ?? '').trim().toLowerCase();
      const r = await users();
      let slice;
      let total;
      if (typeof r.listStudents === 'function') {
        // Agent 2's repo filters/paginates in MongoDB (students only, createdAt desc).
        const listed = await r.listStudents({ search: q, page: pg, limit: lim });
        slice = listed.users;
        total = listed.total;
      } else {
        // Fallback (fakes / repos without listStudents): same semantics in memory.
        const all = (await r.findAll()) ?? [];
        const students = all.filter((u) => (u.role ?? 'student') === 'student');
        const matched = q
          ? students.filter((u) =>
              [u.username, u.displayName, u.email].some((v) =>
                typeof v === 'string' && v.toLowerCase().includes(q)))
          : students;
        const sorted = [...matched].sort((a, b) => {
          const dt = toTime(b.createdAt) - toTime(a.createdAt);
          if (dt !== 0) return dt;
          return String(a.username ?? '').localeCompare(String(b.username ?? ''));
        });
        total = sorted.length;
        slice = sorted.slice((pg - 1) * lim, pg * lim);
      }
      const pages = total === 0 ? 0 : Math.ceil(total / lim);
      const progRepo = await progress();
      const items = [];
      for (const u of slice) {
        items.push({
          ...toPublicUser(u, { includeCreatedAt: true }),
          subjectsStarted: await subjectsStartedFor(u.id ?? u._id, progRepo),
        });
      }
      return { items, total, page: pg, limit: lim, pages };
    },

    /**
     * GET /api/admin/students/:id ->
     * { user:{...public+createdAt}, subjectsStarted:[...],
     *   progress:{ subjects:{ [subjectId]: { [term]: sanitizedData } } } }
     */
    async getStudent(actor, targetId) {
      assertAdmin(actor);
      const target = await (await users()).findById(targetId);
      if (!target) throw new HttpError(404, 'Student not found', 'NOT_FOUND');
      const docs = await (await progress()).findByUser(targetId);
      const subjects = {};
      for (const doc of docs) {
        (subjects[doc.subjectId] ??= {})[doc.term] = doc.data;
      }
      return {
        user: toPublicUser(target, { includeCreatedAt: true }),
        subjectsStarted: summarizeSubjects(docs),
        progress: { subjects },
      };
    },

    /**
     * PATCH /api/admin/students/:id { role?, displayName? }.
     * Self-demotion (admin -> student on own id) -> 409 SELF_DEMOTION_FORBIDDEN.
     * Email/unknown keys -> 400 (validatePatchAdminStudent).
     */
    async patchStudent(actor, targetId, patch) {
      assertAdmin(actor);
      const clean = validatePatchAdminStudent(patch);
      const r = await users();
      const target = await r.findById(targetId);
      if (!target) throw new HttpError(404, 'Student not found', 'NOT_FOUND');
      if (clean.role === 'student' && sameId(actorId(actor), targetId)
          && (target.role ?? 'student') === 'admin') {
        throw new HttpError(409, 'Administrators cannot demote themselves', 'SELF_DEMOTION_FORBIDDEN');
      }
      const updated = await r.update(targetId, clean);
      if (!updated) throw new HttpError(404, 'Student not found', 'NOT_FOUND');
      return toPublicUser(updated, { includeCreatedAt: true });
    },
  };
}

function sameId(a, b) {
  return String(a ?? '') === String(b ?? '');
}

export const adminService = createAdminService();
export default adminService;
