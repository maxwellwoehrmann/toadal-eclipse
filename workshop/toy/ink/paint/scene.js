/* THE POND IN PIECES, so that it can be laid out anew for every window. Everything here is painted by the functions of sky.js and pond.js or, where the picture of 840 pixels was too narrow, by the same hand with a longer arm.
   Units: pixels of the approved picture, y as in it (the foot of the far bank is 443). */
(function (root) {
  'use strict';
  const I = root.Ink, Pond = root.Pond, Wide = root.Wide = {}, X0 = -320, X1 = 1160;
  const S = (g, p, w, x) => I.stroke(g, p, { w, ...x });
  // what a function paints without the plain ground it lays down first
  const bare = (g, f) => { g.fillRect = () => {}; f(g); delete g.fillRect; };

  /* the Moon's light in the dusk, as in Pond.sky: every border is one long stroke of a wide brush that starts wet and runs dry. There one saw only a part of each ring, here one may see all of it: so a stroke comes out from under
     its own colour over half of its way, and there is no corner where it begins.  [band, how far outside, from, to, width, how it dries, bristles, seed] */
  Wide.rings = g => { const B = Lt.bands, R = Pond.bandR, D = (r, col, seed) => I.shape(g, Pond.round(0, 0, r, r * 0.008, seed), { col, seed, rough: 0.6 });
    const ring = (i, dr, a0, a1, w, d, st, sd) => S(g, Pond.arc(0, 0, R[i] + dr, a0, a1, 1.6, sd).map((p, j, z) => { const t = j / (z.length - 1); if (dr > 20) return [p[0], p[1], j < 3 ? 0.04 + j * 0.3 : 1]; const q = (1 - I.step(0, 0.62, t)) * (w * 0.56 + dr), l = Math.hypot(p[0], p[1]); return [p[0] - p[0] / l * q, p[1] - p[1] / l * q, 0.7 + 0.3 * I.step(0, 0.3, t)]; }), w, { col: B[i], seed: 30 + sd, dry: d, streak: st });
    D(R[3], B[3], 3); ring(3, 11, 1.7, 3.95, 34, [0, 1, 1.7], 1.5, 1); ring(3, 44, 2.7, 3.6, 12, [0.2, 1, 1], 1.1, 2);
    D(R[2], B[2], 4); ring(2, 12, 4.9, 2.4, 38, [0, 1, 1.9], 1.6, 3); ring(2, 42, 3.9, 3.1, 9, [0.2, 1, 1.2], 1, 13);
    D(R[1], B[1], 5); ring(1, 10, 1.3, 3.95, 30, [0, 1, 1.8], 1.4, 4); ring(1, 40, 3.95, 3.0, 8, [0.3, 1, 1], 1, 5);
    D(R[0], B[0], 6); ring(0, 8, 0.9, 4.4, 22, [0, 1, 1.9], 1.2, 6); ring(0, 30, 2.1, 3.5, 6, [0.2, 1, 1.2], 1, 7); };
  Wide.moon = g => Pond.disc(g, { at: [0, 0, 84] });
  // now and then, when nobody is looking: the crater that is his eye goes out for a moment
  Wide.blink = g => { Wide.moon(g); g.save(); g.scale(0.84, 0.84); g.rotate(-0.1); I.dot(g, 25, -43.4, 8.2, { col: Lt.sea, seed: 25 }); S(g, [[17.6, -45, 0.4], [24.6, -41.4, 1], [32.4, -44, 0.4]], 2.8, { col: Lt.mix(Lt.sead, Lt.ink, 0.28), seed: 9 }); g.restore(); };

  Wide.hills = g => { I.shape(g, [[X0, 456, 1], [X0, 372, 1], [-230, 358], [-130, 372], [-30, 390], [70, 396], [170, 386], [262, 366], [344, 378], [420, 392], [496, 380], [566, 358], [640, 352], [712, 366], [800, 386], [890, 380], [990, 360], [1090, 352], [X1, 362, 1], [X1, 456, 1]], { col: Lt.hill, seed: 3, rough: 4 });
    I.shape(g, [[X0, 456, 1], [X0, 392, 1], [-160, 398], [-40, 410], [90, 412], [220, 406], [300, 402], [372, 396], [450, 407], [530, 402], [610, 386], [690, 392], [770, 406], [880, 404], [980, 390], [1090, 384], [X1, 390, 1], [X1, 456, 1]], { col: Lt.hilld, seed: 9, rough: 4 }); };
  Wide.hedge = g => { const P = [[X0, 460, 1]]; for (let x = X0; x <= X1; x += 56) P.push([x, 415 + 6.5 * Math.sin(x / 131 + 1) + 4.5 * Math.sin(x / 57) + (I.hash(x, 3) - 0.5) * 5]); P.push([X1, 460, 1]); I.shape(g, P, { col: Lt.tree, rough: 4, seed: 11 });
    const lobes = []; for (let x = X0 + 30, i = 0; x < X1 - 20; x += 62 + I.hash(i, 8) * 90, i++) { const w = 20 + I.hash(i, 9) * 24; lobes.push([x, 424 - I.hash(i, 4) * 9, w, w * (0.26 + 0.14 * I.hash(i, 5))]); } Pond.crown(g, { seed: 11, leaf: 4.8, lit: 0.4, twigs: 0.25, lobes }); };
  // the grass of the bank, with its foot at 443
  Wide.bank = g => { const R = I.rng(41), P = [[X0, 456, 1]]; for (let x = X0; x <= X1; x += 88) P.push([x, 426 + 3.6 * Math.sin(x / 113) + (I.hash(x, 6) - 0.5) * 4]); P.push([X1, 456, 1]); I.shape(g, P, { col: Lt.bank, rough: 3, seed: 14 }); let x = X0 + 12; while (x < X1 - 20) { const n = 2 + Math.floor(R(4)), lean = R(-22, 22); for (let j = 0; j < n; j++) I.dab(g, x + j * 4 + R(-1, 1), 430 + R(3), 7 + R(8), -90 + lean + (j - n / 2) * 11, 2.8 + R(1.4), { col: Lt.bank, seed: x + j, from: 1, to: 0.05 }); x += 26 + R(70); } };

  // the trees. treeL stands at the left edge of a window, treeR at the right one: x = 0 and x = 840 are those edges
  const F = (g, o) => Pond.crown(g, o);
  Wide.treeL = g => F(g, { seed: 7, leaf: 6.2, lit: 0.8, limbs: [[[-14, 450, 36], [-8, 396, 28], [4, 344, 22], [18, 296, 15], [30, 250, 9], [44, 196, 3]], [[0, 358, 17], [26, 326, 12], [66, 304, 8], [112, 296, 5], [142, 300, 1]], [[14, 306, 13], [48, 276, 10], [92, 252, 7], [136, 236, 4], [160, 240, 1]], [[70, 262, 6], [104, 262, 5], [140, 266, 3.4], [172, 266, 1]], [[26, 262, 8], [58, 226, 6], [88, 200, 3], [102, 188, 1]], [[12, 290, 9], [4, 250, 7], [-6, 204, 3]], [[2, 330, 13], [-30, 296, 9], [-64, 268, 5], [-96, 256, 1]], [[-4, 366, 14], [-40, 338, 9], [-84, 320, 5], [-116, 316, 1]]],
    lobes: [[-20, 192, 42, 32], [22, 160, 40, 27], [52, 168, 30, 22], [84, 178, 35, 25], [4, 222, 42, 27], [56, 208, 36, 24], [104, 214, 30, 20], [138, 204, 25, 18], [30, 258, 36, 21], [78, 246, 27, 14], [120, 246, 26, 14], [164, 238, 22, 16], [80, 280, 29, 14], [134, 276, 25, 13], [180, 272, 17, 12], [50, 312, 33, 14], [-6, 306, 34, 26], [106, 312, 22, 9], [146, 306, 18, 9], [-62, 210, 34, 26], [-84, 250, 32, 20], [-50, 262, 36, 22], [-92, 312, 30, 13], [-44, 322, 28, 14]] });
  Wide.treeR = g => F(g, { seed: 29, leaf: 6.2, lit: 0.8, twigs: 0.8, limbs: [[[862, 450, 30], [856, 396, 22], [851, 344, 16], [849, 296, 11], [852, 250, 7], [858, 206, 3]], [[850, 304, 9], [838, 276, 7], [826, 250, 5], [816, 226, 3]], [[851, 336, 9], [830, 306, 7], [812, 284, 5], [796, 266, 2.4]], [[853, 372, 9], [832, 346, 7], [812, 328, 5], [790, 316, 2.4]], [[856, 398, 7], [842, 376, 5], [826, 364, 2.4]], [[852, 320, 9], [876, 290, 7], [900, 268, 3]], [[854, 360, 9], [884, 336, 6], [912, 326, 2]]],
    lobes: [[866, 188, 38, 28], [848, 210, 26, 18], [814, 216, 27, 17], [862, 244, 34, 22], [832, 246, 20, 11], [794, 260, 24, 14], [824, 284, 22, 11], [866, 290, 30, 22], [786, 312, 21, 11], [818, 328, 20, 10], [864, 338, 28, 16], [824, 364, 20, 9], [900, 230, 30, 20], [908, 272, 26, 16], [910, 326, 24, 12]] });
  Wide.popA = g => Pond.poplar(g, 704, 318, 27, 2, 21); Wide.popB = g => Pond.poplar(g, 731, 284, 33, -3, 23);

  /* ---------- water. pools: the rings round whoever sits in the middle, seen from there ; woodL, woodR: the wood upside down, deep at the edge of the window and coming apart towards the middle ; woodM what lies between them */
  Wide.pools = g => { const c = { x: 0, y: 0 }, was = Pond.stage; Pond.stage = [0, 0]; const f = I.shape; // the plain water, the wood and the road are left out: only the rings
    const [cx, cy] = [0, 0], W = Lt.water; Pond.pools.forEach(([rx, ry], i) => { f(g, Pond.round(cx, cy, rx, 5, 21 + i, ry / rx), { col: W[i + 1], seed: 21 + i, rough: 1 }); const sw = (a0, a1, dr, w, sd) => S(g, Pond.arc(cx, cy, rx + dr, a0, a1, 3, sd, ry / rx).map((p, j, z) => { const t = j / (z.length - 1), q = 1 - I.step(0, 0.3, t); return [p[0] - Math.cos(a0) * q * (dr + w), p[1] - Math.sin(a0) * q * w * 0.7, Math.max(0.02, (1 - t) * (0.72 + 0.28 * Math.abs(Math.cos(a0 + (a1 - a0) * t))))]; }), w, { col: W[i + 1], seed: 50 + sd }); sw(2.25, 4.1, 5, 13 - i * 2, i * 3 + 1); sw(0.75, -0.7, 5, 12 - i * 2, i * 3 + 2); }); Pond.stage = was; };
  Wide.woodL = g => { I.shape(g, [[-160, 441, 1], [420, 441, 1], [420, 451, 1], [360, 453], [260, 464], [150, 484], [60, 500], [-20, 508], [-160, 514, 1]], { seed: 8, rough: 2 }); for (const [x0, x1, y, w, sd] of [[-160, 250, 500, 17, 1], [-160, 130, 520, 11, 2], [80, 340, 480, 14, 4]]) S(g, [[x0, y, 1], [(x0 + x1) / 2, y + 1.5, 1], [x1, y - 1, 0.7]], w, { seed: 60 + sd, dry: [0, 1, 2.2], streak: 1.2 }); };
  Wide.woodR = g => { I.shape(g, [[420, 441, 1], [1000, 441, 1], [1000, 496, 1], [860, 488], [790, 482], [720, 466], [600, 458], [480, 452], [420, 452, 1]], { seed: 8, rough: 2 }); for (const [x0, x1, y, w, sd] of [[1000, 620, 482, 15, 5], [1000, 740, 501, 10, 6]]) S(g, [[x0, y, 1], [(x0 + x1) / 2, y + 1.5, 1], [x1, y - 1, 0.7]], w, { seed: 60 + sd, dry: [0, 1, 2.2], streak: 1.2 }); };
  Wide.woodM = g => I.shape(g, [[0, 441, 1], [700, 441, 1], [700, 451.4, 1], [560, 453], [420, 450.6], [280, 453], [140, 451], [0, 451.4, 1]], { seed: 18, rough: 1.4 });
  // her road, seen from right under her
  Wide.road = g => { const road = [[664, 459, 30, 4], [655, 469, 46, 4.6], [672, 480, 38, 4], [660, 491, 26, 5], [668, 502, 14, 3.6]]; for (const [i, [x, y, l, w]] of road.entries()) S(g, [[x - l * 1.55, y + 2.6, 0.2], [x - l * 0.2, y + 3.2, 1], [x + l * 1.6, y + 2.6, 0.2]], w * 1.5, { col: Lt.bands[1], seed: 80 + i }); for (const [i, [x, y, l, w]] of road.entries()) S(g, i % 2 ? [[x + l, y, 0.4], [x + l * 0.1, y - 0.6, 1], [x - l, y + 0.4, 0.15]] : [[x - l, y, 0.4], [x - l * 0.2, y + 0.6, 1], [x + l, y, 0.15]], w, { col: Lt.path, seed: 90 + i }); };
  // his leaf, and what he does to the light on it. The anchor is where he sits
  Wide.leaf = g => { I.light = [0.5, -0.866]; const leaf = Pond.pad(g, 2, 12, 236, Pond.leaf0); Pond.shade(g, -4, 3, 194, { h: 0.17, dry: 1, col: Pond.leafshade(), leaf }); };
  // a ring that somebody has made by touching the water ; r 1 .. 3 how old it is
  Wide.drop = (g, r) => Pond.rings(g, 0, 0, [16, 34, 56][r], { seed: 30 + r, n: r ? 2 : 1, a: 0.4 + r, span: [5.4, 4.4, 3][r], gap: -0.34, w: [3, 2.6, 2][r] });

  /* ---------- reeds, the darkest thing there is. Left and right for themselves: x = 0 and x = 840 are the edges of the window, y = 800 the lower one */
  const parts = side => g => { const f = S, only = side; const cut = I.stroke; g.save(); g.beginPath(); if (only < 0) g.rect(-60, 380, 260, 480); else g.rect(640, 380, 300, 480); g.clip(); Pond.reeds(g); g.restore(); };
  Wide.reedsL = parts(-1); Wide.reedsR = parts(1);
})(typeof window === 'undefined' ? globalThis : window);
