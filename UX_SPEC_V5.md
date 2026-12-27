# Wave 5B Addendum — CLI-style Playground Input, Tutorial, Footer Message, Deploy Prep

Supersedes conflicting notes in wave-4 spec for the programming page input UX & footer message. Stack stays plain HTML/CSS/vanilla ES modules; free-only; no build step.

## 1. Playground input: CLI-style terminal mimic (not "batch form" feel)

Judge0 CE is one-shot batch execution, so true streaming stdin is not possible. We now **mimic a CLI console closely** and make it obvious/teachable:

### 1.1 Visual model
- Idle: console empty state + disabled prompt row in console (`#consolePrompt` inside `#output.console`): `>` sign visible, input disabled, placeholder `Type input while it runs`.
- **Run with input syntax detected** (or `Add another input & re-run` recovery):
  - `#consoleLog` shows a terminal session block (`.term`) while waiting:
    ```html
    <div class="term term-wait">
      <div class="term-head">
        <span class="term-file">main.py</span>
        <span class="term-status">running · waiting for input</span>
      </div>
      <div class="term-lines">
        <!-- answered prompts accumulate here as .term-line.term-line-done -->
        <div class="term-line term-line-done">
          <span class="term-prompt">Enter your name:</span>
          <span class="term-value">Jiro</span>
        </div>
        <!-- optional .console-ask-hint when an example with .stdin was loaded (first prompt only) -->
      </div>
    </div>
    ```
  - `#consolePrompt.is-active`: hide `#consolePromptSign` (`hidden`), show `#consolePromptLabel` with the **current program prompt label** (e.g. `Enter your name:` or `Input:`), input enabled + focused, placeholder `Type value and press Enter`. Input sits directly after the prompt label (one line), like a CLI; long prompt labels wrap rather than truncate. `#consoleInput` is labelled via `aria-labelledby="consoleInputLabel consolePromptLabel"` while waiting.
  - Screen-reader announcements use a persistent offscreen live region `#consoleLive` (`role="status" aria-live="polite" aria-atomic="true"`) that announces only the current prompt (e.g. `Prompt 2 of 3: Enter your age:`). The `.term` transcript itself is **not** a live region (avoids re-reading all past answers on every step).
  - Keyboard focus is anchored: when a run starts from the prompt/Run button, focus moves to `#output` (`role="region" tabindex="0"`) while the request is in flight and stays there for the result, so focus never drops to `<body>`. `Escape` on the console input moves focus to Clear output without cancelling the wait (answers kept; Clear is the explicit cancel).
  - Run button disabled `Waiting for input…`; status `Running…` running; console meta `{Language} · waiting for input`.
  - User types + Enter: answered value becomes a `.term-line-done` line (`prompt label` + `value`), the input clears, next prompt label updates; if no prompts remain → auto-execute on Judge0 with `answers.join('\n')` as stdin.
  - While waiting: empty/whitespace Enter ignored; Backspace on empty prompt removes last answer/line & re-shows that prompt; Clear output / language switch / example / reset cancels waiting; during the actual network request Run/Clear/example/language switches are ignored; prompt disabled.
- **During actual Judge0 request** (`executeRun`): keep the terminal session block visible with `.term-head` (file + `running…`), the answered `.term-line-done` rows (if any), and a subtle running line (`.term-running`) — no result yet.
- **Result**:
  - If the run used inputs, render the finished input transcript at the top of the console log: `.term.term-done` with `.term-head` (`file` + `finished` or `error`) and `.term-lines` of all `prompt: value` `.term-line-done` rows, followed by the existing `.console-result` (verdict + Output + Compiler messages + Errors) below. This reads like a CLI:
    ```
    main.py
    Enter your name: Jiro
    STATUS Accepted …
    OUTPUT
    Hello, Jiro!
    ```
  - No-input runs keep the existing result view.
- **Recovery for underestimated input (loops / chains):** if a run that used inputs is **not Accepted** (status not accepted), append to the result a small notice + button:
  ```html
  <div class="term-more">
    <p class="term-more-text">Program stopped early? It may need more input.</p>
    <button class="btn btn-ghost btn-small" id="extraInputBtn" type="button">Add another input &amp; re-run</button>
  </div>
  ```
  Clicking it keeps previous answers, re-enters the waiting state (terminal lines show previous Q/A; prompt label `Input:`), lets the user add one more value (Backspace can remove the last answer, Clear cancels), and auto-reruns with all answers. If it errors again, show the recovery button again. Clear this when starting a fresh example/language/Reset/Clear.

