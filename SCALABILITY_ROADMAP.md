# Scalability Roadmap — Modules & Lessons (static learning site)

> Status: **planning only. No backend, login, or database is implemented yet**
> (the wave-6 login button opens a “stay tuned” notice). This document says
> what to build *when* accounts are wanted, in which order, and what it would
> cost in effort — not what exists today.
>
> **Update — implemented backend (CRUD):** a simple layered Express + Mongoose
> API now lives in `server/` (email/password + Google OAuth, profiles, color
> templates, progress sync, admin list/detail at `admin.html`), on MongoDB
> Atlas M0 + Render free. This supersedes the Supabase-first recommendation
> below for the MVP; the phases below remain the historical rationale. The
> frontend stays static (`.vercelignore` excludes `server/`); guests and
> local-only progress are unchanged. Deploy steps: `README.md` “Backend
> (accounts, profiles, progress sync)”. Account deletion/export are deferred.
>
> **How to read the numbers:** every free-tier limit, quota, and price below is
> labelled “verify at implementation time.” Vendors change tiers often; nothing
> here is a guarantee. Statements are tagged **[Fact]** (checked in this repo
> on 2026-12-18) or **[Assumption]** (a judgement that may be wrong for you).

## 0. Summary (the short version)

- Today the site is a no-build static site; all user state is `localStorage`
  on one browser, and code execution is outsourced to the public Judge0 CE
  endpoint. That is enough until users ask to “keep my progress anywhere.”
- **Recommended Phase B default: Supabase** (Postgres + Auth + Row-Level
  Security). One provider, SQL fits the progress data, and no custom server
  has to be run or patched for the MVP.
- Add a custom API (Phase C) only for specific jobs a managed auth/DB cannot
  do: hiding a Judge0 key or self-hosted runner, per-user rate limiting, and
  anti-abuse on the code-runner path. Do not build one “just in case.”
- Self-host Judge0 only if the public endpoint’s limits, availability, or
  privacy posture become a real problem; it trades a free dependency for
  ongoing server operations.

## 1. Current-state inventory

### 1.1 What exists today [Fact]

| Piece | Detail |
|---|---|
| Pages | `index.html`, `modules.html`, `programming.html`, plus a standalone `404.html` (custom 404 with routes back to the three pages). |
| Styling/logic | Plain HTML/CSS/vanilla JS ES modules. No build step, no bundler, no framework. CSS/JS URLs carry a manual cache-bust query (`?v=6` in wave 6). |
| Content | Lesson data in `js/data/subjects/*.js`, with a lightweight landing index (`js/data/subjects.index.js`) produced by `scripts/build-subject-index.mjs`. Git is currently the “CMS.” |
| Hosting prep | `vercel.json` + `_headers` (cache + security headers), `.vercelignore` (dev docs/scripts/`serve.mjs` excluded from the deploy payload), `robots.txt`, `.nojekyll`, `favicon.svg`, `serve.mjs` (local zero-dependency dev server, not deployed). |
| Code execution | Browser posts source + stdin directly to the public Judge0 CE endpoint `https://ce.judge0.com/submissions?wait=true&fields=…` (`js/programming.js`). Language IDs in use: Dart 90, Python 92, Java 62, C++ 54. 60-second client timeout; HTTP 429/401/403/5xx are surfaced as friendly “runner busy/unavailable” messages. No API key, no server of our own. |

### 1.2 Browser-local state today [Fact]

All three keys are read/written defensively (try/catch; app keeps working in
memory if storage is blocked/full — see `js/progress.js`, `js/theme.js`,
`js/programming.js`).

| Key | Owner | Shape |
|---|---|---|
| `ml-progress-v1` | `js/progress.js` | `{ subjects: { [subjectId]: { [termKey]: { lessons: number[], flashKnown: number[], quizBest: number, quizAttempts: number, quizTotal: number, labSteps: number[], last: epochMs, lastView: string } } } }`. Invalid entries are normalised away on read. |
| `ml-playground-v1` | `js/programming.js` | `{ selected: languageKey, code: { dart, python, java, cpp } }` — last-run language + per-language editor contents. |
| `theme` | `js/theme.js` (+ inline pre-paint script on pages) | `'dark'` or absent (light). Device preference, not account data. |

