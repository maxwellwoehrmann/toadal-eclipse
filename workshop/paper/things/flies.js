/* THE ORDINARY FLY, its nine coats, and gold.
   Units: 100 = from wing tip to wing tip, (0, 0) = the middle of the breast; whoever sits has (0, 0) on the ground between its feet.
   The approved cuts (kit/cut/fly.js) are cut here once more, stroke for stroke, but so that a coat may be more than five paints: wings, eyes, legs, a tie, a collar, a hat.
   In the two approved coats they are the same to the dot (bake/flies-src/same.js counts).

     fly.<coat>             its portrait: large with everything, under 50 px few pieces and thick legs
     fly.<coat>.<pose>      arms right left up back sit sitl      frames 0 1 2: wings level, up, down; for whoever sits: still, a flick of the wings, the hands rub the other way
     fly.<coat>.far.<pose>  the same seven and hover, in five to seven pieces
     arg { bare: 1 }        cut edge yes, no shadow outside the outline: that is how they are baked. Without it they throw their shadow far, as in the approved picture
   For whoever cuts another fly (a house, a strawberry): FLYKIT.wings, FLYKIT.eyes, FLYKIT.legs, FLYKIT.wing, FLYKIT.bent, FLYKIT.hat; see the end of the file                    */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, { ell, band, D, ring } = K, { raw } = root.LIMBS, FP = root.FLYPARTS, { up } = FP;
const DARK = '#12202a', RED = '#c93d26', RUST = '#8e2417', FACE = '#b9c4c4', GREY = '#8d98a2';

/* ================= the coats =================
   T breast, L its lit side, S the stripes on it, A belly, B its belts; W wings, V their veins, E eye, R its lower half, K cap, snout and legs, F face; M and N: body and belt of the small ones (T and B if nothing is said)
   seam: how high the breast lies on the belly when it is caught, 1 or less: on pale paper its shadow was a thin dark bow under the mouth, nearly a smile
   They have to be told apart at 25 px by light and dark:
     grey   middling, one dark belt            suit    black, a white shirt front, a red tie
     green  middling, a belt one can guess     plum    dark, a pale collar
     blue   dark, two cream belts              silver  pale and cold, blue eyes
     brown  pale breast, dark belly            pearl   the palest, eyes like dusk
     tophat black, and a hat                   gold    gold                                                                                                                       */
const COATS = {
  grey: { T: '#7d9fc1', L: '#b7d0df', S: '#24374f', A: '#6b8fb4', B: '#22334d' },
  green: { T: '#7f9a62', L: '#c3cb86', S: '#33472f', A: '#97a350', B: '#5f7038' },
  blue: { T: '#24374f', L: '#4f7ba4', S: '#12202a', A: '#24374f', B: '#efdfae' },
  brown: { T: '#d0a067', L: '#e3c38f', S: '#79503c', A: '#8a4a2c', B: '#5a3b2e' },
  suit: { T: '#1b2831', L: '#3a4a57', S: '#1b2831', A: '#1b2831', B: '#1b2831' },
  plum: { T: '#67486a', L: '#8b6a8a', S: '#3d2a44', A: '#573f5a', B: '#38263f', W: '#ad9fb4', V: '#67486a', F: '#a395a6' },
  silver: { T: '#b9c4c4', L: '#e2e8e4', S: '#7f8b95', A: '#aeb9bb', B: '#76838f', E: '#4f7ba4', R: '#24374f', F: '#8d98a2', seam: 0.5 },
  pearl: { T: '#e6dfcd', L: '#cfe0d6', S: '#c0b5b8', A: '#ddd5c4', B: '#bfb3b8', E: '#7a566c', R: '#573f5a', F: '#c3bcb4', V: '#a99aa6', seam: 0.5 },
  tophat: { T: '#1b2831', L: '#3a4a57', S: '#0f1a21', A: '#1b2831', B: '#2b3a45' },
  gold: { T: '#efb137', L: '#f8d27c', S: '#a8702a', A: '#e6a430', B: '#a8702a', W: '#f2c562', V: '#a8702a', E: '#d9782f', R: '#8a4a1f', K: '#5e3a1c', F: '#f8d27c', seam: 0.5 } };
for (const n in COATS) COATS[n].name = n;
const HE = { ...COATS.grey, name: 'bent', bent: 1 }; // the one of the whole story: an ordinary fly, but for one wing

/* ================= the parts ================= */
/* a wing: one petal, held at the root, so its shadow opens towards the tip. l length, w width, lean: which side is the fuller one. h.beat 1 up, 2 down */
const petal = (l, w, e) => [[0, -1.4], [l * 0.24, -w * (0.36 + e * 0.1)], [l * 0.56, -w * (0.55 + e * 0.12)], [l * 0.84, -w * (0.47 + e * 0.1)], [l, -w * 0.12], [l * 0.93, w * 0.26], [l * 0.62, w * (0.44 - e * 0.1)], [l * 0.26, w * (0.3 - e * 0.1)], [0, 1.6]];
const swing = (h, a, l, w, o) => { const b = h.beat || 0; if (!b || o.still) return [a, l, w]; const s = Math.cos(a * D) < 0 ? 1 : -1; return [a + s * (b === 1 ? 36 : -30) * (h.swing || 1) * (o.slow || 1), l * (b === 1 ? 0.98 : 1), w * (b === 1 ? 0.72 : 0.8)]; };
function wing(h, c, x, y, a0, l0, w0, v = 0.2, o = {}) { const [a, l, w] = swing(h, a0, l0, w0, o), q = h.at(x, y, 1, a), e = o.lean === undefined ? 0 : o.lean, col = c.W || C.lily, vein = c.V || GREY;
  const p = q.piece(petal(l, w, e), col, { v, lift: [up(h, 0.6), 0, 0, up(h, 2.6), l, 0], edge: 0.5, tex: 'chalk', tk: 0.35, amp: 0.3 });
  if (o.plain) return p; const s = h.k < 0.42 ? 2.3 : 1.7; q.slit([[l * 0.1, 0], [l * 0.42, -w * 0.12], [l * 0.82, -w * 0.16]], s, { col: vein }); if (h.k > 0.34) { q.slit([[l * 0.16, w * 0.04], [l * 0.42, w * 0.1], [l * 0.7, w * 0.16]], s * 0.85, { col: vein }); if (h.k > 0.8) q.slit([[l * 0.45, -w * 0.12], [l * 0.6, -w * 0.32], [l * 0.74, -w * 0.4]], 1.2, { col: vein }); } return p; }
/* THE bent wing: half of it has folded over, like a dog's ear. It is folded as paper is folded: what lies beyond the crease is turned over it and shows its other side.
   o.at how far out the crease is, o.fold how it runs, in degrees from the wing's own direction: the tip then points twice as far away. When the wing goes up, the ear stays behind, and the other way round */
const under = '#e2d5b4';
function bent(h, c, x, y, a0, l0, w0, v = 0.2, o = {}) { const [a, l, w] = swing(h, a0, l0, w0, o), q = h.at(x, y, 1, a), e = o.lean || 0, b = h.beat || 0, P = K.curve(petal(l, w, e), true, 0.8), t = ((o.fold === undefined ? 52 : o.fold) + (b === 1 ? 6 : b === 2 ? -7 : 0)) * D, m = [l * (o.at || 0.52), -w * 0.06], n = [Math.sin(t), -Math.cos(t)], side = p => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1];
  const part = s => { const r = []; P.forEach((p, i) => { const z = P[(i + 1) % P.length], d0 = side(p) * s, d1 = side(z) * s; if (d0 >= 0) r.push([p[0], p[1]]); if ((d0 >= 0) !== (d1 >= 0)) { const k = d0 / (d0 - d1); r.push([p[0] + (z[0] - p[0]) * k, p[1] + (z[1] - p[1]) * k, 1]); } }); return r; };
  const col = c.W || C.lily, vein = c.V || GREY, s = h.k < 0.42 ? 2.3 : 1.7, over = p => { const d = side(p); return p[2] ? [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1], 1] : [p[0] - 2 * d * n[0], p[1] - 2 * d * n[1]]; };
  const raw1 = { raw: 1, edge: 0.5, tex: 'chalk', tk: 0.35, amp: 0.3 }, root1 = q.piece(part(-1), col, { v, lift: [up(h, 0.6), 0, 0, up(h, 2), l * 0.5, 0], ...raw1 });
  q.on(root1, () => q.slit([[l * 0.1, 0], [l * 0.36, -w * 0.12], [l * 0.7, -w * 0.16]], s, { col: vein })); if (h.k > 0.34) q.on(root1, () => q.slit([[l * 0.16, w * 0.04], [l * 0.36, w * 0.1], [l * 0.6, w * 0.16]], s * 0.85, { col: vein }));
  // the ear
  const z = q.at(m[0], m[1]), E = part(1).map(over).map(p => (p[2] ? [p[0] - m[0], p[1] - m[1], 1] : [p[0] - m[0], p[1] - m[1]])), tip = over([l, -w * 0.12]), ear = z.piece(E, o.under || c.U || under, { v: v - 0.1, lift: [up(h, 0.5), 0, 0, up(h, 3), tip[0] - m[0], tip[1] - m[1]], ...raw1 });
  if (h.k > 0.3) z.on(ear, () => z.slit([[(tip[0] - m[0]) * 0.12, (tip[1] - m[1]) * 0.12], [(tip[0] - m[0]) * 0.45 + 1, (tip[1] - m[1]) * 0.45], [(tip[0] - m[0]) * 0.86, (tip[1] - m[1]) * 0.86]], s, { col: vein })); return ear; }
