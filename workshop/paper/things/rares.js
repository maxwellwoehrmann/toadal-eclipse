/* RARES: what goes with the rare ones and the giga frogs on the page, and on the round buttons on the water (js/paper-rares.js).
     sign.giga.<kind>, sign.verb.<blood>   what each of them can do. 40 by 40, (0, 0) in the middle. Seen at 20 px on a button and at 48 on a page: two or three pieces, light on dark
     blood.<id>                            a drop with its sign cut out of it
     rare.lily.<0 .. 5>                    how rare: a water lily, with more petals every time. The middle of it is bare, for a number
     rare.stump                            somewhere to stand if you are in charge. rare.moon: behind somebody nobody has ever heard of
   All of it on one sheet: node workshop/paper/kit/bake.js workshop/paper/bake/rares.json --out workshop/paper/out --name rares --density 2,3 --q 84,72 */
(function (root) {
'use strict';
const I = require('./icons-0.js'), K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, { ell, band, ring } = K, { icon, bug, head } = I, TAU = Math.PI * 2;
const INK = '#14262e', CREAM = C.cream, LILY = C.lily, STRAW = C.straw, GOLD = C.gold, PINK = C.tongue, RED = '#c93d26', chalk = { tex: 'chalk', tk: 0.5 };
const shade = (h, p, pts, col, v = -0.4, o = {}) => h.on(p, () => h.flat(pts, col, { v, ...o })), under = [[-30, 6], [-10, 8], [6, 7], [30, 3], [30, 30], [-30, 30]];
const at = (a, r, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
const BOLT = [[4, -20, 1], [-9, 2.4, 1], [-1.6, 2, 1], [-6, 20, 1], [10, -4.4, 1], [2.4, -4, 1], [10.4, -20, 1]];
const put = (pts, x, y, k) => pts.map(([a, b, s]) => (s ? [x + a * k, y + b * k, 1] : [x + a * k, y + b * k]));

/* ---------- the giga frogs ---------- */
icon('sign.giga.common', h => { // all of them at once, and one fly
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; h.piece(band([at(a, 20.6), at(a + 0.05, 14), at(a, 7)], [5.4, 4.4, 6]), PINK, { v: 0.05, lift: 1 }); }
  bug(h, 0, 0, 25, 0); });
icon('sign.giga.peeper', h => { // a note, and a ring that has got there
  h.piece(ring(ell(0, 0, 18.4, 18.4, 0, 20), 3), STRAW, { v: 0.1, lift: 1.6 });
  h.piece([[-1, -11.4, 1], [2, -11.8, 1], [8.6, -6], [8, -0.6], [5.4, -4], [2, -5.4, 1], [2, 7], [-1.6, 10.6], [-7.4, 10], [-8.6, 6], [-5, 2.6], [-1, 3.4, 1]], LILY, { v: 0.1, lift: 1.4 }); });
icon('sign.giga.redeye', h => { // it has just been opened
  h.piece(ell(0, 0, 18.6, 18, 0, 17), '#4f8446', { v: 0.05, lift: 1.8 }); h.piece(ell(0, 0, 14.6, 14.2, 0, 16), '#d8391b', { v: 0.1, lift: 0.6 }); h.flat([[0, -12], [3.6, -4], [3.4, 5], [0, 12], [-3.4, 4], [-3.6, -5]], INK, { cut: 0.2 }); h.dab(5.6, -6, 3, 2.7, 0, LILY, { lift: 0.4, n: 9 }); });
icon('sign.giga.bullfrog', h => { // most of a bullfrog is mouth
  head(h, 0, 0, 40, { who: 'bullfrog', arg: { open: 1, eyes: 0.18 } }); });
icon('sign.giga.dart', h => { // one has it from the other
  h.piece([[-14, 11, 1], [-3.4, 8.4, 1], [-8.4, -1.6, 1], [3, -3.4, 1], [-1, -13.6, 1], [14, -13, 1], [6.4, -9.6, 1], [11, 1, 1], [0.6, 2.6, 1], [5, 12.4, 1], [-12, 15.4, 1]], '#6fb6d8', { v: 0.15, lift: 1.6 }); bug(h, -11.4, 12, 18, -14); bug(h, 11.6, -12.4, 18, 14); });
icon('sign.giga.surinam', h => { // a back, a window with the light on, and somebody who has just left by it
  const p = h.piece([[-20, 19], [-18, 9], [-9, 3.6], [3, 2.8], [14, 5.6], [20, 12], [20.4, 20], [0, 21]], '#8f6a50', { v: 0.1, lift: 2 }); shade(h, p, under.map(([x, y]) => [x, y + 8]), '#8f6a50');
  h.hole(ell(0, 9.6, 7.4, 3.8, 0, 13), q => q.flat([[-20, 0], [20, 0], [20, 20], [-20, 20]], GOLD, { cut: 0, tk: 0.3 }), { deep: 1.2, col: '#5a3b2e' });
  head(h, 0, -8.4, 21, { who: 'common' }); });
icon('sign.giga.wood', h => { // it has stopped
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU / 2 + 0.52; h.piece(band([at(a, 19), at(a, 0), at(a, -19)], [3.4, 3.8, 3.4]), '#cfe6ea', { v: 0.12, lift: 1.4 }); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52, m = at(a, 9.4); h.piece(band([at(a + 0.42, 16), m, at(a - 0.42, 16)], [2.8, 3.2, 2.8]), '#e6f2f0', { v: 0.12, lift: 0.6 }); } });
icon('sign.giga.cane', h => { // the leaf, and where the light has stopped
  const wedge = (a, b, r, n = 7) => [[0, 0, 1], ...Array.from({ length: n + 1 }, (_, i) => { const p = at(a + ((b - a) * i) / n, r); return i && i < n ? p : [...p, 1]; })];
  h.piece(wedge(0.9, 0.9 + TAU * 0.88, 19, 16), '#6f9a3d', { v: 0.05, lift: 2 }); h.piece(wedge(-1.95, -1.1, 18, 4), GOLD, { v: 0.15, lift: 0.8 }); bug(h, 0, 1.4, 24, 0); });
icon('sign.giga.spadefoot', h => { // it only takes a bit of rain
  h.piece(put(BOLT, 2, 8, 0.72), GOLD, { v: 0.12, lift: 1.4 }); const p = h.piece([[-18.6, 1.4], [-19.4, -5], [-14, -9.4], [-10, -9.6], [-6, -17], [3, -18.4], [9, -12.6], [15, -11.8], [19.4, -5.4], [17.6, 1], [6, 2.4], [-8, 1.6]], '#a9bcc2', { v: 0.12, lift: 2 }); shade(h, p, [[-30, -4], [-12, -3], [2, -5], [30, -3], [30, 12], [-30, 12]], '#a9bcc2', -0.3); });
icon('sign.giga.glass', h => { // the edge of it can be felt, and not seen
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; h.piece(band([at(a - 0.2, 18.6), at(a, 19), at(a + 0.2, 18.6)], [2.6, 3, 2.6]), '#d8ecee', { v: 0.1, lift: 0.8 }); }
  const p = h.piece([[0, 12.6, 1], [-8, 4.4], [-11.6, -2], [-10.4, -8], [-5.2, -9.8], [0.2, -5.6, 1], [5.6, -10], [10.8, -7.4], [11.6, -1], [7.4, 5.6]], RED, { v: 0.1, lift: 1.4 }); shade(h, p, [[-20, -4], [-7, -1], [-4, 4], [1, 7.6], [0, 20], [-20, 20]], RED); });
