/* PAPER. Everything in this game is cut out of painted paper and laid on black paper.
   There are no outlines. What separates two pieces is what separates them on a table:
   the cut edge that catches the lamp, and one hard short shadow on the side away from it.
   A dark line exists only where a knife went through: a lid, a mouth, the crease of a leg.

   Runs in any page or worker with a 2D canvas. Lengths are css px of the finished picture.
     sheet textures  Sheets.make()             painted once, 4 tiles
     geometry        curve, snip, tear, band   points in, polygons out
     the hand        new Hand(ctx, light, S)   piece, on, slit, hole, dab, at          */
(function (root) {
'use strict';
const TAU = Math.PI * 2, D = Math.PI / 180, BLACK = '#0c181b';
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
function rng(seed) { let s = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f(); f(); f(); return f; }
const hash = (i, s) => { let h = (Math.imul(i, 374761393) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const n1 = (x, s) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return hash(i, s) * (1 - t) + hash(i + 1, s) * t; };

/* ---------- colour ---------- */
const hex = h => (typeof h === 'string' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h);
const css = (c, a = 1) => { const q = hex(c); return a < 1 ? `rgba(${q[0] | 0},${q[1] | 0},${q[2] | 0},${a})` : `rgb(${Math.round(q[0])},${Math.round(q[1])},${Math.round(q[2])})`; };
// mixing in linear light: paint, not video
const lin = v => Math.pow(v / 255, 2.2), gam = v => 255 * Math.pow(clamp(v), 1 / 2.2);
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return [0, 1, 2].map(i => gam(lerp(lin(p[i]), lin(q[i]), t))); };
const lum = c => { const q = hex(c); return (0.299 * q[0] + 0.587 * q[1] + 0.114 * q[2]) / 255; };

/* ---------- geometry ---------- */
const pairs = p => { if (Array.isArray(p[0])) return p; const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
// a line through points. [x, y] is passed smoothly, [x, y, 1] is a corner
function curve(pts, closed = true, step = 1.4) {
  const P = pairs(pts), n = P.length; if (n < 3) return P.map(p => p.slice());
  const seg = (a, b, c, d, out) => { // centripetal Catmull-Rom from b to c
    const dist = (p, q) => Math.max(1e-4, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]))), t1 = dist(a, b), t2 = t1 + dist(b, c), t3 = t2 + dist(c, d), m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < m; j++) { const t = t1 + (t2 - t1) * j / m, L = (p, q, u, v) => [0, 1].map(k => (p[k] * (v - t) + q[k] * (t - u)) / (v - u)), A = L(a, b, 0, t1), B = L(b, c, t1, t2), C = L(c, d, t2, t3), E = L(A, B, 0, t2), F = L(B, C, t1, t3), q = L(E, F, t1, t2); if (j === 0 && b[2]) q.push(1); out.push(q); } };
  const mirror = (p, q) => [2 * p[0] - q[0], 2 * p[1] - q[1]], out = [];
  let Q = P; if (closed) { const c = P.findIndex(p => p[2]); if (c < 0) { for (let i = 0; i < n; i++) seg(P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n], out); return out; } Q = [...P.slice(c), ...P.slice(0, c), P[c]]; }
  const m = Q.length; for (let i = 0; i < m - 1; i++) { const b = Q[i], c = Q[i + 1], a = i === 0 || b[2] ? mirror(b, c) : Q[i - 1], d = i === m - 2 || c[2] ? mirror(c, b) : Q[i + 2]; seg(a, b, c, d, out); }
  if (!closed) out.push(Q[m - 1].slice()); return out; }