/* a leg: a thick thigh, a knee that is a corner, a thinner shin and a little flat foot, one piece */
const legOf = (pts, w) => { const n = pts.length, k = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], parts = []; for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], q = i / Math.max(1, n - 2), u = w * (1.2 - 0.42 * q), v = w * (0.94 - 0.36 * q), m = [k(a, b, 0.5)[0] + (b[1] - a[1]) * 0.05, k(a, b, 0.5)[1] - (b[0] - a[0]) * 0.05]; parts.push(raw(band([a, m, b], i === 0 ? [u * 0.86, u * 1.1, v] : i === n - 2 ? [u * 0.8, u * 0.86, u] : [u * 0.96, u, v * 0.86], { ends: [1, 1], step: 0.8 }), { cut: 0 })); } return parts; };
const leg = (h, c, pts, w = 4.2) => { const P = h.piece({ many: legOf(pts, w) }, c.K || DARK, { v: 0.05, lift: up(h, 0.7), edge: 0.5, ek: 0.2, tk: 0.2 }); if (c.cuff && pts.length > 4 && !h.mono) c.cuff(h, P, pts, w); return P; };
/* an eye: a red half ball under a dark cap. cap: the edge of the cap from its outer to its inner end, in parts of the radius: where it hangs low, he is cross */
function eye(h, c, x, y, r, cap, o = {}) { const e = h.piece(ell(x, y, r, r * (o.tall || 1.06), o.rot || 0, 16), c.E || RED, { v: 0.1, lift: up(h, 0.9), edge: 0.5, ek: 0.35, cut: 0.4, turn: 19, soft: 0.42, amp: 0.2, tk: 0.3 });
  h.on(e, () => { h.flat([[x - r * 1.4, y + r * 0.1], [x - r * 0.6, y + r * 0.62], [x + r * 0.3, y + r * 0.82], [x + r * 1.4, y + r * 0.7], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], c.R || RUST, { tk: 0.2 });
    if (cap) h.piece([[x - r * 1.5, y - r * 1.6], [x + r * 1.5, y - r * 1.6], [x + r * 1.5, y + cap[1] * r, 1], [x + r * 0.2, y + ((cap[0] + cap[1]) / 2 + 0.08) * r], [x - r * 1.5, y + cap[0] * r, 1]], c.K || DARK, { lift: up(h, 0.8), edge: 0.4, ek: 0.18, tk: 0.2, cut: 0 }); }); return e; }
// the same eye from above and behind: the cap covers the near half
const nape = (h, c, x, y, r, rot) => { const e = h.piece(ell(x, y, r, r * 1.14, rot, 16), c.E || RED, { v: 0.12, lift: up(h, 0.9), edge: 0.5, ek: 0.35, cut: 0.4, turn: 19, soft: 0.42, amp: 0.2, tk: 0.3 }); h.on(e, () => h.piece([[x - r * 1.6, y + r * 1.8], [x + r * 1.6, y + r * 1.8], [x + r * 1.6, y - r * 0.02 + Math.sign(rot) * r * 0.2, 1], [x, y - r * 0.12], [x - r * 1.6, y - r * 0.02 - Math.sign(rot) * r * 0.2, 1]], c.K || DARK, { lift: up(h, 0.8), edge: 0.4, ek: 0.18, tk: 0.2, cut: 0 })); return e; };
const belts = (h, P, c, list) => h.on(P, () => { for (const q of list) h.flat(q, c.B, { tk: 0.3 }); });
const stripe = (h, P, c, list) => h.on(P, () => { for (const q of list) h.flat(band(q[0], q[1], { ends: [0, 0] }), c.S, { raw: 1, cut: 0, tk: 0.2 }); });
const snout = (h, c, pts, l = 1) => h.piece(pts, c.K || DARK, { v: 0.1, lift: up(h, l), edge: 0.5, ek: 0.25, tk: 0.2 });
const face = (h, c, pts, v, l = 1) => h.piece(pts, c.F || FACE, { v, lift: up(h, l), edge: 0.5 });
// what a coat wears besides paint is put on between two pieces: 'belly' 'breast' 'neck' 'head'. at: where the neck, the tie, the hat are in this pose
const wear = (h, c, what, at, P) => { if (c.wear && c.wear[what]) c.wear[what](h, at, P, c); };

const F = {}, AT = {};
/* ---------- facing us, arms folded ---------- */
AT.arms = {};
F.arms = (h, c) => { const at = AT.arms;
  wing(h, c, -12, 0, 170, 45, 25, 0, { lean: 0.35 }); c.bent ? bent(h, c, 13, -1, -12, 56, 26, 0.5, { lean: -0.2, at: 0.54, fold: 53 }) : wing(h, c, 13, -1, -2, 45, 25, 0.5, { lean: -0.35 });
  leg(h, c, [[-7, 22], [-13, 32], [-9, 42], [-12, 45]], 4.6); leg(h, c, [[8, 21], [15, 30], [13, 41], [17, 43]], 4.6);
  const a = h.piece([[-12, 8], [-16, 21], [-11, 34], [1, 39], [12, 33], [16, 20], [12, 8]], c.A, { v: 0.02, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 23], [0, 27], [20, 22], [20, 27], [0, 32], [-20, 28]], [[-14, 33], [0, 37], [14, 32], [12, 38], [0, 42], [-12, 38]]]); wear(h, c, 'belly', at, a);
  const t = h.piece([[-16, -6], [-18, 6], [-12, 17], [1, 20], [13, 16], [19, 5], [16, -7], [0, -11]], c.T, { v: 0.15, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[8, -16], [12, 0], [6, 22], [30, 22], [30, -16]], c.L, { v: 0 })); stripe(h, t, c, [[[[-7, -14], [-9, 4], [-6, 20]], [3, 4, 2]], [[[7, -14], [8, 4], [5, 20]], [3, 4, 2]]]); wear(h, c, 'breast', at, t);
  leg(h, c, [[16, 3], [27, 8], [17, 16], [-4, 12.6], [-10, 8]], 5.4); leg(h, c, [[-16, 3], [-27, 9], [-16, 17.6], [2, 16], [9, 9.6]], 5.4); wear(h, c, 'neck', at);
  face(h, c, [[-9, -27], [0, -30], [10, -28], [12, -14], [5, -4], [-4, -4], [-11, -13]], -0.1, 1.2);
  eye(h, c, -12.4, -18, 11.8, [-0.12, 0.06], { rot: -6 }); eye(h, c, 13.4, -19.6, 12.2, [0, -0.2], { rot: 6 }); snout(h, c, [[-3, -7, 1], [3, -7, 1], [2.6, -2], [5, 1], [0, 3], [-5, 1], [-2.4, -2]]); wear(h, c, 'head', at); };

/* ---------- passing by, to the right ---------- */
AT.right = {};
F.right = (h, c) => { const at = AT.right;
  leg(h, c, [[2, 9], [-3, 19], [-14, 23], [-18, 21]], 4.2); leg(h, c, [[13, 8], [15, 19], [7, 27], [2, 27]], 4.2);
  c.bent ? bent(h, c, 6, -12, -84, 50, 24, 0.1, { fold: 46, at: 0.52, slow: 0.5 }) : wing(h, c, 1, -11, -112, 41, 21, -0.05, { lean: 0.4 });
  const a = h.piece([[3, -9], [-10, -13], [-26, -10], [-37, -1], [-40, 6], [-31, 11], [-14, 13], [2, 9]], c.A, { v: 0, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-10, -18], [-5, -16], [-8, 0], [-6, 18], [-12, 18], [-14, 0]], [[-24, -16], [-19, -16], [-22, 0], [-18, 18], [-24, 18], [-28, 0]], [[-36, -10], [-32, -10], [-34, 4], [-32, 14], [-37, 14]]]); h.on(a, () => h.flat([[-44, 4], [-20, 5], [0, 4], [6, 16], [-44, 16]], c.B, { a: 0.35, tk: 0 })); wear(h, c, 'belly', at, a);
  const t = h.piece([[-5, -10], [5, -16], [16, -14], [22, -5], [18, 7], [6, 12], [-4, 8]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-6, -6], [8, -9], [22, -8]], [2, 3.6, 3]]]); h.on(t, () => h.flat([[-10, 4], [6, 4], [24, 0], [24, 16], [-10, 16]], c.S, { a: 0.4, tk: 0 })); wear(h, c, 'breast', at, t);
  leg(h, c, [[-1, 9], [-10, 17], [-23, 17], [-27, 14]], 4.6); leg(h, c, [[8, 11], [7, 22], [-4, 30], [-9, 29]], 4.6); leg(h, c, [[17, 6], [26, 14], [23, 25], [19, 28]], 4.6); wear(h, c, 'neck', at);
  face(h, c, [[33, -9], [38, -4], [37, 2], [31, 5], [27, 1], [28, -7]], 0.05); snout(h, c, [[31, 1], [35, 0], [38, 6], [42, 9], [40, 13], [34, 13], [31, 8]]);
  eye(h, c, 26.4, -8, 11.4, [-0.3, 0.16], { rot: 10, tall: 1.1 }); wing(h, c, 5, -13, -140, 46, 23, 0.45, { lean: 0.5 }); wear(h, c, 'head', at); };

