/* FLIES. This is what one clicks, so every one is somebody: fat, well dressed, and cross about it.
   Units: 100 = from wing tip to wing tip, (0, 0) = the middle of the breast. Painted at about 30, 55 and 100 css px.
     rub    facing us, washing its hands. The big one. One does not like him       side   passing by, legs trailing
     arms   facing us, arms folded, waiting for an apology                         up     from above, climbing
     dive   head first                                                             turn   coming round the corner
     back   going away, and looking back                                           loop   on its back, for no reason
     mite0 .. mite4   the small ones far off: fewer pieces, thicker legs. From the front, from the side, from above, hovering, round the corner
     dot    sits on an i               walk   on somebody's head          caught  knows that it is over   leftover   what still looks out of a shut mouth
   Two coats: blue bottle and green bottle.                                                                                             */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell, band, D } = K, { arm, sheet, raw } = root.LIMBS;
const BLUE = { T: '#7d9fc1', L: '#b7d0df', S: '#24374f', A: '#6b8fb4', B: '#22334d' }, GREEN = { T: '#7f9a62', L: '#c3cb86', S: '#33472f', A: '#97a350', B: '#5f7038' };
const DARK = '#12202a', RED = '#c93d26', RUST = '#8e2417', FACE = '#b9c4c4', GREY = '#8d98a2';
// how high things lie, for its size
const up = (h, v) => v * Math.min(1.5, 0.4 + h.k * 1.1);
/* a wing: one petal, held at the root, so its shadow opens towards the tip. l length, w width, lean: which side is the fuller one */
function wing(h, x, y, a, l, w, v = 0.2, o = {}) { const b = h.beat || 0; if (b && !o.still) { const s = Math.cos(a * D) < 0 ? 1 : -1, z = (h.swing || 1); a += s * (b === 1 ? 36 : -30) * z; w *= b === 1 ? 0.72 : 0.8; l *= b === 1 ? 0.98 : 1; }
  const q = h.at(x, y, 1, a), e = o.lean === undefined ? 0 : o.lean;
  const p = q.piece([[0, -1.4], [l * 0.24, -w * (0.36 + e * 0.1)], [l * 0.56, -w * (0.55 + e * 0.12)], [l * 0.84, -w * (0.47 + e * 0.1)], [l, -w * 0.12], [l * 0.93, w * 0.26], [l * 0.62, w * (0.44 - e * 0.1)], [l * 0.26, w * (0.3 - e * 0.1)], [0, 1.6]], o.col || C.lily, { v, lift: [up(h, 0.6), 0, 0, up(h, 2.6), l, 0], edge: 0.5, tex: 'chalk', tk: 0.35, amp: 0.3 });
  const s = h.k < 0.42 ? 2.3 : 1.7; q.slit([[l * 0.1, 0], [l * 0.42, -w * 0.12], [l * 0.82, -w * 0.16]], s, { col: GREY }); if (h.k > 0.34) { q.slit([[l * 0.16, w * 0.04], [l * 0.42, w * 0.1], [l * 0.7, w * 0.16]], s * 0.85, { col: GREY }); if (h.k > 0.8) q.slit([[l * 0.45, -w * 0.12], [l * 0.6, -w * 0.32], [l * 0.74, -w * 0.4]], 1.2, { col: GREY }); } return p; }
/* a leg: a thick thigh, a knee that is a corner, a thinner shin and a little flat foot. Cut in one piece, thick enough for a telephone. w: the thigh */
const leg = (h, pts, w = 4.2) => { const n = pts.length, k = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], parts = []; for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], q = i / Math.max(1, n - 2), u = w * (1.2 - 0.42 * q), v = w * (0.94 - 0.36 * q), m = [k(a, b, 0.5)[0] + (b[1] - a[1]) * 0.05, k(a, b, 0.5)[1] - (b[0] - a[0]) * 0.05]; parts.push(raw(band([a, m, b], i === 0 ? [u * 0.86, u * 1.1, v] : i === n - 2 ? [u * 0.8, u * 0.86, u] : [u * 0.96, u, v * 0.86], { ends: [1, 1], step: 0.8 }), { cut: 0 })); }
  return h.piece({ many: parts }, DARK, { v: 0.05, lift: up(h, 0.7), edge: 0.5, ek: 0.2, tk: 0.2 }); };
