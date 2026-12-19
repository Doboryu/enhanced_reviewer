# QOL & Feature Ideas — Prioritized Backlog

Future quality-of-life and feature ideas for **Modules & Lessons** (landing + learning app + programming playground).
**Status: proposals only** (sections A–E plus "F. Wave 5B additions", "G. Wave 6 additions" and "H. Wave 7 additions") — ideas here are not implemented unless the "What already exists" table says so. Wave 5B shipped CLI-style console input with an Input tutorial and the deploy files (`_headers`/`vercel.json`, `robots.txt`, `.nojekyll`, `404.html`). Wave 6 shipped beginner console guidance (step indicator, helper line, suggested-input fill button, friendly error hints, 3-step empty state), the prototype popup (every visit unless **Never remind me** is checked — wave-7 amended semantics, `ml-proto-never-v1`), the login placeholder (no accounts — see [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) for the planned path), and the footer split (Home keeps `© 2026 · Prepared by Jiro`; Modules/Programming/404 show only `© 2026`). Wave 7 shipped the guided Programming page tour, the Modules mobile scroll fix, the personalized Home panel (level selector + recommendations), and `?v=7` cache-bust refs. Those shipped items are recorded in the table below; sections G–H proposals are future work. This file is development documentation and is excluded from Vercel deploys via `.vercelignore`.

---

## Ground rules (keep the site what it is)

- Plain HTML + CSS + vanilla ES modules. **No build step, no framework, no npm dependencies.**
- **Free-only, no keys, no server functions; no accounts implemented.** Wave 6 adds only a **Log in placeholder** (“coming-soon” notice beside the theme toggle) — real accounts/sync are a later roadmap phase (see [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md), Supabase-first recommendation) and must not be assumed to exist. The only external runtime call stays the free public **Judge0 CE** API on `programming.html`.
- **Privacy-friendly:** no analytics, no cookies, no third-party trackers. Everything learner-specific lives in `localStorage` (`ml-progress-v1`, `ml-playground-v1`, `theme`, plus wave-6/wave-7 `ml-proto-never-v1` — set only when **Never remind me** is checked on the prototype popup, which otherwise shows on every Programming visit — `ml-learn-level-v1` for the Home level selector, and `ml-tour-seen-v1` set on tour completion).
- Works as static files on Vercel / Netlify / Cloudflare Pages / GitHub Pages.
- Swiss-style visual language: navy `#14213D`, paper `#F4EDE0`, coral `#FF6B5B`, flat shapes, no gradients.

## What already exists (don't rebuild these)

