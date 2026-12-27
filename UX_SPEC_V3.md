# Wave 3 Addendum (lead-authored)

Read `UX_SPEC.md` + `UX_SPEC_V2.md` first for architecture/contracts. This addendum overrides where it differs. Stack stays plain HTML/CSS/vanilla ES modules, no build, no dependencies, free-only.

## 1. Wave-3 changes

1. **Java lab installation uses Apache NetBeans IDE** (not VS Code). Update `js/data/subjects/java.js` labLessons: the 2 `Installation` tutorials should cover installing the JDK + Apache NetBeans IDE and creating/running a Java project in NetBeans. Remove any VS Code mentions in that file. Keep 2 `Laboratory` lessons. Keep format `LEC + LAB`, topics/visuals/flashcards/quiz intact.
2. **C++ lab installation uses Code::Blocks** (not VS Code). Update `js/data/subjects/cpp.js` labLessons: 2 `Installation` tutorials covering installing Code::Blocks with a C++ compiler (MinGW on Windows; system compiler/Code::Blocks on macOS/Linux) and creating/building/running a C++ console project in Code::Blocks. Remove any VS Code mentions in that file. Keep 2 `Laboratory` lessons and everything else intact.
3. **Pictures for visualizations.** Each `.viz` gets a small illustrative picture (flat SVG, palette `#14213D`, `#F4EDE0`, `#FF6B5B` only; no gradients, no external URLs) via `<img class="viz-art" src="assets/viz/<type>.svg" alt="" aria-hidden="true">` inside `.viz-head`. Files: `assets/viz/flow.svg`, `layers.svg`, `cards.svg`, `compare.svg`, `sort.svg`, `order.svg`, `trace.svg`, `fallback.svg` (square viewBox, e.g. 0 0 64 64, bold Swiss geometric illustration per type). Unknown/missing type uses `fallback.svg`.
4. **Remove the "Visual" tag text from all visuals.** No `.viz-tag` element / no "Visual" label text anywhere in rendered visuals. `.viz-head` now contains: `img.viz-art`, `span.viz-title`, `span.viz-hint` (optional).
5. **Programming playground: program input lives inside the console**, not in the sidebar/top.
   - Remove the sidebar panel with `#stdinInput`.
   - Inside `.console-wrap`, wrap the console output and the input row in one shell. The output stays `#output.console`; the input is a clearly labeled bottom row inside the same console panel:
     ```html
     <div class="console-shell">
       <div id="output" class="console" role="region" aria-label="Program output" tabindex="0">...</div>
       <div class="console-input">
         <label class="console-input-label" for="stdinInput">Input</label>
         <textarea id="stdinInput" class="console-input-field" ... rows="2" placeholder="Type program input here — sent as stdin when you press Run"></textarea>
       </div>
     </div>
     ```
     (Keep id `stdinInput`; exact extra classes are yours to style. No input panel at the top/side.)
   - Examples that need input still fill `#stdinInput` automatically; Run sends its value as `stdin`. Keep Judge0 (90/92/62/54), localStorage `ml-playground-v1`, Tab/Ctrl+Enter, error handling, anti-flash theme script (head, before CSS), favicon link.
6. **Subtle credit** “Developed by Jiro Santillan” at the bottom of every page:
   ```html
   <p class="credit">Developed by <span>Jiro Santillan</span></p>
   ```
   - Landing page: inside the existing footer.
   - Modules page and Programming page: add after `</main>` (before the module script):
     `<footer class="credit-footer"><p class="credit">Developed by <span>Jiro Santillan</span></p></footer>`
   - Lead's `css/base.css` defines `.credit` (small, muted, letter-spaced) and `.credit-footer` (centered, subtle, hairline top border, `position:relative;z-index:1`).
7. **Browser logo = just an orange box.** `favicon.svg` becomes a single solid orange/coral square (`#FF6B5B`) with square corners, nothing else. Keep `<link rel="icon" type="image/svg+xml" href="favicon.svg">` in all three pages.
8. **Clean output, zero bugs.** No `console.log`, debug leftovers, broken links, or validator errors; keep all existing features working.

## 2. File ownership wave 3

- Agent 1: `js/data/subjects/java.js`
- Agent 2: `js/data/subjects/cpp.js`
- Agent 3: `assets/viz/flow.svg`, `assets/viz/layers.svg`, `assets/viz/cards.svg`, `assets/viz/compare.svg`
- Agent 4: `assets/viz/sort.svg`, `assets/viz/order.svg`, `assets/viz/trace.svg`, `assets/viz/fallback.svg`
- Agent 5: `js/modules.js`, `modules.html` (render `.viz-art` pictures, remove `.viz-tag`/“Visual” text, add credit footer on modules.html)
- Agent 6: `css/modules.css` (style `.viz-art`, `.viz-head` without tag, cleanup `.viz-tag` rules, any small polish)
- Agent 7: `programming.html`, `js/programming.js`, `css/programming.css` (console-contained input, credit footer, verify live runs)
- Agent 8: `index.html`, `js/home.js`, `css/home.css` (subtle credit inside footer; no regressions)
- Agent 9: QA automation in temp directory only (no project files until lead follow-up run)
- Agent 10: `favicon.svg` (orange box), `css/base.css` (`.credit`, `.credit-footer`), `README.md` (reflect wave-3 changes, keep free-deploy section)

## 3. Verification

- `node --check` all touched JS; CSS braces balanced; all local refs exist (`assets/viz/*.svg`).
- Content check: java.js mentions NetBeans and no "VS Code"; cpp.js mentions Code::Blocks and no "VS Code"; labLessons still 2 Installation + 2 Laboratory, schema intact.
- Browser check: `.viz-tag` absent; every visual includes `img.viz-art` loading `assets/viz/<type>.svg`; programming console contains `#stdinInput` inside `.console-wrap` and the sidebar no longer has stdin; credit text visible on all 3 pages; dark mode persists without flash; no console errors.
