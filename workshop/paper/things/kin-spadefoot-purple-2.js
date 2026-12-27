/* THE PURPLE FROG. It would rather nobody looked, so it has turned half away. What CAST is: cast.js. What it shares with four others: kin-goliath-0.js (FIVE). The spadefoot: kin-spadefoot-purple.js.
   One bloated cushion, twice as wide as high, without shoulders and without a neck. Its narrow end, at the left and in the same violet, is the head: a cone that turns up at the tip, and on the tip the pale knob. Two tiny eyes close
   behind it, the small mouth under it with hanging corners, and round it all one clear cut edge. Four short spades come out from under the belly, at the bottom and sideways.
   It has been an ape before this: a pale bare face let into a dark mass, broad shoulders, and long arms that came down in front of the chest. So: no plate of another colour in the face, no elbow above the line of the belly, and only a
   low strip of the belly. Before that it was a stone, and a piece of liver. No warts, no shine, no sac, no fold that could be a second face                                    */
(function (root) {
'use strict';
const K = root.PAPERKIT, { ell, curve, lerp, clamp, band } = K, { arm, fingers, sheet } = root.LIMBS, { put, limb } = root.KIN, C = root.COLOURS, CAST = root.CAST, F = root.FIVE;
const P = { S: '#7a566c', D: '#573a50', B: '#94707c', J: '#6a4a5f', L: '#cdbcc0', PEARL: '#f3e8dc', TIP: '#d3b9b6', E: '#e2b257', SPADE: '#e4dad2' };
const KNOB = [-70, -92.6], M = {
  up: 5, eyes: [[-47, -100.8, 4.5, 4.9, 4], [-24.4, -93.4, 5.1, 5.5, -4]], dome: [8, 4], ball: 0.62,
  mouth: F.mouth({ line: [[-32, -63.4], [-26, -67.6], [-6, -70.2], [12, -66.8], [20, -62]], deep: 17, spout: 15, spit: 0.1, chin: 6.4, thick: 7, arch: 11, drop: 0, crack: 8.6, wide: 1.06, seed: 26 }),
  head: { left: [[-39, -68.4], [-52, -75.4]], top: [[-65, -83], [-73.4, -89.6], [-74.4, -96.6], [-67.6, -99.4], [-57, -100], [-50.4, -105.8], [-41, -107.6], [-22, -108.6], [-4, -104.4], [11, -94], [21, -81]], right: [[26, -70], [24, -61.4]] }
};
// a full cheek: the same head, swollen behind the corner of the mouth
const FULL = { left: [[-37, -61], [-47, -65.6], [-55, -75.4]], right: [[37, -77], [41, -66], [36.4, -57], [27, -54.6]] };
const LOAF = [[-36, 4], [-66, 1], [-82, -12], [-84, -31], [-73, -48], [-54, -60], [-46, -76], [-36, -95], [-12, -105], [22, -109], [60, -106], [93, -91], [114, -63], [118, -32], [105, -4], [70, 5], [20, 6]];
const SAGS = [[-30, 26], [-54, 12], [-69, -10], [-73, -34], [-65, -51], [-52, -62], [-46, -78], [-36, -96], [-12, -106], [20, -110], [54, -106], [82, -90], [100, -62], [104, -30], [94, -4], [72, 18], [44, 31], [6, 34]];
// a hand that digs: a palm like the blade of a spade, short stubs with pale tips
const stubs = (x, y, L, few, palm) => fingers(x, y, F.thick(L, few), 'blunt', { palm });
const tipped = (h, A, x, y, L, v, few) => h.on(A, () => { for (const [a, l, w] of L) { const c = Math.cos(a * K.D), n = Math.sin(a * K.D), q = w * (few ? 0.9 : 0.62), at = (d, e) => [x + c * d - n * e, y + n * d + c * e, 1], i = l - (few ? 5 : 2.4); h.flat([at(i, -q), at(l + 12, -q), at(l + 12, q), at(i + 0.8, q)], P.TIP, { v, tk: 0.2, cut: 0.3 }); } });
const paw = (h, i, few) => { const x = i ? 66 : -26, s = i ? 1 : -1, v = i ? 0.1 : -0.3, L = i ? [[8, 13, 7, 6, 0], [38, 14, 7, 6, 0], [72, 12, 7, 6, 0]] : [[172, 13, 7, 6, 0], [142, 14, 7, 6, 0], [108, 12, 7, 6, 0]], Q = put(h, sheet(arm([[x - s * 14, -7], [x, 0]], [16, 13]), stubs(x, 1, L, few, 6.4)), P.D, v, 1.3); tipped(h, Q, x, 1, L, v, few); };

const draw = (h, o, to) => {
  const s = F.shape({ ...o, full: [0, 0] }, { ...M, head: { ...M.head, ...(o.full[0] > 0.5 ? { left: FULL.left } : {}), ...(o.full[1] > 0.5 ? { right: FULL.right, top: [...M.head.top.slice(0, -2), [14, -95.6], [27, -86.6]] } : {}) } }), { t, shut } = s, few = o.far, air = o.legs, d = air === 1 ? -4 : 4, chalk = { tex: 'chalk' };
  if (air && to('legs')) { const e = air === 1 ? -1 : 1; for (const [x, k, v, L] of [[-24, -1, -0.35, [[124, 13, 7.6, 6.6], [96, 17, 7.6, 6.6], [66, 14, 7.6, 6.6]]], [58, 1, 0, [[114, 14, 7.6, 6.6], [84, 17, 7.6, 6.6], [56, 13, 7.6, 6.6]]]]) { const X = x + k * 5 + e * 5, Q = L.map(([a, ...r]) => [a - e * 9, ...r]), G = put(h, sheet(arm([[x, 12], [x + k * 8 + e * 2, 27], [X, 40]], F.stout([32, 27, 18], few)), stubs(X, 42, Q, few, 8.6)), P.D, v, 1.8); tipped(h, G, X, 42, Q, v, few); } }
  if (!air) { if (to('toeL')) paw(h, 0, few); if (to('toeR')) paw(h, 1, few); }
  if (to('back')) { const b = put(h, air ? SAGS : LOAF, P.S, -0.1, 2.8, { turn: 13, soft: 0.4 }); // the cushion: dark at the lower left, under the head, and a broad plane on its back that faces the Moon
    h.on(b, () => { h.flat([[-120, -50], [-76, -42], [-62, -27], [-30, -17], [30, -14], [80, -17], [150, -10], [150, 50], [-120, 50]], P.S, { v: -0.45 }); h.flat([[16, -130], [34, -100], [62, -94], [84, -77], [97, -50], [98, -20], [150, -12], [150, -130]], P.S, { v: 0.36 }); }); }
  if (to('belly')) { const a = o.breath, f = put(h, (q => q.map(([x, y]) => [18 + (x - 18) * (1 + 0.03 * a), y + (y > -1 ? 0.8 : -1.6) * a]))(air ? [[-40, 19], [-34, 5], [-14, -7], [16, -12], [48, -8], [70, 4], [76, 14], [44, 31], [6, 34], [-30, 26]] : [[-58, 1.4], [-40, -8], [-10, -13.4], [24, -15], [60, -11.4], [88, -0.4], [70, 5], [20, 6], [-36, 4]]), P.B, air ? -0.3 : -0.1, 1, chalk); }
  if (to('arms')) { const A = (line, w, x, y, L, v) => tipped(h, limb(h, line, F.stout(w, few), stubs(x, y, L, few, 12), P.S, v, { lift: 1.8 }), x, y, L, v, few), q = [10, 9];
    if (air) { A([[-58, -12], [-68, -4], [-69 + d, 8]], [22, 23, 20], -69 + d, 9, [[58 - d, 14, ...q], [92 - d, 17, ...q], [126 - d, 14, ...q]], -0.1); A([[89, -8], [97, -2], [97 + d, 9]], [22, 23, 20], 97 + d, 10, [[54 - d, 14, ...q], [88 - d, 17, ...q], [122 - d, 14, ...q]], 0.2); }
    else { A([[-60, -8], [-70, -7], [-79, -2]], [15, 19, 21], -80, -1.4, [[211, 15, ...q], [181, 18, ...q], [151, 17, ...q], [118, 13, ...q]], -0.05); A([[94, -8], [104, -7], [113, -2]], [15, 19, 21], 114, -1.4, [[-31, 15, ...q], [-1, 18, ...q], [29, 17, ...q], [62, 13, ...q]], 0.25); } }
  if (to('jaw')) F.jaw(h, s, M, { J: P.J, S: null, lip: null, deep: 7.4, few, o: { full: 0.5, v: -0.15 } });
  if (!shut && to('inside')) F.inside(h, s, M, P.L, few);
  if (!shut && to('shade')) CAST.shade(h, s.hole, 3.6);
  if (to('head')) { const u = q => q.map(s.move), hd = put(h, s.head, P.S, 0.24, shut ? [4, -60, -90, 1.6, 26, -90] : [2, -60, -90, 1.4, 26, -90]);
    h.on(hd, () => { h.flat(u([[-100, -84], [-66, -84], [-44, -80], [-20, -82], [4, -78], [40, -66], [40, -40], [-100, -40]]), P.S, { v: -0.24 }); h.flat(u([[-90, -120], [-66, -92], [-50, -91], [-36, -98], [-18, -102], [4, -100], [30, -120]]), P.S, { v: 0.6 }); });
    if (shut) F.seam(h, M, few ? 4.4 : 2.8, 2.4, 3.4, few); else F.corners(h, s, P.D, 0.8);
    // the knob, and beside it the one nostril that can be seen
    const y = s.up(KNOB[1]); put(h, ell(KNOB[0], y, few ? 8.8 : 6.6, few ? 8 : 5.8, -24, 14), P.PEARL, 0.2, 1.6, { cut: 0.3, tk: 0.2 }); if (!few) h.flat(ell(-59.4, y + 0.4, 1.9, 1.3, 20, 8), C.black, { flat: 1, cut: 0, tk: 0 }); }
  const holes = to('eyes') ? CAST.eyes(h, o, s.eyes.map(e => (few ? F.few(e, 1.62) : e)), { skin: P.S, iris: P.E, v: 0.3, pouch: 0, pupil: 'dot', cut: few ? 3.4 : 1.7, fold: P.D }) : [];
  if (!shut && to('lip')) F.lip(h, s, P.L);
  return F.answer(s, holes);
};

// its warts, in the order in which they are earned: castwarts.js --seed 5
const WARTS = [
  [-0.7, -93.6, 2.6, 21, 1], [16.8, -75.4, 4.2, 18, 1], [-57.4, -85.9, 2, 23, 1], [-13.3, -81, 2.8, 14, 1], [1.4, -78.2, 3.8, 19, 1], [87.5, -36.2, 1.8, 16, 0], [-35.7, -15.2, 3.2, 9, 0], [74.9, -90.8, 2.9, 21, 0], [37.1, -23.6, 3.5, 13, 0], [-68.6, -43.9, 1.6, 11, 0],
  [-4.2, -39, 4, 6, 0], [49.7, -55.8, 2.6, 8, 0], [101.5, -68.4, 2, 23, 0], [42, -97.8, 2.7, 14, 0], [-35, -57.9, 2, 11, 0], [64.4, -19.4, 1.8, 16, 0], [113.4, -39.7, 2, 23, 0], [49.7, -92.2, 1.7, 11, 0], [-64.4, -11.7, 1.8, 11, 2], [-60.9, -47.4, 1.9, 11, 0],
  [-9.8, -46, 1.7, 16, 0], [-1.4, -47.4, 1.6, 17, 0], [-6.3, -81.7, 1.6, 22, 1], [12.6, -20.1, 2.5, 15, 0], [66.5, -95, 2, 23, 0], [101.5, -11.7, 2, 16, 2], [-43.4, -17.3, 1.7, 10, 0], [23.1, -46.7, 1.7, 16, 0], [75.6, -61.4, 1.9, 10, 0], [20.3, -102.7, 1.9, 17, 0],
  [-72.1, -39, 2.5, 8, 0], [-11.9, -30.6, 1.7, 17, 0], [91.7, -27.8, 1.9, 16, 0], [82.6, -87.3, 1.8, 23, 0], [59.5, -75.4, 1.9, 10, 0], [9.1, -76.8, 2.1, 23, 1], [58.8, -53.7, 1.8, 11, 0], [-36.4, -37.6, 1.5, 11, 0], [25.2, -80.3, 1.7, 11, 0], [58.8, -36.2, 2, 10, 0],
  [-60.2, -41.1, 1.6, 11, 0], [32.9, -62.8, 1.9, 11, 0], [99.4, -50.9, 2, 23, 0], [79.1, -33.4, 1.5, 17, 0], [46.9, -63.5, 1.7, 11, 0], [41.3, -87.3, 2.7, 15, 0], [79.1, -82.4, 1.9, 22, 0], [86.1, -43.2, 2.9, 14, 0], [36.4, -100.6, 2, 22, 0], [-25.9, -20.1, 2.6, 8, 0],
  [-58.1, -25.7, 1.7, 10, 0], [83.3, -12.4, 1.7, 4, 0], [-14, -91.5, 2, 22, 1], [53.2, -47.4, 1.8, 11, 0], [-39.2, -25, 2.7, 15, 0], [29.4, -27.1, 2.8, 9, 0], [-7.7, -99.2, 2.6, 20, 1], [-79.1, -22.2, 2, 10, 0], [-33.6, -101.3, 1.6, 29, 1], [8.4, -84.5, 1.8, 22, 1],
  [6.3, -90.8, 3.1, 20, 1], [27.3, -75.4, 1.5, 10, 0], [99.4, -76.1, 1.9, 23, 0], [45.5, -23.6, 1.8, 17, 0], [-2.8, -17.3, 1.5, 16, 0], [37.8, -41.1, 2.6, 14, 0], [97.3, -62.1, 1.5, 22, 0], [-19.6, -56.5, 2, 11, 0]];

CAST.kind('purple', draw, {
  seed: 3301, big: 1, wide: 165, lid: 0.34, eyes: M.eyes, pupil: 'dot', mouth: { corners: [M.mouth.roof[0][0].slice(0, 2), M.mouth.roof[0][6].slice(0, 2)], root: [-6, -43] }, nose: [KNOB[0], KNOB[1], 8], belly: [20, -44, 60, 34], hat: [-12, -106, -3, 0.8], pad: 116, water: -80,
  ankles: [[-22, 0, 6], [62, 0, 6]], skin: P.S, marks: [P.D], farwide: 50, warts: WARTS, down: F.lowered([[[-100, -16, -58, 8], [-74, -12, -58, 8]], [[94, -16, 140, 8], [88, -8, 104, 8]], [[-90, -62, -52, -14], [-74, -58, -50, -14]], [[84, -100, 124, -10], [78, -92, 104, -14]]])
});
F.smaller('purple', 0.4);
F.lids('purple', { half: 0.26, all: 0.2, lick: 0.2, open: 0.2 });
// a short peg out of a small mouth
F.tongue('purple', draw, M, P.L, { look: [-0.6, -1], rise: 8, flyk: 0.36, path: [[0, 0], [-2.4, -8], [-4, -17], [-3.6, -28], [0, -39.4], [5.6, -50.4], [10, -62], [10.6, -73.6], [7, -84.4], [-1, -92.8], [-12, -98.4], [-24, -100.6]], width: [26, 16, 12, 10, 8.6, 8.4, 8.6, 9.2, 10.4, 12.6, 16.4, 20], home: { path: [[0, 0], [0.4, -5.6], [1.4, -8.6], [3.4, -11]], width: [27, 19, 17.4, 16.4], flyk: 0.165 } });

/* THE MUD the two of them live in. (0, 0) is the line of the water; 164 wide and 40 high for an animal of 100 units. mud.heap lies behind it, mud.lip over it, so its picture ends in the mud and shows no cut edge there.
   The purple frog is wider, and turned half away: its heap is the same one, 1.36 times as large and 17 units further to the right ("mud" in the .data.json: heap, x, steps).
   mud.bits: four clods that fly. mud.z: a letter cut from paper, twice */
const MUD = { D: '#4b3a2a', M: '#6a5340', L: '#836a50' };
root.KIT.thing('mud.heap', { seed: 611, box: [-90, -28, 90, 28] }, h => { const b = put(h, [[-81, 2], [-70, -10], [-46, -16], [-14, -19.4], [22, -18.6], [52, -15], [73, -9], [82, 3], [68, 13], [34, 18], [-10, 20], [-52, 16], [-74, 10]], MUD.D, 0, 2.2, { tex: 'chalk' }); h.on(b, () => { h.flat([[-52, -8], [-20, -13], [24, -13], [60, -8], [70, 1], [30, 6], [-30, 6], [-62, 1]], MUD.D, { v: -0.7, tex: 'chalk' }); }); });
root.KIT.thing('mud.lip', { seed: 612, box: [-90, -28, 90, 28] }, h => { const b = put(h, [[-81, 2], [-76, -6], [-64, -3], [-49, 1], [-33, -1.4], [-14, 3], [8, 1], [27, 4], [46, 0], [62, 1.4], [76, -5], [82, 3], [68, 13], [34, 18], [-10, 20], [-52, 16], [-74, 10]], MUD.M, 0.1, 1.8, { tex: 'chalk' }); h.on(b, () => { h.flat([[-90, 4], [-50, 9], [-8, 12], [40, 10], [90, 4], [90, 30], [-90, 30]], MUD.D, { v: 0.05, tex: 'chalk' }); for (const [x, y, l, a] of [[-44, 5, 9, 6], [16, 8, 11, 2], [55, 5.6, 7, -8]]) h.flat(ell(x, y, l, 2, a, 12), MUD.L, { v: 0.1, tk: 0.3 }); }); });
root.KIT.thing('mud.bits', { seed: 613, box: [-10, -10, 10, 10], frames: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 3 }], coats: { a: { n: 0 }, b: { n: 1 }, c: { n: 2 }, d: { n: 3 } } }, (h, a) => { const Q = [[[-7, 1, 1], [-3, -6], [4, -5], [7.4, 1, 1], [2, 6], [-4, 5]], [[-5, -3], [2, -6, 1], [6, 0], [1, 5, 1], [-5, 3]], [[-8, 2], [-2, -3, 1], [6, -4], [8, 1, 1], [0, 4]], [[-3, -4, 1], [3, -3], [4, 3, 1], [-3, 4]]][a.n || 0]; put(h, Q, a.n % 2 ? MUD.M : MUD.D, 0.1, 1.2, { tex: 'chalk' }); });
root.KIT.thing('mud.z', { seed: 614, box: [-12, -13, 12, 13], frames: [{ n: 0 }, { n: 1 }], coats: { a: { n: 0 }, b: { n: 1 } } }, (h, a) => put(h, a.n ? [[-7, -8, 1], [7.4, -9, 1], [8, -4.6, 1], [-0.6, 4.6, 1], [7.6, 3.8, 1], [7, 8.6, 1], [-8, 9, 1], [-7.4, 4.6, 1], [0.8, -4.2, 1], [-7, -3.8, 1]] : [[-7.6, -9, 1], [7, -8, 1], [7.6, -4, 1], [-1.4, 4, 1], [8, 4.6, 1], [7.4, 9, 1], [-7.6, 8.2, 1], [-8, 4, 1], [1.2, -4, 1], [-7, -4.6, 1]], '#efe5c6', 0.1, 1.4, { tex: 'chalk' }));
CAST.KINDS.purple.extra = [['mud.heap', 1.9], ['mud.lip', 1.9], ['mud.bits', 1.49], ['mud.z', 1.49]].map(([id, k]) => { const b = root.KIT.THINGS[id].box; return { id, px: Math.round(k * Math.max(b[2] - b[0], b[3] - b[1])) }; });
})(typeof self !== 'undefined' ? self : globalThis);
