/* THE SKY AFTER THE MOON, first half: Venus, Mars, Mercury and the Sun. (Jupiter, Saturn, Uranus, Neptune and the Earth are in planets-b.js.) The Moon (moon.js) is the model: 100 units
   are HER radius, (0, 0) is the middle, all pieces of one planet share it, and the eyes have been learnt from her five sisters, though nobody has the eyes of another.
     planet.<id>             the body, without a face, as large as its size says
     planet.<id>.eye.l, .r   shut, nearly shut, as far open as it ever is. No pupils: the engine puts them in (stare in js/paper-pond.js), by the numbers in P.FACES
     planet.<id>.mouth       at rest, and an "oh" for when a tongue arrives
     planet.sun.over         the glasses. They lie in front of the face
     planet.mars.moon.1, .2  Phobos and Deimos, each round its own (0, 0). The engine lets them go round (moons in P.FACES)
     planet.mercury.back     Mercury turned round, without a face
     planet.pick.<id>        all of it, small, with pupils, for the page
   The numbers go into things/planet-<id>.data.json (bake/planets-a-numbers.js) */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, C = root.COLOURS, { ell, clamp, band } = K, P = root.PLANETS_A = {}, { cutout } = K, EYE = '#fbf3d6';
const thick = v => Math.pow(Math.sin(Math.PI * clamp(v)), 0.3), hair = v => Math.pow(1 - clamp(v), 0.55), even = () => 1, chalk = { tex: 'chalk' };
/* eyes: [across, down, half as wide as it is, turn]. ball: it lies so much lower than the edge of the resting lid and is so tall. low: so far the lid comes down when it is nearly shut. hang: its edge hangs so
   much lower in the middle. All but size are shares of that half width. look: the pupils. The same as FACES in moon.js.
   moons: r how far out, in the same units; flat: how flat the round looks (0 a line, 1 a circle); tilt: degrees; secs: once round (the inner one is four times as fast, as it is up there); at: where it starts, 0 to 1; near: where it is in the small picture, and whether in front */
P.FACES = {
  // it is all for her
  venus: { size: 1, eyes: { l: [-42, -14, 28, -7], r: [27, -21, 30, 10] }, ball: [0.02, 0.86], low: 0.36, hang: 0.12, look: { iris: ['#8a4a22', 0.46], pupil: 0.27, by: [0.3, 0.44], out: 0.4 } },
  // what are you looking at
  mars: { size: 0.82, eyes: { l: [-33, -8, 22, 17], r: [21, -11, 23, -15] }, ball: [0.02, 0.78], low: 0.28, hang: 0, look: { iris: ['#6b2a17', 0.36], pupil: 0.2, by: [0.24, 0.38], out: 0.5 },
    moons: [{ r: 112, flat: 0.62, tilt: -16, secs: 15, at: 0.06, near: [93, -26, false] }, { r: 142, flat: 0.58, tilt: -10, secs: 62, at: 0.42, near: [-88, 40, false] }] },
  // it cannot stay
  mercury: { size: 0.66, eyes: { l: [-25, -14, 21, -11], r: [21, -11, 14, 9] }, ball: [0.44, 1], low: 0.56, hang: 0.05, look: { button: '#a39c86', pupil: 0.3, by: [0.5, 0.86], out: 0.5 } },
  // good morning
  sun: { size: 1.35, eyes: { l: [-49, -43, 35, -3], r: [45, -50, 37, 5] }, ball: [0.02, 0.84], low: 0.3, hang: 0.08, look: { iris: ['#8a4a1c', 0.36], pupil: 0.2, by: [0.26, 0.4], out: 0.48 } }
};
P.KINDS = Object.keys(P.FACES);

/* ---------- bodies ---------- */
const disc = (h, r, col, o = {}) => h.piece(o.pts || ell(0, 0, r, r, 0, 24), col, { v: 0.1, lift: 5, edge: 1, ek: 0.8, tex: 'chalk', tk: 0.7, soft: 0.4, turn: 13, amp: 0.6, ...o });
// the side that falls away from the light, for one of radius 100
const limb = (h, k, col, pts, a = 1) => h.at(0, 0, k, 0).flat(pts, col, { v: 0.12, ...chalk, a });