Consequences of local-only state **[Fact]**: progress is per-browser/per-device,
is lost when browser data is cleared, and cannot be backed up or recovered by
the site owner. That is acceptable for a free learning tool; it is also the
only thing accounts would change.

### 1.3 Explicit non-goals / assumptions

- **[Assumption]** Audience starts small (tens to low thousands of learners);
  scale-out concerns are about *not painting ourselves into a corner*, not
  about surviving a traffic spike.
- **[Fact]** No payments, ads, or third-party trackers exist today, and none
  are planned in this roadmap. Anything payment-shaped would be a Phase C+
  decision with its own compliance review.
- **[Assumption]** “Free-only” is a hard constraint for now: every recommended
  step must have a $0 tier that is genuinely usable at MVP scale, even if the
  vendor page must be re-checked at implementation time.

## 2. Phased plan

### Phase A — Compat hardening (no backend; do before/with Phase B)

Goal: make today’s local storage safe to migrate later, without changing UX.

1. **Schema versioning exists in embryonic form** — keep it that way on purpose:
   the `ml-…-v1` key names and the normalisers in `js/progress.js` /
   `js/programming.js` are the migration seam. Rule: never change a stored
   shape in place; bump to `-v2` with a read-migrate-write helper if the shape
   ever changes.
2. **Keep localStorage working offline and anonymous.** Logged-out use must
   never require network, never lose progress because a sync failed, and never
   show a login wall. (The wave-6 login modal copy already promises this.)
3. **Keep the public progress API stable** (`getTermProgress`,
   `setLessonDone`, `recordQuizResult`, … in `js/progress.js`). Phase B adds
   sync *behind* these functions; page code should not learn about the network.
4. **Add a tiny sync/migration seam (Phase B, not A):** a `pending` marker the
   sync layer can set per term, so failures can queue instead of throwing.
   Deliberately not built yet — building it before knowing the provider would
   be speculation.

Exit criteria: anonymous use unchanged; corrupted/blocked storage still
degrades to in-memory; every write path still stamps `last`.

### Phase B — Managed backend MVP (recommended: Supabase)

Goal: optional accounts whose only jobs are (a) progress survives device
change/browser clearing, and (b) playground code follows the user. Anonymous
use stays first-class.

#### 2.1 Why Supabase is the default recommendation

- One provider covers Postgres, Auth (email/password and/or OAuth), Row-Level
  Security, and (if ever needed) file Storage — so the MVP needs **no custom
  server to run, patch, or pay for**.
- The progress data is naturally relational-with-a-JSON-blob (one row per
  subject+term, JSON payload inside), which is exactly Postgres’ comfort zone.
- The browser talks to Supabase with the **publishable/anon key + user JWT**;
  security comes from RLS policies, not from hiding the key (see §6).
- **[Assumption]** A learner-progress MVP will stay far inside free-tier
  quotas for a long time; upgrade only when the dashboard says so, not before.

#### 2.2 Data-model sketch (illustration, not deployed SQL)

```sql
-- profiles: one row per auth user
profiles (
  id          uuid primary key,          -- = auth.users.id
  display_name text,                      -- optional, user-editable
  theme       text,                       -- optional; NULL = device-local 'theme' wins
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
)

-- progress: one row per (user, subject, term); mirrors one ml-progress-v1 entry
progress (
  user_id     uuid not null references profiles(id) on delete cascade,
  subject_id  text not null,              -- e.g. the subjects.js ids
  term        text not null,              -- term key within the subject
  data        jsonb not null,             -- { lessons[], flashKnown[], quizBest,
                                          --   quizAttempts, quizTotal, labSteps[], lastView }
  updated_at  timestamptz not null default now(),
  primary key (user_id, subject_id, term)
)
-- upsert: insert ... on conflict (user_id, subject_id, term) do update ...

-- playground_saves: MVP mirrors ml-playground-v1 (one code body per language)
playground_saves (
  user_id     uuid not null references profiles(id) on delete cascade,
  language    text not null check (language in ('dart','python','java','cpp')),
  code        text not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, language)
)
-- selected language: a profile column, or derived from max(updated_at); pick
-- one at implementation time and keep it boring.
```

