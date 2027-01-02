import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../middleware/authGuard.js';
import { SECURITY_QUESTIONS, SECURITY_QUESTION_KEYS } from '../models/User.js';

export { SECURITY_QUESTIONS, SECURITY_QUESTION_KEYS };

export function normalizeSecurityAnswer(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export class AuthError extends Error {
  constructor(message, status = 400, code) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    if (code) this.code = code;
  }
}

/**
 * Canonical user-repository interface this service needs (spec §1/§5.2).
 * Agent 2's landed repository (repositories/userRepository.js, default
 * export object) is adapted to this by normalizeUserRepo():
 *   findByEmail / findByEmailForAuth (+passwordHash +refreshTokenHash)
 *   findById / findByIdForAuth, findByUsername, findByGoogleId
 *   create(data), updateFields(id, patch)   [their updateById]
 *   setRefreshHash(id, hash) / clearRefreshHash(id)
 * A fake repo in tests only has to implement the canonical names:
 *   findByEmail, findById, findByUsername, findByGoogleId, create,
 *   updateById(id, patch), optionally findByEmailForAuth/findByIdForAuth/
 *   setRefreshTokenHash (fallbacks are used when the *ForAuth variants
 *   are absent).
 */
export const USER_REPO_INTERFACE = [
  'findByEmail', 'findById', 'findByUsername', 'findByGoogleId', 'create', 'updateById',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-z0-9_]{3,24}$/;
export const DEFAULT_MAX_USERS = 2000;

export function resolveMaxUsers(raw) {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_MAX_USERS;
  const n = Number(raw);
  if (Number.isFinite(n) && n >= 0) return Math.trunc(n);
  return DEFAULT_MAX_USERS;
}

function pickMethod(raw, names) {
  for (const name of names) {
    if (typeof raw[name] === 'function') return raw[name].bind(raw);
  }
  return null;
}

function resolveRepo(raw) {
  if (!raw) throw new Error('userRepo is required');
  if (typeof raw === 'function') {
    try {
      return new raw();
    } catch {
      return raw;
    }
  }
  return raw;
}

/** Adapt agent 2's repository (unknown exact export/method names) to the canonical interface. */
export function normalizeUserRepo(rawInput) {
  const raw = resolveRepo(rawInput);
  const findByEmail = pickMethod(raw, ['findByEmail', 'getByEmail', 'findOneByEmail']);
  const findByEmailForAuth = pickMethod(raw, ['findByEmailForAuth']);
  const findById = pickMethod(raw, ['findById', 'getById', 'findOneById']);
  const findByIdForAuth = pickMethod(raw, ['findByIdForAuth']);
  const findByUsername = pickMethod(raw, ['findByUsername', 'getByUsername', 'findOneByUsername']);
  const findByUsernameForAuth = pickMethod(raw, ['findByUsernameForAuth']);
  const findByGoogleId = pickMethod(raw, ['findByGoogleId', 'getByGoogleId', 'findOneByGoogleId']);
  const create = pickMethod(raw, ['create', 'createUser', 'insert', 'add']);
  const countUsers = pickMethod(raw, ['countUsers', 'count', 'countDocuments']);
  const updateById = pickMethod(raw, ['updateById', 'updateFields', 'update', 'updateUser', 'findByIdAndUpdate']);
  const updatePassword = pickMethod(raw, ['updatePassword']);
  const setRefresh = pickMethod(raw, ['setRefreshTokenHash', 'updateRefreshTokenHash', 'setRefreshHash']);
  const clearRefresh = pickMethod(raw, ['clearRefreshTokenHash', 'clearRefreshHash']);

  const missing = [];
  if (!findByEmail) missing.push('findByEmail');
  if (!findById) missing.push('findById');
  if (!findByUsername) missing.push('findByUsername');
  if (!create) missing.push('create');
  if (!updateById && !setRefresh) missing.push('updateById (or setRefreshTokenHash)');
  if (missing.length) {
    throw new Error(
      `userRepo is missing required method(s): ${missing.join(', ')}. ` +
      `Expected interface: ${USER_REPO_INTERFACE.join(', ')} (aliases getBy*/createUser/update also accepted).`,
    );
  }

  const wrap = (fn) => async (...args) => (fn ? ((await fn(...args)) ?? null) : null);
  const normalized = {
    findByEmail: wrap(findByEmail),
    // Agent 2 excludes passwordHash/refreshTokenHash (select:false) from
    // plain finders; auth flows must use the *ForAuth variants when present.
    findByEmailForAuth: findByEmailForAuth ? wrap(findByEmailForAuth) : null,
    findById: wrap(findById),
    findByIdForAuth: findByIdForAuth ? wrap(findByIdForAuth) : null,
    findByUsername: wrap(findByUsername),
    findByUsernameForAuth: findByUsernameForAuth ? wrap(findByUsernameForAuth) : null,
    findByGoogleId: wrap(findByGoogleId),
    async create(data) {
      return create(data);
    },
    countUsers: countUsers ? async () => Number(await countUsers()) : null,
    async updateById(id, patch) {
      if (!updateById) throw new Error('userRepo has no updateById/updateFields/update method');
      return (await updateById(id, patch)) ?? null;
    },
    async updatePassword(id, passwordHash) {
      if (updatePassword) return (await updatePassword(id, passwordHash)) ?? null;
      await normalized.updateById(id, { passwordHash });
      return normalized.setRefreshTokenHash(id, null);
    },
    async setRefreshTokenHash(id, hash) {
      if (hash === null && clearRefresh) return (await clearRefresh(id)) ?? null;
      if (setRefresh) return (await setRefresh(id, hash)) ?? null;
      return normalized.updateById(id, { refreshTokenHash: hash });
    },
  };
  return normalized;
}