const length = p => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
function area(p) { let s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
function box(p) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; }
/* scissors. A hand cuts a curve in short nearly straight bites and turns the paper between them. turn: degrees per bite, soft: 0.5 smooth .. 0.15 angular */
function snip(poly, o = {}) {
  const n = poly.length; if (n < 8) return poly; const turn = o.turn || 17, min = o.min || 2.2, max = o.max || 64, amp = o.amp === undefined ? 0.35 : o.amp, soft = o.soft || 0.36, r = rng(o.seed || 1), V = [];
  let a = 1e9, l = 1e9, want = 0, wl = 0, pa = null; const start = poly[0][2] ? 0 : Math.floor(r() * n);
  for (let k = 0; k < n; k++) { const i = (start + k) % n, p = poly[i], q = poly[(i + 1) % n], an = Math.atan2(q[1] - p[1], q[0] - p[0]); if (pa !== null) { let d = Math.abs(an - pa); if (d > Math.PI) d = TAU - d; a += d / D; } pa = an;
    if (p[2] || k === 0 || ((a > want || l > wl) && l > min)) { const b = poly[(i + n - 2) % n], c = poly[(i + 2) % n], h = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, e = p[2] ? 0 : (r() - 0.5) * 2 * amp; V.push([p[0] + (c[1] - b[1]) / h * e, p[1] - (c[0] - b[0]) / h * e, p[2] ? 1 : 0]); a = 0; l = 0; want = turn * (0.6 + 0.8 * r()); wl = max * (0.55 + 0.9 * r()); }
    l += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  const m = V.length, out = []; if (m < 4) return poly;
  for (let i = 0; i < m; i++) { const p = V[i], b = V[(i + m - 1) % m], c = V[(i + 1) % m]; if (p[2]) { out.push([p[0], p[1], 1]); continue; } const A = [lerp(p[0], b[0], soft), lerp(p[1], b[1], soft)], B = [lerp(p[0], c[0], soft), lerp(p[1], c[1], soft)]; for (let j = 0; j <= 5; j++) { const t = j / 5, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } }
  return out; }
function snipLine(line, o = {}) { const n = line.length, turn = o.turn || 14, amp = o.amp === undefined ? 0.2 : o.amp, soft = o.soft || 0.3, max = o.max || 16, min = o.min || 3, r = rng(o.seed || 2), V = [line[0]]; let a = 0, l = 0, want = turn * (0.6 + 0.8 * r()), wl = max * (0.6 + 0.8 * r()), pa = null; for (let i = 0; i < n - 1; i++) { const p = line[i], q = line[i + 1], an = Math.atan2(q[1] - p[1], q[0] - p[0]); if (pa !== null) a += Math.abs(an - pa) / D; pa = an; l += Math.hypot(q[0] - p[0], q[1] - p[1]); if ((a > want || l > wl) && l > min && i < n - 4) { const h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, e = (r() - 0.5) * 2 * amp; V.push([q[0] + (q[1] - p[1]) / h * e, q[1] - (q[0] - p[0]) / h * e]); a = 0; l = 0; want = turn * (0.6 + 0.8 * r()); wl = max * (0.6 + 0.8 * r()); } } V.push(line[n - 1]);
  const out = [V[0].slice(0, 2)]; for (let i = 1; i < V.length - 1; i++) { const p = V[i], b = V[i - 1], c = V[i + 1], A = [lerp(p[0], b[0], soft), lerp(p[1], b[1], soft)], B = [lerp(p[0], c[0], soft), lerp(p[1], c[1], soft)]; for (let j = 0; j <= 5; j++) { const t = j / 5, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } } out.push(V[V.length - 1].slice(0, 2)); return out; }
function walk(p, step, closed) { const o = [], m = p.length, e = closed ? m : m - 1; let left = 0; for (let i = 0; i < e; i++) { const a = p[i], b = p[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = left; while (d < l) { o.push([lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l)]); d += step; } left = d - l; } if (!closed) o.push(p[m - 1].slice(0, 2)); return o; }
// torn, not cut: the edge follows the fibres. inn: how far the coat of paint stops short of the edge
function tear(poly, o = {}) { const p = walk(poly, 1, true), n = p.length, s = o.seed || 1, w = o.rough === undefined ? 1 : o.rough, inn = o.inn || 0, sg = area(poly) > 0 ? 1 : -1; return p.map((q, i) => { const b = p[(i + n - 3) % n], c = p[(i + 3) % n], h = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, nx = (c[1] - b[1]) / h * sg, ny = -(c[0] - b[0]) / h * sg, d = ((n1(i / 31, s) - 0.5) * 6 + (n1(i / 11, s + 1) - 0.5) * 3 + (n1(i / 4, s + 2) - 0.5) * 1.7 + (n1(i / 1.6, s + 3) - 0.5) * 0.8) * w - (inn ? inn * (0.15 + 1.7 * n1(i / 17, s + 9) * n1(i / 5, s + 10)) + 0.3 : 0); return [q[0] + nx * d, q[1] + ny * d]; }); }
// a strip along a line. w: width, or list of widths along it, or a function of 0..1. Gives the outline; ends 0 flat .. 1 round
function band(line, w, o = {}) { const p = curve(line, false, o.step || 1.2), n = p.length, U = [0]; for (let i = 1; i < n; i++) U.push(U[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = U[n - 1] || 1, f = typeof w === 'function' ? w : Array.isArray(w) && w.length === line.length && Array.isArray(line[0]) ? (() => { let j = 0; const at = line.map(q => { let b = 1e9, bi = j; for (let i = j; i < n; i++) { const e = Math.hypot(p[i][0] - q[0], p[i][1] - q[1]); if (e < b) { b = e; bi = i; } } j = bi; return U[bi] / len; }); return t => { let i = 0; while (i < at.length - 2 && t > at[i + 1]) i++; const q = clamp((t - at[i]) / (at[i + 1] - at[i] || 1)); return lerp(w[i], w[i + 1], (smooth(q) + q) / 2); }; })() : Array.isArray(w) ? t => { const q = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], (smooth(q - i) + q - i) / 2); } : () => w, A = [], B = [], e = o.ends || [1, 1];
  const N = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / h, -(b[0] - a[0]) / h]; };
  for (let i = 0; i < n; i++) { const [nx, ny] = N(i), r = f(U[i] / len) / 2, k = o.skew ? o.skew * r : 0; A.push([p[i][0] + nx * (r + k), p[i][1] + ny * (r + k)]); B.push([p[i][0] - nx * (r - k), p[i][1] - ny * (r - k)]); }
  const cap = (i, dir, round) => { const [nx, ny] = N(i), r = f(U[i] / len) / 2, tx = -ny * dir, ty = nx * dir, c = []; if (r < 0.2 || round <= 0) return c; for (let j = 1; j < 8; j++) { const a = (j / 8 - 0.5) * Math.PI, u = Math.cos(a) * r * round, v = -Math.sin(a) * r * dir; c.push([p[i][0] + tx * u + nx * v * dir, p[i][1] + ty * u + ny * v * dir]); } return dir > 0 ? c : c.reverse(); };
  const c1 = cap(n - 1, 1, e[1]), c0 = cap(0, -1, e[0]); if (!c1.length) { A[n - 1].push(1); B[n - 1].push(1); } if (!c0.length) { A[0].push(1); B[0].push(1); } return [...A, ...c1, ...B.reverse(), ...c0]; }
