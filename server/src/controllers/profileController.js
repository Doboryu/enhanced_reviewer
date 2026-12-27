// Profile controllers: GET/PATCH /api/me (mounted under /api by agent 1's index.js).
// Factory exported for tests/integration: createProfileController(service).

import { profileService, HttpError } from '../services/profileService.js';

const userIdOf = (req) => req.user?.id ?? req.user?._id ?? req.user?.userId ?? null;

export function createProfileController(service = profileService) {
  return {
    async getMe(req, res, next) {
      try {
        const id = userIdOf(req);
        if (!id) throw new HttpError(401, 'Authentication required', 'UNAUTHORIZED');
        const user = await service.getMe(id);
        return res.json(user);
      } catch (err) {
        return next(err);
      }
    },

    async patchMe(req, res, next) {
      try {
        const id = userIdOf(req);
        if (!id) throw new HttpError(401, 'Authentication required', 'UNAUTHORIZED');
        const user = await service.patchMe(id, req.body ?? {});
        return res.json(user);
      } catch (err) {
        return next(err);
      }
    },
  };
}

const controller = createProfileController();
export const getMe = controller.getMe;
export const patchMe = controller.patchMe;
export default controller;
