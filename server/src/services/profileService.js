// Profile service: GET/PATCH /api/me.
// Factory pattern for tests: createProfileService({ userRepo }) with a fake repo.
// Default repo is resolved lazily (repositories/userRepository.js if present,
// else the Mongoose User model) so this file works before agent 2 lands and
// with injected fakes in tests — no live DB needed for unit tests.
//
// Expected userRepo interface (any of these method-name aliases are accepted):
//   findById(id) -> user|null
//   findByUsername(username) -> user|null
//   update(id, patch) -> updated user (if it returns null/undefined, we refetch)
//   listAll()/findAll()/listUsers() -> user[]   (used by adminService)

import bcrypt from 'bcrypt';
import { SECURITY_QUESTION_KEYS } from '../models/User.js';
import { normalizeSecurityAnswer } from './authService.js';

export const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
export const COLOR_TEMPLATES = [
  'classic',
  'sky',
  'ocean',
  'forest',
  'berry',
  'sunset',
  'sepia',
  'mono',
  'crimson',
  'citrus',
  'violet',
  'slate',
];
const PATCHABLE_FIELDS = ['displayName', 'username', 'colorTemplate', 'securityQuestionKey', 'securityAnswer'];

/** Error carrying both .status and .statusCode (agent 1's errorHandler may read either). */
export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.statusCode = status;
    if (code) this.code = code;
  }
}

const validationError = (message) => new HttpError(400, message, 'VALIDATION_ERROR');

/** Public shape for /api/me — exactly the spec §2 fields, never secrets. */
export function toPublicUser(user, { includeCreatedAt = false } = {}) {
  const out = {
    id: String(user.id ?? user._id ?? ''),
    email: user.email ?? '',
    username: user.username ?? '',
    displayName: typeof user.displayName === 'string' ? user.displayName : null,
    role: user.role ?? 'student',
    colorTemplate: user.colorTemplate ?? 'classic',
    hasSecurityQuestion: Boolean(user.securityQuestionKey),
    securityQuestionKey: user.securityQuestionKey ?? null,
  };
  if (includeCreatedAt) {
    out.createdAt = user.createdAt instanceof Date
      ? user.createdAt.toISOString()
      : (user.createdAt ?? null);
  }
  return out;
}

function pick(obj, names) {
  for (const name of names) {
    if (obj && typeof obj[name] === 'function') return obj[name].bind(obj);
  }
  return null;
}

/** Normalize any repo-ish object (real repo, fake, or class instance) to our interface. */
export function wrapUserRepo(repo) {
  if (!repo) throw new Error('wrapUserRepo: repo is required');
  const findById = pick(repo, ['findById', 'getById', 'findByID', 'findOneById']);
  const findByUsername = pick(repo, ['findByUsername', 'getByUsername', 'findByUserName']);
  const update = pick(repo, ['update', 'updateById', 'updateFields', 'patch', 'updateUser']);
  const listAll = pick(repo, ['listAll', 'findAll', 'listUsers', 'findAllUsers', 'list', 'getAll']);
  // Agent 2's repo paginates in MongoDB via listStudents({search,page,limit}).
  const listStudents = pick(repo, ['listStudents']);
  // A repo may expose a Mongoose-style `save(user)` instead of update(id, patch);
  // that alias is handled by callers via updateUser below when update is absent.
  const save = pick(repo, ['save']);
  return {
    async findById(id) {
      if (!findById) throw new Error('userRepo.findById is not implemented');
      return findById(id);
    },
    async findByUsername(username) {
      if (!findByUsername) throw new Error('userRepo.findByUsername is not implemented');
      return findByUsername(username);
    },
    async findAll() {
      if (!listAll) throw new Error('userRepo list method (listAll/findAll/listUsers) is not implemented');
      return listAll();
    },
    // Null when the underlying repo has no DB-level student listing; the
    // admin service then falls back to in-memory filter/paginate over findAll().
    listStudents: listStudents
      ? async ({ search = '', page = 1, limit = 20 } = {}) => {
          const r = (await listStudents({ search, page, limit })) ?? {};
          return { users: r.users ?? r.items ?? [], total: r.total ?? 0, page: r.page ?? page, limit: r.limit ?? limit };
        }
      : null,
    async update(id, patch) {
      if (update) {
        const result = await update(id, patch);
        if (result && typeof result === 'object') return result;
        return findById ? findById(id) : result;
      }
      if (save && findById) {
        const user = await findById(id);
        if (!user) return null;
        Object.assign(user, patch);
        const saved = await save(user);
        return saved && typeof saved === 'object' ? saved : user;
      }
      throw new Error('userRepo.update is not implemented');
    },
  };
}

async function resolveRepoExport(mod, names) {
  for (const name of names) {
    const value = mod[name];
    if (value == null) continue;
    if (typeof value === 'function') {
      try { return new value(); } catch { return value; }
    }
    return value;
  }
  return null;
}

