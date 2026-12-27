/* ROBBER FLY, SOLDIER FLY, SPACE FLY: the ordinary one, dressed up */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, FK = root.FLYKIT, B = root.ODDB, { ell, band, ring } = K, { up } = FK;
const flatOn = (h, P, list, col, o = {}) => h.on(P, () => { for (const q of list) h.flat(q, col, { tk: 0.3, ...o }); });

/* ================= the robber =================
   Striped shirt, flat cap, a mask that hides nothing, and a bag with a dollar cut out of it, so that one can see how dark it is in there */
const SHIRT = '#e6dfcd', INK = '#1b2831', CAP = '#4a3a34', CAPLIT = '#6d5749', BAG = '#b08a55', BAGLIT = '#cdaa72';
const rob = { T: SHIRT, L: '#f4eedb', S: SHIRT, A: SHIRT, B: INK, F: INK, V: '#8d98a2' };
// (0, 0) is the middle of its peak, as with the top hat
const cap = (h, at, d = 1) => { const [x, y, turn, k] = at, q = h.at(x, y + 1, k, turn), m = p => p.map(([a, b, z]) => [a * d, b, z]);
  const P = q.piece(m([[-15, -1], [-17, -8], [-10, -14.6], [2, -16], [13, -11], [16, -3], [12, 1.4], [0, 2.4]]), CAP, { v: 0.1, lift: up(h, 1.4), edge: 0.6 }); q.on(P, () => q.flat([[3, -30], [6, -8], [2, 8], [30, 8], [30, -30]], CAPLIT, { v: 0, tk: 0.4 }));
  q.piece(m([[3, -1], [12, -4.4], [21, -2.4], [23, 1.8], [14, 3.8], [3, 4]]), CAP, { v: 0.3, lift: up(h, 1.2), edge: 0.6 }); if (h.k > 0.5) q.piece(ell(-1 * d, -15.6, 2.6, 1.7), CAP, { v: 0.4, lift: up(h, 0.6), edge: 0.4 }); };
// the mask: a strip behind his eyes, with the ends of its knot
const mask = (h, pts, ends) => { for (const q of ends) h.piece(q, INK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 }); h.piece(pts, INK, { v: 0.02, lift: up(h, 0.8), edge: 0.5, ek: 0.25, tk: 0.2 }); };
// the bag hangs from (0, 0)
const bag = (h, x, y, k, turn = 0, small) => { const q = h.at(x, y, k, turn);
  const P = q.piece([[-3, 1], [-10, 7], [-14, 17], [-11.6, 26], [0, 29], [12, 26], [14.4, 16], [9.6, 7], [3.4, 1]], BAG, { v: 0.1, lift: up(h, 1.8), edge: 0.7, tex: 'chalk', tk: 0.5 }); q.on(P, () => q.flat([[5, -10], [7, 10], [3, 34], [30, 34], [30, -10]], BAGLIT, { v: 0, tex: 'chalk', tk: 0.5 }));
  q.piece([[-7.6, -7], [-2.4, -5.4], [0, -8], [3, -5], [8, -6], [4, 1.6], [0, 3], [-4.4, 1.6]], BAG, { v: 0.35, lift: up(h, 0.8), edge: 0.6 }); q.piece([[-5, -0.4, 1], [5, -1.2, 1], [5.4, 2, 1], [-4.8, 2.8, 1]], C.rust, { v: 0.1, lift: up(h, 0.5), edge: 0.4 });
  const s = small ? 1.28 : 1, z = q.at(0.4, 16.4, s); z.flat(band([[4.4, -4.2], [0.2, -6.4], [-4.2, -4], [-2.6, -0.8], [2.8, 0.8], [4.4, 4], [0, 6.4], [-4.6, 4.4]], small ? 3.4 : 2.7, { ends: [1, 1] }), C.black, { raw: 1, cut: 0.4, tk: 0 }); z.flat([[-1.1, -9, 1], [1.1, -9, 1], [1.1, 9, 1], [-1.1, 9, 1]], C.black, { cut: 0.3, tk: 0 }); };