/* an eye: a red half ball under a dark cap. cap: the edge of the cap from its outer to its inner end, in parts of the radius: where it hangs low, he is cross */
function eye(h, x, y, r, cap, o = {}) { const e = h.piece(ell(x, y, r, r * (o.tall || 1.06), o.rot || 0, 16), o.col || RED, { v: 0.1, lift: up(h, 0.9), edge: 0.5, ek: 0.35, cut: 0.4, turn: 19, soft: 0.42, amp: 0.2, tk: 0.3 });
  h.on(e, () => { h.flat([[x - r * 1.4, y + r * 0.1], [x - r * 0.6, y + r * 0.62], [x + r * 0.3, y + r * 0.82], [x + r * 1.4, y + r * 0.7], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], o.low || RUST, { tk: 0.2 });
    if (cap) h.piece([[x - r * 1.5, y - r * 1.6], [x + r * 1.5, y - r * 1.6], [x + r * 1.5, y + cap[1] * r, 1], [x + r * 0.2, y + ((cap[0] + cap[1]) / 2 + 0.08) * r], [x - r * 1.5, y + cap[0] * r, 1]], DARK, { lift: up(h, 0.8), edge: 0.4, ek: 0.18, tk: 0.2, cut: 0 }); }); return e; }
// the same eye from above and behind: the cap covers the near half
const nape = (h, x, y, r, rot) => { const e = h.piece(ell(x, y, r, r * 1.14, rot, 16), RED, { v: 0.12, lift: up(h, 0.9), edge: 0.5, ek: 0.35, cut: 0.4, turn: 19, soft: 0.42, amp: 0.2, tk: 0.3 }); h.on(e, () => h.piece([[x - r * 1.6, y + r * 1.8], [x + r * 1.6, y + r * 1.8], [x + r * 1.6, y - r * 0.02 + Math.sign(rot) * r * 0.2, 1], [x, y - r * 0.12], [x - r * 1.6, y - r * 0.02 - Math.sign(rot) * r * 0.2, 1]], DARK, { lift: up(h, 0.8), edge: 0.4, ek: 0.18, tk: 0.2, cut: 0 })); return e; };
// belly with its belts; n belts, drawn across the axis
const belts = (h, P, c, list) => h.on(P, () => { for (const q of list) h.flat(q, c.B, { tk: 0.3 }); });
const stripe = (h, P, c, list) => h.on(P, () => { for (const q of list) h.flat(band(q[0], q[1], { ends: [0, 0] }), c.S, { raw: 1, cut: 0, tk: 0.2 }); });
const F = {};

/* ---------- the big one: washes its hands before supper, and it is not going to be the supper ---------- */
F.rub = (h, o = {}) => { const c = o.coat || BLUE;
  wing(h, -13, 1, -173, 48, 27, 0.05, { lean: 0.45 }); wing(h, 14, 0, -9, 47, 27, 0.5, { lean: -0.35 });
  leg(h, [[-8, 22], [-20, 29], [-22, 43], [-27, 46]], 5); leg(h, [[9, 22], [22, 27], [23, 41], [28, 43]], 5);
  const a = h.piece([[-13, 6], [-17, 18], [-14, 32], [-4, 41], [5, 41], [14, 32], [18, 18], [13, 6]], c.A, { v: -0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 22], [0, 27], [20, 21], [20, 26], [0, 32], [-20, 27]], [[-18, 33], [0, 38], [18, 32], [16, 36], [0, 42], [-16, 37]]]); h.on(a, () => h.flat([[8, 0], [13, 14], [10, 30], [6, 44], [30, 44], [30, 0]], c.L, { v: -0.1 }));
  leg(h, [[-14, 9], [-30, 12], [-36, 27], [-42, 29]], 5); leg(h, [[15, 8], [32, 9], [39, 23], [44, 24]], 5);
  const t = h.piece([[-17, -6], [-20, 6], [-13, 17], [0, 20.5], [13, 17], [20.5, 5], [17, -7], [0, -12]], c.T, { v: 0.15, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[7, -16], [12, -2], [9, 12], [4, 24], [30, 24], [30, -16]], c.L, { v: 0 })); stripe(h, t, c, [[[[-9, -14], [-10, 4], [-6, 21]], [3.4, 4.4, 2]], [[[7, -14], [8, 4], [5, 21]], [3, 4, 2]]]);
  // face: silver, between two eyes that take up all the room there is
  h.piece([[-10, -26], [0, -29], [11, -26], [13, -12], [6, -2], [-5, -2], [-12, -12]], FACE, { v: -0.1, lift: up(h, 1.2), edge: 0.5 }); for (const s of [-1, 1]) h.slit([[s * 1.6, -15], [s * 3.6, -10], [s * 3.2, -5.4]], 2.4, { col: DARK });
  eye(h, -13.6, -16.4, 12.6, [-0.52, 0.2], { rot: -8 }); eye(h, 14.4, -17.4, 13.2, [0.16, -0.5], { rot: 8 });
  h.piece([[-3, -5, 1], [3.4, -5, 1], [2.8, 2.4], [6.8, 6], [6, 9.6], [0.4, 11], [-5.6, 9.4], [-6.2, 5.8], [-2.6, 2.4]], DARK, { v: 0.1, lift: up(h, 1.4), edge: 0.5, ek: 0.25, tk: 0.2 });
  const m = h.hand ? 1 : 0; leg(h, m ? [[14, 7], [26, 13], [23, 23], [9, 23], [0.4, 18.6]] : [[14, 7], [25, 15], [21, 25], [8, 20.5], [1.6, 14.6]], 5); leg(h, m ? [[-14, 7], [-24, 17], [-18, 28.4], [-6, 19], [1.6, 10.4]] : [[-14, 7], [-25, 16], [-20, 27], [-7, 21], [0.4, 13]], 5); };

