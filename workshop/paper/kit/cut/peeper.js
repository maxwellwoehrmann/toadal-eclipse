/* SPRING PEEPERS. A pear with a stern brow: a pale wedge down the nose between two dark bands, an X on the back, beads for finger tips, and a voice.
     peeper0  the tenor: head thrown back, eyes shut, and a bubble larger than the singer
     peeper1  arms folded like a cat's paws. Not convinced
     peeper2  has turned round to look at the Moon, all of him, so that for once one sees the cross on the back */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell } = K, { fingers, sheet, arm } = root.LIMBS, { put, limb, spots, mouth, nose, chin } = root.KIN, F = root.FAMILY;
const P = { S: '#c99a63', D: '#5b3b27', W: '#efdaa9', B: '#dfbf8a', T: '#d08a4e', L: '#e6c58d', J: '#ad8350' };
const BAG = { S: '#c5ce9a', L: '#dde3b6', D: '#8a9661' }; // the skin of the bag: the frog's own yellow, blown thin over the green evening
const HAND = [[174, 20, 5.8, 4.4, -12], [134, 23, 5.8, 4.4, -8], [94, 23, 5.8, 4.4, 0], [42, 23, 5.8, 4.4, -12]], FOOT = [[206, 18, 6, 4.4, 8], [184, 26, 6, 4.4, 4], [162, 27, 6, 4.4, 0], [138, 19, 6, 4.4, -4]];
const turn = list => list.map(([a, l, w, t, b]) => [180 - a, l, w, t, -(b || 0)]), BEAD = { palm: 5.6, big: 1.2 };
const foot = (h, x, y, side, v) => put(h, sheet(arm([[x - side * 26, y], [x, y]], [11, 9]), fingers(x + side * 2, y, side < 0 ? FOOT : turn(FOOT), 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, v, 1);
/* the eye: an upright oval on the far corner of the head, copper, with a gold arc on the side of the nose. n: where the nose is */
const shutEye = (q, a, y, n, v) => { q.piece(ell(a, y, 9.4, 7.6, 12 * n, 12), P.S, { v, lift: 1, edge: 0.5, tk: 0.2 }); q.slit([[a - 9.4, y + 1 + n * 1.2], [a - 3, y + 5], [a + 4, y + 5], [a + 9.6, y + 1 - n * 1.2]], 2.3); };
function eye(h, x, y, n, o = {}) { if (h.shut) return shutEye(h, x, y, n, o.v === undefined ? 0.4 : o.v); const [gx, gy] = h.gaze || [0, 0], e = h.at(x, y, o.k || 1), m = q => q.map(p => [p[0] * n, p[1]]); e.piece(ell(0, 0, 7.8, 9.8, 0, 16), '#c98a4a', { v: 0.1, lift: 0.9, edge: 0.4, cut: 0, tk: 0.1 }); e.flat(ell(0.5 * n, 0.3, 6.5, 8.7, 0, 16), '#8f4c26', { cut: 0, tk: 0 }); e.flat(ell((o.look || 0.6) + gx * 1.7, 0.2 + gy * 1.8, 4.6, 6.2, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); e.slit(m([[4.4, -5.8], [6.4, 0], [4.6, 5.4]]), 1.5, { col: '#f3cd8b', v: 0.3 });
  e.piece(m([[-9.6, -5.4], [-7.4, -10.6], [0, -12.4], [7, -9.4], [10.4, -2.8], [6, -5.4], [-1, -7]]), P.S, { v: o.v === undefined ? 0.4 : o.v, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit(m([[-10, -5], [-4, -7.4], [3, -6.6], [11, -2]]), 2); }
/* the face from the front: 84 across, (0, 0) is the middle of the mouth. o.shut: eyes shut */
function face(h, x, y, k, o = {}) { const q = h.at(x, y, k, o.rot || 0);
  const L = o.line || [[-38, -3.4], [-20, -1.6], [0, -0.8], [20, -1.8], [39.6, -4]]; chin(q, L, o.shut ? 3.4 : 9, o.shut ? BAG.S : P.J, o.shut ? BAG.L : P.L, { low: 0.47, lift: o.shut ? 0 : 1.5, flat: o.shut }); // when he sings, his chin is part of the bubble
  const hd = put(q, [[-34.4, L[0][1] + 0.6, 1], [-36.8, L[0][1] + 3.5], [-40.8, L[0][1] + 1.6], [-43, -14], [-43, -28], [-37.4, -39], [-27, -41.6], [-15, -37.6], [0, -36.4], [15, -38], [28, -42.6], [38.6, -39.6], [44, -28], [43.8, -14], [42, L[4][1] + 1.8], [38, L[4][1] + 3.7], [35.4, L[4][1] + 0.7, 1], [20, L[3][1]], [0, L[2][1]], [-20, L[1][1]]], P.S, 0.2, 2.4);
  q.on(hd, () => { // the bands run from the nose through the eye to the shoulder, the wedge stands between them
    q.flat([[-60, -34], [-36, -31], [-22, -22], [-9, -10], [-5.4, 1], [-14, -4], [-28, -7.4], [-60, -10]], P.D, { tk: 0.4 }); q.flat([[60, -34], [37, -31], [22, -22], [9.4, -10], [5.6, 1], [14, -4], [28, -7.4], [60, -10]], P.D, { v: 0.12, tk: 0.4 });
    q.flat([[-27, -33.6], [-13, -30.6], [0, -30], [13, -30.8], [28, -34], [18, -19], [8.6, -8.4], [5.4, 1], [-5, 1], [-8, -8.4], [-17, -19]], P.W, { v: 0.1, tk: 0.3 }); q.flat([[-60, -48], [-40, -44], [-39, -30], [-43, -14], [-36, 2], [-60, 2]], P.S, { v: -0.35 }); });
  if (o.shut) { for (const [a, n, v] of [[-31, 1, 0.2], [32, -1, 0.5]]) { q.piece(ell(a, -22, 9.4, 7.6, 12 * n, 12), P.S, { v, lift: 1, edge: 0.5, tk: 0.2 }); q.slit([[a - 9.4, -21 + n * 1.2], [a - 3, -17], [a + 4, -17], [a + 9.6, -21 - n * 1.2]], 2.3); } }
  else { eye(q, -33.6, -22, 1, { v: 0.2, look: o.look }); eye(q, 34.6, -22.6, -1, { v: 0.55, look: o.look }); }
  nose(q, [-4.6, -11, 1], [5, -11.4, -1], 0.86); mouth(q, [[-38.2, L[0][1] + 2], [-34.2, L[0][1] - 0.1], L[1], L[2], L[3], [35.4, L[4][1]], [39.4, L[4][1] + 2.2]], 2.4); }

F.peeper0 = (h, o = {}) => {
  foot(h, -72, -4, -1, -0.2); put(h, sheet(arm([[46, -6], [72, -7]], [11, 9]), fingers(74, -7, [[-30, 17, 6, 4.4, -6], [-6, 25, 6, 4.4, 4], [17, 27, 6, 4.4, 4], [42, 21, 6, 4.4, 4]], 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, 0.2, 1);
  { const t = put(h, [[-44, -4], [-66, -1], [-82, -10], [-82, -28], [-70, -46], [-54, -46], [-43, -26]], P.S, -0.42, 1.8); h.on(t, () => { h.flat([[-90, -34], [-74, -42], [-64, -38], [-70, -28], [-90, -22]], P.D, { v: -0.1 }); h.flat([[-90, -14], [-70, -23], [-60, -17], [-68, -8], [-90, -2]], P.D, { v: -0.1 }); }); }
  { const t = put(h, [[44, -3], [68, 0], [85, -11], [85, -31], [72, -49], [55, -48], [43, -27]], P.S, 0.12, 1.8); h.on(t, () => { h.flat([[94, -40], [77, -47], [64, -44], [67, -35], [79, -31], [94, -29]], P.D, { v: 0.1 }); h.flat([[94, -20], [76, -23], [61, -20], [66, -11], [80, -8], [94, -8]], P.D, { v: 0.1 }); }); }
  put(h, [[-40, -4], [-54, -24], [-56, -52], [-46, -76], [-26, -88], [4, -91], [30, -86], [48, -72], [57, -50], [54, -22], [40, -4]], P.S, -0.4, 2);
  limb(h, [[-34, -58], [-54, -46], [-54, -26], [-48, -5]], [14, 14, 13, 11], fingers(-48, -3, HAND, 'bead', BEAD), P.S, -0.05, { lift: 2 }); limb(h, [[36, -58], [57, -47], [57, -27], [52, -6]], [14, 14, 13, 11], fingers(52, -4, [[4, 19, 5.8, 4.4, 10], [42, 23, 5.8, 4.4, 6], [80, 22, 5.8, 4.4, 2], [128, 23, 5.8, 4.4, 10]], 'bead', BEAD), P.S, 0.3, { lift: 2 });
  /* the bubble is larger than the singer. It is skin, blown up until it is thin: tight as a drum, pale green, and one sees through it: his chest and his arms stand behind it (a sheet of tissue paper, painted
     with a little water). The light that comes in from the upper right goes right through and gathers on the far side, below on the left, and under the chin the skin is gathered in small folds.
     No shine: a shine is for potatoes */
  const pf = o.puff === undefined ? 1 : o.puff, R = [0.6, K.lerp(-56, -33.4, pf), K.lerp(31, 58, pf), K.lerp(17, 42.6, pf)];
  if (pf < 0.98) { const t = put(h, [[-33, -56], [-40, -34], [-32, -9], [0, -2], [34, -9], [42, -34], [35, -56], [0, -60]], P.B, -0.1, 1.4, { tex: 'chalk' }); h.on(t, () => h.flat([[-60, -60], [-30, -50], [-28, -24], [-10, -10], [20, -8], [40, 0], [40, 14], [-60, 14]], P.B, { v: -0.4, tex: 'chalk' })); } h.flat(ell(R[0] - 1.6, R[1] + 2.4, R[2], R[3], -2, 40), '#06151b', { a: 0.34, tk: 0, cut: 0 });
  const b = h.flat(ell(...R, -2, 40), BAG.S, { a: 0.82, v: 0.25, tex: 'chalk', tk: 0.3, turn: 11, soft: 0.46, amp: 0.3, cut: 1 });
  const bag = q => q.map(([x, y]) => [R[0] + (x - 0.6) * R[2] / 58, R[1] + (y + 33.4) * R[3] / 42.6]);
  h.on(b, () => { h.flat(bag([[-76, -70], [-52, -54], [-50.6, -30], [-40, -9.4], [-20, 2.4], [6, 4.6], [32, -0.4], [40, 6], [10, 20], [-40, 20], [-80, 0]]), BAG.L, { v: 0.15, a: 0.85, tex: 'chalk', tk: 0.3 }); // the light that has gone through
    for (const [q, w] of [[[[-24, -72], [-30, -63], [-32.6, -54]], 1.5], [[[-12, -73], [-15.4, -62], [-16, -50]], 1.8], [[[1, -73], [1.4, -63], [0.6, -53]], 1.4], [[[14, -73], [17.6, -62], [19, -49]], 1.8], [[[26, -73], [31.4, -64], [33.6, -56]], 1.4]]) h.slit(pf > 0.98 ? q : bag(q), w, { col: BAG.D, w: t => Math.pow(1 - t, 0.6) }); });
  h.slit(K.ell(...R, -2, 72).slice(56, 72).concat(K.ell(...R, -2, 72).slice(0, 7)), 1.2, { col: BAG.L, v: 0.4, w: t => Math.pow(Math.sin(Math.PI * t), 0.5) }); // the edge on her side
  face(h, 2, -72, 0.96, pf > 0.5 ? { shut: 1, rot: 3 } : { rot: 3 }); };

F.peeper1 = (h, o = {}) => {
  foot(h, -62, -4, -1, -0.3); put(h, sheet(arm([[38, -5], [64, -6]], [11, 9]), fingers(66, -6, [[-24, 18, 6, 4.4, -6], [2, 27, 6, 4.4, 4], [28, 25, 6, 4.4, 4]], 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, 0.2, 1);
  const b = put(h, [[-54, 1], [-68, -16], [-70, -40], [-60, -62], [-42, -76], [-14, -83], [18, -82], [46, -73], [63, -56], [70, -34], [67, -12], [54, 1]], P.S, -0.35, 2); h.on(b, () => { h.flat([[30, -96], [52, -70], [60, -40], [56, 10], [90, 10], [90, -90]], P.S, { v: 0.2 }); h.flat([[-8, -90], [-4, -76], [8, -71], [20, -76], [24, -90]], P.D, { v: -0.05 }); });
  for (const s of [-1, 1]) { const t = put(h, s < 0 ? [[-44, 3], [-70, 3], [-81, -11], [-79, -32], [-68, -44], [-55, -38], [-48, -18]] : [[44, 3], [70, 3], [82, -13], [80, -34], [68, -47], [56, -40], [48, -18]], P.S, s < 0 ? -0.3 : 0.2, 1.8); h.on(t, () => { const m = q => q.map(([x, y]) => [x * s, y]), v = s < 0 ? -0.1 : 0.1; h.flat(m([[96, -31], [72, -30], [58, -25], [56, -34], [72, -40], [96, -44]]), P.D, { v }); h.flat(m([[96, -9], [70, -10], [52, -6], [51, -15], [68, -20], [96, -21]]), P.D, { v }); }); }
  put(h, [[-33, -44], [-40, -28], [-32, -9], [0, -2], [34, -9], [42, -28], [35, -45], [0, -42]], P.B, -0.1, 1.4, { tex: 'chalk' });
  // the arms: one laid over the other, the fingers look out on either side
  limb(h, [[46, -32], [50, -16], [28, -7], [-2, -8]], [15, 15, 13, 11], fingers(-6, -8, [[214, 15, 5.8, 4.4, 8], [186, 21, 5.8, 4.4, 4], [160, 21, 5.8, 4.4, 0], [132, 15, 5.8, 4.4, -6]], 'bead', BEAD), P.S, 0.3, { lift: 2 });
  limb(h, [[-44, -32], [-52, -14], [-28, -2], [4, -2]], [15, 15, 13, 11], fingers(8, -2, [[-34, 15, 5.8, 4.4, -8], [-6, 21, 5.8, 4.4, -4], [20, 21, 5.8, 4.4, 0], [48, 15, 5.8, 4.4, 6]], 'bead', BEAD), P.S, 0.05, { lift: 2.4 });
  face(h, 0, -42, 1, { line: [[-38, -2.6], [-20, -1.6], [0, -1.6], [20, -3.2], [39.6, -5.6]] }); };

/* He has turned round to look at the Moon, all of him, for a frog has no neck to turn. We stand behind him, a little to his right: he sits up on his arms, and from the rump over the back to the tip of the nose
   it is one slope that points at her. So the cross lies on the slope and leans with it, its far arms shorter than its near ones; one eye is ours, of the other one sees the lid */
F.peeper2 = (h, o = {}) => {
  // what lies behind him: the far knee with its foot, and the far arm
  foot(h, -66, -2, -1, -0.35); { const t = put(h, [[-38, 0], [-60, 1], [-74, -9], [-76, -27], [-66, -40], [-52, -40], [-40, -24]], P.S, -0.45, 1.8); h.on(t, () => { h.flat([[-90, -30], [-68, -27], [-52, -20], [-50, -28], [-64, -36], [-90, -42]], P.D, { v: -0.15 }); h.flat([[-90, -10], [-66, -10], [-48, -4], [-48, -12], [-64, -18], [-90, -20]], P.D, { v: -0.15 }); }); }
  limb(h, [[34, -58], [51, -46], [57, -26], [60, -7]], [12, 13, 12, 10], fingers(61, -5, [[-14, 18, 5.6, 4.2, 6], [18, 21, 5.6, 4.2, 4], [52, 17, 5.6, 4.2], [92, 12, 5.4, 4.2]], 'bead', { palm: 5.2, big: 1.2 }), P.S, 0.1, { lift: 1.8 });
  // back and head: one piece
  const b = put(h, [[-30, 4], [-47, -2], [-57, -17], [-57, -36], [-48, -53], [-35, -67], [-21, -80], [-9, -92], [-2, -103], [6, -110], [15, -111.6], [22, -108], [27, -110], [36, -111], [44, -106], [52, -101], [60, -95.4], [63.4, -89.6], [60, -84, 1], [50, -77.6], [42, -69], [40, -56], [42, -38], [38, -18], [24, 0], [-4, 5]], P.S, 0.04, 2.2);
  h.on(b, () => { h.flat([[-80, 14], [-80, -70], [-50, -66], [-46, -44], [-42, -24], [-28, -8], [-6, 0], [0, 14]], P.S, { v: -0.42 }); h.flat([[70, -86], [52, -80], [44, -70], [42, -56], [36, -44], [34, -24], [26, -6], [34, 12], [80, 12]], P.B, { v: 0.1 }); // his front, as far as one sees it
    h.flat([[-60, -56], [-40, -74], [-22, -90], [-10, -104], [2, -118], [30, -120], [22, -104], [6, -96], [-8, -80], [-26, -64], [-44, -48]], P.S, { v: 0.34 }); // the ridge of the back has her light on it
    // the cross: two bows back to back that touch in the middle
    h.flat(K.band([[17, -91], [9, -77], [1, -66], [-10, -57], [-25, -51]], [5.6, 7, 9, 7.4, 4.8], { ends: [1, 1] }), P.D, { v: 0.1, tk: 0.4 }); h.flat(K.band([[33, -66], [18, -65], [4, -60], [-3, -48], [-4, -31]], [5.4, 7.4, 9.4, 7.6, 5], { ends: [1, 1] }), P.D, { v: 0.02, tk: 0.4 });
    spots(h, P.D, [[-32, -34, 1.7, 1.4], [16, -44, 1.8, 1.4], [-24, -66, 1.4, 1.2], [22, -30, 1.5, 1.8], [-16, -22, 1.6, 1.3], [-42, -44, 1.3, 1.6]]);
    // the head: a bar from eye to eye, the dark band from the nose through the eye to the shoulder, the pale nose
    h.flat([[7, -106], [14, -100.4], [23, -100], [25, -105], [16, -106], [9, -111]], P.D, { v: 0.1 }); h.flat([[66, -92], [56, -94.6], [46, -97], [34, -96], [23, -90], [13, -81], [19, -75], [31, -80], [44, -86.4], [62, -86.8]], P.D, { tk: 0.4 });
    h.flat([[42, -108], [50, -103.6], [61, -97.6], [65, -92], [54, -95.4], [44, -99]], P.W, { v: 0.15 }); h.flat([[62, -86], [49, -82.4], [38, -78], [28, -73], [38, -70], [50, -74], [62, -80]], P.L, { v: 0.05 }); });
  // the near leg, folded like that of a grasshopper: foot, and the thigh over it
  put(h, sheet(arm([[-24, 0], [8, 1]], [10, 9]), fingers(12, 1, [[-20, 17, 6, 4.4, -4], [0, 26, 6, 4.4, 2], [19, 26, 6, 4.4, 4], [42, 17, 6, 4.4, 4]], 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, 0.1, 1.4);
  const t2 = put(h, [[-46, 3], [-59, -7], [-58, -22], [-44, -32], [-24, -33], [-4, -26], [11, -15], [14, -5], [4, 2], [-20, 5]], P.S, 0.1, 2.2); h.on(t2, () => { h.flat([[-80, 14], [-80, -30], [-55, -20], [-46, -6], [-24, 0], [10, 0], [20, 14]], P.S, { v: -0.32 }); for (const q of [[[-50, -40], [-42, -30], [-43, -16], [-51, -2], [-42, 1], [-33, -14], [-32, -36]], [[-27, -40], [-21, -32], [-22, -17], [-30, 6], [-21, 6], [-12, -13], [-11, -36]], [[-4, -34], [0, -25], [-2, -12], [-8, 6], [0, 6], [7, -10], [8, -26]]]) h.flat(q, P.D, { v: 0.05 }); });
  // the near arm holds him up
  limb(h, [[26, -52], [35, -38], [35, -20], [40, -4]], [14, 14, 12.4, 10], fingers(41, -2, [[-8, 17, 5.8, 4.2, 6], [26, 21, 5.8, 4.2, 4], [60, 19, 5.8, 4.2], [106, 15, 5.6, 4.2]], 'bead', { palm: 5.4, big: 1.2 }), P.S, 0.3, { lift: 2.2 });
  // the eye that is ours looks up at her
  if (h.shut) { const e = h.at(34.6, -101.4, 1, -6); shutEye(e, 0, 0, 1, 0.6); } else { const [gx, gy] = h.gaze || [0, 0], e = h.at(34.6, -101.4, 1, -6); e.piece(ell(0, 0, 9.4, 9.2, 0, 16), '#c98a4a', { v: 0.1, lift: 0.9, edge: 0.4, cut: 0, tk: 0.1 }); e.flat(ell(0.3, 0.3, 8, 7.8, 0, 16), '#8f4c26', { cut: 0, tk: 0 }); e.flat(ell(2 + gx * 1.8, -1.4 + gy * 1.4, 5.4, 5, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); e.piece([[-11, -3], [-8.6, -9.6], [-1, -12.6], [7, -10.8], [11.6, -5], [6, -7.2], [-4, -6.8]], P.S, { v: 0.6, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit([[-11.2, -2.6], [-4, -6.8], [5, -7.2], [12, -4.6]], 2); }
  h.piece([[4, -105], [6, -111.6], [13, -114.4], [20, -111.6], [22, -106], [13, -108.6]], P.S, { v: 0.5, lift: 0.7, edge: 0.4, tk: 0.2 }); // the lid of the other one
  h.flat(ell(57.4, -93.8, 1.3, 1, 0, 7), C.black, { flat: 1, cut: 0, tk: 0 }); h.slit([[60.6, -87], [49, -83.4], [38, -79], [29.6, -74.6]], 2.2); };
})(typeof self !== 'undefined' ? self : globalThis);