/* ---------- passing by, to the left. Not the same one turned round: this one is late. Tail up, head down, the hands already at the door ---------- */
AT.left = {};
// the one with the bent wing, level, up, down: [angle, length, width] of the far wing and of the folded one. Before the Moon all of it is black, so there has to be light on both sides of the far wing: the folded one leans over the head, the far one stands up from the belly. (Laid on the belly it was a thick back; behind the body altogether, a fly with one wing)
const LEFT = { far: [[-39, 42, 17], [-55, 41, 14], [-28, 42, 14]], near: [[-101, 57, 26], [-119, 56, 20], [-82, 57, 21]] };
F.left = (h, c) => { const at = AT.left, b = h.beat || 0;
  leg(h, c, [[4, 4], [13, 11], [26, 7], [31, 10]], 4.2); leg(h, c, [[-9, 9], [-13, 20], [-7, 29], [-3, 30]], 4.2);
  c.bent ? wing(h, c, 2, -14, ...LEFT.far[b], 0, { lean: -0.4, still: 1 }) : wing(h, c, 1, -13, -52, 41, 21, 0, { lean: -0.4 });
  const a = h.piece([[-3, -11], [8, -18], [22, -22], [35, -20], [42, -13], [38, -4], [23, 4], [7, 9], [-2, 8]], c.A, { v: 0.06, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[8, -24], [13.4, -25], [15, -10], [18, 10], [12.6, 11], [9, -6]], [[22, -28], [27, -28], [28.6, -14], [31, 6], [26, 6], [23, -10]], [[34, -26], [38, -26], [38, -14], [42, 0], [38, 0], [34, -12]]]); h.on(a, () => h.flat([[-6, 4], [10, 2], [28, -4], [44, -10], [44, 14], [-6, 14]], c.B, { a: 0.35, tk: 0 })); wear(h, c, 'belly', at, a);
  const t = h.piece([[5, -13], [-4, -18], [-15, -15], [-22, -5], [-19, 7], [-8, 13], [4, 8]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[7, -10], [-7, -10], [-22, -4]], [2, 3.6, 3]]]); h.on(t, () => h.flat([[-26, 1], [-10, 4], [8, 1], [10, 18], [-26, 18]], c.S, { a: 0.4, tk: 0 })); wear(h, c, 'breast', at, t);
  leg(h, c, [[2, 7], [11, 17], [22, 21], [27, 18]], 4.6); leg(h, c, [[-7, 12], [-4, 24], [7, 31], [12, 30]], 4.6); leg(h, c, [[-16, 8], [-22, 20], [-31, 24], [-34, 29]], 4.6); wear(h, c, 'neck', at);
  face(h, c, [[-33, -5], [-38, 1], [-36, 7], [-30, 9], [-26, 4], [-28, -4]], -0.15); snout(h, c, [[-32, 5], [-35.4, 5], [-38, 12], [-42, 15.4], [-39, 19], [-33, 18.4], [-30.6, 12]]);
  eye(h, c, -26.6, -4, 11.4, [0.3, -0.34], { rot: -16, tall: 1.1 }); c.bent ? bent(h, c, -4, -15, ...LEFT.near[b], 0.5, { fold: 46, at: 0.52, still: 1 }) : wing(h, c, -3, -15, -27, 47, 23, 0.5, { lean: -0.5 }); wear(h, c, 'head', at); };

/* ---------- from above, climbing ---------- */
AT.up = {};
F.up = (h, c) => { const at = AT.up;
  leg(h, c, [[-10, -6], [-21, -14], [-23, -25]], 4.4); leg(h, c, [[10, -7], [20, -17], [20, -28]], 4.4); leg(h, c, [[-10, 6], [-19, 14], [-21, 27], [-25, 31]], 4.4); leg(h, c, [[10, 6], [20, 12], [25, 24], [30, 27]], 4.4);
  const a = h.piece([[-12, 6], [-15, 18], [-10, 32], [0, 40], [9, 33], [15, 19], [12, 6]], c.A, { v: 0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 16], [0, 13], [20, 16], [20, 21], [0, 18], [-20, 21]], [[-18, 27], [0, 24], [18, 27], [18, 32], [0, 29], [-18, 32]]]); h.on(a, () => h.flat([[5, 0], [9, 20], [4, 42], [24, 42], [24, 0]], c.L, { v: -0.1 })); wear(h, c, 'belly', at, a);
  wing(h, c, -8, -2, 157, 47, 23, 0, { lean: -0.6 }); wing(h, c, 8, -3, 21, 47, 23, 0.5, { lean: 0.6 });
  const t = h.piece([[-13, -13], [-16, -2], [-13, 9], [0, 13], [13, 9], [16, -3], [13, -14], [0, -17]], c.T, { v: 0.15, lift: up(h, 1.4), edge: 0.6 }); stripe(h, t, c, [[[[-8, -16], [-9, -2], [-6, 12]], [2.6, 3.8, 2]], [[[-1, -18], [-1, -2], [-1, 13]], [2, 3, 2]], [[[7, -16], [7, -2], [5, 12]], [2.6, 3.8, 2]]]); wear(h, c, 'breast', at, t); wear(h, c, 'neck', at);
  face(h, c, [[-8, -20], [0, -31], [8, -20], [0, -13]], 0); nape(h, c, -9.8, -20.6, 10, 16); nape(h, c, 10, -21.6, 10.2, -16); wear(h, c, 'head', at); };

/* ---------- going away, but not without a last look ---------- */
AT.back = {};
F.back = (h, c) => { const at = AT.back;
  leg(h, c, [[-11, 4], [-24, 6], [-29, 18], [-34, 20]], 4.6); leg(h, c, [[12, 3], [25, 3], [31, 14], [36, 15]], 4.6);
  face(h, c, [[4, -22], [14, -28], [22, -24], [20, -12], [8, -10]], 0, 0.8); eye(h, c, -7, -18, 9, [0.1, 0.3], { rot: -14 }); eye(h, c, 12, -22, 11, [0.24, -0.34], { rot: 10 }); wear(h, c, 'head', at);
  const t = h.piece([[-15, -9], [-17, 2], [-10, 11], [2, 13], [13, 9], [17, -2], [13, -12], [-1, -15]], c.T, { v: 0.1, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-8, -14], [-8, 0], [-5, 12]], [2.8, 4, 2]], [[[6, -15], [7, 0], [5, 12]], [2.8, 4, 2]]]); wear(h, c, 'breast', at, t); wear(h, c, 'neck', at);
  wing(h, c, -8, -4, -164, 45, 24, 0, { lean: 0.3 }); wing(h, c, 9, -6, -18, 45, 24, 0.5, { lean: -0.4 });
  const a = h.piece([[-14, 4], [-20, 17], [-17, 32], [-5, 42], [8, 41], [18, 30], [20, 15], [13, 3], [0, 0]], c.A, { v: 0.12, lift: up(h, 1.6), edge: 0.7 }); belts(h, a, c, [[[-24, 12], [0, 8], [24, 10], [24, 16], [0, 14], [-24, 18]], [[-24, 25], [0, 22], [24, 23], [24, 29], [0, 28], [-24, 31]]]); h.on(a, () => { h.flat([[9, 0], [13, 18], [9, 34], [4, 46], [30, 46], [30, 0]], c.L, { v: -0.05 }); h.flat([[-6, 36], [4, 35], [3, 46], [-8, 46]], c.B, { tk: 0.2 }); }); wear(h, c, 'belly', at, a);
  leg(h, c, [[-12, 26], [-22, 34], [-20, 46]], 4.6); leg(h, c, [[13, 24], [23, 31], [23, 42]], 4.6); };

/* ---------- sitting on somebody's head, as if it were a bench ---------- */
AT.sit = {};
F.sit = (h, c) => { const at = AT.sit, m = h.hand ? 1 : 0; for (const q of m ? [[[-10, -10], [-14, -6], [-14, 0]], [[3, -10], [5, -5], [5, 0]], [[14, -10], [18, -6], [16, 0]]] : [[[-10, -10], [-17, -7], [-20, 0]], [[3, -10], [3, -5], [-1, 0]], [[14, -10], [21, -6], [22, 0]]]) leg(h, c, q, 4.6);
  const a = h.piece([[2, -26], [-12, -28], [-27, -23], [-37, -14], [-36, -8], [-20, -7], [0, -8]], c.A, { v: 0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-10, -34], [-5, -33], [-7, -18], [-5, -2], [-11, -2], [-13, -18]], [[-24, -32], [-19, -32], [-22, -16], [-20, -2], [-26, -2], [-29, -16]]]); wear(h, c, 'belly', at, a);
  const t = h.piece([[-5, -25], [6, -31], [17, -28], [22, -19], [18, -9], [5, -6], [-5, -10]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-6, -21], [8, -24], [22, -22]], [2, 3.6, 3]]]); wear(h, c, 'breast', at, t);
  for (const q of m ? [[[-3, -9], [-14, -6], [-18, 1]], [[8, -8], [8, -3], [2, 2]], [[17, -10], [25, -7], [25, 1]]] : [[[-3, -9], [-11, -5], [-12, 1]], [[8, -8], [10, -3], [7, 2]], [[17, -10], [27, -8], [30, 1]]]) leg(h, c, q, 5); wear(h, c, 'neck', at);
  face(h, c, [[33, -24], [38, -19], [37, -13], [31, -10], [27, -14], [28, -22]], 0.05); snout(h, c, [[31, -13], [35, -14], [38, -7], [41, -4], [39, 0], [33, 0], [31, -6]]);
  eye(h, c, 26.4, -23, 11.4, [-0.2, 0.1], { rot: 10, tall: 1.1 }); wing(h, c, 2, -27, h.flick ? -146 : -166, 45, 19, 0.1, { lean: 0.2, still: 1 }); wing(h, c, 5, -28, h.flick ? -122 : -150, 46, 22, 0.5, { lean: 0.4, still: 1 }); wear(h, c, 'head', at); };

/* ---------- sitting, and looking the other way: rump down, breast up, like a dog that has been told to wait ---------- */
AT.sitl = {};
F.sitl = (h, c) => { const at = AT.sitl, m = h.hand ? 1 : 0; for (const q of [[[13, -11], [23, -14], [25, 0]], [[0, -12], [4, -7], [2, 0]], m ? [[-12, -16], [-22, -14], [-25, -4]] : [[-12, -14], [-16, -8], [-15, 0]]]) leg(h, c, q, 4.6);
  const a = h.piece([[-1, -30], [11, -29], [25, -21], [35, -10], [36, -4], [24, -3], [8, -8], [-3, -13]], c.A, { v: 0.12, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[12, -36], [17, -34], [13, -20], [8, -2], [2.6, -4], [7, -19]], [[26, -28], [30.6, -24], [25, -14], [20, 2], [14.6, 1], [20, -14]]]); wear(h, c, 'belly', at, a);
  const t = h.piece([[5, -31], [-6, -37], [-17, -34], [-22, -24], [-18, -14], [-6, -9], [5, -14]], c.T, { v: 0.16, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[8, -25], [-6, -29], [-22, -26]], [2, 3.6, 3]]]); wear(h, c, 'breast', at, t);
  for (const q of [[[8, -10], [18, -9], [19, 1]], [[-3, -10], [-3, -4], [-7, 2]], m ? [[-14, -14], [-24, -10], [-31, -15]] : [[-14, -13], [-23, -8], [-24, 1]]]) leg(h, c, q, 5); wear(h, c, 'neck', at);
  face(h, c, [[-32, -31], [-38, -26], [-37, -19], [-31, -16], [-26, -20], [-27, -29]], -0.12); snout(h, c, [[-31, -20], [-35, -20], [-38, -13], [-42, -10], [-39.4, -6], [-33, -6.4], [-30.6, -12]]);
  eye(h, c, -25, -30.6, 11.6, [0.14, -0.24], { rot: -8, tall: 1.1 }); wing(h, c, 1, -32, h.flick ? -36 : -3, 45, 19, 0.1, { lean: -0.2, still: 1 }); c.bent ? bent(h, c, -3, -33, h.flick ? -96 : -78, 54, 26, 0.5, { fold: h.flick ? 46 : 53, at: 0.52, still: 1 }) : wing(h, c, -2, -33, h.flick ? -58 : -17, 46, 22, 0.5, { lean: -0.4, still: 1 }); wear(h, c, 'head', at); };