/* ---------- passing by. Seen from the side, flies to the right ---------- */
F.side = (h, o = {}) => { const c = o.coat || GREEN;
  leg(h, [[2, 9], [-3, 19], [-14, 23], [-18, 21]], 4.2); leg(h, [[13, 8], [15, 19], [7, 27], [2, 27]], 4.2);
  wing(h, 1, -11, -112, 41, 21, -0.05, { lean: 0.4 });
  const a = h.piece([[3, -9], [-10, -13], [-26, -10], [-37, -1], [-40, 6], [-31, 11], [-14, 13], [2, 9]], c.A, { v: 0, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-10, -18], [-5, -16], [-8, 0], [-6, 18], [-12, 18], [-14, 0]], [[-24, -16], [-19, -16], [-22, 0], [-18, 18], [-24, 18], [-28, 0]], [[-36, -10], [-32, -10], [-34, 4], [-32, 14], [-37, 14]]]); h.on(a, () => h.flat([[-44, 4], [-20, 5], [0, 4], [6, 16], [-44, 16]], c.B, { a: 0.35, tk: 0 }));
  const t = h.piece([[-5, -10], [5, -16], [16, -14], [22, -5], [18, 7], [6, 12], [-4, 8]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-6, -6], [8, -9], [22, -8]], [2, 3.6, 3]]]); h.on(t, () => h.flat([[-10, 4], [6, 4], [24, 0], [24, 16], [-10, 16]], c.S, { a: 0.4, tk: 0 }));
  leg(h, [[-1, 9], [-10, 17], [-23, 17], [-27, 14]], 4.6); leg(h, [[8, 11], [7, 22], [-4, 30], [-9, 29]], 4.6); leg(h, [[17, 6], [26, 14], [23, 25], [19, 28]], 4.6);
  h.piece([[33, -9], [38, -4], [37, 2], [31, 5], [27, 1], [28, -7]], FACE, { v: 0.05, lift: up(h, 1), edge: 0.5 }); h.piece([[31, 1], [35, 0], [38, 6], [42, 9], [40, 13], [34, 13], [31, 8]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 });
  eye(h, 26.4, -8, 11.4, [-0.3, 0.16], { rot: 10, tall: 1.1 }); wing(h, 5, -13, -140, 46, 23, 0.45, { lean: 0.5 }); };

/* ---------- facing us, arms folded. Has asked to see the manager ---------- */
F.arms = (h, o = {}) => { const c = o.coat || GREEN;
  wing(h, -12, 0, 170, 45, 25, 0, { lean: 0.35 }); wing(h, 13, -1, -2, 45, 25, 0.5, { lean: -0.35 });
  leg(h, [[-7, 22], [-13, 32], [-9, 42], [-12, 45]], 4.6); leg(h, [[8, 21], [15, 30], [13, 41], [17, 43]], 4.6);
  const a = h.piece([[-12, 8], [-16, 21], [-11, 34], [1, 39], [12, 33], [16, 20], [12, 8]], c.A, { v: 0.02, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 23], [0, 27], [20, 22], [20, 27], [0, 32], [-20, 28]], [[-14, 33], [0, 37], [14, 32], [12, 38], [0, 42], [-12, 38]]]);
  const t = h.piece([[-16, -6], [-18, 6], [-12, 17], [1, 20], [13, 16], [19, 5], [16, -7], [0, -11]], c.T, { v: 0.15, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[8, -16], [12, 0], [6, 22], [30, 22], [30, -16]], c.L, { v: 0 })); stripe(h, t, c, [[[[-7, -14], [-9, 4], [-6, 20]], [3, 4, 2]], [[[7, -14], [8, 4], [5, 20]], [3, 4, 2]]]);
  leg(h, [[16, 3], [27, 8], [17, 16], [-4, 12.6], [-10, 8]], 5.4); leg(h, [[-16, 3], [-27, 9], [-16, 17.6], [2, 16], [9, 9.6]], 5.4);
  h.piece([[-9, -27], [0, -30], [10, -28], [12, -14], [5, -4], [-4, -4], [-11, -13]], FACE, { v: -0.1, lift: up(h, 1.2), edge: 0.5 });
  eye(h, -12.4, -18, 11.8, [-0.12, 0.06], { rot: -6 }); eye(h, 13.4, -19.6, 12.2, [0, -0.2], { rot: 6 }); h.piece([[-3, -7, 1], [3, -7, 1], [2.6, -2], [5, 1], [0, 3], [-5, 1], [-2.4, -2]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 }); };

