// Shared zod validation middleware.
// NOTE (agent 5): no pre-existing validate.js from agents 1/3 was present when
// this was written (server/ had not landed), so this file was created fresh.
// It is intentionally self-contained: routes import `validateBody`/`validateQuery`.

import { z } from 'zod';
import { SECURITY_QUESTION_KEYS } from '../models/User.js';

export const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
export const COLOR_TEMPLATES = [
  'classic',
  'sky',
  'ocean',
  'forest',
  'berry',
  'sunset',
  'sepia',
  'mono',
  'crimson',
  'citrus',
  'violet',
  'slate',
];

// zod v4 exposes z.strictObject(); zod v3 uses z.object().strict().
// Support both so this works regardless of the pinned major in package.json.
const strictObject =
  typeof z.strictObject === 'function'
    ? (shape) => z.strictObject(shape)
    : (shape) => z.object(shape).strict();

/** PATCH /api/me — strict: role/email/password (any unknown key) -> 400. */
export const patchMeSchema = strictObject({
  displayName: z.string().trim().max(60).transform((value) => (value === '' ? null : value)).optional(),
  username: z.string().regex(USERNAME_REGEX, 'username must match /^[a-z0-9_]{3,24}$/').optional(),
  colorTemplate: z.enum(COLOR_TEMPLATES).optional(),
  securityQuestionKey: z.enum(SECURITY_QUESTION_KEYS).optional(),
  securityAnswer: z.string().trim().min(2, 'securityAnswer must be at least 2 characters').max(100, 'securityAnswer must be at most 100 characters').optional(),
}).refine(
  (data) => (data.securityQuestionKey === undefined) === (data.securityAnswer === undefined),
  {
    message: 'Both securityQuestionKey and securityAnswer must be provided together',
    path: ['securityAnswer'],
  },
);

/** PATCH /api/admin/students/:id — strict: email/unknown keys -> 400. */
export const patchAdminStudentSchema = strictObject({
  role: z.enum(['student', 'admin']).optional(),
  displayName: z.string().trim().max(60).transform((value) => (value === '' ? null : value)).optional(),
});

/** GET /api/admin/students query — coerced ints, unknown keys stripped. */
export const adminStudentsQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

/**
 * Build express middleware validating req[source] against `schema`.
 * On success req[source] is replaced with the parsed (trimmed/coerced) value.
 * On failure: 400 { error:{ code:'VALIDATION_ERROR', message:'Validation failed',
 *                   fields:{'<path>':'<message>'}, details:[{path,message}] } }
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? (source === 'body' ? {} : {}));
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        path: issue.path.join('.') || '(root)',
        message: issue.message,
      }));
      const fields = {};
      for (const issue of issues) {
        if (!(issue.path in fields)) fields[issue.path] = issue.message;
      }
      // House error shape (agent 1 errorHandler / agent 3 authGuard deny()):
      // { error: { code, message, ... } } — fields/details carried inside.
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          fields,
          details: issues,
        },
      });
    }
    req[source] = result.data;
    return next();
  };
}

export const validateBody = (schema) => validate(schema, 'body');
export const validateQuery = (schema) => validate(schema, 'query');

export default validateBody;