// nobody has ever seen what is under them. The one on her forehead she does herself
KIT.thing('planet.venus', { seed: 112 }, h => { const far = h.px < 110, m = disc(h, 100, '#eab582'), q = { ...chalk, tk: 0.5, edge: 1, ek: 0.5, lift: 2, turn: 15 }, cream = '#f5e0b6', deep = '#dc9860';
  h.on(m, () => {
    h.piece([[-130, -46], [-92, -50], [-58, -66], [-10, -70], [40, -60], [84, -40], [130, -40], [130, -130, 1], [-130, -130, 1]], deep, { ...q, v: 0.1 });
    h.piece(band([[-120, -48], [-82, -70], [-36, -87], [2, -84], [20, -67], [13, -48], [-6, -44], [-16, -56], [-7, -66], [2, -61]], [15, 22, 23, 18, 14, 11, 9, 7.4, 6, 3]), cream, { ...q, v: 0.1 });
    if (!far) h.piece(band([[120, -56], [84, -66], [58, -84], [40, -110]], [12, 13, 10, 6]), cream, { ...q, v: 0.2, lift: 1.6 });
    h.piece([[-130, 6], [-90, 8], [-50, 22], [0, 26], [44, 16], [84, -4], [130, -8], [130, 130, 1], [-130, 130, 1]], deep, { ...q, v: 0.05, lift: 1.4 });
    h.piece([[-130, 24], [-88, 24], [-48, 34], [0, 37], [46, 27], [88, 8], [130, 4], [130, 130, 1], [-130, 130, 1]], '#eab582', { ...q, v: 0.1, lift: 1.4 });
    limb(h, 1, '#c98a52', [[-130, -40], [-97, -34], [-94, 6], [-78, 42], [-46, 72], [0, 91], [40, 96], [60, 130], [-130, 130]], 0.8); });
  const s = { torn: 0.5, tex: 'roll', grain: 0, tk: 0.5, edge: 1.2, ek: 0.4 };
  // a stole, thrown over one shoulder. top, bottom: where its lumps meet
  const puffs = (l, high) => l.flatMap(([x, y], i) => { const n = l[i + 1]; if (!n) return [[x, y, 1]]; const dx = n[0] - x, dy = n[1] - y, d = Math.hypot(dx, dy), u = (dy / d) * high * d, v = (-dx / d) * high * d; return [[x, y, 1], [x + dx * 0.14 + u * 0.72, y + dy * 0.14 + v * 0.72], [x + dx * 0.5 + u, y + dy * 0.5 + v], [x + dx * 0.86 + u * 0.72, y + dy * 0.86 + v * 0.72]]; });
  h.piece([...puffs([[-108, 60], [-84, 52], [-52, 70], [-22, 78], [16, 74], [48, 60], [74, 40], [92, 14]], 0.42), ...puffs([[92, 14], [112, 20], [108, 54]], 0.4), ...puffs([[108, 54], [60, 94], [-60, 96], [-108, 60]], 0.1)], '#ecc98f', { ...s, v: 0, lift: 4 });
  h.piece([...puffs([[-116, 84], [-92, 74], [-58, 86], [-34, 94], [4, 96], [30, 88], [64, 78], [84, 60]], 0.44), ...puffs([[84, 60], [106, 58], [110, 78], [88, 90], [58, 98], [34, 110], [-6, 114], [-36, 112], [-74, 108], [-94, 98], [-116, 84]], 0.36)], '#f7e9cb', { ...s, v: 0.1, lift: 3.4 });
  h.piece(ell(33, 36, 3.2, 3.2, 0, 9), '#5a3820', { v: 0, lift: 0, edge: 0, cut: 0, tk: 0 }); }); // she was born with it

