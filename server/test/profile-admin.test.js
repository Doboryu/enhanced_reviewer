// Fake-repo unit tests for profile + admin services (no DB, no deps beyond node:test).
// userRepo fake: findById / findByUsername / update / listAll.
// progressRepo fake: findByUser.

import test from 'node:test';
import assert from 'node:assert/strict';

import { createProfileService } from '../src/services/profileService.js';
import { createAdminService } from '../src/services/adminService.js';

/* ------------------------------------------------------------------ fakes */

function makeUserRepo(seed) {
  const users = seed.map((u) => ({ ...u }));
  return {
    users,
    async findById(id) {
      return users.find((u) => String(u._id ?? u.id) === String(id)) ?? null;
    },
    async findByUsername(username) {
      return users.find((u) => u.username === String(username).toLowerCase()) ?? null;
    },
    async update(id, patch) {
      const u = users.find((x) => String(x._id ?? x.id) === String(id));
      if (!u) return null;
      Object.assign(u, patch);
      return u;
    },
    async listAll() {
      return [...users];
    },
  };
}

function makeProgressRepo(docsByUser = {}) {
  return {
    async findByUser(userId) {
      return (docsByUser[String(userId)] ?? []).map((d) => ({ ...d }));
    },
  };
}

const baseUsers = () => [
  { _id: 'u-admin', email: 'boss@example.com', username: 'boss', displayName: 'Boss', role: 'admin', colorTemplate: 'classic', passwordHash: 'secret', createdAt: '2026-01-01T00:00:00.000Z' },
  { _id: 'u-1', email: 'Ana@Example.com', username: 'ana', displayName: 'Ana Cruz', role: 'student', colorTemplate: 'ocean', passwordHash: 'secret', refreshTokenHash: 'x', createdAt: '2026-01-03T00:00:00.000Z' },
  { _id: 'u-2', email: 'ben@example.com', username: 'ben_99', displayName: 'Ben Reyes', role: 'student', colorTemplate: 'classic', createdAt: '2026-01-02T00:00:00.000Z' },
  { _id: 'u-3', email: 'cora@example.com', username: 'cora', displayName: 'Cora Diaz', role: 'student', colorTemplate: 'sunset', createdAt: '2026-01-04T00:00:00.000Z' },
];

const adminActor = { id: 'u-admin', role: 'admin' };
const studentActor = { id: 'u-1', role: 'student' };

const progressSeed = {
  'u-1': [
    { subjectId: 'algo', term: 'prelim', data: { lessons: [0, 1, 1, 2], flashKnown: [0], quizBest: 8, quizAttempts: 2, quizTotal: 10, labSteps: [0], last: 1000, lastView: 'quiz', evil: 'drop-me' } },
    { subjectId: 'algo', term: 'midterm', data: { lessons: [0], flashKnown: [], quizBest: 3, quizAttempts: 1, quizTotal: 12, labSteps: [], last: 5000, lastView: 'lessons' } },
    { subjectId: 'web', term: 'prelim', data: { lessons: [], flashKnown: [1, 2, 2], quizBest: 0, quizAttempts: 0, quizTotal: 0, labSteps: [], last: 3000, lastView: 'flashcards' } },
  ],
};

/* ---------------------------------------------------------------- profile */

test('GET /api/me: fresh fetch, safe fields only', async () => {
  const repo = makeUserRepo(baseUsers());
  const svc = createProfileService({ userRepo: repo });
  const me = await svc.getMe('u-1');
  assert.deepEqual(Object.keys(me).sort(), [
    'colorTemplate',
    'displayName',
    'email',
    'hasSecurityQuestion',
    'id',
    'role',
    'securityQuestionKey',
    'username',
  ]);
  assert.equal(me.username, 'ana');
  assert.equal(me.colorTemplate, 'ocean');
  assert.equal(me.hasSecurityQuestion, false);
  assert.equal(me.securityQuestionKey, null);
  repo.users[1].displayName = 'Changed Elsewhere';
  assert.equal((await svc.getMe('u-1')).displayName, 'Changed Elsewhere');
  await assert.rejects(svc.getMe('missing'), (e) => e.status === 404);
});

test('PATCH /api/me: trims displayName, sets template', async () => {
  const svc = createProfileService({ userRepo: makeUserRepo(baseUsers()) });
  const out = await svc.patchMe('u-1', { displayName: '  Ana Maria  ', colorTemplate: 'mono' });
  assert.equal(out.displayName, 'Ana Maria');
  assert.equal(out.colorTemplate, 'mono');
  assert.equal(out.role, 'student');
});

