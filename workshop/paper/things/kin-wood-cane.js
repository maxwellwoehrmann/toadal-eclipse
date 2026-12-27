/* THE WOOD FROG. What CAST is: cast.js. What it shares with four others: kin-goliath-0.js (FIVE). The cane toad is in kin-wood-cane-2.js.
   Three shapes: a wedge of a head with two balls on its corners; under it, off the ground, a small egg; and two folded rulers, the hind legs, with the knees nearly as high as the eyes. A bandit's mask, a lip like a milk
   moustache. It is frozen for half the winter and says it is fine. The block of ice is cut by parcel glass; whoever sits in it stays within x -80 .. 80, above -110 and down to 5                                        */
(function (root) {
'use strict';
const K = root.PAPERKIT, { ell, curve, lerp, clamp } = K, { arm, fingers, sheet } = root.LIMBS, { put, limb, nose } = root.KIN, C = root.COLOURS, CAST = root.CAST, F = root.FIVE;
const W = { S: '#a27558', D: '#2b1d19', L: '#d3a57c', B: '#e4d5ac', J: '#c9b588', LIP: '#e9dcb8', M: '#5c3d2e' };
const M = {
  up: 8, eyes: [[-26.4, -91.6, 8.2, 9.2, 4], [28, -92.6, 8.4, 9.4, -4]], dome: [11, 7], ball: 0.86,
  mouth: F.mouth({ line: [[-34.6, -63.8], [-24, -64.8], [-2, -65.2], [21, -65], [36.2, -64.4]], deep: 25, spout: 29, chin: 8.6, thick: 8.6, arch: 5, drop: 4, seed: 41 }),
  head: { left: [[-37.4, -62.6], [-41, -65], [-42, -73], [-38.6, -83]], top: [[-39.4, -92], [-36, -101], [-27.4, -104.8], [-18.6, -102], [-12, -95.6], [1, -94], [14, -96.4], [20.4, -103], [29.4, -106], [38, -101.4], [41, -92.4]], right: [[40, -83.6], [43.4, -73.6], [42.8, -65.6], [39, -63]] }
};
const HANDS = { L: [[166, 13, 5.6, 5, -14], [122, 20, 5.8, 5.2, -6], [88, 22, 5.8, 5.2, 2], [48, 17, 5.6, 5, 10]], R: [[20, 13, 5.6, 5, 12], [58, 20, 5.8, 5.2, 6], [94, 21, 5.8, 5.2, 0], [134, 17, 5.6, 5, -8]] };

/* the hind leg is a folded ruler: from the hip up and out to the knee, and from there straight down to the foot. Dark bars go across it, no two the same */
const ruler = (h, i, few) => { const w = F.stout([19, 20, 15], few), u = F.stout([15, 13, 8.6], few), s = i ? 1 : -1, v = i ? 0.14 : -0.36, hip = i ? [20, -30] : [-19, -29], knee = i ? [63.5, -70] : [-61.5, -66.6], ankle = i ? [61, -7] : [-59, -6], bend = i ? [46, -57] : [-44, -54], shin = i ? [68, -40] : [-66, -38];
  const T = put(h, arm([hip, bend, knee], w), W.S, v - 0.1, 1.8); h.on(T, () => { for (const [x, y, a, l] of i ? [[33, -45, 34, 8], [48, -58, 46, 6.6]] : [[-30, -42, -40, 7.4], [-46, -55, -48, 7]]) h.flat(ell(x, y, l * 0.52, 14, a, 10), W.M, { v: v - 0.05, tk: 0.3 }); });
  const P = put(h, arm([[knee[0] + s * 0.6, knee[1] + 1], shin, ankle], u), W.S, v + 0.12, 1.8); h.on(P, () => { for (const [x, y, a, l] of i ? [[68.6, -55, -82, 7], [68.4, -38, -92, 6.4], [65.6, -22, -100, 5.4]] : [[-66, -52, 84, 6.4], [-66, -34, 94, 7.4], [-63, -18, 98, 5]]) h.flat(ell(x, y, l * 0.5, 12, a, 10), W.M, { v, tk: 0.3 }); }); };
const foot = (h, i, few) => { const [x, y] = i ? [60, -4] : [-58, -3], v = i ? 0.05 : -0.42; put(h, sheet(arm([[x, y - 3], [x + (i ? 2 : -2), y]], [9, 8]), fingers(x, y, F.thick(i ? [[2, 18, 5, 3.8, 4], [22, 21, 5, 3.8, 2], [48, 16, 5, 3.8, 0], [128, 11, 5, 3.8, 0]] : [[180, 18, 5, 3.8, -4], [160, 21, 5, 3.8, -2], [134, 16, 5, 3.8, 0], [54, 11, 5, 3.8, 0]], few), 'blunt', { palm: 5 })), W.S, v, 1.2); };

/* the lip like a milk moustache: one thin cream stripe on the upper lip, a thread under the nose and broader towards the cheeks, out over the corner of the mouth and off the edge of the head. In two short pieces it was a set of teeth */
const moustache = (h, s, few, full) => { const [gl, gr] = [0, 1].map(i => (full[i] > 0.5 ? 0.12 : 1)), /* a full cheek takes no stripe: two white blocks beside the mouth were a sandwich */ b = s.bar.filter((_, i) => i % 7 === 0 || i === s.bar.length - 1), n = b.length - 1, k = few ? 1.35 : 1, l = b[0], r = b[n], up = p => { const u = Math.abs(p[0] - 0.8) / 36; return [p[0], p[1] - k * (2.2 + 4 * Math.pow(Math.min(1.1, u), 1.5))]; };
  h.flat([[l[0] - 16 * gl, l[1] - 9 * k * (gl < 1 ? 0.5 : 1)], [l[0] - 5 * gl, l[1] - 7.4 * k], ...b.slice(1, -1).map(up), [r[0] + 5 * gr, r[1] - 7.6 * k], [r[0] + 16 * gr, r[1] - 9.4 * k * (gr < 1 ? 0.5 : 1)], [r[0] + 16 * gr, r[1] + 14], [0, r[1] + 14], [l[0] - 16 * gl, l[1] + 14]], W.LIP, { v: 0, tex: 'chalk', tk: 0.4, cut: 0.4 }); };

const draw = (h, o, to) => {
  const s = F.shape(o, M), { t, shut } = s, few = o.far, air = o.legs, d = air === 1 ? -4 : 4, chalk = { tex: 'chalk' };
  if (air && to('legs')) { const e = air === 1 ? -1 : 1; for (const [x, k, v, toes] of [[-52, -1, -0.34, [[128, 13, 5.4, 4, 0], [106, 24, 5.4, 4, 0], [86, 25, 5.4, 4, 0], [64, 15, 5.4, 4, 0]]], [55, 1, 0.08, [[116, 15, 5.4, 4, 0], [94, 25, 5.4, 4, 0], [74, 24, 5.4, 4, 0], [52, 13, 5.4, 4, 0]]]]) put(h, sheet(arm([[x, 12], [x + k * 7 + e * 2.4, 30], [x + k * 3 + e * 5.4, 48], [x + k * 2 + e * 7, 57]], F.stout([14, 12, 7.6, 8], few)), fingers(x + k * 2 + e * 7, 58, F.thick(toes.map(([a, ...r]) => [a - e * 9, ...r]), few), 'blunt', { palm: 5, web: 0.4 })), W.S, v, 1.6); }
  if (!air) { if (to('toeL')) foot(h, 0, few); if (to('toeR')) foot(h, 1, few); }
  if (to('back')) {
    if (air) for (const i of [0, 1]) { const k = i ? 1 : -1, x = i ? 54 : -52, v = i ? 0.1 : -0.42, T = put(h, arm([[k * 22, -30], [k * 40, -14], [x, 14]], F.stout([20, 21, 15], few)), W.S, v, 1.8); h.on(T, () => { for (const [y, l] of [[-12, 7], [4, 6]]) h.flat(ell(k * (39 + (y + 12) * 0.5), y, l * 0.5, 14, k * 34, 10), W.M, { v, tk: 0.3 }); }); }
    else for (const i of [0, 1]) ruler(h, i, few);
    const b = put(h, air ? [[-14, 2], [-28, -10], [-34, -32], [-34, -54], [-28, -76], [0, -84], [30, -76], [36, -54], [36, -31], [30, -9], [16, 3]] : [[-18, -21], [-31, -28], [-36, -42], [-34, -60], [-28, -76], [0, -84], [30, -76], [36, -60], [38, -42], [33, -27], [20, -20]], W.S, -0.5, 2.4);
    h.on(b, () => h.flat([[24, -100], [30, -60], [27, 20], [70, 20], [70, -100]], W.S, { v: 0 })); }
  // the egg: chest and belly in one, pale, and it does not touch the ground
  if (to('belly')) { const a = o.breath, w = q => q.map(([x, y]) => [x * (1 + 0.04 * a), y + (y > -45 ? 1.6 * a : 0)]), f = put(h, w(air ? [[-23, -62], [-28.4, -44], [-30, -22], [-26, -1], [-14, 12], [1, 16], [17, 11], [28, -3], [31.6, -23], [30, -45], [25, -62]] : [[-23, -62], [-28, -48], [-29, -36], [-22, -24], [-8, -18.6], [9, -18.4], [23, -23.4], [30.6, -35], [29.6, -48], [25, -62]]), W.B, 0.05, 2, chalk);
    h.on(f, () => h.flat(w(air ? [[-40, -70], [-20, -50], [-20, -20], [-10, 1], [6, 6], [30, 2], [40, 30], [-40, 30]] : [[-40, -70], [-20, -52], [-17, -36], [-4, -27], [14, -26], [40, -34], [40, 0], [-40, 0]]), W.B, { v: -0.4, ...chalk })); }
  if (to('arms')) { const w = F.stout([12, 13.4, 12, 9.6], few), L = F.thick(HANDS.L, few), R = F.thick(HANDS.R, few), low = (a, e) => a.map(([b, l, ...r]) => [b + e, l, ...r]);
    const wedge = (P, x, y, a, v) => h.on(P, () => { h.flat(ell(x, y, 3, 11, a, 9), W.D, { v, tk: 0.2 }); }), tips = (P, H, v) => { if (!few) root.KIN.tips(h, P, H, W.S, v); };
    if (air) { const HR = fingers(44 + d, 10, F.thick([[56 - d, 14, 5.8, 5], [80 - d, 22, 5.8, 5.2], [100 - d, 21, 5.8, 5.2], [124 - d, 13, 5.6, 5]], few), 'blunt', { palm: 5.4 }), HL = fingers(-42 + d, 9, F.thick([[52 - d, 14, 5.8, 5], [76 - d, 22, 5.8, 5.2], [98 - d, 23, 5.8, 5.2], [122 - d, 14, 5.6, 5]], few), 'blunt', { palm: 5.4 });
      const r = limb(h, [[26, -56], [42, -44], [44 + d * 0.4, -18], [44 + d, 8]], w, HR, W.S, 0.32, { lift: 2.2 }), l = limb(h, [[-25, -55], [-41, -44], [-43 + d * 0.4, -18], [-42 + d, 7]], w, HL, W.S, 0, { lift: 2.4 }); wedge(r, 37, -50, -50, 0.1); wedge(l, -36, -49, 52, 0); }
    else { const HR = fingers(37, -3, R, 'blunt', { palm: 5.6 }), HL = fingers(-35, -2, L, 'blunt', { palm: 5.6 }), r = limb(h, [[26, -56], [44, -44], [47, -25], [37.4, -5]], w, HR, W.S, 0.32, { lift: 2.2 }), l = limb(h, [[-25, -55], [-43, -43], [-45.4, -23], [-35.4, -4]], w, HL, W.S, 0, { lift: 2.4 }); wedge(r, 37, -50, -56, 0.1); wedge(l, -36, -49, 54, 0); } }
  if (o.puff > 0.02 && to('throat')) for (const i of [0, 1]) { const p = o.puff, k = i ? 1 : -1, x = k * lerp(38, 53, p), y = lerp(-62, -57, p), rx = lerp(9, 25, p), ry = lerp(8, 23, p), Q = put(h, ell(x, y, rx, ry, k * 14, 20), '#a99a94', i ? 0.25 : 0, 1.6 + p, { ...chalk, turn: 13, soft: 0.4 }); // two bags, one over each shoulder. He is said to quack
      h.on(Q, () => { h.flat(ell(x + rx * 0.3, y - ry * 0.34, rx * 0.98, ry, k * 14, 20), '#a99a94', { v: i ? 0.55 : 0.3, ...chalk }); }); }
  if (to('jaw')) F.jaw(h, s, M, { J: W.J, S: W.B, lip: null, deep: 9, few });
  if (!shut && to('inside')) F.inside(h, s, M, W.LIP, few);
  if (!shut && to('shade')) CAST.shade(h, s.hole, 4.6);
  if (to('head')) { const u = q => q.map(s.move), hd = put(h, s.head, W.S, 0.28, shut ? 3 : [0.1, 0, -72, 3, 0, -98]);
    h.on(hd, () => { h.flat(u([[-60, -50], [-60, -120], [-34, -116], [-36, -100], [-22, -96], [-16, -80], [-12, -50]]), W.S, { v: -0.2 }); h.flat(u([[33, -116], [39, -96], [60, -90], [60, -116]]), W.S, { v: 0.6 });
      // the mask: from the nose through the eye to the cheek, one piece on each side, and between them the tie, broad above and narrow at the lip
      h.flat(u([[-17.4, -99], [-13, -87], [-8.4, -76], [-5, -66], [-5, -52], [-48, -52], [-44, -88], [-38, -93], [-28, -98]]), W.D, { tk: 0.4 }); h.flat(u([[19, -100], [15, -88], [10, -77], [6.4, -66.6], [6.4, -52], [50, -52], [46, -89], [40, -94], [30, -99]]), W.D, { v: 0.12, tk: 0.4 });
      moustache(h, s, few, o.full); });
    if (!few) for (const [x, y, a] of [[-10.4, -75.6, -24], [12, -76.4, 24]]) h.flat(ell(x, s.up(y) - 1.4 * t, 1.7, 1.05, a, 8), '#80604c', { cut: 0, tk: 0 });
    if (shut) F.seam(h, M, few ? 4.4 : 2.6, 3.6, 2.2, few); else F.corners(h, s, W.M, 0.9); }
  const holes = to('eyes') ? CAST.eyes(h, o, s.eyes.map(e => (few ? F.few(e) : e)), { skin: W.S, iris: '#e3bd78', v: 0.42, pouch: 0, cut: few ? 4 : 2, under: (z, rx, ry) => { z.flat([[-rx * 1.2, ry * 0.16], [rx * 1.2, ry * 0.1], [rx * 1.2, ry * 1.3], [-rx * 1.2, ry * 1.3]], '#8a4a2c', { cut: 0, tk: 0 }); } }) : [];
  if (!shut && to('lip')) F.lip(h, s, W.LIP);
  return F.answer(s, holes);
};

/* he rests: chin down, all of him behind his face. The bars are raised eyebrows now */
const low = (h, o) => { const P = (l, col, v, lift, q) => put(h, l, col, v, lift, q);
  for (const i of [0, 1]) { const s = i ? 1 : -1, v = i ? 0.12 : -0.34, T = P(arm([[s * 20, -18], [s * 44, -38], [s * 63, -45]], [18, 19, 14]), W.S, v - 0.1, 1.8); h.on(T, () => h.flat(ell(s * 47, -39, 3.6, 14, s * 40, 10), W.M, { v: v - 0.05, tk: 0.3 })); const Q = P(arm([[s * 63.4, -44], [s * 68, -24], [s * 60, -5]], [14.6, 13, 8.6]), W.S, v + 0.1, 1.8); h.on(Q, () => { for (const [x, y] of [[67.4, -31], [66, -17]]) h.flat(ell(s * x, y, 3.2, 12, s * -88, 10), W.M, { v, tk: 0.3 }); }); foot(h, i, 0); }
  const b = P([[-34, 1], [-43, -12], [-40, -34], [-28, -52], [0, -60], [30, -53], [42, -35], [45, -12], [36, 1], [0, 3]], W.S, -0.4, 2.2); h.on(b, () => h.flat([[24, -90], [33, -50], [34, 20], [70, 20], [70, -90]], W.S, { v: 0 }));
  for (const [q, H, v] of [[[[29, -20], [47, -13], [36, 1]], [[172, 15, 5.6, 5, 0], [140, 21, 5.8, 5.2, 0], [108, 18, 5.8, 5.2, 0], [70, 13, 5.6, 5, 0]], 0.3], [[[-28, -20], [-46, -12], [-34, 2]], [[8, 15, 5.6, 5, 0], [40, 21, 5.8, 5.2, 0], [72, 19, 5.8, 5.2, 0], [110, 13, 5.6, 5, 0]], -0.05]]) limb(h, q, [12, 13, 10], fingers(q[2][0], q[2][1] + 1, H, 'blunt', { palm: 5.4 }), W.S, v, { lift: 2 });
  F.only(h.at(1, 43, 1, 2.5), draw, o, F.FACE); };

// a wart on the shin or the thigh, and where it is while he is carried: the ruler is straight then, and most of it is behind his arm. So many to so little paper, they move closer
const hangs = ([x, y]) => { const s = Math.sign(x), a = Math.abs(x); if (a > 53) { const v = clamp((y + 76) / 72), u = clamp((a - 65) / 7, -1, 1); return [s * (39.4 + 12 * v + u * 4.6), -13 + 23 * v - u * 2.4]; } if (a > 31 && y > -66) { const v = clamp((a - 31) / 22), u = clamp((y + 58 - (a < 46 ? (46 - a) * 1.4 : 0)) / 9, -1, 1); return [s * (37 + 9 * v - u * 3), -21 + 12 * v + u * 3.4]; } return null; };

// its warts, in the order in which they are earned: castwarts.js --seed 5, with its sizes and distances made smaller by a fifth: he is all elbows, and at the usual size there was room for 47
const WARTS = [
  [9.1, -91.5, 2, 23, 1], [46.2, -37.6, 3.5, 18, 2], [-40.6, -15.9, 1.5, 17, 2], [-23.1, -54.4, 2.2, 16, 2], [39.2, -8.9, 3.2, 21, 2], [-68.6, -51.6, 1.4, 34, 0], [65.1, -72.6, 2.5, 15, 0], [63.7, -14.5, 2.3, 23, 0], [-63.7, -25, 3, 9, 0], [23.1, -56.5, 1.3, 11, 2], [69.3, -46.7, 3.4, 18, 0], [-45.5, -39, 2.1, 10, 2],
  [-48.3, -64.9, 1.6, 11, 0], [-58.8, -5.4, 2.2, 10, 0], [44.8, -62.8, 1.5, 17, 0], [-65.1, -69.8, 1.4, 10, 0], [67.9, -29.9, 1.5, 23, 0], [-58.8, -11, 1.3, 11, 0], [49, -22.2, 1.4, 23, 2], [24.5, -53, 1.5, 11, 2], [70, -55.8, 1.4, 34, 0], [65.1, -55.1, 1.3, 35, 0], [-25.9, -50.2, 1.3, 16, 2], [33.6, -36.2, 2, 17, 0],
  [60.2, -9.6, 1.6, 23, 0], [-51.8, -51.6, 1.5, 10, 0], [68.6, -65.6, 1.3, 22, 0], [-62.3, -40.4, 1.4, 10, 0], [-46.2, -27.1, 1.5, 16, 2], [50.4, -51.6, 1.5, 17, 0], [-65.8, -34.8, 2, 34, 0], [68.6, -38.3, 1.3, 35, 0], [60.2, -64.2, 1.5, 22, 0], [62.3, -6.1, 1.4, 23, 0], [-60.2, -60, 1.5, 10, 0], [-36.4, -9.6, 1.6, 17, 2],
  [-50.4, -59.3, 1.4, 35, 0], [-39.2, -76.1, 1.2, 41, 1], [44.1, -29.2, 1.3, 17, 2], [-39.9, -57.9, 1.5, 10, 0], [28, -50.2, 1.3, 17, 2], [53.2, -70.5, 1.4, 17, 0], [41.3, -17.3, 1.5, 17, 2], [-65.1, -44.6, 1.2, 11, 0], [-40.6, -37.6, 1.4, 17, 2], [-43.4, -31.3, 2.2, 17, 2], [44.1, -13.1, 1.4, 22, 2], [49, -29.9, 2.3, 22, 2],
  [-62.3, -12.4, 1.5, 10, 0], [-44.1, -20.1, 2.1, 16, 2], [39.9, -42.5, 1.3, 16, 2], [28, -26.4, 1.3, 16, 0], [-44.1, -13.8, 1.5, 10, 2], [-60.9, -18, 1.4, 35, 0], [63.7, -27.8, 2.1, 22, 0], [39.2, -58.6, 1.5, 16, 0], [-40.6, -8.2, 1.4, 10, 2], [48.3, -43.9, 1.5, 23, 2], [46.2, -56.5, 1.3, 34, 0], [-61.6, -32.7, 1.3, 35, 0],
  [-37.8, -48.1, 1.3, 40, 2], [48.3, -67, 1.4, 16, 0], [31.5, -31.3, 1.3, 17, 0], [13.3, -92.9, 1.2, 22, 1], [63, -43.2, 1.2, 22, 0], [67.2, -22.2, 1.1, 35, 0], [-62.3, -71.9, 1.1, 10, 0], [-46.9, -57.2, 1.3, 34, 0]];

CAST.kind('wood', draw, {
  seed: 1417, big: 1, sac: 1, sings: { eyes: 'low' }, wide: 75, lid: 0.34, eyes: M.eyes, pupil: 'bar', mouth: { corners: [M.mouth.roof[0][0].slice(0, 2), M.mouth.roof[0][6].slice(0, 2)], root: [-1.6, -40] }, nose: [0.8, -74, 8], belly: [0.8, -38, 26, 17], hat: [1, -93, 0, 0.72], pad: 84, water: -80,
  ankles: [[-57, -6, 6], [59, -7, 6]], skin: W.S, marks: [W.M, W.D], hands: -4, farwide: 50, rests: { low }, down: hangs, warts: WARTS
});
F.smaller('wood', 0.62);
F.lids('wood', { half: 0.26, all: 0.18, lick: 0.18, open: 0.2 });
F.tongue('wood', draw, M, W.LIP, { look: [0.6, -1], rise: 9, flyk: 0.46, path: [[0, 0], [2.6, -14.7], [7.1, -31], [8.4, -44.2], [8.2, -59.2], [3.7, -74.5], [-2.6, -89.6], [-4.7, -102.2], [-1, -114.1], [7.8, -123.5], [20.5, -129.2], [37, -132.7]], width: [48, 27, 18.4, 14, 10.8, 10.4, 10.6, 11.4, 13, 15.6, 20.4, 25], home: { path: [[0, 0], [0.6, -7.4], [2, -11], [4.6, -14]], width: [50, 33, 29, 27], flyk: 0.27 } });
})(typeof self !== 'undefined' ? self : globalThis);
