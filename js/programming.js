/* ============================================================
   PROGRAMMING PAGE (programming.html) — in-browser playground
   Write and run Dart, Python, Java, and C++ through Judge0 CE.
   Handles shared nav/theme init, language tabs, examples,
   localStorage persistence, and a readable output console.
   ============================================================ */

import { initTheme } from './theme.js';
import { initMobileNav } from './utils.js';
import { initProgressSync } from './progress.js';

initTheme(document.getElementById('themeToggle'));
initMobileNav(document.getElementById('navLinks'), document.getElementById('hamburger'));

const STORAGE_KEY = 'ml-playground-v1';
const JUDGE0_URL = 'https://ce.judge0.com/submissions?wait=true&fields=status,stdout,stderr,compile_output,time,memory';
const RUN_LABEL = '▶ Run code';
const RUNNING_LABEL = 'Running…';
const WAIT_LABEL = 'Waiting for input…';
const COPY_LABEL = 'Copy code';
const COPIED_LABEL = 'Copied!';
const COPY_RESET_MS = 1800;
const REQUEST_TIMEOUT_MS = 60000;
const SAMPLE_STDIN = '4 8 15 16 23 42';
const PROMPT_IDLE_PLACEHOLDER = 'Type input while it runs';
const PROMPT_ACTIVE_PLACEHOLDER = 'Type value and press Enter';

/* ---------- Language configurations ---------- */
const LANGUAGES = {
  dart: {
    name: 'Dart',
    fileName: 'main.dart',
    runtime: 'Dart 2.19',
    note: 'Programs start at void main(). Null safety is on, so declare variables with var, final, or an explicit type.',
    languageId: 90,
    starter: `void main() {
  print('Hello, world!');
}`,
    examples: [
      {
        name: 'Hello world',
        code: `void main() {
  print('Hello, world!');
}`,
      },
      {
        name: 'Sum with input',
        stdin: SAMPLE_STDIN,
        code: `import 'dart:io';

void main() {
  final line = stdin.readLineSync() ?? '';
  final parts = line.trim().split(RegExp(r'\\s+'));
  var count = 0;
  var total = 0;
  for (final part in parts) {
    if (part.isEmpty) continue;
    total += int.parse(part);
    count++;
  }
  print('Count: $count');
  print('Sum: $total');
}`,
      },
      {
        name: 'FizzBuzz',
        code: `void main() {
  for (var n = 1; n <= 15; n++) {
    if (n % 15 == 0) {
      print('FizzBuzz');
    } else if (n % 3 == 0) {
      print('Fizz');
    } else if (n % 5 == 0) {
      print('Buzz');
    } else {
      print(n);
    }
  }
}`,
      },
    ],
  },

  python: {
    name: 'Python',
    fileName: 'main.py',
    runtime: 'Python 3.11',
    note: 'Python is a script and runs from top to bottom. Read input with input() or sys.stdin.read().',
    languageId: 92,
    starter: `print("Hello, world!")`,
    examples: [
      {
        name: 'Hello world',
        code: `print("Hello, world!")`,
      },
      {
        name: 'Sum with input',
        stdin: SAMPLE_STDIN,
        code: `import sys

parts = sys.stdin.read().split()
numbers = [int(part) for part in parts]
total = sum(numbers)
print(f"Count: {len(numbers)}")
print(f"Sum: {total}")`,
      },
      {
        name: 'FizzBuzz',
        code: `for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)`,
      },
    ],
  },

  java: {
    name: 'Java',
    fileName: 'Main.java',
    runtime: 'OpenJDK 13',
    note: 'The file must declare public class Main with a static void main(String[] args) entry point.',
    languageId: 62,
    starter: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}`,
    examples: [
      {
        name: 'Hello world',
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}`,
      },
      {
        name: 'Sum with input',
        stdin: SAMPLE_STDIN,
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = 0;
        int total = 0;
        while (scanner.hasNextInt()) {
            total += scanner.nextInt();
            count++;
        }
        System.out.println("Count: " + count);
        System.out.println("Sum: " + total);
        scanner.close();
    }
}`,
      },
      {
        name: 'FizzBuzz',
        code: `public class Main {
    public static void main(String[] args) {
        for (int n = 1; n <= 15; n++) {
            if (n % 15 == 0) {
                System.out.println("FizzBuzz");
            } else if (n % 3 == 0) {
                System.out.println("Fizz");
            } else if (n % 5 == 0) {
                System.out.println("Buzz");
            } else {
                System.out.println(n);
            }
        }
    }
}`,
      },
    ],
  },

  cpp: {
    name: 'C++',
    fileName: 'main.cpp',
    runtime: 'GCC 9.2 · C++17',
    note: 'Include the headers you use (#include <iostream>, <vector>, …) and define int main().',
    languageId: 54,
    starter: `#include <iostream>

int main() {
    std::cout << "Hello, world!" << std::endl;
    return 0;
}`,
    examples: [
      {
        name: 'Hello world',
        code: `#include <iostream>

int main() {
    std::cout << "Hello, world!" << std::endl;
    return 0;
}`,
      },
      {
        name: 'Sum with input',
        stdin: SAMPLE_STDIN,
        code: `#include <iostream>

int main() {
    int value;
    int count = 0;
    int total = 0;
    while (std::cin >> value) {
        total += value;
        count++;
    }
    std::cout << "Count: " << count << std::endl;
    std::cout << "Sum: " << total << std::endl;
    return 0;
}`,
      },
      {
        name: 'FizzBuzz',
        code: `#include <iostream>

