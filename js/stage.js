/* ==========================================================================
   stage.js: ties scroll position to the case and the phone.

   Text blocks carry data-key="case frame,phone turn,mix". Between two blocks
   the values are interpolated, then damped, so the motion follows the layout
   on any screen size without hard-coded scroll distances.
   ========================================================================== */
(function () {
  'use strict';

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  var caseReel = new Reel('case', 120, false);
  var phoneReel = new Reel('phone', 60, true);
  var section = $('.reel'), box = $('.stage-box');
  var caseView = new ReelView(caseReel, $('#case-canvas'));
  var phoneView = new ReelView(phoneReel, $('#phone-canvas'));
  var endBox = $('.closing-stage');
  var endView = new ReelView(caseReel, $('#closing-canvas'));
  var screenEl = $('.phone-screen'), screens = $$('.phone-screen img');
  var portrait = $('.portrait'), spots = $('.hotspots');
  var apps = $$('.app'), ids = apps.map(function (a) { return a.id; }), chosen = {};
  var SCREEN_W = 618, SCREEN_H = 1372, OPEN = 91;
  var keys = [], endKeys = [0, 1], size = 0, reelEnd = 0;
  var now = { c: 0, p: 0, mix: 0, end: OPEN }, primed = false, ticking = false, last = 0, pace = 16;

  /* ---- layout: read once, not per frame ---------------------------------- */
  function measure() {
    var y = window.scrollY, h = window.innerHeight;
    /* On small screens the stage covers the top, so text is read lower down. */
    var stacked = getComputedStyle(section).display === 'block';
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    keys = $$('[data-key]').map(function (el) {
      var r = el.getBoundingClientRect(), k = el.dataset.key.split(',').map(Number);
      var at = el.dataset.at ? parseFloat(el.dataset.at) : 0.5;
      var at0 = stacked ? (el.tagName === 'SPAN' ? r.bottom - h : r.top - h * 0.6) : r.top + r.height * at - h * 0.5;
      if (el.classList.contains('beat') && !el.classList.contains('beat-hero')) {
        /* Links land with the text centred, or with its heading just under the
           bar when the text is taller than the window. */
        var head = el.querySelector('h2, h3').getBoundingClientRect().top - r.top;
        var land = Math.max((h - r.height) / 2, pad - head);
        el.style.scrollMarginTop = stacked ? '' : land - pad + 'px';
        if (!stacked) at0 = Math.min(at0, r.top - land);
      }
      return { y: at0 + y, c: k[0], p: k[1], mix: k[2] };
    }).sort(function (a, b) { return a.y - b.y; });
    keys[0].y = Math.max(0, Math.min(keys[0].y, keys[1].y - 1));
    var e = $('.closing').getBoundingClientRect();
    endKeys = [e.top + y - h * 0.5, e.bottom + y - h * 1.05];
    reelEnd = section.getBoundingClientRect().bottom + y;
    size = box.offsetWidth;
    caseView.resize(size);
    phoneView.resize(size);
    endView.resize(endBox.offsetWidth);
    wake();
  }

  function sample(y) {
    var i = 0;
    while (i < keys.length - 1 && keys[i + 1].y <= y) i += 1;
    var a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    var t = b === a ? 0 : clamp((y - a.y) / (b.y - a.y), 0, 1);
    if (calm) { a = b = t < 0.5 ? a : b; t = 0; }
    return { c: a.c + (b.c - a.c) * t, p: a.p + (b.p - a.p) * t, mix: a.mix + (b.mix - a.mix) * t };
  }

  /* ---- phone screen: a homography that pins the app UI to the glass ------- */
  function pin(f) {
    var q = window.PHONE_CORNERS[f];
    if (!q) { screenEl.style.visibility = 'hidden'; return; }
    var x0 = q[0] * size, y0 = q[1] * size, x1 = q[2] * size, y1 = q[3] * size;
    var x2 = q[4] * size, y2 = q[5] * size, x3 = q[6] * size, y3 = q[7] * size;
    var dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3;
    var dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
    var det = dx1 * dy2 - dx2 * dy1;
    var g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
    var m = [
      (x1 - x0 + g * x1) / SCREEN_W, (y1 - y0 + g * y1) / SCREEN_W, 0, g / SCREEN_W,
      (x3 - x0 + h * x3) / SCREEN_H, (y3 - y0 + h * y3) / SCREEN_H, 0, h / SCREEN_H,
      0, 0, 1, 0, x0, y0, 0, 1
    ];
    screenEl.style.visibility = 'visible';
    screenEl.style.transform = 'matrix3d(' + m.join(',') + ')';
  }

  /* The app changes while the back of the phone faces the reader. */
  function setScreen(turn) {
    var n = clamp(Math.floor((turn + 30) / 60), 0, apps.length - 1);
    screens.forEach(function (img) {
      var gap = Math.abs(ids.indexOf(img.dataset.app) - n);
      var picked = Number(img.dataset.i) === (chosen[img.dataset.app] || 0);
      img.classList.toggle('is-on', gap === 0 && picked);
      img.classList.toggle('is-near', gap === 0 && !picked || gap === 1 && picked);
    });
  }

  $$('.screens button').forEach(function (b) {
    b.addEventListener('click', function () {
      var app = b.closest('.app');
      chosen[app.id] = Number(b.dataset.i);
      $$('.screens button', app).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      setScreen(now.p);
    });
  });

  /* ---- frame loop --------------------------------------------------------- */
  function apply() {
    var caseOn = now.mix < 0.998, phoneOn = now.mix > 0.002;
    caseView.visible = caseOn;
    phoneView.visible = phoneOn;
    if (caseOn) caseView.show(now.c);
    if (phoneOn) {
      phoneView.show(now.p);
      pin(phoneView.frame);
      setScreen(now.p);
    } else screenEl.style.visibility = 'hidden';
    /* Match cut: the phone floating over the case is swapped for the detailed
       one at the same place and size, which then grows as the case drops away. */
    var g = now.mix * now.mix * (3 - 2 * now.mix);
    box.style.setProperty('--case', 1 - clamp((now.mix - 0.18) / 0.5, 0, 1));
    box.style.setProperty('--phone', clamp(now.mix / 0.07, 0, 1));
    box.style.setProperty('--grow', g);
    box.style.setProperty('--screen', clamp((now.mix - 0.12) / 0.4, 0, 1));
    var out = clamp(now.c / 30, 0, 1);
    portrait.style.setProperty('--out', out);
    portrait.style.visibility = out >= 1 ? 'hidden' : 'visible';
    var open = Math.abs(now.c - OPEN) < 2.5 && now.mix < 0.01;
    if (spots.classList.contains('is-on') !== open) {
      spots.classList.toggle('is-on', open);
      spots.inert = !open;
    }
  }

  function tick(t) {
    var y = window.scrollY, h = window.innerHeight, goal = sample(y);
    var dt = clamp(t - last, 8, 50);
    last = t;
    if (primed) pace += (dt - pace) * 0.05;
    if (pace > 21) Reel.light = true;
    var k = calm || !primed ? 1 : 1 - Math.exp(-dt / 95);
    primed = true;
    now.c += (goal.c - now.c) * k;
    now.p += (goal.p - now.p) * k;
    now.mix += (goal.mix - now.mix) * k;
    var e = clamp((y - endKeys[0]) / Math.max(1, endKeys[1] - endKeys[0]), 0, 1);
    var endGoal = calm ? 41 : OPEN - OPEN * e;
    now.end += (endGoal - now.end) * k;

    var rest = Math.abs(goal.c - now.c) + Math.abs(goal.p - now.p) +
      Math.abs(goal.mix - now.mix) * 50 + Math.abs(endGoal - now.end);
    var done = rest < 0.05;
    if (done) { now.c = goal.c; now.p = goal.p; now.mix = goal.mix; now.end = endGoal; }
    if (y < reelEnd) apply();
    endView.visible = y > endKeys[0] - h * 1.5;
    if (endView.visible) endView.show(now.end);
    if (done) ticking = false; else requestAnimationFrame(tick);
  }

  function wake() {
    if (ticking) return;
    ticking = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe($('main'));

  window.Stage = {
    caseReel: caseReel,
    phoneReel: phoneReel,
    measure: measure,
    tier: function () { return Reel.pickTier(box.offsetWidth); }
  };
})();
