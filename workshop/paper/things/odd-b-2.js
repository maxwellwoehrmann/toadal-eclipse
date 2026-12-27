/* BOT FLY, and the bot that has come out again to help */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, O = root.ODDA, B = root.ODDB, FK = root.FLYKIT, { ell, band } = K, { up } = FK;
const STEEL = '#93a0a8', PALE = '#c3cccb', DIM = '#66757f', JOINT = '#4a5866', SCREEN = '#173842', OFF = '#0f1b21', LAMP = '#d8432b', OUT = '#7a2b22', LID = '#a9b4b6';
const H = {}, G = {}, metal = { edge: 0.7, tex: 'chalk', tk: 0.5 };
/* a robot's head with two feet under it, and it had to be a fly. Its eyes are on the screen; o.mood: 'help' the lids have come half-way down, 'off' nobody there */
const lamp = (h, x0, y0, x, y, r, on, w = 2) => { h.piece(band([[x0, y0], [(x0 + x) / 2 - 1.4, (y0 + y) / 2], [x, y]], [w * 1.2, w, w]), JOINT, { v: 0.2, lift: up(h, 0.8), edge: 0.4 }); if (on) for (const a of [-150, -95, -40]) { const c = Math.cos(a * K.D), s = Math.sin(a * K.D); h.piece(band([[x + c * (r + 2.6), y + s * (r + 2.6)], [x + c * (r + 7), y + s * (r + 7)]], [w * 0.9, w * 0.5], { ends: [1, 1] }), LAMP, { v: 0.3, lift: up(h, 0.5), edge: 0.3, cut: 0.2, tk: 0.1 }); }
  h.piece(ell(x, y, r, r, 0, 12), on ? LAMP : OUT, { v: on ? 0.35 : 0, lift: up(h, 0.8), edge: 0.5, tk: 0.3 }); };
const foot = (h, x, y, x1, y1, turn, k = 1) => { h.piece(band([[x, y], [(x + x1) / 2 + 1, (y + y1) / 2], [x1, y1]], [5.4 * k, 4.6 * k, 5 * k]), JOINT, { v: 0.05, lift: up(h, 0.8), edge: 0.5 }); h.at(x1, y1, k, turn).piece([[-8, 5, 1], [-7, -1], [-1, -4.4], [5.4, -2.4], [9.6, 5, 1]], STEEL, { v: 0.15, lift: up(h, 1), ...metal }); };
const eyes = (h, o, a, b, cap, rot) => { if (o.mood === 'off') { for (const [x, y, r] of [a, b]) h.piece(band([[x - r * 0.86, y + 1], [x, y + r * 0.34], [x + r * 0.86, y + 0.4]], [2, 2.8, 2], { ends: [1, 1] }), DIM, { v: 0, lift: 0, edge: 0, cut: 0, tk: 0.1 }); return; }
  if (o.mood === 'help') { for (const [e, c, i] of [[a, [0.24, 0.14], 0], [b, [0.12, 0.26], 1]]) { const [x, y, r] = e, E = h.piece(ell(x, y, r, r * 1.05, 0, 18), O.RED, { v: 0.1, lift: up(h, 0.9), edge: 0.5, ek: 0.35, cut: 0.4, tk: 0.3 }); h.on(E, () => { h.flat([[x - r * 1.4, y + r * 0.44], [x, y + r * 0.8], [x + r * 1.4, y + r * 0.56], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], O.RUST, { tk: 0.2 }); h.piece([[x - r * 1.5, y - r * 1.6], [x + r * 1.5, y - r * 1.6], [x + r * 1.5, y + c[1] * r, 1], [x + r * 0.2, y + ((c[0] + c[1]) / 2 + 0.08) * r], [x - r * 1.5, y + c[0] * r, 1]], LID, { v: 0.2, lift: up(h, 1.2), edge: 0.6, cut: 0.4 }); }); } return; }
  O.eyes(h, a, b, cap, { rot }); };
