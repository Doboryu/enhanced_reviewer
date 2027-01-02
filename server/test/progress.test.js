/* Progress backend tests — node:test, fake repo, no live DB / no deps.
   Run: node --test server/test/progress.test.js   (from repo root)
   Covers: round-trip, last-write-wins merge (stale/equal), 400s,
   payload sanitization, ownership scoping, controller auth/shape. */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createProgressService,
  validateTermData,
  ValidationError,
  SUBJECT_IDS,
  TERMS,
} from '../src/services/progressService.js';
import { createProgressController, getUserIdFromRequest } from '../src/controllers/progressController.js';

/* Canonical repo interface (spec §1/§5.2):
   findByUserId(userId), findByUserSubjectTerm(userId, subjectId, term),
   upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt)
   Fake sets timestamps.updatedAt = clientUpdatedAt (deterministic);
   tests can seed updatedAt explicitly to exercise the exact merge rule. */
class FakeProgressRepo {
  constructor() {
    this.docs = new Map(); // `${userId}|${subjectId}|${term}` -> doc
    this.calls = []; // every userId the repo was scoped with, in order
  }
  seed(doc) {
    this.docs.set(`${doc.userId}|${doc.subjectId}|${doc.term}`, { ...doc });
  }
  async findByUserId(userId) {
    this.calls.push(userId);
    return [...this.docs.values()].filter((d) => d.userId === userId).map((d) => structuredClone(d));
  }
  async findByUserSubjectTerm(userId, subjectId, term) {
    this.calls.push(userId);
    const doc = this.docs.get(`${userId}|${subjectId}|${term}`);
    return doc ? structuredClone(doc) : null;
  }
  async upsertByUserSubjectTerm(userId, subjectId, term, data, clientUpdatedAt) {
    this.calls.push(userId);
    const key = `${userId}|${subjectId}|${term}`;
    const doc = {
      ...(this.docs.get(key) || {}),
      userId, subjectId, term,
      data: structuredClone(data),
      clientUpdatedAt,
      updatedAt: clientUpdatedAt,
    };
    this.docs.set(key, doc);
    return structuredClone(doc);
  }
}

function termEntry(overrides = {}) {
  return {
    lessons: [0, 1],
    flashKnown: [2],
    quizBest: 4,
    quizAttempts: 1,
    quizTotal: 5,
    labSteps: [0],
    last: 1000,
    lastView: 'lessons',
    ...overrides,
  };
}

function is400With(pathPart) {
  return (err) => {
    assert.ok(err instanceof ValidationError, `expected ValidationError, got ${err}`);
    assert.equal(err.status, 400);
    assert.ok(Array.isArray(err.details) && err.details.length > 0, 'details present');
    if (pathPart) {
      assert.ok(
        err.details.some((d) => (d.path || []).join('.').includes(pathPart)),
        `expected a detail path containing "${pathPart}", got ${JSON.stringify(err.details)}`,
      );
    }
    return true;
  };
}

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
}

test('allowlist constants match spec subject/term ids', () => {
  assert.deepEqual(SUBJECT_IDS, ['mobile', 'python', 'java', 'cpp', 'hci', 'platform']);
  assert.deepEqual(TERMS, ['prelim', 'midterm', 'prefinals', 'finals']);
});

test('round-trip: PUT then GET returns {subjects:{subjectId:{term:data}}} with pure term data', async () => {
  const repo = new FakeProgressRepo();
  const service = createProgressService({ progressRepo: repo });

  const put = await service.putProgress('user-a', 'mobile', 'prelim', {
    data: termEntry(),
    clientUpdatedAt: 1000,
  });
  assert.equal(put.applied, true);
  assert.equal(put.subjectId, 'mobile');
  assert.equal(put.term, 'prelim');
  assert.deepEqual(put.data, termEntry());

  const got = await service.getProgress('user-a');
  assert.deepEqual(got, { subjects: { mobile: { prelim: termEntry() } } });
  // clientUpdatedAt lives on the doc only, never inside returned data
  assert.equal('clientUpdatedAt' in got.subjects.mobile.prelim, false);

  // second term/subject round-trips independently
  await service.putProgress('user-a', 'python', 'midterm', { data: termEntry({ lessons: [3] }), clientUpdatedAt: 1001 });
  const got2 = await service.getProgress('user-a');
  assert.deepEqual(Object.keys(got2.subjects).sort(), ['mobile', 'python']);
  assert.deepEqual(got2.subjects.python.midterm.lessons, [3]);
});

