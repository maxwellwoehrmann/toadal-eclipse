/* GIRAFFE: the one on the far bank, all of it, and something to eat for it where nothing grows. One unit = a thousandth of the pond (U). (0, 0) is the ground between its hooves.
     giraffe.body, giraffe.neck (its root at (0, 0), straight up), giraffe.head (where the neck ends is (0, 0)): chew, leaf, front (looks at you), away (looks somewhere else)
     tree.<pond>: (0, 0) is where it comes out of the ground. What it eats from is on the left, 100 to 120 above the ground
   It has no tongue. Seen from 45 px (a telephone) to 130 px high: no small things. */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, P = root.PARTS, T = root.TREES, { ell, band } = K, { arm, sheet, raw } = root.LIMBS;
const G = '#d9b25c', S = '#9a5a2c', OAK = '#6b4230', PALE = '#ecd9a4', INK = '#12202a', LEAF = '#7f9f45', SNOW = '#e6e9e2', t = { tk: 0.4 }, sponge = { tex: 'sponge', tk: 0.7 };
const patches = (h, list) => { for (const p of list) h.flat(p, S, { v: 0, cut: 0.5, ...t }); };

KIT.thing('giraffe.body', { bank: 1, box: [-32, -76, 28, 6], seed: 7 }, h => {
  h.flat([[-34, 1], [-14, -3], [10, -3.4], [28, 0], [14, 4], [-18, 4.6]], '#0b2024', { a: 0.42, tk: 0 });
  const leg = (x, knee, foot, w, v) => { h.piece(raw(arm([[x, -44], [x + knee, -23], [x + foot, -1]], [w, w * 0.66, w * 0.6]), { cut: 0 }), G, { v, lift: 0.9, edge: 0.6, ...t }); h.flat([[x + foot - 3.2, -5, 1], [x + foot + 2.6, -5, 1], [x + foot + 3.6, 1, 1], [x + foot - 3.4, 1, 1]], OAK, { v, cut: 0, ...t }); };
  leg(-9, 1, 2.4, 6.6, -0.62); leg(6, 0, -1.4, 6.4, -0.62);
  h.piece(band([[-20, -50], [-25, -40], [-24, -28]], [2.4, 1.8, 1.4]), G, { v: -0.3, lift: 0.8, edge: 0.4 }); h.dab(-24, -25, 2.2, 4, 0, OAK, { v: 0, lift: 0.8, n: 8 });
  leg(-16, -2, -1.4, 8, -0.1); leg(13, 1, 1.4, 7.4, 0.02);
  const b = h.piece([[-21, -52], [-14, -57], [-2, -61], [8, -69], [15, -70], [19, -62], [18, -50], [13, -41], [2, -37], [-10, -37], [-19, -40]], G, { v: 0.08, lift: 1.8, edge: 0.9, ...t });
  h.on(b, () => { h.flat([[-30, -46], [-12, -43], [4, -42], [14, -48], [24, -50], [24, -30], [-30, -30]], G, { v: -0.36, ...t }); patches(h, [[[-20, -53], [-13, -56], [-10, -49], [-16, -45], [-21, -47]], [[-7, -60], [1, -63], [3, -54], [-4, -50], [-9, -53]], [[5, -65], [11, -69], [14, -61], [8, -56], [4, -59]], [[8, -52], [15, -56], [19, -48], [12, -43], [7, -46]], [[-12, -45], [-5, -47], [-3, -40], [-9, -36], [-14, -39]], [[0, -48], [5, -49], [5, -41], [0, -40]]]); });
});
KIT.thing('giraffe.neck', { bank: 1, box: [-12, -54, 12, 10], seed: 7 }, h => {
  h.piece(band([[-7, 1], [-5, -22], [-4, -47]], [3.4, 3.4, 2.6]), S, { v: -0.1, lift: 0.8, edge: 0.4 });
  const n = h.piece([[-9, 7], [-5.4, -12], [-4.4, -32], [-4.6, -49], [4, -50], [4.4, -32], [6, -13], [9, 6], [0, 9]], G, { v: 0.12, lift: 1.4, edge: 0.9, ...t });
  h.on(n, () => { h.flat([[-12, 12], [-6.4, -12], [-5, -52], [-1.8, -52], [-2.4, -14], [-3, 12]], G, { v: -0.3, ...t }); patches(h, [[[-7, 1], [-1, -1], [0, 6], [-6, 9]], [[1, -10], [6, -11], [8, -2], [2, -2]], [[-6, -17], [-0.6, -18], [0, -9], [-6, -7]], [[0.4, -27], [6, -27], [6, -18], [1, -19]], [[-6, -34], [-1, -35], [-0.6, -26], [-6, -24]], [[0.6, -43], [6, -43], [5, -35], [0.6, -36]], [[-6, -49], [-1.4, -49], [-1.6, -42], [-6, -41]]]); });
});
// horns with a knob on each. Nobody knows what they are for
const horn = (h, x, y, dx, v) => { h.piece(band([[x, y], [x + dx, y - 7]], [2.6, 2.2]), G, { v, lift: 0.6, edge: 0.4 }); h.dab(x + dx * 1.1, y - 8, 2.2, 2, 0, OAK, { v, lift: 0.6, n: 8 }); };
const sprig = (h, x, y, turn, k = 1) => { const q = h.at(x, y, k, turn); q.piece(band([[-3, 0], [6, 0.6], [12, 0]], [1.4, 1.2, 1]), OAK, { v: 0, lift: 0.6, edge: 0 }); for (const [a, b, r] of [[4, -1, -52], [8, 1.4, 48], [12, 0, -8]]) q.at(a, b, 1, r).piece([[0, -0.6, 1], [3.6, -2.6], [8.4, 0, 1], [3.6, 2.4]], LEAF, { v: 0.2, lift: 0.8, edge: 0.4 }); };
// from the side. s: 1 to the right, -1 to the left. It is cut for each side, or the light would come from the wrong one
const side = (h, s, o) => { const X = pts => pts.map(p => [p[0] * s, p[1], p[2]]), j = o.chew ? 1 : 0;
  horn(h, -1.4 * s, -7, -1.4 * s, -0.3); h.piece(X([[-5, -5], [-11, -10], [-15, -8.4, 1], [-12, -3.4], [-6, -1]]), G, { v: -0.2, lift: 0.8, edge: 0.5 }); horn(h, 2.6 * s, -7.6, -0.8 * s, 0.1);
  h.piece(X([[2, 2], [13, 3 + j * 0.4], [21 - j * 2.4, 4.4 + j * 1.4], [20 - j * 3, 8 + j * 1.8], [12, 7.8 + j * 1.4], [3, 6]]), G, { v: -0.42, lift: 0.6, edge: 0.4, ...t });
  if (o.leaf) sprig(h, 19 * s, 5, s > 0 ? -14 : 194, 1.05);
  const f = h.piece(X([[-6, -4], [-3, -8.6], [4, -8.8], [11, -4.4], [20, -1.8], [23.4, 1.4], [22, 5.2], [14, 5], [5, 4.6], [-2, 5.4], [-6, 2]]), G, { v: 0.18, lift: 1.2, edge: 0.9, ...t });
  h.on(f, () => { h.flat(X([[15, -8], [15.4, 0], [16.4, 10], [28, 10], [28, -8]]), PALE, { v: 0.1, ...t }); h.flat(X([[-8, -8], [-2, -9], [-1.6, -3], [-6, 0]]), S, { cut: 0.4, ...t }); });
  h.flat(ell(20.4 * s, 0.4, 1.1, 1.2, 0, 7), '#5a3b2e', { cut: 0, tk: 0 }); h.flat(ell(4.4 * s, -3.2, 2.1, 2.3, 0, 9), '#efe2bf', { flat: 1, cut: 0, tk: 0 }); h.flat(ell(5 * s, -2.8, 1.35, 1.7, 0, 9), INK, { flat: 1, cut: 0, tk: 0 }); h.slit(X([[1.6, -5.4 + (o.shut || 0)], [4.6, -5.9 + (o.shut || 0)], [7.4, -4.4 + (o.shut || 0)]]), 1.5); };
