// injected before the game: counts canvases and bitmaps, and can lose them the way WebKit does when its GPU process goes
(() => {
  const list = [], bits = [], born = [], t0 = performance.now();
  window.SPY = { list, bits, mode: '', n: 0, bmp: 0, closed: 0, total: 0, errs: {} };
  const site = () => { const l = new Error().stack.split('\n').slice(3); const f = l.find(q => /js\/\d/.test(q)) || ''; const m = f.match(/at (\S+)? ?.*?js\/(\d-\w+)\.js:(\d+)/); return m ? [m[2], +m[3], m[1]] : ['?', 0, '']; };
  const ce = document.createElement.bind(document);
  const C = CanvasRenderingContext2D.prototype;
  const real = { drawImage: C.drawImage, clearRect: C.clearRect, createPattern: C.createPattern };
  let limit = null; // for mode 'full'
  document.createElement = function (tag, ...a) {
    const e = ce(tag, ...a);
    if (String(tag).toLowerCase() === 'canvas') { const s = site(); list.push({ r: new WeakRef(e), s, t: performance.now(), lost: 0 }); SPY.n++; e.__s = s; e.__t = performance.now(); }
    return e;
  };
  const deadPics = new WeakSet(), deadPat = new WeakSet(), deadCv = new WeakSet(), pats = [];
  const rb = Response.prototype.blob; SPY.air = 0; Response.prototype.blob = function () { const u = this.url; return rb.call(this).then(b => { b.__u = u; SPY.air += b.size; return b; }); };
  const cib = window.createImageBitmap.bind(window);
  window.createImageBitmap = function (...a) {
    if (SPY.mode === 'bitmaps') return Promise.reject(new DOMException('no memory', 'InvalidStateError'));
    return cib(...a).then(b => { const q = { r: new WeakRef(b), u: (a[0].__u || '').split('/').pop(), w: b.width, h: b.height, t: performance.now(), closed: false }; bits.push(q); SPY.bmp++; const cl = b.close.bind(b); b.close = () => { q.closed = true; SPY.closed++; cl(); }; if (SPY.mode === 'blankbitmaps') deadPics.add(b); return b; });
  };
  const blank = new Map(), empty = (w, h) => { const k = w + 'x' + h; if (!blank.has(k)) { const c = ce('canvas'); c.width = w; c.height = h; blank.set(k, c); } return blank.get(k); };
  C.drawImage = function (img, ...a) { if (img instanceof ImageBitmap) img.__used = performance.now(); if (deadPics.has(img)) img = empty(img.width, img.height); if (this.canvas && deadCv.has(this.canvas)) return; return real.drawImage.call(this, img, ...a); };
  C.createPattern = function (img, ...a) { const p = real.createPattern.call(this, deadPics.has(img) ? empty(img.width, img.height) : img, ...a); if (p) pats.push(new WeakRef(p)); return p; };
  for (const k of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(C, k); Object.defineProperty(C, k, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v && typeof v === 'object' && deadPat.has(v) ? 'rgba(0,0,0,0)' : v); } }); }
  // new canvases without memory: 'null' contexts, or 'dead' ones that take everything and show nothing
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...a) { if (this.__t > SPY.since) { if (SPY.mode === 'null') return null; if (SPY.mode === 'dead') deadCv.add(this); } if (a[1] && a[1].alpha === false && window.WK) a = [a[0]]; return gc.apply(this, a); };
  for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'putImageData']) { const f = C[k]; C[k] = function (...a) { if (deadCv.has(this.canvas)) return; return f.apply(this, a); }; }
  SPY.since = Infinity; SPY.made = 0;
  for (const k of ['width', 'height']) { const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k); Object.defineProperty(HTMLCanvasElement.prototype, k, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); if (this.width !== 300 && this.height !== 150) SPY.made += this.width * this.height * 4; } }); }

  // the GPU process is gone: every canvas is as large as it was and has nothing on it, every bitmap and every pattern as well
  SPY.kill = () => {
    let n = 0;
    const all = new Set([...document.querySelectorAll('canvas'), ...list.map(q => q.r.deref()).filter(Boolean)]);
    for (const cv of all) { const c = gc.call(cv, '2d'); if (!c) continue; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.resetTransform(); real.clearRect.call(c, 0, 0, cv.width, cv.height); c.restore(); n++; }
    for (const q of bits) { const b = q.r.deref(); if (b && !q.closed) deadPics.add(b); }
    for (const r of pats) { const p = r.deref(); if (p) deadPat.add(p); }
    return n;
  };
  SPY.from = mode => { SPY.mode = mode; SPY.since = performance.now(); };
  SPY.sum = () => {
    const by = {}, all = new Set([...document.querySelectorAll('canvas'), ...list.map(q => q.r.deref()).filter(Boolean)]);
    let cv = 0, n = 0, dom = 0, big = [];
    for (const c of all) { const b = c.width * c.height * 4, s = c.__s || ['html', 0, c.id]; cv += b; n++; if (c.isConnected) dom += b; const k = s.join(':'); (by[k] = by[k] || [0, 0]); by[k][0] += b; by[k][1]++; }
    let bm = 0, bn = 0, leak = 0; const sh = [];
    for (const q of bits) if (!q.closed) { if (q.r.deref()) { bm += q.w * q.h * 4; bn++; sh.push([q.w * q.h * 4, q.u, performance.now() - (q.r.deref().__used || 0)]); } }
    return { cv, n, dom, bm, bn, by, sh, air: SPY.air, made: SPY.made };
  };
  window.addEventListener('error', e => (SPY.errs[e.message] = (SPY.errs[e.message] || 0) + 1));
})();
