# Wave 4 Addendum (lead-authored) — Interactive input during run + Templates lab lesson

Read `UX_SPEC.md`, `UX_SPEC_V2.md`, `UX_SPEC_V3.md` for base architecture. Where they conflict, **this file wins** (notably: console input is no longer pre-queued before Run; templates are no longer at term level or rendered in every lab).

## 1. Programming playground: interactive input WHILE the program runs

Goal: When the learner's code contains input syntax (e.g. `input()`, `stdin.readLineSync()`, `Scanner.nextX()`, `cin >>` / `getline(cin, …)`, `sys.stdin…`), pressing **Run** must not submit immediately with empty stdin. Instead the console behaves like the running program is **waiting for input**: it asks for the value(s) on the console prompt line (inside the console), the learner types each value and presses Enter, and the program automatically continues to execute on Judge0 CE with those values as stdin, then shows the result. Code without input syntax still runs immediately (stdin empty).

### 1.1 Detection (heuristics per language; source is `state.lang`)

Before running, analyze the editor source and return ordered prompt labels. Strip comments first (Python `#…`; Dart/Java/C++ `//…` and `/* … */`). If no input construct is found → return `[]`.

- **Python (`python`)**: each `input(` call → label = first string literal inside the call (`input("Enter age: ")` → `Enter age:`; none → `Input`). If no `input(` but `sys.stdin` read pattern exists (`sys.stdin.read`, `.readline`, `.readlines`, `for … in sys.stdin`) → one generic `Input` prompt.
- **Dart (`mobile` key is `dart`)**: each `stdin.readLineSync(` / `stdin.read` style read → label = nearest preceding `stdout.write('…')`/`stdout.writeln('…')` literal within ~200 chars, else nearest preceding `print('…')` literal if simple, else `Input`. Other `stdin.` read methods → generic `Input` prompts.
- **Java (`java`)**: each `.nextLine(`, `.nextInt(`, `.nextDouble(`, `.nextFloat(`, `.nextLong(`, `.nextBoolean(`, `.next(` or `.readLine(` call → label = nearest preceding `System.out.print("…")`/`System.out.println("…")` string literal within ~250 chars, else `Input`. (`hasNext…` calls do not count.)
- **C++ (`cpp`)**: each `getline(cin, …` / `std::getline(cin, …` occurrence and each `cin >>` chain / `std::cin >>` chain (count once per chain, not per `>>`) and `scanf(` → label = nearest preceding `cout << "…"` string literal within ~250 chars, else `Input`. If only a bare `cin`/`scanf` reference is detected with no countable operator, fall back to one generic `Input` prompt.

If detection finds at least one input construct but no countable call, return one generic `["Input"]`. Never throw on odd source. Expected for our content: every "Read Input" / "If / Else" template asks one prompt with its literal label; the "Sum with input" examples ask one prompt (`Input`) because they read all stdin at once (`sys.stdin.read`, one `readLineSync`, one `nextInt` in a while-hasNextInt loop, one `cin >>` in a while loop).

### 1.2 Run flow + console UI

State: keep `state.running` for the actual Judge0 request; add `inputWait = null` for the waiting phase (`{ cfg, lang, source, prompts: [{label}], answers: [], index, hint }`).

1. `runCode()` guard: return if `state.running || inputWait`. Validate code non-empty as today. Compute `prompts = detectInputPrompts(state.lang, source)`. If `prompts.length === 0` → existing execution path with `stdin = ''`. Otherwise `startInputWait(...)`.
2. **Waiting phase** (`startInputWait`):
   - `state.running` stays false, `inputWait` active.
   - Run button disabled, label `Waiting for input…`; status `Running…` (`data-state="running"`); consoleMeta `{Language} · waiting for input`.
   - Console prompt line (already inside `#output`: `#consolePrompt`, `#consoleInput`) becomes **enabled + focused**, with class `is-active` on `#consolePrompt`; placeholder e.g. `Type value and press Enter`.
   - `#consoleLog` is cleared and renders:
     ```html
     <div class="console-running console-input-wait" role="status" aria-live="polite">
       <p class="console-running-title">Running your {Name} program…</p>
       <p class="console-running-text">Waiting for input — type the value on the console line below and press Enter.</p>
       <div class="console-asks">
         <!-- answered values are appended here as existing .console-echo rows -->
         <div class="console-ask">
           <span class="ask-step">1 of 2</span>
           <span class="ask-label">Enter your name:</span>
         </div>
       </div>
       <p class="console-ask-hint">Suggested input: 4 8 15 16 23 42</p>   <!-- optional, see hint below -->
     </div>
     ```
     `.ask-label` escapes the detected prompt label; `.ask-step` is `i+1 of total`. Optional `.console-ask-hint` appears when an example with `stdin` was loaded and answers.length === 0 (suggested input for examples like "Sum with input").
   - Learner presses **Enter** in `#consoleInput` (or form submit): if value is empty/whitespace only → ignore (keep waiting). Otherwise push the raw value into `answers`; clear field; append a `.console-echo` (`>` sign + value) inside `.console-asks` (before the current ask or at the end when finishing). If more prompts remain: advance index and update `.ask-step`/`.ask-label`. When the last answer is collected: `finishInputWait()` → hide/disable prompt (`is-active` removed, disabled, idle placeholder), `inputWait = null`, then call the Judge0 execution helper with `stdin = answers.join('\n')` (run button label `Running…`, normal running box, result rendering unchanged).
   - **Backspace in empty prompt while waiting**: if `answers.length > 0`, pop last answer, remove last `.console-echo`, step index back, refresh ask UI (optional nicety; keep if straightforward).
   - **Cancel**: `Clear output` while waiting cancels the waiting phase (re-enable Run with `▶ Run code`, disable prompt, reset display/status Idle). Switching language / clicking an example while waiting also cancels the wait and resets cleanly. Clicking Run or switching examples while the actual network request is in flight remains ignored (existing behavior).
   - Prompt disabled at idle and during the network request; placeholder idle text e.g. `Run a program that accepts input — you type values here while it runs`.
   - Loading an example with `stdin` no longer pre-fills/echoes stdin; store it as `suggestedInput` (for `.console-ask-hint`), cleared when the user edits code, resets, or switches language.
