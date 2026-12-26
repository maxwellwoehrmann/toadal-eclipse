/* YOU. A big olive toad who has sat here for thirty years. AND THE EXAMPLE for every other animal.
   What belongs to CAST is explained in cast.js. The order here is the order in which one cuts:
     1 paints    2 the outlines that move, as keyframes    3 the parts, one function each, from the back to the front    4 draw(), which only asks for them    5 the far cut and the face    6 the table
   He is the approved toad, cut for cut (kit/cut/you.js): that is why his parts have odd numbers, to('belly', 62). You leave them out: to('belly'). In 5 he is cut a second time, for small pictures, and a third time in black */
(function (root) {
'use strict';
const { ell, band, curve, lerp, smooth, area } = root.PAPERKIT, { arm, fingers, sheet } = root.LIMBS, C = root.COLOURS, CAST = root.CAST, between = CAST.between;

/* ================= 1. his paints ================= */
const SKIN = '#98a942', BELLY = '#d6c388', THROAT = '#e6d39e', LIP = '#ecdcab', DUSK = '#baa96c', EARTH = '#76612c', FOLD = '#5f7029', BOWL = '#5b2230', FLOOR = '#9a3148', HIS = { max: 4, ends: 1.5, by: 1 }; // HIS lip runs up a little further than anybody else's: approved

/* ================= 2. the outlines that move =================
   Each one is cut two or three times, point for point: [shut, wide open, a crack open]. In between the points wander. The upper jaw is bone: open or shut it is the same bar from cheek to cheek,
   its ends turned down a touch. When he opens his mouth he lifts his head a little (UP), and only the lower jaw swings, from the same two corners.
   He has turned his face a little to the left, away from the fly: so the dip between the domes lies left of the middle, the left eye is narrower and the right cheek broader */
const UP = 10;
// from the left corner of the mouth round the cheek, over the two domes, down to the right corner, and back along the upper lip
const HEAD = [[[-53, -66.4, 1], [-55.6, -63.4], [-59.6, -65.6], [-62.6, -75], [-61, -87], [-55, -100], [-45, -110], [-34.5, -114.6], [-23, -112], [-13, -106.4], [-2, -104], [10, -106], [23, -112], [36, -115.4], [49, -110.6], [58.5, -99], [63.6, -86], [65, -74], [62, -65], [57, -62.6], [53.6, -66, 1], [32, -63.8], [0, -62.4], [-30, -64]]];
const LIFTED = { 0: [-57, -72.6], 1: [-59.4, -71], 2: [-61.8, -74.4], 3: [-62.8, -85], 17: [65, -84], 18: [63.6, -74], 19: [60.6, -70.6], 20: [58, -72.2], 21: [31, -77.4], 22: [0, -78], 23: [-30, -77.2] };
HEAD[1] = HEAD[0].map(([x, y, c], i) => [...(LIFTED[i] || [x, y - UP]), ...(c ? [1] : [])]);
// the upper lip, from the right corner to the left one
const BAR = [
  [[53.6, -66, 1], [49.6, -65.7], [42, -64.9], [25, -63.4], [1, -62.4], [-21, -63.4], [-40, -65], [-49, -66], [-53, -66.4, 1]],
  [[58, -72.2, 1], [54.6, -74.6], [46, -76], [26, -76.9], [2, -77.2], [-22, -77], [-44, -76.1], [-53.6, -74.7], [-57, -72.6, 1]],
  [[55.4, -67.2, 1], [52.6, -69], [45, -71], [25, -72.6], [1, -72.8], [-21, -72.6], [-42, -71], [-50.8, -69.2], [-54.6, -67.2, 1]]];
// the outer edge of the lower jaw, from corner to corner: one stretched skin with the cheeks, no step between them
const CHIN = [
  [[-52, -69, 1], [-59.4, -63.4], [-56, -57.4], [-43, -51], [-26, -46], [-4, -43.8], [16, -45], [34, -48], [51, -54.6], [61, -62], [52.6, -68.4, 1]],
  [[-60, -84, 1], [-63, -71], [-58.4, -52], [-44, -32.6], [-26, -16.6], [-6, -9.8], [13, -12.6], [33, -26.4], [53, -47.4], [64.8, -69], [62, -84, 1]],
  [[-55, -74, 1], [-61, -65], [-58, -53.6], [-46, -43.8], [-27, -38.8], [-4, -37.4], [15, -38.2], [35, -42.2], [53, -51.4], [62.4, -64], [56.4, -74, 1]]];
// its inner edge, the lower lip: no even bow, for that is a grin. The sides run down nearly straight to a blunt spout. A crack open it is a flat slot, like a letter box, and only then does the jaw fall
const RIM = [
  [[-53, -66.4, 1], [-48, -66], [-38, -64.9], [-26, -63.6], [-13, -62.8], [0, -62.4], [13, -62.7], [26, -63.4], [39, -64.6], [49, -65.7], [53.6, -66, 1]],
  [[-57, -72.6, 1], [-55.4, -60.6], [-47.4, -47.4], [-34.4, -35], [-20.4, -26], [-6, -22.4], [8.4, -24], [25, -31.6], [41.6, -45.6], [54.6, -59.8], [58, -72.2, 1]],
  [[-54.6, -67.2, 1], [-52.8, -61.4], [-46.6, -57], [-34, -54.8], [-20, -53.8], [-4, -53.4], [12, -53.8], [28, -54.8], [42.6, -57], [52.2, -61.6], [55.4, -67.2, 1]]];
/* THE HEAVY MOUTH, for whenever nothing comes out of it: croak, yawn, burp, sneeze. The funnel above was cut round a tongue. Without one it is a bowl under two eyes, and he was laughing at every croak, he who has not
   laughed for thirty years. So the same upper lip, the same two corners, and from them the sides go straight down to a lip that is as heavy as he is: flat, a hair higher in the middle, lowest left of it */
const HEAVY = { rim: [RIM[0],
  [[-57, -72.6, 1], [-60.6, -60], [-61, -45.4], [-54.6, -33.4], [-38, -29], [-9, -30.2], [20, -30.8], [45.4, -30.2], [58.8, -41.4], [62.2, -59], [58, -72.2, 1]],
  [[-54.6, -67.2, 1], [-56, -60.8], [-53.4, -54.8], [-42.6, -52.4], [-25, -52.5], [-5, -53.4], [15, -53.8], [35, -53], [49.6, -54.8], [55.4, -60.8], [55.4, -67.2, 1]]], bar: null,
  chin: [CHIN[0],
  [[-60, -84, 1], [-66.6, -66], [-67.6, -44], [-59.6, -23.4], [-36, -16.4], [-6, -16.2], [23, -17.2], [50, -21.8], [64.6, -40.6], [68.6, -65], [62, -84, 1]],
  [[-55, -74, 1], [-61.6, -65], [-61.8, -52.6], [-51, -41.6], [-29, -37], [-4, -36.8], [17, -37.6], [40, -41], [57, -51], [63.4, -64], [56.4, -74, 1]]] };
// the side of the heavy jaw that is turned from the Moon, and the one that is turned to her: they go down with it
HEAVY.dark = [[[-90, -72], [-57.4, -64], [-56, -58], [-48.6, -52], [-34, -48.4], [-14, -46.4], [8, -46], [26, -47], [40, 0], [-90, 0]],
  [[-90, -100], [-61, -84], [-63.6, -62], [-63, -42], [-55, -25.4], [-34, -19.6], [-6, -19], [24, -20.4], [44, 0], [-90, 0]],
  [[-90, -86], [-58.4, -74], [-58, -62], [-56.6, -51.6], [-46, -43.6], [-26, -40], [0, -39.8], [22, -40.6], [42, 0], [-90, 0]]];
HEAVY.light = [[[90, -100], [60.6, -72], [61, -64], [55, -57.4], [44, -52], [58, -26], [90, -26]], [[90, -110], [61, -88], [64.4, -66], [61, -42], [47, -26], [58, -8], [90, -8]], [[90, -100], [60, -74], [60, -63], [54, -51.4], [38, -44], [50, -26], [90, -26]]];
const MOUTH = [[-56.4, -64.44], [-51.4, -66.48], [-30, -64], [-2, -62.5], [31, -63.8], [51.4, -66.08], [57.4, -64.04]]; // shut it is one cut, and its ends hang a little: Monday
const EYES = [[-36, -93.6, 10.6, 11.6, -3], [34, -94.8, 13, 12.4, 4]], NOSE = [[-7.6, -80.6], [5.6, -81.4]]; // [x, y, half width, half height, tilt]

// full cheeks, left and right: they take the place of the four points beside each corner of the mouth
const CHEEKS = [[[-57, -61.6], [-67, -59.4], [-76.4, -64], [-80, -72.6], [-76, -81.6], [-67.4, -86.6], [-60.6, -91.6]], [[61.4, -92], [68.6, -87.4], [78, -82], [82.6, -72.6], [79.6, -63.6], [70, -58.6], [59, -61.4]]];
const heightAt = (line, x) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) return lerp(line[i - 1][1], line[i][1], (x - line[i - 1][0]) / (line[i][0] - line[i - 1][0])); return line[line.length - 1][1]; };

