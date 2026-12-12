/* &together demo – small progressive enhancements only:
   mobile menu, desktop dropdowns, FAQ accordion, demo booking card, inert links. Nothing is ever sent. */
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
})();