/** Lazily build the default user repo from agent 2's repository, else the User model. */
export async function defaultUserRepo() {
  try {
    const repoMod = await import('../repositories/userRepository.js');
    const repo = await resolveRepoExport(repoMod, ['userRepository', 'UserRepository', 'default']);
    if (repo) return wrapUserRepo(repo);
  } catch { /* repository not landed yet — fall through to the model */ }
  const modelMod = await import('../models/User.js');
  const User = modelMod.default ?? modelMod.User;
  if (!User) throw new Error('Cannot resolve User model or userRepository');
  const lean = async (query) => {
    const q = query;
    return q && typeof q.lean === 'function' ? q.lean() : q;
  };
  return wrapUserRepo({
    findById: (id) => lean(User.findById(id)),
    findByUsername: (username) => lean(User.findOne({ username })),
    listAll: () => lean(User.find({})),
    update: async (id, patch) => lean(User.findByIdAndUpdate(id, patch, { new: true })),
  });
}

function sameId(a, b) {
  return String(a ?? '') === String(b ?? '');
}

/**
 * Plain (non-zod) validation mirroring patchMeSchema in middleware/validate.js,
 * so the service is safe even if a route forgets the middleware. Strict:
 * unknown keys (role/email/password/...) and empty patches are rejected.
 */
export function validatePatchMe(patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    throw validationError('Body must be a JSON object');
  }
  const unknown = Object.keys(patch).filter((k) => !PATCHABLE_FIELDS.includes(k));
  if (unknown.length) {
    throw validationError(`Unknown or forbidden field(s): ${unknown.join(', ')}`);
  }
  const clean = {};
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
  if (patch.username !== undefined) {
    if (typeof patch.username !== 'string' || !USERNAME_REGEX.test(patch.username)) {
      throw validationError('username must match /^[a-z0-9_]{3,24}$/');
    }
    clean.username = patch.username;
  }
  if (patch.colorTemplate !== undefined) {
    if (!COLOR_TEMPLATES.includes(patch.colorTemplate)) {
      throw validationError(`colorTemplate must be one of: ${COLOR_TEMPLATES.join(', ')}`);
    }
    clean.colorTemplate = patch.colorTemplate;
  }
  const hasSecKey = patch.securityQuestionKey !== undefined;
  const hasSecAns = patch.securityAnswer !== undefined;
  if (hasSecKey || hasSecAns) {
    if (!hasSecKey || !hasSecAns) {
      throw validationError('Both securityQuestionKey and securityAnswer must be provided together');
    }
    if (!SECURITY_QUESTION_KEYS.includes(patch.securityQuestionKey)) {
      throw validationError(`securityQuestionKey must be one of: ${SECURITY_QUESTION_KEYS.join(', ')}`);
    }
    if (typeof patch.securityAnswer !== 'string') {
      throw validationError('securityAnswer must be a string');
    }
    const normAns = normalizeSecurityAnswer(patch.securityAnswer);
    if (normAns.length < 2 || normAns.length > 100) {
      throw validationError('securityAnswer must be between 2 and 100 characters');
    }
    clean.securityQuestionKey = patch.securityQuestionKey;
    clean.securityAnswer = normAns;
  }
  if (!Object.keys(clean).length) throw validationError('No updatable fields provided');
  return clean;
}

export function createProfileService({ userRepo, bcryptRounds = 12 } = {}) {
  let repoPromise = null;
  const repo = () => {
    if (userRepo) return Promise.resolve(wrapUserRepo(userRepo));
    repoPromise ??= defaultUserRepo();
    return repoPromise;
  };

  return {
    /** Fresh fetch by id; returns the safe public shape only. */
    async getMe(userId) {
      const user = await (await repo()).findById(userId);
      if (!user) throw new HttpError(404, 'User not found', 'NOT_FOUND');
      return toPublicUser(user);
    },

    /** Patch displayName/username/colorTemplate. 409 on duplicate username (excl. self). */
    async patchMe(userId, patch) {
      const clean = validatePatchMe(patch);
      const r = await repo();
      const existingUser = await r.findById(userId);
      if (!existingUser) throw new HttpError(404, 'User not found', 'NOT_FOUND');
      if (clean.username !== undefined && clean.username !== existingUser.username) {
        const taken = await r.findByUsername(clean.username.toLowerCase());
        if (taken && !sameId(taken.id ?? taken._id, existingUser.id ?? existingUser._id)) {
          throw new HttpError(409, 'Username is already taken', 'USERNAME_TAKEN');
        }
      }
      if (clean.securityAnswer !== undefined) {
        clean.securityAnswerHash = await bcrypt.hash(clean.securityAnswer, bcryptRounds);
        delete clean.securityAnswer;
      }
      const updated = await r.update(userId, clean);
      if (!updated) throw new HttpError(404, 'User not found', 'NOT_FOUND');
      return toPublicUser(updated);
    },
  };
}

// Default singleton (lazy: no DB/model import until first use).
export const profileService = createProfileService();
export default profileService;
