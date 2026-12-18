# Learning UX Redesign — Shared Spec (lead-authored)

Project: static, multi-page learning site at `C:\Users\jacqu\OneDrive\Documents\Default Project`
Stack: plain HTML + CSS + vanilla JS (ES modules). No frameworks, no build step, no dependencies. Design: Swiss/minimal, palette `#14213D` ink, `#F4EDE0` paper, `#FF6B5B` accent; flat (no gradients); light/dark via `[data-theme]` on `<html>`.

## 1. Goal

Make the site feel like a real, guided learning website that users actually learn from:

1. Users always know where they are, what is next, and how far along they are.
2. Lessons are read one at a time in a focused reader (objectives → content → code → key takeaways → quick check → mark complete & continue).
3. Every term offers a **learning path**: Lessons → Flashcards → Quiz → Lab (if present), with progress persisted in `localStorage`.
4. Flashcards use active recall + self-assessment ("Needs review" / "Got it").
5. Quiz gives instant feedback + explanations + end-of-quiz review, records the best score.
6. Lab is a checkable step-by-step activity.
7. Search still finds subjects / terms / lessons / flashcards / quiz items / labs.
8. Terms without material (Midterm, Prefinals, Finals) show a clean empty state.
9. The landing page shows subjects with progress and a "Continue learning" / "Start learning" CTA + a short "How it works" explanation.

## 2. Content schema (js/data/subjects/*.js)

Subject object:

```js
export const <id> = {
  id, name, track, code, desc,
  terms: {
    prelim: Term | null,
    midterm: Term | null,
    prefinals: Term | null,
    finals: Term | null
  }
};
```

`Term` object (only `prelim` is populated; other terms stay `null`):

```js
{
  lessons: [ Lesson, ... ],
  flashcards: [ { front, back, hint? }, ... ],
  quiz: [ { q, options: [4 strings], answer: <index 0-3>, explain }, ... ],
  lab: { title, objective, materials: [..], steps: [..], safety }   // optional
}
```

Enriched `Lesson`:

```js
{
  title,           // string
  mins,            // number
  objectives: [ "By the end of this lesson you can ...", ... ],  // 2-3 strings (new)
  body: [ "paragraph", ... ],                                    // 3-5 short paragraphs
  code?: { caption, code },                                      // programming subjects
  keyPoints: [ "takeaway", ... ],                                // 3-5 strings (new)
  check?: { question, options: [4 strings], answer: <index>, explain }  // 1 quick-check question (new)
}
```

Rules: keep existing source coverage, keep languages (Dart, Python, Java, C++, HCI theory, OS theory). Correctness matters. No fabricated course policies. `answer` is always a 0-based index into `options`. Valid JS, double-quoted strings or safe template strings, trailing commas optional. Keep files compact and readable.

Subjects and files (ids): `mobile`, `python`, `java`, `cpp`, `hci`, `platform` in `js/data/subjects/<id>.js`. `js/data/subjects.js` aggregates them and exports `TERMS`, `SUBJECTS` (do not change these names).

## 3. Progress store — `js/progress.js`

`localStorage` key: `ml-progress-v1`. Structure:
`{ subjects: { [subjectId]: { [termKey]: { lessons: [indices], flashKnown: [indices], quizBest: 0, quizAttempts: 0, quizTotal: 0, labSteps: [indices], last: <epoch ms>, lastView: "lessons" } } } }`
All reads/writes must survive missing/corrupt storage and blocked localStorage (try/catch).

Required exports (exact names):

