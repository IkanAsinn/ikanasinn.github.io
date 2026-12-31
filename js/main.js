/* ==========================================================================
   main.js: loader, navigation, cache worker.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var loader = document.getElementById('loader');
  var lock = loader.querySelector('.lock');
  var strips = loader.querySelectorAll('.dial-strip');
  var skip = loader.querySelector('.loader-skip');
  var calm = !root.classList.contains('is-loading');
  var opened = false;

  /* ---- loader -------------------------------------------------------------- */
  strips.forEach(function (s) {
    for (var i = 0; i < 10; i += 1) {
      var d = document.createElement('span');
      d.textContent = i;
      s.appendChild(d);
    }
  });

  function dial(pct) {
    var n = Math.max(0, Math.min(100, Math.round(pct)));
    var digits = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
    strips.forEach(function (s, i) { s.style.transform = 'translateY(' + -digits[i] * 10 + '%)'; });
    lock.setAttribute('aria-valuenow', n);
  }

  function toHash() {
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (t) t.scrollIntoView({ behavior: 'instant' });
  }

  function enter() {
    if (opened) return;
    opened = true;
    dial(100);
    setTimeout(function () {
      loader.classList.add('is-open');
      Stage.measure();
      if (!calm) toHash();
      setTimeout(function () { root.classList.remove('is-loading'); }, calm ? 0 : 820);
    }, calm ? 0 : 420);
  }

  function load() {
    var total = 1, got = 0, sizes = window.SEQ_BYTES || { case: 5e6, phone: 2e6 };
    total = sizes.case + sizes.phone;
    function bytes(n) { got += n; if (!opened) dial(Math.min(99, got / total * 100)); }
    dial(0);
    var portrait = document.querySelector('.portrait img');
    var jobs = [
      Stage.caseReel.loadQuick(bytes),
      Stage.phoneReel.loadQuick(bytes),
      document.fonts ? document.fonts.ready : null,
      portrait.decode ? portrait.decode().catch(function () {}) : null
    ];
    var tier = Stage.tier();
    setTimeout(function () { skip.hidden = false; }, 4000);
    setTimeout(enter, 20000);
    skip.addEventListener('click', enter);
    Promise.all(jobs).catch(function (e) { console.warn('3D scenes did not load', e); }).then(enter).then(function () {
      /* Sharp frames come in once the page is usable. */
      return Stage.caseReel.loadSharp(tier);
    }).then(function () { return Stage.phoneReel.loadSharp(tier); });
  }

  /* ---- navigation ---------------------------------------------------------- */
  var bar = document.querySelector('.bar'), toggle = document.querySelector('.bar-toggle');
  var links = Array.prototype.slice.call(document.querySelectorAll('#nav a'));

  function menu(open) {
    root.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { menu(!root.classList.contains('nav-open')); });
  document.getElementById('nav').addEventListener('click', function (e) { if (e.target.tagName === 'A') menu(false); });
  document.querySelector('.bar-name').addEventListener('click', function () { menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { menu(false); toggle.focus(); }
  });

  /* Which part of the page sits under the bar, and which one is being read. */
  var baize = document.querySelector('.work');
  new IntersectionObserver(function (es) { bar.classList.toggle('on-baize', es[0].isIntersecting); },
    { rootMargin: '-3% 0px -96% 0px' }).observe(baize);
  var seen = {};
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
    var app = ['apps', 'retrocam', 'retrotape', 'stikerin', 'dogscan'].some(function (i) { return seen[i]; });
    var on = seen.contact ? 'contact' : seen.experience ? 'experience' : seen.projects ? 'projects' : app ? 'apps' : seen.about ? 'about' : '';
    links.forEach(function (a) {
      if (a.hash === '#' + on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-60% 0px -39% 0px' });
  ['about', 'apps', 'retrocam', 'retrotape', 'stikerin', 'dogscan', 'projects', 'experience', 'contact'].forEach(function (id) {
    spy.observe(document.getElementById(id));
  });
  function stuck() { bar.classList.toggle('is-stuck', window.scrollY > 40); }
  window.addEventListener('scroll', stuck, { passive: true });
  stuck();

  Stage.measure();
  /* Without the loader the page is in use from the start, so jump now or never. */
  var visit = performance.getEntriesByType('navigation')[0];
  if (calm && (!visit || visit.type === 'navigate')) toHash();
  load();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
