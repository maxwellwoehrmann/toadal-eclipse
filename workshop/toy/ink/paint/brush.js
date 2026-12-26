/* INK, third version. One fat brush full of dark ink, flat colour, and one light.
   A stroke is a row of bristles, and every bristle has its own store of ink: when that is used up, its track thins out and ends. So a dry stroke comes apart into
   long clean threads and never into dots. A thin stroke has no bristles to come apart into: it simply gets thinner. The paper only roughens the edges.
   And the outline of a thing knows where the Moon is: heavy on the far side, gone on the near side. */
(function (root) {
  'use strict';

  // ---------- chance that repeats itself
  const hash = (i, j) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const sm = t => t * t * (3 - 2 * t), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, step = (a, b, v) => sm(clamp((v - a) / (b - a), 0, 1));
  const n1 = (x, seed) => { const i = Math.floor(x), f = sm(x - i); return lerp(hash(i, seed), hash(i + 1, seed), f); };
  const n2 = (x, y, seed) => { const i = Math.floor(x), j = Math.floor(y), f = sm(x - i), g = sm(y - j), s = seed * 131, a = hash(i + j * 57 + s, j * 13 + seed), b = hash(i + 1 + j * 57 + s, j * 13 + seed), c = hash(i + j * 57 + 57 + s, j * 13 + 13 + seed), d = hash(i + 58 + j * 57 + s, j * 13 + 13 + seed); return lerp(lerp(a, b, f), lerp(c, d, f), g); };
  function rng(seed) { let n = 0; return (a = 1, b) => { const v = hash(n++, seed * 7919 + 17); return b === undefined ? v * a : a + v * (b - a); }; }

  const Ink = { INK: '#14252b', n1, n2, rng, hash, clamp, lerp, sm, step, light: [0.62, -0.78], line: 3, fine: 1 }; // fine: every ink line of a drawing times this. The far bank is drawn with a thinner brush
  Ink.make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  Ink.toward = (x, y, tx, ty) => { const l = Math.hypot(tx - x, ty - y) || 1; Ink.light = [(tx - x) / l, (ty - y) / l]; }; // from here the Moon is there

  // Ink.light is a direction on the screen. here(ctx): the same direction as this drawing sees it, however it is turned or mirrored
  Ink.here = ctx => { const m = ctx.getTransform(), [x, y] = Ink.light, u = m.a * x + m.b * y, v = m.c * x + m.d * y, l = Math.hypot(u, v) || 1; return [u / l, v / l]; };

  // the sheet of paper: one tile of grain, evenly distributed between 0 and 1, used by every stroke of the picture
  const GN = 256; let GR = null;
  function grain() { if (GR) return GR; const a = new Float32Array(GN * GN), wr = (x, y, c, s) => { const p = GN / c, i = Math.floor(x / c), j = Math.floor(y / c), f = sm(x / c - i), g = sm(y / c - j), H = (u, v) => hash(((u % p) + p) % p, ((v % p) + p) % p * 91 + s); return lerp(lerp(H(i, j), H(i + 1, j), f), lerp(H(i, j + 1), H(i + 1, j + 1), f), g); };
    for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) a[y * GN + x] = 0.5 * wr(x, y, 4, 1) + 0.32 * wr(x, y, 2, 2) + 0.4 * wr(x, y, 16, 3); const s = Float32Array.from(a).sort(), rank = v => { let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] < v) lo = m + 1; else hi = m; } return lo / s.length; }; GR = a.map(rank); return GR; }
  Ink.grain = grain;

  // ---------- curves: centripetal Catmull-Rom through the points
  function crom(a, b, c, d, t) { const dst = (p, q) => Math.max(1e-4, Math.pow((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, 0.25)), t0 = 0, t1 = t0 + dst(a, b), t2 = t1 + dst(b, c), t3 = t2 + dst(c, d), u = t1 + (t2 - t1) * t;
    const L = (p, q, x0, x1) => [(p[0] * (x1 - u) + q[0] * (u - x0)) / (x1 - x0), (p[1] * (x1 - u) + q[1] * (u - x0)) / (x1 - x0)];
    const A1 = L(a, b, t0, t1), A2 = L(b, c, t1, t2), A3 = L(c, d, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3); return L(B1, B2, t1, t2); }
  // pts: [x, y, p]. For a line p is pressure, for a closed shape p = 1 makes a corner. Result in device pixels.
  function curve(pts, m, closed, stp = 1) {
    const D = pts.map(p => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f, p[2]]), n = D.length, out = [], G = i => (closed ? D[(i + n) % n] : D[clamp(i, 0, n - 1)]), mir = (p, q) => [2 * p[0] - q[0], 2 * p[1] - q[1]];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const b = G(i), c = G(i + 1); let a = G(i - 1), d = G(i + 2);
      if ((!closed && i === 0) || (closed && b[2])) a = mir(b, c); if ((!closed && i === n - 2) || (closed && c[2])) d = mir(c, b);
      const k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / stp)); for (let j = 0; j < k; j++) { const t = j / k, q = crom(a, b, c, d, t); out.push([q[0], q[1], closed ? (j === 0 && b[2] ? 1 : 0) : lerp(b[2] ?? 1, c[2] ?? 1, t)]); } }
    if (!closed) { const e = D[n - 1]; out.push([e[0], e[1], e[2] ?? 1]); } return out; }
  const soft = (v, r) => { const n = v.length, o = new Float64Array(n); r = Math.max(0, Math.round(r)); if (!r) return v; let s = 0; const g = i => v[clamp(i, 0, n - 1)]; for (let i = -r; i <= r; i++) s += g(i); for (let i = 0; i < n; i++) { o[i] = s / (2 * r + 1); s += g(i + r + 1) - g(i - r); } return o; };
  const scaleOf = m => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); Ink.curve = curve; Ink.scaleOf = scaleOf; Ink.soft = soft;
  const rgb = c => { if (c[0] === '#') { const v = parseInt(c.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; } return c.match(/\d+/g).map(Number); }; Ink.rgb = rgb;

  /* ---------- ONE STROKE
     w      width in units of the drawing at pressure 1
     dry    [at the start, at the end, how late it comes]   0 wet .. 1 nothing left ; may also be a function of 0..1
     streak how coarse the bristles are (1 = the usual brush)
     lean   -1 or 1: only one side of the stroke is dry (1 = the lower side of a stroke that goes to the right, in the drawing's own space: a mirrored drawing keeps its dry side) ; bite 0..1 how much of the width that is ; rough  how uneven the two edges are ; cap [start, end] 1 round, 0 cut */
  Ink.stroke = function (ctx, pts, o = {}) {
    const m0 = ctx.getTransform(), k0 = scaleOf(m0), W0 = (o.w ?? Ink.line) * k0 * (!o.col || o.col === Ink.INK ? Ink.fine : 1), seed = o.seed ?? 1; if (pts.length < 2) return;
    const dry = o.dry || [0, 0], pw = dry[2] ?? 2.2, D = typeof dry === 'function' ? dry : t => dry[0] + (dry[1] - dry[0]) * Math.pow(t, pw), starve = o.starve ?? 0, rough = o.rough ?? 1, cap = o.cap || [1, 1], lean = (o.lean ?? 0) * (m0.a * m0.d - m0.b * m0.c < 0 ? -1 : 1), broad = step(11, 26, W0);
    /* a dry stroke is painted twice as large, then every thread that is thinner than a pixel and a half is taken out, and only then it is made small again.
       So what is left of a dry stroke is long clean threads, and never a row of dots */
    const fineSplit = broad > 0 && (typeof dry === 'function' || dry[0] > 0.01 || dry[1] > 0.01 || starve > 0), z = fineSplit ? 2 : 1, m = z === 1 ? m0 : { a: m0.a * z, b: m0.b * z, c: m0.c * z, d: m0.d * z, e: m0.e * z, f: m0.f * z }, W = W0 * z;
    const stp = clamp(W / 9, 1.4 * z, 5 * z), S = curve(pts, m, false, stp), n = S.length; if (n < 2) return;
    let P = Float64Array.from(S, q => q[2]); const r = Math.min(n * 0.06, 26 * z / stp); P = soft(soft(P, r), r * 0.6); if ((pts[0][2] ?? 1) < 0.02) P[0] = 0; const run = new Float64Array(n); for (let i = 1; i < n; i++) run[i] = run[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (broad < 1) for (let i = 0; i < n; i++) P[i] *= 1 - (1 - broad) * 0.86 * step(0.12, 1, D(run[i] / (run[n - 1] || 1)));
    const L = new Float64Array(n), R = new Float64Array(n), nx = new Float64Array(n), ny = new Float64Array(n), d = new Float64Array(n), cum = new Float64Array(n); let big = 0;
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); const len = cum[n - 1] || 1;
    for (let i = 0; i < n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = cum[i]; nx[i] = -(b[1] - a[1]) / l; ny[i] = (b[0] - a[0]) / l;
      const h = W / 2 * P[i], f = rough * 0.11 * (n1(s / (38 * z + W * 1.5), seed + 3) - 0.5) * 2, g = rough * 0.11 * (n1(s / (45 * z + W * 1.3), seed + 4) - 0.5) * 2, e = rough * Math.min(0.8 * z, W * 0.12) * Math.min(1, h / (1.6 * z)); // a hand does not tremble more than its line is wide
      L[i] = Math.max(0, h * (1 + f) + e * (n1(s / (9 * z), seed + 5) - 0.5)); R[i] = Math.max(0, h * (1 + g) + e * (n1(s / (8 * z), seed + 6) - 0.5)); big = Math.max(big, L[i], R[i]);
      const t = s / len; d[i] = clamp(D(t) + (starve ? starve * step(0.52, 0.86, n1(s / (60 * z + W * 2.4), seed + 9)) : 0), 0, 1.1) * broad; }
    // the box
    const pad = big * 1.35 + 4 * z; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of S) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const cv = ctx.canvas; x0 = Math.max(0, Math.floor((x0 - pad) / z) * z); y0 = Math.max(0, Math.floor((y0 - pad) / z) * z); x1 = Math.min(cv.width * z, Math.ceil((x1 + pad) / z) * z); y1 = Math.min(cv.height * z, Math.ceil((y1 + pad) / z) * z); const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return;
    let A = new Float32Array(w * h); const bw = Math.max(2.2, 3.1 * (o.streak ?? 1) * Math.min(1.7, 0.62 + W0 / 64)) * z, bl = 70 * z + W * 1.1;
    // how much ink is left in the brush at this place: more than nothing = black. A field, so that every thread has a clean edge one pixel wide and its end is a point and not a haze
    const bite = o.bite ?? 1, left = (s, u, hh, di) => { const v = u / bw + 40, e = Math.abs(u) / (hh + 0.01), tr = 0.38 * n1(v * 0.8, seed + 11) + 0.24 * n1(v * 2.1 + 3, seed + 14) + 0.26 * n2(v * 1.1 + 5, s / (bl * 2.6), seed + 12) + 0.12 * n2(v * 2.4 + 9, s / bl, seed + 13), tk = clamp((tr - 0.5) * 1.75 + 0.5, 0, 1);
      if (!lean) return tk - di * (1 + 0.28 * e * e * e) * 1.04 + 0.02; const f = clamp((0.5 + 0.5 * lean * u / (hh + 0.01) - (1 - bite)) / bite, 0, 1); return tk - di * 1.36 * Math.pow(f, 1.2) * (0.62 + 0.76 * n1(s / (60 * z + W * 1.1), seed + 15)) + 0.02; };
    const put = (px, py, s, u, hh, di, extra) => { // u in pixels from the middle, hh half width on this side
      const au = Math.abs(u); let a = Math.min(Math.min(au + 0.5, hh) - Math.max(au - 0.5, -hh), hh - au + 0.5 - extra); if (a <= 0) return; if (a > 1) a = 1;
      if (di > 0.004) { const f = left(s, u, hh, di); if (f < 0.6) { const q = 0.5 + f / Math.max(0.05, Math.hypot(left(s, u + 0.6, hh, di) - f, left(s + 0.6, u, hh, di) - f) / 0.6); if (q < a) a = q; if (a <= 0) return; } }
      const j = (py - y0) * w + (px - x0); if (a > A[j]) A[j] = a; };
    for (let i = 0; i < n - 1; i++) {
      const a = S[i], b = S[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue; const ux = dx / l, uy = dy / l, hm = Math.max(L[i], R[i], L[i + 1], R[i + 1]) + 1.5; if (hm < 1.52) continue;
      const cs = i < n - 2 ? Math.hypot(nx[i + 1] - nx[i], ny[i + 1] - ny[i]) : 0, tol = 0.8 + hm * cs * 0.75;
      const X0 = Math.max(x0, Math.floor(Math.min(a[0], b[0]) - hm)), X1 = Math.min(x1 - 1, Math.ceil(Math.max(a[0], b[0]) + hm)), Y0 = Math.max(y0, Math.floor(Math.min(a[1], b[1]) - hm)), Y1 = Math.min(y1 - 1, Math.ceil(Math.max(a[1], b[1]) + hm));
      for (let py = Y0; py <= Y1; py++) { const qy = py + 0.5 - a[1]; for (let px = X0; px <= X1; px++) { const qx = px + 0.5 - a[0], t = qx * ux + qy * uy; if (t < -tol || t > l + tol) continue; const u = -(qx * uy - qy * ux), f = clamp(t / l, 0, 1), hh = u > 0 ? lerp(L[i], L[i + 1], f) : lerp(R[i], R[i + 1], f); if (Math.abs(u) > hh + 0.5) continue; put(px, py, cum[i] + t, u, hh, lerp(d[i], d[i + 1], f), 0); } } }
    // the two ends: round where the brush came down wet, ragged where it left dry
    for (const [e, i, ii, c] of [[0, 0, Math.min(n - 1, 2), cap[0]], [1, n - 1, Math.max(0, n - 3), cap[1]]]) { if (!c) continue; const p = S[i], q = S[ii], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, ox = (p[0] - q[0]) / l, oy = (p[1] - q[1]) / l, ux = e ? ox : -ox, uy = e ? oy : -oy, hl = L[i], hr = R[i], hm = Math.max(hl, hr); if (hm < 0.7) continue; const rr = hm * c * 1.2 + 1;
      for (let py = Math.max(y0, Math.floor(p[1] - rr - hm)); py <= Math.min(y1 - 1, Math.ceil(p[1] + rr + hm)); py++) for (let px = Math.max(x0, Math.floor(p[0] - rr - hm)); px <= Math.min(x1 - 1, Math.ceil(p[0] + rr + hm)); px++) { const X = px + 0.5 - p[0], Y = py + 0.5 - p[1], al = X * ox + Y * oy; if (al < -0.5 || al > rr) continue; const u = -(X * uy - Y * ux), hh = u > 0 ? hl : hr; if (Math.abs(u) > hh + 0.5) continue; const cc = hm * c * (0.9 + 0.2 * n1(u / (bw * 3) + 20, seed + 31 + e)), Z = Math.hypot(u / Math.max(0.6, hh), Math.max(0, al) / Math.max(0.6, cc)), aa = (1 - Z) * Math.min(hh, cc) + 0.5; if (aa <= 0) continue; put(px, py, cum[i] + (e ? al : -al), u, hh, d[i], Math.max(0, hh - Math.abs(u) + 0.5 - aa)); } }
    let ow = w, oh = h;
    if (z === 2) { // thin threads out: what is not three half pixels wide goes ; then four half pixels become one
      const three = (src, f) => { const t = new Float32Array(w * h), q = new Float32Array(w * h); for (let y = 0; y < h; y++) { const o0 = y * w; for (let x = 0; x < w; x++) { const c = src[o0 + x]; t[o0 + x] = f(f(x ? src[o0 + x - 1] : c, c), x < w - 1 ? src[o0 + x + 1] : c); } } for (let y = 0; y < h; y++) { const o0 = y * w, u = y ? o0 - w : o0, v = y < h - 1 ? o0 + w : o0; for (let x = 0; x < w; x++) q[o0 + x] = f(f(t[u + x], t[o0 + x]), t[v + x]); } return q; };
      A = three(three(A, Math.min), Math.max); ow = w >> 1; oh = h >> 1; const B = new Float32Array(ow * oh); for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const j = y * 2 * w + x * 2; B[y * ow + x] = clamp(((A[j] + A[j + 1] + A[j + w] + A[j + w + 1]) / 4 - 0.2) / 0.62, 0, 1); } A = B; }
    const off = Ink.make(ow, oh), c = off.getContext('2d'), im = c.createImageData(ow, oh), px = im.data, [cr, cg, cb] = rgb(o.col || Ink.INK); for (let i = 0, j = 0; i < A.length; i++, j += 4) if (A[i] > 0) { px[j] = cr; px[j + 1] = cg; px[j + 2] = cb; px[j + 3] = A[i] * 255; } c.putImageData(im, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (o.op) ctx.globalCompositeOperation = o.op; ctx.drawImage(off, x0 / z, y0 / z); ctx.restore(); };

  // ---------- a closed shape cut by hand: outline as device polygon. rough: slow wander in units, fine: small tremble
  function cut(ctx, pts, o = {}) { const m = ctx.getTransform(), k = scaleOf(m), S = curve(o.off ? pts.map(p => [p[0] + o.off[0], p[1] + o.off[1], p[2]]) : pts, m, true, 1.2), n = S.length, seed = o.seed ?? 1, A = (o.rough ?? 0.5) * k, z = Math.max(1, Math.sqrt(k / 2)), out = new Array(n);
    for (let i = 0; i < n; i++) { const a = S[(i - 3 + n) % n], b = S[(i + 3) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, end = Math.min(1, i / (20 * z), (n - i) / (20 * z)), e = A * ((n1(i / (70 * z), seed + 1) - 0.5) * 1.6 + (n1(i / (23 * z), seed + 2) - 0.5) * 0.7) * end + (o.fine ?? 0.5) * z * (n1(i / (5 * z), seed + 3) - 0.5) * end; out[i] = [S[i][0] - (b[1] - a[1]) / l * e, S[i][1] + (b[0] - a[0]) / l * e, S[i][2]]; } return out; }
  const poly = (c, p) => { c.beginPath(); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); }; Ink.cut = cut; Ink.poly = poly;
  const raw = (ctx, f) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); f(); ctx.restore(); };

  // flat colour
  Ink.shape = function (ctx, pts, o = {}) { const p = o.poly || cut(ctx, pts, o); raw(ctx, () => { if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (o.op) ctx.globalCompositeOperation = o.op; ctx.fillStyle = o.col || Ink.INK; poly(ctx, p); ctx.fill(); }); return p; };
  // everything f paints stays inside this shape
  Ink.inside = function (ctx, pts, f, o = {}) { ctx.save(); const p = o.poly || cut(ctx, pts, o), m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); poly(ctx, p); ctx.clip(); ctx.setTransform(m); f(ctx); ctx.restore(); };
  // several shapes as one clip
  Ink.within = function (ctx, list, f) { ctx.save(); const m = ctx.getTransform(), ps = list.map(p => cut(ctx, p, { rough: 0, fine: 0 })); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); for (const p of ps) { p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); } ctx.clip(); ctx.setTransform(m); f(ctx); ctx.restore(); };

  /* ---------- THE OUTLINE KNOWS THE MOON. Along a closed shape: full weight on the far side, nothing at all on the near side.
     w  heaviest width ; from  how far round it still reaches (-1 only the very back .. 1 everywhere) ; slip  how far the line strays from the colour ; keep(i0..1) optional extra weight */
  Ink.edge = function (ctx, pts, o = {}) {
    const m = ctx.getTransform(), k = scaleOf(m), seed = o.seed ?? 1, C = curve(pts, m, true, 2), n = C.length, w = o.w ?? Ink.line, from = o.from ?? 0.12, [lx, ly] = o.light || Ink.light, slip = (o.slip ?? 0.35) * k, z = Math.max(1, Math.sqrt(k / 2));
    const N = i => { const a = C[(i - 3 + n) % n], b = C[(i + 3) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }; let area = 0; for (let i = 0; i < n; i++) { const a = C[i], b = C[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const sg = area > 0 ? 1 : -1;
    let p = new Float64Array(n); for (let i = 0; i < n; i++) { const q = N(i), nl = (q[0] * lx + q[1] * ly) * sg, x = step(from, from - 0.95, nl); p[i] = x * (0.55 + 0.45 * step(from, -1, nl)) * (0.86 + 0.28 * n1(i / (46 * z), seed + 7)); if (o.gaps) { const g = n1(i / (30 * z), seed + 8); if (g > 1 - o.gaps) p[i] *= 0; } if (o.skip) { const X = (C[i][0] - m.e) , Y = (C[i][1] - m.f), det = m.a * m.d - m.b * m.c, ux = (X * m.d - Y * m.c) / det, uy = (Y * m.a - X * m.b) / det; for (const c of o.skip) { const q = Math.hypot(ux - c[0], uy - c[1]) / c[2]; if (q < 1) p[i] *= step(0.8, 1, q); } } }
    { const pp = new Float64Array(n), r = Math.max(2, Math.round(5 * z)); let s = 0; for (let i = -r; i <= r; i++) s += p[(i + n) % n]; for (let i = 0; i < n; i++) { pp[i] = s / (2 * r + 1); s += p[(i + r + 1) % n] - p[(i - r + n) % n]; } p = pp; }
    // cut the round into runs: between corners and where the line has gone
    const brk = i => p[i] < 0.035; let start = 0; while (start < n && !brk(start) && !C[start][2]) start++; if (start === n) start = 0; const runs = []; let cur = null; const total = n + 1;
    for (let j = 0; j < total; j++) { const i = (start + j) % n; if (brk(i)) { if (cur) { runs.push(cur); cur = null; } continue; } if (C[i][2] && cur && cur.length > 2) { cur.push(i); runs.push(cur); cur = [i]; continue; } (cur = cur || []).push(i); } if (cur) runs.push(cur);
    const inv = ctx.getTransform().inverse(); runs.forEach((q, ri) => { if (q.length < 5) return; const st = Math.max(2, Math.round(q.length / Math.max(4, Math.round(q.length / (7 * z))))), P = []; const add = i => { const e = slip * ((n1(i / (58 * z), seed + 21) - 0.5) * 1.7) - (o.inset || 0) * k, v = N(i), X = C[i][0] + v[0] * sg * e, Y = C[i][1] + v[1] * sg * e; P.push([inv.a * X + inv.c * Y + inv.e, inv.b * X + inv.d * Y + inv.f, p[i]]); }; for (let j = 0; j < q.length - 1; j += st) add(q[j]); add(q[q.length - 1]);
      Ink.stroke(ctx, P, { w, col: o.col, seed: seed + ri * 3, rough: o.rough, starve: o.starve, dry: o.dry, streak: o.streak, cap: o.cap }); }); };

  /* one pass of the wide brush: wet along one side, coming apart in threads on the other. This is how a side turns away from the light, on him and on everybody else.
     side: on which side it runs out (1 = below, for a stroke that goes to the right) */
  Ink.broom = (ctx, pts, w, side, seed, o = {}) => { const k = scaleOf(ctx.getTransform()), px = w * k; if (px > (o.small ?? 62)) return Ink.stroke(ctx, pts, { w, seed, lean: side, bite: 0.62, dry: [0.62, 0.72, 1], rough: 0.7, ...o });
    // a brush does not shrink with the drawing. On a small one it has room for its wet edge and for two, three, four hairs beside it, each a little thinner and shorter than the last, and every hair is a line
    const id = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, len = pts.reduce((q, p, i) => q + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), C = curve(pts, id, false, Math.max(0.15, len / 90)), m = C.length, at = (t, u) => { const q = Math.round(clamp(t, 0, 1) * (m - 1)), A = C[Math.max(0, q - 2)], B = C[Math.min(m - 1, q + 2)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, p = 0.35 + 0.65 * Math.min(1, C[q][2]); return [C[q][0] - (B[1] - A[1]) / l * u * w * side * p, C[q][1] + (B[0] - A[0]) / l * u * w * side * p, C[q][2]]; };
    const wet = o.wet ?? 0.46, band = []; for (let i = 0; i <= 12; i++) { const q = at(i / 12, wet / 2 - 0.5); band.push(q); } Ink.stroke(ctx, band, { w: w * wet, col: o.col, seed, rough: 0.9, cap: [0.6, 0.6] });
    const n = Math.max(2, Math.min(4, Math.round(px / 11))), fat = Math.max(1.7 / k, w * 0.082); let u = wet - 0.5; for (let j = 0; j < n; j++) { u += (0.115 + 0.035 * j) * (0.86 + 0.3 * hash(j, seed + 1)) * Math.max(1, 34 / px); if (u > 0.47) break; const a = 0.03 + 0.1 * j + 0.13 * hash(j, seed + 2), b = 0.97 - 0.09 * j - 0.16 * hash(j, seed + 3), P = []; if (b - a < 0.2) continue; for (let i = 0; i <= 9; i++) { const f = i / 9, q = at(a + (b - a) * f, u + 0.02 * Math.sin(f * 5 + j)); P.push([q[0], q[1], i === 0 || i === 9 ? 0.02 : 0.4 + 0.7 * Math.pow(Math.sin(Math.PI * f), 0.6)]); } Ink.stroke(ctx, P, { w: fat * (1 - 0.13 * j), col: o.col, seed: seed + 7 * j, rough: 0.5, cap: [0, 0] }); } };

  // moonlight: the same line on the other side, pale, and ON the edge: outside it there is nothing any more
  Ink.glow = (ctx, pts, o = {}) => { const [lx, ly] = o.light || Ink.light, w = o.w ?? 5; Ink.edge(ctx, pts, { from: -0.25, dry: [0.25, 0.5, 1], slip: 0.8, ...o, w, light: [-lx, -ly], inset: o.inset ?? 0.4, col: o.col || Ink.rim || root.Lt.cream, seed: (o.seed ?? 1) + 70 }); };

  // a part of an animal: its colour, then its edge. The colour is laid a little towards the Moon.
  Ink.form = function (ctx, pts, o = {}) { const q = o.shift ?? 0.5, [hx, hy] = Ink.here(ctx), off = [hx * q, hy * q]; if (o.back) Ink.shape(ctx, pts, { col: Ink.INK, seed: o.seed, rough: o.rough, off: [-hx * o.back, -hy * o.back] }); const p = Ink.shape(ctx, pts, { col: o.col, seed: o.seed, rough: o.rough ?? 0.5, off }); if (o.inside) Ink.inside(ctx, pts, o.inside, { poly: p }); if (o.w !== 0) Ink.edge(ctx, pts, { w: o.w, from: o.from, slip: o.slip, seed: (o.seed ?? 1) + 50, starve: o.starve, gaps: o.gaps, dry: o.dry, skip: o.skip }); if (o.glow) Ink.glow(ctx, pts, { w: o.glow, seed: o.seed, skip: o.glowSkip }); return p; };

  /* ---------- a limb, a finger, a tongue: a middle line [x, y, width] becomes an outline that can be cut and lit like any other shape
     ends: [start, end] 0 cut, 1 round, or more: how far the round end reaches in half widths */
  Ink.limb = function (pts, o = {}) { const id = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, tot = pts.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), C = curve(pts, id, false, tot / 60), n = C.length, N = i => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, [e0, e1] = o.ends || [0, 1], k = o.n || Math.max(4, Math.min(16, Math.round(tot / ((pts[0][2] + pts[pts.length - 1][2]) / 2) * 2.2) + 2)), up = [], dn = [];
    for (let j = 0; j <= k; j++) { const i = Math.round(j / k * (n - 1)), q = N(i), h = C[i][2] / 2; up.push([C[i][0] + q[0] * h, C[i][1] + q[1] * h]); dn.push([C[i][0] - q[0] * h, C[i][1] - q[1] * h]); }
    const end = (i, dir, e) => { if (!e) return []; const q = N(i), t = [q[1] * dir, -q[0] * dir], h = C[i][2] / 2, r = []; for (const a of [0.62, 1.5708, 2.52]) { const c = Math.cos(a), s = Math.sin(a); r.push([C[i][0] + q[0] * h * c + t[0] * h * e * s, C[i][1] + q[1] * h * c + t[1] * h * e * s]); } return r; };
    if (!e0) { up[0][2] = 1; dn[0][2] = 1; } if (!e1) { up[k][2] = 1; dn[k][2] = 1; } return up.concat(end(n - 1, 1, e1), dn.reverse(), end(0, -1, e0).reverse()); };

  /* ---------- where black goes over into light: a row of strokes that start wet in the black and lift to a point, each a little different. This is how a brush makes a thing round.
     pts: [x, y, dx, dy] where a stroke starts and where it goes ; n how many ; bend how they curve */
  Ink.feather = function (ctx, pts, o = {}) { const n = o.n ?? 9, s = o.seed ?? 1, w = o.w ?? 6, L = pts.length - 1; for (let i = 0; i < n; i++) { const u = clamp((i + 0.5 + (hash(i, s) - 0.5) * 0.7) / n, 0, 1) * L, j = Math.min(L - 1, Math.floor(u)), f = u - j, a = pts[j], b = pts[j + 1], x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), dx = lerp(a[2], b[2], f), dy = lerp(a[3], b[3], f), k = 0.5 + 0.62 * hash(i, s + 1), q = (o.bend ?? 0.12) * (0.6 + 0.8 * hash(i, s + 2)), ww = w * (0.7 + 0.6 * hash(i, s + 3));
      Ink.stroke(ctx, [[x - dx * 0.2, y - dy * 0.2, 1], [x + dx * k * 0.45 - dy * q * k, y + dy * k * 0.45 + dx * q * k, 0.72], [x + dx * k, y + dy * k, 0.02]], { w: ww, col: o.col, seed: s + i, cap: [0, 0], rough: 0.8 }); } };

  /* ---------- where black goes over into light along a form: a row of clean lines beside each other, each thinner and shorter than the one before. Never dry, never dots.
     pts the edge of the black ; side 1 or -1: to which side the light lies (1 = left of its direction, seen with y down) ; n lines, gap between them, w the first one ; trim how much each one is shorter at [start, end] */
  Ink.grave = function (ctx, pts, o = {}) { const id = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, L = pts.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), C = curve(pts, id, false, Math.max(0.2, L / 80)), m = C.length, n = o.n ?? 3, gap = o.gap ?? 7, w = o.w ?? 4, sd = o.side ?? 1, tr = o.trim || [0.12, 0.12], seed = o.seed ?? 1;
    for (let j = 0; j < n; j++) { const a = clamp((o.start ?? 0.04) + tr[0] * j + (hash(j, seed) - 0.5) * 0.07, 0, 0.9), b = clamp(1 - (o.stop ?? 0.04) - tr[1] * j + (hash(j, seed + 1) - 0.5) * 0.07, a + 0.08, 1), k = 9, P = []; for (let i = 0; i <= k; i++) { const t = a + (b - a) * i / k, q = Math.round(t * (m - 1)), A = C[Math.max(0, q - 2)], B = C[Math.min(m - 1, q + 2)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, f = i / k, d = sd * gap * (j + (o.first ?? 1)) * (0.94 + 0.12 * hash(j, seed + 2)) * (0.78 + 0.22 * Math.sin(Math.PI * f)); P.push([C[q][0] + (B[1] - A[1]) / l * d, C[q][1] - (B[0] - A[0]) / l * d, i === 0 || i === k ? 0.02 : 0.3 + 0.75 * Math.pow(Math.sin(Math.PI * f), 0.7)]); }
      Ink.stroke(ctx, P, { w: w * Math.pow(o.shrink ?? 0.66, j), col: o.col, seed: seed + j * 5, rough: 0.7, cap: [0, 0] }); } };

  // ---------- small marks
  Ink.dab = (ctx, x, y, len, deg, w, o = {}) => { const a = deg * Math.PI / 180, dx = Math.cos(a) * len, dy = Math.sin(a) * len, b = (o.bend ?? 0.12) * len; Ink.stroke(ctx, [[x, y, o.from ?? 0.35], [x + dx * 0.42 - Math.sin(a) * b, y + dy * 0.42 + Math.cos(a) * b, 1], [x + dx, y + dy, o.to ?? 0.2]], { ...o, w }); };
  Ink.dot = (ctx, x, y, r, o = {}) => { const s = (o.seed ?? 1) + Math.round(x * 13 + y * 7), q = o.flat ?? 1, t = o.turn ?? 0, pts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + hash(i, s) * 0.6, R = r * (0.82 + 0.34 * hash(i, s + 1)), X = Math.cos(a) * R, Y = Math.sin(a) * R * q; pts.push([x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t)]); } Ink.shape(ctx, pts, { rough: 0, fine: 0.4, ...o, seed: s }); };
  Ink.ring = (ctx, x, y, r, w, o = {}) => { const s = (o.seed ?? 1) + Math.round(x * 11 + y * 5), q = o.flat ?? 0.92, a0 = o.start ?? (2.2 + hash(1, s) * 1.6), span = o.span ?? (5.0 + hash(2, s) * 1.2), pts = []; for (let i = 0; i <= 8; i++) { const a = a0 + span * i / 8, R = r * (0.9 + 0.2 * hash(i, s + 1)); pts.push([x + Math.cos(a) * R, y + Math.sin(a) * R * q, [0.6, 1.05, 1.2, 1.05, 0.85, 0.7, 0.55, 0.45, 0.2][i]]); } Ink.stroke(ctx, pts, { w, cap: [0.6, 0.3], ...o, seed: s }); };

  root.Ink = Ink;
})(typeof window === 'undefined' ? globalThis : window);
