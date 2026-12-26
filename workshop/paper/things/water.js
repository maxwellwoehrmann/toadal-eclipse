/* WATER. Parcel "water": the approved water, his leaf, the lily and the reeds (kit/cut/pond.js, kit/cut/reeds.js) taken apart into the pieces a game can move. Nothing here is a new design; where a cut is approved, its own numbers stand here.
     water.paper      five pictures, the five sheets of the water. (0, 0) is the point of the waterline under the Moon; all five have the same one
     water.sliver     the ten shapes a light on the water has. In the game they are outlines (water.data.json: slivers), not pictures
     water.road, water.road.own     the Moon's road, and the short one that begins at his leaf when she is inside him: to look at; in the game it is the list in water.data.json
     pad.leaf.far .mid .near        three leaves for each row of the pond, pad.shadow.far .mid .near what lies under them, pad.yours, pad.yours.shadow, pad.yours.shade (his own shadow on it)
     lotus, lotus.pad               five steps from shut to open; the little leaf it lies on
     reed.blade       eighteen, nine for each corner, every one upright with its foot at (0, 0); reed.lying the two that have lain down
     reed.bare        four stalks of bulrushes; reed.head.1 .. .4 the head that belongs on each: a new one in three sizes, and the ripe one. reed.cattail is both together, for looking at
     tadpole.body, tadpole.tail     a puppet: the tail hangs at the point "tail" of the body
   The hour: water.paper@night, pad.leaf.mid@dawn .. (dusk, night, dawn, noon). Without it a thing has the hour of the light it is looked at in.
   Units are px of the approved picture, 840 wide: a pond that is U wide has U / 840 for each */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, P = root.POND, C = root.COLOURS, { Hand, D, rng, smooth, clamp, lerp, ell, band } = K, W = root.WATER = {}, DARK = '#06151b';
W.HOURS = { dusk: 'evening', night: 'night', dawn: 'dawn', noon: 'day' };
const COATS = Object.fromEntries(Object.keys(W.HOURS).map(n => [n, { hour: n }]));
/* The approved cuts, in their own size: the canvas is made larger, not the drawing, so bites, grain and shadow come out as they are in the approved picture. thick and lift a little more than there: on a telephone all of it is seen
   at less than half that size, and the small paper game, which he plays, has them stronger too */
const own = (h, seed, o, fn) => { const c = h.c, light = o.hour ? KIT.light(W.HOURS[o.hour]) : h.light, q = new Hand(c, light, { seed, mono: h.mono }), T = P.use(o.hour ? W.HOURS[o.hour] : KIT.hourOf(h)); q.px = h.px; q.log = h.log; q.thick = o.thick || 1.3; q.lift = o.lift || 1.2; c.save(); c.transform(...h.m); fn(q, T); c.restore(); };

/* ================= 1. the five sheets ================= */
// The upper edges are the approved ones between 0 and 840; to the left of that and to the right they go on, because a wide window shows more water. E: how far below the waterline each begins.
W.MOON = 664; W.LINE = 440; W.DEEP = 360; W.LEFT = -1072; W.RIGHT = 338; W.E = [0, 40, 98, 178, 278];
const EDGE = [null, [480, 10, 3, 32], [538, 14, 8, 78], [618, 20, 5, 96], [718, 22, 12, 60]], SLACK = 32; // [y, how uneven, seed, how far it sinks under the Moon]
const sink = (x, dip) => dip * smooth((x - 430) / 300) * (x > 760 ? 1 - (x - 760) / 400 : 1);
W.edge = i => { const L = W.MOON + W.LEFT, R = W.MOON + W.RIGHT;
  if (!i) return [[L, 440], [-330, 441.2], [-236, 438.8], [-150, 440.8], [-80, 439.4], [-20, 440], [60, 438.6], [150, 441], [262, 439.4], [380, 441], [470, 439], [590, 440.6], [700, 439], [790, 441], [860, 439.6], [930, 440.8], [R, 439.6]];
  const [y, amp, s, dip] = EDGE[i], p = [], at = (x, r) => [x, y + sink(x, dip) + (r() - 0.5) * amp]; { const r = rng(s); for (let x = -20; x <= 870; x += 50 + r() * 70) p.push(at(x, r)); }
  const l = rng(s + 40); for (let x = -20 - 60 - l() * 40; x > L + 30; x -= 50 + l() * 70) p.unshift(at(x, l)); p.unshift(at(L, l)); const m = rng(s + 80); for (let x = p[p.length - 1][0] + 60; x < R - 30; x += 50 + m() * 60) p.push(at(x, m)); p.push(at(R, m)); return p; };
