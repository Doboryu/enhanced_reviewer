import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAuthService,
  slugifyUsername,
  AuthError,
} from '../src/services/authService.js';
import {
  requireAuth,
  requireAdmin,
  verifyAccessToken,
  verifyRefreshToken,
  signAccessToken,
} from '../src/middleware/authGuard.js';
import { isGoogleConfigured, googleCallbackURL } from '../src/config/googleStrategy.js';
import { createAuthController } from '../src/controllers/authController.js';

const SECRET = 'test-secret';

function makeFakeRepo() {
  const users = new Map();
  let seq = 0;
  const by = (key, v) => [...users.values()].find((u) => String(u[key]) === String(v)) ?? null;
  return {
    users,
    async findByEmail(email) { return by('email', email); },
    async findById(id) { return by('id', id); },
    async findByUsername(username) { return by('username', username); },
    async findByGoogleId(googleId) { return by('googleId', googleId); },
    async create(data) {
      if (
        (typeof data.email === 'string' && by('email', data.email)) ||
        (data.username && by('username', data.username))
      ) {
        const err = new Error('duplicate key');
        err.code = 11000;
        throw err;
      }
      seq += 1;
      const user = { id: String(seq), ...data };
      users.set(user.id, user);
      return user;
    },
    async updateById(id, patch) {
      const user = users.get(String(id));
      if (!user) return null;
      Object.assign(user, patch);
      return user;
    },
  };
}

function makeService() {
  const repo = makeFakeRepo();
  const service = createAuthService({ userRepo: repo, secret: SECRET, bcryptRounds: 4 });
  return { repo, service };
}

function mockRes() {
  return {
    statusCode: null,
    body: null,
    cookies: {},
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    cookie(name, value, opts) { this.cookies[name] = { value, opts }; return this; },
    clearCookie(name, opts) { this.cookies[name] = { cleared: true, opts }; return this; },
  };
}

test('slugifyUsername produces valid slugs', () => {
  assert.equal(slugifyUsername('John.Doe+test'), 'john_doe_test');
  assert.equal(slugifyUsername('café'), 'cafe');
  assert.equal(slugifyUsername('ab'), 'abuser');
  assert.equal(slugifyUsername('---'), 'user');
  assert.match(slugifyUsername('a'.repeat(40)), /^[a-z0-9_]{3,24}$/);
});

test('register hashes password, returns public user + tokens, no secrets leaked', async () => {
  const { repo, service } = makeService();
  const { user, accessToken, refreshToken } = await service.register('  Jane.Doe@Example.COM ', 'Password123!');

  assert.equal(user.email, 'jane.doe@example.com');
  assert.equal(user.username, 'jane_doe');
  assert.equal(user.role, 'student');
  assert.equal(user.colorTemplate, 'classic');
  assert.equal(user.passwordHash, undefined);
  assert.equal(user.refreshTokenHash, undefined);
  assert.ok(accessToken && refreshToken);

  const stored = repo.users.get(user.id);
  assert.ok(stored.passwordHash.startsWith('$2'));
  assert.notEqual(stored.passwordHash, 'Password123!');
  assert.ok(stored.refreshTokenHash && stored.refreshTokenHash !== refreshToken);

  const payload = verifyAccessToken(accessToken, { secret: SECRET });
  assert.equal(payload.sub, user.id);
  assert.equal(payload.type, 'access');
  assert.equal(verifyRefreshToken(refreshToken, { secret: SECRET }).type, 'refresh');
  assert.throws(() => verifyAccessToken(refreshToken, { secret: SECRET }), /Invalid access token/);
});

test('register rejects duplicate email with 409 and short passwords with 400', async () => {
  const { service } = makeService();
  await service.register('dup@example.com', 'Password123!');
  await assert.rejects(
    service.register('DUP@example.com', 'Password123!'),
    (err) => err instanceof AuthError && err.status === 409,
  );
  await assert.rejects(
    service.register('short@example.com', 'short'),
    (err) => err instanceof AuthError && err.status === 400,
  );
});

