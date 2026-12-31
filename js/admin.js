/* ============================================================
   ADMIN — student list + per-student progress detail.
   All API/host data is rendered with textContent/createElement
   (never innerHTML with user data).
   ============================================================ */
import { initTheme } from './theme.js';
import { initMobileNav } from './utils.js';
import { API_BASE, getMe } from './auth.js';
import * as authModule from './auth.js';

const LIMIT = 20;

const els = {
  status: document.getElementById('adminStatus'),
  gateCard: document.getElementById('gateCard'),
  gateTitle: document.getElementById('gateTitle'),
  gateText: document.getElementById('gateText'),
  gateLink: document.getElementById('gateLink'),
  panel: document.getElementById('adminPanel'),
  search: document.getElementById('studentSearch'),
  refresh: document.getElementById('adminRefresh'),
  tbody: document.getElementById('studentsBody'),
  empty: document.getElementById('studentsEmpty'),
  prev: document.getElementById('prevPage'),
  next: document.getElementById('nextPage'),
  pageInfo: document.getElementById('pageInfo'),
  detail: document.getElementById('studentDetail'),
  detailTitle: document.getElementById('detailTitle'),
  detailMeta: document.getElementById('detailMeta'),
  detailStatus: document.getElementById('detailStatus'),
  detailBody: document.getElementById('detailBody'),
  detailClose: document.getElementById('detailClose'),
};

initTheme(document.getElementById('themeToggle'));
const navLinks = document.getElementById('navLinks');
const hamburger = document.getElementById('hamburger');
if (navLinks && hamburger) initMobileNav(navLinks, hamburger);

let state = {
  page: 1,
  totalPages: 1,
  search: '',
  loading: false,
  selectedId: null,
  listSeq: 0,
  detailSeq: 0,
};

/* ---------- helpers ---------- */

function setStatus(text, isError) {
  if (!els.status) return;
  els.status.textContent = text || '';
  els.status.classList.toggle('is-error', !!isError);
}

function showGate(title, text, linkText) {
  state.listSeq += 1;
  if (els.panel) els.panel.hidden = true;
  if (els.gateCard) els.gateCard.hidden = false;
  if (els.gateTitle) els.gateTitle.textContent = title;
  if (els.gateText) els.gateText.textContent = text;
  if (els.gateLink && linkText) els.gateLink.textContent = linkText;
}

function hideGate() {
  if (els.gateCard) els.gateCard.hidden = true;
  if (els.panel) els.panel.hidden = false;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function unwrapUser(payload) {
  if (!isPlainObject(payload)) return null;
  if (isPlainObject(payload.user)) return payload.user;
  if (isPlainObject(payload.data) && isPlainObject(payload.data.user)) return payload.data.user;
  if (payload.id || payload.email || payload.username) return payload;
  return null;
}

function scalarText(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return '—';
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return scalarText(value);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatPct(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return `${Math.round(n)}%`;
}

function errorMessage(err, fallback) {
  if (err && typeof err.message === 'string' && err.message) return err.message;
  return fallback;
}

function httpError(status, fallback) {
  const err = new Error(fallback || `Request failed (${status})`);
  err.status = status;
  return err;
}

/* auth.js keeps the access token in memory; reuse its getter/fetch
   helper when it exports one, otherwise fall back to cookie fetch. */
function accessToken() {
  try {
    if (typeof authModule.getAccessToken === 'function') return authModule.getAccessToken();
    if (typeof authModule.getToken === 'function') return authModule.getToken();
  } catch (e) { /* ignore */ }
  return null;
}

function extractServerError(data) {
  if (!data || typeof data !== 'object') return null;
  if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
  if (isPlainObject(data.error) && typeof data.error.message === 'string' && data.error.message.trim()) {
    return data.error.message.trim();
  }
  if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
  return null;
}

async function apiFetch(path) {
  const headers = { Accept: 'application/json' };
  const token = accessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { credentials: 'include', headers });
  } catch (e) {
    throw httpError(0, 'Could not reach the server. Is the API running?');
  }
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) {
    const serverMsg = extractServerError(data);
    throw httpError(res.status, serverMsg || `Request failed (${res.status})`);
  }
  return data;
}