/* everything that depends on how he is, once: all parts are cut along the same lines. cut: the outlines of his mouth; the small pictures bring others (SMALL, 5) */
const LARGE = { rim: RIM, bar: BAR, chin: CHIN }; HEAVY.bar = BAR;
function shape(o, cut = o.tongue === 0 ? LARGE : HEAVY) {
  const t = o.open, shut = t <= 0.02, up = y => y - UP * t, [sinkL, sinkR] = o.sink, [fullL, fullR] = o.full, domes = cut.domes || {};
  let chin = between(cut.chin, t, cut.at), head = between(HEAD, t).map((p, i) => (domes[i] ? [domes[i][0], up(domes[i][1])] : p)); const rim = between(cut.rim, t, cut.at), roof = between(cut.bar, t, cut.at), lip = curve(rim, false, 0.7), bar = curve(roof, false, 0.7);
  if (shut) for (const i of [0, 20, 21, 22, 23]) head[i] = [head[i][0], heightAt(MOUTH, head[i][0]) + 0.6, ...(head[i][2] ? [1] : [])]; // the head ends in the line of the shut mouth
  if (sinkL || sinkR) head = head.map((p, i) => (i > 4 && i < 17 ? [p[0], p[1] + lerp(sinkL, sinkR, smooth((p[0] + 14) / 28)) * (Math.abs(p[0]) > 20 && Math.abs(p[0]) < 52 ? 7.5 : 3)] : p)); // the domes come down with the eyes
  if (fullL > 0.5) { head.splice(1, 4, ...CHEEKS[0]); chin = [chin[0], [-67, -58], [-59, -52.6], ...chin.slice(3)]; } // a cheek full of something that wants to come out: a ball at the corner of the mouth, not a wider face
  if (fullR > 0.5) { head.splice(-8, 4, ...CHEEKS[1]); chin = [...chin.slice(0, -3), [54, -50.6], [69, -56], chin[chin.length - 1]]; }
  if (!shut) head = [...bar.slice(-1), ...(cut.bar === BAR ? head.slice(1, 20) : head.slice(2, 19)), ...bar.slice(0, -1)]; // open, the head ends in the very same line as the mouth begins
  const hole = [...lip, ...bar.map(p => [p[0], p[1] - 3])];
  return { heavy: cut === HEAVY, t, shut, up, chin, head, rim, roof, lip, bar, hole, sink: o.sink, full: o.full, eyes: EYES.map((e, i) => [e[0], up(e[1]) + o.sink[i] * 3, e[2], e[3], e[4]]), nose: NOSE.map(([x, y]) => [x, up(y)]) };
}

/* ================= 3. the parts ================= */
// the few he was born with: [x, y, radius, plane]
const WARTS = { back: [[-84, -64, 2.8, -0.45], [-76, -77, 1.9, -0.45], [-91, -47, 2, -0.5], [-67, -87, 1.5, -0.4], [80, -74, 3, 0.15], [87, -60, 1.9, 0.15], [73, -84, 1.7, 0.15], [92, -46, 1.4, 0.15]], head: [[-55, -86, 1.7, 0.1], [-58, -79, 1.2, 0], [-15, -97.4, 1.5, 0.7], [-20.6, -94, 1, 0.7], [57, -82, 1.6, 0.5], [60, -76, 1.1, 0.5]] };
const wart = (h, x, y, r, v) => h.dab(x, y, r * 1.15, r, 0, SKIN, { v: v + 0.15, lift: 0.9, edge: 0.5, tk: 0.2 });
// an island: dark olive with a thin brown rim, thicker on the side away from the Moon, as on a green toad
function isle(h, pts, col, v = 0) {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, k = 1 + 0.9 / Math.sqrt(Math.abs(area(pts)) / 3);
  h.flat(pts.map(([x, y]) => [cx + (x - cx) * k - 0.4, cy + (y - cy) * k + 0.45]), EARTH, { v: v * 0.6 }); h.flat(pts, col, { v });
}

/* the hind toes look out beside the haunches. Each foot is a part of its own: when somebody touches it, it turns up about its ankle and slides out a little on the
   way (table.ankles: [x, y, how far]), or it would vanish behind the thigh. Its narrow end stays hidden all the time */
const toeL = h => h.piece(sheet([[-78, -8], [-96, -10], [-96, 6], [-80, 1]], fingers(-96, 0, [[187, 16, 8.6, 6.4], [160, 19, 8.6, 6.6, -6], [130, 15, 8.6, 6.4, 6]], 'blunt', { palm: 8 })), C.moss, { v: -0.5, lift: 1.6 });
const toeR = h => h.piece(sheet([[79, -11], [96, -13], [96, 3], [80, -1]], fingers(95, -4, [[-10, 15, 8.6, 6.4], [17, 18, 8.6, 6.6, 6], [46, 16, 8.6, 6.4, -6]], 'blunt', { palm: 8 })), C.moss, { v: 0, lift: 1.6 });

// the boulder he is, and the two folded thighs with their islands: [outline, plane]
const THIGHS = [[[-70, 7], [-84, 9], [-103, 2], [-112, -15], [-108, -34], [-95, -46], [-80, -45], [-72, -36], [-70, -14]], [[74, 6], [86, 8], [104, 0], [111, -19], [105, -39], [90, -49], [78, -44], [74, -26]]];
const ISLES = [[[[[-104, -34], [-96, -42], [-84, -40], [-80, -31], [-88, -26], [-92, -17], [-101, -19]], -0.15], [[[-90, -7], [-83, -12], [-72, -10], [-66, -3], [-74, 1], [-86, 0]], -0.1], [[[-106, -8], [-101, -11], [-98, -6], [-102, -2]], -0.25]],
  [[[[95, -44], [102, -37], [106, -24], [103, -14], [96, -17], [97, -28], [91, -36]], -0.12], [[[94, -4], [100, -8], [104, -3], [98, 1]], -0.1]]];
