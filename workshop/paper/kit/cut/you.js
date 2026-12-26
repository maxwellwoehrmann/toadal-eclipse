/* YOU. A big olive toad who has sat here for thirty years.
   Units: 100 = his size, (0, 0) = the ground under his middle, up is minus.
     YOU.draw(hand, o)    o.open   0 mouth shut .. 1 wide open. The corners stay where they are, only the lower jaw goes down and the snout goes up
                          o.mood   the ends of the shut mouth: -1 Monday .. 0 level .. 1 content
                          o.eyes   { lid, px, py } or a name in LOOK
                          o.sunk   0 .. 1 the eyes go in to push something down
                          o.tongue what tongue.js needs: { path, .. }, or nothing. With home: 1 it is back in the mouth, under the upper lip
                          o.wing   a wing still looks out of the shut mouth
                          o.breath 0 .. 1 the throat fills
     YOU.sit(hand, o), YOU.strike(hand, o)   the two that are needed most
   The parts, from the back: toes, boulder, haunches, belly, throat, arms, lower jaw, inside of the mouth, lower lip, head, eyes, tongue, lower lip once more.
   The lower jaw is one piece of green paper from cheek to cheek, a step darker than the head because the head keeps the Moon off it, and its upper edge is a thread of pale lip.
   Shut or open it is the same piece in the same paint: it only swings. So nothing flickers when he catches something */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { D, ell, lerp } = K, { fingers, sheet } = root.LIMBS;
const SKIN = '#98a942', BELLY = '#d6c388', THROAT = '#e6d39e', LIP = '#ecdcab', DUSK = '#baa96c';
const mixp = (a, b, t) => a.map((p, i) => { const q = b[i], z = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; if (p[2]) z.push(1); return z; });

/* ---------- the head and the lower jaw, shut and open, point for point ----------
   The upper jaw is bone. Open or shut it is the same head with the same lip: a bar from cheek to cheek, 0.89 of the head wide, its ends turned down a touch. When he opens his mouth he lifts
   his head a little (UP), and only the lower jaw swings, from the same two corners. In the photographs the bow of the upper lip is 4 hundredths of its width, and so it is here.
   He has turned his face a little to the left, away from the fly: it is the tongue that does the work. So the dip between the domes and the lowest point of the lip lie left of the middle,
   the left eye is narrower and the right cheek broader. The nose stands over the middle of the mouth, where a nose belongs */
const UP = 10;
// the shut mouth is one line. Its ends do the acting: mood -1 Monday .. 0 level .. 1 content
const mouthline = mood => { const m = Math.max(0, -mood), c = Math.max(0, mood), e = lerp(-66.4, -63.6, m) - 2.6 * c; return [[lerp(-55, -57, m), e], [-51.4, lerp(-66.2, -66.6, m) - 2 * c], [-30, -64 + 0.4 * c], [-2, -62.5 + 0.6 * c], [31, -63.8 + 0.4 * c], [51.4, lerp(-65.8, -66.2, m) - 2 * c], [lerp(56, 58, m), e + 0.4]]; };
// from the left corner of the mouth round the cheek, over the two domes, down the other cheek to the right corner, and back along the upper lip
const HEAD = [[[-53, -66.4, 1], [-55.6, -63.4], [-59.6, -65.6], [-62.6, -75], [-61, -87], [-55, -100], [-45, -110], [-34.5, -114.6], [-23, -112], [-13, -106.4], [-2, -104], [10, -106], [23, -112], [36, -115.4], [49, -110.6], [58.5, -99], [63.6, -86], [65, -74], [62, -65], [57, -62.6], [53.6, -66, 1], [32, -63.8], [0, -62.4], [-30, -64]]];
HEAD[1] = HEAD[0].map(([x, y, c], i) => { const q = { 0: [-57, -72.6], 1: [-59.4, -71], 2: [-61.8, -74.4], 3: [-62.8, -85], 17: [65, -84], 18: [63.6, -74], 19: [60.6, -70.6], 20: [58, -72.2], 21: [31, -77.4], 22: [0, -78], 23: [-30, -77.2] }[i] || [x, y - UP]; if (c) q.push(1); return q; });
// the upper lip from the right corner to the left. Open: a bar with its ends turned down, as they are when it is shut
const BAR = [
  [[53.6, -66, 1], [49.6, -65.7], [42, -64.9], [25, -63.4], [1, -62.4], [-21, -63.4], [-40, -65], [-49, -66], [-53, -66.4, 1]],
  [[58, -72.2, 1], [54.6, -74.6], [46, -76], [26, -76.9], [2, -77.2], [-22, -77], [-44, -76.1], [-53.6, -74.7], [-57, -72.6, 1]]];