const NIGHTBAG = { arms: [30, 9, 1, -8], right: [-6, 14, 0.96, 10], left: [18, 17, 0.96, -12], caught: [38, 22, 1, -22] };
const MASKS = {
  arms: [[[-26, -26], [-14, -31], [1, -27], [15, -33], [28, -27], [28, -13], [15, -6], [1, -10], [-13, -5], [-26, -12]], [[[-23, -22, 1], [-36, -29, 1], [-38, -23, 1], [-26, -16, 1]], [[-23, -20, 1], [-35, -17, 1], [-32, -12, 1], [-23, -14, 1]]]],
  right: [[[12, -15], [26, -21], [39, -14], [39, 0], [28, 6], [14, 1]], [[[15, -12, 1], [3, -20, 1], [0, -14, 1], [13, -6, 1]], [[14, -9, 1], [1, -8, 1], [3, -2.6, 1], [14, -3, 1]]]],
  left: [[[-13, -13], [-26, -18], [-39, -10], [-39, 4], [-28, 10], [-14, 4]], [[[-15, -9, 1], [-3, -18, 1], [1, -13, 1], [-13, -3, 1]], [[-14, -6, 1], [-1, -6, 1], [-2, 0, 1], [-14, 0, 1]]]],
  caught: [[[-31, -30], [-16, -36], [0, -29], [17, -38], [34, -31], [34, -9], [17, -1], [0, -6], [-15, -1], [-31, -10]], [[[-28, -26, 1], [-42, -34, 1], [-44, -27, 1], [-31, -19, 1]]]],
  farright: [[[8, -15], [21, -23], [37, -15], [37, 1], [22, 9], [8, 2]], [[[10, -12, 1], [-5, -23, 1], [-8, -15, 1], [8, -3, 1]]]],
  farleft: [[[4, -20], [-10, -25], [-24, -20], [-37, -14], [-37, 0], [-24, 5], [-9, 9], [5, 2]], [[[2, -14, 1], [16, -23, 1], [19, -16, 1], [4, -4, 1]]]],
  fararms: [[[-28, -20], [-13, -27], [1, -22], [15, -29], [30, -21], [30, -4], [14, 4], [1, 0], [-12, 5], [-28, -2]], [[[-25, -16, 1], [-39, -24, 1], [-41, -16, 1], [-27, -6, 1]]]],
  farcaught: [[[-31, -22], [-15, -29], [0, -23], [16, -32], [35, -24], [35, -2], [16, 6], [0, 1], [-14, 6], [-31, -2]], [[[-28, -18, 1], [-42, -27, 1], [-44, -19, 1], [-31, -9, 1]]]] };
const pose = at => { for (const p in FK.AT) if (FK.AT[p] === at) return p; for (const p in FK.BT) if (FK.BT[p] === at) return 'far' + p; };
rob.wear = {
  breast(h, at, P) { const p = pose(at); flatOn(h, P, p === 'right' ? [[[8, -20, 1], [13, -20, 1], [12, 16, 1], [6, 16, 1]], [[-3, -20, 1], [2, -20, 1], [1, 16, 1], [-4, 16, 1]]] : p === 'left' ? [[[-8, -20, 1], [-13, -20, 1], [-13, 18, 1], [-7, 18, 1]], [[3, -20, 1], [-2, -20, 1], [-2, 18, 1], [4, 18, 1]]] : [[[-24, -3], [0, 1], [24, -4], [24, 1.6], [0, 6.6], [-24, 2.6]], [[-24, 8], [0, 12], [24, 7], [24, 12.4], [0, 17.6], [-24, 13.4]]], INK, { v: 0.05 }); },
  neck(h, at) { const p = pose(at), m = MASKS[p], b = NIGHTBAG[p]; if (p === 'right' || p === 'left') bag(h, ...b); if (m) mask(h, ...m); },
  head(h, at) { const p = pose(at); if (p === 'arms') { bag(h, ...NIGHTBAG.arms); } if (p === 'caught') bag(h, ...NIGHTBAG.caught); cap(h, p === 'caught' ? [4, -45, 14, 1.1] : at.hat, p === 'left' ? -1 : 1); },
  small(h, at, P) { if (at.two) h.on(P, () => at.two.forEach(q => h.flat(q, INK, { v: 0.05, tk: 0.3 }))); const m = MASKS[pose(at)]; if (m && pose(at) !== 'farcaught') mask(h, ...m); if (pose(at) === 'farcaught') mask(h, ...m); },
  smallhead(h, at) { const p = pose(at); bag(h, ...({ fararms: [29, 12, 1.1, -8], farright: [-8, 12, 1.1, 10], farleft: [20, 16, 1.1, -12], farcaught: [34, 24, 1.1, -20] }[p] || [28, 12, 1.1, 0]), 1); const t = p === 'farcaught' ? [4, -40, 14, 1.2] : at.hat; cap(h, t, p === 'farleft' ? -1 : 1); } };