function back(h) {
  const body = h.piece([[-86, 4], [-97, -16], [-99, -42], [-91, -67], [-74, -88], [-50, -101], [-18, -107], [16, -108], [48, -102], [73, -88], [90, -66], [98, -40], [97, -14], [88, 4], [40, 9], [-40, 9]], SKIN, { v: -0.6, lift: 3.4 });
  h.on(body, () => { h.flat([[40, -120], [70, -88], [79, -58], [86, -28], [82, 12], [120, 12], [120, -120]], SKIN, { v: 0.12 }); h.flat([[66, -104], [82, -76], [92, -50], [94, -26], [120, -26], [120, -110]], C.lime, { v: 0.08 }); });
  for (const [x, y, r, v] of WARTS.back) wart(h, x, y, r, v);
  const L = h.piece(THIGHS[0], SKIN, { v: -0.42, lift: 2.6 });
  h.on(L, () => { h.flat([[-130, 20], [-130, -50], [-104, -36], [-98, -14], [-80, 0], [-50, 4], [-50, 20]], SKIN, { v: -0.75 }); for (const [p, v] of ISLES[0]) isle(h, p, C.deepmoss, v); });
  const R = h.piece(THIGHS[1], SKIN, { v: -0.12, lift: 2.6 });
  h.on(R, () => { h.flat([[84, -60], [92, -38], [97, -16], [92, 14], [130, 14], [130, -60]], SKIN, { v: 0.36 }); for (const [p, v] of ISLES[1]) isle(h, p, C.moss, v); });
}

/* the body in the air, a picture of its own. Nothing carries him any more, so nothing of him is level: what he sat on hangs. The boulder is a sack now, narrower below and a third longer, the thighs are let down,
   and lowest of all is the belly, which has lain on a leaf for thirty years. (With the sitting body between hanging arms he was a table) */
const within = ([x, y], P) => P.reduce((n, a, i) => { const b = P[(i + 1) % P.length]; return (a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) ? !n : n; }, false);
const DOWN = ([x, y]) => (x < 0 ? [-70 + (x + 70) * 0.87 - (y + 46) * 0.03, -18 + (y + 46) * 1.02] : [72 + (x - 74) * 0.9 + (y + 49) * 0.04, -20 + (y + 49) * 1.02]); // where a place on a folded thigh has gone: for its islands, and for the warts (table.down)
function hung(h) {
  const body = h.piece([[-64, 20], [-84, 9], [-94, -14], [-98, -42], [-91, -67], [-74, -88], [-50, -101], [-18, -107], [16, -108], [48, -102], [73, -88], [90, -66], [97, -40], [94, -14], [85, 8], [66, 19], [20, 24], [-22, 24]], SKIN, { v: -0.6, lift: 3.4 });
  h.on(body, () => { h.flat([[40, -120], [70, -88], [79, -58], [85, -28], [80, 10], [70, 40], [120, 40], [120, -120]], SKIN, { v: 0.12 }); h.flat([[66, -104], [82, -76], [92, -50], [93, -26], [120, -26], [120, -110]], C.lime, { v: 0.08 }); });
  for (const [x, y, r, v] of WARTS.back) wart(h, x, y, r, v);
  const L = h.piece([[-74, -14], [-86, -20], [-98, -10], [-106, 8], [-106, 25], [-99, 36], [-88, 38], [-77, 30], [-70, 12]], SKIN, { v: -0.42, lift: 2.6 });
  h.on(L, () => { h.flat([[-130, 60], [-130, -40], [-103, -14], [-99, 6], [-92, 26], [-82, 50]], SKIN, { v: -0.75 }); for (const [p, v] of ISLES[0]) isle(h, p.map(DOWN), C.deepmoss, v); });
  const R = h.piece([[74, -18], [86, -24], [99, -13], [107, 6], [107, 22], [100, 33], [89, 35], [78, 27], [71, 8]], SKIN, { v: -0.12, lift: 2.6 });
  h.on(R, () => { h.flat([[86, -40], [94, -14], [99, 8], [96, 24], [90, 50], [130, 50], [130, -40]], SKIN, { v: 0.36 }); for (const [p, v] of ISLES[1]) isle(h, p.map(DOWN), C.moss, v); });
}

// the belly sags over the edge of the pad. The throat lies on it as a fold of its own: that is what goes up and down when he breathes, and gives way when the jaw comes down
function belly(h, o) {
  const air = o.breath + o.puff * 1.7, br = pts => pts.map(([x, y]) => [x * (1 + 0.03 * air), y > -58 ? y + (air * 3.4 + o.open * 9.4) * Math.min(1, (y + 58) / 30) : y]), chalk = { tex: 'chalk', tk: 0.4 };
  const b = h.piece(o.legs ? [[-52, -54], [-61, -34], [-65, -11], [-63, 10], [-52, 27], [-31, 40], [-6, 45.6], [19, 43], [42, 32], [59, 14], [66, -9], [62, -35], [53, -54]]
    : [[-52, -54], [-60, -34], [-59, -12], [-49, 4], [-27, 11.6], [-2, 14.4], [26, 13], [48, 6], [61, -11], [61, -35], [53, -54]], BELLY, { v: 0, lift: 2, ...chalk, ...(o.legs ? { turn: 13, soft: 0.38 } : {}) });
  h.on(b, () => h.flat(o.legs ? [[-80, -60], [-50, -46], [-47, -18], [-42, 6], [-26, 22], [0, 28], [30, 23], [52, 6], [76, -14], [76, 56], [-80, 56]] : [[-80, -60], [-50, -46], [-43, -20], [-29, -3], [-4, 5], [30, 4], [70, -8], [70, 26], [-80, 26]], DUSK, { v: -0.06, ...chalk }));
  const t = h.piece(br([[-50, -62], [-58, -42], [-50, -26.5], [-29, -17], [-3, -13.6], [26, -15.6], [49, -26], [58, -43], [52, -62]]), THROAT, { v: 0.05, lift: 2.4, ...chalk });
  h.on(t, () => h.flat(br([[-80, -70], [-50, -56], [-45, -38], [-30, -26.6], [-6, -21.8], [22, -22.4], [44, -31], [80, -46], [80, 0], [-80, 0]]), DUSK, { v: 0.16, ...chalk }));
}