// outer edge of the lower jaw, from corner to corner: one stretched skin with the cheeks, no step between them
const CHIN = [
  [[-52, -69, 1], [-59.4, -63.4], [-56, -57.4], [-43, -51], [-26, -46], [-4, -43.8], [16, -45], [34, -48], [51, -54.6], [61, -62], [52.6, -68.4, 1]],
  [[-60, -84, 1], [-63, -71], [-58.4, -52], [-44, -32.6], [-26, -16.6], [-6, -9.8], [13, -12.6], [33, -26.4], [53, -47.4], [64.8, -69], [62, -84, 1]]];
/* its inner edge, the lower lip. Shut it is the line of the mouth. Open it is not an even bow, for that would be a grin: in life the sides run down nearly straight to a blunt point, like the spout of a jug,
   0.48 of its width deep */
const RIM = [
  [[-53, -66.4, 1], [-48, -66], [-38, -64.9], [-26, -63.6], [-13, -62.8], [0, -62.4], [13, -62.7], [26, -63.4], [39, -64.6], [49, -65.7], [53.6, -66, 1]],
  [[-57, -72.6, 1], [-55.4, -60.6], [-47.4, -47.4], [-34.4, -35], [-20.4, -26], [-6, -22.4], [8.4, -24], [25, -31.6], [41.6, -45.6], [54.6, -59.8], [58, -72.2, 1]]];
/* a crack open: a third keyframe on the way, at CRACK. The mouth opens as a flat slot, like a letter box, and only then does the jaw fall; going straight from the line to the spoon he would smile on the way */
const CRACK = 0.36;
BAR[2] = [[55.4, -67.2, 1], [52.6, -69], [45, -71], [25, -72.6], [1, -72.8], [-21, -72.6], [-42, -71], [-50.8, -69.2], [-54.6, -67.2, 1]];
CHIN[2] = [[-55, -74, 1], [-61, -65], [-58, -53.6], [-46, -43.8], [-27, -38.8], [-4, -37.4], [15, -38.2], [35, -42.2], [53, -51.4], [62.4, -64], [56.4, -74, 1]];
RIM[2] = [[-54.6, -67.2, 1], [-52.8, -61.4], [-46.6, -57], [-34, -54.8], [-20, -53.8], [-4, -53.4], [12, -53.8], [28, -54.8], [42.6, -57], [52.2, -61.6], [55.4, -67.2, 1]];
const EYES = [[-36, -93.6, 10.6, 11.6, -3], [34, -94.8, 13, 12.4, 4]], NOSE = [[-7.6, -80.6], [5.6, -81.4]]; // over the middle of the mouth, shut and open. Open, the tongue may hide one of them

/* ---------- the parts ---------- */
const wart = (h, S, x, y, r, v) => h.dab(x, y, r * 1.15, r, 0, S, { v: v + 0.15, lift: 0.9, edge: 0.5, tk: 0.2 });
// an island: dark olive with a thin brown rim, thicker on the side away from the Moon, as on a green toad
function isle(h, pts, col, v = 0) { const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, r = Math.sqrt(Math.abs(K.area(pts)) / 3), k = 1 + 0.9 / r; h.flat(pts.map(([x, y]) => [cx + (x - cx) * k - 0.4, cy + (y - cy) * k + 0.45]), '#76612c', { v: v * 0.6 }); h.flat(pts, col, { v }); }