/** Refresh tokens are high-entropy; a fast SHA-256 hash is fine at rest. */
export function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function timingSafeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function slugifyUsername(input) {
  let s = String(input ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24)
    .replace(/_+$/g, '');
  if (s.length < 3) s = `${s}user`.slice(0, 24);
  return s && USERNAME_RE.test(s) ? s : 'user';
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: String(user.id ?? user._id ?? ''),
    email: user.email ?? null,
    username: user.username,
    displayName: user.displayName ?? null,
    role: user.role ?? 'student',
    colorTemplate: user.colorTemplate ?? 'classic',
    hasSecurityQuestion: Boolean(user.securityQuestionKey),
    securityQuestionKey: user.securityQuestionKey ?? null,
  };
}

/** Password strength rules shared with the registration checklist UI. */
export function passwordChecklist(password) {
  const pw = typeof password === 'string' ? password : '';
  return {
    length: pw.length >= 8 && pw.length <= 128,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
}

function isDuplicateKeyError(err) {
  return err?.code === 11000 || /duplicate key|E11000/i.test(err?.message ?? '');
}

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function createAuthService({ userRepo, secret, bcryptRounds = 12, maxUsers } = {}) {
  if (!userRepo) {
    throw new Error('createAuthService requires { userRepo } — see USER_REPO_INTERFACE');
  }
  const repo = normalizeUserRepo(userRepo);

  async function assertRegistrationOpen() {
    const cap = resolveMaxUsers(maxUsers !== undefined ? maxUsers : process.env.MAX_USERS);
    if (cap <= 0 || !repo.countUsers) return;
    const total = await repo.countUsers();
    if (total >= cap) {
      throw new AuthError('Registration is currently closed', 503, 'REGISTRATION_CLOSED');
    }
  }

  let dummyHashPromise = null;
  const dummyHash = () => {
    dummyHashPromise ??= bcrypt.hash(crypto.randomBytes(32).toString('hex'), bcryptRounds);
    return dummyHashPromise;
  };

  async function uniqueUsernameForEmail(email) {
    const base = slugifyUsername(String(email).split('@')[0]);
    for (let i = 0; i < 100; i += 1) {
      const suffix = i === 0 ? '' : String(i);
      const candidate = `${base.slice(0, 24 - suffix.length)}${suffix}`;
      if (USERNAME_RE.test(candidate) && !(await repo.findByUsername(candidate))) {
        return candidate;
      }
    }
    throw new AuthError('Could not generate a unique username', 500, 'USERNAME_GENERATION_FAILED');
  }

  async function issueTokens(user, opts = {}) {
    const remember = !opts || opts.remember !== false;
    const accessToken = signAccessToken(user, { secret });
    const refreshToken = signRefreshToken(user, { secret, remember });
    const id = String(user.id ?? user._id ?? '');
    await repo.setRefreshTokenHash(id, hashRefreshToken(refreshToken));
    return { user: toPublicUser(user), accessToken, refreshToken, remember };
  }

function validateCredentials(email, password) {
    const normalized = normalizeEmail(email);
    if (!normalized || !EMAIL_RE.test(normalized) || normalized.length > 254) {
      throw new AuthError('A valid email is required', 400, 'INVALID_EMAIL');
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      throw new AuthError('Password must be between 8 and 128 characters', 400, 'INVALID_PASSWORD');
    }
    return normalized;
  }

  async function createWithUniqueUsername(dataFor) {
    let lastErr;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        return await repo.create(await dataFor());
      } catch (err) {
        lastErr = err;
        if (!isDuplicateKeyError(err)) throw err;
      }
    }
    throw lastErr;
  }

  async function register(identifier, password, opts = {}) {
    const rawId = typeof identifier === 'string' ? identifier.trim() : '';
    const isEmail = rawId.includes('@');
    let normalized = '';
    if (isEmail) {
      normalized = normalizeEmail(rawId);
      if (!normalized || !EMAIL_RE.test(normalized) || normalized.length > 254) {
        throw new AuthError('A valid email is required', 400, 'INVALID_EMAIL');
      }
    } else {
      normalized = rawId.toLowerCase();
      if (!normalized || !USERNAME_RE.test(normalized)) {
        throw new AuthError(
          'Enter a valid username (3-24 lowercase letters, numbers, or underscores) or email',
          400,
          'INVALID_IDENTIFIER',
        );
      }
    }
    const rules = passwordChecklist(password);
    if (!Object.values(rules).every(Boolean)) {
      const err = new AuthError(
        'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a symbol',
        400,
        'PASSWORD_WEAK'
      );
      err.details = rules;
      throw err;
    }
    let displayName = null;
    if (opts?.displayName !== undefined && opts?.displayName !== null) {
      if (typeof opts.displayName !== 'string') {
        throw new AuthError('Display name must be a string', 400, 'INVALID_DISPLAY_NAME');
      }
      const trimmed = opts.displayName.trim();
      if (trimmed.length > 60) {
        throw new AuthError('Display name must be at most 60 characters', 400, 'INVALID_DISPLAY_NAME');
      }
      displayName = trimmed || null;
    }
    const hasSecKey = opts?.securityQuestionKey !== undefined && opts?.securityQuestionKey !== null && opts?.securityQuestionKey !== '';
    const hasSecAns = opts?.securityAnswer !== undefined && opts?.securityAnswer !== null && opts?.securityAnswer !== '';
    let securityQuestionKey;
    let normalizedSecAnswer;
    if (opts?.requireSecurityQuestion || hasSecKey || hasSecAns) {
      if (!SECURITY_QUESTION_KEYS.includes(opts?.securityQuestionKey)) {
        throw new AuthError('Please choose a valid security question', 400, 'INVALID_SECURITY_QUESTION');
      }
      normalizedSecAnswer = normalizeSecurityAnswer(opts?.securityAnswer);
      if (normalizedSecAnswer.length < 2 || normalizedSecAnswer.length > 100) {
        throw new AuthError('Security answer must be between 2 and 100 characters', 400, 'INVALID_SECURITY_ANSWER');
      }
      securityQuestionKey = opts.securityQuestionKey;
    }
    if (isEmail) {
      if (await repo.findByEmail(normalized)) {
        throw new AuthError('An account with this email already exists', 409, 'EMAIL_TAKEN');
      }
    } else if (await repo.findByUsername(normalized)) {
      throw new AuthError('Username is already taken', 409, 'USERNAME_TAKEN');
    }
    await assertRegistrationOpen();
    const passwordHash = await bcrypt.hash(password, bcryptRounds);
    const securityFields = securityQuestionKey
      ? {
          securityQuestionKey,
          securityAnswerHash: await bcrypt.hash(normalizedSecAnswer, bcryptRounds),
        }
      : {};
    let user;
    if (isEmail) {
      user = await createWithUniqueUsername(async () => ({
        email: normalized,
        passwordHash,
        username: await uniqueUsernameForEmail(normalized),
        displayName,
        role: 'student',
        colorTemplate: 'classic',
        refreshTokenHash: null,
        ...securityFields,
      }));
    } else {
      try {
        user = await repo.create({
          passwordHash,
          username: normalized,
          displayName,
          role: 'student',
          colorTemplate: 'classic',
          refreshTokenHash: null,
          ...securityFields,
        });
      } catch (err) {
        if (isDuplicateKeyError(err)) {
          throw new AuthError('Username is already taken', 409, 'USERNAME_TAKEN');
        }
        throw err;
      }
    }
    return issueTokens(user, { remember: opts.remember });
  }

  async function findUserByIdentifierForAuth(identifier) {
    const rawId = typeof identifier === 'string' ? identifier.trim() : '';
    if (!rawId) return null;
    const normalized = rawId.toLowerCase();
    if (normalized.includes('@')) {
      return repo.findByEmailForAuth
        ? repo.findByEmailForAuth(normalized)
        : repo.findByEmail(normalized);
    }
    return repo.findByUsernameForAuth
      ? repo.findByUsernameForAuth(normalized)
      : repo.findByUsername(normalized);
  }

  async function login(identifier, password, opts = {}) {
    if (typeof identifier !== 'string' || typeof password !== 'string' || !identifier.trim() || !password) {
      throw new AuthError('Email and password are required', 400, 'MISSING_CREDENTIALS');
    }
    const user = await findUserByIdentifierForAuth(identifier);
    // Constant-time-ish: always run a bcrypt compare, even for unknown or
    // Google-only accounts (no passwordHash), against a dummy hash.
    const hash = user?.passwordHash || (await dummyHash());
    const ok = await bcrypt.compare(password, hash).catch(() => false);
    if (!user || !user.passwordHash || !ok) {
      throw new AuthError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    return issueTokens(user, { remember: opts.remember });
  }

  async function getForgotQuestion(identifier) {
    const rawId = typeof identifier === 'string' ? identifier.trim() : '';
    if (!rawId) {
      throw new AuthError('Username or email is required', 400, 'INVALID_IDENTIFIER');
    }
    const normalized = rawId.toLowerCase();
    const user = normalized.includes('@')
      ? await repo.findByEmail(normalized)
      : await repo.findByUsername(normalized);
    const key = user?.securityQuestionKey;
    if (!user || !key || !SECURITY_QUESTIONS[key]) {
      throw new AuthError(
        'No security question is set for this account — please contact the admin.',
        404,
        'NO_SECURITY_QUESTION',
      );
    }
    return { questionKey: key, questionText: SECURITY_QUESTIONS[key] };
  }

  async function resetPasswordWithSecurityAnswer(identifier, securityAnswer, newPassword) {
    const rawId = typeof identifier === 'string' ? identifier.trim() : '';
    if (!rawId) {
      throw new AuthError('Username or email is required', 400, 'INVALID_IDENTIFIER');
    }
    const rules = passwordChecklist(newPassword);
    if (!Object.values(rules).every(Boolean)) {
      const err = new AuthError(
        'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a symbol',
        400,
        'PASSWORD_WEAK',
      );
      err.details = rules;
      throw err;
    }
    const normAnswer = normalizeSecurityAnswer(securityAnswer);
    const user = await findUserByIdentifierForAuth(rawId);
    if (!user || !user.securityQuestionKey || !user.securityAnswerHash) {
      // Constant-time-ish dummy compare before returning 404.
      await bcrypt.compare(normAnswer || 'dummy', await dummyHash()).catch(() => false);
      throw new AuthError(
        'No security question is set for this account — please contact the admin.',
        404,
        'NO_SECURITY_QUESTION',
      );
    }
    const ok = normAnswer.length >= 2 && (await bcrypt.compare(normAnswer, user.securityAnswerHash).catch(() => false));
    if (!ok) {
      throw new AuthError('Incorrect security answer', 401, 'INVALID_SECURITY_ANSWER');
    }
    const passwordHash = await bcrypt.hash(newPassword, bcryptRounds);
    await repo.updatePassword(String(user.id ?? user._id ?? ''), passwordHash);
    return { ok: true };
  }

  async function refresh(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') {
      throw new AuthError('Refresh token required', 401, 'REFRESH_REQUIRED');
    }
    let payload;
    try {
      payload = verifyRefreshToken(rawToken, { secret });
    } catch {
      throw new AuthError('Invalid refresh token', 401, 'REFRESH_INVALID');
    }
    const user = repo.findByIdForAuth
      ? await repo.findByIdForAuth(String(payload.sub ?? payload.id ?? ''))
      : await repo.findById(String(payload.sub ?? payload.id ?? ''));
    if (!user) throw new AuthError('Invalid refresh token', 401, 'REFRESH_INVALID');
    if (!timingSafeEqualString(hashRefreshToken(rawToken), user.refreshTokenHash ?? '')) {
      throw new AuthError('Invalid refresh token', 401, 'REFRESH_INVALID');
    }
    return issueTokens(user, { remember: payload.rem !== 0 }); // rotation: replaces stored hash, old token now dead
  }

  async function logout(userId) {
    if (userId === null || userId === undefined || userId === '') return { ok: true };
    await repo.setRefreshTokenHash(String(userId), null);
    return { ok: true };
  }

  async function findOrCreateForGoogle({ googleId, email, displayName } = {}) {
    if (!googleId) throw new AuthError('Google id is required', 400, 'GOOGLE_ID_REQUIRED');
    const normalized = validateCredentials(email, 'google-oauth-placeholder');
    const byGoogle = await repo.findByGoogleId(String(googleId));
    if (byGoogle) return byGoogle;
    const byEmail = await repo.findByEmail(normalized);
    if (byEmail) {
      // Link by (Google-verified) email.
      if (String(byEmail.googleId ?? '') !== String(googleId)) {
        const updated = await repo.updateById(String(byEmail.id ?? byEmail._id), {
          googleId: String(googleId),
        });
        return updated ?? { ...byEmail, googleId: String(googleId) };
      }
      return byEmail;
    }
    await assertRegistrationOpen();
    const name = typeof displayName === 'string' ? displayName.trim().slice(0, 60) || null : null;
    return createWithUniqueUsername(async () => ({
      email: normalized,
      googleId: String(googleId),
      username: await uniqueUsernameForEmail(normalized),
      displayName: name,
      role: 'student',
      colorTemplate: 'classic',
      refreshTokenHash: null,
    }));
  }

  async function issueTokensForUser(user) {
    if (!user) throw new AuthError('Invalid user', 401, 'INVALID_USER');
    return issueTokens(user);
  }

  async function issueForGoogleUser(user) {
    return issueTokensForUser(user);
  }

  return {
    register,
    login,
    refresh,
    logout,
    getForgotQuestion,
    resetPasswordWithSecurityAnswer,
    issueForGoogleUser,
    issueTokensForUser,
    issueForUser: issueTokensForUser,
    findOrCreateForGoogle,
    uniqueUsernameForEmail,
    userRepo: repo,
  };
}

