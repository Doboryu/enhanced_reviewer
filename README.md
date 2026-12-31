# Modules & Lessons — Guided learning + Programming playground

Swiss-style static learning site: plain HTML + CSS + vanilla JavaScript (ES modules). No build step, no framework, no dependencies.

## Project structure

```
.
├── index.html              # Landing page: Continue/Start CTA, how-it-works, personalized "For you" panel (wave 7), subject progress cards
├── modules.html            # Learning app: subjects → terms → lessons (topics + visuals) → flashcards → quiz → laboratory lessons (mobile scroll-preserve fix, wave 7)
├── programming.html        # Programming playground: run Dart, Python, Java, C++ in the browser (CLI-style console input + Input tutorial + guided page tour, wave 7)
├── 404.html                # Branded not-found page: root-absolute CSS links, links back to the three pages, `© 2026` footer note
├── robots.txt              # Allow-all crawlers policy for static hosting
├── .nojekyll               # Empty marker so GitHub Pages serves the folder as-is (no Jekyll processing)
├── favicon.svg             # Browser logo: solid orange (#FF6B5B) box
├── serve.mjs               # Zero-dependency local dev server (development only)
├── vercel.json             # Cache + basic security headers for Vercel (static hosting)
├── _headers                # Cache + basic security headers for Netlify / Cloudflare Pages
├── .vercelignore           # Keeps dev/docs files out of Vercel deployments
├── scripts/
│   └── build-subject-index.mjs  # Regenerates js/data/subjects.index.js after editing subject data
├── UX_SPEC.md              # Base UX + DOM/API contract
├── UX_SPEC_V2.md           # Wave-2 addendum: topics/visuals, lab lessons, formats, playground
├── UX_SPEC_V3.md           # Wave-3 addendum: NetBeans/Code::Blocks labs, visual pictures, console input, credit, favicon
├── UX_SPEC_V4.md           # Wave-4 addendum: interactive input during run, dedicated Templates lab lesson (+ wave-5 doc notes)
├── UX_SPEC_V5.md           # Wave-5B addendum: CLI-style console input, Input tutorial, footer note, deploy prep
├── UX_SPEC_V6.md           # Wave-6 addendum: beginner-friendly console, translucent prototype/login popups, footer split, scalability roadmap
├── UX_SPEC_V7.md           # Wave-7 addendum: guided page tour, Modules mobile scroll fix, personalized Home panel, learning QA
├── SCALABILITY_ROADMAP.md  # Historical planning doc (superseded by the implemented Express + MongoDB backend in server/)
├── QOL_IDEAS.md            # Prioritized future QOL/feature ideas backlog (proposals only; dev-only doc)
├── assets/
│   └── viz/                # Illustrative flat SVG pictures for the 7 visualization types
│       ├── flow.svg        # Clickable process / timeline
│       ├── layers.svg      # Stacked levels
│       ├── cards.svg       # Flip cards
│       ├── compare.svg     # Two-sided comparison
│       ├── sort.svg        # Classification game
│       ├── order.svg       # Sequence game
│       ├── trace.svg       # Step-through trace
│       └── fallback.svg    # Used for unknown or missing visual types
├── css/
│   ├── tokens.css          # Design tokens, light/dark themes, color-scheme, reset, base elements
│   ├── base.css            # Shared UI: animated background, buttons, nav, footer, footer note, progress bar
│   ├── home.css            # Landing-page styles
│   ├── modules.css         # Learning-app styles (reader, visuals, labs, quiz, flashcards, search)
│   └── programming.css     # Playground styles (editor, console, CLI terminal blocks, tutorial modal, guided-tour spotlight/tip, wave 7)
├── js/
│   ├── theme.js            # Shared light/dark toggle ("theme") + shared translucent glass-dialog (login/prototype) controller
│   ├── utils.js            # Shared helpers: escapeHtml, initReveal, initMobileNav
│   ├── progress.js         # Progress store (localStorage key "ml-progress-v1") + `getPersonalizedTips()` helper (wave 7: level-aware Home suggestions)
│   ├── home.js             # Landing page logic
│   ├── modules.js          # Learning app logic (topics, 7 interactive visual types + pictures, lab lessons, search)
│   ├── programming.js      # Playground logic (Judge0 CE runner, CLI-style console input, tutorial modal, guided page tour, recovery, examples, persistence)
│   └── data/
│       ├── subjects.js     # Aggregates subject files; exports TERMS + SUBJECTS (Modules page)
│       ├── subjects.index.js # GENERATED lightweight index for the landing page (names + counts only)
│       └── subjects/
│           ├── mobile.js   # Mobile Application Development (Dart / Flutter) — IT 309 — LEC + LAB
│           ├── python.js   # Application Development (Python) — IT 207 — LEC + LAB
│           ├── java.js     # Object-Oriented Programming (Java) — OOP — LEC + LAB
│           ├── cpp.js      # Intermediate Programming (C++) — IT 103 — LEC + LAB
│           ├── hci.js      # Human–Computer Interaction (UI / UX) — IT 210 — LEC
│           └── platform.js # Platform Technologies (Operating Systems) — IT 209 — LEC
├── README.md               # This file (dev doc)
```

## Performance notes

