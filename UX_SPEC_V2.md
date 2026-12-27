# Learning UX Redesign — Wave 2 Addendum (lead-authored)

Read `UX_SPEC.md` first for the base architecture (palette, files, progress API, general rules). This addendum changes / extends it. Where they conflict, **this file wins**.

## 1. Wave-2 goals

1. Subjects are labelled by delivery format: **`LEC + LAB`** for Mobile Application Development, Application Development (Python), Object-Oriented Programming (Java), Intermediate Programming (C++); **`LEC`** for Human–Computer Interaction and Platform Technologies.
2. The four programming subjects get a dedicated **Laboratory Lessons** step in the term learning path: installation tutorials + guided lab lessons (multiple per term), each with checkable steps.
3. HCI and Platform Technologies become lecture-only: **remove `lab` from their Prelim term** (no lab step, no `labLessons`).
4. Lessons are split into smaller **topics** so one screen is not overwhelming: a lesson is a sequence of topics (one topic shown at a time, stepper navigation), each topic carrying its own short body + optional code + an **interactive visualization**.
5. Each topic has an interactive visualization (7 supported types below).
6. New top-nav item **Programming** → new page `programming.html` with an in-browser compiler/playground for Dart, Python, Java, C++.
7. UI/UX polish for all additions.

## 2. Data schema changes (`js/data/subjects/<id>.js`)

Subject: keep `id, name, track, code, desc, terms`; **add `format: "LEC + LAB"` or `"LEC"`**.

Subject formats:
- `mobile`, `python`, `java`, `cpp` → `format: "LEC + LAB"`; Prelim has `lessons`, `flashcards`, `quiz`, `labLessons` (NO `lab` key).
- `hci`, `platform` → `format: "LEC"`; Prelim has `lessons`, `flashcards`, `quiz` only (NO `lab`, NO `labLessons`).

Term keys stay `prelim`, `midterm`, `prefinals`, `finals`; only `prelim` is populated, others remain `null`.

### 2.1 Lesson with topics

```js
{
  title,          // string
  mins,           // number
  objectives: [ "..." ],      // 2-3 strings (keep)
  topics: [ Topic, ... ],     // 2-4 topics (replaces lesson.body and lesson.code)
  keyPoints: [ "..." ],       // 3-5 strings (keep)
  check: { question, options: [4 strings], answer: <0-3>, explain }   // keep
}
```

`Topic`:

```js
{
  title: "Short topic title",
  body: [ "one short paragraph", "optional second paragraph" ],   // 1-2 paragraphs, 40-90 words total
  code?: { caption, code },                                        // only where it belongs to this topic (programming subjects)
  visual: { type: "...", title: "...", ...typeSpecific }
}
```

Keep the lesson's existing source coverage across topics (move existing paragraphs into appropriate topics, trimmed/split; do not drop key facts). Existing lesson titles and count stay as they are. No top-level `body`/`code` on the lesson any more.

### 2.2 Visualization schema (`Topic.visual`)

Common optional fields: `type` (required), `title` (short label, e.g. "Android vs iOS"), `hint` (one short instruction like "Click a step to inspect it"). Types:

1. **`flow`** — ordered process / timeline, clickable steps.
   `steps: [ { label, meta?: "1985", detail } ]` (3–6). `meta` optional small label (year, phase).
2. **`layers`** — stacked levels (e.g. memory hierarchy, OS layers), clickable.
   `layers: [ { label, meta?: "fastest · smallest", detail } ]` (3–6, ordered top→bottom).
3. **`cards`** — flip cards for terms/definitions.
   `cards: [ { front, back } ]` (4–6).
4. **`compare`** — two sides to compare, click to focus a side.
   `left: { title, tagline?, points: [3-4 strings] }`, `right: { title, tagline?, points: [3-4 strings] }`, optional `note`.
5. **`sort`** — classification game: classify each item into one of the categories.
   `prompt?: "Sort each item into the right bucket."`, `categories: [ "Category A", "Category B", ... ]` (2–4), `items: [ { text, category: <index into categories>, explain? } ]` (4–6).