icon('sign.giga.flying', h => { // down, by way of the air
  I.put(h, 'flying.glide', 0, 4.4, 41); for (const [x, y] of [[-9, -14], [0, -16.4], [9, -14]]) h.piece(band([[x, y - 3.6], [x + 0.8, y], [x, y + 3.8]], [2, 2.4, 2]), LILY, { v: 0.1, lift: 0.7 }); });
icon('sign.giga.purple', h => { // nobody knows what is in there. That is what it is good at
  const p = h.piece([[-17, -6, 1], [17, -7, 1], [18.4, 4], [14, 16], [3, 18.6], [-12, 17], [-18.4, 7]], '#7d523c', { v: 0.05, lift: 2.2 }); shade(h, p, [[-30, 6], [-12, 9], [2, 13], [30, 8], [30, 30], [-30, 30]], '#7d523c');
  h.piece([[-19.6, -4], [-19, -10], [-14.6, -10.6], [-13, -17, 1], [-9, -11], [-4, -19, 1], [-1, -11.6], [5, -17.6, 1], [7, -11], [13, -16, 1], [14.6, -9.6], [19.4, -9], [19.6, -3.6], [12, -1], [6, -3.4], [-3, 0], [-10, -3]], '#7fa648', { v: 0.12, lift: 1.2 });
  h.piece(band([[-3.8, 4.4], [-0.6, 1.8], [3.2, 4], [1.6, 7.4], [0, 10]], [2.6, 3, 3, 2.8, 2.6]), CREAM, { v: 0.1, lift: 0.6 }); h.dab(0, 14, 1.7, 1.6, 0, CREAM, { lift: 0.4, n: 8 }); });