/* ---------- from above, climbing. The head is up ---------- */
F.up = (h, o = {}) => { const c = o.coat || BLUE;
  leg(h, [[-10, -6], [-21, -14], [-23, -25]], 4.4); leg(h, [[10, -7], [20, -17], [20, -28]], 4.4); leg(h, [[-10, 6], [-19, 14], [-21, 27], [-25, 31]], 4.4); leg(h, [[10, 6], [20, 12], [25, 24], [30, 27]], 4.4);
  const a = h.piece([[-12, 6], [-15, 18], [-10, 32], [0, 40], [9, 33], [15, 19], [12, 6]], c.A, { v: 0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 16], [0, 13], [20, 16], [20, 21], [0, 18], [-20, 21]], [[-18, 27], [0, 24], [18, 27], [18, 32], [0, 29], [-18, 32]]]); h.on(a, () => h.flat([[5, 0], [9, 20], [4, 42], [24, 42], [24, 0]], c.L, { v: -0.1 }));
  wing(h, -8, -2, 157, 47, 23, 0, { lean: -0.6 }); wing(h, 8, -3, 21, 47, 23, 0.5, { lean: 0.6 });
  const t = h.piece([[-13, -13], [-16, -2], [-13, 9], [0, 13], [13, 9], [16, -3], [13, -14], [0, -17]], c.T, { v: 0.15, lift: up(h, 1.4), edge: 0.6 }); stripe(h, t, c, [[[[-8, -16], [-9, -2], [-6, 12]], [2.6, 3.8, 2]], [[[-1, -18], [-1, -2], [-1, 13]], [2, 3, 2]], [[[7, -16], [7, -2], [5, 12]], [2.6, 3.8, 2]]]);
  h.piece([[-8, -20], [0, -31], [8, -20], [0, -13]], FACE, { v: 0, lift: up(h, 1), edge: 0.5 }); nape(h, -9.8, -20.6, 10, 16); nape(h, 10, -21.6, 10.2, -16); };

/* ---------- head first. Seen from the side, flies down to the right ---------- */
F.dive = (h, o = {}) => { const c = o.coat || BLUE;
  wing(h, -6, -10, -159, 45, 17, -0.05, { lean: 0.3 });
  const a = h.piece([[-2, -14], [-16, -18], [-30, -15], [-38, -9], [-33, -2], [-20, 4], [-6, 6]], c.A, { v: 0.02, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-14, -24], [-9, -22], [-13, -6], [-13, 10], [-18, 8], [-19, -8]], [[-28, -20], [-23, -20], [-27, -6], [-26, 4], [-31, 4], [-33, -8]]]);
  leg(h, [[0, 8], [-10, 13], [-22, 11]], 4.4); leg(h, [[8, 13], [-1, 20], [-13, 20]], 4.4); leg(h, [[12, 14], [2, 27], [-8, 31]], 4.4);
  const t = h.piece([[-8, -12], [4, -15], [15, -7], [20, 5], [13, 14], [0, 11], [-9, 3]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-10, -8], [4, -5], [18, 4]], [2, 3.6, 3]]]);
  h.piece([[20, 8], [30, 10], [32, 20], [24, 24], [14, 18]], FACE, { v: -0.05, lift: up(h, 1), edge: 0.5 }); eye(h, 14, 18, 9.8, [-0.5, 0.1], { rot: 30 }); eye(h, 25.4, 9.4, 10.6, [-0.1, -0.5], { rot: 40 });
  h.piece([[26, 20, 1], [30, 17, 1], [34, 23], [38, 24], [37, 29], [31, 30], [28, 26]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 }); wing(h, 0, -13, -138, 46, 20, 0.5, { lean: 0.5 }); };

/* ---------- coming round the corner, to the left, leaning into it ---------- */
F.turn = (h, o = {}) => { const c = o.coat || GREEN;
  wing(h, 11, -8, -34, 44, 25, 0.4, { lean: -0.2 }); leg(h, [[8, 10], [16, 19], [27, 20], [30, 24]], 4.4); leg(h, [[0, 12], [6, 23], [16, 28], [17, 33]], 4.4);
  const a = h.piece([[6, -10], [20, -8], [31, 0], [36, 11], [30, 18], [18, 17], [5, 11]], c.A, { v: 0.12, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[17, -14], [22, -13], [19, 4], [14, 22], [9, 20], [14, 4]], [[28, -8], [33, -6], [31, 8], [26, 24], [21, 22], [26, 8]]]);
  const t = h.piece([[-12, -8], [-2, -14], [10, -12], [15, -1], [11, 12], [-1, 15], [-12, 9]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-8, -12], [2, -5], [6, 10]], [2.4, 3.8, 2]], [[[2, -14], [10, -6], [13, 6]], [2.4, 3.4, 2]]]);
  h.piece([[-28, -12], [-20, -20], [-12, -14], [-14, 0], [-22, 6], [-28, 0]], FACE, { v: -0.1, lift: up(h, 1), edge: 0.5 }); eye(h, -28.6, -9, 8.8, [-0.36, 0.3], { tall: 1.24, rot: -6 }); eye(h, -11, -11, 12.4, [0.26, -0.44], { rot: 8 });
  h.piece([[-24, 0, 1], [-18.4, 0, 1], [-19, 6], [-16, 10], [-21, 13], [-27, 10], [-24.4, 6]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 }); leg(h, [[-9, 9], [-18, 18], [-16, 29], [-20, 33]], 4.8); leg(h, [[-1, 13], [-5, 25], [3, 33], [1, 37]], 4.8); wing(h, 7, -11, -76, 46, 23, 0.1, { lean: 0.1 }); };