/* ---------- student list ---------- */

function subjectsStartedOf(student) {
  if (Array.isArray(student.subjectsStarted)) return student.subjectsStarted;
  if (Array.isArray(student.subjects)) return student.subjects;
  if (typeof student.subjectsStartedCount === 'number') return student.subjectsStartedCount;
  if (typeof student.subjectsStarted === 'number') return student.subjectsStarted;
  return [];
}

function subjectsStartedCount(student) {
  const s = subjectsStartedOf(student);
  return typeof s === 'number' ? s : s.length;
}

function lastActiveOf(student) {
  const direct = student.lastActiveAt || student.lastActive || student.latestActivityAt || student.updatedAt;
  if (direct) return direct;
  const list = subjectsStartedOf(student);
  if (Array.isArray(list)) {
    for (const item of list) {
      if (isPlainObject(item) && (item.lastActiveAt || item.lastActive || item.updatedAt || item.last)) {
        return item.lastActiveAt || item.lastActive || item.updatedAt || item.last;
      }
    }
  }
  return null;
}

function parseListResponse(payload) {
  const root = isPlainObject(payload) ? payload : {};
  let rows = [];
  if (Array.isArray(payload)) rows = payload;
  else if (Array.isArray(root.students)) rows = root.students;
  else if (Array.isArray(root.users)) rows = root.users;
  else if (Array.isArray(root.items)) rows = root.items;
  else if (Array.isArray(root.results)) rows = root.results;
  else if (Array.isArray(root.data)) rows = root.data;

  const page = Number(root.page ?? root.currentPage) || state.page;
  let totalPages = Number(root.totalPages ?? root.pages ?? root.pageCount);
  if (!Number.isFinite(totalPages) || totalPages < 1) {
    const total = Number(root.total ?? root.totalCount ?? root.count);
    totalPages = Number.isFinite(total) && total >= 0
      ? Math.max(1, Math.ceil(total / LIMIT))
      : (rows.length < LIMIT ? page : page + 1);
  }
  return { rows: rows.filter(isPlainObject), page, totalPages };
}

function renderRows(rows) {
  if (!els.tbody) return;
  while (els.tbody.firstChild) els.tbody.removeChild(els.tbody.firstChild);
  for (const student of rows) {
    const tr = document.createElement('tr');
    tr.setAttribute('data-student-row', '');
    const id = student.id !== undefined && student.id !== null ? String(student.id) : '';
    if (id) tr.dataset.studentId = id;
    if (id && id === state.selectedId) tr.classList.add('is-selected');
    tr.tabIndex = 0;

    const cells = [
      scalarText(student.username),
      scalarText(student.displayName),
      scalarText(student.email),
      formatDate(student.createdAt),
    ];
    for (const text of cells) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.appendChild(td);
    }
    const countTd = document.createElement('td');
    countTd.className = 'num';
    countTd.textContent = String(subjectsStartedCount(student));
    tr.appendChild(countTd);

    const activeTd = document.createElement('td');
    activeTd.textContent = formatDate(lastActiveOf(student));
    tr.appendChild(activeTd);

    const openDetail = () => { if (id) loadDetail(id, student); };
    tr.addEventListener('click', openDetail);
    tr.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetail();
      }
    });
    els.tbody.appendChild(tr);
  }
  if (els.empty) els.empty.hidden = rows.length > 0;
}

function renderPagination() {
  if (els.pageInfo) {
    els.pageInfo.textContent = `Page ${state.page} of ${state.totalPages}`;
  }
  if (els.prev) els.prev.disabled = state.loading || state.page <= 1;
  if (els.next) els.next.disabled = state.loading || state.page >= state.totalPages;
  if (els.refresh) els.refresh.disabled = state.loading;
}