icon('sign.giga.goliath', h => { // three times is luck. More than that is Goliath
  const hop = (x0, x1, y, up, u = 1) => { const n = 7, p = Array.from({ length: n + 1 }, (_, i) => { const k = (i / n) * u; return [x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * up]; }); h.piece(band(p, p.map(() => 2.7)), LILY, { v: 0.1, lift: 1 }); };
  for (const [x, w] of [[-8.6, 7], [6.4, 6]]) h.piece(ring(ell(x, 15.4, w, 2.8, 0, 13), 1.6), '#9fcbd6', { v: 0.1, lift: 0.6 }); hop(-20.4, -8.6, 14, 9); hop(-8.6, 6.4, 14, 12); hop(6.4, 27, 14, 20, 0.4);
  const p = h.piece([[3, -11], [8, -17], [16, -18], [20, -13], [16, -7], [7, -5.4]], '#8f999c', { v: 0.1, lift: 1.8 }); shade(h, p, [[-4, -10], [8, -9.6], [15, -11], [24, -14], [24, 0], [-4, 0]], '#8f999c'); });
icon('sign.giga.clawed', h => { // once more. The second one is a copy
  const hand = (x, y, t, k, col, v) => h.at(x, y, k, t).piece([[-3.4, 20, 1], [-3.6, 7], [-8, 2], [-13, -4.6, 1], [-6.4, -2], [-7, -13.6, 1], [-2.8, -4], [0.4, -17, 1], [2.4, -4], [7.4, -12.4, 1], [6.6, -1], [4.4, 7], [3.6, 20, 1]], col, { v, lift: 1.7 });
  hand(9.4, -1.6, 16, 0.9, '#d5d8c6', 0.1); hand(-6.4, 0.6, -10, 1, '#8a9778', 0.05); });

/* ---------- what is in the blood, once it does something ---------- */
icon('sign.verb.storm', h => { // the whole sky, in one place
  h.piece(put(BOLT, 1.4, 5, 0.86), GOLD, { v: 0.15, lift: 1.6 }); const p = h.piece([[-19, -1], [-20, -8], [-14.4, -12], [-9, -11], [-5, -19], [5, -19.6], [9.4, -14], [16, -14], [20, -7.4], [17.4, -0.6], [7, 0.6], [-6, -1]], '#5a6aa8', { v: 0.1, lift: 2 }); shade(h, p, [[-30, -6], [-12, -5], [2, -7], [30, -5], [30, 12], [-30, 12]], '#5a6aa8', -0.4); });
icon('sign.verb.frost', h => { // whoever is in it is fine, only later
  const p = h.piece([[-2, -20, 1], [8.6, -13.4, 1], [12.4, 3, 1], [5.4, 18.4, 1], [-5, 19.4, 1], [-12.6, 6, 1], [-11.4, -10.6, 1]], '#8fc6d8', { v: 0.1, lift: 2.2 }); h.on(p, () => { h.flat([[-2, -21, 1], [2, -8, 1], [-1, 9, 1], [-5, 21, 1], [-20, 8, 1], [-18, -14, 1]], '#6aa6bf', { cut: 0 }); h.flat([[-2, -21, 1], [2, -8, 1], [13, -12, 1]], '#d6eef0', { cut: 0 }); h.flat([[2, -8, 1], [13, 3, 1], [5, 19, 1], [-1, 9, 1]], '#a9d8e2', { cut: 0 }); });
  h.piece([[12.6, 6, 1], [17.4, 9.4, 1], [15, 18, 1], [10, 17, 1]], '#b9dfe6', { v: 0.1, lift: 1.2 }); });
icon('sign.verb.ember', h => { // it has caught
  const p = h.piece([[1, -20.4, 1], [5.6, -10], [11, -5.4], [13.6, 4.6], [9.4, 15], [0, 19], [-10, 15.4], [-13.6, 5.4], [-10, -3.4], [-7.4, -9.4, 1], [-3.6, -5.4], [-0.6, -12]], '#d8492a', { v: 0.05, lift: 2.2 }); h.on(p, () => h.flat([[-15, -8], [-9, -1], [-8.6, 8], [-3, 14], [-6, 24], [-24, 20]], '#a83220', { cut: 0.6 }));
  h.piece([[1.4, -7, 1], [5.6, 1], [8, 8], [4, 15], [-2.4, 15.6], [-7.4, 10], [-5.4, 3], [-2, 1]], '#e8883c', { v: 0.12, lift: 0.8 }); h.piece([[0.4, 4.6, 1], [3.8, 10], [1.4, 15], [-2.6, 14.4], [-3.4, 9.6]], '#f3d98c', { v: 0.12, lift: 0.5 }); });
