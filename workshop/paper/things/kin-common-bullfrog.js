/* COMMON TOAD AND BULLFROG, the one of each who acts. Shut and at rest they are the approved common0 and bull0, cut for cut (kit/cut/common.js, bullfrog.js): that is why their parts have odd numbers, to('belly', 57).
   What is new is everything they do. The contract: cast.js. Each has two open mouths, as he has (cast.you.js):
     HEAVY   nothing comes out of it: croak, yawn, burp. From the corners straight down to a flat lip, one dark hole, the tongue flat in the dark (CAST lays it)
     FUNNEL  o.tongue is 0: something comes out of it or goes in. The lip of the approved picture, a blunt spout, and behind it the floor out of which the tongue grows
   Both have the same upper lip and the same two corners, or one head would not fit both                                                                                                                             */
(function (root) {
'use strict';
const KIT = root.KIT, K = root.PAPERKIT, { ell, curve, lerp, clamp, band } = K, { arm, fingers, sheet } = root.LIMBS, { put, limb, warts, mouth, nose, chin } = root.KIN, C = root.COLOURS, CAST = root.CAST, F = root.FAMILY, between = CAST.between;
const BOWL = '#5b2230', FLOOR = '#9a3148';
const round = p => p.map(q => [q[0], q[1]]);
// a number between numbers: list [[v, a, b ..], ..] from low to high
const step = (list, v) => { let i = 0; while (i < list.length - 2 && v > list[i + 1][0]) i++; const a = list[i], b = list[i + 1], t = clamp((v - a[0]) / (b[0] - a[0])); return a.slice(1).map((q, j) => lerp(q, b[j + 1], t)); };
const placed = (P, x, y, tilt = 0) => { const a = tilt * K.D, c = Math.cos(a), s = Math.sin(a); return P.map(p => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]); };

/* everything that depends on how it is, once, for all parts. M: its outlines (below). The head is [corner, three points of the cheek, domes, three points of the other cheek, corner, upper lip back] */
const shape = (o, M) => {
  const t = o.open, shut = t <= 0.02, cut = o.tongue === 0 ? M.funnel : M.heavy, up = y => y - M.up * t, rim = between(cut.rim, t), roof = between(M.roof, t), lip = curve(rim, false, 0.6), bar = curve(roof, false, 0.6), [sl, sr] = o.sink, [fl, fr] = o.full, R = M.right;
  const H = M.head.map((p, i) => [p[0], (i > 0 && i < R ? p[1] - M.up * t * (i < 3 || i > R - 3 ? 0.66 : i === 3 || i === R - 3 ? 0.86 : 1) : p[1]) + (M.domes[i] || 0) * (i < R / 2 ? sl : sr), ...(p[2] ? [1] : [])]);
  const n = M.puffed || 4, L4 = fl > 0.5 ? n : 4, R4 = fr > 0.5 ? n : 4, left = fl > 0.5 ? M.cheeks[0] : H.slice(shut ? 1 : 2, 4), right = fr > 0.5 ? M.cheeks[1] : H.slice(R - 3, shut ? R : R - 1), a = bar[0], z = bar[bar.length - 1];
  const head = shut ? [H[0], ...left, ...H.slice(L4, R + 1 - R4), ...right, ...H.slice(R)] : [[a[0], a[1], 1], ...left, ...H.slice(L4, R + 1 - R4), ...right, [z[0], z[1], 1], ...bar.slice(1, -1).reverse()];
  return { t, shut, heavy: cut === M.heavy, up, rim, roof, lip, bar, chin: between(cut.chin, t), head, hole: [...lip, ...bar.slice().reverse().map(p => [p[0], p[1] - 3])], eyes: M.eyes.map((e, i) => [e[0], up(e[1]) + o.sink[i] * 3]) };
};
const answer = (s, holes) => ({ rim: round(curve(s.rim, false, 2.4)), roof: round(curve(s.roof, false, 2.4)), eyes: s.eyes, holes });
// the open mouth. Heavy: one dark hole. Funnel: the throat, the wall of the cheeks a little less dark, and the floor, a low mound that runs along behind the lip
const inside = (h, s, M) => {
  if (s.heavy) { h.hole(s.hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, s.rim, M.lip, s.t); return; }
  const at = (P, y0) => P.map(([x, y]) => [x, lerp(y0, y, s.t)]);
  h.hole(s.hole, () => { h.flat(at(M.bowl, M.y0), BOWL, { cut: 0.3, tk: 0.3 }); h.piece(at(M.floor, M.y0 + 1.6), FLOOR, { v: 0, lift: 1.4 * s.t, edge: 0.5, ek: 0.1, tk: 0.3 }); }, { col: C.throat, deep: 0, raw: 1, cut: 0 });
  CAST.lip(h, s.rim, M.lip, s.t, 0, M.his);
};
// a cut in the cheek below each corner of the open mouth: its ends go down a touch, open or shut
const corners = (h, s, col, w) => { const a = s.bar[0], z = s.bar[s.bar.length - 1]; for (const [[x, y], d] of [[a, -1], [z, 1]]) h.slit([[x + d * 0.2, y], [x + d * 2, y + 2], [x + d * 2.8, y + 5.6]], w * s.t, { col, w: u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) }); };

/* ======================================================= THE COMMON TOAD =======================================================
   A boulder with small copper eyes at the corners of a flat head. He has no sac: he croaks with his mouth half open */
const T = { S: '#a8683e', B: '#d4ae7c', J: '#b58a58', L: '#e6cb9d', M: '#6d3d28', W: '#d9b98a', DEEP: '#6b3a22' };
const TOAD = {
  up: 9, right: 17, lip: T.L, his: { max: 3.3, ends: 1.5, by: 1 }, y0: -51, eyes: [[-32.6, -80], [33.6, -81]],
  head: [[-39.4, -52.4, 1], [-42, -49.6], [-46, -51.4], [-48.2, -61], [-46.6, -76], [-41.6, -92], [-33, -100], [-21, -99], [-10, -96], [6, -95.4], [18, -98], [29, -102], [39.6, -96], [45.6, -82], [48.6, -63], [47, -51.8], [43, -50], [40.4, -53, 1], [20, -52], [-3, -51.4], [-24, -52]],
  domes: { 5: 4, 6: 7, 7: 6, 8: 2, 10: 2.4, 11: 7, 12: 6, 13: 2 },
  cheeks: [[[-43.6, -47], [-54, -44], [-63.6, -49.6], [-66, -60.6], [-60, -69.4], [-51, -72]], [[52, -74], [62.6, -71], [68.4, -61], [65, -50], [55, -44.6], [45, -47.4]]],
  // [shut, wide open, a crack open]
  roof: [[[-39.4, -52.4, 1], [-36, -52.3], [-24, -52], [-3, -51.4], [20, -52], [34, -52.8], [40.4, -53, 1]],
    [[-42.8, -57, 1], [-40, -60.2], [-31, -62], [-2, -62.8], [30, -62.4], [41, -60.8], [43.8, -57.6, 1]],
    [[-41, -53.2, 1], [-38.4, -55.4], [-30, -56.9], [-2, -57.5], [29, -57.2], [39.6, -55.8], [42, -53.8, 1]]],
  heavy: {
    rim: [[[-39.4, -52.4, 1], [-36, -52.3], [-28, -52.1], [-19, -51.8], [-10, -51.6], [0, -51.4], [10, -51.6], [19, -52], [28, -52.4], [36, -52.9], [40.4, -53, 1]],
      [[-42.8, -57, 1], [-45.8, -47.4], [-46.2, -37], [-41.4, -28.2], [-29, -24.4], [-7, -25.2], [15, -25.8], [34, -25.4], [44.6, -33.8], [47.2, -46.8], [43.8, -57.6, 1]],
      [[-41, -53.2, 1], [-42.4, -48.4], [-40.4, -44], [-32.4, -41.9], [-19, -42.1], [-4, -42.8], [11, -43.2], [26.4, -42.7], [37.8, -44.2], [42.6, -48.8], [42, -53.8, 1]]],
    chin: [[[-41, -57, 1], [-44, -53], [-42.6, -48.4], [-33, -44.4], [-20, -42.8], [-3, -42.4], [12, -42.8], [26, -44.4], [38, -47.6], [45, -52.4], [42, -57, 1]],
      [[-43.4, -66, 1], [-49.8, -50.4], [-51.4, -34.6], [-45, -19], [-27, -13.4], [-5, -13], [17, -13.8], [38, -17.6], [49.2, -32], [51.8, -49.6], [45, -66, 1]],
      [[-42, -60, 1], [-46.6, -52], [-46.8, -42], [-38.6, -33.6], [-22, -30], [-3, -29.8], [13, -30.4], [30.4, -33], [43, -41], [48.2, -51], [43.4, -60, 1]]] },
  funnel: {
    rim: [null, [[-42.8, -57, 1], [-41.6, -48], [-35.4, -38], [-25.8, -28.8], [-15, -22], [-4, -19.4], [7, -20.4], [19.6, -26], [31.8, -36], [41.6, -47], [43.8, -57.6, 1]],
      [[-41, -53.2, 1], [-39.8, -49], [-35, -45.6], [-25.4, -43.8], [-15, -43], [-3, -42.7], [9, -43], [21, -43.8], [32, -45.4], [39.6, -49], [42, -53.8, 1]]],
    chin: [null, [[-43.4, -66, 1], [-47.4, -54], [-44.2, -41], [-33.4, -25.8], [-19.6, -14], [-4.6, -9.2], [10, -11.4], [25, -21.6], [40, -37.4], [49, -53], [45, -66, 1]],
      [[-42, -60, 1], [-46, -51], [-43.8, -42.4], [-34.6, -35], [-20.4, -31], [-3, -30], [11.4, -30.6], [26.6, -33.6], [40, -40.6], [47.4, -50.4], [43.4, -60, 1]]] },
  bowl: [[-60, -70], [-39, -63], [-36, -51], [-28, -40.6], [-15, -35], [0, -33.4], [15, -34.8], [28.6, -41], [37.6, -51], [40, -63], [60, -70], [60, 0], [-60, 0]],
  floor: [[-52, -43.4], [-34.6, -39.4], [-23, -33.8], [-12, -31], [-1.6, -30.2], [10.4, -30.8], [23.4, -34.4], [34.6, -40], [52, -44], [52, 0], [-52, 0]]
};
for (const k of ['rim', 'chin']) TOAD.funnel[k][0] = TOAD.heavy[k][0];

/* the eye, from the front: narrow and upright, because it looks sideways. Lid and pupil hang towards the nose, and beside it is a wedge of bare pale skin: cross, but only mildly. At 0.34 it is the approved one.
   down: how much lower the lid is than there; slant: how much it falls towards the nose (approved: 1). n: 1 if the nose is to the right of the eye */
