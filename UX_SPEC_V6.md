# Wave 6 Spec — Beginner-friendly Playground Console, Translucent Popups (Prototype + Login), Footer `© 2026`, Scalability Roadmap

Stack stays plain HTML/CSS/vanilla ES modules; free-only; no build step; no backend implemented in this wave (login is a placeholder). Supersedes conflicting wave-5B notes.

## 1. Beginner-friendly programming console (programming page)

Goal: a first-time user instantly understands what to do when a program asks for input. Keep all wave-5B mechanics (CLI terminal, detection, recovery gated to EOF, tutorial modal, prompts, focus management, `#consoleLive`, `aria-labelledby`).

### 1.1 Visible step indicator + helper line (JS owner: `js/programming.js`, markup owner: `programming.html`)
- Add to the prompt form, between `#consolePromptLabel` and `#consoleInput`:
  ```html
  <span id="consolePromptStep" class="console-prompt-step" hidden></span>
  ```
- While waiting with **more than one** prompt, `#consolePromptStep` shows visible text `Answer 1 of 3` (updates each prompt, incl. Backspace rollback and recovery waits). Single-prompt waits keep it hidden. Idle: hidden + empty.
- Add immediately after the prompt form (still inside `#output.console`):
  ```html
  <p id="consolePromptHelp" class="console-prompt-help" hidden></p>
  ```
- While waiting it shows one short friendly line:
  - If a suggested-input hint exists: `Type your own answer, or press “Use suggested input”.`
  - Otherwise: `Type your answer, then press Enter.`
  Hidden when idle/finished. `#consoleInput` gets `aria-describedby="consolePromptHelp"` only while active (removed when idle), alongside the existing `aria-labelledby`.
- Implementation: compute step text inside `setPromptActive` from the live `inputWait` state (prompts length + index) so every path (start, advance, Backspace, recovery) stays correct; set help text in the same place based on `inputWait.hint`.

### 1.2 “Use suggested input” fill button
- In `renderInputWait()`, the first-prompt hint becomes:
  ```html
  <div class="console-ask-hint">
    <span>Suggested input: 4 8 15 16 23 42</span>
    <button type="button" class="btn btn-ghost btn-small use-suggested-btn" id="useSuggestedBtn">Use suggested input</button>
  </div>
  ```
  (build with DOM/textContent like the rest; keep the `Suggested input: …` text for existing tests.)
- Clicking fills `#consoleInput` with the hint (whitespace/newlines collapsed to single spaces), keeps focus on the input, and does **not** submit — the user still presses Enter. Works only while waiting on the first prompt (hint only renders then).

### 1.3 Friendly error guidance
- In `renderResult()`, for a non-Accepted run that is **not** the EOF-recovery case, insert a friendly hint box right after the verdict, before Output:
  ```html
  <div class="console-hint">
    <p class="console-hint-text">Something went wrong. Read the messages below, fix your code, then press Run again.</p>
  </div>
  ```
  If compiler messages are present, text is instead: `Your code didn't compile. Check the compiler messages below, fix your code, then press Run again.`
- Recovery runs (EOF) keep the existing `.term-more` notice instead (no duplicate hint).

### 1.4 Simpler empty/idle copy
- Static empty state in `programming.html` and JS-rendered empty state (`resetConsole`) both become beginner steps:
  - Title: `Press Run to try your code`
  - Text: `1. Press Run. 2. If your program asks a question, type your answer on the console line below and press Enter. 3. Your output appears here.`
  (Keep the `.console-empty-title` / `.console-empty-text` classes.)

### 1.5 CSS (owner: `css/programming.css`)
- `.console-prompt-step`: small muted mono/uppercase label, nowrap, sits between prompt label and input; never pushes input off-screen (allow the prompt row to wrap gracefully at ≤640: label may take its own line, input stays ≥44px tall and full-width-ish — no horizontal overflow at 390/360).
- `.console-prompt-help`: small ink-muted line under the prompt row (paper-soft bg or plain, hairline top), readable in light/dark.
- `.console-ask-hint` becomes a flex row (wrap on mobile) with `.use-suggested-btn` (ghost small, ≥44px coarse tap target).
- `.console-hint`: accent-soft box with left accent rule, ink text, `role` none needed (plain content), margin consistent with `.console-section`.
- Keep `.console-empty` layout tidy for the 3-step text. Reduced-motion safe; no gradients; tokens only (+ existing allowed on-accent `#14213D`).