icon('sign.verb.moon', h => { // they go to the light
  const p = h.piece(ell(0, 0, 18.4, 18.4, 0, 19), '#d9d2ee', { v: 0.1, lift: 2.2, ...chalk }); shade(h, p, [[-26, -4], [-13, 2], [-5, 11], [8, 15], [20, 12], [20, 26], [-26, 26]], '#d9d2ee', -0.22); for (const [x, y, a] of [[-5.6, -5.4, 20], [6.6, 0, -18], [-2.4, 8.4, 8]]) bug(h, x, y, 14.6, a); });
icon('sign.verb.gold', h => { // it rings
  for (const [x, y, r] of [[-5, 5, 13.6], [7.4, -6.4, 11.8]]) { const p = h.piece(ell(x, y, r, r, 0, 17), GOLD, { v: 0.1, lift: 1.8 }); shade(h, p, [[x - 30, y - 2], [x - 8, y + 2], [x, y + 8], [x + 30, y + 7], [x + 30, y + 30], [x - 30, y + 30]], GOLD, -0.3); h.piece(ring(ell(x, y, r * 0.74, r * 0.74, 0, 15), 1.5), '#c98a1e', { v: 0, lift: 0.3 }); } });
icon('sign.verb.moss', h => { // whatever it touches comes up
  h.piece(band([[-1.6, 20], [-1, 12], [2, 2]], [3, 2.8, 2.6]), '#5d7f3a', { v: 0.1, lift: 1.2 }); h.piece([[-1.4, 17], [-9, 15], [-15.6, 8.6, 1], [-7, 8.4], [-2, 12.6]], '#7fa648', { v: 0.12, lift: 1.2 }); h.piece([[-0.6, 18.6], [6, 11.4], [14.4, 9.6, 1], [10.6, 16.6], [3, 19.6]], '#6f9a3d', { v: 0.1, lift: 1.2 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.1; h.piece(band([at(a, 4, 2.4, -6), at(a, 9.4, 2.4, -6), at(a, 14, 2.4, -6)], [3, 5.2, 3.4]), LILY, { v: 0.12, lift: 0.9 }); } h.piece(ell(2.4, -6, 5, 4.8, 0, 12), GOLD, { v: 0.12, lift: 0.8 }); });

/* ---------- blood: a drop, and its sign cut out of it, so that whatever is behind can be seen in it ---------- */
const DROP = [[0.6, -19.6, 1], [5, -12], [11, -4.4], [13.4, 4], [11.6, 12], [5.4, 17.4], [-3, 18.4], [-10.6, 14], [-13.6, 6], [-11.6, -3.4], [-5, -11.6]];
const BLOOD = { storm: '#7f9cdc', frost: '#a9dbe8', ember: '#e88a4c', moon: '#d5cdf0', gold: '#efc04c', moss: '#8fb455' };
const SIGNS = {
  storm: h => h.flat(put(BOLT, 0, 4, 0.62), INK, { cut: 0 }),
  frost: h => { for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.52; h.flat(band([at(a, 10.4, 0, 4), [0, 4], at(a, -10.4, 0, 4)], [2.4, 2.6, 2.4]), INK, { cut: 0 }); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; h.flat(band([at(a + 0.5, 9, 0, 4), at(a, 5.6, 0, 4), at(a - 0.5, 9, 0, 4)], [1.8, 2, 1.8]), INK, { cut: 0 }); } },
  ember: h => h.flat([[0.6, -8, 1], [4, -1], [8, 4], [7, 10.6], [1, 14.4], [-5.6, 12.6], [-8, 6.6], [-5.4, 0.6, 1], [-2.6, 2.6]], INK, { cut: 0 }),
  moon: h => h.flat([[4.4, -5.4, 1], [-3, -5], [-8.4, 0], [-9, 7], [-4.4, 12.6], [3, 13.4], [7.6, 9.6, 1], [1.4, 8.6], [-2, 4], [-0.6, -1.4]], INK, { cut: 0 }),
  gold: h => h.flat([[0, -7.4, 1], [2.6, 1.4], [10.4, 4, 1], [2.6, 6.6], [0, 15, 1], [-2.6, 6.6], [-10.4, 4, 1], [-2.6, 1.4]], INK, { cut: 0 }),
  moss: h => { h.flat(band([[0.4, 14.4], [0, 9], [0.4, 4]], [2.8, 2.4, 2]), INK, { cut: 0 }); h.flat([[0, 7.4], [-6, 6.6], [-10, 0.4, 1], [-3.6, 0.6]], INK, { cut: 0 }); h.flat([[0.4, 5.4], [3.4, -2], [10, -4, 1], [7.4, 3.6]], INK, { cut: 0 }); }
};
for (const id in BLOOD) icon('blood.' + id, h => { const col = BLOOD[id], p = h.piece(DROP, col, { v: 0.08, lift: 2.2 }); shade(h, p, [[-20, 2], [-9, 8], [-3, 14], [8, 15], [20, 10], [20, 26], [-20, 26]], col, -0.28); SIGNS[id](h); });