6. **`order`** — arrange shuffled steps in the correct order.
   `prompt?: "Put the steps in order."`, `steps: [ "first", "second", ... ]` (3–5, listed in correct order).
7. **`trace`** — step through lines of code / a process; variables update per step.
   `caption?: "Trace this loop"`, `columns?: [ "i", "total" ]` (optional; else derived), `rows: [ { line: "int i = 0;", values: { i: "0" }, note?: "..." } ]` (3–5, listed in execution order). `line` is the code/action at that step, `values` is the state after that step.

Every topic needs exactly one visual, varied across the lesson (use at least 3 different types across a subject). Keep text concise so the visual fits the reader column.

### 2.3 Laboratory Lessons (`prelim.labLessons`) — programming subjects only

```js
labLessons: [
  {
    kind: "Installation" | "Laboratory",
    title, mins,
    objective,
    materials: [ "..." ],      // 3-5 items
    steps: [ "step 1", ... ],  // 5-6 concrete checkable steps
    safety: "short safety / tip note"
  },
  ...
]
```

- Provide **3–4 labLessons per programming subject**: at least 1–2 `Installation` tutorials (runtime + SDK/IDE setup, e.g. Dart SDK & VS Code / Flutter setup; Python & IDLE/VS Code; JDK & VS Code; g++/MinGW & VS Code) and 2 `Laboratory` lessons (hands-on exercises). Base them on the existing Prelim lab(s) plus standard setup steps.
- Installation tutorials must be concrete for Windows/macOS/Linux where practical (download links as plain text like python.org/downloads, commands like `dart --version`, `javac -version`, `g++ --version`), with verification steps.
- HCI and Platform Technologies: **no `lab` and no `labLessons`** in Prelim.

## 3. Progress store (`js/progress.js`)

API stays exactly as in `UX_SPEC.md` section 3. One computation change:
- Lab step total for a term = `term.labLessons ? sum(lab.steps.length for each lab in term.labLessons) : (term.lab ? term.lab.steps.length : 0)`.
- `labSteps` indices stay numbers in the flat global range `0 .. total-1` (lab 1 steps, then lab 2 steps, ...). Summary counts valid indices `< total`. Everything else unchanged.

## 4. Modules page (`modules.html`, `js/modules.js`, `css/modules.css`)

### 4.1 Static shell + nav
- `modules.html`: add **Programming** link to `.nav-links` (Home → `index.html`, Modules → `modules.html` active, Programming → `programming.html`). Everything else in the shell can stay as is.
- Sidebar subject item: `.lab-badge` shows the subject format (`s.format || 'LEC'`), i.e. "LEC + LAB" or "LEC" (instead of "Prelim").
- Subject header `.subject-stats` includes a `<span class="stat-pill">LEC + LAB</span>` or `<span class="stat-pill">LEC</span>` as the first pill, followed by lessons/flashcards/quiz/lab count pills from the active term.

### 4.2 Learning path
- `labs = Array.isArray(tdata.labLessons) ? tdata.labLessons : []`.
- Path steps: **Lessons**, **Flashcards**, **Quiz**, and (only when `labs.length > 0`) **Laboratory Lessons** (`data-view="lab"`, `.path-title` "Laboratory Lessons").
  - Lab step `.path-meta`: `"{completedLabs} of {labs.length} labs complete"`; `.done` when completedLabs === labs.length (a lab is complete when all its steps are checked).
  - HCI/Platform terms have 3 path steps (no lab view).
- Everything else about `.term-panel`, `.term-progress`, `.term-empty`, search, URL params stays.

### 4.3 Lessons view — topics stepper (replaces the flat reader body)

DOM (inside `.lessons-view`, same `.lesson-nav` as before):

