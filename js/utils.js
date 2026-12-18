/* ============================================================
   UTILS — small shared helpers
   ============================================================ */

/** Escape a string before inserting it into HTML. */
export function escapeHtml(str) {
  let text;
  try {
    text = String(str);
  } catch (e) {
    text = '';
  }
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Reveal elements with the .reveal class as they scroll into view. */
export function initReveal() {
  if (typeof document === 'undefined' || !document || typeof document.querySelectorAll !== 'function') return;
  const els = document.querySelectorAll('.reveal');
  if (!els || !els.length) return;

  if (typeof IntersectionObserver !== 'function') {
    // No observer support: show everything instead of leaving it hidden.
    if (typeof els.forEach === 'function') {
      els.forEach((el) => {
        if (el && el.classList && typeof el.classList.add === 'function') el.classList.add('in');
      });
    }
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry && entry.isIntersecting && entry.target) {
        if (entry.target.classList && typeof entry.target.classList.add === 'function') {
          entry.target.classList.add('in');
        }
        if (typeof observer.unobserve === 'function') observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  if (typeof els.forEach === 'function') {
    els.forEach((el) => {
      if (el) observer.observe(el);
    });
  }
}

/** Toggle the mobile nav dropdown. */
export function initMobileNav(navLinks, hamburger) {
  if (!navLinks || !hamburger) return;

  function setExpanded(isOpen) {
    if (typeof hamburger.setAttribute !== 'function') return;
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  function isOpen() {
    const cl = navLinks.classList;
    if (!cl || typeof cl.contains !== 'function') return false;
    return cl.contains('open');
  }

  function closeNav(restoreFocus) {
    if (navLinks.classList && typeof navLinks.classList.remove === 'function') {
      navLinks.classList.remove('open');
    }
    setExpanded(false);
    if (restoreFocus === true && typeof hamburger.focus === 'function') {
      try { hamburger.focus(); } catch (e) { /* ignore */ }
    }
  }

  function isInside(node, target) {
    if (!node || target == null) return false;
    if (node === target) return true;
    if (typeof node.contains === 'function') {
      try { return node.contains(target); } catch (e) { return false; }
    }
    return false;
  }

  if (typeof hamburger.addEventListener === 'function') {
    hamburger.addEventListener('click', () => {
      let isOpen = false;
      if (navLinks.classList && typeof navLinks.classList.toggle === 'function') {
        isOpen = navLinks.classList.toggle('open');
      }
      setExpanded(isOpen);
    });
  }

  if (typeof navLinks.querySelectorAll === 'function') {
    const links = navLinks.querySelectorAll('a');
    if (links && typeof links.forEach === 'function') {
      links.forEach((a) => {
        if (a && typeof a.addEventListener === 'function') {
          a.addEventListener('click', () => closeNav(false));
        }
      });
    } else if (links && links.length) {
      for (let i = 0; i < links.length; i++) {
        const a = links[i];
        if (a && typeof a.addEventListener === 'function') {
          a.addEventListener('click', () => closeNav(false));
        }
      }
    }
  }

  if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (event) => {
      if (!event) return;
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      if (!isOpen()) return;
      closeNav(true);
    });

    const onOutside = (event) => {
      if (!event || !isOpen()) return;
      const target = event.target;
      if (isInside(navLinks, target) || isInside(hamburger, target)) return;
      closeNav(false);
    };

    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('click', onOutside);
  }
}