/* ---------- going away, but not without a last look ---------- */
F.back = (h, o = {}) => { const c = o.coat || BLUE;
  leg(h, [[-11, 4], [-24, 6], [-29, 18], [-34, 20]], 4.6); leg(h, [[12, 3], [25, 3], [31, 14], [36, 15]], 4.6);
  h.piece([[4, -22], [14, -28], [22, -24], [20, -12], [8, -10]], FACE, { v: 0, lift: up(h, 0.8), edge: 0.5 }); eye(h, -7, -18, 9, [0.1, 0.3], { rot: -14 }); eye(h, 12, -22, 11, [0.24, -0.34], { rot: 10 });
  const t = h.piece([[-15, -9], [-17, 2], [-10, 11], [2, 13], [13, 9], [17, -2], [13, -12], [-1, -15]], c.T, { v: 0.1, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-8, -14], [-8, 0], [-5, 12]], [2.8, 4, 2]], [[[6, -15], [7, 0], [5, 12]], [2.8, 4, 2]]]);
  wing(h, -8, -4, -164, 45, 24, 0, { lean: 0.3 }); wing(h, 9, -6, -18, 45, 24, 0.5, { lean: -0.4 });
  const a = h.piece([[-14, 4], [-20, 17], [-17, 32], [-5, 42], [8, 41], [18, 30], [20, 15], [13, 3], [0, 0]], c.A, { v: 0.12, lift: up(h, 1.6), edge: 0.7 }); belts(h, a, c, [[[-24, 12], [0, 8], [24, 10], [24, 16], [0, 14], [-24, 18]], [[-24, 25], [0, 22], [24, 23], [24, 29], [0, 28], [-24, 31]]]); h.on(a, () => { h.flat([[9, 0], [13, 18], [9, 34], [4, 46], [30, 46], [30, 0]], c.L, { v: -0.05 }); h.flat([[-6, 36], [4, 35], [3, 46], [-8, 46]], c.B, { tk: 0.2 }); });
  leg(h, [[-12, 26], [-22, 34], [-20, 46]], 4.6); leg(h, [[13, 24], [23, 31], [23, 42]], 4.6); };

/* ---------- on its back, for no reason ---------- */
F.loop = (h, o = {}) => { const c = o.coat || GREEN;
  wing(h, 2, 9, 118, 42, 21, -0.1, { lean: -0.4 });
  const a = h.piece([[4, 8], [16, 12], [31, 8], [40, -1], [36, -8], [24, -11], [8, -10]], c.A, { v: 0.1, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[12, 18], [17, 18], [15, 0], [18, -18], [13, -18], [9, 0]], [[27, 16], [31, 14], [28, 0], [31, -16], [26, -16], [23, 0]]]);
  const t = h.piece([[8, 10], [-2, 15], [-14, 11], [-18, 0], [-12, -10], [0, -12], [9, -6]], c.T, { v: 0.05, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[-24, 6], [-10, 4], [4, 3.4], [16, 1], [16, 24], [-24, 24]], c.S, { a: 0.6, tk: 0.2 }));
  for (const q of [[[7, -9], [14, -19], [25, -20], [29, -25]], [[-1, -11], [3, -23], [13, -30], [12, -35]], [[-10, -8], [-16, -20], [-9, -31], [-12, -36]]]) leg(h, q, 4.8);
  h.piece([[-28, 2], [-34, -3], [-32, -10], [-26, -12], [-21, -6]], FACE, { v: 0, lift: up(h, 1), edge: 0.5 }); h.piece([[-27, -8, 1], [-31, -7, 1], [-35, -13], [-39, -15], [-37, -20], [-31, -20], [-28, -15]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 });
  eye(h, -22, 3, 11, [0.1, -0.44], { rot: -10, tall: 1.1 }); wing(h, 5, 11, 52, 44, 23, 0.25, { lean: 0.4 }); };