function boulder(h, S) {
  h.piece(sheet([[-70, -10], [-96, -10], [-96, 6], [-70, 8]], fingers(-96, 0, [[187, 16, 8.6, 6.4], [160, 19, 8.6, 6.6, -6], [130, 15, 8.6, 6.4, 6]], 'blunt', { palm: 8 })), C.moss, { v: -0.5, lift: 1.6 }); // toes: they stay at home, beside the haunch
  h.piece(sheet([[70, -13], [96, -13], [96, 3], [70, 5]], fingers(95, -4, [[-10, 15, 8.6, 6.4], [17, 18, 8.6, 6.6, 6], [46, 16, 8.6, 6.4, -6]], 'blunt', { palm: 8 })), C.moss, { v: 0, lift: 1.6 });
  const body = h.piece([[-86, 4], [-97, -16], [-99, -42], [-91, -67], [-74, -88], [-50, -101], [-18, -107], [16, -108], [48, -102], [73, -88], [90, -66], [98, -40], [97, -14], [88, 4], [40, 9], [-40, 9]], S, { v: -0.6, lift: 3.4 });
  h.on(body, () => { h.flat([[40, -120], [70, -88], [79, -58], [86, -28], [82, 12], [120, 12], [120, -120]], S, { v: 0.12 }); h.flat([[66, -104], [82, -76], [92, -50], [94, -26], [120, -26], [120, -110]], C.lime, { v: 0.08 }); });
  for (const [x, y, r, v] of [[-84, -64, 2.8, -0.45], [-76, -77, 1.9, -0.45], [-91, -47, 2, -0.5], [-67, -87, 1.5, -0.4], [80, -74, 3, 0.15], [87, -60, 1.9, 0.15], [73, -84, 1.7, 0.15], [92, -46, 1.4, 0.15]]) wart(h, S, x, y, r, v); }

function haunches(h, S) {
  const L = h.piece([[-70, 7], [-84, 9], [-103, 2], [-112, -15], [-108, -34], [-95, -46], [-80, -45], [-72, -36], [-70, -14]], S, { v: -0.42, lift: 2.6 });
  h.on(L, () => { h.flat([[-130, 20], [-130, -50], [-104, -36], [-98, -14], [-80, 0], [-50, 4], [-50, 20]], S, { v: -0.75 });
    isle(h, [[-104, -34], [-96, -42], [-84, -40], [-80, -31], [-88, -26], [-92, -17], [-101, -19]], C.deepmoss, -0.15); isle(h, [[-90, -7], [-83, -12], [-72, -10], [-66, -3], [-74, 1], [-86, 0]], C.deepmoss, -0.1); isle(h, [[-106, -8], [-101, -11], [-98, -6], [-102, -2]], C.deepmoss, -0.25); });
  const R = h.piece([[74, 6], [86, 8], [104, 0], [111, -19], [105, -39], [90, -49], [78, -44], [74, -26]], S, { v: -0.12, lift: 2.6 });
  h.on(R, () => { h.flat([[84, -60], [92, -38], [97, -16], [92, 14], [130, 14], [130, -60]], S, { v: 0.36 });
    isle(h, [[95, -44], [102, -37], [106, -24], [103, -14], [96, -17], [97, -28], [91, -36]], C.moss, -0.12); isle(h, [[94, -4], [100, -8], [104, -3], [98, 1]], C.moss, -0.1); }); }