## 2. Translucent popup system (shared) — prototype notice + login “stay tuned”

One shared translucent (“frosted glass”) dialog style, defined in `css/base.css`, used by two popups. Content must stay AA-contrast readable in light/dark over any page background: card uses a mostly-opaque tinted paper (fallback solid `var(--paper)`, enhanced with `color-mix(in srgb, var(--paper) 85%, transparent)` + `backdrop-filter: blur(12px) saturate(1.3)` where supported) — never fully see-through text.

### 2.1 Shared classes (base.css owner)
```css
.glass-backdrop{position:fixed;inset:0;z-index:980;display:grid;place-items:center;padding:20px;background:rgba(20,33,61,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.glass-backdrop[hidden]{display:none!important}
.glass-card{position:relative;width:min(480px,100%);max-height:88vh;max-height:88dvh;overflow-y:auto;padding:28px;color:var(--ink);background:var(--paper);background:color-mix(in srgb,var(--paper) 85%,transparent);backdrop-filter:blur(12px) saturate(1.3);-webkit-backdrop-filter:blur(12px) saturate(1.3);border:1px solid var(--line-strong);border-top:4px solid var(--accent);box-shadow:0 24px 60px rgba(20,33,61,.28)}
.glass-kicker{...accent-text bold uppercase small...}
.glass-title{...24-28px bold...}
.glass-text{...muted 14px/1.7...}
.glass-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.glass-close{position:absolute;top:12px;right:12px;width:40px;height:40px;...} /* 44px coarse */
body:has(.glass-backdrop:not([hidden])){overflow:hidden}
```
Refine values tastefully; keep focus-visible outlines (`--accent-text`), reduced-motion, mobile ≤480 padding 20px / actions stack.

### 2.2 Login button + modal (all 3 main pages)
- In `.nav-actions`, **beside the theme toggle** (after `#themeToggle`, before `#hamburger`):
  ```html
  <button class="btn btn-ghost btn-small login-btn" id="loginBtn" type="button" aria-haspopup="dialog" aria-controls="loginModal">Log in</button>
  ```
  `.login-btn` (base.css): nowrap, fits mobile nav (test 390: brand + links/hamburger + theme + login must not overflow; shrink padding/font at ≤480 if needed, keep ≥40px height coarse).
- Modal markup (place near end of `<body>`, before the module script; identical on index/modules/programming):
  ```html
  <div class="glass-backdrop" id="loginModal" hidden>
    <div class="glass-card" role="dialog" aria-modal="true" aria-labelledby="loginTitle" tabindex="-1">
      <button type="button" class="glass-close" id="loginClose" data-glass-close aria-label="Close login notice">×</button>
      <p class="glass-kicker">Coming soon</p>
      <h2 class="glass-title" id="loginTitle">Wanna save your learning progress?</h2>
      <p class="glass-text">Accounts are on the way. For now your progress is saved on this device only — sign-in will let you keep it safe and continue anywhere.</p>
      <p class="glass-stay">STAY TUNED</p>
      <div class="glass-actions">
        <button class="btn btn-primary" type="button" data-glass-close id="loginDone">Stay tuned</button>
      </div>
    </div>
  </div>
  ```
  `.glass-stay`: accent-text, bold, uppercase, letter-spaced badge/line (visible, not tiny).
- Clicking Log in opens it every time (no persistence).