test('username uniquifier appends numeric suffix on collision', async () => {
  const { service } = makeService();
  const a = await service.register('sam@example.com', 'Password123!');
  const b = await service.register('sam@other.org', 'Password123!');
  const c = await service.register('sam.third@example.net', 'Password123!');
  assert.equal(a.user.username, 'sam');
  assert.notEqual(a.user.username, b.user.username);
  assert.match(b.user.username, new RegExp(`^${a.user.username.replace(/user$/, '')}\\d+$|^sam\\d+$`));
  assert.ok(c.user.username);
  assert.equal(new Set([a.user.username, b.user.username, c.user.username]).size, 3);
});

test('login succeeds with correct password, fails 401 with wrong password or unknown email', async () => {
  const { service } = makeService();
  await service.register('lee@example.com', 'Correct Horse1!');
  const ok = await service.login(' LEE@example.com', 'Correct Horse1!');
  assert.equal(ok.user.email, 'lee@example.com');
  assert.ok(ok.accessToken);

  await assert.rejects(
    service.login('lee@example.com', 'wrong password'),
    (err) => err.status === 401 && /Invalid email or password/.test(err.message),
  );
  await assert.rejects(
    service.login('nobody@example.com', 'Correct Horse1!'),
    (err) => err.status === 401 && /Invalid email or password/.test(err.message),
  );
});

test('refresh rotates: old refresh token is invalidated, new one works', async () => {
  const { service } = makeService();
  const first = await service.register('rot@example.com', 'Password123!');
  const second = await service.refresh(first.refreshToken);
  assert.ok(second.accessToken);
  assert.notEqual(second.refreshToken, first.refreshToken);

  await assert.rejects(
    service.refresh(first.refreshToken),
    (err) => err.status === 401,
  );
  const third = await service.refresh(second.refreshToken);
  assert.equal(third.user.id, first.user.id);
});

test('refresh rejects access tokens and garbage', async () => {
  const { service } = makeService();
  const { accessToken } = await service.register('garb@example.com', 'Password123!');
  await assert.rejects(service.refresh(accessToken), (err) => err.status === 401);
  await assert.rejects(service.refresh('not.a.token'), (err) => err.status === 401);
  await assert.rejects(service.refresh(''), (err) => err.status === 401);
});

test('logout clears the stored hash so refresh no longer works', async () => {
  const { repo, service } = makeService();
  const { user, refreshToken } = await service.register('out@example.com', 'Password123!');
  await service.logout(user.id);
  assert.equal(repo.users.get(user.id).refreshTokenHash, null);
  await assert.rejects(service.refresh(refreshToken), (err) => err.status === 401);
  await service.logout('nonexistent-id'); // idempotent, must not throw
});

test('requireAuth sets req.user from Bearer token; rejects missing/invalid', () => {
  const token = signAccessToken(
    { id: '42', email: 'a@b.co', role: 'admin', username: 'abby' },
    { secret: SECRET },
  );
  let nextCalled = false;
  const req = { headers: { authorization: `Bearer ${token}` } };
  requireAuth({ secret: SECRET })(req, mockRes(), () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, { id: '42', email: 'a@b.co', role: 'admin', username: 'abby' });

  const res1 = mockRes();
  requireAuth({ secret: SECRET })({ headers: {} }, res1, () => assert.fail('next must not run'));
  assert.equal(res1.statusCode, 401);

  const res2 = mockRes();
  requireAuth({ secret: SECRET })(
    { headers: { authorization: 'Bearer garbage' } },
    res2,
    () => assert.fail('next must not run'),
  );
  assert.equal(res2.statusCode, 401);
});

test('requireAdmin: 403 for students, passes admins, 401 unauthenticated', () => {
  const resStudent = mockRes();
  requireAdmin({ user: { id: '1', role: 'student' } }, resStudent, () => assert.fail('must not pass'));
  assert.equal(resStudent.statusCode, 403);

  let passed = false;
  requireAdmin({ user: { id: '2', role: 'admin' } }, mockRes(), () => { passed = true; });
  assert.equal(passed, true);

  const resAnon = mockRes();
  requireAdmin({}, resAnon, () => assert.fail('must not pass'));
  assert.equal(resAnon.statusCode, 401);
});