test('GET for user with no progress returns empty subjects object', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  assert.deepEqual(await service.getProgress('nobody'), { subjects: {} });
});

test('GET filters stored docs outside the allowlist (defense in depth)', async () => {
  const repo = new FakeProgressRepo();
  repo.seed({ userId: 'u', subjectId: 'bogus', term: 'prelim', data: termEntry(), clientUpdatedAt: 1, updatedAt: 1 });
  repo.seed({ userId: 'u', subjectId: 'mobile', term: 'summer', data: termEntry(), clientUpdatedAt: 1, updatedAt: 1 });
  const service = createProgressService({ progressRepo: repo });
  assert.deepEqual(await service.getProgress('u'), { subjects: {} });
});

test('stale write (clientUpdatedAt < stored updatedAt) is not applied and returns existing data', async () => {
  const repo = new FakeProgressRepo();
  const service = createProgressService({ progressRepo: repo });
  await service.putProgress('u', 'java', 'finals', { data: termEntry({ lessons: [9] }), clientUpdatedAt: 2000 });

  const stale = await service.putProgress('u', 'java', 'finals', {
    data: termEntry({ lessons: [0] }),
    clientUpdatedAt: 1999,
  });
  assert.equal(stale.applied, false);
  assert.deepEqual(stale.data.lessons, [9]); // existing winning data, not the stale input
  assert.equal(stale.clientUpdatedAt, 2000);

  const got = await service.getProgress('u');
  assert.deepEqual(got.subjects.java.finals.lessons, [9]);
});

test('merge compares against stored timestamps.updatedAt specifically', async () => {
  const repo = new FakeProgressRepo();
  // Stored: client wrote at 1000, but the doc's updatedAt (server write time) is 5000.
  // An incoming write at 3000 is newer than stored clientUpdatedAt yet older
  // than updatedAt -> must be rejected per spec/task merge rule.
  repo.seed({ userId: 'u', subjectId: 'cpp', term: 'prelim', data: termEntry({ lessons: [7] }), clientUpdatedAt: 1000, updatedAt: 5000 });
  const service = createProgressService({ progressRepo: repo });

  const rejected = await service.putProgress('u', 'cpp', 'prelim', { data: termEntry({ lessons: [1] }), clientUpdatedAt: 3000 });
  assert.equal(rejected.applied, false);
  assert.deepEqual(rejected.data.lessons, [7]);

  const accepted = await service.putProgress('u', 'cpp', 'prelim', { data: termEntry({ lessons: [1] }), clientUpdatedAt: 5000 });
  assert.equal(accepted.applied, true); // >= updatedAt applies (equal applies)
});

test('equal timestamp applies (>= last-write-wins); newer write overwrites', async () => {
  const repo = new FakeProgressRepo();
  const service = createProgressService({ progressRepo: repo });
  await service.putProgress('u', 'hci', 'prefinals', { data: termEntry({ lessons: [1] }), clientUpdatedAt: 1000 });

  const equal = await service.putProgress('u', 'hci', 'prefinals', { data: termEntry({ lessons: [2] }), clientUpdatedAt: 1000 });
  assert.equal(equal.applied, true);
  assert.deepEqual(equal.data.lessons, [2]);

  const newer = await service.putProgress('u', 'hci', 'prefinals', { data: termEntry({ lessons: [3] }), clientUpdatedAt: 1001 });
  assert.equal(newer.applied, true);
  assert.deepEqual((await service.getProgress('u')).subjects.hci.prefinals.lessons, [3]);
});

test('invalid subjectId / term -> 400 zod-style errors', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  await assert.rejects(
    service.putProgress('u', 'rust', 'prelim', { data: termEntry(), clientUpdatedAt: 1 }),
    is400With('subjectId'),
  );
  await assert.rejects(
    service.putProgress('u', 'mobile', 'summer', { data: termEntry(), clientUpdatedAt: 1 }),
    is400With('term'),
  );
  await assert.rejects(service.putProgress('u', undefined, undefined, { data: termEntry(), clientUpdatedAt: 1 }), is400With('subjectId'));
});