| Area | Current state (verified in repo) |
|---|---|
| Content | 6 subjects; only **Prelim** has material. 4 LEC + LAB subjects (Mobile/Dart, Python, Java, C++): 3–4 lessons split into 12–16 topics, 6 flashcards, 5 quiz questions, 5 lab lessons (2 Installation + 2 Laboratory × 6 checkable steps, plus a step-less **Templates** lab with 6 copy-paste starters). HCI and Platform Technologies are LEC-only (no labs); **HCI topics contain no `<pre>` code blocks**. |
| Topics & visuals | 85 topics total, each with one of 7 interactive visual types (`flow`, `layers`, `cards`, `compare`, `sort`, `order`, `trace`) + a local SVG picture from `assets/viz/<type>.svg` with `fallback.svg`. |
| Learning flow | Subject → term → view (`lessons` / `flashcards` / `quiz` / `lab`). Lessons show one topic at a time; last topic reveals Key takeaways + Quick check + Mark complete. |
| Progress | `ml-progress-v1` stores per subject/term: `lessons[]`, `flashKnown[]`, `quizBest`, `quizAttempts`, `quizTotal`, `labSteps[]`, `last`, `lastView`. Landing shows overall % per subject and a global "Continue learning" CTA. **Wave 7 personalized panel (shipped):** Home "For you" panel (`#personalPanel`) between hero and subjects grid, with a Beginner/Intermediate/Expert level selector persisted on-device in `ml-learn-level-v1` (default Beginner, guarded fallback) and up to 3 recommendation cards from `getPersonalizedTips()` — no progress → level-based starter suggestions (lessons→flashcards for Beginner, lesson+quiz for Intermediate, labs/templates for Expert); with progress → focus is the started subject with lowest overall % (first on ties), suggesting its Prelim lessons, flashcards, then quiz/lab. Deep links: `modules.html?subject=<id>&term=<key>&view=<lessons\|flashcards\|quiz\|lab>`. |
| Search | Submit-based global search over subjects, terms, lesson topics/code, flashcards, quiz items, labs and templates; up to 60 plain-text results; opens the right subject/term/view/lesson/lab. |
| Playground | Dart / Python / Java / C++ tabs; 3 examples per language; saved per language in `ml-playground-v1`; Tab = 2 spaces; Ctrl/⌘+Enter runs; console-contained interactive stdin that mimics a CLI console — waiting state shows a `.term.term-wait` session block, `#consolePromptLabel` shows the program's prompt inline on the console input line, answers echo as `prompt: value` `.term-line-done` lines, auto-run after the last value, finished transcript (`.term.term-done`) shown above the result; empty Enter ignored, Backspace on empty prompt steps back, Clear cancels waiting; Python simple literal `range(N)` loops repeat prompts; C++ `cin >> a >> b` chains count one prompt per operand; `Add another input & re-run` recovery button on non-accepted (EOF/under-detected) input runs; Judge0 CE with friendly errors. **Wave 6 beginner guidance (shipped):** visible `Answer N of M` step indicator (`#consolePromptStep`, multi-prompt waits only), friendly helper line (`#consolePromptHelp` via `aria-describedby` while active), **Use suggested input** button that fills (never auto-submits) on the first prompt, friendly compile-vs-runtime hint box on non-recovery failures, and a simplified 3-step empty state (“Press Run to try your code”). |
| Input tutorial | Prominent accent `Input tutorial` button in the `.run-bar` (`#inputTutorialBtn.tutorial-btn`) + above-the-fold guide link near the lead paragraph (both `data-tutorial-open`); modal (`#inputTutorial`) with 4 steps, static terminal demo, tips, `Load the demo example` (loads current language's "Sum with input", focuses Run) and `Got it`; closes via ×/Got it/backdrop/Esc, focus trap + restore; beginner-friendly plain language. |
| Guided page tour (wave 7) | Spotlight tour on **Programming only** (`#tourOverlay`/`#tourSpot`/`#tourTip`), launched from `Take the page tour` in the Input Tutorial modal (`#tutTourBtn`, tutorial closes first) or `Take the page tour →` in `.pg-guide` (`#pageTourBtn`); steps cover every control (head, nav/hamburger fallback, theme, Log in, language tabs, examples+Reset, editor, keyboard hints, Run, Clear, Input tutorial, console+typing box), skipping hidden/missing targets; Next/Back (Done on last), **Skip tour** / `Esc` ends, focus to Next per step (non-modal, not hard-trapped) and restored to launcher on end; completion persists `ml-tour-seen-v1=1` (informational, never auto-opens, relaunchable anytime); reduced-motion aware. |
| Chrome & deploy files | Anti-flash dark mode (`theme` key + inline head script), mobile hamburger nav, `favicon.svg` orange box; **footer split (wave 6, shipped):** Home keeps `© 2026 · Prepared by Jiro` (landing site footer), while Modules + Programming (`<footer class="credit-footer">`) and `404.html` show only `© 2026`; no "Developed by" / `p.credit` anywhere and `.credit` rules removed from `css/base.css`; `prefers-reduced-motion` blocks in CSS; root deploy files `vercel.json`, `_headers`, `.vercelignore`, `robots.txt` (allow all), `.nojekyll`, and branded `404.html` (root-absolute CSS links, links to the three pages, `© 2026`-only footer note, no external services); CSS/JS refs carry `?v=7` cache-bust query (bump when assets change). **Modules mobile scroll fix (wave 7, shipped):** in-page Modules control changes no longer jump to `scrollY=0` — within-view switches preserve scroll (programmatic focus with `preventScroll` where scroll is deliberate), a new subject scrolls only to the detail heading under the sticky nav (`scroll-margin-top`); desktop unchanged. |
| Prototype popup (wave 6; semantics amended wave 7) | Translucent glass dialog on the **Programming page only**, shown on every Programming visit unless "Never remind me" was checked (persisted `ml-proto-never-v1`; `'1'`, ~350 ms after load, storage guarded): “still a prototype” notice dismissible via × / Got it / backdrop / `Escape` (only persists if "Never remind me" is checked), with an **Input tutorial** shortcut inside that dismisses the popup first (persisting only if Never remind me is checked), then opens the tutorial. Shared `.glass-*` translucent style + controller in `theme.js` (focus trap/restore, `inert` while open). |
| Login placeholder (wave 6) | **Log in** button beside the theme toggle on all three main pages opens a translucent glass notice every click: “Wanna save your learning progress?” + on-device-only explanation (× / Got it / backdrop / `Escape` close). **Placeholder only:** no accounts, no passwords, no sync — progress stays in `ml-progress-v1` on-device. Planned Supabase-first backend/login/DB path: [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) (later phase, nothing implemented). |
| Tooling gaps found | No `@media print`, no skip link, no manifest/service worker/OG tags/sitemap/canonical, no URL sync while navigating, `resetTermProgress()` / `clearAllProgress()` in `js/progress.js` are exported but unused, `initReveal()` in `js/utils.js` is unused, no committed content validator or deploy-check script in the repo, no stdin presets/history in the playground. |

**Effort scale:** `S` ≈ under half a day · `M` ≈ 1–2 days · `L` ≈ multi-day / needs a small design pass.
Everything below assumes the ground rules above; items that would break them are flagged explicitly.

---

## A. Quick wins (low effort, high value)

### A1 · Learning-app keyboard shortcuts — `S`
- **Idea:** Add a small keydown handler on `modules.html` (ignored while focus is in an input/textarea or when modifier keys are held): `←`/`→` previous/next topic (and on the finish step, previous/next lesson), `1`–`6` pick a quiz or Quick-check option, `F`/`Space` flips a flashcard when it has focus, `S` stars a card (see B2), `/` focuses search, `Esc` clears search or closes the mobile menu. Show the shortcuts in a small "?" hint popover.
- **Why it helps:** Learners review dozens of topics and 5-question quizzes in one sitting; keyboard stepping removes constant mouse travel and makes the app feel like a real study tool. The playground already has Tab/Ctrl+Enter, so this brings parity.
- **Current state:** Only the flashcard element, playground tabs/editor/console and hamburger have `keydown` listeners; no module-level shortcuts exist.

### A2 · Resume the exact lesson, topic and lab — `S`
- **Idea:** Extend the saved progress entry with optional `lastLesson`, `lastTopic`, `lastLab` (keep the existing keys; `normalizeEntry()` in `js/progress.js` ignores extra fields only if you add them to the normalizer first). Let `modules.html?subject=…&term=…&view=…&lesson=…&topic=…&lab=…` set them in `init()`, and make the landing "Continue learning" CTA and `openSubject()` use them instead of only `view`.
- **Why it helps:** Today "Continue learning" reopens the last view but lands on the first incomplete lesson / first topic (`defaultLessonIndex`). A student who stops mid-topic or on lab 04 has to hunt for their place again. This is the single highest-value resume fix.
- **Current state:** `getContinueTarget()` returns only `{ subjectId, term, view }`; `init()` reads only `subject`, `term`, `view`.

### A3 · "Reset term" and "Reset all progress" controls — `S`
- **Idea:** Add a small "Reset term progress" ghost button in the term header (with confirm) and a "Reset all progress" button on the landing page and/or Modules app-head. Confirm with a short modal/inline confirm (never `window.confirm` only if styling matters). `resetTermProgress(subjectId, termKey)` and `clearAllProgress()` already exist in `js/progress.js` and are unused.
- **Why it helps:** Students retaking a course or sharing a device currently cannot clear quiz best scores, known cards or lab steps; `Reset deck` only clears flashcards, and quiz `Retry` never resets `quizBest`. Also makes it safe to redo a term from scratch.

### A4 · Smarter search: highlighting, contextual snippets, type chips, recents — `S/M`
- **Idea:** (1) Wrap the matched substring in `<mark>` in result titles/snippets (case-insensitive, still escaped via `escapeHtml`). (2) Build the snippet from the field that actually matched (the matching topic, not always topic 0) with ~12 words of context on either side; include a `topicIndex` when the hit is in a topic, and open that topic. (3) Add result-type filter chips (`All · Lessons · Flashcards · Quiz · Labs · Templates`) and a "Show more" button beyond the 60-result cap. (4) Save the last 5 queries in `ml-recent-searches-v1` and show them as clickable chips under the search box.
- **Why it helps:** With 85 topics + 30 quiz items + 36 cards + 24 templates, a hit like "array" returns many results titled with the lesson name only. Highlighting + matched-topic context + filters turn search into a real study tool; recents save retyping recurring terms ("Gestalt", "Fitts", "Dart").
- **Current state:** Submit-only search; plain escaped text; snippet is always the first topic's first paragraph; no filters; `slice(0, 60)`; no query persistence.

### A5 · Copy code from lesson code blocks — `S`
- **Idea:** In `topicBodyHtml()` (topics render `.code-block` with `.code-cap` + `<pre><code>`), add a small **Copy** button in the caption bar, reusing the existing `copyToClipboard()` helper and the 1.8 s "Copied!" feedback used by template cards. Include the same select-text fallback when the clipboard is blocked.
- **Why it helps:** Programming lessons and Platform Technologies contain 22 code blocks (`mobile` 3, `python` 4, `java` 5, `cpp` 6, `platform` 4). Today only the 24 lab templates are copyable; learners hand-select code examples to try them.

### A6 · "Try it in the playground" from Templates and lesson snippets — `S/M`
- **Idea:** Add a **Try it →** button next to each template's **Copy code** (and optionally next to lesson code blocks) that opens `programming.html?lang=<dart|python|java|cpp>&tpl=<template-id>` (or `&run=1`). In `programming.js`, read URL params in `initPlayground()` to select the language, load that template into the editor (without overwriting saved code silently — e.g. load into the editor and let save-on-input capture it, or offer "Load template" in the Examples panel) and focus the Run button. Map subject → playground language deterministically: Mobile → Dart, Python → Python, Java → Java, C++ → C++.
- **Why it helps:** Templates are described as "copy-paste ready … for your labs and the Programming playground" (`template-intro`), but today the learner must copy, switch pages, switch language tab, clear the editor and paste. A one-click handoff closes that loop and makes the playground feel connected to lessons.
- **Current state:** `programming.js` reads no URL params; there is no link from `modules.html` to `programming.html`.

### A7 · "Copy link to this view" — `S/M`
- **Idea:** Add a small "Copy link" button in the subject header (next to the term tabs or path) that builds `modules.html?subject=…&term=…&view=…&lesson=…&topic=…&lab=…` and copies it (toast: "Link copied"). Optionally also `history.replaceState()` that URL as the learner navigates, so browser reload/Back restores the exact spot.
- **Why it helps:** Deep links exist but are only constructible by hand; learners and instructors can't share "read this topic" or "do this lab" easily. Powers A2 and group study; no backend needed.
- **Current state:** URL params are parsed once in `init()`; state changes never touch `location`.

### A8 · Print / Save-as-PDF lesson layout — `S/M`
- **Idea:** Add `@media print` rules (mostly in `css/modules.css`, shared bits in `base.css`): hide nav, animated background, subject list, term tabs, path, interactive visual controls, footer note; show the current lesson title, objectives, **all topics** of the lesson (not just the active one), key takeaways and quick check; render visuals as static lists or simplified blocks; black-on-white. Add a "Print lesson" ghost button near the lesson kicker (calls `window.print()`).
- **Why it helps:** Students need offline review sheets and revision handouts before exams; the site currently has zero print styles, so printing produces a cut-up interactive UI with one topic.
- **Current state:** No `@media print` rules in any CSS file; only the active topic is in the DOM.

### A9 · Undo accidental completions — `S`
- **Idea:** Once a lesson is marked done, the primary button becomes "Next lesson →" and there is no way to uncheck; lab steps are checkboxes (already undoable) but "Reset term" (A3) is all-or-nothing. Add a small "Mark as not complete" link/button in the lesson actions (and on the lesson tab context menu or long-press) that calls `setLessonDone(..., false)` and keeps the user on the same lesson.
- **Why it helps:** Mis-clicks happen when tapping "Mark complete & continue" on mobile; correcting one item currently means resetting the whole term (and losing flashcards/quiz/lab progress).

### A10 · "Retry missed only" on quiz results — `S`
- **Idea:** In `renderQuizResult()`, add a third button beside **Retry quiz**: **Review missed (N)** — visible when `score < total`. It re-runs only the incorrectly answered questions in the same order, keeps the original best-score semantics (best score only increases via full attempts, or clearly label missed-only retries as practice and don't overwrite `quizBest`), and shows a short "Missed-only practice" label.
- **Why it helps:** With 5 questions per quiz, a learner scoring 3/5 wants to drill exactly the 2 they missed, not replay all 5. Low risk, high perceived value.

---

## B. Learning / UX improvements

### B1 · Quiz variety: larger bank, randomized order, optional practice/timed mode — `M/L`
- **Idea:** Grow each subject/term quiz from 5 to 12–20 questions (tag each by lesson so missed-only and review links work). Shuffle question order and option order per attempt with a seeded/stable mapping so `answer` indices still check out; optionally offer a "Practice (untimed)" default and a "Timed challenge" (e.g. 60 s per question or 5 min total) toggle with a small countdown and auto-submit; show question difficulty/tags in the review.
- **Why it helps:** 5 fixed-order questions are memorized after one retry; best score stops being meaningful (`quizBest` is out of the same 5 each time). Randomization + a larger bank makes retries real retrieval practice, and a timer is useful for exam rehearsal.
- **Current state:** Exactly 5 questions per subject, fixed order, `recordQuizResult(subjectId, term, score, total)` only tracks best/attempts; no timer.

### B2 · Flashcard controls: star, shuffle, "Review starred / needs review" — `S/M`
- **Idea:** Add per-card `starred` (independent of `flashKnown`) in the progress entry; a star button on the card; a Shuffle toggle (seeded order per deck session); a filter chip row: `All · Needs review · Starred`; keep "Got it" auto-advancing to the next unknown in the current filtered deck. Add `S` shortcut to star (A1).
- **Why it helps:** "Needs review" currently just sets a card to not-known and moves on; there is no way to isolate hard cards or break fixed order (all decks are in a fixed authored order). Starring + filtering gives learners a lightweight custom deck without any new content.
- **Current state:** Only Prev/Flip/Next/Got it/Needs review, Reset deck; no shuffle, no star, no filtering.

### B3 · Spaced review: "Review due" queue + streak + study log — `M`
- **Idea:** Store `{ lastSeen, dueAt, streakCount }` per card/lesson (or minimal: `lastStudiedDay` + per-card review interval 1/3/7 days) inside a versioned progress entry. On the landing page and subject path, show "12 cards due today" and a "Start review" button that walks due cards across subjects (or one subject). Add a compact streak counter ("5-day streak") and a 7-day dot strip or month heatmap on the landing page, computed entirely from `last` timestamps / a small `studyLog` array.
- **Why it helps:** The current site is purely "mark and forget": known cards stay known forever. A due queue turns flashcards into spaced repetition, and a streak gives a gentle daily reason to return. Fits the local-first model with no backend.
- **Current state:** Progress stores only last activity per term (`last` timestamp); no per-card history or streak data.

### B4 · Lesson notes and highlights — `M`
- **Idea:** Allow selecting text inside `.topic-body` and clicking a small floating "Highlight" / "Note" tool (or a per-topic "My notes" textarea below the visual). Persist highlights (`lessonIndex`, `topicIndex`, text + paragraph index, color) and notes in `ml-notes-v1`; add a "My notes" panel per subject/term that lists notes with links back to the topic, and include notes/highlights in export (B8).
- **Why it helps:** Active recall and personalisation: students can mark the exact definition they keep forgetting and review their own annotations before exams. Local-first, no account needed.
- **Current state:** No note/highlight capability; content is read-only.

### B5 · Subject glossary with inline definitions — `M/L`
- **Idea:** Build a glossary view per subject (a new path entry or a tab in the subject header) harvested from lesson terms on flashcards (`front` = term, `back` = definition) plus a curated `glossary: [{ term, definition, lessonIndex, topicIndex }]` field in subject data where flashcards aren't enough. In lesson bodies, lightly auto-link the first occurrence of each glossary term (whole-word, case-insensitive, skip code blocks and headings) to show a small definition popover and a "Read more →" jump to the source topic.
- **Why it helps:** HCI (Gestalt, Fitts, affordance), Platform Technologies and OOP are definition-heavy; a glossary makes lookup instant during lessons and labs, and the existing 6 flashcards per subject are already a seed. Great for quick revision without paging through topics.
- **Current state:** No glossary data or view; flashcards are the only definition source.

### B6 · Per-subject "Next up" + term progress breakdown — `S/M`
- **Idea:** On each landing subject card, besides the overall %, show the next incomplete step in the learning path (e.g. "Next: Lesson 2 · Visual hierarchy" or "Next: Lab 03 · Loops") and a direct link; on the subject header in Modules, show a small per-term mini-breakdown (Prelim 42% · Midterm — · Prefinals — · Finals —) so "No material yet" terms are visibly distinct from 0% progress. Add an "Open" CTA that lands on the next incomplete view, not always `lessons`.
- **Why it helps:** "Continue learning" only resumes the single most recent term globally; a learner returning to a different subject sees `Not started` / `% complete` but not what to do next. Naming the next concrete step reduces decision friction.
- **Current state:** `getSubjectSummary()` computes `overallPct` (average across available terms) and `terms`; landing only renders `pct` and availability text; subject card links to `modules.html?subject=<id>` without a view.

### B7 · Quiz review links back to the exact lesson topic — `M`
- **Idea:** Tag each quiz question with `lesson` + optional `topic` indices (or infer by keyword overlap as a fallback). In `renderQuizResult()` each `.qr-item` gets a "Review: Lesson 2 · Topic 3 →" link that opens lessons at that lesson/topic (needs `selectedLesson`/`activeTopicIndex` support from A2/A7). Same for Quick-check feedback in lessons ("Review this topic").
- **Why it helps:** The review list currently explains *what* was wrong but not *where* to relearn it; a direct jump closes the feedback loop and pairs naturally with the quiz explanations already in data.

### B8 · Progress export / import and transfer code — `M`
- **Idea:** Add "Export progress" (downloads `ml-progress-<date>.json` containing `{ version, exportedAt, progress }`), "Import progress" (file picker or paste-box with strict validation/normalization reusing `normalizeStore` logic; merge or replace with confirm), and optionally a compact transfer code (e.g. base64 JSON gzip-less, or a copyable JSON blob) so a learner can move progress between phone and laptop. Include a clear note that progress stays on-device otherwise.
- **Why it helps:** `localStorage` is per browser and per origin; clearing site data, switching devices, or moving from a preview URL to a custom domain silently loses everything. Export/import is the free, account-less backup story, and protects against losing a term's work.

### B9 · Interactive visual polish: reshuffle, predict-next trace, reset — `S/M`
- **Idea:** (1) In `order`, reshuffle the pool on "Try again" (currently `deterministicShuffle(n, steps.join('|'))` gives the same arrangement every time) and add a "Reset" for `sort`/`order` when the learner switches topics mid-game. (2) In `trace`, add an optional `prediction` mode: before revealing the next row, ask "What is `sum` after this line?" with 2–3 choices, or at least a "Reveal next" button that hides values until pressed. (3) In `sort`, randomize item order per play (while keeping content authored) and show a final score/time. (4) Persist completion/scores of these mini-games per topic so the term progress can optionally reflect them.
- **Why it helps:** The 7 visual types are the site's signature feature; deterministic shuffles let learners memorize positions, and trace is currently passive step-through. Small tweaks turn visuals into real retrieval practice.
- **Current state:** `order` shuffle is deterministic by step text; `sort` uses authored item order; `trace` always shows values/notes with Prev/Next; no visual persistence.

### B10 · Playground study features — `M`
- **Idea:** Add (1) line numbers in the editor gutter (a synced `<pre>` beside the textarea, or CSS counters — keep it dependency-free), (2) **named local snippets** per language ("Save snippet…" with a name, listed in the sidebar, persisted in `ml-playground-v1` with a migration from the current `{ selected, code }` shape), (3) a **Templates** example group per language copied from the 6 lesson templates so learners can load "Read Input", "For Loop" etc. from the playground too, and (4) a "Share snippet" button that copies a `programming.html?lang=…&code=…` link for short snippets (with a length guard). Keep Run/Reset/Clear and console-input behavior untouched.
- **Why it helps:** The playground currently has only 3 examples per language and one unnamed buffer per language; learners experimenting across labs lose work when they overwrite the editor. Named snippets + line numbers + template loading make it a usable practice notebook without accounts.
- **Current state:** `ml-playground-v1` stores `{ selected, code: { dart, python, java, cpp } }`; 3 examples per language; textarea has no line numbers; no URL params.

---

## C. Accessibility & performance

### C1 · Keyboard-operable tabs, focus management, mobile-nav Esc — `S/M`
- **Idea:** (1) Give `.term-tabs` and `.topic-tabs` (both `role="tablist"` / `role="tab"`) roving `tabindex` and Left/Right/Home/End arrow handling like the playground language tabs; mark panels `tabindex="-1"` / `aria-labelledby`. (2) After `openSubject()`, `setView()`, `goToLesson()` or search-open re-renders `#detailPane`, move focus to the new view heading or `.view-body` so keyboard/screen-reader users don't fall back to `<body>`. (3) Close the mobile nav on `Esc` and return focus to the hamburger; add `aria-expanded` sync on nav link click (already present) and close on outside click/route change.
- **Why it helps:** The app is a sequence of view swaps inside one `aria-live` pane; without focus management, keyboard and screen-reader users lose their place after every topic/lesson change. The programming page already does roving tabindex correctly — this brings modules to parity.

### C2 · Skip link and landmark/heading pass — `S`
- **Idea:** Add a visually-hidden-until-focus "Skip to main content" link as the first focusable element on all three pages (`#main` needs `id="main"` on modules/programming; index has `#top`), and verify one `<h1>` per page, logical `h2 → h3 → h4` order inside lesson/flashcard/quiz/lab views, and `<nav aria-label>` on the subject list/path where appropriate. Give `.subject-list` and the sidebar `<nav>` proper labels.
- **Why it helps:** Keyboard and screen-reader users currently tab through brand + three nav links + theme + (on Modules) the search box before reaching content on every page; a skip link is the standard, minimal fix.

### C3 · Type scale and tap targets — `S/M`
- **Idea:** Audit the many 10–11px uppercase labels/kickers and `.btn-small` buttons across `modules.css` / `programming.css` / `base.css`: raise essential labels to ≥12px (keep the 10px tracked kickers only for non-essential meta or bump them on small screens), ensure interactive targets are ≥40–44px on touch (`@media (pointer: coarse)` or the 640px breakpoint), and test at 200% browser zoom and 360px width for reflow without horizontal scroll (the playground `textarea` uses `wrap="off"` and horizontal scroll by design; keep that but verify the page itself doesn't scroll sideways).
- **Why it helps:** Students on phones in class are a primary audience; 10px labels and compact tabs are hard to tap/read. Also brings the UI closer to WCAG 2.1 AA (target size, text resizing).

### C4 · Scoped live-region announcements — `S/M`
- **Idea:** `#detailPane` currently has `aria-live="polite"` around the entire workspace, so every re-render (topic switch, answer, flashcard) may be announced as a huge blob. Move live announcements to small dedicated status nodes: e.g. "Topic 2 of 4: Variables", "Correct. Explanation…", "Marked lesson complete", "Card 3 marked known", "Copied to clipboard", "Reset deck done". Keep visual focus/animations unchanged.
- **Why it helps:** Screen-reader users get concise, timely feedback exactly when something changes instead of hearing the whole pane re-read; also fixes quiz/quick-check feedback being easy to miss.

### C5 · Reduced motion and animation efficiency — `S`
- **Idea:** `html { scroll-behavior: smooth; }` in `tokens.css` is not disabled under `prefers-reduced-motion`; add `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }` and cover any remaining transitions (btn hover, card flip, topic-in) in the existing reduce blocks. Pause `.bg-anim` CSS animations when the tab is hidden (`document.hidden` class) or when `prefers-reduced-motion` is set (already hidden), and avoid animating large blurred/painted layers on low-end phones.
- **Why it helps:** Vestibular-sensitive users get a truly static experience; pausing background drift in hidden tabs saves battery/CPU during long study sessions.

### C6 · Contrast and non-color status cues — `S/M`
- **Idea:** Check every token pair (`--ink-faint` on `--paper` / `--paper-soft`, `#FF6B5B` accent text on paper, dark-theme muted/faint, disabled controls, `.viz-feedback` correct/wrong, `.quiz-opt.correct/.wrong`, lab/template `.done/.copied`) against WCAG AA (4.5:1 text, 3:1 UI). Where color alone carries state (quiz correct/incorrect, sort feedback, path done checkmarks, lab tab ✓), add a text/icon cue (already partly present via ✓ and "Correct/Incorrect") and ensure focus indicators stay visible over accent fills.
- **Why it helps:** The palette is fixed and distinctive; small token adjustments (not a redesign) keep brand while making light/dark themes pass contrast checks in classrooms and low-quality projectors.

### C7 · Reading aids: text size, line spacing, dyslexia-friendly option, optional read-aloud — `M`
- **Idea:** Add a small "Aa" reader-settings popover in the lesson reader (and/or flashcards): text size (3 steps), line spacing (comfortable/compact), optional dyslexia-friendly font option, and a "Read aloud" toggle using the browser's `speechSynthesis` API on the active topic's paragraphs (no external service; hide gracefully if unsupported). Persist choices in a site-level key such as `ml-reader-prefs-v1` and apply as data attributes on `<html>`.
- **Why it helps:** Long reading sessions on mobile and students with dyslexia/visual stress benefit from adjustable measure and optional audio; `speechSynthesis` is free, offline-capable in most browsers and needs no keys.

### C8 · Search index built once, debounced input, lazy visual images — `S/M`
- **Idea:** (1) In `js/modules.js`, `collectSearchResults()` walks and flattens every subject/term/lesson/topic/card/quiz/lab/template on each submit; build a flattened index array once at startup (or lazily on first search) and query it. (2) Optionally trigger search as the learner types with a 200–250 ms debounce (keep Enter submit immediate). (3) Add `loading="lazy"`, `decoding="async"` and explicit `width`/`height` (or CSS `aspect-ratio`) to `.viz-art` images and `favicon`/footer images so SVGs don't cause layout shift. (4) Remove or wire up the unused `initReveal()` helper in `js/utils.js` to avoid dead code.
- **Why it helps:** Keeps search and first topic paint snappy on low-end phones across 85 topics, 36 flashcards, 30 quiz items, 24 templates and all lab steps; avoids CLS from SVG pictures loading after text; small code hygiene win.

---

## D. Deployment / ops & PWA

### D1 · Web app manifest, install icons and `theme-color` — `M`
- **Idea:** Add `manifest.webmanifest` (`name: "Modules & Lessons"`, `short_name`, `start_url: "./index.html"`, `display: "standalone"`, `background_color: "#F4EDE0"`, `theme_color: "#FF6B5B"`, icons 192/512 + maskable using the orange-box brand), link it from all three pages, add `<meta name="theme-color">` (light/dark variants via `media`), `apple-touch-icon` PNG (180×180) and PNG favicon fallbacks (32/192/512) generated from the orange square. Keep `favicon.svg` as-is.
- **Why it helps:** Students on Android/iOS can "Add to Home Screen" and open the course like an app, full-screen, with a proper icon and splash color; zero runtime cost, pure static files.

### D2 · Service worker: offline app shell + offline notice — `M/L`
- **Idea:** Add a tiny `sw.js` (plain JS, no Workbox) registered from a small shared module (e.g. `js/pwa.js` or inside `theme.js`/each page), caching the three HTML pages, 5 CSS files, 13 JS modules + subject data, `assets/viz/*.svg` and `favicon.svg`. Strategy: cache-first for static assets with a versioned cache name (`ml-shell-v1`) + stale-while-revalidate / "new version available — reload" toast; never cache Judge0 POSTs. In `programming.js`, detect `navigator.onLine === false` or fetch failure and show the existing friendly notice ("Runner unreachable — you're offline. Lessons and flashcards still work."). Document that offline is best-effort and first load still needs network. Make sure `serve.mjs` dev mode doesn't trap stale files (skip SW registration on `localhost` or use network-first for local).
- **Why it helps:** Course content is 100% static and small; after one visit, lessons/flashcards/quiz/labs/search work on a commute or in a classroom with flaky Wi-Fi. Only code execution needs the network. This is the biggest resilience win available without a backend.
- **Note:** A service worker adds a file to deploy and cache-busting discipline (bump `CACHE_VERSION` on releases); keep it tiny and tested on a preview deploy before relying on it.

### D3 · Open Graph / Twitter cards, canonical URLs and share image — `S/M`
- **Idea:** Add `og:title`, `og:description`, `og:type=website`, `og:image` (a 1200×630 PNG built from the palette and tagline, committed as `assets/og-cover.png`), `twitter:card=summary_large_image`, and `<link rel="canonical">`/`og:url` where the final domain is known (or leave canonical out until a domain exists). Do this for `index.html`, `modules.html`, `programming.html` with per-page titles/descriptions.
- **Why it helps:** Sharing the site in Messenger/GC/Teams/Discord (how students actually share study links) currently yields a bare link with no preview; a proper card makes shared links look trustworthy and self-explanatory.

### D4 · Privacy & data explainer — `S`
- **Idea:** Add a short `privacy.html` (or a collapsible "Your data" section in the landing footer) that states plainly: progress/code/theme stay in this browser's `localStorage` (list the keys: `ml-progress-v1`, `ml-playground-v1`, `theme`, plus any new keys); clearing site data removes them; no accounts, cookies, analytics or ads; the Programming page sends code + stdin to the public Judge0 CE service (`https://ce.judge0.com`) and nothing else leaves the browser. Link it from the landing and page footers (`credit-footer` / `.footer-note` area).
- **Why it helps:** Learners and instructors can see exactly what is stored and what is sent where — important for classroom adoption and for the "don't include passwords or private data" warning already in the playground. Costs almost nothing.

### D5 · Content & link validator script (+ optional GitHub Action) — `S/M`
- **Idea:** Add `scripts/validate.mjs` (plain Node, zero deps, run with `node scripts/validate.mjs`) that checks: all subject modules import and match the schema (`id/name/track/code/desc/format/terms`), every topic has a valid visual payload for its type, every quiz `answer` index is in range, lab `labLessons` order/shape (`Installation`×2, `Laboratory`×2, `Templates` with 6 templates; step labs have non-empty `steps`), topic body word-count guideline (warn when a topic body falls outside the 40–90-word range — some topics currently run long), HCI has no code blocks, all local asset references in HTML/CSS/JS resolve, JS syntax via `node --check` equivalent, and CSS brace balance. Optionally run it in a free GitHub Actions workflow on push/PR.
- **Why it helps:** Future content waves (Midterm etc.) and QOL changes can regress data shape or links easily; a committed validator makes QA repeatable instead of ad-hoc and keeps the site deployable.
- **Note:** Node is only needed for development; production stays static.

### D6 · Docs exclusion parity and cache headers across free hosts — `S` *(partially done in wave 5B)*
- **Idea:** `.vercelignore` excludes dev/docs files for Vercel only. For Netlify Drop / GitHub Pages (which publish the folder as-is), either add equivalent ignores (e.g. `_redirects`/build ignore or a small note in README), or move dev docs (`README.md`, `UX_SPEC*.md`, `QOL_IDEAS.md`, any wave QA reports, `serve.mjs`) into `docs/` and reference them from README, or add a tiny `scripts/pack.mjs` that copies only runtime files to `dist/` for drag-and-drop hosts. Add `_headers` (Netlify/Cloudflare Pages) with long-lived cache for `css/*`, `js/*`, `assets/*` and short cache for HTML, plus security headers (`X-Content-Type-Options`, `Referrer-Policy`, a lightweight CSP once inline head script is accounted for). Document both patterns in README.
- **Why it helps:** Drag-and-drop deploys currently publish `serve.mjs`, README and UX specs/docs alongside the app (no secrets, but extra public files and confusion). Cache headers make repeat visits faster on free tiers.
- **Current state (wave 5B):** `vercel.json` and `_headers` (Netlify/Cloudflare Pages) are in place with cache + security headers and documented in README, and the root now has `robots.txt`, `.nojekyll`, and `404.html`. Still open: docs/`serve.mjs` exclusion parity for drag-and-drop hosts (a `scripts/pack.mjs` or `docs/` move), a CSP, and HTML short-cache tuning. See F8 for a deploy-check script idea.

### D7 · Progress schema versioning and migration — `M`
- **Idea:** Progress is keyed by numeric indices (`lessons[]`, `flashKnown[]`, `labSteps[]`). Reordering lessons/labs or adding step-bearing labs shifts what old stored indices mean (wave 4 avoided this by appending the step-less Templates lab last). Add a top-level `schema`/`contentVersion` stamp in `ml-progress-v1` (and `ml-playground-v1`), a `migrate(store)` path run on every read, stable IDs as an optional future format (e.g. store lesson slugs alongside indices), and bounds checks on read (already partly present via `normalizeEntry`/`normalizeStore`). Document a rule: append new step-bearing labs only after existing ones, or bump `contentVersion` and migrate.
- **Why it helps:** Protects learner progress from future content edits; also makes import (B8) safe and gives a clean upgrade path when Midterm/Prefinals/Finals are added.

---

## E. Nice-to-have / stretch (bigger bets)

### E1 · In-browser authoring studio for new terms/subjects — `M/L`
- **Idea:** A dev-only `author.html` (not linked in nav) that builds a subject/term JSON object with forms for lessons/topics/visual payloads/flashcards/quiz/lab lessons/templates, validates against the same rules as D5, previews with the real renderers, and exports copy-paste JS for `js/data/subjects/<id>.js`. No server, no database.
- **Why it helps:** Midterm, Prefinals and Finals currently return `null`; the bottleneck is authoring structured content by hand (7 visual schemas, lab shapes). A local authoring tool lowers that cost dramatically while keeping the static-site architecture.

### E2 · Extra interactive visual types: matching pairs, hotspot labeling, drag-to-bucket — `M/L`
- **Idea:** Add 2–3 new data-driven visual types with the same shell/picture pattern: `match` (pair terms ↔ definitions), `hotspot` (click regions on an SVG diagram to identify parts, e.g. OS layers/UI anatomy), and a drag-and-drop (plus click-to-place fallback) variant of `sort` using buckets. Add matching SVG pictures in `assets/viz/` and extend `VIZ_TYPES`/`vizArtFor`/`renderVisual`.
- **Why it helps:** The 7 existing types cover sequences, stacks, comparisons and classification, but definitions (HCI) and structure diagrams (OS) would benefit from matching/labeling; drag-and-drop with keyboard-accessible click fallback improves the game feel on touch devices.
- **Note:** Requires careful keyboard/touch support and search-haystack updates; keep `fallback.svg` behavior for unknown types.

### E3 · Offline study pack, print-all booklet, Anki CSV export — `M`
- **Idea:** Add an "Export study pack" action: (a) a print stylesheet that renders all lessons/quiz/flashcards for a subject to a clean booklet via the browser's Print → Save as PDF (extends A8), and/or (b) a generated Markdown/HTML download of the subject's lessons + key takeaways, and (c) Anki-compatible TSV/CSV export of flashcards (`front<TAB>back<TAB>hint`). All client-side `Blob` downloads.
- **Why it helps:** Students with limited data or no laptop in class can revise from a PDF or Anki deck; complements PWA offline (D2) with a no-install path.

### E4 · Localization (English / Filipino) with i18n-ready content — `L`
- **Idea:** Extract UI strings (nav, buttons, status/labels in `home.js`, `modules.js`, `programming.js`, HTML shells) into a tiny `js/i18n.js` dictionary with a `lang` preference in `localStorage` (`en` default, `fil` option), plus optional per-lesson translations (`title_fil`, `body_fil`) fallback to English. Keep content schema backward compatible.
- **Why it helps:** The course context is Philippine IT subjects (IT 103/207/209/210/309); a Filipino UI (and eventually translated explanations) lowers the language barrier for learners who think in Filipino while keeping English technical terms.
- **Note:** Large content-translation effort; start with UI chrome only.

### E5 · Optional encrypted progress sync — `L` *(only if ground rules are relaxed)*
- **Idea:** Keep local-first as the default, but add an opt-in way to sync progress between devices: either a user-supplied storage endpoint or a free third-party backend (e.g. a GitHub Gist/private repo token, a Cloudflare Worker/KV free tier, or Supabase free tier) with client-side encryption (Web Crypto, passphrase-derived key) so the server only sees ciphertext. Present it as a clearly separate "Sync (optional, experimental)" panel; site must remain fully functional without it.
- **Why it helps:** Solves the "my progress is only in this browser" limitation for students who alternate between phone, lab PC and laptop.
- **Risk/why it's stretch:** Contradicts the current "no accounts, no keys, no server" promise if done carelessly; requires a security/privacy review, clear disclosure and a fallback to B8 export/import. Without accounts, a user-managed key/endpoint is the honest free-tier design.

---

## F. Wave 5B additions — input, tutorial & deploy QOL

New ideas sparked by wave 5B (CLI-style console input, Input tutorial, footer note, deploy prep). All are **proposals only** unless the "What already exists" table says otherwise. Effort scale is the same (`S`/`M`/`L`).

### F1 · Per-language stdin presets / saved input profiles — `S/M`
- **Idea:** Let learners save named input sets per language (e.g. "Sum 6 numbers" → `4 8 15 16 23 42`, or "Name + age" → two lines) in a new `ml-playground-inputs-v1` key or inside `ml-playground-v1`. Show saved presets as small chips under the console or beside the prompt, with a one-click **"Run with saved input"** that feeds the answers through the existing waiting/transcript flow (or runs directly with them as stdin) and a delete/rename action. Seed presets from each example's `suggestedInput`.
- **Why it helps:** Learners re-run loop/sum examples constantly while tweaking code; re-typing six values every run is friction. Saved profiles make the CLI mimic feel like a real shell with reusable test cases.
- **Current state:** Only a one-off `suggestedInput` hint per loaded example, shown in the console on the first prompt; answers live only for the current run.

### F2 · Replay last inputs + input history — `S`
- **Idea:** Remember the last few answer sets per language (e.g. `lastAnswers` in `ml-playground-v1`) and offer a subtle "Replay last run (N values)" link near Run / the recovery notice that pre-fills the waiting flow with those answers. Inside the waiting state, let `↑`/`↓` on the console input walk through previously typed single values like a shell history, and `↑` on an empty prompt pre-fill the last value for that prompt.
- **Why it helps:** Same reason as F1 but zero setup — most learners repeat the same test input after each code edit. Also makes Backspace/history behavior feel natural to CLI users.
- **Current state:** Answers are discarded when a run finishes or is cancelled; no history or replay.

### F3 · Per-example expected input display and "stdin needed" badges — `S`
- **Idea:** In the Examples panel and near the editor, show a small chip on each example: `No input`, `1 input · Enter your name:`, or `Reads all stdin (6 numbers)`. On hover/focus (or as a one-line note under the example row), show the suggested input for read-all examples (e.g. `Try: 4 8 15 16 23 42`). Use the same detector output so the label matches the prompts the console will actually show.
- **Why it helps:** Right now a learner only discovers an example needs input after pressing Run and seeing the hint inside the console. Labeling examples up front sets expectations and teaches which constructs read stdin.
- **Current state:** Example buttons are plain names; `Suggested input:` hint appears only inside the console on the first prompt of a run.

### F4 · Tutorial deep links, per-language copy, and first-run hints — `S`
- **Idea:** Support `programming.html?tutorial=1` (or `#input-tutorial`) to open the Input tutorial modal on load, and a per-language variant of the step copy (e.g. Step 1 mentions `input()` for Python, `cin >>` for C++). Remember "tutorial seen" in `localStorage` and show a one-time dismissible pointer/hint near the console prompt the first time a learner presses Run on input code (hidden once seen or dismissed). Add a "Re-open tutorial" link in the "How it runs" panel.
- **Why it helps:** Instructors can share a direct link to the tutorial, and first-time learners get help at the exact moment the prompt appears instead of hunting for the button.
- **Current state:** Modal opens only via `[data-tutorial-open]` clicks (run-bar button + above-the-fold guide link); no URL param, seen-state, or contextual hint.

### F5 · Interactive mini-demo inside the tutorial — `M`
- **Idea:** Replace (or toggle beside) the static `.tut-demo` terminal with a tiny local scripted demo: the learner types `Jiro` into a fake prompt, sees `Enter your name: Jiro` echo as a `.term-line-done`, then a sample output appears — no network, works offline and on mobile. Optionally add a "Try it for real" step that loads the demo example and highlights the console prompt.
- **Why it helps:** The current static terminal picture explains the idea, but typing one value in the tutorial itself makes the Run → prompt → Enter → output loop click for absolute beginners (the stated audience for the tutorial).
- **Current state:** Tutorial contains a static `aria-hidden` terminal illustration plus `Load the demo example` which loads "Sum with input" and focuses Run without auto-running.

### F6 · Expand input-pattern detection across more code shapes — `M`
- **Idea:** Go beyond the wave-5B heuristics: Python `while` loops with a literal counter, `for i in range(1, 4)` bounds, multiple `input()` calls inside one loop, `map(int, input().split())` treated as one prompt that accepts space-separated values; C++ fixed-count `for (int i = 0; i < 3; i++) cin >> a[i];` repeated N times, `getline` right after `cin >>` (newline pitfall hint); Java `Scanner` reads inside literal-count `for` loops; Dart `stdin.readLineSync()` inside literal-count loops. Keep a defensive fallback when parsing is complex.
- **Why it helps:** Under-detected loops are the main cause of the `Add another input & re-run` recovery path. Better detection means fewer error/retry cycles and a smoother CLI feel; recovery remains as the safety net.
- **Current state:** Python repeats prompts only for a simple literal `for … in range(N):` block; C++ counts one prompt per `>>` operand only for chains outside loops; other underestimated inputs fall back to the recovery button.

### F7 · Smart prompt-line placeholder and per-prompt "Suggested value" — `S`
- **Idea:** In the waiting state, when an example supplies `suggestedInput`, show the next unused suggestion as the prompt input's `placeholder` (or a small `Enter`-to-accept ghost hint) so learners can press Enter to accept it or type their own value; add a "Use suggested" action on the first prompt. Keep the full "Suggested input: …" line for read-all examples.
- **Why it helps:** The hint currently only appears as read-only text above the prompt; surfacing the next value at the input line reduces typing and helps learners get a working run quickly.
- **Current state:** **Partially shipped in wave 6:** the first prompt's `Suggested input: …` line now has a **Use suggested input** button that fills the input without submitting (plus the wave-6 helper line). Still open: per-prompt placeholder/Enter-to-accept suggestion for later prompts (placeholder remains `Type value and press Enter`).

### F8 · Committed deploy-check script (`scripts/check-deploy.mjs`) — `S/M`
- **Idea:** A zero-dependency Node script that mirrors the wave-5B temp deploy check: copies only runtime files into a temporary `dist/` using the same exclusions as `.vercelignore` (plus `_headers`, docs, `scripts/`, `serve.mjs`), validates `vercel.json` parses as JSON with the expected header sources, verifies every local reference in HTML/CSS/JS resolves inside `dist/`, checks `404.html` uses root-absolute `/css/` links and contains no "Developed by", confirms `robots.txt` and `.nojekyll` exist, and optionally serves `dist/` to smoke-test 200s for the three pages/assets and a 404. Prints a short summary and exits non-zero on failure. Document `node scripts/check-deploy.mjs` in README (the script itself is dev-only and excluded from deploys like `scripts/`).
- **Why it helps:** Wave-5B deploy readiness was verified ad hoc in a temp folder; a committed script makes it repeatable before every deploy and catches missing files or docs leaking into the deploy set. Pairs with the content validator idea (D5).
- **Current state:** No deploy-check script in `scripts/` (only `build-subject-index.mjs`); README documents `.vercelignore`/`_headers`/root deploy files manually.

### F9 · 404/robots/sitemap/OG follow-ups — `S/M`
- **Idea:** Wave 5B already ships `404.html` (branded, root-absolute CSS, links back to the three pages, footer note), `robots.txt` (allow all), and `.nojekyll`. Remaining polish: once a stable canonical domain exists, add `sitemap.xml` and a `Sitemap:` line in `robots.txt`; add Open Graph/Twitter meta + a 1200×630 share image per page (see D3); optionally add a small "Popular guides" link row on `404.html` (e.g. Programming playground, Input tutorial deep link F4) so a mistyped URL still helps a learner.
- **Why it helps:** Search engines can index the static pages cleanly today; a sitemap + canonical + share cards make shared links look intentional and help lost visitors recover from bad URLs.
- **Current state:** `robots.txt`, `.nojekyll`, and `404.html` exist; no `sitemap.xml`, canonical URL, or OG/Twitter tags yet.

### F10 · Offline-aware PWA with cached Input tutorial — `M/L`
- **Idea:** Combine D1 (manifest + icons + `theme-color`) and D2 (tiny service worker caching HTML/CSS/JS/data/SVG). When offline, keep lessons, flashcards, quiz, labs, search, and the Input tutorial modal working; detect `navigator.onLine === false` or a failed Judge0 fetch and show an explicit notice: "You're offline — lessons and the tutorial still work; running code needs Judge0 CE." Never cache Judge0 POSTs.
- **Why it helps:** The site is static and small; offline study is the biggest resilience win, and the tutorial specifically should work when a learner is reading on a commute without data.
- **Current state:** No manifest or service worker; offline runs show the existing friendly Judge0 error only.

### F11 · Judge0 runner status indicator and clearer rate-limit guidance — `S/M`
- **Idea:** Add a small status chip near Run/console meta: `Runner: Judge0 CE (free public)` that switches to `slow/queued`, `rate-limited (429)`, or `unreachable` with a short retry tip ("public runner may queue or rate-limit — wait a few seconds and press Run again"). Show the last successful run time per session. Optionally document an advanced, user-supplied alternate free/self-hosted Judge0 URL override in a settings popover (no keys, no paid service, off by default).
- **Why it helps:** Free public Judge0 can be slow or return 429 at busy class times; explaining that the runner is shared reduces confusion ("my code is broken" vs "the runner is busy") and gives a clear next step.
- **Current state:** Errors appear only after a failed run as a friendly message; no persistent status indicator, retry guidance, or runner configuration note.

### F12 · Copy/download console transcript + CLI conveniences — `S`
- **Idea:** Add a **Copy transcript** ghost button in the console bar that copies the finished session as plain text (`main.py\nEnter your name: Jiro\nSTATUS Accepted\nOUTPUT\nHello, Jiro!`), with a "Copied!" state; optionally a `.txt` download. Add shell-style conveniences: `↑`/`↓` input history (overlaps F2), `Ctrl+L` to clear the console, and keep the previous run collapsible ("Show previous run") after a new run starts. Pair with F4's tutorial deep link.
- **Why it helps:** Learners comparing outputs or pasting a failed transcript into a question/chat currently have to select text inside the console; a copy button matches the existing Copy code pattern on templates and reinforces the CLI feel.
- **Current state:** Transcript is rendered as DOM in `#consoleLog` (`.term.term-done` + `.console-result`) but cannot be copied with one click; no input history or previous-run toggle.

---

## G. Wave 6 additions — auth/sync, onboarding & feedback proposals

Sparked by wave 6 (beginner console guidance, prototype popup, login placeholder, footer split, scalability roadmap). All are **proposals only — none implemented**. Real accounts/sync below assume a later roadmap phase (Supabase-first; see [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md)) and relaxed ground rules must be decided explicitly before any of G1–G4. Effort scale is the same (`S`/`M`/`L`).

### G1 · Auth/sync UX on top of the login placeholder — `M/L` *(future phase)*
- **Idea:** When real login lands (roadmap Phase B), replace the coming-soon popup with a real sign-in flow: email/magic-link or OAuth via the managed provider, a “signed in as …” nav state (initials/avatar replacing the Log in button), explicit first-login prompt (“Upload this device's progress and keep it synced?” with merge/replace choice), and a profile popover (Sign out, Export, Delete account/data). Keep the site fully usable signed-out; never block lessons behind login.
- **Why it helps:** The wave-6 placeholder already eases users into the idea; a gentle first-sync prompt protects existing on-device progress instead of silently orphaning it when accounts arrive.
- **Current state:** Log in button opens only the “Wanna save your learning progress? … coming-soon” notice; no accounts, no auth code.

### G2 · Offline queue UI for progress sync — `M` *(future phase)*
- **Idea:** With sync (G1), queue progress/playground-save mutations made offline or before sign-in in a small persisted outbox (`ml-sync-queue-v1`); show a subtle nav/console status (“Progress saved on this device · will sync when online”) that flips to “Synced ✓” on success, with retry and last-synced time. Last-write-wins per `updated_at` (per roadmap), conflicts surfaced not silently dropped.
- **Why it helps:** Students study on flaky classroom Wi-Fi; an honest queue prevents “my progress vanished” confusion and makes offline-first feel intentional.
- **Current state:** No sync, no queue; everything is single-device `localStorage`.

### G3 · Per-user playground saves & named snippets — `M` *(extends B10/F1)*
- **Idea:** Once signed in, save playground code/snippets per user (roadmap `playground_saves`): named saves per language (“Lab 03 loops”), “Save / Restore point” before Reset, and sync them across devices via the G2 queue. Signed-out users keep the current single `ml-playground-v1` buffer; offer “save to account” on first sign-in that keeps a local copy too.
- **Why it helps:** The wave-6 console is friendlier, but learners still lose experiments on Reset/browser change; per-user saves turn the playground into a durable practice notebook (pairs with F1 stdin presets per user).
- **Current state:** One unnamed buffer per language in `ml-playground-v1`; no names, no account, no cross-device saves.

### G4 · Streaks & study reminders (account-optional) — `M`
- **Idea:** Extend B3's local streak with an opt-in reminder: local-first version computes a daily streak/“cards due” from `last` timestamps and shows it on Home; account version (G1) may add email/push reminders via the backend (strict opt-in, weekly cap, one-click unsubscribe). Keep a printable/in-app checklist as the no-account path.
- **Why it helps:** Gentle return prompts are the main retention lever for a study site; gating them behind explicit opt-in keeps the privacy stance intact.
- **Current state:** No streak, due-queue, or reminder mechanism (see B3); progress records only last activity per term.

### G5 · Guided onboarding tour (first-visit, skippable) — `S/M`
- **Idea:** A short, dismissible first-run tour on the Programming page (and a 2–3 step variant on Home/Modules): spotlight Run → console prompt → Input tutorial. Always skippable, re-openable from Help, never traps focus or blocks reading.
- **Why it helps:** The prototype popup and beginner prompts help at the moment of need, but a 60-second guided path teaches the whole Run→input→output loop before first confusion.
- **Current state:** **Partially shipped in wave 7:** the Programming page has the full guided tour (see table; `ml-tour-seen-v1` on completion). Still open: Home/Modules variants and per-subject tours (see H2).

### G6 · Input difficulty coach — `S/M`
- **Idea:** Grade detected input prompts by difficulty (single value → multi-value → loop/read-all) and coach progressively: after a successful simple run, suggest trying the example's suggested input; after a recovery run, explain *why* more input was needed (“your loop asked 5 times — here's a 5-value set”). Optionally a “Practice inputs” ladder per language (F3 badges + F1 presets) that unlocks harder shapes.
- **Why it helps:** Wave 6's step indicator/helper/fill button remove first-run friction; a coach turns that into structured skill-building instead of one-off hints.
- **Current state:** `Answer N of M`, helper line, and suggested fill are static per-run aids; no progression or explanation of *why* a run needed recovery.

### G7 · Prototype-feedback button/form — `S/M`
- **Idea:** Add a small “Report a prototype issue” / “Send feedback” ghost button beside the console (and inside the prototype popup): a short form (what happened, language, steps to reproduce, optional transcript copy from F12) that, with no backend, opens a pre-filled `mailto:`/GitHub issue or copies a feedback bundle to clipboard; with a future backend (roadmap Phase C) it can POST to a rate-limited endpoint. Explicitly warn: no passwords/private code beyond what you paste.
- **Why it helps:** The prototype popup says “some features may have errors” but gives no channel; a one-tap report (with transcript attached by the user) turns confusion into actionable bug reports.
- **Current state:** Prototype popup acknowledges errors with no feedback path; no form, endpoint, or bundle export.

### G8 · Roadmap Phase-B starter checklist / scaffolding — `M` *(dev work, future)*
- **Idea:** Turn `SCALABILITY_ROADMAP.md` Phase B into a checked starter kit before any auth code: provider project checklist (free-tier limits re-verified at implementation time), schema/RLS policy drafts (`profiles`, `progress`, `playground_saves`), env-var template (anon key only in client; service-role key never shipped), migration script spec for `ml-progress-v1` → first-login upload, and a staging-branch sign-in test plan. Docs/scaffolding only; production stays static until deliberately cut over.
- **Why it helps:** The roadmap is intentionally planning-only; a starter checklist prevents ad-hoc auth experiments on the live static site and makes the eventual go/no-go decision evidence-based.
- **Current state:** Roadmap written; login is a placeholder; no schema, env, or migration scaffolding in the repo.

### G9 · Content-versioning for the progress schema — `S/M` *(extends D7)*
- **Idea:** Stamp `ml-progress-v1` (and `ml-playground-v1`) with a `contentVersion`/`schema` field now, run a tolerant `migrate()` on every read, and record append-only rules for step-bearing labs/lessons (or stable slugs alongside indices). Include the version in any future export/sync payload (B8/G2) so old backups and server rows migrate deterministically.
- **Why it helps:** Wave 6's roadmap Phase A is exactly this hardening; doing the local version stamp early makes the later Supabase sync (G1/G2) and Midterm content additions safe instead of a bespoke migration under pressure.
- **Current state:** Progress is index-based with defensive normalization on read, but no explicit schema/content version or migration helper (D7 still open).

---

## H. Wave 7 additions — tour, personalization & scroll follow-ups

Sparked by wave 7 (guided Programming page tour, Modules mobile scroll fix, personalized Home panel). All are **proposals only** unless the "What already exists" table says otherwise. Effort scale is the same (`S`/`M`/`L`).

### H1 · Tour replay & completion analytics (analytics-free) — `S`
- **Idea:** Add a persistent "Replay page tour" entry (Help/nav footer or `.pg-guide`) independent of `ml-tour-seen-v1`, plus show a tiny local-only tour state line ("Tour seen ✓ · Replay") in the tutorial modal. If completion insight is ever wanted, aggregate only on-device counts (launched/completed/skipped step reached) in a `localStorage` counter the learner can inspect/reset — no network, no trackers (ground rules unchanged).
- **Why it helps:** The tour is relaunchable by design but only discoverable via its two launch points; a stable replay entry keeps it findable after first completion without adding analytics.

### H2 · Per-subject tours in Modules (+ Home/Modules variants of G5) — `M`
- **Idea:** Reuse the spotlight/tip pattern for short (3–5 step) tours: Home (subjects grid, personalized panel/level selector, Continue CTA) and Modules per subject (term tabs, view path lessons→flashcards→quiz→lab, search, progress). Steps skip hidden targets as the Programming tour does; completion keyed per surface (e.g. `ml-tour-modules-<subject>-v1`).
- **Why it helps:** Modules is the largest surface and the scroll fix now keeps learners oriented there; a per-subject tour teaches its path in context instead of expecting transfer from the playground tour.

### H3 · Adaptive quiz & personalized review queue from progress — `M`
- **Idea:** Build on `ml-progress-v1` + the wave-7 panel: a "Review due" queue on Home (cards marked "Needs review", weakest subject's missed quiz questions, unfinished lab steps) with one-click deep links; offer a quiz mode that serves missed questions first / "Retry missed only" (extends A10/B1) and orders suggestions by recency + weakness rather than only lowest-% subject.
- **Why it helps:** The panel now names a focus subject but stops at static suggestions; a queue turns stored progress into the next concrete study action and closes the learn→test→review loop locally.

### H4 · Level-based content density — `M`
- **Idea:** Let the `ml-learn-level-v1` choice also tune density: Beginner sees one topic at a time with tips expanded (current default), Intermediate sees key points + visual first with "expand detail", Expert sees a compact index/all-topics overview and lab/template shortcuts. Keep the level purely a view preference (no content hidden permanently, easy switch back).
- **Why it helps:** The level currently only changes Home recommendations; applying it in the reader is the natural next personalization step and gives Experts a faster skim path without a second site.

### H5 · Scroll-position restore on back navigation — `S/M`
- **Idea:** Complement the wave-7 scroll-preserve fix: save `scrollY` (per page/subject/view key) in `sessionStorage` on Modules/Home navigation away, and restore it on `pageshow`/`popstate` back-nav (with `history.scrollRestoration='manual'` handled explicitly), clamped when content height changes after render.
- **Why it helps:** Wave 7 stops in-page clicks losing place; returning via Back from a deep link or search result still lands at the top. Restore-on-back makes Home↔Modules↔lesson round-trips feel continuous.

### H6 · Onboarding checklist (local, dismissible) — `S/M`
- **Idea:** A small Home checklist card driven by `ml-progress-v1`/`ml-learn-level-v1`/`ml-tour-seen-v1`: e.g. ☐ Pick your level ☐ Open a first lesson ☐ Flip 3 flashcards ☐ Try the playground tour ☐ Run a playground example — each row deep-links to the action and checks off from existing stored state; dismissible, resettable, no streak pressure.
- **Why it helps:** The panel recommends, but a checklist sequences first-session actions for a complete beginner and gives the tour/level/personalization features a shared front door.

---

## Deliberately not prioritized (given current constraints)

- **Analytics / tracking pixels / ad-supported features** — conflicts with the privacy-friendly, no-third-party stance and adds consent complexity.
- **Server-side judge or stored API keys in the repo** — Judge0 CE already works keyless and free; embedding keys in static JS would expose them.
- **Full user accounts now + teacher dashboards** — requires a backend, database and privacy obligations (student data), which breaks the zero-cost static model. Wave 6 ships only a **login placeholder** (coming-soon notice; progress stays on-device). Real accounts are a later, explicitly-gated phase per [`SCALABILITY_ROADMAP.md`](SCALABILITY_ROADMAP.md) (Supabase-first recommendation; see G1–G4/G8) — not implemented now; teacher dashboards remain out of scope.

---

## Suggested first sprint (highest value per hour)

1. **A1** keyboard shortcuts · **A2** exact resume · **A3** reset controls · **A9** undo completion — small JS/progress edits, immediate daily-use payoff.
2. **A5** copy lesson code · **A6** Try it in playground · **A7** copy deep link — connects lessons ↔ templates ↔ playground.
3. **A4** search highlighting/filters/recents — makes the 85-topic content library discoverable.
4. **C1** tab keyboard/focus + **C5** reduced motion · **C2** skip links — accessibility floor.
5. **D3** OG preview image · **D4** privacy page · **D5** validator script — trust, sharing, repeatable QA.
6. **Wave 5B quick picks:** **F1** saved stdin presets · **F2** replay last inputs · **F3** example input badges · **F4** tutorial deep link + first-run hint · **F12** copy transcript · **F8** deploy-check script — all small, all directly around the new CLI input/tutorial/deploy flow.
7. **Wave 6 quick picks (future):** **G9** progress schema/content versioning · **G7** prototype-feedback button · **G5** guided onboarding tour · **G6** input difficulty coach — small, and they make the shipped wave-6 guidance teachable and reportable; **G1–G4/G8** (auth/sync/saves/reminders/Phase-B scaffolding) only after the roadmap go/no-go.

## Twenty-minute checklist for any future change

- [ ] Works with JS modules over HTTP (`node serve.mjs`), no build step introduced.
- [ ] No new external requests beyond Judge0 CE; no keys/secrets; no analytics.
- [ ] `localStorage` reads/writes wrapped in `try/catch` and validated on read; old stored shapes still load.
- [ ] Light + dark theme (no flash), 360px mobile width, keyboard-only pass, `prefers-reduced-motion` respected.
- [ ] `node --check` on touched JS; CSS braces balanced; local asset refs exist; `docs`/dev files kept out of deploy (`.vercelignore` for Vercel; see D6 for other hosts). For deploy-touching changes, copy only runtime files to a temp folder (or run `scripts/check-deploy.mjs` once F8 exists) and confirm pages/assets return 200, `404.html` works at a nested missing path, and docs/`serve.mjs` are absent.