3. **Execution helper** (`executeRun(cfg, source, stdin)`): reuse the existing Judge0 fetch/result/error logic; disable prompt + Run during request; in `finally` re-enable Run label and leave prompt disabled/idle. No auto-run recursion.
4. Keep console prompt contained in `#output` (existing HTML: `#consoleLog` + `#consolePrompt` form inside `#output.console`). Do not add any other input section.
5. Keep everything else: language tabs, examples, persistence (`ml-playground-v1`), Tab/Ctrl+Enter in editor, Judge0 ids 90/92/62/54, errors, dark mode, credit footer.

### 1.3 CSS contract (`css/programming.css`)

Style the waiting UI + prompt states (keep existing console styles, flat Swiss tokens, no gradients):
- `.console-input-wait` (spacing), `.console-asks` (flex column gap ~6–8px, margin-top), `.console-ask` (flex row wrap, baseline, gap, subtle top rule/accent left bar, padding, mono or mono label, font ~13px, `overflow-wrap:anywhere`), `.ask-step` (small uppercase tracked muted/coral), `.ask-label` (ink, mono, slightly bolder/wrap), `.console-echo` inside `.console-asks` (margin-top 0), `.console-ask-hint` (small muted, maybe accent marker/italicized? keep subtle, margin-top 8px).
- `.console-prompt.is-active` — visibly active: accent top rule (`box-shadow: inset 0 2px 0 var(--accent)` or border), slightly stronger background; `.console-prompt-sign` maybe accent already; optional subtle cue, no distracting animation. Existing focus-within style can be adjusted so `.is-active` + focus works nicely.
- `.console-prompt-field:disabled` — muted but readable; placeholder styled muted; cursor default; no hover/focus accent on disabled.
- `.console-prompt:not(.is-active)` — visually calm/idle (still part of the console).
- Mobile ≤640: `.console-ask`/`.ask-step` wrap nicely; paddings compact; `.console-asks` readable.

## 2. Code templates become their own Laboratory Lesson

Each programming subject's copy-paste templates move from `prelim.labTemplates` into a **separate 5th entry appended to `prelim.labLessons`** (keep the first four entries/order unchanged so lab step progress indices do not shift).

### 2.1 Data (`js/data/subjects/{mobile,python,java,cpp}.js`)

- Remove `prelim.labTemplates`.
- Append to `prelim.labLessons` (after the 2 Laboratory lessons):
  ```js
  {
    kind: "Templates",
    title: "Dart Code Templates",            // Python Code Templates / Java Code Templates / C++ Code Templates
    mins: 5,
    objective: "Copy-paste ready starters — from Hello, World! up to loops — for your labs and the Programming playground.",
    materials: ["Code editor or IDE", "Programming playground on this site"],
    steps: [],                               // no checkboxes
    safety: "Tip: paste a template, tweak it, and run it to see the result.",   // Java may mention NetBeans, C++ Code::Blocks
    templates: [ ...the exact same 6 template objects: Hello, World!, Variables & Output, Read Input, If / Else, For Loop, While Loop... ]
  }
  ```
- Keep quiz/flashcards/lessons/topics/visuals/formats/other terms unchanged; valid ES module files.

### 2.2 Modules app (`js/modules.js`, `css/modules.css`)

- Templates render **only** when the active Laboratory Lesson itself has `templates` (the Templates lesson). Remove the term-level `labTemplates` usage; other labs (Installation/Laboratory) show no Code templates section.
- `renderLabs` for the Templates lesson:
  - show intro/objective/materials; skip the "Steps to follow" section entirely (no `.lab-steps`, no "No steps" placeholder, no `.lab-complete`);
  - render the existing `.lab-templates` section (head "Code templates", intro, `.template-grid` cards with Copy code buttons + selection fallback) using the selected lesson's `templates`;
  - footer note: for step-less template lessons show e.g. `6 templates ready to copy.`; for step labs keep `x of y steps complete.`; prev/next buttons unchanged.