test('payload sanitization: float/negative/duplicate/non-number array entries, unknown keys stripped', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  const put = await service.putProgress('u', 'platform', 'midterm', {
    data: {
      lessons: [3.9, 1.2, 3, -4, 'x', null, true, Number.NaN, 1, Infinity],
      flashKnown: [2.7, 2.1, -1],
      labSteps: [],
      quizBest: 7.5,
      quizAttempts: 2,
      quizTotal: 10,
      last: 1234,
      lastView: 'quiz',
      isAdmin: true, // unknown extra key -> stripped
      evil: { nested: 1 },
    },
    clientUpdatedAt: 1234,
    extraTopLevel: 'stripped',
  });
  assert.equal(put.applied, true);
  assert.deepEqual(put.data.lessons, [1, 3]); // trunc, drop neg/non-number/NaN/Inf, dedupe, sort
  assert.deepEqual(put.data.flashKnown, [2]);
  assert.deepEqual(put.data.labSteps, []);
  assert.equal(put.data.quizBest, 7.5); // scalar numbers preserved as-is
  assert.equal('isAdmin' in put.data, false);
  assert.equal('evil' in put.data, false);
  assert.deepEqual(Object.keys(put.data).sort(), ['flashKnown', 'labSteps', 'last', 'lastView', 'lessons', 'quizAttempts', 'quizBest', 'quizTotal']);
});

test('missing fields default to fresh-entry values; explicit lastView "" preserved, any short string accepted', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  const bare = await service.putProgress('u', 'mobile', 'prelim', { data: {}, clientUpdatedAt: 10 });
  assert.deepEqual(bare.data, {
    lessons: [], flashKnown: [], quizBest: 0, quizAttempts: 0, quizTotal: 0, labSteps: [], last: 0, lastView: 'lessons',
  });

  const emptyView = await service.putProgress('u', 'mobile', 'midterm', { data: { lastView: '' }, clientUpdatedAt: 10 });
  assert.equal(emptyView.data.lastView, '');

  const futureView = await service.putProgress('u', 'mobile', 'finals', { data: { lastView: 'review-mode' }, clientUpdatedAt: 10 });
  assert.equal(futureView.data.lastView, 'review-mode');
});

test('wrong types -> 400 (data shape, array fields, scalar numbers, lastView, clientUpdatedAt)', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  const put = (body) => service.putProgress('u', 'mobile', 'prelim', body);

  await assert.rejects(put({ data: [], clientUpdatedAt: 1 }), is400With('data'));
  await assert.rejects(put({ data: null, clientUpdatedAt: 1 }), is400With('data'));
  await assert.rejects(put({ data: 'nope', clientUpdatedAt: 1 }), is400With('data'));
  await assert.rejects(put(null), is400With(''));
  await assert.rejects(put({ data: { lessons: 'all' }, clientUpdatedAt: 1 }), is400With('lessons'));
  await assert.rejects(put({ data: { flashKnown: 3 }, clientUpdatedAt: 1 }), is400With('flashKnown'));
  await assert.rejects(put({ data: { quizBest: 'high' }, clientUpdatedAt: 1 }), is400With('quizBest'));
  await assert.rejects(put({ data: { quizAttempts: -1 }, clientUpdatedAt: 1 }), is400With('quizAttempts'));
  await assert.rejects(put({ data: { quizTotal: Number.POSITIVE_INFINITY }, clientUpdatedAt: 1 }), is400With('quizTotal'));
  await assert.rejects(put({ data: { last: -5 }, clientUpdatedAt: 1 }), is400With('last'));
  await assert.rejects(put({ data: { lastView: 42 }, clientUpdatedAt: 1 }), is400With('lastView'));
  await assert.rejects(put({ data: { lastView: 'x'.repeat(33) }, clientUpdatedAt: 1 }), is400With('lastView'));
  await assert.rejects(put({ data: termEntry(), clientUpdatedAt: -1 }), is400With('clientUpdatedAt'));
  await assert.rejects(put({ data: termEntry(), clientUpdatedAt: 'not-a-date' }), is400With('clientUpdatedAt'));
  await assert.rejects(put({ data: termEntry(), clientUpdatedAt: { at: 1 } }), is400With('clientUpdatedAt'));
  await assert.rejects(put({ data: termEntry({ last: 0 }) }), is400With('clientUpdatedAt')); // absent + no usable data.last
});