```js
getTermProgress(subjectId, termKey)
// -> { lessons, flashKnown, quizBest, quizAttempts, quizTotal, labSteps, last, lastView } (arrays sorted, defaults for missing)

setLessonDone(subjectId, termKey, index, done)        // add/remove index
setFlashKnown(subjectId, termKey, index, known)        // add/remove index
recordQuizResult(subjectId, termKey, score, total)     // attempts++, best = max(best, score), quizTotal = total
setLabStepDone(subjectId, termKey, index, done)        // add/remove index
resetTermProgress(subjectId, termKey)                  // clears that term's entry
touchActivity(subjectId, termKey, view)                // last = Date.now(), lastView = view
getSubjectSummary(subject)                             // pure computation from subject.terms + stored progress
// -> { started, overallPct, terms: { [termKey]: { available, pct, done } }, bestTerm }
getContinueTarget()                                    // -> { subjectId, term, view } | null (entry with highest last > 0)
clearAllProgress()                                     // optional helper, wipes key
```

Computation:
- For an available term: `total = lessons.length + flashcards.length + 1 + (lab ? lab.steps.length : 0)`.
- `done = count(completed lesson indices < lessons.length) + count(flashKnown indices < flashcards.length) + (quizAttempts > 0 ? 1 : 0) + count(labSteps indices < lab.steps.length)`.
- `pct = total ? Math.round(done / total * 100) : 0`; `term.done = pct >= 100`; blank term → `{ available: false, pct: 0, done: false }`.
- `started`: any stored entry for the subject has `last > 0` or any progress.
- `overallPct`: rounded average of pct over available terms (0 when none). `bestTerm`: available term key with highest pct (null if none).
- `getContinueTarget`: latest stored `{subjectId, term, view}` by `last` (only entries with last > 0); `view` defaults to `lastView || "lessons"`.

Every progress-changing function should also update `last` (Date.now()) so the landing "Continue" link points to the most recently used subject/term. `touchActivity` is called whenever the modules app opens/switches subject, term, or view.

## 4. Modules page — `modules.html` + `js/modules.js` + `css/modules.css`

### 4.1 Static shell (`modules.html`)
- Keep shared nav (brand, `.nav-links` with Home → `index.html`, Modules → `modules.html` active, `#themeToggle`, `#hamburger`, `#navLinks`), animated background, CSS links `tokens.css`, `base.css`, `modules.css`, module script `js/modules.js`.
- Compact header `.app-head`:
  - left `.app-head-copy`: `.kicker` "Course library", `<h1 class="app-title">Modules.</h1>`, `<p class="app-sub">Pick a subject, follow the learning path, and track your progress.</p>`
  - right: search form `#searchForm.search-form` (`role="search"`) with `<label class="search-label" for="searchInput">Search subjects, terms, lessons &amp; more</label>`, `.search-row` containing `<input type="search" id="searchInput" ...>` and `<button class="btn btn-primary" id="searchBtn" type="submit">Search</button>`; below it `.app-hint` with `<span id="subjectCount">0</span> subjects · progress is saved in this browser.`
- Workspace: `.workspace` → `aside.subjects-pane` (label + `ul#subjectList.subject-list`) + `div#detailPane.detail-pane`.
- URL params: on init read `new URLSearchParams(location.search)`; `?subject=<id>&term=<key>` opens that subject/term if valid (else first available term). `view` param optional (lessons|flashcards|quiz|lab) if valid.

### 4.2 Subject list
- Each item: `<button class="subject-item [active]" type="button">` with `.subject-name` (name + optional `<span class="lab-badge">` when prelim exists, e.g. "Prelim"), `.subject-cat` (`track · code`), and a mini progress indicator: `<span class="subject-pct">45%</span>` (subject overall % from `getSubjectSummary`) + optional `.subject-bar` using `.bar` markup. Active = current subject and not in search mode.

### 4.3 Dynamic DOM contract rendered into `#detailPane`
CSS agent: style all classes listed below. JS agent: use these exact class names/ids/structure.

**Subject header**
```html
<div class="subject-head">
  <p class="kicker">Dart / Flutter · IT 309</p>
  <h2>Mobile Application Development</h2>
  <p class="desc">...</p>
  <div class="term-tabs" role="tablist" aria-label="Term">
    <button class="term-tab active" data-term="prelim" role="tab" aria-selected="true">
      <span class="term-dot has" aria-hidden="true"></span>Prelim
    </button>
    <!-- .term-dot.has = term has content; no .has = blank -->
  </div>
</div>
```