/* ---------- knocked over by a burp. On its back in the air, on its own two wings as on a meadow, one leg over the other, a hand under the head: it is thinking about it. (Legs straight up are dead.) One lid has come back up already ---------- */
AT.dazed = {};
F.dazed = (h, c) => { const at = AT.dazed;
  wing(h, c, -4, 9, 171, 47, 17, 0, { lean: -0.3, still: 1 }); wing(h, c, 6, 10, 8, 48, 18, 0.4, { lean: 0.3, still: 1 });
  leg(h, c, [[-12, 4], [-34, 18], [-41, 3]], 4.8);
  leg(h, c, [[24, -5], [31, -25], [45, -14], [49, -16]], 5);
  const a = h.piece([[2, -11], [14, -15], [28, -12], [37, -3], [38, 5], [28, 11], [14, 13], [0, 11]], c.A, { v: 0.1, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[9, -20], [14.4, -20], [17, 0], [14, 20], [8, 20], [10.6, 0]], [[23, -20], [28, -20], [30, -2], [27, 20], [21, 20], [24, 0]]]); h.on(a, () => h.flat([[-6, 6], [14, 7], [40, 1], [40, 20], [-6, 20]], c.B, { a: 0.3, tk: 0 })); wear(h, c, 'belly', at, a);
  const t = h.piece([[7, -10], [-3, -14], [-14, -10], [-18, 1], [-12, 11], [0, 13], [8, 9]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[8, 5], [-4, 7], [-16, 4]], [3, 3.6, 2]]]); wear(h, c, 'breast', at, t);
  leg(h, c.cuff ? { ...c, cuff: null } : c, [[17, -7], [21, -30], [35, -27], [46, -35], [50, -33]], 5.2); // five points like a sleeve, but it is a leg: no cuff
  leg(h, c, [[-11, 2], [-2, 6], [8, -11], [13, -11]], 5); wear(h, c, 'neck', at);
  face(h, c, [[-31, 4], [-37, 0], [-36, -8], [-30, -13], [-23, -10]], 0); snout(h, c, [[-30, -9, 1], [-34.6, -8, 1], [-37, -15], [-41, -18], [-38.6, -23], [-32.6, -22.4], [-30.4, -16]]);
  eye(h, c, -35, 2, 9.6, [-0.7, -0.44], { rot: -10, tall: 1.12 }); eye(h, c, -22, 1.6, 12.4, [0.14, 0.36], { rot: 8, tall: 1.05 }); wear(h, c, 'head', at); };

/* ---------- and one who takes it harder: head to the right, a hand on its brow, one arm hanging over the edge as from a sofa ---------- */
AT.dazedr = {};
F.dazedr = (h, c) => { const at = AT.dazedr;
  wing(h, c, 5, 9, 6, 46, 17, 0.35, { lean: 0.3, still: 1 }); wing(h, c, -5, 10, 175, 48, 18, 0.1, { lean: -0.3, still: 1 });
  leg(h, c, [[-26, -4], [-40, -15], [-53, -7], [-56, -9]], 4.8);
  const a = h.piece([[-1, -11], [-13, -16], [-27, -13], [-37, -4], [-38, 4], [-29, 11], [-14, 13], [0, 11]], c.A, { v: 0, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-8, -20], [-13.4, -21], [-17, -2], [-15, 20], [-9, 20], [-11.4, -1]], [[-23, -20], [-28, -20], [-31, -2], [-28, 20], [-22, 20], [-25, 0]]]); h.on(a, () => h.flat([[-44, 0], [-24, 5], [4, 5], [6, 20], [-44, 20]], c.B, { a: 0.3, tk: 0 })); wear(h, c, 'belly', at, a);
  const t = h.piece([[-7, -10], [2, -15], [13, -11], [18, 0], [12, 11], [0, 13], [-8, 9]], c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); stripe(h, t, c, [[[[-8, 4], [4, 7], [16, 5]], [3, 3.6, 2]]]); wear(h, c, 'breast', at, t);
  leg(h, c, [[-22, 4], [-36, 13], [-50, 10], [-54, 13]], 5.2); leg(h, c, [[4, 5], [-2, 19], [5, 32], [3, 37]], 5); wear(h, c, 'neck', at);
  face(h, c, [[31, 6], [38, 7], [42, 1], [38, -8], [27, -10]], -0.05); snout(h, c, [[37, 3, 1], [40, 0, 1], [46, 6], [51, 8], [50, 13], [43.4, 13], [38.4, 8]]);
  eye(h, c, 35, -3, 9.6, [-0.3, -0.56], { rot: 10, tall: 1.12 }); eye(h, c, 22, 0.6, 12.4, [0.5, 0.2], { rot: -8, tall: 1.05 }); leg(h, c, [[6, -8], [11, -29], [28, -9], [37, -3]], 5); wear(h, c, 'head', at); };

/* ---------- it knows that it is over. The approved one (kit/cut/fly.js), in any coat ---------- */
const BROW = [[-1.02, -0.86], [-0.74, -1.2], [-0.2, -1.5], [0.4, -1.72], [0.78, -1.6], [0.66, -1.36], [0.2, -1.24], [-0.36, -1.02], [-0.78, -0.78]];
const fright = (h, c, x, y, r, disc, pupil, dx, dy, px, py, s, brow) => { const e = h.piece(ell(x, y, r, r * 1.05, 0, 20), c.E || RED, { v: 0.12, lift: up(h, 1.2), edge: 0.6, ek: 0.35, cut: 0.4, turn: 20, soft: 0.42, amp: 0.2, tk: 0.3 });
  h.on(e, () => h.flat([[x - r * 1.4, y + r * 0.2], [x - r * 0.62, y + r * 0.66], [x + r * 0.3, y + r * 0.84], [x + r * 1.4, y + r * 0.66], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], c.R || RUST, { tk: 0.2 }));
  const w = h.piece(ell(x + dx * r, y + dy * r, r * disc, r * disc * 1.03, 0, 18), C.lily, { v: 0.25, lift: up(h, 0.5), edge: 0.3, cut: 0, tk: 0.2 }); h.on(w, () => h.flat(ell(x + px * r, y + py * r, r * pupil, r * pupil * 1.1, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }));
  if (s) h.piece((brow || BROW).map(([a, b]) => [x + a * r * s, y + b * r]), c.K || DARK, brow ? { v: 0.14, lift: up(h, 1.2), edge: 0.5, ek: 0.3, tk: 0.2, cut: 0 } : { v: 0.14, lift: up(h, 1.4), edge: 0.7, ek: 0.36, tk: 0.2, cut: 0.4 }); };
AT.caught = {};
F.caught = (h, c) => { const at = AT.caught;
  wing(h, c, -13, -1, -170, 49, 27, 0.1, { lean: 0.4 }); c.bent ? bent(h, c, 13, -2, -24, 56, 26, 0.5, { lean: -0.2, at: 0.54, fold: 53 }) : wing(h, c, 13, -2, -15, 49, 27, 0.5, { lean: -0.3 });
  leg(h, c, [[-8, 30], [-22, 29], [-28, 40], [-33, 41]], 5.2); leg(h, c, [[8, 29], [21, 28], [27, 38], [32, 38]], 5.2);
  const a = h.piece([[-12, 8], [-16, 21], [-12, 34], [1, 40], [12, 34], [16, 20], [12, 8]], c.A, { v: 0.04, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 23], [0, 27], [20, 22], [20, 27], [0, 32], [-20, 28]], [[-14, 33], [0, 37], [14, 32], [12, 38], [0, 42], [-12, 38]]]); h.on(a, () => h.flat([[8, 0], [12, 16], [9, 32], [3, 46], [30, 46], [30, 0]], c.L, { v: -0.1 })); wear(h, c, 'belly', at, a);
  const t = h.piece([[-17, -6], [-19, 6], [-12, 17], [1, 20], [13, 16], [20, 5], [17, -7], [0, -12]], c.T, { v: 0.18, lift: up(h, 1.2 * (c.seam || 1)), edge: 0.6 }); h.on(t, () => h.flat([[8, -16], [12, 0], [6, 22], [30, 22], [30, -16]], c.L, { v: 0.05 }));
  stripe(h, t, c, [[[[-10, -8], [-10.6, -1], [-10.4, 5]], [3, 4.2, 2.6]], [[[9.6, -9], [10.6, -2], [10.4, 4]], [3, 4.2, 2.6]]]); wear(h, c, 'breast', at, t);
  leg(h, c, [[-15, 3], [-31, 5], [-36, -10], [-42, -13]], 5.4); leg(h, c, [[15, 2], [32, 2], [37, -13], [43, -17]], 5.4); leg(h, c, [[-15, 9], [-29, 10], [-35, 21], [-40, 22]], 5.4); leg(h, c, [[15, 8], [28, 10], [32, 21], [37, 21]], 5.4); wear(h, c, 'neck', at);
  face(h, c, [[-10, -27], [0, -30], [11, -28], [14, -12], [8, 3], [-7, 3], [-13, -12]], 0, 1.2);
  fright(h, c, -14.6, -18.4, 15, 0.52, 0.18, 0.12, -0.06, 0.34, -0.14, 1); fright(h, c, 15.6, -20, 16, 0.6, 0.17, 0.12, -0.06, 0.34, -0.16, -1);
  h.piece([[-5.4, -3.6], [0.2, -6.8], [6, -3.6], [6.8, 4], [0.8, 9.6], [-5.8, 4.6]], c.K || DARK, { v: 0.05, lift: up(h, 1), edge: 0.5, tk: 0.2 }); h.flat([[-3, -1.4], [0.3, -3.4], [3.6, -1.2], [3.8, 3.4], [0.6, 6.4], [-3.2, 3.6]], '#8b2f36', { tk: 0 }); wear(h, c, 'head', at); };

