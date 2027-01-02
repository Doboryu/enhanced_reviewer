/* ============================================================
   AUTH — API client for accounts (BACKEND_SPEC §2-3)
   - Access token: MEMORY ONLY (never localStorage/sessionStorage).
   - Refresh token: httpOnly cookie set by the server (credentials:'include').
   - Silent 401 on load = logged out; nothing here throws to the page
     except login/register/patchMe, which reject with an Error carrying
     a human-readable .message (and .status) for the UI to display.
   ============================================================ */

// API base resolution (first non-empty wins):
//   1. window.ML_API_BASE — set by a small inline <script> BEFORE this module loads.
//   2. <meta name="ml-api-base" content="https://your-render-service.onrender.com">
//      in the <head> of each HTML page (preferred deploy setting; read once at init).
//   3. http://localhost:5000 on localhost/127.0.0.1 (local dev default).
//   4. PLACEHOLDER below — TODO(deploy): replace with the real Render service URL
//      (e.g. 'https://ml-astrolearn-api.onrender.com'), or use option 1/2 above,
//      before deploying. Values are trimmed and trailing slashes stripped.
function normalizeApiBase(value) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '';
}
function metaApiBase() {
  try {
    if (typeof document !== 'undefined' && document && typeof document.querySelector === 'function') {
      const meta = document.querySelector('meta[name="ml-api-base"]');
      if (meta) return normalizeApiBase(typeof meta.getAttribute === 'function' ? meta.getAttribute('content') : meta.content);
    }
  } catch (e) { /* fall through to defaults */ }
  return '';
}
export const API_BASE = normalizeApiBase(typeof window !== 'undefined' ? window.ML_API_BASE : '')
  || metaApiBase()
  || (/(localhost|127\.0\.0\.1)/.test((typeof location !== 'undefined' && location.hostname) || '')
    ? 'http://localhost:5000'
    : 'https://modules-lessons-api.onrender.com');

let accessToken = null; // memory only
let currentUser = null; // {id,email,username,displayName,role,colorTemplate,...}
let authEpoch = 0; // monotonic counter incremented on logout/login/register
let refreshPromise = null;
let mePromise = null;

/* Session flag (NOT auth): only gates whether we even attempt /api/me on load,
   so guests never trigger API calls (or console network errors) at all. */
const SESSION_FLAG = 'ml-auth-session-v1';
function hasSessionFlag() {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(SESSION_FLAG) === '1'; } catch (e) { return false; }
}
function markSessionFlag() {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(SESSION_FLAG, '1'); } catch (e) { /* ignore */ }
}
function clearSessionFlag() {
  try { if (typeof localStorage !== 'undefined') localStorage.removeItem(SESSION_FLAG); } catch (e) { /* ignore */ }
}

function dispatchAuthChanged(user) {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ml-auth-changed', { detail: { user } }));
    }
  } catch (e) { /* ignore */ }
}

function setUser(user, opts) {
  const hadUser = !!currentUser;
  currentUser = user || null;
  if (currentUser) markSessionFlag();
  else if (hadUser) clearSessionFlag();
  const shouldDispatch = !opts || opts.dispatch !== false;
  if (shouldDispatch && (user || hadUser)) dispatchAuthChanged(currentUser);
  return currentUser;
}

export function getAccessToken() { return accessToken; }
export function getCurrentUser() { return currentUser; }

/** Honeypot value from #authWebsite when present; always a string ('' = human). */
export function honeypotValue() {
  try {
    if (typeof document !== 'undefined' && document && typeof document.getElementById === 'function') {
      const el = document.getElementById('authWebsite');
      if (el && typeof el.value === 'string') return el.value;
    }
  } catch (e) { /* ignore */ }
  return '';
}

function resolveWebsite(website) {
  if (typeof website === 'string') return website;
  if (website !== undefined && website !== null) {
    try { return String(website); } catch (e) { return honeypotValue(); }
  }
  return honeypotValue();
}

/* Compatibility bridge for page modules that probe window.mlAuth (e.g. progress sync). */
try {
  if (typeof window !== 'undefined') {
    window.mlAuth = { API_BASE, getAccessToken, getCurrentUser, getMe, login, register, logout, refresh, patchMe, forgotQuestion, forgotReset, googleAuthUrl, honeypotValue };
  }
} catch (e) { /* ignore */ }

function extractToken(data) {
  try {
    if (!data || typeof data !== 'object') return null;
    const candidate = (data.accessToken || data.token || data.access_token
      || (data.user && (data.user.accessToken || data.user.token || data.user.access_token))
      || null);
    return typeof candidate === 'string' && candidate ? candidate : null;
  } catch (e) { return null; }
}