int main() {
    for (int n = 1; n <= 15; n++) {
        if (n % 15 == 0) {
            std::cout << "FizzBuzz" << std::endl;
        } else if (n % 3 == 0) {
            std::cout << "Fizz" << std::endl;
        } else if (n % 5 == 0) {
            std::cout << "Buzz" << std::endl;
        } else {
            std::cout << n << std::endl;
        }
    }
    return 0;
}`,
      },
    ],
  },
};

/* ---------- DOM references ---------- */
const codeInput = document.getElementById('codeInput');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const copyCodeLive = document.getElementById('copyCodeLive');
const runBtn = document.getElementById('runBtn');
const clearBtn = document.getElementById('clearOutput');
const output = document.getElementById('output');
const consoleLog = document.getElementById('consoleLog');
const consolePrompt = document.getElementById('consolePrompt');
const consolePromptSign = document.getElementById('consolePromptSign');
const consolePromptLabel = document.getElementById('consolePromptLabel');
const consolePromptStep = document.getElementById('consolePromptStep');
const consolePromptHelp = document.getElementById('consolePromptHelp');
const consoleInput = document.getElementById('consoleInput');
const consoleLive = document.getElementById('consoleLive');
const runStatus = document.getElementById('runStatus');
const runStatusText = document.getElementById('runStatusText');
const consoleMeta = document.getElementById('consoleMeta');
const editorLang = document.getElementById('editorLang');
const editorFile = document.getElementById('editorFile');
const runtimeNote = document.getElementById('runtimeNote');
const editorPanel = document.getElementById('editorPanel');
const exampleRow = document.getElementById('exampleRow');
const tabs = Array.from(document.querySelectorAll('.lang-tab'));

let inputWait = null;
let lastInputRun = null;
let suggestedInput = '';
let copyResetTimer = null;

/* ---------- Persistence ---------- */
function loadState() {
  const code = {};
  Object.keys(LANGUAGES).forEach((key) => { code[key] = LANGUAGES[key].starter; });
  const saved = { lang: 'dart', code, running: false };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return saved;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return saved;

    if (typeof parsed.selected === 'string' && Object.prototype.hasOwnProperty.call(LANGUAGES, parsed.selected)) {
      saved.lang = parsed.selected;
    }
    if (parsed.code && typeof parsed.code === 'object') {
      Object.keys(LANGUAGES).forEach((key) => {
        if (typeof parsed.code[key] === 'string') saved.code[key] = parsed.code[key];
      });
    }
  } catch (err) {
    // Corrupt JSON or blocked localStorage: fall back to starter code.
  }
  return saved;
}

const state = loadState();

// Deep-link handoff from Modules ("Open in Programming"): ?lang=python&code=…
// Applied after loadState so it also works for users with no saved playground state yet.
try {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get('lang');
  const code = params.get('code');
  if (lang && Object.prototype.hasOwnProperty.call(LANGUAGES, lang)
    && typeof code === 'string' && code.trim() !== '' && code.length <= 20000) {
    state.lang = lang;
    state.code[lang] = code;
    saveState();
    const clean = new URL(window.location.href);
    clean.searchParams.delete('lang');
    clean.searchParams.delete('code');
    window.history.replaceState(null, '', clean.pathname + clean.search + clean.hash);
  }
} catch (err) { /* ignore malformed deep links */ }

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      selected: state.lang,
      code: state.code,
    }));
  } catch (err) {
    // Storage unavailable or full: keep working in memory.
  }
}

/* ---------- Small helpers ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function setText(node, text) {
  if (node) node.textContent = text;
}

/* ---------- Input detection (source heuristics, per language) ----------
   Returns ordered prompts: [{ label }]. Comments are stripped first, and
   string contents are masked when looking for input constructs so that
   e.g. print("input()") is not mistaken for a read. Never throws.
   ---------------------------------------------------------------------- */
const PY_LITERAL_SRC = String.raw`(?:[rRbBuUfF]{0,2})(?:'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")`;
const C_LITERAL_SRC = String.raw`(?:r|R)?(?:'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")`;
const PY_STRING_CHECK = new RegExp(PY_LITERAL_SRC);

function isCodeAt(code, index) {
  return Boolean(code) && index >= 0 && index < code.length && code[index] !== ' ' && code[index] !== '\n' && code[index] !== '\r';
}

// Removes comments from both views and masks string literals in `code`.
// Positions stay aligned with the original source, so matches can be mapped.
function stripSource(source, lang) {
  const src = String(source == null ? '' : source);
  const clean = src.split('');
  const code = src.split('');
  const n = src.length;
  const python = lang === 'python';

  const blankBoth = (from, to) => {
    for (let k = from; k < to; k++) {
      if (src[k] !== '\n' && src[k] !== '\r') {
        clean[k] = ' ';
        code[k] = ' ';
      }
    }
  };
  const blankCode = (from, to) => {
    for (let k = from; k < to; k++) {
      if (src[k] !== '\n' && src[k] !== '\r') code[k] = ' ';
    }
  };

  let i = 0;
  while (i < n) {
    const c = src[i];
    const next = src[i + 1];

    if (python && c === '#') {
      let j = i;
      while (j < n && src[j] !== '\n') j++;
      blankBoth(i, j);
      i = j;
      continue;
    }
    if (!python && c === '/' && next === '/') {
      let j = i;
      while (j < n && src[j] !== '\n') j++;
      blankBoth(i, j);
      i = j;
      continue;
    }
    if (!python && c === '/' && next === '*') {
      let j = i + 2;
      while (j < n && !(src[j] === '*' && src[j + 1] === '/')) j++;
      j = Math.min(n, j + 2);
      blankBoth(i, j);
      i = j;
      continue;
    }

    if (c === '"' || c === "'" || (lang === 'dart' && c === '`')) {
      const triple = (c === '"' || c === "'") && src[i + 1] === c && src[i + 2] === c;
      const isRaw = lang === 'dart' && (i > 0 && (src[i - 1] === 'r' || src[i - 1] === 'R')) && !/[A-Za-z0-9_$]/.test(src[i - 2] || '');
      let j = i + (triple ? 3 : 1);
      let closed = false;
      while (j < n) {
        if (!isRaw && src[j] === '\\') {
          j += 2;
          continue;
        }
        if (triple) {
          if (src[j] === c && src[j + 1] === c && src[j + 2] === c) {
            j += 3;
            closed = true;
            break;
          }
          j++;
        } else {
          if (src[j] === c) {
            j += 1;
            closed = true;
            break;
          }
          if (src[j] === '\n' && lang !== 'dart') break;
          if (src[j] === '\n' && lang === 'dart' && c !== '`') {
            // Dart single-line strings cannot span lines; bail out defensively.
            break;
          }
          j++;
        }
      }
      j = Math.min(j, n);
      if (closed) blankCode(i, j);
      i = j > i ? j : i + 1;
      continue;
    }
    i++;
  }
  return { clean: clean.join(''), code: code.join('') };
}

// Extracts the text of a quoted string literal (not the surrounding quotes).
function decodeLiteral(raw) {
  const full = String(raw == null ? '' : raw).trim();
  const rawPrefix = /^[rR](?=['"])/.test(full);
  let text = rawPrefix ? full.slice(1) : full.replace(/^[rRbBuUfF]{1,2}(?=['"])/, '');
  if (text.startsWith('"""') && text.endsWith('"""') && text.length >= 6) text = text.slice(3, -3);
  else if (text.startsWith("'''") && text.endsWith("'''") && text.length >= 6) text = text.slice(3, -3);
  else if ((text.startsWith('"') || text.startsWith("'") || text.startsWith('`')) && text.length >= 2) text = text.slice(1, -1);
  else return '';
  if (!rawPrefix) {
    text = text
      .replace(/\\[nrt]/g, ' ')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\');
  }
  return text.replace(/[\r\n\t]+/g, ' ').trim();
}

// Returns the nearest preceding literal (largest index < pos within window)
// for the first pattern that matches: null if none matched, otherwise the label.
function lastPrecedingLiteral(clean, code, pos, windowLen, patterns) {
  const start = Math.max(0, pos - windowLen);
  for (let p = 0; p < patterns.length; p++) {
    const re = new RegExp(patterns[p], 'g');
    re.lastIndex = start;
    let found = false;
    let last = '';
    let m;
    while ((m = re.exec(clean)) !== null) {
      if (m.index >= pos) break;
      if (!isCodeAt(code, m.index)) continue;
      found = true;
      last = m[1] || '';
      if (m[0].length === 0) re.lastIndex++;
    }
    if (found) return decodeLiteral(last);
  }
  return null;
}

function normalizeLabel(label) {
  const text = String(label == null ? '' : label).trim();
  return text || 'Input';
}

function findMatchingParen(code, openIndex) {
  let depth = 0;
  for (let k = openIndex; k < code.length; k++) {
    const ch = code[k];
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) return k;
    }
  }
  return -1;
}

// Returns how many times a Python input( call should be asked: N when the call
// sits inside a simple `for <var> in range(N):` block with an integer literal
// (capped at 20), otherwise 1. Defensive: malformed/unclosed code returns 1.
function pythonRangeRepeat(masked, lineStarts, pos) {
  if (!lineStarts.length) return 1;
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lineStarts[mid] <= pos) lo = mid;
    else hi = mid - 1;
  }
  const line = lo;
  const lineStartOf = (idx) => (idx < lineStarts.length ? lineStarts[idx] : masked.length);
  const lineText = (idx) => masked.slice(lineStartOf(idx), (idx + 1 < lineStarts.length ? lineStarts[idx + 1] - 1 : masked.length));
  const indentOf = (idx) => {
    const text = masked.slice(lineStartOf(idx));
    let col = 0;
    for (let k = 0; k < text.length; k++) {
      const ch = text[k];
      if (ch === ' ') col++;
      else if (ch === '\t') col += 4 - (col % 4);
      else break;
    }
    return col;
  };
  const repeatFor = (digits) => {
    const n = parseInt(digits, 10);
    // Only small integer literals 1–20 are expanded; anything else stays one prompt.
    if (!Number.isFinite(n) || n < 1 || n > 20) return 1;
    return n;
  };

  // Same-line body: `for i in range(3): x = input()`
  const start = lineStartOf(line);
  const prefix = masked.slice(start, pos).trim();
  const inline = prefix.match(/^for\s+[A-Za-z_]\w*\s+in\s+range\s*\(\s*(\d+)\s*\)\s*:(.*)$/);
  if (inline) return repeatFor(inline[1]);

  let searchIndent = indentOf(line);
  for (let idx = line - 1; idx >= 0; idx--) {
    const text = lineText(idx);
    if (text.trim() === '') continue;
    const ind = indentOf(idx);
    if (ind >= searchIndent) continue;
    const trimmed = text.trim();
    const header = trimmed.match(/^for\s+[A-Za-z_]\w*\s+in\s+range\s*\(\s*(\d+)\s*\)\s*:$/);
    if (header) return repeatFor(header[1]);
    // Walk through plain nested blocks (if/with/try/...) to find an enclosing range loop.
    if (/^(?:if|elif|else|with|try|except|finally|match|case)\b[^:]*:\s*$/.test(trimmed)) {
      searchIndent = ind;
      continue;
    }
    return 1;
  }
  return 1;
}

function detectPythonPrompts(clean, code) {
  const prompts = [];
  const inputRe = /(?<![\w.$])input\s*\(/g;
  const lineStarts = [0];
  for (let k = 0; k < code.length; k++) {
    if (code[k] === '\n') lineStarts.push(k + 1);
  }
  let m;
  while ((m = inputRe.exec(code)) !== null) {
    // Ignore a function definition named input.
    const before = code.slice(Math.max(0, m.index - 12), m.index);
    if (/def\s+$/.test(before)) continue;
    const openIndex = code.indexOf('(', m.index);
    if (openIndex < 0) continue;
    const closeIndex = findMatchingParen(code, openIndex);
    const args = clean.slice(openIndex + 1, closeIndex >= 0 ? closeIndex : Math.min(clean.length, openIndex + 200));
    const lit = args.match(PY_STRING_CHECK);
    const label = lit ? normalizeLabel(decodeLiteral(lit[0])) : 'Input';
    const repeat = pythonRangeRepeat(code, lineStarts, m.index);
    for (let r = 0; r < repeat; r++) prompts.push({ label });
  }
  if (prompts.length) return prompts;

  const stdinRef = /\bsys\s*\.\s*stdin\b/.test(code);
  if (stdinRef) prompts.push({ label: 'Input' });
  return prompts;
}

function detectDartPrompts(clean, code) {
  const prompts = [];
  const readRe = /\bstdin\s*(?:\?\.|\.)\s*([A-Za-z_$][\w$]*)\s*\(/g;
  const stdoutPattern = String.raw`\bstdout\s*\.\s*(?:write|writeln)\s*\(\s*(${C_LITERAL_SRC})`;
  const printPattern = String.raw`\bprint\s*\(\s*(${C_LITERAL_SRC})\s*\)`;
  let m;
  while ((m = readRe.exec(code)) !== null) {
    const method = m[1];
    let label = 'Input';
    if (/^read/i.test(method)) {
      const found = lastPrecedingLiteral(clean, code, m.index, 200, [stdoutPattern, printPattern]);
      if (found !== null) label = normalizeLabel(found);
    }
    prompts.push({ label });
  }
  if (!prompts.length && /\bstdin\b/.test(code)) prompts.push({ label: 'Input' });
  return prompts;
}

function detectJavaPrompts(clean, code) {
  const prompts = [];
  const readRe = /\.\s*(nextLine|nextInt|nextDouble|nextFloat|nextLong|nextBoolean|next|readLine)\s*\(/g;
  const printPattern = String.raw`\bSystem\s*\.\s*out\s*\.\s*print(?:ln)?\s*\(\s*(${C_LITERAL_SRC})`;
  let m;
  while ((m = readRe.exec(code)) !== null) {
    const found = lastPrecedingLiteral(clean, code, m.index, 250, [printPattern]);
    prompts.push({ label: found !== null ? normalizeLabel(found) : 'Input' });
  }
  return prompts;
}

// Finds the innermost brace block containing `pos` and reports whether it is a loop.
function cppBraceStackIsLoop(code, pos) {
  const stack = [];
  const wordBefore = (index) => {
    let k = index;
    while (k >= 0 && /\s/.test(code[k])) k--;
    let start = k;
    while (start >= 0 && /[A-Za-z_$]/.test(code[start])) start--;
    return { word: code.slice(start + 1, k + 1), end: k };
  };
  for (let i = 0; i < pos && i < code.length; i++) {
    if (code[i] === '{') {
      let isLoop = false;
      let j = i - 1;
      while (j >= 0 && /\s/.test(code[j])) j--;
      if (j >= 0 && code[j] === ')') {
        let depth = 1;
        let k = j - 1;
        while (k >= 0 && depth > 0) {
          if (code[k] === ')') depth++;
          else if (code[k] === '(') depth--;
          k--;
        }
        const token = wordBefore(k);
        if (token.word === 'while' || token.word === 'for') isLoop = true;
      } else if (j >= 0) {
        const token = wordBefore(j);
        if (token.word === 'do') isLoop = true;
      }
      stack.push(isLoop);
    } else if (code[i] === '}') {
      stack.pop();
    }
  }
  return stack.some(Boolean);
}

function isInsideCppLoop(code, pos) {
  if (cppBraceStackIsLoop(code, pos)) return true;

  const lineStart = code.lastIndexOf('\n', pos - 1) + 1;
  const before = code.slice(lineStart, pos);

  // Chain sits in an unmatched while/for header on the same line: while (cin >> x)
  const parens = [];
  for (let i = 0; i < before.length; i++) {
    if (before[i] === '(') {
      let j = i - 1;
      while (j >= 0 && /\s/.test(before[j])) j--;
      let k = j;
      while (k >= 0 && /[A-Za-z_$]/.test(before[k])) k--;
      const word = before.slice(k + 1, j + 1);
      parens.push(word === 'while' || word === 'for');
    } else if (before[i] === ')') {
      parens.pop();
    }
  }
  if (parens.some(Boolean)) return true;

  // Single-statement loop body on the same line: for (...) cin >> arr[i]; / while (...) cin >> x;
  if (/\b(?:for|while)\s*\(.*\)\s*[^{};]*$/.test(before)) return true;
  return false;
}

// Counts `>>` operands in one `cin >> ...` chain starting at the first `>>`.
function countCinOperands(code, startPos) {
  let i = startPos;
  let ops = 0;
  let guard = 0;
  while (i < code.length && guard < 64) {
    guard++;
    while (i < code.length && /\s/.test(code[i])) i++;
    if (!(code[i] === '>' && code[i + 1] === '>')) break;
    ops++;
    i += 2;
    let paren = 0;
    let bracket = 0;
    while (i < code.length) {
      const ch = code[i];
      if (ch === '(') { paren++; i++; continue; }
      if (ch === ')') {
        if (paren === 0) break;
        paren--; i++; continue;
      }
      if (ch === '[') { bracket++; i++; continue; }
      if (ch === ']') { if (bracket > 0) bracket--; i++; continue; }
      if (paren === 0 && bracket === 0) {
        if (ch === ';' || ch === '{' || ch === '}' || ch === ',') break;
        if (ch === '>' && code[i + 1] === '>') break;
        if (ch === '\n') {
          let j = i + 1;
          while (j < code.length && /\s/.test(code[j])) j++;
          if (code[j] === '>' && code[j + 1] === '>') break;
          return ops;
        }
      }
      i++;
    }
  }
  return ops;
}

function detectCppPrompts(clean, code) {
  const found = [];
  let seq = 0;
  const coutPattern = String.raw`(?:\bstd\s*::\s*)?\bcout\s*<<\s*(${C_LITERAL_SRC})`;
  const addFind = (re, countFn) => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(code)) !== null) {
      const pos = m.index;
      const rawCount = countFn ? countFn(m, pos) : 1;
      const count = Math.max(1, Math.min(Number(rawCount) || 1, 20));
      const label = lastPrecedingLiteral(clean, code, pos, 250, [coutPattern]);
      const norm = label !== null ? normalizeLabel(label) : 'Input';
      for (let k = 0; k < count; k++) found.push({ index: pos, seq: seq++, label: norm });
      if (m[0].length === 0) re.lastIndex++;
    }
  };

  const getlineRe = /(?:\bstd\s*::\s*)?\bgetline\s*\(\s*(?:\bstd\s*::\s*)?\bcin\s*,/g;
  const cinRe = /(?:\bstd\s*::\s*)?\bcin\s*>>/g;
  const scanfRe = /(?:\bstd\s*::\s*)?\bscanf\s*\(/g;

  addFind(getlineRe);
  addFind(cinRe, (m, pos) => {
    // Chain starts at the first `>>` of this cin expression.
    const chainStart = m.index + m[0].lastIndexOf('>>');
    if (isInsideCppLoop(code, pos)) return 1;
    return countCinOperands(code, chainStart);
  });
  addFind(scanfRe);

  found.sort((a, b) => (a.index - b.index) || (a.seq - b.seq));
  if (found.length) return found.map((item) => ({ label: item.label }));

  // Bare cin / scanf reference without a countable operator: one generic prompt.
  if (/(?:\bstd\s*::\s*)?\bcin\b|\bscanf\b|\bstdin\b/.test(code)) return [{ label: 'Input' }];
  return [];
}

function detectInputPrompts(lang, source) {
  try {
    const text = String(source == null ? '' : source);
    if (!text.trim()) return [];
    const { clean, code } = stripSource(text, lang);
    let prompts;
    if (lang === 'python') prompts = detectPythonPrompts(clean, code);
    else if (lang === 'dart') prompts = detectDartPrompts(clean, code);
    else if (lang === 'java') prompts = detectJavaPrompts(clean, code);
    else if (lang === 'cpp') prompts = detectCppPrompts(clean, code);
    else prompts = [];
    return prompts.filter((item) => item && typeof item.label === 'string' && item.label.trim() !== '')
      .map((item) => ({ label: normalizeLabel(item.label) }));
  } catch (err) {
    return [];
  }
}

/* ---------- Status + console rendering ---------- */
function setStatus(text, mode) {
  setText(runStatusText, text);
  if (runStatus) {
    const value = mode || 'idle';
    runStatus.dataset.state = value;
    runStatus.dataset.status = value;
  }
}

function consoleLogEl() {
  return consoleLog || output;
}

function scrollConsoleToBottom() {
  const log = consoleLogEl();
  if (log) log.scrollTop = log.scrollHeight;
}

function resetConsole() {
  const log = consoleLogEl();
  if (!log) return;
  log.textContent = '';
  const empty = el('div', 'console-empty');
  empty.append(
    el('p', 'console-empty-title', 'Press Run to try your code'),
    el('p', 'console-empty-text', '1. Press Run. 2. If your program asks a question, type your answer in the box at the bottom and press Enter. 3. Your output appears here.')
  );
  log.appendChild(empty);
  scrollConsoleToBottom();
}

function displayPrompt(label) {
  const text = String(label == null ? '' : label).trim() || 'Input';
  return /[:?？>]$/.test(text) ? text : text + ':';
}

function setPromptActive(active, label) {
  if (!consolePrompt || !consoleInput) return;
  const on = Boolean(active);
  consolePrompt.classList.toggle('is-active', on);
  if (consolePromptSign) consolePromptSign.hidden = on;
  if (consolePromptLabel) {
    consolePromptLabel.hidden = !on;
    consolePromptLabel.textContent = on ? displayPrompt(label) : '';
    if (on) consolePromptLabel.title = displayPrompt(label);
    else consolePromptLabel.removeAttribute('title');
  }
  if (on) consoleInput.setAttribute('aria-labelledby', 'consoleInputLabel consolePromptLabel');
  else consoleInput.removeAttribute('aria-labelledby');
  if (consolePromptStep) {
    const total = on && inputWait && Array.isArray(inputWait.prompts) ? inputWait.prompts.length : 0;
    if (on && total > 1) {
      const current = Math.min(Math.max((inputWait.index || 0) + 1, 1), total);
      consolePromptStep.textContent = 'Answer ' + current + ' of ' + total;
      consolePromptStep.hidden = false;
    } else {
      consolePromptStep.textContent = '';
      consolePromptStep.hidden = true;
    }
  }
  if (consolePromptHelp) {
    if (on) {
      consolePromptHelp.textContent = (inputWait && inputWait.hint)
        ? 'Type your own answer, or press “Use suggested input”.'
        : 'Type your answer, then press Enter.';
      consolePromptHelp.hidden = false;
      consoleInput.setAttribute('aria-describedby', 'consolePromptHelp');
    } else {
      consolePromptHelp.textContent = '';
      consolePromptHelp.hidden = true;
    }
  }
  if (!on) consoleInput.removeAttribute('aria-describedby');
  consoleInput.disabled = !on;
  consoleInput.placeholder = on ? PROMPT_ACTIVE_PLACEHOLDER : PROMPT_IDLE_PLACEHOLDER;
  if (!on) {
    consoleInput.value = '';
    if (consoleLive) consoleLive.textContent = '';
  }
}

// Separate, persistent live region: announces only the current prompt (not the whole transcript).
function announcePrompt(label) {
  if (!consoleLive) return;
  const total = inputWait && Array.isArray(inputWait.prompts) ? inputWait.prompts.length : 0;
  const prefix = total > 1
    ? 'Prompt ' + Math.min((inputWait.index || 0) + 1, total) + ' of ' + total + ': '
    : 'Prompt: ';
  consoleLive.textContent = prefix + displayPrompt(label);
}

function focusConsoleInput() {
  if (!consoleInput || consoleInput.disabled) return;
  try { consoleInput.focus(); } catch (err) { /* focus is best-effort */ }
}

function focusOutput() {
  if (!output || typeof output.focus !== 'function') return;
  try { output.focus({ preventScroll: true }); } catch (err) {
    try { output.focus(); } catch (e) { /* focus is best-effort */ }
  }
}

// Bring the console into view when a result lands below the fold (desktop editor
// is tall enough that the verdict can sit just under the viewport edge).
function revealOutput() {
  if (!output || typeof output.scrollIntoView !== 'function') return;
  try { output.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } catch (err) {
    try { output.scrollIntoView(); } catch (e) { /* scrolling is best-effort */ }
  }
}

function resetRunDisplay() {
  inputWait = null;
  lastInputRun = null;
  setPromptActive(false);
  if (runBtn) {
    runBtn.disabled = false;
    runBtn.textContent = RUN_LABEL;
    runBtn.removeAttribute('aria-busy');
  }
  resetConsole();
  setStatus('Idle', 'idle');
  setText(consoleMeta, 'No run yet');
}

// Clears recovery state without wiping an unrelated result on screen.
function clearRecoveryState() {
  lastInputRun = null;
  const log = consoleLogEl();
  if (!log) return;
  log.querySelectorAll('.term-more').forEach((node) => node.remove());
}

function showConsoleRunning(cfg) {
  const log = consoleLogEl();
  if (!log) return;
  log.textContent = '';
  const box = el('div', 'console-running');
  box.append(
    el('p', 'console-running-title', 'Running your ' + cfg.name + ' program…'),
    el('p', 'console-running-text', 'Waiting for the public runner to compile and execute your code.')
  );
  log.appendChild(box);
  scrollConsoleToBottom();
}

function showConsoleNotice(title, message) {
  const log = consoleLogEl();
  if (!log) return;
  log.textContent = '';
  const box = el('div', 'console-notice');
  box.append(
    el('p', 'notice-title', title),
    el('p', 'notice-text', message)
  );
  log.appendChild(box);
  scrollConsoleToBottom();
}

function tidyOutput(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\s+$/, '');
}

function buildSection(label, text, preClass, emptyText, isError) {
  const section = el('section', 'console-section' + (isError ? ' is-error' : ''));
  section.appendChild(el('p', 'console-label', label));
  if (text) {
    section.appendChild(el('pre', 'console-pre ' + preClass, text));
  } else {
    section.appendChild(el('p', 'console-none', emptyText || 'No output.'));
  }
  return section;
}

function buildTermLine(prompt, value) {
  const row = el('div', 'term-line term-line-done');
  row.append(
    el('span', 'term-prompt', prompt),
    el('span', 'term-value', value)
  );
  return row;
}

function buildTerm(rows, fileName, status, extraClass) {
  const term = el('div', 'term' + (extraClass ? ' ' + extraClass : ''));
  const head = el('div', 'term-head');
  head.append(
    el('span', 'term-file', fileName),
    el('span', 'term-status', status)
  );
  const lines = el('div', 'term-lines');
  rows.forEach((row) => {
    lines.appendChild(buildTermLine(row.prompt, row.value));
  });
  term.append(head, lines);
  return term;
}

function appendExtraInputControl(result) {
  const more = el('div', 'term-more');
  more.appendChild(el('p', 'term-more-text', 'Program stopped early? It may need more input.'));
  const btn = el('button', 'btn btn-ghost btn-small', 'Add another input & re-run');
  btn.id = 'extraInputBtn';
  btn.type = 'button';
  btn.addEventListener('click', beginRecovery);
  more.appendChild(btn);
  result.appendChild(more);
}

// Recovery is only for runs that ran out of input (EOF-style failures), never
// for compile errors or ordinary runtime errors like ValueError on bad input.
function needsMoreInput(data, compileText) {
  if (compileText) return false;
  const hay = String((data && data.stderr) || '') + '\n' + String((data && data.stdout) || '');
  return /eoferror|\beof\b|eof when reading|end of file|unexpected end of file|nosuchelement|no such element|inputmismatch|no line found|stream closed/i.test(hay);
}

// Plain-language verdict for beginners (Judge0 codes like NZEC mean nothing to them).
function plainVerdict(desc) {
  const d = String(desc || '');
  if (/^accepted$/i.test(d)) return 'Accepted';
  if (/compilation error/i.test(d)) return "Your code didn't compile";
  if (/runtime error/i.test(d)) return 'Your program stopped with an error';
  if (/time limit/i.test(d)) return 'Your program took too long';
  if (/memory limit/i.test(d)) return 'Your program used too much memory';
  return d;
}

function renderResult(data, cfg, transcript, source) {
  const statusDesc = (data.status && data.status.description)
    ? String(data.status.description)
    : 'Unknown status';
  const statusId = data.status ? Number(data.status.id) : NaN;
  const ok = statusDesc.toLowerCase() === 'accepted' || statusId === 3;

  const stdout = tidyOutput(data.stdout);
  const stderr = tidyOutput(data.stderr);
  const compile = tidyOutput(data.compile_output);
  // Python reports syntax errors as runtime errors with empty compile_output.
  const syntaxLike = /syntaxerror|indentationerror|taberror|parsererror/i.test(String(data.stderr || '')) || /compil/i.test(statusDesc);
  const compileLike = Boolean(compile) || syntaxLike;
  const verdictLabel = plainVerdict(statusDesc);

  const metaBits = [];
  if (data.time !== null && data.time !== undefined && String(data.time).trim() !== '') {
    metaBits.push(String(data.time).trim() + ' s');
  }
  const memoryKb = Number(data.memory);
  if (data.memory !== null && data.memory !== undefined && Number.isFinite(memoryKb) && memoryKb > 0) {
    metaBits.push(memoryKb >= 1024 ? (memoryKb / 1024).toFixed(1) + ' MB' : Math.round(memoryKb) + ' KB');
  }

  if (!output) return;
  const log = consoleLogEl();
  if (!log) return;
  log.textContent = '';

  const usedInputs = Boolean(transcript && transcript.rows && transcript.rows.length);
  if (usedInputs) {
    log.appendChild(buildTerm(transcript.rows, cfg.fileName, ok ? 'finished' : 'error', ok ? 'term-done' : 'term-done is-error'));
  }

  const result = el('div', 'console-result');

  const verdict = el('div', 'console-verdict ' + (ok ? 'ok' : 'bad'));
  verdict.append(
    el('span', 'verdict-label', 'Status'),
    el('strong', 'verdict-text', verdictLabel)
  );
  if (metaBits.length) verdict.appendChild(el('span', 'verdict-meta', metaBits.join(' · ')));
  result.appendChild(verdict);

  const moreInput = usedInputs && !ok && needsMoreInput(data, compile);
  if (!ok && !moreInput) {
    const hint = el('div', 'console-hint');
    const hintText = syntaxLike && !compile
      ? 'Your code has a syntax error. Read the message below, fix your code, then press Run again.'
      : compileLike
        ? "Your code didn't compile. Check the compiler messages below, fix your code, then press Run again."
        : 'Something went wrong. Read the messages below, fix your code, then press Run again.';
    hint.appendChild(el('p', 'console-hint-text', hintText));
    result.appendChild(hint);
  }

  if (stdout || ok) {
    result.appendChild(buildSection('Output', stdout, 'is-stdout', 'No output was printed.', false));
  }

  if (compile && !ok) {
    result.appendChild(buildSection(
      'Compiler messages',
      compile,
      'is-compile' + (ok ? '' : ' is-error'),
      '',
      !ok
    ));
  }
  if (stderr) {
    result.appendChild(buildSection('Errors', stderr, 'is-error', '', true));
  }

  if (moreInput) appendExtraInputControl(result);

  log.appendChild(result);
  scrollConsoleToBottom();

  if (usedInputs) {
    lastInputRun = moreInput ? {
      cfg,
      source: typeof source === 'string' ? source : '',
      rows: transcript.rows.map((row) => ({ prompt: row.prompt, value: row.value })),
    } : null;
  } else {
    lastInputRun = null;
  }

  setText(consoleMeta, cfg.name + ' · ' + verdictLabel);
  setStatus(ok ? 'Finished' : 'Error', ok ? 'finished' : 'error');

  if (moreInput) {
    const extra = log.querySelector('#extraInputBtn');
    if (extra && typeof extra.scrollIntoView === 'function') {
      try { extra.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } catch (err) { /* best-effort */ }
    } else {
      revealOutput();
    }
  } else {
    revealOutput();
  }
}

function failRun(cfg, title, message) {
  lastInputRun = null;
  setStatus('Error', 'error');
  setText(consoleMeta, cfg.name + ' · not run');
  showConsoleNotice(title, message);
  revealOutput();
}

function httpErrorMessage(status) {
  if (status === 429) {
    return {
      title: 'Runner is busy (HTTP 429)',
      message: 'Too many runs were requested in a short time. Wait a few seconds, then press Run again.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      title: 'Runner refused the request (HTTP ' + status + ')',
      message: 'The public code runner is not accepting requests right now. Wait a moment and try again.',
    };
  }
  if (status === 502 || status === 503 || status === 504) {
    return {
      title: 'Code runner unavailable (HTTP ' + status + ')',
      message: 'The free public Judge0 CE code runner is currently down or overloaded (HTTP ' + status + '). Your code is safely saved in this browser — try again shortly, or click Copy code to run it locally in your IDE.',
    };
  }
  if (status === 408) {
    return {
      title: 'Runner timed out (HTTP 408)',
      message: 'The code runner took too long to answer. Wait a moment and press Run again.',
    };
  }
  if (status >= 500) {
    return {
      title: 'Runner unavailable (HTTP ' + status + ')',
      message: 'The free public Judge0 CE code runner had a server problem (HTTP ' + status + '). Your code is safely saved in this browser — try again shortly, or click Copy code to run it locally in your IDE.',
    };
  }
  return {
    title: 'Request failed (HTTP ' + status + ')',
    message: 'The code runner could not process this run. Check your code and try again in a moment.',
  };
}

/* ---------- Console input while the program is waiting (CLI terminal) ---------- */
function showTermRunning(cfg, transcript) {
  const log = consoleLogEl();
  if (!log) return;
  log.textContent = '';
  const term = buildTerm(transcript.rows, cfg.fileName, 'running…');
  term.appendChild(el('p', 'term-running', 'Running your ' + cfg.name + ' program…'));
  log.appendChild(term);
  scrollConsoleToBottom();
}

function renderInputWait() {
  const log = consoleLogEl();
  if (!log || !inputWait) return;
  const wait = inputWait;
  log.textContent = '';

  const term = el('div', 'term term-wait');
  const head = el('div', 'term-head');
  head.append(
    el('span', 'term-file', wait.cfg.fileName),
    el('span', 'term-status', 'running · waiting for input')
  );
  const lines = el('div', 'term-lines');
  wait.answers.forEach((answer, i) => {
    const prompt = wait.prompts[i] ? wait.prompts[i].label : 'Input';
    lines.appendChild(buildTermLine(displayPrompt(prompt), answer));
  });
  if (wait.hint && wait.answers.length === 0) {
    const hintBox = el('div', 'console-ask-hint');
    hintBox.appendChild(el('span', '', 'Suggested input: ' + wait.hint));
    const fillBtn = el('button', 'btn btn-ghost btn-small use-suggested-btn', 'Use suggested input');
    fillBtn.type = 'button';
    fillBtn.id = 'useSuggestedBtn';
    const hintValue = wait.hint;
    fillBtn.addEventListener('click', (event) => {
      if (event) event.preventDefault();
      if (!consoleInput || !inputWait) return;
      consoleInput.value = String(hintValue || '').replace(/\s+/g, ' ');
      if (consolePromptHelp) consolePromptHelp.textContent = 'Suggested input filled in — press Enter to use it.';
      focusConsoleInput();
    });
    hintBox.appendChild(fillBtn);
    lines.appendChild(hintBox);
  }
  term.append(head, lines);

  log.appendChild(term);
  scrollConsoleToBottom();
}

function currentWaitPromptLabel() {
  if (!inputWait) return 'Input';
  const current = inputWait.prompts[inputWait.index];
  return current ? current.label : 'Input';
}

function beginInputWaitUI() {
  if (!inputWait || !runBtn || !consoleInput) return;
  runBtn.disabled = true;
  runBtn.textContent = WAIT_LABEL;
  runBtn.removeAttribute('aria-busy');
  setStatus('Running…', 'running');
  setText(consoleMeta, inputWait.cfg.name + ' · waiting for input');
  renderInputWait();
  setPromptActive(true, currentWaitPromptLabel());
  announcePrompt(currentWaitPromptLabel());
  consoleInput.value = '';
  focusConsoleInput();
}

function startInputWait(cfg, source, prompts) {
  if (!runBtn || !consoleInput) return;
  inputWait = {
    cfg,
    lang: state.lang,
    source,
    prompts,
    answers: [],
    index: 0,
    hint: typeof suggestedInput === 'string' ? suggestedInput : '',
  };
  beginInputWaitUI();
}

// Recovery: keep previous answers/rows, add one extra `Input:` slot, then rerun.
function startRecoveryWait() {
  if (!runBtn || !consoleInput || !lastInputRun) return;
  const prev = lastInputRun;
  const rows = Array.isArray(prev.rows) ? prev.rows : [];
  inputWait = {
    cfg: prev.cfg,
    lang: state.lang,
    source: prev.source,
    prompts: rows.map((row) => ({ label: row.prompt })).concat([{ label: 'Input' }]),
    answers: rows.map((row) => row.value),
    index: rows.length,
    hint: '',
    recovery: true,
  };
  beginInputWaitUI();
}

function beginRecovery() {
  if (state.running || inputWait || !lastInputRun) return;
  startRecoveryWait();
}

function finishInputWait() {
  if (!inputWait) return;
  const wait = inputWait;
  const rows = wait.answers.map((value, i) => {
    const prompt = wait.prompts[i] ? wait.prompts[i].label : 'Input';
    return { prompt: displayPrompt(prompt), value };
  });
  inputWait = null;
  setPromptActive(false);
  executeRun(wait.cfg, wait.source, wait.answers.join('\n'), { rows });
}

function submitConsoleValue() {
  if (!inputWait || !consoleInput || state.running) return false;
  const value = String(consoleInput.value == null ? '' : consoleInput.value).replace(/\r/g, '');
  if (value.trim() === '') {
    consoleInput.value = ''; // clear stray spaces so they can't prepend the next answer
    if (consolePromptHelp) consolePromptHelp.textContent = 'Type an answer first, then press Enter.';
    return false; // empty / whitespace only: keep waiting
  }

  inputWait.answers.push(value);
  inputWait.index = inputWait.answers.length;
  consoleInput.value = '';

  if (inputWait.index >= inputWait.prompts.length) {
    finishInputWait();
  } else {
    renderInputWait();
    setPromptActive(true, currentWaitPromptLabel());
    announcePrompt(currentWaitPromptLabel());
    focusConsoleInput();
  }
  return true;
}

function stepBackInputWait() {
  if (!inputWait || !inputWait.answers.length) return false;
  inputWait.answers.pop();
  inputWait.index = inputWait.answers.length;
  renderInputWait();
  setPromptActive(true, currentWaitPromptLabel());
  announcePrompt(currentWaitPromptLabel());
  focusConsoleInput();
  return true;
}

function clearSuggestedInput() {
  suggestedInput = '';
  if (inputWait && inputWait.hint) {
    inputWait.hint = '';
    const log = consoleLogEl();
    const hintEl = log ? log.querySelector('.console-ask-hint') : null;
    if (hintEl) hintEl.remove();
    setPromptActive(true, currentWaitPromptLabel());
  }
}

/* ---------- Editor, examples, and language tabs ---------- */
function syncCode() {
  if (!codeInput) return;
  state.code[state.lang] = codeInput.value;
  clearSuggestedInput();
  saveState();
}

function updateLanguageUI() {
  const cfg = LANGUAGES[state.lang];

  tabs.forEach((tab) => {
    const isActive = tab.dataset.lang === state.lang;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });

  setText(editorLang, cfg.name);
  setText(editorFile, cfg.fileName);
  setText(runtimeNote, cfg.runtime + ' · ' + cfg.note);
  if (editorPanel) editorPanel.setAttribute('aria-labelledby', 'tab-' + state.lang);

  renderExamples();
}

function renderExamples() {
  if (!exampleRow) return;
  const cfg = LANGUAGES[state.lang];
  exampleRow.textContent = '';

  cfg.examples.forEach((example, index) => {
    const btn = el('button', 'example-btn');
    btn.type = 'button';
    btn.dataset.example = String(index);
    btn.title = 'Load the ' + example.name + ' example into the editor';
    btn.append(
      el('span', 'example-num', String(index + 1).padStart(2, '0')),
      el('span', 'example-name', example.name)
    );
    btn.addEventListener('click', () => applyExample(index));
    exampleRow.appendChild(btn);
  });

  const reset = el('button', 'example-btn example-btn-reset');
  reset.type = 'button';
  reset.id = 'resetCode';
  reset.title = 'Restore the starter code for ' + cfg.name;
  reset.textContent = '↺ Reset code';
  reset.addEventListener('click', resetCode);
  exampleRow.appendChild(reset);
}

function applyExample(index) {
  if (!codeInput) return;
  // While a Judge0 request is in flight, example switches are ignored so the
  // running program and console stay tied to the code that was actually sent.
  if (state.running) return;
  const cfg = LANGUAGES[state.lang];
  const example = cfg.examples[index];
  if (!example) return;

  state.code[state.lang] = example.code;
  codeInput.value = example.code;
  // Example stdin becomes a suggested-input hint; it is never pre-queued.
  suggestedInput = typeof example.stdin === 'string' ? example.stdin : '';
  if (!state.running) resetRunDisplay();
  saveState();
}

function resetCode() {
  if (!codeInput || state.running) return;
  const cfg = LANGUAGES[state.lang];
  state.code[state.lang] = cfg.starter;
  codeInput.value = cfg.starter;
  clearSuggestedInput();
  if (inputWait) resetRunDisplay();
  else clearRecoveryState();
  saveState();
}

function selectLanguage(lang) {
  if (!codeInput || state.running || !Object.prototype.hasOwnProperty.call(LANGUAGES, lang) || lang === state.lang) return;

  // Keep any unsaved edits from the current language before switching.
  state.code[state.lang] = codeInput.value;
  state.lang = lang;
  codeInput.value = state.code[lang];

  clearSuggestedInput();
  updateLanguageUI();
  if (!state.running) resetRunDisplay();
  saveState();
}

/* ---------- Run via Judge0 CE ---------- */
function runCode() {
  if (state.running || inputWait || !codeInput || !runBtn) return;

  const cfg = LANGUAGES[state.lang];
  const source = codeInput.value;

  if (!source.trim()) {
    setStatus('Error', 'error');
    setText(consoleMeta, cfg.name + ' · empty editor');
    showConsoleNotice('Nothing to run', 'Write some code in the editor first, then press Run.');
    return;
  }

  const prompts = detectInputPrompts(state.lang, source);
  if (!prompts.length) {
    executeRun(cfg, source, '');
    return;
  }
  startInputWait(cfg, source, prompts);
}

async function executeRun(cfg, source, stdin, transcript) {
  if (state.running) return;

  state.running = true;
  lastInputRun = null;
  const activeAtStart = document.activeElement;
  const moveFocusToConsole = !activeAtStart || activeAtStart === document.body || activeAtStart === runBtn || activeAtStart === consoleInput;
  runBtn.disabled = true;
  runBtn.textContent = RUNNING_LABEL;
  runBtn.setAttribute('aria-busy', 'true');
  setPromptActive(false);
  setStatus('Running…', 'running');
  setText(consoleMeta, cfg.name + ' · running…');
  if (transcript && transcript.rows && transcript.rows.length) showTermRunning(cfg, transcript);
  else showConsoleRunning(cfg);
  // Keep keyboard users anchored on the console: the prompt input and the Run
  // button are disabled while a request is in flight, which would drop focus to <body>.
  if (moveFocusToConsole) focusOutput();
  revealOutput();

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  try {
    let response;
    try {
      response = await fetch(JUDGE0_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language_id: cfg.languageId,
          source_code: source,
          stdin: typeof stdin === 'string' ? stdin : '',
        }),
        signal: controller ? controller.signal : undefined,
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        failRun(cfg, 'Runner timed out', 'The code runner did not respond within a minute. Wait a moment and press Run again.');
      } else {
        failRun(cfg, "Couldn't reach the code runner", 'Check your internet connection, then press Run again. Code cannot run while you are offline or the runner is unreachable.');
      }
      return;
    }

    if (!response.ok) {
      const info = httpErrorMessage(response.status);
      failRun(cfg, info.title, info.message);
      return;
    }

    let data;
    try {
      data = await response.json();
    } catch (err) {
      failRun(cfg, 'Unexpected response', 'The code runner sent a response that could not be read. Wait a moment and try again.');
      return;
    }

    if (!data || typeof data !== 'object' || !data.status || typeof data.status !== 'object') {
      failRun(cfg, 'Incomplete response', 'The code runner did not return a status for this run. Wait a moment and try again.');
      return;
    }

    renderResult(data, cfg, transcript, source);
  } catch (err) {
    failRun(cfg, 'Run failed', 'Something unexpected interrupted the run. Press Run to try again.');
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
    state.running = false;
    runBtn.disabled = false;
    runBtn.textContent = RUN_LABEL;
    runBtn.removeAttribute('aria-busy');
    setPromptActive(false);
    const activeAfter = document.activeElement;
    if (!activeAfter || activeAfter === document.body) focusOutput();
  }
}

function clearOutput() {
  if (state.running) return;
  resetRunDisplay();
}

function copyTextFallback(text) {
  const prevFocus = document.activeElement;
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.setAttribute('aria-hidden', 'true');
  helper.style.position = 'fixed';
  helper.style.left = '-9999px';
  helper.style.top = '0';
  document.body.appendChild(helper);
  let ok = false;
  try {
    helper.select();
    helper.setSelectionRange(0, helper.value.length);
    ok = typeof document.execCommand === 'function' && document.execCommand('copy');
  } catch (err) {
    ok = false;
  } finally {
    helper.remove();
    if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
      try { prevFocus.focus({ preventScroll: true }); } catch (err) {
        try { prevFocus.focus(); } catch (e) { /* focus is best-effort */ }
      }
    }
  }
  return ok;
}

