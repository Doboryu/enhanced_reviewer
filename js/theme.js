/* ============================================================
   THEME — shared light/dark toggle
   Usage: initTheme(document.getElementById('themeToggle'))
   ============================================================ */

import { getMe, login, register, logout, googleAuthUrl, patchMe, getCurrentUser, forgotQuestion, forgotReset } from './auth.js';

/* ---------- Glass dialogs (login + prototype) — shared, defensive ---------- */
let glassInitialized = false;
let glassController = null; // {open, close} set by initGlassDialogs; used by profile modal wiring
let profileSavedTemplate = null; // last saved/applied color template; restored if the profile modal closes without saving a previewed one

function initGlassDialogs() {
  if (glassInitialized) return;
  try {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function' || !document.body) return;
    if (typeof document.addEventListener !== 'function') return;
    glassInitialized = true;

    const PROTO_KEY = 'ml-proto-never-v1'; // set ONLY when "Never remind me" is checked on dismiss
    let openState = null; // { backdrop, opener, inertTargets, addedAria }
    let protoSeenMemory = false; // in-memory fallback if storage is blocked

    function getStorage() {
      try {
        return typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null;
      } catch (e) { return null; }
    }
    function getSessionStorage() {
      try {
        return typeof globalThis !== 'undefined' && globalThis.sessionStorage ? globalThis.sessionStorage : null;
      } catch (e) { return null; }
    }
    function protoSeen() {
      if (protoSeenMemory) return true;
      try {
        const session = getSessionStorage();
        if (session && typeof session.getItem === 'function' && session.getItem(PROTO_KEY) === '1') return true;
      } catch (e) { /* ignore */ }
      try {
        const storage = getStorage();
        if (storage && typeof storage.getItem === 'function' && storage.getItem(PROTO_KEY) === '1') return true;
      } catch (e) { /* ignore */ }
      return false;
    }
    function persistProtoSeen() {
      protoSeenMemory = true;
      try {
        const session = getSessionStorage();
        if (session && typeof session.setItem === 'function') session.setItem(PROTO_KEY, '1');
      } catch (e) { /* ignore */ }
      try {
        const storage = getStorage();
        if (storage && typeof storage.setItem === 'function') storage.setItem(PROTO_KEY, '1');
      } catch (e) { /* ignore */ }
    }
    function cardOf(backdrop) {
      try {
        return backdrop.querySelector('[role="dialog"]') || backdrop.querySelector('.glass-card') || backdrop;
      } catch (e) { return backdrop; }
    }
    function focusablesIn(backdrop) {
      try {
        return Array.from(backdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter((node) => !node.disabled && !node.hidden && node.tabIndex >= 0
            && !(typeof node.closest === 'function' && node.closest('[hidden], [aria-hidden="true"]'))
            && node.getClientRects().length > 0);
      } catch (e) { return []; }
    }
    function safeFocus(node, opts) {
      if (node && typeof node.focus === 'function') {
        try {
          if (opts && opts.preventScroll) node.focus({ preventScroll: true });
          else node.focus();
        } catch (e) {
          try { node.focus(); } catch (e2) { /* focus is best-effort */ }
        }
      }
    }
    function applyInert(backdrop, state) {
      try {
        state.inertTargets = Array.from(document.body.children).filter(
          (node) => node !== backdrop && !/^(SCRIPT|STYLE)$/.test(node.tagName || '')
        );
      } catch (e) { state.inertTargets = []; }
      state.addedAria = [];
      state.inertTargets.forEach((node) => {
        try {
          node.setAttribute('inert', '');
          if (node.getAttribute('aria-hidden') !== 'true') {
            node.setAttribute('aria-hidden', 'true');
            state.addedAria.push(node);
          }
        } catch (e) { /* ignore */ }
      });
    }
    function removeInert(state) {
      if (!state) return;
      (state.inertTargets || []).forEach((node) => { try { node.removeAttribute('inert'); } catch (e) { /* ignore */ } });
      (state.addedAria || []).forEach((node) => { try { node.removeAttribute('aria-hidden'); } catch (e) { /* ignore */ } });
      state.inertTargets = [];
      state.addedAria = [];
    }
    function focusPrimary(backdrop) {
      let target = null;
      try {
        if (backdrop.id === 'loginModal') target = backdrop.querySelector('#authEmail') || backdrop.querySelector('#loginDone');
        else if (backdrop.id === 'protoModal') target = backdrop.querySelector('#protoGotIt');
        else if (backdrop.id === 'profileModal') target = backdrop.querySelector('#profileName');
      } catch (e) { /* ignore */ }
      if (!target) {
        const items = focusablesIn(backdrop);
        target = items[0] || cardOf(backdrop);
      }
      safeFocus(target);
    }
    function openGlass(backdrop, opener) {
      if (!backdrop) return;
      if (openState && openState.backdrop === backdrop) return;
      if (openState) closeGlass(openState.backdrop, { restoreFocus: false });
      // Remember where focus was (proto auto-open has no opener) so close can return there.
      let preFocus = null;
      if (!opener) {
        try {
          const active = document.activeElement;
          if (active && active !== document.body) preFocus = active;
        } catch (e) { /* ignore */ }
      }
      const state = { backdrop, opener: opener || null, preFocus, inertTargets: [], addedAria: [], prevBodyOverflow: '' };
      openState = state;
      try { backdrop.hidden = false; } catch (e) { /* ignore */ }
      try {
        state.prevBodyOverflow = document.body.style.overflow || '';
        document.body.style.overflow = 'hidden'; // fallback where :has() scroll-lock is unsupported
      } catch (e) { /* ignore */ }
      applyInert(backdrop, state);
      focusPrimary(backdrop);
    }
    function closeGlass(backdrop, opts) {
      if (!backdrop) return;
      const restoreFocus = !opts || opts.restoreFocus !== false;
      const isCurrent = !!(openState && openState.backdrop === backdrop);
      const state = isCurrent ? openState : null;
      const opener = state ? state.opener : null;
      let isProto = false;
      try { isProto = backdrop.id === 'protoModal'; } catch (e) { /* ignore */ }
      if (isProto) {
        // Show on every Programming visit unless "Never remind me" was checked before dismissing.
        let neverRemind = false;
        try {
          const cb = backdrop.querySelector('#protoNever');
          neverRemind = !!(cb && cb.checked);
        } catch (e) { /* ignore */ }
        if (neverRemind) persistProtoSeen();
      }
      // Profile swatch clicks preview page-wide (data-color, unpersisted) until Save.
      // Closing without saving (X/backdrop/Esc) must not leak that preview: restore
      // the last saved template. Save updates profileSavedTemplate before closing,
      // so this is a no-op on the save path; logout overwrites it with Classic after.
      try {
        if (backdrop.id === 'profileModal' && profileSavedTemplate) {
          applyColorTemplate(profileSavedTemplate, { persist: false });
          const pv = document.getElementById('templatePreview');
          if (pv) pv.dataset.preview = profileSavedTemplate;
          const pn = document.getElementById('previewName');
          if (pn) pn.textContent = templateLabel(profileSavedTemplate);
        }
        if (backdrop.id === 'profileModal') {
          const infoPop = backdrop.querySelector('#profileUsernameInfo');
          const infoBtn = backdrop.querySelector('#profileUsernameInfoBtn');
          if (infoPop) { infoPop.hidden = true; infoPop.style.display = 'none'; }
          if (infoBtn) infoBtn.setAttribute('aria-expanded', 'false');
        }
      } catch (e) { /* ignore */ }
      // Reset password visibility toggle & forgot-password panel whenever the login modal closes.
      try {
        if (backdrop.id === 'loginModal') {
          const pw = backdrop.querySelector('#authPassword');
          if (pw) pw.type = 'password';
          const toggle = backdrop.querySelector('#pwToggle');
          if (toggle) {
            toggle.classList.remove('is-visible');
            toggle.setAttribute('aria-pressed', 'false');
            toggle.setAttribute('aria-label', 'Show password');
          }
          const fp = backdrop.querySelector('#forgotPanel');
          if (fp) { fp.hidden = true; fp.style.display = 'none'; }
          const step2 = backdrop.querySelector('#forgotStep2');
          if (step2) { step2.hidden = true; step2.style.display = 'none'; }
          const fErr = backdrop.querySelector('#forgotError');
          if (fErr) { fErr.textContent = ''; fErr.hidden = true; fErr.style.display = 'none'; }
          const aSucc = backdrop.querySelector('#authSuccess');
          if (aSucc) { aSucc.textContent = ''; aSucc.hidden = true; aSucc.style.display = 'none'; }
          ['#authSegments', '#authModeTitle', '#authForm'].forEach((sel) => {
            const el = backdrop.querySelector(sel);
            if (el) { el.hidden = false; el.style.display = ''; }
          });
        }
      } catch (e) { /* ignore */ }
      try { backdrop.hidden = true; } catch (e) { /* ignore */ }
      if (isCurrent) {
        openState = null;
        removeInert(state);
        try { document.body.style.overflow = state.prevBodyOverflow || ''; } catch (e) { /* ignore */ }
      }
      if (restoreFocus) {
        let target = opener;
        if (!target && state && state.preFocus) target = state.preFocus;
        if (target) {
          // Only restore to elements that are actually visible now.
          let visibleNow = true;
          try { visibleNow = document.contains(target) && target.getClientRects().length > 0; } catch (e) { /* keep default */ }
          if (!visibleNow) target = null;
        }
        if (!target && isProto) {
          try { target = document.getElementById('runBtn') || document.getElementById('output'); } catch (e) { /* ignore */ }
        }
        if (!target) {
          try { if (backdrop.id === 'loginModal') target = document.getElementById('loginBtn'); } catch (e) { /* ignore */ }
        }
        if (target && (!document.contains || document.contains(target))) safeFocus(target, { preventScroll: true });
      }
    }
    function closeOpenGlass(opts) {
      if (openState) closeGlass(openState.backdrop, opts);
    }
    glassController = { open: openGlass, close: closeGlass };

    // Log in button -> login dialog
    try {
      const loginBtn = document.getElementById('loginBtn');
      const loginModal = document.getElementById('loginModal');
      if (loginBtn && loginModal && typeof loginBtn.addEventListener === 'function') {
        loginBtn.addEventListener('click', () => openGlass(loginModal, loginBtn));
      }
    } catch (e) { /* ignore */ }

    // [data-tutorial-open] while a glass dialog is open: close glass first (capture,
    // so it runs before the tutorial's delegated handler regardless of registration order).
    try {
      document.addEventListener('click', (event) => {
        if (!openState) return;
        const target = event.target;
        const trigger = target && typeof target.closest === 'function' ? target.closest('[data-tutorial-open]') : null;
        if (trigger) closeOpenGlass({ restoreFocus: false });
      }, true);
    } catch (e) { /* ignore */ }

    // Backdrop self-click + [data-glass-close] (delegated, so late markup still works)
    try {
      document.addEventListener('click', (event) => {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;
        const backdrop = target.closest('.glass-backdrop');
        if (!backdrop) return;
        if (target === backdrop) { closeGlass(backdrop); return; }
        const closer = target.closest('[data-glass-close]');
        if (closer && backdrop.contains && backdrop.contains(closer)) closeGlass(backdrop);
      });
    } catch (e) { /* ignore */ }

    // Esc + Tab trap for the open glass dialog
    try {
      document.addEventListener('keydown', (event) => {
        if (!openState) return;
        const backdrop = openState.backdrop;
        if (event.key === 'Escape') {
          event.preventDefault();
          closeGlass(backdrop);
          return;
        }
        if (event.key !== 'Tab') return;
        const items = focusablesIn(backdrop);
        const card = cardOf(backdrop);
        if (!items.length) {
          event.preventDefault();
          safeFocus(card);
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        let inside = false;
        try { inside = !!active && backdrop.contains(active); } catch (e) { /* ignore */ }
        if (active === card || !inside) {
          event.preventDefault();
          safeFocus(event.shiftKey ? last : first);
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          safeFocus(last);
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          safeFocus(first);
        }
      });
    } catch (e) { /* ignore */ }

    // Prototype notice: shown on every Programming visit (~350ms after load) unless
    // the user previously checked "Never remind me" (persisted under PROTO_KEY).
    try {
      const maybeOpenProto = () => {
        try {
          const proto = document.getElementById('protoModal');
          if (!proto || openState) return;
          if (protoSeen()) return;
          if (!proto.hidden) return;
          // Never open over the guided tour (tour dismisses proto on start; this covers the load race).
          try {
            const tour = document.getElementById('tourOverlay');
            if (tour && !tour.hidden) { setTimeout(maybeOpenProto, 800); return; }
          } catch (e) { /* ignore */ }
          openGlass(proto, null);
        } catch (e) { /* ignore */ }
      };
      if (typeof setTimeout === 'function') setTimeout(maybeOpenProto, 350);
      else maybeOpenProto();
    } catch (e) { /* ignore */ }
  } catch (e) { /* dialog init must never break the theme toggle */ }
}

/* ---------- Auth UI (login form, nav state, profile modal) — guarded, runs once ---------- */
let authUiInitialized = false;
const COLOR_TEMPLATES = ['classic', 'sky', 'ocean', 'forest', 'berry', 'sunset', 'sepia', 'mono', 'crimson', 'citrus', 'violet', 'slate'];
const TEMPLATE_LABELS = {
  classic: 'Swiss Coral',
  sky: 'Cyber Cobalt',
  ocean: 'Lagoon Cyan',
  forest: 'Matcha Moss',
  berry: 'Berry Blossom',
  sunset: 'Tangerine Pop',
  sepia: 'Vintage Newsprint',
  mono: 'Noir Ink',
  crimson: 'Crimson Velvet',
  citrus: 'Rex Incognito',
  violet: 'Ultraviolet',
  slate: 'Steel Lime',
};
const COLOR_TEMPLATE_KEY = 'ml-color-template';

function sanitizeTemplate(value) {
  return COLOR_TEMPLATES.includes(value) ? value : 'classic';
}
function templateLabel(value) {
  const key = sanitizeTemplate(value);
  return TEMPLATE_LABELS[key] || (key.charAt(0).toUpperCase() + key.slice(1));
}
function getRootEl() {
  try { return (typeof document !== 'undefined' && document && document.documentElement) || null; } catch (e) { return null; }
}
function currentTemplate() {
  try {
    const root = getRootEl();
    const v = root && typeof root.getAttribute === 'function' ? root.getAttribute('data-color') : null;
    return COLOR_TEMPLATES.includes(v) ? v : null;
  } catch (e) { return null; }
}
function applyColorTemplate(template, opts) {
  const value = sanitizeTemplate(template);
  const root = getRootEl();
  try { if (root && typeof root.setAttribute === 'function') root.setAttribute('data-color', value); } catch (e) { /* ignore */ }
  if (opts && opts.persist) {
    try {
      const storage = (typeof globalThis !== 'undefined' && globalThis.localStorage) || null;
      if (storage && typeof storage.setItem === 'function') storage.setItem(COLOR_TEMPLATE_KEY, value);
    } catch (e) { /* ignore */ }
  }
  return value;
}

function initAuthUI() {
  if (authUiInitialized) return;
  authUiInitialized = true;
  try {
    if (typeof document === 'undefined' || !document || typeof document.getElementById !== 'function') return;
    if (typeof window === 'undefined') return;

    const byId = (id) => { try { return document.getElementById(id); } catch (e) { return null; } };
    let mode = 'login'; // 'login' | 'register'
    let pendingTemplate = currentTemplate() || 'classic';
    let knownUser = null;

    function initialsOf(user) {
      try {
        const source = (user && (user.displayName || user.username)) || (user && user.email) || '';
        const parts = String(source).trim().split(/[^a-zA-Z0-9]+/).filter(Boolean);
        if (!parts.length) return '?';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
      } catch (e) { return '?'; }
    }
    function setText(el, text) { try { if (el) el.textContent = text; } catch (e) { /* ignore */ } }
    function setErrorText(el, text) {
      // Error lines ship with the `hidden` attribute in markup — show/hide along with the message.
      try {
        if (!el) return;
        el.textContent = text || '';
        el.hidden = !text;
        el.style.display = text ? '' : 'none';
      } catch (e) { /* ignore */ }
    }
    function setVisible(el, visible) {
      if (!el) return;
      try { el.hidden = !visible; } catch (e) { /* ignore */ }
      try { el.style.display = visible ? '' : 'none'; } catch (e) { /* ignore */ }
    }

    const COLD_START_MS = 3000;
    const COLD_START_HINT = 'Waking up the server — this can take a moment on the first request…';

    function ensureStatusEl(id, anchorEl) {
      try {
        let el = byId(id);
        if (el) return el;
        if (!anchorEl || !anchorEl.parentNode || typeof document.createElement !== 'function') return null;
        el = document.createElement('p');
        el.id = id;
        el.className = 'auth-status auth-status-note';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        el.hidden = true;
        el.style.display = 'none';
        anchorEl.parentNode.insertBefore(el, anchorEl.nextSibling);
        return el;
      } catch (e) { return null; }
    }

    function startColdStartHint(statusId, anchorEl) {
      const statusEl = ensureStatusEl(statusId, anchorEl);
      setErrorText(statusEl, '');
      let timer = null;
      try {
        if (typeof setTimeout === 'function') {
          timer = setTimeout(() => {
            setErrorText(statusEl, COLD_START_HINT);
          }, COLD_START_MS);
        }
      } catch (e) { /* ignore */ }
      return () => {
        try { if (timer !== null && typeof clearTimeout === 'function') clearTimeout(timer); } catch (e) { /* ignore */ }
        setErrorText(statusEl, '');
      };
    }

    function renderNav(user) {
      knownUser = user || null;
      const loginBtn = byId('loginBtn');
      const navUser = byId('navUser');
      const adminLink = byId('adminLink');
      setVisible(loginBtn, !user);
      setVisible(navUser, !!user);
      setVisible(adminLink, !!(user && user.role === 'admin'));
      if (user && navUser) {
        const initials = initialsOf(user);
        const label = user.username || user.displayName || user.email || '';
        let touched = false;
        try {
          const initEl = navUser.querySelector('#navUserInitials, [data-auth-initials], .nav-user-initials, .avatar-initials, .nav-avatar');
          if (initEl) { setText(initEl, initials); touched = true; }
        } catch (e) { /* ignore */ }
        try {
          const nameEl = navUser.querySelector('#navUserName, [data-auth-username], .nav-user-name, .nav-username');
          if (nameEl) { setText(nameEl, label); touched = true; }
        } catch (e) { /* ignore */ }
        if (!touched) {
          // No dedicated spans in markup: prepend our own label span (preserves any buttons inside the chip).
          try {
            let span = navUser.querySelector('[data-auth-label]');
            if (!span) {
              span = document.createElement('span');
              span.setAttribute('data-auth-label', '');
              navUser.insertBefore(span, navUser.firstChild);
            }
            setText(span, initials + (label ? ' ' + label : ''));
          } catch (e) { /* ignore */ }
        }
      }
    }

    function markSwatches(template) {
      const value = sanitizeTemplate(template);
      try {
        const scope = byId('profileModal') || document;
        const swatches = scope.querySelectorAll('.template-swatch[data-template]');
        swatches.forEach((sw) => {
          const on = sw.getAttribute('data-template') === value;
          try { sw.setAttribute('aria-pressed', on ? 'true' : 'false'); } catch (e) { /* ignore */ }
          try { sw.classList.toggle('is-selected', on); } catch (e) { /* ignore */ }
          try { sw.classList.toggle('selected', on); } catch (e) { /* ignore */ }
        });
        const pv = byId('templatePreview');
        if (pv) { try { pv.dataset.preview = value; } catch (e) { /* ignore */ } }
        const pn = byId('previewName');
        if (pn) setText(pn, templateLabel(value));
      } catch (e) { /* ignore */ }
    }

    function closeProfileModalIfOpen() {
      try {
        const pm = byId('profileModal');
        if (!pm || pm.hidden) return;
        if (glassController && typeof glassController.close === 'function') {
          glassController.close(pm, { restoreFocus: false });
        } else {
          try { pm.hidden = true; } catch (e) { /* ignore */ }
        }
        const lb = byId('loginBtn');
        try { if (lb && typeof lb.focus === 'function') lb.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      } catch (e) { /* ignore */ }
    }

    function applyAuthUser(user, opts) {
      renderNav(user || null);
      if (user) {
        pendingTemplate = applyColorTemplate(user.colorTemplate || 'classic', { persist: true });
        profileSavedTemplate = pendingTemplate;
        markSwatches(pendingTemplate);
      } else if (opts && opts.revertToClassic) {
        pendingTemplate = applyColorTemplate('classic', { persist: true });
        profileSavedTemplate = pendingTemplate;
        markSwatches(pendingTemplate);
      }
    }

    /* ----- nav state: auth events + initial silent /api/me ----- */
    try {
      window.addEventListener('ml-auth-changed', (event) => {
        try {
          const user = (event && event.detail && event.detail.user) || null;
          // A null event means signed out (logout) → guests default Classic (spec §3).
          if (!user) closeProfileModalIfOpen();
          applyAuthUser(user, { revertToClassic: !user });
        } catch (e) { /* ignore */ }
      });
    } catch (e) { /* ignore */ }

    try {
      pendingTemplate = currentTemplate() || 'classic';
      getMe().then((user) => {
        try {
          if (user) applyAuthUser(user);
          else if (!currentTemplate()) applyColorTemplate('classic', { persist: false });
        } catch (e) { /* ignore */ }
      }).catch(() => null);
    } catch (e) { /* ignore */ }

    /* ----- logout ----- */
    try {
      const logoutBtn = byId('logoutBtn');
      if (logoutBtn && typeof logoutBtn.addEventListener === 'function') {
        logoutBtn.addEventListener('click', () => {
          logout().then(() => {
            closeProfileModalIfOpen();
            try { applyAuthUser(null, { revertToClassic: true }); } catch (e) { /* ignore */ }
          }).catch(() => null);
        });
      }
    } catch (e) { /* ignore */ }

    /* ----- login / register form (all elements optional until agent-7 markup lands) ----- */
    try {
      const loginModal = byId('loginModal');
      const submitBtn = byId('authSubmit');
      const toggleBtn = byId('authToggle'); // legacy toggle, may be absent
      const segLoginBtn = byId('authModeLogin');
      const segRegisterBtn = byId('authModeRegister');
      const segmentsEl = byId('authSegments');
      const panelEl = byId('authPanel');
      const passwordInput = byId('authPassword');
      const googleBtn = byId('authGoogle');
      const errorEl = byId('authError');
      const successEl = byId('authSuccess');
      const modeTitle = byId('authModeTitle');
      const confirmInput = byId('authConfirm');
      const rememberEl = byId('authRemember');
      const pwToggleBtn = byId('pwToggle');
      const secQuestionEl = byId('authSecQuestion');
      const secAnswerEl = byId('authSecAnswer');
      const forgotLinkBtn = byId('authForgotLink');
      const forgotPanel = byId('forgotPanel');
      const forgotStep2 = byId('forgotStep2');
      const forgotIdentEl = byId('forgotIdentifier');
      const forgotFindBtn = byId('forgotFindBtn');
      const forgotBackBtn = byId('forgotBackBtn');
      const forgotQuestionTextEl = byId('forgotQuestionText');
      const forgotAnswerEl = byId('forgotAnswer');
      const forgotNewPwEl = byId('forgotNewPw');
      const forgotConfirmPwEl = byId('forgotConfirmPw');
      const forgotResetBtn = byId('forgotResetBtn');
      const forgotErrorEl = byId('forgotError');
      const authFormEl = byId('authForm');

      function authReducedMotion() {
        try { return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
      }
      let authBusy = false;
      let modeSwitchTimer = 0;
      function applyAuthMode() {
        const isRegister = mode === 'register';
        setText(submitBtn, isRegister ? 'Create account' : 'Sign in');
        if (toggleBtn) setText(toggleBtn, isRegister ? 'Already have an account? Sign in' : 'New here? Create account');
        setText(modeTitle, isRegister ? 'Create your account' : 'Welcome back');
        if (segmentsEl) segmentsEl.classList.toggle('is-register', isRegister);
        if (segLoginBtn) {
          segLoginBtn.classList.toggle('active', !isRegister);
          segLoginBtn.setAttribute('aria-pressed', String(!isRegister));
        }
        if (segRegisterBtn) {
          segRegisterBtn.classList.toggle('active', isRegister);
          segRegisterBtn.setAttribute('aria-pressed', String(isRegister));
        }
        if (passwordInput) passwordInput.setAttribute('autocomplete', isRegister ? 'new-password' : 'current-password');
        // Confirm-password row + checklist: register mode only (animated open/close).
        const confirmRow = byId('authConfirmRow');
        if (confirmRow) {
          if (isRegister) {
            setVisible(confirmRow, true);
            if (typeof requestAnimationFrame === 'function') {
              requestAnimationFrame(() => confirmRow.classList.add('open'));
            } else {
              confirmRow.classList.add('open');
            }
          } else {
            confirmRow.classList.remove('open');
            const row = confirmRow;
            setTimeout(() => { if (mode === 'login') setVisible(row, false); }, authReducedMotion() ? 0 : 300);
          }
        } else if (confirmInput) {
          setVisible(confirmInput, isRegister);
        }
        const pwList = byId('pwChecklist');
        if (pwList) setVisible(pwList, isRegister);
        try { if (confirmInput) confirmInput.required = isRegister; } catch (e) { /* ignore */ }
        const idHint = byId('authIdHint');
        if (idHint) setVisible(idHint, isRegister);
        const secRow = byId('authSecRow');
        if (secRow) {
          if (isRegister) {
            setVisible(secRow, true);
            if (typeof requestAnimationFrame === 'function') {
              requestAnimationFrame(() => secRow.classList.add('open'));
            } else {
              secRow.classList.add('open');
            }
          } else {
            secRow.classList.remove('open');
            const row = secRow;
            setTimeout(() => { if (mode === 'login') setVisible(row, false); }, authReducedMotion() ? 0 : 300);
          }
        }
        const rememberRow = byId('authRememberRow');
        if (rememberRow) setVisible(rememberRow, !isRegister); // Remember me is a sign-in-only option
        if (forgotLinkBtn) setVisible(forgotLinkBtn, !isRegister);
        if (isRegister) updatePwChecklist();
        setErrorText(errorEl, '');
        if (isRegister) setErrorText(successEl, '');
      }
      function setMode(next, instant) {
        const target = next === 'register' ? 'register' : 'login';
        if (target === mode && !instant) return;
        if (authBusy && !instant) return;
        const switched = target !== mode;
        mode = target;
        if (switched) {
          try { if (passwordInput) passwordInput.value = ''; } catch (e) { /* ignore */ }
          try { if (confirmInput) confirmInput.value = ''; } catch (e) { /* ignore */ }
          try { updatePwChecklist(); } catch (e) { /* ignore */ }
        }
        const swap = () => {
          if (panelEl) {
            panelEl.classList.remove('is-switching');
            panelEl.classList.add('is-enter');
            void panelEl.offsetWidth; // restart transition from the enter offset
            panelEl.classList.remove('is-enter');
          }
          applyAuthMode();
        };
        if (instant || authReducedMotion() || !panelEl) {
          if (panelEl) panelEl.classList.remove('is-switching', 'is-enter');
          applyAuthMode();
          return;
        }
        panelEl.dataset.dir = mode === 'register' ? 'to-register' : 'to-login';
        panelEl.classList.add('is-switching');
        if (modeSwitchTimer) clearTimeout(modeSwitchTimer);
        modeSwitchTimer = setTimeout(swap, 150);
      }
      function checkPwRules(pw, confirmVal) {
        return {
          length: pw.length >= 8 && pw.length <= 128,
          upper: /[A-Z]/.test(pw),
          lower: /[a-z]/.test(pw),
          digit: /\d/.test(pw),
          symbol: /[^A-Za-z0-9]/.test(pw),
          match: confirmVal.length > 0 && confirmVal === pw,
        };
      }
      function pwRules() {
        const pw = passwordInput && typeof passwordInput.value === 'string' ? passwordInput.value : '';
        const confirmVal = confirmInput && typeof confirmInput.value === 'string' ? confirmInput.value : '';
        return checkPwRules(pw, confirmVal);
      }
      function updateChecklistEl(listId, rules) {
        try {
          const list = byId(listId);
          if (list) {
            list.querySelectorAll('li[data-rule]').forEach((li) => {
              try { li.classList.toggle('ok', !!rules[li.getAttribute('data-rule')]); } catch (e) { /* ignore */ }
            });
          }
        } catch (e) { /* ignore */ }
        return rules;
      }
      function updatePwChecklist() {
        return updateChecklistEl('pwChecklist', pwRules());
      }
      function updateForgotPwChecklist() {
        const pw = forgotNewPwEl && typeof forgotNewPwEl.value === 'string' ? forgotNewPwEl.value : '';
        const confirmVal = forgotConfirmPwEl && typeof forgotConfirmPwEl.value === 'string' ? forgotConfirmPwEl.value : '';
        return updateChecklistEl('forgotPwChecklist', checkPwRules(pw, confirmVal));
      }
      function allPwRulesOk(rules) {
        return Object.values(rules).every(Boolean);
      }
      if (passwordInput && typeof passwordInput.addEventListener === 'function') {
        passwordInput.addEventListener('input', () => { updatePwChecklist(); });
      }
      if (confirmInput && typeof confirmInput.addEventListener === 'function') {
        confirmInput.addEventListener('input', () => { updatePwChecklist(); });
      }
      if (pwToggleBtn && typeof pwToggleBtn.addEventListener === 'function') {
        pwToggleBtn.addEventListener('click', () => {
          try {
            if (!passwordInput) return;
            const show = passwordInput.type !== 'text';
            passwordInput.type = show ? 'text' : 'password';
            pwToggleBtn.classList.toggle('is-visible', show);
            pwToggleBtn.setAttribute('aria-pressed', String(show));
            pwToggleBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
            passwordInput.focus();
          } catch (e) { /* ignore */ }
        });
      }
      if (segLoginBtn && typeof segLoginBtn.addEventListener === 'function') {
        segLoginBtn.addEventListener('click', () => setMode('login'));
      }
      if (segRegisterBtn && typeof segRegisterBtn.addEventListener === 'function') {
        segRegisterBtn.addEventListener('click', () => setMode('register'));
      }
      if (toggleBtn && typeof toggleBtn.addEventListener === 'function') {
        toggleBtn.addEventListener('click', (event) => {
          try { if (event && typeof event.preventDefault === 'function') event.preventDefault(); } catch (e) { /* ignore */ }
          setMode(mode === 'register' ? 'login' : 'register');
        });
      }
      setMode(mode, true);
      if (googleBtn && typeof googleBtn.addEventListener === 'function') {
        googleBtn.addEventListener('click', async () => {
          try {
            const base = googleAuthUrl().replace(/\/api\/auth\/google$/, '');
            const res = await fetch(base + '/api/auth/google/status', { credentials: 'include' });
            const data = await res.json().catch(() => null);
            if (!res.ok || !data || data.configured !== true) {
              setErrorText(errorEl, 'Google sign-in is not set up yet. Please use email instead.');
              return;
            }
            location.assign(googleAuthUrl());
          } catch (e) {
            setErrorText(errorEl, 'Could not reach the sign-in server. Is the backend running?');
          }
        });
      }

      function resetPasswordVisibility() {
        try {
          if (passwordInput) passwordInput.type = 'password';
          if (pwToggleBtn) {
            pwToggleBtn.classList.remove('is-visible');
            pwToggleBtn.setAttribute('aria-pressed', 'false');
            pwToggleBtn.setAttribute('aria-label', 'Show password');
          }
        } catch (e) { /* ignore */ }
      }

      function closeLoginModal() {
        resetPasswordVisibility();
        try {
          if (!loginModal) return;
          if (glassController && typeof glassController.close === 'function') { glassController.close(loginModal); return; }
          const closer = loginModal.querySelector('#loginDone') || loginModal.querySelector('[data-glass-close]');
          if (closer && typeof closer.click === 'function') closer.click();
          else loginModal.hidden = true;
        } catch (e) { /* ignore */ }
      }

      async function handleAuthSubmit(event) {
        if (authBusy) return;
        authBusy = true;
        try { if (event && typeof event.preventDefault === 'function') event.preventDefault(); } catch (e) { /* ignore */ }
        const emailEl = byId('authEmail');
        const pwEl = byId('authPassword');
        const identifier = emailEl && typeof emailEl.value === 'string' ? emailEl.value.trim() : '';
        const password = pwEl && typeof pwEl.value === 'string' ? pwEl.value : '';
        setErrorText(errorEl, '');
        setErrorText(successEl, '');
        if (!identifier || !password) {
          setErrorText(errorEl, 'Please enter your username or email and password.');
          try { const target = !identifier ? emailEl : pwEl; if (target && typeof target.focus === 'function') target.focus(); } catch (e) { /* ignore */ }
          authBusy = false;
          return;
        }
        let secQuestion = '';
        let secAnswer = '';
        if (mode === 'register') {
          if (identifier.includes('@')) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
              setErrorText(errorEl, 'Please enter a valid email address or a username (3–24 letters, numbers, underscores).');
              try { if (emailEl) emailEl.focus(); } catch (e) { /* ignore */ }
              authBusy = false;
              return;
            }
          } else if (!/^[a-z0-9_]{3,24}$/.test(identifier.toLowerCase())) {
            setErrorText(errorEl, 'Username must be 3–24 letters, numbers, or underscores (or enter an email address).');
            try { if (emailEl) emailEl.focus(); } catch (e) { /* ignore */ }
            authBusy = false;
            return;
          }
          const rules = pwRules();
          if (!allPwRulesOk(rules)) {
            const confirmVal = confirmInput && typeof confirmInput.value === 'string' ? confirmInput.value : '';
            setErrorText(errorEl, confirmVal && confirmVal !== password
              ? 'Passwords do not match. Please check the checklist below.'
              : 'Please complete all the password requirements below.');
            try { if (pwEl) pwEl.focus(); } catch (e) { /* ignore */ }
            authBusy = false;
            return;
          }
          secQuestion = secQuestionEl && typeof secQuestionEl.value === 'string' ? secQuestionEl.value.trim() : '';
          secAnswer = secAnswerEl && typeof secAnswerEl.value === 'string' ? secAnswerEl.value.trim() : '';
          if (secQuestionEl && !secQuestion) {
            setErrorText(errorEl, 'Please choose a security question for password recovery.');
            try { secQuestionEl.focus(); } catch (e) { /* ignore */ }
            authBusy = false;
            return;
          }
          if (secAnswerEl && secAnswer.length < 2) {
            setErrorText(errorEl, 'Please enter a security answer (at least 2 characters).');
            try { secAnswerEl.focus(); } catch (e) { /* ignore */ }
            authBusy = false;
            return;
          }
        }
        const rememberMe = mode === 'register' ? true : (rememberEl ? !!rememberEl.checked : true);
        const origSubmitText = submitBtn && typeof submitBtn.textContent === 'string' ? submitBtn.textContent : null;
        try {
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.setAttribute('aria-busy', 'true');
            setText(submitBtn, mode === 'register' ? 'Creating account…' : 'Signing in…');
          }
        } catch (e) { /* ignore */ }
        const clearColdStart = startColdStartHint('authStatus', submitBtn);
        try {
          if (mode === 'register') {
            await register(identifier, password, undefined, undefined, rememberMe, secQuestion || undefined, secAnswer || undefined);
          } else {
            await login(identifier, password, undefined, rememberMe);
          }
          // ml-auth-changed event already updated nav/template via the listener above.
          const fresh = (() => { try { return getCurrentUser(); } catch (e) { return null; } })();
          if (fresh) { try { applyAuthUser(fresh); } catch (e) { /* ignore */ } }
          try { if (pwEl) pwEl.value = ''; } catch (e) { /* ignore */ }
          try { if (confirmInput) confirmInput.value = ''; } catch (e) { /* ignore */ }
          try { if (secQuestionEl) secQuestionEl.value = ''; } catch (e) { /* ignore */ }
          try { if (secAnswerEl) secAnswerEl.value = ''; } catch (e) { /* ignore */ }
          try { updatePwChecklist(); } catch (e) { /* ignore */ }
          closeLoginModal();
        } catch (err) {
          setErrorText(errorEl, (err && err.message) || 'Could not sign in. Please try again.');
        } finally {
          clearColdStart();
          authBusy = false;
          try {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.removeAttribute('aria-busy');
              if (origSubmitText !== null) setText(submitBtn, origSubmitText);
            }
          } catch (e) { /* ignore */ }
        }
      }

      // Wire button click AND form submit; authBusy guards implicit-submission double-fires.
      const form = (() => { try { return (submitBtn && submitBtn.closest && submitBtn.closest('form')) || (loginModal && loginModal.querySelector('form')) || null; } catch (e) { return null; } })();
      if (form && typeof form.addEventListener === 'function') form.addEventListener('submit', handleAuthSubmit);
      if (submitBtn && typeof submitBtn.addEventListener === 'function') submitBtn.addEventListener('click', handleAuthSubmit);
      if (submitBtn || toggleBtn) setMode(mode);

      /* ----- inline forgot-password flow (security question) ----- */
      let forgotBusy = false;
      function openForgotView() {
        if (!forgotPanel) return;
        setErrorText(errorEl, '');
        setErrorText(successEl, '');
        setErrorText(forgotErrorEl, '');
        setVisible(segmentsEl, false);
        setVisible(modeTitle, false);
        setVisible(authFormEl, false);
        setVisible(forgotPanel, true);
        setVisible(forgotStep2, false);
        try {
          const emailEl = byId('authEmail');
          if (forgotIdentEl && emailEl && emailEl.value && !forgotIdentEl.value) forgotIdentEl.value = emailEl.value.trim();
          if (forgotAnswerEl) forgotAnswerEl.value = '';
          if (forgotNewPwEl) forgotNewPwEl.value = '';
          if (forgotConfirmPwEl) forgotConfirmPwEl.value = '';
          updateForgotPwChecklist();
          if (forgotIdentEl) forgotIdentEl.focus();
        } catch (e) { /* ignore */ }
      }
      function closeForgotView(prefillIdentifier, successMessage) {
        if (forgotPanel) setVisible(forgotPanel, false);
        if (forgotStep2) setVisible(forgotStep2, false);
        setErrorText(forgotErrorEl, '');
        setVisible(segmentsEl, true);
        setVisible(modeTitle, true);
        setVisible(authFormEl, true);
        setMode('login', true);
        const emailEl = byId('authEmail');
        try {
          if (prefillIdentifier && emailEl) emailEl.value = prefillIdentifier;
          if (passwordInput) passwordInput.value = '';
        } catch (e) { /* ignore */ }
        if (successMessage) {
          setErrorText(successEl, successMessage);
          try { if (passwordInput) passwordInput.focus(); } catch (e) { /* ignore */ }
        } else {
          try { if (emailEl) emailEl.focus(); } catch (e) { /* ignore */ }
        }
      }
      if (forgotLinkBtn && typeof forgotLinkBtn.addEventListener === 'function') {
        forgotLinkBtn.addEventListener('click', openForgotView);
      }
      if (forgotBackBtn && typeof forgotBackBtn.addEventListener === 'function') {
        forgotBackBtn.addEventListener('click', () => closeForgotView());
      }
      if (forgotNewPwEl && typeof forgotNewPwEl.addEventListener === 'function') {
        forgotNewPwEl.addEventListener('input', updateForgotPwChecklist);
      }
      if (forgotConfirmPwEl && typeof forgotConfirmPwEl.addEventListener === 'function') {
        forgotConfirmPwEl.addEventListener('input', updateForgotPwChecklist);
      }
      async function handleForgotFind() {
        if (forgotBusy) return;
        const ident = forgotIdentEl && typeof forgotIdentEl.value === 'string' ? forgotIdentEl.value.trim() : '';
        setErrorText(forgotErrorEl, '');
        if (!ident) {
          setErrorText(forgotErrorEl, 'Please enter your username or email.');
          try { if (forgotIdentEl) forgotIdentEl.focus(); } catch (e) { /* ignore */ }
          return;
        }
        forgotBusy = true;
        const origText = forgotFindBtn ? forgotFindBtn.textContent : null;
        try {
          if (forgotFindBtn) {
            forgotFindBtn.disabled = true;
            forgotFindBtn.setAttribute('aria-busy', 'true');
            setText(forgotFindBtn, 'Looking up…');
          }
        } catch (e) { /* ignore */ }
        const clearColdStart = startColdStartHint('forgotStatus', forgotFindBtn);
        try {
          const data = await forgotQuestion(ident);
          setText(forgotQuestionTextEl, (data && data.questionText) || '');
          setVisible(forgotStep2, true);
          try { if (forgotAnswerEl) { forgotAnswerEl.value = ''; forgotAnswerEl.focus(); } } catch (e) { /* ignore */ }
        } catch (err) {
          setVisible(forgotStep2, false);
          setErrorText(forgotErrorEl, (err && err.message) || 'No security question is set for this account — please contact the admin.');
        } finally {
          clearColdStart();
          forgotBusy = false;
          try {
            if (forgotFindBtn) {
              forgotFindBtn.disabled = false;
              forgotFindBtn.removeAttribute('aria-busy');
              if (origText !== null) setText(forgotFindBtn, origText);
            }
          } catch (e) { /* ignore */ }
        }
      }
      async function handleForgotReset() {
        if (forgotBusy) return;
        const ident = forgotIdentEl && typeof forgotIdentEl.value === 'string' ? forgotIdentEl.value.trim() : '';
        const answer = forgotAnswerEl && typeof forgotAnswerEl.value === 'string' ? forgotAnswerEl.value.trim() : '';
        const newPw = forgotNewPwEl && typeof forgotNewPwEl.value === 'string' ? forgotNewPwEl.value : '';
        const confirmPw = forgotConfirmPwEl && typeof forgotConfirmPwEl.value === 'string' ? forgotConfirmPwEl.value : '';
        setErrorText(forgotErrorEl, '');
        if (!ident) {
          setErrorText(forgotErrorEl, 'Please enter your username or email.');
          try { if (forgotIdentEl) forgotIdentEl.focus(); } catch (e) { /* ignore */ }
          return;
        }
        if (answer.length < 2) {
          setErrorText(forgotErrorEl, 'Please enter your security answer.');
          try { if (forgotAnswerEl) forgotAnswerEl.focus(); } catch (e) { /* ignore */ }
          return;
        }
        const rules = updateForgotPwChecklist();
        if (!allPwRulesOk(rules)) {
          setErrorText(forgotErrorEl, confirmPw && confirmPw !== newPw
            ? 'New passwords do not match. Please check the checklist below.'
            : 'Please complete all the password requirements below.');
          try { if (forgotNewPwEl) forgotNewPwEl.focus(); } catch (e) { /* ignore */ }
          return;
        }
        forgotBusy = true;
        const origText = forgotResetBtn ? forgotResetBtn.textContent : null;
        try {
          if (forgotResetBtn) {
            forgotResetBtn.disabled = true;
            forgotResetBtn.setAttribute('aria-busy', 'true');
            setText(forgotResetBtn, 'Resetting…');
          }
        } catch (e) { /* ignore */ }
        const clearColdStart = startColdStartHint('forgotStatus', forgotResetBtn);
        try {
          await forgotReset(ident, answer, newPw);
          try {
            if (forgotAnswerEl) forgotAnswerEl.value = '';
            if (forgotNewPwEl) forgotNewPwEl.value = '';
            if (forgotConfirmPwEl) forgotConfirmPwEl.value = '';
            updateForgotPwChecklist();
          } catch (e) { /* ignore */ }
          closeForgotView(ident, 'Password updated! Sign in with your new password.');
        } catch (err) {
          setErrorText(forgotErrorEl, (err && err.message) || 'Could not reset your password. Please check your answer and try again.');
        } finally {
          clearColdStart();
          forgotBusy = false;
          try {
            if (forgotResetBtn) {
              forgotResetBtn.disabled = false;
              forgotResetBtn.removeAttribute('aria-busy');
              if (origText !== null) setText(forgotResetBtn, origText);
            }
          } catch (e) { /* ignore */ }
        }
      }
      if (forgotFindBtn && typeof forgotFindBtn.addEventListener === 'function') {
        forgotFindBtn.addEventListener('click', handleForgotFind);
      }
      if (forgotIdentEl && typeof forgotIdentEl.addEventListener === 'function') {
        forgotIdentEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); handleForgotFind(); }
        });
      }
      if (forgotResetBtn && typeof forgotResetBtn.addEventListener === 'function') {
        forgotResetBtn.addEventListener('click', handleForgotReset);
      }
      if (forgotConfirmPwEl && typeof forgotConfirmPwEl.addEventListener === 'function') {
        forgotConfirmPwEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); handleForgotReset(); }
        });
      }

    } catch (e) { /* ignore */ }

    /* ----- profile modal ----- */
    try {
      const profileModal = byId('profileModal');
      const navUser = byId('navUser');
      const profileError = byId('profileError');

      function openProfile() {
        if (!profileModal) return;
        const user = knownUser || (() => { try { return getCurrentUser(); } catch (e) { return null; } })();
        const nameEl = byId('profileName');
        const usernameEl = byId('profileUsername');
        const secQEl = byId('profileSecQuestion');
        const secAEl = byId('profileSecAnswer');
        const secHintEl = byId('profileSecHint');
        const infoPop = byId('profileUsernameInfo');
        const infoBtn = byId('profileUsernameInfoBtn');
        try { if (infoPop) setVisible(infoPop, false); } catch (e) { /* ignore */ }
        try { if (infoBtn) infoBtn.setAttribute('aria-expanded', 'false'); } catch (e) { /* ignore */ }
        try { if (nameEl) nameEl.value = (user && user.displayName) || ''; } catch (e) { /* ignore */ }
        try { if (usernameEl) usernameEl.value = (user && user.username) || ''; } catch (e) { /* ignore */ }
        try { if (secQEl) secQEl.value = ''; } catch (e) { /* ignore */ }
        try { if (secAEl) secAEl.value = ''; } catch (e) { /* ignore */ }
        if (secHintEl) {
          setText(secHintEl, (user && user.hasSecurityQuestion)
            ? 'Security question set — select a new one below to update.'
            : 'Not set yet — add one to recover your account if you forget your password.');
        }
        setErrorText(profileError, '');
        pendingTemplate = sanitizeTemplate((user && user.colorTemplate) || profileSavedTemplate || pendingTemplate);
        profileSavedTemplate = pendingTemplate;
        markSwatches(pendingTemplate);
        try {
          if (glassController && typeof glassController.open === 'function') glassController.open(profileModal, navUser);
          else profileModal.hidden = false;
        } catch (e) { try { profileModal.hidden = false; } catch (e2) { /* ignore */ } }
      }

      function closeProfile() {
        try {
          if (!profileModal) return;
          if (glassController && typeof glassController.close === 'function') { glassController.close(profileModal); return; }
          const closer = profileModal.querySelector('[data-glass-close]');
          if (closer && typeof closer.click === 'function') closer.click();
          else profileModal.hidden = true;
        } catch (e) { /* ignore */ }
      }

      if (navUser && typeof navUser.addEventListener === 'function') {
        navUser.addEventListener('click', (event) => {
          try {
            const t = event && event.target;
            if (t && typeof t.closest === 'function' && t.closest('#logoutBtn, #adminLink')) return;
          } catch (e) { /* ignore */ }
          openProfile();
        });
      }

      const usernameInfoBtn = byId('profileUsernameInfoBtn');
      const usernameInfoPop = byId('profileUsernameInfo');
      if (usernameInfoBtn && usernameInfoPop && typeof usernameInfoBtn.addEventListener === 'function') {
        usernameInfoBtn.addEventListener('click', () => {
          try {
            const open = usernameInfoPop.hidden;
            setVisible(usernameInfoPop, open);
            usernameInfoBtn.setAttribute('aria-expanded', String(open));
          } catch (e) { /* ignore */ }
        });
      }

      // Template swatches: instant preview (data-color only), persist happens on Save.
      try {
        const scope = profileModal || document;
        scope.querySelectorAll('.template-swatch[data-template]').forEach((sw) => {
          if (typeof sw.addEventListener !== 'function') return;
          const previewOnHover = () => {
            try {
              const v = sanitizeTemplate(sw.getAttribute('data-template'));
              const pv = byId('templatePreview');
              if (pv) pv.dataset.preview = v;
              const pn = byId('previewName');
              if (pn) pn.textContent = templateLabel(v);
            } catch (e) { /* ignore */ }
          };
          const previewReset = () => {
            try {
              const pv = byId('templatePreview');
              if (pv) pv.dataset.preview = pendingTemplate;
              const pn = byId('previewName');
              if (pn) pn.textContent = templateLabel(pendingTemplate);
            } catch (e) { /* ignore */ }
          };
          sw.addEventListener('mouseenter', previewOnHover);
          sw.addEventListener('mouseleave', previewReset);
          sw.addEventListener('focus', previewOnHover);
          sw.addEventListener('blur', previewReset);
          sw.addEventListener('click', (event) => {
            try { if (event && typeof event.preventDefault === 'function') event.preventDefault(); } catch (e) { /* ignore */ }
            pendingTemplate = applyColorTemplate(sw.getAttribute('data-template'), { persist: false });
            markSwatches(pendingTemplate);
          });
        });
      } catch (e) { /* ignore */ }

      const saveBtn = byId('profileSave');
      let profileBusy = false;
      async function handleProfileSave(event) {
        if (profileBusy) return;
        profileBusy = true;
        try { if (event && typeof event.preventDefault === 'function') event.preventDefault(); } catch (e) { /* ignore */ }
        const nameEl = byId('profileName');
        const usernameEl = byId('profileUsername');
        const secQEl = byId('profileSecQuestion');
        const secAEl = byId('profileSecAnswer');
        const displayName = nameEl && typeof nameEl.value === 'string' ? nameEl.value.trim() : '';
        const username = usernameEl && typeof usernameEl.value === 'string' ? usernameEl.value.trim().toLowerCase() : '';
        const secQuestion = secQEl && typeof secQEl.value === 'string' ? secQEl.value.trim() : '';
        const secAnswer = secAEl && typeof secAEl.value === 'string' ? secAEl.value.trim() : '';
        setErrorText(profileError, '');
        if (username && !/^[a-z0-9_]{3,24}$/.test(username)) {
          setErrorText(profileError, 'Username must be 3–24 lowercase letters, numbers, or underscores.');
          try { if (usernameEl && typeof usernameEl.focus === 'function') usernameEl.focus(); } catch (e) { /* ignore */ }
          profileBusy = false;
          return;
        }
        if (secQuestion || secAnswer) {
          if (!secQuestion) {
            setErrorText(profileError, 'Please choose a security question to save your recovery answer.');
            try { if (secQEl && typeof secQEl.focus === 'function') secQEl.focus(); } catch (e) { /* ignore */ }
            profileBusy = false;
            return;
          }
          if (secAnswer.length < 2) {
            setErrorText(profileError, 'Please enter a security answer (at least 2 characters).');
            try { if (secAEl && typeof secAEl.focus === 'function') secAEl.focus(); } catch (e) { /* ignore */ }
            profileBusy = false;
            return;
          }
        }
        const payload = { displayName, colorTemplate: pendingTemplate };
        if (username) payload.username = username;
        if (secQuestion && secAnswer) {
          payload.securityQuestionKey = secQuestion;
          payload.securityAnswer = secAnswer;
        }
        const origSaveText = saveBtn && typeof saveBtn.textContent === 'string' ? saveBtn.textContent : null;
        try {
          if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.setAttribute('aria-busy', 'true');
            setText(saveBtn, 'Saving…');
          }
        } catch (e) { /* ignore */ }
        const statusAnchor = (() => {
          try { return (saveBtn && typeof saveBtn.closest === 'function' && saveBtn.closest('.profile-actions, .glass-actions')) || saveBtn; } catch (e) { return saveBtn; }
        })();
        const clearColdStart = startColdStartHint('profileStatus', statusAnchor);
        try {
          const user = await patchMe(payload);
          if (user) applyAuthUser(user);
          else { profileSavedTemplate = applyColorTemplate(pendingTemplate, { persist: true }); }
          closeProfile();
        } catch (err) {
          setErrorText(profileError, (err && err.message) || 'Could not save your profile. Please try again.');
        } finally {
          clearColdStart();
          profileBusy = false;
          try {
            if (saveBtn) {
              saveBtn.disabled = false;
              saveBtn.removeAttribute('aria-busy');
              if (origSaveText !== null) setText(saveBtn, origSaveText);
            }
          } catch (e) { /* ignore */ }
        }
      }

      const profileForm = (() => { try { return (saveBtn && saveBtn.closest && saveBtn.closest('form')) || (profileModal && profileModal.querySelector('form')) || null; } catch (e) { return null; } })();
      if (profileForm && typeof profileForm.addEventListener === 'function') profileForm.addEventListener('submit', handleProfileSave);
      if (saveBtn && typeof saveBtn.addEventListener === 'function') saveBtn.addEventListener('click', handleProfileSave);
    } catch (e) { /* ignore */ }
  } catch (e) { /* auth UI must never break theme/glass/proto */ }
}