/** Normalize a server payload (flat summary or {user:{...}}) to a user summary or null. */
function normalizeUser(data) {
  try {
    if (!data || typeof data !== 'object') return null;
    const candidate = (data.user && typeof data.user === 'object' && !Array.isArray(data.user))
      ? data.user
      : data;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
    if (!candidate.id && !candidate.email && !candidate.username) return null;
    return candidate;
  } catch (e) { return null; }
}

function errorMessageFrom(data, fallback) {
  try {
    if (data && typeof data === 'object') {
      const details = (data.error && typeof data.error === 'object' && Array.isArray(data.error.details) && data.error.details.length && data.error.details)
        || (data.error && typeof data.error === 'object' && Array.isArray(data.error.issues) && data.error.issues.length && data.error.issues)
        || (Array.isArray(data.details) && data.details.length && data.details)
        || (Array.isArray(data.issues) && data.issues.length && data.issues)
        || null;
      if (details) {
        const msgs = details.map((d) => {
          if (!d) return '';
          if (typeof d === 'string') return d.trim();
          if (typeof d === 'object') {
            const msg = typeof d.message === 'string' ? d.message.trim() : '';
            const field = typeof d.path === 'string' ? d.path.trim() : '';
            if (field && field !== '(root)' && msg) return `${field}: ${msg}`;
            return msg || JSON.stringify(d);
          }
          return '';
        }).filter(Boolean);
        if (msgs.length) return msgs.join('; ');
      }
      if (typeof data.error === 'string' && data.error.trim()) return data.error;
      if (data.error && typeof data.error === 'object' && typeof data.error.message === 'string' && data.error.message.trim()) return data.error.message;
      if (typeof data.message === 'string' && data.message.trim()) return data.message;
    }
    if (typeof data === 'string' && data.trim()) return data;
  } catch (e) { /* ignore */ }
  return fallback;
}

function makeApiError(status, data, fallback) {
  const err = new Error(errorMessageFrom(data, fallback));
  err.status = status;
  err.data = data;
  return err;
}

async function request(method, path, body) {
  const opts = { method, credentials: 'include', headers: {} };
  if (accessToken) opts.headers.Authorization = 'Bearer ' + accessToken;
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(API_BASE + path, opts);
  let data = null;
  try {
    const text = await res.text();
    if (text) { try { data = JSON.parse(text); } catch (e) { data = text; } }
  } catch (e) { /* ignore */ }
  return { status: res.status, ok: res.ok, data };
}

async function fetchMeOnce() {
  const res = await request('GET', '/api/me');
  if (!res.ok) return null;
  return normalizeUser(res.data);
}

/**
 * POST /api/auth/refresh → updates the in-memory access token.
 * Deduplicates concurrent calls via an in-flight promise guard and ignores
 * stale results if authEpoch changed (e.g. logout/login/register in flight).
 * Resolves to the new access token string, or null (never throws).
 */
export async function refresh() {
  if (refreshPromise) return refreshPromise;
  const epoch = authEpoch;
  const promise = (async () => {
    try {
      const res = await request('POST', '/api/auth/refresh');
      if (epoch !== authEpoch) return null;
      if (!res.ok) return null;
      const token = extractToken(res.data);
      if (token) accessToken = token;
      const user = normalizeUser(res.data);
      if (user) setUser(user);
      return token;
    } catch (e) {
      return null;
    } finally {
      if (refreshPromise === promise) refreshPromise = null;
    }
  })();
  refreshPromise = promise;
  return promise;
}

/**
 * GET /api/me (silent). 401 → one refresh attempt → retry once.
 * Deduplicates concurrent calls while honoring opts.force cleanly.
 * Resolves to the user summary or null (never throws).
 */
export async function getMe(opts) {
  const force = !!(opts && opts.force);
  if (mePromise && !force) return mePromise;
  // Guests (no token, no session flag) skip the network entirely.
  if (!force && !currentUser && !accessToken && !hasSessionFlag()) return null;
  const epoch = authEpoch;
  const promise = (async () => {
    try {
      let user = await fetchMeOnce();
      if (epoch !== authEpoch) return null;
      if (user) { setUser(user); return user; }
      const token = await refresh();
      if (epoch !== authEpoch) return null;
      if (token) {
        user = await fetchMeOnce();
        if (epoch !== authEpoch) return null;
        if (user) { setUser(user); return user; }
      }
      if (currentUser) setUser(null);
      return null;
    } catch (e) {
      return null;
    } finally {
      if (mePromise === promise) mePromise = null;
    }
  })();
  mePromise = promise;
  return promise;
}

/** Shared login/register success handling: store token + user, dispatch event. */
async function handleAuthSuccess(res, fallbackMsg, epoch) {
  if (!res.ok) throw makeApiError(res.status, res.data, fallbackMsg);
  if (epoch !== authEpoch) return null;
  const token = extractToken(res.data);
  if (token) accessToken = token;
  let user = normalizeUser(res.data);
  if (!user || !user.username) {
    // Payload was token-only (or lacked a username): fill from /api/me.
    const me = await getMe({ force: true }).catch(() => null);
    if (epoch !== authEpoch) return null;
    if (me) user = me;
  }
  if (epoch !== authEpoch) return null;
  if (user) setUser(user);
  return user;
}

