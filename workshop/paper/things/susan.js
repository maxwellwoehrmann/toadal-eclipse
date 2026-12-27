/* SUSAN, and what she makes. 100 units = a tenth of the pond's width (scene.js: her r is 20 of them).
     susan.back        her back half, with a sign on it that nobody can read; (0, 0) is where the legs meet
     susan.head        the front half, without lids; frame 1: looked at from further away, larger eyes
     susan.pupil       one of two
     susan.lids        heavy, half asleep, shut. She does not have another face
     susan.thigh, .shin   a leg is two strips of paper; the bone goes from (0, 0) to (28, 0), in three cuts. The shin has a pale sock
     silk.wrap         what she does to a fly: one, two, three, four bands round something that is 100 across       silk.wrap.small  the same for a telephone
   Her web and all her threads are thread and no paper; js/paper-susan.js draws them. */
(function (root) {
'use strict';
const KIT = root.KIT, C = root.COLOURS, { ell, band } = root.PAPERKIT;
const BACK = '#6b4c76', HEAD = '#7d5c87', LEG = '#55405f', SOCK = '#b9a2b6', SIGN = '#a385a6', EYE = C.lily, INK = '#1b1424', soft = { tk: 0.35 };
KIT.thing('susan.back', { seed: 4 }, h => { const b = h.piece([[-3, -9], [12, -7], [22, 3], [25, 17], [19, 30], [6, 37], [-9, 36.4], [-21, 28], [-25, 15], [-20, 1]], BACK, { v: 0.1, lift: 2.2, edge: 0.9, ek: 0.4, tk: 0.5 });
  h.on(b, () => { h.flat([[-30, -4], [-19, 4], [-16, 17], [-7, 28], [10, 33], [22, 30], [14, 46], [-34, 44]], BACK, { v: -0.42, ...soft }); h.flat([[8, -10], [19, 2], [22, 15], [17, 28], [30, 24], [31, -6]], BACK, { v: 0.55, ...soft });
    h.flat([[-6, 11, 1], [1, 15.4], [8, 10.6, 1], [5.4, 18.6], [0.6, 21, 1], [-4.6, 18.4]], SIGN, { v: 0.1, ...soft }); h.flat([[-4.4, 24, 1], [0.8, 27], [5.4, 23.4, 1], [2.8, 30], [-2, 30.2]], SIGN, { v: -0.1, ...soft }); }); });
const head = (h, far) => {
  for (const [x, t] of [[-6, 14], [5, -10]]) h.at(x, 1.4, 1, t, { seed: x + 9 }).piece([[-2.6, -3], [2.4, -3], [2, 5], [-1.6, 5.4]], LEG, { v: 0.15, lift: 0.8, edge: 0.5, ...soft });
  const p = h.piece([[-1, -25], [10, -23], [16.6, -14], [15, -3], [6, 3], [-6, 3.2], [-15.4, -3], [-17, -13.6], [-11.4, -22.6]], HEAD, { v: 0.15, lift: 2, edge: 0.9, ek: 0.4, tk: 0.45 });
  h.on(p, () => { h.flat([[-20, -20], [-12.6, -14], [-10.6, -4], [-2, 0.6], [10, 1], [6, 10], [-22, 8]], HEAD, { v: -0.36, ...soft }); h.flat([[4, -28], [12, -20], [13.4, -9], [22, -8], [18, -30]], HEAD, { v: 0.5, ...soft }); });
  const r = far ? 6.4 : 5.6, d = far ? 6.8 : 6.4; for (const s of [-1, 1]) h.flat(ell(s * d - 0.2, -9.6 + s * 0.3, r, r * 1.02, 0, 11), EYE, { v: 0, tk: 0.2 });
  if (!far) for (const [x, y] of [[-12.6, -17], [11.8, -17.8]]) h.flat(ell(x, y, 1.5, 1.6, 0, 7), EYE, { v: -0.2, tk: 0 }); };
KIT.thing('susan.head', { seed: 6, box: [-21, -29, 21, 9], frames: [{}, { far: 1 }] }, (h, o) => head(h, o.far));
KIT.thing('susan.pupil', { seed: 3, frames: [{}, { far: 1 }] }, (h, o) => h.flat(ell(0, 0, o.far ? 3.3 : 2.5, o.far ? 3.6 : 2.8, 0, 9), INK, { tk: 0 }));
// a lid is a lid because there is a sheet of her own colour over the eye, and a dark cut where it ends
const LIDS = [[0.02, 0.1], [0.5, 0.56], [1.05, 1.1]];
KIT.thing('susan.lids', { seed: 8, box: [-17, -22, 17, 1], frames: [{ s: 0 }, { s: 1 }, { s: 2 }, { s: 0, far: 1 }, { s: 1, far: 1 }, { s: 2, far: 1 }] }, (h, o) => { const far = o.far, r = far ? 6.9 : 6.1, d = far ? 6.8 : 6.4, Y = -9.6;
  for (const s of [-1, 1]) { const x = s * d - 0.2, y = Y + s * 0.3, [a, b] = LIDS[o.s || 0].map(q => y + (q * 0.82 - 0.16) * r), out = s < 0 ? b : a, inn = s < 0 ? a : b;
    h.piece([[x - r * 1.04, out, 1], [x - r, y - r * 0.5], [x - r * 0.42, y - r * 1.12], [x + r * 0.46, y - r * 1.12], [x + r, y - r * 0.5], [x + r * 1.04, inn, 1], [x, (out + inn) / 2 + (o.s === 2 ? r * 0.22 : r * 0.1)]], '#8d6b96', { v: 0.2, lift: 0.7, edge: 0, tk: 0.3 });
    h.slit([[x - r * 1.14, out], [x, (out + inn) / 2 + (o.s === 2 ? r * 0.26 : r * 0.12)], [x + r * 1.14, inn]], far ? 2.4 : 1.6, { col: INK, w: t => 0.55 + 0.45 * Math.sin(Math.PI * t) }); } });
// the legs. The three cuts are three different snips and not three lengths
const bend = [1.2, -0.8, 0.3];
KIT.thing('susan.thigh', { seed: 11, box: [-5, -6, 33, 6], frames: [0, 1, 2].map(i => ({ i })) }, (h, o) => h.piece(band([[-2.6, 0], [13, bend[o.i || 0]], [30, 0]], [6.4, 6.8, 5], { ends: [1, 0.8] }), LEG, { v: 0.2 - 0.12 * (o.i || 0), lift: 0.9, edge: 0.7, ek: 0.45, ...soft, seed: 3 + (o.i || 0) }));
KIT.thing('susan.shin', { seed: 12, box: [-5, -6, 34, 6], frames: [0, 1, 2].map(i => ({ i })) }, (h, o) => { h.piece(band([[-2.4, 0], [12, -bend[o.i || 0]], [28, 0]], [5.4, 5, 3], { ends: [1, 0.6] }), LEG, { v: 0.25 - 0.12 * (o.i || 0), lift: 0.9, edge: 0.7, ek: 0.45, ...soft, seed: 5 + (o.i || 0) }); h.piece(band([[21, -bend[o.i || 0] * 0.4], [30, 0]], [4.4, 3.4], { ends: [0.1, 1] }), SOCK, { v: 0.05 - 0.1 * (o.i || 0), lift: 0, edge: 0.4, ...soft, seed: 9 }); });

/* ---------- silk ---------- */
const SILK = '#efeadb';
// [the line it takes], how wide. They lie on something round, so all of them sag; one goes against the others, because nobody winds like a machine
const TURNS = [[[[-46, -19], [-26, -12.6], [0, -10.4], [25, -14], [45, -23]], 7.4], [[[-50, 7], [-27, 14.6], [0, 16.6], [28, 10.6], [49, 0]], 6.6], [[[-38, 33], [-20, 32], [2, 28.6], [24, 28], [42, 20]], 7.6], [[[-32, -38], [-14, -34.6], [4, -34], [20, -35.6], [34, -39]], 6]];
const FEW = [[[[-45, -23], [-24, -16], [0, -14], [24, -18], [44, -27]], 11], [[[-49, 9], [-26, 16], [0, 17.6], [26, 13], [48, 3]], 10], [[[-32, 38], [-14, 40], [4, 39], [20, 36], [34, 30]], 9]];
const wrap = (h, set, n) => { for (let i = 0; i < n; i++) { const [p, w] = set[i]; h.piece(band(p, [w * 0.5, w * 0.9, w, w * 0.92, w * 0.55], { ends: [0.4, 0.4] }), SILK, { v: 0.1 - 0.16 * (i % 2), lift: 1.6, edge: 0.5, tk: 0.35, turn: 9, seed: 21 + i }); } };
KIT.thing('silk.wrap', { seed: 5, box: [-52, -48, 52, 46], frames: [1, 2, 3, 4].map(n => ({ n })) }, (h, o) => wrap(h, TURNS, o.n || 4));
KIT.thing('silk.wrap.small', { seed: 5, box: [-52, -48, 52, 46], frames: [1, 2, 3].map(n => ({ n })) }, (h, o) => wrap(h, FEW, o.n || 3));
})(typeof self !== 'undefined' ? self : globalThis);
