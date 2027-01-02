import User from '../models/User.js';

// select:false fields (passwordHash, googleId, refreshTokenHash) are
// excluded from every query by default. Auth flows opt in explicitly:
//   findByEmailForAuth / findByIdForAuth  -> +passwordHash +refreshTokenHash
//   findByGoogleId                        -> +googleId (always)
//   any finder with { includePassword: true } / { includeSecrets: true }

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : email;
}

function normalizeUsername(username) {
  return typeof username === 'string'
    ? username.trim().toLowerCase()
    : username;
}

function applySelectOptions(query, { includePassword, includeSecrets } = {}) {
  if (includeSecrets) {
    return query.select('+passwordHash +googleId +refreshTokenHash +securityAnswerHash');
  }
  if (includePassword) {
    return query.select('+passwordHash');
  }
  return query;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clampPositiveInt(value, fallback, max) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

export async function countUsers() {
  return User.countDocuments();
}

export async function create(data) {
  return User.create(data);
}

export async function findByEmail(email, options = {}) {
  const query = User.findOne({ email: normalizeEmail(email) });
  return applySelectOptions(query, options);
}

export async function findByEmailForAuth(email) {
  return User.findOne({ email: normalizeEmail(email) }).select(
    '+passwordHash +refreshTokenHash +securityAnswerHash',
  );
}

export async function findByUsernameForAuth(username) {
  return User.findOne({ username: normalizeUsername(username) }).select(
    '+passwordHash +refreshTokenHash +securityAnswerHash',
  );
}

export async function findByGoogleId(googleId, options = {}) {
  const query = User.findOne({ googleId });
  if (options.includeSecrets) {
    return query.select('+googleId +passwordHash +refreshTokenHash');
  }
  if (options.includePassword) {
    return query.select('+googleId +passwordHash');
  }
  return query.select('+googleId');
}

export async function findByUsername(username, options = {}) {
  const query = User.findOne({ username: normalizeUsername(username) });
  return applySelectOptions(query, options);
}

export async function findById(id, options = {}) {
  const query = User.findById(id);
  return applySelectOptions(query, options);
}

export async function findByIdForAuth(id) {
  return User.findById(id).select(
    '+passwordHash +googleId +refreshTokenHash +securityAnswerHash',
  );
}

export async function findByIdForAdmin(id) {
  // Admin profile/detail views never receive secrets.
  return User.findById(id);
}

// Fields a caller-supplied patch may never touch through this generic
// path. Whitelisting of *allowed* fields (e.g. /api/me must not accept
// `role`) is the service layer's job per BACKEND_SPEC §1; this deny-list
// is defense-in-depth, and refresh hashes go through set/clear below.
const PATCH_DENYLIST = new Set([
  '_id',
  'id',
  'createdAt',
  'updatedAt',
  '__v',
  'refreshTokenHash',
]);

export async function updateFields(id, patch = {}) {
  const $set = {};
  for (const [key, value] of Object.entries(patch ?? {})) {
    if (PATCH_DENYLIST.has(key) || value === undefined) continue;
    $set[key] = value;
  }
  if (typeof $set.email === 'string') $set.email = normalizeEmail($set.email);
  if (typeof $set.username === 'string') {
    $set.username = normalizeUsername($set.username);
  }
  if (typeof $set.displayName === 'string') {
    $set.displayName = $set.displayName.trim();
  }
  if (Object.keys($set).length === 0) {
    return User.findById(id);
  }
  return User.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
}

export async function setRefreshHash(id, refreshTokenHash) {
  return User.findByIdAndUpdate(
    id,
    { $set: { refreshTokenHash } },
    { new: true, runValidators: true },
  );
}

export async function clearRefreshHash(id) {
  return User.findByIdAndUpdate(
    id,
    { $unset: { refreshTokenHash: '' } },
    { new: true },
  );
}

export async function updatePassword(id, passwordHash) {
  return User.findByIdAndUpdate(
    id,
    { $set: { passwordHash, refreshTokenHash: null } },
    { new: true, runValidators: true },
  );
}

export async function listStudents({ search, page, limit } = {}) {
  const safePage = clampPositiveInt(page, 1);
  const safeLimit = clampPositiveInt(limit, 20, 100);

  const filter = { role: 'student' };
  if (typeof search === 'string' && search.trim() !== '') {
    const pattern = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [
      { username: pattern },
      { displayName: pattern },
      { email: pattern },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export default {
  countUsers,
  create,
  findByEmail,
  findByEmailForAuth,
  findByGoogleId,
  findByUsername,
  findByUsernameForAuth,
  findById,
  findByIdForAuth,
  findByIdForAdmin,
  updateFields,
  setRefreshHash,
  clearRefreshHash,
  updatePassword,
  listStudents,
};
