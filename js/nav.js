/* ==========================================================================
   nav.js — shared on every page
   1. Mobile hamburger menu (brief: "responsive navigation menus")
   2. Dark-mode toggle (A1: custom properties make theming easy)
   3. Out-of-scope nav links do nothing (see README "Scope")
   Plain script (not a module) so it runs on every page with `defer`.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Hamburger menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Escape closes the menu and returns focus to the button (keyboard users)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    // If the window grows past the mobile breakpoint, reset menu state
    const desktop = window.matchMedia('(min-width: 62rem)')  // A3: matches the CSS nav breakpoint;
    desktop.addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* ---------- 2. Theme toggle ----------
     Preference saved in localStorage. Wrapped in try/catch because storage
     can be blocked (private browsing, strict settings). No inline script is
     allowed by the CSP, so there may be a brief light flash before dark mode
     applies — acceptable for a prototype; noted in README. */
  const themeBtn = document.querySelector('.theme-toggle');
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    if (themeBtn) {
      // Label stays "Dark mode"; aria-pressed tells screen readers if it's on
      themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (_) { /* storage unavailable */ }
  applyTheme(saved || 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (_) { /* ignore */ }
    });
  }

  /* ---------- 3. Out-of-scope links ----------
     A2 feedback + A3 usability finding U2: testers tapped Training, Maps and
     Challenges and nothing happened, so they kept trying other links. Now a
     tap shows a short message explaining the item isn't in the prototype
     (Nielsen: visibility of system status). Built with textContent only. */
  let toast = null;
  let toastTimer = null;

  function showToast(text) {
    if (!toast) {
      toast = document.createElement('p');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');   // announced by screen readers
      document.body.append(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3000);
  }

  document.querySelectorAll('a[aria-disabled="true"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const label = (link.getAttribute('aria-label') || link.textContent)
        .replace(/\(not part of this prototype\)/i, '')
        .replace(/soon$/i, '')
        .trim();
      showToast(`${label} isn't part of this prototype yet.`);
    });
  });
})();
