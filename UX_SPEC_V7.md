# Wave 7 Spec — Guided Playground Tour, Modules Mobile Scroll Fix, Personalized Learning + Learning QA

Stack stays plain HTML/CSS/vanilla ES modules; free-only; no build step. Builds on wave 6 (beginner console, glass popups incl. always-show prototype with “Never remind me”, flashcard clue toggle, `?v=6` refs, `cleanUrls`).

## 1. Guided tour of the Programming page (detailed, visits every feature)

A step-by-step spotlight tour that walks a new user through the whole playground. Launchable from:
- `#tutTourBtn` — new button in the Input Tutorial modal actions: `Take the page tour` (closes tutorial first, restores focus appropriately, then starts tour).
- `#pageTourBtn` — new text button in `.pg-guide` next to the tutorial link: `Take the page tour →` (`data-tour-open`).

### 1.1 Mechanics (owner: `js/programming.js` + `programming.html` markup)
- Markup appended near end of body (before module script), hidden by default:
  ```html
  <div id="tourOverlay" hidden>
    <div id="tourSpot" aria-hidden="true"></div>
    <div id="tourTip" class="tour-tip" role="dialog" aria-modal="false" aria-labelledby="tourTitle" aria-describedby="tourBody">
      <p class="tour-count" id="tourStepCount">Step 1 of 12</p>
      <h2 id="tourTitle">…</h2>
      <p id="tourBody">…</p>
      <div class="tour-actions">
        <button type="button" class="btn btn-ghost btn-small" id="tourSkip">Skip tour</button>
        <button type="button" class="btn btn-ghost btn-small" id="tourBack">Back</button>
        <button type="button" class="btn btn-primary btn-small" id="tourNext">Next</button>
      </div>
    </div>
  </div>
  ```
- Steps array in JS (plain beginner copy, one idea per step). Target selectors to verify against real DOM (skip a step dynamically if its target is missing/hidden — e.g. hamburger only on mobile, nav links hidden inside collapsed mobile menu). Intended steps:
  1. Welcome — `.pg-head` (title/lead): “This is your playground…”
  2. Navigation — `.nav-links` (desktop): Home/Modules/Programming; fallback step on mobile targets `#hamburger`: “Menu — open this to move between pages.”
  3. Theme toggle — `#themeToggle`
  4. Log in — `#loginBtn` (“Coming soon — accounts will save progress anywhere.”)
  5. Language tabs — `.lang-tabs` (Dart/Python/Java/C++)
  6. Examples + Reset — `#exampleRow` (includes Reset code button rendered inside/near it; mention “needs input” examples)
  7. Code editor — `.code-editor` / `#codeInput`
  8. Keyboard hints — `#keyHint` (Tab inserts spaces, Esc leaves editor, Ctrl+Enter runs)
  9. Run — `#runBtn`
  10. Clear output — `#clearOutput`
  11. Input tutorial — `#inputTutorialBtn` (“Stuck on input? This button explains it.”)
  12. Console + typing box — `#output` (terminal area + prompt line; “when your program asks a question, type here and press Enter”)