const rivets = (h, P, list) => { if (h.k > 0.6) h.on(P, () => { for (const [x, y] of list) h.dab(x, y, 1.3, 1.3, 0, DIM, { v: 0.1 }); }); };
const grille = (h, list, w = 1.7) => { for (const q of list) h.slit(q, w, { w: () => 1, col: JOINT }); };
H.arms = (h, o) => {
  O.wings(h, { at: [[-20, -4], [20, -6]], l: 40, w: 28, turn: [172, -8], still: o.mood === 'off' });
  lamp(h, 5, -30, 9, -46, 4, o.step && o.mood !== 'off');
  for (const s of [-1, 1]) h.piece([[21 * s, -20, 1], [29 * s, -17, 1], [29 * s, -5, 1], [21 * s, -3, 1]], DIM, { v: s > 0 ? 0.35 : 0.05, lift: up(h, 0.8), edge: 0.5 });
  foot(h, -11, 14, -12, 29, -4); foot(h, 11, 14, 13, 28, 6);
  O.leg(h, [[[-22, 8], [-33, 13], [-33, 25], [-38, 28]], [[22, 7], [34, 11], [35, 23], [40, 25]]], 5);
  const P = h.piece([[-25, -25, 1], [-20, -32, 1], [20, -33, 1], [26, -27, 1], [26, 12, 1], [21, 18, 1], [-20, 19, 1], [-25, 13, 1]], STEEL, { v: 0.12, lift: up(h, 1.6), ...metal }); h.on(P, () => { h.flat([[15, -50, 1], [18, -20, 1], [15, 40, 1], [50, 40], [50, -50]], PALE, { v: -0.05, tex: 'chalk', tk: 0.5 }); h.flat([[-50, 11.6, 1], [0, 13.4, 1], [50, 11, 1], [50, 40], [-50, 40]], DIM, { v: 0.15, tk: 0.4 }); }); rivets(h, P, [[-21, -28], [22, -29], [-21, 8.6], [22, 7.6]]);
  h.flat([[-20, -26, 1], [20.6, -27.4, 1], [21, -1, 1], [-19.6, 0.4, 1]], o.mood === 'off' ? OFF : SCREEN, { cut: 0.6, tk: 0.3 });
  grille(h, [[[-6, 5], [-6, 10]], [[0.4, 4.6], [0.4, 9.8]], [[6.8, 4.4], [6.8, 9.4]]]);
  eyes(h, o, [-10, -13, 10.6], [11, -14.4, 11], [[-0.12, 0.12], [0.04, -0.2]]); };
H.right = (h, o) => {
  FK.wing(h, {}, -10, -20, -110, 42, 23, 0, { lean: 0.4 });
  lamp(h, 2, -30, -8, -44, 4, o.step); foot(h, -10, 14, -24, 25, 24); foot(h, 12, 16, 3, 30, 16);
  O.leg(h, [[[-14, 6], [-26, 12], [-38, 10], [-42, 13]], [[26, 8], [35, 14], [33, 25], [28, 28]]], 5);
  h.piece([[-20, -24, 1], [6, -31, 1], [7, 16, 1], [-19, 14, 1]], DIM, { v: 0.1, lift: up(h, 1), ...metal }); if (h.k > 0.6) grille(h, [[[-14, -12], [-4, -13]], [[-14, -6], [-4, -6.6]], [[-14, 0], [-4, 0]]], 1.6);
  const P = h.piece([[2, -27, 1], [6, -33, 1], [31, -30, 1], [35, -24, 1], [35, 9, 1], [30, 15, 1], [6, 18, 1], [2, 13, 1]], STEEL, { v: 0.2, lift: up(h, 1.6), ...metal }); h.on(P, () => { h.flat([[28, -50, 1], [30, -10, 1], [28, 40, 1], [60, 40], [60, -50]], PALE, { v: -0.05, tex: 'chalk', tk: 0.5 }); h.flat([[-10, 12, 1], [20, 11, 1], [60, 7, 1], [60, 40], [-10, 40]], DIM, { v: 0.15, tk: 0.4 }); });
  h.flat([[5.6, -26, 1], [31.6, -24.4, 1], [31.8, -1.6, 1], [5.8, 0, 1]], SCREEN, { cut: 0.6, tk: 0.3 }); grille(h, [[[13, 4.6], [13, 9.2]], [[18.6, 4], [18.6, 8.8]], [[24, 3.6], [24, 8]]]);
  O.eyes(h, [12.6, -11.6, 9.8], [27.4, -13, 9], [[-0.26, 0.08], [-0.02, -0.2]], { rot: [6, 10] }); FK.wing(h, {}, -7, -22, -142, 45, 24, 0.45, { lean: 0.5 }); };