// no sheet goes on for longer than the next one covers it: so much further down, that they can slide and rock without a gap
W.foot = i => (i === 4 ? 812 : EDGE[i + 1][0] + EDGE[i + 1][3] + EDGE[i + 1][1] / 2 + SLACK);
const BANKLINE = [[-250, 441.4, 230, 3.8], [-40, 441.2, 120, 3.4], [120, 441.5, 260, 4], [470, 441, 240, 4], [790, 441.5, 130, 3.6], [948, 441.2, 70, 3.2]]; // the bank lies dark on the first of the water
W.sheet = (h, T, i) => { const p = W.edge(i), y = W.foot(i), q = { tex: 'roll', grain: 0, big: 2, tk: 0.8, edge: 0.8, ek: 0.2, turn: 5, max: 120, lift: [1.6, 1.2, 1.4, 1.6, 1.8][i] };
  h.c.save(); h.c.beginPath(); h.c.rect(W.MOON + W.LEFT, 400, W.RIGHT - W.LEFT, y - 400); h.c.clip(); // it is cut off level at the sides and below: nobody sees that edge
  h.piece([[p[0][0] - 40, p[0][1]], ...p, [p[p.length - 1][0] + 40, p[p.length - 1][1]], [W.MOON + W.RIGHT + 40, y + 40, 1], [W.MOON + W.LEFT - 40, y + 40, 1]], T.water[i], q); if (!i) for (const [x, v, l, t] of BANKLINE) P.sliver(h, x, v, l, t, T.pad, { edge: 0, a: 0.55 }); h.c.restore(); };
W.NAMES = ['far', 'second', 'third', 'fourth', 'near'];
KIT.thing('water.paper', { box: [W.LEFT, -4, W.RIGHT, 372], seed: 18, coats: COATS, frames: [0, 1, 2, 3, 4].map(sheet => ({ sheet })) }, (h, o) => own(h, 18 + (o.sheet || 0) * 7, o, (q, T) => { q.c.translate(-W.MOON, -W.LINE); W.sheet(q, T, o.sheet || 0); }));

/* ================= 2. slivers of light ================= */
/* Ten shapes, cut by the recipe of the approved ones (POND.sliver) and written down as outlines: x from -0.5 to 0.5 along it, y from -0.5 to 0.5 across. One stretches them to any length and thickness: their ends run out to nothing
   anyway. [seed, 1 with a waist, where it is thickest] */
const SHAPES = [[5, 0, 0.42], [31, 1, 0.46], [47, 0, 0.6], [12, 0, 0.36], [68, 1, 0.58], [83, 0, 0.5], [94, 0, 0.66], [23, 1, 0.38], [71, 0, 0.45], [59, 0, 0.55]];
W.SLIVERS = SHAPES.map(([s, waist, m]) => { const l = 130, t = 7, L = -l / 2, r = rng(s), u = (a = 0.42) => t * (a + 0.2 * r()), d = (r() - 0.5) * t * 0.7, p = waist
  ? [[L, d, 1], [L + l * m * 0.55, -u()], [L + l * m, -t * 0.14], [L + l * (m + (1 - m) * 0.42), -u()], [L + l, -d, 1], [L + l * (m + (1 - m) * 0.5), u()], [L + l * (m + 0.02), t * 0.2], [L + l * m * 0.5, u()]]
  : [[L, d, 1], [L + l * m * 0.6, -u(0.34)], [L + l * m, -u()], [L + l * (m + (1 - m) * 0.55), -u(0.28)], [L + l, -d, 1], [L + l * (m + (1 - m) * 0.4), u(0.34)], [L + l * m * 0.8, u()], [L + l * m * 0.36, u(0.24)]];
  const cut = new Hand(null, KIT.light('evening'), { seed: s }).outline(p, { amp: 0.15, soft: 0.42 }), out = []; for (const [x, y] of cut) { const q = [Math.round(x / l * 1000) / 1000, Math.round(y / t * 1000) / 1000], b = out[out.length - 1]; if (!b || Math.abs(b[0] - q[0]) * l + Math.abs(b[1] - q[1]) * t > 0.9) out.push(q); } return out; });