// arm and fingers are one piece. The left hand is turned in, as a heavy man lays his on a table; the right one is spread and holds on to the edge of the pad. The islands are no pairs either
function arms(h) {
  const R = h.piece(sheet([[55, -56], [66, -65], [81, -62], [92, -49], [94, -34], [88, -19], [83, -7], [81, 3], [68, 6], [58.4, 1], [59.4, -6], [62.4, -15], [67, -26], [68, -36], [60, -43]], fingers(68, 1, [[20, 23, 11, 8.2, 16], [55, 27, 11, 8.4, 8], [90, 27, 11, 8.4, 2], [142, 27, 11, 7.8, 14]], 'blunt', { palm: 9.8 })), SKIN, { v: 0.34, lift: [2.2, 60, -50, 3.4, 70, 10] });
  h.on(R, () => { h.flat([[44, -60], [62, -54], [74, -45], [78, -33], [72, -18], [63, -6], [61, 6], [52, 30], [24, 24], [30, -30]], SKIN, { v: -0.2 }); isle(h, [[78, -35], [85, -33.4], [89.6, -25], [87, -14], [81, -9], [76.6, -13], [78.6, -21], [75, -27.6]], C.moss, 0); h.n += 4; });
  const L = h.piece(sheet([[-49, -61], [-59, -70], [-74, -68], [-87, -54], [-90, -37], [-84, -21], [-76, -7], [-71.6, 6], [-60, 8], [-54, 0], [-55.4, -6], [-58.4, -14], [-64, -27], [-65, -38], [-57, -47]], fingers(-62, 2, [[114, 21, 11, 8, -6], [74, 28, 11, 8.4, -4], [38, 33, 11, 8.4, 4], [2, 29, 10.6, 7.8, 10]], 'blunt', { palm: 9.8 })), SKIN, { v: 0.05, lift: [2.2, -60, -60, 3.4, -60, 10] });
  h.on(L, () => { h.flat([[-54, -84], [-70, -65], [-79, -51], [-79, -36], [-72, -20], [-67, -4], [-74, 40], [-130, 30], [-120, -84]], SKIN, { v: -0.5 });
    isle(h, [[-83, -55], [-75, -61], [-66, -58], [-64, -49], [-70, -45], [-71, -36], [-79, -34], [-85, -43]], C.deepmoss, 0); isle(h, [[-76, -18], [-70, -22], [-66, -15], [-68, -8], [-73, -10]], C.deepmoss, 0.05); });
}

/* he hangs. From the same shoulders the arms go straight down, for there is nothing to lean on, and the fingers point where they point when nobody has told them anything */
function limp(h, swing) {
  const d = swing === 1 ? -4 : 4, a = d * 0.5;
  const R = h.piece(sheet([[55, -56], [66, -65], [81, -62], [92, -49], [95.6, -33], [94, -15], [90 + a, 0], [87.6 + d, 11], [80 + d, 15], [71.4 + d, 11], [69.8 + a, -2], [69.4, -16], [69.4, -28], [68.2, -37], [60, -43]], fingers(80 + d, 10, [[52 - d, 25, 9.4, 7.4, 12], [78 - d, 33, 10, 8, 3], [103 - d, 31, 10, 7.8, -4], [129 - d, 23, 9.4, 7.2, -12]], 'blunt', { palm: 8.6 })), SKIN, { v: 0.34, lift: [2.2, 60, -50, 3.2, 80, 20] });
  h.on(R, () => { h.flat([[44, -60], [62, -54], [74, -45], [79.6, -32], [79, -14], [76 + a, 2], [75 + d, 14], [68 + d, 44], [30, 40], [30, -30]], SKIN, { v: -0.2 }); isle(h, [[81, -35], [88, -33.4], [92, -25], [90.4, -13], [84.6, -8], [80, -12], [81.6, -21], [78, -27.6]], C.moss, 0); h.n += 4; });
  const L = h.piece(sheet([[-49, -61], [-59, -70], [-74, -68], [-87, -54], [-91.4, -36], [-90, -16], [-86 + a, -1], [-84 + d, 9], [-76 + d, 13], [-67.6 + d, 9], [-65.4 + a, -4], [-64.6, -18], [-64.4, -30], [-64, -39], [-57, -47]], fingers(-76.6 + d, 8, [[128 - d, 23, 9.4, 7.4, -12], [103 - d, 32, 10, 8, -4], [79 - d, 34, 10, 8, 2], [53 - d, 26, 9.4, 7.2, 12]], 'blunt', { palm: 8.6 })), SKIN, { v: 0.05, lift: [2.2, -60, -60, 3.2, -80, 20] });
  h.on(L, () => { h.flat([[-54, -84], [-70, -65], [-79, -51], [-81.6, -36], [-81, -18], [-78 + a, 0], [-77 + d, 20], [-84 + d, 60], [-130, 40], [-120, -84]], SKIN, { v: -0.5 });
    isle(h, [[-83, -55], [-75, -61], [-66, -58], [-64, -49], [-70, -45], [-71, -36], [-79, -34], [-85, -43]], C.deepmoss, 0); isle(h, [[-81, -17], [-75, -21], [-71, -14], [-73, -7], [-78, -9]], C.deepmoss, 0.05); });
}

// the lower jaw: one piece of green paper from cheek to cheek, a step darker than the head because the head keeps the Moon off it. Shut or open it is the same piece in the same paint, it only swings
function jaw(h, s) {
  const t = s.t, k = (a, b) => lerp(a, b, t), P = h.piece([...s.chin, ...(t > 0.05 ? [[30, -90], [-32, -88]] : [[20, -72], [-20, -72]])], SKIN, { v: -0.3, lift: [1.6, 0, -70, 3 + 3.4 * t, 0, -26] });
  h.on(P, () => {
    if (s.heavy) { h.flat(between(HEAVY.dark, t), SKIN, { v: -0.6 }); h.flat(between(HEAVY.light, t), SKIN, { v: 0.12 }); } else {
    h.flat([[-90, k(-72, -100)], [-57.4, k(-64, -84)], [-56, k(-58, -62)], [-48.6, k(-52, -48)], [-34, k(-48.4, -30)], [-14, k(-46.4, -16.4)], [8, k(-46, -14.6)], [26, k(-47, -24)], [40, 0], [-90, 0]], SKIN, { v: -0.6 });
    h.flat([[90, -100], [60.6, k(-72, -88)], [61, k(-64, -68)], [55, k(-57.4, -55)], [44, k(-52, -41)], [58, -26], [90, -26]], SKIN, { v: 0.12 }); }
    if (t > 0.05) { h.flat([[-90, -100], [-40, -100], [-50, -70], [-56.4, -57], [-60, -50], [-90, -40]], SKIN, { v: lerp(-0.6, -0.3, t) }); h.flat([[40, -100], [90, -100], [90, -44], [62, -56], [57, -62], [50, -76]], C.lime, { v: 0.3 * t }); } }); // up at the corners it has the colour of the cheek above it
  if (s.shut) CAST.lip(h, MOUTH.slice(1, -1).map(p => [p[0], p[1] + 0.7]), LIP, 0);
}
// the open mouth when something comes out of it: the dark throat, the wall of the cheeks a little less dark, and the floor, a low mound that runs along behind the lip. The tongue grows out of it
function inside(h, s) {
  if (s.heavy) { h.hole(s.hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, s.rim, LIP, s.t); return; } // nothing comes out of it: one dark hole, like everybody's. CAST lays the tongue into it
  const at = (P, y0) => P.map(([x, y]) => [x, lerp(y0, y, s.t)]);
  h.hole(s.hole, () => {
    h.flat(at([[-72, -84], [-51, -80], [-48, -64], [-37, -50], [-20, -42.6], [0, -40.6], [20, -42.4], [38, -50.6], [50, -64], [53, -80], [72, -84], [72, -4], [-72, -4]], -62), BOWL, { cut: 0.3, tk: 0.3 });
    h.piece(at([[-66, -54], [-46, -49], [-31, -41.6], [-16, -37.6], [-2, -36.4], [14, -37.4], [31, -42], [46, -49.6], [66, -55], [60, -4], [-60, -4]], -60), FLOOR, { v: 0, lift: 1.6 * s.t, edge: 0.5, ek: 0.1, tk: 0.3 });
  }, { col: C.throat, deep: 0, raw: 1, cut: 0 });
  CAST.lip(h, s.rim, LIP, s.t, 0, HIS);
}