test('PATCH /api/me: validation rejects bad enum, bad username, unknown keys; blank name clears', async () => {
  const svc = createProfileService({ userRepo: makeUserRepo(baseUsers()) });
  const bad = (patch, re) => assert.rejects(svc.patchMe('u-1', patch), (e) => e.status === 400 && re.test(e.message));
  await bad({ colorTemplate: 'neon' }, /colorTemplate/);
  await bad({ username: 'Ana!' }, /username/);
  await bad({ username: 'ab' }, /username/);
  const cleared = await svc.patchMe('u-1', { displayName: '   ' });
  assert.equal(cleared.displayName, null);
  await bad({ displayName: 'x'.repeat(61) }, /displayName/);
  await bad({ role: 'admin' }, /Unknown or forbidden/);
  await bad({ email: 'new@example.com' }, /Unknown or forbidden/);
  await bad({ password: 'hunter2' }, /Unknown or forbidden/);
  await bad({}, /No updatable/);
});

test('PATCH /api/me: duplicate username -> 409, keeping own username is ok', async () => {
  const svc = createProfileService({ userRepo: makeUserRepo(baseUsers()) });
  await assert.rejects(svc.patchMe('u-1', { username: 'ben_99' }), (e) => e.status === 409 && e.code === 'USERNAME_TAKEN');
  const same = await svc.patchMe('u-1', { username: 'ana' });
  assert.equal(same.username, 'ana');
  const renamed = await svc.patchMe('u-1', { username: 'ana_maria' });
  assert.equal(renamed.username, 'ana_maria');
});

/* ------------------------------------------------------------------ admin */

test('admin list: student actor forbidden (403)', async () => {
  const svc = createAdminService({ userRepo: makeUserRepo(baseUsers()), progressRepo: makeProgressRepo(progressSeed) });
  await assert.rejects(svc.listStudents(studentActor), (e) => e.status === 403);
  await assert.rejects(svc.listStudents(null), (e) => e.status === 403);
  await assert.rejects(svc.getStudent(studentActor, 'u-2'), (e) => e.status === 403);
  await assert.rejects(svc.patchStudent(studentActor, 'u-2', { role: 'admin' }), (e) => e.status === 403);
});

test('admin list: students only, subjectsStarted counts-based derivation', async () => {
  const svc = createAdminService({ userRepo: makeUserRepo(baseUsers()), progressRepo: makeProgressRepo(progressSeed) });
  const { items, total } = await svc.listStudents(adminActor);
  assert.equal(total, 3); // admin excluded
  assert.ok(!items.some((i) => i.id === 'u-admin'));
  const ana = items.find((i) => i.id === 'u-1');
  assert.equal(ana.passwordHash, undefined);
  assert.equal(ana.refreshTokenHash, undefined);
  const byId = Object.fromEntries(ana.subjectsStarted.map((s) => [s.subjectId, s]));
  assert.deepEqual(byId.algo.terms, ['prelim', 'midterm']);
  assert.equal(byId.algo.lessonsDone, 4); // [0,1,2] deduped + [0]
  assert.equal(byId.algo.flashKnown, 1);
  assert.equal(byId.algo.labSteps, 1);
  assert.equal(byId.algo.quizBest, 8); // highest-term quiz wins
  assert.equal(byId.algo.quizTotal, 10);
  assert.equal(byId.algo.quizAttempts, 3);
  assert.equal(byId.algo.bestTerm, 'prelim');
  assert.equal(byId.algo.lastActive, new Date(5000).toISOString());
  assert.equal(byId.algo.overallPct, undefined); // no totals invented server-side
  assert.equal(byId.web.flashKnown, 2); // deduped
});

test('admin list: case-insensitive search over username/displayName/email', async () => {
  const svc = createAdminService({ userRepo: makeUserRepo(baseUsers()), progressRepo: makeProgressRepo() });
  const ids = (r) => r.items.map((i) => i.id);
  assert.deepEqual(ids(await svc.listStudents(adminActor, { search: 'ANA' })), ['u-1']);
  assert.deepEqual(ids(await svc.listStudents(adminActor, { search: 'reyes' })), ['u-2']);
  assert.deepEqual(ids(await svc.listStudents(adminActor, { search: 'CORA@EXAMPLE' })), ['u-3']);
  assert.equal((await svc.listStudents(adminActor, { search: 'nobody' })).total, 0);
});