/* ---------- what still looks out when the mouth is shut: it went in head first. (0, 0) is the middle of the lips; everything above them is hidden by the upper one. In the second picture the feet kick the other way ---------- */
AT.leftover = {};
F.leftover = (h, c) => { const at = AT.leftover, k = h.hand ? 1 : 0, q = h.at(0, 0, 0.62, 9); wing(q, c, -9, -2, 163, 45, 24, 0.05, { lean: -0.3, still: 1 }); wing(q, c, 10, -1, 27, 47, 25, 0.35, { lean: 0.3, still: 1 }); leg(q, c, k ? [[-8, -2], [-14, 12], [-24, 17], [-28, 14]] : [[-8, -2], [-17, 9], [-11, 20], [-16, 25]], 5); leg(q, c, k ? [[9, -2], [15, 11], [10, 22], [14, 26]] : [[9, -2], [19, 8], [16, 19], [22, 21]], 5);
  const a = q.piece([[-15, -5, 1], [-13.6, 5], [-7, 12.4], [1, 14.6], [8.6, 12], [14, 4], [15, -5, 1]], c.A, { v: 0.04, lift: up(q, 1), edge: 0.6 }); belts(q, a, c, [[[-20, 2.4], [0, 6.4], [20, 1.4], [20, 6.4], [0, 11.4], [-20, 7.4]]]); q.on(a, () => q.flat([[8, -8], [10, 5], [6, 20], [30, 20], [30, -8]], c.L, { v: -0.1 })); wear(q, c, 'rest', at, a); };

/* ================= the small ones: few pieces, thick legs, eyes a third larger ================= */
const G = {}, BT = {};
BT.arms = {};
G.arms = (h, c) => { const at = BT.arms; wing(h, c, -10, 3, -176, 44, 27, 0.05, { lean: 0.3 }); c.bent ? bent(h, c, 10, 1, -12, 57, 30, 0.5, { lean: -0.2, at: 0.52, fold: 53 }) : wing(h, c, 10, 2, -6, 45, 27, 0.5, { lean: -0.3 }); for (const q of [[[-9, 12], [-20, 18], [-19, 33]], [[9, 12], [21, 16], [21, 31]]]) leg(h, c, q, 7); const a = h.piece([[-14, -2], [-16, 14], [-9, 31], [1, 36], [10, 30], [16, 14], [14, -2]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 14], [0, 18], [20, 13], [20, 22], [0, 27], [-20, 22]]]); wear(h, c, 'small', at, a); eye(h, c, -12, -11, 13, [-0.3, 0.2]); eye(h, c, 13, -12, 13.6, [0.16, -0.36]); wear(h, c, 'smallhead', at); };
BT.right = {};
G.right = (h, c) => { const at = BT.right; c.bent ? bent(h, c, 5, -9, -82, 54, 29, 0.1, { fold: 46, at: 0.52, slow: 0.5 }) : wing(h, c, 0, -7, -112, 42, 25, 0); for (const q of [[[-8, 8], [-14, 20], [-24, 24]], [[6, 9], [6, 23], [-3, 30]]]) leg(h, c, q, 7); const a = h.piece([[-38, 4], [-28, -9], [-8, -14], [14, -12], [20, 0], [10, 11], [-14, 14], [-32, 12]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-14, -20], [-6, -20], [-9, 0], [-7, 20], [-15, 20], [-18, 0]]]); wear(h, c, 'small', at, a); eye(h, c, 21, -7, 14, [-0.3, 0.14]); wing(h, c, 4, -10, -146, 44, 26, 0.5); wear(h, c, 'smallhead', at); };
BT.up = {};
G.up = (h, c) => { const at = BT.up; for (const q of [[[-9, 6], [-22, 12], [-24, 25]], [[9, 6], [23, 9], [28, 21]]]) leg(h, c, q, 7); const a = h.piece([[-13, -10], [-16, 6], [-10, 26], [0, 35], [10, 26], [16, 6], [13, -10]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 12], [0, 9], [20, 12], [20, 20], [0, 17], [-20, 20]]]); wear(h, c, 'small', at, a); wing(h, c, -7, -4, 160, 44, 25, 0); wing(h, c, 7, -5, 18, 44, 25, 0.5); nape(h, c, -11, -15.4, 12.4, 14); nape(h, c, 11.2, -16.6, 12.6, -14); wear(h, c, 'smallhead', at); };
BT.hover = {};
G.hover = (h, c) => { const at = BT.hover; wing(h, c, -5, -8, -116, 47, 25, 0, { lean: -0.2 }); wing(h, c, 6, -9, -58, 48, 26, 0.5, { lean: 0.2 }); for (const q of [[[-7, 24], [-13, 34], [-8, 45]], [[6, 24], [10, 35], [17, 43]]]) leg(h, c, q, 7); const a = h.piece([[-12, -4], [-15, 10], [-11, 25], [0, 33], [11, 25], [15, 9], [12, -4]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 12], [0, 15], [20, 11], [20, 19], [0, 24], [-20, 20]]]); wear(h, c, 'small', at, a); eye(h, c, -11.4, -9, 12.6, [-0.1, 0.24]); eye(h, c, 12.2, -10, 13.2, [0.2, -0.16]); wear(h, c, 'smallhead', at); };
BT.left = {};
const LEFTFAR = { far: [[-27, 41, 20], [-46, 40, 17], [-15, 41, 17]], near: [[-98, 56, 30], [-117, 55, 24], [-79, 56, 25]] }; // as in F.left
G.left = (h, c) => { const at = BT.left, b = h.beat || 0; c.bent ? wing(h, c, 11, -8, ...LEFTFAR.far[b], 0, { lean: -0.3, still: 1 }) : wing(h, c, 4, -9, -104, 34, 13, -0.1); for (const q of [[[-6, 10], [-5, 25], [5, 32]], [[7, 13], [11, 27], [23, 30]]]) leg(h, c, q, 7); const a = h.piece([[-14, -10], [2, -13], [18, -7], [31, 5], [37, 17], [28, 21], [12, 17], [-4, 13], [-15, 5]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[15, -16], [23, -12], [19, 4], [13, 24], [5, 20], [11, 2]]]); wear(h, c, 'small', at, a); eye(h, c, -24, -7, 10.4, [-0.3, 0.2], { tall: 1.16 }); eye(h, c, -9, -7.6, 14.4, [0.2, -0.36]); c.bent ? bent(h, c, 7, -11, ...LEFTFAR.near[b], 0.5, { fold: 46, at: 0.5, still: 1 }) : wing(h, c, 9, -11, -36, 49, 27, 0.5, { lean: 0.3 }); wear(h, c, 'smallhead', at); };

// going away: a broad back, and over its edge two caps that look round
BT.back = {};
G.back = (h, c) => { const at = BT.back; eye(h, c, -9, -15, 11.6, [0.16, 0.4], { rot: -14 }); eye(h, c, 11, -18.6, 13.4, [0.3, -0.24], { rot: 10 }); wear(h, c, 'smallhead', at); wing(h, c, -8, -3, -164, 44, 26, 0, { lean: 0.3 }); wing(h, c, 9, -5, -17, 45, 26, 0.5, { lean: -0.4 }); for (const q of [[[-12, 22], [-24, 28], [-24, 42]], [[13, 21], [24, 26], [27, 38]]]) leg(h, c, q, 7);
  const a = h.piece([[-13, -10], [-19, 8], [-17, 26], [-5, 37], [8, 36], [18, 24], [19, 6], [13, -11], [0, -13]], c.M || c.T, { v: 0.12, lift: up(h, 1.4), edge: 0.6 }); belts(h, a, c, [[[-24, 13], [0, 10], [24, 11], [24, 20], [0, 19], [-24, 22]]]); wear(h, c, 'small', at, a); };
// sitting. Two wings make one, a third leg makes it stand
BT.sit = {};
G.sit = (h, c) => { const at = BT.sit, m = h.hand ? 1 : 0; for (const q of [[[-12, -12], [-20, -8], [-21, 0]], [[3, -11], m ? [4, -5] : [1, -5], [-2, 0]], [[16, -12], [27, -8], m ? [24, 0] : [29, 0]]]) leg(h, c, q, 7);
  const a = h.piece([[-38, -13], [-27, -25], [-8, -30], [12, -29], [20, -18], [8, -7], [-14, -6], [-34, -8]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-15, -36], [-7, -36], [-9, -18], [-7, 0], [-15, 0], [-18, -18]]]); wear(h, c, 'small', at, a);
  eye(h, c, 21, -23, 14, [-0.24, 0.1], { rot: 8 }); wing(h, c, 1, -26, h.flick ? -142 : -164, 44, 23, 0.1, { lean: 0.2, still: 1 }); wing(h, c, 4, -28, h.flick ? -118 : -146, 45, 26, 0.5, { lean: 0.4, still: 1 }); wear(h, c, 'smallhead', at); };
BT.sitl = {};
G.sitl = (h, c) => { const at = BT.sitl, m = h.hand ? 1 : 0; for (const q of [[[12, -10], [23, -12], [24, 0]], [[-2, -11], [1, -5], [-1, 0]], m ? [[-14, -14], [-26, -11], [-31, -17]] : [[-14, -14], [-23, -8], [-22, 0]]]) leg(h, c, q, 7);
  const a = h.piece([[36, -6], [28, -19], [11, -30], [-8, -34], [-18, -25], [-12, -12], [6, -7], [26, -3]], c.M || c.T, { v: 0.16, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[17, -36], [24, -31], [17, -17], [13, 0], [4, -2], [10, -20]]]); wear(h, c, 'small', at, a);
  eye(h, c, -20, -29, 14, [0.12, -0.26], { rot: -8 }); wing(h, c, 0, -31, h.flick ? -38 : -4, 44, 23, 0.1, { lean: -0.2, still: 1 }); c.bent ? bent(h, c, -4, -33, h.flick ? -94 : -76, 58, 31, 0.5, { fold: h.flick ? 46 : 53, at: 0.5, still: 1 }) : wing(h, c, -3, -33, h.flick ? -62 : -21, 45, 26, 0.5, { lean: -0.4, still: 1 }); wear(h, c, 'smallhead', at); };