// the head: one piece, two domes, and it lies over the corners of the mouth
function head(h, s) {
  const { t, shut, up } = s, k = (a, b) => lerp(a, b, t), [sinkL, sinkR] = s.sink;
  const P = h.piece(s.head, SKIN, { v: 0.5, lift: shut ? [2, 0, -70, 3.6, 0, -120] : [k(2, 0.05), 0, k(-70, -74), 3.6, 0, k(-120, -108)] }); // at the corners of the open mouth it does not lie on the jaw, it runs into it: no shadow there
  h.on(P, () => { h.flat([[-90, up(-50)], [-90, up(-140)], [-44, up(-134)], [-53, up(-110)], [-52, up(-93)], [-44, up(-82)], [-28, up(-76)], [-12, up(-62)]], SKIN, { v: -0.3 });
    h.flat([[20, up(-130)], [28, up(-113)], [41, up(-108)], [51, up(-97)], [55.6, up(-84)], [54.6, up(-70)], [64, up(-50)], [90, up(-50)], [90, up(-130)]], C.lime, { v: 0.3 }); h.flat([[-34, up(-130)], [-24, up(-114)], [-15, up(-107)], [-6, up(-104)], [2, up(-130)]], C.lime, { v: 0.2 });
    const n = h.n; if (s.full[0] > 0.5) h.flat([[-100, -96], [-79, -85], [-76.4, -74], [-71, -66.6], [-60, -64], [-54, -50], [-100, -50]], SKIN, { v: -0.62 }); if (s.full[1] > 0.5) h.flat([[56, -67], [66, -66.4], [76, -70], [92, -80], [96, -50], [56, -50]], SKIN, { v: 0.22 }); h.n = n; }); // each ball has its own dark side. The number is put back, or his warts would be cut anew whenever he fills his cheeks
  s.nose.forEach(([x, y], i) => h.at(x, y, i ? 1 : 0.9, i ? 8 : 14).hole([[-2.2, -0.7], [0.2, -1.4], [2.2, 0.5], [0.8, 1.6], [-1.4, 0.9]], null, { cut: 0, deep: 0, rim: SKIN }));
  for (const [x, y, r, v] of WARTS.head) wart(h, x, up(y) + (x < 0 ? sinkL : sinkR) * 2, r, v);
  if (shut) h.slit(MOUTH, 3, { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) });
  else for (const q of [[[-57.2, -72.6], [-59, -70.6], [-60, -67.2]], [[58.2, -72.2], [60.2, -70.2], [61.2, -66.8]]]) h.slit(q.map(([x, y]) => [x, up(y + UP)]), 1.2 * t, { col: FOLD, w: u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) }); // a fold in the cheek: the ends of the mouth go down a touch, open or shut
}

/* the hind legs when he hangs. He has been picked up, and nobody has told them what to do: shin, heel and a long limp foot, toes together. They are of the dark paper of the toes and hang outside the hands.
   swing: 1 to the left, 2 to the right. They swing from the hip, a sixth of the way that they hang down: so each picture, pulled over, is the other one, and castpose.js can go smoothly from one to the other */
function legs(h, swing) {
  const d = swing === 1 ? -1 : 1, leg = (hip, knee, heel, ball, v, toes) => h.piece(sheet(arm([hip, knee, heel, ball], [30, 21, 10.5, 13]), fingers(ball[0], ball[1], toes, 'blunt', { palm: 6.4 })), C.moss, { v, lift: 2 });
  leg([-88, 14], [-98 + d * 3.4, 28], [-92 + d * 6.8, 48], [-90 + d * 8.5, 58], -0.34, [[120 - d * 10, 16, 8, 6], [98 - d * 10, 25, 8.4, 6.2], [77 - d * 10, 21, 8, 6]]);
  leg([87, 12], [99 + d * 3, 26], [96 + d * 6.4, 45], [95 + d * 8, 55], 0.12, [[106 - d * 10, 21, 8, 6], [86 - d * 10, 26, 8.4, 6.2], [64 - d * 10, 16, 8, 6]]);
}

/* ================= 4. all of him ================= */
const draw = (h, o, to) => {
  const s = shape(o), open = !s.shut;
  if (o.legs && to('legs')) legs(h, o.legs);
  if (!o.legs) { if (to('toeL', 0)) toeL(h); if (to('toeR', 6)) toeR(h); }
  if (to('back', 12)) o.legs ? hung(h) : back(h);
  if (to('belly', 62)) belly(h, o);
  if (to('arms', 70)) o.legs ? limp(h, o.legs) : arms(h);
  if (to('jaw', 104)) jaw(h, s);
  if (open && to('inside', 114)) inside(h, s);
  if (open && to('shade')) CAST.shade(h, s.hole);
  if (to('head', 110)) head(h, s); // the same number shut and open: with two of them his paper would jump every time he opens his mouth
  const holes = to('eyes') ? CAST.eyes(h, o, s.eyes, { skin: SKIN, fold: C.moss }) : []; // gold under the hole, and the lid is his own skin: it lies over the eye as the shadow does in an eclipse
  if (open && to('lip')) CAST.lip(h, s.rim, LIP, s.t, 1, s.heavy ? {} : HIS);
  return { rim: curve(s.rim, false, 2.4).map(p => [p[0], p[1]]), roof: curve(s.roof, false, 2.4).map(p => [p[0], p[1]]).reverse(), eyes: s.eyes.map(e => [e[0], e[1]]), holes };
};

/* ================= 5. the far cut, the face and the black shape =================
   The same toad in few pieces: nothing thinner than 7 units, no cut under 4, eyes a third larger, two planes, no warts, no nostrils. It is not the large one made smaller, it is cut anew with larger scissors */
/* Their open mouth is cut anew too. His large one is a funnel, and as small as this a funnel is a belly laugh. So, as for everybody else (cast.js, 2): from the corners straight down, a flat bottom, corners that hang, one dark hole.
   [shut, wide open, half open] */
const SMALL = { at: 0.5,
  rim: [RIM[0], [[-56, -69, 1], [-59.6, -56], [-59.4, -41], [-51, -30.4], [-34, -26.2], [-8, -26.8], [20, -27.4], [44, -28], [57, -40], [61.6, -56.4], [57.8, -69, 1]],
    [[-55, -68, 1], [-57, -60], [-54.4, -50.6], [-42.6, -46.4], [-24, -45.8], [-4, -46.4], [17, -46.8], [38, -46.6], [52.6, -50.6], [58, -60], [56.6, -68, 1]]],
  bar: [BAR[0], [[57.8, -69, 1], [52, -74], [40, -76.4], [20, -77.4], [-2, -77.6], [-22, -77.4], [-42, -76], [-50.6, -73.6], [-56, -69, 1]],
    [[56.6, -68, 1], [50, -71.4], [38, -73.6], [18, -74.6], [-2, -74.8], [-22, -74.6], [-40, -73], [-49.6, -71], [-55, -68, 1]]],
  chin: [CHIN[0], [[-58, -80, 1], [-65.4, -66], [-65.8, -43], [-57, -23], [-34, -14.6], [-6, -13.6], [22, -14.8], [48.6, -20], [63.4, -39.6], [67.6, -65], [61, -80, 1]],
    [[-55, -74, 1], [-62, -65], [-61, -52], [-48, -39], [-27, -34], [-3, -33], [20, -34], [42, -38.6], [58, -50], [64.6, -64], [57, -74, 1]]] };
