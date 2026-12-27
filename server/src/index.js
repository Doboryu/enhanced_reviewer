import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import cors from 'cors';
import express from 'express';
import passport from 'passport';

import { connectDb } from './config/db.js';
import { assertJwtSecretConfigured } from './middleware/authGuard.js';
import errorHandler from './middleware/errorHandler.js';
import {
  apiLimiter,
  authLimiter,
  credentialLimiter,
} from './middleware/rateLimits.js';
import { rejectInjection } from './middleware/securityGuard.js';

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:8080';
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
    origin: FRONTEND_ORIGIN,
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
app.use('/api/auth/register', credentialLimiter);

// Injection guard on write surfaces, before routers.
app.use(['/api/auth', '/api/progress', '/api/me', '/api/admin'], rejectInjection);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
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
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}