function announceCopy(message) {
  const live = copyCodeLive || consoleLive;
  if (!live) return;
  live.textContent = '';
  live.textContent = message;
}

async function copyCode() {
  if (!codeInput || !copyCodeBtn) return;
  const text = codeInput.value;
  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch (err) {
      copied = copyTextFallback(text);
    }
  } else {
    copied = copyTextFallback(text);
  }

  if (copyResetTimer !== null) clearTimeout(copyResetTimer);
  if (copied) {
    copyCodeBtn.textContent = COPIED_LABEL;
    copyCodeBtn.dataset.copied = 'true';
    announceCopy('Code copied to clipboard.');
  } else {
    copyCodeBtn.textContent = 'Copy failed';
    delete copyCodeBtn.dataset.copied;
    announceCopy('Could not copy code automatically. Select the code and press Ctrl+C.');
  }
  copyResetTimer = setTimeout(() => {
    copyResetTimer = null;
    if (copyCodeBtn) {
      copyCodeBtn.textContent = COPY_LABEL;
      delete copyCodeBtn.dataset.copied;
    }
  }, COPY_RESET_MS);
}

/* ---------- Event wiring + initial render ---------- */
function initPlayground() {
  if (!codeInput || !runBtn || !output || !tabs.length) return;

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectLanguage(tab.dataset.lang));
    tab.addEventListener('keydown', (event) => {
      if (state.running) {
        if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key)) event.preventDefault();
        return;
      }
      let nextIndex = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex < 0) return;

      event.preventDefault();
      const nextTab = tabs[nextIndex];
      if (!nextTab) return;
      selectLanguage(nextTab.dataset.lang);
      nextTab.focus();
    });
  });

  codeInput.addEventListener('input', syncCode);
  codeInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      // Keyboard exit hatch: leave the editor so Tab moves through the run bar.
      // Run is disabled while waiting/running, so fall back to Clear output then.
      event.preventDefault();
      const nextControl = (runBtn && !runBtn.disabled) ? runBtn : clearBtn;
      if (nextControl && typeof nextControl.focus === 'function') nextControl.focus();
      else codeInput.blur();
      return;
    }
    if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const start = codeInput.selectionStart;
      const end = codeInput.selectionEnd;
      codeInput.setRangeText('  ', start, end, 'end');
      syncCode();
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      runCode();
    }
  });

  if (consolePrompt && consoleInput) {
    consolePrompt.addEventListener('submit', (event) => {
      event.preventDefault();
      if (state.running) return;
      submitConsoleValue();
    });

    consoleInput.addEventListener('keydown', (event) => {
      if (!inputWait || event.isComposing) return;
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        submitConsoleValue();
      } else if (event.key === 'Backspace' && consoleInput.value === '' && inputWait.answers.length > 0) {
        event.preventDefault();
        stepBackInputWait();
      } else if (event.key === 'Escape') {
        // Keyboard exit hatch while waiting: move focus out of the prompt WITHOUT
        // cancelling the wait (Clear output is the explicit cancel). Answers are kept.
        event.preventDefault();
        const target = (clearBtn && !clearBtn.disabled) ? clearBtn : runBtn;
        if (target && typeof target.focus === 'function') {
          try { target.focus(); } catch (err) { /* focus is best-effort */ }
        }
      }
    });
  }

  runBtn.addEventListener('click', runCode);
  if (clearBtn) clearBtn.addEventListener('click', clearOutput);
  if (copyCodeBtn) copyCodeBtn.addEventListener('click', copyCode);

  codeInput.value = state.code[state.lang];
  updateLanguageUI();
  resetRunDisplay();

  /* Progress sync only — playground code sync is an optional later phase
     (spec §3), intentionally not wired here. */
  try { initProgressSync(); } catch (err) { /* guest/offline flow unchanged */ }
}