rob.far = { M: SHIRT, B: SHIRT };
B.dress('robber', rob);

/* ================= the soldier =================
   Steel on his head, a moustache of authority. He will tell you about the war */
const STEEL = '#748279', STEELLIT = '#a3b1a5', STEELDARK = '#4d5a55', TASH = '#8a5a34', TASHLIT = '#b47d4c', CLOTH = '#6f7347', BRASS = '#d8c27c';
const sol = { T: CLOTH, L: '#8e9160', S: '#4d5133', A: '#7a7d4e', B: '#4d5133', F: '#c9b58d' };
// a steel pot with a lip, much too large for him, and the strap that hangs loose from it. (0, 0) is the middle of its lower edge
const helmet = (h, at, o = {}) => { const [x, y, turn, k] = at, q = h.at(x, y + 7, k, turn), d = o.d || 1, m = p => p.map(([a, b, z]) => [a * d, b, z]);
  if (o.strap) for (const s of o.strap) q.piece(band(m(s), 2.6, { ends: [1, 1] }), '#5a3b2e', { raw: 1, v: 0.1, lift: up(h, 0.8), edge: 0.4, cut: 0.3 });
  const P = q.piece(m([[-25, -2], [-24, -14], [-16, -25], [-1, -29.6], [14, -26], [23, -15.6], [25, -4], [30, 2], [29, 5.6, 1], [13, 1.6], [-3, 0.8], [-18, 2.6], [-28, 6, 1], [-29, 2.4]]), STEEL, { v: 0.08, lift: up(h, 2), edge: 0.8 });
  q.on(P, () => { q.flat([[4, -50, 1], [12, -27, 1], [14, -12, 1], [9, 20, 1], [50, 20], [50, -50]], STEELLIT, { v: -0.05, tk: 0.5, cut: 0.4 }); q.flat([[17, -30, 1], [22, -14, 1], [21, 2, 1], [50, 6], [50, -30]], '#d3dad8', { v: 0, tk: 0.4, cut: 0.4 }); q.flat(m([[-50, -50], [-14, -50, 1], [-13, -20, 1], [-17, 12, 1], [-50, 12]]), STEELDARK, { v: 0.1, tk: 0.5, cut: 0.4 }); q.flat(m([[-50, 0.4], [-18, -2.6], [-3, -4.4], [13, -3.6], [28, 0.2], [50, 2], [50, 12], [-50, 12]]), STEELDARK, { v: 0.25, tk: 0.4, cut: 0.3 }); }); };
// two ends of it, twisted upwards
const tash = (h, x, y, k = 1, turn = 0) => { const q = h.at(x, y, k, turn); for (const s of [-1, 1]) q.piece([[0, -2.4], [6.6, -4.2], [12.6, -1.6], [18, -4.6], [20.6, -9], [22.6, -3], [18, 4], [10.6, 6], [3.6, 4], [0, 2]].map(([a, b]) => [a * s, b]), s > 0 ? TASHLIT : TASH, { v: 0.1, lift: up(h, 1.1), edge: 0.6 }); };
const HAIR = { arms: [1, -5, 1], right: [36, 6, 0.82, 12], left: [-37, 10, 0.82, -12], caught: [1, -5.6, 1.06], fararms: [1, 4, 1.16], farright: [28, 9, 1, 8], farleft: [-22, 7, 1, -4], farcaught: [1, 4, 1.2] };
const buttons = (h, P, list, r) => h.on(P, () => { for (const [x, y] of list) h.dab(x, y, r, r, 0, BRASS, { v: 0.2 }); });
sol.wear = {
  belly(h, at, P) { const p = pose(at); if (p === 'arms' || p === 'caught') { h.on(P, () => { h.flat([[-30, 9], [0, 14], [30, 8], [30, 15], [0, 21], [-30, 16]], '#5a3b2e', { v: 0.1, tk: 0.3 }); }); } },
  breast(h, at, P) { const p = pose(at); if (p === 'arms' || p === 'caught') buttons(h, P, [[0.4, 3], [0.8, 10]], 1.7); },
  head(h, at) { const p = pose(at); if (p === 'caught') { tash(h, 1, 14, 0.9); helmet(h, [5, -45, 14, 1.12], { strap: [[[-23, 2], [-27, 10], [-24, 17]], [[23, 2], [28, 9], [27, 16]]] }); return; }
    if (p === 'arms') { helmet(h, [1.6, -29, 4, 1], { strap: [[[-22, 0], [-23, 12], [-14, 24]], [[22, 0], [24, 11], [16, 23]]] }); tash(h, ...HAIR[p]); } else { helmet(h, [at.hat[0] + (p === 'left' ? -1 : 1), at.hat[1] + 1, at.hat[2], 0.84], { d: p === 'left' ? -1 : 1, strap: [[[-8, 0], [-7, 15], [6, 23]]] }); tash(h, ...HAIR[p]); } },
  smallhead(h, at) { const p = pose(at); if (p === 'farcaught') { tash(h, 1, 23, 1); helmet(h, [5, -42, 13, 1.2]); } else { helmet(h, [at.hat[0], at.hat[1], at.hat[2], p === 'farright' ? 0.86 : p === 'farleft' ? 0.98 : 1.08], { d: p === 'farleft' ? -1 : 1 }); tash(h, ...HAIR[p]); } } };
