/* WAY: what there is to lick between the Moon and Neptune (js/data.js, X.FAR), fourteen of them, and the sky behind each.
     mark.<id>    40 by 40, (0, 0) in the middle, as in marks.js. Seen at 15 to 60 px in the sky, on the panel and in the Guide, and once at 250 to 290 in the round glass, where it notices: o.at is 1
     view.<id>    one still picture, 200 across, as in views-hand.js. There is one Earth in it, where the tongue comes from (js/views.js: from), and one Sun, smaller every time
   Pressed by bake/way-bake.sh: the first seven on way-1, the others on way-2, and all the small ones on way-small. */
(function (root) {
'use strict';
const I = require('./icons-0.js'), KIT = root.KIT, P = root.PARTS, C = root.COLOURS, { ell, band, ring, cutout } = root.PAPERKIT, { raw } = root.LIMBS, D = Math.PI / 180;
const STEEL = '#b9c4c4', GREY = '#8d98a2', SLATE = '#5d6b75', SOOT = '#26333f', INK = '#12202a', WOOD = '#a8703f', OAK = '#7a4a34', RED = '#c93d26', CREAM = C.cream, LILY = C.lily, STRAW = C.straw, SAND = '#d0a067', GOLD = C.gold, BLUE = '#a9cdd8', LEAF = '#6f9a3d';
const chalk = { tex: 'chalk', tk: 0.5 }, sponge = { tex: 'sponge' }, shade = (h, p, pts, col, v = -0.4, o = {}) => h.on(p, () => h.flat(pts, col, { v, ...o }));
const rnd = seed => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const mark = (id, draw) => KIT.thing('mark.' + id, { box: I.SQUARE, seed: 7, frames: [{}, { at: 1 }] }, (h, o) => draw(h, o.at || 0, (h.px || 40) >= 100));
const quad = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
// A bowl knocked out of a rock: the far wall in the light, the near one dark
const crater = (h, x, y, r, col, turn = 0) => { const q = h.at(x, y, 1, turn); q.flat(ell(0, 0, r, r * 0.82, 0, 11), col, { v: 0.45 }); q.flat(ell(r * 0.14, -r * 0.14, r * 0.84, r * 0.68, 0, 11), col, { v: -0.55 }); };

/* ---------- to Venus ---------- */
mark('webb', (h, at, rich) => { // eighteen mirrors, and one of them has been licked
  // the kite it hides behind: five sheets of foil, thinner than hair
  const foil = ['#75718f', '#9a95b0', '#b9b3c9', '#cfc9d8']; for (let i = rich ? 0 : 2; i < 4; i++) { const y = 15.4 - i * 1.7, k = 1 - i * 0.035; h.piece([[-19.4 * k, y - 3.4, 1], [-5, y - 8.6, 1], [8.4, y - 8.4, 1], [19.4 * k, y - 2.8, 1], [6.4, y + 3.6, 1], [-7.4, y + 3.4, 1]], foil[i], { v: 0.05 + i * 0.05, lift: 1.1 }); }
  h.piece([[-1.6, -3, 1], [1.8, -3, 1], [2.4, 7, 1], [-2.2, 7, 1]], SOOT, { v: 0.1, lift: 1 });
  const R = rich ? 3.7 : 5.9, cx = 0.2, cy = -7.2, hex = (x, y, r, t = 0) => Array.from({ length: 6 }, (_, i) => { const a = (30 + i * 60 + t) * D; return [x + Math.cos(a) * r, y + Math.sin(a) * r, 1]; }), all = [];
  for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { const n = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)); if (n === 0 || n > (rich ? 2 : 1)) continue; all.push([cx + R * 1.732 * (q + r / 2), cy + R * 1.5 * r, q, r]); }
  if (!rich) all.push([cx, cy, 0, 0]);
  h.piece(ell(cx, cy, R * (rich ? 3.7 : 2.3), R * (rich ? 3.6 : 2.2), 0, 14), SOOT, { v: 0, lift: 1.6 });
  for (const [x, y, q, r] of all) { const off = at && q === -1 && r === 0; h.at(x + (off ? -0.5 : 0), y + (off ? 0.8 : 0), 1, off ? 17 : 0, { seed: 40 + q * 7 + r }).piece(hex(0, 0, R * 0.92), GOLD, { v: 0.12 + (x - y) * 0.018 + (off ? -0.4 : 0), lift: off ? 1.4 : 0.6, cut: 0.2, edge: 0.6 }); }
  if (rich) { for (const l of [[[-10.6, -14], [0.4, -8.6]], [[11.4, -13.4], [0.6, -8.4]], [[0.4, 3], [0.5, -7]]]) h.piece(band(l, [0.9, 0.8]), INK, { v: 0.1, lift: 2.2 }); h.piece(ell(0.5, -8.2, 2, 2, 0, 9), SOOT, { v: 0.3, lift: 2.4 }); } });
mark('eros', (h, at, rich) => { // a potato, and it is called after the god of love
  const S = '#a8794f', p = h.piece([[-18.8, 1], [-17, -7.6], [-10, -11.6], [-2, -8.6], [6, -9.6], [13, -12.4], [18.6, -7], [18.8, 1], [14, 8.4], [6, 10.6], [-1, 9.4], [-9, 13], [-16.4, 9.4]], S, { v: 0.1, lift: 2.6, ...sponge });
  shade(h, p, [[-24, 0], [-14, 4], [-6, 5.4], [2, 4.6], [10, 6.4], [22, 1], [22, 18], [-24, 18]], S, -0.35, sponge); shade(h, p, [[-12, -16], [-6, -9.6], [6, -8], [15, -8.6], [16, 0], [24, 0], [24, -16]], S, 0.42, sponge);
  h.on(p, () => { if (rich) for (const [x, y, r] of [[12.6, 3.4, 1.7], [-2.8, -4.6, 1.3], [3, 7, 1.5], [15.4, -5.6, 1.2], [-14.6, 6.6, 1.5]]) crater(h, x, y, r, S); });
  const heart = (x, y, k, t) => { const q = h.at(x, y, k, t), H = [[0, 5.4, 1], [-5, 0.6], [-5.4, -3.2], [-2.6, -5], [0, -2.4, 1], [2.8, -5], [5.4, -3], [4.8, 0.8]]; h.on(p, () => { q.flat(H.map(([a, b, c]) => [a * 1.14, b * 1.14, c]), S, { v: 0.6 }); q.flat(H.map(([a, b, c]) => [a + 0.5, b - 0.6, c]), '#5a3b2e', { v: 0, cut: 0.4 }); }); };
  heart(8, -1.6, rich ? 0.86 : 1.1, 12); if (at) heart(-9.4, -0.6, 0.94, -16); });