async function loadStudents() {
  const seq = ++state.listSeq;
  state.loading = true;
  renderPagination();
  setStatus('Loading students…', false);
  const params = new URLSearchParams({
    search: state.search,
    page: String(state.page),
    limit: String(LIMIT),
  });
  try {
    const payload = await apiFetch(`/api/admin/students?${params.toString()}`);
    if (seq !== state.listSeq) return;
    const { rows, page, totalPages } = parseListResponse(payload);
    state.page = page;
    state.totalPages = totalPages;
    state.loading = false;
    renderRows(rows);
    renderPagination();
    setStatus(rows.length ? '' : 'No students found.', false);
    if (els.search) els.search.disabled = false;
  } catch (err) {
    if (seq !== state.listSeq) return;
    state.loading = false;
    renderPagination();
    if (err && err.status === 401) {
      showGate('Log in first', 'Your session has expired. Please log in again, then come back to this page.', 'Go to home & log in');
      setStatus('', false);
    } else if (err && err.status === 403) {
      showGate('Admins only', 'This page is for the site owner. Your account does not have admin access.', 'Back to home');
      setStatus('', false);
    } else {
      setStatus(errorMessage(err, 'Could not load students.'), true);
    }
  }
}

/* ---------- student detail ---------- */

function termEntriesOf(subject) {
  const out = [];
  const push = (term, value) => {
    if (isPlainObject(value)) {
      const pct = formatPct(value.pct ?? value.percent ?? value.overallPct);
      const label = pct ? `${term}: ${pct}` : term;
      out.push({ term, label, pct });
    } else if (typeof value === 'number' || typeof value === 'string') {
      const pct = formatPct(value);
      out.push({ term, label: pct ? `${term}: ${pct}` : term, pct });
    } else if (value === null || value === undefined) {
      out.push({ term, label: term, pct: null });
    }
  };
  if (Array.isArray(subject.terms)) {
    for (const t of subject.terms) {
      if (isPlainObject(t)) push(scalarText(t.term ?? t.key ?? t.id), t);
      else if (typeof t === 'string') push(t, null);
    }
  } else if (isPlainObject(subject.terms)) {
    for (const [term, value] of Object.entries(subject.terms)) push(term, value);
  } else if (isPlainObject(subject.progress)) {
    for (const [term, value] of Object.entries(subject.progress)) push(term, value);
  } else if (isPlainObject(subject.termProgress)) {
    for (const [term, value] of Object.entries(subject.termProgress)) push(term, value);
  }
  return out;
}

function subjectsOfDetail(detail) {
  if (!isPlainObject(detail)) return [];
  const candidates = [
    detail.subjects,
    detail.subjectsStarted,
    detail.perSubject,
    detail.subjectProgress,
    isPlainObject(detail.progress) ? detail.progress.subjects : null,
    isPlainObject(detail.progress) ? detail.progress : null,
  ];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate.filter((s) => isPlainObject(s) || typeof s === 'string');
    if (isPlainObject(candidate)) {
      return Object.entries(candidate).map(([subjectId, value]) => (
        isPlainObject(value) ? { subjectId, ...value } : { subjectId }
      ));
    }
  }
  return [];
}