- **Fast landing page:** `home.js` imports only `js/data/subjects.index.js` (a generated ~3 KB index with names, format labels and per-term counts) instead of all subject content (~265 KB). Full subject files load only on the Modules page.
- **After editing any `js/data/subjects/*.js`,** regenerate the landing index: `node scripts/build-subject-index.mjs` (or `getSubjectSummary` falls back gracefully for missing counts).
- **Playground:** `programming.html` preconnects to `https://ce.judge0.com` so the first Run skips DNS/TLS setup. Code is only sent when Run is pressed.
- **CLI terminal DOM cost:** the CLI-style input flow (`.term` session block, `.term-line-done` prompt/value rows, `.term-done` transcript, `.term-more` recovery) is a handful of small DOM nodes rebuilt per run inside the existing `#consoleLog`; no timers, polling, or extra network calls are added, so the cost is negligible next to the editor and console already on the page.
- **Caching:** `vercel.json` (Vercel) and `_headers` (Netlify/Cloudflare Pages) set `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` for `/css/`, `/js/`, `/assets/` plus `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`. Static hosts gzip/brotli automatically. If you change assets urgently, a hard refresh or a fresh URL param busts the one-hour cache.
- **Cache-bust query:** all five HTML pages (`index.html`, `modules.html`, `programming.html`, `admin.html`, `404.html`) reference CSS/JS with `?v=11`. **Bump instruction:** whenever CSS/JS assets change in a way that must reach returning visitors immediately, change the query on every affected `<link>`/`<script>` ref in those five pages (e.g. `?v=11` → `?v=12`) in the same change — the one-hour cache above otherwise serves the old file.
- **Rendering:** visual thumbnails include `width`/`height`, `loading="lazy"` and `decoding="async"` to reduce layout shift and work offscreen. Progress maths accepts both full data arrays and the compact counts index.

## Run locally

ES modules require HTTP (not `file://`). From the project folder:

```
node serve.mjs   # then open http://localhost:8080
```

Or use any static server. For accounts locally, also run the backend (second terminal) — see "Launch checklist" at the end of this file. Production is two deploys: the static frontend (Vercel) plus the `server/` API (Render + Atlas).

## How the learning flow works

- **Formats:** Mobile App Dev, App Dev (Python), OOP (Java), and Intermediate Programming (C++) are labelled **LEC + LAB** and include a **Laboratory Lessons** step. HCI and Platform Technologies are **LEC** only (no lab step).
- **HCI content:** Human–Computer Interaction (IT 210) lesson topics are prose + interactive visuals only. There are **no `<pre>` code blocks in HCI lessons** (code blocks appear only in the programming subjects and Platform Technologies where code examples are relevant).
- **Subjects → Terms:** Prelim / Midterm / Prefinals / Finals. Only Prelim has source material; other terms are `null` and show "No material yet".
- **Lessons:** each lesson is split into **topics** shown one at a time (topic tabs + prev/next) so users are not overwhelmed. On the last topic, Key takeaways + Quick check + lesson actions appear. Every topic has an **interactive visualization**:
  `flow` (clickable steps), `layers` (clickable stack), `cards` (flip cards), `compare` (switch sides), `sort` (classification game), `order` (sequence game), `trace` (step through code/process).
- **Visual pictures:** every visualization also shows a small illustrative flat SVG picture from `assets/viz/<type>.svg` (navy/cream/coral palette, no gradients, no external URLs) beside its title. Unknown or missing types fall back to `assets/viz/fallback.svg`. There is no "Visual" tag/label text; the interactive canvas stays data-driven as before.
- **Flashcards:** flip + self-rate "Needs review" / "Got it"; known-card progress and deck-complete state.
- **Quiz:** instant feedback + explanation, 5 questions, final score, full review list, best score.
- **Laboratory Lessons** (LEC + LAB subjects): installation tutorials + guided lab lessons with checkable steps (flat step indices persisted in progress), lab-complete state, prev/next labs. Java installation uses the JDK + **Apache NetBeans IDE**; C++ installation uses **Code::Blocks** with a C++ compiler (MinGW on Windows, system compiler on macOS/Linux). Dart/Flutter and Python setups keep their own runtimes/IDEs. Each language also has a dedicated **05 · Templates** lab lesson (`Dart/Python/Java/C++ Code Templates`) containing six copy-pastable starters — Hello, World!, Variables & Output, Read Input, If / Else, For Loop, and While Loop — with a one-click **Copy code** button. Templates appear only inside that Templates lesson; lab progress counts the four step labs.
- **Search** covers subjects, terms, lesson topics/visuals/code, flashcards, quiz items, and lab lessons; results open the right subject/term/view/lesson/lab.
- **Progress** is saved in this browser (`localStorage` `ml-progress-v1`): lessons, known cards, quiz attempts/best, lab steps, last activity. Landing page uses it for "Continue learning" (including the last view) and per-subject progress.
- **Personalized Home panel (wave 7):** a "For you" panel (`#personalPanel`) sits between the hero and the subjects grid on the landing page. A **level selector** — **Beginner / Intermediate / Expert** buttons (`aria-pressed`, default Beginner) — is stored on-device only under `localStorage` key **`ml-learn-level-v1`** (guarded; corrupt/missing values fall back to Beginner) and re-renders suggestions immediately. Suggestion logic (`getPersonalizedTips()` in `js/progress.js`, rendered by `js/home.js`): with no progress, Beginner is pointed at Prelim lessons of the first LEC+LAB subjects then flashcards, Intermediate at a Prelim lesson + its quiz, and Expert at labs/templates or quiz views; once progress exists, the focus subject is the started subject with the lowest overall % (first on ties) and up to three cards suggest (1) continuing/finishing its Prelim lessons, (2) reviewing its flashcards, and (3) its quiz or lab — beginner copy emphasizes lessons→flashcards order, expert copy emphasizes labs/templates + quiz. Links use the existing deep-link format. No account, no upload: level and progress stay in this browser.
- **Modules mobile scroll fix (wave 7):** on mobile, clicking in-page Modules controls (subject selector/pills, term/lesson/topic tabs, path steps, lab tabs, flashcard/quiz controls) no longer jumps the page to the very top (`scrollY=0`). Within-view switches preserve the current scroll position (programmatic focus uses `preventScroll` where the code already scrolls deliberately); choosing a new subject only scrolls enough to bring the detail heading under the sticky nav into view (via `scroll-margin-top` on the detail pane) — never to `0` unless the detail is already there. Desktop behavior is unchanged, and a fresh navigation (e.g. a Home subject card → Modules) still lands at the top as expected.
- **Deep links:** `modules.html?subject=<id>&term=<key>&view=<lessons|flashcards|quiz|lab>`.
- **Docs:** wave contracts/verification expectations are in `UX_SPEC.md`–`UX_SPEC_V7.md`, plus [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) (historical planning doc, superseded by the implemented backend in `server/`). Future improvements are collected in [`QOL_IDEAS.md`](QOL_IDEAS.md) (proposals only; "Wave 5B additions", "G. Wave 6 additions" and "H. Wave 7 additions" sections list input/tutorial/deploy, auth/sync/onboarding, and post-wave-7 follow-up ideas). All of these are development docs: `.vercelignore` keeps them out of Vercel deploys, and other hosts publish them unless excluded (see deploy notes).