// ---------------------------------------------------------------------------
// Default instance, wired lazily to agent 2's real repository singleton.
// Lazy so importing this module (e.g. in tests with a fake repo) never
// touches ../repositories/userRepository.js, which may not have landed yet.
// ---------------------------------------------------------------------------
let defaultService = null;
let defaultPromise = null;

export function getDefaultAuthService() {
  if (defaultService) return Promise.resolve(defaultService);
  defaultPromise ??= (async () => {
    let mod;
    try {
      mod = await import('../repositories/userRepository.js');
    } catch (err) {
      throw new Error(
        `Default auth service needs server/src/repositories/userRepository.js (agent 2): ${err.message}`,
      );
    }
    const repo = mod.userRepository ?? mod.default ?? mod.UserRepository ?? mod.repository ?? mod.userRepo;
    if (!repo) {
      throw new Error(
        'repositories/userRepository.js must export `userRepository` (or default). ' +
        `Expected methods: ${USER_REPO_INTERFACE.join(', ')}`,
      );
    }
    defaultService = createAuthService({ userRepo: repo });
    return defaultService;
  })();
  return defaultPromise;
}

export const authService = {
  register: (...args) => getDefaultAuthService().then((s) => s.register(...args)),
  login: (...args) => getDefaultAuthService().then((s) => s.login(...args)),
  refresh: (...args) => getDefaultAuthService().then((s) => s.refresh(...args)),
  logout: (...args) => getDefaultAuthService().then((s) => s.logout(...args)),
  getForgotQuestion: (...args) => getDefaultAuthService().then((s) => s.getForgotQuestion(...args)),
  resetPasswordWithSecurityAnswer: (...args) =>
    getDefaultAuthService().then((s) => s.resetPasswordWithSecurityAnswer(...args)),
  issueForGoogleUser: (...args) => getDefaultAuthService().then((s) => s.issueForGoogleUser(...args)),
  issueTokensForUser: (...args) => getDefaultAuthService().then((s) => s.issueTokensForUser(...args)),
  issueForUser: (...args) => getDefaultAuthService().then((s) => s.issueTokensForUser(...args)),
  findOrCreateForGoogle: (...args) => getDefaultAuthService().then((s) => s.findOrCreateForGoogle(...args)),
  uniqueUsernameForEmail: (...args) => getDefaultAuthService().then((s) => s.uniqueUsernameForEmail(...args)),
};

export default authService;