**Term with content** (`<div class="term-panel">`):
```html
<div class="term-progress">
  <div class="term-progress-top"><span class="kicker">Prelim progress</span><strong>45%</strong></div>
  <div class="bar"><i style="width:45%"></i></div>
</div>
<ol class="path" aria-label="Learning path">
  <li><button class="path-step active done" data-view="lessons" type="button">
    <span class="path-num">01</span>
    <span class="path-info"><span class="path-title">Lessons</span><span class="path-meta">2 of 4 complete</span></span>
    <span class="path-state" aria-hidden="true">✓</span>
  </button></li>
  <!-- Flashcards: "known x of y"; Quiz: "Best score x/y" or "Not attempted"; Lab: "x of y steps" -->
</ol>
<div class="view-body" id="viewBody"><!-- one of the views below --></div>
```
`.path-step`: `.active` = current view; `.done` = that step fully completed (all lessons done / all cards known / quiz attempted / all lab steps done).

**Blank term** (`<div class="term-empty">`): `.big` "No material yet.", `<p>{TermLabel} for {subject name} has not been added yet.</p>`, optional `<button class="btn btn-ghost btn-small" id="goTerm" data-term="prelim">Open Prelim →</button>` when another term has content.

**Search results** (`<div class="search-results">`):
- `.search-results-head`: `.kicker` "Search", `<h2>Results for “query”</h2>`, `.search-results-meta` with `<span>N matches</span>` + `<button class="link-btn" id="clearSearch">Clear search</button>`.
- `ul.search-list > li > button.search-result[data-i]` with `.sr-kicker` ("SUBJECT · TERM · TYPE"), `.sr-title`, `.sr-snippet`.
- No matches: `.search-empty` with `.big` "Nothing found." + hint paragraph.
- Fields searched (case-insensitive): subject name/track/code/desc; term labels (add a "Term" result when the term matches and nothing else did); lesson title/body/objectives/keyPoints/code/check; flashcard front/back/hint; quiz q/options/explain; lab title/objective/materials/steps.
- Clicking a result opens that subject + term + view; lesson results also select & auto-scroll to that lesson in the lessons view. Clear search returns to the previous subject/empty state.
- Limit results to 60.

**Empty (no subject) state** (`<div class="detail-empty">`): `.big` "Select a subject to begin." + short paragraph.

**Lessons view** (`<div class="lessons-view">`) — focused reader, one lesson at a time:
```html
<ol class="lesson-nav" aria-label="Lessons">
  <li><button class="lesson-tab active" data-i="1" type="button">
    <span class="lt-num">02</span><span class="lt-title">Dart Programming Fundamentals</span><span class="lt-mark" aria-hidden="true">✓</span>
  </button></li>
</ol>
<article class="lesson-reader">
  <p class="reader-kicker">Lesson 2 of 4 · 12 min</p>
  <h3 class="reader-title">Dart Programming Fundamentals</h3>
  <div class="reader-objectives"><h4>Objectives</h4><ul><li>...</li></ul></div>
  <div class="reader-content"><p>...</p> ...optional .code-block...</div>
  <div class="keypoints"><h4>Key takeaways</h4><ul><li>...</li></ul></div>
  <div class="inline-check">
    <h4>Quick check</h4>
    <p class="check-q">...</p>
    <div class="check-opts"><button class="check-opt" data-i="0" type="button">...</button>...</div>
    <div class="check-feedback" hidden></div>
  </div>
  <div class="reader-actions">
    <button class="btn btn-ghost btn-small" id="lessonPrev" type="button">← Previous</button>
    <button class="btn btn-primary" id="lessonPrimary" type="button">Mark complete &amp; continue</button>
  </div>
</article>
```
- `.lesson-tab.active` = current lesson; `.lesson-tab.done` = completed (show `.lt-mark` "✓"); active+done both possible.
- Quick check: click option → lock options, add `.correct` to correct option and `.wrong` to a wrong picked option, show `.check-feedback` text with explanation (`.ok`/`.no` modifier optional). Not stored in progress. When switching lessons, check resets.
- `#lessonPrimary`: if current lesson not done → label "Mark complete & continue" and on click `setLessonDone(..., true)` + go to next lesson (or if last lesson: go to flashcards view and `touchActivity`); if done and a next lesson exists → "Next lesson →" (just navigate); if done and last lesson → "Start flashcards →" (go to flashcards).
- `#lessonPrev` disabled on first lesson; navigates to previous lesson.
- Selected lesson index persists in module state while staying in the same subject/term (resets on subject/term change; search/URL may set it). Default first not-done lesson (or 0).
- Optional code tutorial uses `.code-block` with `.code-cap` and `<pre><code>`.