/* ---------- the small ones, far off. Four pieces and an attitude ---------- */
F.mite0 = (h, o = {}) => { const c = o.coat || BLUE; wing(h, -10, 3, -176, 44, 27, 0.05, { lean: 0.3 }); wing(h, 10, 2, -6, 45, 27, 0.5, { lean: -0.3 }); for (const q of [[[-9, 12], [-20, 18], [-19, 33]], [[9, 12], [21, 16], [21, 31]]]) leg(h, q, 7); const a = h.piece([[-14, -2], [-16, 14], [-9, 31], [1, 36], [10, 30], [16, 14], [14, -2]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 14], [0, 18], [20, 13], [20, 22], [0, 27], [-20, 22]]]); eye(h, -12, -11, 13, [-0.3, 0.2]); eye(h, 13, -12, 13.6, [0.16, -0.36]); };
F.mite1 = (h, o = {}) => { const c = o.coat || GREEN; wing(h, 0, -7, -112, 42, 25, 0); for (const q of [[[-8, 8], [-14, 20], [-24, 24]], [[6, 9], [6, 23], [-3, 30]]]) leg(h, q, 7); const a = h.piece([[-38, 4], [-28, -9], [-8, -14], [14, -12], [20, 0], [10, 11], [-14, 14], [-32, 12]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-14, -20], [-6, -20], [-9, 0], [-7, 20], [-15, 20], [-18, 0]]]); eye(h, 21, -7, 14, [-0.3, 0.14]); wing(h, 4, -10, -146, 44, 26, 0.5); };
F.mite2 = (h, o = {}) => { const c = o.coat || BLUE; for (const q of [[[-9, 6], [-22, 12], [-24, 25]], [[9, 6], [23, 9], [28, 21]]]) leg(h, q, 7); const a = h.piece([[-13, -10], [-16, 6], [-10, 26], [0, 35], [10, 26], [16, 6], [13, -10]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 12], [0, 9], [20, 12], [20, 20], [0, 17], [-20, 20]]]); wing(h, -7, -4, 160, 44, 25, 0); wing(h, 7, -5, 18, 44, 25, 0.5); nape(h, -11, -15.4, 12.4, 14); nape(h, 11.2, -16.6, 12.6, -14); };

// hovers on the spot with its wings straight up, and lets everything else hang
F.mite3 = (h, o = {}) => { const c = o.coat || BLUE; wing(h, -5, -8, -116, 47, 25, 0, { lean: -0.2 }); wing(h, 6, -9, -58, 48, 26, 0.5, { lean: 0.2 }); for (const q of [[[-7, 24], [-13, 34], [-8, 45]], [[6, 24], [10, 35], [17, 43]]]) leg(h, q, 7); const a = h.piece([[-12, -4], [-15, 10], [-11, 25], [0, 33], [11, 25], [15, 9], [12, -4]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 12], [0, 15], [20, 11], [20, 19], [0, 24], [-20, 20]]]); eye(h, -11.4, -9, 12.6, [-0.1, 0.24]); eye(h, 12.2, -10, 13.2, [0.2, -0.16]); };
// takes the corner: the near wing up, of the far one hardly anything, the far eye behind the near one, the legs blown back
F.mite4 = (h, o = {}) => { const c = o.coat || GREEN; wing(h, 4, -9, -104, 34, 13, -0.1); for (const q of [[[-6, 10], [-5, 25], [5, 32]], [[7, 13], [11, 27], [23, 30]]]) leg(h, q, 7); const a = h.piece([[-14, -10], [2, -13], [18, -7], [31, 5], [37, 17], [28, 21], [12, 17], [-4, 13], [-15, 5]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[15, -16], [23, -12], [19, 4], [13, 24], [5, 20], [11, 2]]]); eye(h, -24, -7, 10.4, [-0.3, 0.2], { tall: 1.16 }); eye(h, -9, -7.6, 14.4, [0.2, -0.36]); wing(h, 9, -11, -36, 49, 27, 0.5, { lean: 0.3 }); };

/* ---------- on somebody's head, as if it were a bench ---------- */
F.walk = (h, o = {}) => { const c = o.coat || BLUE;
  const m = h.hand ? 1 : 0; for (const q of m ? [[[-10, -10], [-14, -6], [-14, 0]], [[3, -10], [5, -5], [5, 0]], [[14, -10], [18, -6], [16, 0]]] : [[[-10, -10], [-17, -7], [-20, 0]], [[3, -10], [3, -5], [-1, 0]], [[14, -10], [21, -6], [22, 0]]]) leg(h, q, 4.6);
  const a = h.piece([[2, -26], [-12, -28], [-27, -23], [-37, -14], [-36, -8], [-20, -7], [0, -8]], c.A, { v: 0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-10, -34], [-5, -33], [-7, -18], [-5, -2], [-11, -2], [-13, -18]], [[-24, -32], [-19, -32], [-22, -16], [-20, -2], [-26, -2], [-29, -16]]]);
  const t = h.piece([[-5, -25], [6, -31], [17, -28], [22, -19], [18, -9], [5, -6], [-5, -10]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-6, -21], [8, -24], [22, -22]], [2, 3.6, 3]]]);
  for (const q of m ? [[[-3, -9], [-14, -6], [-18, 1]], [[8, -8], [8, -3], [2, 2]], [[17, -10], [25, -7], [25, 1]]] : [[[-3, -9], [-11, -5], [-12, 1]], [[8, -8], [10, -3], [7, 2]], [[17, -10], [27, -8], [30, 1]]]) leg(h, q, 5);
  h.piece([[33, -24], [38, -19], [37, -13], [31, -10], [27, -14], [28, -22]], FACE, { v: 0.05, lift: up(h, 1), edge: 0.5 }); h.piece([[31, -13], [35, -14], [38, -7], [41, -4], [39, 0], [33, 0], [31, -6]], DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 });
  eye(h, 26.4, -23, 11.4, [-0.2, 0.1], { rot: 10, tall: 1.1 }); wing(h, 2, -27, h.flick ? -146 : -166, 45, 19, 0.1, { lean: 0.2, still: 1 }); wing(h, 5, -28, h.flick ? -122 : -150, 46, 22, 0.5, { lean: 0.4, still: 1 }); };