function renderDetail(detail, fallbackStudent) {
  const profile = unwrapUser(detail) || (isPlainObject(detail) ? detail : {}) || {};
  const student = { ...fallbackStudent, ...profile };
  const title = scalarText(student.displayName !== '—' ? student.displayName : student.username);
  if (els.detailTitle) els.detailTitle.textContent = title === '—' ? 'Student' : title;

  if (els.detailMeta) {
    const parts = [];
    if (student.username && student.username !== '—') parts.push(`@${student.username}`);
    if (student.email && student.email !== '—') parts.push(student.email);
    if (student.role) parts.push(scalarText(student.role));
    if (student.createdAt) parts.push(`Joined ${formatDate(student.createdAt)}`);
    const last = lastActiveOf(student);
    if (last) parts.push(`Last active ${formatDate(last)}`);
    els.detailMeta.textContent = parts.join(' · ');
  }

  if (!els.detailBody) return;
  while (els.detailBody.firstChild) els.detailBody.removeChild(els.detailBody.firstChild);

  const subjects = subjectsOfDetail(detail);
  if (isPlainObject(detail) && isPlainObject(detail.user) && subjectsOfDetail(detail.user).length) {
    // subjects nested under .user — rare; subjectsOfDetail already checked top level first
  }
  const list = subjects.length ? subjects : subjectsOfDetail(profile);
  if (!list.length) {
    const p = document.createElement('p');
    p.className = 'admin-detail-status';
    p.textContent = 'No subject progress recorded yet.';
    els.detailBody.appendChild(p);
    return;
  }

  for (const subject of list) {
    const wrap = document.createElement('div');
    wrap.className = 'admin-subject';

    const heading = document.createElement('h3');
    if (typeof subject === 'string') {
      heading.textContent = subject;
    } else {
      const name = scalarText(subject.subjectId ?? subject.id ?? subject.name ?? subject.title);
      const pct = formatPct(subject.overallPct ?? subject.pct ?? subject.percent);
      heading.textContent = name === '—' ? 'Subject' : name;
      if (pct) {
        const span = document.createElement('span');
        span.className = 'admin-subject-pct';
        span.textContent = `${pct} overall`;
        heading.appendChild(span);
      }
      if (subject.bestTerm) {
        const best = document.createElement('span');
        best.className = 'admin-subject-pct';
        best.textContent = `best: ${scalarText(subject.bestTerm)}`;
        heading.appendChild(best);
      }
    }
    wrap.appendChild(heading);

    if (isPlainObject(subject)) {
      // Counts-based summary fields (adminService subjectsStarted entries).
      const bits = [];
      const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
      if (num(subject.lessonsDone) !== null) bits.push(`${subject.lessonsDone} lesson${subject.lessonsDone === 1 ? '' : 's'} done`);
      if (num(subject.flashKnown) !== null) bits.push(`${subject.flashKnown} flashcards known`);
      if (num(subject.labSteps) !== null) bits.push(`${subject.labSteps} lab steps`);
      if (num(subject.quizBest) !== null || num(subject.quizTotal) !== null) {
        bits.push(`quiz best ${num(subject.quizBest) ?? 0}/${num(subject.quizTotal) ?? 0}${num(subject.quizAttempts) !== null ? ` (${subject.quizAttempts} attempts)` : ''}`);
      }
      if (subject.lastActive) bits.push(`last active ${formatDate(subject.lastActive)}`);
      if (bits.length) {
        const meta = document.createElement('p');
        meta.className = 'admin-detail-meta';
        meta.textContent = bits.join(' · ');
        wrap.appendChild(meta);
      }
      const terms = termEntriesOf(subject);
      if (terms.length) {
        const row = document.createElement('div');
        row.className = 'admin-terms';
        for (const entry of terms) {
          const chip = document.createElement('span');
          chip.className = 'admin-term-chip';
          const strong = document.createElement('strong');
          strong.textContent = entry.term;
          chip.appendChild(strong);
          chip.appendChild(document.createTextNode(entry.pct ? ` ${entry.pct}` : ' —'));
          row.appendChild(chip);
        }
        wrap.appendChild(row);
      }
    }
    els.detailBody.appendChild(wrap);
  }
}

async function loadDetail(id, fallbackStudent) {
  state.selectedId = id;
  const seq = ++state.detailSeq;
  if (els.tbody) {
    for (const row of els.tbody.querySelectorAll('[data-student-row]')) {
      row.classList.toggle('is-selected', row.dataset && row.dataset.studentId === id);
    }
  }
  if (els.detail) els.detail.hidden = false;
  if (els.detailStatus) {
    els.detailStatus.textContent = 'Loading student…';
    els.detailStatus.classList.remove('is-error');
  }
  if (els.detailBody) {
    while (els.detailBody.firstChild) els.detailBody.removeChild(els.detailBody.firstChild);
  }
  try {
    const payload = await apiFetch(`/api/admin/students/${encodeURIComponent(id)}`);
    if (seq !== state.detailSeq) return;
    if (els.detailStatus) els.detailStatus.textContent = '';
    renderDetail(payload, fallbackStudent || {});
  } catch (err) {
    if (seq !== state.detailSeq) return;
    if (els.detailStatus) {
      els.detailStatus.textContent = err && err.status === 401
        ? 'Your session has expired. Please log in again.'
        : errorMessage(err, 'Could not load this student.');
      els.detailStatus.classList.add('is-error');
    }
  }
}

