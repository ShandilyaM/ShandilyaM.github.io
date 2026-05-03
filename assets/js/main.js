/* =========================================================
   Shandilya M — Portfolio
   Vanilla JS: theme toggle, mobile drawer, reveal-on-scroll,
   scroll spy, sticky-header shadow, footer year.
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'theme-pref';
  const root = document.documentElement;

  /* ---------- Theme ---------- */
  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
  }

  applyTheme(getInitialTheme());

  document.addEventListener('DOMContentLoaded', function () {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem(STORAGE_KEY, next); } catch (_) { /* ignore */ }
      });
    }

    /* React to system theme changes only when user hasn't set a preference */
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    if (mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(e.matches ? 'light' : 'dark');
        }
      });
    }

    /* ---------- Mobile nav drawer ---------- */
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu   = document.getElementById('nav-menu');

    function closeMenu() {
      if (!navMenu || !navToggle) return;
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', function () {
        const isOpen = navMenu.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });

      navMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 880) closeMenu();
      });
    }

    /* ---------- Smooth scroll for in-page anchors ----------
       Native CSS handles this, but we offset for the sticky header
       and respect prefers-reduced-motion. */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const headerH = document.querySelector('.site-header')?.offsetHeight || 0;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
        window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', href);
      });
    });

    /* ---------- Reveal on scroll ---------- */
    const revealTargets = document.querySelectorAll('.section, .hero, .project-card, .stat-card, .timeline-item, .cert-item');
    revealTargets.forEach(function (el) { el.classList.add('reveal'); });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

      revealTargets.forEach(function (el) { io.observe(el); });
    } else {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------- Scroll spy ---------- */
    const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    const sectionIds = navLinks
      .map(function (a) { return a.getAttribute('href'); })
      .filter(function (h) { return h && h.startsWith('#') && h.length > 1; });
    const sections = sectionIds
      .map(function (id) { return document.querySelector(id); })
      .filter(Boolean);

    function setActive(id) {
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.classList.add('is-active');
        else a.classList.remove('is-active');
      });
    }

    if ('IntersectionObserver' in window && sections.length) {
      const spy = new IntersectionObserver(function (entries) {
        /* Choose the entry closest to the top that is intersecting. */
        const visible = entries
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        if (visible[0]) setActive(visible[0].target.id);
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }

    /* ---------- Sticky header shadow on scroll ---------- */
    const header = document.querySelector('.site-header');
    function onScroll() {
      if (!header) return;
      if (window.scrollY > 8) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ---------- Footer year ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  });
})();
