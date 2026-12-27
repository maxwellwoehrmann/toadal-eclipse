/* REGIONS: which part of a picture is what. The game may not look at its own dots, so the drawings are asked here, while they are baked:
   every piece is painted once more, not in its paint but in a number, and the number says who laid it and on what part. What comes out are outlines.
     const R = await require('./regions')()        R.paint(id, frame, k) -> { w, h, x, y, k, code: Uint16Array, codes: [{ part, col, hand, hole }] } */
const path = require('path'), fs = require('fs'), N = require(process.env.CANVAS || '/opt/node-tools/node_modules/@napi-rs/canvas');
let ready = null;
module.exports = async () => { if (ready) return ready;
  // the kit is loaded here in the order of host.js, so that fingers can be marked before anybody takes them along
  globalThis.Path2D = N.Path2D; globalThis.DOMMatrix = N.DOMMatrix; globalThis.OffscreenCanvas = function (w, h) { return N.createCanvas(Math.max(1, w), Math.max(1, h)); };
  for (const f of ['paper', 'colours', 'limbs']) require(path.join(__dirname, 'cut', f + '.js'));
  const L = globalThis.LIMBS, fingers = L.fingers; L.fingers = (...a) => { const out = fingers(...a); for (const q of out) q.hand = 1; return out; };
  const G = await require('./host.js')(), { KIT, CAST, PAPERKIT: K } = G, H = K.Hand.prototype, own = { piece: H.piece, slit: H.slit, hole: H.hole, cast: H.cast, coat: H.coat, shadow: H.shadow };
  let on = null; // { codes, part, hole }
  const hex = c => (typeof c === 'string' ? c : '#' + K.hex(c).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''));
  const code = q => { const s = [q.part, q.col, q.hand ? 1 : 0, q.hole ? 1 : 0].join('|'); let i = on.find.get(s); if (i === undefined) { i = on.codes.length; on.codes.push(q); on.find.set(s, i); } const n = i + 1; return `rgb(${(n & 15) * 16 + 8},${((n >> 4) & 15) * 16 + 8},${((n >> 8) & 15) * 16 + 8})`; };
  const fill = (h, P, q) => { const c = h.c, a = c.globalAlpha, o = c.globalCompositeOperation; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = code(q); c.fill(P); c.globalAlpha = a; c.globalCompositeOperation = o; };
  H.shadow = function (...a) { if (!on) return own.shadow.apply(this, a); };
  H.cast = function (...a) { if (!on) return own.cast.apply(this, a); };
  H.coat = function (P, b, o) { if (!on) return own.coat.call(this, P, b, o); fill(this, P, { part: on.part, col: hex(b), hole: on.hole }); };
  H.piece = function (pts, col, o = {}) { if (!on) return own.piece.call(this, pts, col, o); const p = this.outline(pts, o), P = this.path(p); P.poly = p; if (o.a !== undefined && o.a < 0.4) return P; const q = { part: on.part, col: hex(col), hole: on.hole }; fill(this, P, q);
    if (pts.many && p.many) p.many.forEach((r, i) => { if (pts.many[i].hand) fill(this, this.path(r), { ...q, hand: 1 }); }); return P; };
  // The line of a shut mouth is a cut as well, the only long one that lies across him. The other cuts (lids, folds) do not count.
  H.slit = function (line, w, o = {}) { if (!on) return own.slit.call(this, line, w, o); const x = line.map(q => q[0]), wide = Math.max(...x) - Math.min(...x); if (wide < 26 || wide < 3 * (Math.max(...line.map(q => q[1])) - Math.min(...line.map(q => q[1]))) || /^(eyes|back|legs|toe|arms|belly)/.test(on.part)) return;
    const { mono, nocut } = this, c = this.c, a = c.globalAlpha; c.globalAlpha = 1; this.mono = 1; this.nocut = code({ part: 'shut', col: '#0c181b' }); own.slit.call(this, line, w + 0.9, { w: o.w }); /* a little wider: no marking may get in between it and the lip */ this.mono = mono; this.nocut = nocut; c.globalAlpha = a; };
  H.hole = function (pts, inside, o = {}) { if (!on) return own.hole.call(this, pts, inside, o); const p = this.outline(pts, { amp: 0.2, ...o }), P = this.path(p), c = this.c; fill(this, P, { part: on.part, col: '#000000', hole: 1 }); c.save(); c.clip(P); const was = on.hole; on.hole = 1; if (inside) inside(this); on.hole = was; c.restore(); return P; };
  for (const id in CAST.KINDS) { const t = CAST.KINDS[id]; const f = name => { const d = t[name]; if (typeof d === 'function') t[name] = (h, o, to) => (on && to ? d(h, o, (n, i) => { const r = to(n, i); if (r) on.part = n; return r; }) : d(h, o, to)); }; ['draw', 'far', 'face'].forEach(f); }
  const tongue = CAST.tongue; CAST.tongue = (...a) => { const was = on && on.part; if (on) on.part = 'tongue'; tongue(...a); if (on) on.part = was; };
  const shade = CAST.shade; CAST.shade = (...a) => { if (!on) return shade(...a); };
  const paint = (id, frame = {}, k = 4) => { const t = KIT.of(id), { set, ...arg } = frame, b = KIT.box(id, { ...t.arg, ...arg }), m = 6, w = Math.ceil((b[2] - b[0] + 2 * m) * k), h = Math.ceil((b[3] - b[1] + 2 * m) * k), c = N.createCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    on = { codes: [], find: new Map(), part: '', hole: 0 }; try { KIT.paint(g, id, (m - b[0]) * k, (m - b[1]) * k, 100, { k, arg, set }); } finally { var codes = on.codes; on = null; }
    const d = g.getImageData(0, 0, w, h).data, out = new Uint16Array(w * h); for (let i = 0; i < w * h; i++) { const p = i * 4; if (d[p + 3] < 128) continue; const r = d[p] - 8, e = d[p + 1] - 8, a = d[p + 2] - 8; if ((r & 15) || (e & 15) || (a & 15)) { out[i] = 65535; continue; } const n = (r >> 4) | (e & 240) | ((a >> 4) << 8); out[i] = n > 0 && n <= codes.length ? n : 65535; }
    // the dots between two pieces belong to whoever is next to them
    for (let r = 0, left = 1; r < 6 && left; r++) { left = 0; const was = out.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (was[i] !== 65535) continue; const s = [x ? was[i - 1] : 0, x < w - 1 ? was[i + 1] : 0, y ? was[i - w] : 0, y < h - 1 ? was[i + w] : 0].filter(v => v && v !== 65535); if (s.length) out[i] = s[0]; else left = 1; } } for (let i = 0; i < out.length; i++) if (out[i] === 65535) out[i] = 0;
    return { w, h, k, x: m - b[0], y: m - b[1], code: out, codes }; };
  return (ready = { KIT, CAST, K, G, N, paint }); };
