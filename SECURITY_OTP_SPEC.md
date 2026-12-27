# OTP + Anti-Spam / Anti-Bot / API Hardening Spec (Brevo SMTP, free-only)

Decisions: login methods = password, Google, **email OTP (new)**; mail via SMTP env vars (Brevo free tier default: `smtp-relay.brevo.com`, 300/day; Gmail App Password also works by env swap); **no card anywhere**; OTP codes hashed, short-lived, attempt-limited; layered rate limits; honeypot anti-bot; security headers + injection guards. Existing backend/front-end behavior otherwise preserved.

## 1. OTP backend (agents 1–2)
- **Mailer** `server/src/config/mailer.js`: `isMailConfigured(env)`, `getTransporter()` (nodemailer; `SMTP_HOST='json'` → jsonTransport for local dev/tests), `sendOtpEmail(email, code)` (subject “Your sign-in code”, plain+html, from `SMTP_FROM`). Missing host/user/pass/from → not configured; send throws coded `MAIL_NOT_CONFIGURED` (503). Never log the code.
- **Model** `server/src/models/OtpCode.js`: `{email(normalized, unique), codeHash, attempts(Number,default0), expiresAt(Date, TTL expireAfterSeconds:0), createdAt}`. Store only HMAC-SHA256(code, JWT_SECRET) hex.
- **Service** `server/src/services/otpService.js` (factory `createOtpService({otpRepo/model, userRepo, authService, mailer})` + default): 
  - `requestOtp(email)`: normalize+validate email; disposable-domain blocklist check (small list: mailinator.com, guerramail.com, 10minutemail.com, tempmail.com, throwaway.email + obvious `maildrop.cc`); cooldown: if existing doc created <60s ago → 429 `OTP_COOLDOWN` + retryAfter; generate `crypto.randomInt(0,1e6)` 6-digit zero-padded; upsert doc (attempts=0, expiresAt=now+10min, codeHash); send mail; return `{sent:true}` (generic — same response whether new/existing user; mail errors → 503 `MAIL_NOT_CONFIGURED`/502 `MAIL_FAILED`).
  - `verifyOtp(email, code)`: find doc; missing/expired → delete, 400 `OTP_INVALID`; attempts≥5 → delete, 400 `OTP_TOO_MANY_ATTEMPTS`; hash compare `timingSafeEqual`; mismatch → attempts++ (delete at 5), 400 `OTP_INVALID`; match → delete doc, find-or-create user by email (username auto-gen via authService helper, displayName null), issue tokens exactly like login (access body + refresh cookie is controller's job — service returns `{user, accessToken, refreshToken}`).
- **Auth integration** (`server/src/services/authService.js`): add `findOrCreateByEmail({email, displayName})` reusing username uniquifier + `issueTokensForUser(user)` extracted from Google issuance if present (don't duplicate token logic; refactor minimally).
- **Routes** (`server/src/routes/authRoutes.js`): `POST /api/auth/otp/request {email}`, `POST /api/auth/otp/verify {email, code}` in `controllers/otpController.js`; verify sets refresh cookie + returns user/accessToken like login. Honeypot: both auth + register/login bodies may include `website` field — if non-empty, silently pretend success (register: 201 generic without creating; login: 401 generic; otp request: 200 {sent:true} without sending/storing). Zod schemas accept+strip it.
- **Tests** `server/test/otp.test.js` (fake repos + fake mailer): request stores hash not plaintext, cooldown 429, verify success creates user + tokens, wrong code attempts→burn at 5, expired invalid, disposable domain rejected, mail-unconfigured 503, honeypot silent paths.

## 2. Anti-spam / rate limiting (agent 4 middleware, agent 3 wiring in index)
`server/src/middleware/rateLimits.js` exports (express-rate-limit):
- `apiLimiter`: 300 / 15 min / IP on `/api/*`
- `authLimiter`: 100 / 15 min / IP on `/api/auth/*` (exists in index — keep/move here, single source)
- `credentialLimiter` (login/register): key = IP + normalized email, 10 / 15 min (fallback IP)
- `otpRequestLimiter`: key = IP + normalized email, 5 / 15 min, plus service-level 60s cooldown
- `otpVerifyLimiter`: key = IP + normalized email, 20 / 15 min
- `resetLimiter` not needed (no reset flow v1).
Key generators must read `req.body.email` safely (guard non-object bodies) and use `req.ip` (trust proxy set by agent 3). Mount order in `index.js`: global api → auth → specific OTP/credential limiters before routers. StandardHeaders on, JSON error shape `{error:{code:'RATE_LIMITED',message}}`.

## 3. API hardening (agent 3: `server/src/index.js` + new `server/src/middleware/securityGuard.js`; agent 1: `server/package.json` add `nodemailer`)
- `app.disable('x-powered-by')`; `app.set('trust proxy', 1)` (Render proxy → correct rate-limit IPs).
- Security headers middleware on all responses: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Resource-Policy: same-site`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. (CSP intentionally not added on API; frontend headers unchanged.)
- `securityGuard` injection filter: recursively reject object keys starting with `$` or containing `.` in JSON bodies (400 `INVALID_INPUT`), applied to `/api/auth`, `/api/progress`, `/api/admin`, `/api/me` writes. Also reject non-object bodies on POST/PATCH.
- JWT verify pins `algorithms:['HS256']` (edit in `middleware/authGuard.js` — agent 3 owns that file this wave for this tweak only).
- Keep: CORS origin-locked + credentials, 64kb JSON limit, error handler without stacks.
- `.env.example` (agent 10): add `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=` (Brevo login email), `SMTP_PASS=` (Brevo SMTP key — note: not the account password), `SMTP_FROM=` (verified sender), `MAIL_TRANSPORT` unset default.

## 4. Frontend OTP UI (agents 5–6)
- Markup (3 pages, inside login modal after Google button): divider “or”, button `#otpToggleBtn` “Email me a code instead”, panel `#otpPanel[hidden]`:
  ```html
  <div class="otp-panel" id="otpPanel" hidden>
    <p class="otp-hint" id="otpHint">We’ll email a 6-digit code to the address above.</p>
    <label class="auth-label" for="otpCode">6-digit code</label>
    <input class="auth-input otp-code" id="otpCode" name="otpCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••">
    <p id="otpError" class="auth-error" role="alert" hidden></p>
    <button type="button" class="btn btn-primary auth-submit" id="otpVerifyBtn">Verify & sign in</button>
    <button type="button" class="btn btn-ghost auth-toggle" id="otpResendBtn" disabled>Resend code</button>
  </div>
  ```
  Honeypot: `<div class="hp-field" aria-hidden="true"><label>Website<input id="authWebsite" name="website" tabindex="-1" autocomplete="off"></label></div>` inside auth form (CSS offscreen, not display:none).
- `js/auth.js`: `requestOtp(email, website)`, `verifyOtp(email, code, website)` helpers (include honeypot value if field present).
- `js/theme.js`: OTP toggle expands/collapses panel (animated max-height via class, like name row; aria-expanded on toggle btn); “Email me a code” reads #authEmail (focus+hint if empty/invalid), calls requestOtp, on success shows hint “Code sent — check your inbox (and spam folder).”, starts 60s countdown disabling #otpResendBtn with `Resend code (45s)` text, focuses #otpCode; Verify → verifyOtp → on success same logged-in flow as login (close modal, nav chip, template apply); errors → #otpError. Segment switch (Sign in/Create) unaffected; opening OTP panel doesn't change mode. Reduced-motion: instant expand.
- CSS (`css/base.css`): `.otp-panel` expand animation, `.otp-code` large mono centered letter-spaced, `.hp-field` offscreen (position absolute, left -9999px, width1 height1 overflow hidden — NOT display none so bots still fill it), countdown disabled style; mobile fits.

## 5. QA (agents 7–10)
- Security QA (temp): boot backend (in-memory Mongo via temp runner pattern), hammer: OTP request cooldown/429s, 5-attempt burn, expired code, login/register rate limits trip (reduce limits via env? test limiters by mounting with low limits in test app if needed — report method), injection payloads (`{"email":{"$ne":null}}`, dotted keys) → 400, CORS preflight from wrong origin → no ACAO header, security headers present, x-powered-by absent, honeypot silent-success without creating user/sending mail, disposable domain rejected, JWT alg confusion rejected (token signed HS512 → 401).
- Integration (temp): real SMTP sink (temp `smtp-server` node package on 2525) + backend `SMTP_HOST=localhost SMTP_PORT=2525` → request OTP for test mailbox → captured email contains 6-digit code → verify via API → user created + tokens; wrong code path; Brevo env shape documented (no real Brevo account available — sink proves provider-agnostic SMTP path).
- Frontend QA: OTP panel flow with stub API (expand, send→countdown, verify→logged-in chip, resend disabled state, error display), guest regression (no API calls for guests — session-flag gating intact), mobile 390 panel fit, a11y basics (labels, autocomplete one-time-code, aria-live errors).
- Docs/deploy (agent 10): README OTP+Brevo setup (SMTP key generation steps in Brevo: Settings → SMTP & API → SMTP keys; sender verification), `.env.example` SMTP vars, security summary; no frontend deploy changes needed beyond ?v bump if JS/CSS changed (`?v=8`→`?v=9` on 3 pages + admin/404 refs — that agent owns those bumps).

## 6. Ownership
1. `server/src/config/mailer.js`, `server/src/models/OtpCode.js`, `server/src/services/otpService.js` (+ `server/package.json` add nodemailer — coordinate: only agent 1 touches package.json)
2. `server/src/services/authService.js` (findOrCreateByEmail/issue refactor), `server/src/controllers/otpController.js`, `server/src/routes/authRoutes.js`, `server/src/middleware/authGuard.js` (HS256 pin only), `server/test/otp.test.js`
3. `server/src/index.js`, `server/src/middleware/securityGuard.js` (headers, trust proxy, x-powered-by off, injection guard, mounts limiters from agent 4 by spec'd names)
4. `server/src/middleware/rateLimits.js` (all limiters + key generators)
5. `js/auth.js`, `js/theme.js` (OTP client + panel wiring, honeypot value passthrough)
6. `index.html`, `modules.html`, `programming.html` (OTP panel + honeypot markup), `css/base.css` (OTP/honeypot styles)
7. Security QA (temp only)
8. Frontend QA harness (temp only, `qa-wave5` update: OTP UI with stub, security headers static, ?v=9)
9. A11y/perf reviewer (temp only)
10. Integration verifier + docs/deploy (temp SMTP sink end-to-end; `server/.env.example`, `README.md` OTP/Brevo section, `vercel.json`/`_headers` unchanged unless needed, bump refs `?v=9` in admin.html/404.html only — pages' own refs bumped by agent 6)

## 7. Verification
- `npm --prefix server test` green incl. new OTP tests; `node --check` all touched JS; CSS braces balanced.
- Live local: backend + SMTP sink → request code → email captured → verify → logged in + nav chip; wrong/expired codes rejected; cooldown + attempt burn observed; injection/CORS/header probes pass; guest pages make zero API calls.
- Brevo readiness: with real Brevo SMTP env (user provides at deploy), same flow works unchanged — sink test proves the SMTP path.