/* ---------- Guided page tour (wave 7, UX_SPEC_V7 §1.1) ---------- */
const tourOverlay = document.getElementById('tourOverlay');
const tourSpot = document.getElementById('tourSpot');
const tourTip = document.getElementById('tourTip');
const tourStepCount = document.getElementById('tourStepCount');
const tourTitleEl = document.getElementById('tourTitle');
const tourBodyEl = document.getElementById('tourBody');
const tourLive = document.getElementById('tourLive');
const tourBackBtn = document.getElementById('tourBack');
const tourNextBtn = document.getElementById('tourNext');
const tourSkipBtn = document.getElementById('tourSkip');
const pageTourBtn = document.getElementById('pageTourBtn');

const TOUR_STEPS = [
  { selector: '.pg-head', title: 'Welcome to your playground', body: 'This is your playground — a safe place to write and run code in your browser. No account needed. This quick tour just points out each part.' },
  { selector: '.nav-links', title: 'Move between pages', body: 'These links jump to Home, Modules (your lessons), and Programming — this page. You are here now.' },
  { selector: '#hamburger', title: 'Menu', body: 'On small screens, open this menu to move between Home, Modules, and Programming.' },
  { selector: '#themeToggle', title: 'Light or dark?', body: 'Switch the page between light and dark colours. Your choice is remembered on this device.' },
  { selector: '#loginBtn', title: 'Save your progress', body: 'Sign in or create an account with email and password to sync your learning progress and customize your profile and color theme across devices.' },
  { selector: '#navUser', title: 'Your profile & theme', body: 'Open your profile anytime to update your display name, switch color templates, or log out — your learning progress syncs automatically.' },
  { selector: '.lang-tabs', title: 'Pick a language', body: 'Choose Dart, Python, Java, or C++. The starter code and the examples change to match your pick.' },
  { selector: '#exampleRow', title: 'Try an example — or Reset', body: 'Examples load ready-made code into the editor. Some examples need input — when you run them, the program will ask you questions. Reset code, in this row, restores the starter code.' },
  { selector: '.code-editor', title: 'Write your code here', body: 'Type or edit your program here. This is the code that runs when you press Run.' },
  { selector: '#keyHint', title: 'Handy keyboard shortcuts', body: 'Tab inserts 2 spaces, Esc leaves the editor, and Ctrl+Enter (or ⌘+Enter) runs your code.' },
  { selector: '#runBtn', title: 'Run your code', body: 'Press Run and we send your code to a free online runner. The results appear in the console below.' },
  { selector: '#clearOutput', title: 'Clear the console', body: 'Clear output wipes the console clean — and cancels a run that is waiting for you to type an answer.' },
  { selector: '#inputTutorialBtn', title: 'Stuck on input?', body: 'This button explains how to answer a program’s questions. Open it any time you need a refresher.' },
  { selector: '#output', title: 'The console — and typing box', body: 'Your program’s output appears here. When your program asks a question, type your answer in the box at the bottom of the console and press Enter.' },
];

