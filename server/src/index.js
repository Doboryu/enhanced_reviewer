import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import cors from 'cors';
import express from 'express';
import passport from 'passport';

import { connectDb, disconnectDb, getDbState } from './config/db.js';
import { assertJwtSecretConfigured } from './middleware/authGuard.js';
import errorHandler from './middleware/errorHandler.js';
import {
  apiLimiter,
  authLimiter,
  registerLimiter,
  progressWriteLimiter,
  credentialLimiter,
  forgotLimiter,
  forgotIpLimiter,
} from './middleware/rateLimits.js';
import { rejectInjection } from './middleware/securityGuard.js';

const DEFAULT_FRONTEND_ORIGIN = 'http://localhost:8080';

/**
 * Parse a comma-separated list of allowed frontend origins.
 * Trims whitespace, strips trailing slashes, drops empty entries and `*`
 * (wildcards are never allowed with credentials), and falls back to the
 * default local origin when empty.
 */
export function parseAllowedOrigins(raw) {
  const source = typeof raw === 'string' && raw.trim() ? raw : DEFAULT_FRONTEND_ORIGIN;
  const origins = source
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => entry.length > 0 && entry !== '*');
  return origins.length > 0 ? origins : [DEFAULT_FRONTEND_ORIGIN];
}

const ALLOWED_ORIGINS = parseAllowedOrigins(process.env.FRONTEND_ORIGIN);
const PORT = process.env.PORT || 5000;

// Fail loud at boot: production without JWT_SECRET aborts here (dotenv has
// already run via the import above), rather than booting a server whose
// every auth request fails. Covers both `node src/index.js` and runners
// that import this module and listen themselves.
assertJwtSecretConfigured();

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(
  cors({
    origin(origin, cb) {
      // Allow requests without an Origin header (e.g., curl or Render health checks).
      if (!origin) return cb(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
      // Reject disallowed origins cleanly without throwing noisy 500 errors.
      return cb(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '64kb' }));
app.use(passport.initialize());

// Rate limiters (agent 4, middleware/rateLimits.js): general first, then
// specific path limiters, all before the routers below.
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/auth/login', credentialLimiter);
app.use('/api/auth/register', registerLimiter, credentialLimiter);
app.use('/api/auth/forgot/question', forgotIpLimiter, forgotLimiter);
app.use('/api/auth/forgot/reset', forgotIpLimiter, forgotLimiter);
app.put('/api/progress/:subjectId/:term', progressWriteLimiter);

// Injection guard on write surfaces, before routers.
app.use(['/api/auth', '/api/progress', '/api/me', '/api/admin'], rejectInjection);

function dbStateLabel() {
  return getDbState();
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    db: dbStateLabel(),
    uptime: Math.round(process.uptime()),
  });
});

// Routers are implemented concurrently by other agents. Mount each router
// only if its file exists at startup, so this app boots (e.g. /api/health)
// before/without them. Routers are expected to define paths relative to
// their mount prefix (e.g. auth router defines /register, /login).
// A router that instead defines full paths (e.g. /me, /admin/students)
// is detected and mounted at /api so it is not double-prefixed.
function pickRouter(mod) {
  return (
    mod.default ??
    mod.router ??
    mod.authRouter ??
    mod.progressRouter ??
    mod.meRouter ??
    mod.profileRouter ??
    mod.adminRouter
  );
}

function routePaths(router, prefix = '', out = []) {
  for (const layer of router?.stack || []) {
    if (layer.route?.path) {
      out.push(prefix + layer.route.path);
    } else if (layer.handle?.stack) {
      // Nested router mounted via .use(): recurse so fully-prefixed routes
      // inside it are still detected (no double-prefixing). Express stores
      // the mount path only inside the layer regexp (e.g. ^\/admin\/?...).
      const m = String(layer.regexp?.source ?? '').match(/^\^\\\/([^\\(]+?)(?:\\\/)?(?:\(\?:|$)/);
      const mount = m ? `/${m[1]}` : '';
      routePaths(layer.handle, prefix + (mount === '/' ? '' : mount), out);
    }
  }
  return out;
}

async function mountRouterIfPresent(mountPath, segment, candidates) {
  for (const candidate of candidates) {
    const url = new URL(candidate, import.meta.url);
    if (!fs.existsSync(fileURLToPath(url))) continue;

    try {
      const mod = await import(url.href);
      const router = pickRouter(mod);
      if (!router) {
        // File exists but exports nothing usable: fail loud at boot rather
        // than silently serving 404s for a whole API surface.
        throw new Error(`Router ${candidate} has no default/router export for ${mountPath}`);
      }
      const paths = routePaths(router);
      const isFullyPrefixed = paths.some(
        (p) => p === `/${segment}` || p.startsWith(`/${segment}/`)
      );
      app.use(isFullyPrefixed ? '/api' : mountPath, router);
    } catch (err) {
      throw new Error(`Failed to load router ${candidate} for ${mountPath}: ${err.message}`);
    }
    return;
  }
  console.warn(`Router not found for ${mountPath} (tried: ${candidates.join(', ')})`);
}

await mountRouterIfPresent('/api/auth', 'auth', ['./routes/authRoutes.js']);
await mountRouterIfPresent('/api/progress', 'progress', ['./routes/progressRoutes.js']);
await mountRouterIfPresent('/api/me', 'me', [
  './routes/meRoutes.js',
  './routes/profileRoutes.js',
]);
await mountRouterIfPresent('/api/admin', 'admin', ['./routes/adminRoutes.js']);

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
});

app.use(errorHandler);

export { app };
export default app;

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  try {
    await connectDb();
    const server = app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });

    let shuttingDown = false;
    const shutdown = (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`Received ${signal}, shutting down gracefully...`);

      const forceTimer = setTimeout(() => {
        console.error('Forced shutdown after 10s timeout');
        process.exit(1);
      }, 10000);
      forceTimer.unref();

      server.close(async (closeErr) => {
        if (closeErr) {
          console.error(`Error closing HTTP server: ${closeErr.message}`);
        }
        try {
          await disconnectDb();
        } catch (dbErr) {
          console.error(`Error disconnecting MongoDB: ${dbErr.message}`);
          process.exit(1);
        }
        clearTimeout(forceTimer);
        process.exit(closeErr ? 1 : 0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}