/* ---------- it knows. The same blue bottle that was waiting for an apology a moment ago (arms): the same breast, the same belly with its two belts, the same red eyes. Only that a tongue has hit it from
   behind (tongue.js lays it on the front of the lobe). It is flat on its back: two hands and two feet lie on the pink, spread wide, as nobody sits by choice, and the two upper hands are thrown up. In the
   red domes the dark caps have flown up and off, like brows, and in each there is a cream disc with a very small pupil ---------- */
const fright = (h, x, y, r, disc, pupil, dx, dy, px, py, s) => { const e = h.piece(ell(x, y, r, r * 1.05, 0, 20), RED, { v: 0.12, lift: up(h, 1.2), edge: 0.6, ek: 0.35, cut: 0.4, turn: 20, soft: 0.42, amp: 0.2, tk: 0.3 });
  h.on(e, () => h.flat([[x - r * 1.4, y + r * 0.2], [x - r * 0.62, y + r * 0.66], [x + r * 0.3, y + r * 0.84], [x + r * 1.4, y + r * 0.66], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], RUST, { tk: 0.2 }));
  const w = h.piece(ell(x + dx * r, y + dy * r, r * disc, r * disc * 1.03, 0, 18), C.lily, { v: 0.25, lift: up(h, 0.5), edge: 0.3, cut: 0, tk: 0.2 }); h.on(w, () => h.flat(ell(x + px * r, y + py * r, r * pupil, r * pupil * 1.1, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }));
  h.piece([[-1.02, -0.86], [-0.74, -1.2], [-0.2, -1.5], [0.4, -1.72], [0.78, -1.6], [0.66, -1.36], [0.2, -1.24], [-0.36, -1.02], [-0.78, -0.78]].map(([a, b]) => [x + a * r * s, y + b * r]), DARK, { v: 0.14, lift: up(h, 1.4), edge: 0.7, ek: 0.36, tk: 0.2, cut: 0.4 }); };
F.caught = (h, o = {}) => { const c = o.coat || BLUE;
  wing(h, -13, -1, -170, 49, 27, 0.1, { lean: 0.4 }); wing(h, 13, -2, -15, 49, 27, 0.5, { lean: -0.3 });
  leg(h, [[-8, 30], [-22, 29], [-28, 40], [-33, 41]], 5.2); leg(h, [[8, 29], [21, 28], [27, 38], [32, 38]], 5.2); // feet on the pink
  const a = h.piece([[-12, 8], [-16, 21], [-12, 34], [1, 40], [12, 34], [16, 20], [12, 8]], c.A, { v: 0.04, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 23], [0, 27], [20, 22], [20, 27], [0, 32], [-20, 28]], [[-14, 33], [0, 37], [14, 32], [12, 38], [0, 42], [-12, 38]]]); h.on(a, () => h.flat([[8, 0], [12, 16], [9, 32], [3, 46], [30, 46], [30, 0]], c.L, { v: -0.1 }));
  const t = h.piece([[-17, -6], [-19, 6], [-12, 17], [1, 20], [13, 16], [20, 5], [17, -7], [0, -12]], c.T, { v: 0.18, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[8, -16], [12, 0], [6, 22], [30, 22], [30, -16]], c.L, { v: 0.05 }));
  stripe(h, t, c, [[[[-10, -8], [-10.6, -1], [-10.4, 5]], [3, 4.2, 2.6]], [[[9.6, -9], [10.6, -2], [10.4, 4]], [3, 4.2, 2.6]]]); // of the two dark stripes of a blue bottle only the short upper ends. Straps make dungarees, and dashes under the mouth are tears
  leg(h, [[-15, 3], [-31, 5], [-36, -10], [-42, -13]], 5.4); leg(h, [[15, 2], [32, 2], [37, -13], [43, -17]], 5.4); // hands up
  leg(h, [[-15, 9], [-29, 10], [-35, 21], [-40, 22]], 5.4); leg(h, [[15, 8], [28, 10], [32, 21], [37, 21]], 5.4); // hands down, on the pink
  h.piece([[-10, -27], [0, -30], [11, -28], [14, -12], [8, 3], [-7, 3], [-13, -12]], FACE, { v: 0, lift: up(h, 1.2), edge: 0.5 });
  fright(h, -14.6, -18.4, 15, 0.52, 0.18, 0.12, -0.06, 0.34, -0.14, 1); fright(h, 15.6, -20, 16, 0.6, 0.17, 0.12, -0.06, 0.34, -0.16, -1); // one eye a little wider than the other
  h.piece([[-5.4, -3.6], [0.2, -6.8], [6, -3.6], [6.8, 4], [0.8, 9.6], [-5.8, 4.6]], DARK, { v: 0.05, lift: up(h, 1), edge: 0.5, tk: 0.2 }); h.flat([[-3, -1.4], [0.3, -3.4], [3.6, -1.2], [3.8, 3.4], [0.6, 6.4], [-3.2, 3.6]], '#8b2f36', { tk: 0 }); };
