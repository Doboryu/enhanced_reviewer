// Admin controllers: GET /api/admin/students, GET & PATCH /api/admin/students/:id.
// Guard (authGuard + requireAdmin) is applied in adminRoutes; the service
// re-checks the actor role as defense in depth.

import { adminService } from '../services/adminService.js';

const actorOf = (req) => req.user ?? null;

export function createAdminController(service = adminService) {
  return {
    async listStudents(req, res, next) {
      try {
        const { search = '', page = 1, limit = 20 } = req.query ?? {};
        const result = await service.listStudents(actorOf(req), { search, page, limit });
        return res.json(result);
      } catch (err) {
        return next(err);
      }
    },

    async getStudent(req, res, next) {
      try {
        const result = await service.getStudent(actorOf(req), req.params.id);
        return res.json(result);
      } catch (err) {
        return next(err);
      }
    },

    async patchStudent(req, res, next) {
      try {
        const user = await service.patchStudent(actorOf(req), req.params.id, req.body ?? {});
        return res.json(user);
      } catch (err) {
        return next(err);
      }
    },
  };
}

const controller = createAdminController();
export const listStudents = controller.listStudents;
export const getStudent = controller.getStudent;
export const patchStudent = controller.patchStudent;
export default controller;