/* and to the left, nose down: something in it is loose, and its feet do not know that they are flying */
H.left = (h, o) => { const q = h.at(0, 0, 1, -8);
  FK.wing(q, {}, 11, -20, -60, 42, 23, 0.05, { lean: -0.4 });
  lamp(q, -2, -30, 7, -45, 4, o.step); foot(q, -13, 15, -5, 29, -20); foot(q, 9, 14, 22, 23, -34);
  O.leg(q, [[[-27, 8], [-37, 12], [-36, 24], [-41, 27]], [[14, 6], [27, 10], [37, 5], [42, 7]]], 5);
  q.piece([[20, -25, 1], [-6, -31, 1], [-7, 17, 1], [20, 13, 1]], DIM, { v: 0.3, lift: up(h, 1), ...metal }); if (h.k > 0.6) grille(q, [[[14, -13], [4, -14]], [[14, -7], [4, -7.6]], [[14, -1], [4, -1]]], 1.6);
  const P = q.piece([[-3, -28, 1], [-7, -34, 1], [-31, -31, 1], [-35, -25, 1], [-36, 9, 1], [-31, 15, 1], [-7, 18, 1], [-3, 13, 1]], STEEL, { v: 0.1, lift: up(h, 1.6), ...metal }); q.on(P, () => { q.flat([[-9, -50, 1], [-7.6, -10, 1], [-9, 40, 1], [30, 40], [30, -50]], PALE, { v: -0.1, tex: 'chalk', tk: 0.5 }); q.flat([[-60, 9, 1], [-20, 12, 1], [10, 12, 1], [10, 40], [-60, 40]], DIM, { v: 0.15, tk: 0.4 }); });
  q.flat([[-32, -25, 1], [-6.6, -27, 1], [-6.4, 0, 1], [-32.4, -1.6, 1]], SCREEN, { cut: 0.6, tk: 0.3 }); grille(q, [[[-25, 4], [-25, 8.6]], [[-19.4, 4.4], [-19.4, 9]], [[-13.8, 4.6], [-13.8, 9.2]]]);
  O.eyes(q, [-27.6, -13, 9], [-13, -12.4, 10], [[0.22, -0.1], [0.12, -0.26]], { rot: [-10, -4] }); FK.wing(q, {}, 9, -22, -30, 45, 24, 0.5, { lean: -0.5 }); };