test('google config helpers degrade gracefully without env', async () => {
  const savedId = process.env.GOOGLE_CLIENT_ID;
  const savedSecret = process.env.GOOGLE_CLIENT_SECRET;
  const savedCb = process.env.GOOGLE_CALLBACK_URL;
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_SECRET;
  delete process.env.GOOGLE_CALLBACK_URL;
  try {
    assert.equal(isGoogleConfigured(), false);
    assert.equal(googleCallbackURL({}), 'http://localhost:5000/api/auth/google/callback');
    assert.equal(isGoogleConfigured({ GOOGLE_CLIENT_ID: 'x', GOOGLE_CLIENT_SECRET: 'y' }), true);
    assert.equal(
      googleCallbackURL({ GOOGLE_CALLBACK_URL: 'https://api.example.com/api/auth/google/callback' }),
      'https://api.example.com/api/auth/google/callback',
    );
  } finally {
    if (savedId !== undefined) process.env.GOOGLE_CLIENT_ID = savedId;
    if (savedSecret !== undefined) process.env.GOOGLE_CLIENT_SECRET = savedSecret;
    if (savedCb !== undefined) process.env.GOOGLE_CALLBACK_URL = savedCb;
  }
});

test('findOrCreateForGoogle creates, then links by verified email', async () => {
  const { repo, service } = makeService();
  const existing = await service.register('linkme@example.com', 'Password123!');

  const linked = await service.findOrCreateForGoogle({
    googleId: 'g-123',
    email: 'LinkMe@Example.com',
    displayName: 'Link Me',
  });
  assert.equal(String(linked.id), existing.user.id);
  assert.equal(repo.users.get(existing.user.id).googleId, 'g-123');

  const again = await service.findOrCreateForGoogle({
    googleId: 'g-123',
    email: 'linkme@example.com',
    displayName: 'Link Me',
  });
  assert.equal(String(again.id), existing.user.id);

  const fresh = await service.findOrCreateForGoogle({
    googleId: 'g-999',
    email: 'newgoogler@example.com',
    displayName: 'New Googler',
  });
  assert.equal(fresh.displayName, 'New Googler');
  assert.equal(fresh.role, 'student');
  assert.match(fresh.username, /^[a-z0-9_]{3,24}$/);
  assert.equal(fresh.passwordHash, undefined);

  const tokens = await service.issueForGoogleUser(fresh);
  assert.ok(tokens.accessToken && tokens.refreshToken);
  assert.equal(tokens.user.passwordHash, undefined);
});

test('adapts agent-2-shaped repository (ForAuth finders, updateFields, set/clearRefreshHash)', async () => {
  // Mimics repositories/userRepository.js: plain finders hide secrets
  // (select:false), *ForAuth finders include them, updates go through
  // updateFields, refresh hash through setRefreshHash/clearRefreshHash.
  const store = new Map();
  let seq = 0;
  const stripSecrets = (u) => {
    if (!u) return null;
    const { passwordHash, refreshTokenHash, googleId, ...rest } = u;
    return { ...rest };
  };
  const byField = (k, v) => [...store.values()].find((u) => String(u[k]) === String(v)) ?? null;
  const agent2Repo = {
    async create(data) {
      seq += 1;
      const u = { id: String(seq), role: 'student', colorTemplate: 'classic', ...data };
      store.set(u.id, u);
      return u;
    },
    async findByEmail(email) { return stripSecrets(byField('email', email)); },
    async findByEmailForAuth(email) { return byField('email', email); },
    async findById(id) { return stripSecrets(byField('id', id)); },
    async findByIdForAuth(id) { return byField('id', id); },
    async findByUsername(username) { return stripSecrets(byField('username', username)); },
    async findByGoogleId(googleId) { return byField('googleId', googleId); },
    async updateFields(id, patch) {
      if ('refreshTokenHash' in patch) throw new Error('denylisted');
      const u = store.get(String(id));
      if (!u) return null;
      Object.assign(u, patch);
      return stripSecrets(u);
    },
    async setRefreshHash(id, hash) { Object.assign(store.get(String(id)), { refreshTokenHash: hash }); },
    async clearRefreshHash(id) { delete store.get(String(id)).refreshTokenHash; },
  };

  const service = createAuthService({ userRepo: agent2Repo, secret: SECRET, bcryptRounds: 4 });
  const reg = await service.register('agent2@example.com', 'Password123!');
  assert.equal(reg.user.username, 'agent2');

  // Login only works if the service used findByEmailForAuth (plain would hide the hash).
  const loggedIn = await service.login('agent2@example.com', 'Password123!');
  assert.equal(loggedIn.user.id, reg.user.id);

  // Refresh only works via findByIdForAuth + setRefreshHash rotation.
  const rotated = await service.refresh(loggedIn.refreshToken);
  assert.ok(rotated.refreshToken);
  await assert.rejects(service.refresh(loggedIn.refreshToken), (e) => e.status === 401);

  // Logout goes through clearRefreshHash.
  await service.logout(reg.user.id);
  assert.equal(store.get(reg.user.id).refreshTokenHash, undefined);
  await assert.rejects(service.refresh(rotated.refreshToken), (e) => e.status === 401);

  // Google linking goes through updateFields.
  const linked = await service.findOrCreateForGoogle({
    googleId: 'g-agent2', email: 'agent2@example.com', displayName: 'Agent Two',
  });
  assert.equal(String(linked.id), reg.user.id);
  assert.equal(store.get(reg.user.id).googleId, 'g-agent2');
});