const front = h => { for (const d of [-1, 1]) { h.piece([[d * 5, -5], [d * 11, -9], [d * 16.4, -7.4, 1], [d * 12, -2.6], [d * 6, -1]], G, { v: d * 0.25, lift: 0.8, edge: 0.5 }); horn(h, d * 3, -8, d * 1.2, d * 0.2); }
  const f = h.piece([[-7, -5], [-4, -9.6], [4, -9.8], [7.2, -5], [6, 3], [5, 10], [0, 12.4], [-5, 10], [-6, 3]], G, { v: 0.12, lift: 1.4, edge: 0.9, ...t }); h.on(f, () => { h.flat([[-10, -12], [-4, -12], [-3.4, 0], [-5, 14], [-10, 14]], G, { v: -0.3, ...t }); h.flat([[-10, 4], [0, 2.6], [10, 4], [10, 16], [-10, 16]], PALE, { v: 0, ...t }); h.flat([[-3, -12], [3.4, -12], [2, -5.4], [-1.6, -5.4]], S, { cut: 0.4, ...t }); });
  for (const d of [-1, 1]) { h.flat(ell(d * 4.6, -1.8, 2.2, 2.3, 0, 9), '#efe2bf', { flat: 1, cut: 0, tk: 0 }); h.flat(ell(d * 4.4, -1.4, 1.4, 1.7, 0, 9), INK, { flat: 1, cut: 0, tk: 0 }); h.slit([[d * 2, -3.6], [d * 4.6, -3.9], [d * 7.2, -3.2]], 1.5); h.flat(ell(d * 1.8, 6, 0.9, 1.1, 0, 6), '#5a3b2e', { cut: 0, tk: 0 }); } h.slit([[-3.2, 9.3], [0, 9.6], [3.2, 9.2]], 1.1); };