function belly(h, B, breath, open = 0) { const br = pts => pts.map(([x, y]) => [x * (1 + 0.03 * breath), y > -58 ? y + (breath * 3.4 + open * 9.4) * Math.min(1, (y + 58) / 30) : y]); // it sags over the edge of the pad; the throat lies on it as a fold of its own, and that is what goes up and down when he breathes, and gives way when the jaw comes down
  const b = h.piece([[-52, -54], [-60, -34], [-59, -12], [-49, 4], [-27, 11.6], [-2, 14.4], [26, 13], [48, 6], [61, -11], [61, -35], [53, -54]], B, { v: 0, lift: 2, tex: 'chalk', tk: 0.4 });
  h.on(b, () => { h.flat([[-80, -60], [-50, -46], [-43, -20], [-29, -3], [-4, 5], [30, 4], [70, -8], [70, 26], [-80, 26]], DUSK, { v: -0.06, tex: 'chalk', tk: 0.4 });  });
  const t = h.piece(br([[-50, -62], [-58, -42], [-50, -26.5], [-29, -17], [-3, -13.6], [26, -15.6], [49, -26], [58, -43], [52, -62]]), THROAT, { v: 0.05, lift: 2.4, tex: 'chalk', tk: 0.4 });
  h.on(t, () => { h.flat(br([[-80, -70], [-50, -56], [-45, -38], [-30, -26.6], [-6, -21.8], [22, -22.4], [44, -31], [80, -46], [80, 0], [-80, 0]]), DUSK, { v: 0.16, tex: 'chalk', tk: 0.4 }); }); }

function arms(h, S) { // the left hand is turned in, as a heavy man lays his on a table; the right one is spread and holds on to the edge of the pad.
  // The islands are no pairs: on the left arm a large one high up and a small one at the wrist, on the right arm a single one low down (h.n += 4 stands for one that is gone, so that every later cut stays the same)
  const R = h.piece(sheet([[55, -56], [66, -65], [81, -62], [92, -49], [94, -34], [88, -19], [83, -7], [81, 3], [68, 6], [58.4, 1], [59.4, -6], [62.4, -15], [67, -26], [68, -36], [60, -43]], fingers(68, 1, [[20, 23, 11, 8.2, 16], [55, 27, 11, 8.4, 8], [90, 27, 11, 8.4, 2], [142, 27, 11, 7.8, 14]], 'blunt', { palm: 9.8 })), S, { v: 0.34, lift: [2.2, 60, -50, 3.4, 70, 10] });
  h.on(R, () => { h.flat([[44, -60], [62, -54], [74, -45], [78, -33], [72, -18], [63, -6], [61, 6], [52, 30], [24, 24], [30, -30]], S, { v: -0.2 }); isle(h, [[78, -35], [85, -33.4], [89.6, -25], [87, -14], [81, -9], [76.6, -13], [78.6, -21], [75, -27.6]], C.moss, 0); h.n += 4; });
  const L = h.piece(sheet([[-49, -61], [-59, -70], [-74, -68], [-87, -54], [-90, -37], [-84, -21], [-76, -7], [-71.6, 6], [-60, 8], [-54, 0], [-55.4, -6], [-58.4, -14], [-64, -27], [-65, -38], [-57, -47]], fingers(-62, 2, [[114, 21, 11, 8, -6], [74, 28, 11, 8.4, -4], [38, 33, 11, 8.4, 4], [2, 29, 10.6, 7.8, 10]], 'blunt', { palm: 9.8 })), S, { v: 0.05, lift: [2.2, -60, -60, 3.4, -60, 10] });
  h.on(L, () => { h.flat([[-54, -84], [-70, -65], [-79, -51], [-79, -36], [-72, -20], [-67, -4], [-74, 40], [-130, 30], [-120, -84]], S, { v: -0.5 }); isle(h, [[-83, -55], [-75, -61], [-66, -58], [-64, -49], [-70, -45], [-71, -36], [-79, -34], [-85, -43]], C.deepmoss, 0); isle(h, [[-76, -18], [-70, -22], [-66, -15], [-68, -8], [-73, -10]], C.deepmoss, 0.05); }); }