/* its lid has come off, and there is a spring in there */
H.caught = (h, o) => {
  O.wings(h, { at: [[-20, -3], [20, -5]], l: 42, w: 29, turn: [-172, -14], still: 1 });
  foot(h, -11, 16, -19, 31, 16); foot(h, 11, 16, 20, 30, -14);
  O.leg(h, [[[-22, 4], [-35, 5], [-39, -9], [-45, -12]], [[22, 3], [36, 2], [41, -12], [46, -16]], [[-22, 12], [-34, 15], [-37, 26], [-42, 28]], [[22, 12], [34, 13], [38, 24], [43, 24]]], 5.2);
  h.piece([[-22, -22, 1], [-21, -30, 1], [22, -31, 1], [22, -22, 1]], OFF, { v: 0, lift: 0, edge: 0, tk: 0.1 }); h.piece(band([[0, -26], [6, -30], [-3, -33], [6, -36.4], [-2, -39.6], [6, -43]], 2.1, { ends: [1, 1] }), PALE, { raw: 1, v: 0.1, lift: up(h, 0.8), edge: 0.4, cut: 0.2 });
  const P = h.piece([[-25, -25, 1], [26, -26, 1], [26, 13, 1], [21, 19, 1], [-20, 20, 1], [-25, 14, 1]], STEEL, { v: 0.12, lift: up(h, 1.6), ...metal }); h.on(P, () => { h.flat([[15, -50, 1], [18, -20, 1], [15, 40, 1], [50, 40], [50, -50]], PALE, { v: -0.05, tex: 'chalk', tk: 0.5 }); h.flat([[-50, 13.6, 1], [0, 15, 1], [50, 13, 1], [50, 40], [-50, 40]], DIM, { v: 0.15, tk: 0.4 }); });
  h.flat([[-21, -22, 1], [21.6, -23.4, 1], [22, 1, 1], [-20.6, 2, 1]], SCREEN, { cut: 0.6, tk: 0.3 });
  const t = h.at(3, -46, 1, 15); t.piece([[-24, 3, 1], [-20, -5, 1], [20, -6, 1], [25, 2, 1]], STEEL, { v: 0.35, lift: up(h, 2.4), ...metal }); lamp(t, 6, -5, 10, -13, 3.6, 0);
  O.fright(h, -12.4, -10.6, 12.4, 0.56, [0.2, 0.04], 0); O.fright(h, 12.8, -12, 13.4, 0.62, [0.2, 0.06], 0); O.oh(h, 0.6, 10, 0.72); };
G.arms = (h, o) => { O.wings(h, { at: [[-19, -3], [19, -5]], l: 41, w: 29, turn: [174, -7], still: o.mood === 'off' }); lamp(h, 5, -30, 10, -47, 6, o.step && o.mood !== 'off', 3.4);
  for (const [x, y] of [[-12, 30], [13, 29]]) { h.piece([[x - 4, 10, 1], [x + 4, 10, 1], [x + 4, y, 1], [x - 4, y, 1]], JOINT, { v: 0, lift: up(h, 0.8), edge: 0.5 }); h.piece([[x - 10, y + 5, 1], [x - 8, y - 4], [x + 6, y - 4], [x + 11, y + 5, 1]], STEEL, { v: 0.2, lift: up(h, 1), edge: 0.6 }); }
  O.leg(h, [[[-22, 6], [-36, 11], [-36, 27]], [[22, 5], [37, 9], [38, 25]]], 6.6);
  const P = h.piece([[-27, -26, 1], [-22, -33, 1], [22, -34, 1], [28, -28, 1], [28, 14, 1], [22, 20, 1], [-21, 21, 1], [-27, 15, 1]], STEEL, { v: 0.2, lift: up(h, 1.6), ...metal }); h.on(P, () => { h.flat([[-50, 9.6, 1], [50, 9, 1], [50, 40], [-50, 40]], DIM, { v: 0.15, tk: 0.4 }); });
  h.flat([[-23, -28, 1], [24, -29, 1], [24, 3, 1], [-23, 4, 1]], o.mood === 'off' ? OFF : SCREEN, { cut: 0.4, tk: 0.2 }); eyes(h, o, [-11.4, -12, 12.4], [12.4, -13.4, 13], [[-0.12, 0.14], [0.06, -0.22]]); };