let tourActive = false;
let tourIndex = 0;
let tourVisibleSteps = [];
let tourRestoreTarget = null;

function isTourTargetVisible(node) {
  if (!node || !document.contains(node)) return false;
  try {
    if (node.getClientRects().length === 0) return false;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    // offsetParent is null for display:none subtrees and for fixed-position
    // elements; rects + computed style already cover those cases, so only
    // treat a null offsetParent as hidden when the box is not fixed.
    if (node.offsetParent === null && style.position !== 'fixed') {
      // Still visible if it has a real box on screen (e.g. inside the fixed
      // nav, where some engines report a null offsetParent).
      if (rect.width <= 0 || rect.height <= 0) return false;
    }
    return true;
  } catch (err) {
    return false;
  }
}

function buildTourSteps() {
  const steps = [];
  TOUR_STEPS.forEach((step) => {
    let node = null;
    try { node = document.querySelector(step.selector); } catch (err) { node = null; }
    if (node && isTourTargetVisible(node)) {
      steps.push({ selector: step.selector, el: node, title: step.title, body: step.body });
    }
  });
  return steps;
}

function resolveTourRestoreTarget(launcher) {
  const tutorialBtn = document.getElementById('inputTutorialBtn');
  if (launcher && launcher.id === 'tutTourBtn') return tutorialBtn || pageTourBtn;
  if (launcher && typeof launcher.closest === 'function' && launcher.closest('#inputTutorial')) {
    return tutorialBtn || pageTourBtn;
  }
  if (launcher && document.contains(launcher) && launcher.getClientRects().length > 0) return launcher;
  return pageTourBtn || tutorialBtn;
}

