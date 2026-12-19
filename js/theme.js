/* ============================================================
   THEME — shared light/dark toggle
   Usage: initTheme(document.getElementById('themeToggle'))
   ============================================================ */

/* ---------- Glass dialogs (login + prototype) — shared, defensive ---------- */
let glassInitialized = false;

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
          .filter((node) => !node.disabled && !node.hidden && node.getAttribute('aria-hidden') !== 'true');
      } catch (e) { return []; }
    }
    function safeFocus(node) {
      if (node && typeof node.focus === 'function') {
        try { node.focus(); } catch (e) { /* focus is best-effort */ }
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
        if (backdrop.id === 'loginModal') target = backdrop.querySelector('#loginDone');
        else if (backdrop.id === 'protoModal') target = backdrop.querySelector('#protoGotIt');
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
          try { target = document.getElementById('output') || document.getElementById('runBtn'); } catch (e) { /* ignore */ }
        }
        if (!target) {
          try { if (backdrop.id === 'loginModal') target = document.getElementById('loginBtn'); } catch (e) { /* ignore */ }
        }
        if (target && (!document.contains || document.contains(target))) safeFocus(target);
      }
    }
    function closeOpenGlass(opts) {
      if (openState) closeGlass(openState.backdrop, opts);
    }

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
          openGlass(proto, null);
        } catch (e) { /* ignore */ }
      };
      if (typeof setTimeout === 'function') setTimeout(maybeOpenProto, 350);
      else maybeOpenProto();
    } catch (e) { /* ignore */ }
  } catch (e) { /* dialog init must never break the theme toggle */ }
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

  return setTheme;
}
