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

  /* ---------- Desktop dropdowns ----------
     Garry 13 Dec 12:10 UK: the "About us" / "What we do" label is a link; a separate chevron button (.dd-toggle) opens the submenu.
     Hover and keyboard focus within the item also show it. aria-expanded mirrors whether the submenu is visible. */
  var dds = doc.querySelectorAll('.dd');
  var hoverable = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var sync = function (dd) {
    var btn = dd.querySelector('.dd-toggle');
    var ae = doc.activeElement;
    var focusOpens = dd.contains(ae) && ae !== btn; /* focus on the chevron itself does not open the menu */
    var vis = !dd.classList.contains('dd-closed') && (dd.classList.contains('open') || focusOpens ||
      (hoverable && dd.matches(':hover')));
    btn.setAttribute('aria-expanded', String(!!vis));
  };
  var closeAll = function (except) {
    Array.prototype.forEach.call(dds, function (dd) {
      if (dd === except) return;
      dd.classList.remove('open');
      sync(dd);
    });
  };
  Array.prototype.forEach.call(dds, function (dd) {
    var btn = dd.querySelector('.dd-toggle');
    btn.addEventListener('click', function () {
      var vis = btn.getAttribute('aria-expanded') === 'true';
      closeAll(dd);
      if (vis) { dd.classList.remove('open'); dd.classList.add('dd-closed'); }
      else { dd.classList.add('open'); dd.classList.remove('dd-closed'); }
      sync(dd);
    });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dd.classList.remove('open');
        dd.classList.add('dd-closed');
        btn.focus();
        sync(dd);
      }
    });
    dd.addEventListener('focusin', function () { sync(dd); });
    dd.addEventListener('focusout', function (e) {
      if (!dd.contains(e.relatedTarget)) {
        dd.classList.remove('open');
        /* keep a keyboard-opened menu closed while focus stays on the chevron */
        dd.classList.toggle('dd-closed', e.relatedTarget === btn);
      }
      setTimeout(function () { sync(dd); }, 0);
    });
    dd.addEventListener('mouseenter', function () { sync(dd); });
    dd.addEventListener('mouseleave', function () { dd.classList.remove('dd-closed'); sync(dd); });
  });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeAll(null); });

  /* ---------- Mobile menu groups: chevron expands/collapses the sub-pages; the label navigates ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.m-toggle'), function (btn) {
    var grp = btn.getAttribute('data-grp');
    var items = doc.querySelectorAll('.mlist li.s[data-grp="' + grp + '"]');
    var set = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      Array.prototype.forEach.call(items, function (li) { li.hidden = !open; });
    };
    set(true); /* same as before: sub-pages listed when the menu opens */
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
  });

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
      var setOrient = function () { list.setAttribute('aria-orientation', window.matchMedia('(min-width:1024px)').matches ? 'horizontal' : 'vertical'); };
      setOrient();
      window.addEventListener('resize', setOrient);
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
      var start = 0; /* C2: &plan (left card) selected on load */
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
      sw.pillarSelect = select;
      sw.pillarTabs = tabs;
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

  /* ---------- Motion on all pages (Garry 13 Dec 12:17 UK): page hooks that feed the shared reveal system below ---------- */
  (function () {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !('IntersectionObserver' in window)) return; /* static page, everything visible */
    /* Our story: pull quote revealed word by word (screen readers get the sentence once, unsplit) */
    Array.prototype.forEach.call(doc.querySelectorAll('.st-words'), function (p) {
      var t = p.textContent, words = t.split(/\s+/).filter(Boolean);
      var sr = doc.createElement('span'); sr.className = 'sr-only'; sr.textContent = t;
      var vis = doc.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      words.forEach(function (w, i) {
        var s = doc.createElement('span'); s.className = 'w'; s.style.setProperty('--wi', i); s.textContent = w;
        vis.appendChild(s); if (i < words.length - 1) vis.appendChild(doc.createTextNode(' '));
      });
      p.textContent = ''; p.appendChild(sr); p.appendChild(vis);
      p.setAttribute('data-reveal', 'words');
    });
    /* & watermark drift on bands marked data-drift */
    var drifts = Array.prototype.slice.call(doc.querySelectorAll('[data-drift]'));
    if (drifts.length && window.requestAnimationFrame) {
      var dt = false;
      var drift = function () {
        dt = false;
        var vh = window.innerHeight;
        drifts.forEach(function (b) {
          var m = b.querySelector('.amp-mark'); if (!m) return;
          var r = b.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          var p = (vh - r.top) / (vh + r.height);          /* 0 entering, 1 leaving */
          m.style.translate = '0 ' + ((0.5 - p) * 120).toFixed(1) + 'px';
        });
      };
      window.addEventListener('scroll', function () { if (!dt) { dt = true; window.requestAnimationFrame(drift); } }, { passive: true });
      drift();
    }
    /* Contact: a subtle rise on load */
    if (doc.body.classList.contains('page-contact')) doc.body.classList.add('ct-fx');
    /* Founder profiles: hero settles in on load */
    if (doc.querySelector('[data-pf-motion]')) doc.body.classList.add('pf-fx');
    /* Articles: light fade-ups for the body blocks and the side rail (the page itself is unchanged) */
    if (doc.body.classList.contains('t-article')) {
      Array.prototype.forEach.call(doc.querySelectorAll('.artbody .post > :not(.prose), .artbody .prose > *, .artbody .rail .card'), function (el) {
        if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
      });
    }
    /* Our fees: fee rows slide in once on load (values never change or count) */
    Array.prototype.forEach.call(doc.querySelectorAll('.fee-rows'), function (fc) { fc.classList.add('fx'); });
  })();
  /* Our fees: the five rules become an accordion (buttons with aria-expanded); without JS every rule shows */
  Array.prototype.forEach.call(doc.querySelectorAll('.fee-acc'), function (ol) {
    Array.prototype.forEach.call(ol.children, function (li, i) {
      var h = li.querySelector('h3'), body = li.querySelector('p.fs15l');
      if (!h || !body) return;
      var id = 'fee-rule-' + (i + 1);
      var btn = doc.createElement('button');
      btn.type = 'button'; btn.className = 'fa-btn'; btn.setAttribute('aria-controls', id);
      var t = doc.createElement('span'); t.className = 'fa-t'; t.textContent = h.textContent;
      var ic = doc.createElement('span'); ic.className = 'fa-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '+';
      btn.appendChild(t); btn.appendChild(ic);
      h.textContent = ''; h.appendChild(btn); h.style.marginTop = '8px';
      body.id = id; body.classList.add('fa-p');
      var set = function (open, anim) {
        btn.setAttribute('aria-expanded', String(open)); body.hidden = !open;
        body.classList.remove('fa-in'); if (open && anim) { void body.offsetWidth; body.classList.add('fa-in'); }
      };
      set(i === 0, false);
      btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true', true); });
    });
  });
  /* FAQs: answers fade in when opened; a chip bar slides in once the hero chips scroll away and marks the group you're in */
  Array.prototype.forEach.call(doc.querySelectorAll('.q[aria-controls]'), function (btn) {
    var ans = doc.getElementById(btn.getAttribute('aria-controls')), ic = btn.querySelector('.ic');
    btn.addEventListener('click', function () {
      if (ic) { ic.classList.remove('spin'); void ic.offsetWidth; ic.classList.add('spin'); }
      if (ans && !ans.hidden) { ans.classList.remove('fa-in'); void ans.offsetWidth; ans.classList.add('fa-in'); }
    });
  });
  (function () {
    var src = doc.querySelector('.faq-chips');
    if (!src || !('IntersectionObserver' in window)) return;
    var bar = doc.createElement('div'); bar.className = 'faq-bar'; bar.setAttribute('aria-hidden', 'true');
    var wrap = doc.createElement('div'); wrap.className = 'wrap';
    var clone = src.cloneNode(true); clone.classList.remove('faq-chips'); clone.removeAttribute('aria-label');
    Array.prototype.forEach.call(clone.querySelectorAll('a'), function (a) { a.setAttribute('tabindex', '-1'); });
    wrap.appendChild(clone); bar.appendChild(wrap); doc.body.appendChild(bar);
    var chips = Array.prototype.slice.call(clone.querySelectorAll('a'));
    var grps = chips.map(function (a) { return doc.querySelector(a.getAttribute('href')); });
    var heroGone = false, inList = false;
    var show = function () { bar.classList.toggle('on', heroGone && inList); };
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; show(); }).observe(src);
    var list = grps[0] && grps[0].parentElement;
    if (list) new IntersectionObserver(function (es) { inList = es[0].isIntersecting; show(); }, { rootMargin: '0px 0px -40% 0px' }).observe(list);
    var cur = -1;
    var spy = function () {
      var y = window.innerHeight * 0.3, idx = 0;
      grps.forEach(function (g, i) { if (g && g.getBoundingClientRect().top < y) idx = i; });
      if (idx !== cur) { cur = idx; chips.forEach(function (c, i) { c.classList.toggle('on', i === idx); }); }
    };
    var st = false;
    window.addEventListener('scroll', function () { if (!st) { st = true; window.requestAnimationFrame(function () { st = false; spy(); }); } }, { passive: true });
    spy();
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    [src].concat([clone]).forEach(function (nav) {
      nav.addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (!a) return;
        var g = doc.querySelector(a.getAttribute('href')); if (!g || calm) return;
        g.classList.remove('faq-hit'); void g.offsetWidth; g.classList.add('faq-hit');
      });
    });
  })();
  /* once a reveal has played, drop its stagger delay so hover effects respond at once */
  doc.addEventListener('transitionend', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-reveal') && t.classList.contains('is-in')) t.style.setProperty('--rv-d', '0ms');
  });
  /* MOTION-ALL-HOOKS-END */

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

  /* ---------- Motion: marquee band, purpose panels, scroll reveals (Garry 13 Dec 11:20 UK) ---------- */
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return reduceMq.matches; };

  /* Marquee band: animate only with JS, and always with a pause/play control (WCAG 2.2.2) */
  var MQ_KEY = 'at-mq-paused';
  var mqPaused = false;
  try { mqPaused = localStorage.getItem(MQ_KEY) === '1'; } catch (err) { /* storage unavailable */ }
  var mqBands = doc.querySelectorAll('.mq');
  var mqSet = function (paused) {
    mqPaused = paused;
    try { if (paused) localStorage.setItem(MQ_KEY, '1'); else localStorage.removeItem(MQ_KEY); } catch (err) { /* ignore */ }
    Array.prototype.forEach.call(mqBands, function (band) {
      band.classList.toggle('is-paused', paused);
      var b = band.querySelector('.mq-tg');
      if (b) {
        b.setAttribute('aria-pressed', String(paused));
        b.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
      }
    });
  };
  Array.prototype.forEach.call(mqBands, function (band) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'mq-tg';
    b.innerHTML = '<svg class="i-pause" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3.5" height="12" rx=".5"/><rect x="8.5" y="1" width="3.5" height="12" rx=".5"/></svg>' +
      '<svg class="i-play" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3 1.2v11.6c0 .4.4.6.7.4l9-5.8c.3-.2.3-.6 0-.8l-9-5.8C3.4.6 3 .8 3 1.2z"/></svg>';
    b.addEventListener('click', function () { mqSet(!mqPaused); });
    band.appendChild(b);
    band.classList.add('is-js');
  });
  if (mqBands.length) mqSet(mqPaused);

  /* Our purpose panels: one always open; FLIP slide for the title strips on desktop */
  Array.prototype.forEach.call(doc.querySelectorAll('.pp'), function (pp) {
    var items = Array.prototype.slice.call(pp.querySelectorAll('.pp-item'));
    var btns = items.map(function (it) { return it.querySelector('.pp-btn'); });
    var heads = items.map(function (it) { return it.querySelector('.pp-h'); });
    var regions = items.map(function (it) { return it.querySelector('.pp-c'); });
    if (!items.length) return;
    var wide = window.matchMedia('(min-width: 1024px)');
    var current = -1;
    var setState = function (i) {
      items.forEach(function (it, j) {
        var on = j === i;
        it.classList.toggle('is-open', on);
        btns[j].setAttribute('aria-expanded', String(on));
        regions[j].hidden = !on;
      });
      current = i;
    };
    pp.classList.add('is-js');
    setState(0);
    var open = function (i) {
      if (i === current) return;
      var animate = !reduced();
      var first = heads.map(function (h) { return h.getBoundingClientRect(); });
      var clickedTop = first[i].top;
      setState(i);
      if (!wide.matches) {
        /* keep the tapped title under the finger when a panel above it closes */
        var shift = heads[i].getBoundingClientRect().top - clickedTop;
        if (shift) window.scrollTo({ top: window.pageYOffset + shift, left: 0, behavior: 'instant' });
      }
      if (!animate) return;
      if (wide.matches) {
        heads.forEach(function (h, j) {
          var dx = first[j].left - h.getBoundingClientRect().left;
          if (!dx) return;
          h.style.transition = 'none';
          h.style.transform = 'translateX(' + dx + 'px)';
          void h.offsetWidth;
          h.style.transition = 'transform 550ms cubic-bezier(.2,.7,.2,1)';
          h.style.transform = '';
          var done = function (e) {
            if (e && e.target !== h) return;
            h.style.transition = '';
            h.removeEventListener('transitionend', done);
          };
          h.addEventListener('transitionend', done);
          setTimeout(done, 700);
        });
      }
      var r = regions[i];
      r.classList.remove('pp-run');
      r.classList.add('pp-enter');
      void r.offsetWidth;
      r.classList.add('pp-run');
      r.classList.remove('pp-enter');
      setTimeout(function () { r.classList.remove('pp-run'); }, 700);
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { open(i); });
      b.addEventListener('keydown', function (e) {
        var n = btns.length, next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = n - 1;
        if (next === null) return;
        e.preventDefault();
        btns[next].focus();
      });
    });
  });

  /* Scroll reveals: home beats 2-7 and Our purpose sections below the hero.
     Only elements that start below the viewport are hidden, so nothing visible ever flashes. */
  if ('IntersectionObserver' in window && !reduced()) {
    var sections = doc.querySelectorAll('.page-home main > section:not(#beat-1), .page-our-purpose main > section:not(.hero)');
    var targets = [];
    Array.prototype.forEach.call(sections, function (sec) {
      var wrap = sec.querySelector(':scope > .wrap');
      if (!wrap) return;
      if (sec.id === 'beat-4') return; /* redesigned founders section uses its own [data-reveal] stagger */
      Array.prototype.forEach.call(wrap.children, function (el) {
        var group = el.classList.contains('g') && el.children.length > 1 && !el.classList.contains('pp');
        if (group) {
          Array.prototype.forEach.call(el.children, function (c, k) { targets.push([c, Math.min(k, 2) * 60]); });
        } else {
          targets.push([el, 0]);
        }
      });
    });
    var vh = window.innerHeight || doc.documentElement.clientHeight;
    var pending = [];
    var reveal = function (el) {
      if (!el.classList.contains('rv') || el.classList.contains('rv-in')) return;
      el.classList.add('rv-in');
      setTimeout(function () {
        el.classList.remove('rv', 'rv-in');
        el.style.transitionDelay = '';
      }, 700 + (parseInt(el.style.transitionDelay, 10) || 0));
    };
    var rvIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        rvIo.unobserve(en.target);
        reveal(en.target);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0 });
    targets.forEach(function (t) {
      var el = t[0];
      if (el.getBoundingClientRect().top < vh) return;
      if (t[1]) el.style.transitionDelay = t[1] + 'ms';
      el.classList.add('rv');
      pending.push(el);
      rvIo.observe(el);
    });
    var revealAll = function () { pending.forEach(function (el) { rvIo.unobserve(el); reveal(el); }); };
    window.addEventListener('beforeprint', revealAll);
    if (reduceMq.addEventListener) reduceMq.addEventListener('change', function () { if (reduced()) revealAll(); });
  }
  /* About you motion (Garry 13 Dec 12:17 UK) */
  var ay = doc.querySelector('.page-about-you');
  if (ay) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var par = ay.querySelector('.ay-par img');
    if (par && !still) {
      var ptick = false;
      var pmove = function () {
        ptick = false;
        var r = par.parentElement.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;      /* -0.5 .. 0.5 around the centre */
        par.style.transform = 'scale(1.08) translateY(' + (p * -40).toFixed(1) + 'px)';
      };
      window.addEventListener('scroll', function () { if (!ptick) { ptick = true; requestAnimationFrame(pmove); } }, { passive: true });
      pmove();
    }
    var rises = Array.prototype.slice.call(ay.querySelectorAll('.ay-rise, .ay-step'));
    if (rises.length && !still && 'IntersectionObserver' in window) {
      doc.documentElement.classList.add('js');
      var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rv-in'); rio.unobserve(e.target); } }); }, { threshold: 0.15 });
      rises.forEach(function (el) { rio.observe(el); });
    }
    var steps = Array.prototype.slice.call(ay.querySelectorAll('.ay-step'));
    var frames = Array.prototype.slice.call(ay.querySelectorAll('.ay-fimg'));
    var dots = Array.prototype.slice.call(ay.querySelectorAll('.ay-dots li'));
    if (steps.length && 'IntersectionObserver' in window) {
      var setStep = function (i) {
        steps.forEach(function (s, j) { s.classList.toggle('is-on', j === i); });
        frames.forEach(function (f, j) { f.classList.toggle('is-on', j === i); });
        dots.forEach(function (d, j) { d.classList.toggle('is-on', j === i); });
      };
      setStep(0);
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.getAttribute('data-step')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { sio.observe(s); });
    }
  }
})();