/* ---------- to Mars ---------- */
mark('redcar', (h, at, rich) => { // he has not put the wipers on
  const wheel = x => { h.piece(ell(x, 9.6, 5, 5, 0, 15), INK, { v: 0.15, lift: 1.6 }); h.piece(ell(x + 0.2, 9.4, 2.9, 2.9, 0, 12), STEEL, { v: 0.1, lift: 0.8 }); if (rich) for (let i = 0; i < 5; i++) { const a = (i * 72 + x * 3) * D; h.at(x + 0.2 + Math.cos(a) * 1.7, 9.4 + Math.sin(a) * 1.7, 1, i * 72 + x * 3).flat(ell(0, 0, 0.8, 0.5, 0, 6), SOOT, { cut: 0, tk: 0 }); } h.dab(x + 0.2, 9.4, 0.8, 0.8, 0, SOOT, { v: 0.2, lift: 0.4, n: 7 }); };
  // the seats, and he in front of them
  h.piece([[4.6, 2, 1], [5.4, -5.6], [8, -6.6], [9.4, -4.4], [9.6, 2, 1]], '#3a2f33', { v: 0.1, lift: 1.2 });
  h.piece([[-3.4, 3, 1], [-2.4, -4], [1, -6.2], [4.4, -4.8], [5.8, 3, 1]], LILY, { v: 0.05, lift: 1.8, ...chalk });
  const k = h.at(0.8, -9.6, 1, at ? 14 : 0, { seed: 13 }), m = k.piece(ell(0, 0, 5, 5.1, 0, 15), LILY, { v: 0.15, lift: 2.2, ...chalk }); k.on(m, () => k.flat([[-9, 2], [0, 3.6], [9, 2], [9, 9], [-9, 9]], LILY, { v: -0.3, ...chalk })); k.piece([[-4.8, -2.6], [-1.4, -3.6], [1.2, -2.6], [1.4, 1], [-1, 2.4], [-4.6, 1.8]], INK, { v: 0.15, lift: 0.8 }); if (rich) k.flat([[-3.8, -1.8], [-1.8, -2.5], [-2.4, -0.4], [-3.8, 0]], '#4f7488', { cut: 0.2, tk: 0 });
  // the glass in front of him, and a wheel to hold on to
  h.piece(band([[-7, 2], [-10.4, -3], [-13.4, -6.6]].reverse(), [1, 1.3, 1.6]), SOOT, { v: 0.2, lift: 1.2 }); const g = h.piece([[-13, -6.2, 1], [-8.4, -5.8, 1], [-4.8, 2, 1], [-7.4, 2, 1]], '#a9cdd8', { v: 0.1, lift: 0.6, a: 0.85 }); if (at) { const u = h.at(0, 0, 1, 0, { seed: 17 }); u.on(g, () => u.flat([[-12.4, -7], [-9.4, -7], [-5.4, 3], [-8, 3]], '#d9ebe6', { v: 0.2, tk: 0 })); }
  const b = h.piece([[-19.4, 5], [-19, 1.6], [-14, -0.4], [-7, 0.2, 1], [-3.6, 2.4], [6, 2.2], [9.4, -0.8, 1], [15, -1.2], [18.8, 0.8], [19.4, 5], [18.4, 9.6, 1], [-18.6, 9.8, 1]], RED, { v: 0.1, lift: 2.4 });
  shade(h, b, [[-24, 5.6], [-10, 5], [4, 6], [24, 5], [24, 14], [-24, 14]], RED, -0.35); h.on(b, () => { h.flat(ell(-12, 10, 6.2, 6, 0, 14), INK, { v: 0, cut: 0.2, tk: 0 }); h.flat(ell(12.2, 10, 6.2, 6, 0, 14), INK, { v: 0, cut: 0.2, tk: 0 }); if (rich) { h.slit([[-4.4, 2.6], [-4.8, 6], [-3.6, 9.4]], 0.5, { col: '#6e2016' }); h.slit([[7, 2.4], [7.2, 6], [5.4, 9.4]], 0.5, { col: '#6e2016' }); h.flat(quad(4, 4, 6, 4.7), '#6e2016', { cut: 0, tk: 0 }); } });
  h.piece([[-18.9, 2.4], [-16.8, 1.6], [-15.6, 2.6], [-17, 4.2], [-19.1, 4.4]], at ? GOLD : CREAM, { v: 0.2, lift: 0.6 }); wheel(-12, 0); wheel(12.2, 1);
  // his arm lies on the door
  h.piece(raw(band([[2.6, -2.4], [6.6, 1.4], [0.6, 2.6], [-3.4, 1.6]], [3.8, 3.4, 3, 2.6], { ends: [1, 1] }), { turn: 20, soft: 0.4 }), LILY, { v: 0.2, lift: 1.4, ...chalk }); });
mark('otter', (h, at, rich) => { // somebody has tipped this out here
  const T = ['#8d8a80', '#a39a88', '#77797a', '#b3a88f', '#8b7d6c', '#6c7274'], q = rnd(5), S = rich
    ? [[-3, 5.6, 6, 4.6], [5, 6.4, 5.6, 4.2], [-8, 2.6, 4.6, 3.8], [11, 4.4, 4.6, 3.4], [1, 0.6, 5, 3.8], [7.4, 0.6, 4.4, 3.2], [-3.6, -0.6, 4, 3.4], [15.6, 1.6, 3.4, 2.5], [18, -1.6, 2.3, 1.8], [-10.4, 6.4, 2.6, 2], [1.4, 9.8, 3, 1.8], [-5.6, 9.2, 2.6, 1.6], [9.4, 9, 2.4, 1.6], [12.6, 0, 2.2, 1.7], [-13, -1.6, 4.6, 4], [-10.6, -6.4, 4.4, 3.8], [-15.6, -5.4, 3.8, 3.8], [-7.6, -3, 2.6, 2.2]]
    : [[-2, 5, 7.4, 5.2], [7, 5, 6.8, 4.6], [2.6, 0.4, 6, 4], [15, 1.4, 4.4, 3], [-8, 2, 5, 4.4], [-12, -4.6, 6.6, 6]];
  S.forEach(([x, y, a, b], i) => { const j = at && rich ? [0.5, -0.4, 0, 0.6, -0.5][i % 5] * (i > 13 ? 0 : 1) : 0; h.at(x + j, y + j * 0.6, 1, (q() - 0.5) * 50 + (j ? 9 : 0), { seed: 60 + i }).piece(ell(0, 0, a, b, 0, 9), T[(i * 5 + 2) % 6], { v: 0.1 + x * 0.008 - y * 0.02, lift: 1.5, ...sponge }); });
  // two small ears, two paws on the belly, and a stone on it: that is how they eat
  for (const [x, y, r] of [[-19, -6.6, 1.1], [-7.4, -8.8, 1.2]]) h.piece(ell(x, y, r, r * 0.9, 0, 8), T[4], { v: 0.1, lift: 1.1, ...sponge });
  h.piece(ell(-12.8, -4, rich ? 3.4 : 4, rich ? 2.6 : 3, 0, 10), '#cabfa4', { v: 0.15, lift: 1.2, ...sponge }); h.piece(ell(-13, -5.6, rich ? 1.3 : 1.8, 1, 0, 8), INK, { v: 0.1, lift: 0.7 }); for (const [x, y] of [[-15.8, -7], [-10.4, -7.6]]) h.piece(ell(x, y, rich ? 0.8 : 1.2, rich ? 0.8 : 1.2, 0, 8), INK, { v: 0.1, lift: 0.6 });
  if (rich) { h.slit([[-14.8, -2.9], [-13, -2.7], [-11.2, -3]], 0.4, { col: '#4a4438' }); for (const l of [[[-15.6, -4], [-18, -4.6]], [[-15.6, -3.2], [-18.2, -2.8]], [[-10, -4.4], [-7.4, -5.4]], [[-10, -3.6], [-7.2, -3.4]]]) h.piece(band(l, [0.5, 0.3]), '#cabfa4', { v: 0.3, lift: 0.5 }); }
  for (const [x, y, t] of [[-2.6, -4.4, 24], [3.8, -4, -20]]) h.at(x, y, 1, t).piece(ell(0, 0, rich ? 2.2 : 2.6, 1.5, 0, 9), T[4], { v: 0.15, lift: 1.4, ...sponge }); h.at(0.6 + at * 1.6, -6.6 - at * 3.4, 1, at * 40).piece(ell(0, 0, 2.6, 2, 0, 8), '#d3cbb4', { v: 0.2, lift: 1.4, ...sponge });
  if (rich) for (const [x, y, r] of [[-17, 9, 0.9], [16.6, 9.4, 1.1], [-13.6, 11.6, 0.7], [13.2, 12, 0.8], [18.6, 5.4, 0.7]]) h.piece(ell(x, y, r, r * 0.8, 0, 7), T[(x + 20) % 6 | 0], { lift: 0.8 }); });