// small and red, with a mountain on it that is three times as high as any of ours. From here it looks like a bump, and it does not want to talk about it
KIT.thing('planet.mars', { seed: 131 }, h => { const far = h.px < 110, dark = '#a04226';
  const m = disc(h, 82, '#bf5530');
  h.on(m, () => { h.flat([[-84, -34], [-60, -46], [-38, -42], [-20, -50], [-14, -40], [-40, -30], [-56, -16], [-90, -10]], dark, { v: 0.2, ...chalk }); if (!far) for (const [x, y, a, b] of [[52, 46, 6, 4.4], [-64, 14, 4, 5], [8, 68, 6, 4]]) h.flat(ell(x, y, a, b, 0, 9), dark, { v: 0.25 });
    limb(h, 0.82, '#98391f', [[-130, -22], [-95, -26], [-94, 10], [-72, 48], [-36, 74], [4, 88], [44, 90], [60, 130], [-130, 130]]);
    h.piece([[-56, -92, 1], [-54, -60], [-40, -55], [-28, -63], [-12, -57], [6, -64], [18, -60], [26, -92, 1]], C.lily, { v: 0.05, lift: 2, edge: 1, ek: 0.5, ...chalk, tk: 0.4, turn: 18 }); });
  { const q = h.at(0, 0, 1, 38), V = q.piece([[-52, -60], [-37, -73], [-23, -82], [-12, -95, 1], [12, -96, 1], [21, -83], [35, -74], [51, -61], [36, -61], [27, -66], [17, -55], [5, -63], [-8, -53], [-20, -62], [-34, -57]], '#cb673d', { v: 0.05, lift: 2.4, edge: 1, ek: 0.6, ...chalk, tk: 0.7, turn: 17 }); q.on(V, () => { q.flat([[-60, -50], [-38, -76], [-12, -98, 1], [-7, -90], [-12, -78], [-26, -66], [-30, -50]], '#a84727', { v: 0.1, ...chalk }); q.flat([[1, -93, 1], [7, -93, 1], [10, -80], [18, -68], [14, -60], [8, -70], [3, -80]], '#a84727', { v: 0.2, ...chalk }); }); q.hole(ell(0, -94, 11, 3.2, 0, 12), null, { deep: 1.4, cut: 0.4, col: '#5e2015', sa: 0.5 }); }
  // four thousand kilometres long. It says one ought to see the other one
  h.slit([[34, 22], [45, 16], [52, 17.6], [61, 9], [69, 8], [78, -1]], 5.4, { col: '#5e2015' }); for (const [x, y, a, b] of [[43, 9, 48, 23], [55, 6, 58, 20], [66, 2, 70, 15]]) h.slit([[x, y], [(x + a) / 2 + 1, (y + b) / 2], [a, b]], 3, { col: '#5e2015', w: thick }); });
// as large as a town, both of them. They are its bodyguards
const guard = (h, r, col, pts, hole, dark, mouth) => { const z = l => l.map(([x, y, s]) => [x * r, y * r, s]), m = h.piece(z(pts), col, { v: 0.05, lift: 4, edge: 1, ek: 0.6, ...chalk, tk: 0.7, turn: 20 }); h.on(m, () => { if (hole) h.hole(ell(hole[0] * r, hole[1] * r, hole[2] * r, hole[3] * r, 0, 9), null, { deep: 1.2, cut: 0.6, col: '#5f4a3c', sa: 0.5 }); h.flat(z(dark), '#12202a', { v: 0, cut: 0, tk: 0.2 }); }); h.slit(z(mouth), r * 0.2, { w: thick }); };
const shades = (a, b, y, t) => [[a, y - 0.2 - t, 1], [0, y - 0.18], [b, y - 0.22 + t, 1], [b - 0.02, y + 0.1 + t], [b * 0.55, y + 0.24 + t * 0.5], [b * 0.12, y + 0.04], [a * 0.12, y + 0.04], [a * 0.55, y + 0.24 - t * 0.5], [a + 0.02, y + 0.1 - t]];
KIT.thing('planet.mars.moon.1', { seed: 141 }, h => guard(h, 21, '#a98c74', [[-1.04, 0.1], [-0.86, -0.6], [-0.2, -0.82], [0.5, -0.8], [1.02, -0.24], [0.96, 0.5], [0.36, 0.84], [-0.5, 0.76]], [0.52, -0.56, 0.2, 0.14], shades(-1.2, 1.2, -0.08, 0.05), [[-0.32, 0.42], [-0.02, 0.38], [0.26, 0.4]]));
KIT.thing('planet.mars.moon.2', { seed: 142 }, h => guard(h, 14, '#b59c84', [[-0.96, 0.3], [-1, -0.36], [-0.44, -0.72], [0.4, -0.66], [0.98, -0.3], [0.9, 0.4], [0.3, 0.66], [-0.4, 0.74]], null, shades(-1.2, 1.2, -0.1, -0.06), [[-0.24, 0.4], [0, 0.36], [0.26, 0.38]]));

