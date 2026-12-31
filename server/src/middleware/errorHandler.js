/**
 * Redact MongoDB connection URI credentials if they ever appear in an error
 * message or stack trace before logging.
 */
function redactConnectionUri(value) {
  if (typeof value !== 'string') return value;
  return value.replace(/(mongodb(?:\+srv)?:\/\/)[^\s/@]+@/gi, '$1[redacted]@');
}

/**
 * Central error-handling middleware.
 * Responds with JSON: { error: { code, message } } (plus `details` for
 * validation failures). Stack traces and connection URIs are never sent to clients.
 */
// eslint-disable-next-line no-unused-vars -- 4-arg signature is required by Express
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isProd = process.env.NODE_ENV === 'production';

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = isProd
    ? 'Internal server error'
    : redactConnectionUri(err?.message) || 'Internal server error';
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
    } else if (
      err.name === 'MongooseServerSelectionError' ||
      err.name === 'MongoServerSelectionError' ||
      err.name === 'MongoNetworkError' ||
      err.name === 'MongoNetworkTimeoutError'
    ) {
      status = 503;
      code = 'SERVICE_UNAVAILABLE';
      message = 'Database temporarily unavailable';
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
    } else if (
      err.type === 'entity.too.large' ||
      err.status === 413 ||
      err.statusCode === 413
    ) {
      status = 413;
      code = 'PAYLOAD_TOO_LARGE';
      message = 'Request body is too large';
    } else if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
      status = 400;
      code = 'INVALID_JSON';
      message = 'Invalid JSON body';
    } else if (Number.isInteger(err.status) || Number.isInteger(err.statusCode)) {
      status = err.status || err.statusCode;
      if (status >= 400 && status < 600) {
        code = typeof err.code === 'string' && err.code ? err.code : defaultCodeForStatus(status);
        message =
          status >= 500 && isProd
            ? 'Internal server error'
            : redactConnectionUri(err.message) || message;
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
    // Server-side logging only; the stack and URIs are never included in the response.
    console.error(redactConnectionUri(err?.stack) || redactConnectionUri(err?.message) || err?.name || 'Internal error');
  } else if (status >= 500) {
    console.error(redactConnectionUri(err?.message) || err?.name || 'Internal error');
  }

  res.status(status).json(body);
}

function defaultCodeForStatus(status) {
  if (status === 400) return 'BAD_REQUEST';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 413) return 'PAYLOAD_TOO_LARGE';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503) return 'SERVICE_UNAVAILABLE';
  return 'INTERNAL_ERROR';
}

export default errorHandler;