RLS sketch (the actual security boundary — test it with two user accounts
before trusting it):

- `profiles`: a user can `select`/`update` only the row where `id = auth.uid()`.
- `progress` / `playground_saves`: a user can `select`/`insert`/`update`/
  `delete` only rows where `user_id = auth.uid()`. No `anon` access at all.
- Enable RLS on *every* table, including any future table, by default.

#### 2.3 Sync, offline, and conflict strategy

- **Local stays the offline source of truth.** Every write still goes to
  `localStorage` synchronously (instant, works offline). Sync is a background
  best-effort upsert, debounced (e.g. a second or two after the last change),
  retried on `online`/`visibilitychange`/next login. If sync fails, nothing
  visible happens — the queue just waits.
- **Anonymous users never sync.** On login, first-login migration runs (§2.4).
- **Conflict rule, MVP:** last-write-wins *per term row* using `updated_at`
  (server clock) — simple, predictable, and right for the overwhelmingly
  common case of one active device. Upgrade path if multi-device conflicts
  ever matter: field-level merge on read-modify-write — union the index
  arrays (`lessons`, `flashKnown`, `labSteps`), `max` for `quizBest`, `max`
  for `quizAttempts` (max, not sum, so a retried upsert cannot double-count),
  newest `last`/`lastView` wins. Design the upsert payload now so this merge
  can be added server- or client-side later without a schema change.
- **Playground saves** sync the same way (per-language upsert, LWW is fine —
  code edited in two places at once is a known, acceptable edge for a
  learning playground; named multi-saves are a Phase D option).

#### 2.4 One-time localStorage migration on first login

1. On first authenticated session, read `ml-progress-v1` through the existing
   normaliser and `ml-playground-v1` through the playground loader.
2. Upsert each normalised entry to `progress` / `playground_saves`.
3. **Merge, don’t overwrite**, if the account already has rows (returning user
   on a new device): apply the §2.3 field-merge rules; never let an empty
   local store wipe non-empty remote progress.
4. Mark migrated only after the server acknowledges, and keep the local copy
   regardless (it is the offline cache). The migration flag must be per-user
   (e.g. stored with the session/profile), because “migrated” for account A
   says nothing about account B on a shared browser.
5. Upserts are idempotent, so re-running the migration after a crash or a
   failed network is safe by construction. Test: fresh browser → seed local
   progress → log in → progress present on a second browser; log out → local
   anonymous progress still intact.

### Phase C — Custom API only when a specific job demands it

A thin API (Hono on Cloudflare Workers, or Vercel Functions — pick by where
the static host already is; **[Assumption]** either is fine at this scale)
earns its keep only for jobs managed auth/DB cannot do:

| Job | Why a custom API | Needed for MVP? |
|---|---|---|
| Judge0 proxy with a private key / self-hosted endpoint | Keeps any secret or basic-auth credential server-side; lets the client switch endpoints without a release. | No — public CE needs no key today. |
| Per-user/IP rate limiting & abuse control on code runs | The playground is the one abusable, CPU-shaped surface. A proxy can throttle, cap payload size, and block obvious abuse before it reaches Judge0/VPS. | Only if abuse or 429s from *other people’s traffic* become a problem (see §3). |
| Signed/sensitive URLs (private files, receipts) | Storage signed URLs and webhooks must be minted server-side. | No user files exist today. |
| Payments, email sending, third-party integrations | Webhook signatures and secrets must never touch the browser. | Explicitly out of scope now. |
| Reading/writing progress | Supabase + RLS from the browser already does this safely. | **No — do not build an API for this.** |