W.lay = (h, [x, y, l, t, , shape], col, o = {}) => h.piece(W.SLIVERS[shape].map(([a, b]) => [x + a * l, y + b * t]), col, { raw: 1, cut: 0, v: 0.15, lift: 1, edge: 0, tex: 'roll', tk: 0.4, ...o });
// the road: [x, y, length, thickness, paper, shape]. x from under the Moon, y from the waterline, in units; paper 0 light, 1 a tone further back. These are the places of the approved picture
W.ROAD = [[12, 3, 210, 4, 0, 0], [-16, 9, 120, 4.5, 0, 7], [48, 13, 150, 5.5, 0, 1], [-54, 15, 60, 3, 1, 5], [4, 21, 170, 6, 0, 2], [92, 24, 84, 4, 1, 8], [-32, 30, 90, 4.5, 0, 6], [42, 35, 130, 6, 0, 4], [-68, 42, 56, 3.4, 1, 9], [6, 46, 96, 5, 0, 5], [84, 52, 84, 5, 1, 0], [-36, 59, 74, 5, 0, 8], [36, 65, 96, 5.5, 0, 2], [-78, 77, 66, 4.4, 1, 3], [12, 88, 60, 4, 1, 6], [22, 118, 88, 5.4, 0, 9], [30, 148, 110, 6.4, 0, 2], [-42, 156, 76, 6, 0, 8], [0, 168, 60, 4.4, 1, 5], [-24, 182, 104, 7.6, 0, 7], [-60, 202, 54, 5, 1, 8], [-14, 218, 50, 5, 0, 3], [38, 262, 118, 7.4, 0, 4], [22, 302, 130, 8, 0, 6], [114, 316, 90, 7, 1, 9], [64, 336, 150, 9, 0, 0]];
// when she is inside him: fifteen, from the edge of his leaf towards us and to both sides. (0, 0): where he sits; short, in the straw of the light on his leaf
W.OWN = [[-96, 58, 120, 6, 0, 3], [58, 62, 160, 7, 0, 1], [186, 50, 70, 4.6, 1, 5], [-214, 46, 64, 4.4, 1, 8], [-22, 72, 96, 5, 1, 0], [142, 74, 88, 5.4, 0, 6], [-160, 72, 82, 5, 0, 9], [44, 83, 70, 5, 1, 2], [-74, 86, 104, 6.4, 0, 7], [108, 93, 66, 5, 1, 9], [4, 97, 118, 7, 0, 5], [-128, 101, 58, 4.8, 1, 6], [70, 108, 92, 6.4, 0, 8], [-34, 113, 76, 6, 1, 3], [22, 122, 54, 5, 0, 0]];
W.OWNPAPER = ['#f1cb6a', '#d8bd68']; // the slivers under the porch lamp have the same two (light.data.json: lamp.streak.paints)
// what the horizon leaves on the water. dusk: the last of the sun, x from the left edge of the window (light.hours.dusk.strips); dawn: seven slivers of the sky, x from the middle (light.data.json: farwater)
W.GLOW = { dusk: { from: 'left', list: [[60, 5, 170, 4, 1, 2], [196, 10, 120, 4, 2, 5], [330, 6, 130, 3.4, 1, 0], [24, 22, 90, 4, 2, 6], [212, 29, 76, 3.6, 1, 9], [340, 22, 70, 3, 0, 3], [76, 36, 60, 3.4, 0, 8]] },
  dawn: { from: 'middle', paint: '#6da094', list: [[-324, 6.5, 160, 4.2, 0, 3], [-68, 9.5, 214, 5, 0, 0], [50, 23.5, 158, 5.6, 0, 1], [-120, 33.5, 124, 5, 0, 8], [386, 23, 104, 4.8, 0, 5], [146, 40, 126, 5.2, 0, 2], [296, 59, 138, 5.8, 0, 6], [-478, 18, 130, 4.6, 0, 9], [-560, 38, 96, 4.4, 0, 4], [560, 14, 120, 4.4, 0, 7]] } };
