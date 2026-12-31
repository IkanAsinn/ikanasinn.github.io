/* ==========================================================================
   reel.js: scroll-driven frame sequences.

   Every sequence is one binary pack per size: a small JSON index followed by
   the WebP frames. The small pack is fetched whole while the loader is up, so
   scrolling never waits for the network. The sharp pack streams in afterwards
   and takes over frame by frame.
   ========================================================================== */
(function () {
  'use strict';

  var MAX_DECODES = 4;

  function Pack(url, count) {
    this.url = url;
    this.blobs = new Array(count);
    this.bitmaps = new Map();
    this.pending = new Set();
    this.reach = 10;
    this.decodes = MAX_DECODES;
  }

  /* Reads the stream and cuts out each frame as soon as its bytes are in. */
  Pack.prototype.load = async function (onBytes, onFrame) {
    var res = await fetch(this.url);
    if (!res.ok) throw new Error(this.url + ' ' + res.status);
    var reader = res.body.getReader();
    var chunks = [], have = 0, need = 4, index = null, headSize = 0, next = 0;

    function take(n) {
      var out = new Uint8Array(n), at = 0;
      while (at < n) {
        var c = chunks[0], k = Math.min(c.length, n - at);
        out.set(c.subarray(0, k), at);
        at += k;
        if (k === c.length) chunks.shift(); else chunks[0] = c.subarray(k);
      }
      have -= n;
      return out;
    }

    for (;;) {
      var step = await reader.read();
      if (step.done) break;
      chunks.push(step.value);
      have += step.value.length;
      if (onBytes) onBytes(step.value.length);
      while (have >= need) {
        if (!headSize) {
          headSize = need = new DataView(take(4).buffer).getUint32(0, true);
        } else if (!index) {
          index = JSON.parse(new TextDecoder().decode(take(need))).sizes;
          need = index[0];
        } else if (next < index.length) {
          this.blobs[next] = new Blob([take(need)], { type: 'image/webp' });
          if (onFrame) onFrame(next);
          next += 1;
          need = next < index.length ? index[next] : Infinity;
        } else break;
      }
    }
  };

  /* Keeps decoded bitmaps near frame `f` and lets go of the rest. */
  Pack.prototype.focus = function (f, dir, loop, done) {
    var n = this.blobs.length, self = this, want = [], i, k;
    for (i = 0; i <= this.reach; i += 1) {
      [f + i * dir, f - i * dir].forEach(function (j, side) {
        if (side && (i === 0 || i > self.reach / 2)) return;
        if (loop) j = ((j % n) + n) % n;
        if (j >= 0 && j < n && want.indexOf(j) < 0) want.push(j);
      });
    }
    this.bitmaps.forEach(function (bmp, j) {
      var d = Math.abs(j - f);
      if (loop) d = Math.min(d, n - d);
      if (d > self.reach + 2) { bmp.close(); self.bitmaps.delete(j); }
    });
    for (k = 0; k < want.length && this.pending.size < this.decodes; k += 1) this.decode(want[k], done);
  };

  Pack.prototype.decode = function (j, done) {
    var self = this;
    if (!this.blobs[j] || this.bitmaps.has(j) || this.pending.has(j)) return;
    this.pending.add(j);
    createImageBitmap(this.blobs[j]).then(function (bmp) {
      self.bitmaps.set(j, bmp);
    }, function () { self.blobs[j] = null; }).then(function () {
      self.pending.delete(j);
      if (done) done(j);
    });
  };

  /* One sequence, two packs: `quick` for motion, `sharp` for the final look. */
  function Reel(name, count, loop) {
    this.name = name;
    this.count = count;
    this.loop = !!loop;
    this.quick = null;
    this.sharp = null;
    this.cap = 1440;
    this.views = [];
  }

  /* Set when the device drops frames: big frames then wait until motion slows. */
  Reel.light = false;
  Reel.BASE = 'assets/seq/v1/';

  Reel.pickTier = function (cssSize) {
    var c = navigator.connection || {};
    if (c.saveData || /(^|-)[23]g$/.test(c.effectiveType || '')) return 900;
    var need = cssSize * Math.min(window.devicePixelRatio || 1, 3) * 0.92;
    var small = Math.min(screen.width, screen.height) < 600;
    if (need <= 900) return 900;
    return need <= 1440 || small ? 1440 : 2160;
  };

  Reel.prototype.loadQuick = function (onBytes) {
    this.quick = new Pack(Reel.BASE + this.name + '-900.bin', this.count);
    this.quick.reach = 14;
    return this.quick.load(onBytes, this.arrived.bind(this));
  };

  /* A frame came in: repaint any view that is waiting for it or for a neighbour. */
  Reel.prototype.arrived = function (j) {
    var n = this.count, loop = this.loop;
    this.views.forEach(function (v) {
      var gap = Math.abs(v.frame - j);
      if (loop) gap = Math.min(gap, n - gap);
      if (gap < 8) v.request();
    });
  };

  Reel.prototype.loadSharp = function (tier) {
    if (tier <= 900 || this.sharp) return Promise.resolve();
    this.cap = tier;
    this.sharp = new Pack(Reel.BASE + this.name + '-' + tier + '.bin', this.count);
    this.sharp.reach = tier > 1440 ? 4 : 8;
    this.sharp.decodes = 2;
    this.views.forEach(function (v) { v.resize(v.css); });
    return this.sharp.load(null, this.arrived.bind(this)).catch(function () { /* the quick pack still covers every frame */ });
  };

  /* A canvas that shows one frame of a reel. */
  function View(reel, canvas) {
    this.reel = reel;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.frame = 0;
    this.drawn = '';
    this.dir = 1;
    this.visible = false;
    this.size = 0;
    this.css = 0;
    this.speed = 0;
    this.settle = 0;
    var self = this;
    this.request = function () { if (self.visible) self.paint(); };
    reel.views.push(this);
  }

  View.prototype.resize = function (cssSize) {
    this.css = cssSize;
    var px = Math.round(Math.min(cssSize * Math.min(window.devicePixelRatio || 1, 3), this.reel.cap));
    if (px === this.size || !px) return;
    this.size = px;
    this.canvas.width = this.canvas.height = px;
    this.ctx.imageSmoothingQuality = 'high';
    this.drawn = '';
    this.request();
  };

  View.prototype.show = function (frame) {
    var n = this.reel.count;
    var f = this.reel.loop ? ((Math.round(frame) % n) + n) % n : Math.max(0, Math.min(n - 1, Math.round(frame)));
    if (f !== this.frame) this.dir = frame > this.raw ? 1 : -1;
    this.speed = this.speed * 0.6 + Math.abs(frame - this.raw || 0) * 0.4;
    this.raw = frame;
    if (Reel.light) {
      var self = this;
      clearTimeout(this.settle);
      this.settle = setTimeout(function () { self.speed = 0; self.request(); }, 90);
    }
    this.frame = f;
    this.paint();
  };

  View.prototype.paint = function () {
    var r = this.reel, f = this.frame;
    if (r.quick) r.quick.focus(f, this.dir, r.loop, this.request);
    if (r.sharp && !(Reel.light && this.speed > 0.35)) r.sharp.focus(f, this.dir, r.loop, this.request);
    var bmp = null, key = '';
    if (r.sharp && r.sharp.bitmaps.has(f)) { bmp = r.sharp.bitmaps.get(f); key = 's' + f; }
    else if (r.quick) {
      for (var d = 0; d < 8 && !bmp; d += 1) {
        [f - d * this.dir, f + d * this.dir].some(function (j) {
          if (r.loop) j = ((j % r.count) + r.count) % r.count;
          bmp = r.quick.bitmaps.get(j); key = 'q' + j;
          return bmp;
        });
      }
    }
    if (!bmp || key === this.drawn) return;
    this.drawn = key;
    this.ctx.clearRect(0, 0, this.size, this.size);
    this.ctx.drawImage(bmp, 0, 0, this.size, this.size);
    /* Only now can the still image underneath go. */
    this.canvas.parentNode.classList.add('is-live');
  };

  window.Reel = Reel;
  window.ReelView = View;
})();