F.caught.stuck = [[-38, 22], [-31, 41], [34.6, 21.4], [29.6, 38.4]]; // where hands and feet have sunk into whatever it sticks to
/* the dot of an i: a fly that sits still, seen from above, its two wings folded over its back. They are cut from the paper of the letters, so that from afar it is simply a dot. 44 across */
F.dot = (h, o = {}) => { const col = o.col || C.cream, q = h.at(0, 0, 1, -14);
  for (const p of [[[-10, -6], [-22, -13], [-25, -22]], [[11, -6], [23, -12], [27, -20]], [[-13, 6], [-27, 9], [-32, 19]], [[13, 6], [28, 8], [33, 17]]]) leg(q, p, 6);
  for (const [x, v] of [[-9.6, 0], [10, 0.4]]) { q.piece(ell(x, -19, 9.4, 9.6, x * 2, 12), RED, { v: 0.2, lift: 0.5, edge: 0.4, cut: 0, tk: 0 }); q.flat(ell(x * 0.7, -15, 7.6, 7, 0, 12), DARK, { cut: 0, tk: 0 }); }
  q.piece([[-12, -13], [0, -18], [12, -13], [14, 0], [0, 6], [-14, 0]], DARK, { v: 0.1, lift: 0.5, edge: 0.4, tk: 0 });
  q.piece([[1, -9], [10, -8], [19, 4], [22, 19], [15, 29], [5, 27], [0, 14]], col, { v: 0, lift: 0.7, edge: 0.6, tex: 'chalk', tk: 0.3 }); q.piece([[0, -10], [-10, -8], [-20, 4], [-23, 18], [-17, 29], [-6, 29], [2, 16]], col, { v: 0.1, lift: 1, edge: 0.6, tex: 'chalk', tk: 0.3 }); q.slit([[-5, -4], [-10, 10], [-14, 22]], 2, { col: GREY }); q.slit([[8, -2], [13, 10], [15, 21]], 2, { col: GREY }); };
/* what still looks out when the mouth is shut: he went in head first, so it is the striped end of him, a wing on either side and two feet kicking. White wings alone are petals, or a paper handkerchief, and if
   they hang evenly it is a bow tie */
F.leftover = (h, o = {}) => { const c = o.coat || BLUE, q = h.at(0, 0, o.k || 0.62, 9); wing(q, -9, -2, 163, 45, 24, 0.05, { lean: -0.3 }); wing(q, 10, -1, 27, 47, 25, 0.35, { lean: 0.3 }); leg(q, [[-8, -2], [-17, 9], [-11, 20], [-16, 25]], 5); leg(q, [[9, -2], [19, 8], [16, 19], [22, 21]], 5);
  const a = q.piece([[-15, -5, 1], [-13.6, 5], [-7, 12.4], [1, 14.6], [8.6, 12], [14, 4], [15, -5, 1]], c.A, { v: 0.04, lift: up(q, 1), edge: 0.6 }); belts(q, a, c, [[[-20, 2.4], [0, 6.4], [20, 1.4], [20, 6.4], [0, 11.4], [-20, 7.4]]]); q.on(a, () => q.flat([[8, -8], [10, 5], [6, 20], [30, 20], [30, -8]], c.L, { v: -0.1 })); };
/* any of them in the air: its shadow first, a good way below */
const fly = (h, name, o = {}) => { h.cast(q => F[name](q, o), o.high || 3.4 + h.k * 7, { r: 66, a: 0.36, steps: h.k > 0.7 ? 2 : 1 }); F[name](h, o); };
// the parts, for whoever cuts another fly: wing(h, x, y, angle, length, width, plane, { lean }), leg(h, points, width), eye(h, x, y, r, [cap outside, cap inside], { rot, tall, col, low }), belts and stripe(h, piece, coat, list)
Object.assign(root, { FLY: F, fly, FLYCOAT: { BLUE, GREEN }, FLYPARTS: { wing, leg, eye, nape, belts, stripe, up, DARK, RED, RUST, FACE, GREY } });
})(typeof self !== 'undefined' ? self : globalThis);