- Spotlight: `#tourSpot` is a fixed-position outline box over the target (transparent center) using a large box-shadow dim (`box-shadow: 0 0 0 9999px rgba(20,33,61,.45)`) + accent border; `pointer-events:none`. Position/size recomputed from `getBoundingClientRect()` on step change, scroll (capture), and resize. Target scrolled into view first (`scrollIntoView({block:'nearest'})`) then measured after a tick.
- Tooltip `#tourTip`: positioned near target (below if room, else above; clamped to viewport with 12px margins). On ≤640 it becomes a bottom sheet (`left/right:12px; bottom:12px; top:auto`). Never taller than viewport; no h-overflow.
- Flow: Next advances (label `Done` on last step → ends tour); Back goes previous (disabled/hidden on first); Skip tour ends immediately; Esc ends. Focus moves to `#tourNext` on each step; focus is **not** hard-trapped (tour is non-modal) but Tab cycles within tooltip buttons reasonably; on end/skip/Esc restore focus to the launcher (`#tutTourBtn` if launched from modal — note modal closed, so restore to `#inputTutorialBtn` or `#pageTourBtn` as appropriate; simplest robust: remember launcher element, if it's inside the now-hidden tutorial modal, restore to `#inputTutorialBtn`).
- While tour active: `#tourOverlay` visible; body scroll lock NOT applied; prototype/login glass dialogs are inert-closed states unaffected (tour launch closes tutorial modal first via existing closeModal(false)-style path). If a glass dialog is open, tour buttons are inert/unreachable anyway.
- Persist `ml-tour-seen-v1=1` on Done (guarded try/catch) — informational only, tour can be relaunched anytime; do not auto-open.
- Reduced motion: no smooth-scroll animation when `prefers-reduced-motion` (use `behavior:'auto'`), CSS transitions off (agent 2).

### 1.2 CSS (owner: `css/programming.css`)
- `#tourOverlay{position:fixed;inset:0;z-index:970}` (below glass 980, above nav 900); `[hidden]` none.
- `#tourSpot{position:fixed;border:2px solid var(--accent-text);box-shadow:0 0 0 9999px rgba(20,33,61,.45);pointer-events:none;transition:top/left/width/height .25s var(--ease)}` (sharp corners, offset by -2px via margin or inset calc — keep simple: position from rect with -4px padding box).
- `.tour-tip` paper card (solid paper, border line-strong, top accent 4px like glass), padding 18-20px, max-width 360px; `.tour-count` accent-text small bold uppercase; `h2` 18px; `p` 13.5px muted lh1.6; `.tour-actions` flex gap8, Skip margin-right:auto.
- Mobile ≤640: tip bottom sheet full-width-12px; spot still tracks target.
- Focus-visible outlines; reduced-motion: spot/tip transitions none.

## 2. Modules mobile scroll fix (owner: `js/modules.js` + `css/modules.css` only)

Bug: on mobile, clicking a module/subject/lesson/topic control in Modules jumps the page to the very top (`scrollY=0`), losing the user’s place.

- First reproduce at 390/360 (CDP): Modules page → click subject selector/pills, term tabs, lesson tabs, topic tabs, path steps, lab tabs, flashcard/quiz controls; record `window.scrollY` and active element before/after each. Identify culprit(s): any `window.scrollTo(0,0)`, `scrollIntoView({block:'start'})` against document top under fixed nav, `focus()` without `preventScroll`, or re-render resetting scroll.
- Fix rule: **in-page control changes must not reset window scroll to top.** Preserve current `scrollY` for within-view switches (term/lesson/topic/lab/flashcard/quiz). When a *new subject* is chosen from the subject selector and the detail pane top is below the fold on mobile, scroll only enough to bring the detail heading under the sticky nav into view (`block:'start'` on the detail container with `scroll-margin-top` var(--nav-h)+12px, or computed offset) — never to `0` unless the detail is already above the fold. Desktop behavior unchanged.
- Keep existing focus management (focus restored to equivalent control after renders) but ensure programmatic focus uses `preventScroll:true` where the code already scrolls deliberately, so focus + scroll don't fight.
- If CSS `scroll-margin-top` on the detail pane is the clean fix, add it in modules.css (scoped, no global changes).
- Verify: mobile clicks listed above keep `scrollY` (or land at detail top ≈ nav offset, not 0) with the clicked control/DOM state correct; desktop 1440 unchanged; no console errors. Also spot-check Home subject-card click → Modules load (top-of-page on fresh navigation is correct there).

## 3. Personalized learning (landing page; owner: `index.html`, `js/home.js`, `css/home.css`, `js/progress.js`)

Add a personalized panel on Home between hero and subjects grid:
```html
<section id="personalPanel" class="personal-panel" aria-labelledby="personalTitle">
  <p class="kicker">For you</p>
  <h2 id="personalTitle">Your learning, personalized.</h2>
  <p id="personalSummary">…</p>
  <div class="learn-level" role="group" aria-label="Your current level">
    <button type="button" class="level-btn" data-level="beginner" aria-pressed="true">Beginner</button>
    <button type="button" class="level-btn" data-level="intermediate" aria-pressed="false">Intermediate</button>
    <button type="button" class="level-btn" data-level="expert" aria-pressed="false">Expert</button>
  </div>
  <div id="personalSuggestions" class="personal-suggestions"></div>
</section>
```
- Level stored in `localStorage` key `ml-learn-level-v1` (guarded try/catch; default `beginner`); buttons toggle `aria-pressed`, re-render suggestions immediately.
- Add exported helper in `progress.js`: `getPersonalizedTips(subjectsIndex, level)` (defensive; accepts the lightweight index counts) returning `{ startedCount, totalPctAvg?, focusSubject, suggestions: [{subjectId, term, view, title, blurb, href}] }`. Rules:
  - No progress yet: beginner → suggest starting Prelim lessons of Mobile/Python (first LEC+LAB subjects) + “try flashcards after each lesson”; intermediate → suggest a Prelim lesson + its quiz; expert → suggest Labs/Templates view of a programming subject.
  - With progress: focus = started subject with lowest overall % (tie → first), suggestions: (1) continue/finish focus subject Prelim lessons, (2) review its flashcards (`view=flashcards`), (3) try its quiz or lab (`view=quiz` / `view=lab` for LEC+LAB, lessons for LEC). Expert copy emphasizes labs/templates + quiz; beginner copy emphasizes lessons→flashcards order. Hrefs follow existing deep-link format `modules.html?subject=…&term=prelim&view=…`.
- `home.js` renders summary + up to 3 suggestion cards (title, blurb, link styled like subject cards mini). Corrupt/missing progress → fallback copy, never throws. Panel must render sensibly before/without JS data (static summary text in HTML is fine).
- CSS in home.css: panel paper-soft section like other home sections, level buttons segmented (accent-text active state, 44px coarse), suggestion cards grid 3→1 mobile, no overflow 390/360, dark-safe tokens.
- Bump home refs `?v=6`→`?v=7` (index.html only here; other HTML owners bump theirs).

## 4. Learning-effectiveness QA + amendments (agent 4, temp findings; agent 7 covers browser angles)

Agent 4 reviews Modules as a learning product for a **complete beginner** and an **expert**, across all 6 subjects/views (lessons/topics/visuals, flashcards+clue, quiz, labs incl. Templates, search, progress/path). Deliver ranked amendments list (what's missing/weak for each persona, with concrete fixes), distinguishing: quick wins implementable now vs roadmap items. The lead may implement small quick wins after reports; personalization (§3) is already spec'd regardless.

## 5. Ownership (wave 7, 10 subagents)
1. `js/programming.js` + `programming.html` — guided tour JS/markup (§1.1), `?v=7` programming refs. No CSS edits.
2. `css/programming.css` — tour styles (§1.2).
3. `js/modules.js` + `css/modules.css` — mobile scroll fix only (§2).
4. Modules learning-effectiveness reviewer — temp only, findings + amendments list (§4).
5. `index.html` + `js/home.js` + `css/home.css` + `js/progress.js` — personalization panel + level + tips helper (§3), `?v=7` index refs.
6. Programming tour QA — temp only (tour flow, targets, mobile/desktop, proto interplay).
7. Modules browser QA — temp only (scroll fix verification across views/subjects + learning flows smoke).
8. Whole-site QA harness owner — temp only (`qa-wave5`): tour presence/flow, personalization panel/levels, scroll-fix smoke expectations, regressions (popups, clue, footers, deploy). Final run at end.
9. Accessibility + performance reviewer — temp only (tour focus/ARIA/contrast, personalization semantics, scroll/focus interplay, payload).
10. Docs + deploy owner — `README.md`, `QOL_IDEAS.md`, `UX_SPEC_V7.md` appendix; `vercel.json`/`_headers`/`.vercelignore` validation; `modules.html` + `404.html` ref bump `?v=6`→`?v=7` (only file edits allowed there); deploy-payload re-simulation.

## 6. Verification
- `node --check` all changed JS; CSS braces balanced; refs resolve.
- Tour: launch from modal button and guide link; every step visible/targeted at 1440 and 390 (mobile skips hidden nav-links, shows hamburger step); Next/Back/Skip/Esc/Done; spotlight tracks on scroll/resize; focus restore; proto interplay (tour after dismissing proto); no overflow; console clean.
- Scroll fix: mobile clicks (§2 list) no longer jump to `scrollY=0`; desktop unchanged.
- Personalization: fresh state, seeded progress states (partial, weakest-subject logic), level switching persists + re-renders, corrupt storage fallback, links resolve, 390 no overflow.
- Whole-site harness updated & green (incl. wave-6 checks: popups with never-remind semantics updated, clue toggle, footers); mobile 390/360 no h-overflow anywhere new.

## 7. Wave-7 notes

Shipped summary (docs/deploy owner, wave 7):

- **Guided page tour (§1):** Programming-page spotlight tour (`#tourOverlay`/`#tourSpot`/`#tourTip`) launched from `#tutTourBtn` in the Input Tutorial modal (tutorial closes first) or `#pageTourBtn` ("Take the page tour →") in `.pg-guide`. Steps cover every control — head/welcome, navigation (hamburger fallback on mobile), theme toggle, Log in, language tabs, examples + Reset, editor, keyboard hints, Run, Clear output, Input tutorial, console + typing box — skipping missing/hidden targets. Next/Back (Done on last), Skip tour, and `Esc` end it; focus moves to Next per step (non-modal, not hard-trapped) and restores to the launcher on end. Completion persists `ml-tour-seen-v1=1` (informational only; never auto-opens, relaunchable anytime). Reduced-motion: no smooth scroll/spot transition.
- **Modules mobile scroll fix (§2):** in-page Modules control changes (subject selector/pills, term/lesson/topic tabs, path steps, lab tabs, flashcard/quiz) no longer jump to `scrollY=0`. Within-view switches preserve scroll (deliberate-scroll focus uses `preventScroll`); a new subject scrolls only to the detail heading under the sticky nav (`scroll-margin-top`), never to `0` unless already there. Desktop unchanged; fresh navigation still lands at top.
- **Personalized Home panel (§3):** `#personalPanel` between hero and subjects grid, with Beginner/Intermediate/Expert level selector persisted on-device in `ml-learn-level-v1` (default Beginner, guarded fallback) and up to three recommendation cards from `getPersonalizedTips(subjectsIndex, level)` in `js/progress.js`: no progress → level-based starters (Beginner Prelim lessons→flashcards, Intermediate lesson+quiz, Expert labs/templates); with progress → focus = started subject with lowest overall % (first on ties), suggesting its Prelim lessons, flashcards, then quiz/lab. Corrupt/missing progress falls back without throwing.
- **Cache bust:** CSS/JS refs bumped `?v=6` → `?v=7` on all pages (`index.html`/`programming.html` by their owners; `modules.html`/`404.html` by the docs/deploy owner). `.vercelignore` now also excludes this spec (`UX_SPEC_V7.md`); previous exclusions incl. `SCALABILITY_ROADMAP.md` kept. `vercel.json` (`cleanUrls:true`, `trailingSlash:false`, cache + security headers) and `_headers` parity re-validated; `robots.txt` allow-all and `.nojekyll` confirmed present.
- **Semantics amendments:** prototype popup — shown on **every** Programming visit unless **Never remind me** is checked, which alone persists `ml-proto-never-v1` (dismiss via ×/Got it/backdrop/`Esc`, or the Input-tutorial shortcut, persists only if checked). This amends the wave-6 once-per-browser/`ml-proto-seen-v1` wording wherever it appeared in owned docs (README/QOL); the tour's `ml-tour-seen-v1` is completion bookkeeping only and does not gate relaunch.
- **QA caveat:** browser/harness verification for wave 7 (tour flow at 1440/390, scroll-fix clicks, personalization states, whole-site harness) is owned by the QA agents and the final lead harness run; this appendix records shipped intent and doc/deploy changes, and docs intentionally quote no pass counts. Where QA reports a discrepancy, the harness result wins over this summary.
