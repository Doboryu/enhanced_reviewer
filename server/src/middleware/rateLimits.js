import { isIP } from 'node:net';

import * as expressRateLimit from 'express-rate-limit';

const rateLimit = expressRateLimit.default ?? expressRateLimit.rateLimit;
// Optional in express-rate-limit v8+; absent in the installed v7.x, where the
// local fallback below provides the same IPv6-subnetting behaviour.
const libraryIpKeyGenerator = expressRateLimit.ipKeyGenerator;

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const HOUR_MS = 60 * 60 * 1000; // 1 hour
const MAX_EMAIL_KEY_LENGTH = 254;

export function normalizeEmailKey(value) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase().slice(0, MAX_EMAIL_KEY_LENGTH);
}

export function emailKey(req) {
  const body = req?.body;
  if (!body || typeof body !== 'object') return '';
  return normalizeEmailKey(body.identifier || body.email);
}

function expandIpv6(ip) {
  let address = ip.split('%')[0].toLowerCase();

  // Convert a trailing embedded IPv4 part (e.g. ::ffff:127.0.0.1) to hex groups.
  const ipv4Match = address.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  let embeddedIpv4 = null;
  if (ipv4Match && address.includes(':')) {
    embeddedIpv4 = ipv4Match[1];
    const octets = embeddedIpv4.split('.').map((part) => Number(part));
    if (octets.some((octet) => octet > 255)) return null;
    const hexGroups = [
      ((octets[0] << 8) | octets[1]).toString(16),
      ((octets[2] << 8) | octets[3]).toString(16),
    ];
    address = `${address.slice(0, ipv4Match.index)}${hexGroups.join(':')}`;
  }

  const halves = address.split('::');
  if (halves.length > 2) return null;

  const head = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':').filter(Boolean) : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 && missing !== 0) return null;
  if (missing < 0) return null;

  const groups = [...head, ...Array(missing).fill('0'), ...tail].map((group) =>
    Number.parseInt(group, 16)
  );
  if (groups.length !== 8 || groups.some((group) => Number.isNaN(group) || group > 0xffff)) {
    return null;
  }
  return { groups, embeddedIpv4 };
}

function extractIp(reqOrIp) {
  if (typeof reqOrIp === 'string') return reqOrIp;
  return reqOrIp?.ip ?? reqOrIp?.socket?.remoteAddress ?? reqOrIp?.connection?.remoteAddress ?? '';
}

function fallbackIpKeyGenerator(ip, ipv6Subnet = 56) {
  if (typeof ip !== 'string' || ip === '') return '';

  const cleanIp = ip.trim();
  if (isIP(cleanIp) === 4) return cleanIp;
  if (isIP(cleanIp) !== 6) return cleanIp;

  const expanded = expandIpv6(cleanIp);
  if (!expanded) return cleanIp;

  const { groups, embeddedIpv4 } = expanded;
  // IPv4-mapped/compatible IPv6 (::ffff:a.b.c.d, ::a.b.c.d): key by the IPv4
  // address itself so the /56 mask does not collapse IPv4 clients into one bucket.
  if (
    embeddedIpv4 &&
    groups[0] === 0 &&
    groups[1] === 0 &&
    groups[2] === 0 &&
    groups[3] === 0 &&
    groups[4] === 0 &&
    (groups[5] === 0xffff || groups[5] === 0)
  ) {
    return embeddedIpv4;
  }

  const subnet = Math.min(128, Math.max(0, Math.trunc(ipv6Subnet) || 0));
  const masked = groups.map((group, index) => {
    const bitsKept = subnet - index * 16;
    if (bitsKept >= 16) return group;
    if (bitsKept <= 0) return 0;
    return group & (0xffff << (16 - bitsKept));
  });
  return masked.map((group) => group.toString(16)).join(':');
}

/**
 * IP key with IPv6 subnetting. Accepts either an Express request (what the
 * limiters pass) or a bare IP string. Note the library helper's real v8
 * signature is ipKeyGenerator(ipString, ipv6Subnet) — NOT (req) — so the IP
 * string is extracted first, then delegated to when the installed version
 * provides it (v8+); otherwise the local fallback above is used.
 */
export function ipKeyGenerator(reqOrIp, ipv6Subnet = 56) {
  const ip = extractIp(reqOrIp);
  if (typeof libraryIpKeyGenerator === 'function') {
    try {
      const result = libraryIpKeyGenerator(ip, ipv6Subnet);
      if (typeof result === 'string' && result !== '') return result;
    } catch {
      // Fall through to the local implementation.
    }
  }
  return fallbackIpKeyGenerator(ip, ipv6Subnet);
}

export function ipEmailKeyGenerator(req) {
  const email = emailKey(req);
  const ip = ipKeyGenerator(req);
  return email ? `${ip}|${email}` : ip;
}

function rateLimitedHandler(req, res) {
  res.status(429).json({
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests — please wait a moment and try again.',
    },
  });
}

function createLimiter({ limit, windowMs = WINDOW_MS, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit,
    ...(keyGenerator ? { keyGenerator } : {}),
    standardHeaders: true,
    legacyHeaders: false,
    // Count failed requests too: credential-stuffing/OTP guessing attempts
    // must consume budget regardless of outcome.
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
    handler: rateLimitedHandler,
  });
}

export const apiLimiter = createLimiter({ limit: 300 });
export const authLimiter = createLimiter({ limit: 100 });
export const registerLimiter = createLimiter({
  limit: 10,
  windowMs: HOUR_MS,
  keyGenerator: ipKeyGenerator,
});
export const progressWriteLimiter = createLimiter({
  limit: 60,
  keyGenerator: ipKeyGenerator,
});
export const credentialLimiter = createLimiter({
  limit: 10,
  keyGenerator: ipEmailKeyGenerator,
});
export const forgotLimiter = createLimiter({
  limit: 5,
  keyGenerator: ipEmailKeyGenerator,
});
export const forgotIpLimiter = createLimiter({
  limit: 15,
  windowMs: HOUR_MS,
  keyGenerator: ipKeyGenerator,
});

export default {
  apiLimiter,
  authLimiter,
  registerLimiter,
  progressWriteLimiter,
  credentialLimiter,
  forgotLimiter,
  forgotIpLimiter,
  ipKeyGenerator,
  ipEmailKeyGenerator,
  emailKey,
  normalizeEmailKey,
};