function tourScrollBehavior() {
  // Deterministic positioning: always jump ('auto') so the spotlight can be
  // measured immediately; reduced-motion users get no animation either way.
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduced ? 'auto' : 'auto';
}

function isFixedTourTarget(el) {
  if (!el) return false;
  try {
    if (typeof el.closest === 'function' && el.closest('#nav, .nav')) return true;
    return window.getComputedStyle(el).position === 'fixed';
  } catch (err) {
    return false;
  }
}

function scrollTourTargetIntoView(el) {
  if (!el || isFixedTourTarget(el)) return;
  try {
    const rect = el.getBoundingClientRect();
    const vpH = window.innerHeight || document.documentElement.clientHeight || 0;
    const navEl = document.getElementById('nav');
    const navH = navEl ? navEl.getBoundingClientRect().height : 64;
    const pad = 4;
    const gap = 12;
    const margin = 12;
    const safeTop = navH + pad + 12;
    const isBottomSheet = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;

    let safeBottom = vpH - pad - 16;
    let tipH = 210;
    if (tourTip) {
      const tipRect = tourTip.getBoundingClientRect();
      tipH = tipRect.height || tourTip.offsetHeight || 210;
      if (isBottomSheet) {
        const tipTop = tipRect.height > 0 && tipRect.top > 0 ? tipRect.top : (vpH - tipH - margin);
        safeBottom = Math.max(safeTop + 60, tipTop - pad - gap);
      }
    }

    if (isBottomSheet) {
      if (rect.top < safeTop || rect.bottom + pad > safeBottom) {
        const avail = Math.max(0, safeBottom - safeTop);
        const extra = rect.height < avail ? Math.min(20, Math.floor((avail - rect.height) / 2)) : 0;
        const targetTop = Math.max(safeTop, safeTop + extra);
        const nextY = Math.max(0, window.scrollY + rect.top - targetTop);
        window.scrollTo({ top: nextY, behavior: tourScrollBehavior() });
      }
      return;
    }

    const fitsBelow = rect.bottom + pad + gap + tipH <= vpH - margin;
    const fitsAbove = rect.top - pad - gap - tipH >= margin;
    if (rect.top < safeTop || rect.bottom + pad > safeBottom || (!fitsBelow && !fitsAbove)) {
      const targetTop = safeTop;
      const nextY = Math.max(0, window.scrollY + rect.top - targetTop);
      window.scrollTo({ top: nextY, behavior: tourScrollBehavior() });
    }
  } catch (err) {
    try { el.scrollIntoView({ block: 'start', behavior: tourScrollBehavior() }); } catch (e) { /* best-effort */ }
  }
}