/* ---------- to Mercury ---------- */
mark('parasol', (h, at, rich) => { // it is about as warm as a nice day back here
  const q = h.at(0, 0, 1, 0); // the machine stands in the shade: a pole, a box, a small table's worth of instruments
  q.piece(band([[7.6, -7.6], [-3, 6.4]], [1.5, 1.7]), GREY, { v: 0.1, lift: 1.2 });
  for (const [x, y, t, v] of [[-13, 5, 24, -0.1], [2.6, 14.4, 24, 0.1]]) { const w = h.at(x, y, 1, t), p = w.piece(quad(-4.8, -2.5, 4.8, 2.5), '#3f6f9a', { v, lift: 1.4 }); if (rich) w.on(p, () => { for (const d of [-1.7, 1.7]) w.flat(quad(d - 0.2, -4, d + 0.2, 4), '#1f3f60', { cut: 0 }); }); }
  const b = h.piece([[-9.6, 6.6, 1], [-3.4, 1.4, 1], [2.6, 6.6, 1], [0.6, 14.4, 1], [-5.4, 17.8, 1], [-10.4, 13, 1]], LILY, { v: 0, lift: 2.2, ...chalk }); shade(h, b, [[-14, 6], [-7, 7], [-4, 11], [-4, 20], [-14, 20]], LILY, -0.45, chalk); if (rich) { h.flat(quad(-2.4, 7.6, 0.4, 9.2), SOOT, { cut: 0.1, tk: 0 }); h.dab(-7, 11.4, 1.3, 1.3, 0, SAND, { v: 0.1, lift: 0.6, n: 8 }); h.piece(band([[-9, 15.4], [-14, 18.4]], [0.9, 0.6]), GREY, { lift: 0.8 }); }
  // the shield, seen a little from below: panels like on a beach, one of them always being mended
  const s = h.at(7.4, -7.4, 1, 41), R = 17.4, F = 7.6, rim = s.piece(ell(0, 0, R, F, 0, 24), '#8a5a3c', { v: -0.3, lift: 3 }), n = 8; s.on(rim, () => { for (let i = 0; i < n; i++) { const a = (i * 45 + 8 + at * 24) * D, z = (i * 45 + 53 + at * 24) * D, m = (a + z) / 2, e = t => [Math.cos(t) * R * 1.15, Math.sin(t) * F * 1.15]; s.flat([[0, -1.6, 1], [...e(a), 1], [...e(m)].map(v => v * 1.1), [...e(z), 1]], i % 2 ? CREAM : '#c66531', { v: (Math.cos(m) + (i % 2 ? 0 : 0.3)) * 0.3 - 0.05, cut: 0.2 }); } });
  s.piece(ell(0, -1.4, 1.6, 1.1, 0, 9), GREY, { v: 0.2, lift: 0.8 }); });
mark('vesta', (h, at, rich) => { // the mountain is more than twice as high as the highest one you know
  const S = '#8f8f8b', M = '#9c9a93', q = h.at(1.6, 0.6, 1, 11), // it stands a little to one side, as they do
    t = [[-14, 9, 1], [-10.6, 1.4], [-7.8, -1.2, 1], [-5.4, -7], [-3.6, -9, 1], ...(at ? [[-2.4, -14.6], [0.8, -19], [5, -18.8], [6.8, -16, 1], [3.6, -14.6]] : [[-1.8, -16.4], [-0.4, -20.4, 1], [1.4, -17.4]]), [2.6, -11.4], [4.6, -8.6, 1], [6, -3], [9.4, 0, 1], [13, 9, 1]];
  const m = q.piece(t, M, { v: 0.12, lift: 2, ...sponge }); q.on(m, () => { q.flat([[-24, 12], [-3, -30], [-0.6, -14], [-2, -8], [0.6, -4], [-1.4, 1], [0, 12]], M, { v: -0.42, ...sponge }); if (rich) for (const l of [[[2.4, -9], [3.4, -4], [6, 1]], [[-4.6, -5], [-5.4, -1.6], [-8, 2]]]) q.slit(l, 0.7, { col: '#5f625f' }); });
  const p = h.piece([[-18.6, 7.4], [-16.4, 1], [-12.4, -2, 1], [-8, -1.4], [-3, 1.4], [2.4, 0.6], [7, 2.4, 1], [12, 0.4], [16.6, 2.6], [18.4, 8.6], [15.4, 15], [8, 18.6], [-1, 19.4], [-10.4, 18], [-16.4, 13.6]], S, { v: 0.05, lift: 2.4, ...sponge });
  shade(h, p, [[-24, 6], [-13, 9], [-6, 14], [6, 15.4], [20, 11], [20, 26], [-24, 26]], S, -0.4, sponge); h.on(p, () => { if (rich) for (const y of [7.4, 9.4]) h.flat(band([[-19, y - 1.4], [-8, y + 1.4], [4, y + 1.6], [19, y - 2]], [0.3, 0.9, 0.8, 0.3]), S, { v: -0.55 }); for (const [x, y, r] of rich ? [[12.4, 5, 2.4], [-13, 3.6, 2.1], [-4.4, 14.4, 2.4], [6, 13.4, 1.7], [13.4, 11.6, 1.5], [-11.4, 12.8, 1.5], [1.4, 5, 1.2]] : [[11, 7.4, 2.8], [-7, 11, 3]]) crater(h, x, y, r, S); }); });
