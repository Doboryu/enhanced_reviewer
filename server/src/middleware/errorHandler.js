/**
 * Central error-handling middleware.
 * Responds with JSON: { error: { code, message } } (plus `details` for
 * validation failures). Stack traces are never sent to clients.
 */
// eslint-disable-next-line no-unused-vars -- 4-arg signature is required by Express
export function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = isProd ? 'Internal server error' : err?.message || 'Internal server error';
  let details;

  if (err) {
    if (err.name === 'ZodError' || Array.isArray(err.issues)) {
      status = 400;
      code = 'VALIDATION_ERROR';
      message = 'Validation failed';
      details = err.issues;
    } else if (err.name === 'ValidationError') {
      // Mongoose validation error, or our own ValidationError carrying a
      // ready-made zod-style `details` array (preserve it verbatim).
      status = 400;
      code = 'VALIDATION_ERROR';
      message = 'Validation failed';
      details = Array.isArray(err.details)
        ? err.details
        : Object.values(err.errors || {}).map((e) => ({
            path: e.path,
            message: e.message,
          }));
    } else if (err.name === 'CastError') {
      status = 400;
      code = 'INVALID_INPUT';
      message = 'Invalid input';
    } else if (err.code === 11000 || err.code === '11000') {
      // MongoDB duplicate key.
      status = 409;
      code = 'DUPLICATE_KEY';
      message = 'Resource already exists';
      const fields = err.keyValue ? Object.keys(err.keyValue) : [];
      if (fields.length > 0) {
        details = fields.map((field) => ({ path: field, message: 'already in use' }));
      }
    } else if (err.name === 'TokenExpiredError') {
      status = 401;
      code = 'TOKEN_EXPIRED';
      message = 'Token expired';
    } else if (
      err.name === 'JsonWebTokenError' ||
      err.name === 'NotBeforeError' ||
      err.name === 'TokenRevokedError'
    ) {
      status = 401;
      code = 'INVALID_TOKEN';
      message = 'Invalid token';
    } else if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
      status = 400;
      code = 'INVALID_JSON';
      message = 'Invalid JSON body';
    } else if (Number.isInteger(err.status) || Number.isInteger(err.statusCode)) {
      status = err.status || err.statusCode;
      if (status >= 400 && status < 600) {
        code = typeof err.code === 'string' && err.code ? err.code : defaultCodeForStatus(status);
        message = err.message || message;
      } else {
        status = 500;
      }
    }
  }

  const body = { error: { code, message } };
  if (details !== undefined) {
    body.error.details = details;
  }

  if (status >= 500 && !isProd) {
    // Server-side logging only; the stack is never included in the response.
    console.error(err?.stack || err);
  } else if (status >= 500) {
    console.error(err?.message || err);
  }

  res.status(status).json(body);
}

function defaultCodeForStatus(status) {
  if (status === 400) return 'BAD_REQUEST';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 429) return 'RATE_LIMITED';
  return 'INTERNAL_ERROR';
}

export default errorHandler;
