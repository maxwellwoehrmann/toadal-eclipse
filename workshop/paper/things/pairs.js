/* TWO ODD FLIES THAT BELONG TOGETHER: the stage and the props of sixteen small plays. The flies are those of odd-a and odd-b, and the engine moves them.
   Units: 100 = one fly, as in drawFly. In the pond a fly is 66 px here on a telephone and 170 on a wide page, and in the Guide 32 to 50.
     pair.sheet            the stage: evening paper that has been folded twice, with her web on it. (0, 0) is where the two of them meet
     pair.flame            0..2, its foot at (0, 0), 50 high
     pair.slice            toast, the way it lies under the butter        pair.puddle   what the butter leaves behind
     pair.breath           0..4: straw by the mouth, rust at the end. It goes to the right
     pair.hat              its brim is at (0, 0)                          pair.dust     0 1
     pair.lance            along x, from -24 to 100                       pair.flag     0..3, hoisted at (0, 0), and it streams to the left
     pair.arrow.feathers .shaft .head   along x                           pair.banana   the middle of its bend is (0, 0): shown from its right end on, as far as he has come
     pair.stones           0 1: 100 wide is one of them                   pair.grass    170 long
     pair.gilt             the stonefly once more, in gold: it lies exactly on fly.stone.arms
     pair.lids.house .lord 0 half shut, 1 shut: they lie exactly on fly.house.arms and fly.lord.arms; .far on the small cuts
     pair.leg              0 1 the left one, up and down, 2 3 the right one. (0, 0) is the hip
     pair.speck 0..3       light that the ball has thrown                 pair.glint    0..2        pair.zed */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, FK = root.FLYKIT, O = root.ODDA, { ell, band } = K, { up } = FK, rng = K.rng || (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const LILY = C.lily, STRAW = C.straw, INK = '#12202a', SOOT = '#26333f', HOT = '#c9502c', WARM = '#e2853a', GLOW = '#f4d98c';
const fr = n => Array.from({ length: n }, (_, f) => ({ f }));
/* ---------- the stage ---------- */
const EVE = '#2b4f5e', EVELIT = '#325b69', EVEDARK = '#24434f', CORE = '#c9c4a6', SILK = '#cfd6cb';
KIT.thing('pair.sheet', { seed: 4, box: [-154, -118, 154, 146] }, h => {
  // cut in a hurry: no corner is square, and the scissors have been put down twice on every side
  const P = [[-149, -108, 1], [-40, -113, 1], [38, -110, 1], [147, -114, 1], [150, 12, 1], [147, 137, 1], [30, 134, 1], [-46, 140, 1], [-151, 135, 1], [-147, 16, 1]];
  h.piece(P.map(([x, y, z]) => [x * 1.012, y * 1.014, z]), CORE, { v: 0, lift: 3.4, edge: 0, tk: 0.3, cut: 0.7 });
  const S = h.piece(P, EVE, { v: 0, lift: 0.5, edge: 0.4, ek: 0.2, tex: 'roll', tk: 0.7, cut: 0.7 });
  // it has been in somebody's pocket: the four quarters of it do not take the light in the same way
  h.on(S, () => { h.flat([[1, -140, 1], [160, -140, 1], [160, 12, 1], [2, 14, 1]], EVELIT, { v: 0, tex: 'roll', tk: 0.7, cut: 0.3 }); h.flat([[-160, 15, 1], [2, 14, 1], [0, 160, 1], [-160, 160, 1]], EVEDARK, { v: 0, tex: 'roll', tk: 0.7, cut: 0.3 }); });
  // her web, as a drawing lies in a book: ten threads, and three times round. She has not measured it
  const r = rng(77), n = 10, A = Array.from({ length: n }, (_, i) => -0.2 + (i * Math.PI * 2) / n + (r() - 0.5) * 0.14), at = (i, q) => [Math.cos(A[(i + n) % n]) * q * 1.14, Math.sin(A[(i + n) % n]) * q * 0.88 + 4], T = (pts, w) => h.piece(band(pts, w, { ends: [1, 1] }), SILK, { raw: 1, v: -0.1, lift: 0.7, edge: 0, cut: 0, tk: 0 });
  h.on(S, () => { for (let i = 0; i < n; i++) T([at(i, 6), at(i, 112 + r() * 26)], 0.9); for (const q of [38, 64, 92]) for (let i = 0; i < n; i++) { if (q === 92 && i === 6) continue; const a = at(i, q * (0.96 + r() * 0.08)), b = at(i + 1, q), m = [(a[0] + b[0]) * 0.46, (a[1] + b[1]) * 0.46 + 0.4]; T([a, m, b], 0.8); } }); });
/* ---------- fire ---------- */
KIT.thing('pair.flame', { seed: 9, frames: fr(3) }, (h, o) => { const f = o.f || 0, s = [-4, 5, 1][f], t = [-46, -50, -43][f];
  h.piece([[-13, 0], [-19, -13], [-13, -27], [-12 + s, -37, 1], [-5, -28], [s, t, 1], [8, -27], [15 - s * 0.4, -34, 1], [18, -14], [13, 0], [0, 4]], HOT, { v: 0.1, lift: up(h, 1.6), edge: 0.7 });
  h.piece([[-8, 1], [-12, -10], [-6, -20], [s * 0.7, t * 0.68, 1], [7, -18], [12, -9], [8, 1], [0, 3]], WARM, { v: 0.1, lift: up(h, 0.9), edge: 0.5 });
  h.piece([[-4.6, 1.6], [-6.6, -6], [s * 0.4, t * 0.42, 1], [6.4, -6], [4.6, 1.6], [0, 2.6]], GLOW, { v: 0.1, lift: up(h, 0.6), edge: 0.4 }); });
// a flame that has been breathed out, seen from the side: round at the front, and what is left of it hangs behind
const LICK = [['#f7e6b4', '#fdf4d6', 15], ['#efc879', '#f7e0a4', 21], ['#e2853a', '#efaa5c', 28], ['#c9502c', '#dd7440', 35], ['#8a3a26', '#a9502f', 39]];
const TONGUES = [[[0.5, -0.86], [1.25, -0.24], [0.96, 0.52]], [[0.62, -0.78], [1.2, -0.02], [0.78, 0.66]], [[0.44, -0.9], [1.28, -0.34], [1.04, 0.4]], [[0.7, -0.84], [1.18, 0.06], [0.66, 0.74]], [[0.52, -0.8], [1.24, -0.2], [0.9, 0.6]]];
KIT.thing('pair.breath', { seed: 5, frames: fr(5) }, (h, o) => { const f = o.f || 0, [col, lit, r] = LICK[f], T = TONGUES[f], m = p => p.map(([x, y, z]) => [x * r, y * r, z]);
  const P = h.piece(m([[-1, 0.06], [-0.78, -0.38], [-0.2, -0.6], [...T[0], 1], [0.36, -0.36], [...T[1], 1], [0.42, 0.12], [...T[2], 1], [0.02, 0.6], [-0.66, 0.46]]), col, { v: 0.05, lift: up(h, 1.4), edge: 0.6 });
  h.on(P, () => h.flat(m([[-0.7, -1], [-0.3, -0.24], [0.2, -0.08], [1.5, -0.1], [1.5, -1.2]]), lit, { v: 0, tk: 0.4 })); });
/* ---------- breakfast ---------- */
KIT.thing('pair.slice', { seed: 3 }, h => { const P = h.piece([[-47, 34], [-46, 27, 1], [-38, 23], [-4, 21.6], [36, 23, 1], [46, 27.6], [47.4, 37], [45, 46, 1], [8, 48], [-32, 47.4, 1], [-45, 44]], '#8a5430', { v: 0.08, lift: up(h, 2), edge: 0.7, tex: 'sponge', tk: 0.8 });
  h.piece([[-41, 31], [-35, 26.6], [-2, 25], [34, 26.4], [41, 30.6], [34, 34.4], [0, 36], [-34, 35]], '#dcb67c', { v: 0.1, lift: 0, edge: 0.4, tex: 'sponge', tk: 0.9 }); h.on(P, () => { h.flat([[-60, 40], [-20, 43], [24, 43.4], [60, 38], [60, 60], [-60, 60]], '#6b3d25', { v: 0, tk: 0.5 }); for (const [x, y] of [[-22, 29], [-6, 32], [14, 28.6], [25, 31]]) h.dab(x, y, 1.6, 0.9, 4, '#b98a55', {}); }); });
KIT.thing('pair.puddle', { seed: 3 }, h => { const P = h.piece([[-70, 2], [-52, -6], [-24, -7.6], [6, -10], [38, -7], [57, -8.4], [71, -1], [52, 6], [30, 6.4], [12, 11], [-10, 8], [-34, 9.6], [-54, 6]], '#ead07f', { v: 0.02, lift: up(h, 1.6), edge: 0.8 }); h.on(P, () => h.flat([[-10, -20], [6, -5], [34, -1], [80, 2], [80, -20]], '#f6e6b0', { v: 0, tk: 0.4 })); h.piece(ell(84, 5, 5.6, 2.8, -6, 12), '#ead07f', { v: 0.2, lift: up(h, 1), edge: 0.5 }); });
/* ---------- for the horse ---------- */
KIT.thing('pair.hat', { seed: 6 }, h => { const D = '#1d2b36'; h.piece([[-25, -1], [-15, -5.4], [2, -6.4], [17, -5], [25.4, -0.6], [16, 5], [0, 6.6], [-17, 5]], D, { v: 0.12, lift: up(h, 1.6), edge: 0.7 });
  const P = h.piece([[-13.6, 0.6], [-15.6, -29.4, 1], [0, -32], [15.8, -30, 1], [13.2, 0.8, 1], [0, 3]], D, { v: 0.2, lift: up(h, 1.2), edge: 0.8 }); h.on(P, () => { h.flat([[4, -50, 1], [6, 10, 1], [40, 10], [40, -50]], '#33485a', { v: 0, tk: 0.4 }); h.flat([[-30, -9.4], [0, -7], [30, -9.2], [30, -1.6], [0, 0.6], [-30, -1.8]], '#7b3f33', { v: 0.05, tk: 0.4 }); }); h.piece(ell(0.2, -30.4, 14.8, 2.6, 0, 16), '#2b3c4a', { v: 0.1, lift: 0, edge: 0.5 }); });
KIT.thing('pair.dust', { seed: 2, frames: fr(2) }, (h, o) => { const A = o.f ? [[-15, 4], [-12, -6], [-3, -11], [8, -9], [15, -2], [12, 7], [2, 9], [-9, 9]] : [[-16, 3], [-14, -5], [-6, -7], [-1, -12], [9, -10], [11, -3], [17, 1], [12, 8], [-3, 8]]; const P = h.piece(A, '#d3c39a', { v: 0.05, lift: up(h, 1.2), edge: 0.6, torn: 0.8 }); h.on(P, () => h.flat([[-2, -20], [0, -4], [22, 1], [30, -20]], '#e9ddbb', { v: 0, tk: 0.4 })); });
/* ---------- for the saint ---------- */
KIT.thing('pair.lance', { seed: 8 }, h => { h.piece(band([[-24, 1], [20, -0.4], [60, 0.4], [92, 0]], [6.4, 5.8, 4.6, 3.6], { ends: [0, 0] }), '#d6bd80', { v: 0.12, lift: up(h, 1.4), edge: 0.7 }); h.piece([[86, -4.6, 1], [89, -5.6], [103, 0.4, 1], [88.6, 5, 1], [86.6, 3]], '#9aa7ad', { v: 0.25, lift: up(h, 1), edge: 0.6 });
  h.piece([[1, -7.4, 1], [6, -9], [12, -1], [7, 8.6], [1.4, 7, 1], [4, 0]], '#8a959c', { v: 0.1, lift: up(h, 1.2), edge: 0.6 }); });
KIT.thing('pair.flag', { seed: 7, frames: fr(4) }, (h, o) => { const f = o.f || 0, wave = x => 2.6 * Math.sin((-x / 42) * 5 + (f * Math.PI) / 2) * Math.min(1, -x / 14), X = [0, -8, -16, -25, -34, -43], a = X.map(x => [x, -29 + wave(x)]), b = X.map(x => [x, -1 + wave(x)]); a[0].push(1); b[0].push(1); a[5].push(1); b[5].push(1);
  const P = h.piece([...a, ...b.reverse()], LILY, { v: 0.05, lift: up(h, 1.6), edge: 0.8 }); h.on(P, () => { const R = '#b5332a', y = (x, d) => [x, -15 + wave(x) + d]; h.flat([...[4, ...X, -50].map(x => y(Math.min(0, x) + (x > 0 ? 4 : 0), -3.6)), ...[-50, ...X.slice().reverse(), 4].map(x => y(x, 3.6))], R, { v: 0.05, cut: 0.4, tk: 0.4 }); h.flat([[-18, -60, 1], [-25.4, -60, 1], [-25, 30, 1], [-17.6, 30, 1]], R, { v: 0.05, cut: 0.4, tk: 0.4 });
    // where it bends away it is darker
    const q = -12 - f * 9; h.flat([[q, -60, 1], [q - 8, -60, 1], [q - 9, 30, 1], [q - 1, 30, 1]], '#12202a', { v: 0, a: 0.13, cut: 0.2, tk: 0 }); }); });
/* ---------- time flies like an arrow, fruit flies like a banana ---------- */
KIT.thing('pair.arrow.shaft', { seed: 2 }, h => h.piece(band([[-100, 0.6], [-40, -0.5], [30, 0.6], [100, 0]], [5.2, 5.6, 5.2, 5], { ends: [0, 0] }), '#e4d3a4', { v: 0.1, lift: up(h, 1.4), edge: 0.8 }));
KIT.thing('pair.arrow.head', { seed: 2 }, h => { h.piece([[-8, -13, 1], [21, 0.6, 1], [-7, 13.6, 1], [-1.4, 0.4, 1]], '#8a979e', { v: 0.12, lift: up(h, 1.6), edge: 0.8 }); h.flat([[-6.4, 11.6, 1], [18, 0.8, 1], [-1, 0.8, 1]], '#66757f', { v: 0, tk: 0.3 }); });
KIT.thing('pair.arrow.feathers', { seed: 2 }, h => { for (const [x, col] of [[0, '#b5332a'], [11, LILY], [22, '#b5332a']]) { h.piece([[x + 9, -1.4, 1], [x - 5, -13.6, 1], [x - 13, -13, 1], [x - 2, -0.6, 1]], col, { v: 0.2, lift: up(h, 1), edge: 0.5 }); h.piece([[x + 9, 1.6, 1], [x - 4, 13.4, 1], [x - 12.6, 13.6, 1], [x - 2, 1, 1]], col, { v: -0.05, lift: up(h, 1), edge: 0.5 }); } });
KIT.thing('pair.banana', { seed: 5 }, h => { const n = 14, at = (a, q = 0) => [Math.cos(a) * (78 - q), Math.sin(a) * (72 - q)], th = i => 0.1 + (i / n) * (Math.PI * 0.88 - 0.1), fat = i => 3 + 17 * Math.pow(Math.sin((i / n) * Math.PI), 0.75), I = Array.from({ length: n + 1 }, (_, i) => i);
  const P = h.piece([...I.map(i => at(th(i))), ...I.slice().reverse().map(i => at(th(i), fat(i)))], '#dfc562', { v: 0.02, lift: up(h, 2), edge: 0.8, cut: 0.6 });
  h.on(P, () => { h.flat([...I.map(i => at(th(i), fat(i) * 0.55)), ...I.slice().reverse().map(i => at(th(i), fat(i) + 8))], '#efdf96', { v: 0, cut: 0.4, tk: 0.5 }); h.flat([...I.map(i => at(th(i), -4)), ...I.slice().reverse().map(i => at(th(i), fat(i) * 0.2))], '#b99c45', { v: 0, cut: 0.4, tk: 0.5 }); for (const [a, q, r] of [[1.1, 9, 1.8], [1.55, 7, 1.3], [1.9, 11, 2]]) { const [x, y] = at(a, q); h.dab(x, y, r * 1.6, r, 20, '#8a5f2e', {}); }
    h.flat([at(0, -9), at(0.2, -9), at(0.17, 20), at(0, 20)], '#5a3b2e', { v: 0, tk: 0.3 }); h.flat([at(Math.PI * 0.88 - 0.12, -9), at(Math.PI * 0.95, -9), at(Math.PI * 0.95, 20), at(Math.PI * 0.88 - 0.09, 20)], '#6f7a3a', { v: 0, tk: 0.3 }); }); });
/* ---------- Salisbury ---------- */
const STONE = '#8b9593', LITE = '#b4baaf', SHADE = '#64717a';
KIT.thing('pair.stones', { seed: 11, frames: fr(2) }, (h, o) => { const Q = o.f ? [[-13, -50, 1], [2, -52], [14, -49, 1], [16, -20], [14, 1, 1], [-14, 2, 1], [-16, -22]] : [[-14, -49, 1], [-1, -51.6], [12.6, -50, 1], [13, -26], [15.6, 1, 1], [-13, 2, 1], [-12.4, -24]];
  const P = h.piece(Q, STONE, { v: 0.02, lift: up(h, 1.8), edge: 0.8, tex: 'sponge', tk: 0.8 }); h.on(P, () => { h.flat(o.f ? [[4, -70, 1], [8, -30, 1], [5, 10, 1], [40, 10], [40, -70]] : [[5, -70, 1], [3, -36, 1], [8, 10, 1], [40, 10], [40, -70]], LITE, { v: 0, tex: 'sponge', tk: 0.8, cut: 0.5 }); h.flat(o.f ? [[-40, -70], [-9, -70, 1], [-10, -24, 1], [-6, 10, 1], [-40, 10]] : [[-40, -16], [-6, -13, 1], [2, 10, 1], [-40, 10]], SHADE, { v: 0, tex: 'sponge', tk: 0.8, cut: 0.5 }); h.dab(o.f ? -2 : -5, o.f ? -9 : -38, 2.6, 1.8, 10, '#a8a878', {}); }); });
KIT.thing('pair.grass', { seed: 13 }, h => { const r = rng(5), pts = [[-85, 5, 1]]; for (let x = -82; x < 84; x += 5.6) pts.push([x, -1 - r() * 2, 1], [x + 1.6 + r() * 2, -4 - r() * 5.4, 1]); pts.push([85, 4, 1], [40, 9], [-10, 8], [-50, 10]); const P = h.piece(pts, '#4f7a42', { v: 0.02, lift: up(h, 1.6), edge: 0.6 }); h.on(P, () => h.flat([[-90, 3], [-30, 1.4], [40, 3.4], [90, 1], [90, 20], [-90, 20]], '#3b6138', { v: 0, tk: 0.5 })); });
/* ---------- and what it was made of afterwards ---------- */
KIT.thing('pair.gilt', { seed: 8 }, (h, o) => O.lay(h, k => root.ODDB.stone(k, { ...o, gold: 1 }), o));
KIT.thing('pair.glint', { seed: 3, frames: fr(3) }, (h, o) => { const f = o.f || 0, a = [15, 17, 13][f], b = [12, 13, 16][f], q = 2.7; h.at(0, 0, 1, [4, -5, 9][f]).piece([[0, -a, 1], [q, -q, 1], [b, 0, 1], [q, q, 1], [0, a * 0.9, 1], [-q, q, 1], [-b, 0.6, 1], [-q, -q, 1]], '#fbf2d2', { v: 0.1, lift: up(h, 1), edge: 0.4, cut: 0.2, tk: 0.1 }); });
/* ---------- the upper house ---------- */
// a lid is the whole eye and a little more, so that there is no red round it, and where it shuts a knife has gone through
const lids = (h, L, col, lit, shut) => { for (const [x, y, r, t] of L) { const R = r + 1.6, P = h.piece(shut ? ell(x, y, R, R * 1.03, 0, 18) : [[x - R, y + 1.4], [x - R * 0.8, y - R * 0.64], [x, y - R * 1.02], [x + R * 0.82, y - R * 0.62], [x + R, y + 0.6], [x + R * 0.5, y + 3.6], [x - R * 0.5, y + 4]], col, { v: 0.12, lift: up(h, 1), edge: 0.6, cut: 0.4 });
  h.on(P, () => h.flat([[x - R * 0.1, y - R * 1.4], [x + R * 0.36, y - R * 0.2], [x + R * 1.5, y + R * 0.24], [x + R * 1.5, y - R * 1.5]], lit, { v: 0, tk: 0.4 })); if (shut) h.slit([[x - R * 0.74, y + R * 0.12 - t], [x - R * 0.3, y + R * 0.5], [x + R * 0.28, y + R * 0.52], [x + R * 0.76, y + R * 0.1 + t]], 1.7, { col: INK }); } };
const EYES = { house: [[[-10.8, -5.4, 10.6, 0.4], [11.4, -6.8, 11, 0]], '#cdb27c', '#e6d3a2', [[-12.4, -3, 12.8, 0.4], [13, -4.6, 13.4, 0]]], lord: [[[-12.4, -18, 11.8, 0.4], [13.4, -19.6, 12.2, 0]], '#6b4a78', '#82608e', [[-12, -11, 13, 0.4], [13, -12, 13.6, 0]]] };
for (const id in EYES) { const [near, col, lit, far] = EYES[id]; KIT.thing('pair.lids.' + id, { seed: 5, frames: fr(2) }, (h, o) => lids(h, near, col, lit, o.f)); KIT.thing('pair.lids.' + id + '.far', { seed: 5, frames: fr(2) }, (h, o) => lids(h, far, col, lit, o.f)); }
KIT.thing('pair.zed', { seed: 4 }, h => h.piece([[-9, -11, 1], [9.6, -11.6, 1], [9.4, -6.6, 1], [-1.4, 6, 1], [9.8, 5.4, 1], [10, 11, 1], [-10, 11.6, 1], [-9.8, 6.6, 1], [1.4, -6.2, 1], [-9.2, -5.8, 1]], LILY, { v: 0.1, lift: up(h, 1.4), edge: 0.7 }));
/* ---------- he did not move his arms ---------- */
const shoe = (h, x, y, a) => { const q = h.at(x, y, 1, a); q.piece([[-5.6, -4, 1], [4, -5], [8, 0], [14, 2.4], [14.6, 6, 1], [2, 6.6], [-1, 5.4, 1], [-2, 8, 1], [-6.4, 7.6, 1]], INK, { v: 0.12, lift: up(h, 1), edge: 0.8 }); q.piece([[1.6, -3.4, 1], [6.6, -2.4, 1], [6.4, 1.8, 1], [1.4, 1, 1]], '#c3cccb', { v: 0.2, lift: up(h, 0.6), edge: 0.4 }); };
KIT.thing('pair.leg', { seed: 12, frames: fr(4) }, (h, o) => { const f = o.f || 0, s = f < 2 ? -1 : 1, down = f % 2, leg = p => { h.piece(band(p, [7, 6, 5.4], { ends: [0, 0] }), SOOT, { v: 0.2, lift: up(h, 1), edge: 0.6 }); };
  if (down) { leg([[0, -4], [s * 5, 14], [s * 3, 30]]); const [x, y] = [s * 3, 33]; s > 0 ? shoe(h, x, y, 4) : h.at(x, y, 1, 0).at(0, 0, 1, -8), s < 0 && (h.piece([[x + 5, y - 4, 1], [x - 4, y - 5], [x - 8, y], [x - 14, y + 2.6], [x - 14.4, y + 6.4, 1], [x - 2, y + 6.6], [x + 1.4, y + 5.4, 1], [x + 2, y + 8, 1], [x + 6, y + 7.6, 1]], INK, { v: 0.12, lift: up(h, 1), edge: 0.8 }), h.piece([[x - 1.6, y - 3.6, 1], [x - 6.4, y - 2.4, 1], [x - 6.2, y + 1.8, 1], [x - 1.4, y + 1, 1]], '#c3cccb', { v: 0.2, lift: up(h, 0.6), edge: 0.4 })); }
  else { leg([[0, -4], [s * 21, 7], [s * 13, 21]]); const [x, y] = [s * 11, 24], m = p => p.map(([a, b, z]) => [x + s * a, y + b, z]); h.piece(m([[7, -4, 1], [-3, -5], [-8, -1], [-15, 6], [-13, 10, 1], [-3, 6.4], [1, 5, 1], [2.6, 7.4, 1], [7, 6, 1]]), INK, { v: 0.12, lift: up(h, 1), edge: 0.8 }); h.piece(m([[-0.6, -3.4, 1], [-5.6, -1.6, 1], [-4.6, 2.4, 1], [0.2, 1, 1]]), '#c3cccb', { v: 0.2, lift: up(h, 0.6), edge: 0.4 }); } });
KIT.thing('pair.speck', { seed: 6, frames: fr(4) }, (h, o) => { const f = o.f || 0; h.flat([[[-5, -3, 1], [4, -4, 1], [5.4, 2.4, 1], [-4, 3.6, 1]], [[-4, -2.6, 1], [5, -3, 1], [4, 3.2, 1], [-5, 2.4, 1]], [[-5.4, -1.6, 1], [2.6, -3.8, 1], [5, 2, 1], [-3, 3.8, 1]], [[-3.6, -3, 1], [4.4, -2.4, 1], [3.6, 3, 1], [-4.6, 2.6, 1]]][f], ['#cfe0da', '#f1ead0', '#dfe6e2', '#b9d3d0'][f], { v: 0, cut: 0.3, tk: 0.2 }); });
})(typeof self !== 'undefined' ? self : globalThis);
