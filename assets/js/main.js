/* =========================================================
   Shandilya M — Portfolio v2
   Vanilla JS only. No frameworks.
   Sections:
     - THEME (View Transitions API + circular reveal)
     - MOBILE NAV
     - SMOOTH SCROLL
     - REVEAL ON SCROLL
     - SCROLL SPY + ANIMATED UNDERLINE
     - STICKY HEADER SHADOW
     - SCROLL PROGRESS BAR
     - STAT COUNTERS
     - MARQUEE DUPLICATION
     - MAGNETIC BUTTONS
     - 3D TILT + SPOTLIGHT
     - CUSTOM CURSOR
     - FOOTER SPLIT TEXT
     - LOAD ENTRANCE
   ========================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'theme-pref';
  const root = document.documentElement;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ============ THEME ============ */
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

  // Apply theme synchronously to avoid flash of incorrect theme
  applyTheme(getInitialTheme());

  function toggleTheme(event) {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';

    // Capture click coords for the circular reveal
    const x = event && typeof event.clientX === 'number' ? event.clientX : window.innerWidth / 2;
    const y = event && typeof event.clientY === 'number' ? event.clientY : window.innerHeight / 2;
    root.style.setProperty('--vt-x', x + 'px');
    root.style.setProperty('--vt-y', y + 'px');

    const persist = () => {
      try { localStorage.setItem(STORAGE_KEY, next); } catch (_) { /* ignore */ }
    };

    // Use View Transitions API when available + motion is allowed
    if (!reduceMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        applyTheme(next);
      });
      persist();
    } else {
      applyTheme(next);
      persist();
    }
  }

  /* ============ DOM-READY WIRING ============ */
  document.addEventListener('DOMContentLoaded', function () {

    /* ---- THEME TOGGLE ---- */
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }

    // React to system theme changes only when user hasn't set a preference
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    if (mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(e.matches ? 'light' : 'dark');
        }
      });
    }

    /* ============ MOBILE NAV DRAWER ============ */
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

    /* ============ SMOOTH SCROLL ============ */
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

    /* ============ REVEAL ON SCROLL ============ */
    const revealTargets = document.querySelectorAll(
      '.section, .hero, .project-card, .stat-card, .timeline-item, .cert-item, .skill-group, .footer-signature'
    );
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

    /* ============ SCROLL SPY + ANIMATED UNDERLINE ============ */
    const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    const navMenuEl = document.getElementById('nav-menu');
    const navUnderline = document.querySelector('.nav-underline');

    const sectionIds = navLinks
      .map(function (a) { return a.getAttribute('href'); })
      .filter(function (h) { return h && h.startsWith('#') && h.length > 1; });
    const sections = sectionIds
      .map(function (id) { return document.querySelector(id); })
      .filter(Boolean);

    function moveUnderlineTo(linkEl) {
      if (!navUnderline || !navMenuEl || !linkEl) return;
      if (window.innerWidth <= 880) {
        navUnderline.classList.remove('is-visible');
        return;
      }
      const linkRect = linkEl.getBoundingClientRect();
      const menuRect = navMenuEl.getBoundingClientRect();
      const x = linkRect.left - menuRect.left;
      const w = linkRect.width;
      navUnderline.style.transform = 'translateX(' + x + 'px)';
      navUnderline.style.width = w + 'px';
      navUnderline.classList.add('is-visible');
    }

    function setActive(id) {
      let activeLink = null;
      navLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) {
          a.classList.add('is-active');
          activeLink = a;
        } else {
          a.classList.remove('is-active');
        }
      });
      if (activeLink) moveUnderlineTo(activeLink);
      else if (navUnderline) navUnderline.classList.remove('is-visible');
    }

    if ('IntersectionObserver' in window && sections.length) {
      const spy = new IntersectionObserver(function (entries) {
        const visible = entries
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        if (visible[0]) setActive(visible[0].target.id);
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }

    // Hover preview on nav-links: slide underline to hovered item
    navLinks.forEach(function (a) {
      a.addEventListener('mouseenter', function () { moveUnderlineTo(a); });
    });
    if (navMenuEl) {
      navMenuEl.addEventListener('mouseleave', function () {
        const active = navMenuEl.querySelector('.nav-link.is-active');
        if (active) moveUnderlineTo(active);
        else if (navUnderline) navUnderline.classList.remove('is-visible');
      });
    }
    window.addEventListener('resize', function () {
      const active = document.querySelector('.nav-link.is-active');
      if (active) moveUnderlineTo(active);
    });

    /* ============ STICKY HEADER SHADOW + SCROLL PROGRESS ============ */
    const header = document.querySelector('.site-header');
    const progressBar = document.querySelector('.scroll-progress__bar');
    let scrollPending = false;

    function onScroll() {
      if (header) {
        if (window.scrollY > 8) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
      }
      if (progressBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progressBar.style.width = pct + '%';
      }
      scrollPending = false;
    }
    function requestScroll() {
      if (scrollPending) return;
      scrollPending = true;
      requestAnimationFrame(onScroll);
    }
    onScroll();
    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll, { passive: true });

    /* ============ STAT COUNTERS ============ */
    const counters = document.querySelectorAll('[data-count-to]');
    if ('IntersectionObserver' in window && counters.length) {
      const counterIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { counterIO.observe(el); });
    }

    function animateCounter(el) {
      const target = parseFloat(el.getAttribute('data-count-to')) || 0;
      const suffix = el.getAttribute('data-count-suffix') || '';
      const decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);

      if (reduceMotion) {
        el.textContent = formatNumber(target, decimals) + suffix;
        return;
      }

      const duration = 1500;
      const start = performance.now();
      function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const v = target * easeOutCubic(t);
        el.textContent = formatNumber(v, decimals) + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = formatNumber(target, decimals) + suffix;
      }
      requestAnimationFrame(tick);
    }
    function formatNumber(v, decimals) {
      if (decimals > 0) return v.toFixed(decimals);
      return Math.round(v).toString();
    }

    /* ============ MARQUEE ============ */
    // Duplicate the children of each marquee track in-place to enable a
    // seamless -50% translate loop. Cloned items are aria-hidden so screen
    // readers only announce the list once.
    document.querySelectorAll('[data-marquee-track]').forEach(function (track) {
      const originals = Array.prototype.slice.call(track.children);
      originals.forEach(function (li) {
        const clone = li.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });
    });

    /* ============ MAGNETIC BUTTONS ============ */
    if (finePointer && !reduceMotion && !isMobile) {
      const magnets = document.querySelectorAll('.magnetic');
      magnets.forEach(function (el) {
        let rafId = null;
        const strength = 0.25; // ~10px max for typical buttons
        const max = 10;
        function onMove(e) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          let dx = (e.clientX - cx) * strength;
          let dy = (e.clientY - cy) * strength;
          dx = Math.max(-max, Math.min(max, dx));
          dy = Math.max(-max, Math.min(max, dy));
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(function () {
            el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
          });
        }
        function onLeave() {
          if (rafId) cancelAnimationFrame(rafId);
          el.style.transition = 'transform 380ms cubic-bezier(0.4,0,0.2,1)';
          el.style.transform = 'translate3d(0,0,0)';
          setTimeout(function () { el.style.transition = ''; }, 400);
        }
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
      });
    }

    /* ============ 3D TILT + SPOTLIGHT (project cards) ============ */
    if (finePointer && !reduceMotion && !isMobile) {
      const tiltCards = document.querySelectorAll('[data-tilt]');
      tiltCards.forEach(function (card) {
        let rafId = null;
        const maxTilt = 8;

        function onMove(e) {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;

          // Spotlight position
          card.style.setProperty('--mx', (px * 100) + '%');
          card.style.setProperty('--my', (py * 100) + '%');

          // Tilt: invert Y axis so top tilts up
          const ry = (px - 0.5) * (maxTilt * 2);     // rotateY based on x
          const rx = (0.5 - py) * (maxTilt * 2);     // rotateX based on y

          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(function () {
            card.style.transform =
              'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(0)';
          });
        }
        function onEnter() {
          card.classList.add('is-tilting');
          card.style.transition = 'transform 0ms';
        }
        function onLeave() {
          card.classList.remove('is-tilting');
          if (rafId) cancelAnimationFrame(rafId);
          card.style.transition = 'transform 500ms cubic-bezier(0.4,0,0.2,1)';
          card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
        }
        card.addEventListener('mouseenter', onEnter);
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
      });
    }

    /* ============ CUSTOM CURSOR ============ */
    const cursor = document.querySelector('.cursor');
    if (cursor && finePointer && !reduceMotion && !isMobile) {
      cursor.classList.add('is-active');
      const dot = cursor.querySelector('.cursor__dot');
      const ring = cursor.querySelector('.cursor__ring');
      let dx = window.innerWidth / 2, dy = window.innerHeight / 2;
      let rx = dx, ry = dy;     // ring lags
      let mx = dx, my = dy;     // dot follows mouse exactly

      window.addEventListener('mousemove', function (e) {
        mx = e.clientX;
        my = e.clientY;
      });

      function loop() {
        // Ring lag
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        if (dot)  dot.style.transform  = 'translate3d(' + (mx - 4) + 'px,' + (my - 4) + 'px,0)';
        if (ring) ring.style.transform = 'translate3d(' + (rx - 18) + 'px,' + (ry - 18) + 'px,0)';
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);

      // Hover state on interactive elements
      const hoverSel = 'a, button, input, textarea, select, [data-tilt], .chip, .magnetic';
      document.querySelectorAll(hoverSel).forEach(function (el) {
        el.addEventListener('mouseenter', function () { cursor.classList.add('is-hover'); });
        el.addEventListener('mouseleave', function () { cursor.classList.remove('is-hover'); });
      });

      window.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
      window.addEventListener('mouseenter', function () { cursor.style.opacity = '1'; });
    }

    /* ============ FOOTER SPLIT TEXT ============ */
    document.querySelectorAll('[data-split-text]').forEach(function (el) {
      // Walk text nodes; preserve element children (the year span)
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) textNodes.push(node);

      let charIndex = 0;
      textNodes.forEach(function (tn) {
        const text = tn.nodeValue;
        if (!text) return;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < text.length; i++) {
          const span = document.createElement('span');
          span.className = 'char';
          span.style.setProperty('--char-i', String(charIndex++));
          span.textContent = text[i];
          frag.appendChild(span);
        }
        tn.parentNode.replaceChild(frag, tn);
      });
    });

    /* ============ FOOTER YEAR ============ */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* ============ LOAD ENTRANCE ============ */
    // Tiny defer so first paint can settle before hero stagger fires
    requestAnimationFrame(function () {
      document.body.classList.add('is-loaded');
    });
  });
})();