BT.dazed = {};
G.dazed = (h, c) => { const at = BT.dazed; wing(h, c, -4, 9, 171, 47, 20, 0, { lean: -0.3, still: 1 }); wing(h, c, 6, 10, 8, 49, 21, 0.4, { lean: 0.3, still: 1 }); leg(h, c, [[25, -4], [33, -21], [46, -9]], 7);
  const a = h.piece([[-20, 6], [-16, -8], [2, -14], [22, -13], [36, -3], [34, 8], [16, 13], [-8, 13]], c.M || c.T, { v: 0.14, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[10, -20], [18, -20], [21, 0], [18, 20], [10, 20], [12, 0]]]); wear(h, c, 'small', at, a);
  leg(h, c, [[14, -5], [20, -30], [36, -25], [48, -33]], 7); eye(h, c, -34, 0, 10.6, [-0.7, -0.4], { rot: -10 }); eye(h, c, -20, -1, 14, [0.12, 0.34], { rot: 8 }); wear(h, c, 'smallhead', at); };

BT.dazedr = {};
G.dazedr = (h, c) => { const at = BT.dazedr; wing(h, c, 5, 9, 6, 46, 20, 0.35, { lean: 0.3, still: 1 }); wing(h, c, -5, 10, 175, 49, 21, 0.1, { lean: -0.3, still: 1 }); leg(h, c, [[-26, -3], [-40, -15], [-53, -6]], 7);
  const a = h.piece([[20, 5], [16, -9], [-2, -15], [-22, -13], [-36, -4], [-35, 7], [-17, 13], [8, 13]], c.M || c.T, { v: 0.1, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-10, -20], [-18, -20], [-21, 0], [-18, 20], [-10, 20], [-12, 0]]]); wear(h, c, 'small', at, a);
  leg(h, c, [[2, 7], [-3, 20], [4, 34]], 7); eye(h, c, 34, -3, 10.6, [-0.3, -0.56], { rot: 10 }); eye(h, c, 20, -1, 14, [0.5, 0.2], { rot: -8 }); leg(h, c, [[3, -10], [9, -31], [30, -6]], 6.4); wear(h, c, 'smallhead', at); };
// the same face as the large one, for this is what a telephone shows at every catch: a black ring with red in it for a mouth, both hands thrown up, and brows, for the caps have flown up, one higher than the other.
// The arms begin below the mouth (beside it they were its moustache), the wings are plain (their veins began at the mouth and were its whiskers), and the belt lies level at the very end (under a black dot a belt in a bow was the smile of a bear with a button nose)
const HIGH = [[[-1.04, -0.74], [-0.88, -1.12], [-0.34, -1.5], [0.24, -1.82], [0.66, -1.76], [0.58, -1.4], [0.1, -1.2], [-0.4, -0.92], [-0.8, -0.6]], [[-0.74, -1.88], [-0.3, -1.94], [0.3, -1.7], [0.82, -1.38], [1.06, -0.98], [0.86, -0.82], [0.4, -1.16], [-0.1, -1.42], [-0.66, -1.52]]];
BT.caught = {};
G.caught = (h, c) => { const at = BT.caught; wing(h, c, -11, 4, -178, 42, 27, 0.05, { lean: 0.3, still: 1, plain: 1 }); c.bent ? bent(h, c, 11, 3, -20, 56, 30, 0.5, { lean: -0.2, at: 0.52, fold: 53, still: 1 }) : wing(h, c, 11, 3, -8, 43, 27, 0.5, { lean: -0.3, still: 1, plain: 1 }); for (const q of [[[-8, 26], [-22, 28], [-29, 40]], [[8, 26], [21, 27], [29, 38]]]) leg(h, c, q, 7);
  const a = h.piece([[-14, 0], [-16, 16], [-10, 32], [1, 37], [11, 31], [16, 15], [14, 0]], c.M || c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); belts(h, a, c, [[[-20, 27], [0, 27.6], [20, 26], [20, 33.6], [0, 34], [-20, 34]]]); wear(h, c, 'small', at, a);
  for (const q of [[[-14, 17], [-31, 14], [-39, -9]], [[14, 16], [32, 11], [40, -13]]]) leg(h, c, q, 7); wear(h, c, 'smallneck', at); fright(h, c, -14, -11, 15, 0.6, 0.24, 0.1, -0.06, 0.3, -0.14, 1, HIGH[0]); fright(h, c, 15, -13, 16.4, 0.66, 0.23, 0.1, -0.06, 0.3, -0.14, 1, HIGH[1]);
  h.piece([[-5.8, 4.6], [0.8, 1], [7.4, 4.2], [8, 12.6], [1.4, 18.6], [-5.8, 13.2]], c.K || DARK, { v: 0.05, lift: up(h, 1), edge: 0.5, tk: 0.2, cut: 0 }); h.flat([[-2.6, 6.6], [1, 4.6], [4.4, 6.4], [4.6, 11.8], [1.2, 15], [-2.6, 12]], '#8b2f36', { tk: 0, cut: 0 }); wear(h, c, 'smallhead', at); };

BT.leftover = {};
G.leftover = (h, c) => { const at = BT.leftover, k = h.hand ? 1 : 0, q = h.at(0, 0, 0.62, 9); wing(q, c, -9, -2, 163, 47, 30, 0.05, { lean: -0.3, still: 1 }); wing(q, c, 10, -1, 27, 49, 31, 0.35, { lean: 0.3, still: 1 }); leg(q, c, k ? [[-8, 0], [-15, 14], [-27, 20]] : [[-8, 0], [-17, 12], [-14, 28]], 8); leg(q, c, k ? [[9, 0], [16, 13], [14, 29]] : [[9, 0], [19, 10], [24, 25]], 8);
  const a = q.piece([[-16, -5, 1], [-14.6, 6], [-7, 14], [1, 16], [9, 13.4], [15, 5], [16, -5, 1]], c.A, { v: 0.06, lift: up(q, 1), edge: 0.6 }); belts(q, a, c, [[[-20, 1], [0, 5], [20, 0], [20, 7], [0, 12], [-20, 8]]]); wear(q, c, 'rest', at, a); };

/* ================= the wardrobe =================
   Where things sit in each pose. shirt, front: the white of the suit on breast and belly. tie: a piece. loose: a tie that stands straight out, over the arm. collar: a white strip at the neck, neck: the same as a piece of its own, seen from the side.
   hat [x, y, turn, size], over: a hat seen from above. eye [x, y, r]: the monocle, thread: where that hangs.
   Nothing pale may lie in a bow under two eyes: a white collar seen from above was a grin, a string of pearls a row of teeth, a fur collar the mouth of a monster, a watch chain on the belly a smile. So from above one sees the tie, blown over the shoulder, and the others wear nothing but their paper */
Object.assign(AT.arms, { shirt: [[-10, -14, 1], [12, -14, 1], [8, 6], [5, 24], [-3, 24], [-6.4, 6]], front: [[-6, 12], [8, 12], [5.4, 25], [1.6, 34, 1], [-2.6, 25]], tie: [[-2.6, 0, 1], [3.6, 0, 1], [2.4, 5], [5.8, 20], [1.6, 30, 1], [-3, 20.6], [-1, 5]], hat: [1.6, -30, 6, 1], eye: [14.6, -14.4, 7.4], thread: [[18, -8.4], [22.4, 1], [19.6, 8.4], [13, 7.6], [9, 1]] });
Object.assign(AT.right, { neck: [[12.4, -15], [16.8, -16], [20.6, -5], [18, 7], [13.6, 9.4], [6.2, 10, 1], [9.6, 1], [10.4, -7]], shirt: [[19, -18], [28, -10], [28, 6], [16, 16], [11, 14], [17, 2], [18.4, -8]], tie: [[11, -4.4, 1], [11, -0.8, 1], [2, 0.6], [-9.4, 2, 1], [-16, -4, 1], [-11, -7.8, 1], [1, -5]], hat: [23, -19.4, -9, 1], eye: [30, -2.6, 6.8], thread: [[31, 3.6], [29.6, 12], [23, 15.6], [16, 12], [13, 3]] });
Object.assign(AT.left, { neck: [[-11.4, -17.6], [-16.2, -18], [-21, -5], [-18, 8], [-13.4, 11], [-5.8, 12.4, 1], [-9.4, 2], [-10.2, -7]], shirt: [[-19, -20], [-28, -10], [-28, 6], [-17, 17], [-10, 15], [-16.6, 3], [-17.6, -8]], tie: [[-11, -4.8, 1], [-11, -1.2, 1], [-1, -2.6], [9.6, -5.4, 1], [14.6, -13, 1], [7.6, -14.6, 1], [-2, -7.8]], hat: [-23, -15.6, 10, 1], eye: [-29.6, 1.6, 6.8], thread: [[-30.6, 7.8], [-29, 16.6], [-22.6, 20], [-15.4, 15.4], [-13, 5]] });
Object.assign(AT.up, { tie: [[-8.6, -11, 1], [-4.6, -11.4, 1], [-1.6, 0], [3, 12.6, 1], [0.2, 19, 1], [-5.4, 14, 1], [-7, 1]], over: [0, -20, 0, 1] });
Object.assign(AT.back, { collar: [[-16, -10], [-6, -11.6], [4, -12], [15, -12.6]], hat: [4, -30, 7, 0.96] });
Object.assign(AT.sit, { neck: [[13, -29], [17.6, -30], [21.6, -20], [18.8, -8], [14.4, -6.4], [16.8, -19]], shirt: [[19, -31], [28, -24], [27, -10], [17, -4], [12, -5], [17.4, -14], [18.4, -22]], tie: [[14, -10, 1], [19.4, -9.4, 1], [18.6, -4.6], [20.6, 2.4], [16.8, 8.6, 1], [13.4, 2.2], [14.8, -4.6]], hat: [24.6, -34.4, 5, 1], eye: [30, -17.4, 6.8], thread: [[31, -11.2], [29.4, -3], [23, -0.6], [16.6, -5], [14, -13]] });
Object.assign(AT.sitl, { neck: [[-11.6, -35.6], [-16.4, -36.4], [-21.2, -26], [-17.8, -12], [-13.2, -10.4], [-16, -25]], shirt: [[-19, -38], [-28, -30], [-27, -17], [-17, -8], [-11, -8], [-16.6, -18], [-18, -27]], tie: [[-13, -14, 1], [-18.2, -13.4, 1], [-17.2, -8.6], [-19.4, -1.4], [-15.4, 5.4, 1], [-12, -1], [-13.4, -8.4]], hat: [-22.6, -42, -5, 1], eye: [-28.4, -25, 6.8], thread: [[-29.4, -18.8], [-28, -10], [-21.4, -7], [-15.4, -12], [-14, -21]] });
Object.assign(BT.arms, { shirt: [[-12, -8, 1], [14, -8, 1], [9, 10], [2, 29, 1], [-6, 10]], tie: [[-2.6, -2, 1], [5, -2, 1], [5.8, 13], [1.6, 24, 1], [-3.6, 13]], hat: [1, -22.4, 6, 1.12] });
Object.assign(BT.right, { shirt: [[1.6, -22], [36, -20], [34, 12], [5, 20], [0.6, 12], [1.6, -4]], tie: [[3, -4.6, 1], [3, 1, 1], [-11, 4.6, 1], [-20, -2.6, 1], [-13, -8.4, 1]], hat: [18, -19.4, -9, 1.12] });
Object.assign(BT.left, { shirt: [[-18, -20], [10.4, -18], [11, -4], [6.6, 6], [2, 22], [-24, 20]], tie: [[9.4, -2, 1], [7.4, 3.4, 1], [20.4, 11.6, 1], [30, 8.4, 1], [25.4, 1, 1]], hat: [-11, -20.6, 9, 1.12] });
Object.assign(BT.up, { tie: [[-7.6, -3, 1], [-2, -4, 1], [2.6, 14, 1], [-1, 23, 1], [-6.6, 15.4, 1]], over: [0, -16.6, 0, 1.16] });
Object.assign(BT.hover, { shirt: [[-11, -8, 1], [13, -8, 1], [8, 9], [2, 27, 1], [-5, 9]], tie: [[-2.6, 0, 1], [4.8, 0, 1], [5.6, 12], [1.6, 23, 1], [-3.4, 12]], hat: [1, -20, 5, 1.12] });
Object.assign(BT.back, { collar: [[-20, -9], [0, -11], [20, -9]], hat: [3, -26.6, 7, 1.08] });
Object.assign(BT.sit, { shirt: [[4, -36], [30, -30], [28, -4], [9, 0], [-1, -4], [3, -16]], tie: [[2.6, -12, 1], [9.4, -11, 1], [10, -1], [5.6, 7, 1], [0.8, -1]], hat: [18.4, -35.4, 5, 1.12] });
Object.assign(BT.sitl, { shirt: [[1, -42], [-30, -38], [-28, -6], [-6, 0], [4, -3], [-0.6, -17]], tie: [[-1, -16, 1], [-8, -15, 1], [-8.4, -4.4], [-4, 3.6, 1], [0.6, -5.4]], hat: [-17.6, -41.6, -5, 1.12] });