```html
<article class="lesson-reader">
  <p class="reader-kicker">Lesson 2 of 4 · 12 min</p>
  <h3 class="reader-title">...</h3>
  <div class="reader-objectives"><h4>Objectives</h4><ul>...</ul></div>

  <!-- topics -->
  <div class="topic-tabs" role="tablist" aria-label="Lesson topics">
    <button class="topic-tab active" data-t="0" type="button" role="tab" aria-selected="true">
      <span class="tt-num">01</span><span class="tt-title">Topic title</span>
    </button>
    <!-- .topic-tab.done = a previous topic already viewed (optional), .active = current -->
  </div>
  <section class="topic-panel" id="topicPanel">
    <p class="topic-kicker">Topic 1 of 3</p>
    <h4 class="topic-title">...</h4>
    <div class="topic-body"><p>...</p> ...optional .code-block...</div>
    <div class="topic-visual" id="topicVisual"><!-- rendered .viz widget --></div>
    <div class="topic-nav">
      <button class="btn btn-ghost btn-small" id="topicPrev" type="button">← Previous topic</button>
      <span class="topic-count">Topic 1 of 3</span>
      <button class="btn btn-primary btn-small" id="topicNext" type="button">Next topic →</button>
    </div>
  </section>

  <div class="lesson-finish" id="lessonFinish" [hidden unless current topic is the last topic]>
    <div class="keypoints"><h4>Key takeaways</h4><ul>...</ul></div>
    <div class="inline-check">... same .check-q/.check-opts/.check-opt/.check-feedback markup as before ...</div>
    <div class="reader-actions">... #lessonPrev, #lessonPrimary as before ...</div>
  </div>
</article>
```