test('admin list: pagination math (total/page/pages, out-of-range page, clamps)', async () => {
  const users = baseUsers();
  // 3 students: createdAt desc order = cora (01-04), ana (01-03), ben (01-02)
  const svc = createAdminService({ userRepo: makeUserRepo(users), progressRepo: makeProgressRepo() });
  const p1 = await svc.listStudents(adminActor, { page: 1, limit: 2 });
  assert.deepEqual([p1.total, p1.page, p1.limit, p1.pages], [3, 1, 2, 2]);
  assert.deepEqual(p1.items.map((i) => i.id), ['u-3', 'u-1']);
  const p2 = await svc.listStudents(adminActor, { page: 2, limit: 2 });
  assert.deepEqual(p2.items.map((i) => i.id), ['u-2']);
  const p9 = await svc.listStudents(adminActor, { page: 9, limit: 2 });
  assert.deepEqual([p9.items.length, p9.total, p9.pages], [0, 3, 2]);
  const clamped = await svc.listStudents(adminActor, { page: 0, limit: 500 });
  assert.deepEqual([clamped.page, clamped.limit], [1, 100]);
});

test('admin detail: profile summary + sanitized per-term progress map', async () => {
  const svc = createAdminService({ userRepo: makeUserRepo(baseUsers()), progressRepo: makeProgressRepo(progressSeed) });
  const out = await svc.getStudent(adminActor, 'u-1');
  assert.equal(out.user.username, 'ana');
  assert.equal(out.user.passwordHash, undefined);
  assert.deepEqual(out.progress.subjects.algo.prelim.lessons, [0, 1, 2]);
  assert.equal(out.progress.subjects.algo.prelim.evil, undefined); // unknown fields stripped
  assert.equal(out.progress.subjects.web.prelim.lastView, 'flashcards');
  assert.equal(out.subjectsStarted.length, 2);
  await assert.rejects(svc.getStudent(adminActor, 'missing'), (e) => e.status === 404);
});

test('admin patch: promote ok, self-demotion 409, email/unknown rejected, 404', async () => {
  const svc = createAdminService({ userRepo: makeUserRepo(baseUsers()), progressRepo: makeProgressRepo() });
  const promoted = await svc.patchStudent(adminActor, 'u-2', { role: 'admin' });
  assert.equal(promoted.role, 'admin');
  const renamed = await svc.patchStudent(adminActor, 'u-2', { displayName: '  Ben R. ' });
  assert.equal(renamed.displayName, 'Ben R.');
  await assert.rejects(
    svc.patchStudent(adminActor, 'u-admin', { role: 'student' }),
    (e) => e.status === 409 && e.code === 'SELF_DEMOTION_FORBIDDEN',
  );
  // Re-affirming own admin role is a harmless no-op, not a self-demotion.
  assert.equal((await svc.patchStudent(adminActor, 'u-admin', { role: 'admin' })).role, 'admin');
  await assert.rejects(svc.patchStudent(adminActor, 'u-1', { email: 'x@example.com' }), (e) => e.status === 400);
  await assert.rejects(svc.patchStudent(adminActor, 'u-1', { role: 'superuser' }), (e) => e.status === 400);
  await assert.rejects(svc.patchStudent(adminActor, 'u-1', {}), (e) => e.status === 400);
  await assert.rejects(svc.patchStudent(adminActor, 'missing', { role: 'admin' }), (e) => e.status === 404);
});

/* ------------------------------------------------------- validate middleware */

test('validateBody: 400 with field errors on invalid, parsed body on valid', async (t) => {
  let mod;
  try {
    mod = await import('../src/middleware/validate.js');
  } catch (err) {
    // zod not installed yet (agent 1 installs it) — service-level validation
    // above still covers the rules; skip rather than fail the whole suite.
    t.skip(`validate.js unavailable (${err.code ?? err.message})`);
    return;
  }
  const mw = mod.validateBody(mod.patchMeSchema);
  const run = (body) => new Promise((resolve) => {
    const req = { body };
    const res = { statusCode: 200, payload: null, status(c) { this.statusCode = c; return this; }, json(p) { this.payload = p; return this; } };
    mw(req, res, () => resolve({ req, res, next: true }));
    resolve({ req, res, next: false });
  });
  const bad = await run({ role: 'admin', username: 'BAD!' });
  assert.equal(bad.res.statusCode, 400);
  assert.equal(bad.res.payload.error.code, 'VALIDATION_ERROR');
  assert.ok(bad.res.payload.error.fields.username || bad.res.payload.error.fields['(root)']);
  assert.ok(Array.isArray(bad.res.payload.error.details));
  const good = await run({ displayName: '  Ana  ' });
  assert.equal(good.req.body.displayName, 'Ana'); // trimmed by zod
});