KIT.thing('giraffe.head', { bank: 1, box: [-26, -20, 34, 16], seed: 7, frames: [{}, { chew: 1 }, { leaf: 1 }, { front: 1 }, { away: 1 }] }, (h, o) => (o.front ? front(h) : side(h, o.away ? -1 : 1, o)));

/* ---------- what it eats from, where nothing grows ---------- */
const trunk = (h, line, w, col = OAK, v = -0.1) => h.piece(arm(line, w, { ends: [0, 0] }), col, { v, lift: 1, edge: 0.6, tex: 'sponge', tk: 0.6 });
const crown = (h, pts, col, size, deep, seed, o = {}) => h.piece(T.leafy(pts, size, deep, seed, o), col, { ...sponge, lift: 1.8, edge: 0.8, cut: 0, seed, v: o.v || 0 });
const ground = (h, r = 16) => h.flat([[-r, 0.6], [0, -2], [r, 0], [r * 0.6, 3], [-r * 0.6, 3.4]], '#0b2024', { a: 0.36, tk: 0 });
const ball = (h, x, y, r, col, seed) => { const b = h.piece(raw(ell(x, y, r, r * 0.97, 8, 22), { cut: 0.5 }), col, { ...sponge, lift: 1.8, edge: 0.9, v: 0.05, seed }); h.on(b, () => h.flat([[x - r * 1.3, y - r * 0.5], [x - r * 0.5, y + r * 0.1], [x + r * 0.3, y + r * 0.56], [x + r * 1.2, y + r * 0.6], [x + r, y + r * 1.4], [x - r * 1.3, y + r * 1.4]], col, { v: -0.35, ...sponge })); };
// one leaf of a palm, from a over b to e: smooth on top, torn into strips below
const frond = (h, a, b, e, w, col, v) => { const n = 9, up = [], dn = [], at = (s, i) => (1 - s) * (1 - s) * a[i] + 2 * s * (1 - s) * b[i] + s * s * e[i]; for (let i = 0; i <= n; i++) { const s = i / n, x = at(s, 0), y = at(s, 1), q = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.86)), 0.8); up.push([x, y - q * 0.3]); if (i < n) dn.push([x, y + q * 0.42, 1], [at(s + 0.5 / n, 0) + (e[0] - a[0]) * 0.03, at(s + 0.5 / n, 1) + q, 1]); } h.piece([...up, ...dn.reverse()], col, { v, lift: 1.4, edge: 0.7, ...sponge }); };
// the drain: a palm in a pot. Somebody has put it down there, and gone
KIT.thing('tree.drain', { seed: 11, bank: 1 }, h => { ground(h, 15); trunk(h, [[1, -22], [-2, -60], [2, -112]], [6, 5, 4.4], '#8a6a48'); for (const y of [-36, -50, -64, -78, -92]) h.slit([[-4, y], [0, y + 1.4], [4, y]], 1, { col: '#5a4230' });
  const p = h.piece([[-11, -22, 1], [11, -22.4, 1], [8, 0, 1], [-8, 0.4, 1]], '#b5673f', { v: 0.05, lift: 1.6, edge: 0.8 }); h.on(p, () => h.flat([[-14, -24], [-5, -24], [-4, 4], [-14, 4]], '#b5673f', { v: -0.35 })); h.piece([[-12.6, -26, 1], [12.6, -26.4, 1], [12, -20.6, 1], [-12, -20.2, 1]], '#c4774a', { v: 0.1, lift: 1.2, edge: 0.8 });
  const [X, Y, L] = [2, -112, ['#3f7450', '#4f8a5a', '#63a065']]; for (const [b, e, c] of [[[-20, -140], [-40, -100], 0], [[24, -140], [44, -102], 0], [[-22, -124], [-33, -88], 1], [[24, -124], [38, -90], 1], [[-8, -146], [-28, -128], 2], [[14, -148], [34, -124], 2], [[8, -116], [18, -90], 2]]) frond(h, [X, Y], [X + b[0], b[1]], [X + e[0], e[1]], 9, L[c], c * 0.08 - 0.1); });
