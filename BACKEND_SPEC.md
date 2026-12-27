# Backend Implementation Spec — Accounts, Profiles, Color Templates, Admin, Progress Sync

Decisions locked with user: API-first (current vanilla frontend unchanged in structure); simple layered CRUD (routes → controllers → services → repositories → Mongoose models), **not** full Clean Architecture; auth = email/password **and** Google OAuth; always-free stack (MongoDB Atlas M0 + Render free, **no payment card on file anywhere**); derived enrollment (registered + progress); admin is the site owner (seeded via env at deploy); real name optional, editable later; username auto-generated, editable; session refresh 30 days; 4 color templates (Classic/Ocean/Sunset/Mono) × light/dark, saveable only when logged in; account deletion/export deferred.

## 1. Server (`server/`, Express + Mongoose, ESM `"type":"module"`)
Layout: `server/src/{index.js, config/db.js, models/, repositories/, services/, controllers/, routes/, middleware/, utils/}`, `server/scripts/makeAdmin.js`, `server/test/*.test.js` (node:test, fake repos — no live DB needed), root `.gitignore` (node_modules, server/.env, .vercel).

- **User**: `email` (unique, lowercase), `passwordHash?` (absent for Google-only), `googleId?` (sparse unique), `username` (unique, slug `/^[a-z0-9_]{3,24}$/`), `displayName` (real name, optional, max 60), `role: 'student'|'admin'` default student, `colorTemplate: 'classic'|'ocean'|'sunset'|'mono'` default classic, `refreshTokenHash?`, timestamps. `role` never accepted from client payloads.
- **Progress**: `{userId ref, subjectId, term ∈ prelim|midterm|prefinals|finals, data: Mixed, clientUpdatedAt}`, unique compound `{userId, subjectId, term}`, timestamps. Payload validated against current term shape (lessons[], flashKnown[], quizBest/Attempts/Total, labSteps[], last, lastView).
- **Env** (`.env.example` committed, `.env` gitignored): `PORT=5000, MONGO_URI, JWT_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, FRONTEND_ORIGIN=http://localhost:8080, ADMIN_EMAIL`.
- Middleware: `authGuard` (Bearer access JWT → req.user), `requireAdmin`, zod `validate`, `errorHandler`, `express-rate-limit` on auth routes, CORS with credentials for `FRONTEND_ORIGIN`, JSON body limit 64kb.

## 2. API endpoints
- `GET /api/health` → `{ok:true}`
- `POST /api/auth/register` {email,password} → user summary + tokens (access JWT 15m in body; refresh JWT 30d httpOnly cookie, hash stored)
- `POST /api/auth/login` {email,password}
- `GET /api/auth/google` → Passport; `GET /api/auth/google/callback` → sets cookies, redirects `FRONTEND_ORIGIN/?auth=ok` (link by verified email only)
- `POST /api/auth/refresh` (cookie → rotate) · `POST /api/auth/logout` (clear hash+cookie)
- `GET /api/me` → `{id,email,username,displayName,role,colorTemplate}`
- `PATCH /api/me` {displayName?, username?, colorTemplate?} — zod strict, 409 on duplicate username
- `GET /api/progress` → `{subjects:{[subjectId]:{[term]:data}}}` (shape mirrors local store)
- `PUT /api/progress/:subjectId/:term` {data, clientUpdatedAt} → upsert if newer-or-equal (last-write-wins per term)
- `GET /api/admin/students?search=&page=&limit=` (admin) → paginated `{id,username,displayName,email,role,createdAt, subjectsStarted:[{subjectId,overallPct,bestTerm}]}` derived from Progress presence/coverage counts
- `GET /api/admin/students/:id` (admin) → profile + per-subject/term pct summary
- `PATCH /api/admin/students/:id` (admin) {role?, displayName?} — never self-demotion guard: an admin cannot demote/deactivate themselves via this endpoint
- `node server/scripts/makeAdmin.js` reads `ADMIN_EMAIL`, promotes that user (run manually at deploy; error if user missing)