G.right = (h, o) => { FK.wing(h, {}, -10, -20, -108, 42, 25, 0, { lean: 0.4 }); lamp(h, 2, -30, -9, -45, 6, o.step, 3.4);
  for (const [x0, y0, x, y, a] of [[-10, 12, -24, 26, 24], [13, 16, 5, 31, 16]]) { h.piece(band([[x0, y0], [x, y]], 7.4), JOINT, { v: 0, lift: up(h, 0.8), edge: 0.5 }); h.at(x, y, 1, a).piece([[-9, 6, 1], [-7, -3], [6, -3], [11, 6, 1]], STEEL, { v: 0.2, lift: up(h, 1), edge: 0.6 }); }
  h.piece([[-21, -25, 1], [6, -32, 1], [7, 18, 1], [-20, 15, 1]], DIM, { v: 0.1, lift: up(h, 1), ...metal });
  const P = h.piece([[0, -28, 1], [5, -34, 1], [32, -31, 1], [37, -25, 1], [37, 11, 1], [31, 17, 1], [5, 20, 1], [0, 15, 1]], STEEL, { v: 0.25, lift: up(h, 1.6), ...metal }); h.on(P, () => h.flat([[-10, 9, 1], [20, 8.4, 1], [60, 5, 1], [60, 40], [-10, 40]], DIM, { v: 0.15, tk: 0.4 })); h.flat([[3.6, -28, 1], [34, -26, 1], [34, 2, 1], [3.8, 3.4, 1]], SCREEN, { cut: 0.4, tk: 0.2 });
  O.eyes(h, [11.6, -10.4, 12], [29.6, -12, 10.6], [[-0.28, 0.1], [-0.02, -0.22]], { rot: [6, 10] }); FK.wing(h, {}, -7, -22, -144, 45, 26, 0.45, { lean: 0.5 }); };
G.left = (h, o) => { const q = h.at(0, 0, 1, -8); FK.wing(q, {}, 11, -20, -64, 42, 25, 0.05, { lean: -0.4 }); lamp(q, -2, -30, 8, -46, 6, o.step, 3.4);
  for (const [x0, y0, x, y, a] of [[-13, 15, -6, 31, -18], [9, 13, 22, 25, -34]]) { q.piece(band([[x0, y0], [x, y]], 7.4), JOINT, { v: 0, lift: up(h, 0.8), edge: 0.5 }); q.at(x, y, 1, a).piece([[-11, 6, 1], [-6, -3], [7, -3], [9, 6, 1]], STEEL, { v: 0.2, lift: up(h, 1), edge: 0.6 }); }
  q.piece([[21, -26, 1], [-6, -32, 1], [-7, 19, 1], [21, 14, 1]], DIM, { v: 0.3, lift: up(h, 1), ...metal });
  const P = q.piece([[-1, -29, 1], [-6, -35, 1], [-32, -32, 1], [-37, -26, 1], [-38, 11, 1], [-32, 17, 1], [-6, 20, 1], [-1, 15, 1]], STEEL, { v: 0.15, lift: up(h, 1.6), ...metal }); q.on(P, () => q.flat([[-60, 6, 1], [-20, 9, 1], [10, 9, 1], [10, 40], [-60, 40]], DIM, { v: 0.15, tk: 0.4 })); q.flat([[-34.6, -27, 1], [-4, -29, 1], [-3.8, 3.4, 1], [-35, 2, 1]], SCREEN, { cut: 0.4, tk: 0.2 });
  O.eyes(q, [-29.6, -12, 10.6], [-12, -11.4, 12.2], [[0.24, -0.1], [0.12, -0.28]], { rot: [-10, -4] }); FK.wing(q, {}, 9, -22, -30, 45, 26, 0.5, { lean: -0.5 }); };