const COPPER = [[-0.08, 4.8, 0.55], [0.2, 1.9, 0.85], [0.34, 0, 1], [0.5, -1.3, 0.7], [0.72, -2.8, 0.3], [0.95, -4.2, -0.1]];
function copper(h, [x, y], n, lid, [gx, gy], bare, v = 0.45, t = 0) {
  const e = h.at(x, y), m = q => q.map(([a, b, c]) => (c ? [a * n, b, 1] : [a * n, b])), FOLD = K.mix(T.S, '#12202a', 0.42);
  if (lid < -1.5) { e.piece(ell(0, 0.2, 8.8, 7, 0, 14), T.S, { v, lift: 0.8, edge: 0.5, tk: 0.3 }); e.slit(m([[-8.6, -2.6], [-3, -0.6], [3, 1.6], [8.6, 4.4]]), 2.8); e.slit(m([[-7, -6], [-1, -4.4], [4, -2.4], [7.6, 0]]), 1.4, { col: FOLD }); e.slit(m([[-5.4, 3], [0, 4.6], [4.6, 6.4]]), 1.2, { col: FOLD }); return null; }
  if (lid < -0.5) { e.piece(ell(0, 0.6, 8.4, 8.4 * 0.8, 0, 14), T.S, { v, lift: 0.8, edge: 0.5, tk: 0.3 }); e.slit([[-8.4 * 0.96, 1.6], [-8.4 * 0.3, 4.6], [8.4 * 0.4, 4.6], [8.4, 1.2]], 2.1); return null; }
  const [d0, s0] = step(COPPER, lid), wide = lid > 0.8, s = s0 * (1 - 0.62 * t), d = d0 + (wide ? 0 : 0.9 * t), r = d < 0 ? d * 0.6 : 0; // t: over an open mouth the lids lie nearly level, for cross lids over it shout
  e.piece(m([[-6, -2], [-5.4, 5], [-1, 10.4], [5, 9], [9, 2.4], [8.2, -2.4], [2, -5]]), T.W, { v: 0.1, lift: 0.7, edge: 0.4, tk: 0.2 });
  const hole = wide ? m([[-6.3, -4.4], [-4.8, -8.8], [0, -10.8], [5, -9.2], [6.7, -4.6], [6, 2.8], [1.8, 8], [-2.8, 7.6], [-5.8, 2.2]]) : m([[-5.8, -5 - 2 * s + d, 1], [6, -5 + 2.4 * s + d, 1], [5.6, 3.4], [1.6, 8], [-2.8, 7.4], [-5.6, 2]]);
  e.hole(hole, q => { q.flat(ell(0, wide ? -1 : 0, 9, wide ? 13 : 11), C.copper, { v: 0.2, cut: 0, tk: 0 }); q.flat(ell(0, 9, 8, 4.6), '#8e3f1c', { cut: 0, tk: 0 }); if (!bare) q.flat(ell(0.5 + 0.2 * n + gx * 2.6, 0.8 + gy * 1.8 + (d < 0 ? d * 0.4 : d * 0.3), wide ? 3.7 : 5.1, wide ? 2.7 : 2.7, 17 * s * n, 12), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 1, cut: 0 });
  if (wide) e.slit(m([[-7.4, -4], [-5, -9.6], [0, -11.6], [5.4, -9.8], [7.8, -4.2]]), 1.9);
  else { e.piece(m([[-7.4, -5.6 - 2 * s + d], [-5.8, -10.4 + r], [0, -11.4 + r], [6, -8.4 + r], [8.6, -3.4 + 2 * s + d], [5.8, -4.6 + 2.4 * s + d], [-5.6, -4.8 - 2 * s + d]]), T.S, { v, lift: 0.9, edge: 0.5, tk: 0.3 });
    e.slit(m([[-7.6, -6 - 2 * s + d], [0, -5.2 + 0.2 * s + d], [8.2, -4.2 + 2.4 * s + d]]), 1.9); }
  return placed(curve(hole, true, 1.4), x, y);
}

const toad = (h, o, to) => {
  const s = shape(o, TOAD), { t, shut, up } = s, { S, B, L, M, J } = T, chalk = { tex: 'chalk' }, give = t * 14 + o.breath * 2.6 + o.puff * 2; // give: how far the fold of his throat goes down before the jaw
  if (o.legs && to('legs')) { const d = o.legs === 1 ? -1 : 1; for (const [x, k, v, toes] of [[-82, -1, -0.3, [[122, 15, 7.6, 5.6], [100, 23, 7.8, 5.8], [78, 19, 7.4, 5.4]]], [84, 1, 0.12, [[104, 18, 7.4, 5.4], [82, 24, 7.8, 5.8], [60, 15, 7.6, 5.6]]]]) put(h, sheet(arm([[x, 8], [x + k * 8 + d * 2.4, 24], [x + k * 3 + d * 5.4, 42], [x + k * 2 + d * 7, 51]], [25, 18, 9.6, 11.6]), fingers(x + k * 2 + d * 7, 52, toes.map(([a, ...r]) => [a - d * 9, ...r]), 'blunt', { palm: 5.8 })), M, v, 1.8); }
  if (!o.legs) { if (to('toeL', 0)) put(h, sheet([[-66, -16], [-88, -14], [-88, 0], [-66, 2]], fingers(-86, -7, [[208, 19, 7.6, 5.6, 8], [185, 27, 7.6, 5.6, 4], [160, 25, 7.6, 5.6, 0], [136, 16, 7.6, 5.4, -4]], 'blunt', { palm: 7.6, web: 0.5 })), M, -0.1, 1);
    if (to('toeR', 8)) put(h, sheet([[70, -18], [90, -19], [92, -6], [72, -2]], fingers(89, -12, [[-24, 21, 7.6, 5.6, -6], [2, 25, 7.6, 5.6, 6], [27, 19, 7.6, 5.4, 6]], 'blunt', { palm: 7.6, web: 0.5 })), M, 0.2, 1); }
  const WARTS = [[-80, -50, 3.8, -0.5], [-66, -65, 2.8, -0.5], [-90, -34, 2.6, -0.5], [-73, -59, 1.6, -0.5], [-57, -72, 1.9, -0.45], [-88, -23, 1.7, -0.5], [66, -66, 4, 0.15], [79, -52, 2.9, 0.2], [55, -74, 2.2, 0.15], [87, -36, 2.4, 0.3], [73, -58, 1.5, 0.15], [90, -24, 1.6, 0.3]];
  if (to('back', 15)) { // in the air it is another boulder: the thighs are let down on both sides of it, and it is narrower
    const b = put(h, o.legs ? [[-56, 16], [-68, 25], [-84, 31], [-95, 20], [-94, 0], [-88, -16], [-93, -40], [-81, -62], [-56, -78], [-22, -85], [12, -86], [46, -80], [73, -66], [91, -44], [90, -18], [95, -2], [97, 17], [87, 29], [70, 24], [57, 15], [0, 22]] : [[-84, 1], [-97, -16], [-96, -40], [-82, -62], [-56, -78], [-22, -85], [12, -86], [46, -80], [74, -66], [93, -44], [98, -19], [88, 1], [30, 4], [-30, 4]], S, -0.55, 2.4);
    h.on(b, () => { h.flat([[34, -100], [62, -76], [74, -50], [76, -20], [70, o.legs ? 44 : 10], [120, o.legs ? 44 : 10], [120, -100]], S, { v: 0.12 }); h.flat([[64, -90], [82, -64], [92, -38], [94, -20], [120, -20], [120, -100]], S, { v: 0.4 }); });
    warts(h, S, o.legs ? WARTS.filter((_, i) => i !== 2 && i !== 5 && i !== 11) : WARTS); }
  const d = o.legs === 1 ? -4 : 4;
  // his left arm stands beside the belly and goes in behind it. The hand is planted flat and turned out, as one leans on a table to get up. He does not get up
  if (to('arms', 45)) { if (o.legs) limb(h, [[46, -48], [69, -42], [76 + d * 0.3, -20], [73 + d * 0.8, -2], [71 + d, 8]], [20, 24, 20, 14, 11.6], fingers(71 + d, 9, [[56 - d, 16, 8.6, 6.6], [80 - d, 23, 9, 7], [104 - d, 22, 9, 6.8], [130 - d, 15, 8.6, 6.4]], 'blunt', { palm: 7 }), S, 0.32, { lift: 2.4 });
    else limb(h, [[46, -48], [71, -43], [79, -25], [71, -9], [61, -1]], [20, 24, 22, 17, 14.6], fingers(59, 0, [[150, 19, 9, 7, -14], [108, 21, 9, 7.2, -6], [68, 22, 9, 7.2, 4], [26, 21, 9, 7, 14]], 'blunt', { palm: 8.6, own: 4 }), S, 0.32, { lift: 2.4 }); warts(h, S, [[75, -44, 2, 0.35], o.legs ? [80, -27, 1.6, 0.35] : [83, -30, 1.6, 0.35]]); }
  // the belly hangs between the arms like a sack, the throat is one fold on it
  if (to('belly', 57)) { const f = put(h, o.legs ? [[-41, -52], [-51, -34], [-56, -8], [-51, 15], [-33, 32], [-4, 37], [27, 34], [49, 18], [58, -8], [53, -38], [42, -54]] : [[-41, -52], [-49, -36], [-50, -18], [-36, -2], [-6, 5], [26, 4.6], [46, -3], [54, -20], [50, -42], [42, -54]], B, -0.05, 2.2, chalk);
    h.on(f, () => h.flat(o.legs ? [[-70, -60], [-40, -46], [-41, -10], [-26, 13], [2, 21], [36, 13], [76, -10], [76, 46], [-70, 46]] : [[-70, -60], [-40, -44], [-34, -22], [-14, -8], [20, -4], [60, -12], [60, 12], [-70, 12]], B, { v: -0.42, tex: 'chalk' }));
    const w = p => p.map(([x, y]) => [x * (1 + 0.012 * give / 3), y > -50 ? y + give * clamp((y + 50) / 14) : y]), g = put(h, w([[-43, -56], [-47, -42], [-34, -31], [-8, -26], [20, -27], [42, -35], [49, -46], [43, -57]]), B, 0.18, 1.8, chalk); h.on(g, () => h.flat(w([[-60, -60], [-40, -48], [-24, -38], [6, -34], [40, -40], [60, -46], [60, -10], [-60, -10]]), B, { v: -0.22, tex: 'chalk' })); }
  // the right one lies in front, turned in, as a man lays his hand on a table
  if (to('arms', 65)) { if (o.legs) limb(h, [[-49, -46], [-71, -41], [-78 + d * 0.3, -20], [-75 + d * 0.8, -4], [-73 + d, 7]], [19, 23, 20, 14, 11.6], fingers(-73 + d, 8, [[52 - d, 16, 8.6, 6.6], [77 - d, 23, 9, 7], [101 - d, 24, 9, 6.8], [126 - d, 16, 8.6, 6.6]], 'blunt', { palm: 7 }), S, 0.02, { lift: 2.8 });
    else limb(h, [[-49, -46], [-73, -42], [-80, -26], [-70, -10], [-54, -3]], [19, 23, 22, 17.6, 14], fingers(-51, -2, [[-14, 22, 8.8, 7, 10], [12, 31, 9.2, 7.2, 8], [38, 27, 9.2, 7.2, 6], [72, 19, 9, 7]], 'blunt', { palm: 8 }), S, 0.02, { lift: 2.8 }); warts(h, S, [[-68, -45, 1.9, 0], [-76, -33, 1.5, -0.1]]); }
  if (to('jaw', 78)) { if (shut) chin(h, [[-42, -52], [-26, -51.8], [-2, -51], [22, -51.8], [43, -52.6]], 8.6, J, L, { low: 0.48, full: 0.66 }); else {
    const P = put(h, [...s.chin, [38, -74], [-36, -74]], J, 0.02, [1.4, 0, -60, 2.2 + 2.2 * t, 0, -24], chalk), b = s.chin;
    h.on(P, () => { h.flat([[-80, -80], [b[1][0] + 3.4, b[1][1]], [b[2][0] + 4.4, b[2][1]], [b[3][0] + 5, b[3][1] - 4.4], [b[4][0] + 6, b[4][1] - 5], [b[5][0] + 8, b[5][1] - 3], [b[6][0] + 8, b[6][1] + 1], [30, 20], [-80, 20]], J, { v: -0.38, tex: 'chalk' });
      const q = 0.34 + 0.2 * t; h.flat([[-90, -90], [-30, -90], [lerp(-44, -48, t), lerp(-52, -46, t)], [b[2][0] - 8, lerp(b[1][1], b[2][1], q)]], S, { v: -0.42 }); h.flat([[90, -90], [30, -90], [lerp(45, 49, t), lerp(-52, -46, t)], [b[8][0] + 10, lerp(b[9][1], b[8][1], q)]], S, { v: 0.1 }); }); } } // up at the corners it is the skin of the cheeks, stretched
  if (!shut && to('inside')) inside(h, s, TOAD);
  if (!shut && to('shade')) CAST.shade(h, s.hole, 5);
  if (to('head', 84)) { const hd = put(h, s.head, S, 0.28, shut ? 3 : [0.1, 0, -60, 3, 0, -92]);
    h.on(hd, () => { h.flat([[-70, -46], [-70, -114], [-36, -112], [-43, -92], [-41, -76], [-31, -66], [-12, -60], [-4, -44]].map(p => [p[0], up(p[1])]), S, { v: -0.28 }); h.flat([[30, -112], [40, -90], [44, -70], [60, -70], [60, -112]].map(p => [p[0], up(p[1])]), S, { v: 0.6 }); });
    if (o.full[0] > 0.5) h.on(hd, () => h.flat([[-90, -80], [-62, -66], [-60, -56], [-53, -50.6], [-44, -50], [-44, -30], [-90, -30]], S, { v: -0.55, seed: 77 })); if (o.full[1] > 0.5) h.on(hd, () => h.flat([[44, -50], [54, -50.6], [62, -56], [72, -64], [80, -30], [44, -30]], S, { v: 0.02, seed: 78 }));
    nose(h, [-8.4, up(-71), 1], [9.6, up(-71.6), -1]); if (shut) mouth(h, [[-43.6, -50.8], [-39.4, -53.2], [-24, -52.4], [-2, -51.2], [22, -52.2], [40.4, -53.8], [44.8, -51.2]], 2.7); else corners(h, s, T.DEEP, 1); }
  const holes = to('eyes') ? [0, 1].map(i => (o.eye === undefined || o.eye === i ? copper(h, s.eyes[i], i ? -1 : 1, o.lid[i], o.look[i], !o.pupil, i ? 0.6 : 0.45, t) : null)) : [];
  if (!shut && to('lip')) CAST.lip(h, s.rim, L, t, 1, s.heavy ? {} : TOAD.his);
  return answer(s, holes);
};

/* ======================================================= THE BULLFROG =======================================================
   A wrestler: a very flat, very wide green face with a mouth from edge to edge, a drum behind each eye, a yellow bib, a cream sack, two barred hams. The widest mouth of all: 0.95 of his head, it ends outside his eyes.
   The bib is his lower jaw. Under it lies the sac, of the same yellow: it is blown up over his arms until it is wider than his head */
const P = { G: '#5f7d3a', L: '#90a951', S: '#7d6646', M: '#3f3020', B: '#cbbd97', W: '#e8dcb2', Y: '#cfa541', H: '#a5834f', R: '#c7a468', E: '#c3cc6c', FOLD: '#8f6d2b' };
const BULL = {
  up: 9, right: 20, lip: P.E, his: { max: 3.7, ends: 1.5, by: 1 }, y0: -72, eyes: [[-23.65, -104.22], [25.41, -105.4]],
  head: [[-41.6, -74.2, 1], [-44, -71], [-47.8, -72.8], [-49, -80], [-46.4, -86.4], [-39, -94], [-31, -101], [-29.6, -110], [-20, -115], [-11, -109], [0, -106.4], [12, -109.4], [21, -116], [31, -112], [34.6, -102.6], [43, -94], [49.8, -87], [52.4, -80.4], [51.6, -73.2], [48, -71.4], [45, -74.8, 1], [40, -74.8], [24, -72.4], [0, -70.8], [-23, -72.2], [-37, -73.8]],
  domes: { 6: 2, 7: 8, 8: 9, 9: 4, 10: 1, 11: 5, 12: 9, 13: 9, 14: 4 },
  puffed: 5, cheeks: [[[-45, -67.6], [-53, -61.6], [-62.6, -63.4], [-67.6, -72], [-64.6, -82], [-54, -89]], [[58, -89.6], [68.4, -83], [71.6, -73], [66.6, -64], [57, -62], [48.6, -68]]],
  roof: [[[-41.6, -74.2, 1], [-37, -73.8], [-23, -72.2], [0, -70.8], [24, -72.4], [40, -74.8], [45, -74.8, 1]],
    [[-46.6, -79, 1], [-43.6, -82.4], [-34, -84.4], [1, -85.4], [37, -85], [47.2, -83.2], [50.4, -79.6, 1]],
    [[-44.4, -75.4, 1], [-41.6, -77.4], [-32, -78.9], [1, -79.6], [35, -79.3], [44.8, -78], [48, -76, 1]]],
  heavy: {
    rim: [[[-41.6, -74.2, 1], [-38, -73.9], [-30, -73], [-20, -72], [-10, -71.3], [0, -70.9], [11, -71.4], [21, -72.2], [31, -73.5], [40, -74.8], [45, -74.8, 1]],
      [[-46.6, -79, 1], [-49.8, -68.6], [-50.2, -56.8], [-45, -46.8], [-31, -42.8], [-7, -43.7], [17, -44.4], [39, -43.9], [50.8, -53.2], [53.8, -67.8], [50.4, -79.6, 1]],
      [[-44.4, -75.4, 1], [-46, -70], [-43.6, -65.4], [-34.6, -63.5], [-20, -63.8], [-3, -64.5], [14, -64.9], [31, -64.4], [43, -66], [48.4, -70.6], [48, -76, 1]]],
    chin: [[[-43.4, -80, 1], [-46, -71], [-44.6, -60], [-36, -50], [-20, -42.6], [0, -40.6], [17, -41.6], [33, -46.4], [45, -57.4], [48.8, -70], [46.6, -80, 1]],
      [[-46, -88, 1], [-53.6, -71], [-55.4, -54.6], [-49, -37.4], [-29, -30.8], [-5, -30.4], [19, -31.2], [43, -35.4], [56, -51], [57.8, -70], [50, -88, 1]],
      [[-44.4, -84, 1], [-50, -72.6], [-50, -61], [-41.6, -50], [-25, -44], [-2, -42.6], [17, -43.2], [37, -47.6], [50.8, -59], [54, -71.6], [48, -84, 1]]] },
  funnel: {
    rim: [null, [[-46.6, -79, 1], [-45.2, -69], [-38.8, -58], [-28.2, -47.8], [-16, -40.6], [-3.6, -37.8], [8.6, -39], [22.6, -45.2], [36.4, -56.4], [47.8, -68.4], [50.4, -79.6, 1]],
      [[-44.4, -75.4, 1], [-43, -70.8], [-38, -67], [-27.6, -65.2], [-16, -64.4], [-2.6, -64.1], [11, -64.4], [24.4, -65.2], [37, -67], [45.6, -71], [48, -76, 1]]],
    chin: [null, [[-46, -88, 1], [-51.4, -74.6], [-48.2, -61], [-36.8, -44], [-21.6, -31], [-4.4, -25.6], [12, -28], [29, -39], [46, -57], [55.4, -73], [50, -88, 1]],
      [[-44.4, -84, 1], [-49.8, -72.6], [-47.2, -61.6], [-37.6, -52], [-22, -45], [-2, -42.8], [15, -43.6], [33, -48.6], [47.6, -59.4], [53.6, -71.4], [48, -84, 1]]] },
  bowl: [[-66, -94], [-42, -86], [-39, -72], [-30, -61], [-16, -55], [1, -53.2], [17, -54.6], [32.6, -61.4], [43, -72], [46, -86], [66, -94], [66, 0], [-66, 0]],
  floor: [[-58, -64], [-38, -59.4], [-25, -53.4], [-13, -50.4], [-1, -49.6], [12, -50.2], [26.6, -54], [39.6, -60], [58, -64.4], [58, 0], [-58, 0]]
};
for (const k of ['rim', 'chin']) BULL.funnel[k][0] = BULL.heavy[k][0];

// round blotches with a pale edge, as on the arms of an old male
const blotch = (h, list, v = 0) => { for (const [x, y, rx, ry, rot] of list) { h.dab(x, y, rx + 1.3, ry + 1.2, rot || 0, P.R, { v: v + 0.1, tk: 0.1 }); h.dab(x, y, rx, ry, rot || 0, P.M, { v, tk: 0.2 }); } };
// the drum behind the eye: a ring, a button, and one fold curling over it. It belongs to the cheek
const drum = (h, x, y, n, k, v) => { const e = h.at(x, y, k, 26 * n); put(e, ell(0, 0, 6, 8.4, 0, 16), P.S, v, 1.2, { cut: 0 }); e.flat(ell(0, 0.4, 4.4, 6.4, 0, 14), '#6b5a3c', { v, cut: 0, tk: 0.2 }); e.flat(ell(0, 0.4, 2.1, 3, 0, 10), P.G, { v: v + 0.2, cut: 0, tk: 0.1 }); e.slit([[2 * n, -10], [5.8 * n, -7.6], [7.2 * n, -2.6]], 1.5); };
/* the eye: an upright ball at the outer edge of its hill, laid on it and not cut into it. Pale crescent towards the nose, gold, and at rest the pupil far outside, so that he looks past you on both sides at once.
   At 0.34 it is the approved one. down: how much lower the lid is than there. The places in the table are those of the pupils at rest, not the middles of the balls (BALL), for the game counts from there */
const BALL = [[-21.4, -103.4], [23.4, -104.6]], HOOD = [[-0.08, 6.4], [0.2, 2.6], [0.34, 0], [0.5, -1.2], [0.72, -2.6], [0.95, -4]];
function ball(h, i, dy, lid, look, o, v) {
  const n = i ? -1 : 1, x = BALL[i][0], y = BALL[i][1] + dy, e = h.at(x, y, 1, 6 * n), FOLD = K.mix(P.G, '#12202a', 0.42), m = q => q.map(([a, b]) => [a * n, b]);
  if (lid < -1.5) { e.piece(ell(0, 0.4, 8.8, 9, 0, 16), P.G, { v, lift: 1.2, edge: 0.5, tk: 0.3 }); e.slit(m([[-8.6, -3], [-3, -0.8], [3, 1.8], [8.6, 5]]), 2.8); e.slit(m([[-7.4, -7], [-1, -5], [4, -2.8], [8, -0.2]]), 1.4, { col: FOLD }); e.slit(m([[-6, 3], [0, 5.2], [4.8, 7.4]]), 1.2, { col: FOLD }); return null; }
  if (lid < -0.5) { if (o.eye === undefined && o.sink[i] < 0.5) e.piece([[-9, -4.6], [-7.6, -10.4], [0, -13.4], [7.6, -10.4], [9, -4.6], [4, 0], [-4, 0]], P.G, { v, lift: 0.9, edge: 0.5, tk: 0.3 }); // the hood stays where it was, for the shut eyes are a patch over him at rest, and a patch cannot take paper away
    e.piece(ell(0, 0, 7.6 * 1.12, 9.6 * 1.04, 0, 16), P.G, { v, lift: 1.2, edge: 0.5, tk: 0.3 }); e.slit([[-7.6 * 1.06, 9.6 * 0.1], [-7.6 * 0.3, 9.6 * 0.42], [7.6 * 0.4, 9.6 * 0.42], [7.6 * 1.06, 9.6 * 0.06]], 2.1); return null; }
  const d = step(HOOD, lid)[0], wide = lid > 0.8, r = d < 0 ? d * 0.5 : 0, egg = ell(0, 0, 7.4, 9.6, 0, 18), q = e.piece(egg, '#ece091', { v: 0.05, lift: 1.4, edge: 0.4, cut: 0, tk: 0.2 });
  e.on(q, () => { e.flat(ell(-2 * n, -0.6, 6.6, 9.6, 0, 18), '#b58a30', { cut: 0, tk: 0 }); if (!wide) e.flat([[-12, -12], [12, -12], [12, -3.4 + d], [0, -1.4 + d], [-12, -3.4 + d]], '#7c5a20', { cut: 0, tk: 0 }); e.flat([[n * 3.4, 12], [n * 5.4, 4], [n * 4.4, -3], [n * 12, -6], [n * 12, 12]], '#ece091', { cut: 0, tk: 0 });
    if (o.pupil) { const g = o.gaze ? look[0] * 2.6 : -2.2 * n; e.flat(ell(g, -0.2 + look[1] * 1.6 + (wide ? 0 : Math.max(0, d) * 0.5), wide ? 3.6 : 4.7, wide ? 3.3 : 4.2, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); } });
  if (wide) { e.piece([[-8.6, -5], [-8, -9.6], [-4.6, -12.6], [0, -13.8], [4.6, -12.6], [8, -9.6], [8.6, -5], [5.6, -8.2], [0, -10.2], [-5.6, -8.2]], P.G, { v, lift: 0.9, edge: 0.5, tk: 0.3 }); e.slit([[-8.6, -4.4], [-5.6, -8.4], [0, -10.4], [5.6, -8.4], [8.6, -4.4]], 1.9); }
  else { e.piece([[-9, -4.6 + d], [-7.6, -10.4 + r], [0, -13.4 + r], [7.6, -10.4 + r], [9, -4.6 + d], [4, -6.6 + d], [-4, -6.6 + d]], P.G, { v, lift: 0.9, edge: 0.5, tk: 0.3 }); e.slit([[-9.4, -4.2 + d], [-3, -6.4 + d], [3, -6.4 + d], [9.4, -4.2 + d]], 2); }
  const lidAt = a => (wide ? -99 : Math.abs(a) > 4 ? lerp(-6.4, -4.4, (Math.abs(a) - 4) / 4) + d : -6.4 + d); // what the lid leaves of the ball
  return placed(egg.map(([a, b]) => [a, Math.max(b, lidAt(a))]), x, y, 6 * n);
}
const HAMS = [[[-68, 3], [-84, 4], [-100, -7], [-104, -28], [-97, -48], [-81, -61], [-68, -56], [-66, -30]], [[74, 3], [88, 4], [104, -7], [110, -28], [102, -50], [85, -62], [73, -57], [72, -30]]];
const BARS = [[[[-120, -42], [-98, -44], [-84, -52], [-76, -64], [-66, -60], [-72, -48], [-84, -38], [-104, -32], [-120, -30]], [[-120, -22], [-100, -22], [-86, -28], [-78, -36], [-68, -34], [-74, -22], [-88, -14], [-104, -10], [-120, -10]], [[-104, 1], [-88, -5], [-76, -13], [-66, -13], [-70, -4], [-84, 2], [-96, 10]], [[-70, -50], [-62, -48], [-62, -40], [-68, -41]]],
  [[[126, -44], [104, -46], [92, -54], [84, -68], [72, -66], [76, -52], [90, -42], [108, -36], [126, -32]], [[126, -20], [106, -24], [92, -32], [80, -34], [74, -26], [84, -20], [96, -13], [126, -8]], [[112, 4], [96, -3], [82, -10], [72, -10], [76, -2], [90, 4], [104, 12]]]];
// where a place on a folded ham has gone when he hangs. It has turned about the hip, so its bars run more upright
const within = ([x, y], Q) => Q.reduce((n, a, i) => { const b = Q[(i + 1) % Q.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) ? !n : n; }, false);
const DOWN = ([x, y]) => { const n = x < 0 ? -1 : 1, a = 9 * n * K.D, u = (x - n * 72) * 0.9, w = y + 30; return [n * 70 + u * Math.cos(a) - w * Math.sin(a) * 0.6, -4 + u * Math.sin(a) + w * 1.04]; };

// the sac: over the arms, under the jaw, at the last wider than his head. One plane turned from the Moon, a narrow one towards her
const sac = (h, p) => { const X = 1.5, Y = lerp(-52, -41, p), a = lerp(42, 61, p), b = lerp(14, 35, p), at = q => q.map(([u, v]) => [X + u * a, Y + v * b]);
  const G = put(h, at([[-0.94, -0.36], [-1, 0.06], [-0.9, 0.5], [-0.62, 0.84], [-0.2, 1], [0.24, 0.98], [0.66, 0.8], [0.93, 0.44], [1, -0.02], [0.9, -0.42], [0.5, -0.8], [-0.52, -0.78]]), P.Y, 0.12, 2 + 1.4 * p, { tex: 'chalk', edge: 0.5, turn: 13, soft: 0.4 });
  h.on(G, () => { h.flat(at([[-1.3, -1], [-0.8, -0.5], [-0.76, 0.02], [-0.52, 0.42], [-0.1, 0.66], [0.4, 0.64], [0.9, 0.4], [1.3, 0.8], [0.6, 1.4], [-1.3, 1.4]]), P.Y, { v: -0.3, tex: 'chalk' }); h.flat(at([[0.5, -1.1], [0.72, -0.6], [0.84, -0.1], [0.8, 0.24], [1.3, 0.1], [1.3, -1.1]]), P.Y, { v: 0.42, tex: 'chalk' }); }); };
const bull = (h, o, to) => {
  const s = shape(o, BULL), { t, shut, up } = s, air = o.legs, d = air === 1 ? -4 : 4, chalk = { tex: 'chalk' };
  if (air && to('legs')) { const e = air === 1 ? -1 : 1; for (const [x, k, v, toes] of [[-82, -1, -0.05, [[126, 15, 7.6, 5], [106, 26, 7.6, 5], [86, 27, 7.6, 5], [66, 17, 7.6, 5]]], [86, 1, 0.34, [[116, 17, 7.6, 5], [96, 27, 7.6, 5], [76, 26, 7.6, 5], [56, 15, 7.6, 5]]]]) put(h, sheet(arm([[x, 12], [x + k * 7 + e * 2.6, 28], [x + k * 2 + e * 5.6, 45], [x + k + e * 7, 53]], [26, 19, 10, 12]), fingers(x + k + e * 7, 54, toes.map(([a, ...r]) => [a - e * 9, ...r]), 'blunt', { palm: 6, web: 0.8 })), P.M, v, 1.8); }
  if (!air) { if (to('toeL', 0)) put(h, sheet([[-60, -10], [-84, -8], [-84, 4], [-60, 4]], fingers(-83, 0, [[188, 15, 7.6, 5.4, 6], [160, 16, 7.6, 5.4]], 'blunt', { palm: 7, web: 0.8 })), P.M, 0.12, 1.4);
    if (to('toeR', 6)) put(h, sheet([[66, -14], [98, -15], [98, 1], [66, 2]], fingers(98, -7, [[-28, 21, 7.6, 5, -8], [-4, 31, 7.6, 5, -4], [18, 30, 7.6, 5, -0], [42, 21, 7.6, 5, 4]], 'blunt', { palm: 8, web: 0.86 })), P.M, 0.38, 1.4); }
  if (to('back', 14)) {
    const b = put(h, air ? [[-50, 14], [-64, 2], [-73, -22], [-70, -50], [-56, -74], [-36, -90], [0, -96], [36, -92], [58, -76], [74, -50], [77, -22], [67, 2], [54, 15], [0, 20]] : [[-60, 0], [-74, -22], [-70, -50], [-56, -74], [-36, -90], [0, -96], [36, -92], [58, -76], [74, -50], [78, -22], [64, 0]], P.S, -0.55, 2.4); h.on(b, () => h.flat([[30, -110], [50, -76], [60, -40], [56, air ? 40 : 10], [100, air ? 40 : 10], [100, -110]], P.S, { v: 0.1 }));
    // the hams. The bars go round them; no two bars are the same
    for (const i of [0, 1]) { const g = air ? q => q.map(DOWN) : q => q, H = put(h, g(HAMS[i]), P.H, i ? 0.12 : -0.4, 2.6); h.on(H, () => { for (const q of BARS[i]) h.flat(g(q), P.M, { v: i ? 0.12 : -0.15 }); }); }
    // his left arm goes in behind the sack, and the hand comes out under it: four long fingers that point at whoever stands before him. It belongs to the back, for nothing that is laid on the sack may lie under it
    if (!air) { const a = limb(h, [[42, -54], [64, -49], [73, -30], [64, -11], [50, -3]], [20, 24, 22, 18, 15], fingers(46, -1, [[158, 26, 8.6, 5.8, -12], [126, 27, 8.8, 6, -6], [94, 23, 8.8, 6, 0], [54, 20, 8.6, 5.8, 8]], 'blunt', { palm: 8.4, own: 4 }), P.H, 0.26, { lift: 2.6 }); h.on(a, () => blotch(h, [[63, -52, 4.6, 3.8, -20], [71, -41, 5.2, 4.2, -50], [70, -27, 4, 3.3, -60], [75.6, -19, 2.2, 1.9], [57, -44, 2, 1.7]], 0.12)); } }
  if (to('belly', 64)) { const w = q => q.map(([x, y]) => [x * (1 + 0.035 * o.breath), y + (y < -30 ? 0 : 1.6 * o.breath)]);
    const f = put(h, air ? [[-39, -60], [-50, -38], [-56, -10], [-51, 15], [-34, 32], [-4, 38], [28, 35], [50, 19], [59, -6], [53, -38], [41, -60]] : w([[-39, -60], [-47, -40], [-49, -20], [-36, -3], [-10, 4.4], [24, 4.8], [44, -1], [55, -17], [51, -42], [41, -60]]), P.B, 0, 2.4, chalk);
    h.on(f, () => { h.flat(air ? [[-70, -80], [-35, -56], [-36, -20], [-28, 8], [-6, 24], [24, 26], [30, 50], [-70, 50]] : [[-70, -80], [-35, -56], [-31, -36], [-32, -18], [-26, -6], [-12, 2], [-6, 14], [-70, 14]], P.B, { v: -0.4, tex: 'chalk' }); }); }
  if (to('arms', 68)) {
    const a = air ? limb(h, [[-40, -53], [-60, -48], [-69 + d * 0.3, -27], [-67 + d * 0.8, -8], [-65 + d, 4]], [20, 23, 21, 15, 12], fingers(-65 + d, 5, [[50 - d, 18, 8.6, 5.8], [75 - d, 28, 8.8, 6], [99 - d, 29, 8.8, 6], [124 - d, 18, 8.6, 5.8]], 'blunt', { palm: 7 }), P.H, -0.02, { lift: 3 })
      : limb(h, [[-40, -53], [-62, -49], [-72, -31], [-66, -13], [-52, -5]], [20, 23, 23, 18.6, 15], fingers(-49, -3, [[-30, 25, 8.8, 5.8, 10], [-6, 33, 9, 6, 8], [20, 32, 9, 6, 4], [50, 24, 8.8, 5.8, -2]], 'blunt', { palm: 8.8 }), P.H, -0.02, { lift: 3 });
    h.on(a, () => blotch(h, air ? [[-60, -50, 5.4, 4.4, 20], [-67, -36, 4.6, 3.8, 70], [-74, -26, 2.4, 2], [-68, -17, 3.6, 2.9, 80], [-51, -56, 2.2, 1.8]] : [[-61, -50, 5.4, 4.4, 20], [-68, -36, 4.6, 3.8, 70], [-74, -25, 2.4, 2], [-66, -19, 3.6, 2.9, 60], [-52, -56, 2.2, 1.8]], -0.1));
    if (air) { const r = limb(h, [[42, -54], [62, -48], [71 + d * 0.3, -28], [69 + d * 0.8, -9], [67 + d, 3]], [20, 24, 21, 15, 12], fingers(67 + d, 4, [[58 - d, 18, 8.6, 5.8], [82 - d, 28, 8.8, 6], [106 - d, 26, 8.8, 6], [130 - d, 16, 8.6, 5.8]], 'blunt', { palm: 7 }), P.H, 0.26, { lift: 2.6 }); h.on(r, () => blotch(h, [[62, -51, 4.6, 3.8, -20], [70, -40, 5.2, 4.2, -50], [70, -25, 4, 3.3, -70], [76, -17, 2.2, 1.9], [56, -43, 2, 1.7]], 0.12)); } }
  // the sac: over the arms, under the jaw. One plane turned from the Moon, one towards her, and three folds where it comes out from under the chin
  if (o.puff > 0.02 && to('throat')) sac(h, o.puff);
  if (to('jaw', 97)) {
    if (shut) { const y = put(h, [[-44, -77], [-45, -62], [-36, -50], [-20, -42.6], [0, -40.6], [22, -42.4], [39, -50], [47, -63], [47, -79], [0, -70]], P.Y, 0.08, 2, { tex: 'chalk', edge: 0.4 }); h.on(y, () => h.flat([[-60, -84], [-37, -70], [-20, -60], [6, -55.4], [42, -58], [60, -62], [60, -30], [-60, -30]], P.Y, { v: -0.38, tex: 'chalk' }));
      const l = K.curve([[-43.6, -73], [-40, -74.2], [-23, -72.4], [0, -71], [24, -72.6], [43, -75], [47.4, -73.6]], false, 1), n = l.length - 1; put(h, [...l.map(p => [p[0], p[1] - 1]), ...l.map((p, i) => [p[0], p[1] + 0.9 + 3.3 * Math.pow(Math.sin(Math.PI * i / n), 0.6)]).reverse()], P.E, 0, 0.9, { cut: 0, raw: 1, tk: 0.5 }); }
    else { const b = s.chin, J = put(h, [...b, [44, -98], [-40, -98]], P.Y, 0.08, [1.6, 0, -80, 2.4 + 2.2 * t, 0, -40], { tex: 'chalk', edge: 0.4 });
      h.on(J, () => { h.flat([[-90, -100], [b[1][0] + 3.4, b[1][1]], [b[2][0] + 4.4, b[2][1]], [b[3][0] + 6, b[3][1] - 4.4], [b[4][0] + 6, b[4][1] - 5.4], [b[5][0] + 8, b[5][1] - 3.6], [b[6][0] + 12, b[6][1] - 1], [44, 0], [-90, 0]], P.Y, { v: -0.38, tex: 'chalk' });
        const q = 0.3 + 0.2 * t; h.flat([[-99, -110], [-30, -110], [lerp(-48, -52, t), lerp(-74, -69, t)], [b[2][0] - 8, lerp(b[1][1], b[2][1], q)]], P.G, { v: -0.35 }); h.flat([[99, -110], [30, -110], [lerp(52, 56, t), lerp(-74, -69, t)], [b[8][0] + 10, lerp(b[9][1], b[8][1], q)]], P.G, { v: 0.1 }); }); } }
  if (!shut && to('inside')) inside(h, s, BULL);
  if (!shut && to('shade')) CAST.shade(h, s.hole, 5.6);
  if (to('head', 103)) { const u = q => q.map(p => [p[0], up(p[1])]), hd = put(h, s.head, P.G, 0.1, shut ? 3.2 : [0.1, 0, -83, 3.2, 0, -108]), low = (x, y) => (Math.abs(x) > 20 ? (x < 0 ? o.sink[0] : o.sink[1]) * 2 : 0) + up(y);
    h.on(hd, () => { h.flat(u([[24, -120], [38, -96], [41, -84], [34, -66], [70, -66], [70, -120]]), P.L, { v: 0 }); h.flat(u([[-60, -66], [-60, -110], [-37, -97], [-38, -84], [-25, -76], [-14, -66]]), P.G, { v: -0.35 }); h.flat(u([[-13, -122], [-11, -104], [-13, -96], [-7, -91], [-6, -84], [1, -81.6], [8, -85], [9, -93], [14, -98], [12, -106], [14, -122]]), P.S, { v: 0 }); for (const [x, y2, r] of [[-3, -99, 2.3], [5, -92, 1.9], [-2, -89, 1.4], [6, -102, 1.5], [22, -84, 1.3], [-21, -86, 1.3], [-14, -81, 1]]) h.dab(x, up(y2), r * 1.2, r, 20, P.M, { v: 0, tk: 0 }); });
    if (o.full[0] > 0.5) h.on(hd, () => h.flat([[-90, -90], [-66, -82], [-63, -73], [-56, -68], [-46, -68.6], [-46, -50], [-90, -50]], P.G, { v: -0.62, seed: 77 })); if (o.full[1] > 0.5) h.on(hd, () => h.flat([[48, -69.4], [58, -68.4], [66, -73], [76, -82], [86, -50], [48, -50]], P.L, { v: -0.3, seed: 78 }));
    drum(h, -37 - (o.full[0] > 0.5 ? 9 : 0), (o.full[0] > 0.5 ? -81.4 : -86.4) - 7 * t, 1, 0.88, 0); drum(h, 39.6 + (o.full[1] > 0.5 ? 10 : 0), (o.full[1] > 0.5 ? -82.6 : -88) - 7 * t, -1, 0.92, 0.35); // a full cheek takes its drum along
    nose(h, [-5, up(-88), 1], [7.6, up(-88.4), -1]);
    if (shut) mouth(h, [[-45.6, -72.4], [-41.4, -75], [-23, -72.6], [0, -71.2], [24, -72.8], [45, -75.7], [49.6, -72.8]], 2.8); else corners(h, s, '#3f5527', 1); }
  const holes = to('eyes') ? [0, 1].map(i => (o.eye === undefined || o.eye === i ? ball(h, i, -BULL.up * t + o.sink[i] * 3, o.lid[i], o.look[i], o, i ? 0.5 : 0.3) : null)) : [];
  if (!shut && to('lip')) CAST.lip(h, s.rim, P.E, t, 1, s.heavy ? {} : BULL.his);
  return answer(s, holes);
};

/* ======================================================= SMALL: 28 to 50 px for all of him =======================================================
   Cut anew with larger scissors: nothing thinner than 7 units, no cut under 4, eyes a third larger, two planes, no warts, no nostrils. far: all of it, face: from the jaw up                                                    */
const slot = { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) }, blunt = (a, l, w = 12) => [a, l, w, w * 0.82];
const hole = (h, s, lip) => { h.hole(s.hole, () => {}, { col: C.throat, deep: s.heavy ? 3 : 0, raw: 1, cut: 0 }); h.flat(band(s.lip, u => 4 * Math.pow(Math.sin(Math.PI * u), 2.6), { ends: [0, 0] }), lip, { raw: 1, cut: 0, v: 0.1, tex: 'chalk', tk: 0.3 }); };
function toadFar(h, o, to) {
  const s = shape(o, TOAD), { t, shut, up } = s, { S, B, L, M, J } = T, air = o.legs, d = air === 1 ? -4 : 4, soft = { tex: 'chalk', tk: 0.4 };
  if (air && to('legs')) for (const [x, k, v] of [[-82, -1, -0.3], [84, 1, 0.12]]) h.piece(sheet(arm([[x, 10], [x + k * 7, 28], [x + k * 3 + d, 46], [x + k * 3 + d * 1.7, 56]], [27, 21, 14, 14]), fingers(x + k * 3 + d * 1.7, 57, [blunt(108 - d * 2, 20, 10), blunt(78 - d * 2, 20, 10)], 'blunt', { palm: 7 })), M, { v, lift: 1.8 });
  if (!air && to('toeL')) h.piece(sheet([[-66, -18], [-92, -16], [-92, 0], [-66, 2]], fingers(-90, -8, [blunt(190, 24, 11), blunt(150, 24, 11)], 'blunt', { palm: 9 })), M, { v: -0.1, lift: 1.4 });
  if (!air && to('toeR')) h.piece(sheet([[70, -20], [94, -21], [94, -6], [72, -2]], fingers(92, -13, [blunt(-10, 24, 11), blunt(28, 22, 11)], 'blunt', { palm: 9 })), M, { v: 0.2, lift: 1.4 });
  if (to('back')) { const b = h.piece(air ? [[-54, 18], [-68, 27], [-85, 33], [-97, 20], [-95, 0], [-89, -16], [-94, -40], [-81, -62], [-56, -78], [-10, -86], [46, -80], [73, -66], [92, -44], [91, -18], [97, -2], [99, 18], [87, 31], [70, 26], [56, 16], [0, 22]] : [[-84, 2], [-97, -16], [-96, -40], [-82, -62], [-56, -78], [-10, -86], [46, -80], [74, -66], [93, -44], [98, -19], [88, 2], [0, 5]], S, { v: -0.5, lift: 3 });
    h.on(b, () => h.flat([[34, -100], [66, -76], [80, -46], [80, 44], [120, 44], [120, -100]], S, { v: 0.26 })); if (!air) { h.dab(-80, -48, 6, 5, 0, S, { v: 0, lift: 1, edge: 0.5 }); h.dab(70, -63, 6.4, 5.6, 0, S, { v: 0.62, lift: 1, edge: 0.5 }); } }
  if (to('arms', 90)) h.piece(air ? sheet(arm([[48, -46], [71, -40], [77 + d * 0.3, -18], [74 + d * 0.8, 0], [72 + d, 9]], [24, 27, 23, 19, 17]), fingers(72 + d, 10, [blunt(60 - d, 19), blunt(92 - d, 26), blunt(124 - d, 18)], 'blunt', { palm: 9 })) : sheet(arm([[48, -47], [72, -42], [79, -25], [71, -9], [61, -1]], [24, 27, 25, 21, 18]), fingers(60, 0, [blunt(140, 23), blunt(88, 25), blunt(36, 24)], 'blunt', { palm: 10 })), S, { v: 0.32, lift: 2.4 });
  if (to('belly')) { const f = h.piece(air ? [[-42, -56], [-51, -34], [-57, -8], [-50, 17], [-32, 33], [-3, 38], [28, 34], [50, 18], [59, -8], [53, -38], [43, -56]] : [[-43, -56], [-50, -38], [-50, -18], [-36, -1], [0, 7], [44, -1], [55, -20], [51, -42], [44, -57]], B, { v: 0.08, lift: 2.2, ...soft });
    h.on(f, () => h.flat(air ? [[-70, -70], [-40, -50], [-40, -8], [-24, 12], [4, 18], [38, 10], [76, -14], [76, 50], [-70, 50]] : [[-70, -70], [-40, -50], [-32, -26 + t * 10], [0, -20 + t * 10], [40, -28 + t * 10], [70, -40], [70, 20], [-70, 20]], B, { v: -0.32, ...soft })); }
  if (to('arms', 65)) h.piece(air ? sheet(arm([[-50, -45], [-72, -39], [-79 + d * 0.3, -18], [-76 + d * 0.8, -2], [-74 + d, 8]], [23, 26, 23, 19, 17]), fingers(-74 + d, 9, [blunt(56 - d, 19), blunt(88 - d, 27), blunt(120 - d, 19)], 'blunt', { palm: 9 })) : sheet(arm([[-51, -45], [-74, -41], [-81, -26], [-70, -10], [-55, -3]], [23, 26, 25, 21, 18]), fingers(-53, -2, [blunt(-6, 26), blunt(30, 31), blunt(72, 23)], 'blunt', { palm: 10 })), S, { v: 0.02, lift: 2.8 });
  if (to('jaw')) { const J2 = h.piece(shut ? [[-44, -56], [-46, -49], [-34, -42.6], [0, -40], [36, -43], [47, -49.6], [44, -57]] : [...s.chin, [38, -72], [-36, -72]], J, { v: -0.1, lift: 2 + 1.4 * t, ...soft }); if (!shut) h.on(J2, () => { h.flat([[-90, -90], [-30, -90], [-46, -48], [-70, -44]], S, { v: -0.42 }); h.flat([[90, -90], [30, -90], [47, -48], [70, -44]], S, { v: 0.1 }); }); }
  if (!shut && to('inside')) hole(h, s, L);
  if (to('head')) { const u = q => q.map(p => [p[0], up(p[1])]), hd = h.piece(s.head, S, { v: 0.28, lift: shut ? 3 : 2.2 }); h.on(hd, () => { h.flat(u([[-70, -40], [-70, -114], [-38, -112], [-42, -90], [-38, -74], [-20, -62], [-10, -40]]), S, { v: -0.24 }); h.flat(u([[32, -112], [41, -90], [44, -66], [64, -66], [64, -112]]), S, { v: 0.62 }); });
    if (shut) h.slit([[-45, -49.6], [-40, -53], [-20, -52], [0, -51], [22, -52], [41, -53.6], [46.4, -50]], 4.8, slot); }
  const holes = to('eyes') ? s.eyes.map(([x, y], i) => { // the same cross eye, a third larger: copper, a pupil, and the lid one heavy cut
    const n = i ? -1 : 1, lid = o.lid[i], [gx, gy] = o.look[i], e = h.at(x + n * 0.6, y + 0.6), m = q => q.map(([a, b, c]) => (c ? [a * n, b, 1] : [a * n, b])), v = i ? 0.6 : 0.42;
    if (lid < -0.5) { e.piece(ell(0, 0, 10.6, 9, 0, 12), S, { v, lift: 1, edge: 0.6, tk: 0.3 }); e.slit(lid < -1.5 ? m([[-10.4, -3], [0, 0.6], [10.4, 5]]) : [[-10.6, 0.6], [-3.6, 4.8], [4, 4.8], [10.6, 0.2]], 4.4); return null; }
    const [d0, s0] = step(COPPER, lid), wide = lid > 0.8, sl = s0 * (1 - 0.5 * t), dn = d0 * 1.3 + (wide ? 0 : t), P = wide ? ell(0, -0.6, 8.6, 10.6, 0, 14) : m([[-8.2, -6 - 2.4 * sl + dn, 1], [8.4, -6 + 2.8 * sl + dn, 1], [7.6, 5], [2, 10.4], [-3.6, 9.8], [-7.6, 3.4]]);
    e.hole(P, q => { q.flat(ell(0, 0, 14, 16), C.copper, { v: 0.3, cut: 0, tk: 0 }); q.flat(ell(0.4 * n + gx * 3.4, 1 + gy * 3 + (dn < 0 ? dn * 0.4 : dn * 0.3), wide ? 4.6 : 6.4, wide ? 4 : 4.4, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 1.4, cut: 0 });
    if (wide) e.slit([[-9.4, -4.6], [-5, -10.6], [0, -12], [5, -10.6], [9.4, -4.6]], 3.4); else { e.flat(m([[-9.6, -7 - 2.4 * sl + dn], [-6, -13 + Math.min(0, dn)], [4, -12.6 + Math.min(0, dn)], [10.4, -5 + 2.8 * sl + dn], [0, -5.6 + dn]]), S, { v, tk: 0.3 }); e.slit(m([[-10.4, -7 - 2.4 * sl + dn], [0, -5.8 + 0.2 * sl + dn], [11, -5 + 2.8 * sl + dn]]), 4.2); }
    return placed(P, x, y); }) : [];
  return answer(s, holes);
}
function bullFar(h, o, to) {
  const s = shape(o, BULL), { t, shut, up } = s, air = o.legs, d = air === 1 ? -4 : 4, soft = { tex: 'chalk', tk: 0.4 }, u = q => q.map(p => [p[0], up(p[1])]);
  if (air && to('legs')) for (const [x, k, v] of [[-82, -1, 0.1], [86, 1, 0.4]]) h.piece(sheet(arm([[x, 12], [x + k * 6, 30], [x + k * 2 + d, 47], [x + k * 2 + d * 1.7, 56]], [28, 22, 14, 14]), fingers(x + k * 2 + d * 1.7, 57, [blunt(112 - d * 2, 23, 10), blunt(80 - d * 2, 24, 10)], 'blunt', { palm: 7 })), P.M, { v, lift: 1.8 });
  if (!air && to('toeL')) h.piece(sheet([[-60, -10], [-88, -8], [-88, 6], [-60, 6]], fingers(-86, -1, [blunt(176, 18, 11), blunt(146, 18, 11)], 'blunt', { palm: 8 })), P.M, { v: 0.12, lift: 1.4 });
  if (!air && to('toeR')) h.piece(sheet([[66, -15], [100, -16], [100, 1], [66, 3]], fingers(100, -7, [blunt(-14, 28, 11), blunt(22, 27, 11)], 'blunt', { palm: 9 })), P.M, { v: 0.38, lift: 1.4 });
  if (to('back')) { h.piece(air ? [[-50, 14], [-66, 0], [-74, -24], [-70, -50], [-50, -80], [0, -96], [52, -82], [74, -50], [78, -24], [68, 2], [54, 15], [0, 20]] : [[-60, 0], [-74, -22], [-70, -50], [-50, -80], [0, -96], [52, -82], [74, -50], [78, -22], [64, 0]], P.S, { v: -0.45, lift: 2.8 });
    for (const i of [0, 1]) { const g = air ? q => q.map(DOWN) : q => q, H = h.piece(g(HAMS[i]), P.H, { v: i ? 0.2 : -0.25, lift: 2.6 }); h.on(H, () => { for (const q of BARS[i].slice(0, 2)) h.flat(g(q), P.M, { v: i ? 0.12 : -0.1 }); }); } }
  if (to(air ? 'arms' : 'back', 36)) h.piece(air ? sheet(arm([[44, -54], [64, -47], [73 + d * 0.3, -26], [71 + d * 0.8, -8], [69 + d, 4]], [24, 27, 24, 20, 18]), fingers(69 + d, 5, [blunt(64 - d, 22), blunt(95 - d, 29), blunt(126 - d, 21)], 'blunt', { palm: 9 })) : sheet(arm([[44, -54], [65, -49], [74, -30], [65, -11], [51, -3]], [24, 28, 26, 22, 19]), fingers(48, -1, [blunt(146, 27), blunt(102, 26), blunt(56, 22)], 'blunt', { palm: 10 })), P.H, { v: 0.28, lift: 2.6 });
  if (to('belly')) { const f = h.piece(air ? [[-40, -60], [-51, -38], [-57, -10], [-51, 16], [-33, 33], [-3, 38], [28, 35], [50, 19], [59, -6], [53, -38], [42, -60]] : [[-40, -60], [-48, -38], [-49, -18], [-36, -2], [0, 6], [44, 0], [56, -17], [51, -42], [42, -60]], P.B, { v: 0.06, lift: 2.4, ...soft });
    h.on(f, () => h.flat(air ? [[-70, -80], [-34, -56], [-34, -16], [-24, 12], [0, 24], [30, 50], [-70, 50]] : [[-70, -80], [-34, -56], [-30, -30], [-24, -6], [-6, 14], [-70, 14]], P.B, { v: -0.36, ...soft })); }
  if (to('arms', 68)) { const a = h.piece(air ? sheet(arm([[-42, -53], [-62, -47], [-71 + d * 0.3, -26], [-69 + d * 0.8, -7], [-67 + d, 5]], [24, 27, 24, 20, 18]), fingers(-67 + d, 6, [blunt(54 - d, 22), blunt(86 - d, 30), blunt(117 - d, 22)], 'blunt', { palm: 9 })) : sheet(arm([[-42, -53], [-63, -49], [-73, -31], [-66, -13], [-53, -5]], [24, 27, 27, 22, 19]), fingers(-51, -4, [blunt(-18, 28), blunt(14, 34), blunt(48, 26)], 'blunt', { palm: 10 })), P.H, { v: 0.02, lift: 3 }); h.on(a, () => { for (const [x, y, r] of [[-63, -48, 6.4], [-73, -30, 5.4]]) h.dab(x, y, r * 1.1, r, 20, P.M, { tk: 0.1 }); }); }
  if (o.puff > 0.02 && to('throat')) sac(h, o.puff);
  if (to('jaw')) { const y = h.piece(shut ? [[-44, -78], [-46, -62], [-36, -49], [-20, -41], [0, -39], [22, -41], [40, -49], [48, -63], [47, -79]] : [...s.chin, [44, -96], [-40, -96]], P.Y, { v: 0.12, lift: 2 + 1.4 * t, ...soft }), b = s.chin; h.on(y, () => { h.flat(shut ? [[-60, -84], [-37, -70], [-20, -58], [6, -53], [42, -57], [60, -62], [60, -30], [-60, -30]] : [[-90, -100], [b[2][0] + 6, b[2][1]], [b[3][0] + 6, b[3][1] - 5], [b[4][0] + 6, b[4][1] - 6], [b[6][0] + 12, b[6][1] - 1], [44, 0], [-90, 0]], P.Y, { v: -0.34, ...soft });
    if (!shut) { h.flat([[-99, -110], [-30, -110], [-50, -70], [-70, -64]], P.G, { v: -0.35 }); h.flat([[99, -110], [30, -110], [54, -70], [74, -64]], P.G, { v: 0.1 }); } }); }
  if (!shut && to('inside')) hole(h, s, P.E);
  if (to('head')) { const hd = h.piece(s.head, P.G, { v: 0.14, lift: shut ? 3 : 2.2 }); h.on(hd, () => { h.flat(u([[26, -120], [39, -96], [42, -84], [34, -60], [70, -60], [70, -120]]), P.L, { v: 0 }); h.flat(u([[-60, -60], [-60, -110], [-37, -97], [-38, -84], [-22, -74], [-10, -60]]), P.G, { v: -0.35 }); h.flat(u([[-14, -122], [-12, -100], [-7, -88], [1, -81], [9, -88], [15, -100], [14, -122]]), P.S, { v: 0 }); });
    for (const [x, y, n, v] of [[-36.6, -86, 1, 0.1], [39.4, -87.6, -1, 0.45]]) { const e = h.at(x, y - 7 * t, 1.12, 26 * n); e.piece(ell(0, 0, 6.6, 8.6, 0, 14), P.S, { v, lift: 1.2, edge: 0.5, cut: 0 }); e.flat(ell(0, 0.4, 3.2, 4.4, 0, 12), P.M, { v, cut: 0, tk: 0 }); }
    if (shut) h.slit([[-46.6, -71.6], [-42, -74.8], [-22, -72.4], [0, -71], [24, -72.6], [45, -75.4], [50.6, -72]], 5, slot); }
  const holes = to('eyes') ? [0, 1].map(i => { const n = i ? -1 : 1, lid = o.lid[i], [gx, gy] = o.look[i], x = BALL[i][0], y = up(BALL[i][1]) + o.sink[i] * 3, e = h.at(x, y, 1, 6 * n), v = i ? 0.6 : 0.36, wide = lid > 0.8;
    if (lid < -0.5) { e.piece(ell(0, 0, 10, 10.6, 0, 14), P.G, { v, lift: 1.2, edge: 0.6, tk: 0.3 }); e.slit(lid < -1.5 ? [[-10 * n, -3], [0, 0.6], [10 * n, 5]] : [[-9.6, 0.8], [-3, 4.6], [3.6, 4.6], [9.6, 0.4]], 4.4); return null; }
    const dn = step(HOOD, lid)[0], q = e.piece(ell(0, 0.4, 9.4, 10.8, 0, 18), '#ece091', { v: 0.05, lift: 1.4, edge: 0.4, cut: 0, tk: 0.1 }); // the pupil of the far cut lies on the pale paper itself: gold round it is lost at this size
    e.on(q, () => { e.flat(ell(-2.4 * n, 0, 7.6, 10.6, 0, 18), '#c1922f', { cut: 0, tk: 0 }); if (o.pupil) e.flat(ell(o.gaze ? gx * 3.4 : -2.4 * n, 0.8 + gy * 3 + (wide ? 0 : Math.max(0, dn) * 0.4), wide ? 4.6 : 5.8, wide ? 4.4 : 5.4, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); });
    if (!wide) e.piece([[-10.6, -4.4 + dn], [-9, -12 + Math.min(0, dn) * 0.5], [0, -14.6 + Math.min(0, dn) * 0.5], [9, -12 + Math.min(0, dn) * 0.5], [10.6, -4.4 + dn], [0, -5.6 + dn]], P.G, { v, lift: 0.9, edge: 0.5, tk: 0.3 }); e.slit(wide ? [[-9.6, -5], [-5, -10.6], [0, -12], [5, -10.6], [9.6, -5]] : [[-11.4, -4 + dn], [-3, -5.8 + dn], [3, -5.8 + dn], [11.4, -4 + dn]], wide ? 3.2 : 4); return ell(x, y, 9, 10, 0, 16); }) : [];
  return answer({ ...s, eyes: s.eyes }, holes);
}
const FACE = ['jaw', 'inside', 'head', 'eyes'], face = f => (h, o, to) => f(h, o, (n, k) => FACE.includes(n) && to(n, k));

/* ======================================================= THE TABLES ======================================================= */
CAST.kind('common', toad, {
  seed: 2295, big: 1, wide: 72, lid: 0.34, eyes: [[-32.6, -80, 5.8, 7.4, 0], [33.6, -81, 5.8, 7.4, 0]], pupil: ell(0, 0, 0.88, 0.37, 0, 20), mouth: { corners: [[-39.4, -53.2], [40.4, -53.8]], root: [-3.4, -13] }, nose: [0.6, -71.4, 11], belly: [1, -18, 40, 20], hat: [2, -95, 0, 0.84], pad: 104, water: -66,
  far: toadFar, face: face(toadFar), farwide: 50, skin: T.S, warts: [[-80, -50, 3.8], [66, -66, 4], [12, -86, 2]], rests: { side: h => F.common1(h.at(0, 0, 1, 0, { seed: 1225 }), {}), upright: h => F.common2(h.at(0, 0, 1, 0, { seed: 2561 }), {}), asleep: h => F.common3(h.at(0, 0, 1, 0, { seed: 882 }), {}) }
});
CAST.kind('bullfrog', bull, {
  seed: 2925, big: 1, sac: 1, sings: { eyes: 'low' }, wide: 163, lid: 0.34, eyes: [[-23.65, -104.22, 6, 9.6, 6], [25.41, -105.4, 6, 9.6, -6]], pupil: ell(0, 0, 4.7 / 6, 4.2 / 9.6, 0, 24), mouth: { corners: [[-41.4, -75], [45, -75.7]], root: [-3, -30.6] }, nose: [1.3, -88.2, 9], belly: [2, -22, 44, 24],
  hat: [0, -107, 0, 0.8], pad: 116, water: -87, ankles: [[-64, -3, 8], [70, -6, 10]], far: bullFar, face: face(bullFar), farwide: 50, skin: P.H, marks: [P.M, P.S, P.G, P.L, P.R], rims: [P.R], down: p => (HAMS.some(T2 => within(p, T2)) ? DOWN(p) : null), hands: -14, rests: { swims: h => { const him = shut => { const H = h.at(0, 0, 1, 0, { seed: 2670 }); H.shut = shut; F.bull1(H, {}); }; him(0); // shut: the same, and over each eye, no further, the one with his eyes shut. So nothing else of him moves when he blinks, and his hoods stay: a patch cannot take paper away
    if (h.shut) for (const e of [ell(-40.6, -32.6, 9.6, 11.4), ell(-19.4, -29, 13.6, 13)]) h.on(h.path(e.map(p => h.T(p))), () => him(1)); } }
});

// the 68 places, one for every achievement (castwarts.js bullfrog --count 84, without those on his left hand, which castwarts takes for a piece of his back)
CAST.KINDS.bullfrog.warts = [[-44.1, -48.1, 3.2, 8, 2], [-72.8, -18.7, 2, 11, 2], [-62.3, -39.7, 1.8, 10, 2], [-65.8, -27.8, 2.6, 8, 2], [-59.5, -57.9, 1.9, 10, 2], [91.7, -37.6, 1.8, 23, 0], [51.1, -57.2, 2.7, 20, 0], [65.1, -17.3, 3.5, 6, 0], [91, -1.2, 1.8, 35, 0], [-86.8, -43.9, 3.9, 30, 0], [-98, -18, 2.9, 33, 0], [101.5, -20.1, 2, 34, 0], [80.5, -55.8, 2.6, 32, 0], [99.4, -36.2, 2, 22, 0], [-69.3, -46, 2, 10, 2], [-89.6, -19.4, 3, 33, 0], [72.1, -52.3, 1.6, 16, 0], [-84, -1.9, 2, 35, 0], [60.9, -39.7, 1.9, 10, 0], [71.4, -13.8, 2, 22, 0], [91.7, -9.6, 1.9, 23, 0], [-77, -36.9, 3.1, 8, 2], [-93.8, -41.1, 1.8, 35, 0], [77, -33.4, 2.5, 20, 0], [86.1, -23.6, 1.7, 34, 0], [-77, -56.5, 1.9, 34, 0], [-53.2, -69.1, 2, 41, 0], [-56, -43.2, 1.6, 10, 2], [81.9, -42.5, 3.1, 20, 0], [92.4, -23.6, 1.9, 35, 0], [-98, -28.5, 1.9, 10, 0], [-55.3, -21.5, 1.7, 40, 0], [103.6, -29.2, 1.7, 16, 0], [79.8, -4.7, 1.8, 34, 0], [-46.9, -54.4, 1.8, 10, 2], [98, -8.2, 2.7, 14, 0], [91.7, -49.5, 1.6, 34, 0], [58.8, -58.6, 1.8, 22, 0], [-53.9, -31.3, 1.8, 40, 0], [58.1, -27.1, 1.5, 41, 0], [-94.5, -8.2, 1.8, 10, 0], [-78.4, -6.1, 3.2, 32, 0], [86.1, -57.2, 1.6, 34, 0], [53.2, -50.9, 1.7, 16, 0], [-81.2, -50.2, 1.8, 34, 0], [-88.9, -32, 2.1, 4, 0], [81.9, -16.6, 1.7, 17, 0], [103.6, -15.2, 1.8, 34, 0], [65.1, -31.3, 1.6, 10, 0], [-86.1, -25, 1.5, 35, 0], [-56, -64.9, 1.3, 41, 0], [-71.4, 0.2, 1.3, 10, 0], [65.1, -44.6, 1.3, 17, 0], [79.1, -28.5, 1.3, 22, 0], [104.3, -34.8, 1.3, 23, 0], [86.1, -2.6, 1.7, 34, 0], [-51.1, -47.4, 1.6, 10, 2], [97.3, -45.3, 2, 35, 0], [-75.6, -30.6, 1.6, 10, 2], [-56.7, -27.1, 1.7, 40, 0], [-98, -37.6, 1.7, 34, 0], [77.7, -47.4, 1.3, 22, 0], [64.4, -23.6, 1.3, 10, 0], [86.1, -37.6, 1.7, 17, 0], [-75.6, -43.9, 1.6, 11, 2], [-86.1, -11, 1.6, 11, 0], [-70, -51.6, 1.7, 11, 2], [88.9, -53, 1.3, 35, 0]];

// in the pond his open mouth comes with lower lids. The big one gets them from whoever moves him (lids: 'low' from mouth 0.6 up; cast.js, 2)
// The frames of cast.js are one and the same object for all kinds: whoever writes into them writes for everybody. So he gets copies of his own first
for (const [set, name, lids] of [['P', 'bullfrog.P.open', { half: 0.26, all: 0.18, lick: 0.18 }], ['F', 'bullfrog.far', { open: 0.18 }], ['H', 'bullfrog.head', { open: 0.18 }]]) { const t = KIT.THINGS[name], names = CAST.SETS.bullfrog[set][name];
  t.frames = t.frames.map((f, i) => (names[i] in lids ? { ...f, eyes: lids[names[i]] } : { ...f })); t.coats = Object.fromEntries(names.map((n, i) => [n, t.frames[i]])); }

/* ======================================================= THEIR TONGUES =======================================================
   One sheet of pink, from behind the lower lip, for TONGUE.draw (kit/cut/tongue.js). from the root: path, every point seen from table.mouth.root; width at each of them. It goes up between the eyes, and there it is
   narrowest, so that both eyes keep some air. home: it is back in the mouth with what it has caught. flyk: how large the fly is on it, out there and in the mouth.
   The same numbers stand in things/kin-common-bullfrog.data.json under "tongues"                                             */
const TONGUES = {
  common: { path: [[0, 0], [-4.4, -15], [-9.4, -30], [-12, -46], [-10.4, -62], [-4.4, -79], [3.6, -96], [8.4, -112], [7, -127], [-1.6, -139], [-16, -146.6], [-33, -151]], width: [58, 34, 23, 17.8, 13.8, 13.2, 13.4, 14.2, 15.6, 18.6, 24.4, 29], flyk: 0.52, rise: 11,
    home: { path: [[0, 0], [0.6, -12], [2.6, -17.6], [6, -22]], width: [60, 38, 32, 29.6], flyk: 0.35 } },
  bullfrog: { path: [[0, 0], [3.7, -17.2], [6.3, -33.8], [8, -54], [7.5, -68.2], [5.2, -87.1], [0.1, -105.8], [-2.5, -120.1], [-1, -133.5], [6.8, -147], [22, -156.9], [42.1, -158.8]], width: [66, 38, 25.6, 19.8, 14.8, 13.8, 14, 15, 16.8, 20, 26.6, 32], flyk: 0.58, rise: 13,
    home: { path: [[0, 0], [1, -13.6], [3.8, -20], [8, -25]], width: [68, 43, 35.6, 33], flyk: 0.4 } }
};
const tongue = (h, id, m, o = {}) => { const q = TONGUES[id], r = CAST.KINDS[id].mouth.root, at = P => P.map(([x, y]) => [r[0] + x, r[1] + y]);
  if (!o.home) return root.TONGUE.draw(h, { rim: m.rim, path: at(q.path), width: q.width, rise: q.rise, fly: 'caught', flyk: q.flyk, ...o });
  const low = Math.max(...m.rim.map(p => p[1])) - Math.max(...CAST.KINDS[id].wide1.map(p => p[1])); // the jaw takes tongue and fly up with it
  h.on(h.path([...m.rim, ...m.roof.slice().reverse()].map(p => h.T(p))), () => root.TONGUE.draw(h.at(0, low), { home: 1, path: at(q.home.path), width: q.home.width, fly: 'caught', flyk: q.home.flyk, ...o })); };
for (const [id, draw, M] of [['common', toad, TOAD], ['bullfrog', bull, BULL]]) { const t = CAST.KINDS[id], full = o => CAST.pose({ ...o, tongue: 0 }, t), hand = h => h.at(0, 0, 1, 0, { seed: t.seed }), quiet = () => false; t.tongue = TONGUES[id]; t.wide1 = M.funnel.rim[1];
  const run = (h, p, before) => { const H = hand(h); let first = 1; return (p.far ? t.far : draw)(H, p, (n, k) => { if (first && before && (n === 'shade' || n === 'head')) { first = 0; before(H, draw(H, p, quiet)); } H.n = k === undefined ? 1000 * (CAST.PARTS.indexOf(n) + 1) : k; return true; }); };
  KIT.thing(id + '.catch', { seed: t.seed }, (h, o) => { const p = full({ open: 1, eyes: 'half', gaze: id === 'common' ? [-0.7, -1] : [0.8, -1], ...o }), m = run(h, p); tongue(hand(h), id, m, o.tongue); CAST.lip(hand(h), m.rim, M.lip, p.open, 1, M.his); });
  KIT.thing(id + '.home', { seed: t.seed }, (h, o) => run(h, full({ open: 1, ...(id === 'bullfrog' ? { eyes: 0.18 } : {}), ...o }), (H, m) => tongue(hand(h), id, m, { home: 1, ...o.tongue }))); }

/* ======================================================= WHERE ELSE THE COMMON TOAD TURNS UP =======================================================
   common.fall         Gerald on his way down: legs first, mouth half open, looks at where he is going. Frames 1 and 2, the legs swing
   common.prince       the one the princess throws: crown on, mouth 0.8, legs out. Bare, for he turns over in the air; (0, 0) is the middle he turns about. Frames 1 and 2
   common.prince.wet   the same, a moment later: two eyes, a crown, and an expression. (0, 0) lies on the water. Frames: up, shut
   common.walkers      from the side, to the right, as toads walk. Two coats, each sits and hops: sit0 hop0 sit1 hop1. (0, 0) on the ground
   common.baby         as small as they come. sitR hopR, and to the left sitL hopL, cut anew, for a mirrored one would have the Moon on the wrong side
   .far                the same cut for 14 to 28 px                                                                                                       */
const COMMON = CAST.KINDS.common, all = (h, p, far, parts) => (!far && !parts) ? CAST.run('common', h, p) : (far ? toadFar : toad)(h.at(0, 0, 1, 0, { seed: 2295 }), CAST.pose(p, COMMON), (n, k) => { if (parts && !parts.includes(n)) return false; return true; });
const crowned = (h, up, k = 1) => KIT.of('crown').draw(h.at(COMMON.hat[0], COMMON.hat[1] + 3 - up, COMMON.hat[3] * k, -5, { seed: 41 }), {});
for (const far of [0, 1]) { const as = far ? '.far' : '';
  KIT.thing('common.fall' + as, { seed: 2295, frames: [{ legs: 1 }, { legs: 2 }] }, (h, o) => all(h, { open: 0.45, eyes: 'half', gaze: [0, 1], legs: o.legs || 1 }, far));
  KIT.thing('common.prince' + as, { seed: 2295, frames: [{ legs: 1 }, { legs: 2 }] }, (h, o) => root.FLYKIT.bare(h, q => { const g = q.at(0, 36); all(g, { open: 0.8, eyes: 'wide', legs: o.legs || 1 }, far); crowned(g, TOAD.up * 0.8, far ? 1.3 : 1.1); }));
  KIT.thing('common.prince.wet' + as, { seed: 2295, frames: [{ eyes: 'low' }, { eyes: 'shut' }] }, (h, o) => { const g = h.at(0, 65); h.on(h.path([[-160, -160], [160, -160], [160, 0.4], [70, 0], [20, 0.6], [-30, 0], [-160, 0.5]].map(p => h.T(p))), () => { all(g, { eyes: o.eyes || 'low', gaze: [-0.6, -0.7] }, far, ['head', 'eyes']); crowned(g, 0, far ? 1.3 : 1.1); }); }); }

// from the side, with the large scissors. n: 1 to the right, -1 to the left; hop: off the ground; baby: a short body and a great deal of eye
const COATS = [{ S: '#a8683e', B: '#d4ae7c', M: '#6d3d28', W: '#d9b98a' }, { S: '#b88c58', B: '#dcc193', M: '#7b5534', W: '#e2c794' }];
const side = (h, { n = 1, hop = 0, coat = 0, baby = 0 }) => {
  const { S, B, M, W } = COATS[coat], sx = x => (baby && x < 6 ? 6 + (x - 6) * 0.76 : x), m = P => P.map(([x, y, c]) => (c ? [sx(x) * n, y, 1] : [sx(x) * n, y])), lit = v => (n > 0 ? v : v - 0.1), turn = a => (n > 0 ? a : 180 - a), toes = l => l.map(([a, len, w]) => [turn(a), len * (baby ? 0.86 : 1), w, w * 0.82]);
  const paw = (x, y, l, palm = 9) => fingers(sx(x) * n, y, toes(l), 'blunt', { palm }), leg = (P, w) => arm(m(P), w);
  if (hop) h.piece(sheet(leg([[-34, -26], [-66, -10], [-84, 10], [-94, 26]], [28, 22, 14, 13]), paw(-95, 27, [[128, 22, 10], [160, 22, 10]], 7)), M, { v: 0, lift: 1.6 });
  else h.piece(sheet(m([[-40, -10], [2, -9], [2, 2], [-40, 3]]), paw(0, -3, [[-6, 24, 10], [24, 21, 10]], 8)), M, { v: 0.05, lift: 1.4 });
  h.piece(sheet(leg(hop ? [[26, -46], [42, -34], [58, -26]] : [[24, -44], [38, -34], [42, -18], [48, -5]], hop ? [18, 17, 14] : [18, 18, 16, 14]), hop ? paw(59, -25, [[0, 17, 9], [36, 17, 9]], 7) : paw(50, -4, [[-4, 17, 9], [34, 17, 9]], 7)), M, { v: 0.2, lift: 1.4 });
  const T0 = hop ? h.at(-12 * n, -26, 1, -15 * n).at(12 * n, 22) : h, b = T0.piece(m([[-62, 2], [-84, -7], [-91, -28], [-84, -52], [-62, -71], [-30, -87], [0, -99], [14, -110], [32, -111], [46, -102], [60, -93], [65, -83, 1], [55, -70], [43, -60], [39, -40], [31, -12], [14, 1]]), S, { v: 0, lift: 2.6 });
  T0.on(b, () => { T0.flat(m([[-110, 14], [-110, -34], [-72, -36], [-50, -16], [0, -10], [0, 14]]), S, { v: -0.5 }); T0.flat(m([[-70, -76], [-34, -76], [2, -88], [22, -99], [70, -90], [70, -130], [-70, -130]]), S, { v: lit(0.42) }); T0.flat(m([[72, -85], [40, -83], [20, -81], [14, -70], [18, -56], [10, -36], [8, 4], [72, 6]]), B, { v: 0, tex: 'chalk', tk: 0.4 }); });
  if (!baby) for (const [x, y, r] of [[-60, -57, 6], [-36, -72, 5.4], [-72, -36, 4.6]]) T0.dab(x * n, y, r, r * 0.86, 0, S, { v: 0.35, lift: 1, edge: 0.5 });
  if (hop) h.piece(sheet(leg([[-44, -34], [-78, -26], [-104, -8], [-120, 8]], [38, 30, 17, 14]), paw(-121, 9, [[134, 24, 11], [164, 25, 11]], 8)), S, { v: 0.1, lift: 2.4 });
  else { const t = h.piece(m([[-68, 3], [-80, -10], [-76, -33], [-58, -47], [-38, -45], [-20, -30], [-15, -11], [-28, 3]]), S, { v: 0.14, lift: 2.4 }); h.on(t, () => h.flat(m([[-96, 12], [-96, -46], [-68, -44], [-62, -20], [-40, -4], [-10, 2], [-10, 12]]), S, { v: -0.4 })); }
  if (!baby) T0.piece(m([[14, -94], [-2, -91], [-20, -78], [-16, -71], [2, -76], [14, -84]]), S, { v: 0.6, lift: 1.4, edge: 0.6 }); // the long gland behind his eye, that makes a toad of him
  h.piece(sheet(leg(hop ? [[12, -56], [24, -40], [40, -24], [50, -14]] : [[14, -50], [21, -33], [19, -17], [30, -4]], [24, 22, 18, 15]), hop ? paw(51, -13, [[-4, 20, 10.6], [30, 22, 10.6], [64, 16, 10.6]]) : paw(32, -3, [[-6, 23, 10.6], [28, 24, 10.6], [66, 18, 10.6]])), S, { v: 0.3, lift: 2.6 });
  // the eye: copper, a pupil that looks ahead, and one heavy lid
  const k = baby ? 1.42 : 1.16, e = T0.at((baby ? 27 : 29) * n, baby ? -95 : -96, k), z = P => P.map(([x, y, c]) => (c ? [x * n, y, 1] : [x * n, y]));
  e.piece(ell(0, 0.4, 10.4, 9.2, 0, 14), W, { v: 0, lift: 0.8, edge: 0.4, tk: 0.2 }); e.hole(z([[-8.6, -3.4, 1], [8.8, -2.6, 1], [7, 4.4], [0, 7.4], [-6.8, 4.2]]), q => { q.flat(ell(0, 0, 12, 12), C.copper, { v: 0.3, cut: 0, tk: 0 }); q.flat(ell(3 * n, 0.4, 6.2, 4.2, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 1, cut: 0 });
  e.piece(z([[-11, -3.4], [-7, -10.6], [1, -12], [8, -8.6], [11.4, -2.2], [0, -3.2]]), S, { v: 0.6, lift: 1, edge: 0.5, tk: 0.3 }); e.slit(z([[-11.4, -3.6], [0, -3.2], [12, -2.2]]), 3.4);
  T0.slit(m([[62, -83.4], [46, -83], [30, -83.2], [19, -80], [14, -75]]), 4);
};
KIT.thing('common.walkers', { seed: 1225, frames: [0, 1].flatMap(coat => [0, 1].map(hop => ({ coat, hop }))) }, (h, o) => side(h, o));
KIT.thing('common.baby', { seed: 77, frames: [1, -1].flatMap(n => [0, 1].map(hop => ({ n, hop }))) }, (h, o) => side(h, { ...o, baby: 1 }));
// what castbake presses besides the usual sets. px: the longer side, in css px on a page 1920 wide, those of the far cut for a telephone with three dots a px
{ const long = id => { const b = KIT.box(id); return Math.max(b[2] - b[0], b[3] - b[1]); }; let list = null;
  Object.defineProperty(COMMON, 'extra', { enumerable: true, get: () => list || (list = [['common.fall', 0.9], ['common.fall.far', 0.42], ['common.prince', 0.62], ['common.prince.far', 0.34], ['common.prince.wet', 0.62], ['common.prince.wet.far', 0.34], ['common.walkers', 0.7], ['common.baby', 0.43]].map(([id, k]) => ({ id, px: Math.round(long(id) * k * 10) / 10 }))) }); }
})(typeof self !== 'undefined' ? self : globalThis);