### 2.3 Prototype popup (programming page, first visit only)
- Markup in `programming.html` only (near end of body, before module script):
  ```html
  <div class="glass-backdrop" id="protoModal" hidden>
    <div class="glass-card" role="dialog" aria-modal="true" aria-labelledby="protoTitle" tabindex="-1">
      <button type="button" class="glass-close" id="protoClose" data-glass-close aria-label="Close prototype notice">×</button>
      <p class="glass-kicker">Prototype</p>
      <h2 class="glass-title" id="protoTitle">This playground is still a prototype.</h2>
      <p class="glass-text">We're still testing it, so some features may have errors or behave unexpectedly. If something doesn't work, try again — and thank you for trying it!</p>
      <div class="glass-actions">
        <button class="btn btn-primary" type="button" data-glass-close id="protoGotIt">Got it</button>
        <button class="btn btn-ghost" type="button" data-tutorial-open aria-haspopup="dialog" aria-controls="inputTutorial">Input tutorial</button>
      </div>
    </div>
  </div>
  ```
  Note: the secondary button also carries `data-tutorial-open` — opening the tutorial from here must first close/dismiss the prototype popup (persist seen) and then open the tutorial; focus ends in the tutorial. (Shared controller in theme.js coordinates: any `[data-tutorial-open]` click while a glass dialog is open closes that dialog first; programming.js tutorial handler still works via delegation — ensure ordering doesn't double-open.)
- Behavior: shown **once per browser** on the programming page, ~350ms after load, only if `localStorage.getItem('ml-proto-seen-v1') !== '1'` (guard storage with try/catch). Any close path (×, Got it, backdrop, Esc) sets `'1'`. Opening the Input Tutorial from it also sets `'1'` and closes it. Never shows on index/modules.
- Controller (owner: `js/theme.js` shared): generic glass-dialog handling for `#loginModal` and `#protoModal` — wire `#loginBtn`, `[data-glass-close]` buttons inside each backdrop, backdrop click, Esc, Tab trap cycling focusables inside the open card, move focus to the primary action on open (login: `#loginDone`; proto: `#protoGotIt`), apply `inert`+`aria-hidden` to other body children while open (restore on close), restore focus to opener (login → `#loginBtn`; proto → `#output` if present else `#runBtn`/body-safe target). If both a glass dialog and the tutorial could contend, glass closes first as above. Preserve existing theme toggle behavior exactly; init must be safe on pages lacking some elements and if theme.js executes once (it is imported once per page).

### 2.4 Footer `© 2026` only (non-home pages)
- `modules.html` and `programming.html` footers become: `<footer class="credit-footer"><p class="footer-note">© 2026</p></footer>`
- `404.html` footer-note likewise just `© 2026`.
- **Home (`index.html`) footer is unchanged** — it keeps its separate `© 2026 · Prepared by Jiro` note. This is the user’s “just remain the 2026 here, it’s a separate footer on home” request.

## 3. Cache-bust bump
All CSS/JS refs in `index.html`, `modules.html`, `programming.html`, `404.html`: change `?v=5b` → `?v=6` (each owner handles their files).

## 4. Scalability roadmap doc (agent 9 owns `SCALABILITY_ROADMAP.md`, new dev doc)
Write a practical, honest roadmap (no code this wave): current state (static site, localStorage keys `ml-progress-v1`, `ml-playground-v1`, `theme`; Judge0 CE external), phased plan:
- **Phase A (compat hardening):** progress schema versioning + migration helper, keep localStorage working offline.
- **Phase B (managed backend MVP, free tier):** recommend **Supabase** (Postgres + Auth + Row-Level Security + Storage) as the default path — one provider, free tier, no custom server to run; alternative split (Neon Postgres + Clerk/Auth.js) noted with trade-offs. Data model sketch: `profiles(id→auth.users)`, `progress(user_id, subject_id, term, view, data jsonb, updated_at)` upsert/sync, `playground_saves`, RLS policies (users only own rows), `updated_at` last-write-wins + offline queue.
- **Phase C (custom API only if needed):** thin backend (Hono on Cloudflare Workers or Vercel Functions) for signed Judge0 proxy/rate-limiting, anti-abuse, later payments (none now). Judge0 self-host (Docker on a small VPS) vs public CE trade-offs + cost.
- **Phase D (content/scale):** content-in-Git → optional DB/CMS, search index, PWA/offline, analytics privacy-respecting.
- Table of free-tier limits/costs with “verify at implementation time” caveats; security checklist (no service-role keys in client, RLS, env vars, rate limits); step-by-step migration from localStorage (detect `ml-progress-v1`, upload once on first login, keep local fallback).
Do not invent prices as guarantees — label facts vs assumptions, current as of writing, verify-before-use.

## 5. Ownership (wave 6, 10 subagents)
1. `js/programming.js` + `programming.html` — beginner console JS (step/helper/suggested-fill/friendly hint/empty copy), login button+modal markup + prototype markup (exact §2 snippets), programming footer `© 2026`, `?v=6`. No CSS edits.
2. `css/programming.css` — beginner console styles (§1.5). No HTML/JS edits.
3. `index.html`, `modules.html`, `css/base.css`, `js/theme.js` — glass popup styles (§2.1), login button+modal on home/modules, modules footer `© 2026`, `?v=6` on both, shared glass controller (login + prototype) in theme.js (§2.3 behavior). No programming.html/css edits.
4. Detection + beginner-console QA (temp only, read-only project).
5. Programming UX/browser QA incl. prototype popup + login modal (temp only).
6. Whole-site QA harness owner (temp only, `qa-wave5`): footers (home Prepared vs others `© 2026` only), login button/modal all pages, prototype first-visit/dismiss/persist (seed flag in other tests), beginner console (step indicator, help line, suggested fill, friendly hint), `?v=6`, roadmap/deploy files. Final run at end.
7. Beginner-UX + tutorial reviewer (temp only, findings).
8. Accessibility + performance reviewer (temp only, findings): translucent contrast over busy backgrounds in light/dark, dialog focus/inert/Esc/trap, step/helper semantics, mobile nav crowding, payload/perf, storage-failure paths.
9. Deployment + scalability roadmap owner: `SCALABILITY_ROADMAP.md` (new), `vercel.json`, `_headers`, `.vercelignore` (+roadmap, +UX_SPEC_V6), `robots.txt`, `.nojekyll`, `404.html` (footer `© 2026`, `?v=6`); verify deployable set in temp.
10. Docs owner: `README.md`, `QOL_IDEAS.md`, `UX_SPEC_V6.md` (§-notes appendix) — beginner console, prototype popup, login placeholder, footers, roadmap link, cache `?v=6`, QA statements without invented counts.

## 6. Verification (all)
- `node --check` changed JS; CSS braces balanced; all local refs resolve (query stripped).
- Programming: live Judge0 flows still pass (input labels, range loops, cin chains, Sum×4, recovery) **plus** step indicator text/counts, help line show/hide + `aria-describedby`, suggested-fill fills without submitting, friendly hint on compile/runtime errors but not on Accepted/EOF-recovery, empty-state copy, prototype popup first-visit shows/dismiss persists/`localStorage` blocked guard, tutorial-from-prototype path.
- Login: button visible beside theme toggle at 1440/390 on all 3 pages, modal opens with exact copy + STAY TUNED, closes via ×/Stay tuned/backdrop/Esc with focus restore, no console errors.
- Footers: home `© 2026 · Prepared by Jiro`; modules/programming/404 `© 2026` only.
- Whole-site harness updated & green; mobile 390/360 no horizontal overflow (incl. nav with login, prompt row with step label, glass cards); deployment simulate-serve check passes.

## 7. Wave-6 notes (documentation only)

Recorded at the end of wave 6; where earlier wording conflicts with these notes, these win. No runtime contract changes beyond §§1–4.

- **Shipped — beginner-friendly programming console (§1):** visible `Answer N of M` step indicator (`#consolePromptStep`, multi-prompt waits only; updates on advance/Backspace rollback/recovery), helper line (`#consolePromptHelp`, `aria-describedby` on `#consoleInput` only while active), **Use suggested input** fill button (fills `#consoleInput` on the first prompt, keeps focus, never auto-submits), friendly error hints (compile wording vs. generic runtime wording on non-Accepted, non-recovery runs; EOF/under-detected recovery keeps its separate `.term-more` notice with no duplicate hint), and the simplified 3-step empty state (`Press Run to try your code` + numbered steps) in both static HTML and `resetConsole`. All wave-5B CLI mechanics (detection, terminal transcript, tutorial modal, `#consoleLive`, focus management) are retained.
- **Shipped — translucent prototype popup (§2.3):** Programming-page-only frosted-glass notice shown once per browser on first visit (~350 ms after load, guarded by `ml-proto-seen-v1` ≠ `'1'`, storage-failure safe). × / Got it / backdrop / `Escape` dismiss and persist seen; the internal **Input tutorial** shortcut dismisses/persists first, then opens the tutorial. Never on Home/Modules. **Amendment (later user request):** it now shows on **every** Programming visit; only checking **Never remind me** in the popup persists `ml-proto-never-v1` and suppresses it — plain dismissals no longer persist.
- **Shipped — login placeholder (§2.2; placeholder only):** **Log in** button beside the theme toggle on Home, Modules, and Programming opens the shared translucent glass modal every click (“Wanna save your learning progress?” … on-device-only explanation … “Got it” button; the originally designed STAY TUNED badge was removed at user request). No accounts, passwords, or sync are implemented; progress stays on-device in `ml-progress-v1`. The planned backend/login/database path is [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) — Supabase-first recommendation (managed Postgres + Auth + Row-Level Security, free tier) as a **later phase**; a thin custom API only if later needs justify it. Nothing in that roadmap is implemented by wave 6.
- **Shipped — footer split (§2.4):** Home (`index.html`) keeps its separate `© 2026 · Prepared by Jiro` note. Modules, Programming, and `404.html` show only `© 2026`. This supersedes the wave-5B “all pages `© 2026 · Prepared by Jiro`” contract (UX_SPEC_V5 §§1.4/6) and any README wording claiming “Prepared by” on all pages; “Prepared by” is now Home-only. No “Developed by” wording remains.
- **Shipped — cache-bust `?v=6` (§3):** CSS/JS refs in `index.html`, `modules.html`, `programming.html`, `404.html` carry `?v=6`. Bump the query (e.g. `?v=7`) on every affected ref whenever CSS/JS assets change, so returning visitors don't pair new HTML with hour-cached assets.
- **Roadmap pointer (§4):** `SCALABILITY_ROADMAP.md` is the dev-only plan for Phases A–D (compat/schema hardening → Supabase-first managed-backend MVP → thin custom API only if needed → content/scale). It states current state honestly (static site; `ml-progress-v1`, `ml-playground-v1`, `theme`; Judge0 CE is the only external call) and labels free-tier limits/costs as verify-at-implementation-time, not guarantees. Deploy stays free static hosting with Judge0 CE only; roadmap/spec dev docs are excluded from Vercel deploys via `.vercelignore` (other hosts publish the folder unless excluded — see README deploy notes).
- **Docs set:** `README.md` (structure incl. `SCALABILITY_ROADMAP.md` + `UX_SPEC_V6.md`, beginner-console/prototype/login/footer/deploy sections, `?v=6` bump instruction), `QOL_IDEAS.md` (exists-table updated for wave-6 shipped items, plus future-only “G. Wave 6 additions”), and this file (§§1–6 contract + these notes). Shipped vs. future is distinguished throughout: beginner guidance, prototype popup, login placeholder, footer split, and `?v=6` are shipped; auth/sync/backend work is future roadmap/QOL only.
- **QA-reporting caveat:** wave-6 QA (whole-site harness, browser/accessibility reviewers, temp deploy-folder check) is specified in §6 and run by the other wave agents against the working tree as their files land. These docs intentionally quote **no pass counts, test totals, or “harness green” claims** — re-run the §6 checks against the current tree for current results rather than treating this spec as a test report.