test('googleCallbackURL precedence: GOOGLE_CALLBACK_URL > RENDER_EXTERNAL_URL > localhost', () => {
  assert.equal(
    googleCallbackURL({
      GOOGLE_CALLBACK_URL: '  https://custom.example.com/api/auth/google/callback  ',
      RENDER_EXTERNAL_URL: 'https://render.example.com/',
      PORT: '4000',
    }),
    'https://custom.example.com/api/auth/google/callback',
  );

  assert.equal(
    googleCallbackURL({
      GOOGLE_CALLBACK_URL: '   ',
      RENDER_EXTERNAL_URL: '  https://app.onrender.com///  ',
      PORT: '4000',
    }),
    'https://app.onrender.com/api/auth/google/callback',
  );

  assert.equal(
    googleCallbackURL({
      RENDER_EXTERNAL_URL: 'https://app.onrender.com',
    }),
    'https://app.onrender.com/api/auth/google/callback',
  );

  assert.equal(
    googleCallbackURL({
      RENDER_EXTERNAL_URL: '   ',
      PORT: '8081',
    }),
    'http://localhost:8081/api/auth/google/callback',
  );

  assert.equal(
    googleCallbackURL({}),
    'http://localhost:5000/api/auth/google/callback',
  );
});

test('register persists trimmed displayName, normalizes blank to null, rejects >60 chars and non-string', async () => {
  const { repo, service } = makeService();

  const valid = await service.register('alice@example.com', 'Password123!', {
    displayName: '  Alice   Smith  ',
  });
  assert.equal(valid.user.displayName, 'Alice   Smith');
  assert.equal(repo.users.get(valid.user.id).displayName, 'Alice   Smith');

  const exact60 = 'a'.repeat(60);
  const atLimit = await service.register('limit@example.com', 'Password123!', {
    displayName: `  ${exact60}  `,
  });
  assert.equal(atLimit.user.displayName, exact60);

  const blank = await service.register('blank@example.com', 'Password123!', {
    displayName: '   ',
  });
  assert.equal(blank.user.displayName, null);
  assert.equal(repo.users.get(blank.user.id).displayName, null);

  await assert.rejects(
    service.register('toolong@example.com', 'Password123!', { displayName: 'x'.repeat(61) }),
    (err) => err instanceof AuthError && err.status === 400 && err.code === 'INVALID_DISPLAY_NAME',
  );

  await assert.rejects(
    service.register('nonstring@example.com', 'Password123!', { displayName: 12345 }),
    (err) => err instanceof AuthError && err.status === 400 && err.code === 'INVALID_DISPLAY_NAME',
  );

  await assert.rejects(
    service.register('objname@example.com', 'Password123!', { displayName: { name: 'bad' } }),
    (err) => err instanceof AuthError && err.status === 400 && err.code === 'INVALID_DISPLAY_NAME',
  );
});

test('authController.register forwards displayName to authService and surfaces 400 on invalid displayName', async () => {
  const { service } = makeService();
  const controller = createAuthController({ authService: service });

  const okRes = mockRes();
  await controller.register(
    {
      body: {
        email: 'ctrl@example.com',
        password: 'Password123!',
        displayName: '  Ctrl User ',
        securityQuestionKey: 'pet',
        securityAnswer: 'Buddy',
      },
    },
    okRes,
  );
  assert.equal(okRes.statusCode, 201);
  assert.equal(okRes.body.user.displayName, 'Ctrl User');
  assert.equal(okRes.body.user.hasSecurityQuestion, true);
  assert.equal(okRes.body.user.securityQuestionKey, 'pet');
  assert.equal(okRes.body.user.securityAnswerHash, undefined);

  const badRes = mockRes();
  await controller.register(
    {
      body: {
        email: 'ctrl2@example.com',
        password: 'Password123!',
        displayName: 42,
        securityQuestionKey: 'pet',
        securityAnswer: 'Buddy',
      },
    },
    badRes,
  );
  assert.equal(badRes.statusCode, 400);
  assert.equal(badRes.body.error.code, 'INVALID_DISPLAY_NAME');
});