export function initTheme(toggleEl) {
  function getRoot() {
    try {
      if (typeof document !== 'undefined' && document && document.documentElement) {
        return document.documentElement;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function getStorage() {
    try {
      return typeof globalThis !== 'undefined' && globalThis.localStorage
        ? globalThis.localStorage
        : null;
    } catch (e) {
      return null;
    }
  }

  function setTheme(theme) {
    const value = theme === 'dark' ? 'dark' : 'light';
    const root = getRoot();
    if (root && typeof root.setAttribute === 'function') {
      root.setAttribute('data-theme', value);
    }
    try {
      const storage = getStorage();
      if (storage && typeof storage.setItem === 'function') storage.setItem('theme', value);
    } catch (e) { /* ignore */ }
    if (!toggleEl) return;

    const isDark = value === 'dark';
    if (typeof toggleEl.setAttribute === 'function') {
      toggleEl.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    try {
      toggleEl.innerHTML = isDark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12H5M19 12h2.5M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3a7 7 0 1 0 9 9 9 9 0 0 1-9-9Z"/></svg>';
    } catch (e) { /* ignore */ }
  }

  let saved = null;
  try {
    const storage = getStorage();
    if (storage && typeof storage.getItem === 'function') saved = storage.getItem('theme');
  } catch (e) {
    saved = null;
  }
  setTheme(saved === 'dark' ? 'dark' : 'light');

  if (toggleEl && typeof toggleEl.addEventListener === 'function') {
    toggleEl.addEventListener('click', () => {
      const root = getRoot();
      const current = root && typeof root.getAttribute === 'function' &&
        root.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  try { initGlassDialogs(); } catch (e) { /* ignore */ }
  try { initAuthUI(); } catch (e) { /* ignore */ }

  return setTheme;
}