Behavior:
- One topic visible at a time. State: `activeLessonIndex`, `activeTopicIndex` (start 0 when opening a lesson / switching lessons). Switching topic re-renders the topic panel + visual (or updates DOM); `.topic-tab.active` follows.
- `#topicPrev` disabled on first topic; `#topicNext` advances; on the last topic `#topicNext` is disabled and `.lesson-finish` becomes visible (remove `hidden`). `.lesson-finish` is hidden while on earlier topics so only the topic content + visual + nav show.
- Key takeaways, quick check, and the lesson actions (#lessonPrev / #lessonPrimary with existing mark-complete/next/start-flashcards logic) live only inside `.lesson-finish`; they behave as in UX_SPEC 4.3. Quick-check state is local per lesson render (resets on lesson/topic change is fine).
- Lesson primary flow: mark complete & continue → next lesson (reset topic index 0) or flashcards on the last lesson. If already complete → next lesson / start flashcards.
- `#lessonPrev` switches to previous lesson (topic index 0). `.lesson-tab.done` and `.lt-mark` keep working.
- Search lesson results still open the right lesson (topic 0). Lesson search haystack now covers topic titles/bodies/visual text + code + objectives/keyPoints/check.

### 4.4 Interactive visualization DOM contract

Renderer wraps every visual as:

```html
<div class="viz viz-<type>" data-viz-type="<type>">
  <div class="viz-head">
    <span class="viz-tag">Visual</span>
    <span class="viz-title">{visual.title}</span>
    <span class="viz-hint">{visual.hint or default short instruction}</span>
  </div>
  <div class="viz-body"> ...type-specific markup... </div>
</div>
```

Type-specific markup (exact classes; JS attaches behavior):

- **flow**:
  ```html
  <div class="viz-steps">
    <button class="viz-step active" data-i="0" type="button"><span class="viz-step-num">01</span><span class="viz-step-label">Label</span><span class="viz-step-meta">1991</span></button> ...
  </div>
  <div class="viz-detail" aria-live="polite"><p>detail of selected step</p></div>
  ```
  Click a step → `.active` moves, `.viz-detail p` text updates. First step active initially.
- **layers**:
  ```html
  <div class="viz-layers">
    <button class="viz-layer active" data-i="0" type="button"><span class="viz-layer-label">Registers</span><span class="viz-layer-meta">fastest · smallest</span></button> ...
  </div>
  <div class="viz-detail" aria-live="polite"><p>...</p></div>
  ```
  Same click behavior as flow.
- **cards**:
  ```html
  <div class="viz-cards">
    <button class="viz-card" data-i="0" type="button"><span class="viz-card-front">front text</span><span class="viz-card-back">back text</span></button> ...
  </div>
  ```
  Click toggles `.flipped` on the card (CSS shows the back when flipped, front otherwise). Accessible label via text; keyboard works since they are buttons.
- **compare**:
  ```html
  <div class="viz-compare">
    <button class="viz-compare-side active" data-side="left" type="button"><span class="vc-title">iOS</span><span class="vc-tagline">...</span><ul class="vc-points"><li>...</li></ul></button>
    <button class="viz-compare-side" data-side="right" type="button">...</button>
  </div>
  <p class="viz-compare-note">optional</p>
  ```
  Clicking a side makes it `.active` and the other loses `.active` (both remain readable).
- **sort** (classification game):
  ```html
  <div class="viz-sort">
    <div class="viz-game-progress"><span class="vg-prompt"><strong>Current item</strong></span><span class="vg-score">1 / 5</span></div>
    <div class="viz-buckets"><button class="viz-bucket" data-cat="0" type="button">Category A</button> ...</div>
    <div class="viz-feedback" hidden></div>
    <button class="viz-game-reset btn btn-ghost btn-small" type="button" hidden>Try again</button>
  </div>
  ```
  Show items one at a time (start with first). Click a bucket: if `items[current].category === cat` → show feedback (explain or "Correct."), advance to next item; otherwise show wrong feedback and let the learner try the same item again. When all items are sorted show a success message and `.viz-game-reset` (restart game). Feedback text gets `.correct`/`.wrong` modifier.
- **order** (sequence game):
  ```html
  <div class="viz-order">
    <div class="viz-game-progress"><span class="vg-prompt">Put the steps in order.</span><span class="vg-score">0 / 4</span></div>
    <div class="viz-order-pool"><button class="viz-order-chip" data-orig="0" type="button">shuffled step</button> ...</div>
    <div class="viz-order-slots"><span class="viz-slot">1</span><span class="viz-slot">2</span> ...</div>
    <div class="viz-feedback" hidden></div>
    <button class="viz-game-reset btn btn-ghost btn-small" type="button" hidden>Try again</button>
  </div>
  ```
  Chips are shown in a deterministic shuffled order. Clicking chips must follow the correct original order: correct click fills the next `.viz-slot` (`.filled`) and disables the chip; wrong click shows "Not quite — try again from the start." and resets progress (chips re-enabled, slots cleared). When all placed: success feedback + reset button. Reset re-enables all chips/slots.
- **trace** (step through code/process):
  ```html
  <div class="viz-trace">
    <div class="viz-trace-code">
      <div class="viz-trace-line active" data-row="0">line text</div> ...
    </div>
    <div class="viz-trace-side">
      <div class="viz-trace-values"><span class="vt-var"><b>i</b> = 0</span> ...</div>
      <p class="viz-trace-note">...</p>
      <div class="viz-trace-controls">
        <button class="btn btn-ghost btn-small viz-trace-prev" type="button">← Prev</button>
        <span class="viz-trace-pos">Step 1 of 4</span>
        <button class="btn btn-primary btn-small viz-trace-next" type="button">Next →</button>
      </div>
    </div>
  </div>
  ```
  `columns` = provided `columns` or union of keys across rows' `values`. Shows current row highlighted (`.active`), values after that step, note. Prev/Next step through rows; disabled at bounds; controls update the label. If a row has no values, hide/empty `.viz-trace-values`.

All visuals must work inside the reader column (~720px) and on mobile, be keyboard accessible (use `<button>`), and reset cleanly when the topic / lesson is re-rendered.

### 4.5 Laboratory Lessons view (for LEC + LAB subjects, `data-view="lab"`)

```html
<div class="labs-view">
  <ol class="lab-nav" aria-label="Laboratory lessons">
    <li><button class="lab-tab active" data-i="0" type="button">
      <span class="lt-num">01</span>
      <span class="lt-info"><span class="lt-kind">Installation</span><span class="lt-title">Install Dart SDK &amp; VS Code</span></span>
      <span class="lt-mark" aria-hidden="true">✓</span>
    </button></li> ...
  </ol>
  <article class="lab-reader">
    <div class="lab-intro">
      <p class="kicker">Installation · 10 min</p>
      <h3>Install Dart SDK &amp; VS Code</h3>
      <p class="objective"><strong>Objective:</strong> ...</p>
    </div>
    <div class="lab-section"><div class="lab-h">Materials</div><ul class="materials"><li>...</li></ul></div>
    <div class="lab-section"><div class="lab-h">Steps to follow</div>
      <ul class="lab-steps" id="labSteps">
        <li class=""><label><input type="checkbox" data-gi="0"><span class="step-n">01</span><span class="step-text">...</span></label></li> ...
      </ul>
    </div>
    <div class="lab-safety"><strong>Tip:</strong> ...</div>
    <div class="lab-complete"><strong>Lab complete.</strong> ...</div>   <!-- only when all steps of this lab are checked -->
    <div class="flow-footer">
      <span class="note">x of y steps complete.</span>
      <div class="lab-actions">
        <button class="btn btn-ghost btn-small" id="labPrev" type="button">← Previous</button>
        <button class="btn btn-primary btn-small" id="labNext" type="button">Next lab →</button>
      </div>
    </div>
  </article>
</div>
```

Behavior:
- `activeLabIndex` state (default: first incomplete lab, else 0; preserved across re-renders in the same term, reset on subject/term change).
- `lab-tab`: `.active` for selected; `.done` when all its steps are checked (`.lt-mark` shows ✓ via CSS). `.lt-kind` shows `kind` ("Installation" or "Laboratory").
- Flat global step index for lab `k`, local step `i` = sum of `steps.length` of labs before `k` + i. Checkbox `data-gi` carries that global index; on change call `setLabStepDone(subjectId, termKey, gi, checked)` and re-render.
- `.lab-complete` rendered only when every step of the selected lab is complete; its text e.g. "Lab complete. You finished all steps for this laboratory lesson."
- `#labPrev` disabled on first lab; `#labNext` disabled (or hidden) on last lab; both switch `activeLabIndex` and re-render.
- Path step `.path-meta` counts complete labs (all steps checked); path `.done` when every lab in the term is complete.
- No `#viewBody` lab for LEC-only subjects. Old single `tdata.lab` fallback is no longer needed (all data updated), but guard against missing arrays.

### 4.6 CSS (`css/modules.css`)

Extend (do not lose existing) with styles for:
- `.topic-tabs`, `.topic-tab` (active/done, `.tt-num`, `.tt-title`), `.topic-panel`, `.topic-kicker`, `.topic-title`, `.topic-body`, `.topic-visual`, `.topic-nav`, `.topic-count`, `.lesson-finish[hidden] { display: none !important; }` (and a general `.lesson-finish` spacing).
- All `.viz` classes above (head, tag, title, hint, body, steps, layers, detail, cards flip, compare, sort buckets/feedback/reset, order chips/slots, trace layout/code lines/values/controls) with `.active`, `.flipped`, `.filled`, `.correct`, `.wrong`, `[hidden] { display:none !important; }` states. Swiss/flat, tokens only, no gradients; readable in the ~720px reader column and responsive at ≤640px.
- `.labs-view`, `.lab-nav`, `.lab-tab` (active/done, `.lt-num`, `.lt-info`, `.lt-kind`, `.lt-title`, `.lt-mark`), `.lab-reader`, `.lab-actions`, reuse existing `.lab-intro`, `.lab-section`, `.lab-h`, `.materials`, `.lab-steps`, `.lab-safety`, `.lab-complete`.
- Update `.path` to handle 3 or 4 steps gracefully (3-step path for LEC subjects); `.lab-badge` must fit "LEC + LAB".
- Sidebar / stat pill tweaks if needed.

## 5. Programming page (`programming.html`, `js/programming.js`, `css/programming.css`)

New page reached from the top nav item **Programming**.

- Shared nav: brand (index link), nav-links: Home (`index.html`), Modules (`modules.html`), Programming (`programming.html`, active), theme toggle (#themeToggle), hamburger (#hamburger) + #navLinks, animated background (`.bg-anim` shapes), CSS links: `css/tokens.css`, `css/base.css`, `css/programming.css`, script `js/programming.js`.
- Layout: header (kicker "Programming playground", h1 "Programming.", short lead); workspace with:
  - language tabs / selector: `.lang-tabs` with buttons `.lang-tab[data-lang]` for `dart` "Dart", `python` "Python", `java` "Java", `cpp` "C++" (exactly one `.active`).
  - code editor: `<textarea id="codeInput" class="code-input" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>` with a `.code-editor` wrapper (title bar showing language + file name e.g. main.dart, main.py, Main.java, main.cpp; optional line numbers via CSS counter not required).
  - examples: `.example-row` with `.example-btn` buttons per starter example for the selected language (at least 2: "Hello world" + one applied example such as input/variables/loop), plus Reset (`#resetCode`).
  - stdin: `<textarea id="stdinInput" class="stdin-input" placeholder="Optional input (stdin)"></textarea>` (collapsed/small).
  - Run button `#runBtn` ("▶ Run code"), Clear output `#clearOutput`; status text `.run-status` (Idle / Running… / Finished / Error).
  - output console `#output` (`.console`): shows stdout, stderr, compiler output, status message, execution time; empty-state hint ("Press Run to execute your code…"); distinguish errors visually (no gradients; accent for errors ok).
- Execution: **Judge0 CE** API (no key; CORS enabled, verified):
  - endpoint: `POST https://ce.judge0.com/submissions?wait=true&fields=status,stdout,stderr,compile_output,time,memory` with header `Content-Type: application/json`, body `{ language_id, source_code, stdin }`.
  - language ids: dart **90** (2.19.2), python **92** (3.11.2), java **62** (OpenJDK 13), c++ **54** (GCC 9.2).
  - Java source must define `public class Main`; C++ needs `#include` + `int main()`; Dart needs `void main()`; Python is a script. Put these hints in the page (e.g., small note under the editor per language).
  - Handle HTTP errors / status codes (401/429/etc.), network failures, and non-"Accepted" statuses with readable messages. Show `status.description` (e.g., "Accepted", "Compilation Error", "Wrong Answer"/runtime "Runtime Error (NZEC)"), stdout, stderr and compile_output.
  - Disable Run while executing; re-enable in finally. Trim output trailing newlines sensibly.
- Persistence: save each language's code in `localStorage` key `ml-playground-v1` as `{ selected: "<lang>", code: { dart, python, java, cpp } }` (try/catch safe). Save on edit and language switch; restore on load. "Reset code" restores the starter for the current language. Stdin can be session-only.
- Accessibility/interaction: language tabs are buttons with `aria-pressed`/role tab; Ctrl/Cmd+Enter in editor runs code; Tab inserts 2 spaces; wrap or horizontal scroll in editor/console; mobile responsive (stack editor/output); keep Swiss/minimal look with tokens (no gradients, no external fonts/CDNs).
- Starter code must be valid for the Judge0 runtimes (Dart 2.19: null safety okay; Python 3.11; Java: `public class Main`; C++17 via g++ 9.2).

## 6. File ownership for wave 2 (do not edit files you do not own)

- Agents 1–6: `js/data/subjects/<id>.js` (mobile, python, java, cpp, hci, platform) — one each.
- Agent 7: `modules.html`, `js/modules.js` (includes adding the Programming nav link to modules.html).
- Agent 8: `js/progress.js` (+ its own temp tests).
- Agent 9: `css/modules.css`.
- Agent 10: `programming.html`, `js/programming.js`, `css/programming.css`.
- Lead: `index.html`, `js/home.js`, `css/base.css`, `css/tokens.css`, `css/home.css`, `README.md`, final integration + browser QA.

## 7. Verification for all agents

- `node --check` JS (copy to temp `.mjs` when needed).
- No gradients, no new dependencies, no external CDNs. Content agents: validate lesson topics ≥2, every topic has body + valid visual, labLessons counts, formats, other terms null, check/quiz answer indices valid.
- Report files changed, what you verified, and any open issues.