// it has been hit by everything, and one half of it is always too hot. It has not had time to see to that
const pits = (h, list) => { for (const [x, y, a, b] of list) h.hole(ell(x, y, a, b, 0, 10), null, { deep: 2, cut: 0.6, col: '#6b5d4c', sa: 0.5 }); };
const splash = (h, x, y, r, list) => { for (const [a, l] of list) { const d = a / 57.3, u = [Math.cos(d), Math.sin(d)]; h.slit([[x + u[0] * r, y + u[1] * r], [x + u[0] * (r + l * 0.4), y + u[1] * (r + l * 0.4)], [x + u[0] * (r + l), y + u[1] * (r + l)]], 2.6, { col: '#ded2ba', w: v => 1 - v * 0.8 }); } };
const crack = (h, line, w = 2.6) => h.slit(line, w, { col: '#4e3a2a', w: hair });
const tail = h => { for (const [p, col] of [[[[14, -52], [58, -74], [104, -88, 1], [98, -78], [64, -60], [30, -38]], '#8d8172'], [[[34, -40], [72, -52], [122, -56, 1], [112, -48], [74, -36], [40, -20]], '#b7aa97'], [[[46, -10], [74, -22], [102, -26, 1], [96, -18], [70, -6], [48, 6]], '#8d8172']]) h.piece(p, col, { v: 0, lift: 3, edge: 0.9, ek: 0.4, tk: 0.5, turn: 18 }); };
const mercury = (h, hot, more) => { tail(h); const m = disc(h, 66, '#998a75', { pts: [[-66, -4], [-61, -26], [-46, -47], [-24, -61], [-2, -66], [10, -63], [18, -61], [25, -61], [46, -47], [60, -27], [66, -2], [63, 22], [50, 43], [28, 60], [2, 66], [-20, 62], [-29, 57], [-37, 55], [-50, 43], [-62, 22]] });
  h.on(m, () => { limb(h, 0.66, '#7b6c58', [[-130, -26], [-94, -30], [-90, 10], [-70, 46], [-38, 72], [8, 88], [42, 88], [60, 130], [-130, 130]]); h.piece(hot, '#c7ab84', { v: 0.1, lift: 1.4, edge: 0.8, ek: 0.5, ...chalk, tk: 0.7, turn: 16 }); more(); }); return m; };
KIT.thing('planet.mercury', { seed: 151 }, h => { const far = h.px < 110; mercury(h, [[2, -90, 1], [6, -58, 1], [-3, -40, 1], [5, -26, 1], [-1, -4, 1], [8, 14, 1], [1, 24, 1], [10, 46, 1], [4, 56, 1], [10, 90, 1], [90, 90, 1], [90, -90, 1]], () => {
    splash(h, -30, -48, 7, far ? [[70, 15], [165, 18], [215, 13], [-20, 14]] : [[48, 13], [84, 9], [118, 13], [150, 10], [178, 15], [212, 9], [12, 9], [-20, 14], [-58, 9], [-96, 10]]); pits(h, [[-30, -48, 8, 5.6], [40, -44, 8, 7], [-50, 24, 5, 7], ...(far ? [] : [[-26, 54, 5, 3.4], [58, 34, 3, 4.4]])]);
    crack(h, [[72, -14], [56, -8], [52, 2], [40, 8], [36, 16], [27, 19]], 4); crack(h, [[52, 2], [57, 10], [52, 20], [56, 28]], 3); crack(h, [[44, 66], [38, 54], [42, 46], [34, 40]], 3.4); if (!far) { crack(h, [[70, -36], [60, -34], [54, -27]], 2.6); crack(h, [[38, 54], [30, 52], [24, 55]], 2.2); crack(h, [[18, -70], [20, -56], [15, -50]], 2.6); } }); });
KIT.thing('planet.mercury.back', { seed: 151 }, h => { mercury(h, [[-4, -90, 1], [-10, -58, 1], [0, -44, 1], [-6, -30, 1], [4, 30, 1], [-6, 44, 1], [2, 56, 1], [-4, 90, 1], [-90, 90, 1], [-90, -90, 1]], () => { pits(h, [[30, -42, 9, 7], [48, 36, 6, 7], [-36, -40, 6, 5], [-4, 53, 7, 4.4], [57, 4, 3, 4]]); crack(h, [[-70, -4], [-56, -8], [-52, -22], [-42, -26]], 3.6); crack(h, [[-46, 60], [-38, 46], [-28, 44], [-24, 36]], 3.4); });
  const q = h.at(0, 4, 1, 7), t = '#3b2f1f'; for (const s of [-1, 1]) q.slit([[s * 28, -21], [s * 14, -34], [0, -42]], 1.6, { col: '#4a3c26', w: even }); h.piece(ell(5, -39, 4.4, 4.4, 0, 9), C.rust, { lift: 1.6, edge: 0.7, tk: 0.3 });
  q.piece([[-34, -25, 1], [33, -26, 1], [35, 25, 1], [-33, 27, 1]], C.lily, { v: 0.05, lift: 3, edge: 1, ek: 0.7, ...chalk, tk: 0.5 }); KIT.word(q, -23, -3, 22, 'BACK', t, { seed: 5, flat: 1, air: 6 }); KIT.word(q, -25, 22, 22, 'SOON', t, { seed: 9, flat: 1, air: 6 }); });

