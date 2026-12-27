/* ACTS1-LARGE: the large part of it, only fetched when somebody does it.
     acts1.leaf             what the cane toads play on: a leaf from above, in eight parts, and one of them is the gap (it points down and a little to the right). 100 is its radius. Two of it, for either side of you
     acts1.frost.tl .tr .br .bl   one cluster for each corner of a pane, named after it. (0, 0) is the corner, and 100 is as far as it comes in
     acts1.tuft.down .up .right .left   what grows in from an edge, and which way. Two of each. (0, 0) is on the edge
     acts1.carp.body .tail .fin   he is very old. Three pieces on two pins, and what is in him has been cut out. 100 is a tenth of his length; his nose is on the left                       */
(function (root) {
'use strict';
require('./icons-0.js'); if (!root.ACTS1) require('./acts1.js');
const K = root.PAPERKIT, KIT = root.KIT, { ell, band, cutout, hash } = K, D = Math.PI / 180, chalk = { tex: 'chalk', tk: 0.5 };
const at = (a, r) => [Math.cos(a * D) * r, Math.sin(a * D) * r];

/* THE LEAF. GAP is 0.98 in acts-b.js: which way the gap points */
const GAP = 0.98 / D, GREEN = '#4c8d63', RIB = '#a9cfae';
KIT.thing('acts1.leaf', { box: [-104, -104, 104, 104], seed: 31, frames: [{ m: 1 }, { m: -1 }] }, (h, o) => { // right, left: which side of you it is held on. The gap is on the other way round over there, but the lamp is where it was
  const m = o.m || 1, at = (a, r) => [Math.cos(a * D) * r * m, Math.sin(a * D) * r], from = GAP + 22.5 + 1.6, to = GAP + 337.5 - 1.6, rim = []; for (let i = 0; i <= 26; i++) { const a = from + (to - from) * i / 26, dent = [5, 12, 19].includes(i) ? 3 : 0; rim.push(at(a, 100 - dent + 1.6 * Math.sin(i * 2.3))); }
  const all = [[...at(GAP, 7), 1], ...rim.map((p, i) => (i % 26 ? p : [...p, 1]))];
  h.piece(all, '#a3cdab', { v: 0.05, lift: 6, edge: 1.2, ...chalk }); // the cut rim of it, which is what lies uppermost where it curls
  const l = h.piece([[...at(GAP, 14), 1], ...rim.map(([x, y], i) => (i % 26 ? [x * 0.955, y * 0.955] : [x * 0.94, y * 0.94, 1]))], GREEN, { v: 0.12, lift: 0, edge: 0 });
  h.on(l, () => { // two planes, and every other part of it a shade darker, so that one can count them
    h.flat([[-120, -34], [-62, -18], [-20, 12], [6, 46], [18, 120], [-120, 120]], GREEN, { v: -0.3 });
    for (let i = 1; i < 8; i += 2) { const a = GAP + (i - 0.5) * 45; h.flat([[0, 0, 1], [...at(a, 130), 1], [...at(a + 22, 150), 1], [...at(a + 45, 130), 1]], i > 1 && i < 5 ? '#386f51' : '#447f59', { v: 0, tk: 0.7 }); }
    for (let i = 1; i <= 8; i++) { const a = GAP + (i - 0.5) * 45; if (i === 1 || i === 8) continue; h.piece(band([at(a, 5), at(a + (i % 2 ? 1 : -1), 50), at(a, 92)], [4.4, 3, 1.2], { ends: [0, 0.4] }), RIB, { v: 0.05, lift: 0.8, edge: 0.5, cut: 0.4 }); }
    for (let i = 1; i < 8; i++) { const a = GAP + i * 45, b = i % 2 ? 1.4 : -1.4; h.slit([at(a, 34), at(a + b, 58), at(a, 82)], 1.6, { col: '#2f6147' }); } });
  h.piece(ell(0, 0, 8.6, 8.2, 0, 11), RIB, { v: 0.1, lift: 1.4, edge: 0.7 }); });

/* THE FROST. Ferns: a stem, and barbs that have been snipped out of one strip of paper on either side of it, each shorter than the one before */
const ICE = '#e6f0ee', DEEP = '#a9c9cf';
const fern = (h, x, y, a, len, bend, wide, seed, o = {}) => {
  const n = Math.max(4, Math.round(len / (o.step || 10))), L = [], R = [], spine = [], c = i => { const t = i / n; return a + bend * (t - 0.5); }; let px = x, py = y; for (let i = 0; i <= n; i++) { spine.push([px, py]); const d = c(i); px += Math.cos(d * D) * len / n; py += Math.sin(d * D) * len / n; }
  for (let i = 0; i < n; i++) { const d = c(i), t = i / n, k = Math.sin(Math.PI * (0.16 + 0.84 * (1 - t))) * wide, [sx, sy] = spine[i], [tx, ty] = spine[i + 1], w0 = 1.9 * (1 - 0.7 * t) * (o.fat || 1);
    for (const [s, side] of [[-1, L], [1, R]]) { const m = k * (0.8 + 0.42 * hash(i * 2 + (s > 0 ? 1 : 0), seed)), b = d + s * (52 - 10 * t), nx = Math.cos((d + s * 90) * D), ny = Math.sin((d + s * 90) * D), q = (r, off) => [sx + Math.cos(b * D) * r + Math.cos(d * D) * off, sy + Math.sin(b * D) * r + Math.sin(d * D) * off];
      side.push([sx + nx * w0, sy + ny * w0, 1], [...q(m * 0.55, -1.2), 1], [...q(m, 0), 1], [...q(m * 0.5, (len / n) * 0.5), 1], [tx + nx * w0 * 0.9 - Math.cos(d * D) * (len / n) * 0.36, ty + ny * w0 * 0.9 - Math.sin(d * D) * (len / n) * 0.36, 1]); } }
  const tip = spine[n]; return h.piece([...L, [tip[0], tip[1], 1], ...R.reverse()], o.col || ICE, { v: o.v === undefined ? 0.1 : o.v, lift: o.lift || 2, edge: 0.8, cut: 0.3, ...chalk }); };
const CORNER = { tl: [45, [1, 1]], tr: [135, [-1, 1]], br: [225, [-1, -1]], bl: [315, [1, -1]] };
for (const name in CORNER) KIT.thing('acts1.frost.' + name, { seed: 17 }, h => {
  const [a, [sx, sy]] = CORNER[name], s = 40 + a, r = i => hash(i, s), X = x => x * sx, side = a % 180 === 45 ? 1 : -1; // each corner is cut for itself
  // torn paper in the corner, two sheets of it, and what grows out of it
  const sheetOf = (z, k) => [[X(-6), sy * -6, 1], [X(z * (0.98 + 0.1 * r(k))), sy * -6, 1], [X(z * 0.72), sy * z * 0.13], [X(z * (0.5 + 0.1 * r(k + 1))), sy * z * 0.24], [X(z * 0.36), sy * z * (0.36 + 0.06 * r(k + 2))], [X(z * 0.2), sy * z * (0.56 + 0.08 * r(k + 3))], [X(z * 0.1), sy * z * 0.74], [X(-6), sy * z * (0.94 + 0.12 * r(k + 4)), 1]];
  h.piece(sheetOf(74, 1), DEEP, { v: 0, lift: 2.4, edge: 0.9, torn: 0.5, ...chalk });
  fern(h, X(16), sy * 2, a - side * 33, 82 + 14 * r(7), side * -16, 22, s + 1); fern(h, X(2), sy * 16, a + side * 33, 78 + 16 * r(8), side * 15, 21, s + 2); fern(h, X(4), sy * 4, a + 4 * (r(9) - 0.5), 126 + 12 * r(10), (r(11) - 0.5) * 44, 34, s + 3, { fat: 1.3, lift: 3 });
  h.piece(sheetOf(40, 5), ICE, { v: 0.05, lift: 2.6, edge: 0.9, torn: 0.5, ...chalk }); });
const EDGE = { down: 90, up: 270, right: 0, left: 180 };
for (const way in EDGE) KIT.thing('acts1.tuft.' + way, { seed: 19, frames: [{ n: 0 }, { n: 1 }] }, (h, o) => {
  const a = EDGE[way], n = o.n || 0, s = 70 + a + n * 13, r = i => hash(i, s), T = (u, v) => { const c = Math.cos(a * D), q = Math.sin(a * D); return [u * c - v * q, u * q + v * c]; }; // u: into the picture, v: along the edge
  const f = (v, d, l, w, i) => { const [x, y] = T(-2, v); fern(h, x, y, a + d, l, (r(i) - 0.5) * 50, w, s + i, { step: 8 }); };
  if (n) { f(-13, -26, 30 + 6 * r(1), 10, 1); f(9, 16, 46 + 8 * r(2), 14, 2); } else { f(12, 28, 27 + 6 * r(1), 9, 1); f(-14, -30, 24 + 6 * r(3), 9, 3); f(-1, -5, 47 + 8 * r(2), 15, 2); }
  h.piece([[-4, -30 - 6 * r(4), 1], [5, -17], [8 + 4 * r(5), -4], [6, 14], [-4, 27 + 8 * r(6), 1]].map(p => [...T(p[0], p[1]), ...(p[2] ? [1] : [])]), ICE, { v: 0.05, lift: 2, edge: 0.8, torn: 0.5, ...chalk }); });

/* THE CARP. Ten units of 100 from his nose to the end of his tail. He is a sheet of pale blue, and whatever one would see inside him has been cut away */
const SKIN = '#5fa3b3', BONE = '#0e2f3b', OVER = '#8cc0c8';
const rib = (h, x, y, l, up, w = 7) => h.flat(K.raw ? K.raw([]) : band([[x, y], [x + l * 0.28, y + up * l * 0.62], [x + l * 0.62, y + up * l]], [w, w * 0.9, w * 0.3], { ends: [0.4, 0] }), BONE, { tk: 0, cut: 0.4 });
KIT.thing('acts1.carp.body', { foot: [0, 0], seed: 41, points: { tail: [620, -8] } }, h => {
  h.piece([[330, -120, 1], [372, -192], [424, -198], [520, -160], [600, -138, 1], [560, -96], [340, -96]], '#467f92', { v: -0.05, lift: 7, edge: 2 }); // the fin on his back
  h.piece([[414, 104, 1], [436, 176], [500, 168], [540, 96, 1]], '#467f92', { v: -0.2, lift: 6, edge: 2 });
  const b = h.piece([[0, 10], [40, -28], [130, -80], [250, -118], [340, -130], [440, -122], [560, -96], [640, -74], [668, -40], [672, 4], [664, 46], [620, 76], [520, 102], [420, 116], [300, 122], [170, 100], [60, 60], [8, 36]], SKIN, { v: 0.05, lift: 10, edge: 2.4 });
  h.on(b, () => { h.flat([[-20, 40], [120, 52], [280, 62], [460, 58], [700, 26], [700, 200], [-20, 200]], SKIN, { v: -0.3 }); h.flat([[150, -140], [200, -70], [360, -84], [520, -78], [700, -52], [700, -200], [150, -200]], SKIN, { v: 0.3 });
    h.flat(band([[206, -8], [400, -14], [672, -6]], [9, 11, 9]), BONE, { tk: 0, cut: 0.4 }); // the one long cut, and then the ribs
    for (let i = 0; i < 8; i++) { const x = 262 + i * 50, l = 88 * Math.sin(Math.PI * Math.min(0.94, 0.34 + i * 0.075)) + 8; rib(h, x, -18, l, -1, 11); rib(h, x + 6, 4, l * 0.94, 1, 11); } });
  h.piece([[156, -74], [196, -40], [206, 6], [190, 56], [152, 92, 1], [120, 70], [100, 6], [116, -52]], OVER, { v: 0.05, lift: 4, edge: 1.6 }); // the lid of his gills
  h.piece([[210, 70, 1], [262, 86], [300, 132], [262, 136], [214, 106]], '#467f92', { v: 0.1, lift: 4, edge: 1.6 });
  h.flat(ell(82, -22, 15, 15, 0, 14), '#eef4ee', { tk: 0, cut: 0.3 }); h.flat(ell(80, -18, 8, 8.4, 0, 12), '#0c181b', { tk: 0, cut: 0 }); h.piece([[62, -26, 1], [74, -41], [92, -40], [102, -24, 1]], OVER, { v: 0.15, lift: 1.4, edge: 1 });
  h.slit([[4, 24], [26, 27], [50, 22]], 6); for (const [x, y, l] of [[16, 34, 44], [40, 46, 40]]) h.piece(band([[x, y], [x + 8, y + l * 0.6], [x + 4, y + l]], [7, 5, 2.4], { ends: [0.4, 0.4] }), OVER, { v: 0, lift: 2, edge: 0.8 }); });
KIT.thing('acts1.carp.tail', { foot: [0, 0], seed: 43, points: { fin: [196, -2] } }, h => { // (0, 0) is the pin
  h.piece([[120, 44, 1], [132, 118], [70, 126], [48, 66, 1]], '#467f92', { v: -0.2, lift: 5, edge: 1.8 });
  const b = h.piece([[-6, -64], [40, -62], [120, -48], [206, -32], [222, 0], [206, 30], [124, 46], [40, 62], [-4, 64], [-40, 34], [-46, -30]], SKIN, { v: 0.05, lift: 8, edge: 2.2 });
  h.on(b, () => { h.flat([[-60, 18], [60, 20], [240, 6], [240, 90], [-60, 90]], SKIN, { v: -0.3 }); h.flat(band([[-60, 0], [80, -2], [204, 0]], [9, 9, 5]), BONE, { tk: 0, cut: 0.4 }); for (const [x, l] of [[14, 44], [64, 34], [112, 24]]) { rib(h, x, -8, l, -1, 9); rib(h, x + 4, 6, l, 1, 9); } }); });
KIT.thing('acts1.carp.fin', { foot: [0, 0], seed: 47 }, h => {
  const f = h.piece([[-26, -26], [20, -46], [72, -104], [156, -160, 1], [150, -90], [116, -12], [122, 40], [152, 148, 1], [70, 96], [20, 40], [-26, 26], [-36, 0]], '#467f92', { v: 0.1, lift: 7, edge: 2 });
  h.on(f, () => { h.flat([[-40, 10], [40, 14], [130, 4], [170, 170], [-40, 170]], '#467f92', { v: -0.3 }); for (const l of [[[34, -40], [80, -80], [128, -124]], [[44, -18], [84, -40], [120, -64]], [[44, 20], [82, 48], [118, 84]]]) h.slit(l, 8, { col: BONE }); }); });
})(typeof self !== 'undefined' ? self : globalThis);