test('clientUpdatedAt falls back to data.last when omitted; ISO/numeric strings accepted', async () => {
  const service = createProgressService({ progressRepo: new FakeProgressRepo() });
  const viaLast = await service.putProgress('u', 'mobile', 'prelim', { data: termEntry({ last: 4321 }) });
  assert.equal(viaLast.applied, true);
  assert.equal(viaLast.clientUpdatedAt, 4321);

  const viaIso = await service.putProgress('u', 'mobile', 'midterm', {
    data: termEntry(),
    clientUpdatedAt: new Date(6000).toISOString(),
  });
  assert.equal(viaIso.clientUpdatedAt, 6000);
});

test('validateTermData collects multiple errors at once (zod-style)', () => {
  try {
    validateTermData({ lessons: 'x', quizBest: -1, lastView: 9 });
    assert.fail('should have thrown');
  } catch (err) {
    assert.ok(err instanceof ValidationError);
    const paths = err.details.map((d) => (d.path || []).join('.'));
    assert.ok(paths.includes('data.lessons'), paths.join(','));
    assert.ok(paths.includes('data.quizBest'), paths.join(','));
    assert.ok(paths.includes('data.lastView'), paths.join(','));
  }
});

test('ownership: repo is always scoped by the caller userId; users do not see/overwrite each other', async () => {
  const repo = new FakeProgressRepo();
  const service = createProgressService({ progressRepo: repo });

  await service.putProgress('user-a', 'mobile', 'prelim', { data: termEntry({ lessons: [1] }), clientUpdatedAt: 100 });
  await service.putProgress('user-b', 'mobile', 'prelim', { data: termEntry({ lessons: [2] }), clientUpdatedAt: 50 });

  assert.deepEqual((await service.getProgress('user-a')).subjects.mobile.prelim.lessons, [1]);
  assert.deepEqual((await service.getProgress('user-b')).subjects.mobile.prelim.lessons, [2]);
  assert.deepEqual(await service.getProgress('user-c'), { subjects: {} });
  assert.ok(repo.calls.every((id) => ['user-a', 'user-b', 'user-c'].includes(id)));
  assert.ok(repo.calls.includes('user-a') && repo.calls.includes('user-b'));
});

test("adapter: agent 2's landed repo shape (getForUser/getTerm/upsertTerm) works via factory", async () => {
  const docs = new Map();
  const agent2Repo = {
    async getForUser(userId) { return [...docs.values()].filter((d) => d.userId === userId); },
    async getTerm(userId, subjectId, term) { return docs.get(`${userId}|${subjectId}|${term}`) || null; },
    async upsertTerm(userId, subjectId, term, data, clientUpdatedAt) {
      const doc = { userId, subjectId, term, data, clientUpdatedAt, updatedAt: clientUpdatedAt };
      docs.set(`${userId}|${subjectId}|${term}`, doc);
      return doc;
    },
  };
  const service = createProgressService({ progressRepo: agent2Repo });
  const put = await service.putProgress('u', 'cpp', 'finals', { data: termEntry({ lessons: [5] }), clientUpdatedAt: 42 });
  assert.equal(put.applied, true);
  assert.deepEqual((await service.getProgress('u')).subjects.cpp.finals.lessons, [5]);
});