- Lab progress/path: only step-bearing lab lessons count as completable labs.
  - `computeTermStats`: `checkableLabs = labs.filter(lab => labStepsOf(lab).length > 0)`; `completedLabs` counts completed checkable labs; `labAllDone` when all checkable labs are complete. Path meta `"{completedLabs} of {checkableLabs.length} labs complete"` (Templates lesson excluded from this denominator). Keep the lab lesson stat pill count (all labLessons, including Templates, is fine).
  - `defaultLabIndex`: skip step-less labs when choosing the first incomplete lab.
  - Lab tab nav: Templates tab shows kind `Templates` + title; no completion check needed (`.done` stays false).
- Search: when searching lab lessons, include each lab's own `templates` (title/caption/code) in that lab's haystack; remove term-level templates haystack. Clicking the Templates result should open that lab lesson index. Existing deep link `selectSubject(..., 'lab', labIndex)` already does this.
- CSS: no major new classes required; ensure `.lab-templates` spacing still looks right when it is the only section in the Templates lab reader; tweak `.lt-kind`/`.lab-nav` only if the new "Templates" label needs it. Do not break visuals/topics/labs styling.

## 3. File ownership (wave 4)

- Agent 1: `js/programming.js`, `programming.html`
- Agent 2: `css/programming.css`
- Agent 3: `js/data/subjects/mobile.js`, `js/data/subjects/python.js`
- Agent 4: `js/data/subjects/java.js`, `js/data/subjects/cpp.js`
- Agent 5: `js/modules.js`, `css/modules.css`
- Lead: README, final QA/verification.

## 4. Verification expectations

- Agent 1: `node --check`; live checks for all 4 languages with input code (e.g. example "Sum with input": Run → wait prompt → type `4 8 15 16 23 42` + Enter → accepted `Count: 6 / Sum: 108`; templates "Read Input": Run → prompt label like `Enter your name:` → type `Jiro` → output greets Jiro; no-input program runs immediately). Check cancel via Clear output / language switch, empty Enter ignored, prompt disabled outside waiting.
- Agent 2: CSS braces balanced, new classes styled, mobile rules, no gradients/raw hex except `#F4EDE0` on fills.
- Agents 3/4: data imports; 5 labLessons in order `[Installation, Installation, Laboratory, Laboratory, Templates]`; last has 6 templates with titles `[Hello, World!, Variables & Output, Read Input, If / Else, For Loop, While Loop]`; no `prelim.labTemplates`; all other fields intact; `node --check`.
- Agent 5: `node --check`; static audit of template rendering only for templates lab, checkable lab counts, search haystack; browser smoke if feasible.
- No `console.log`/debug, no leftover stdin pre-queue code, no external dependencies.

## 5. Wave-5 doc notes (documentation only)

Read alongside the earlier addenda. This section records current site facts and doc locations; where earlier wave wording conflicts with these notes, these notes win. It defines no runtime/API changes.

- **Credit:** the landing page (`index.html`) footer no longer renders `p.credit` ("Developed by Jiro Santillan"); only `.footer-note` (`© 2026 · Prepared by Jiro`) remains there. This supersedes `UX_SPEC_V3.md` §1 item 6 for the landing page only. `modules.html` and `programming.html` keep `<footer class="credit-footer"><p class="credit">Developed by <span>Jiro Santillan</span></p></footer>` after `</main>`; `.credit` / `.credit-footer` styles stay in `css/base.css`.
- **HCI content:** HCI (IT 210) lesson topics contain no code blocks (`<pre>` / `topic.code`); they use prose + interactive visuals only. Programming subjects and Platform Technologies keep their code blocks where relevant.
- **Docs set:** `README.md` (project overview + deploy notes), `UX_SPEC.md`, `UX_SPEC_V2.md`, `UX_SPEC_V3.md`, `UX_SPEC_V4.md` (this file), and `QOL_IDEAS.md` (prioritized future QOL/feature ideas — proposals only, **not implemented**). All are development docs: `.vercelignore` excludes `serve.mjs`, `README.md`, `UX_SPEC*.md`, and `QOL_IDEAS.md` from Vercel deploys. Netlify Drop, Cloudflare Pages directory upload and GitHub Pages publish the folder as-is unless docs are removed or separated before deploying.
- **Wave-5 QA docs:** any wave-5 QA reports/checklists produced during QA are development-only documentation. Keep them outside the published folder or list them in `.vercelignore` (they are not runtime assets).
- **Still true from wave 4:** `prelim.labTemplates` is gone; templates live only on the appended `Templates` lab lesson's `templates` array; console input happens while the program runs on the console prompt line.