Object.assign(AT.dazed, { shirt: [[-16, -15], [-2, -19], [10, -16], [8, -8.4], [-4, -10], [-14, -6]], tie: [[-13.4, -8.6, 1], [-12.6, -12, 1], [0, -14.6], [13, -16, 1], [18.4, -12, 1], [12, -8.6, 1], [0, -10]], hat: [15, -15.6, 5, 0.86], eye: [-20.4, 6.4, 6.6], thread: [[-17, 12], [-14, 19], [-7, 19], [-3, 12], [-4, 4]] });
Object.assign(AT.dazedr, { stars: [25, -27, 26, 7.5], shirt: [[16, -15], [2, -20], [-10, -17], [-8, -9], [4, -10], [14, -6]], tie: [[13, -9, 1], [12, -12.6, 1], [0, -15.6], [-13, -17.6, 1], [-18, -13.6, 1], [-12, -9.6, 1], [0, -11]], hat: [-20, -14.6, -8, 0.86], eye: [20.6, 6, 6.6], thread: [[17, 11.4], [13, 18], [7, 17], [4, 10]] });
Object.assign(AT.caught, { shirt: [[-10, -14, 1], [12, -14, 1], [8, 6], [5, 24], [-3, 24], [-6.4, 6]], front: [[-6, 12], [8, 12], [5.4, 25], [1.6, 34, 1], [-2.6, 25]], tie: [[-0.6, 19.4, 1], [3.6, 17, 1], [11, 21], [22.6, 18.8, 1], [29.8, 25, 1], [23.2, 30.4, 1], [9.4, 26]], hat: [5, -50, 17, 1], eye: [24, 26, 6.4], thread: [[23, 19.6], [21.6, 12], [16, 9], [11, 5]] });
Object.assign(BT.dazed, { half: [[8, -30], [11, 0], [8, 30], [60, 30], [60, -30]], shirt: [[-22, -16], [2, -20], [12, -18], [10, -7], [-6, -8], [-18, -2]], tie: [[-8, -9, 1], [-7, -13.4, 1], [9, -18, 1], [17, -13, 1], [9.4, -7.4, 1]], hat: [2, -13.4, -4, 0.94] });
Object.assign(BT.dazedr, { stars: [22, -30, 27, 8], half: [[-8, -30], [-11, 0], [-8, 30], [-60, 30], [-60, -30]], shirt: [[22, -16], [-2, -21], [-12, -19], [-10, -8], [6, -9], [18, -2]], tie: [[8, -9.6, 1], [7, -14, 1], [-9, -19, 1], [-17, -14, 1], [-9.4, -8, 1]], hat: [-16, -14, -7, 0.94] });
Object.assign(BT.caught, { half: [[-30, 21], [0, 21.6], [30, 19.6], [30, 50], [-30, 50]], shirt: [[-11, -8, 1], [13, -8, 1], [10.6, 14], [2.4, 34, 1], [-7.6, 14]], loose: [[1.4, 23.6, 1], [5, 19.8, 1], [13, 21], [27, 20, 1], [32, 26, 1], [25, 30, 1], [12, 28.4]], hat: [5, -55, 16, 1.12] });
// where the breast ends in the small ones, that have only one body
for (const [p, q] of Object.entries({ arms: [[-30, 15], [0, 19], [30, 13], [30, 50], [-30, 50]], right: [[-7, -30], [-9, 0], [-6, 30], [-60, 30], [-60, -30]], left: [[17, -30], [14, 2], [6, 30], [60, 40], [60, -30]], up: [[-30, 13], [0, 9], [30, 12], [30, 50], [-30, 50]], hover: [[-30, 13], [0, 17], [30, 12], [30, 50], [-30, 50]], back: [[-30, 7], [0, 3], [30, 5], [30, 50], [-30, 50]], sit: [[-6, -50], [-9, -20], [-6, 10], [-60, 10], [-60, -50]], sitl: [[18, -50], [11, -20], [3, 10], [60, 10], [60, -50]] })) BT[p].half = q;

// and two belts, as narrow as the dark between them. One pale belt in a bow under two eyes is a grin, two are a pattern
for (const [p, q] of Object.entries({
  arms: [[[-30, 12.5], [0, 16.5], [30, 11.5], [30, 17.5], [0, 22.5], [-30, 18.5]], [[-30, 24], [0, 28.4], [30, 23], [30, 28.6], [0, 34], [-30, 29.6]]], right: [[[-9, -30], [-10.4, 0], [-8, 30], [-14.4, 30], [-16.6, 0], [-15.4, -30]], [[-22, -30], [-24, 0], [-21, 30], [-27.4, 30], [-30.4, 0], [-28.4, -30]]],
  left: [[[16, -18], [21.6, -15], [17, 3], [10, 24], [4.6, 21], [11.4, 1]], [[29, -12], [34, -8], [28, 8], [20, 28], [15, 25], [23, 6]]], up: [[[-30, 11], [0, 8], [30, 11], [30, 17], [0, 14], [-30, 17]], [[-30, 22.4], [0, 19.4], [30, 22], [30, 27.4], [0, 25], [-30, 28]]],
  hover: [[[-30, 9.6], [0, 13], [30, 9], [30, 15], [0, 19.4], [-30, 15.6]], [[-30, 20.6], [0, 24.6], [30, 20], [30, 25.4], [0, 30], [-30, 26]]], back: [[[-30, 8], [0, 5], [30, 6.4], [30, 13], [0, 12], [-30, 15]], [[-30, 20], [0, 18], [30, 19], [30, 25.4], [0, 25], [-30, 27]]],
  sit: [[[-9, -40], [-10.4, -18], [-8, 6], [-14.4, 6], [-17, -18], [-15.4, -40]], [[-22, -40], [-24.4, -18], [-22, 6], [-28, 6], [-31, -18], [-28.4, -40]]], sitl: [[[17, -38], [22.6, -34], [16, -17], [11, 2], [5, 0], [10, -19]], [[30, -30], [35, -25], [28, -12], [22, 4], [16.6, 2], [22.6, -14]]],
  dazed: [[[9.6, -30], [15.6, -30], [18, 0], [15, 30], [9, 30], [11.6, 0]], [[22.4, -30], [28, -30], [30.4, 0], [27, 30], [21.4, 30], [24.4, 0]]], dazedr: [[[-9, -30], [-15, -30], [-18, -1], [-15.6, 30], [-9.4, 30], [-11.4, 0]], [[-22, -30], [-27.6, -30], [-30.6, -1], [-28, 30], [-22, 30], [-24.6, 0]]],
  caught: [[[-30, 20.4], [0, 21.2], [30, 19.4], [30, 25.4], [0, 27], [-30, 26.4]], [[-30, 30], [0, 30.6], [30, 29], [30, 40], [0, 40], [-30, 40]]] })) BT[p].two = q;

