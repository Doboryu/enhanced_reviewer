// Regression tests for backend-fixer pass (subagent 8):
// - house error shape { error: { code, message[, details] } } on progress paths
// - logout cookie attributes mirror production set-cookie attributes
// - production boot fails loud without JWT_SECRET; dev does not
// - errorHandler preserves ready-made validation details
// - makeAdmin with missing ADMIN_EMAIL exits 1 cleanly (no DB attempt)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createProgressController } from '../src/controllers/progressController.js';
import { ValidationError } from '../src/services/progressService.js';
import { createProgressRoutes } from '../src/routes/progressRoutes.js';
import { clearRefreshCookie, setRefreshCookie } from '../src/controllers/authController.js';
import { assertJwtSecretConfigured } from '../src/middleware/authGuard.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { app, parseAllowedOrigins } from '../src/index.js';
import { getDbState, disconnectDb } from '../src/config/db.js';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(s) { this.statusCode = s; return this; },
    json(b) { this.body = b; return this; },
  };
}

function withEnv(patch, fn) {
  const saved = {};
  for (const k of Object.keys(patch)) { saved[k] = process.env[k]; if (patch[k] === undefined) delete process.env[k]; else process.env[k] = patch[k]; }
  try { return fn(); } finally {
    for (const k of Object.keys(patch)) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
  }
}

test('progress controller: 401/400/500 all use nested {error:{code,message[,details]}} shape', async () => {
  const controller = createProgressController({
    getProgress: async () => ({ subjects: {} }),
    putProgress: async () => { throw new ValidationError([{ path: ['term'], message: 'bad term', code: 'invalid_enum' }]); },
  });

  let res = mockRes();
  await controller.getProgress({}, res); // no req.user, no next -> direct 401
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });

  res = mockRes();
  await controller.putProgress(
    { user: { id: 'u1' }, params: { subjectId: 'python', term: 'nope' }, body: { data: {}, clientUpdatedAt: 1 } },
    res,
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.equal(res.body.error.message, 'Validation failed');
  assert.deepEqual(res.body.error.details, [{ path: ['term'], message: 'bad term', code: 'invalid_enum' }]);
  assert.equal(res.body.code, undefined); // no flat top-level code anymore

  const boom = createProgressController({
    getProgress: async () => { throw new Error('db exploded'); },
    putProgress: async () => ({}),
  });
  res = mockRes();
  await boom.getProgress({ user: { id: 'u1' } }, res); // no next -> direct 500
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
});