Rule of thumb: if the question is “who is allowed to touch whose rows?” the
answer is RLS. If it is “how do we keep a secret or throttle a stranger?” the
answer is a small API. Building the API first would add ops burden (deploys,
logs, cold starts, env management) to protect data RLS already protects.

### Phase D — Content & scale (only when content outgrows Git)

- **Content pipeline:** today Git + `js/data/subjects/*.js` +
  `scripts/build-subject-index.mjs` *is* the pipeline, and for a solo/small
  maintainer it is fast, reviewable, and free to host on any static CDN.
  Move to a DB/CMS only when non-technical editors must publish without Git;
  then the DB becomes a *publishing* tool whose output is still generated to
  static files (or served read-only with aggressive caching) — do not turn
  page renders into database queries by default. Trade-off to decide then:
  editor convenience vs. publish-workflow/versioning complexity.
- **PWA / offline:** a service worker caching the shell (HTML/CSS/JS/assets)
  would make revisiting lessons work offline; progress already works offline
  via `localStorage`, but *running code cannot* (Judge0 is a network call —
  the UI already says so). Care: the manual `?v=` cache-bust scheme and a
  service-worker cache must be designed together (version the SW cache with
  the same `?v=` value or switch to hashed filenames if a build step ever
  appears). Installability/auditing is a nice-to-have, not a launch blocker.
- **Search:** start client-side over a generated static index (subject/term/
  lesson titles + keywords) — zero backend, instant at this content size.
  Postgres full-text or an hosted search product only if content grows past
  what a few-hundred-KB index handles; re-verify costs then.
- **Analytics:** privacy-respecting and aggregate-first (page views, run
  success/failure counts) — e.g. a no-cookie, no-fingerprint tool or
  self-hosted Umami-style setup; **[Assumption]** no ad-tech/user-profiling
  analytics will ever be wanted here. Never send code bodies or progress
  payloads to analytics.

## 3. Judge0: public CE vs self-hosted

Today **[Fact]**: the browser posts learner code + stdin straight to
`https://ce.judge0.com` (Community Edition, hosted demo). Learners should be
told existing reality: **submitted code and input are sent to a third-party
service — never paste secrets, passwords, or personal data into the
playground** (already the right advice; keep it in UI copy).

| Dimension | Public Judge0 CE | Self-hosted Judge0 (Docker) |
|---|---|---|
| Cost | $0. | A small VPS billed monthly — amount varies by provider/spec; **verify at implementation time**. Also your time. |
| Ops burden | None. | You patch the OS + Judge0, watch disk/CPU, configure sandboxing (Judge0’s isolation), handle restarts. This is a part-time job forever. |
| Reliability | Best-effort public demo; can be slow, rate-limited, or down. The client already handles 429/5xx/timeout gracefully. | As reliable as your VPS and your monitoring; nobody pages you at 3 a.m. unless you set it up. |
| Privacy/control | Code leaves for a third party; endpoint/version can change without notice. | Code stays on your box; you pin versions and can add auth/rate limits. |
| Abuse surface | Rate limits are the operator’s problem; heavy abuse could degrade it for everyone (or get *you* throttled by IP). | Abuse hits your wallet/CPU directly — needs the Phase C proxy + limits more, not less. |
| When it wins | Now, and until a concrete problem appears. | When public-CE limits/availability demonstrably hurt learners, or privacy requirements harden. |

Middle path worth remembering: keep public CE, but route it through the
Phase C proxy *only if* endpoint-swapping or throttling is ever needed — the
proxy is also the seam that later points at a self-hosted runner unchanged
from the client’s perspective.

## 4. Alternatives to the recommended default