function positionTour() {
  if (!tourActive || !tourOverlay || !tourSpot || !tourTip) return;
  const step = tourVisibleSteps[tourIndex];
  if (!step || !document.contains(step.el)) return;
  const rect = step.el.getBoundingClientRect();
  const pad = 4;
  const spotTop = rect.top - pad;
  let spotHeight = rect.height + pad * 2;

  // Positioning decision: at ≤640px JS clears inline top/left/right so the
  // CSS bottom-sheet rule (left/right:12px; bottom:12px; top:auto) wins —
  // no reliance on !important. Above 640px JS sets a clamped inline top/left.
  const isBottomSheet = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
  if (isBottomSheet) {
    tourTip.style.top = '';
    tourTip.style.left = '';
    tourTip.style.right = '';
    tourTip.style.bottom = '';
    const tipRect = tourTip.getBoundingClientRect();
    if (tipRect.height > 0 && tipRect.top > 0) {
      const maxSpotBottom = tipRect.top - 4;
      if (spotTop + spotHeight > maxSpotBottom && maxSpotBottom - spotTop >= 24) {
        spotHeight = maxSpotBottom - spotTop;
      }
    }
    tourSpot.style.left = (rect.left - pad) + 'px';
    tourSpot.style.top = spotTop + 'px';
    tourSpot.style.width = (rect.width + pad * 2) + 'px';
    tourSpot.style.height = spotHeight + 'px';
    return;
  }

  const tipW = tourTip.offsetWidth || tourTip.getBoundingClientRect().width || 320;
  const tipH = tourTip.offsetHeight || tourTip.getBoundingClientRect().height || 180;
  const margin = 12;
  const gap = 12;
  const vpW = window.innerWidth || document.documentElement.clientWidth || 0;
  const vpH = window.innerHeight || document.documentElement.clientHeight || 0;

  let left = rect.left;
  const maxLeft = vpW - tipW - margin;
  if (maxLeft < margin) left = margin;
  else left = Math.max(margin, Math.min(left, maxLeft));

  const belowTop = rect.bottom + pad + gap;
  const aboveTop = rect.top - pad - gap - tipH;
  const rightLeft = rect.right + pad + gap;
  const leftSideLeft = rect.left - pad - gap - tipW;
  const maxTop = vpH - tipH - margin;
  const clampTop = (v) => (maxTop < margin ? margin : Math.max(margin, Math.min(v, maxTop)));

  let top;
  if (belowTop + tipH <= vpH - margin) {
    top = belowTop;
  } else if (aboveTop >= margin) {
    top = aboveTop;
  } else if (rightLeft + tipW <= vpW - margin) {
    left = rightLeft;
    top = clampTop(rect.top);
  } else if (leftSideLeft >= margin) {
    left = leftSideLeft;
    top = clampTop(rect.top);
  } else {
    // Neither vertical nor horizontal side fully fits: pick the roomier vertical side, then clamp.
    const belowSpace = vpH - margin - belowTop;
    const aboveSpace = aboveTop + tipH - margin;
    top = clampTop(belowSpace >= aboveSpace ? belowTop : aboveTop);
  }

  tourSpot.style.left = (rect.left - pad) + 'px';
  tourSpot.style.top = spotTop + 'px';
  tourSpot.style.width = (rect.width + pad * 2) + 'px';
  tourSpot.style.height = spotHeight + 'px';

  tourTip.style.right = '';
  tourTip.style.bottom = '';
  tourTip.style.left = left + 'px';
  tourTip.style.top = top + 'px';
}