// the golf course: as neat as the rest of it
KIT.thing('tree.golf', { seed: 11, bank: 1 }, h => { ground(h, 12); trunk(h, [[0, 0], [0.6, -40], [0, -90]], [6, 5, 4.6]); ball(h, 0, -112, 29, '#7aa653', 3); });
// the rain forest: leaves as large as umbrellas
KIT.thing('tree.forest', { seed: 11, bank: 1 }, h => { ground(h, 14); trunk(h, [[4, 0], [0, -46], [3, -104]], [9, 7, 6], '#4a4a36'); for (const [a, l, v] of [[-150, 46, -0.3], [-20, 42, -0.3], [-172, 42, 0], [8, 40, 0], [-118, 40, 0.05], [-62, 42, 0.1]]) { const q = h.at(3, -104, 1, a), p = q.piece([[0, -2], [l * 0.3, -9], [l * 0.7, -9.6], [l, 0, 1], [l * 0.74, 2, 1], [l * 0.7, 8.4], [l * 0.42, 5, 1], [l * 0.34, 9], [0, 2]], '#3f8a52', { v, lift: 1.6, edge: 0.8, ...sponge }); q.slit([[2, 0], [l * 0.5, -0.6], [l * 0.9, 0]], 1, { col: '#2b6a42' }); } });
// the desert: a thorn tree, flat on top. This one knows giraffes
KIT.thing('tree.desert', { seed: 11, bank: 1 }, h => { ground(h, 14); trunk(h, [[2, 0], [-1, -40], [-14, -100]], [7, 5, 3.4]); trunk(h, [[-1, -40], [8, -70], [22, -102]], [5, 4, 3], OAK, 0.05); trunk(h, [[3, -58], [2, -80], [2, -106]], [3.4, 3, 2.6]);
  crown(h, [[-38, -99], [-24, -112], [4, -117], [32, -112], [42, -100], [20, -96], [-10, -95]], '#6f7f42', 9, 3.4, 5, { v: -0.12 }); crown(h, [[-22, -114], [-8, -125], [14, -126], [29, -115], [6, -110]], '#84934c', 8, 3, 9, { v: 0.05 }); });
// the moat: clipped by somebody who had all day
KIT.thing('tree.moat', { seed: 11, bank: 1 }, h => { ground(h, 13); trunk(h, [[0, 0], [0.4, -50], [0, -128]], [5.4, 4.6, 4]); ball(h, 0, -58, 18, '#5f8a72', 5); ball(h, -1, -110, 25, '#6b9a7c', 3); h.piece([[-9, -13, 1], [9, -13.4, 1], [10.6, 0.4, 1], [-10.6, 0.6, 1]], '#9a86b8', { v: 0.05, lift: 1.4, edge: 0.8 }); });
// the frozen lake: a fir. It has to blow the snow off first
KIT.thing('tree.frozen', { seed: 11, bank: 1 }, h => { ground(h, 14); trunk(h, [[0, 0], [0, -20]], [7, 7]);
  for (const [y, w, l] of [[-12, 35, 44], [-46, 32, 42], [-82, 28, 40], [-116, 21, 42]]) { const a = [[-w, y, 1], [-w * 0.62, y - l * 0.34], [-w * 0.2, y - l * 0.84], [0, y - l, 1], [w * 0.22, y - l * 0.8], [w * 0.62, y - l * 0.32], [w, y + 1, 1], [w * 0.5, y + 4, 1], [w * 0.3, y + 0.6, 1], [0, y + 5, 1], [-w * 0.3, y + 1, 1], [-w * 0.56, y + 4.6, 1]], p = h.piece(a, '#3f7a86', { v: -0.05, lift: 1.6, edge: 0.7, ...sponge }); h.on(p, () => h.flat([[-w * 0.8, y - l * 0.2], [-w * 0.44, y - l * 0.18], [-w * 0.16, y - l * 0.38], [w * 0.14, y - l * 0.2], [w * 0.44, y - l * 0.34], [w * 0.92, y - l * 0.08], [w, y - l * 1.2], [-w, y - l * 1.2]], SNOW, { v: 0, tex: 'chalk', tk: 0.4 })); } });
// the tarn: a pine that has stood in the wind since it was small
KIT.thing('tree.tarn', { seed: 11, bank: 1 }, h => { ground(h, 15); trunk(h, [[8, 0], [2, -34], [8, -70], [-6, -104]], [9, 7, 5.4, 3.6], '#7a5a44'); trunk(h, [[5, -62], [18, -78], [28, -84]], [4, 3, 2.4], '#7a5a44', 0.05); const cloud = (p, v, s) => h.piece(T.needles(p, 5, 5, s), '#4a7a62', { v, lift: 1.6, edge: 0.7, cut: 0, seed: s, ...sponge });
  cloud([[10, -82], [24, -94], [42, -88], [40, -80], [22, -78]], -0.1, 4); cloud([[-34, -98], [-22, -110], [2, -112], [18, -102], [2, -96], [-18, -93]], 0, 6); cloud([[-20, -113], [-8, -126], [8, -124], [16, -113], [-2, -108]], 0.12, 8); });
})(typeof window !== 'undefined' ? window : globalThis);