mark('ceres', (h, at, rich) => { // it does not like to talk about it
  const S = '#8c9296', p = h.piece(ell(0, 0.6, 18, 17.8, 0, 22), S, { v: 0.05, lift: 2.6, turn: 14, ...sponge }); shade(h, p, [[-24, -6], [-13, 2], [-7, 10], [4, 14], [16, 12], [16, 26], [-24, 26]], S, -0.38, sponge); shade(h, p, [[-2, -20], [8, -14], [14, -5], [15, 4], [24, 4], [24, -22]], S, 0.4, sponge);
  h.on(p, () => { for (const [x, y, r] of rich ? [[-10.4, 11, 2.2], [3, -14, 1.7], [13.6, 7.4, 1.8], [-15, -1, 1.4], [-5.6, 14.8, 1.2]] : [[-11, 11, 2.4]]) crater(h, x, y, r, S); });
  // the salt lies where one would expect eyes, and it looks past you
  h.on(p, () => h.flat([[-12.6, -5], [-6, -8.6], [4, -8], [12.6, -9], [15, -3.4], [10, 2], [0, 1.4], [-9.6, 2.4]], '#646b72', { v: 0, cut: 0.7 }));
  for (const [x, y, r, t, d] of [[-5.8, -2.6, 4.9, 3, -1], [7.4, -3.4, 5.2, -4, 1]]) { const e = h.at(x, y, 1, t), w = e.piece([[-r, -0.4], [-r * 0.5, -r * 0.72], [r * 0.4, -r * 0.78], [r, -0.2], [r * 0.66, r * 0.62], [-r * 0.1, r * 0.8], [-r * 0.8, r * 0.5]], '#fbf6e6', { v: 0.2, lift: 0.8, torn: 0.5, ...chalk }); e.on(w, () => { e.flat(ell(at ? -r * 0.42 : r * 0.44, r * 0.16, r * 0.3, r * 0.34, 0, 10), INK, { cut: 0, tk: 0 }); e.flat([[-r * 1.3, -r * 1.2], [r * 1.3, -r * 1.2], [r * 1.3, -r * (at ? 0.02 : 0.14)], [-r * 1.3, -r * (at ? 0.02 : 0.14)]], '#646b72', { v: 0.12 }); }); e.slit([[-r * 1.1, -r * (at ? 0.02 : 0.14)], [0, -r * (at ? -0.04 : 0.08)], [r * 1.1, -r * (at ? 0.02 : 0.14)]], rich ? 0.8 : 1.4); }
  P.mouth(h, [[-3.2, 9.2], [1.4, 8.5], [6.2, 9.3]], rich ? 1.2 : 1.8); });

/* ---------- to Jupiter ---------- */
mark('teapot', (h, at, rich) => { // so there is one
  const S = '#eef0e6', B = '#3f6f9a', steam = (x, y, k, t) => h.at(x, y, k, t, { seed: 90 + x }).piece(band([[0, 0], [-2.6, -3], [1.6, -6.4], [-0.8, -10.4]], [1, 2.6, 2.4, 0.6], { ends: [1, 1] }), '#cfdcd9', { v: 0.1, lift: 1, ...chalk });
  steam(-16.8, -3.6, at ? 1.05 : 0.8, -8); if (at) steam(5.6, -11, 0.72, 14);
  h.piece(cutout([[8, -4], [14, -6.4], [19, -3], [19.4, 4], [15.6, 10], [9, 12]], [[10.6, -1], [13.8, -2.4], [16, 0], [16, 4.2], [13.6, 7.4], [10.6, 8.4]]), S, { v: 0, lift: 1.6, ...chalk });
  h.piece([[-9, 9.6], [-14.4, 5], [-16, -0.6], [-19.4, -3.6, 1], [-15.8, -5.2, 1], [-12.6, -2], [-10.4, 2.4], [-6.4, 3]], S, { v: -0.1, lift: 1.6, ...chalk });
  h.piece([[-6.8, 15.4, 1], [7.4, 15.2, 1], [8.8, 18.4, 1], [-8, 18.6, 1]], S, { v: -0.2, lift: 1.2, ...chalk });
  const b = h.piece([[-12, 5], [-10.6, -1.6], [-5.6, -6, 1], [6.4, -6.2, 1], [11.4, -1.6], [12.6, 5], [9.6, 12.4], [4.6, 16.4], [-4.4, 16.6], [-9.4, 12.6]], S, { v: 0.1, lift: 2.6, ...chalk });
  shade(h, b, [[-20, 0], [-8, 2], [-6, 9], [0, 13.4], [9, 13], [9, 24], [-20, 24]], S, -0.3, chalk);
  h.on(b, () => { // blue, as on all good china: two hills, a tree, and a toad would have been nice
    h.flat(quad(-20, -3.6, 20, -2.4), B, { v: 0.05, cut: 0.3 }); if (rich) { h.flat(quad(-20, -5.2, 20, -4.7), B, { v: 0.05, cut: 0.2 }); h.flat([[-9, 11], [-4.6, 5.6], [-1.6, 7.6], [2.4, 3.4], [6.6, 7.4], [9.4, 11], [0, 12.2]], B, { v: 0.1, cut: 0.6 }); h.flat([[-7.6, 11.6], [-1, 9.4], [5, 11.8], [0, 13]], S, { v: 0.1, ...chalk }); for (const [x, y] of [[-4.4, 1.6], [-2.6, 0.4], [-6, 0.6]]) h.flat(ell(x, y, 1.5, 0.9, 20, 8), B, { v: 0.2 }); } else h.flat([[-7, 10], [-2, 4], [3, 2.4], [7.6, 9.4], [0, 12]], B, { v: 0.1 }); });
  const l = h.at(0.4 + at * 1.6, -5.8 - at * 3, 1, at * 13); l.piece([[-7, 0.4, 1], [-4.6, -3.4], [0.2, -5], [5, -3.4], [7.2, 0.2, 1], [0, 1.6]], S, { v: 0.22, lift: 1.8, ...chalk }); if (rich) l.flat(band([[-5.6, -1.2], [0, -0.2], [5.8, -1.4]], [0.4, 0.8, 0.4]), B, { v: 0.1, cut: 0.2 }); l.piece(ell(0.2, -6, 1.8, 1.7, 0, 9), B, { v: 0.2, lift: 1 }); });