function closeDetail() {
  state.selectedId = null;
  state.detailSeq += 1;
  if (els.detail) els.detail.hidden = true;
  if (els.tbody) {
    for (const row of els.tbody.querySelectorAll('[data-student-row]')) {
      row.classList.remove('is-selected');
    }
  }
}

/* ---------- gate + boot ---------- */

/* getMe() in auth.js dispatches ml-auth-changed itself; remember the
   user signature we last booted with so that event does not re-boot. */
let lastAuthSig = '__unset__';
function authSig(user) {
  return user ? `${user.id || ''}:${user.email || ''}:${user.role || ''}` : 'null';
}

async function boot() {
  setStatus('Checking your sign-in…', false);
  let me = null;
  try {
    const payload = await getMe();
    me = unwrapUser(payload);
    if (!me) {
      // theme.js also calls getMe() on load; concurrent refreshes race
      // (rotation invalidates the loser's cookie). One retry uses the
      // fresh cookie the winning rotation just set.
      await new Promise((resolve) => setTimeout(resolve, 400));
      try { me = unwrapUser(await getMe()); } catch (e) { me = null; }
    }
  } catch (err) {
    lastAuthSig = 'null';
    if (err && (err.status === 401 || err.status === 403)) {
      showGate('Log in first', 'You need to be signed in to view this page. Log in on the home page, then come back here.', 'Go to home & log in');
      setStatus('', false);
      return;
    }
    showGate(
      'Log in first',
      'We could not confirm your sign-in. If you are logged in, check that the server is running, then reload this page.',
      'Go to home & log in',
    );
    setStatus(errorMessage(err, 'Could not reach the server.'), true);
    return;
  }

  lastAuthSig = authSig(me);
  if (!me) {
    showGate('Log in first', 'You need to be signed in to view this page. Log in on the home page, then come back here.', 'Go to home & log in');
    setStatus('', false);
    return;
  }
  if (me.role !== 'admin') {
    showGate('Admins only', 'This page is for the site owner. Your account can keep learning on the home and modules pages.', 'Back to home');
    setStatus('', false);
    return;
  }

  hideGate();
  setStatus('', false);
  loadStudents();
}

let searchTimer = null;
if (els.search) {
  els.search.addEventListener('input', () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = els.search.value.trim();
      state.page = 1;
      loadStudents();
    }, 300);
  });
}
if (els.prev) {
  els.prev.addEventListener('click', () => {
    if (state.page > 1 && !state.loading) {
      state.page -= 1;
      loadStudents();
    }
  });
}
if (els.next) {
  els.next.addEventListener('click', () => {
    if (state.page < state.totalPages && !state.loading) {
      state.page += 1;
      loadStudents();
    }
  });
}
if (els.refresh) {
  els.refresh.addEventListener('click', () => {
    if (!state.loading) loadStudents();
  });
}
if (els.detailClose) els.detailClose.addEventListener('click', closeDetail);

let authTimer = null;
window.addEventListener('ml-auth-changed', () => {
  if (authTimer) clearTimeout(authTimer);
  authTimer = setTimeout(() => {
    if (typeof authModule.getCurrentUser === 'function') {
      let cur = null;
      try { cur = authModule.getCurrentUser(); } catch (e) { cur = null; }
      if (authSig(cur) === lastAuthSig) return; // event from our own getMe()
    }
    boot();
  }, 150);
});

boot();