test('routes: factory mounts GET / and PUT /:subjectId/:term behind the injected guard (express, ephemeral port)', async () => {
  const express = (await import('express')).default;
  const { createProgressRoutes } = await import('../src/routes/progressRoutes.js');
  const repo = new FakeProgressRepo();
  const service = createProgressService({ progressRepo: repo });
  const fakeGuard = (req, res, next) => { req.user = { id: 'route-user' }; next(); };
  const app = express();
  app.use(express.json({ limit: '64kb' }));
  app.use('/api/progress', createProgressRoutes({ progressService: service, requireAuth: fakeGuard }));

  const server = app.listen(0);
  try {
    const base = `http://127.0.0.1:${server.address().port}/api/progress`;
    const putRes = await fetch(`${base}/hci/prelim`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data: termEntry(), clientUpdatedAt: 777 }),
    });
    assert.equal(putRes.status, 200);
    const putBody = await putRes.json();
    assert.equal(putBody.applied, true);
    assert.equal(putBody.term, 'prelim');

    const getRes = await fetch(base);
    assert.equal(getRes.status, 200);
    assert.deepEqual(await getRes.json(), { subjects: { hci: { prelim: termEntry() } } });

    const badRes = await fetch(`${base}/hci/nope`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data: termEntry(), clientUpdatedAt: 778 }),
    });
    assert.equal(badRes.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  // Default router (real agent-3 guard): unauthenticated request is 401 before any repo/DB call.
  const realMod = await import('../src/routes/progressRoutes.js');
  const app2 = express();
  app2.use(express.json({ limit: '64kb' }));
  app2.use('/api/progress', realMod.default);
  const server2 = app2.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server2.address().port}/api/progress`);
    assert.equal(res.status, 401);
  } finally {
    await new Promise((resolve) => server2.close(resolve));
  }
});

test('controller: GET/PUT happy path, stale 200 applied:false, 400 json, 401 without req.user, body userId spoof ignored', async () => {
  const repo = new FakeProgressRepo();
  const controller = createProgressController(createProgressService({ progressRepo: repo }));
  const asUser = { user: { id: 'user-a' } };

  // PUT applied
  let res = mockRes();
  await controller.putProgress(
    { ...asUser, params: { subjectId: 'mobile', term: 'prelim' }, body: { data: termEntry(), clientUpdatedAt: 2000, userId: 'victim' } },
    res,
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.applied, true);
  assert.equal(res.body.subjectId, 'mobile');
  assert.deepEqual(res.body.data, termEntry());
  // spoofed body userId ignored: stored under token user, not "victim"
  assert.deepEqual(await createProgressService({ progressRepo: repo }).getProgress('victim'), { subjects: {} });

  // GET
  res = mockRes();
  await controller.getProgress({ ...asUser }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { subjects: { mobile: { prelim: termEntry() } } });

  // stale PUT -> 200 applied:false with existing data
  res = mockRes();
  await controller.putProgress(
    { ...asUser, params: { subjectId: 'mobile', term: 'prelim' }, body: { data: termEntry({ lessons: [] }), clientUpdatedAt: 1000 } },
    res,
  );
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.applied, false);
  assert.deepEqual(res.body.data.lessons, [0, 1]);

  // invalid term -> 400 with details
  res = mockRes();
  await controller.putProgress(
    { ...asUser, params: { subjectId: 'mobile', term: 'nope' }, body: { data: termEntry(), clientUpdatedAt: 3000 } },
    res,
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.equal(res.body.error.message, 'Validation failed');
  assert.ok(res.body.error.details.length > 0);

  // no authenticated user -> 401 on both handlers
  res = mockRes();
  await controller.getProgress({}, res);
  assert.equal(res.statusCode, 401);
  res = mockRes();
  await controller.putProgress({ params: { subjectId: 'mobile', term: 'prelim' }, body: { data: termEntry(), clientUpdatedAt: 1 } }, res);
  assert.equal(res.statusCode, 401);

  // req.user {_id} shape (Mongoose-ish) also accepted
  assert.equal(getUserIdFromRequest({ user: { _id: 'mongo-id' } }), 'mongo-id');
  assert.equal(getUserIdFromRequest({ user: { userId: 'x' } }), 'x');
  assert.equal(getUserIdFromRequest({}), null);
});

test('validateTermData caps array length at 500 entries to prevent Atlas M0 doc bloat', () => {
  const ok500 = Array.from({ length: 500 }, (_, i) => i);
  const res = validateTermData({ lessons: ok500 });
  assert.equal(res.lessons.length, 500);

  const tooBig = Array.from({ length: 501 }, (_, i) => i);
  assert.throws(
    () => validateTermData({ lessons: tooBig }),
    is400With('lessons'),
  );
});