### 1.2 Input detection improvements (heuristics; keep defensive, strip comments/strings)
- Python: keep `input(...)` prompts + labels (`input("Enter age: ")` → `Enter age:`), `sys.stdin` fallback. **Enhance:** if an `input(` occurrence is inside a simple `for ... in range(N):` block where N is a small integer literal (1–20), repeat that prompt label N times (so `for i in range(3): x = input()` → 3 prompts). Do not crash on complex/unclosed code.
- C++: `getline(cin, …)` / `std::getline` = **1 prompt per call** (each `getline` consumes one whole line, so two consecutive `getline` calls = 2 prompts — clarified after wave-5B QA); **`cin >>` chains count one prompt per `>>` operand** for a chain outside loops (e.g. `cin >> a >> b;` → 2 prompts; labels from nearest preceding `cout << "…"` else `Input`). A single-operand chain inside a loop (e.g. `while (cin >> x)`, `for(...) cin >> arr[i]`) stays 1 prompt (one line with whitespace-separated values works). `scanf(` = 1 prompt per call.
- Java: existing `.nextLine(`, `.nextInt(`, `.nextDouble(`, `.nextFloat(`, `.nextLong(`, `.nextBoolean(`, `.next(` and `.readLine(` counting with nearest preceding `System.out.print("…")` label; `hasNext…` does not count.
- Dart: existing `stdin.readLineSync()` / other `stdin.` reads with nearest preceding `stdout.write('…')` / `print('…')` label / `Input`.
- If input syntax exists but nothing countable → one generic `["Input"]`.

### 1.3 Input tutorial (must be noticeably visible)
- **Triggers** (all use `data-tutorial-open`):
  - Primary prominent button `#inputTutorialBtn.tutorial-btn` in the `.run-bar` (next to Run/Clear): label **`Input tutorial`**, accent-filled/high-contrast (coral fill + dark navy text, bold uppercase), with `aria-haspopup="dialog" aria-controls="inputTutorial"`. Add a small question-mark/play icon if desired. Must be clearly visible at 1440 and 390 widths (wrap to full-width on mobile if needed) — "noticeable".
  - Secondary above-the-fold text button near the lead paragraph: `<p class="pg-guide">New to console input? <button class="tutorial-link" type="button" data-tutorial-open>Open the Input Tutorial →</button></p>` (accent-text, underlined).
- **Modal** markup in `programming.html` (hidden by default):
  ```html
  <div class="tut-backdrop" id="inputTutorial" hidden>
    <div class="tut-modal" role="dialog" aria-modal="true" aria-labelledby="tutTitle" tabindex="-1">
      <button type="button" class="tut-close" id="inputTutorialClose" aria-label="Close input tutorial">×</button>
      <p class="kicker">Input tutorial</p>
      <h2 id="tutTitle">Type values like a real console.</h2>
      <p class="tut-lead">This playground mimics a CLI console: when your program asks for input, the console shows its prompt and waits for you to type.</p>
      <ol class="tut-steps">
        <li class="tut-step"><span class="tut-step-num">01</span><div><h3>Press Run</h3><p>Run code that reads input — e.g. input(), stdin.readLineSync(), Scanner or cin.</p></div></li>
        <li class="tut-step"><span class="tut-step-num">02</span><div><h3>Read the prompt</h3><p>Your program's prompt appears next to the console input line, like <em>Enter your name:</em>.</p></div></li>
        <li class="tut-step"><span class="tut-step-num">03</span><div><h3>Type &amp; press Enter</h3><p>Each answer is echoed on the console as a line, then the next prompt appears.</p></div></li>
        <li class="tut-step"><span class="tut-step-num">04</span><div><h3>See the output</h3><p>After the last value the program runs automatically and its output appears below your answers.</p></div></li>
      </ol>
      <div class="tut-demo" aria-hidden="true">
        <!-- small static terminal illustration using .term classes: prompt + value lines + output line -->
      </div>
      <p class="tut-note">Tips: one value per prompt (spaces are fine). Backspace on an empty prompt removes the previous answer. Clear output cancels a waiting run. If a loop asks for more values than expected, use “Add another input &amp; re-run”. Code runs on the free public Judge0 CE runner — don't submit private data.</p>
      <div class="tut-actions">
        <button class="btn btn-primary" id="inputTutorialTry" type="button">Load the demo example</button>
        <button class="btn btn-ghost" id="inputTutorialDone" type="button">Got it</button>
      </div>
    </div>
  </div>
  ```
