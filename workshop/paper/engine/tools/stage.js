// A page in which time only goes by when it is told to, chance always throws the same numbers, and every stroke on every canvas is written down.
// Two versions of the game that are the same to look at write down the same thing, frame after frame.
module.exports = (seed = 4711) => {
  let s = seed;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  delete window.AudioContext; delete window.webkitAudioContext;
  /* ---------- the clock ---------- */
  const START = Date.UTC(2027, 2, 3, 18, 0, 0), Real = Date, frames = new Map(), timers = new Map(), sizes = [];
  let now = 0, id = 1;
  window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(START + now); } static now() { return START + now; } };
  performance.now = () => now;
  window.requestAnimationFrame = f => (frames.set(++id, f), id);
  window.cancelAnimationFrame = i => frames.delete(i);
  window.setTimeout = (f, ms = 0, ...a) => (timers.set(++id, { at: now + Math.max(0, ms || 0), f, a }), id);
  window.setInterval = (f, ms = 0, ...a) => (timers.set(++id, { at: now + Math.max(1, ms), f, a, every: Math.max(1, ms) }), id);
  window.clearTimeout = window.clearInterval = i => timers.delete(i);
  window.ResizeObserver = class { constructor(cb) { this.cb = cb; } observe(el) { sizes.push({ el, cb: this.cb, w: -1, h: -1, ro: this }); } unobserve() {} disconnect() {} };
  Element.prototype.animate = function (k, o) { const a = { cancel() {}, finish() {}, play() {}, pause() {}, addEventListener() {}, finished: Promise.resolve(), onfinish: null }, ms = typeof o === 'number' ? o : ((o && o.duration) || 0) + ((o && o.delay) || 0); setTimeout(() => a.onfinish && a.onfinish({}), ms); return a; };
  window.__run = (ms, step = 1000 / 60) => {
    const to = now + ms;
    while (now < to - 1e-6) {
      if (T.frames.length === T.want) T.log = [];
      now += Math.min(step, to - now);
      for (;;) { let q = null; for (const [i, t] of timers) if (t.at <= now + 1e-9 && (!q || t.at < q[1].at || (t.at === q[1].at && i < q[0]))) q = [i, t]; if (!q) break; if (q[1].every) q[1].at += q[1].every; else timers.delete(q[0]); q[1].f(...q[1].a); }
      const list = [...frames]; frames.clear(); for (const [, f] of list) f(now);
      for (const q of sizes) { const r = q.el.getBoundingClientRect(); if (r.width !== q.w || r.height !== q.h) { q.w = r.width; q.h = r.height; q.cb([{ target: q.el, contentRect: r }], q.ro); } }
      T.frames.push(T.h >>> 0); T.h = 2166136261; if (T.log) { T.out = T.log; T.log = null; }
    }
  };
  /* ---------- every stroke ---------- */
  const T = (window.__T = { frames: [], h: 2166136261, n: 0, want: -1, log: null, out: null }), ids = new WeakMap(); let made = 0;
  const name = o => { let i = ids.get(o); if (!i) ids.set(o, (i = ++made)); return i; };
  const eat = v => { T.h = Math.imul(T.h ^ v, 16777619); };
  const word = w => { for (let i = 0; i < w.length; i++) eat(w.charCodeAt(i)); };
  const arg = v => { if (typeof v === 'number') eat(Math.round(v * 1e4 + 0.3711) | 0); else if (typeof v === 'string') word(v); else if (v === null || v === undefined) eat(7); else if (typeof v === 'boolean') eat(v ? 3 : 5); else if (Array.isArray(v)) v.forEach(arg); else if (v instanceof HTMLCanvasElement) { eat(name(v)); eat(v.width); eat(v.height); } else if (typeof v === 'object') eat(name(v)); };
  const show = v => (typeof v === 'object' && v ? (Array.isArray(v) ? v.map(show) : (v.width !== undefined ? 'canvas ' + v.width + 'x' + v.height : v.constructor.name) + '#' + name(v)) : v);
  const note = (c, k, a) => { T.n++; eat(name(c)); word(k); a.forEach(arg); if (T.log) T.log.push([name(c.canvas || c), k, ...a.map(show)]); };
  for (const P of [CanvasRenderingContext2D, CanvasGradient, Path2D]) for (const k of Object.getOwnPropertyNames(P.prototype)) {
    const d = Object.getOwnPropertyDescriptor(P.prototype, k); if (k === 'constructor' || k === 'canvas' || k === 'getContextAttributes') continue;
    if (typeof d.value === 'function') { const f = d.value; P.prototype[k] = function (...a) { note(this, k, a); return f.apply(this, a); }; }
    else if (d.set) Object.defineProperty(P.prototype, k, { ...d, set(v) { note(this, k + '=', [v]); d.set.call(this, v); } });
  }
};