// streaks: ripples of the next lighter water, round whoever lies in it, and four that lie about by themselves. [x, y, length, thickness, which sheet's paper, shape]
W.RIPPLES = { flat: [[-58, -2.5, 39, 3, 2, 3], [4, 6, 73, 4, 2, 1], [58, -7.5, 34, 3, 2, 9], [-27, 15, 50, 3.4, 2, 6]], bull: [[-43, -1, 43, 3.6, 2, 5], [19, 1.5, 58, 4.4, 2, 1], [67, -1.5, 38, 3.4, 2, 8], [-10, 9, 72, 3.8, 2, 0], [38, 13, 34, 3, 2, 3], [-53, 7.5, 24, 2.6, 2, 9]] };
W.STREAKS = [[-560, 232, 90, 3.6, 2, 0], [-446, 318, 120, 4, 2, 5], [-330, 124, 76, 3, 1, 8], [-598, 146, 64, 3, 1, 3], [-250, 338, 104, 4, 2, 2], [-820, 190, 110, 3.4, 1, 6], [-900, 300, 130, 4, 2, 9], [180, 248, 80, 3.6, 2, 4], [210, 116, 70, 3, 1, 1]];
KIT.thing('water.sliver', { seed: 19, coats: COATS, frames: SHAPES.map((q, shape) => ({ shape })) }, (h, o) => own(h, 19, o, (q, T) => W.lay(q, [0, 0, 130, 7, 0, o.shape || 0], T.road[o.dim ? 1 : 0])));
KIT.thing('water.road', { seed: 19, coats: COATS, box: [-110, 0, 160, 346] }, (h, o) => own(h, 19, o, (q, T) => W.ROAD.forEach(s => W.lay(q, s, T.road[s[4]]))));
KIT.thing('water.road.own', { seed: 19, coats: COATS }, (h, o) => own(h, 19, o, q => W.OWN.forEach(s => W.lay(q, s, W.OWNPAPER[s[4]]))));

/* ================= 3. leaves ================= */
/* POND.pad, apart: shadow, leaf. s: the place of the leaf in the approved picture, by which chance is thrown there, so an approved leaf keeps its cut */
const form = (o, K1, a, b, dx, dy, k) => [...K1.map(([w, z]) => [Math.cos(w * D) * a * z + dx, Math.sin(w * D) * b * z + dy]), [Math.cos(o.cut * D) * o.rx * k, Math.sin(o.cut * D) * o.ry * k, 1]];
W.pad = (h, T, o, part) => { const { rx, ry, cut, s } = o, r = rng((s[0] * 3 + s[1]) | 0), n = 20, [paper, lit, rim] = T.pads[o.deep], e = o.rim || Math.min(4.4, 1.5 + rx * 0.016), K1 = []; for (let i = 0; i < n; i++) K1.push([cut + 9 + (342 * i) / (n - 1), (0.965 + 0.06 * r()) * (i === 0 || i === n - 1 ? 0.95 : 1)]);
  if (part === 'shadow') { h.flat(form(o, K1, rx * 1.01, ry, -2.4 - rx * 0.016, 2.4 + ry * 0.05, 0.3), DARK, { tk: 0 }); return; }
  h.piece(form(o, K1, rx, ry, 0, 0, 0.24), rim, { lift: 0, edge: 0.4, ek: 0.5, tex: 'chalk', tk: 0.4, soft: 0.42 });
  const m = h.piece(form(o, K1, rx - e, ry - e * 0.66, -e * 0.26, e * 0.24, 0.2), paper, { v: 0, lift: 0, edge: 0, tex: 'brush', soft: 0.42 });
  h.on(m, () => { h.flat([[rx * 0.1, -ry * 1.2], [rx * 0.46, -ry * 0.62], [rx * 0.64, ry * 0.05], [rx * 0.52, ry * 0.7], [rx * 0.32, ry * 1.3], [rx * 1.3, ry * 1.3], [rx * 1.3, -ry * 1.3]], lit, {}); const k = o.ribs, w = Math.min(1.6, 0.6 + rx * 0.005);
    for (let i = 0; i < k; i++) { const a = cut + 24 + (314 * (i + 0.3 * r())) / (k - 0.7), z = 0.76 + 0.14 * r(); h.slit([[Math.cos(a * D) * rx * 0.1, Math.sin(a * D) * ry * 0.1], [Math.cos(a * D + 0.04) * rx * 0.5, Math.sin(a * D + 0.04) * ry * 0.5], [Math.cos(a * D) * rx * z, Math.sin(a * D) * ry * z]], w, { col: K.mix(paper, rim, 0.42), w: t => Math.pow(1 - t, 0.5) * 0.9 + 0.1 }); } }); };