function focusTourNext() {
  if (!tourNextBtn) return;
  try { tourNextBtn.focus({ preventScroll: true }); } catch (err) {
    try { tourNextBtn.focus(); } catch (e) { /* focus is best-effort */ }
  }
}

function showTourStep(index) {
  const step = tourVisibleSteps[index];
  if (!step) return;
  tourIndex = index;
  if (tourStepCount) tourStepCount.textContent = 'Step ' + (index + 1) + ' of ' + tourVisibleSteps.length;
  if (tourTitleEl) tourTitleEl.textContent = step.title;
  if (tourBodyEl) tourBodyEl.textContent = step.body;
  if (tourLive) tourLive.textContent = 'Step ' + (index + 1) + ' of ' + tourVisibleSteps.length + ': ' + step.title + '. ' + step.body;
  if (tourBackBtn) tourBackBtn.disabled = index === 0;
  if (tourNextBtn) tourNextBtn.textContent = index === tourVisibleSteps.length - 1 ? 'Done' : 'Next';

  scrollTourTargetIntoView(step.el);
  positionTour();
  focusTourNext();
  // Re-measure next frame in case scrolling/layout settled asynchronously.
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => positionTour());
  }
}

function startTour(launcher) {
  if (tourActive || !tourOverlay) return;
  // Never coexist with the prototype popup: dismiss it for this visit
  // (its Got-it path, so Never-remind-me still opts out permanently if checked).
  try {
    const protoEl = document.getElementById('protoModal');
    if (protoEl && !protoEl.hidden) {
      const gotIt = protoEl.querySelector('#protoGotIt');
      if (gotIt && typeof gotIt.click === 'function') gotIt.click();
    }
  } catch (e) { /* ignore */ }
  const steps = buildTourSteps();
  if (!steps.length) return;
  tourVisibleSteps = steps;
  tourRestoreTarget = resolveTourRestoreTarget(launcher);
  tourActive = true;
  tourOverlay.hidden = false;
  showTourStep(0);
}

function endTour(completed) {
  if (!tourActive) return;
  tourActive = false;
  if (tourOverlay) tourOverlay.hidden = true;
  if (completed) {
    try { localStorage.setItem('ml-tour-seen-v1', '1'); } catch (err) { /* storage unavailable */ }
  }
  const target = tourRestoreTarget;
  tourRestoreTarget = null;
  if (target && document.contains(target) && target.getClientRects().length > 0 && typeof target.focus === 'function') {
    try { target.focus(); } catch (e) { /* focus is best-effort */ }
  } else if (pageTourBtn && typeof pageTourBtn.focus === 'function') {
    try { pageTourBtn.focus(); } catch (err) { /* focus is best-effort */ }
  }
}

function initPageTour() {
  if (!tourOverlay || !tourTip || !tourNextBtn) return;

  if (pageTourBtn) {
    pageTourBtn.addEventListener('click', () => startTour(pageTourBtn));
  }
  if (tourNextBtn) {
    tourNextBtn.addEventListener('click', () => {
      if (!tourActive) return;
      if (tourIndex >= tourVisibleSteps.length - 1) endTour(true);
      else showTourStep(tourIndex + 1);
    });
  }
  if (tourBackBtn) {
    tourBackBtn.addEventListener('click', () => {
      if (!tourActive || tourIndex <= 0) return;
      showTourStep(tourIndex - 1);
    });
  }
  if (tourSkipBtn) {
    tourSkipBtn.addEventListener('click', () => endTour(false));
  }

  document.addEventListener('keydown', (event) => {
    if (!tourActive) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      endTour(false);
      return;
    }
    if (event.key === 'Tab') {
      const items = [tourSkipBtn, tourBackBtn, tourNextBtn].filter(
        (btn) => btn && !btn.disabled && btn.getClientRects().length > 0
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const focusBtn = (btn) => {
        try { btn.focus({ preventScroll: true }); } catch (err) {
          try { btn.focus(); } catch (e) { /* focus is best-effort */ }
        }
      };
      if (event.shiftKey && active === first) {
        event.preventDefault();
        focusBtn(last);
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        focusBtn(first);
      } else if (!tourTip.contains(active)) {
        event.preventDefault();
        focusBtn(tourNextBtn && !tourNextBtn.disabled ? tourNextBtn : first);
      }
    }
  });

  // Spotlight/tip track the target on any scroll (capture) or resize — rAF-coalesced.
  let tourRafPending = false;
  const queueTourPosition = () => {
    if (tourRafPending) return;
    tourRafPending = true;
    const run = () => {
      tourRafPending = false;
      if (tourActive) positionTour();
    };
    if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
    else run();
  };
  window.addEventListener('scroll', queueTourPosition, { capture: true, passive: true });
  window.addEventListener('resize', queueTourPosition);
}

/* ---------- Input tutorial modal ---------- */
function initInputTutorial() {
  const modal = document.getElementById('inputTutorial');
  if (!modal) return;
  const dialog = modal.querySelector('.tut-modal');
  const closeBtn = document.getElementById('inputTutorialClose');
  const doneBtn = document.getElementById('inputTutorialDone');
  const tryBtn = document.getElementById('inputTutorialTry');
  let opener = null;
  let isOpen = false;
  let inertTargets = [];
  let addedAria = [];

  // Make the rest of the page inert + hidden from assistive tech while the dialog is open.
  const setBackgroundInert = (on) => {
    if (on) {
      inertTargets = Array.from(document.body.children).filter(
        (node) => node !== modal && !/^(SCRIPT|STYLE)$/.test(node.tagName)
      );
      addedAria = [];
      inertTargets.forEach((node) => {
        node.setAttribute('inert', '');
        if (node.getAttribute('aria-hidden') !== 'true') {
          node.setAttribute('aria-hidden', 'true');
          addedAria.push(node);
        }
      });
    } else {
      inertTargets.forEach((node) => node.removeAttribute('inert'));
      addedAria.forEach((node) => node.removeAttribute('aria-hidden'));
      inertTargets = [];
      addedAria = [];
    }
  };

  const focusables = () => Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter((node) => !node.disabled && !node.hidden && node.getAttribute('aria-hidden') !== 'true');

  const openModal = (trigger) => {
    if (isOpen) return;
    isOpen = true;
    opener = trigger || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
    modal.hidden = false;
    setBackgroundInert(true);
    const first = closeBtn || dialog;
    if (first && typeof first.focus === 'function') {
      try { first.focus(); } catch (err) { /* focus is best-effort */ }
    }
  };

  const closeModal = (restoreFocus) => {
    if (!isOpen) return;
    isOpen = false;
    modal.hidden = true;
    setBackgroundInert(false);
    const originalTarget = opener;
    let target = opener;
    opener = null;
    // If the modal was opened mid-wait, return focus to the prompt so typing resumes.
    if (restoreFocus !== false && inputWait && originalTarget && typeof originalTarget.hasAttribute === 'function'
      && originalTarget.hasAttribute('data-tutorial-open') && consoleInput) {
      target = consoleInput;
    }
    if (restoreFocus !== false && target && typeof target.focus === 'function' && document.contains(target)) {
      // Opener may be inside the now-hidden prototype popup — only restore to visible elements.
      let visible = true;
      try { visible = target.getClientRects().length > 0 && getComputedStyle(target).display !== 'none'; } catch (err) { /* keep default */ }
      if (visible) {
        try { target.focus(); } catch (err) { /* focus is best-effort */ }
      } else {
        const fallback = output || runBtn;
        if (fallback && typeof fallback.focus === 'function') {
          try { fallback.focus({ preventScroll: true }); } catch (err) {
            try { fallback.focus(); } catch (e) { /* focus is best-effort */ }
          }
        }
      }
    }
  };

  // Any trigger with [data-tutorial-open] opens the modal (event delegation).
  document.addEventListener('click', (event) => {
    const target = event.target;
    const trigger = target && typeof target.closest === 'function' ? target.closest('[data-tutorial-open]') : null;
    if (!trigger) return;
    event.preventDefault();
    openModal(trigger);
  });

  if (closeBtn) closeBtn.addEventListener('click', () => closeModal(true));
  if (doneBtn) doneBtn.addEventListener('click', () => closeModal(true));
  if (tryBtn) {
    tryBtn.addEventListener('click', () => {
      closeModal(false);
      applyExample(1);
      if (runBtn && typeof runBtn.focus === 'function') {
        try { runBtn.focus(); } catch (err) { /* focus is best-effort */ }
      }
    });
  }

  const tutTourBtn = document.getElementById('tutTourBtn');
  if (tutTourBtn) {
    tutTourBtn.addEventListener('click', () => {
      closeModal(false);
      startTour(document.getElementById('inputTutorialBtn'));
    });
  }

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal(true);
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) {
      event.preventDefault();
      if (dialog && typeof dialog.focus === 'function') dialog.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (active === dialog || !modal.contains(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

initInputTutorial();
initPageTour();
initPlayground();