**Flashcards view** (`<div class="flash-wrap">`):
- Top `.flash-progress`: `<span class="lbl">Known 2 of 5</span><div class="bar"><i style="width:40%"></i></div>`.
- `.flash-status` with `.pos` ("Card 2 of 5") + `#flashReset.reset` ("Reset deck" — clears flashKnown for this term).
- `.flashcard[.flipped]#flashcard` (same inner structure as current: `.flashcard-inner` → `.card-face.card-front` / `.card-face.card-back`, `.face-label`, `.face-text`; optional `.face-hint` on front showing `hint`).
- `.flash-hint` text: "Click the card to reveal the answer, then rate yourself."
- `#flashAssess.flash-assess` — hidden until the card is flipped (`hidden` attribute removed when flipped; CSS `[hidden]{display:none}`). Buttons `#flashReview.btn.btn-ghost.btn-small` "Needs review" and `#flashKnown.btn.btn-accent.btn-small` "Got it".
  - `#flashKnown` → `setFlashKnown(i, true)`, advance to next not-known card if any (else stay / render), reset flip.
  - `#flashReview` → `setFlashKnown(i, false)`, advance to next card (wrap), reset flip.
  - When all cards are known: show `.deck-complete` instead of the card area: `.kicker` "Flashcards", `<h3>Deck complete.</h3>`, paragraph, `.flow-footer` with `#flashRestart.btn.btn-ghost` "Review again" (resets known + local state) and `#toQuiz.btn.btn-accent` "Continue to quiz →".
- `.flash-nav` with `#flashPrev`, `#flashFlip` ("Flip card"), `#flashNext` (disabled at edges).
- Bottom `.flow-footer` with note "Mark cards you know to finish the deck." + `#toQuiz.btn.btn-accent` "Continue to quiz →" (always available; no hard gating).

**Quiz view** — reuse existing classes `.quiz-wrap`, `.quiz-status` (`.pos` question x of y + score), `.quiz-score-track`/`.quiz-score-fill`, `.quiz-q`, `.quiz-opts`, `.quiz-opt[data-i]` (+ `.opt-letter`), `.quiz-opt.correct/.wrong`, `.quiz-feedback` (`.fb-verdict.ok/.no`, `<p>`), `.flow-footer` with `#quizNext`. Typing/tapping an option answers immediately; Next advances.
- End: `.quiz-result` with `.kicker`, `.score-num` (`x<span class="of"> / y</span>`), `.msg`, and `.quiz-review` listing every question with `.qr-item[.ok/.no]`: question (`.qr-q`), your answer / correct answer lines (`.qr-line`), and explanation (`.qr-explain`).
- On reaching the end: call `recordQuizResult(subjectId, termKey, quizScore, total)`. Best score shown on path step.
- Result buttons: `#quizRetry.btn.btn-accent` "Retry quiz" (resets local quiz state), `#toLab.btn.btn-primary` "Next: Lab →" when lab exists, `#quizBackLessons.btn.btn-ghost` "Back to lessons".
- If lab exists, finishing quiz can gently point to lab; no hard gate.