## Programming playground (`programming.html`)

- Top nav **Programming** → four language tabs: **Dart, Python, Java, C++**.
- Code editor (Tab = 2 spaces, Ctrl/⌘+Enter runs), 3 examples per language, Run/Reset/Clear, labeled console (status, output, compiler messages, errors, run time).
- **Interactive program input (stdin) mimics a CLI console:** input happens **inside the console while the program runs**, for all four languages, and behaves like a terminal session rather than a batch form. When your code contains input syntax, pressing **Run** starts a waiting phase where `#consoleLog` shows a terminal session block (`.term.term-wait` with the file name, e.g. `main.py`, and `running · waiting for input`). The console prompt row becomes active (`#consolePrompt.is-active`): the `>` sign is hidden and `#consolePromptLabel` shows the **program's own prompt label** (e.g. `Enter your name:`) inline on the console input line, with the input enabled and focused (placeholder `Type value and press Enter`). Type a value and press **Enter**; the answer is echoed as a terminal line in the form `prompt: value` (`.term-line-done`, prompt label + value) and the next prompt label appears. After the last value, the program runs automatically on Judge0 with the answers joined by newlines as stdin. While a run that used inputs is in flight, the session block stays visible with a subtle running line (`.term-running`); when it finishes, the console renders the completed input transcript (`.term.term-done`, `finished` or `error`, with the `prompt: value` lines) **above** the usual result block (verdict + Output + Compiler messages + Errors), so the console reads like a CLI session. No-input runs keep the usual result view and start immediately.
- **Waiting-state controls:** empty/whitespace Enter is ignored; **Backspace on an empty prompt** removes the last answer/line and re-shows that prompt; **Clear output** (or switching language, loading an example, Reset) cancels the waiting run. During the actual network request Run/Clear/example/language controls are ignored and the prompt is disabled. The prompt row is disabled while idle (placeholder `Type input while it runs`).
- **Beginner console guidance (wave 6):** while waiting on a multi-prompt run, a visible step indicator (`#consolePromptStep`) shows **`Answer 1 of 3`** (updating per prompt, including Backspace rollback and recovery waits; hidden for single-prompt waits and when idle), and a short helper line (`#consolePromptHelp`, wired via `aria-describedby` on the input only while active) reads `Type your own answer, or press “Use suggested input”.` when a suggestion exists, otherwise `Type your answer, then press Enter.` — hidden when idle/finished. On the first prompt of examples with a hint, the `Suggested input: …` line now has a **`Use suggested input`** button (`#useSuggestedBtn`) that **fills** the console input (whitespace collapsed) and keeps focus there **without submitting** — you still press Enter yourself. Non-Accepted, non-recovery runs also show a friendly hint box (`.console-hint`) right after the verdict: compile failures read `Your code didn't compile. Check the compiler messages below, fix your code, then press Run again.`; other failures read `Something went wrong. Read the messages below, fix your code, then press Run again.` EOF/under-detected-input recovery keeps its separate `.term-more` + **Add another input & re-run** notice instead (no duplicate hint). The idle empty state (static HTML and JS-rendered) is now a simple 3-step message — title `Press Run to try your code`, text `1. Press Run. 2. If your program asks a question, type your answer on the console line below and press Enter. 3. Your output appears here.`
- **Input detection heuristics (defensive; comments/strings stripped so odd source never crashes):**
  - **Python:** each `input(...)` call gives a prompt with its string-literal label (`input("Enter age: ")` → `Enter age:`, else `Input`), with a generic `Input` fallback for `sys.stdin…` reads. A prompt inside a simple `for … in range(N):` block where N is a small integer literal (1–20) is repeated N times (e.g. `for i in range(3): x = input()` → 3 prompts).
  - **C++:** `getline(cin, …)` / `std::getline` and `scanf(` each count one prompt; a `cin >>` chain outside a loop counts **one prompt per `>>` operand** (`cin >> a >> b;` → 2 prompts), while a single-operand chain inside a loop (`while (cin >> x)`, `for(...) cin >> arr[i]`) stays 1 prompt. Labels come from the nearest preceding `cout << "…"` string literal, else `Input`.
  - **Java:** `.nextLine(` / `.nextInt(` / `.nextDouble(` / `.nextFloat(` / `.nextLong(` / `.nextBoolean(` / `.next(` and `.readLine(` each count one prompt (label from the nearest preceding `System.out.print("…")`/`println`, else `Input`); `hasNext…` calls do not count.
  - **Dart:** `stdin.readLineSync()` and other `stdin.` reads each count one prompt (label from the nearest preceding `stdout.write('…')` / `print('…')`, else `Input`).
  - If input syntax exists but nothing countable is found, one generic `Input` prompt is shown. Examples that read input show a subtle "Suggested input: …" hint (e.g. `4 8 15 16 23 42`) on the first prompt of the run, with the wave-6 **Use suggested input** fill button beside it (fills only, never auto-runs — see beginner guidance above).
