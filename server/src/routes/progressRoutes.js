/* ============================================================
   PROGRESS ROUTES — spec §2:
     GET /api/progress
     PUT /api/progress/:subjectId/:term
   Both behind agent 3's authGuard `requireAuth` (Bearer access JWT
   -> req.user). Imported dynamically with a fail-closed 401 fallback
   so this module still loads (and stays closed) if middleware/
   authGuard.js has not landed yet or exports it under an alias.
   Integrator: normal landed state is the real requireAuth.
   ============================================================ */

import { Router } from 'express';
import { createProgressController } from '../controllers/progressController.js';
import { defaultProgressService } from '../services/progressService.js';

function failClosedAuth(req, res) {
  return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
}

function resolveRequireAuth(mod) {
  if (!mod) return failClosedAuth;
  const candidate = mod.requireAuth || mod.authGuard || mod.authenticate || (typeof mod.default === 'function' ? mod.default : null);
  return typeof candidate === 'function' ? candidate : failClosedAuth;
}

const authMod = await import('../middleware/authGuard.js').catch(() => null);
export const requireAuthGuard = resolveRequireAuth(authMod);

export function createProgressRoutes({ progressService = defaultProgressService, requireAuth = requireAuthGuard } = {}) {
  const guard = typeof requireAuth === 'function' ? requireAuth : failClosedAuth;
  const controller = createProgressController(progressService);
  const router = Router();

  router.get('/', guard, controller.getProgress);
  router.put('/:subjectId/:term', guard, controller.putProgress);

  return router;
}

const router = createProgressRoutes();
export { router };
export default router;