**Lab view** (`<div class="lab-wrap">`) — reuse `.lab-intro` (`.kicker`, `<h3>`, `.objective`), `.lab-section`/`.lab-h`/`.materials`, `.lab-steps` checkboxes, `.lab-safety`, `.flow-footer`.
- Steps persisted via `setLabStepDone`. When all steps checked show `.lab-complete` box ("Lab complete." + text) before the footer.
- Footer: note "x of y steps complete." + `#labBack.btn.btn-ghost` "← Back to lessons".

**General behavior**
- `touchActivity(subjectId, termKey, view)` on every subject/term/view change and on lesson switch.
- Term change resets local flash/quiz/lesson evaluator state and selects first not-done lesson.
- `renderDetail()` re-renders completely; attach listeners after each render.
- Keep keyboard accessibility (buttons are real buttons; flashcard Enter/Space flips; Escape/anything not needed).
- All user/content strings inserted via `escapeHtml` (code/quiz/lab objectives etc.).
- No console errors. Keep search results and URL param support working.

### 4.4 CSS (`css/modules.css`)
Style everything in 4.3 using tokens from `tokens.css` (`--paper`, `--paper-soft`, `--ink`, `--ink-muted`, `--ink-faint`, `--line`, `--line-strong`, `--accent`, `--accent-soft`, `--nav-h`, `--ease`). Shared primitives in `base.css`: `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-accent`, `.btn-small`, `.btn:disabled`, `.icon-btn`, `.kicker`, `.nav`, `.nav-links`, `.bar` will be added in base.css by lead: `.bar { height:4px; background: var(--line); } .bar > i { display:block; height:100%; background: var(--accent); transition: width .4s var(--ease); }`.
- Responsive ≤980px (single column workspace) and ≤640px (compact paddings, lesson-nav stacked as horizontal scrolling or simple list above reader).
- Keep `.nav-back` removed; use shared nav styles.
- Lesson reader width should be readable (max-width ~720px); lesson nav sticky-ish on desktop grid (`grid-template-columns: 220px minmax(0,1fr)`).

## 5. Landing page — `index.html`, `js/home.js`, `css/home.css`

- Keep shared nav + animated background + footer + theme toggle + mobile nav.
- Hero: kicker, big headline, short lead, primary CTA: "Continue learning" (if `getContinueTarget()` returns a target, link to `modules.html?subject=<id>&term=<term>` and maybe show small text "Prelim · Subject") else "Start learning" → `modules.html`; secondary link "Browse subjects" → `#subjects`.
- `.how` strip: 3-4 steps (e.g., 01 Learn lessons, 02 Review flashcards, 03 Check with quiz, 04 Apply in lab) concise one-liners.
- `.subjects` section (`id="subjects"`): grid of 6 cards from `SUBJECTS`, each with name, `track · code`, short desc, progress (using `getSubjectSummary`): `.bar` + "{overallPct}% complete" or "Not started" (show available term count / "Prelim available"). Each card is a link to `modules.html?subject=<id>`.
- Keep it concise (no giant walls of text).

## 6. Constraints for all agents

- Only edit the files you own. Do not touch other agents' files.
- Vanilla ES modules only; no new dependencies, no external fonts/CDNs, no gradients, no build step.
- Run `node --check` on every JS file you write/change (for ES modules, `node --check file.js` works if `package.json` absent? Use `node --input-type=module --check` or copy to `.mjs` in temp and `node --check`).
- Verify data: quiz `answer` indices valid; arrays non-empty; no `undefined` strings.
- Keep the Swiss visual language (uppercase tracked labels, thin borders, restrained accent, numbered items).
- Report what you changed + how you verified; mention any assumptions/open issues.