G.caught = (h, o) => { O.wings(h, { at: [[-20, -1], [20, -3]], l: 42, w: 30, turn: [-174, -12], still: 1 });
  for (const [x, y, a] of [[-19, 32, 16], [20, 31, -14]]) { h.piece(band([[x * 0.6, 12], [x, y]], 7.4), JOINT, { v: 0, lift: up(h, 0.8), edge: 0.5 }); h.at(x, y, 1, a).piece([[-10, 6, 1], [-7, -3], [7, -3], [11, 6, 1]], STEEL, { v: 0.2, lift: up(h, 1), edge: 0.6 }); }
  O.leg(h, [[[-22, 9], [-36, 8], [-42, -12]], [[22, 8], [37, 6], [44, -15]]], 6.8);
  h.piece([[-21, -20, 1], [-20, -36, 1], [21, -37, 1], [21, -20, 1]], OFF, { v: 0, lift: 0, edge: 0, tk: 0.1 });
  const P = h.piece([[-27, -25, 1], [28, -26, 1], [28, 14, 1], [22, 21, 1], [-21, 22, 1], [-27, 15, 1]], STEEL, { v: 0.2, lift: up(h, 1.6), ...metal }); h.flat([[-23, -22, 1], [24, -23, 1], [24, 15, 1], [-23, 16, 1]], SCREEN, { cut: 0.4, tk: 0.2 });
  h.at(4, -44, 1, 15).piece([[-26, 4, 1], [-21, -6, 1], [21, -7, 1], [27, 3, 1]], STEEL, { v: 0.4, lift: up(h, 2.4), ...metal });
  O.fright(h, -13, -9, 14, 0.6, [0.2, 0], 0, { pupil: 0.23 }); O.fright(h, 14, -10.6, 15.4, 0.66, [0.2, 0.02], 0, { pupil: 0.22 }); O.oh(h, 0.8, 11, 0.9); };
const P = { arms: { eyeL: [-10, -13], eyeR: [11, -14.4], lamp: [9, -46], arm: [0, 12], top: [0, -33] }, right: { lamp: [-8, -44], arm: [4, 14], top: [14, -32] }, left: { lamp: [1, -46], arm: [-4, 14], top: [-18, -31] }, caught: { lamp: [16, -57], arm: [0, 14], top: [3, -52] } }, F6 = B.steps(2);
B.enter('bot', { arms: [H.arms, G.arms, P.arms, 0, F6], right: [H.right, G.right, P.right, 0, F6], left: [H.left, G.left, P.left, 0, F6], caught: [H.caught, G.caught, P.caught],
  help: [(h, o) => H.arms(h, { ...o, mood: 'help' }), (h, o) => G.arms(h, { ...o, mood: 'help' }), P.arms, 0, F6], off: [(h, o) => H.arms(h, { ...o, mood: 'off' }), (h, o) => G.arms(h, { ...o, mood: 'off' }), P.arms, 0, [{}]] });
/* what it reaches out with: three lengths of tube, one inside the other, each 100 long from (0, 0) to the right, and a round hand. Large and small as the bot */
const TUBE = [[8.4, DIM], [6.4, STEEL], [4.6, PALE]];
KIT.thing('fly.bot.tube', { seed: 4, frames: [0, 1, 2].map(f => ({ f })) }, (h, o) => { const [w, col] = TUBE[o.f || 0], P = h.piece([[0, -w, 1], [100, -w, 1], [100, w, 1], [0, w, 1]], col, { v: 0.05, lift: 0, ...metal, edge: 0.4 }); h.on(P, () => { h.flat([[-9, -w * 0.62, 1], [120, -w * 0.62, 1], [120, -w * 0.1, 1], [-9, -w * 0.1, 1]], '#e2e8e4', { v: 0.1, a: 0.6, tk: 0.3 }); }); });
KIT.thing('fly.bot.hand', { seed: 4 }, h => { for (const a of [-52, 0, 52]) { const q = h.at(0, 0, 1, a); q.piece([[6, -4.4, 1], [17, -6], [25, -2], [26, 3], [19, 5.4], [6, 4.4, 1]], STEEL, { v: 0.1 + a / 200, lift: up(h, 1), ...metal }); } h.piece(ell(0, 0, 11, 11, 0, 16), STEEL, { v: 0.2, lift: up(h, 1.4), ...metal }); h.flat(ell(0.4, 0.4, 5.4, 5.4, 0, 14), LAMP, { v: 0, cut: 0.4, tk: 0.3 }); });
})(typeof self !== 'undefined' ? self : globalThis);
