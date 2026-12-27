/**
 * Injection guard: recursively reject object keys starting with `$` or
 * containing `.` (e.g. MongoDB operator payloads like `{"$ne": null}` or
 * dotted paths) in request bodies and query strings. Also require
 * POST/PATCH bodies, when present, to be plain objects.
 */

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasForbiddenKey(value, seen = new Set()) {
  if (Array.isArray(value)) {
    if (seen.has(value)) return false;
    seen.add(value);
    return value.some((item) => hasForbiddenKey(item, seen));
  }
  if (typeof value === 'object' && value !== null) {
    if (seen.has(value)) return false;
    seen.add(value);
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) return true;
      if (hasForbiddenKey(value[key], seen)) return true;
    }
  }
  return false;
}

// eslint-disable-next-line no-unused-vars -- 3-arg signature is required by Express
export function rejectInjection(req, res, next) {
  const reject = () =>
    res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Invalid input' } });

  if (
    (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') &&
    req.body !== undefined &&
    !isPlainObject(req.body)
  ) {
    return reject();
  }

  if (hasForbiddenKey(req.body) || hasForbiddenKey(req.query)) {
    return reject();
  }

  return next();
}

export default rejectInjection;