- Behavior: open on any `[data-tutorial-open]` click (set `hidden=false`, remember opener, move focus into modal — close button or heading); trap Tab within modal; close on ×, Got it, backdrop click, `Escape` (restore focus to opener); `inputTutorialTry` loads the current language's "Sum with input" example (example index 1), closes the modal, and focuses `#runBtn` (don't auto-run). Scroll lock optional.
- Tutorial copy must be clear, friendly, concise, not jargon-heavy.

### 1.4 Footer message (user request — both pages)
- `programming.html` and `modules.html`: **remove** `<p class="credit">Developed by <span>Jiro Santillan</span></p>` (no "Developed by" wording anywhere). Replace with the alternative subtle message used on the landing page:
  `<footer class="credit-footer"><p class="footer-note">© 2026 · Prepared by Jiro</p></footer>`
  (same subtle styling as landing; `.footer-note` exists in base.css).
- All three pages now show only `© 2026 · Prepared by Jiro` in their footer (landing already has it; modules/programming adopt it). Remove unused `.credit` / `.credit span` styles from `css/base.css` (keep `.credit-footer` wrapper styling used by modules/programming, or rename consistently—just ensure styling works).

## 2. File ownership (wave 5B, 10 subagents)
1. `js/programming.js`, `programming.html` — Playground app owner (CLI terminal input, detection upgrades, recovery, tutorial button + modal logic, footer message change). Do NOT edit CSS.
2. `css/programming.css` — Playground CSS owner (term/transcript styles, prompt-label active row, recovery, tutorial button/modal, footer, mobile/dark; remove obsolete wait styles if clearly unused).
3. `modules.html`, `css/base.css` — Modules footer alternative (`footer-note`), remove `.credit` rules; check no "Developed by" left in owned files; keep `.credit-footer` wrapper working.
4. Input detection & edge-case QA — temp only, read-only project (follow-up final run).
5. Playground UX/browser QA — temp only, read-only project (follow-up final run).
6. Whole-site QA harness owner — temp only (`qa-wave5` harness update for footer/tutorial/CLI input/deploy; follow-up final run).
7. Tutorial & UX reviewer — temp only, read-only project (tutorial button prominence, modal clarity/a11y, CLI feel; follow-up final run).
8. Accessibility & performance reviewer — temp only, read-only project (new input flow + modal + mobile + regressions; follow-up final run).
9. Deployment prep engineer — owns root deployment files (`vercel.json`, `.vercelignore`, `_headers`, NEW `robots.txt`, NEW `.nojekyll`, NEW `404.html`); verify deployable set in temp.
10. Docs & QOL owner — owns `README.md`, `QOL_IDEAS.md`, `UX_SPEC*.md` docs only; update for CLI input tutorial/mimic/recovery, footer message, deploy files, QOL additions.

## 3. Deployment prep (agent 9)
- Keep **free-only** static hosting (Vercel Hobby / Netlify / Cloudflare Pages / GitHub Pages): no server code, no secrets, no paid APIs, only free Judge0 CE on Programming page.
- `vercel.json`: valid JSON with headers (keep existing cache/security headers; no build config needed). `.vercelignore`: exclude `serve.mjs`, README/docs (`README.md`, `UX_SPEC*.md`, `QOL_IDEAS.md`), `scripts/`, `_headers` (Vercel-only equivalent config lives in vercel.json); keep runtime files (html, css, js, assets, favicon, 404, robots, .nojekyll).
- `_headers` (Netlify/Cloudflare): cache/security headers as before.
- `robots.txt`: allow all crawlers.
- `.nojekyll`: empty file for GitHub Pages.
- `404.html`: simple branded not-found page using site tokens/base CSS with **root-absolute** asset links (`/css/tokens.css`, `/css/base.css`, and `/favicon.svg`) so it renders at arbitrary missing paths; `meta name="robots" content="noindex"`; self-contained inline layout styles; links back to `/index.html`, `/modules.html`, `/programming.html`; subtle footer note `© 2026 · Prepared by Jiro`; no "Developed by"; no external services.
- Verify: copy the non-ignored static files into a temp deploy folder, serve it with `serve.mjs`/Node static server, fetch all pages/assets expecting 200 and 404.html content, confirm no dev files included and no references to missing files. Optionally validate `vercel.json` schema shape.
- README deploy table remains accurate.

## 4. Verification
- All JS `node --check`; CSS braces balanced; every local ref resolves (including new deploy files & tutorial assets).
- Playground: live Judge0 tests for all 4 languages with single input, multiple sequential inputs, Python range-loop inputs, C++ `cin >> a >> b` chain, read-all stdin example; tutorial button visible at 1440 & 390, modal opens/closes/focus-trap/Esc/backdrop, "Load demo example" works; recovery button on insufficient input (e.g. Python loop missing input → add extra value → Accepted); footer note `© 2026 · PREPARED BY JIRO` on all 3 pages, zero "Developed by" text anywhere in HTML/JS/CSS.
- Whole-site QA harness 47+ tests updated & green; mobile 390/360 no overflow & tappable controls; no console errors; deployment folder check passes.