- **Recovery for under-detected inputs / errors:** when a run that used inputs finishes **not Accepted** (e.g. a loop needed more values than were collected), the result shows a small notice and an **`Add another input & re-run`** button (`#extraInputBtn` inside `.term-more`). Clicking it keeps the previous answers, re-enters the waiting state with those answers shown as terminal lines and the prompt label `Input:`, lets you add one more value (Backspace can remove the last answer, Clear cancels), and auto-reruns with all answers. If it errors again, the recovery button reappears. It is cleared when starting a fresh example/language/Reset/Clear.
- **Input tutorial (beginner-friendly):** there are two entry points to the same modal, both using `data-tutorial-open`: a prominent accent-filled **`Input tutorial`** button (`#inputTutorialBtn.tutorial-btn`, bold uppercase coral fill with dark navy text) in the `.run-bar` next to Run/Clear, and a secondary above-the-fold link near the lead paragraph ("New to console input? Open the Input Tutorial →", `.pg-guide` / `.tutorial-link`). The modal (`#inputTutorial` `.tut-backdrop` / `.tut-modal`, `role="dialog"`, `aria-modal="true"`, labelled by `#tutTitle`) walks through four plain-language steps (Press Run → Read the prompt → Type & press Enter → See the output), a small static terminal demo, and friendly tips (one value per prompt, spaces are fine, Backspace on an empty prompt removes the previous answer, Clear output cancels a waiting run, use "Add another input & re-run" when a loop asks for more, and don't submit private data to the public Judge0 CE runner). Actions: **`Try the Sum with input example`** (`#inputTutorialTry`) loads the current language's "Sum with input" example (example index 1), closes the modal, and focuses `#runBtn` without auto-running; **`Got it`** closes. It also closes on ×, backdrop click, or `Escape`; Tab is trapped within the modal, and focus returns to the opener on close.
- **Guided page tour (wave 7):** a step-by-step spotlight tour (`#tourOverlay` / `#tourSpot` / `#tourTip`) walks the whole playground. Launch it either from **`Take the page tour`** (`#tutTourBtn`) in the Input Tutorial modal actions (the tutorial closes first, then the tour starts) or from the **`Take the page tour →`** text link (`#pageTourBtn`, `data-tour-open`) in the `.pg-guide` next to the tutorial link. The steps cover every control in order — welcome/head, navigation (nav links on desktop, hamburger step on mobile where the links are hidden), theme toggle, Log in button, language tabs, examples + Reset, code editor, keyboard hints, Run, Clear output, Input tutorial button, and the console + typing box — skipping any step whose target is missing/hidden. Each step scrolls its target into view and spotlights it (dimmed surroundings, accent outline that tracks on scroll/resize); the tip sits near the target (bottom sheet on ≤640px). **Next/Back** step through it (Next reads **Done** on the last step), **Skip tour** or **`Esc`** ends immediately, and focus moves to the tip's Next button per step (the tour is non-modal, not hard-trapped) and is restored to the launcher on end. Finishing sets `ml-tour-seen-v1=1` (guarded, informational only — the tour never auto-opens and can be relaunched anytime from either launch point). Reduced-motion users get no smooth-scroll/spot transition.
- Code per language is saved in `localStorage` (`ml-playground-v1`).
- Execution uses the free public **Judge0 CE** API (`https://ce.judge0.com/submissions?wait=true`), language IDs Dart 90, Python 92, Java 62, C++ 54. **No API key, no billing, no account.** Code is sent to Judge0's public service, so the page warns users not to include passwords/private data. If the service is unreachable or rate-limited, the page shows a friendly error; the rest of the site is unaffected.

## Prototype popup & login (real auth; see Backend section)

Both use one shared translucent “frosted glass” dialog style (`.glass-backdrop` / `.glass-card` in `css/base.css`, mostly-opaque tinted paper + blur so text stays readable in light/dark; shared controller in `js/theme.js` with focus trap, Esc/backdrop close, and focus restore).

- **Prototype popup (Programming page only, every visit unless opted out — wave-7 amended semantics):** a translucent notice (`#protoModal` — “This playground is still a prototype…”) appears shortly after every load of `programming.html`, unless the user checked **Never remind me** in the popup (persisted under `localStorage` key **`ml-proto-never-v1`**; storage failures are caught and simply don't persist, with a same-session fallback). **Dismiss paths** — the × button, **Got it**, backdrop click, or `Escape` — close it for this visit only; the never-remind key is set only if **Never remind me** was checked first. The popup also has an **Input tutorial** shortcut: clicking it dismisses the prototype notice first (persisting only if Never remind me is checked), then opens the Input tutorial modal. It never appears on Home or Modules.
- **Login (all pages, real auth):** a **Log in** button (`#loginBtn`) sits in the top nav beside the theme toggle on Home, Modules, and Programming. Clicking it opens the translucent auth dialog (`#loginModal`) with **Log in / Register** segments: email/password (register enforces the password checklist; Remember-me and the password eye are in the dialog) and **Continue with Google**. Guests keep byte-identical local-only behavior (`localStorage` `ml-progress-v1`, Classic default, device theme, and no API calls on load); logged-in progress syncs to the server (first login migrates local progress, merged per term). Email-code/OTP sign-in was removed by owner request — the two login methods are email/password and Google OAuth only (OTP endpoints return 404; no mail/SMTP service is needed). Details in the Backend section below.

## Branding & credit

- **Browser logo:** `favicon.svg` is just a solid orange/coral box (`#FF6B5B`), square corners, nothing else. All three pages link it with `<link rel="icon" type="image/svg+xml" href="favicon.svg">`.
- **Footer message (split in wave 6):** the **home page keeps** its separate footer note `© 2026 · Prepared by Jiro` (`.footer-note` in `.footer-right` of the landing site footer). **Modules, Programming, and `404.html` show only `© 2026`** — on Modules/Programming inside `<footer class="credit-footer"><p class="footer-note">© 2026</p></footer>` (hairline top border), on `404.html` as its `.footer-note` paragraph. This replaces the wave-5B “all pages show `© 2026 · Prepared by Jiro`” wording; “Prepared by” now appears only on Home. The old "Developed by Jiro Santillan" / `p.credit` line was already removed everywhere and the unused `.credit` / `.credit span` rules removed from `css/base.css` in wave 5B — still no "Developed by" wording in HTML, CSS, or JS.

## Deploy

Production is **two deploys from one GitHub repo**: the static frontend (Vercel) and the `server/` API (Render + MongoDB Atlas). Guests can use the whole site with no backend; accounts/progress sync/admin need the API. Follow the single **Launch checklist** in the Backend section at the end of this file — it covers the GitHub upload set, Atlas, Render env vars (no SMTP/mail rows), the Google redirect URI, the exact `API_BASE` step in `js/auth.js`, `makeAdmin`, and verification.

Prep files (repo root):

- `vercel.json` — `cleanUrls: true`, `trailingSlash: false`, cache + security headers for Vercel (see Launch checklist for the exact rules).
- `_headers` — equivalent cache/security headers for Netlify / Cloudflare Pages.
- `.vercelignore` — keeps `server/`, dev docs, `scripts/` and `serve.mjs` out of the Vercel deploy.
- `robots.txt` — allow-all crawlers policy.
- `.nojekyll` — empty marker so GitHub Pages serves files/folders as-is.
- `404.html` — branded not-found page with root-absolute CSS/favicon links (`/css/tokens.css?v=11`, `/css/base.css?v=11`, `/favicon.svg`), `meta robots noindex`, links back to the three main pages, and only the `© 2026` footer note (“Prepared by Jiro” is Home-only).

Note: `.vercelignore` is read by Vercel only. Other static hosts publish the whole folder as uploaded — never upload `server/.env` or `node_modules/` anywhere (both are gitignored; see Launch checklist step 1). The only other external runtime call is the free public Judge0 CE API on the Programming page (no key).

## Dark mode (no flash between pages)

Each page's `<head>` runs a tiny inline script **before the stylesheets** that applies the saved `theme` from `localStorage` to `<html data-theme>` before first paint, so navigating between Home / Modules / Programming in dark mode does not flash light. `css/tokens.css` also sets `color-scheme` per theme. The theme is changed via the nav toggle and shared across all pages.

## Content editing

- **Subjects/lessons**: edit `js/data/subjects/<id>.js` — `{ id, name, track, code, desc, format: "LEC + LAB" | "LEC", terms }`.
- **Term shape**: `{ lessons, flashcards, quiz, labLessons? }` or `null` for blank. LEC-only subjects omit `labLessons`.
- **Lesson shape**: `{ title, mins, objectives, topics: [{ title, body, code?, visual }], keyPoints, check }`. `code` (`{ caption, code }`) is optional; HCI topics omit it entirely (no code blocks in HCI lessons).
- **Visual schema**: see `UX_SPEC_V2.md` section 2.2 for the 7 types and their payloads. Pictures are matched by type at `assets/viz/<type>.svg` (see `UX_SPEC_V3.md` section 1 item 3).
- **Laboratory lesson shape**: step labs `{ kind: "Installation" | "Laboratory", title, mins, objective, materials, steps: [...], safety }`; the dedicated Templates lesson is `{ kind: "Templates", title, mins, objective, materials, steps: [], safety, templates: [...] }` and is appended last in `labLessons` for Dart, Python, Java, and C++.
- **Code template shape**: `{ title, caption, code }` — lives on the Templates lab lesson's `templates` array; rendered only there as copy-pastable cards and included in search. There is no term-level `labTemplates` field anymore (it moved into the Templates lab lesson in wave 4).
- **Playground input:** the Programming page detects input syntax per language (`input()`, `sys.stdin…`, `stdin.readLineSync()`, `Scanner.nextX()`/`readLine()`, `cin >>`/`getline(cin, …)`/`scanf(`) and asks for each value inline on the console prompt line while the program runs; a prompt inside a simple Python `for … in range(N):` loop with a small literal N (1–20) is repeated N times, and C++ `cin >> a >> b` chains outside loops count one prompt per `>>` operand (single-operand chains inside loops stay one prompt). If a run that used input is not accepted, the result offers `Add another input & re-run` so one extra value can be appended and re-run. Code with no input runs immediately. Templates with input (e.g. Read Input) are written to match the detected prompt labels.
- **Add a subject**: create the file and add it to `js/data/subjects.js`, then run `node scripts/build-subject-index.mjs` so the landing page index stays in sync.
- **Future ideas:** see [`QOL_IDEAS.md`](QOL_IDEAS.md) for the prioritized QOL/feature backlog (quick wins, learning/UX, accessibility & performance, deployment/PWA, stretch, plus wave-5B, wave-6 and wave-7 addition sections). It is a proposals document — items there are ideas, not shipped features (unless noted as already existing in its "What already exists" table; wave-6 shipped items are marked there). Accounts/sync are implemented (see Backend section below); [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) is a superseded historical plan. `QOL_IDEAS.md` is excluded from Vercel deploys via `.vercelignore`.

## QA and verification

- QA combines static checks (`node --check` on the ES modules, CSS brace balance, subject data/schema checks, local-reference checks from HTML/CSS/JS to assets), local-browser checks of the landing page, Modules views (lessons/topics/visuals, flashcards, quiz, labs, search), and the Programming playground, plus live Judge0 CE checks when the public service is reachable. Wave contracts and verification expectations are recorded in `UX_SPEC.md`–`UX_SPEC_V7.md`.
- Wave 5B added a temporary QA harness / check-doc process (agent-owned, read-only against the project) covering footer/tutorial/CLI-input/deploy behavior; wave 6 extends the expected checks (see `UX_SPEC_V6.md` §6) to the beginner console (step indicator, helper line, suggested-input fill, friendly compile/runtime hints vs. separate EOF recovery, 3-step empty state), the prototype popup (amended wave-7 semantics: shown on every visit unless **Never remind me** is checked, which alone persists `ml-proto-never-v1`; tutorial shortcut closes it first), the login dialog on all three pages, and the footer split (Home `© 2026 · Prepared by Jiro`; Modules/Programming/404 `© 2026` only, zero "Developed by" text); wave 7 (see `UX_SPEC_V7.md` §6–§7) adds the guided page tour (both launch points, every step/target, Skip/Esc/Done, `ml-tour-seen-v1`), the Modules mobile scroll fix (in-page clicks no longer jump to `scrollY=0`), the personalized Home panel (level selector persisted in `ml-learn-level-v1`, recommendation logic, corrupt-storage fallback), and `?v=10` cache-bust refs, plus a temp deploy-folder check of the non-ignored static files. This README intentionally does not quote pass counts or test totals — re-run the checks against the current working tree for current results; historical wave-5B expectations (e.g. the all-pages “Prepared by” note) are superseded by the wave-6 footer split above.
- Wave QA/check docs or reports, when produced, are development-only documentation: keep them out of the deployed folder (or listed in `.vercelignore` for Vercel; other hosts publish the folder as-is — see the deploy notes above).
- Known content note: several topic bodies run longer than the 40–90-word guideline (the Platform Technologies and HCI sets are the longest).
- Live Judge0 CE behavior depends on the free public service; verify runs against `https://ce.judge0.com` in a browser rather than relying on historical pass counts.

## Backend (accounts, profiles, progress sync) + Launch checklist

A small layered CRUD API in `server/` (routes → controllers → services → repositories → Mongoose models; Express 4, ESM) backs optional accounts. The static frontend structure is unchanged: guests keep byte-identical local-only behavior (`localStorage` `ml-progress-v1`, Classic default, device theme, **no API calls on load**), and logged-in progress syncs behind the existing `js/progress.js` API (local storage stays the offline cache; first login migrates local progress to the server, merged per term).

- **Auth — exactly two methods:** (1) email/password, (2) Google OAuth (Passport). **Email-code/OTP sign-in was removed by owner request (Dec 2026): there is no OTP flow, no `#otpPanel`, and the old OTP endpoints return 404. No mail/SMTP/Brevo service is needed or configured anywhere.** Access JWT lives in memory only (15 min, never stored in web storage); refresh JWT is a 30-day httpOnly cookie whose hash is stored server-side and rotated on use. `role` is never accepted from client payloads.
- **Endpoints:** `GET /api/health`; `POST /api/auth/register|login|refresh|logout`; `GET /api/auth/google/status`, `GET /api/auth/google`, `GET /api/auth/google/callback`; `GET|PATCH /api/me` (PATCH: `displayName?` ≤60, `username?` slug `^[a-z0-9_]{3,24}$` — 409 on duplicate, `colorTemplate?` ∈ the 8 templates below); `GET /api/progress` → `{subjects}`; `PUT /api/progress/:subjectId/:term` (prelim/midterm/prefinals/finals, last-write-wins per term by `clientUpdatedAt`); admin-only `GET /api/admin/students?search=&page=&limit=`, `GET|PATCH /api/admin/students/:id` (self-demotion guard).
- **Color templates (8):** `classic`, `ocean`, `sunset`, `mono`, `forest`, `berry`, `sky`, `sepia` — × light/dark in `css/tokens.css`. Saved only when logged in (`PATCH /api/me`), mirrored to `localStorage` `ml-color-template` so the anti-flash script can apply `data-color` before CSS. Default is Classic; logout restores Classic for guests.
- **Admin page:** `admin.html` + `js/admin.js` (searchable, paginated student table: username, real name, email, joined, subjects started, last active; row click → per-subject/term progress detail). Signed-out visitors see a “Log in first” card, non-admins “Admins only”. All user data is rendered via `textContent`.
- **Deferred (not implemented):** account deletion/export, password-reset email flow (there is no mail service to send one).

### Environment variables (`server/.env` — copy from `server/.env.example`, never commit `.env`)

There are **no SMTP/mail rows** — do not add any.

| Var | Required | Value / notes |
|---|---|---|
| `PORT` | no (Render sets it) | Local default `5000`. |
| `MONGO_URI` | **yes** | MongoDB Atlas M0 connection string (see Launch checklist step 2). |
| `JWT_SECRET` | **yes** | Long random string (e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`); signs access + refresh tokens. Keep it stable — rotating it logs everyone out. |
| `GOOGLE_CLIENT_ID` | yes for Google sign-in | Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client (Web). |
| `GOOGLE_CLIENT_SECRET` | yes for Google sign-in | Same OAuth client. |
| `GOOGLE_CALLBACK_URL` | no (custom API domains only) | Full OAuth callback URL (`https://<api-host>/api/auth/google/callback`). Auto-derived from `RENDER_EXTERNAL_URL` on Render (and `http://localhost:<PORT>` locally); set explicitly only if fronting the API with a custom domain. |
| `FRONTEND_ORIGIN` | **yes** | Exact deployed frontend origin(s) with no trailing slash, comma-separated when allowing multiple origins (e.g. `https://YOUR-DOMAIN,https://www.YOUR-DOMAIN`; locally `http://localhost:8080`). Used for CORS (with credentials); the first origin is used for OAuth callback redirects (`?auth=ok` / `?auth=error`). |
| `ADMIN_EMAIL` | for `makeAdmin` only | Email of the account to promote; only read by `server/scripts/makeAdmin.js`. Not needed at runtime on Render (set it locally when running that script). |

### Security summary (as implemented in `server/src/`)

- **Layered rate limits** (`server/src/middleware/rateLimits.js`, all windows 15 min, standard rate-limit headers, hits return `429 {error:{code:'RATE_LIMITED',…}}`):
  - global API (`/api`): **300/15min** per IP;
  - auth routes (`/api/auth`): **100/15min** per IP;
  - login + register: **10/15min** per IP+email.
- **Honeypot:** the auth form carries an invisible (offscreen, not `display:none`) `website` field. If a bot fills it, the server silently pretends success — register returns a generic `201`, login a generic `401` — without creating an account or sending any mail.
- **Injection guard:** JSON write bodies under `/api/auth`, `/api/progress`, `/api/me`, `/api/admin` reject object keys starting with `$` or containing `.` with `400 INVALID_INPUT`; non-object POST/PATCH bodies are rejected.
- **JWT:** verification pins `algorithms: ['HS256']` on both verify paths (`server/src/middleware/authGuard.js`).
- **API security headers** on all responses: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Resource-Policy: same-site`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. `X-Powered-By` is disabled, `trust proxy` is set (correct rate-limit IPs behind Render's proxy), CORS is locked to `FRONTEND_ORIGIN` with credentials, and the JSON body limit is 64kb. No CSP is added on the API.
- **Frontend headers:** `vercel.json` and `_headers` carry the same cache + security header set (validated at launch: `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` for `/css/`, `/js/`, `/assets/`; `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` on all routes).

### Local development (two terminals; real Atlas, no in-memory runner in this repo)

There is **no in-memory Mongo runner script in the repo** — `npm test` uses fake repositories and needs no live DB, but *running* the API locally needs a real `MONGO_URI` (Atlas M0 below, or any MongoDB you control). Do not commit `server/.env`.

```
# Terminal 1 — frontend (zero-dependency static server, port 8080)
node serve.mjs            # http://localhost:8080

# Terminal 2 — backend (port 5000)
cd server
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
                          # then fill in MONGO_URI (Atlas), JWT_SECRET,
                          # GOOGLE_CLIENT_ID/SECRET (optional locally),
                          # FRONTEND_ORIGIN=http://localhost:8080
npm run dev               # node --watch src/index.js on http://localhost:5000
npm test                  # node:test suites under server/test/ (fake repos, no live DB needed)
```

On `localhost`/`127.0.0.1` the frontend targets `http://localhost:5000` automatically (see the `API_BASE` step below). Guests never call the API on load, so the site works browsing-only even with Terminal 2 closed; the login form reports a connection error when the API is down.

### Launch checklist (GitHub → Atlas → Render → Vercel → verify)

1. **GitHub upload — the whole folder, one repo.** Upload this entire folder to one GitHub repository; it serves both deploys (Vercel reads the root, Render uses root directory `server/`). `.gitignore` already excludes `node_modules/`, `server/node_modules/`, `.env` / `.env.*` (except `**/.env.example`), `server/.env`, `.vercel/`, logs and temp files — **never force-add `server/.env` or any real secret**, and double-check nothing secret is staged before pushing. Sanity-check the committed tree has no `node_modules/` and no `.env`.
2. **MongoDB Atlas (M0 free cluster):** create a free cluster → Database Access: create a DB user → Network Access: allow `0.0.0.0/0` (Render has dynamic egress IPs) → Connect → Drivers → copy the connection string into `MONGO_URI` (replace `<password>`; add a database name if you like, e.g. `/modules-lessons`).
3. **Render (backend):** **1-click Blueprint (recommended):** New → **Blueprint** → connect the repo; Render reads the root `render.yaml` (`modules-lessons-api`, `rootDir: server`, `npm install`, `npm start`, health check `/api/health`) and prompts for the `sync: false` env vars. Or configure manually: New → Web Service → connect the repo, **Root Directory `server`**, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`. Set the env vars from the table above (`FRONTEND_ORIGIN` = your exact Vercel origin(s) from step 5, comma-separated if multiple, no trailing slash — set it before or right after step 5 and restart/redeploy so CORS + OAuth redirects match; `PORT` is provided by Render, do not hardcode it; `GOOGLE_CALLBACK_URL` is auto-derived from `RENDER_EXTERNAL_URL` on Render and only needed for custom API domains). After deploy, `GET https://<your-render-host>/api/health` must return `{"ok":true}`. Free instances sleep after ~15 min idle — expect a slow first request; that delay is the trade for $0/no-card.
4. **Google OAuth:** in Google Cloud Console for the Web OAuth client, register `<YOUR-RENDER-API-URL>/api/auth/google/callback` as an authorized redirect URI (local dev: `http://localhost:5000/api/auth/google/callback`), and put `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in Render's env (`GOOGLE_CALLBACK_URL` is auto-derived from `RENDER_EXTERNAL_URL` on Render; only set it explicitly if using a custom API domain). The frontend's Google button goes to `<API_BASE>/api/auth/google`; the callback redirects to the primary `FRONTEND_ORIGIN/?auth=ok` (or `?auth=error`). Check `GET /api/auth/google/status` if the button misbehaves. Email/password works without these two vars.
5. **Frontend on Vercel:** Import the same repo (Framework Preset **Other**, no build command, output directory `./`) or run `npx vercel` in this folder. What Vercel deploys:
   - the static frontend set — `index.html`, `modules.html`, `programming.html`, `admin.html`, `404.html`, `css/`, `js/`, `assets/`, `favicon.svg`, `robots.txt`, `.nojekyll`, `vercel.json`;
   - `.vercelignore` excludes `server/` (the API never ships in the static deploy), `serve.mjs`, `scripts/`, `package.json`, `render.yaml`, `AGENTS.md`, `_headers` (Vercel uses `vercel.json`), and the dev docs (`README.md`, `UX_SPEC*.md`, `SCALABILITY_ROADMAP.md`, `QOL_IDEAS.md`, `BACKEND_SPEC.md`, `SECURITY_OTP_SPEC.md`, `LAUNCH_SPEC.md`);
   - `vercel.json` sets `cleanUrls: true` + `trailingSlash: false`, so `/`, `/modules`, `/programming`, `/admin` resolve to the `.html` files (and `/404.html` is the branded not-found page);
   - all five pages reference CSS/JS with `?v=11` cache-bust query strings (bump to `?v=12`, etc., on every affected page whenever assets change — see Performance notes).
6. **Point the frontend at the API — `API_BASE` in `js/auth.js` (exactly as landed):** precedence is (a) `window.ML_API_BASE` if set before `auth.js` loads, else (b) `<meta name="ml-api-base" content="https://YOUR-RENDER-URL">` in the page `<head>`, else (c) `http://localhost:5000` on `localhost`/`127.0.0.1` hosts, else (d) the production placeholder `https://YOUR-RENDER-SERVICE.onrender.com`. **Production step (pick one):** `<meta name="ml-api-base" content="">` is already present in the `<head>` of all four app pages (`index.html`, `modules.html`, `programming.html`, `admin.html`) — fill in its `content` attribute with your real Render URL (no trailing slash) for a 1-line prod config, **or** replace the placeholder host in `js/auth.js` — then commit/push so Vercel redeploys. Because `/js/` responses are cached for 1 hour, also bump the `?v=11` refs to `?v=12` on the affected pages in the same change if you edited `js/auth.js`. Until this step is done, production login/Google calls point at the placeholder host and will fail (guest browsing is unaffected).
7. **Make yourself admin:** register an account through the frontend first, then run the promotion script from the `server/` folder with `server/.env` filled in (`MONGO_URI` + `ADMIN_EMAIL` = the account's email): `cd server && node scripts/makeAdmin.js` (Windows: set `ADMIN_EMAIL` in `server/.env`, then the same command; or export it as an env var). It is idempotent, errors if `ADMIN_EMAIL` is missing or the user does not exist, and never prints secrets. Log out/in, then open `/admin` — the nav “Admin” link appears for admins only.
8. **Verify the launch:** `GET <API>/api/health` → `{"ok":true}`; open `/`, `/modules`, `/programming`, `/admin` on the Vercel domain (all 200, clean URLs); as a guest, confirm no API calls/console errors on load; register (password checklist enforced), log in with email/password, try Google sign-in, edit profile (name/username/each of the 8 templates), confirm progress survives a reload + second browser/device login, log out (modal closes, Classic restored). Confirm old OTP URLs/paths 404 and no mail/SMTP env vars exist on Render. Free tiers (Atlas M0, Render free, Vercel Hobby) change over time — re-check quotas at deploy; nothing in this stack requires a payment method on file today **(verify at implementation time)**. Judge0 CE remains the only other external call and needs no key.
