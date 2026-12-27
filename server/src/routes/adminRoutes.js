// Mount at /api in server/src/index.js (agent 1): app.use('/api', adminRoutes)
// -> GET /api/admin/students, GET /api/admin/students/:id, PATCH /api/admin/students/:id
// All routes: authGuard (Bearer) + requireAdmin (403 for students), fail-closed
// if agent 3's guard exports are missing (500 instead of a public admin API).

import { Router } from 'express';
import * as authNs from '../middleware/authGuard.js';
import { validateBody, validateQuery, patchAdminStudentSchema, adminStudentsQuerySchema } from '../middleware/validate.js';
import { listStudents, getStudent, patchStudent } from '../controllers/adminController.js';

const notConfigured = (what) => (req, res) =>
  res.status(500).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: `${what} not configured` } });

const authGuard = authNs.authGuard ?? authNs.requireAuth ?? authNs.default ?? notConfigured('authGuard');
const requireAdmin = authNs.requireAdmin ?? authNs.isAdmin ?? notConfigured('requireAdmin');

const router = Router();
const adminOnly = [authGuard, requireAdmin];

router.get('/admin/students', ...adminOnly, validateQuery(adminStudentsQuerySchema), listStudents);
router.get('/admin/students/:id', ...adminOnly, getStudent);
router.patch('/admin/students/:id', ...adminOnly, validateBody(patchAdminStudentSchema), patchStudent);

export default router;