/* ---------- the eye: a hole in the head with gold under it. The lid is the head's own skin and lies over the upper half, as the shadow does in an eclipse ---------- */
const LOOK = { flat: { lid: 0.34, px: 0.02, py: 0.04 }, side: { lid: 0.32, px: 0.3, py: 0.06 }, up: { lid: 0.52, px: 0.34, py: -0.26 }, bored: { lid: 0.24, px: 0.02, py: 0.1 } };
function eye(h, S, [x, y, rx, ry, tilt], f, sunk = 0) { const e = h.at(x, y + sunk * 3, 1, tilt), top = -ry * f.lid;
  e.piece([[-rx * 1.06, ry * 0.1], [-rx * 0.92, ry * 0.76], [-rx * 0.42, ry * 1.26], [rx * 0.2, ry * 1.34], [rx * 0.78, ry * 1.02], [rx * 1.06, ry * 0.5], [rx * 1.08, ry * 0.05], [0, -ry * 0.1]], S, { v: 0.75, lift: 1.2, edge: 0.4 });
  if (sunk > 0.5) { e.flat([[-rx, -ry * 0.7], [0, -ry * 1.1], [rx, -ry * 0.7], [rx * 1.05, ry * 0.4], [0, ry * 0.62], [-rx, ry * 0.4]], S, { v: 0.62 }); e.slit([[-rx * 1.1, ry * 0.12], [-rx * 0.4, ry * 0.5], [rx * 0.4, ry * 0.5], [rx * 1.1, ry * 0.08]], 2.6); e.slit([[-rx * 0.7, -ry * 0.5], [0, -ry * 0.28], [rx * 0.7, -ry * 0.54]], 1.3, { col: '#5d6b35' }); return; }
  e.hole([[-rx, top, 1], [-rx * 0.92, ry * 0.36], [-rx * 0.34, ry * 0.94], [rx * 0.4, ry * 0.92], [rx * 0.93, ry * 0.32], [rx, top, 1], [0, top + ry * 0.06]], q => { q.flat(ell(0, 0, rx * 1.1, ry * 1.1), C.gold, { v: 0.25, cut: 0 }); q.flat(ell(rx * f.px, ry * f.py, rx * 0.6, ry * 0.47), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 2 });
  e.flat([[-rx * 0.9, -ry * 0.7], [-rx * 0.3, -ry * 1.3], [rx * 0.5, -ry * 1.32], [rx * 1.1, -ry * 0.76], [rx * 1.1, top], [0, top + 0.6], [-rx * 0.9, top - 0.6]], S, { v: 0.7 });
  e.slit([[-rx * 1.16, top - 0.4], [-rx * 0.4, top + 0.6], [rx * 0.4, top + 0.6], [rx * 1.16, top - 0.4]], 2.2); }
const nostril = (h, S, x, y, k = 1, rot = 0) => h.at(x, y, k, rot).hole([[-2.2, -0.7], [0.2, -1.4], [2.2, 0.5], [0.8, 1.6], [-1.4, 0.9]], null, { cut: 0, deep: 0, rim: S });

/* the lower lip: one pale band, thin at the corners, thick in the middle, and the wider he opens the more so: an even light line from corner to corner would be a smile. again: a second time, over the root of the tongue */
function lipband(H, rim, t, again) { const h = H.at(0, 0, 1, 0, { seed: 404 }), line = K.curve(rim, false, 0.8).map(p => [p[0], p[1]]), w = u => 0.15 + lerp(2.1, 4, t) * Math.pow(Math.sin(Math.PI * u), lerp(0.7, 1.5, t)), low = line.map((p, i) => { const u = i / (line.length - 1), a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * w(u), p[1] + (b[0] - a[0]) / l * w(u)]; });
  h.piece([...line, ...low.reverse()], LIP, { raw: 1, cut: 0, seed: 9, v: 0, lift: again ? 0 : 0.9, edge: again ? 0 : 0.4, tex: 'chalk', tk: 0.62 }); }

/* inside the mouth: the dark throat, the wall of the cheeks a little less dark, and the floor, a low mound that runs along behind the lip. The tongue grows out of it */
function inside(h, t) { const at = (P, y0) => P.map(([x, y, c]) => c ? [x, lerp(y0, y, t), 1] : [x, lerp(y0, y, t)]);
  h.flat(at([[-72, -84], [-51, -80], [-48, -64], [-37, -50], [-20, -42.6], [0, -40.6], [20, -42.4], [38, -50.6], [50, -64], [53, -80], [72, -84], [72, -4], [-72, -4]], -62), '#5b2230', { cut: 0.3, tk: 0.3 });
  h.piece(at([[-66, -54], [-46, -49], [-31, -41.6], [-16, -37.6], [-2, -36.4], [14, -37.4], [31, -42], [46, -49.6], [66, -55], [60, -4], [-60, -4]], -60), '#9a3148', { v: 0, lift: 1.6 * t, edge: 0.5, ek: 0.1, tk: 0.3 }); }

