// Mount at /api in server/src/index.js (agent 1): app.use('/api', profileRoutes)
// -> GET /api/me, PATCH /api/me

import { Router } from 'express';
import * as authNs from '../middleware/authGuard.js';
import { validateBody, patchMeSchema } from '../middleware/validate.js';
import { getMe, patchMe } from '../controllers/profileController.js';

// Agent 3's guard is expected to export `authGuard` (named or default).
// Namespace import + resolution keeps this working across either shape, and
// fails closed (500) rather than ever mounting a public /api/me.
const authGuard =
  authNs.authGuard ?? authNs.requireAuth ?? authNs.default ??
  ((req, res) => res.status(500).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'authGuard not configured' } }));

const router = Router();

router.get('/me', authGuard, getMe);
router.patch('/me', authGuard, validateBody(patchMeSchema), patchMe);

export default router;
