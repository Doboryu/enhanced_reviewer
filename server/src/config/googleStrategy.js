import { authService } from '../services/authService.js';

export function isGoogleConfigured(env = process.env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function googleCallbackURL(env = process.env) {
  // Passport needs an ABSOLUTE redirect URI matching the Google console registration.
  const explicit = typeof env.GOOGLE_CALLBACK_URL === 'string' ? env.GOOGLE_CALLBACK_URL.trim() : '';
  if (explicit) return explicit;
  const renderUrl = typeof env.RENDER_EXTERNAL_URL === 'string'
    ? env.RENDER_EXTERNAL_URL.trim().replace(/\/+$/, '')
    : '';
  if (renderUrl) return `${renderUrl}/api/auth/google/callback`;
  return `http://localhost:${env.PORT || 5000}/api/auth/google/callback`;
}

/**
 * Find-or-create (linking by Google-verified email) for a Passport Google
 * profile. Profile emails come from Google; an explicit
 * `_json.email_verified === false` is rejected.
 */
export async function handleGoogleProfile(profile) {
  const googleId = profile?.id;
  const email = profile?.emails?.[0]?.value;
  if (!googleId || !email) throw new Error('Google profile is missing id or email');
  if (profile?._json?.email_verified === false) {
    throw new Error('Google email is not verified');
  }
  const displayName =
    profile.displayName ||
    [profile.name?.givenName, profile.name?.familyName].filter(Boolean).join(' ') ||
    null;
  return authService.findOrCreateForGoogle({ googleId, email, displayName });
}

export function googleVerify(accessToken, refreshToken, profile, done) {
  handleGoogleProfile(profile)
    .then((user) => done(null, user))
    .catch((err) => done(err));
}

let strategyInstance = null;
let registeredFor = null;

/**
 * Lazily register the Google strategy with a Passport instance.
 * Returns null (and registers nothing) when GOOGLE_CLIENT_ID/SECRET are
 * absent, so importing this module / booting the app never crashes on
 * missing OAuth env. `passport` and `passport-google-oauth20` are
 * dynamic-imported only when actually configuring.
 */
export async function registerGoogleStrategy(passportInstance) {
  if (!isGoogleConfigured()) return null;
  if (strategyInstance && registeredFor === (passportInstance ?? registeredFor)) {
    return strategyInstance;
  }
  const passport = passportInstance ?? (await import('passport')).default;
  if (strategyInstance && registeredFor === passport) return strategyInstance;

  const mod = await import('passport-google-oauth20');
  const Strategy = mod.Strategy ?? mod.default?.Strategy;
  if (!Strategy) throw new Error('passport-google-oauth20 does not export Strategy');

  strategyInstance = new Strategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: googleCallbackURL(),
    },
    googleVerify,
  );
  passport.use(strategyInstance);
  registeredFor = passport;
  return strategyInstance;
}

export const getGoogleStrategy = registerGoogleStrategy;

export default registerGoogleStrategy;