/* ---------- the whole toad ---------- */
const YOU = {};
/* LAYERS, for the sheets of the game. o.part: a list of names out of: back belly arms jaw home shade head eyes slit lip. Everything is cut in the usual order with the usual random numbers,
   and what is not on the list goes on to a canvas that nobody sees. o.sunkL, o.sunkR: one eye goes in by itself. o.cheeks 0 .. 1: his mouth is full */
const unseen = () => { const c = K.Sheets.canvas(2, 2).getContext('2d'); return c; };
YOU.draw = function (h, o = {}) {
  const S = o.skin || SKIN, B = o.belly || BELLY, t = K.clamp(o.open || 0), sunk = o.sunk || 0, f = typeof o.eyes === 'object' ? o.eyes : LOOK[o.eyes || 'flat'], at = P => !P[2] ? mixp(P[0], P[1], t) : t < CRACK ? mixp(P[0], P[2], t / CRACK) : mixp(P[2], P[1], (t - CRACK) / (1 - CRACK));
  let chin = at(CHIN); const up = y => y - UP * t, rim = at(RIM), eyes = EYES.map(e => [e[0], up(e[1]), ...e.slice(2)]), nose = NOSE.map(([x, y]) => [x, up(y)]); let head = at(HEAD); const line = mouthline(o.mood === undefined ? -0.7 : o.mood); if (t <= 0.02) { const L = line, at2 = x => { for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; }; for (const i of [0, 20, 21, 22, 23]) head[i] = [head[i][0], at2(head[i][0]) + 0.6, ...(head[i][2] ? [1] : [])]; }
  const sL = o.sunkL === undefined ? sunk : o.sunkL, sR = o.sunkR === undefined ? sunk : o.sunkR, ck = o.cheeks || 0;
  if (sL || sR) head = head.map((p, i) => { if (!(i > 4 && i < 17)) return p; const q = K.lerp(sL, sR, K.smooth((p[0] + 14) / 28)); return [p[0], p[1] + q * (Math.abs(p[0]) > 20 && Math.abs(p[0]) < 52 ? 7.5 : 3)]; });
  if (ck) { const out = ([x, y, c]) => { const q = ck * 7 * Math.exp(-Math.pow((y + 67) / 15, 2)) * K.smooth((Math.abs(x) - 40) / 16); return c ? [x, y, 1] : [x + Math.sign(x) * q, y]; }; head = head.map(out); chin = chin.map(out); }
  const home = o.tongue && o.tongue.home && root.TONGUE, seen = h.c, dark = o.part ? unseen() : null, to = n => { if (o.part) h.c = o.part.includes(n) ? seen : dark; };
  to('back'); boulder(h, S); haunches(h, S); to('belly'); belly(h, B, o.breath || 0, t); to('arms'); arms(h, S); to('jaw');

  // the lower jaw hangs from the two corners of the mouth; its shadow lies on the throat
  const lip = K.curve(rim, false, 0.7), roof = K.curve(at(BAR), false, 0.7), k = (a, b) => lerp(a, b, t); if (t > 0.02) head = [...roof.slice(-1), ...head.slice(1, 20), ...roof.slice(0, -1)]; // the head ends in the very same line as the mouth begins
  const jaw = h.piece([...chin, ...(t > 0.05 ? [[30, -90], [-32, -88]] : [[20, -72], [-20, -72]])], S, { v: -0.3, lift: [1.6, 0, -70, 3 + 3.4 * t, 0, -26] });
  h.on(jaw, () => { h.flat([[-90, k(-72, -100)], [-57.4, k(-64, -84)], [-56, k(-58, -62)], [-48.6, k(-52, -48)], [-34, k(-48.4, -30)], [-14, k(-46.4, -16.4)], [8, k(-46, -14.6)], [26, k(-47, -24)], [40, 0], [-90, 0]], S, { v: -0.6 });
    h.flat([[90, -100], [60.6, k(-72, -88)], [61, k(-64, -68)], [55, k(-57.4, -55)], [44, k(-52, -41)], [58, -26], [90, -26]], S, { v: 0.12 });
    if (t > 0.05) { h.flat([[-90, -100], [-40, -100], [-50, -70], [-56.4, -57], [-60, -50], [-90, -40]], S, { v: lerp(-0.6, -0.3, t) }); h.flat([[40, -100], [90, -100], [90, -44], [62, -56], [57, -62], [50, -76]], C.lime, { v: 0.3 * t }); } }); // up at the corners it has the colour of the cheek above it: one skin, stretched
  if (t <= 0.02) lipband(h, line.slice(1, -1).map(p => [p[0], p[1] + 0.7]), 0);
  if (t > 0.02) { h.hole([...lip, ...roof.map(p => [p[0], p[1] - 3])], () => { inside(h, t); if (home) root.TONGUE.draw(h.at(0, 0, 1, 0, { seed: 505 }), { rim: lip, ...o.tongue }); }, { col: C.throat, deep: o.part ? 0 : 6.6, raw: 1, cut: 0 }); lipband(h, rim, t);
    if (o.part) { to('shade'); const c = h.c, P0 = [...lip, ...roof.map(p => [p[0], p[1] - 3])].map(p => h.T(p)), [lx, ly] = h.light.dir, d = 6.6 * h.k, q = new Path2D(); c.save(); c.clip(h.path(P0)); q.rect(-9999, -9999, 29999, 29999); h.path(P0, -lx * d, -ly * d, q); c.fillStyle = K.css(h.light.shade, 0.5); c.fill(q, 'evenodd'); c.restore(); to('jaw'); } } // the head lies over the upper edge of the hole. What is home already, tongue and fly, lies in the hole: under the upper lip and in its shadow. It is painted by a hand of its own, so that the head after it is cut from the same paper as ever
  to('home'); if (o.wing && root.FLY && root.FLY.leftover) root.FLY.leftover(h.at(rim[6][0] + 2, rim[6][1] + 1, 1, 0));

  // the head: one piece, two domes, and it lies over the corners of the mouth
  to('head');
  const hd = h.piece(head, S, { v: 0.5, lift: t > 0.02 ? [k(2, 0.05), 0, k(-70, -74), 3.6, 0, k(-120, -108)] : [2, 0, -70, 3.6, 0, -120] }); // at the corners of the open mouth it does not lie on the jaw, it runs into it: no shadow there
  h.on(hd, () => { h.flat([[-90, up(-50)], [-90, up(-140)], [-44, up(-134)], [-53, up(-110)], [-52, up(-93)], [-44, up(-82)], [-28, up(-76)], [-12, up(-62)]], S, { v: -0.3 });
    h.flat([[20, up(-130)], [28, up(-113)], [41, up(-108)], [51, up(-97)], [55.6, up(-84)], [54.6, up(-70)], [64, up(-50)], [90, up(-50)], [90, up(-130)]], C.lime, { v: 0.3 }); h.flat([[-34, up(-130)], [-24, up(-114)], [-15, up(-107)], [-6, up(-104)], [2, up(-130)]], C.lime, { v: 0.2 }); });
  to('eyes'); eyes.forEach((e, i) => eye(h, S, e, f, i ? sR : sL)); to('head');
  nostril(h, S, nose[0][0], nose[0][1], 0.9, 14); nostril(h, S, nose[1][0], nose[1][1], 1, 8);
  for (const [x, y, r, v] of [[-55, -86, 1.7, 0.1], [-58, -79, 1.2, 0], [-15, -97.4, 1.5, 0.7], [-20.6, -94, 1, 0.7], [57, -82, 1.6, 0.5], [60, -76, 1.1, 0.5]]) wart(h, S, x, up(y) + (x < 0 ? sL : sR) * 2, r, v);
  if (o.part && !(o.part.includes('head'))) to('slit'); if (t <= 0.02) h.slit(line, 3, { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) });
  else for (const q of [[[-57.2, -72.6], [-59, -70.6], [-60, -67.2]], [[58.2, -72.2], [60.2, -70.2], [61.2, -66.8]]]) h.slit(q.map(([x, y]) => [x, lerp(y + UP, y, t)]), 1.2 * t, { col: '#5f7029', w: u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) }); // a fold in the cheek: the ends of the mouth go down a touch, open or shut

  // the tongue rises from behind the lower lip; the lip runs on in front of its root, unbroken
  if (o.part) { to('lip'); if (t > 0.02) lipband(h, rim, t, 1); h.c = seen; return { rim: K.curve(rim, false, 2.4).map(p => [p[0], p[1]]), roof: K.curve(at(BAR), false, 2.4).map(p => [p[0], p[1]]), eyes, nose }; }
  if (o.tongue && root.TONGUE && !home) root.TONGUE.draw(h, { rim: lip, ...o.tongue }, () => { const [x, y] = o.tongue.path[0], w = 40; h.on(h.path([[x - w, y - 24], [x + w, y - 24], [x + w, y + 40], [x - w, y + 40]].map(p => h.T(p))), () => lipband(h, rim, t, 1)); }); };