mark('hour', (h, at, rich) => { // an old wireless. It is an hour behind
  h.piece(band([[9.6, -11], [13.4, -19.4]], [1, 0.8]), GREY, { v: 0.1, lift: 0.8 }); h.dab(13.6, -19, 1.2, 1.2, 0, STEEL, { v: 0.2, lift: 0.6, n: 8 });
  h.piece(quad(-14, 15.4, -8.6, 18.4), OAK, { v: -0.3, lift: 1 }); h.piece(quad(9, 15.4, 14.4, 18.4), OAK, { v: 0, lift: 1 });
  const b = h.piece([[-18.4, 15.6, 1], [-18.6, -3], [-15.6, -10.6], [-8, -13.8], [8.4, -13.8], [15.8, -10.6], [18.8, -3], [18.4, 15.6, 1]], WOOD, { v: 0.05, lift: 2.6 }); shade(h, b, [[-24, -4], [-15.6, -4], [-15.4, 12.4], [24, 12.6], [24, 24], [-24, 24]], WOOD, -0.4); if (rich) shade(h, b, [[-10, -20], [6, -12], [14, -9], [16.6, 0], [24, 0], [24, -20]], WOOD, 0.35);
  // the cloth it speaks through, and four holes in the wood for it
  const g = h.piece([[-14, 11.4, 1], [-14, -1], [-11.4, -6.6], [-6.6, -8.8], [-3.4, -8.8, 1], [-3.4, 11.4, 1]], '#c9a45c', { v: 0, lift: 0, edge: 0, ...sponge }); for (const x of rich ? [-11.3, -8.4, -5.6] : [-8.6]) h.piece(quad(x - 0.7, -9.6, x + 0.7, 12), WOOD, { v: 0.15, lift: 0.8 });
  // the dial
  const x = 7, y = -1, R = rich ? 7.4 : 8.4; h.piece(ell(x, y, R + 1.5, R + 1.5, 0, 18), OAK, { v: 0.1, lift: 1 }); h.piece(ell(x, y, R, R, 0, 18), LILY, { v: 0.15, lift: 0.8, ...chalk }); if (rich) for (let i = 0; i < 12; i++) h.at(x + Math.sin(i * 30 * D) * R * 0.82, y - Math.cos(i * 30 * D) * R * 0.82, 1, i * 30).flat(quad(-0.32, i % 3 ? -0.6 : -1, 0.32, i % 3 ? 0.6 : 1), INK, { cut: 0, tk: 0 });
  const hand = (a, l, w, col) => h.at(x, y, 1, a, { seed: 33 }).piece([[-w, 1.6, 1], [w, 1.6, 1], [w * 0.5, -l, 1], [-w * 0.5, -l, 1]], col, { lift: 0.8, cut: 0.2, v: 0 }); hand(at ? 240 : 210, R * 0.5, rich ? 0.75 : 1.1, INK); hand(at ? 2 : 0, R * 0.78, rich ? 0.5 : 0.9, INK); h.dab(x, y, 0.9, 0.9, 0, RED, { v: 0.2, lift: 0.5, n: 8 });
  for (const [u, c] of [[2.2, 1], [7, 0], [11.8, 1]]) if (rich || c) h.piece(ell(u, 11.4, 1.9, 1.9, 0, 10), rich ? SOOT : INK, { v: 0.2, lift: 1.1 }); });

/* ---------- to Saturn ---------- */
mark('chiron', (h, at, rich) => { // the left half says one thing and the right half another
  const S = '#7d6a5c', ICE = '#bcd6da', w = h.at(8.6, 2, 1.04, at ? -34 : -4, { seed: 21 }); // the tail is new, and it wags
  w.piece([[-3, -6], [3, -6.4], [10.6, -8.6, 1], [6.4, -3], [11.4, -1, 1], [6, 1.6], [9, 6.4, 1], [2, 4.4], [-3, 5]], '#8fb4c2', { v: 0.05, lift: 1.6 }); w.piece([[-3, -3.6], [2.6, -4], [6.6, -5.4, 1], [4, -1.4], [7, -0.4, 1], [3.4, 1], [5, 3.6, 1], [0, 2.6]], '#e6efe8', { v: 0.15, lift: 1.2, ...chalk });
  const p = h.piece([[-18.6, 2], [-17.4, -7], [-11, -13], [-2.4, -13.6], [5.4, -11.4], [10.8, -5], [12, 3], [8, 10.6], [0.6, 14.4], [-8.6, 14], [-15.6, 9.6]], S, { v: 0.05, lift: 2.6, ...sponge }); shade(h, p, [[-24, 0], [-12, 4], [-7, 9], [2, 12], [12, 9], [12, 24], [-24, 24]], S, -0.4, sponge);
  h.on(p, () => { for (const [x, y, r] of rich ? [[-12.6, -2.6, 2.6], [-7.6, 6.4, 2], [-8, -9, 1.5], [-14.6, 5, 1.2]] : [[-11, -1, 3.2]]) crater(h, x, y, r, S); });
  h.on(p, () => { h.piece([[-1.4, -22, 1], [1.8, -12, 1], [-2.6, -7.4, 1], [1.6, -2, 1], [-2.8, 3, 1], [0.8, 8, 1], [-2.4, 13, 1], [0, 22, 1], [26, 22, 1], [26, -22, 1]], ICE, { v: 0.12, lift: 0.9, cut: 0.5, ...chalk }); h.flat([[-6, 8], [3, 8.4], [10, 4], [14, 2], [14, 22], [-6, 22]], ICE, { v: -0.3, ...chalk }); if (rich) for (const [x, y, a] of [[5, -6, 30], [6.6, 0.6, -20]]) h.at(x, y, 1, a).flat([[-1.8, 0], [0, -1], [1.8, 0], [0, 0.7]], '#e9f1ea', { v: 0.2 }); }); });
mark('ringlet', (h, at, rich) => { // it thought, why not
  const S = '#9a8579', t = at ? 6 : -15, r = h.at(0, 1, 1, t, { seed: 12 }), arc = (rx, ry, w, from, to) => { const p = []; for (let i = 0; i <= 12; i++) { const a = (from + (to - from) * i / 12) * D; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); } return raw(band(p, p.map(() => w)), { cut: 0.2 }); }, W = rich ? [1.5, 0.9] : [2.2, 0];
  r.piece(arc(19.2, 5.6, W[0], 176, 364), '#d8ccae', { v: -0.05, lift: 0.7 }); if (W[1]) r.piece(arc(15.9, 4.4, W[1], 176, 364), '#a9cdd8', { v: 0, lift: 0.6 });
  const p = h.piece([[-10.4, 3], [-11, -5.4], [-6, -12.4], [1, -14.4], [7.6, -11.6], [11.2, -4.4], [10.2, 4.6], [5.6, 11.4], [-2, 13.4], [-8, 9.8]], S, { v: 0.08, lift: 2.4, ...sponge }); shade(h, p, [[-20, -2], [-7, 3], [-3, 9], [4, 10.6], [12, 8], [12, 20], [-20, 20]], S, -0.4, sponge); h.on(p, () => { if (rich) for (const [x, y, q] of [[6.6, -8.6, 1.5], [-7.6, -5.8, 1.2]]) crater(h, x, y, q, S); });
  // chin up, eyes shut: it is being looked at
  for (const [x, y, w, k] of [[-4.2, -5.2, 2.7, 6], [3.4, -6.4, 2.9, -6]]) h.at(x, y, 1, k).slit(at ? [[-w, -0.4], [0, -0.7], [w, -0.4]] : [[-w, -0.5], [0, 0.6], [w, -0.5]], rich ? 1 : 1.7); if (at) for (const [x, y] of [[-3.6, -4.8], [4, -6]]) h.flat(ell(x, y, 0.95, 1, 0, 8), INK, { cut: 0, tk: 0 }); P.mouth(h, [[-2.6, -0.9], [0.2, -1.6], [3, -1.5]], rich ? 0.9 : 1.5);
  r.piece(arc(19.2, 5.6, W[0], -4, 184), '#efe2bf', { v: 0.15, lift: 1.8, ...chalk }); if (W[1]) r.piece(arc(15.9, 4.4, W[1], -2, 182), '#bcd6da', { v: 0.1, lift: 1.2 }); });