## 6. Wave-5B notes (documentation only)

Recorded at the end of wave 5B; where earlier wording conflicts with these notes, these win. No runtime contract changes beyond §§1–3.

- **Footer shipped:** all three pages (`index.html`, `modules.html`, `programming.html`) show only `© 2026 · Prepared by Jiro` via `.footer-note`; Modules and Programming wrap it in `<footer class="credit-footer">`; no `p.credit` / "Developed by" wording remains in HTML/CSS/JS and the `.credit` rules were removed from `css/base.css`. `404.html` uses the same footer note. This supersedes wave-3 §1 item 6 and wave-4 §5 "Credit".
- **Deploy files shipped at repo root:** `robots.txt` (allow all; no `Sitemap:` line until a canonical domain exists), `.nojekyll` (empty), `404.html` (root-absolute `/favicon.svg`, `/css/tokens.css`, `/css/base.css`, `noindex`, inline layout CSS, links to the three pages, footer note, no external services), `vercel.json` and `_headers` (unchanged cache + security headers), and `.vercelignore` (now also lists `UX_SPEC_V5.md`). Free-only hosting is unchanged: Vercel Hobby / Netlify / Cloudflare Pages / GitHub Pages, no keys, only free Judge0 CE at runtime on Programming. Other hosts publish the whole folder unless docs/dev files are excluded (see README deploy notes).
- **Docs set:** `README.md`, `UX_SPEC.md`, `UX_SPEC_V2.md`, `UX_SPEC_V3.md`, `UX_SPEC_V4.md`, `UX_SPEC_V5.md` (this file), and `QOL_IDEAS.md` (proposals only + new "F. Wave 5B additions" section; its "What already exists" table now records the CLI input mimic, Input tutorial, footer note, and deploy files). All are development docs excluded from Vercel deploys via `.vercelignore`.
- **QA reporting:** wave-5B QA harness / check docs are temporary and read-only against the project. README describes the check areas and points to §4, but intentionally does not publish pass counts or test totals; verify against the current working tree rather than treating this spec as a test report.
- **Still true from wave 4:** `prelim.labTemplates` is gone; templates live only on the appended `Templates` lab lesson's `templates` array; console input happens while the program runs on the console prompt line — now in the CLI-style terminal form described in §1 (`.term.term-wait`, `#consolePromptLabel`, `.term-line-done`, `.term.term-done` transcript, `.term-more` / `#extraInputBtn` recovery).

### 6.1 Post-review accessibility refinements applied by lead (wave 5B final)

- **Prompt accessibility:** #consoleInput gets ria-labelledby="consoleInputLabel consolePromptLabel" while waiting; persistent sr-only #consoleLive (ole=status aria-live=polite aria-atomic=true) announces only the current prompt ("Prompt n of N: ..."). .term.term-wait no longer carries ole=status/ria-live (the transcript is not re-announced).
- **Focus management:** runs started from the prompt input or the Run button move focus to #output for the in-flight state and result; if focus somehow falls to <body>, it is restored to #output when the run ends. Escape on the waiting console input moves focus to Clear output without cancelling the wait (answers kept; Clear output is the explicit cancel).
- **Tutorial modal:** content is wrapped in .tut-body which is the only scrolling area (.tut-modal is fixed-height flex with overflow:hidden), so the 44x44 close button stays pinned while scrolling on mobile. Opening the modal applies inert + ria-hidden="true" to every other body child (including the nav and footer) and restores them on close. .tutorial-link carries ria-haspopup="dialog" and ria-controls="inputTutorial".
- **Visual contrast / readability:** the active/focused prompt top rule uses --accent-text (not --accent) for >= 3:1 in light mode; the disabled Run "Waiting for input..." label uses 0.72 opacity; long prompt labels wrap instead of ellipsizing; dead pg-blink sign animation was removed.
- **Site-wide name/contrast:** the .brand link's ria-label is now "Modules / Lessons — home" on all four pages (matches visible text; fixes WCAG 2.5.3 axe finding).
- **Cache busting:** CSS/JS references in all four HTML pages carry ?v=5b (bump when assets change) to prevent a new HTML page from pairing with hour-old cached JS/CSS after deploy.
- **C++ getline decision:** one prompt **per getline call** (two calls = two lines = two prompts); §1.2 clarified accordingly.