W.PADS = { far: [{ rx: 62, ry: 10.8, cut: 160, ribs: 5, deep: 0, s: [142, 456] }, { rx: 62, ry: 11.4, cut: 20, ribs: 5, deep: 0, s: [256, 459] }, { rx: 62, ry: 10.4, cut: 262, ribs: 6, deep: 0, s: [654, 459] }],
  mid: [{ rx: 92, ry: 20.4, cut: 100, ribs: 7, deep: 1, s: [638, 558] }, { rx: 92, ry: 19.4, cut: 206, ribs: 7, deep: 1, s: [120, 522] }, { rx: 92, ry: 21, cut: 338, ribs: 6, deep: 1, s: [172, 612] }],
  near: [{ rx: 134, ry: 35.4, cut: 77, ribs: 10, deep: 2, s: [742, 698] }, { rx: 134, ry: 33.6, cut: 250, ribs: 9, deep: 2, s: [238, 775] }, { rx: 134, ry: 36, cut: 30, ribs: 8, deep: 2, s: [781, 768] }],
  yours: [{ rx: 218, ry: 56, cut: 118, ribs: 13, deep: 2, rim: 5, s: [418, 716] }], lotus: [{ rx: 38, ry: 8.6, cut: 200, ribs: 6, deep: 2, s: [372, 783] }] };
for (const row of ['far', 'mid', 'near']) { const f = W.PADS[row].map((q, cut) => ({ cut })); KIT.thing('pad.leaf.' + row, { seed: 22, coats: COATS, frames: f }, (h, o) => own(h, 22 + (o.cut || 0) * 5, o, (q, T) => W.pad(q, T, W.PADS[row][o.cut || 0]))); KIT.thing('pad.shadow.' + row, { seed: 22, frames: f }, (h, o) => own(h, 22 + (o.cut || 0) * 5, o, (q, T) => W.pad(q, T, W.PADS[row][o.cut || 0], 'shadow'))); }
KIT.thing('pad.yours', { seed: 21, coats: COATS }, (h, o) => own(h, 21, o, (q, T) => W.pad(q, T, W.PADS.yours[0]))); KIT.thing('pad.yours.shadow', { seed: 21 }, (h, o) => own(h, 21, o, (q, T) => W.pad(q, T, W.PADS.yours[0], 'shadow')));
KIT.thing('lotus.pad', { seed: 23, coats: COATS }, (h, o) => own(h, 23, o, (q, T) => W.pad(q, T, W.PADS.lotus[0]))); KIT.thing('lotus.pad.shadow', { seed: 23 }, (h, o) => own(h, 23, o, (q, T) => W.pad(q, T, W.PADS.lotus[0], 'shadow')));
// what he himself throws on his leaf; (0, 0) is the middle of the leaf, 4 units to the right of him and 16 below the ground he sits on
W.SHADE = [[-214, -12], [-180, 18], [-122, 36], [-48, 42], [24, 36], [148, 12], [182, -10], [142, -26], [-158, -26]]; KIT.thing('pad.yours.shade', { seed: 21 }, (h, o) => own(h, 24, o, q => q.flat(W.SHADE, DARK, { tk: 0 })));

