/* &together demo – small progressive enhancements only:
   mobile menu, desktop dropdowns, FAQ accordion, demo booking card, inert links, scroll reveals. Nothing is ever sent. */
(function () {
  'use strict';
  var doc = document;

  /* Inert links (pages/resources not in this demo) */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[aria-disabled="true"]');
    if (a) e.preventDefault();
  });

  /* ---------- Mobile menu ---------- */
  var burger = doc.querySelector('.burger');
  var panel = doc.getElementById('mobile-menu');
  if (burger && panel) {
    var closeBtn = panel.querySelector('.mclose');
    var focusables = function () {
      return Array.prototype.filter.call(
        panel.querySelectorAll('a[href], button:not([disabled])'),
        function (el) { return el.offsetParent !== null; }
      );
    };
    var openMenu = function () {
      panel.hidden = false;
      burger.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('menu-open');
      closeBtn.focus();
    };
    var closeMenu = function (returnFocus) {
      panel.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('menu-open');
      if (returnFocus !== false) burger.focus();
    };
    burger.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', function () { closeMenu(); });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    /* following a real link (incl. same-page #booking) closes the panel */
    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && a.getAttribute('aria-disabled') !== 'true') closeMenu(false);
    });
    /* close if the viewport grows past the mobile breakpoint */
    var mq = window.matchMedia('(min-width: 1024px)');
    var onMq = function () { if (mq.matches && !panel.hidden) closeMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- Desktop dropdowns ---------- */
  var dds = doc.querySelectorAll('.dd');
  var closeAll = function (except) {
    Array.prototype.forEach.call(dds, function (dd) {
      if (dd === except) return;
      dd.classList.remove('open');
      dd.querySelector('.dd-btn').setAttribute('aria-expanded', 'false');
    });
  };
  Array.prototype.forEach.call(dds, function (dd) {
    var btn = dd.querySelector('.dd-btn');
    btn.addEventListener('click', function () {
      var open = !dd.classList.contains('open');
      closeAll(dd);
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
        /* :focus-within keeps it visible while focus stays on the button; blur-safe hide */
        dd.classList.add('dd-closed');
      }
    });
    dd.addEventListener('focusout', function (e) {
      if (!dd.contains(e.relatedTarget)) { dd.classList.remove('open', 'dd-closed'); btn.setAttribute('aria-expanded', 'false'); }
    });
    dd.addEventListener('mouseleave', function () { dd.classList.remove('dd-closed'); });
  });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeAll(null); });

  /* ---------- FAQ accordion (only items with an answer in the design) ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.q[aria-controls]'), function (btn) {
    var ans = doc.getElementById(btn.getAttribute('aria-controls'));
    var ic = btn.querySelector('.ic');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      ans.hidden = !open;
      if (ic) ic.textContent = open ? '–' : '+';
    });
  });

  /* ---------- Demo booking card / any demo form: never submits ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('form'), function (form) {
    var note = form.querySelector('.demo-note');
    var summary = form.querySelector('#booking-summary');
    var update = function () {
      if (!summary) return;
      var d = form.querySelector('input[name="day"]:checked');
      var t = form.querySelector('input[name="time"]:checked');
      summary.textContent = (d ? d.value : '–') + ' · ' + (t ? t.value : '–');
    };
    form.addEventListener('change', function () { update(); if (note) note.hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (note) { note.hidden = false; }
    });
  });
  /* ---------- Our approach: pillar switcher (progressive enhancement of anchor cards) ---------- */
  var sw = doc.querySelector('.pillars-switch');
  if (sw) {
    var tabs = Array.prototype.slice.call(sw.querySelectorAll('.pillar-tab'));
    var panels = Array.prototype.slice.call(sw.querySelectorAll('.pillar-panel'));
    var list = sw.querySelector('.pillar-tabs');
    if (tabs.length === 3 && panels.length === 3 && list) {
      sw.classList.add('is-tabs');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-labelledby', 'pillars-label');
      list.setAttribute('aria-orientation', 'vertical');
      tabs.forEach(function (tab) {
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', 'panel-' + tab.id.replace('tab-', ''));
      });
      panels.forEach(function (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('tabindex', '0');
      });
      var select = function (i, focus) {
        tabs.forEach(function (tab, j) {
          var on = j === i;
          tab.setAttribute('aria-selected', String(on));
          tab.tabIndex = on ? 0 : -1;
          tab.classList.toggle('black', on);
          panels[j].hidden = !on;
        });
        if (focus) tabs[i].focus();
      };
      var start = 2;
      for (var k = 0; k < tabs.length; k++) if (location.hash === '#' + tabs[k].id.replace('tab-', '') + '-tab') start = k;
      select(start, false);
      /* reserve the tallest panel height on desktop so switching doesn't move the page */
      var reserve = function () {
        var box = sw.querySelector('.pillar-panels');
        box.style.removeProperty('--pp-min');
        var max = 0, shown = panels.map(function (pn) { return !pn.hidden; });
        panels.forEach(function (pn) { pn.hidden = false; });
        panels.forEach(function (pn) { max = Math.max(max, pn.offsetHeight); });
        panels.forEach(function (pn, j) { pn.hidden = !shown[j]; });
        var cs = getComputedStyle(box);
        box.style.setProperty('--pp-min', (max + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth)) + 'px');
      };
      reserve();
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(reserve);
      var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(reserve, 120); });
      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          select(i, false);
        });
        tab.addEventListener('keydown', function (e) {
          var n = tabs.length, next = null;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % n;
          else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + n) % n;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = n - 1;
          if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); select(i, false); return; }
          if (next === null) return;
          e.preventDefault();
          select(next, true);
        });
      });
    }
  }

  /* ---------- Reveals + timeline line (progressive enhancement) ----------
     Content is visible by default. Only when JS runs, IntersectionObserver exists and motion is allowed
     do we add html.rv-on, under which [data-reveal] starts hidden and fades/slides in once.
     ?reveal=all or window.revealAll() shows everything at once (screenshots); so does printing. */
  (function () {
    var root = doc.documentElement;
    var items = Array.prototype.slice.call(doc.querySelectorAll('[data-reveal]'));
    var lines = Array.prototype.slice.call(doc.querySelectorAll('[data-timeline]'));
    if (!items.length && !lines.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var io = null, ticking = false;
    var revealAll = function () {
      root.classList.add('rv-all');
      items.forEach(function (el) { el.classList.add('is-in'); });
      lines.forEach(function (l) { l.style.setProperty('--tl', '1'); });
      if (io) { io.disconnect(); io = null; }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    var drawLines = function () {
      ticking = false;
      var vh = window.innerHeight || root.clientHeight;
      lines.forEach(function (l) {
        var r = l.getBoundingClientRect();
        var p = (vh * 0.7 - r.top) / (r.height || 1);
        l.style.setProperty('--tl', String(Math.max(0, Math.min(1, p)).toFixed(4)));
      });
    };
    function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(drawLines); } }
    window.revealAll = revealAll;
    window.addEventListener('beforeprint', revealAll);
    if (reduce || !('IntersectionObserver' in window) || !window.requestAnimationFrame) return; /* everything stays visible, line fully drawn */
    if (/[?&]reveal=all\b/.test(location.search)) { revealAll(); return; }
    /* anything already on screen is shown at once (no hide/flash) */
    var vh0 = window.innerHeight || root.clientHeight;
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh0 && r.bottom > 0) el.classList.add('is-in');
    });
    if (lines.length) { drawLines(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll, { passive: true }); }
    root.classList.add('rv-on');
    io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.setProperty('--rv-d', Math.min(n, 4) * 90 + 'ms'); /* small stagger for siblings revealed together */
        n++;
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { if (!el.classList.contains('is-in')) io.observe(el); });
  })();

  /* Pillar anchors: move keyboard focus to the section we scroll to */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#plan"], a[href="#portfolio"], a[href="#together"]');
    if (!a || a.getAttribute('role') === 'tab') return;
    var t = doc.getElementById(a.getAttribute('href').slice(1));
    if (t) setTimeout(function () { t.focus({ preventScroll: true }); }, 0);
  });
  /* Our approach motion: staggered fade-up on the six principles + slow drift on the & watermark.
     transform/opacity/translate only; skipped entirely under prefers-reduced-motion; content is visible without JS. */
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pf = doc.getElementById('portfolio-principles');
  if (pf && !calm && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(pf.children);
    var below = items.filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; });
    below.forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--rv-d', ((i % 3) * 110) + 'ms'); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    below.forEach(function (el) { io.observe(el); });
  }
  var band = doc.querySelector('#together .amp-mark');
  if (band && !calm) {
    var host = band.parentElement, tick = false;
    var drift = function () {
      tick = false;
      var r = host.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p = (vh - r.top) / (vh + r.height);          /* 0 as the band enters, 1 as it leaves */
      band.style.translate = '0 ' + Math.round((0.5 - p) * 90) + 'px';
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(drift); } }, { passive: true });
    window.addEventListener('resize', drift);
    drift();
  }
})();