YOU.sit = (h, o = {}) => YOU.draw(h, { open: 0, ...o });
YOU.strike = (h, o = {}) => YOU.draw(h, { open: 1, ...o });
/* one eye by itself, for the sheets: the pouch, the hole with the gold in it and the shadow of its edge, the lid with its line. The pupil is left out: it moves. i: 0 the left one, 1 the right one.
   lid: how far it is open: 0.52 looks up, 0.34 as usual, 0 half shut; 'shut' and 'sunk' are shut. Gives back the hole, in units from the middle of the eye */
YOU.EYES = EYES; YOU.UP = UP;
YOU.eye = function (h, i, lid, o = {}) { const S = o.skin || SKIN, [x, y, rx, ry, tilt] = EYES[i];
  if (lid === 'shut') { eye(h, S, [0, 0, rx, ry, tilt], LOOK.flat, 1); return null; }
  const e = h.at(0, 0, 1, tilt), top = -ry * lid, hole = [[-rx, top, 1], [-rx * 0.92, Math.max(ry * 0.36, top + 1)], [-rx * 0.34, ry * 0.94], [rx * 0.4, ry * 0.92], [rx * 0.93, Math.max(ry * 0.32, top + 1)], [rx, top, 1], [0, top + ry * 0.06]];
  e.piece([[-rx * 1.06, ry * 0.1], [-rx * 0.92, ry * 0.76], [-rx * 0.42, ry * 1.26], [rx * 0.2, ry * 1.34], [rx * 0.78, ry * 1.02], [rx * 1.06, ry * 0.5], [rx * 1.08, ry * 0.05], [0, -ry * 0.1]], S, { v: 0.75, lift: 1.2, edge: 0.4 });
  e.hole(hole, q => q.flat(ell(0, 0, rx * 1.1, ry * 1.1), C.gold, { v: 0.25, cut: 0 }), { deep: 2 });
  const over = Math.min(-0.7 * ry, top - 5); // the lid comes down over the gold as one piece of skin
  e.flat([[-rx * 0.9, -ry * 0.7], [-rx * 0.3, -ry * 1.3], [rx * 0.5, -ry * 1.32], [rx * 1.1, -ry * 0.76], [rx * 1.1, top], [0, top + 0.6], [-rx * (lid < 0.2 ? 1 : 0.9), top - 0.6]], S, { v: 0.7 });
  e.slit([[-rx * 1.16, top - 0.4], [-rx * 0.4, top + 0.6], [rx * 0.4, top + 0.6], [rx * 1.16, top - 0.4]], 2.2);
  return K.curve(hole, true, 2).map(p => [p[0], p[1]]); };
Object.assign(root, { YOU, YOULOOK: LOOK });
})(typeof self !== 'undefined' ? self : globalThis);
