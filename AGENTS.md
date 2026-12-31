# Modules & Lessons — Project Guide
- **Purpose:** Guided learning site (subjects, lessons, visuals, flashcards, quizzes, labs) + in-browser programming playground (Dart, Python, Java, C++ via Judge0 CE) with optional accounts and admin view.
- **Stack:** Zero-build static frontend (plain HTML, CSS, vanilla ESM JS) + Express 4 / Mongoose / Passport (Google OAuth + JWT) API in `server/` backed by MongoDB Atlas.
- **Run:** `npm run dev` (`node serve.mjs` → `http://localhost:8080`); API: `cd server && npm run dev` (`http://localhost:5000`, needs real `MONGO_URI` in `server/.env`).
- **Build & Test:** `npm run build:index` (regenerates `js/data/subjects.index.js` after editing `js/data/subjects/*.js`); `npm test` (`npm --prefix server test`, uses fake repos, no live DB).
- **Key Dirs:** root HTML (`index`, `modules`, `programming`, `admin`, `404`), `css/`, `js/` (`js/data/subjects/`), `assets/viz/`, `scripts/`, `server/src/` (layered routes→controllers→services→repositories→models).
- **Deploy Split:** One repo, two hosts — Vercel serves static root (`vercel.json`, `.vercelignore`); Render serves `server/` (`render.yaml` Blueprint, `/api/health`) + Atlas M0.
- **Do Not Touch:** Never edit `js/data/subjects.index.js` by hand (regenerate via `build:index`); never commit `server/.env` or secrets; keep guest browsing zero-API and OTP/SMTP removed; bump `?v=` on all 5 HTML pages when shipping CSS/JS updates.
- **Current Goal:** Production-ready dual deploy (Vercel + Render + Atlas) with clean scripts, accurate docs, and verified auth/progress sync.