## 3. Frontend integration
- New **`js/auth.js`**: `API_BASE` const (localhost dev `http://localhost:5000`, clearly-marked prod placeholder to replace at deploy), `credentials:'include'` fetch helpers (`me/login/register/logout/googleUrl`), access token kept in memory only, dispatches `ml-auth-changed` CustomEvent. Silent 401 on load = logged out.
- **`js/theme.js`**: existing glass/theme/proto behavior preserved; login modal becomes a real form (email/password, Register↔Sign-in toggle, Google button, error line); nav shows avatar-initials + username + Profile/Log out when signed in (Log in button replaced); profile modal wiring (open from nav, save → PATCH); applies `colorTemplate` from `/api/me` and mirrors to `localStorage 'ml-color-template'`; listens for auth changes. Guests: template picker visible only inside profile modal (logged-in only), default Classic.
- **HTML (3 pages)**: login modal gains form fields (`#authEmail,#authPassword,#authSubmit,#authToggle,#authGoogle,#authError`); profile modal markup (`#profileModal` with `#profileName,#profileUsername`, 4 `.template-swatch[data-template]` buttons Classic/Ocean/Sunset/Mono with aria-pressed); inline anti-flash script also reads `ml-color-template` and sets `data-color` before CSS. Bump refs `?v=7`→`?v=8`.
- **Color templates** (`css/tokens.css`): `:root` = Classic (current values); `[data-color="ocean"]`, `[data-color="sunset"]`, `[data-color="mono"]` each overriding `--paper/--paper-soft/--ink/--ink-muted/--ink-faint/--line/--line-strong/--accent/--accent-text/--accent-strong/--accent-soft` for light; paired `[data-theme="dark"][data-color="…"]` dark sets. Palettes: Ocean light paper #EEF4F2 ink #123332 accent #2A9D8F accent-text #14665A / dark paper #0F2726 ink #EAF6F1 accent #2EC4B6 accent-text #4FD8C8; Sunset light paper #FBF1E4 ink #3B2220 accent #E76F51 accent-text #B84A2B / dark paper #2A1815 ink #FBEFE6 accent #F4845F accent-text #FF9E7A; Mono light paper #F2F2F0 ink #1A1A1A accent #525252 accent-text #323232 / dark paper #161616 ink #F2F2F0 accent #A3A3A3 accent-text #D4D4D4. Classic dark stays as today. All accent-text on paper must be ≥4.5:1 (verify by computation and list ratios).
- **`css/base.css`**: auth form fields, profile modal layout, template swatches (mini paper/ink/accent chips), nav user chip; mobile 390 fits modal.
- **Progress sync** (`js/progress.js`): behind existing exported API — `initProgressSync()` called by home/modules/programming integrations: on load if logged-in fetch `/api/progress` merge per-term by `last`; writes debounced PUT (queue in memory, retry on `ml-auth-changed`/online event, never throw); first-login migration: if server empty and local has progress, upload local (merge by `last` per term) once. Local storage remains offline cache. Guest behavior byte-identical to today.
- **Admin page**: new `admin.html` + `js/admin.js` (static, same tokens incl. color templates via theme.js) — if `/api/me` role≠admin show “Admins only” message; else searchable paginated student table + click-through summary. Nav “Admin” link visible only to admins (home.js/theme.js state).

## 4. Free-deploy config
- `server/package.json` start script `node src/index.js`; Render free web service root `server`, health `/api/health`; Atlas M0 cluster; `.vercelignore` add `server/` (frontend deploy unaffected); docs: README backend section + roadmap note. Tell user exactly which env values to set at deploy (Google OAuth redirect: `<API>/api/auth/google/callback`).

## 5. Ownership (10 agents)
1. Server scaffold/config/bootstrap/errors: `server/package.json`, `server/.env.example`, `server/src/index.js`, `server/src/config/db.js`, `server/src/middleware/errorHandler.js`, root `.gitignore`.
2. Models + repositories: `server/src/models/User.js`, `Progress.js`, `server/src/repositories/*.js`.
3. Auth backend: `services/authService.js`, `controllers/authController.js`, `routes/authRoutes.js`, `middleware/authGuard.js`, `config/googleStrategy.js` (Passport) + `server/test/auth.test.js`.
4. Progress backend: `services/progressService.js`, `controllers/progressController.js`, `routes/progressRoutes.js` + `server/test/progress.test.js`.
5. Profile/admin backend: `services/profileService.js`, `services/adminService.js`, controllers/routes for me+admin, `middleware/validate.js` (shared zod helper if agent 1 hasn't), `server/scripts/makeAdmin.js` + tests.
6. Frontend auth: `js/auth.js` (new) + `js/theme.js` wiring (login form, nav state, profile modal behavior, template apply).
7. HTML markup: `index.html`, `modules.html`, `programming.html` (auth form, profile modal+swatches, anti-flash template script, `?v=8`).
8. Templates/styling: `css/tokens.css` (4×2 palettes), `css/base.css` (auth/profile/swatch/nav-chip styles).
9. Progress-sync frontend + page integrations: `js/progress.js` sync layer, `js/home.js`/`js/modules.js`/`js/programming.js` init calls (minimal touch).
10. Admin page + integration QA/deploy/docs: `admin.html`, `js/admin.js`, `README.md` backend section, `.vercelignore` (+`server/`), integration test script (temp) exercising API with in-memory fakes/mocked repos + browser smoke with a stub API if no Mongo available — report precisely what's verified vs needs live Atlas.

## 6. Verification
- `node --check` all touched JS; `npm --prefix server test` green; CSS braces balanced; tokens contrast ratios listed ≥4.5:1 for accent-text/paper in all 8 combos.
- API local smoke (stub/fake repos or ephemeral mongo): health, register→login→refresh-rotate→logout, Google route wired (redirect URL shape), PATCH /api/me duplicate username 409 + template persist, progress PUT/GET round-trip per term incl. midterm, student→admin endpoints 403, seeded admin→200 list.
- Browser: guest site unchanged (proto/guests/Classic); login → nav user chip; profile rename + template switch persists across clear-localStorage+reload (server value), light/dark in each template; progress seeded locally → login migration → server copy → clear local → reload restores; admin.html role gating; zero console errors; existing whole-site harness still green for frontend-only checks (update its login expectations: modal now has a form).
