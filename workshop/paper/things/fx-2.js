/* FX, the lines: strokes, rings, wakes, scratches, cracks, and the crown of water. They are not pictures. They are outlines, worked out for the size at which they will be seen, so that a ring round a drop and a ring round a goliath
   have an edge that was cut with the same scissors. Everything in here is plain numbers in and outlines out; it needs no kit and no canvas, and the game can take it over as it stands.
     a "piece" is a list of points, a drawing is a list of pieces. FXLINES.path(pieces, dx, dy) makes a Path2D of them                                                                              */
(function (root) {
'use strict';
const TAU = Math.PI * 2, D = Math.PI / 180, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
// one number between 0 and 1 for each pair of whole numbers, always the same one
const pick = (i, s) => { let h = (Math.imul(i + 1, 374761393) + Math.imul(s + 1, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const L = { pick };
L.path = (pieces, dx = 0, dy = 0, into) => { const p = into || new root.Path2D(); for (const q of pieces) { q.forEach((z, i) => (i ? p.lineTo(z[0] + dx, z[1] + dy) : p.moveTo(z[0] + dx, z[1] + dy))); p.closePath(); } return p; };

/* THE STROKES. n of them round (x, y), as the points of the star that has just been there: they leave, and get thinner and shorter on the way.
     kind   star (your own), gold (your own, something rare), smack (anybody else's), big (a crown, a doubling)
     age    0 .. 1 of their life, in steps: L.STROKES[kind].steps of them          turn   degrees                                            */
L.STROKES = {
  star: { n: 9, out: 0.72, long: 0.86, fat: 0.2, life: 0.17, steps: 5 }, gold: { n: 9, out: 0.72, long: 1, fat: 0.2, life: 0.26, steps: 6 },
  smack: { n: 7, out: 0.72, long: 0.84, fat: 0.25, life: 0.13, steps: 4 }, big: { n: 11, out: 1.3, long: 1.3, fat: 0.24, life: 0.26, steps: 6 } };
L.strokes = (x, y, r, kind, age, turn = 0, cut = 1) => { const K = L.STROKES[kind], p = Math.min(K.steps - 1, Math.floor(age * K.steps)) / K.steps, e = 1 - Math.pow(1 - p, 3), out = [];
  for (let i = 0; i < K.n; i++) { const a = turn * D + (i + 0.34 * (pick(i, cut) - 0.5)) / K.n * TAU, k = (i % 2 ? 1 : 0.76) + 0.16 * (pick(i, cut + 7) - 0.5), r0 = r * (0.78 + e * K.out) * (0.96 + 0.1 * pick(i, cut + 3)), l = r * K.long * (1 - 0.5 * p) * k, w = r * K.fat * (1 - 0.88 * p) * (0.84 + 0.34 * pick(i, cut + 5));
    if (w < 0.7) continue; const c = Math.cos(a), s = Math.sin(a), bow = (pick(i, cut + 11) - 0.5) * 0.9, at = (u, v) => { const q = v + bow * 4 * u * (1 - u); return [x + c * (r0 + u * l) - s * q * w, y + s * (r0 + u * l) + c * q * w]; }, m = 0.2 + 0.12 * pick(i, cut + 9);
    out.push([at(0, 0), at(m, -0.5), at(0.62, -0.3), at(1, 0), at(0.58, 0.28), at(m + 0.06, 0.48)]); } return out; };
/* a strip along a line of points [x, y], wide(t) px at t = 0 .. 1 of its way. Both ends run out to nothing if wide does */
L.strip = (p, wide) => { const n = p.length, A = [], B = []; let len = 0; const at = p.map((q, i) => (len += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)); for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wide(len ? at[i] / len : 0, i) / 2, nx = (b[1] - a[1]) / h * w, ny = -(b[0] - a[0]) / h * w; A.push([p[i][0] + nx, p[i][1] + ny]); B.push([p[i][0] - nx, p[i][1] - ny]); } return A.concat(B.reverse()); };
const spindle = t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.62);
// a line of points [x, y, ..] whose corners have been cut off once: what comes from a finger every 9 px, or every 24, and still looks as if somebody had cut it and not typed it
const soften = p => { if (p.length < 3) return p.length < 2 ? p : [p[0], p[0].map((v, k) => (v + p[1][k]) / 2), p[1]]; const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) for (const t of [0.25, 0.75]) if ((i || t > 0.5) && (i < p.length - 2 || t < 0.5)) o.push(p[i].map((v, k) => lerp(v, p[i + 1][k], t))); o.push(p[p.length - 1]); return o; };

/* THE RINGS. Paper, so they do not fade: they are cut again, thinner and with more gaps, four times. (x, y) the middle, r half the width, a third as high.
   How thick is the paper? As thick as it looks from here: 1.2 px on a ring of 14 px, 6 on one of 900. age 0 .. 1, cut 0 or 1: which of the two sets                                        */
L.RING = { flat: 0.32, life: 1.1, ages: [0, 0.2, 0.46, 0.74], fat: [1, 0.86, 0.68, 0.5], arcs: [
  [[[-58, 288]], [[-34, 98], [112, 214], [232, 312]], [[-8, 64], [84, 150], [176, 232], [262, 318]], [[14, 52], [98, 134], [196, 224], [286, 312]]],
  [[[-120, 226]], [[-108, -10], [8, 122], [142, 232]], [[-84, -34], [0, 50], [70, 138], [166, 218]], [[-66, -42], [18, 46], [86, 128], [188, 208]]] ] };
L.ringfat = r => clamp(0.62 + 0.3 * Math.pow(r, 0.52), 1.15, 7);
L.ring = (x, y, r, age, o = {}) => { const R = L.RING, i = o.step === undefined ? R.ages.filter(a => age >= a).length - 1 : o.step, w0 = (o.w || L.ringfat(r)) * R.fat[i], flat = o.flat || R.flat, set = R.arcs[(o.cut || 0) % 2][i], step = clamp(260 / r, 3, 15), s = (o.cut || 0) * 17 + 5;
  return set.map(([a, b], j) => { const n = Math.max(4, Math.ceil((b - a) / step)), p = []; for (let k = 0; k <= n; k++) { const t = lerp(a, b, k / n), u = t * D, z = 1 + 0.02 * Math.sin(t / 23 + s + j) + 0.012 * Math.sin(t / 9 + s * 3); p.push([x + Math.cos(u) * r * z, y + Math.sin(u) * r * flat * z]); }
    return L.strip(p, t => { const q = Math.sin(lerp(a, b, t) * D); return Math.max(0.35, w0 * (1 + 0.28 * q) * spindle(t) * (0.86 + 0.28 * pick(Math.round(t * 7) + j * 9, s))); }); }); };

// the same, kept: a ring exists in four ages, two cuts and sizes a fifth apart, so each is worked out once. Lay it down with translate(x, y) and scale(k, k); the difference in thickness is under a tenth
const kept = {}; L.ringPath = (r, age, cut = 0, flat = 0) => { const i = L.RING.ages.filter(a => age >= a).length - 1, n = Math.round(Math.log(Math.max(1, r) / 6) / Math.log(1.2)), R = 6 * Math.pow(1.2, n), key = [n, i, cut % 2, flat].join(); return { path: kept[key] || (kept[key] = L.path(L.ring(0, 0, R, 0, { step: i, cut, flat }))), k: r / R }; };

/* THE WAKE. trail: [{ x, y, age, cut, k }] from the oldest to the newest, as water.js keeps it: age 0 .. 1; cut: the finger was lifted before this point, or went over a pad; k: how much of it (today its speed times
   the size at that distance), 1 if it is not there. open: how far each side has moved out at age 1, px; near: at age 0. wide: px at its thickest, just behind whoever makes it. One side only: o.side 1 or -1.
   Two sides, never the same: each is broken where it is old. And a wake does not go round a corner: at every cut, and wherever the finger turns by more than 60 degrees (as it lies on the water, not as it looks),
   a new line begins, with breaks and pointed ends of its own. Ruled through from one stroke to the next, everybody who rubbed the water got a wire box                                                          */
L.WAKE = { life: 0.95, wide: 3.4, turn: 60, breaks: [[1, 0.86], [0.8, 0.66], [0.61, 0.43], [0.39, -0.01]], breaks2: [[0.94, 0.75], [0.71, 0.5], [0.46, -0.01]] };
L.runs = (trail, sq = 0.5, turn = L.WAKE.turn) => { const out = [], C = Math.cos(turn * D); let r = []; for (const q of trail) { const p = [q.x, q.y, q.age, q.k === undefined ? 1 : q.k]; if (q.cut && r.length) { out.push(r); r = []; } else if (r.length > 1) { const a = r[r.length - 1], b = r[r.length - 2], ux = a[0] - b[0], uy = (a[1] - b[1]) / sq, vx = p[0] - a[0], vy = (p[1] - a[1]) / sq, h = Math.hypot(ux, uy) * Math.hypot(vx, vy); if (h && (ux * vx + uy * vy) / h < C) { out.push(r); r = [a]; } } r.push(p); } if (r.length) out.push(r); return out; };
L.wake = (trail, o = {}) => { const out = [], wide = o.wide || L.WAKE.wide, sq = o.flat || 0.5, near = o.near === undefined ? 3 : o.near, open = o.open === undefined ? 40 : o.open;
  for (const run of L.runs(trail, sq)) { if (run.length < 3) continue; const R = soften(run), n = R.length, young = R[n - 1][2]; // one step alone is a crumb at a corner
    for (const d of o.side ? [o.side] : [-1, 1]) { const line = R.map((p, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], f = Math.hypot(dx, dy / sq) || 1, g = (near + p[2] * open) * p[3] * d; return [p[0] - dy / sq / f * g, p[1] + dx / f * g * sq, p[2]]; });
      for (const [from, to] of d < 0 ? L.WAKE.breaks : L.WAKE.breaks2) { const p = line.filter(q => q[2] <= from && q[2] >= to); if (p.length < 3) continue; const mid = clamp((p[0][2] + p[p.length - 1][2]) / 2), here = to < 0 && young < 0.08; // here: this is the end that is under the finger
        out.push(L.strip(p, t => Math.max(0.3, wide * Math.pow(1 - mid, 0.8) * (here ? Math.min(1, Math.pow(t, 0.7) * 1.25) * (t > 0.86 ? (1 - t) / 0.14 : 1) : spindle(t))))); } } } return out; };

/* THE SCRATCH, on ice and in dust: the line a finger has drawn. trail as above. It goes round corners; only where the finger was lifted does another begin. It heals from the old end: it comes apart into a few
   pieces, no two of a length, each in its own time, some still joined while others are nearly gone. (All alike they were a sewing pattern.) Where it breaks is a matter of the point itself, x and y, and each
   piece draws in towards its younger end, so nothing crawls or jumps when the game throws the oldest points away: they are invisible by then                                                                  */
L.SCAR = { life: 4, ice: 3, mud: 4.8, piece: 19, whole: 0.18, gone: 0.95 };
L.scar = (trail, o = {}) => { const out = [], w = o.wide || 3, S = L.SCAR, P = w * S.piece, of = (q, s) => pick((q[0] * 8 | 0) & 0x3fff, ((q[1] * 8 | 0) & 0x3fff) + s); for (const r of L.runs(trail, 1, 180)) { const p = soften(r), n = p.length; if (n < 3) continue; const U = [0]; for (let i = 1; i < n; i++) U.push(U[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const at = u => { let i = 1; while (i < n - 1 && U[i] < u) i++; const t = clamp((u - U[i - 1]) / (U[i] - U[i - 1] || 1)); return p[i - 1].map((v, k) => lerp(v, p[i][k], t)); }, lay = (a, b) => { if (b - a < w * 1.3) return; const q = [at(a), ...p.filter((_, i) => U[i] > a + 1 && U[i] < b - 1), at(b)], old = q[q.length - 1][2]; out.push(L.strip(q, t => Math.max(0.4, w * (1 - 0.5 * old) * Math.pow(Math.sin(Math.PI * clamp(t, 0.02, 0.98)), 0.35)))); };
    let from = 0, a = 0; for (let i = 1; i < r.length; i++) { const last = i === r.length - 1, q = r[i]; if (!last && of(q, 1) > Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) / P) continue; const b = last ? U[n - 1] : (U[2 * i - 1] + U[2 * i]) / 2, w0 = S.whole + 0.34 * (last ? 0.5 : of(q, 2));
      // how much too long the piece is at u: under nothing it is still there
      const over = u => { const g = clamp((at(u)[2] - w0) / (S.gone - w0)); return g ? b - u - 0.5 * P * (1 - g) / g : -1; }; let u = a; if (over(a) > 0) { let lo = a, hi = b; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (over(m) > 0) lo = m; else hi = m; } u = hi; }
      if (u > a) { lay(from, a); from = u; } a = b; } lay(from, a); } return out; };

/* THE CRACK. Three to five arms from where it was hit, wide there and gone at the far end, all of them one closed piece. They zigzag, but no arm ever comes near another.
   r how far they reach, open 0 .. 1 while it opens (0.07 s) and while it closes again; seed: every knock another one                                                       */
L.CRACK = { life: 2, flat: 0.46, 3: [-24, 98, 205], 4: [8, 74, 168, 284], 5: [-14, 52, 118, 196, 274] };
L.crack = (x, y, r, n, open = 1, seed = 1) => { const flat = L.CRACK.flat, f = pick(1, seed) > 0.5 ? 1 : -1, spin = (pick(2, seed) - 0.5) * 30, m = Math.max(1, Math.ceil(open * 4)), w = clamp(r * 0.07, 1.4, 8) * (0.55 + 0.45 * open), arms = L.CRACK[n].map((a, i) => { const l = r * (i % 2 ? 0.66 : 1) * (0.82 + 0.3 * pick(i, seed + 3)), z = pick(i, seed + 5) > 0.5 ? 1 : -1, arm = [[0, 0]]; let X = 0, Y = 0;
    for (let j = 0; j < 4; j++) { const u = (a * f + spin + (j % 2 ? z : -z) * (11 + 15 * pick(i * 5 + j, seed + 7))) * D, s = l * [0.3, 0.2, 0.3, 0.24][j]; X += Math.cos(u) * s; Y += Math.sin(u) * s; arm.push([X, Y]); } return { a: a * f, arm }; }).sort((p, q) => p.a - q.a), out = [];
  arms.forEach(({ arm }) => { const side = s => { const o = []; for (let j = 0; j <= m; j++) { const p = arm[Math.max(0, j - 1)], q = arm[Math.min(4, j + 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, k = w * Math.pow(1 - j / m, 0.75) / 2 * s; o.push([x + arm[j][0] + (q[1] - p[1]) / h * k, y + (arm[j][1] - (q[0] - p[0]) / h * k) * flat]); } return o; }; out.push(...side(1), ...side(-1).reverse()); }); return [out]; };

/* THE CROWN: one strip of water paper with points, bent round, like any other crown, and gone before anybody can wear it. n points: 7 under a finger, 9 for whoever falls in. step: 0 it comes up, 1 it stands,
   2 it is too wide for itself and tears. w how wide it is at its widest; (0, 0) is the water in its middle.
   In four layers, so that somebody can stand in it: back, floor (missing in step 2), then he, then front and, clipped to the front, shade. Flat paper without grain, so it is as sharp at 40 px as at 600     */
L.CROWN = { life: 0.2, falling: 0.34, ages: [0, 0.26, 0.68], seed: { 7: 5, 9: 12 }, wide: [31, 41, 50], high: [21, 43, 27], foot: [8, 10, 11.5], lip: [1.06, 1.16, 1.2] };
L.crown = (w, step, n = 9) => { const C = L.CROWN, W = C.wide[step], H = C.high[step], B = C.foot[step], lip = C.lip[step], k = w / 120, r = i => pick(i - 1, C.seed[n] - 1), z = p => p.map(([x, y]) => [x * k, y * k]), nb = n >> 1;
  const wall = (a0, a1, m, tall, back) => { const p = []; for (let i = 0; i <= m * 2; i++) { const a = (lerp(a0, a1, i / (m * 2)) + (i % 2 ? (r(i + back * 40) - 0.5) * 9 : 0)) * D, up = i % 2 ? H * tall * (0.74 + 0.4 * r(i + 11 + back * 30)) : H * tall * [0.5, 0.36, 0.2][step] * (0.8 + 0.4 * r(i + 21)), o = i % 2 ? lip + 0.1 * (up / H) : 1.03; p.push([Math.cos(a) * W * o, Math.sin(a) * B * (i % 2 ? 0.7 : 0.9) - up]); } for (let i = 0; i <= 20; i++) { const a = lerp(a1, a0, i / 20) * D; p.push([Math.cos(a) * W * 0.94, Math.sin(a) * B]); } return z(p); };
  const floor = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; floor.push([Math.cos(a) * W * 0.96, Math.sin(a) * B * 1.02 - 1]); }
  return { back: [wall(186, 354, nb, 0.86, 1)], floor: step < 2 ? [z(floor)] : [], front: [wall(184, -4, n - nb, 1, 0)], shade: [z([[-70, -60], ...soften(soften([[-W * 0.62, -60], [-W * 0.57, -H * 0.62], [-W * 0.46, -H * 0.12], [-W * 0.22, B * 0.36], [W * 0.14, B * 0.7], [W * 0.6, B * 0.8], [W * 1.02, B * 0.66]])), [W * 1.02, 40], [-70, 40]])] }; };
// the same as four Path2D, kept: only step and n make another one, the size is a scale
const crowns = {}; L.crownPath = (step, n = 9) => { const id = step + '/' + n; if (!crowns[id]) { const q = L.crown(100, step, n); crowns[id] = {}; for (const a in q) crowns[id][a] = q[a].length ? L.path(q[a]) : null; } return crowns[id]; };

/* WHERE SOMETHING STANDS IN THE WATER: a bright line along the front of it. r half as wide as it is there. Lines behind whoever swims: L.tail, d which way he goes, s how large he is */
L.arc = (x, y, r, o = {}) => { const a = o.from === undefined ? 14 : o.from, b = o.to || 166, w = o.w || L.ringfat(r) * 1.25, p = []; for (let i = 0; i <= 16; i++) { const t = lerp(a, b, i / 16) * D; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r * (o.flat || 0.2)]); } return [L.strip(p, t => Math.max(0.35, w * spindle(t)))]; };
L.tail = (x, y, s, d, t = 0, o = {}) => { const out = [], w = o.w || clamp(s * 0.028, 1.2, 4); for (const [i, side] of [[0, -1], [0, 1], [1, -1], [1, 1], [2, 1]]) { const k = ((t * 0.9 + i * 0.36 + (side > 0 ? 0.14 : 0)) % 1.08) / 1.08, u = s * (0.42 + k * 0.62), l = s * 0.3 * (1 - 0.45 * k), v = side * s * (0.05 + k * 0.13); out.push(L.strip([[x - d * u, y + v], [x - d * (u + l * 0.5), y + v * 1.22], [x - d * (u + l), y + v * 1.6]], z => Math.max(0.3, w * (1 - 0.6 * k) * spindle(z)))); } return out; };
root.FXLINES = L;
})(typeof self !== 'undefined' ? self : globalThis);
