import { Router } from 'express';
import { authController, createAuthController } from '../controllers/authController.js';

// Honeypot check (kept from the OTP wave as anti-bot): humans leave `website` empty.
function isHoneypotTripped(body) {
  return !!(body && typeof body === 'object' && typeof body.website === 'string' && body.website.trim() !== '');
}

function errorBody(code, message) {
  return { error: { code, message } };
}

function stripWebsite(req) {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    if ('website' in req.body) {
      req.body = { ...req.body };
      delete req.body.website;
    }
  }
}

// Honeypot for register: silently pretend success (201 generic), create nothing.
function withRegisterHoneypot(handler) {
  return (req, res, next) => {
    if (isHoneypotTripped(req.body)) {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim() : null;
      return res.status(201).json({ user: { email } });
    }
    stripWebsite(req);
    return handler(req, res, next);
  };
}

// Honeypot for login: generic 401, no tokens, no lookup side effects beyond failure.
function withLoginHoneypot(handler) {
  return (req, res, next) => {
    if (isHoneypotTripped(req.body)) {
      return res.status(401).json(errorBody('INVALID_CREDENTIALS', 'Invalid email or password'));
    }
    stripWebsite(req);
    return handler(req, res, next);
  };
}

function withForgotQuestionHoneypot(handler) {
  return (req, res, next) => {
    if (isHoneypotTripped(req.body)) {
      return res.status(404).json(
        errorBody('NO_SECURITY_QUESTION', 'No security question is set for this account — please contact the admin.'),
      );
    }
    stripWebsite(req);
    return handler(req, res, next);
  };
}

function withForgotResetHoneypot(handler) {
  return (req, res, next) => {
    if (isHoneypotTripped(req.body)) {
      return res.status(401).json(errorBody('INVALID_SECURITY_ANSWER', 'Incorrect security answer'));
    }
    stripWebsite(req);
    return handler(req, res, next);
  };
}

/**
 * Build the auth router (mounted at /api/auth by the app entry point).
 * Pass `{ authService }` to wire a custom/fake service (tests, smoke).
 * Rate limiting is applied globally by the app bootstrap (index.js), so no
 * limiters are imported/mounted here. Email OTP was removed by user request;
 * login methods are email/password + Google OAuth.
 */
export function createAuthRoutes({ authService, controller } = {}) {
  const c = controller ?? createAuthController({ authService });
  const router = Router();
  router.post('/register', withRegisterHoneypot(c.register));
  router.post('/login', withLoginHoneypot(c.login));
  router.post('/forgot/question', withForgotQuestionHoneypot(c.forgotQuestion));
  router.post('/forgot/reset', withForgotResetHoneypot(c.forgotReset));
  router.post('/refresh', c.refresh);
  router.post('/logout', c.logout);
  router.get('/google/status', c.googleStatus);
  router.get('/google', c.google);
  router.get('/google/callback', c.googleCallback);
  return router;
}

const router = createAuthRoutes({ controller: authController });

export { router as authRouter };
export default router;