/* Click-to-play YouTube (youtube-nocookie) players: .ytp[data-yt]. Nothing is requested from YouTube until the button is clicked. */
(function () {
  var boxes = document.querySelectorAll('.ytp[data-yt]');
  Array.prototype.forEach.call(boxes, function (box) {
    var btn = box.querySelector('.ytp-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (box.querySelector('iframe')) return;
      var id = box.getAttribute('data-yt'), title = box.getAttribute('data-yt-title') || 'Video';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = title;
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      box.innerHTML = '';
      box.appendChild(f);
      f.setAttribute('tabindex', '-1');
      try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
    });
  });
})();


/* Our approach C2 rotation (Garry 13 Dec 13:05 UK): &plan first; advance every 3 s with a 400 ms cross-fade;
   a click/tap holds that pillar for 8 s, then rotation resumes from it. Pauses on hover, keyboard focus inside and
   off-screen; pause/play button; no auto-advance with reduced motion; never leaves &portfolio while its film plays. */
(function () {
  var sw = document.querySelector('.pillars-switch');
  if (!sw || !sw.pillarSelect) return;
  var tabs = sw.pillarTabs;
  var panels = Array.prototype.slice.call(sw.querySelectorAll('.pillar-panel'));
  var film = document.querySelector('#portfolio-film video');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP = 3000, HOLD = 8000;
  var cur = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains('black'); }));
  var timer = null, remaining = STEP, startedAt = 0, userPaused = false, stopped = calm;
  var hover = false, focusIn = false, inView = true;

  /* light-text copies for the cross-fade of the selected state (decorative, hidden from AT) */
  tabs.forEach(function (t) {
    var c = document.createElement('span');
    c.className = 'pt-on';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = t.innerHTML;
    t.appendChild(c);
    var pr = document.createElement('span');
    pr.className = 'pt-prog';
    pr.setAttribute('aria-hidden', 'true');
    t.appendChild(pr);
  });

  var btn = null;
  if (!calm) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pillar-rot';
    btn.setAttribute('aria-label', 'Pause automatic pillar rotation');
    btn.innerHTML = '<span aria-hidden="true" class="pillar-rot-ic"></span><span class="pillar-rot-tx" aria-hidden="true">Pause</span>';
    var lab = sw.querySelector('#pillars-label');
    lab.parentNode.insertBefore(btn, lab.nextSibling);
    lab.parentNode.classList.add('has-rot');
  }

  function filmPlaying() { return !!(film && !film.paused && !film.ended && film.currentTime > 0); }
  function blocked() { return userPaused || stopped || hover || focusIn || !inView || document.hidden; }
  function clear() { if (timer) { clearTimeout(timer); timer = null; remaining -= Date.now() - startedAt; if (remaining < 0) remaining = 0; } }
  function arm(ms) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (typeof ms === 'number') remaining = ms;
    if (stopped || userPaused) return;
    if (blocked()) return;
    startedAt = Date.now();
    timer = setTimeout(tick, remaining);
  }
  function progress(ms, run) {
    tabs.forEach(function (t, j) {
      var bar = t.querySelector('.pt-prog');
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      if (j === cur && run && !stopped) {
        void bar.offsetWidth;
        bar.style.transition = 'transform ' + ms + 'ms linear';
        bar.style.transform = 'scaleX(1)';
      }
    });
  }
  function show(i) {
    cur = i;
    sw.pillarSelect(i, false);
    panels.forEach(function (pn, j) {
      if (j === i) { pn.removeAttribute('aria-hidden'); pn.removeAttribute('inert'); }
      else { pn.setAttribute('aria-hidden', 'true'); pn.setAttribute('inert', ''); }
    });
  }
  function tick() {
    timer = null;
    if (blocked()) { remaining = 0; return; }
    if (cur === 1 && filmPlaying()) { remaining = 1000; arm(); return; }
    show((cur + 1) % tabs.length);
    arm(STEP);
    progress(STEP, true);
  }
  function sync() {
    if (stopped) return;
    if (blocked()) { clear(); progress(0, false); }
    else if (!timer) { if (remaining <= 0) remaining = STEP; arm(); progress(remaining, true); }
  }

  /* user click / tap / keyboard choice: show it, hold 8 s, then resume from there */
  function userChose(i) {
    if (timer) { clearTimeout(timer); timer = null; }
    show(i);
    if (stopped) return;
    remaining = HOLD;
    arm();
    progress(HOLD, !blocked() && !userPaused);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      userChose(i);
    });
    t.addEventListener('keydown', function (e) {
      if (['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End',' ','Spacebar'].indexOf(e.key) === -1) return;
      setTimeout(function () {
        var k = tabs.findIndex(function (x) { return x.getAttribute('aria-selected') === 'true'; });
        if (k >= 0 && k !== cur) userChose(k);
        else if (k === cur) { /* same tab re-selected: still a choice */ userChose(k); }
      }, 0);
    });
  });

  var block = sw;
  var hov = 0;
  Array.prototype.forEach.call(sw.querySelectorAll('.c-row, .c-detail'), function (el) {
    el.addEventListener('mouseenter', function () { hov++; hover = true; sync(); });
    el.addEventListener('mouseleave', function () { hov = Math.max(0, hov - 1); hover = hov > 0; sync(); });
  });
  block.addEventListener('focusin', function (e) {
    if (btn && (e.target === btn || btn.contains(e.target))) return;
    if (e.target.matches && e.target.matches(':focus-visible')) { focusIn = true; sync(); }
  });
  block.addEventListener('focusout', function () { setTimeout(function () { if (!block.contains(document.activeElement) || document.activeElement === btn) { focusIn = false; sync(); } }, 0); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(sw.querySelector('.pillar-tabs'));
  }
  if (film) {
    film.addEventListener('pause', sync);
    film.addEventListener('ended', sync);
  }
  if (btn) {
    btn.addEventListener('click', function () {
      userPaused = !userPaused;
      btn.setAttribute('aria-label', userPaused ? 'Play automatic pillar rotation' : 'Pause automatic pillar rotation');
      btn.classList.toggle('is-paused', userPaused);
      btn.querySelector('.pillar-rot-tx').textContent = userPaused ? 'Play' : 'Pause';
      if (userPaused) { clear(); progress(0, false); } else { sync(); }
    });
  }
  show(cur);
  if (!stopped) { remaining = STEP; arm(); progress(STEP, !blocked()); }
})();