/* ================= 4. the lily ================= */
/* The open one is the approved one. Shutting, every petal stands up, the outer ones last; the two leaves that held the bud come to the front. o.open 0 .. 1 */
W.lily = (h, open) => { const u = smooth(open), pet = (a, l, w, v, col = C.lily, more = {}) => { const z = h.at(0, 0, 1, a); z.piece([[0, 0, 1], [w * 0.52, -l * 0.42], [w * 0.36, -l * 0.8], [0, -l, 1], [-w * 0.4, -l * 0.78], [-w * 0.5, -l * 0.4]], col, { v, lift: 1.6, edge: 0.6, tex: 'chalk', ...more }); };
  const back = [[-74, 24, 13, -0.4], [72, 24, 13, 0], [-46, 27, 14, -0.2], [46, 27, 14, 0.2], [-16, 28, 14, -0.05], [18, 29, 14, 0.3]], front = [[-60, 18, 12, 0.1], [58, 18, 12, 0.4], [0, 20, 13, 0.5]];
  for (const [a, l, w, v] of back) pet(a * lerp(0.17, 1, u) + (1 - u) * 1.5, l * lerp(0.98, 1, u), w * lerp(0.86, 1, u), v);
  for (const [a, l, w, v] of front) pet(a * lerp(0.2, 1, u), l * lerp(a ? 1.28 : 1.22, 1, u), w * lerp(1.02, 1, u), v);
  if (open < 0.6) { const g = 1 - open / 0.75; pet(-lerp(17, 60, 1 - g), 17 * (0.6 + 0.4 * g), 9, -0.35, '#69a386', { tex: 'brush' }); pet(lerp(15, 58, 1 - g), 19 * (0.6 + 0.4 * g), 9.4, 0.15, '#69a386', { tex: 'brush' }); }
  if (open > 0.6) h.flat(ell(0, -5, 5 * open, 3.4 * open, 0, 9), C.gold, { v: 0.2, cut: 0 }); };
KIT.thing('lotus', { seed: 25, box: [-30, -32, 30, 3], frames: [0, 0.25, 0.5, 0.75, 1].map(open => ({ open })) }, (h, o) => own(h, 25, o, q => W.lily(q, o.open === undefined ? 1 : o.open)));

/* ================= 5. reeds ================= */
/* Eighteen blades, REEDS.blade each: dark, the half on the Moon's side a little lighter. Upright, foot at (0, 0), and ten units of it below that, for the edge of the window. How it leans is the program's business: it bends the picture.
   [height, width, line, kind]. The first nine stand in the left corner, the others in the right one, in the order in which the game plants them */
W.BLADES = [
  [307, 19, [[0, 10], [-5, -100], [-4, -204], [6, -307]]], [387, 20, [[0, 10], [6, -128], [6, -262], [-3, -387]]],
  [250, 17, [[0, 10], [-3, -92], [0, -178], [15, -237], [38, -249], [59, -225], [68, -186]]], // it goes up, and then it does not
  [332, 13, [[0, 10], [-6, -112], [-7, -226], [2, -332]]], [341, 17, [[0, 10], [-2, -120], [1, -236], [13, -308], [31, -341]]],
  [221, 0, [[0, 10], [-3, -80], [1, -168]], 'arrow', [2, -178, 0.92, 7]], [216, 18, [[0, 10], [4, -76], [2, -150], [-7, -216]]], [233, 11, [[0, 10], [5, -84], [7, -166], [2, -233]]], [175, 16, [[0, 10], [-4, -60], [-3, -122], [5, -175]]],
  [452, 21, [[0, 10], [-7, -152], [-5, -306], [4, -452]]], [296, 18, [[0, 10], [6, -98], [7, -196], [0, -296]]], [250, 14, [[0, 10], [2, -92], [-3, -178], [-14, -226], [-29, -250]]],
  [201, 17, [[0, 10], [-4, -70], [-2, -140], [7, -201]]], [269, 12, [[0, 10], [4, -88], [4, -184], [-3, -269]]], [246, 15, [[0, 10], [4, -86], [3, -168], [-9, -231], [-27, -246], [-47, -234], [-62, -205]]],
  [324, 19, [[0, 10], [4, -112], [2, -220], [-6, -324]]], [322, 15, [[0, 10], [-6, -104], [-5, -214], [2, -322]], 'twin', [[4, 10], [12, -66], [22, -128], [34, -196]]], [342, 15, [[0, 10], [5, -116], [3, -234], [-4, -342]]]];