| Option | What you gain | What you pay in complexity | Verdict |
|---|---|---|---|
| **Supabase (recommended)** | Postgres + Auth + RLS + optional Storage from one vendor; generous free tier at this scale (verify); SQL matches the data. | One vendor to learn; auth email templates/redirect config; client SDK choice (pinned ESM CDN vs. direct PostgREST/AUTH `fetch` — the no-build site can avoid an SDK dependency entirely). | **Default Phase B.** |
| **Neon (Postgres) + Clerk** | Excellent managed Postgres; polished hosted auth UI/social login. | Two vendors, two bills/quota resets; Clerk↔Neon glue is usually a small API/webhook — which pulls Phase C forward; per-MAU pricing must be re-checked. | Strong alternative if you want Clerk’s auth UX specifically. |
| **Neon + Auth.js** | Cheapest vendors; you own the auth code. | Auth.js needs a server-side session context — in practice a custom API from day one; password-reset/session security becomes your code. | Only if you already want a custom API for other reasons. |
| **Firebase (Auth + Firestore)** | Best-in-class offline sync and realtime out of the box; generous free tier at tiny scale (verify). | NoSQL document model fights the relational shape (progress-as-JSONB is fine, cross-term queries are not); security-rules mindset instead of RLS; deepest vendor lock-in of the options. | Good product, worse fit for this data. Revisit only if realtime/multiplayer ever becomes the point. |

## 5. Security checklist (Phase B/C — apply before any real user data)

- [ ] **RLS on, policies tested.** Enable RLS on every table; prove with two
      test accounts that A cannot read/update/delete B’s rows (including via
      direct REST calls with A’s token).
- [ ] **Key discipline.** The browser only ever receives the publishable/anon
      key + the user’s JWT. `service_role`/secret keys live **only** in
      server env vars (host dashboard/CI secrets), never in the repo, never in
      client JS, never in `localStorage` beyond the SDK’s own session handling.
      Treat the anon key as public-by-design; RLS is the lock.
- [ ] **Env vars & config.** Project URL + anon key are public config; anything
      else (Judge0 key, SMTP, webhook secrets) is server-only env. Rotate if leaked.
- [ ] **Auth hardening.** Allowlisted redirect URLs only; email confirmation
      flow tested; password/OAuth provider settings reviewed in the dashboard;
      account-deletion path actually deletes rows (cascade) and is tested.
- [ ] **Rate limits & abuse.** Auth endpoints rely on provider throttling;
      the code-run path gets limits when it grows a proxy (Phase C) — per-IP
      and, once logged in, per-user; cap request size; never store playground
      code in logs/analytics.
- [ ] **Judge0 privacy.** Learner code+stdin goes to a third party today;
      keep the “don’t paste secrets/personal data” guidance visible; re-check
      the operator’s current terms/retention at implementation time.
- [ ] **Headers.** Current `vercel.json`/`_headers` set `nosniff`,
      `Referrer-Policy`, and `Permissions-Policy` (no camera/mic/geo) — keep.
      A CSP/HSTS decision belongs to Phase B/C (inline theme script and
      Judge0 fetches constrain CSP; do it deliberately, not by copy-paste).
- [ ] **Data rights.** Export-my-data and delete-my-account should exist
      before accounts are marketed; progress rows are small JSON — export is
      just “download my rows,” plan the button, don’t improvise it later.

## 6. Free-tier cost table — all limits “verify at implementation time”