const BIGEYES = [[-36, -93, 13.6, 14.2, -3], [34.6, -94, 16.4, 15, 4]];
function bigeye(h, [x, y, rx, ry, tilt], in1, lid, look, cut = 4) {
  const e = h.at(x, y, 1, tilt), top = -ry * Math.min(lid, 0.86), m = p => p.map(([a, b]) => [a * rx * in1, b * ry]), skin = { v: 0.75, lift: 0, edge: 0, tk: 0.3 };
  if (lid < -1.5) { e.flat(ell(0, -ry * 0.1, rx, ry * 0.9, 0, 12), SKIN, skin); e.slit(m([[-1.05, -0.2], [-0.3, 0.02], [0.3, 0.22], [1.05, 0.5]]), cut * 1.1); e.slit(m([[-0.8, -0.72], [0, -0.5], [0.8, -0.16]]), cut * 0.6, { col: C.moss }); return; }
  if (lid < -0.5) { e.flat(ell(0, -ry * 0.1, rx, ry * 0.9, 0, 12), SKIN, skin); e.slit([[-rx * 1.1, -ry * 0.02], [-rx * 0.4, ry * 0.42], [rx * 0.4, ry * 0.42], [rx * 1.1, -ry * 0.04]], cut * 1.05); return; }
  e.hole(lid > 0.8 ? ell(0, 0, rx, ry, 0, 16) : [[-rx, top, 1], [-rx * 0.9, Math.max(ry * 0.4, top + 2)], [-rx * 0.34, ry * 0.94], [rx * 0.4, ry * 0.92], [rx * 0.92, Math.max(ry * 0.36, top + 2)], [rx, top, 1]], q => {
    q.flat(ell(0, 0, rx * 1.6, ry * 1.6), C.gold, { v: 0.25, cut: 0 }); const [px, py] = CAST.pupilAt(look, lid), k = lid > 0.8 ? CAST.FEAR : 1; q.flat(ell(rx * px * 1.3, ry * py, rx * 0.58 * k, ry * 0.5 * k), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 2, cut: 0 });
  if (lid > 0.8) e.slit([[-rx * 1.04, -ry * 0.5], [-rx * 0.4, -ry * 1.02], [rx * 0.4, -ry * 1.04], [rx * 1.04, -ry * 0.56]], cut * 0.8);
  else { e.flat([[-rx, top], [-rx * 0.86, -ry * 0.86], [-rx * 0.2, -ry * 1.24], [rx * 0.5, -ry * 1.2], [rx * 1.04, -ry * 0.76], [rx * 1.04, top]], SKIN, skin); e.slit([[-rx * 1.18, top - 0.6], [-rx * 0.4, top + 0.6], [rx * 0.4, top + 0.6], [rx * 1.18, top - 0.6]], cut); }
}
// the open mouth: one dark hole, and a pale lip that lies only under its flat bottom. No red floor: at this size that is a tongue in the wrong colour
function bigmouth(h, s) { h.hole(s.hole, () => {}, { col: C.throat, deep: 3, raw: 1, cut: 0 }); h.flat(band(s.lip, u => 4 * Math.pow(Math.sin(Math.PI * u), 2.6), { ends: [0, 0] }), LIP, { raw: 1, cut: 0, v: 0.1, tex: 'chalk', tk: 0.3 }); }
const MOUTHCUT = { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) };
function far(h, o) {
  const s = shape(o, SMALL), { t, shut } = s, up = s.up, hang = o.legs === 1 ? -4 : 4;
  if (o.legs) { const d = o.legs === 1 ? -1 : 1; for (const [x, y, b, v] of [[-92, 60, 100, -0.3], [96, 58, 84, 0.12]]) h.piece(sheet(arm([[x, 14], [x + Math.sign(x) * 5, 30], [x + d * 4, 48], [x + d * 7, y]], [30, 24, 15, 15]), fingers(x + d * 7, y, [[b + 14 + d * 11, 20, 10, 8], [b - 14 + d * 11, 21, 10, 8]], 'blunt', { palm: 7.4 })), C.moss, { v, lift: 1.8 }); }
  else { h.piece(sheet([[-70, -12], [-96, -12], [-96, 7], [-70, 8]], fingers(-97, -1, [[184, 18, 10, 8.4], [148, 18, 10, 8.4]], 'blunt', { palm: 9 })), C.moss, { v: -0.4, lift: 1.6 }); h.piece(sheet([[70, -14], [96, -14], [96, 4], [70, 5]], fingers(96, -5, [[-4, 18, 10, 8.4], [32, 18, 10, 8.4]], 'blunt', { palm: 9 })), C.moss, { v: 0.05, lift: 1.6 }); }
  // boulder and thighs are one piece. In the air it is another one: a sack, with the thighs let down
  const down = o.legs, body = h.piece(down ? [[-62, 20], [-80, 29], [-97, 37], [-107, 24], [-105, 6], [-97, -12], [-98, -40], [-91, -67], [-74, -88], [-48, -101], [0, -107], [48, -102], [73, -88], [91, -66], [97, -40], [96, -14], [106, 4], [108, 21], [99, 34], [82, 27], [64, 18], [0, 24]]
    : [[-84, 8], [-104, 2], [-113, -16], [-108, -35], [-97, -47], [-91, -67], [-74, -88], [-48, -101], [0, -107], [48, -102], [73, -88], [91, -66], [97, -46], [107, -37], [112, -18], [103, 1], [86, 8], [0, 9]], SKIN, { v: -0.55, lift: 3 });
  h.on(body, () => { h.flat([[44, -120], [70, -88], [78, -50], [84, -20], [80, down ? 44 : 14], [125, down ? 44 : 14], [125, -120]], SKIN, { v: 0.18 });
    for (const [p, col] of down ? [[[[-110, 2], [-99, -8], [-90, 0], [-92, 14], [-104, 17]], C.deepmoss], [[[-104, 24], [-94, 20], [-86, 28], [-96, 36]], C.deepmoss], [[[94, 0], [104, 4], [109, 16], [100, 21], [93, 12]], C.moss]] : [[[[-104, -33], [-94, -43], [-82, -38], [-86, -22], [-99, -17]], C.deepmoss], [[[-99, 0], [-88, -10], [-74, -8], [-76, 3]], C.deepmoss], [[[94, -40], [103, -31], [105, -16], [95, -12], [91, -26]], C.moss]]) h.flat(p, col, { v: col === C.moss ? 0 : -0.1 }); });
  const b = h.piece(down ? [[-54, -62], [-61, -34], [-65, -8], [-61, 14], [-46, 33], [-4, 43], [30, 39], [54, 25], [66, 2], [62, -35], [54, -62]] : [[-54, -62], [-60, -34], [-58, -10], [-46, 6], [-2, 14], [48, 7], [61, -11], [61, -35], [54, -62]], THROAT, { v: 0, lift: 2, tex: 'chalk', tk: 0.4 });
  h.on(b, () => h.flat(down ? [[-80, -70], [-48, -52], [-42, -6], [-24, 8], [2, 12], [38, 6], [80, -14], [80, 60], [-80, 60]] : [[-80, -70], [-48, -52], [-40, -20 + t * 6], [-4, -12 + t * 6], [40, -19 + t * 6], [80, -36], [80, 30], [-80, 30]], DUSK, { v: 0.16, tex: 'chalk', tk: 0.4 }));
  const d = hang, a = d / 2, right = down ? sheet([[55, -58], [66, -67], [82, -64], [94, -50], [98, -34], [96, -14], [91 + a, 2], [89 + d, 12], [72 + d, 12], [71 + a, -2], [71, -18], [69, -34], [60, -44]], fingers(80 + d, 11, [[60 - d, 22, 12.4, 10], [90 - d, 32, 12.8, 10.4], [120 - d, 21, 12.4, 10]], 'blunt', { palm: 9.6 }))
    : sheet([[55, -58], [66, -67], [82, -64], [94, -50], [96, -34], [90, -18], [84, 2], [68, 7], [56, 0], [62, -18], [67, -34], [60, -44]], fingers(70, 0, [[40, 25, 13, 10.6], [88, 28, 13, 10.6], [142, 27, 13, 10.4]], 'blunt', { palm: 11 }));
  const left = down ? sheet([[-49, -62], [-59, -72], [-75, -70], [-89, -55], [-94, -36], [-92, -14], [-87 + a, 0], [-85 + d, 10], [-68 + d, 10], [-67 + a, -4], [-67, -20], [-65, -40], [-56, -48]], fingers(-76.6 + d, 9, [[120 - d, 22, 12.4, 10], [90 - d, 33, 12.8, 10.4], [60 - d, 22, 12.4, 10]], 'blunt', { palm: 9.6 }))
    : sheet([[-49, -62], [-59, -72], [-75, -70], [-89, -55], [-92, -37], [-85, -19], [-74, 5], [-60, 8], [-54, -2], [-62, -26], [-64, -40], [-56, -48]], fingers(-63, 1, [[108, 25, 13, 10.6], [60, 32, 13, 10.6], [10, 31, 13, 10.4]], 'blunt', { palm: 11 }));
  const R = h.piece(right, SKIN, { v: 0.34, lift: 2.4 }); h.on(R, () => { h.flat([[44, -60], [62, -54], [74, -44], ...(down ? [[79, -32], [79, -14], [76, 6], [72, 44], [30, 44]] : [[77, -32], [70, -14], [62, 6], [40, 30]]), [30, -30]], SKIN, { v: -0.2 }); h.flat([[80, -36], [91, -28], [89, -12], [79, -10], [80, -24]].map(q => [q[0] + (down ? 3 : 0), q[1]]), C.moss); });
  const L = h.piece(left, SKIN, { v: 0.05, lift: 2.6 }); h.on(L, () => { h.flat([[-54, -86], [-72, -66], [-80, -50], ...(down ? [[-82, -34], [-79, 0], [-80, 50]] : [[-79, -34], [-69, -4], [-76, 40]]), [-130, 30], [-120, -86]], SKIN, { v: -0.5 }); h.flat([[-85, -54], [-74, -62], [-64, -54], [-70, -38], [-83, -38]], C.deepmoss); });
  const jaw1 = h.piece([...s.chin, ...(t > 0.05 ? [[30, -90], [-32, -88]] : [[20, -72], [-20, -72]])], SKIN, { v: -0.32, lift: 1.8 + 2 * t });
  if (!shut) bigmouth(h, s); const hd = h.piece(s.head, SKIN, { v: 0.5, lift: shut ? 3 : [0.4, 0, up(-60), 3.4, 0, up(-100)] });
  h.on(hd, () => { h.flat([[-90, up(-50)], [-90, up(-140)], [-46, up(-134)], [-54, up(-110)], [-52, up(-92)], [-38, up(-78)], [-14, up(-62)]], SKIN, { v: -0.3 }); h.flat([[34, up(-130)], [44, up(-108)], [54, up(-94)], [56, up(-74)], [64, up(-50)], [90, up(-50)], [90, up(-130)]], C.lime, { v: 0.3 }); });
  BIGEYES.forEach((e, i) => bigeye(h, [e[0], up(e[1]) + o.sink[i] * 3, e[2], e[3], e[4]], i ? -1 : 1, o.lid[i], o.look[i])); if (shut) h.slit(MOUTH, 5, MOUTHCUT);
  return { eyes: BIGEYES.map(e => [e[0], up(e[1])]), rim: s.rim, roof: s.roof };
}
// rounder domes than in life: pointed ones are a cat as soon as the face stands alone. The left one is lower and narrower, for he has turned his head away a little
const DOMES = { 3: [-62.4, -75], 4: [-61.4, -86], 5: [-57.4, -97.4], 6: [-49.6, -105.8], 7: [-38.4, -109.2], 8: [-27, -107], 9: [-16.6, -102.4], 10: [-5, -101], 11: [8, -103.2], 12: [20.6, -109.4], 13: [36, -113.8], 14: [51.6, -110], 15: [62, -100], 16: [67.4, -87], 17: [68.4, -75] }, FACE = { ...SMALL, domes: DOMES };
/* only his face, to fill a square: a third higher than it is in life, eyes half as large again, and under the chin a roll of throat, so that one sees his two colours even in the shop */
function face(h, o) {
  const s = shape(o, FACE), { t, shut, up } = s, tall = 1.24, H = h.at(0, -64 + 64 * tall, 1, 0, { sy: tall }), Y = y => -64 + (up(y) + 64) * tall;
  const b = h.piece([[-52, -66], [-55, -44], [-43, -25], [-20, -14 + t * 6], [8, -10 + t * 6], [34, -12.6 + t * 6], [55, -24], [62, -44], [54, -66]], THROAT, { v: 0.02, lift: 2.4, tex: 'chalk', tk: 0.4 }); h.on(b, () => h.flat([[-80, -80], [-44, -58], [-36, -34 + t * 8], [2, -26 + t * 8], [44, -34 + t * 8], [80, -50], [80, 20], [-80, 20]], DUSK, { v: 0.16, tex: 'chalk', tk: 0.4 }));
  H.piece([...s.chin, ...(t > 0.05 ? [[30, -90], [-32, -88]] : [[20, -72], [-20, -72]])], SKIN, { v: -0.32, lift: 1.8 + 1.4 * t });
  if (!shut) bigmouth(H, s); const hd = H.piece(s.head, SKIN, { v: 0.5, lift: shut ? 2.6 : [0.4, 0, up(-60), 2.8, 0, up(-100)] });
  H.on(hd, () => { H.flat([[-90, up(-50)], [-90, up(-140)], [-48, up(-134)], [-56, up(-108)], [-54, up(-90)], [-38, up(-76)], [-10, up(-62)]], SKIN, { v: -0.3 }); H.flat([[38, up(-130)], [47, up(-108)], [56, up(-94)], [57, up(-74)], [64, up(-50)], [90, up(-50)], [90, up(-130)]], C.lime, { v: 0.3 }); });
  [[-34.6, -90.6, 15.6, 16.4, -3], [34, -92.6, 19.4, 17.8, 4]].forEach((e, i) => bigeye(h, [e[0], Y(e[1]) + o.sink[i] * 3, e[2], e[3], e[4]], i ? -1 : 1, o.lid[i], o.look[i], 5)); if (shut) H.slit(MOUTH, 5.4, MOUTHCUT);
  return { rim: s.rim, roof: s.roof };
}

