/* TREES. Each one is somebody, and each one is cut in its own way: a willow whose strips have been drawn over the scissors, two poplars in long flames, a Scots pine in short straight snips,
   an old oak in a few big bites with holes in it, an alder at the edge that was torn and not cut, a low wild bush.
   Low things: tufts. They are far away, so they lie almost flat on each other: hair-thin shadows. The Moon finds each of them in another place. T is the paper in use (pond.js) */
(function (root) {
'use strict';
const K = root.PAPERKIT, { rng, band, n1, hash, D, lerp, clamp } = K, { arm, raw, sheet } = root.LIMBS, Q = { tex: 'sponge', tk: 0.8 }, TREES = {};
/* the edge of foliage: bites of different size, round outside, sharp inside. size: how long a bite is, deep: how far it stands out, from the outline inwards */
function leafy(pts, size, deep, seed, o = {}) {
  const line = K.curve(pts, true, 1), n = line.length, r = rng(seed), out = [], sg = K.area(line) > 0 ? 1 : -1, len = []; let sum = 0; for (let i = 0; i < n; i++) { const a = line[i], b = line[(i + 1) % n]; len.push(sum); sum += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const at = d => { d = ((d % sum) + sum) % sum; let i = 0, j = n - 1; while (i < j) { const m = (i + j + 1) >> 1; if (len[m] <= d) i = m; else j = m - 1; } const a = line[Math.max(0, i - 2)], b = line[(i + 3) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [line[i][0], line[i][1], (b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg]; };
  const cuts = []; let d = 0; while (d < sum - size * 0.6) { cuts.push(d); d += size * (0.55 + 1.1 * r() * r() + 0.3 * r()); } const m = cuts.length;
  for (let i = 0; i < m; i++) { const a = cuts[i], b = i === m - 1 ? sum : cuts[i + 1], l = b - a, h = deep * (0.5 + 0.7 * r()) * Math.min(1.3, l / size), lean = 0.36 + 0.28 * r(), p = at(a), t = at(a + l * lean), u = at(a + l * 0.82), s = o.smooth ? 0 : 1, k = o.smooth ? 0.3 : -0.32;
    out.push(s ? [p[0] + p[2] * deep * k, p[1] + p[3] * deep * k, 1] : [p[0] + p[2] * deep * k, p[1] + p[3] * deep * k]); out.push([at(a + l * 0.14)[0] + p[2] * h * 0.55, at(a + l * 0.14)[1] + p[3] * h * 0.55], [t[0] + t[2] * h, t[1] + t[3] * h], [u[0] + u[2] * h * 0.72, u[1] + u[3] * h * 0.72]); }
  return out; }
// needles: short straight snips, in and out, all sharp. They stand up on top and lie flat below. size: from tip to tip, deep: how long
function needles(pts, size, deep, seed) { const l = K.walk(K.curve(pts, true, 1), 1, true), n = l.length, r = rng(seed), out = [], sg = K.area(l) > 0 ? 1 : -1; let i = 0;
  while (i < n) { const st = size * (0.55 + 0.9 * r()), a = l[(i + n - 3) % n], b = l[(i + 3) % n], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / h * sg, ny = -(b[0] - a[0]) / h * sg, up = clamp(0.45 - ny * 0.75, 0.12, 1.1), d = deep * up * (0.6 + 0.8 * r()), p = l[i], q = l[Math.min(n - 1, Math.round(i + st * 0.5))];
    out.push([p[0] - nx * 0.4, p[1] - ny * 0.4, 1], [q[0] + nx * d * 0.7 + (r() - 0.5) * size * 0.3, q[1] + ny * d * 0.7 - d * 0.5, 1]); i += Math.max(2, Math.round(st)); } return out; }
// flames: long cuts that all run upwards, each a little hollow, as in a poplar. size: how long
function flames(pts, size, deep, seed) { const l = K.walk(K.curve(pts, true, 1), 1, true), n = l.length, r = rng(seed), out = [], sg = K.area(l) > 0 ? 1 : -1, N = i => { const a = l[(i + n - 3) % n], b = l[(i + 3) % n], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / h * sg, -(b[0] - a[0]) / h * sg]; }; let i = 0;
  while (i < n) { const st = Math.max(6, size * (0.5 + 0.9 * r())), e = Math.min(n - 1, Math.round(i + st)), [nx] = N(Math.min(n - 1, Math.round(i + st / 2))), side = Math.abs(nx) > 0.45; if (!side) { out.push(l[i]); i += 4; continue; }
    const goingUp = l[e][1] < l[i][1], lo = goingUp ? i : e, hi = goingUp ? e : i, [ax, ay] = N(hi), tip = [l[hi][0] + ax * deep * (0.7 + 0.6 * r()), l[hi][1] + ay * deep - 1.6, 1], mid = l[Math.round((lo + hi) / 2)], [mx, my] = N(Math.round((lo + hi) / 2)), m = [mid[0] + mx * deep * 0.55, mid[1] + my * deep * 0.55], root = [l[lo][0] - N(lo)[0] * 0.5, l[lo][1], 1];
    goingUp ? out.push(root, m, tip) : out.push(tip, m, root); i = e + 1; } return out; }
Object.assign(TREES, { needles, flames });
TREES.leafy = leafy;
const crown = (h, pts, col, size, deep, seed, o = {}) => h.piece(leafy(pts, size, deep, seed, o), col, { ...Q, lift: 1.4, edge: 0.7, ek: 0.18, cut: 0, seed, ...o.q });
const wood = (h, T, line, w, o = {}) => h.piece(arm(line, w, { ends: [0, 0] }), o.col || T.dark, { ...Q, lift: 1, edge: 0.6, ek: 0.16, ...o });

/* ---------- the willow on the left: ribbons. Every one rises from the head of the trunk, bends over and falls, as paper does that has been drawn over the scissors. Three rounds, the lit ones on the Moon's side ---------- */
// in which order the ribbons of a round were laid down: from the outside inwards, but not strictly. (Drawn by lot once; written down here, because every browser shuffles in its own way)
const LAID = { 19: [53, [18, 0, 1, 16, 2, 3, 15, 17, 4, 14, 13, 11, 5, 12, 8, 9, 7, 6, 10]], 15: [39, [1, 0, 12, 10, 4, 3, 2, 13, 14, 6, 8, 5, 9, 11, 7]], 12: [28, [0, 11, 1, 10, 2, 8, 3, 9, 5, 4, 7, 6]], 7: [11, [6, 0, 1, 5, 4, 2, 3]] };
TREES.willow = (h, T) => { const r = rng(29), X = 50, Y = 238;
  h.piece([[38, 470, 1], [46, 424], [47, 372], [42, 332], [32, 296], [42, 262], [62, 262], [66, 298], [61, 340], [62, 380], [69, 426], [84, 470, 1]], T.dark, { ...Q, lift: 1, edge: 0.6, ek: 0.16 });
  const ribbon = (R, top, end, w, col, z) => { const a = Math.abs(R), sway = (r() - 0.42) * 15, k = 0.92 + 0.16 * r(), p = [[X + R * 0.05, Y], [X + R * 0.36, top + 9 * k], [X + R * 0.72, top + 4 + a * 0.12], [X + R * 0.97, top + 30 + a * 0.26], [X + R * 1.05 + sway * 0.2, lerp(top + 30, end, 0.5)], [X + R * 1.04 + sway * 0.75, lerp(top + 30, end, 0.8)], [X + R * 1.0 + sway * 1.3, end]];
    h.piece(raw(band(p, [w * 0.4, w * 0.8, w * 1.05, w, w * 0.86, w * 0.6, w * 0.16], { ends: [0, 1] }), { cut: 0.3, turn: 13, soft: 0.45 }), col, { ...Q, tk: 0.6, lift: [0.3, X, Y, 1.4 + z, X + R, end], steps: 1, sa: 0.42, edge: 0.6, ek: 0.2 }); };
  // what hangs straight down in the middle, in front of the trunk. Its upper end is covered by the ribbons that come after it
  const fall = (x, top, end, w, col, z, e = 0) => { const sway = (r() - 0.5) * 12, p = [[x, top], [x + sway * 0.1, lerp(top, end, 0.3)], [x + sway * 0.7, lerp(top, end, 0.62)], [x + sway * 0.3, lerp(top, end, 0.85)], [x + sway * 1.3, end]]; h.piece(raw(band(p, [w * 0.9, w, w * 0.9, w * 0.62, w * 0.16], { ends: [e, 1] }), { cut: 0.3, turn: 13, soft: 0.45 }), col, { ...Q, tk: 0.6, lift: [0.3, x, top, 1.4 + z, x, end], steps: 1, sa: 0.42, edge: 0.6, ek: 0.2 }); };
  // [how far left, how far right, how many, height of the crown, shortest, longest, width, tone by place, height above the page, what falls in the middle: x, end]
  const round = (a, b, n, top, L, w, col, z, mid) => { for (const [x, end, t] of mid) fall(X + x, top + 12, end, w, col(t), z); for (let i = 0; i < LAID[n][0]; i++) r(); for (const i of LAID[n][1]) { const t = i / (n - 1), R = lerp(a, b, t) + (r() - 0.5) * 6; if (Math.abs(R) < 26) continue; ribbon(R, top + (r() - 0.5) * 7, lerp(L[0], L[1], Math.pow(r(), 0.8)), w * (0.8 + 0.4 * r()), col(t), z); } };
  round(-104, 106, 19, 203, [348, 397], 11.5, t => t > 0.84 ? T.willow[1] : T.willow[0], 0, [[-24, 382, 0.3], [18, 372, 0.6], [-5, 350, 0.4]]);
  round(-94, 92, 15, 195, [300, 356], 12, t => t > 0.7 ? T.willow[2] : T.willow[1], 0.5, [[-16, 338, 0.4], [9, 362, 0.5], [27, 326, 0.72]]);
  round(-78, 80, 12, 189, [252, 316], 12, t => t > 0.62 ? T.willow[3] : t > 0.3 ? T.willow[2] : T.willow[1], 0.9, [[-22, 306, 0.2], [1, 324, 0.4], [18, 284, 0.5]]);
  round(-46, 52, 7, 186, [226, 276], 11, t => t > 0.4 ? T.willow[3] : T.willow[2], 1.2, [[-9, 262, 0.3], [11, 278, 0.5]]);
  for (const [x, y, end, t] of [[-10, 203, 262, 2], [13, 201, 250, 3], [2, 199, 274, 2]]) fall(X + x, y, end, 10.5, T.willow[t], 1.4, 1); };

const cut = (h, pts, col, q = {}) => h.piece(pts, col, { ...Q, lift: 1.4, edge: 0.7, ek: 0.18, cut: 0, ...q });

/* ---------- two poplars, in long flames. The tall one leans away ---------- */
TREES.poplars = (h, T) => {
  wood(h, T, [[279, 410], [279, 396]], [4, 3.4]); const b = cut(h, flames([[283, 326], [289, 342], [292, 360], [291, 380], [286, 396], [277, 401], [269, 394], [266, 374], [270, 350], [277, 334]], 17, 2.4, 21), T.wood);
  h.on(b, () => { for (const q of [[[284, 334], [288, 352], [286, 368], [282, 352]], [[282, 356], [288, 372], [286, 392], [280, 376]]]) h.flat(q, T.woodlit, Q); });
  wood(h, T, [[250, 412], [251, 394]], [5, 4]); const a = cut(h, flames([[257, 290], [263, 310], [268, 336], [268, 366], [262, 388], [252, 398], [241, 392], [235, 372], [237, 344], [246, 312]], 22, 3, 12), T.wood);
  h.on(a, () => { h.flat([[257, 280], [257, 318], [261, 346], [257, 372], [262, 392], [290, 398], [290, 280]], T.woodlit, Q); for (const q of [[[262, 316], [258, 336], [262, 356]], [[263, 350], [260, 368], [264, 384]]]) h.slit(q, 1.8, { col: T.wood, w: t => Math.pow(1 - t, 0.6) }); }); };

/* ---------- a Scots pine: a long bare leg with a bend in it, and three trays of needles. The uppermost tray is the only one she reaches ---------- */
TREES.pine = (h, T, x, y, k = 1) => { const q = h.at(x, y, k), t = (pts, seed, col) => cut(q, needles(pts, 5.4, 5, seed), col || T.wood);
  wood(q, T, [[6, -62], [22, -74], [36, -78]], [3.6, 2.6, 1.6]); wood(q, T, [[2, -76], [-16, -88], [-28, -90]], [3.4, 2.4, 1.4]); wood(q, T, [[0, 6], [2, -20], [7, -44], [4, -70], [0, -96]], [8, 6.4, 5.2, 4.4, 3]);
  wood(q, T, [[5, -52], [-6, -57]], [2.2, 0.8]); // a dead twig
  t([[14, -76], [24, -84], [40, -87], [55, -82], [60, -75], [46, -71], [28, -70]], 31); t([[-44, -88], [-34, -97], [-18, -99], [-4, -95], [2, -88], [-12, -83], [-32, -82]], 32); t([[-24, -106], [-10, -117], [10, -121], [30, -115], [40, -106], [26, -100], [0, -98]], 33); };

/* ---------- the old oak: broad as a table and flat on top. A few big bites, three clumps, and nothing on them: it stands against the light ---------- */
TREES.oak = (h, T, x, y, k = 1) => { const q = h.at(x, y, k), clump = (pts, seed, col, o) => cut(q, leafy(pts, 25, 5.4, seed), col || T.wood, o);
  wood(q, T, [[7, -26], [20, -42], [42, -54]], [8, 5.4, 3]); wood(q, T, [[-6, -24], [-22, -38], [-48, -46]], [8, 5.4, 3]); q.piece([[-15, 8, 1], [-10, -8], [-9, -30], [-5, -62], [8, -62], [10, -32], [12, -10], [19, 8, 1]], T.dark, { ...Q, lift: 0.9, edge: 0.6, ek: 0.16 });
  clump([[-86, -48], [-80, -62], [-62, -70], [-42, -68], [-27, -58], [-25, -46], [-42, -38], [-66, -38]], 51); clump([[27, -47], [35, -62], [54, -70], [74, -66], [86, -54], [79, -42], [58, -37], [38, -39]], 57); clump([[-58, -76], [-51, -92], [-31, -103], [-5, -107], [22, -105], [45, -97], [57, -83], [47, -68], [22, -59], [-10, -58], [-40, -63]], 58); };

/* ---------- an alder at the edge of the picture: only its near half is in it, and it climbs out of it to the upper right in untidy steps. This one was torn: its edge follows the fibres ---------- */
TREES.alder = (h, T, x, y, k = 1) => { const q = h.at(x, y, k); wood(q, T, [[0, 8], [-1, -40], [3, -90]], [8, 6, 4]); wood(q, T, [[-1, -40], [-20, -62], [-28, -74]], [4, 3, 2]);
  const t = { torn: 1.5, cut: undefined, lift: 1.4, edge: 0.7, ek: 0.18 }, c = q.piece([[-22, -44], [-42, -54], [-50, -68], [-38, -78, 1], [-53, -88], [-47, -104], [-30, -108, 1], [-40, -122], [-28, -136], [-12, -138, 1], [-18, -150], [-4, -162], [8, -164, 1], [6, -176], [22, -190], [46, -198], [70, -190], [70, -40], [20, -36]], T.wood, { ...Q, ...t });
  q.on(c, () => { q.slit([[-6, -50], [2, -90], [8, -126]], 2, { col: T.dark }); q.slit([[-26, -70], [-14, -80], [0, -84]], 1.6, { col: T.dark }); }); };

/* ---------- a low wild bush on the far shore. On the left it runs down into the grass ---------- */
TREES.hedge = (h, T) => { const r = rng(83), top = [], Y = x => 385 - 7 * Math.sin((x - 530) / 26) + Math.max(0, 551 - x) * 0.8; let x = 536; while (x < 604) { const w = 3.4 + 4.4 * r(), y = Y(x) - 5 * r() - (r() > 0.72 ? 6 : 0) + Math.max(0, x - 590) * 0.7; top.push([x, Y(x) + 3 + Math.max(0, x - 590) * 0.7, 1], [x + w * 0.4, y, 1]); x += w; }
  h.piece([[531, 410, 1], [532.4, 403, 1], ...top, [608, 398, 1], [609, 410, 1]], T.wood, { ...Q, cut: 0, lift: 1, edge: 0.7, ek: 0.18, amp: 0 }); };

/* ---------- what grows on the bank: four things, no two the same ---------- */
TREES.tufts = (h, T) => { const b = (x, y, l, a, w, bend = 0) => h.at(x, y, 1, a).piece([[-w / 2, 1, 1], [-w * 0.42 + bend * 0.3, -l * 0.5], [bend, -l, 1], [w * 0.5 + bend * 0.45, -l * 0.46], [w / 2, 1, 1]], T.grass, { lift: 0.8, edge: 0.3, cut: 0, tk: 0 });
  for (const [x, l, a, w, d] of [[121, 9, -34, 3, -2], [124, 15, -12, 3.4, -3], [128, 19, 3, 3.6, 2], [131, 12, 20, 3, 4], [134, 7, 42, 2.8, 2]]) b(x, 402, l, a, w, d); // a sedge
  for (const [x, l, a, w, d] of [[455, 8, -20, 4, -3], [459, 6, 16, 4, 3]]) b(x, 405, l, a, w, d); // hardly anything
  { const q = h.at(543, 402, 1), g = T.grass; q.slit([[0, 1], [1, -10], [-1, -21]], 1.8, { col: g, w: () => 1 }); q.slit([[0.6, -8], [5, -13], [7, -19]], 1.4, { col: g, w: () => 1 }); for (const [x, y, r] of [[-1, -23, 3], [7.4, -20.6, 2.3]]) q.piece(leafy(K.ell(x, y, r, r * 0.9), 2.2, 1.1, x + 60), g, { lift: 0.6, edge: 0.3, cut: 0, tk: 0 }); } // a thistle
  for (const [x, l, a, w, d] of [[806, 10, -40, 3, -4], [809, 16, -18, 3.2, -6], [812, 13, 2, 3, 3], [816, 18, 14, 3.2, 7], [819, 9, 38, 3, 3], [822, 6, 60, 2.6, 0]]) b(x, 402, l, a, w, d); };
root.TREES = TREES;
})(typeof self !== 'undefined' ? self : globalThis);
