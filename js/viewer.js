/* ==========================================================================
   viewer.js: the window with each project's film, photos and details.
   A native <dialog>, so Escape, focus trapping and the inert page behind it
   come from the browser.
   ========================================================================== */
(function () {
  'use strict';

  var viewer = document.getElementById('viewer');
  if (!viewer || !viewer.showModal) return;
  var $ = function (s) { return viewer.querySelector(s); };
  var frame = $('.viewer-frame'), strip = $('.viewer-strip'), caption = $('.viewer-caption');
  var copy = $('.viewer-copy'), steps = viewer.querySelectorAll('.viewer-step');
  var items = [], index = 0, opener = null;

  function el(tag, props, text) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { n[k] = props[k]; });
    if (text) n.textContent = text;
    return n;
  }

  function show(i, dir, play) {
    index = (i + items.length) % items.length;
    var it = items[index];
    frame.textContent = '';
    frame.style.setProperty('--dir', dir || 0);
    if (it.film) {
      var v = el('video', { controls: true, playsInline: true, preload: 'metadata', poster: 'assets/film/v1/' + it.film + '.webp' });
      v.setAttribute('aria-label', it.alt);
      v.appendChild(el('source', { src: 'assets/film/v1/' + it.film + '.mp4', type: 'video/mp4' }));
      frame.appendChild(v);
      if (play) { var p = v.play(); if (p) p.catch(function () { /* the controls are there */ }); }
    } else {
      frame.appendChild(el('img', { src: it.src, alt: it.alt, width: it.w, height: it.h, decoding: 'async' }));
      var next = items[(index + 1) % items.length];
      if (next.src) new Image().src = next.src;
    }
    caption.textContent = it.caption;
    Array.prototype.forEach.call(strip.children, function (b, j) {
      b.setAttribute('aria-current', String(j === index));
      if (j === index) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2 });
    });
  }

  function open(id, from) {
    var p = window.PROJECTS[id];
    if (!p) return;
    opener = from;
    items = (p.film ? [{ film: p.film, alt: p.title + ' film', caption: 'Turn the sound on for this one.' }] : []).concat(p.shots);

    $('#viewer-title').textContent = p.title;
    $('.viewer-kind').textContent = p.kind;
    $('.viewer-stack').textContent = p.stack.join(', ');
    var sum = $('.viewer-summary'), feats = $('.viewer-features'), links = $('.viewer-links');
    sum.textContent = feats.textContent = links.textContent = strip.textContent = '';
    p.summary.forEach(function (t) { sum.appendChild(el('p', {}, t)); });
    p.features.forEach(function (t) { feats.appendChild(el('li', {}, t)); });
    if (p.live) links.appendChild(el('a', { className: 'button', href: p.live }, 'Open the app'));
    if (p.code) links.appendChild(el('a', { className: p.live ? 'link' : 'button', href: p.code }, 'Code on GitHub'));
    links.hidden = !links.children.length;

    items.forEach(function (it, i) {
      var b = el('button', { type: 'button' });
      b.setAttribute('aria-label', it.film ? 'Film' : 'Photo: ' + it.caption);
      b.appendChild(el('img', { src: it.film ? 'assets/film/v1/' + it.film + '.webp' : it.src, alt: '', decoding: 'async' }));
      if (it.film) b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>');
      b.addEventListener('click', function () { if (i !== index) show(i, i > index ? 1 : -1, true); });
      strip.appendChild(b);
    });
    steps.forEach(function (b) { b.hidden = items.length < 2; });
    document.documentElement.style.overflow = 'hidden';
    viewer.showModal();
    copy.scrollTop = viewer.scrollTop = 0;
    show(0, 0, true);
    $('.viewer-close').focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) open(b.dataset.open, b);
  });
  $('.is-prev').addEventListener('click', function () { show(index - 1, -1); });
  $('.is-next').addEventListener('click', function () { show(index + 1, 1); });
  $('.viewer-close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') show(index - 1, -1);
    if (e.key === 'ArrowRight') show(index + 1, 1);
  });
  var x0 = null;
  frame.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 && e.target.tagName !== 'VIDEO' ? e.touches[0].clientX : null; }, { passive: true });
  frame.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 45) show(index + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
  });
  viewer.addEventListener('close', function () {
    frame.textContent = '';
    document.documentElement.style.overflow = '';
    if (opener) opener.focus({ preventScroll: true });
  });
})();