// two sheets of light behind it, cut like the ones round the Moon, only that these have somewhere to go. And one that has come back
const OFF = [0.3, -0.7, 0.8, -0.2, 0.55, -0.9, 0.1, 0.7, -0.45, 0.9, -0.6, 0.25, -0.1, 0.6, -0.8, 0.4, -0.35]; // so much every one is out of its place
const rays = (h, n, r0, r1, turn, col, o) => { const pts = [], at = (a, r) => pts.push([Math.cos(a) * r, Math.sin(a) * r, 1]); for (let i = 0; i < n; i++) { const e = OFF[i % 17], f = OFF[(i * 5 + 3) % 17], s = (Math.PI * 2) / n; at((i + e * 0.13) * s + turn, r1 * (1 + f * 0.06)); at((i + 0.5 + f * 0.1) * s + turn, r0); } return h.piece(pts, col, { v: 0, edge: 1.1, ek: 0.5, ...chalk, tk: 0.6, cut: 0, ...o }); };
KIT.thing('planet.sun', { seed: 171 }, h => { rays(h, 17, 142, 176, 0.1, '#d9702e', { lift: 5 });
  rays(h, 15, 139, 160, 0.34, '#eb9a37', { lift: 3.4 });
  { const q = h.at(0, 0, 1, -40); q.piece(cutout([[-46, -108], [-53, -136], [-68, -156, 1], [-50, -158], [-40, -178], [-41, -200, 1], [-24, -188], [-4, -190], [12, -206, 1], [18, -188], [34, -174], [56, -174, 1], [45, -158], [42, -138], [50, -108]], [[-26, -112], [-31, -138], [-20, -162], [2, -170], [21, -157], [24, -136], [27, -112]]), '#c4512a', { v: 0.1, lift: 3.8, edge: 1.1, ek: 0.5, tk: 0.5, turn: 18 }); }
  const m = disc(h, 135, '#f4c352', { lift: 3.6 }), spot = '#d98a33'; h.on(m, () => { limb(h, 1.35, '#e8a53c', [[-130, -20], [-97, -28], [-93, 10], [-76, 44], [-44, 72], [0, 90], [44, 93], [60, 130], [-130, 130]]); h.flat([[10, -150], [44, -127], [84, -98], [110, -60], [126, -16], [137, 30], [160, 20], [150, -150]], '#f8d77c', { v: 0.1, ...chalk });
    for (const [x, y, a, b, t] of [[98, 48, 15, 11, -24], [80, 68, 7, 5, 0], [-6, -112, 14, 8, 6], [18, -106, 5, 4, 0]]) { h.flat(ell(x, y, a, b, t, 10), spot, { v: 0.1, ...chalk }); if (a > 9) h.flat(ell(x - 1, y + 0.6, a * 0.5, b * 0.5, t, 9), '#8f4420', { v: 0, tk: 0.3 }); } }); });
KIT.thing('planet.sun.over', { seed: 191 }, h => { const rim = '#7f3c28', g = '#12202a';
  for (const l of [[[-76, 2], [-100, -12], [-131, -22]], [[80, -6], [104, -20], [130, -33]]]) h.piece(band(l, [5, 5, 4]), rim, { v: 0.1, lift: 1.6, edge: 0.7, ek: 0.4, tk: 0.3 });
  h.piece(band([[-24, 6], [-4, -3], [20, 2]], [6, 5, 6]), rim, { v: 0.2, lift: 2, edge: 0.8, ek: 0.4, tk: 0.3 });
  for (const [x, y, r, s] of [[-50, 12, 31, 5], [48, 5, 32, 6]]) { const q = h.at(x, y, 1, 0, { seed: 190 + s }); q.piece(ell(0, 0, r, r * 0.95, 0, 18), rim, { v: 0.1, lift: 3.2, edge: 1, ek: 0.5, tk: 0.3, turn: 18 }); const m = q.piece(ell(0, 0.4, r * 0.86, r * 0.81, 0, 18), g, { v: 0, lift: 0, edge: 0, tk: 0.3, turn: 18 }); q.on(m, () => q.flat([[r * 0.1, -r, 1], [r * 0.5, -r, 1], [-r * 0.3, r, 1], [-r * 0.7, r, 1]], '#26333f', { v: 0, tk: 0.3, cut: 0 })); } });