/* ---------- to Uranus ---------- */
mark('snowball', (h, at, rich) => { // somebody has left a carrot in it
  const S = '#e3ece8', p = h.piece([[-18.6, 3], [-18, -7], [-12.4, -15], [-3.4, -18.8], [6.6, -18], [14.6, -12.4], [18.8, -3.4], [18, 7], [12.4, 14.8], [3, 18.8], [-7.6, 17.8], [-15, 12]], S, { v: 0.08, lift: 2.8, torn: 0.4, ...chalk });
  shade(h, p, [[-26, -8], [-14, 0], [-8, 9], [3, 14], [16, 11], [16, 28], [-26, 28]], '#a9c3c9', 0, chalk); shade(h, p, [[-26, 3], [-14, 9], [-7, 15], [4, 18], [4, 28], [-26, 28]], '#86a7b2', 0, chalk);
  h.on(p, () => { for (const [x, y, w, a] of rich ? [[-8, -9.6, 3, -28], [8.4, 7.6, 3.4, 20], [-9.4, 5, 2.4, 40], [9.6, -10.4, 2.4, 34]] : [[-8, -8, 3.6, -28]]) h.at(x, y, 1, a).flat([[-w, 0.6], [0, -0.9], [w, 0.4], [0, 0.9]], '#a9c3c9', { v: 0.05, ...chalk }); });
  // it has gone in a bit crooked, and there is a crack round it
  if (rich) { h.slit([[1.4, -4.4], [-1, -8], [0.4, -11.4]], 0.8, { col: '#86a7b2' }); h.slit([[3.6, 2.6], [2.2, 6.4], [4, 9.4]], 0.7, { col: '#86a7b2' }); }
  h.on(p, () => h.flat(ell(1.6, -0.8, 3.9, 4, 0, 12), '#86a7b2', { cut: 0.4 })); const c = h.at(1.4, -0.8, 1, at ? 27 : 9, { seed: 71 }), k = c.piece([[-1, -3.2], [2, -3.5], [9, -1.9], [16.4, 0.3, 1], [8.6, 2.2], [1.6, 3.4], [-1, 2.8], [-1.8, 0]], '#d9782f', { v: 0.12, lift: 3 }); c.on(k, () => { c.flat([[-4, 0.8], [8, 0.6], [20, 0], [20, 6], [-4, 6]], '#d9782f', { v: -0.35 }); }); if (rich) for (const [x, l] of [[3.4, 1.3], [6.8, 1], [10, 0.7]]) c.slit([[x, -2.6 + x * 0.1], [x + 0.6, -2 + x * 0.1 + l]], 0.55, { col: '#8a4319' }); });

/* ---------- to Neptune ---------- */
mark('bench', (h, at, rich) => { // it has a view of nothing in particular
  const G = '#4f7a5a', IRON = '#35505a';
  // the lamp: six hundred times brighter than the Sun out here
  h.piece(band([[14.8, 18.6], [14.6, -6], [14.2, -11.6]], [1.9, 1.5, 1.4]), IRON, { v: 0.2, lift: 1.2 }); h.piece(quad(12.2, 17.4, 17.6, 19.2), IRON, { v: 0.1, lift: 0.8 }); h.piece([[10.8, -17, 1], [17.6, -17.2, 1], [16.4, -11, 1], [12, -10.8, 1]], GOLD, { v: 0.35, lift: 1.2 }); h.piece([[9.8, -16.6, 1], [14.2, -20, 1], [18.6, -16.8, 1]], IRON, { v: 0.25, lift: 1 }); if (rich) h.flat(quad(13.9, -17, 14.5, -11), IRON, { cut: 0, tk: 0 });
  for (const x of [-16.4, 6]) h.piece(raw(band([[x + 0.6, -4.4], [x + 1.6, 6.4], [x + 1.4, 18.4]], [1.7, 1.8, 1.8]), { cut: 0.3 }), IRON, { v: 0.1, lift: 1 });
  const plank = (y, w, k, v, d = 0) => h.piece([[-19.2 + d, y, 1], [10.8 + d, y - 0.7, 1], [10.9 + d, y + w - 0.7, 1], [-19.1 + d, y + w, 1]], G, { v, lift: 1.5, cut: 0.5 });
  if (rich) { plank(-4.4, 2.9, 1, 0.2, 0.2); plank(-0.6, 2.9, 1, 0.05, -0.2); plank(3.2, 2.7, 1, -0.05, 0.1); } else { plank(-4.4, 4.4, 1, 0.2); plank(1.4, 4, 1, 0); }
  h.piece([[-19, 8.4, 1], [11, 7.8, 1], [13, 10.6, 1], [-19.8, 11.4, 1]], G, { v: 0.4, lift: 2 }); if (rich) h.slit([[-18, 9.9], [-4, 9.8], [11, 9.2]], 0.4, { col: '#2c4a38' }); for (const x of [-17.6, 8.6]) h.piece(quad(x, 11, x + 2, 19), IRON, { v: 0.25, lift: 1 });
  // the note. The first one to sit down will be a toad
  const n = h.at(-4.4, -3.6, 1, at ? 31 : -5, { seed: 52 }); n.piece([[-6.4, -0.6, 1], [6.4, -0.9, 1], [6.3, 8.2, 1], [-6.2, 8.4, 1]], CREAM, { v: 0.25, lift: 2.2, ...chalk }); if (rich) { KIT.word(n, -4.1, 3.4, 3.2, 'WET', '#3b2f1f', { seed: 5, flat: 1, air: 8 }); KIT.word(n, -5.2, 7.2, 3, 'PAINT', '#3b2f1f', { seed: 9, flat: 1, air: 8 }); n.dab(0, 0, 0.8, 0.8, 0, STEEL, { v: 0.2, lift: 0.8, n: 7 }); } else for (const y of [2, 5]) n.flat(quad(-4, y, 4, y + 1.4), '#3b2f1f', { cut: 0.2, tk: 0 }); });
