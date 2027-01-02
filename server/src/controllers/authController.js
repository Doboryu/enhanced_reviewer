import passport from 'passport';
import { authService } from '../services/authService.js';
import { isGoogleConfigured, registerGoogleStrategy } from '../config/googleStrategy.js';
import { verifyRefreshToken } from '../middleware/authGuard.js';

export const REFRESH_COOKIE = 'refreshToken';
const REFRESH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function frontendOrigin() {
  return (process.env.FRONTEND_ORIGIN || 'http://localhost:8080').replace(/\/+$/, '');
}

/** Manual cookie parsing (no cookie-parser dependency assumed). */
export function parseCookies(req) {
  const header = req.headers?.cookie;
  const out = {};
  if (!header || typeof header !== 'string') return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

export function setRefreshCookie(res, token, remember = true) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    // Cross-site in production (Vercel frontend <-> Render API are different
    // domains): Lax cookies are not sent on fetch/XHR, which would break
    // Remember-me refresh. None+Secure is required there; Lax locally.
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/auth',
    // Remember-me off = session cookie (no expiry: dies when the browser closes).
    ...(remember === false ? {} : { maxAge: REFRESH_MAX_AGE_MS }),
    secure: isProd,
  });
}

export function clearRefreshCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  // Must mirror setRefreshCookie's attributes (SameSite=None + Secure in
  // production) or browsers ignore the deletion on cross-site deployments.
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/auth',
    secure: isProd,
  });
}

function errorBody(code, message) {
  // Matches agent 1's errorHandler shape: { error: { code, message } }
  return { error: { code, message } };
}

function handleError(err, res, next) {
  if (err?.status) {
    const fallback = err.status === 409 ? 'CONFLICT' : err.status === 401 ? 'UNAUTHORIZED' : 'BAD_REQUEST';
    const body = errorBody(err.code || fallback, err.message);
    if (err.details) body.error.details = err.details;
    return res.status(err.status).json(body);
  }
  if (typeof next === 'function') return next(err);
  return res.status(500).json(errorBody('INTERNAL_ERROR', 'Internal server error'));
}

function sendAuth(res, status, result) {
  setRefreshCookie(res, result.refreshToken, result.remember);
  return res.status(status).json({ user: result.user, accessToken: result.accessToken });
}

export function createAuthController({ authService: svc = authService } = {}) {
  async function register(req, res, next) {
    try {
      const {
        identifier,
        email,
        password,
        rememberMe,
        displayName,
        securityQuestionKey,
        securityAnswer,
      } = req.body ?? {};
      const id = identifier ?? email;
      if (typeof id !== 'string' || typeof password !== 'string' || !id.trim() || !password) {
        return res.status(400).json(errorBody('BAD_REQUEST', 'Username or email and password are required'));
      }
      const result = await svc.register(id, password, {
        remember: rememberMe !== false,
        displayName,
        securityQuestionKey,
        securityAnswer,
        requireSecurityQuestion: true,
      });
      return sendAuth(res, 201, result);
    } catch (err) {
      return handleError(err, res, next);
    }
  }

  async function login(req, res, next) {
    try {
      const { identifier, email, password, rememberMe } = req.body ?? {};
      const id = identifier ?? email;
      if (typeof id !== 'string' || typeof password !== 'string' || !id.trim() || !password) {
        return res.status(400).json(errorBody('BAD_REQUEST', 'Username or email and password are required'));
      }
      const result = await svc.login(id, password, { remember: rememberMe !== false });
      return sendAuth(res, 200, result);
    } catch (err) {
      return handleError(err, res, next);
    }
  }

  async function forgotQuestion(req, res, next) {
    try {
      const { identifier, email } = req.body ?? {};
      const id = identifier ?? email;
      if (typeof id !== 'string' || !id.trim()) {
        return res.status(400).json(errorBody('BAD_REQUEST', 'Username or email is required'));
      }
      const result = await svc.getForgotQuestion(id);
      return res.status(200).json(result);
    } catch (err) {
      return handleError(err, res, next);
    }
  }

  async function forgotReset(req, res, next) {
    try {
      const { identifier, email, securityAnswer, newPassword } = req.body ?? {};
      const id = identifier ?? email;
      if (
        typeof id !== 'string' ||
        !id.trim() ||
        typeof securityAnswer !== 'string' ||
        typeof newPassword !== 'string'
      ) {
        return res.status(400).json(errorBody('BAD_REQUEST', 'Identifier, security answer, and new password are required'));
      }
      const result = await svc.resetPasswordWithSecurityAnswer(id, securityAnswer, newPassword);
      return res.status(200).json(result);
    } catch (err) {
      return handleError(err, res, next);
    }
  }

  async function refresh(req, res, next) {
    try {
      const token = parseCookies(req)[REFRESH_COOKIE];
      if (!token) return res.status(401).json(errorBody('REFRESH_REQUIRED', 'Refresh token required'));
      const result = await svc.refresh(token);
      return sendAuth(res, 200, result);
    } catch (err) {
      return handleError(err, res, next);
    }
  }

  async function logout(req, res, next) {
    try {
      let userId = req.user?.id ?? null;
      if (!userId) {
        const token = parseCookies(req)[REFRESH_COOKIE];
        if (token) {
          try {
            userId = verifyRefreshToken(token).sub ?? null;
          } catch {
            userId = null; // already invalid/expired: clearing the cookie is enough
          }
        }
      }
      if (userId) await svc.logout(userId).catch(() => {});
    } catch {
      // logout is idempotent from the client's point of view
    }
    clearRefreshCookie(res);
    return res.status(200).json({ ok: true });
  }

  function googleStatus(req, res) {
    return res.json({ configured: isGoogleConfigured() });
  }

  async function google(req, res, next) {
    if (!isGoogleConfigured()) {
      return res.status(503).json(errorBody('GOOGLE_NOT_CONFIGURED', 'Google sign-in is not configured'));
    }
    try {
      await registerGoogleStrategy(passport);
    } catch (err) {
      return handleError(err, res, next);
    }
    return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
  }

  async function googleCallback(req, res, next) {
    if (!isGoogleConfigured()) {
      return res.redirect(`${frontendOrigin()}/?auth=error`);
    }
    try {
      await registerGoogleStrategy(passport);
    } catch {
      return res.redirect(`${frontendOrigin()}/?auth=error`);
    }
    return passport.authenticate('google', { session: false }, async (err, user) => {
      if (err || !user) return res.redirect(`${frontendOrigin()}/?auth=error`);
      try {
        const result = await svc.issueForGoogleUser(user);
        setRefreshCookie(res, result.refreshToken);
        return res.redirect(`${frontendOrigin()}/?auth=ok`);
      } catch {
        return res.redirect(`${frontendOrigin()}/?auth=error`);
      }
    })(req, res, next);
  }

  return { register, login, forgotQuestion, forgotReset, refresh, logout, google, googleCallback, googleStatus };
}

export const authController = createAuthController();

export default authController;