test('MAX_USERS safety cap: returns 503 REGISTRATION_CLOSED when reached; existing Google login still allowed; 0 disables cap', async () => {
  const repo = makeFakeRepo();
  repo.countUsers = async () => repo.users.size;
  const service = createAuthService({ userRepo: repo, secret: SECRET, bcryptRounds: 4, maxUsers: 2 });

  await service.register('u1@example.com', 'Password123!');
  await service.register('u2@example.com', 'Password123!');

  // 3rd registration is rejected with 503 REGISTRATION_CLOSED
  await assert.rejects(
    service.register('u3@example.com', 'Password123!'),
    (err) => err instanceof AuthError && err.status === 503 && err.code === 'REGISTRATION_CLOSED',
  );

  // Controller surfaces 503 REGISTRATION_CLOSED cleanly
  const controller = createAuthController({ authService: service });
  const res = mockRes();
  await controller.register(
    {
      body: {
        email: 'u3@example.com',
        password: 'Password123!',
        securityQuestionKey: 'pet',
        securityAnswer: 'Milo',
      },
    },
    res,
  );
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.error.code, 'REGISTRATION_CLOSED');

  // New Google user is also capped when at limit
  await assert.rejects(
    service.findOrCreateForGoogle({ googleId: 'g-new', email: 'newg@example.com', displayName: 'New' }),
    (err) => err instanceof AuthError && err.status === 503 && err.code === 'REGISTRATION_CLOSED',
  );

  // Existing user linking/signing in via Google is still allowed
  const linked = await service.findOrCreateForGoogle({ googleId: 'g-u1', email: 'u1@example.com', displayName: 'U1' });
  assert.equal(linked.email, 'u1@example.com');

  // maxUsers: 0 disables the cap
  const uncapped = createAuthService({ userRepo: repo, secret: SECRET, bcryptRounds: 4, maxUsers: 0 });
  const u3 = await uncapped.register('u3@example.com', 'Password123!');
  assert.equal(u3.user.email, 'u3@example.com');
});

test('username-only registration omits email, rejects duplicate username, and supports username login', async () => {
  const { repo, service } = makeService();
  const a = await service.register('  Juan_01  ', 'Password123!', {
    securityQuestionKey: 'food',
    securityAnswer: '  Adobo   Rice ',
  });
  assert.equal(a.user.username, 'juan_01');
  assert.equal(a.user.email, null);
  assert.equal(a.user.hasSecurityQuestion, true);
  assert.equal(a.user.securityQuestionKey, 'food');
  assert.equal(a.user.securityAnswerHash, undefined);
  assert.equal('email' in repo.users.get(a.user.id), false);

  // Second username-only account does not collide on omitted email
  const b = await service.register('maria_02', 'Password123!', {
    securityQuestionKey: 'city',
    securityAnswer: 'Manila',
  });
  assert.equal(b.user.username, 'maria_02');
  assert.equal('email' in repo.users.get(b.user.id), false);

  // Duplicate username -> 409 USERNAME_TAKEN
  await assert.rejects(
    service.register('JUAN_01', 'Password123!', { securityQuestionKey: 'pet', securityAnswer: 'Rex' }),
    (err) => err instanceof AuthError && err.status === 409 && err.code === 'USERNAME_TAKEN',
  );

  // Invalid identifier -> 400 INVALID_IDENTIFIER
  await assert.rejects(
    service.register('bad user!', 'Password123!'),
    (err) => err instanceof AuthError && err.status === 400 && err.code === 'INVALID_IDENTIFIER',
  );

  // Login by username (case-insensitive)
  const loggedIn = await service.login('  JUAN_01 ', 'Password123!');
  assert.equal(loggedIn.user.id, a.user.id);
});