/** POST /api/auth/login {identifier,password,website,rememberMe} → user summary. Throws Error(.status,.message) on failure. */
export async function login(identifier, password, website, rememberMe = true) {
  const epoch = ++authEpoch;
  refreshPromise = null;
  mePromise = null;
  const body = {
    identifier,
    ...(String(identifier || '').includes('@') ? { email: identifier } : {}),
    password,
    website: resolveWebsite(website),
    rememberMe: rememberMe !== false,
  };
  const res = await request('POST', '/api/auth/login', body);
  return handleAuthSuccess(res, 'Could not sign in. Please check your username/email and password.', epoch);
}

/** POST /api/auth/register {identifier,password,displayName?,website,rememberMe,securityQuestionKey?,securityAnswer?} → user summary. Throws on failure. */
export async function register(identifier, password, displayName, website, rememberMe = true, securityQuestionKey, securityAnswer) {
  const epoch = ++authEpoch;
  refreshPromise = null;
  mePromise = null;
  const body = { identifier, password, website: resolveWebsite(website), rememberMe: rememberMe !== false };
  if (displayName) body.displayName = displayName;
  if (securityQuestionKey) body.securityQuestionKey = securityQuestionKey;
  if (typeof securityAnswer === 'string' && securityAnswer.trim()) body.securityAnswer = securityAnswer.trim();
  const res = await request('POST', '/api/auth/register', body);
  return handleAuthSuccess(res, 'Could not create your account. Please try again.', epoch);
}

/** POST /api/auth/forgot/question {identifier,website} → {questionKey,questionText}. Throws on failure. */
export async function forgotQuestion(identifier, website) {
  const res = await request('POST', '/api/auth/forgot/question', { identifier, website: resolveWebsite(website) });
  if (!res.ok) throw makeApiError(res.status, res.data, 'No security question is set for this account — please contact the admin.');
  return res.data;
}

/** POST /api/auth/forgot/reset {identifier,securityAnswer,newPassword,website} → {ok:true}. Throws on failure. */
export async function forgotReset(identifier, securityAnswer, newPassword, website) {
  const res = await request('POST', '/api/auth/forgot/reset', { identifier, securityAnswer, newPassword, website: resolveWebsite(website) });
  if (!res.ok) throw makeApiError(res.status, res.data, 'Could not reset your password. Please check your answer and try again.');
  return res.data;
}

/** PATCH /api/me {displayName?,username?,colorTemplate?} → updated user. Throws on failure (409 duplicate username). */
export async function patchMe(payload) {
  const epoch = authEpoch;
  const res = await request('PATCH', '/api/me', payload || {});
  if (!res.ok) throw makeApiError(res.status, res.data, 'Could not save your profile. Please try again.');
  let user = normalizeUser(res.data);
  if (!user) {
    user = currentUser ? { ...currentUser, ...payload } : { ...payload };
  }
  if (epoch === authEpoch) setUser(user);
  return user;
}
export const updateMe = patchMe;

/** POST /api/auth/logout (best-effort), then clears memory state + dispatches. Never throws. */
export async function logout() {
  const epoch = ++authEpoch;
  refreshPromise = null;
  mePromise = null;
  const req = request('POST', '/api/auth/logout');
  accessToken = null;
  clearSessionFlag();
  setUser(null);
  try { await req; } catch (e) { /* ignore */ }
  if (epoch === authEpoch) {
    accessToken = null;
    clearSessionFlag();
    if (currentUser) setUser(null);
  }
  return null;
}

/** URL that starts Google OAuth (server redirects back to FRONTEND_ORIGIN/?auth=ok). */
export function googleAuthUrl() {
  return API_BASE + '/api/auth/google';
}
export const googleUrl = googleAuthUrl;
export const me = getMe;

/* ---------- OAuth return handling: ?auth=ok|error on load ---------- */
try {
  if (typeof window !== 'undefined' && typeof location !== 'undefined' && location && typeof location.search === 'string') {
    const params = new URLSearchParams(location.search);
    if (params.has('auth')) {
      params.delete('auth');
      const qs = params.toString();
      const clean = (location.pathname || '') + (qs ? '?' + qs : '') + (location.hash || '');
      try {
        if (typeof history !== 'undefined' && history && typeof history.replaceState === 'function') {
          history.replaceState(history.state, '', clean);
        }
      } catch (e) { /* ignore */ }
      // Fire-and-forget: cookie was just set, establish session in memory.
      getMe({ force: true }).catch(() => null);
    }
  }
} catch (e) { /* never throw to page */ }