W.blade = (h, i) => { const [, w, line, kind, more] = W.BLADES[i], R = root.REEDS;
  if (kind === 'arrow') return R.arrow(h, more[0], more[1], more[2], more[3], line);
  if (kind === 'twin') { R.blade(h, more, 11); return R.blade(h, line, w); }
  return R.blade(h, line, w); };
KIT.thing('reed.blade', { seed: 31, coats: COATS, frames: W.BLADES.map((q, blade) => ({ blade })) }, (h, o) => own(h, 31 + (o.blade || 0) * 3, o, q => W.blade(q, o.blade || 0)));
// the two that have lain down, one in each corner, as in the approved picture. They do not bend. (0, 0) is the corner of the window
KIT.thing('reed.lying', { seed: 33, coats: COATS, frames: [{ side: 0 }, { side: 1 }] }, (h, o) => own(h, 33, o, q => (o.side ? root.REEDS.blade(q, [[6, 44], [-14, 20], [-42, 6], [-78, 2], [-104, 8]], 9.5, { side: -1 }) : root.REEDS.blade(q, [[14, 42], [38, 6], [75, -14], [118, -18], [150, -9]], 10.5))));
/* Bulrushes. The brown head is the top sixth of the stalk, where a tap looks for it: from the tip down to 0.17 of the height, and the spike 0.05 above. 0.35, 0.6, 0.82: the next one, first green; 1 the ripe one.
   [height, line of the stalk, turn of the head, an old one: shorter, thicker, lopsided] */
W.RUSH = [[420, [[0, 10], [-5, -210], [0, -420]], 1.4, 0], [302, [[0, 10], [4, -150], [0, -302]], -2, 1], [521, [[0, 10], [7, -262], [0, -521]], -1.2, 0], [361, [[0, 10], [-4, -180], [0, -361]], 2.4, 1]];
W.HEADS = [0.35, 0.6, 0.82, 1];
W.rush = (h, i) => { const T = P.T, [H, line, rot, old] = W.RUSH[i], k = H / 276, w = Math.min(1.25, 0.72 + H / 1100), top = [line[2][0], -H], low = [0, -H * 0.8];
  h.piece(band([line[0], line[1], [low[0] * 0.6 + top[0] * 0.4, low[1]], [top[0], -H]], [6.4 * w, 5.4 * w, 4 * w, 2.6 * w], { ends: [0, 0] }), T.reed, { v: 0.1, lift: 3, edge: 0.8, ek: 0.3 }); // its upper end is what is left when the head has burst: the core
  const spike = h.at(top[0], -H, k, rot, { seed: 71 + i }); spike.piece(old ? [[-1.5, 3, 1], [-1.2, -6], [0.5, -13.5, 1], [1.4, -6], [1.6, 3, 1]] : [[-1.4, 3, 1], [-1.3, -7], [-0.2, -14.5, 1], [0.7, -14, 1], [1.4, -6], [1.5, 3, 1]], T.reed, { lift: 1.4 });
}; // the head begins a hand's breadth under the point of the spike
W.head = (h, i, head) => { const [H, , rot, old] = W.RUSH[i], k = H / 276, q = h.at(0, 0, k * head, rot, { seed: 81 + i }), y = old ? 33.6 : 39, S = old ? [[-5.4, -29], [-1, -33.6], [4.6, -31.4], [7.4, -20], [8, -4], [4.6, 4.6], [-3, 5.6], [-7.6, -1], [-7.6, -15]] : [[-6, -34], [0, -39], [6.4, -34], [7, -16], [6.6, 4], [0, 8], [-6.6, 4], [-7, -14]], [col, lit] = head < 0.5 ? ['#5d6b35', '#8c9d3e'] : head < 0.7 ? ['#6d5430', '#96703a'] : [C.rust, C.clay], fat = head < 1 ? 1 - (1 - head) * 0.24 : 1;
  const c = q.piece(S.map(([a, b]) => [a * fat, b + y]), col, { v: -0.05, lift: 3, edge: 0.9, tex: 'sponge' }); q.on(c, () => q.flat((old ? [[2, -44], [1, -24], [4, -10], [1, 12], [14, 12], [14, -44]] : [[1.5, -44], [3, -20], [2, 12], [14, 12], [14, -44]]).map(([a, b]) => [a * fat, b + y]), lit, { v: 0.1, tex: 'sponge' })); };