test('forgot password via security question: lookup, reset, normalization, refresh revocation, errors', async () => {
  const { repo, service } = makeService();
  const reg = await service.register('juan_sec', 'OldPass123!', {
    securityQuestionKey: 'pet',
    securityAnswer: '  Bantay   Jr  ',
  });
  const legacy = await service.register('legacy@example.com', 'LegacyPass1!');
  assert.equal(legacy.user.hasSecurityQuestion, false);

  // 1. Question lookup succeeds for user with security question
  const q = await service.getForgotQuestion('JUAN_SEC');
  assert.equal(q.questionKey, 'pet');
  assert.equal(q.questionText, 'What was the name of your first pet?');

  // 2. Question lookup returns 404 NO_SECURITY_QUESTION for legacy user & unknown user
  await assert.rejects(
    service.getForgotQuestion('legacy@example.com'),
    (err) => err instanceof AuthError && err.status === 404 && err.code === 'NO_SECURITY_QUESTION',
  );
  await assert.rejects(
    service.getForgotQuestion('ghost_user'),
    (err) => err instanceof AuthError && err.status === 404 && err.code === 'NO_SECURITY_QUESTION',
  );

  // 3. Reset rejects weak password (400), wrong answer (401), legacy user (404)
  await assert.rejects(
    service.resetPasswordWithSecurityAnswer('juan_sec', 'bantay jr', 'weak'),
    (err) => err instanceof AuthError && err.status === 400 && err.code === 'PASSWORD_WEAK',
  );
  await assert.rejects(
    service.resetPasswordWithSecurityAnswer('juan_sec', 'wrong pet', 'NewPass123!'),
    (err) => err instanceof AuthError && err.status === 401 && err.code === 'INVALID_SECURITY_ANSWER',
  );
  await assert.rejects(
    service.resetPasswordWithSecurityAnswer('legacy@example.com', 'anything', 'NewPass123!'),
    (err) => err instanceof AuthError && err.status === 404 && err.code === 'NO_SECURITY_QUESTION',
  );

  // 4. Reset succeeds with case/space-normalized answer and revokes existing refresh token
  const reset = await service.resetPasswordWithSecurityAnswer('juan_sec', '  BANTAY jr ', 'NewPass123!');
  assert.deepEqual(reset, { ok: true });
  assert.equal(repo.users.get(reg.user.id).refreshTokenHash, null);
  await assert.rejects(service.refresh(reg.refreshToken), (err) => err.status === 401);

  // Old password rejected, new password works
  await assert.rejects(service.login('juan_sec', 'OldPass123!'), (err) => err.status === 401);
  const loggedIn = await service.login('juan_sec', 'NewPass123!');
  assert.equal(loggedIn.user.id, reg.user.id);

  // 5. Controller endpoints wire forgotQuestion & forgotReset cleanly
  const controller = createAuthController({ authService: service });
  const qRes = mockRes();
  await controller.forgotQuestion({ body: { identifier: 'juan_sec' } }, qRes);
  assert.equal(qRes.statusCode, 200);
  assert.equal(qRes.body.questionKey, 'pet');

  const rRes = mockRes();
  await controller.forgotReset(
    { body: { identifier: 'juan_sec', securityAnswer: 'bantay jr', newPassword: 'AnotherPass1!' } },
    rRes,
  );
  assert.equal(rRes.statusCode, 200);
  assert.deepEqual(rRes.body, { ok: true });
});

test('User schema: email optional with partial unique index, securityAnswerHash stripped in toJSON/toObject', async () => {
  const { userSchema, SECURITY_QUESTIONS } = await import('../src/models/User.js');
  assert.equal(Object.keys(SECURITY_QUESTIONS).length, 6);
  assert.equal(userSchema.path('email').isRequired, false);
  const indexes = userSchema.indexes();
  const emailIdx = indexes.find(([fields]) => fields.email === 1);
  assert.ok(emailIdx, 'partial email index present');
  assert.equal(emailIdx[1].unique, true);
  assert.deepEqual(emailIdx[1].partialFilterExpression, { email: { $type: 'string' } });
  const sample = { passwordHash: 'h', googleId: 'g', refreshTokenHash: 'r', securityAnswerHash: 's', __v: 0, username: 'u' };
  const transformed = userSchema.options.toJSON.transform(null, { ...sample });
  assert.deepEqual(transformed, { username: 'u' });
});
