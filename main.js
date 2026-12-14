/* ashwani65.github.io · small, dependency-free behaviour */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  /* ---- theme ---- */
  var themeBtn = doc.getElementById('theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      if (!current) current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---- trace: pick a span ---- */
  var box = doc.getElementById('tracebox');
  var tpl = doc.getElementById('span-data');
  var detail = doc.getElementById('detail');
  if (box && tpl && detail) {
    var data = {};
    Array.prototype.forEach.call(tpl.content.querySelectorAll('[data-id]'), function (el) {
      data[el.getAttribute('data-id')] = { when: el.getAttribute('data-when'), title: el.getAttribute('data-title'), body: el.textContent };
    });
    var spans = box.querySelectorAll('.span');
    var when = doc.getElementById('d-when'), title = doc.getElementById('d-title'), body = doc.getElementById('d-body');
    var select = function (btn, fromUser) {
      var d = data[btn.getAttribute('data-span')];
      if (!d) return;
      Array.prototype.forEach.call(spans, function (s) { s.setAttribute('aria-pressed', s === btn ? 'true' : 'false'); });
      when.textContent = d.when; title.textContent = d.title; body.textContent = d.body;
      detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
      if (fromUser) track('span_open', { span: btn.getAttribute('data-span') });
    };
    Array.prototype.forEach.call(spans, function (s) {
      s.addEventListener('click', function () { select(s, true); });
    });
    /* arrow keys move between spans */
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var list = Array.prototype.slice.call(spans), i = list.indexOf(doc.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length];
      n.focus(); select(n, true);
    });
    /* bars draw in once, when the trace comes into view */
    if (!reduce && 'IntersectionObserver' in window) {
      box.classList.add('armed');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { box.classList.add('in'); io.disconnect(); } });
      }, { threshold: 0.25 });
      io.observe(box);
    }
  }

  /* ---- 143 of 149, as dots ---- */
  var dots = doc.getElementById('dots');
  if (dots) {
    var frag = doc.createDocumentFragment();
    for (var i = 0; i < 149; i++) {
      var d = doc.createElement('i');
      if (i >= 143) d.className = 'miss';
      frag.appendChild(d);
    }
    dots.appendChild(frag);
  }

  /* ---- numbers that open ---- */
  var pop = doc.getElementById('how-pop'), popText = doc.getElementById('how-text'), openBtn = null;
  function closePop() {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    if (openBtn) { openBtn.setAttribute('aria-expanded', 'false'); openBtn = null; }
  }
  function openPop(btn) {
    popText.textContent = btn.getAttribute('data-how');
    pop.hidden = false;
    var r = btn.getBoundingClientRect();
    var w = pop.offsetWidth, vw = doc.documentElement.clientWidth;
    var left = Math.min(Math.max(14, r.left), vw - w - 14);
    var top = r.bottom + 10;
    if (top + pop.offsetHeight > window.innerHeight - 10 && r.top - pop.offsetHeight - 10 > 0) top = r.top - pop.offsetHeight - 10;
    pop.style.left = (left + window.scrollX) + 'px';
    pop.style.top = (top + window.scrollY) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    openBtn = btn;
    track('number_open', { text: (btn.textContent || '').trim().slice(0, 40) });
  }
  if (pop && popText) {
    Array.prototype.forEach.call(doc.querySelectorAll('.fig[data-how]'), function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('title', 'How was this measured?');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var same = openBtn === btn;
        closePop();
        if (!same) openPop(btn);
      });
    });
    doc.addEventListener('click', function (e) { if (!pop.contains(e.target)) closePop(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var b = openBtn; closePop(); if (b) b.focus(); } });
    window.addEventListener('resize', closePop);
  }

  /* ---- copy email ---- */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-copy]'), function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (ok) {
        btn.textContent = ok ? 'Copied' : text;
        track('email_copy');
        setTimeout(function () { btn.textContent = label; }, ok ? 1600 : 6000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    });
  });

  /* ---- click tracking for the links that matter ---- */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-track]'), function (a) {
    a.addEventListener('click', function () { track('link_click', { link: a.getAttribute('data-track') }); });
  });

  /* ---- gentle reveal ---- */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = doc.querySelectorAll('.sec-head, .card, .prose, .rules li, .notes li');
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('rv'); ro.observe(el); });
  }
})();