// a piece with holes in it: cutout(outline, hole, hole ..). ring(line, w): a closed line as a hoop of paper
const cutout = (p, ...holes) => { const q = p.slice(); q.holes = holes; return q; };
const ring = (line, w) => { const n = line.length, N = i => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, side = k => line.map((p, i) => { const [x, y] = N(i); return [p[0] + x * w / 2 * k, p[1] + y * w / 2 * k]; }), s = area(line) > 0 ? 1 : -1; return cutout(side(s), side(-s)); };
const ell = (x, y, rx, ry = rx, rot = 0, n = 0) => { const m = n || Math.max(14, Math.ceil(Math.max(rx, ry) * 1.6)), c = Math.cos(rot * D), s = Math.sin(rot * D), o = []; for (let i = 0; i < m; i++) { const a = i / m * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; o.push([x + u * c - v * s, y + u * s + v * c]); } return o; };

/* ---------- sheets of painted paper: neutral grey tiles, laid over a flat colour ---------- */
const Sheets = { T: 1024, tiles: null, pats: {},
  // one pattern for each kind of paper, for good: to make a new one for every piece costs more than the piece
  pattern(c, tex) { return this.pats[tex] || (this.pats[tex] = c.createPattern(this.make()[tex], 'repeat')); },
  canvas(w, h) { return typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h); },
  make() { if (this.tiles) return this.tiles; const T = this.T, r = rng(77);
    const tile = (paint, tooth, pits) => { const c = this.canvas(T, T), g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, T, T); paint(g); const n = g.getImageData(0, 0, T, T), d = n.data, w = new Float32Array(T * T); for (let i = 0; i < w.length; i++) w[i] = r() - 0.5;
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const a = y * T + x, b = y * T + (x + 1) % T, e = ((y + 1) % T) * T + x, h = ((y + 1) % T) * T + (x + 1) % T, v = (w[a] + w[b] + w[e] + w[h]) * tooth, q = v > pits[0] ? (v - pits[0]) * pits[1] : v < -pits[0] ? (v + pits[0]) * pits[1] : 0, i = a * 4, z = clamp(d[i] + v + q, 0, 255); d[i] = d[i + 1] = d[i + 2] = z; } g.putImageData(n, 0, 0); return c; };
    const wrap = (g, f) => { for (const dx of [-3 * T, -2 * T, -T, 0, T]) for (const dy of [-T, 0, T]) { g.save(); g.translate(dx, dy); f(); g.restore(); } };
    // broad brush: overlapping strokes, each of a slightly different load, with a few bristle marks near their ends
    const strokes = (g, n, len, wid, ang, al) => { for (let i = 0; i < n; i++) { const x = r() * T, y = r() * T, a = (r() - 0.5) * ang, l = len * (0.5 + r()), w = wid * (0.5 + r()), light = r() > 0.5, k = al * (0.4 + r()), hairs = []; for (let v = -w / 2; v < w / 2; v += 2.2 + r() * 2.4) hairs.push([v, r() * l * 0.16, l * (1 - r() * r() * 0.4), 1.6 + r() * 2.6, k * (0.55 + 0.6 * r())]); wrap(g, () => { g.translate(x, y); g.rotate(a * D); g.lineCap = 'butt'; for (const h of hairs) { g.strokeStyle = light ? `rgba(255,255,255,${h[4]})` : `rgba(0,0,0,${h[4]})`; g.lineWidth = h[3]; g.beginPath(); g.moveTo(h[1], h[0]); g.quadraticCurveTo(l / 2, h[0] + w * 0.1, h[2], h[0]); g.stroke(); } }); } };
    const blots = (g, n, rad, al) => { for (let i = 0; i < n; i++) { const x = r() * T, y = r() * T, s = i + 900, R = rad * (0.4 + r()), p = ell(0, 0, R, R * (0.4 + 0.5 * r()), r() * 180, 26).map((q, j) => { const k = 0.75 + 0.6 * n1(j / 3, s); return [q[0] * k, q[1] * k]; }), k = al * (0.4 + r()), light = r() > 0.5; wrap(g, () => { g.translate(x, y); g.fillStyle = light ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${k})`; g.beginPath(); p.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.fill(); }); } };
    this.tiles = { brush: tile(g => { strokes(g, 90, 620, 120, 26, 0.03); strokes(g, 46, 380, 60, 40, 0.035); }, 15, [13, 2.2]), sponge: tile(g => { blots(g, 120, 90, 0.035); blots(g, 460, 26, 0.05); blots(g, 900, 9, 0.06); }, 17, [13, 2]), roll: tile(g => { strokes(g, 70, 1500, 70, 5, 0.034); strokes(g, 60, 900, 16, 4, 0.05); }, 12, [13, 2.4]), chalk: tile(g => { blots(g, 80, 120, 0.022); strokes(g, 24, 500, 90, 60, 0.016); }, 22, [15, 2.6]) }; return this.tiles; } };

/* ---------- light. The colours of things never change; a light says what becomes of them ----------
   v is the plane: -1 turned right away from the Moon .. 0 .. 1 facing it. far: 0 near .. 1 on the horizon */
class Light { constructor(o) { Object.assign(this, { lamp: '#f6e6b4', night: '#0f2a33', haze: '#5d8c86', lit: 0.1, gain: 0.26, dim: 0.52, amb: 0, haz: 0.5, shade: [6, 18, 24], sa: 0.52, dir: [0.68, -0.73] }, o); }
  tone(col, v = 0, far = 0) { let c = v > 0 ? mix(hex(col).map(q => Math.min(255, q * (1 + this.gain * v))), this.lamp, this.lit * v) : v < 0 ? mix(col, this.night, this.dim * -v) : hex(col); if (this.amb) c = mix(c, this.night, this.amb); if (far) c = mix(c, this.haze, far * this.haz); return c; } }

/* ---------- the hand ---------- */
class Hand {
  constructor(c, light, o = {}) { this.c = c; this.light = light || new Light({}); this.m = [1, 0, 0, 1, 0, 0]; this.k = 1; this.seed = o.seed || 1; this.n = 0; this.far = 0; this.lift = 1; this.mono = o.mono || null; this.flipped = 1; this.fine = o.fine || 1; }
  // a hand working somewhere else, at another size: at(x, y, size, turn, { flip, far, lift, seed })
  at(x, y, k = 1, rot = 0, o = {}) { const q = Object.create(this), c = Math.cos(rot * D) * k, s = Math.sin(rot * D) * k, m = this.m, f = o.flip ? -1 : 1, sy = o.sy || 1; q.m = [(m[0] * c + m[2] * s) * f, (m[1] * c + m[3] * s) * f, (-m[0] * s + m[2] * c) * sy, (-m[1] * s + m[3] * c) * sy, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; q.k = this.k * k; q.n = 0; q.flipped = this.flipped * f; for (const a in o) if (a !== 'flip' && a !== 'sy') q[a] = o[a]; return q; }
  T(p) { const m = this.m; return p[2] ? [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5], 1] : [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }
  next() { return (this.seed * 911 + ++this.n * 37) | 0; }
  tone(col, v, far) { if (this.mono) return hex(this.mono); const c = this.light.tone(col, v, far === undefined ? this.far : far); return this.gloom ? mix(c, this.light.night, this.gloom) : c; }
  /* points to the outline of a piece on the page. o.cut: 0 leaves the curve alone, 1 is scissors, o.torn tears it */
  outline(pts, o = {}) { if (pts.holes) { // the knife goes in from the edge to the hole, round it, and back: one outline
      let p = this.outline(pts.slice(), o); const s = area(p) < 0 ? -1 : 1; for (const h of pts.holes) { let q = this.outline(h.slice(), { ...o, ...(h.o || {}) }); if (area(q) * s > 0) q = q.reverse(); let b = 1e9, i = 0, j = 0; p.forEach((m, x) => q.forEach((n, y) => { const d = (m[0] - n[0]) ** 2 + (m[1] - n[1]) ** 2; if (d < b) { b = d; i = x; j = y; } })); p = [...p.slice(0, i + 1), ...q.slice(j), ...q.slice(0, j + 1), ...p.slice(i)]; } return p; }
    if (pts.many) { const all = pts.many.map(q => { const r = this.outline(q, { ...o, ...(q.o || {}) }); return area(r) < 0 ? r.reverse() : r; }), f = [].concat(...all); f.many = all; return f; }
    const w = pairs(pts).map(p => this.T(p)), s = o.seed || this.next(), d = o.raw ? w : curve(w, true, 1.3); if (o.torn) return tear(d, { rough: o.torn, seed: s, inn: o.inn }); if (o.cut === 0) return d; const b = box(d), size = Math.min(b[2] - b[0], b[3] - b[1]); return snip(d, { seed: s, turn: o.turn || 23, amp: o.amp === undefined ? Math.min(0.8, size * 0.014) : o.amp, soft: o.soft || 0.26, max: o.max || Math.max(8, size * 0.8), min: o.min || Math.min(3, 1 + size * 0.03) }); }
  path(poly, dx = 0, dy = 0, into) { const p = into || new Path2D(); if (poly.many) { for (const q of poly.many) this.path(q, dx, dy, p); return p; } let n = 0; for (const q of poly) { if (!(Math.abs(q[0] + q[1]) < 1e7)) continue; n++ ? p.lineTo(q[0] + dx, q[1] + dy) : p.moveTo(q[0] + dx, q[1] + dy); } if (n) p.closePath(); return p; }
  /* one piece of paper. col, v (plane), lift (how high it lies: length of its shadow), edge (cut edge that shines), tex, tk (texture strength), a (alpha) */
  piece(pts, col, o = {}) {
    const p = this.outline(pts, o), c = this.c, L = this.light, e = (o.edge === undefined ? 0.7 : o.edge) * (this.thick || 1), P = this.path(p), [lx, ly] = L.dir; P.poly = p; if (this.log) this.log.push({ what: o.lift === 0 ? 'paint' : 'piece', col: hex(col), box: box(p), a: o.a === undefined ? 1 : o.a, v: o.v || 0 });
    if (this.mono) { c.fillStyle = this.mono; c.fill(P); return P; }
    const base = o.flat ? hex(col) : this.tone(col, o.v || 0, o.far);
    this.shadow(p, o);
    if (e > 0) { c.fillStyle = css(mix(base.map(q => q * 1.25 + 12), L.lamp, o.ek === undefined ? 0.26 : o.ek)); c.fill(this.path(p, lx * e, ly * e)); }
    if (o.inn) { c.fillStyle = css(mix(base, o.fibre || '#f3ead2', 0.55)); c.fill(P); const q = tear(this.lastTorn = curve(pairs(pts).map(z => this.T(z)), true, 1.3), { rough: o.torn, seed: o.seed || this.seed * 911 + this.n * 37, inn: o.inn }); this.coat(this.path(q), base, o); return P; }
    this.coat(P, base, o); return P; }
  /* the shadow of a piece. o.lift is a height, or [height, x, y, height, x, y]: held down at the first point, sticking up at the second, so that the shadow opens like a pair of scissors.
     A piece that lies low has one hard edge of shadow. The higher it lies the more steps the edge has: that is what is soft on paper, there is no blur anywhere */
  shadow(p, o = {}) { const L = this.light, c = this.c, [lx, ly] = L.dir, a = (o.sa === undefined ? L.sa : o.sa), u = this.lift, l = o.lift === undefined ? 2 : o.lift; if (!l || !u) return; let at, top;
    if (Array.isArray(l)) { const A = this.T([l[1], l[2]]), B = this.T([l[4], l[5]]), dx = B[0] - A[0], dy = B[1] - A[1], q = dx * dx + dy * dy || 1; at = z => u * lerp(l[0], l[3], clamp(((z[0] - A[0]) * dx + (z[1] - A[1]) * dy) / q)); top = Math.max(l[0], l[3]) * u; } else { at = () => l * u; top = l * u; }
    const n = o.steps || (top > 9 ? 3 : top > 5 ? 2 : 1), k = 1 - Math.pow(1 - a, 1 / n); c.fillStyle = css(L.shade, k);
    for (let i = 0; i < n; i++) { const m = n === 1 ? 1 : 1 + (i - (n - 1) / 2) * 0.3, q = new Path2D(); const one = r => { r.forEach((z, j) => { const d = at(z) * m; j ? q.lineTo(z[0] - lx * d, z[1] - ly * d) : q.moveTo(z[0] - lx * d, z[1] - ly * d); }); q.closePath(); }; p.many ? p.many.forEach(one) : one(p); c.fill(q); } }
  coat(P, base, o = {}) { const c = this.c, tk = o.tk === undefined ? 0.62 : o.tk; if (o.a !== undefined) c.globalAlpha = o.a; c.fillStyle = css(base); c.fill(P); if (tk > 0) { const s = this.next(), pt = Sheets.pattern(c, o.tex || 'brush'), a = ((o.grain === undefined ? hash(s, 4) * 60 - 30 : o.grain)) * D, z = 0.25 * (o.big || 1); pt.setTransform(new DOMMatrix([Math.cos(a) * z, Math.sin(a) * z, -Math.sin(a) * z, Math.cos(a) * z, hash(s, 1) * 256, hash(s, 2) * 256])); c.globalCompositeOperation = 'overlay'; c.globalAlpha = tk * (o.a === undefined ? 1 : o.a); c.fillStyle = pt; c.fill(P); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 1; }
  /* the shadow of a whole drawing that hangs in the air: the silhouette of everything fn paints, thrown down by d css px. r: how far the drawing reaches, in own units */
  cast(fn, d, o = {}) { if (this.mono) return; const c = this.c, t = c.getTransform(), S = t.a, R = (o.r || 70) * this.k, x = this.m[4], y = this.m[5], w = Math.ceil(2 * R * S), q = Sheets.canvas(w, w), g = q.getContext('2d'), h = Object.create(this), [lx, ly] = this.light.dir, n = o.steps || 1, a = 1 - Math.pow(1 - (o.a || 0.42), 1 / n);
    g.setTransform(S, 0, 0, S, -(x - R) * S, -(y - R) * S); h.c = g; h.mono = css(this.light.shade); fn(h); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a;
    for (let i = 0; i < n; i++) { const m = d * (this.lift || 1) * (n === 1 ? 1 : 1 + (i - (n - 1) / 2) * 0.28); c.drawImage(q, (x - R - lx * m) * S + t.e, (y - R - ly * m) * S + t.f); } c.restore(); }
  // work inside a piece only
  on(P, f) { if (!P) return; const c = this.c; c.save(); c.clip(P); f(this); c.restore(); }
  // paint of another tone on a piece: no height, no edge
  flat(pts, col, o = {}) { return this.piece(pts, col, { lift: 0, edge: 0, ...o }); }
  /* a cut of the knife: thin at both ends, the black paper shows. w: greatest width in own units. shine: the lower lip of the cut catches the lamp */
  slit(line, w, o = {}) { const c = this.c, wl = pairs(line).map(p => this.T(p)), W = w * this.k, f = o.w || (t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.62)), p = band(wl, t => Math.max(0.12, W * f(t)), { ends: [0, 0] }), [lx, ly] = this.light.dir; if (this.log) this.log.push({ what: 'slit', w: W, len: length(wl), col: hex(o.col || BLACK) }); if (this.mono) { if (!this.nocut) return; c.fillStyle = this.nocut; c.fill(this.path(p)); return; } if (o.shine) { c.fillStyle = css(this.tone(o.shine, 0.7), 0.7); c.fill(this.path(p, -lx * 0.8, -ly * 0.8)); } c.fillStyle = css(o.col ? this.tone(o.col, o.v || 0) : this.light.slit || BLACK); c.fill(this.path(p)); }
  /* a hole cut out of a piece: what lies under it, and the shadow its edge throws in. inside(hand) paints the paper below */
  hole(pts, inside, o = {}) { const c = this.c, p = this.outline(pts, { amp: 0.2, ...o }), P = this.path(p), [lx, ly] = this.light.dir, d = (o.deep === undefined ? 1.6 : o.deep) * this.k; if (this.mono) { if (this.nocut) { c.fillStyle = this.nocut; c.fill(P); } return P; }
    if (o.rim) { c.fillStyle = css(this.tone(o.rim, 0.8)); c.fill(this.path(p, -lx * 0.8 * (this.thick || 1), -ly * 0.8 * (this.thick || 1))); }
    c.fillStyle = css(o.col || BLACK); c.fill(P); c.save(); c.clip(P); if (inside) inside(this); if (d > 0) { const q = new Path2D(); q.rect(-9999, -9999, 29999, 29999); this.path(p, -lx * d, -ly * d, q); c.fillStyle = css(this.light.shade, o.sa === undefined ? 0.5 : o.sa); c.fill(q, 'evenodd'); } c.restore(); return P; }
  // one small sure touch: a wart, a spot
  dab(x, y, rx, ry, rot, col, o = {}) { const s = o.seed || this.next(), n = o.n || 7, p = []; for (let i = 0; i < n; i++) { const a = (i + 0.5 * (hash(s, i + 20) - 0.5)) / n * TAU, k = 0.9 + 0.22 * hash(s, i), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k, c = Math.cos(rot * D), e = Math.sin(rot * D); p.push([x + u * c - v * e, y + u * e + v * c]); } return this.piece(p, col, { lift: 0, edge: 0, cut: 0, tk: 0.3, ...o, seed: s }); }
}
Object.assign(root, { PAPERKIT: { TAU, D, BLACK, clamp, lerp, smooth, rng, hash, n1, hex, css, mix, lum, pairs, curve, snip, snipLine, tear, walk, band, ell, cutout, ring, length, area, box, Sheets, Light, Hand } });
})(typeof self !== 'undefined' ? self : globalThis);