sol.far = { M: CLOTH };
const hands = { arms: { handL: [-10, 8], handR: [9, 9.6], top: [1.6, -52] }, right: { handL: [-4, 30], handR: [23, 25], top: [20, -42] }, left: { handL: [-31, 24], handR: [7, 31], top: [-20, -38] }, caught: { handL: [-42, -13], handR: [43, -17], top: [0, -66] } };
B.dress('soldier', sol); for (const p in hands) for (const s of ['', '.far']) root.KIT.of(`fly.soldier${s}.${p}`).points = hands[p];

/* ================= one from space =================
   An ordinary fly in a goldfish bowl, for your tongue ends where there is no air by now. Of the glass there is only a ring, cut out, and one slanting plane */
const RIM = '#cfe0e0', PANE = '#dcebe8', COLLAR = '#8d98a2';
const spc = { ...FK.COATS.grey, T: '#c9d0cc', L: '#eceae0', S: '#8d98a2', A: '#d5d8d0', B: '#7f8b95', F: '#7d9fc1', far: undefined, wear: undefined };
const bowl = (h, x, y, r, small, o = {}) => { const P = h.path(h.outline(ell(x, y, r, r * 0.98, 0, 26), { cut: 0 }));
  if (!h.mono || h.mask) h.on(P, () => { h.flat(ell(x, y, r * 1.2, r * 1.2, 0, 20), PANE, { a: h.mask ? 1 : 0.13, cut: 0, tk: 0 }); h.flat([[x + r * 0.42, y - r * 1.2, 1], [x + r * 0.86, y - r * 1.2, 1], [x + r * 0.12, y + r * 1.2, 1], [x - r * 0.4, y + r * 1.2, 1]], PANE, { a: h.mask ? 1 : 0.24, cut: 0, tk: 0 }); });
  h.piece(ring(ell(x, y, r, r * 0.98, 0, 30), small ? 3.2 : 2.3), RIM, { v: 0.15, lift: up(h, 1.4), edge: 0.6, tk: 0.2 }); };
const neckring = (h, q) => h.piece(q, COLLAR, { v: 0.15, lift: up(h, 1), edge: 0.6 });
const BOWLS = { arms: [1, -19, 29], right: [27, -8, 21], left: [-27, -4, 21], up: [0, -21, 24], back: [5, -20, 24], sit: [27, -23, 21], sitl: [-26, -30, 21], dazed: [-28, 0, 24], dazedr: [29, 0, 24], caught: [1, -22, 37], fararms: [1, -12, 30], farright: [22, -7, 20], farleft: [-16, -7, 24], farup: [0, -16, 26], farhover: [1, -10, 29], farback: [2, -17, 27], farsit: [22, -23, 20], farsitl: [-21, -29, 20], fardazed: [-26, 0, 23], fardazedr: [26, 0, 23], farcaught: [1, -13, 37] };
spc.wear = { head(h, at) { bowl(h, ...BOWLS[pose(at)]); }, smallhead(h, at) { bowl(h, ...BOWLS[pose(at)], 1); } };
spc.far = { M: '#d0d5cf', B: '#7f8b95' };
B.dress('space', spc);
})(typeof self !== 'undefined' ? self : globalThis);