/* ---------- eyes ---------- */
// what can be seen of the ball below a line, and a folded half disc over it: moon.js has both
const below = (w, [by, x], y) => { const k = clamp((y / w - by) / x, -1, 1), a0 = Math.asin(k), pts = []; for (let i = 0; i <= 10; i++) { const a = a0 + (Math.PI - 2 * a0) * (i / 10); pts.push([Math.cos(a) * w, by * w + Math.sin(a) * x * w, ...(i % 10 ? [] : [1])]); } return pts; };
function folded(e, w, y, hang, [col, ink], o = {}) { const top = -w * (o.top || 0.8), edge = [[-w * 1.16, y, 1], [-w * 0.6, y + hang * 0.72], [0, y + hang], [w * 0.62, y + hang * 0.7], [w * 1.16, y, 1]];
  e.piece([[-w * 1.16, y, 1], [-w * 1.1, Math.min(y - w * 0.3, top * 0.42)], [-w * 0.64, top * 0.86], [0, top], [w * 0.66, top * 0.88], [w * 1.12, Math.min(y - w * 0.3, top * 0.44)], ...edge.slice(1).reverse()], col, { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.6, tex: 'chalk', tk: 0.5, turn: 18 });
  e.slit(edge.map(p => p.slice(0, 2)), o.ink || 3, { w: thick, col: ink }); return edge; }
const LIDS = { venus: ['#6fa396', '#4a2c1c'], mars: ['#9c3f24', '#33120b'], sun: ['#e39b3c', '#5a2c12'] }, SHUT = { venus: 0.42, mars: 0.42, sun: 0.48 };
P.eye = (h, id, s, n) => { const F = P.FACES[id], [x, y, w, turn] = F.eyes[s], out = s === 'l' ? -1 : 1, e = h.at(x, y, 1, turn, { seed: h.seed + 40 }), own = (seed, a = 0, b = 0, t = 0) => e.at(a, b, 1, t, { seed: h.seed + seed });
  const at = n === 2 ? 0 : F.low * w, deep = (F.ball[0] + F.ball[1]) * w, hang = F.hang * w;
  if (id === 'mercury') { // the stuck-on ones, in pencil. One of them was all that was left of the sheet
    const R = w * 1.1, by = F.ball[0] * w, Q = own(70).piece(ell(0, by, R, R * 0.98, 0, 16), '#fbf7ea', { v: 0.3, lift: 4, edge: 1.3, ek: 0.2, tex: 'chalk', tk: 0.3, turn: 21, sa: 0.62 }), line = n ? at : w * 0.86, k = Math.sqrt(Math.max(0, 1 - ((line - by) / R) ** 2)) * R;
    e.on(Q, () => { const q = own(71); q.flat([[-R * 1.2, -R * 1.3, 1], [R * 1.2, -R * 1.3, 1], [R * 1.2, n ? line : R * 1.6, 1], [0, n ? line + hang : R * 1.6], [-R * 1.2, n ? line : R * 1.6, 1]], '#c3c0b3', { v: 0, cut: 0, tex: 'chalk', tk: 0.4 });
      if (h.px > 34) for (let i = -6; i < 8; i++) q.slit([[i * R * 0.24 - R * 0.5, line - 1], [i * R * 0.24 + R * 0.1, line - R * 0.72], [i * R * 0.24 + R * 0.62, line - R * 1.5]], 1.8, { col: '#96958c', w: even }); });
    own(73).slit([[-k * 0.98, line - (n ? 0.5 : 2.4)], [-k * 0.4, line + (n ? hang : 4)], [k * 0.3, line + (n ? hang : 4.4)], [k * 0.99, line - (n ? 1 : 1.6)]], 3.4, { col: '#4c4e4d', w: thick }); return; }
  if (id === 'venus' && n) for (const [a, l] of [[0.2, 0.24], [0.52, 0.26]]) { const y0 = deep * Math.sqrt(1 - a * a) - 1; own(74).slit([[out * w * a, y0], [out * w * (a + 0.12), y0 + w * l * 0.62], [out * w * (a + 0.3), y0 + w * l]], 3.2, { col: LIDS.venus[1], w: hair }); }
  if (n) e.hole(below(w, F.ball, at - 1), null, { deep: 1.6, cut: 0, col: EYE, sa: 0.34 });
  const line = n ? at : SHUT[id] * w; folded(e, w, n ? at : line - w * 0.12, n ? hang : w * (id === 'mars' ? 0.12 : 0.22), LIDS[id], { top: id === 'mars' ? 0.7 : 0.82, ink: id === 'sun' ? 3.8 : 3.2 });
  if (id === 'venus') for (const [a, dx, dy, up] of n ? [[0.56, 0.36, 0.26, 0.3], [0.8, 0.5, 0.2, 0.1], [1, 0.6, 0.02, -0.22], [1.12, 0.48, -0.18, -0.58]] : [[0.18, 0.1, 0.24, 0.48], [0.5, 0.24, 0.26, 0.44], [0.8, 0.38, 0.2, 0.28], [1.04, 0.46, 0.08, 0.02]]) { const y0 = n ? line + 1 : line - w * 0.12 + w * 0.2 * (1 - a * a * 0.8); own(77).slit([[out * w * a, y0], [out * w * (a + dx * 0.55), y0 + w * dy], [out * w * (a + dx), y0 + w * up]], 4.6, { col: LIDS.venus[1], w: hair }); }
  // pulled together, down over the lids. The inner end is the thick one
  if (id === 'mars') own(78, 0, 0, out * -5).piece([[-out * w * 1.3, -w * 0.62, 1], [-out * w * 1.22, -w * 0.02, 1], [-out * w * 0.3, -w * 0.3], [out * w * 0.6, -w * 0.5], [out * w * 1.24, -w * 0.52, 1], [out * w * 0.6, -w * 0.92], [-out * w * 0.3, -w * 0.84]], '#3a1810', { v: 0.1, lift: 2.4, edge: 1, ek: 0.4, tk: 0.5, turn: 20 });
  if (id === 'sun') { const up = s === 'r' ? -w * 0.16 : 0; own(78, 0, up, out * 4).piece([[-out * w * 0.86, -w * 1.04], [-out * w * 0.3, -w * 1.3], [out * w * 0.4, -w * 1.32], [out * w * 1.06, -w * 0.92, 1], [out * w * 0.94, -w * 0.78], [out * w * 0.36, -w * 1.04], [-out * w * 0.3, -w * 1.02], [-out * w * 0.74, -w * 0.84]], '#a9501f', { v: 0.1, lift: 2.4, edge: 1, ek: 0.4, tk: 0.5, turn: 20 }); } };
