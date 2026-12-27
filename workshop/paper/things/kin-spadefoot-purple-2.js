/* THE PURPLE FROG. It would rather nobody looked. What CAST is: cast.js. What it shares with four others: kin-goliath-0.js (FIVE). The spadefoot: kin-spadefoot-purple.js.
   A bloated dark loaf with a shallow dent on top, pushed up on two bowed arms thicker than anybody else's. Lying down it was a stone, or a piece of liver. High up in the middle of it, and far too small for it, a pale pointed face:
   a grey plate, two tiny eyes in pale rings, a pearl on the tip, and under the pearl a mouth whose corners hang like an awning. No warts, no shine, no sac, and no folds on the belly: three of them had been a second
   face, and that one was pleased                                                              */
(function (root) {
'use strict';
const K = root.PAPERKIT, { ell, curve, lerp, clamp, band } = K, { arm, fingers, sheet } = root.LIMBS, { put, limb } = root.KIN, C = root.COLOURS, CAST = root.CAST, F = root.FIVE;
const P = { S: '#7a566c', D: '#573a50', B: '#94707c', F: '#a697a6', J: '#7d6474', L: '#cdbcc0', PEARL: '#f0e4d8', TIP: '#d3b9b6', RING: '#d9cdd0', E: '#e2b257', SPADE: '#e4dad2' };
const M = {
  up: 5, eyes: [[-20.4, -87.4, 4.7, 5.3, 6], [22.2, -88, 4.8, 5.4, -6]], dome: [8, 4], ball: 0.62,
  mouth: F.mouth({ line: [[-18.6, -61.4], [-14, -65], [0.6, -67.8], [15, -65.4], [20, -62.2]], deep: 18, spout: 21, chin: 6, thick: 6.4, arch: 7.6, drop: 2, crack: 7.4, wide: 1.06, seed: 26 }),
  head: { left: [[-20, -59.4], [-23, -61], [-25, -69.6]], top: [[-30.4, -80], [-32, -90], [-27.4, -99], [-15, -103.6], [1.2, -101.4], [17.4, -104.2], [29.6, -99.6], [34, -90.4]], right: [[32.4, -80], [27, -70], [24.6, -61.8], [21.4, -60]] }
};
const LOAF = [[-50, -6], [-68, -24], [-77, -52], [-75, -82], [-62, -104], [-42, -117], [-20, -119.4], [3, -115.8], [22, -118.6], [44, -117.4], [66, -106], [79, -83], [81, -52], [71, -23], [52, -6], [0, -2]];
const SAGS = [[-34, 24], [-54, 10], [-68, -12], [-75, -46], [-73, -82], [-61, -104], [-42, -117], [-20, -119.4], [3, -115.8], [22, -118.6], [44, -117.4], [65, -106], [77, -83], [79, -46], [72, -11], [57, 11], [37, 25], [0, 31]];
// pale tips on short stubs
const stubs = (x, y, L, few, palm) => fingers(x, y, F.thick(L, few), 'blunt', { palm });
const paw = (h, i, few) => { const s = i ? 1 : -1, x = i ? 78 : -75, v = i ? 0 : -0.4, H = stubs(x, -1, i ? [[-8, 15, 7, 6, 0], [16, 17, 7, 6, 0], [44, 13, 7, 6, 0]] : [[188, 14, 7, 6, 0], [164, 17, 7, 6, 0], [136, 13, 7, 6, 0]], few, 7), Q = put(h, sheet(arm([[x - s * 18, -8], [x, -3]], [18, 14]), H), P.D, v, 1.3); root.KIN.tips(h, Q, H.map((q, j) => (j ? ell(...ends(x, -1, i ? [[-8, 15], [16, 17], [44, 13]] : [[188, 14], [164, 17], [136, 13]])[(j - 1) % 3], 5, 5, 0, 9) : q)), P.TIP, v); put(h, [[x - s * 1, 4], [x + s * 1, 0.6], [x + s * 6, 0.4], [x + s * 8.6, 3.6], [x + s * 5, 6.4], [x + s * 1, 6.6]], P.SPADE, v + 0.1, 1.1); };
const ends = (x, y, L) => L.map(([a, l]) => [x + Math.cos(a * K.D) * l, y + Math.sin(a * K.D) * l]);
const tipped = (h, A, x, y, L, v, few) => h.on(A, () => { for (const [u, w] of ends(x, y, L)) h.flat(ell(u, w, few ? 7 : 5.6, few ? 7 : 5.6, 0, 9), P.TIP, { v, tk: 0.2, cut: 0.3 }); });

const draw = (h, o, to) => {
  const s = F.shape(o, M), { t, shut } = s, few = o.far, air = o.legs, d = air === 1 ? -4 : 4, chalk = { tex: 'chalk' };
  if (air && to('legs')) { const e = air === 1 ? -1 : 1; for (const [x, k, v, L] of [[-44, -1, -0.35, [[120, 13, 7, 6], [96, 19, 7, 6], [70, 14, 7, 6]]], [48, 1, 0, [[112, 14, 7, 6], [86, 19, 7, 6], [62, 13, 7, 6]]]]) { const X = x + k * 2 + e * 7, Q = L.map(([a, ...r]) => [a - e * 9, ...r]), G = put(h, sheet(arm([[x, 6], [x + k * 8 + e * 2, 24], [x + k * 3 + e * 5, 42], [X, 53]], F.stout([26, 20, 12, 12], few)), stubs(X, 54, Q, few, 6.4)), P.D, v, 1.8); tipped(h, G, X, 54, Q, v, few); } }
  if (!air) { if (to('toeL')) paw(h, 0, few); if (to('toeR')) paw(h, 1, few); }
  if (to('back')) { const b = put(h, air ? SAGS : LOAF, P.S, -0.22, 2.8, { turn: 13, soft: 0.4 }); // the loaf: dark at the lower left, and on each hump a plane that faces the Moon
    h.on(b, () => { h.flat([[-100, -130], [-64, -114], [-68, -82], [-59, -50], [-40, -26], [-34, 40], [-100, 40]], P.D, { v: 0 }); h.flat([[14, -136], [21, -113], [39, -114], [58, -104], [69, -81], [71, -52], [62, 40], [120, 40], [120, -136]], P.S, { v: 0.34 }); h.flat([[-66, -136], [-58, -106], [-41, -114], [-20, -116], [2, -112.6], [14, -106], [-6, -107], [-27, -109.6], [-46, -102], [-59, -88], [-71, -88]], P.S, { v: 0.22 }); }); }
  if (to('belly')) { const a = o.breath, f = put(h, (q => q.map(([x, y]) => [x * (1 + 0.05 * a), y + (y > -40 ? 1.4 * a : 0)]))(air ? [[-32, -70], [-42, -50], [-46, -22], [-40, 6], [-23, 30], [2, 37], [27, 31], [43, 9], [50, -21], [46, -50], [36, -71]] : [[-32, -70], [-42, -54], [-47, -34], [-41, -14], [-22, -2], [3, 1], [28, -2], [45, -13], [51, -33], [46, -54], [36, -71]]), P.B, -0.1, 1.8, chalk);
    h.on(f, () => h.flat(air ? [[-80, -90], [-26, -62], [-33, -22], [-23, 6], [3, 18], [36, 9], [80, -10], [80, 50], [-80, 50]] : [[-80, -90], [-26, -60], [-32, -36], [-20, -18], [6, -10], [38, -17], [80, -24], [80, 20], [-80, 20]], P.B, { v: -0.42, ...chalk })); }
  if (to('arms')) { const w = F.stout([27, 32, 30, 25], few);
    if (air) { const LR = [[50 - d, 13, 10, 8.4], [76 - d, 17, 10.4, 8.6], [103 - d, 17, 10.4, 8.6], [132 - d, 12, 10, 8.4]], LL = [[48 - d, 12, 10, 8.4], [75 - d, 17, 10.4, 8.6], [102 - d, 18, 10.4, 8.6], [130 - d, 13, 10, 8.4]], r = limb(h, [[55, -58], [76, -46], [79 + d * 0.4, -22], [74 + d, 0]], F.stout([26, 30, 25, 19], few), stubs(74 + d, 2, LR, few, 10), P.S, 0.18, { lift: 2.8 }), l = limb(h, [[-51, -57], [-72, -45], [-75 + d * 0.4, -22], [-71 + d, -1]], F.stout([26, 30, 25, 19], few), stubs(-71 + d, 1, LL, few, 10), P.S, -0.12, { lift: 3 }); tipped(h, r, 74 + d, 2, LR, 0.2, few); tipped(h, l, -71 + d, 1, LL, 0, few); }
    else { // two brackets, wider apart than the loaf. It has pushed itself up on them, and the hands are turned in
      const LR = [[176, 15, 10, 8.4, 0], [132, 18, 10.4, 8.6, 0], [88, 17, 10.4, 8.6, 0], [34, 15, 10, 8.4, 0]], LL = [[4, 16, 10, 8.4, 0], [48, 19, 10.4, 8.6, 0], [92, 17, 10.4, 8.6, 0], [150, 14, 10, 8.4, 0]], r = limb(h, [[56, -56], [82, -44], [83, -22], [64, -3]], w, stubs(60, 0, LR, few, 12), P.S, 0.18, { lift: 2.8 }), l = limb(h, [[-52, -55], [-79, -42], [-80, -21], [-60, -2]], w, stubs(-56, 1, LL, few, 12), P.S, -0.12, { lift: 3 });
      tipped(h, r, 60, 0, LR, 0.2, few); tipped(h, l, -56, 1, LL, 0, few); } }
  if (to('jaw')) F.jaw(h, s, M, { J: P.J, S: P.F, lip: null, deep: 7.4, few, o: { full: 0.5, v: -0.15 } });
  if (!shut && to('inside')) F.inside(h, s, M, P.L, few);
  if (!shut && to('shade')) CAST.shade(h, s.hole, 3.6);
  if (to('head')) { const u = q => q.map(s.move), hd = put(h, s.head, P.F, 0.12, shut ? [3.4, 0, -66, 1, 0, -100] : [0.4, 0, -72, 1, 0, -100]); // it stands out furthest at the tip
    h.on(hd, () => { h.flat(u([[-60, -40], [-60, -120], [-17, -112], [-15, -98], [-25, -86], [-17, -72], [-8, -50]]), P.F, { v: -0.3 }); h.flat(u([[27, -120], [28, -101], [28, -84], [22, -68], [22, -50], [60, -50], [60, -120]]), P.F, { v: 0.5 }); h.flat(u([[-12, -102], [-7, -90], [-5, -78], [7, -78], [9.6, -90], [14, -102], [2, -106]]), P.F, { v: 0.42 }); });
    for (const [i, x, y] of [[0, -20.4, -87.2], [1, 22.2, -87.8]]) h.flat(ell(x, s.up(y) + 3 * o.sink[i], few ? 9.4 : 7.6, few ? 9.8 : 8.2, 0, 14), P.RING, { v: i ? 0.2 : -0.1, tk: 0.2, cut: 0.4 });
    if (shut) F.seam(h, M, few ? 4.4 : 2.7, 2.2, 3, few); else F.corners(h, s, P.D, 0.8);
    // the pearl rests on the lip, and beside it the two nostrils
    const y = shut ? -71.8 : s.up(-72.6) - 1.2 * t; put(h, ell(0.8, y, few ? 7.6 : 6, few ? 6.4 : 5, 0, 14), P.PEARL, 0.1, 1.6, { cut: 0.3, tk: 0.2 }); if (!few) for (const [x, a] of [[-8.6, -30], [10.4, 30]]) h.flat(ell(x, y - 2.4, 1.6, 1, a, 8), C.black, { flat: 1, cut: 0, tk: 0 }); }
  const holes = to('eyes') ? CAST.eyes(h, o, s.eyes.map(e => (few ? F.few(e, 1.42) : e)), { skin: P.F, iris: P.E, v: 0.3, pouch: 0, pupil: 'dot', cut: few ? 3.4 : 1.7, fold: P.D }) : [];
  if (!shut && to('lip')) F.lip(h, s, P.L);
  return F.answer(s, holes);
};

// its warts, in the order in which they are earned: castwarts.js --seed 5
const WARTS = [
  [70.7, -55.1, 2.6, 15, 2], [-84, -27.1, 4.2, 6, 2], [-49, -62.8, 2, 11, 2], [84.7, -13.8, 2.8, 20, 2], [91.7, -41.1, 3.8, 13, 2], [8.4, -97.1, 1.8, 40, 1], [-39.2, -111.1, 3.2, 15, 0], [57.4, -105.5, 2.9, 15, 0], [-51.8, -27.1, 3.5, 31, 0], [49.7, -12.4, 1.6, 11, 0], [37.8, -78.2, 4, 6, 0], [-62.3, -91.5, 2.6, 20, 0],
  [71.4, -83.1, 2, 23, 0], [-73.5, -54.4, 2.7, 2, 2], [33.6, -112.5, 2, 11, 0], [-14.7, -109.7, 1.8, 16, 0], [-36.4, -85.2, 2, 11, 0], [-74.9, -48.1, 1.7, 5, 2], [63.7, -31.3, 1.8, 17, 0], [-53.2, -34.8, 1.9, 35, 0], [53.2, -19.4, 1.7, 10, 0], [45.5, -9.6, 1.6, 11, 0], [-50.4, -56.5, 1.6, 10, 2], [47.6, -56.5, 2.5, 9, 2],
  [-28, -111.1, 2, 23, 0], [56, -73.3, 2, 10, 0], [11.9, -90.8, 1.7, 40, 1], [-39.9, -7.5, 1.7, 34, 0], [-72.8, -74.7, 1.9, 34, 0], [-71.4, -11.7, 1.9, 17, 2], [-59.5, -30.6, 2.5, 32, 0], [47.6, -74, 1.7, 11, 0], [14, -99.2, 1.9, 40, 1], [63, -102, 1.8, 23, 0], [42, -95.7, 1.9, 10, 0], [-77.7, -18, 2.1, 11, 2],
  [-57.4, -87.3, 1.8, 11, 0], [0.7, -112.5, 1.5, 17, 0], [-74.2, -28.5, 1.7, 11, 2], [69.3, -15.9, 2, 10, 2], [38.5, -87.3, 1.6, 11, 0], [-91, -41.8, 1.9, 5, 2], [78.4, -29.2, 2, 11, 2], [-35.7, -103.4, 1.5, 11, 0], [42.7, -71.9, 1.7, 11, 0], [68.6, -73.3, 2.7, 21, 0], [51.8, -97.1, 1.9, 10, 0], [84, -45.3, 2.9, 20, 2],
  [67.9, -89.4, 2, 22, 0], [-42, -102.7, 2.6, 8, 0], [60.2, -46, 1.7, 16, 2], [92.4, -25, 1.7, 16, 2], [48.3, -111.1, 2, 22, 0], [75.6, -75.4, 1.8, 23, 0], [-48.3, -19.4, 2.7, 33, 0], [-56, -94.3, 2.8, 21, 0], [-52.5, -72.6, 2.6, 8, 0], [-37.8, -71.2, 2, 10, 0], [18.9, -113.9, 1.6, 17, 0], [-61.6, -82.4, 1.8, 10, 0],
  [-50.4, -106.2, 3.1, 20, 0], [-40.6, -67, 1.5, 10, 0], [52.5, -85.2, 1.9, 10, 0], [53.2, -34.1, 1.8, 11, 0], [-46.9, -81, 2, 11, 0], [35, -102.7, 3, 9, 0], [-16.1, -99.9, 1.6, 40, 1], [-44.1, -90.1, 2, 11, 0]];

CAST.kind('purple', draw, {
  seed: 3301, big: 1, wide: 165, lid: 0.34, eyes: M.eyes, pupil: 'dot', mouth: { corners: [M.mouth.roof[0][0].slice(0, 2), M.mouth.roof[0][6].slice(0, 2)], root: [-0.2, -42] }, nose: [0.8, -71.8, 7], belly: [2, -30, 40, 24], hat: [1, -104, 0, 0.9], pad: 100, water: -78,
  ankles: [[-66, -4, 7], [69, -4, 7]], skin: P.S, marks: [P.D, P.F], farwide: 50, warts: WARTS
});
F.smaller('purple', 0.4);
F.lids('purple', { half: 0.26, all: 0.2, lick: 0.2, open: 0.2 });
// a short peg out of a small mouth
F.tongue('purple', draw, M, P.L, { look: [-0.6, -1], rise: 8, flyk: 0.36, path: [[0, 0], [-1.6, -9], [-3.6, -19], [-4.6, -30], [-3.4, -42], [0.4, -54], [4.6, -66], [6.4, -77], [4, -87], [-3.4, -94.6], [-14, -99.4], [-26, -101.6]], width: [26, 16, 12, 10, 8.6, 8.4, 8.6, 9.2, 10.4, 12.6, 16.4, 20], home: { path: [[0, 0], [0.4, -5.6], [1.4, -8.6], [3.4, -11]], width: [27, 19, 17.4, 16.4], flyk: 0.165 } });

/* THE MUD the two of them live in. (0, 0) is the line of the water; 164 wide and 40 high for an animal of 100 units. mud.heap lies behind it, mud.lip over it, so its picture ends in the mud and shows no cut edge there.
   The purple frog holds its arms wider: its heap is the same one, 1.22 times as large.
   mud.bits: four clods that fly. mud.z: a letter cut from paper, twice */
const MUD = { D: '#4b3a2a', M: '#6a5340', L: '#836a50' };
root.KIT.thing('mud.heap', { seed: 611, box: [-90, -28, 90, 28] }, h => { const b = put(h, [[-81, 2], [-70, -10], [-46, -16], [-14, -19.4], [22, -18.6], [52, -15], [73, -9], [82, 3], [68, 13], [34, 18], [-10, 20], [-52, 16], [-74, 10]], MUD.D, 0, 2.2, { tex: 'chalk' }); h.on(b, () => { h.flat([[-52, -8], [-20, -13], [24, -13], [60, -8], [70, 1], [30, 6], [-30, 6], [-62, 1]], MUD.D, { v: -0.7, tex: 'chalk' }); }); });
root.KIT.thing('mud.lip', { seed: 612, box: [-90, -28, 90, 28] }, h => { const b = put(h, [[-81, 2], [-76, -6], [-64, -3], [-49, 1], [-33, -1.4], [-14, 3], [8, 1], [27, 4], [46, 0], [62, 1.4], [76, -5], [82, 3], [68, 13], [34, 18], [-10, 20], [-52, 16], [-74, 10]], MUD.M, 0.1, 1.8, { tex: 'chalk' }); h.on(b, () => { h.flat([[-90, 4], [-50, 9], [-8, 12], [40, 10], [90, 4], [90, 30], [-90, 30]], MUD.D, { v: 0.05, tex: 'chalk' }); for (const [x, y, l, a] of [[-44, 5, 9, 6], [16, 8, 11, 2], [55, 5.6, 7, -8]]) h.flat(ell(x, y, l, 2, a, 12), MUD.L, { v: 0.1, tk: 0.3 }); }); });
root.KIT.thing('mud.bits', { seed: 613, box: [-10, -10, 10, 10], frames: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 3 }], coats: { a: { n: 0 }, b: { n: 1 }, c: { n: 2 }, d: { n: 3 } } }, (h, a) => { const Q = [[[-7, 1, 1], [-3, -6], [4, -5], [7.4, 1, 1], [2, 6], [-4, 5]], [[-5, -3], [2, -6, 1], [6, 0], [1, 5, 1], [-5, 3]], [[-8, 2], [-2, -3, 1], [6, -4], [8, 1, 1], [0, 4]], [[-3, -4, 1], [3, -3], [4, 3, 1], [-3, 4]]][a.n || 0]; put(h, Q, a.n % 2 ? MUD.M : MUD.D, 0.1, 1.2, { tex: 'chalk' }); });
root.KIT.thing('mud.z', { seed: 614, box: [-12, -13, 12, 13], frames: [{ n: 0 }, { n: 1 }], coats: { a: { n: 0 }, b: { n: 1 } } }, (h, a) => put(h, a.n ? [[-7, -8, 1], [7.4, -9, 1], [8, -4.6, 1], [-0.6, 4.6, 1], [7.6, 3.8, 1], [7, 8.6, 1], [-8, 9, 1], [-7.4, 4.6, 1], [0.8, -4.2, 1], [-7, -3.8, 1]] : [[-7.6, -9, 1], [7, -8, 1], [7.6, -4, 1], [-1.4, 4, 1], [8, 4.6, 1], [7.4, 9, 1], [-7.6, 8.2, 1], [-8, 4, 1], [1.2, -4, 1], [-7, -4.6, 1]], '#efe5c6', 0.1, 1.4, { tex: 'chalk' }));
CAST.KINDS.purple.extra = [['mud.heap', 1.49], ['mud.lip', 1.49], ['mud.bits', 1.49], ['mud.z', 1.49]].map(([id, k]) => { const b = root.KIT.THINGS[id].box; return { id, px: Math.round(k * Math.max(b[2] - b[0], b[3] - b[1])) }; });
})(typeof self !== 'undefined' ? self : globalThis);