/* his black shape, for the eclipse: he sits in front of the Moon, and there is nothing but the outline to know him by. The same toad, but the boulder behind him is lower, so that domes, dip and cheeks stand free, and the
   domes are three units higher, because their eyes are missing. One piece. The game cuts it off below, at the water */
const SHAPE = {
  head: [[-56, -58], [-62.6, -67], [-64, -79], [-62, -90.6], [-56, -102], [-46.6, -111.4], [-35.6, -115.8], [-24.4, -112.8], [-13.6, -105.8], [-2.4, -102.2], [9.6, -104.6], [22, -112], [36, -117], [49.8, -112.4], [59.6, -101], [65.2, -87], [66.6, -75], [63.6, -63], [54, -54], [0, -48], [-42, -52]],
  boulder: [[-86, 5], [-97, -14], [-100, -40], [-94.4, -62], [-81, -79], [-61, -91.6], [-36, -95], [38, -96], [64, -92], [81.6, -79.6], [93.8, -62], [100, -38], [97, -13], [88, 5], [40, 10], [-40, 10]],
  thighs: [[[-70, 8], [-86, 9], [-105, 2], [-114, -15], [-110, -35], [-97, -47.4], [-80, -46], [-70, -20]], [[72, 7], [88, 8], [106, 0], [113, -19], [107, -40], [92, -50.6], [78, -45], [72, -22]]],
  bumps: [[-82.6, -70, 5], [-67.2, -84.6, 3.8], [84, -69.4, 5.2], [72.4, -83, 4], [94, -51.4, 3.8]] // warts IN his skin: only a good third of each looks out. With their middles on the outline they were beads on a string
};
function black(h) {
  const S = SHAPE, hands = [fingers(68, 1, [[20, 23, 11, 8.2, 16], [55, 27, 11, 8.4, 8], [90, 27, 11, 8.4, 2], [142, 27, 11, 7.8, 14]], 'blunt', { palm: 14 }), fingers(-62, 2, [[114, 21, 11, 8, -6], [74, 28, 11, 8.4, -4], [38, 33, 11, 8.4, 4], [2, 29, 10.6, 7.8, 10]], 'blunt', { palm: 14 })];
  const toes = [fingers(-96, 0, [[187, 17, 8.6, 6.6], [160, 21, 8.6, 6.8, -6], [130, 17, 8.6, 6.6, 6]], 'blunt', { palm: 9 }), fingers(95, -4, [[-10, 17, 8.6, 6.6], [17, 20, 8.6, 6.8, 6], [46, 17, 8.6, 6.6, -6]], 'blunt', { palm: 9 })];
  h.piece(sheet(S.boulder, ...S.thighs, S.head, ...S.bumps.map(([x, y, r]) => ell(x, y, r * 1.1, r, 0, 9)), ...hands, ...toes), C.black, { flat: 1, lift: 0, edge: 0, tk: 0, seed: 21 });
}
root.KIT.thing('you.black', { box: [-140, -130, 140, 50], seed: 21 }, h => black(h));

