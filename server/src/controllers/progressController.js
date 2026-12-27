/* ============================================================
   PROGRESS CONTROLLER — GET /api/progress, PUT /api/progress/:subjectId/:term
   Spec §2, §5.4. Ownership: userId ALWAYS from req.user (set by
   agent 3's authGuard requireAuth), never from body/params/query.
   ============================================================ */

import { defaultProgressService, ValidationError } from '../services/progressService.js';

/** req.user shapes tolerated: {id} | {_id} | {userId} | {sub} (strings/ids). */
export function getUserIdFromRequest(req) {
  const user = req?.user;
  if (!user) return null;
  if (typeof user === 'string' && user) return user;
  const raw = user.id ?? user._id ?? user.userId ?? user.sub;
  if (raw === null || raw === undefined || raw === '') return null;
  return typeof raw === 'string' ? raw : String(raw);
}

function sendValidation(res, err) {
  return res.status(400).json({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: err.details || [{ path: [], message: err.message, code: 'invalid_value' }],
    },
  });
}

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

export function createProgressController(progressService = defaultProgressService) {
  if (!progressService || typeof progressService.getProgress !== 'function' || typeof progressService.putProgress !== 'function') {
    throw new Error('createProgressController requires a progress service with getProgress/putProgress');
  }

  async function getProgress(req, res, next) {
    try {
      const userId = getUserIdFromRequest(req);
      if (!userId) return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
      const { subjects } = await progressService.getProgress(userId);
      return res.status(200).json({ subjects });
    } catch (err) {
      if (err instanceof ValidationError || err?.status === 400) return sendValidation(res, err);
      if (typeof next === 'function') return next(err);
      return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }

  async function putProgress(req, res, next) {
    try {
      const userId = getUserIdFromRequest(req);
      if (!userId) return sendError(res, 401, 'UNAUTHORIZED', 'Unauthorized');
      const { subjectId, term } = req.params || {};
      const result = await progressService.putProgress(userId, subjectId, term, req.body);
      // 200 for both applied:true and stale applied:false (existing data returned).
      return res.status(200).json({
        applied: result.applied,
        subjectId: result.subjectId,
        term: result.term,
        data: result.data,
        clientUpdatedAt: result.clientUpdatedAt,
      });
    } catch (err) {
      if (err instanceof ValidationError || err?.status === 400) return sendValidation(res, err);
      if (typeof next === 'function') return next(err);
      return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
    }
  }

  return { getProgress, putProgress };
}

export const progressController = createProgressController();
export default progressController;