mark('halley', (h, at, rich) => { // it has a bag packed, and thirty-five years to go
  const S = '#dfe9e4', w = h.at(0, 0, 1, at ? 3 : 0, { seed: 81 });
  w.piece([[-13, -2], [-5, -9.4], [6, -14.4], [20, -19.6, 1], [12, -11.6], [18.4, -11, 1], [9.6, -5.4], [17.4, -2.4, 1], [6, 1.4], [-3, 8]], '#4f7f95', { v: 0, lift: 1.4 }); w.piece([[-12, -1], [-4, -7], [5, -11], [15.4, -15.4, 1], [8, -7.4], [13.4, -5.6, 1], [4, -1], [-4, 6]], '#8fb4c2', { v: 0.1, lift: 1.3 }); w.piece([[-10, 0], [-3, -4.6], [3, -7.4], [10.4, -10.4, 1], [4, -3.6], [-4, 3.6]], '#d3e2dd', { v: 0.15, lift: 1.1, ...chalk });
  const p = h.piece([[-18.4, 4], [-17.4, -2.4], [-12, -6.8], [-5, -5.6], [-0.8, -0.4], [-1, 6.4], [-5.6, 11.8], [-12.4, 12.4], [-17, 9.4]], S, { v: 0.1, lift: 2.4, ...chalk }); shade(h, p, [[-24, 2], [-14, 5], [-9, 9], [0, 8], [0, 20], [-24, 20]], '#a9c3c9', 0, chalk);
  for (const [x, y, r, k] of [[-13.4, 0.6, 2.8, -3], [-6.4, 0, 3, 2]]) { const e = h.at(x, y, 1, k); e.piece([[-r, 0, 1], [r, 0, 1], [r * 0.7, r * 0.6], [0, r * 0.8], [-r * 0.7, r * 0.6]], LILY, { v: 0.3, lift: 0, edge: 0 }); e.flat(ell(at ? r * 0.4 : -r * 0.36, r * 0.24, r * 0.32, r * 0.32, 0, 8), INK, { cut: 0, tk: 0 }); e.slit([[-r * 1.2, at ? -0.3 : 0], [0, at ? -0.5 : 0.1], [r * 1.2, at ? -0.3 : 0]], rich ? 0.9 : 1.6); } P.mouth(h, [[-12.4, 6.8], [-9.4, 6.6], [-6.6, 7]], rich ? 1 : 1.6);
  // and that is the bag
  const B = '#9a5a34', b = h.at(5.4, 11.4, 1, at ? 12 : 4, { seed: 61 }); b.piece(cutout([[-3.6, -5], [-2.8, -8.4], [2.8, -8.4], [3.6, -5]], [[-1.9, -5], [-1.5, -6.9], [1.5, -6.9], [1.9, -5]]), SOOT, { v: 0.2, lift: 1 }); const q = b.piece([[-8.4, -5.4, 1], [8.4, -5.6, 1], [8.8, 6.2, 1], [-8.6, 6.4, 1]], B, { v: 0.12, lift: 2.2 }); b.on(q, () => { b.flat(quad(-12, 1.8, 12, 9), B, { v: -0.3 }); for (const x of [-5.4, 4]) b.flat(quad(x, -8, x + 1.7, 9), '#5a3322', { v: 0.1, cut: 0.3 }); }); if (rich) { b.piece([[-1.8, -2.6, 1], [2.6, -3, 1], [2.8, 0.6, 1], [-1.6, 0.9, 1]], CREAM, { v: 0.2, lift: 0.7, ...chalk }); b.flat(quad(-0.8, -1.3, 1.8, -0.8), '#3b2f1f', { cut: 0, tk: 0 }); } });

