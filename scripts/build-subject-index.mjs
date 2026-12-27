/* ============================================================
   Regenerates js/data/subjects.index.js from the full subject files.
   Run after editing js/data/subjects/*.js:

     node scripts/build-subject-index.mjs

   The landing page imports only this lightweight index (name, track,
   description, format and per-term counts) instead of all subject content.
   ============================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subjectsUrl = pathToFileURL(path.join(root, 'js/data/subjects.js')).href + '?t=' + Date.now();
const { SUBJECTS, TERMS } = await import(subjectsUrl);

function count(value) {
  return Array.isArray(value) ? value.length : Number.isInteger(value) && value > 0 ? value : 0;
}

function compactTerm(term) {
  if (!term || typeof term !== 'object') return null;
  let labSteps = 0;
  if (Array.isArray(term.labLessons)) {
    for (const lab of term.labLessons) {
      if (lab && Array.isArray(lab.steps)) labSteps += lab.steps.length;
    }
  } else if (term.lab && Array.isArray(term.lab.steps)) {
    labSteps = term.lab.steps.length;
  } else {
    labSteps = count(term.labSteps);
  }
  return {
    lessons: count(term.lessons),
    flashcards: count(term.flashcards),
    quiz: count(term.quiz),
    labSteps
  };
}

const index = SUBJECTS.map((s) => {
  const terms = {};
  for (const key of Object.keys(s.terms || {})) {
    terms[key] = compactTerm(s.terms[key]);
  }
  return {
    id: s.id,
    name: s.name,
    track: s.track,
    code: s.code,
    desc: s.desc,
    format: s.format,
    terms
  };
});

const out =
  '/* ============================================================\n' +
  '   GENERATED FILE — do not edit by hand.\n' +
  '   Lightweight subject index for the landing page (counts only).\n' +
  '   Regenerate with: node scripts/build-subject-index.mjs\n' +
  '   ============================================================ */\n\n' +
  'export const TERMS = ' + JSON.stringify(TERMS, null, 2) + ';\n\n' +
  'export const SUBJECTS_INDEX = ' + JSON.stringify(index, null, 2) + ';\n';

fs.writeFileSync(path.join(root, 'js/data/subjects.index.js'), out, 'utf8');
console.log('Wrote js/data/subjects.index.js —', index.length, 'subjects,', out.length, 'bytes');