test('progress routes: fail-closed fallback (no guard) uses nested error shape', async () => {
  const express = (await import('express')).default;
  const app = express();
  app.use('/api/progress', createProgressRoutes({
    progressService: { getProgress: async () => ({ subjects: {} }), putProgress: async () => ({}) },
    requireAuth: null, // forces failClosedAuth
  }));
  const server = app.listen(0);
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}/api/progress`);
    assert.equal(r.status, 401);
    assert.deepEqual(await r.json(), { error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  } finally {
    server.close();
  }
});

test('errorHandler: preserves ready-made details array on ValidationError-named errors', () => {
  const details = [{ path: ['data'], message: 'data must be a plain object', code: 'invalid_type' }];
  const err = new ValidationError(details);
  const res = mockRes();
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.deepEqual(res.body.error.details, details);
});

test('clearRefreshCookie mirrors setRefreshCookie attributes in production (SameSite=None + Secure)', () => {
  withEnv({ NODE_ENV: 'production' }, () => {
    let cleared = null;
    let set = null;
    clearRefreshCookie({ clearCookie: (name, opts) => { cleared = { name, opts }; } });
    setRefreshCookie({ cookie: (name, val, opts) => { set = { name, val, opts }; } }, 'tok');
    assert.equal(cleared.name, 'refreshToken');
    assert.equal(cleared.opts.sameSite, 'none');
    assert.equal(cleared.opts.secure, true);
    assert.equal(cleared.opts.path, '/api/auth');
    assert.equal(cleared.opts.sameSite, set.opts.sameSite);
    assert.equal(cleared.opts.secure, set.opts.secure);
  });
  withEnv({ NODE_ENV: undefined }, () => {
    let cleared = null;
    clearRefreshCookie({ clearCookie: (name, opts) => { cleared = opts; } });
    assert.equal(cleared.sameSite, 'lax');
    assert.equal(cleared.secure, false);
  });
});

test('assertJwtSecretConfigured: throws in production without secret, passes in dev / with secret', () => {
  withEnv({ NODE_ENV: 'production', JWT_SECRET: undefined }, () => {
    assert.throws(() => assertJwtSecretConfigured(), /JWT_SECRET is not configured/);
    assert.equal(assertJwtSecretConfigured('explicit-secret'), 'explicit-secret');
  });
  withEnv({ NODE_ENV: 'production', JWT_SECRET: 'from-env' }, () => {
    assert.equal(assertJwtSecretConfigured(), 'from-env');
  });
  withEnv({ NODE_ENV: undefined, JWT_SECRET: undefined }, () => {
    assert.equal(typeof assertJwtSecretConfigured(), 'string'); // dev fallback, no throw
  });
});

test('boot: importing server entry in production without JWT_SECRET fails loud (child process)', () => {
  const r = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "await import('./src/index.js'); console.log('BOOTED')"],
    {
      cwd: serverDir,
      encoding: 'utf8',
      env: { ...process.env, NODE_ENV: 'production', JWT_SECRET: '' },
      timeout: 30000,
    },
  );
  assert.notEqual(r.status, 0, `expected non-zero exit, got stdout=${r.stdout} stderr=${r.stderr}`);
  assert.match(r.stderr + r.stdout, /JWT_SECRET is not configured/);
  assert.doesNotMatch(r.stdout, /BOOTED/);
});

test('makeAdmin: missing ADMIN_EMAIL exits 1 with clean message and no DB connection attempt', () => {
  const r = spawnSync(process.execPath, ['scripts/makeAdmin.js'], {
    cwd: serverDir,
    encoding: 'utf8',
    env: { ...process.env, ADMIN_EMAIL: '', MONGO_URI: '' },
    timeout: 30000,
  });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /ADMIN_EMAIL env var is missing/);
  assert.doesNotMatch(r.stderr, /MONGO_URI|MongoDB|Error:/);
});

test('parseAllowedOrigins: strips trailing slashes, splits comma list, falls back to default, blocks wildcard', () => {
  assert.deepEqual(
    parseAllowedOrigins('https://app.example.com/'),
    ['https://app.example.com'],
  );
  assert.deepEqual(
    parseAllowedOrigins('https://a.example.com///,  https://b.example.com/ , , http://localhost:5173 '),
    ['https://a.example.com', 'https://b.example.com', 'http://localhost:5173'],
  );
  assert.deepEqual(parseAllowedOrigins(undefined), ['http://localhost:8080']);
  assert.deepEqual(parseAllowedOrigins(''), ['http://localhost:8080']);
  assert.deepEqual(parseAllowedOrigins('   ,  '), ['http://localhost:8080']);
  assert.deepEqual(parseAllowedOrigins('*'), ['http://localhost:8080']);
  assert.deepEqual(
    parseAllowedOrigins('https://app.example.com, *'),
    ['https://app.example.com'],
  );
});

test('GET /api/health returns ok, db state label, and uptime; CORS handles allowed, disallowed, and no-origin', async () => {
  assert.equal(getDbState(), 'disconnected');
  await disconnectDb(); // safe no-op when disconnected

  const server = app.listen(0);
  try {
    const base = `http://127.0.0.1:${server.address().port}`;

    // No Origin header (e.g. curl / Render health check)
    const r = await fetch(`${base}/api/health`);
    assert.equal(r.status, 200);
    const body = await r.json();
    assert.equal(body.ok, true);
    assert.equal(body.db, 'disconnected');
    assert.equal(typeof body.uptime, 'number');
    assert.ok(Number.isInteger(body.uptime) && body.uptime >= 0);

    // Allowed default origin
    const allowedOrigin = parseAllowedOrigins(process.env.FRONTEND_ORIGIN)[0];
    const rAllowed = await fetch(`${base}/api/health`, {
      headers: { Origin: allowedOrigin },
    });
    assert.equal(rAllowed.status, 200);
    assert.equal(rAllowed.headers.get('access-control-allow-origin'), allowedOrigin);
    assert.equal(rAllowed.headers.get('access-control-allow-credentials'), 'true');

    // Disallowed origin: rejected cleanly (no 500, no ACAO header)
    const rBlocked = await fetch(`${base}/api/health`, {
      headers: { Origin: 'https://evil.invalid' },
    });
    assert.equal(rBlocked.status, 200);
    assert.equal(rBlocked.headers.get('access-control-allow-origin'), null);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