/* ---------- what is behind them ---------- */
const BOX = [-104, -104, 104, 104], all = [[-112, -112, 1], [112, -112, 1], [112, 112, 1], [-112, 112, 1]], roll = { tex: 'roll', v: 0 };
const disc = (x, y, r, k = 0.5, n = 0) => { const m = n || Math.max(12, Math.min(80, Math.round(r * 0.9))), q = rnd(Math.round(r * 7 + x)); return Array.from({ length: m }, (_, i) => { const a = i / m * 2 * Math.PI, d = r + (q() - 0.5) * k; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }); };
const torn = (h, col, x0, y0, x1, y1, seed, w = 9) => { const n = 12, r = rnd(seed), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, p = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (r() - 0.5) * w + 4 * Math.sin(seed + t * 7); p.push([x0 + dx * t + nx * a, y0 + dy * t + ny * a]); } p.push([x1 + nx * 260, y1 + ny * 260, 1], [x0 + nx * 260, y0 + ny * 260, 1]); return h.piece(p, col, { lift: 1.4, ...roll }); };
const snip = (h, x, y, r, col, q) => h.flat([[-0.9, -0.5], [0.1, -1.05], [1, -0.35], [0.7, 0.75], [-0.4, 0.95]].slice(0, q() > 0.45 ? 5 : 4).map(([a, b]) => { const t = q() * 0.5 - 0.25; return [x + (a * Math.cos(t) - b * Math.sin(t)) * r * (0.8 + 0.4 * q()), y + (a * Math.sin(t) + b * Math.cos(t)) * r * (0.8 + 0.4 * q()), 1]; }), col, { tex: 'chalk' });
const stars = (h, n, seed, not = () => false) => { const q = rnd(seed); for (let i = 0, k = 0; i < n && k < 900; k++) { const a = q() * 6.283, d = Math.sqrt(q()) * 95, x = Math.cos(a) * d, y = Math.sin(a) * d; if (not(x, y)) continue; i++; snip(h, x, y, i % 9 === 0 ? 2 : i % 3 === 0 ? 1.3 : 0.85, i % 7 === 3 ? '#e8cd85' : i % 5 === 1 ? '#b4cfd6' : '#f1e8cf', q); } };
const rock = (h, x, y, r, seed, col = '#6f6f6c') => { const q = rnd(seed), p = h.piece(Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.3, d = r * (0.75 + 0.45 * q()); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]; }), col, { lift: 1, v: 0, ...sponge }); if (r > 4) h.on(p, () => h.flat([[x - r * 2, y], [x, y + r * 0.2], [x + r * 2, y + r * 0.4], [x + r * 2, y + r * 2], [x - r * 2, y + r * 2]], col, { v: -0.45 })); };
// The Sun: two papers of haze as long as it is near, and in the end only a snip.  The Earth: where he comes from
const sun = (h, x, y, r) => { if (r > 5) h.piece(disc(x, y, r * 2.3, r * 0.12), '#3a5a56', { lift: 0.8, ...roll }); if (r > 3) h.piece(disc(x, y, r * 1.6, r * 0.1), '#7f7f55', { lift: 0.8, ...roll }); h.piece(disc(x, y, r, 0.3), '#f3e3ae', { lift: 1, v: 0.2, tex: 'chalk' }); };
const earth = (h, x, y, r) => { const s = h.piece(disc(x, y, r, 0.2), '#5ea0ac', { lift: 0.8, v: 0.1 }); if (r > 2) h.on(s, () => { h.flat(disc(x - r * 0.3, y - r * 0.3, r * 0.5, 1), '#7fa04f', {}); h.flat(disc(x + r * 0.5, y + r * 0.3, r * 0.36, 1), '#7fa04f', {}); }); };
// Each on two sheets, darker from one to the next. s: the Sun, e: the Earth, n: how many stars, more: whatever else there is
const view = (id, cols, line, s, e, n, more = () => {}, not = []) => KIT.thing('view.' + id, { box: BOX, seed: 30 + n }, h => { h.piece(all, cols[0], { ...roll, lift: 0 }); for (let i = 1; i < cols.length; i++) torn(h, cols[i], -112, line[0] + i * 52 - 52, 112, line[1] + i * 46 - 46, 5 + n + i); const holes = [[s[0], s[1], s[2] * 2.6], [...e, 6], ...not]; stars(h, n, 40 + n, (x, y) => holes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r)); if (s[2] > 0) sun(h, ...s); more(h); earth(h, ...e); });
view('webb', ['#1b3a44', '#22474f', '#295258'], [6, -24], [70, -62, 10], [-78, 46, 6.4], 20, h => { h.piece(disc(-60, 62, 1.9, 0.2), '#e9deba', { lift: 0.8 }); });
view('eros', ['#193640', '#1f434c'], [40, 10], [-60, -64, 8.6], [-80, 42, 3.6], 26, h => { rock(h, 80, 38, 5, 3, '#8a6a50'); rock(h, 72, 52, 2.6, 8, '#8a6a50'); });
view('redcar', ['#17333d', '#1d3f49'], [-30, 26], [64, -68, 7.6], [-82, 40, 2.8], 28, h => { h.piece(disc(82, 24, 5.4, 0.4), '#b8593a', { lift: 1 }); });
view('otter', ['#162f39', '#1c3b45'], [60, 34], [-66, -58, 7], [-82, 40, 2.4], 24, h => { [[70, 60, 3.4], [80, 46, 2], [60, 74, 2.4], [84, -10, 1.6], [48, 82, 1.5], [-56, 72, 2.2], [-40, 84, 1.4]].forEach(([x, y, r], i) => rock(h, x, y, r, 5 + i, i % 2 ? '#8b7d6c' : '#77797a')); });
// closer to the Sun than anything else: here, and only here, it takes up a side of the sky
KIT.thing('view.parasol', { box: BOX, seed: 51 }, h => { h.piece(all, '#1b3038', { ...roll, lift: 0 }); [[118, '#33403a'], [98, '#5b4a35'], [80, '#9a5f33'], [64, '#d58a3c'], [50, '#f0c766']].forEach(([r, col], i) => h.piece(disc(116, -78, r, 4, 44), col, { lift: 1.5, ...roll })); stars(h, 12, 14, (x, y) => Math.hypot(x - 116, y + 78) < 124); earth(h, -82, 42, 1.9); });
view('vesta', ['#142b35', '#1a3741'], [18, 44], [-62, -62, 6], [-82, 38, 1.8], 30, h => { [[78, -34, 3.6], [86, 40, 2.4], [66, 68, 4.4], [-70, 70, 2]].forEach(([x, y, r], i) => rock(h, x, y, r, 11 + i)); });
view('ceres', ['#132832', '#18333d'], [-14, 30], [72, -56, 5], [-82, 38, 1.6], 34, h => { [[-80, -28, 2.6], [-70, 72, 3.4], [80, 54, 2], [40, 86, 2.4]].forEach(([x, y, r], i) => rock(h, x, y, r, 21 + i, '#6a7276')); });
// the line it goes round on
view('teapot', ['#12262f', '#17303a'], [52, 20], [-68, -54, 4.6], [-82, 38, 1.5], 30, h => { for (let i = 0; i < 13; i++) { const a = (-74 + i * 13.2) * D; h.at(-68 + Math.cos(a) * 128, -54 + Math.sin(a) * 128, 1, a / D + 90).flat([[-4.4, -0.6], [4.4, -0.7], [4.3, 0.6], [-4.4, 0.7]], '#86a09b', { cut: 0.3 }); } });
// what is on the wireless, on its way
view('hour', ['#11232c', '#162d37'], [30, 60], [62, -66, 3.8], [-82, 38, 1.4], 26, h => { for (let i = 0; i < 6; i++) { const r = 26 + i * 24, p = []; for (let k = 0; k <= 8; k++) { const a = (-52 + k * 11 + i) * D; p.push([-82 + Math.cos(a) * r, 38 + Math.sin(a) * r]); } h.piece(band(p, p.map((_, k) => 0.5 + 1.7 * Math.sin(Math.PI * k / 8)), { ends: [1, 1] }), i % 2 ? '#33565d' : '#2a4a52', { lift: 0.7, ...roll }); } });
view('chiron', ['#10212a', '#152a34'], [70, 10], [-60, -66, 3.2], [-82, 38, 1.3], 34, h => { [[74, -34, 1.4], [84, -20, 1], [66, -48, 1.1], [80, 6, 1.2], [88, -44, 0.9]].forEach(([x, y, r], i) => snip(h, x, y, r * 1.5, '#8fb4c2', rnd(i + 3))); });
view('ringlet', ['#0f1f28', '#142831'], [-26, 14], [70, 62, 2.6], [-82, 38, 1.2], 32, h => { const q = h.at(-64, -56, 1, -18); q.piece(band([[-16, -1], [0, -4], [16, -1]], [1.6, 1.6, 1.6]), '#a3946c', { lift: 0.6 }); q.piece(disc(0, 0, 8, 0.4), '#c9b27c', { lift: 1, v: 0.05 }); q.piece(band([[-16, -1], [0, 3.4], [16, -1]], [1.8, 2.2, 1.8], { ends: [1, 1] }), '#d8c89a', { lift: 0.9 }); }, [[-64, -56, 20]]);
// the first snow
view('snowball', ['#0f1e27', '#13262f', '#182e38'], [20, 48], [-70, -52, 2.2], [-82, 38, 1.1], 18, h => { const q = rnd(6); for (let i = 0; i < 40; i++) { const a = q() * 6.283, d = Math.sqrt(q()) * 96, x = Math.cos(a) * d, y = Math.sin(a) * d; if (Math.hypot(x + 70, y + 52) > 9 && Math.hypot(x + 82, y - 38) > 7) h.flat(disc(x, y, 1.1 + q() * 1.9, 0.5, 7), i % 3 ? '#d3e2dd' : '#a9c3c9', { tex: 'chalk' }); } });
view('bench', ['#0e1c24', '#12242d'], [84, 72], [-52, -68, 1.9], [-82, 38, 1], 9);
view('halley', ['#0e1b23', '#122129'], [-10, -52], [-74, -40, 1.7], [-82, 38, 1], 40, h => { const q = rnd(9); for (let i = 0; i < 14; i++) { const t = q(), x = 30 + t * 62, y = -34 - t * 40 + (q() - 0.5) * 34; snip(h, x, y, 0.8 + q(), '#6f97a5', q); } });
})(typeof self !== 'undefined' ? self : globalThis);
