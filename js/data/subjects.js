/* ============================================================
   CONTENT INDEX — aggregates one file per subject.
   Each subject file lives in js/data/subjects/<id>.js
   and exports: id, name, track, code, desc, terms.
   ============================================================ */

import { mobile } from "./subjects/mobile.js";
import { python } from "./subjects/python.js";
import { java } from "./subjects/java.js";
import { cpp } from "./subjects/cpp.js";
import { hci } from "./subjects/hci.js";
import { platform } from "./subjects/platform.js";

export const TERMS = [
  { key: "prelim", label: "Prelim" },
  { key: "midterm", label: "Midterm" },
  { key: "prefinals", label: "Prefinals" },
  { key: "finals", label: "Finals" }
];

export const SUBJECTS = [mobile, python, java, cpp, hci, platform];
