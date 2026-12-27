import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

const ACCESS_TYPE = 'access';
const REFRESH_TYPE = 'refresh';

function resolveSecret(secret) {
  const s = secret || process.env.JWT_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not configured');
  }
  return 'insecure-dev-secret-change-me';
}

/**
 * Fail loud at boot: in production a missing JWT_SECRET must abort startup
 * instead of surfacing later as per-request 401/500s. No-op in development
 * (falls back to the insecure dev secret). Returns the resolved secret.
 */
export function assertJwtSecretConfigured(secret) {
  return resolveSecret(secret);
}

function userIdOf(user) {
  return String(user?.id ?? user?._id ?? '');
}

export function signAccessToken(user, { secret, expiresIn = '15m' } = {}) {
  return jwt.sign(
    {
      sub: userIdOf(user),
      email: user?.email,
      role: user?.role ?? 'student',
      username: user?.username,
      type: ACCESS_TYPE,
      // Unique per issuance: without this, tokens minted for the same user
      // within the same second are byte-identical (1s iat resolution).
      jti: crypto.randomUUID(),
    },
    resolveSecret(secret),
    { expiresIn },
  );
}

export function signRefreshToken(user, { secret, expiresIn = '30d', remember = true } = {}) {
  return jwt.sign(
    // jti makes every rotation produce a distinct token, so replacing the
    // stored hash genuinely invalidates the previous refresh token.
    // rem=0 marks a session-only (Remember me off) token: cookie has no expiry.
    { sub: userIdOf(user), type: REFRESH_TYPE, jti: crypto.randomUUID(), rem: remember === false ? 0 : 1 },
    resolveSecret(secret),
    { expiresIn },
  );
}

function tokenError(message) {
  const err = new Error(message);
  err.status = 401;
  return err;
}

export function verifyAccessToken(token, { secret } = {}) {
  if (!token || typeof token !== 'string') throw tokenError('Access token required');
  const payload = jwt.verify(token, resolveSecret(secret), { algorithms: ['HS256'] });
  // Tokens minted by this app always carry a type; reject refresh tokens here.
  if (payload.type && payload.type !== ACCESS_TYPE) throw tokenError('Invalid access token');
  return payload;
}

export function verifyRefreshToken(token, { secret } = {}) {
  if (!token || typeof token !== 'string') throw tokenError('Refresh token required');
  const payload = jwt.verify(token, resolveSecret(secret), { algorithms: ['HS256'] });
  if (payload.type !== REFRESH_TYPE) throw tokenError('Invalid refresh token');
  return payload;
}

function deny(res, status, message) {
  // Matches agent 1's errorHandler shape: { error: { code, message } }
  const code = status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED';
  return res.status(status).json({ error: { code, message } });
}

function authMiddleware(req, res, next, opts = {}) {
  const header = req.headers?.authorization ?? req.headers?.Authorization;
  if (!header || !/^Bearer\s+.+/i.test(header)) {
    return deny(res, 401, 'Missing access token');
  }
  try {
    const payload = verifyAccessToken(header.replace(/^Bearer\s+/i, '').trim(), opts);
    req.user = {
      id: String(payload.sub ?? payload.id ?? ''),
      email: payload.email,
      role: payload.role ?? 'student',
      username: payload.username,
    };
    req.authPayload = payload;
    return next();
  } catch {
    return deny(res, 401, 'Invalid or expired access token');
  }
}

/**
 * Usable as `requireAuth` middleware, or as `requireAuth({ secret })`
 * which returns a middleware bound to that secret.
 */
export function requireAuth(req, res, next) {
  if (
    typeof next !== 'function' &&
    req &&
    typeof req === 'object' &&
    !('headers' in req) &&
    !('user' in req)
  ) {
    const opts = req;
    return (r, s, n) => authMiddleware(r, s, n, opts);
  }
  return authMiddleware(req, res, next, {});
}

export function createRequireAuth(opts = {}) {
  return (req, res, next) => authMiddleware(req, res, next, opts);
}

/** Alias expected by profile/admin route modules (`authNs.authGuard`). */
export const authGuard = requireAuth;

/** Must run after requireAuth. 401 if unauthenticated, 403 unless admin. */
export function requireAdmin(req, res, next) {
  if (!req.user) return deny(res, 401, 'Missing access token');
  if (req.user.role !== 'admin') return deny(res, 403, 'Admin access required');
  return next();
}

export function createRequireAdmin() {
  return requireAdmin;
}

export default requireAuth;