for (const k of P.KINDS) for (const s of ['l', 'r']) KIT.thing('planet.' + k + '.eye.' + s, { seed: s === 'l' ? 21 : 22, frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => P.eye(h, k, s, o.n === undefined ? 2 : o.n));

/* ---------- mouths ---------- */
P.MOUTH = {
  // she knows
  venus(h, oh) { const lip = '#a4482c'; if (oh) { h.piece(ell(-8, 43, 13, 13.6, 6, 14), lip, { v: 0.1, lift: 1.6, edge: 0.9, ek: 0.5, tk: 0.4 }); h.hole(ell(-8.4, 43.4, 6.6, 7.6, 6, 12), null, { deep: 1.6, col: '#3a1a14' }); return; }
    h.piece([[-31, 41, 1], [-18, 33.6], [-9, 36.4], [0, 32.6], [17, 34, 1], [8, 45], [-6, 50], [-20, 47.4]], lip, { v: 0.1, lift: 1.6, edge: 0.9, ek: 0.5, tk: 0.4, turn: 14 }); h.slit([[-30, 40.8], [-18, 42], [-6, 41.6], [6, 39], [22, 31]], 3, { col: '#3a1a14', w: thick }); },
  // the lower one is always in front
  mars(h, oh) { const lip = '#8e351d'; if (oh) { h.hole([[-28, 26, 1], [-6, 20], [18, 24, 1], [20, 46, 1], [-4, 52], [-27, 48, 1]], q => { q.flat([[-22, 20, 1], [-10, 20, 1], [-11, 31, 1], [-21, 31, 1]], C.lily, { cut: 0, tk: 0.2 }); }, { deep: 2.4, col: '#33120b' }); h.piece([[-31, 47, 1], [-5, 53], [23, 45, 1], [16, 60], [-6, 65], [-24, 61]], lip, { v: 0.2, lift: 2.6, edge: 1, ek: 0.5, ...chalk, tk: 0.5 }); return; }
    h.piece([[-19, 36, 1], [-17, 24, 1], [-9, 23, 1], [-6, 36, 1]], C.lily, { v: 0.1, lift: 1, edge: 0.6, ek: 0.3, tk: 0.2, cut: 0 }); h.slit([[-36, 40], [-24, 33], [-6, 30.6], [12, 32], [26, 38]], 4, { col: '#33120b', w: thick });
    h.piece([[-34, 41, 1], [-22, 34.6], [-6, 32.4], [12, 33.6], [24, 39, 1], [16, 50], [-4, 54], [-24, 51]], lip, { v: 0.25, lift: 3, edge: 1, ek: 0.5, ...chalk, tk: 0.5, turn: 16 }); },
  // its teeth are clenched. There is so much to do
  mercury(h, oh) { if (oh) { h.hole(ell(-4, 36, 10.5, 13, 5, 12), null, { deep: 1.8, col: '#2c231a' }); return; }
    h.hole([[-24, 28.4, 1], [-6, 26.4], [15, 29, 1], [16, 38.6, 1], [-4, 41.4], [-23, 39.4, 1]], q => { q.flat([[-40, 0, 1], [40, 0, 1], [40, 60, 1], [-40, 60, 1]], '#f4eedb', { cut: 0, tk: 0.2 }); q.slit([[-24, 34], [-4, 34.6], [16, 33.4]], 2, { col: '#4a3c2c', w: even }); for (const x of [-15, -5.4, 5.4]) q.slit([[x, 24], [x + 0.6, 44]], 1.8, { col: '#4a3c2c', w: even }); }, { deep: 2, cut: 0, col: '#f4eedb' }); },
  // for everybody
  sun(h, oh) { if (oh) { h.hole(ell(-2, 74, 17, 20, 4, 14), null, { deep: 2.2, col: '#4a1d10' }); return; }
    h.slit([[-62, 57], [-44, 65], [-16, 69.6], [16, 68], [42, 60], [58, 48]], 6.8, { col: '#4a1d10', w: thick }); }
};
const BOX = { venus: [-34, 28, 24, 60], mars: [-38, 18, 28, 67], mercury: [-26, 21, 20, 51], sun: [-62, 42, 58, 96] };
for (const k of P.KINDS) KIT.thing('planet.' + k + '.mouth', { seed: 23, box: BOX[k], frames: [{}, { oh: 1 }] }, (h, o) => P.MOUTH[k](h, o.oh));

/* ---------- all of it ---------- */
// the pupils where no engine puts them in: the same sum as stare() in js/paper-pond.js. It looks down to the left, at the pond
P.pupil = (h, id, s, n = 2, look = [-0.9, 0.6]) => { if (!n) return; const { eyes, ball, low, hang, look: L } = P.FACES[id], [x, y, w, turn] = eyes[s], e = h.at(x, y, 1, turn), at = (n === 2 ? 0 : low * w) + 2, px = look[0] * L.out * w, py = (L.by[0] + (L.by[1] - L.by[0]) * (look[1] + 1) / 2 + (n === 1 ? low * 0.35 : 0)) * w, pts = below(w * 0.97, [ball[0] / 0.97, ball[1]], at), a = pts[pts.length - 1][0];
  e.on(e.path(e.outline([...pts, [a * 0.6, at + hang * w * 0.7], [0, at + hang * w], [-a * 0.6, at + hang * w * 0.7]], { cut: 0 })), () => { const dot = (a, b, r, col) => e.flat(ell(a, b, r, r, 0, 20), col, { flat: 1, cut: 0, tk: 0 }); if (L.iris) dot(px, py, L.iris[1] * w, L.iris[0]); dot(px, py, L.pupil * w, C.black); if (L.button) for (const [a, b] of [[-0.12, -0.03], [0.12, 0.03]]) dot(px + a * w, py + b * w, w * 0.06, L.button); }); };
// where a small moon stands at a moment t (seconds)
P.stand = ({ r, flat, tilt, secs, at }, t = 0) => { const a = (at + t / secs) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * flat, d = tilt / 57.2958; return [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d), y > 0]; };
P.whole = (h, id, o = {}) => { const T = KIT.THINGS['planet.' + id], F = P.FACES[id], part = (n, seed) => KIT.THINGS[n] && KIT.THINGS[n].draw(h.at(0, 0, 1, 0, { seed }), { oh: o.oh }), n = o.n === undefined ? 2 : o.n, moons = front => (F.moons || []).forEach((m, i) => { const [x, y, near] = o.near ? m.near : P.stand(m, o.t), M = KIT.THINGS[`planet.${id}.moon.${i + 1}`]; if (near === front) M.draw(h.at(x, y, 1, 0, { seed: M.seed }), {}); });
  moons(false); T.draw(h.at(0, 0, 1, 0, { seed: T.seed }), {});
  for (const s of ['l', 'r']) { P.eye(h.at(0, 0, 1, 0, { seed: s === 'l' ? 21 : 22 }), id, s, n); P.pupil(h, id, s, n, o.look); } part('planet.' + id + '.mouth', 23); part('planet.' + id + '.over', 191); moons(true); };
for (const k of P.KINDS) KIT.thing('planet.pick.' + k, { seed: 12 }, h => P.whole(h, k, { near: 1 }));

})(typeof self !== 'undefined' ? self : globalThis);