/* ================= 6. the table ================= */
// 68 warts, one for every achievement, always the same place for the same one: [x, y, r, picture, on: 0 the body, 1 the head, 2 an arm]. Found by castwarts.js, seed 18; five of them moved by hand from the right shoulder to the back
const PLACES = [
  [12.6, -98.5, 3.1, 27, 1], [-70.7, -28.5, 3.6, 12, 2], [69.3, -23.6, 1.7, 10, 2], [61.6, -51.6, 2.6, 9, 2], [75.6, -42.5, 4.3, 13, 2], [-95.9, 0.9, 1.6, 4, 0], [88.2, -0.5, 2.9, 14, 0], [-95.9, -22.9, 2.8, 32, 0], [-72.1, -52.3, 4.4, 30, 2], [101.5, -22.2, 1.9, 40, 0], [-81.9, -5.4, 3.9, 30, 0],
  [84, -25, 3, 39, 2], [71.4, -61.4, 1.6, 22, 2], [-65.8, -64.9, 2.9, 14, 2], [89.6, -9.6, 3, 9, 0], [-79.8, -25.7, 1.9, 5, 2], [-76.3, -39.7, 3.1, 33, 2], [-57.4, -53, 1.8, 17, 2], [88.2, -34.8, 1.9, 28, 2], [-87.5, -15.2, 2, 4, 0], [-68.6, -73.3, 1.7, 5, 0], [-107.8, -17.3, 1.5, 4, 0],
  [78.4, -51.6, 3.2, 20, 2], [53.2, -95.7, 1.7, 29, 1], [-99.4, -35.5, 1.6, 35, 0], [-70, -79.6, 1.8, 5, 0], [104.3, -8.9, 1.8, 22, 0], [99.4, -32.7, 2, 41, 0], [-65.8, -43.2, 2, 16, 2], [71.4, -33.4, 1.6, 11, 2], [-91, 2.3, 1.8, 5, 0], [70.7, -70.5, 1.9, 5, 0], [89.2, -53.6, 1.6, 16, 0],
  [7.7, -94.3, 1.8, 29, 1], [-79.1, -48.8, 1.6, 35, 2], [-65.8, -22.9, 1.9, 17, 2], [-91.7, -27.8, 1.7, 35, 0], [86.8, -47.4, 2, 22, 2], [-102.2, -7.5, 1.5, 34, 0], [-81.2, -71.2, 2, 5, 0], [82.6, -66.3, 2.1, 17, 0], [54.6, -88.7, 3, 27, 1], [70.7, -28.5, 1.8, 11, 2], [-88.9, -57.9, 2, 4, 0],
  [-52.5, -94.3, 1.8, 16, 1], [92.4, -21.5, 1.7, 17, 0], [-93.8, -11, 2.1, 5, 0], [52.5, -74.7, 1.6, 28, 1], [-62.3, -59.3, 1.6, 17, 2], [-52.5, -74, 1.9, 11, 1], [-93.8, -34.8, 2, 35, 0], [100.1, -3.3, 1.6, 41, 0], [-19.6, -99.9, 1.9, 29, 1], [-62.3, -92.2, 1.3, 4, 0], [107.1, -14.5, 1.3, 23, 0],
  [91.7, -15.2, 1.3, 10, 0], [-107.8, -22.9, 1.3, 5, 0], [-91, -53, 1.3, 4, 0], [-71.4, -85.2, 1.3, 4, 0], [-51.8, -89.4, 1.3, 11, 1], [68.6, -78.2, 2, 5, 0], [76.2, -79, 1.7, 17, 0], [-61.6, -46.7, 1.6, 16, 2], [65.8, -85.9, 1.8, 4, 0], [-83.3, -29.9, 1.9, 4, 2], [-81.9, -43.9, 1.8, 35, 2],
  [-68.6, -34.8, 1.3, 17, 2], [100.8, -27.8, 1.3, 41, 0]];

CAST.kind('you', draw, {
  seed: 21, big: 1, sharp: 1, pond: 0, fit: 1, wide: 215, lid: 0.34, pupil: 'bar', eyes: EYES,
  mouth: { corners: [[-53, -66.4], [53.6, -66]], root: [-4, -14] }, nose: [-1, -81, 9], belly: [1, -20, 50, 30], hat: [-4, -106, 0, 1], last: [2, -61.4], pad: 120, water: -77,
  skin: SKIN, lit: [C.lime], marks: [C.deepmoss, C.moss, EARTH], rims: [EARTH], warts: PLACES, hands: -19, calm: [[-49, -86, 49, -60], [-24, -91, 20, -60], [-13, -130, 4, -60]], own: [...WARTS.back, ...WARTS.head],
  ankles: [[-82, -2, 11], [82, -6, 11]], lids: ['rise'], down: p => (THIGHS.some(T => within(p, T)) ? DOWN(p) : null),
  far, face, farwide: 104, extra: [{ id: 'you.black', px: 784 }],
  faces: { up: { eyes: 'up', gaze: [0, -1] }, aside: { gaze: [1, 0.1] }, cross: { gaze: [[1, 0.2], [-1, 0.2]], eyes: 'half' }, half: { open: 0.5 } }
});
})(typeof self !== 'undefined' ? self : globalThis);