/* ---------- how rare ---------- */
const TIER = ['#9cc06a', '#86b9d2', '#ae9ad4', '#efb137', '#e2803a', '#efe3bd'];
TIER.forEach((col, t) => icon('rare.lily.' + t, h => {
  const n = 5 + t, petal = (a, r, w, v) => h.at(0, 0, 1, (a * 180) / Math.PI).piece([[0, -r, 1], [w, -r * 0.62], [w * 0.8, -r * 0.24], [0, 0], [-w * 0.8, -r * 0.24], [-w, -r * 0.6]], col, { v, lift: 1.2, turn: 20 });
  for (let i = 0; i < n; i++) petal((i / n) * TAU, 19.6, 27 / n + 1.6, -0.3); for (let i = 0; i < n; i++) petal(((i + 0.5) / n) * TAU, 14.6, 23 / n + 1.6, 0.12);
  h.piece(ell(0, 0, 8.6, 8.4, 0, 14), LILY, { v: 0.1, lift: 0.8, ...chalk }); }));

/* ---------- where somebody stands ---------- */
KIT.thing('rare.moon', { box: [-20, -20, 20, 20], seed: 9 }, h => { const p = h.piece(ell(0, 0, 19.4, 19.4, 0, 22), '#efe3b8', { v: 0.1, lift: 1.4, ...chalk }); h.on(p, () => { for (const [x, y, r] of [[-10, -6, 3.6], [9.6, -9, 2.6], [12.6, 3, 3], [-13.4, 4.6, 2.2], [2, 13, 3.4]]) h.flat(ell(x, y, r, r * 0.86, 0, 11), '#d8c78e', { cut: 0.3, ...chalk }); }); });
// 0, 0 is the middle of the top of it, and it is a hundred wide there
KIT.thing('rare.stump', { box: [-68, -16, 68, 46], seed: 5 }, h => {
  const B = '#7d5a3e', p = h.piece([[-50, -1], [-50, 12], [-53, 26], [-66, 35], [-56, 40], [-38, 37], [-28, 43], [-10, 40], [4, 45], [20, 40], [34, 43], [48, 38], [64, 36], [54, 26], [50, 12], [50, -1], [0, -6]], B, { v: 0.05, lift: 2.6 });
  h.on(p, () => { h.flat([[-80, -8], [-26, -8], [-29, 14], [-27, 30], [-32, 60], [-80, 60]], B, { v: -0.45 }); h.flat([[26, -8], [80, -8], [80, 60], [31, 60], [28, 32], [30, 14]], B, { v: 0.35 }); });
  for (const [x, y, l] of [[-36, 16, 14], [-14, 19, 16], [9, 17, 13], [39, 15, 13]]) h.slit([[x, y], [x + 1, y + l / 2], [x - 0.6, y + l]], 1.5, { col: '#4a3226' });
  h.piece(ell(0, 0, 50.6, 13, 0, 24), '#dcc08a', { v: 0.12, lift: 1.8 }); for (const [k, x] of [[0.74, -1], [0.48, -2], [0.2, -3]]) h.flat(ring(ell(x, 0, 50.6 * k, 13 * k, 0, 20), 1.3), '#b08a56', { cut: 0.2 });
  for (const [x, y, r, col] of [[-49, 4, 6.6, '#7fa648'], [-41, 8.6, 7.6, '#6f9a3d'], [-31, 11, 5.4, '#7fa648']]) h.piece(ell(x, y, r, r * 0.8, 0, 11), col, { v: 0.1, lift: 1 }); });
})(typeof self !== 'undefined' ? self : globalThis);
