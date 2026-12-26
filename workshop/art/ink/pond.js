/* THE POND. 840 x 800; foot of the far bank at 440, the Moon at (664, 176), 84 wide each way. One idea: whatever touches this place makes rings.
   The Moon's light goes out into the dusk in rings, and so does the water round everybody who sits in it. Every layer is its own function. */
(function (root) {
  'use strict';
  const I = root.Ink, Pond = root.Pond, arc = Pond.arc, round = Pond.round;
  const S = (g, p, w, x) => I.stroke(g, p, { w, ...x });

  // the first stars, on the side where the night comes from. A sun has none beside it
  Pond.stars = function (g) { if (Lt.star) for (const [x, y, r] of [[13, 24, 1.3], [150, 14, 1], [316, 24, 1.7], [336, 96, 1.1], [14, 118, 1.2], [176, 124, 1.8], [216, 150, 1.1], [60, 140, 1], [286, 140, 1.2], [232, 112, 0.9], [132, 156, 0.9], [338, 52, 0.9]]) I.dot(g, x, y, r, { col: Lt.star, seed: x }); };

  // ---------- what stands behind the bank: one big old tree on the left, one on the right that the frame cuts, two poplars under the Moon, hills that are nearly gone
  Pond.hills = function (g) { I.shape(g, [[120, 452, 1], [180, 388], [262, 366], [344, 378], [420, 392], [496, 380], [566, 358], [640, 352], [712, 366], [800, 392], [860, 452, 1]], { col: Lt.hill, seed: 3, rough: 4 }); I.shape(g, [[230, 452, 1], [300, 404], [372, 396], [450, 407], [530, 402], [610, 386], [690, 392], [760, 408], [800, 452, 1]], { col: Lt.hilld, seed: 9, rough: 4 }); };
  Pond.trees = function (g) { Pond.hills(g); const F = o => Pond.crown(g, o);
    // the hedge along the far side of the bank. It dips where the cow stands, so that she has the dusk behind her back
    I.shape(g, [[-20, 460, 1], [-20, 400], [60, 408], [110, 414], [170, 416], [230, 414], [300, 416], [380, 422], [470, 427], [560, 425], [650, 420], [720, 412], [780, 402], [860, 394], [860, 460, 1]], { col: Lt.tree, rough: 4, seed: 11 });
    F({ seed: 11, leaf: 4.8, lit: 0.4, twigs: 0.25, lobes: [[486, 427, 36, 9], [444, 429, 24, 7], [590, 422, 42, 11], [664, 415, 38, 15], [236, 414, 30, 13], [206, 416, 20, 9]] });
    // the old tree on the left: it stands outside the picture and leans in over the house
    F({ seed: 7, leaf: 6.2, lit: 0.8, limbs: [[[-14, 450, 36], [-8, 396, 28], [4, 344, 22], [18, 296, 15], [30, 250, 9], [44, 196, 3]], [[0, 358, 17], [26, 326, 12], [66, 304, 8], [112, 296, 5], [142, 300, 1]], [[14, 306, 13], [48, 276, 10], [92, 252, 7], [136, 236, 4], [160, 240, 1]], [[70, 262, 6], [104, 262, 5], [140, 266, 3.4], [172, 266, 1]], [[26, 262, 8], [58, 226, 6], [88, 200, 3], [102, 188, 1]], [[12, 290, 9], [4, 250, 7], [-6, 204, 3]]],
lobes: [[-20, 192, 42, 32], [22, 160, 40, 27], [52, 168, 30, 22], [84, 178, 35, 25], [4, 222, 42, 27], [56, 208, 36, 24], [104, 214, 30, 20], [138, 204, 25, 18], [30, 258, 36, 21], [78, 246, 27, 14], [120, 246, 26, 14], [164, 238, 22, 16], [80, 280, 29, 14], [134, 276, 25, 13], [180, 272, 17, 12], [50, 312, 33, 14], [-6, 306, 34, 26], [106, 312, 22, 9], [146, 306, 18, 9]] });
    Pond.poplar(g, 704, 318, 27, 2, 21); Pond.poplar(g, 731, 284, 33, -3, 23);
    // and one on the right that the frame cuts. Every pad of leaves has a bough that goes into the middle of it, and no bough ends anywhere else
    F({ seed: 29, leaf: 6.2, lit: 0.8, twigs: 0.8, limbs: [[[862, 450, 30], [856, 396, 22], [851, 344, 16], [849, 296, 11], [852, 250, 7], [858, 206, 3]], [[850, 304, 9], [838, 276, 7], [826, 250, 5], [816, 226, 3]], [[851, 336, 9], [830, 306, 7], [812, 284, 5], [796, 266, 2.4]], [[853, 372, 9], [832, 346, 7], [812, 328, 5], [790, 316, 2.4]], [[856, 398, 7], [842, 376, 5], [826, 364, 2.4]]],
      lobes: [[866, 188, 38, 28], [848, 210, 26, 18], [814, 216, 27, 17], [862, 244, 34, 22], [832, 246, 20, 11], [794, 260, 24, 14], [824, 284, 22, 11], [866, 290, 30, 22], [786, 312, 21, 11], [818, 328, 20, 10], [864, 338, 28, 16], [824, 364, 20, 9]] }); };

  // ---------- the far bank
  Pond.bank = function (g) { const R = I.rng(41); I.shape(g, [[-20, 456, 1], [-20, 424], [90, 421], [210, 427], [330, 425], [420, 431], [540, 425], [660, 429], [760, 423], [860, 425], [860, 456, 1]], { col: Lt.bank, rough: 3, seed: 14 });
    let x = -10; while (x < 850) { const n = 2 + Math.floor(R(4)), lean = R(-22, 22); for (let j = 0; j < n; j++) I.dab(g, x + j * 4 + R(-1, 1), 430 + R(3), 7 + R(8), -90 + lean + (j - n / 2) * 11, 2.8 + R(1.4), { col: Lt.bank, seed: x + j, from: 1, to: 0.05 }); x += 26 + R(70); } };

  /* ---------- water. The same gesture as in the sky: rings, dark outside, lighter towards the middle. Above, the middle is the Moon. Down here it is you.
     The wood stands on its head along the far bank, and under the Moon lies her road */
  Pond.stage = [420, 694]; Pond.pools = [[584, 196], [430, 142], [296, 94]];
  Pond.water = function (g) { const [mx] = Pond.moon, [cx, cy] = Pond.stage, W = Lt.water; I.shape(g, [[-20, 443, 1], [860, 443, 1], [860, 820, 1], [-20, 820, 1]], { col: W[0], rough: 0 });
    // the bands, and at every border one long stroke that runs dry
    Pond.pools.forEach(([rx, ry], i) => { I.shape(g, round(cx, cy, rx, 5, 21 + i, ry / rx), { col: W[i + 1], seed: 21 + i, rough: 1 }); const sw = (a0, a1, dr, w, sd) => S(g, arc(cx, cy, rx + dr, a0, a1, 3, sd, ry / rx).map((p, j, z) => { const t = j / (z.length - 1), q = 1 - I.step(0, 0.3, t); return [p[0] - Math.cos(a0) * q * (dr + w), p[1] - Math.sin(a0) * q * w * 0.7, Math.max(0.02, (1 - t) * (0.72 + 0.28 * Math.abs(Math.cos(a0 + (a1 - a0) * t))))]; }), w, { col: W[i + 1], seed: 50 + sd }); sw(2.25, 4.1, 5, 13 - i * 2, i * 3 + 1); sw(0.75, -0.7, 5, 12 - i * 2, i * 3 + 2); });
    // the wood upside down, coming apart in long strokes
    I.shape(g, [[-20, 441, 1], [860, 441, 1], [860, 488], [790, 482], [720, 466], [600, 458], [480, 452], [360, 453], [260, 464], [150, 484], [60, 500], [-20, 508]], { seed: 8, rough: 2 });
    for (const [x0, x1, y, w, sd] of [[-20, 250, 500, 17, 1], [-20, 130, 520, 11, 2], [80, 340, 480, 14, 4], [860, 620, 482, 15, 5], [860, 740, 501, 10, 6]]) S(g, [[x0, y, 1], [(x0 + x1) / 2, y + 1.5, 1], [x1, y - 1, 0.7]], w, { seed: 60 + sd, dry: [0, 1, 2.2], streak: 1.2 });
    // her road: orange first, then the cream on top of it. It stops before it gets to anybody
    const road = [[664, 459, 30, 4], [655, 469, 46, 4.6], [672, 480, 38, 4], [660, 491, 26, 5], [668, 502, 14, 3.6]]; for (const [i, [x, y, l, w]] of road.entries()) S(g, [[x - l * 1.55, y + 2.6, 0.2], [x - l * 0.2, y + 3.2, 1], [x + l * 1.6, y + 2.6, 0.2]], w * 1.5, { col: Lt.bands[1], seed: 80 + i }); for (const [i, [x, y, l, w]] of road.entries()) S(g, i % 2 ? [[x + l, y, 0.4], [x + l * 0.1, y - 0.6, 1], [x - l, y + 0.4, 0.15]] : [[x - l, y, 0.4], [x - l * 0.2, y + 0.6, 1], [x + l, y, 0.15]], w, { col: Lt.path, seed: 90 + i }); };
  // rings in the water round somebody who sits in it
  Pond.rings = (g, x, y, r, o = {}) => { const n = o.n ?? 2; for (let i = 0; i < n; i++) { const q = r * (1 + i * (o.gap ?? 0.26)), a0 = (o.a ?? 0.3) + i * 1.3, sp = (o.span ?? 3.4) - i * 0.7; S(g, arc(x, y, q, a0, a0 + sp, r * 0.012, i + (o.seed ?? 1), 0.32).map((p, j, z) => [p[0], p[1], 0.2 + 0.9 * Math.sin(Math.PI * (j + 0.3) / z.length)]), (o.w ?? 2.6) * (1 - i * 0.2), { col: o.col || Lt.glint, seed: (o.seed ?? 1) + i * 7 }); } };

  /* ---------- a lily pad: a leaf that lies in the water, not a plate that stands on it. All its veins run to the end of the notch, where the stalk is fastened, and fork before the edge.
     Its thickness and its shade in the water are not the same outline pasted again a little lower: they begin at the two tips of the notch with nothing, swell along the front, and go back to nothing. So every tip is
     ONE point.  w half width ; cut the direction of its notch in degrees ; what sits on it brings its own shade */
  const leaf = (x, y, w, o = {}) => { const f = o.flat ?? 0.33, s = o.seed ?? 1, a = (o.cut ?? 40) / 57.3, P = [], n = 15, hub = [x + Math.cos(a) * w * 0.12, y + Math.sin(a) * w * 0.12 * f], open = o.open ?? 0.13; for (let i = 0; i <= n; i++) { const t = a + open + (6.283 - 2 * open) * i / n, r = w * (0.955 + 0.08 * I.hash(i, s) + (o.wob ?? 0) * Math.sin(i * 1.9 + s)); P.push([x + Math.cos(t) * r, y + Math.sin(t) * r * f, i === 0 || i === n ? 1 : 0]); } P.push([...hub, 1]); return { P, n, hub, f, s, a, w, x, y }; };
  // the veins: every one from the hub, each forks once, and no two forks are equal. o.single: those that do not, because so little of them is seen that a fork would be the foot of a hen
  Pond.veins = function (g, x, y, w, o = {}, col = Lt.padl) { const { hub, f, s, a } = leaf(x, y, w, o), nv = o.veins ?? 7, R = I.rng(s + 5), W = Math.max(0.9, w * 0.017), at = (r, q) => [x + Math.cos(q) * w * r, y + Math.sin(q) * w * r * f]; for (let i = 0; i < nv; i++) { const t = a + 0.5 + 5.283 * (i + 0.5) / nv + R(-0.1, 0.1), r1 = (o.fork ?? 0.5) + R(0.12), r2 = 0.86 + R(0.08), u = at(r1, t), v = at(r2, t); S(g, [[...hub, 1.3], [hub[0] + (u[0] - hub[0]) * 0.5, hub[1] + (u[1] - hub[1]) * 0.5, 1.05], [...u, 0.9], [...v, 0.05]], W, { col, seed: s + i, cap: [0, 0] });
    if (w > 60 && !(o.single || []).includes(i)) { const k = i % 2 ? 1 : -1, c = 0.86 + 0.2 * I.hash(i, s + 2), b = c < 1 ? [hub[0] + (u[0] - hub[0]) * c, hub[1] + (u[1] - hub[1]) * c] : [u[0] + (v[0] - u[0]) * (c - 1) * 2, u[1] + (v[1] - u[1]) * (c - 1) * 2], q = at(r2 - 0.14 * I.hash(i, s + 3), t + k * (0.2 + 0.08 * I.hash(i, s + 4))); S(g, [[...b, 0.7], [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2 - k * 0.6, 0.6], [...q, 0.05]], W, { col, seed: s + i + 30, cap: [0, 0] }); } } };
  Pond.pad = function (g, x, y, w, o = {}) { const { P, n, hub, f, s, a } = leaf(x, y, w, o), d = w * f, th = o.thick ?? Math.max(1.8, w * 0.036);
    // the outline let down by dy, but not at the tips and not at the hub. e: how fast it gets there ; z: how much of it there is inside the notch
    const down = (dx, dy, e, z) => { const Q = P.slice(0, n + 1).map((p, i) => { const q = Math.min(i, n - i), k = q ? 1 - Math.pow(e, q) : 0; return [p[0] + dx * k, p[1] + dy * k, p[2]]; }), M = (A, t, k) => [A[0] + (hub[0] - A[0]) * t + dx * k, A[1] + (hub[1] - A[1]) * t + dy * k]; return Q.concat([M(P[n], 0.3, z), M(P[n], 0.62, z * 0.86), [...hub, 1], M(P[0], 0.62, z * 0.86), M(P[0], 0.3, z)]); };
    // its shade in the water, torn by it
    I.shape(g, down(-w * 0.02, d * 0.34, 0.42, 0.5), { col: Lt.duskd, seed: s, rough: 1 }); for (const [u, v, l] of [[-0.1, 1.44, 0.55], [0.12, 1.6, 0.32]]) S(g, [[x + (u - l) * w, y + v * d, 0.15], [x + u * w, y + v * d + 0.8, 1], [x + (u + l) * w, y + v * d, 0.1]], Math.max(1.6, d * 0.11), { col: Lt.duskd, seed: s + 3 });
    I.shape(g, down(0, th * 1.08, 0.26, 1.3), { seed: s, rough: 0.6 }); I.shape(g, P, { col: o.col || Lt.pad, seed: s, rough: 0.6 });
    if (o.sweep) I.inside(g, P, () => { for (const [q, a0, a1, bw, dry, sd] of o.sweep) S(g, Pond.arc(x, y - d * 0.06, w * q, a0, a1, 1, sd, f).map(([u, v, p]) => [u, v, p]), bw, { col: Lt.mix(Lt.pad, Lt.padl, 0.5), seed: 90 + sd, dry, streak: 1.1 }); }, { seed: s, rough: 0.6 });
    I.inside(g, P, () => Pond.veins(g, x, y, w, o), { seed: s, rough: 0.6 });
    // no line round it: the black is its underside, and the far rim is only a thin one
    I.edge(g, P, { w: th * 0.42, from: -0.35, light: [0.1, 1], seed: s + 50, rough: 0.5, cap: [0, 0], skip: [[P[0][0], P[0][1], w * 0.12], [P[n][0], P[n][1], w * 0.12]] });
    I.glow(g, P, { w: Math.max(1.4, w * 0.03), seed: s, col: Lt.padl, from: -0.1, dry: [0, 0], skip: [[x + Math.cos(a) * w * 0.6, y + Math.sin(a) * w * 0.6 * f, w * 0.46]] }); return { P, x, y, w, o, seed: s }; };
  // a shade on a leaf is the leaf with less light on it, and not ink: so its veins go on through it. f paints the shade in col on a sheet of its own, the veins go into it, and then it is laid on the leaf L
  Pond.leafshade = () => Lt.mix(Lt.pad, I.INK, 0.58);
  Pond.dim = function (g, L, col, f) { const cv = I.make(g.canvas.width, g.canvas.height), c = cv.getContext('2d'); c.setTransform(g.getTransform()); f(c); c.globalCompositeOperation = 'source-atop'; Pond.veins(c, L.x, L.y, L.w, L.o, Lt.mix(Lt.padl, col, 0.6)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); };
  // what somebody who lies on it does to the light on the leaf. o.leaf: the leaf it falls on
  Pond.shade = (g, x, y, w, o = {}) => { const lx = I.light[0], q = Math.min(1, Math.max(0.12, Math.abs(lx))), h = o.h ?? 0.2, sg = lx > 0 ? -1 : 1, f = c => { I.shape(c, [[x - w * 0.9, y - w * 0.06], [x + sg * w * 0.96 - (sg > 0 ? 0 : w * 0.06), y + w * h * 0.1], [x + sg * w * (0.72 + 0.2 * q), y + w * h * 0.62], [x + sg * w * 0.3, y + w * h * 0.96], [x - sg * w * 0.3, y + w * h * 0.62], [x - sg * w * 0.86, y + w * h * 0.02], [x, y - w * h * 0.7]], { col: o.col, seed: o.seed ?? 2, rough: 1 }); if (o.dry) S(c, [[x + sg * w * 0.66, y + w * h * 0.52, 0.5], [x + sg * w * 0.2, y + w * h * 0.8, 1], [x - sg * w * 0.34, y + w * h * 0.62, 1], [x - sg * w * 0.94, y + w * h * 0.24, 0.8]], w * 0.15, { col: o.col, seed: 12, dry: [0, 0.96, 1.6], streak: 1.7 }); }; if (o.leaf) Pond.dim(g, o.leaf, o.col, f); else f(g); };
  /* WHAT A SMALL ONE THROWS ON HIS LEAF: one stroke of the brush in the dark green of the leaf. It is put down under his feet on the side of the Moon, goes through every foot he stands on, and is dragged away from
     her until it runs dry. So it holds on to him, and it cannot be taken for a hole.  L the leaf (what Pond.pad gives back) ; x, y, s where he sits ; p the way of the brush in his own units ; w how wide */
  Pond.cast = function (g, L, x, y, s, p, w, o = {}) { const col = Lt.mix(Lt.pad, I.INK, 0.5); Pond.dim(g, L, col, c => I.inside(c, L.P, () => { c.save(); c.translate(x, y); c.scale(s, s); S(c, p, w, { col, seed: o.seed ?? 5, dry: o.dry || [0, 0.96, 2.4], streak: 0.9, cap: [0.9, 0.3], rough: 1.4 }); c.restore(); }, { seed: L.seed, rough: 0.6 })); };

  // ---------- reeds in front: the darkest thing there is, and the largest strokes. Only in the two corners, and nobody has to look through them
  Pond.reeds = function (g) { const B = (p, w, sd, x) => S(g, p, w, { seed: sd, cap: [0, 0], rough: 0.8, ...x });
    // left: one cattail at the very edge, and the blades that grow out of the same foot. They go up and out of the picture ; nobody has to look through them
    B([[-6, 836, 1.1], [-10, 740, 1], [-5, 660, 0.7], [0, 590, 0.4], [-4, 540, 0.05]], 16, 1); S(g, [[8, 830, 1], [11, 740, 0.9], [15, 650, 0.8], [20, 540, 0.5]], 5.6, { seed: 5 }); I.shape(g, [[11.6, 628], [9, 602], [12, 578], [18.4, 569], [25, 578], [26.6, 604], [23.4, 628], [17, 634]], { seed: 6 });
    B([[4, 836, 1], [7, 790, 0.9], [18, 752, 0.6], [34, 728, 0.04]], 10, 6); B([[14, 836, 1], [20, 806, 0.9], [34, 786, 0.55], [54, 777, 0.04]], 9, 4); B([[0, 836, 1], [-1, 776, 0.95], [6, 716, 0.6], [4, 668, 0.04]], 11, 16); I.shape(g, [[-10, 812], [-6, 790], [12, 784], [26, 792], [32, 812]], { seed: 17, rough: 1.4 });
    // right: a low tuft in the very corner, under the bullfrog's leaf and not on it. It leans out of the picture
    B([[852, 836, 1], [850, 796, 0.95], [840, 768, 0.6], [826, 757, 0.04]], 9.4, 9); B([[846, 836, 1], [840, 804, 0.95], [826, 787, 0.55], [808, 783, 0.04]], 9, 11); B([[836, 836, 1], [824, 808, 0.95], [806, 796, 0.55], [782, 795, 0.04]], 8.4, 12); I.shape(g, [[800, 812], [814, 801], [830, 794], [848, 786], [864, 812]], { seed: 15, rough: 1.4 }); };

  Pond.hud = function (g) { const w = Words; w.write(g, '24,180', 24, 72, 47, { fat: 2.2, seed: 5 }); w.write(g, 'flies', 230, 73, 30, { fat: 1.9, seed: 9 }); w.write(g, '312 a second', 27, 101, 17.5, { fat: 1.9, seed: 4 });
    for (const [x, s] of [[761, 1], [809, 2]]) { I.shape(g, round(x, 38, 20.5, 0.7, s), { seed: s, rough: 0.7 }); } const c = { col: Lt.moon }; I.shape(g, [[751, 34, 1], [756, 33.6, 1], [763, 27.6, 1], [763, 48.6, 1], [756, 42.6, 1], [751, 42.4, 1]], { ...c, rough: 0.3 }); S(g, [[767, 33, 0.7], [769.6, 38, 1], [767, 43, 0.6]], 2.2, c); S(g, [[771.4, 29.6, 0.6], [775, 38, 1], [771.4, 46.4, 0.5]], 2.2, c); for (const [y, a, b] of [[31, 799, 819], [38, 800, 818], [45, 799, 819.6]]) S(g, [[a, y, 0.9], [(a + b) / 2, y + 0.4, 1], [b, y - 0.3, 0.8]], 3, { ...c, seed: y }); };

  /* ---------- a cottage that is still up. The dusk has it already: only the end that looks at the Moon is still buff. One window is lit, and beside the door there is a lamp the size of a pea.
     x, y the foot of its corner */
  Pond.house = function (g, x, y) { const A = p => p.map(q => [x + q[0], y + q[1], ...q.slice(2)]), F = (p, col, sd, r = 0.7) => I.shape(g, A(p.map(q => [q[0], q[1], q[2] ?? 1])), { col, seed: sd, rough: r }), buff = Lt.mix(Lt.creamd, Lt.dusk, 0.3), wall = Lt.mix(Lt.haze, Lt.dusk, 0.35);
    F([[-37, 4], [-36, -26], [8, -28], [8, 4]], wall, 3); F([[7.6, 4], [7.6, -28], [20.4, -52], [34, -27], [33.4, 3.4]], buff, 4);
    // the roof has hung a little ever since the war
    F([[-45, -23], [-31, -51.6], [-18, -51.4, 0], [-4, -50, 0], [8, -51.6, 0], [21, -55], [8, -25.4], [-18, -23, 0]], Lt.clayd, 5); I.inside(g, A([[-45, -23, 1], [-31, -51.6, 1], [-4, -50], [21, -55, 1], [8, -25.4, 1]]), () => { for (const [a, b, c, d] of [[-38, -34, -4, -33.4], [-24, -42, 10, -42.4]]) S(g, A([[a, b, 0.2], [(a + c) / 2, b + 0.8, 1], [c, d, 0.1]]), 2, { col: Lt.umber, seed: b }); });
    S(g, A([[-46, -22.4, 0.6], [-20, -22.4, 1], [6, -24.6, 0.9]]), 3.4, { seed: 6 }); S(g, A([[5, -23, 0.7], [20.6, -55, 1, 1], [37, -22, 0.6]]), 3.6, { seed: 7 }); S(g, A([[-31, -52, 0.4], [-6, -50.4, 0.8], [18, -53.6, 0.3]]), 2, { seed: 17 });
    // the chimney, not quite upright, with a pot on it
    F([[-22, -47], [-23.4, -64], [-13.6, -65], [-12.4, -47]], Lt.clayd, 8); F([[-22, -47], [-23.4, -64], [-20, -64.4], [-18.8, -47]], Lt.ink, 18); S(g, A([[-25, -64.4, 0.9], [-12, -65.6, 0.9]]), 2.6, { seed: 9 }); F([[-20.4, -65], [-19.8, -70.4], [-16, -70.8], [-15.6, -65.4]], Lt.clayd, 19);
    // two windows. Somebody is up in one of them
    F([[-28, -17], [-16.6, -17.4], [-16.4, -6.4], [-27.8, -6]], Lt.gold, 10, 0.4); S(g, A([[-22.2, -18, 1], [-22, -5.4, 1]]), 1.5, { seed: 11 }); S(g, A([[-28.6, -11.6, 1], [-15.8, -12, 1]]), 1.4, { seed: 12 }); F([[-9, -17.6], [0.6, -18], [0.8, -7], [-8.8, -6.6]], Lt.ink, 20, 0.4);
    // the door, and the pea
    F([[14, 4], [14, -14], [16, -16.6], [22, -17], [24.4, -14.4], [24.8, 3.8]], Lt.ink, 13, 0.4); I.dot(g, x + 28.6, y - 13, 2.3, { col: Lt.gold, seed: 15 }); S(g, A([[27.4, -17, 0.9], [30.6, -16.6, 0.6]]), 1.6, { seed: 21 }); S(g, A([[-37, -24, 0.6], [-38, -8, 1], [-37, 5, 0.8]]), 3, { seed: 16 }); S(g, A([[17, 7, 0.3], [27, 7.6, 1], [39, 7, 0.1]]), 2.4, { col: Lt.mix(Lt.gold, Lt.bank, 0.35), seed: 22 }); };
  /* one cow, in side view with her face to us, because somebody has made a noise. A cow is a long box with hips, and the box hangs between four legs that bend: knees in front, hocks behind.
     She has not come for the frogs */
  Pond.cow = function (g, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const c = Lt.mix(Lt.creamd, Lt.dusk, 0.26), far = Lt.mix(c, Lt.dusk, 0.42), dark = Lt.mix(Lt.umber, Lt.ink, 0.45), leg = (p, col, sd) => { const e = p[p.length - 1]; I.shape(g, [[e[0] - 2.8, e[1] - 1, 1], [e[0] + 2, e[1] - 1.2, 1], [e[0] + 3.4, e[1] + 2.4, 1], [e[0] - 3, e[1] + 2.4, 1]], { seed: sd, rough: 0.2 }); I.form(g, I.limb(p, { ends: [0.6, 0], n: 9 }), { col, w: 1.8, seed: sd, back: 0.9, rough: 0.3, slip: 0.1 }); };
    // the far pair, half a step ahead
    leg([[-14, -24, 11], [-13.4, -15, 7], [-18, -10.4, 4.8], [-16.6, -1, 3.6]], far, 2); leg([[19, -24, 8], [20, -13.6, 5.2], [20.6, -9.8, 4.6], [20.2, -1, 3.2]], far, 3);
    // tail
    S(g, [[-30.6, -40, 1], [-34.4, -33, 0.9], [-34.6, -20, 0.6]], 2.4, { col: c, seed: 7 }); S(g, [[-34.6, -21, 0.7], [-35.4, -15, 1], [-34, -10, 0.2]], 3.6, { col: dark, seed: 8 });
    const b = [[-31, -39], [-27.6, -43.4], [-21, -43.6], [-9, -41], [4, -42.6], [13, -44], [22, -47.6], [29, -42], [27, -32], [22, -23.4], [14, -18.4], [0, -16.4], [-10, -17.4], [-15, -14.6], [-19.6, -16], [-26, -17], [-31, -24], [-32.4, -33]]; I.form(g, b, { col: c, w: 0, seed: 3, back: 1.4 });
    I.inside(g, b, () => { I.shape(g, [[-25, -40.6], [-14, -39.4], [-8, -33], [-10, -25], [-19, -23.6], [-25.4, -29]], { col: dark, seed: 4, rough: 1.2 }); I.shape(g, [[5, -39.6], [14, -40.6], [22, -52], [36, -44], [28, -30], [20, -27], [12, -28.6], [6, -33]], { col: dark, seed: 5, rough: 1.2 }); I.shape(g, [[-3, -20], [5, -23], [11, -19], [8, -12], [-2, -12]], { col: dark, seed: 6, rough: 1 }); S(g, [[-36, -30, 1], [-26, -14, 1], [0, -13.6, 1], [20, -17, 0.6]], 6, { col: far, seed: 26 }); S(g, [[-21, -30, 0.1], [-16.6, -24, 0.8], [-15.4, -17, 0.1]], 1.5, { col: far, seed: 27 }); }, { seed: 3 }); I.edge(g, b, { w: 2.6, seed: 53, from: -0.05 });
    // the near pair
    leg([[-23, -28, 14], [-22, -17.4, 8.6], [-27.4, -11, 5.4], [-25.6, -1, 4]], c, 9); leg([[12.4, -25, 9.6], [12.6, -14, 6], [13.4, -9.8, 5.4], [12.8, -1, 3.8]], c, 10);
    // the face: a dark one with a blaze, ears straight out, and a nose like a cushion
    for (const s of [-1, 1]) I.shape(g, [[27 + s * 4.6, -50.4], [27 + s * 9, -53.4], [27 + s * 14.4, -51.4], [27 + s * 10.6, -47.8], [27 + s * 5, -47.6]], { col: s > 0 ? c : dark, seed: 11 + s, rough: 0.4 }); const h = [[21.6, -51], [24, -54.6], [30.4, -54.8], [33, -51], [32.6, -43], [31, -37], [23.6, -36.6], [21.8, -43]]; I.form(g, h, { col: dark, w: 1.6, seed: 12, back: 1, inside: () => I.shape(g, [[25.6, -57], [29, -57], [29.8, -44], [31.4, -34], [23, -34], [25, -44]], { col: c, seed: 13, rough: 0.6 }) }); I.form(g, [[21.8, -40], [26, -41.6], [31.6, -40.4], [33.4, -36], [30.6, -32], [24, -31.8], [20.8, -35.4]], { col: Lt.mix(Lt.clayl, Lt.dusk, 0.25), w: 1.6, seed: 14, back: 0.9 }); for (const s of [-1, 1]) { I.dot(g, 27.2 + s * 3, -36.6, 1.05, { seed: s }); }
    // two eyes, dark and dull, each under a pale lid. She has seen frogs before
    for (const [ex, ey] of [[24, -47], [31.6, -47.2]]) { I.dot(g, ex, ey, 2, { col: Lt.mix(c, Lt.umber, 0.35), seed: 3, flat: 0.9 }); I.dot(g, ex, ey + 0.5, 1.35, { seed: 4 }); } g.restore(); };

  // ---------- who sits where. [what, x, y, size, seat]. Each one is lit from where the Moon really is
  const lit = (x, y) => I.toward(x, y, Pond.moon[0], Pond.moon[1]), put = (g, f, x, y, s, flip) => { lit(x, y); g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); f(g); g.restore(); };
  Pond.put = put; Pond.lit = lit;
  // each layer sits in its own depth of dusk, and is drawn with its own brush: thinner the further away
  Pond.depth = (veil, fine, f) => g => { Lt.veil(veil); I.fine = fine; I.rim = Lt.mix(Lt.rim, Lt.dusk, veil); f(g); Lt.veil(0); I.fine = 1; I.rim = null; };
  Pond.jury = Pond.depth(0.1, 0.8, g => { const C = Kin.common; put(g, C.a, 231, 443.6, 0.58); put(g, C.b, 308, 450, 0.58); put(g, C.e, 642, 449, 0.57); put(g, C.c, 564, 447, 0.57); put(g, C.d, 755, 451, 0.58); });
  // the left bank of the leaves: two blue ones, each on his own leaf, and below them the singer with the one who does not know him. Nobody touches anybody
  Pond.left = Pond.depth(0.14, 0.88, g => { const D = Kin.dart, Q = Kin.peeper; lit(120, 520);
    const a = Pond.pad(g, 227, 512, 41, { seed: 4, cut: 150, veins: 4 }); Pond.cast(g, a, 222, 506, 0.48, [[46, -3, 0.7], [20, -1, 1], [-24, 0, 1], [-62, 1, 0.9], [-104, 4, 0.5]], 21); put(g, D.b, 222, 506, 0.48);
    const b = Pond.pad(g, 76, 531, 50, { seed: 5, cut: 60, veins: 4 }); Pond.cast(g, b, 75, 525, 0.54, [[80, -4, 0.6], [44, -2, 1], [0, 0, 1.05], [-42, 1, 1], [-74, 2, 0.9], [-112, 5, 0.5]], 21); put(g, D.a, 75, 525, 0.54);
    lit(160, 610); const c = Pond.pad(g, 134, 629, 100, { seed: 6, cut: 100, veins: 6 }); Pond.shade(g, 80, 624, 34); put(g, Q.b, 80, 623, 0.53); Pond.cast(g, c, 187, 619, 0.55, [[84, 0, 0.6], [50, 2, 1], [10, 3, 1.05], [-30, 4, 1], [-64, 5, 0.8], [-110, 8, 0.4]], 23, { seed: 9 }); put(g, Q.a, 187, 619, 0.55); });
  Pond.low = Pond.depth(0.1, 0.92, g => { lit(100, 730); Pond.rings(g, 88, 737, 98, { seed: 12, n: 2, a: 0.5, gap: 0.15, w: 3 }); put(g, Kin.surinam.a, 88, 731, 0.69); });
  Pond.right = Pond.depth(0.1, 0.92, g => { const R = Kin.redeye, B = Kin.bullfrog; lit(590, 530); Pond.pad(g, 594, 535, 46, { seed: 7, cut: 128, veins: 4 }); Pond.shade(g, 592, 531, 34); put(g, R.b, 594, 531, 0.56);
    lit(720, 560); const a = Pond.pad(g, 728, 571, 68, { seed: 8, cut: 70, veins: 5 }); Pond.cast(g, a, 724, 562, 0.74, [[86, -4, 0.6], [50, -3, 1], [6, -2, 1.05], [-40, 0, 1], [-70, 2, 0.8], [-104, 6, 0.4]], 22, { seed: 7 }); put(g, R.a, 724, 562, 0.74);
    lit(737, 700); Pond.pad(g, 744, 737, 80, { seed: 9, cut: 118, veins: 7 }); Pond.shade(g, 742, 730, 66); put(g, B.a, 744, 725, 0.645); });
  // one of them has come right up to your leaf to have a look. He is not in this picture (two brown lumps in one corner are one too many) ; the drawing is ready for the day when he comes
  Pond.guest = Pond.depth(0.1, 0.95, g => { Pond.rings(g, 212, 787, 44, { seed: 21, n: 2, a: 1.1, span: 2.6 }); put(g, q => Kin.peeper.d(q, { hand: [56, -31] }), 214, 784, 0.6); });
  // your own leaf. One pass of a wide brush goes across it, wet in front of you and dry before it reaches the edge
  Pond.leaf0 = { seed: 3, cut: 62, veins: 9, flat: 0.31, fork: 0.63, single: [0], sweep: [[0.8, 2.9, 1.16, 27, [0, 0.95, 1.5], 1], [0.74, 1.06, 0.12, 24, [0, 1, 1.3], 2]] };
  // you. One of your units is 0.96 of a pixel here ; the tongue goes out to one side, comes back and whips over: fly = who is being caught, throw = the curve
  Pond.you = { at: [420, 702], k: 0.96, fly: [517, 249], throw: { lean: 0.186, up: 0.335, sweep: 1.1, dir: -20, thin: 24 } };
  Pond.hero = function (g) { const { at: [x, y], k } = Pond.you; lit(x, y - 100); const leaf = Pond.pad(g, x + 2, y + 12, 236, Pond.leaf0); Pond.shade(g, x - 4, y + 3, 194, { h: 0.17, dry: 1, col: Pond.leafshade(), leaf }); g.save(); g.translate(x, y); g.scale(k, k); You.open(g, { face: { fly: [(Pond.you.fly[0] - x) / k, (Pond.you.fly[1] - y) / k], lids: [0.12, 0.06] } }); g.restore(); };
  Pond.strike = function (g) { const { at: [x, y], k, fly } = Pond.you; lit(x, y - 100); g.save(); g.translate(x, y); g.scale(k, k); You.tongue(g, { at: [(fly[0] - x) / k, (fly[1] - y) / k, 1.04, 0], ...Pond.you.throw }); g.restore(); };
  // the flies: three near ones, a loose cloud behind them, everybody on the way out of the picture, some looking back
  Pond.flies = function (g) { const F = Fly, L = [['a', 352, 190, 1.62], ['b', 246, 214, 1.32], ['c', 512, 98, 1.4], ['d', 404, 56, 0.78], ['i', 268, 306, 1.02], ['f', 344, 330, 0.94], ['h', 108, 134, 0.82], ['j', 432, 142, 0.86], ['k', 596, 58, 0.94], ['l', 746, 104, 0.8], ['e', 794, 156, 0.82], ['m', 196, 150, 0.8], ['n', 296, 262, 0.84]]; L.forEach(([n, x, y, s, m]) => put(g, F[n], x, y, s, m)); put(g, F.g, 229, 378.6, 0.7); };

  // ---------- everything, back to front
  Pond.first = function (g) { Pond.sky(g); Pond.stars(g); Pond.disc(g); Pond.trees(g); Pond.water(g); Pond.bank(g); lit(80, 430); Pond.house(g, 57, 430); lit(150, 430); Pond.cow(g, 135, 431, 0.86); Pond.jury(g); Pond.left(g); Pond.low(g); Pond.right(g); Pond.hero(g); Pond.flies(g); Pond.strike(g); Pond.reeds(g); Pond.hud(g); };

  /* ---------- the other picture: you, close. 800 x 800 ; one of his units is 2.04 here. The Moon stands behind his head and his head is in front of it: this is what the thing is called after.
     Her toad sits on his left eye, so that one sees them both, and the fly has the empty dusk to itself */
  Pond.near = function (g, W, o = {}) { const k = W / 800, q = 214 / 84, X = 262, Y = 232; g.setTransform(k, 0, 0, k, 0, 0);
    Pond.sky(g, { at: [X, Y], R: [292, 396, 520, 660], fat: 1.25, right: true }); g.save(); g.translate(X - Pond.moon[0] * q, Y - Pond.moon[1] * q); g.scale(q, q); Pond.disc(g); g.restore();
    I.shape(g, [[-20, 566, 1], [820, 560, 1], [820, 820, 1], [-20, 820, 1]], { col: Lt.water[2], seed: 44, rough: 3 }); I.shape(g, [[-20, 548, 1], [820, 542, 1], [820, 592], [600, 584], [200, 588], [-20, 602]], { seed: 45, rough: 4 }); S(g, [[-20, 622, 1], [70, 626, 1], [150, 621, 0.3]], 15, { seed: 46 }); S(g, [[820, 612, 1], [744, 616, 1], [690, 611, 0.3]], 14, { seed: 47 });
    I.light = [-0.12, -0.99]; const leaf = Pond.pad(g, 396, 770, 480, { seed: 3, cut: 262, veins: 9, flat: 0.31, thick: 9, fork: 0.63 }); Pond.shade(g, 370, 734, 380, { h: 0.15, col: Pond.leafshade(), leaf });
    g.save(); g.translate(361, 732); g.scale(-2.04, 2.04); I.light = [-0.54, -0.84]; You.open(g, { near: true, face: { fly: [-117, -290], lids: [0.08, 0.05] } }); You.tongue(g, { at: [-119, -292, 1.06, 0.02], up: 0.5, lean: -0.1, sweep: 0.44, dir: -11, thin: 28, long: 130 }); g.restore(); };
})(typeof window === 'undefined' ? globalThis : window);