const SOOT = '#26333f', SHEEN = '#4a5c6c', TIE = '#c93d26', STRAW = '#d8c27c';
/* a top hat, cut for a fly. (0, 0) is the middle of its brim. o.over: seen from above and behind */
const hat = (h, at, o = {}) => { const [x, y, turn, k] = at, q = h.at(x, y, k, turn, { seed: 61 }), t = { edge: 0.5, ek: 0.4, tk: 0.3 };
  if (o.over) { q.piece([[-18, 2], [-13, -8], [-1, -12], [12, -9], [18.4, 1], [13, 9.6], [1, 12.6], [-12.4, 10]], SOOT, { v: 0.25, lift: up(h, 1.4), ...t }); // the brim, the wall of the hat leaning towards us, its lid
    const w = q.piece([[-10, 3.4, 1], [-10.6, -10, 1], [0, -16], [11, -10.6, 1], [10.6, 2.6, 1], [0.4, 7.4]], SOOT, { v: 0, lift: up(h, 2), ...t }); q.on(w, () => { q.flat([[4, -20], [5, 12], [16, 12], [16, -20]], SHEEN, { tk: 0.2 }); q.flat([[-14, -3], [0, 1.8], [14, -3.6], [14, 4], [0, 9], [-14, 4.4]], o.band || STRAW, { v: 0, tk: 0.2 }); q.flat([[4.6, 0], [14, -3.6], [14, 4], [5, 8]], o.band || STRAW, { v: 0.4, tk: 0.2 }); });
    q.piece([[-11.4, -11], [-8, -16.6], [0.4, -18.6], [8.6, -17], [12, -11.4], [8.4, -6.4], [0.2, -4.6], [-8, -6]], SOOT, { v: 0.45, lift: up(h, 0.6), ...t }); return; }
  const p = q.piece([[-10.4, 1.4, 1], [-10, -8], [-12.4, -21, 1], [-0.4, -23], [12.6, -22, 1], [10.4, -9], [11, 1, 1]], SOOT, { v: 0.05, lift: up(h, 1.4), ...t }); q.on(p, () => { q.flat([[3.4, -30], [4.4, -12], [3, 6], [20, 6], [20, -30]], SHEEN, { tk: 0.2 }); q.flat([[-16, -7.6], [0, -6.2], [16, -8], [16, -1], [0, 1], [-16, -0.4]], o.band || STRAW, { v: 0.05, tk: 0.2 }); });
  q.piece([[-19, -2.6], [-11, -1.4], [0, -0.4], [11, -1.8], [19.4, -3.6], [15, 2.6], [6, 4.4], [-5, 4.6], [-14.4, 3]], SOOT, { v: 0.2, lift: up(h, 1.2), ...t }); };
/* a monocle: much too small for the eye. A hoop of straw paper, tracing paper in it, and a thread that goes to the breast */
const monocle = (h, at) => { if (!at.eye) return; const [x, y, r] = at.eye; h.piece(band(at.thread, 1.15), STRAW, { v: 0.1, lift: up(h, 1), edge: 0.3, cut: 0, tk: 0 }); if (!h.mono || h.mask) { const P = h.path(h.outline(ell(x, y, r, r, 0, 18), { cut: 0 })); h.on(P, () => h.flat([[x + r * 0.5, y - r * 1.3, 1], [x + r * 1.1, y - r * 1.3, 1], [x - r * 0.1, y + r * 1.3, 1], [x - r * 0.8, y + r * 1.3, 1]], '#e6ece0', { a: h.mask ? 1 : 0.6, cut: 0, tk: 0 })); } h.piece(ring(ell(x, y, r, r * 1.03, 0, 20), 1.8), STRAW, { v: 0.2, lift: up(h, 1), edge: 0.5, cut: 0, tk: 0.1 }); };
const white = { v: 0.12, tex: 'chalk', tk: 0.3 }, tie = (h, pts) => h.piece(pts, TIE, { v: 0.12, lift: up(h, 1), edge: 0.5, ek: 0.3, cut: 0, tk: 0.3 });
// the white end of a sleeve, on the last bend of an arm
COATS.suit.cuff = (h, P, pts, w) => { const a = pts[3], b = pts[4], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [a[0] - u[0] * 0.4, a[1] - u[1] * 0.4]; h.on(P, () => h.flat(band([[m[0] + u[1] * w, m[1] - u[0] * w], m, [m[0] - u[1] * w, m[1] + u[0] * w]], [3.2, 3, 3.2], { ends: [0, 0] }), C.lily, { raw: 1, cut: 0, v: 0.2, tk: 0.1 })); };
COATS.suit.wear = {
  rest(h) { tie(h, [[17, -4, 1], [23, -5, 1], [31, 17, 1], [28.6, 25, 1], [21.6, 20.6, 1]]); },
  belly(h, at, P) { if (at.front) h.on(P, () => h.flat(at.front, C.lily, white)); },
  breast(h, at, P) { if (at.shirt) h.on(P, () => h.flat(at.shirt, C.lily, white)); if (at.collar) h.on(P, () => h.flat(band(at.collar, 5, { ends: [0, 0] }), C.lily, { raw: 1, cut: 0, ...white })); if (at.tie) tie(h, at.tie); if (at.knot) tie(h, at.knot); },
  neck(h, at) { if (at.neck) h.piece(at.neck, C.lily, { ...white, lift: up(h, 1.1), edge: 0.5, cut: 0.4 }); },
  small(h, at, P) { if (at.shirt) h.on(P, () => h.flat(at.shirt, C.lily, white)); if (at.collar) h.on(P, () => h.flat(band(at.collar, 7, { ends: [0, 0] }), C.lily, { raw: 1, cut: 0, ...white })); if (at.tie) tie(h, at.tie); },
  smallneck(h, at) { if (at.loose) tie(h, at.loose); } };
COATS.blue.far = { B: COATS.blue.T, C: '#efdfae' }; COATS.blue.wear = { small(h, at, P, c) { h.on(P, () => at.two.forEach(q => h.flat(q, c.C, { v: 0.05, tk: 0.3 }))); } };
COATS.brown.wear = { small(h, at, P, c) { h.on(P, () => h.flat(at.half, c.A, { v: 0.05 })); } };
COATS.tophat.wear = { rest(h) { if (h.px >= 50) monocle(h, { eye: [22, 27, 6.6], thread: [[17, -5], [20.6, 4], [22.6, 13], [22, 20.6]] }); }, head(h, at) { if (at.over) hat(h, at.over, { over: 1 }); else { monocle(h, at); hat(h, at.hat); } }, smallhead(h, at) { if (at.over) hat(h, at.over, { over: 1 }); else hat(h, at.hat); } };

/* ================= entering them ================= */
/* bare: everything that lies outside the pieces is cut away, that is the shadows on whatever is behind. The shadows between the pieces stay */
const bare = (h, fn) => { if (h.mono) return fn(h); const c = h.c, S = c.getTransform(), W = c.canvas.width, H = c.canvas.height, sheet = mono => { const q = K.Sheets.canvas(W, H), g = q.getContext('2d'), k = Object.create(h); g.setTransform(S); k.c = g; if (mono) { k.mono = '#000000'; k.mask = 1; } fn(k); return q; }; // mask: what is see-through (the pane of a monocle) counts as paper here, or it would be cut away with the shadows
  const a = sheet(0), m = sheet(1), mask = K.Sheets.canvas(W, H), z = mask.getContext('2d'), e = 0.7 * S.a * (h.thick || 1); z.drawImage(m, 0, 0); z.drawImage(m, e, -e); const g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(a, 0, 0); c.restore(); };
const coat = o => (o.coat === 'bent' ? HE : typeof o.coat === 'string' ? COATS[o.coat] : o.coat) || COATS.grey;
/* lay(h, f, o): f painted as it has to be: o.bare, or with its shadow a good way below (o.high), or sitting (o.sits), when it has only the short shadows of its pieces */
const lay = (h, f, o = {}) => { const q = h.at(0, 0, 1, 0, { beat: o.beat || 0, flick: o.flick || h.flick || 0, hand: o.hand || h.hand || 0 }), c0 = coat(o), c = o.small && c0.far ? { ...c0, ...c0.far } : c0; if (h.beat && !o.beat) q.beat = h.beat; const fn = k => f(k, c, o); if (o.bare) return bare(q, fn); if (!o.sits) q.cast(fn, o.high || 3.4 + h.k * 7, { r: 66, a: 0.36, steps: h.k > 0.7 ? 2 : 1 }); fn(q); };
const BEATS = [{ beat: 0 }, { beat: 1 }, { beat: 2 }], SITS = [{}, { flick: 1 }, { hand: 1 }], KICK = [{}, { hand: 1 }], POSES = ['arms', 'right', 'left', 'up', 'back', 'sit', 'sitl'];
const SIT = { sit: 1, sitl: 1 }, STILL = { dazed: 1, dazedr: 1, caught: 1, leftover: 1 };
for (const n in COATS) { for (const [set, S, sub] of [[F, AT, ''], [G, BT, '.far']]) for (const p in set) KIT.thing(`fly.${n}${sub}.${p}`, { seed: SIT[p] ? 5 : 8, frames: p === 'leftover' ? KICK : STILL[p] ? undefined : SIT[p] ? SITS : BEATS, points: S[p] && S[p].points }, (h, o) => lay(h, set[p], { coat: n, sits: SIT[p] || STILL[p], small: !!sub, ...o })); }
for (const [set, sub] of [[F, ''], [G, '.far']]) for (const p of ['arms', 'right', 'left', 'sitl']) KIT.thing(`fly.bent${sub}.${p}`, { seed: SIT[p] ? 5 : 8, frames: SIT[p] ? SITS : BEATS }, (h, o) => lay(h, set[p], { coat: 'bent', sits: SIT[p], ...o }));
for (const n of ['grey', 'green']) for (const p of ['rub', 'dive', 'turn', 'loop']) KIT.thing(`fly.${n}.${p}`, { seed: 8, frames: p === 'rub' ? [...BEATS, { beat: 0, hand: 1 }, { beat: 1, hand: 1 }, { beat: 2, hand: 1 }] : BEATS }, (h, o) => lay(h, k => root.FLY[p](k, { coat: root.FLYCOAT[n === 'grey' ? 'BLUE' : 'GREEN'] }), { coat: n, ...o }));
root.FLYKIT = { bent, HE, COATS, F, G, AT, BT, wing, petal, swing, leg, legOf, eye, nape, belts, stripe, snout, face, wear, hat, monocle, bare, lay, coat, BEATS, SITS, POSES, up };
})(typeof self !== 'undefined' ? self : globalThis);