// Two pieces, because a head does not bend: the stalk with its foot at (0, 0), and the head hanging down from its own (0, 0), which is the tip of the stalk
KIT.thing('reed.bare', { seed: 32, coats: COATS, frames: [0, 1, 2, 3].map(rush => ({ rush })) }, (h, o) => own(h, 32 + (o.rush || 0) * 9, o, q => W.rush(q, o.rush || 0)));
for (const i of [0, 1, 2, 3]) KIT.thing('reed.head.' + (i + 1), { seed: 33, coats: COATS, frames: W.HEADS.map(head => ({ head })) }, (h, o) => own(h, 32 + i * 9, o, q => W.head(q, i, o.head === undefined ? 1 : o.head)));
KIT.thing('reed.cattail', { seed: 32, coats: COATS }, (h, o) => own(h, 32 + (o.rush || 0) * 9, o, q => { const i = o.rush || 0; W.rush(q, i); W.head(q.at(W.RUSH[i][1][2][0], -W.RUSH[i][0]), i, o.head || 1); }));

/* ================= 6. the tadpole ================= */
/* Seen from above, its nose to the right. Units: 10 is half its body, from the nose to the end of a long tail 48; the program lays it flat on the water (0.62 as high) and turns it before that. No shadow: it is in the water. o.legs 0, 2, 4 */
const TAD = '#12202a', t0 = { lift: 0, edge: 0.9, ek: 0.5, tk: 0.3, cut: 0.4 };
const leg = (h, x, d, back) => { const y = d * 6; h.piece(band(back ? [[x, y], [x - 7, y + d * 6], [x - 15, y + d * 2.6]] : [[x, y], [x + 4, y + d * 6], [x + 10, y + d * 6.6]], [4.4, 3.4, 2.2], { ends: [1, 1] }), TAD, { ...t0, edge: 0.6 }); };
KIT.thing('tadpole.body', { seed: 41, points: { tail: [-8, 0] }, box: [-24, -17, 17, 17], frames: [{ legs: 0 }, { legs: 2 }, { legs: 4 }] }, (h, o) => own(h, 41, { thick: 1, lift: 1, ...o }, q => { const n = o.legs || 0; if (n) for (const d of [-1, 1]) leg(q, -6, d, 1); if (n > 2) for (const d of [-1, 1]) leg(q, 5, d, 0);
  q.piece([[13.4, 0.6], [11, 6.6], [3, 9.6], [-6, 7.4], [-11.6, 2.4], [-11.8, -2], [-6, -7], [3, -9.6], [10.8, -6.8]], TAD, t0); for (const d of [-1, 1]) q.flat(ell(5.6, d * 4.6, 2.5, 2.4, 0, 9), '#e9e2c6', { cut: 0, tk: 0 }); }));
KIT.thing('tadpole.tail', { seed: 42, box: [-31, -7, 4, 7], frames: [{ long: 1 }, { long: 0.72 }, { long: 0.4 }] }, (h, o) => own(h, 42, { thick: 1, lift: 1, ...o }, q => { const l = 28 * (o.long || 1); q.piece([[3, -4, 1], [-l * 0.2, -4.6], [-l * 0.5, -5.2], [-l * 0.82, -3], [-l, 0.6, 1], [-l * 0.7, 3], [-l * 0.36, 4.2], [3, 4, 1]], TAD, t0); }));
KIT.thing('tadpole', { seed: 41 }, (h, o) => { const j = h.at(-8, 0, 1, o.wag === undefined ? 14 : o.wag, { seed: 42 }), n = o.legs || 0; KIT.THINGS['tadpole.tail'].draw(j, { long: n > 2 ? 0.4 : n ? 0.72 : 1 }); KIT.THINGS['tadpole.body'].draw(h, { legs: n }); });
KIT.thing('tadpole.legs', { seed: 41 }, (h, o) => KIT.THINGS.tadpole.draw(h, { legs: 2, ...o }));
})(typeof self !== 'undefined' ? self : globalThis);