test('colorTemplate allowlist: 12 keys in exact order across User/validate/profileService, accepts 4 new keys and rejects unknown', async () => {
  const expected = [
    'classic', 'sky', 'ocean', 'forest', 'berry', 'sunset',
    'sepia', 'mono', 'crimson', 'citrus', 'violet', 'slate',
  ];
  const { COLOR_TEMPLATES: modelTemplates, userSchema } = await import('../src/models/User.js');
  const { COLOR_TEMPLATES: validateTemplates, validateBody, patchMeSchema } = await import('../src/middleware/validate.js');
  const { COLOR_TEMPLATES: serviceTemplates } = await import('../src/services/profileService.js');

  assert.deepEqual(modelTemplates, expected);
  assert.deepEqual(userSchema.path('colorTemplate').enumValues, expected);
  assert.deepEqual(validateTemplates, expected);
  assert.deepEqual(serviceTemplates, expected);

  const svc = createProfileService({ userRepo: makeUserRepo(baseUsers()) });
  const mw = validateBody(patchMeSchema);
  const runMw = (body) => new Promise((resolve) => {
    const req = { body };
    const res = { statusCode: 200, payload: null, status(c) { this.statusCode = c; return this; }, json(p) { this.payload = p; return this; } };
    mw(req, res, () => resolve({ req, res, next: true }));
    resolve({ req, res, next: false });
  });

  for (const key of ['crimson', 'citrus', 'violet', 'slate']) {
    const res = await svc.patchMe('u-1', { colorTemplate: key });
    assert.equal(res.colorTemplate, key);
    const mwRes = await runMw({ colorTemplate: key });
    assert.equal(mwRes.next, true);
    assert.equal(mwRes.req.body.colorTemplate, key);
  }

  await assert.rejects(svc.patchMe('u-1', { colorTemplate: 'rainbow' }), (e) => e.status === 400);
  const badMw = await runMw({ colorTemplate: 'rainbow' });
  assert.equal(badMw.next, false);
  assert.equal(badMw.res.statusCode, 400);
});

test('PATCH /api/me: sets/updates security question + hashed answer; rejects partial pair or short answer', async () => {
  const repo = makeUserRepo(baseUsers());
  const svc = createProfileService({ userRepo: repo, bcryptRounds: 4 });
  const { validateBody, patchMeSchema } = await import('../src/middleware/validate.js');
  const mw = validateBody(patchMeSchema);
  const runMw = (body) => new Promise((resolve) => {
    const req = { body };
    const res = { statusCode: 200, payload: null, status(c) { this.statusCode = c; return this; }, json(p) { this.payload = p; return this; } };
    mw(req, res, () => resolve({ req, res, next: true }));
    resolve({ req, res, next: false });
  });

  // Missing pair rejected by both middleware and service
  assert.equal((await runMw({ securityQuestionKey: 'pet' })).res.statusCode, 400);
  assert.equal((await runMw({ securityAnswer: 'Buddy' })).res.statusCode, 400);
  assert.equal((await runMw({ securityQuestionKey: 'pet', securityAnswer: 'a' })).res.statusCode, 400);
  await assert.rejects(svc.patchMe('u-1', { securityQuestionKey: 'pet' }), (e) => e.status === 400);
  await assert.rejects(svc.patchMe('u-1', { securityQuestionKey: 'pet', securityAnswer: 'x' }), (e) => e.status === 400);

  // Valid pair passes middleware and persists hashed answer without leaking it
  const okMw = await runMw({ securityQuestionKey: 'game', securityAnswer: '  Mario   Kart ' });
  assert.equal(okMw.next, true);
  const updated = await svc.patchMe('u-1', { securityQuestionKey: 'game', securityAnswer: '  Mario   Kart ' });
  assert.equal(updated.hasSecurityQuestion, true);
  assert.equal(updated.securityQuestionKey, 'game');
  assert.equal(updated.securityAnswerHash, undefined);
  assert.equal(updated.securityAnswer, undefined);
  const stored = repo.users.find((u) => u._id === 'u-1');
  assert.equal(stored.securityQuestionKey, 'game');
  assert.ok(stored.securityAnswerHash.startsWith('$2'));
  assert.equal(stored.securityAnswer, undefined);
});