| Service (role) | $0 path at MVP scale? | Watch-outs / what to verify at implementation time |
|---|---|---|
| Static hosting (current Vercel/`_headers` setup) | Yes — **[Assumption]** current static deploy stays free at this traffic. | Bandwidth/request quotas and fair-use terms change; verify current static-hosting tier limits before relying on them. |
| **Supabase** (Phase B default: DB + Auth + RLS) | Free tier intended as the MVP home. | Project size/activity limits, auth monthly-active-user allowances, egress, and “paused project” policies all change — read the current pricing/limits page and set dashboard alerts before launch. Any paid tier price: verify, do not budget from this doc. |
| Neon (alternative Postgres) | Free tier exists. | Storage/compute-hour allowances and scale-to-zero behaviour; verify current numbers. |
| Clerk (alternative auth) | Free tier exists. | MAU allowances and which features (social, MFA) sit behind paid tiers; verify current pricing. |
| Auth.js | $0 software. | Costs move into the custom API you must run for sessions (see §4). |
| Firebase | Spark-style free tier exists. | Write/read quotas and billing “blow-up” protections; verify current quotas — we do not recommend it here regardless (§4). |
| Cloudflare Workers / Vercel Functions (Phase C API) | Free tiers exist for small APIs. | Request/CPU quotas, cold starts, and (Vercel) function-duration/pricing rules; verify which host your static deploy already sits on before adding a second one. |
| Judge0 CE (public demo) | $0, no SLA. | Rate limits, fair-use expectations, and availability are the operator’s to change; verify current terms. No price exists to lock in. |
| Self-hosted Judge0 (Docker on VPS) | No free tier — smallest providers bill monthly. | VPS price for adequate CPU/RAM (Judge0 wants real headroom), plus your patching/monitoring time. Get a current quote; treat any figure elsewhere as stale. |
| Domain/registrar, email sending (auth mail) | Not yet needed/owned. | Auth email deliverability (SPF/DKIM, provider limits) is its own verify-at-implementation item if custom domain auth mail is wanted. |

**[Assumption, stated honestly]:** at MVP scale the total can plausibly stay
at $0/month (hosting free tier + Supabase free tier + public Judge0). The
first real costs, if any, would arrive as (a) a paid DB/auth tier when quotas
are actually exceeded, or (b) a VPS if Judge0 is self-hosted. Set quota
alerts; never pre-buy capacity for users who have not arrived.

## 7. Ordered next steps — when you start Phase B

Do these in order; each step is testable before moving on.

1. **Decide the provider for real.** Re-read the current Supabase (and
   Clerk/Neon) pricing/limits pages; confirm the free tier still covers the
   MVP; create the project in the region closest to your learners.
2. **Turn on Auth deliberately.** Pick email/password and/or one OAuth
   provider; set the exact redirect-URL allowlist (prod + `localhost` dev);
   test sign-up → confirm → sign-in → sign-out end to end.
3. **Create the schema as versioned migration files in the repo** (§2.2
   sketch → real SQL in `supabase/migrations/…` or equivalent), including
   `profiles`, `progress`, `playground_saves`, indexes, and `updated_at`
   triggers/defaults.
4. **Write and test RLS before any UI.** Two test accounts; prove cross-user
   reads/writes/deletes are denied via the REST API directly, not just
   “hidden in the UI.”
5. **Wire config safely.** Publishable/anon key + project URL in client config
   (public by design); confirm no secret key appears in client code, the repo,
   or build output; document where server-only secrets *will* live in Phase C.
6. **Replace the placeholder login modal with real auth UI** (same dialog
   patterns/a11y as wave 6): sign-in/up forms, inline error copy that never
   reveals whether an email exists, focus trap and focus restore preserved.
7. **Add the sync layer behind `js/progress.js`.** Keep every existing export
   and local write; add debounced upsert + retry queue; anonymous mode must
   behave byte-for-byte as today.
8. **Add playground sync** behind the `ml-playground-v1` save/load paths
   (per-language upsert; selected-language handling decided and documented).
9. **Implement first-login migration** (§2.4): merge-not-overwrite, idempotent,
   per-user flag, local copy retained. Test the matrix: fresh browser,
   returning user on new device, offline-during-migration, shared-browser
   second account.
10. **Test account lifecycle.** Export-my-rows and delete-my-account work;
    deleting a user cascades rows; a deleted user’s token stops working.
11. **Stage it.** Deploy to a preview domain, run the two-account RLS tests
    and migration tests against staging, browse at 390px light/dark logged
    in and out, then — and only then — point the real login button at it.
12. **Set quota/usage alerts** on the provider dashboard and note the date
    you verified the free-tier limits, so the next maintainer knows they are
    stale and due a re-check.

Explicitly *not* in Phase B: custom API, self-hosted Judge0, CMS/DB content,
PWA install prompts, search backend, payments. Each has a phase above and a
trigger condition; none is a prerequisite for accounts.
