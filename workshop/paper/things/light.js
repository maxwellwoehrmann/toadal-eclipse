/* LIGHT. Parcel "light": the four hours, and everything that glows.
   1  The fourth hour. The kit knows evening, day and night; from here on it also knows dawn: --on dawn, --light dawn, KIT.paint(.., { light: 'dawn' }), POND.use('dawn'), LIGHT.morning(h) for its horizon
   2  Light is paper too. No gradient, no blur, nothing that adds up to white. On the pond it is tracing paper, cut with scissors and laid on whatever is there; on black, where nothing shines through, it is painted paper like the sheets of the sky
        LIGHT.rings(h, 'warm' | 'pool' | 'cream' | 'blue', R, { lie, steps, flat, cut })     one to four sheets round (0, 0) of the hand. R: half the width of all four
        LIGHT.sheet(h, outline, colour, strength, o)     one sheet of tracing paper            LIGHT.many(h, [outline, ..], colour, strength)   many outlines, still one sheet            LIGHT.paper(h, outline, colour, o)   one of painted paper
   3  The Moon in his stomach: LIGHT.glow(h, 'you', o) the light, LIGHT.her(h, o) she, LIGHT.inside(h, 'you', o) both      4  The dark with a hole in it: LIGHT.dark(..)      5  Forty-six rays: LIGHT.rays(h, R, o)
   What programs need of all this (the paints of the hours, the veils, the outlines, what goes where) stands in light.data.json. It is written by  node bake/light-numbers.js  out of this file, so change it here */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, POND = root.POND, { D, TAU, lerp, clamp, rng, hex, css, mix } = K, L = root.LIGHT = { SETS: {} }, T15 = n => n / 15; // strengths in fifteenths: that is all the baked sheets can keep

/* ================= 1. dawn ================= */
// blue-green above, straw at the horizon, water like sand. It lasts sixty seconds
L.SETS.dawn = { sky: ['#41757c', '#548a88', '#6da094', '#93b9a0', '#bfd2ab'], far: '#6f9a86', farlit: '#7ea78e', wood: '#2c5c58', woodlit: '#5f8f74', dark: '#1f4545', willow: ['#28544f', '#2c5c58', '#3f7466', '#6d9a78'], bank: '#47745a', grass: '#7c9c5e',
  water: ['#dccb9c', '#a7b795', '#6c9d92', '#3f7c82', '#2b5c69'], pad: '#2f6660', padlit: '#5b957a', pads: [['#6a9f7e', '#86b48c', '#d3dfb4'], ['#54917a', '#72aa86', '#c2d8ab'], ['#438071', '#629a7e', '#aecda2']], reed: '#173632', reedlit: '#376358',
  road: ['#f2e6bf', '#d5d3a4'], glow: ['#8fa894', '#c3bb8b', '#e2cd8f'], words: ['#f4eedb', '#efdfae'], moon: '#f2e9c8', on: 0 };
const use = POND.use; POND.use = name => (name === 'dawn' ? Object.assign(POND.T, L.SETS.dawn) : use(name));
// The far water has the colour of sand, and with nothing on it it is a beach with toads on it. Seven slivers of the sky's own blue-green make it water again: [x, y, length, thickness] in the approved picture, 840 wide
L.FARWATER = { paint: '#6da094', list: [[96, 446.5, 160, 4.2], [352, 449.5, 214, 5], [470, 463.5, 158, 5.6], [300, 473.5, 124, 5], [806, 463, 104, 4.8], [566, 480, 126, 5.2], [716, 499, 138, 5.8]] };
const road = POND.road; POND.road = h => { if (POND.T.sky === L.SETS.dawn.sky) L.FARWATER.list.forEach(q => POND.sliver(h, ...q, L.FARWATER.paint, { edge: 0, lift: 0.8 })); road(h); };
// the kit's own three, read out of it: kitset('night').water[2]
L.kitset = name => { const was = { ...POND.T }, T = JSON.parse(JSON.stringify(POND.use(name))); Object.assign(POND.T, was); return T; };
KIT.LIGHTS.dawn = { gloom: 0.55, lamp: '#fff2cc', night: '#1f4850', haze: '#a9c2a4', lit: 0.13, gain: 0.14, dim: 0.44, haz: 0.48, shade: [10, 34, 40], sa: 0.46 };
const hour = KIT.hourOf; KIT.hourOf = h => (h.light === KIT.light('dawn') ? 'dawn' : hour(h));
/* The sky behind the trees is getting ideas: four torn strips that come up from behind the hills one after the other, and each stays. Together they are the horizon of the dawn (in place of POND.dusk); by themselves they are
   what the egg's three knocks do to the sky. Units are those of the approved picture, (0, 0) is the middle of the pond on the upper edge of the bank (420, 404). They run on far below the hills, so that a strip that is not up yet can wait there */
L.STRIPS = [['#8fa894', [[-470, -72], [-350, -88], [-210, -92], [-70, -106], [70, -117], [200, -112], [320, -98], [470, -92], [470, 20], [-470, 20]]],
  ['#c3bb8b', [[-470, -46], [-390, -52], [-270, -66], [-130, -76], [10, -90], [130, -94], [250, -83], [350, -68], [470, -58], [470, 24], [-470, 24]]],
  ['#e2cd8f', [[-330, -28], [-240, -44], [-110, -58], [20, -71], [120, -72], [215, -62], [300, -44], [360, -26], [340, 26], [-320, 26]]],
  ['#f3e4b3', [[-190, -22], [-110, -41], [-20, -55], [70, -58], [150, -49], [230, -28], [220, 28], [-180, 28]]]];
// up: how far each strip has come up, 0 .. 1. After each knock (L.UP) the old ones have climbed a little further too
L.UP = [[0, 0, 0, 0], [0.62, 0, 0, 0], [0.84, 0.8, 0, 0], [1, 1, 1, 1]];
L.morning = (h, o = {}) => { const up = o.up || L.UP[3]; L.STRIPS.forEach(([col, pts], i) => { if (o.only !== undefined && o.only !== i) return; if (up[i] > 0) h.at(0, (1 - up[i]) * 78, 1, 0, { seed: 61 + i }).piece(pts, col, { flat: 1, torn: 0.9, tex: 'roll', grain: 0, big: 2, tk: 0.5, lift: 2, edge: 0.6, ek: 0.24 }); }); };

/* ================= 2. one sheet of light ================= */
/* An outline cut in n bites round a circle of radius 1: only its corners. Between two corners the cut is straight, and each corner is rounded a little (L.round): the game does the same with quadraticCurveTo.
   Another seed, another cut */
L.bites = (n, seed) => { const r = rng(seed * 97 + 13), a0 = r() * 360, p1 = r() * TAU, p2 = r() * TAU, p = []; for (let i = 0; i < n; i++) { const a = a0 + (i + (r() - 0.5) * 0.62) * 360 / n, k = 1 + 0.035 * Math.sin(2 * a * D + p1) + 0.022 * Math.sin(3 * a * D + p2) + (r() - 0.5) * 0.045; p.push([Math.cos(a * D) * k, Math.sin(a * D) * k]); }
  // scissors that go round a disc do not cut inwards: a corner that has slipped behind the line between its neighbours is brought back on to it
  for (let t = 0; t < 2; t++) p.forEach((b, i) => { const [a, c] = [p[(i + n - 1) % n], p[(i + 1) % n]], d = [c[0] - a[0], c[1] - a[1]], w = (d[0] * -a[1] + d[1] * a[0]) / (d[0] * -b[1] + d[1] * b[0]); if (w > 1) p[i] = [b[0] * (w + 0.006), b[1] * (w + 0.006)]; }); return p; };
L.SOFT = 0.3;
L.round = (V, soft = L.SOFT) => { const m = V.length, out = []; for (let i = 0; i < m; i++) { const p = V[i], b = V[(i + m - 1) % m], c = V[(i + 1) % m], A = [lerp(p[0], b[0], soft), lerp(p[1], b[1], soft)], B = [lerp(p[0], c[0], soft), lerp(p[1], c[1], soft)]; for (let j = 0; j <= 5; j++) { const t = j / 5, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } } return out; };
/* lays sheets of tracing paper down, as one: where two outlines touch they run together and nothing gets twice as bright, because it is the same piece of paper. Light has its own colour at every hour: nothing here is tinted.
   Its shadow and its cut edge lie only outside it, because one looks through it. o.lift 1, o.edge 0.8, o.ec colour of the edge, o.ea its strength, o.sa strength of the shadow, o.tk grain */
L.many = (h, list, col, a, o = {}) => { const c = h.c, all = list.map(q => q.map(p => h.T(p))).map(q => (K.area(q) < 0 ? q.reverse() : q)), P = [].concat(...all); P.many = all; const path = h.path(P); if (h.log) h.log.push({ what: 'piece', col: hex(col), box: K.box(P), a, v: 0 });
  if (h.mono) { c.fillStyle = h.mono; c.fill(path); return path; } if (a >= 1) a = 1;
  // every layer is a canvas of its own, just large enough, scaled but never shifted (node's canvas cuts a blend off where a shift begins), so the outline is moved instead
  const [lx, ly] = h.light.dir, m = c.getTransform(), S = Math.hypot(m.a, m.b), b = K.box(P), w = Math.max(1, Math.ceil((b[2] - b[0] + 24) * S)), H = Math.max(1, Math.ceil((b[3] - b[1] + 24) * S)), X = Math.round((b[0] - 12) * S + m.e), Y = Math.round((b[1] - 12) * S + m.f), sx = (m.e - X) / S, sy = (m.f - Y) / S, d = (o.lift === undefined ? 1 : o.lift) * h.lift, e = (o.edge === undefined ? 0.8 : o.edge) * (h.thick || 1), own = h.path(P, sx, sy);
  const layer = f => { const q = K.Sheets.canvas(w, H), z = q.getContext('2d'); z.setTransform(S, 0, 0, S, 0, 0); f(z); return q; }, put = (q, al) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = al; c.drawImage(q, X, Y); c.restore(); }, rim = (dx, dy, fill) => layer(z => { z.fillStyle = fill; z.fill(h.path(P, sx + dx, sy + dy)); z.globalCompositeOperation = 'destination-out'; z.fill(own); });
  if (d) put(rim(-lx * d, -ly * d, css(h.light.shade)), o.sa === undefined ? 0.36 : o.sa); if (e) put(rim(lx * e, ly * e, css(o.ec || mix(col, '#fff6d8', 0.5))), o.ea === undefined ? Math.min(0.9, a * 1.5) : o.ea);
  put(layer(z => { const k = Object.create(h); k.c = z; k.coat(own, hex(col), { tex: 'roll', grain: 0, big: 1.6, tk: 0.5, ...o }); }), a); return path; };
L.sheet = (h, pts, col, a, o) => L.many(h, [pts], col, a, o);

// painted paper, one cannot look through it: for whatever lies on black. The same paper, shadow and cut edge as the sheets of the approved sky, only that the outline is given
L.paper = (h, pts, col, o = {}) => h.piece(pts, col, { flat: 1, raw: 1, cut: 0, lift: 3.4, edge: 0.9, ek: 0.24, tex: 'roll', grain: 0, big: 2.2, tk: 0.5, ...o });

/* ================= 3. rings ================= */
/* A light is one to four sheets, the smallest first: step 1 is the smallest alone, every step lays a wider one under it. PAINTS: [paint, how much of it one sees], from the inside to the outside
     warm   the lamp, in the air: redder and thicker than one would think, for a thin yellow over teal is olive        pool   the same light on water: straw, sage, teal
     cream  hers: the rings that lie round her in the sky, taken along; the egg's too        blue   the cold ones
     gold   what a golden toad throws on the water: amber, not pale, or he sits on a fried egg                                                                   */
L.PAINTS = { warm: [['#f6d488', T15(11)], ['#e6a94e', T15(9)], ['#c98a45', T15(5)], ['#a9763f', T15(3)]], pool: [['#f6d98c', T15(10)], ['#deb44e', T15(8)], ['#abb160', T15(6)], ['#6ba07c', T15(5)]],
  cream: [['#efdfae', T15(8)], ['#b5d0a8', T15(6)], ['#78ae96', T15(5)], ['#43837d', T15(6)]], blue: [['#d6ebe6', T15(8)], ['#a9d3d8', T15(6)], ['#7fb4bd', T15(4)], ['#5a938a', T15(4)]],
  gold: [['#e2a93c', T15(9)], ['#c79a46', T15(6)], ['#8c9a5c', T15(5)], ['#5f9079', T15(4)]] };
/* how the sheets lie: [radius, how far the middle has slid across, down], as parts of the whole. They are never one inside the other like a target: each has slid, and each is another cut
     hang   round a small light that hangs in the air: they slide down        round  round something that sits in the middle and takes up most of it (a toad, an egg): only what looks out is counted
     her    round the Moon, as parts of HER radius, the sheets of the approved sky                                                                                                       */
L.LIE = { hang: [[0.24, 0, 0], [0.44, 0.035, 0.03], [0.7, -0.035, 0.08], [1, 0.035, 0.13]], round: [[0.52, 0.01, 0], [0.66, -0.03, 0.03], [0.82, 0.03, 0.08], [1, -0.025, 0.135]], her: [[1.34, 0.07, -0.05], [1.92, 0.12, -0.02], [2.6, -0.1, 0.12]] };
// how many bites for something so many px across
L.count = px => Math.round(clamp(7 + 0.7 * Math.sqrt(px), 10, 30));
/* L.cut gives the corners of the sheets, L.rings lays them. o: lie 'hang', steps 3, flat 1 (0.33 on the water), cut: another number, another pair of scissors, px: how wide R + R will be, only [0, 2]: only these */
L.cut = (R, o = {}) => { const lie = L.LIE[o.lie || 'hang'], n = Math.min(o.steps === undefined ? 3 : o.steps, lie.length), f = o.flat || 1, px = o.px || 100; return lie.slice(0, n).map(([r, x, y], i) => L.bites(L.count(px * r), (o.cut || 1) * 31 + i * 7).map(([u, v]) => [(u * r + x) * R, (v * r + y) * R * f])); };
L.rings = (h, name, R, o = {}) => { const paint = typeof name === 'string' ? L.PAINTS[name] : name, P = L.cut(R, { px: 2 * R * h.k, ...o }), from = o.from || 0; for (let i = P.length - 1; i >= 0; i--) { if (o.only !== undefined && !o.only.includes(i)) continue; L.sheet(h, L.round(P[i]), paint[i + from][0], paint[i + from][1], { lift: 0.6 + 0.35 * i, ...o.sheet }); } };
/* a spindle of light on the water, by its corners: [middle x, y, length, thickness, how far the thick place sits to the right]. Both ends run out to nothing */
L.spindle = ([x, y, l, t, m = 0.5], s = 1) => { const r = rng(s * 53 + 7), a = x - l / 2, u = () => t * (0.42 + 0.16 * r()), j = (r() - 0.5) * t * 0.5; return [[a, y + j, 1], [a + l * m * 0.55, y - u() * 0.8], [a + l * m, y - u()], [a + l * (m + (1 - m) * 0.55), y - u() * 0.7], [a + l, y - j, 1], [a + l * (m + (1 - m) * 0.42), y + u() * 0.8], [a + l * m * 0.8, y + u()], [a + l * m * 0.36, y + u() * 0.6]]; };
L.sliver = (h, q, col, s, o = {}) => h.piece(L.spindle(q, s), col, { flat: 1, lift: 0.7, edge: 0, tex: 'roll', grain: 0, tk: 0.4, amp: 0.15, soft: 0.42, seed: 900 + s, ...o });

/* ================= 4. the Moon inside him ================= */
/* She lies in his stomach a little on her side, and she is asleep. Everything here is seen through his skin, so there is no black in it. Units: 100 = her radius. o.lid 0 both shut, 1 one of them goes half up: somebody has tapped */
const cutline = (h, line, w, o) => { const T = h.light; h.light = Object.assign(Object.create(T), { tone: c => hex(c) }); h.slit(line, w, o); h.light = T; }; // a cut in something that shines: the hour does not bend its paint
L.her = (h, o = {}) => { const far = h.px < 60, k = far ? 1.35 : 1, SKIN = '#fbefc6', SEA = '#efd99c', LID = '#e7cf8d', INK = '#7c6236', q = { cut: 0, flat: 1, tex: 'chalk', tk: 0.3 }, m = h.piece(L.round(L.bites(18, 11)).map(([u, v]) => [u * 100, v * 100]), SKIN, { raw: 1, cut: 0, flat: 1, lift: 1.4, edge: 0.8, ek: 0.8, tex: 'chalk', tk: 0.5 });
  h.on(m, () => { h.flat([[-130, -30], [-96, -30], [-90, 10], [-70, 46], [-38, 76], [6, 90], [44, 90], [60, 130], [-130, 130]], SEA, q); if (!far) { h.flat([[-46, -84], [-22, -92], [-6, -80], [-16, -66], [-36, -62], [-50, -70]], SEA, q); h.flat([[58, -62], [74, -58], [84, -38], [74, -30], [60, -40]], SEA, q); } h.flat([[46, 40], [64, 28], [80, 34], [74, 54], [54, 60], [44, 52]], SEA, q); });
  // shut, a lid is all the way down, and round at the bottom: with a straight edge half way down she would be a Moon without pupils
  const down = (x, y, r, rot) => { const e = h.at(x, y, 1, rot), low = r * 0.5, edge = [[r * 1.16, 1], [r * 0.86, low * 0.62], [r * 0.36, low * 0.96], [-r * 0.3, low], [-r * 0.84, low * 0.64], [-r * 1.16, 1]];
    e.piece([[-r * 1.16, 1, 1], [-r * 1.02, -r * 0.36], [-r * 0.56, -r * 0.66], [0, -r * 0.76], [r * 0.6, -r * 0.64], [r * 1.06, -r * 0.32], [r * 1.16, 1, 1], ...edge.slice(1, -1)], LID, { flat: 1, lift: 0.8, edge: 0.4, tex: 'chalk', tk: 0.3 }); cutline(e, edge, 5.4 * k, { col: INK, w: t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.3) }); };
  const lid = (x, y, r, rot, up) => { if (!up) return down(x, y, r, rot); const e = h.at(x, y, 1, rot); e.flat([[-r, -1, 1], [r, -1, 1], [r * 0.7, r * 0.5], [0, r * 0.62], [-r * 0.7, r * 0.5]], '#fffbe6', { flat: 1, cut: 0, tk: 0 }); e.flat(K.ell(-r * 0.3, r * 0.2, r * 0.32, r * 0.34, 0, 14), INK, { flat: 1, cut: 0, tk: 0 });
    e.piece([[-r * 1.16, 1, 1], [-r * 1.02, -r * 0.44], [-r * 0.56, -r * 0.78], [0, -r * 0.9], [r * 0.6, -r * 0.76], [r * 1.06, -r * 0.4], [r * 1.16, 1, 1], [0, 2.4]], LID, { flat: 1, lift: 0.8, edge: 0.4, tex: 'chalk', tk: 0.3 }); cutline(e, [[-r * 1.18, 0.6], [0, 3], [r * 1.18, 0.6]], 5.4 * k, { col: INK, w: t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.3) }); };
  lid(-46, -6, 26 * (far ? 1.12 : 1), 4, 0); lid(26, -15, 28 * (far ? 1.12 : 1), 8, o.lid); cutline(h, [[-36, 46], [-22, 43], [-6, 42.4], [10, 44]], 7 * k, { col: INK, w: t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.4) }); return m; };
/* where she fits: the middle of the belly and her radius, in units of the animal. Whoever is cut with CAST says so in his table, belly: [x, y, rx, ry]; she is as large as there is room for */
L.BELLY = { you: [1, -17, 23] };
L.belly = (kind, legs) => { const t = root.CAST && root.CAST.KINDS[kind], down = legs ? L.HUNG[kind] || L.HUNG.other : 0; let q = [0, -20, 21]; if (L.BELLY[kind]) q = L.BELLY[kind]; else if (t && t.belly) { const [x, y, a, b] = t.belly; q = [x, y, +Math.min(26, Math.max(16, Math.min(0.8 * b, 0.72 * a))).toFixed(1)]; } return [q[0], q[1] + down, q[2]]; };
// in the air an animal has another belly, and it hangs: she lies so many units lower in it, with as much paper under her as when he sits. (Whoever hangs otherwise gets a number of his own here)
L.HUNG = { you: 29, other: 24 };
// some parts of an animal, as one black shape
const shape = (h, kind, parts, legs) => { const w = Object.create(h); w.log = null; w.mono = h.mono || '#000000'; if (root.CAST && root.CAST.KINDS[kind]) root.CAST.run(kind, w, { part: parts, ...(legs ? { legs } : {}) }, 'L'); else root.YOU.draw(w, { eyes: 'flat', part: parts }); };
/* The light in the belly and she are two pieces. The light ends where the belly ends; it lies on his body and under his arms, his jaw and his head, which are parts of their own (cast), so nothing has to be cut out of it, and it gets wider with him when his
   stomach is full. She lies on it, and stays round.      o.legs 1: he hangs, and has another belly      o.wide 0 .. 1 the sheet round her breathes      o.big somebody has tapped, and everything steps up by one sheet      o.on 2: only the sheet round her, 3: all of it (that is how it lights up) */
const apart = (h, f) => { const m = h.c.getTransform(), q = K.Sheets.canvas(h.c.canvas.width, h.c.canvas.height), g = q.getContext('2d'), k = Object.create(h); g.setTransform(m); k.c = g; f(k); return q; }, put = (h, q) => { const c = h.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, 0, 0); c.restore(); };
const minus = (q, z, how) => { const g = q.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = how || 'destination-out'; g.drawImage(z, 0, 0); g.globalCompositeOperation = 'source-over'; };
L.glow = (h, kind, o = {}) => { const [x, y, r] = L.belly(kind, o.legs), on = o.on || 3, sheets = k => { const b = (n, seed, dx, dy, w, e) => L.round(L.bites(n, seed)).map(([u, v]) => [x + dx + u * w, y + dy + v * e]), z = (o.big ? 1.07 : 1) * (1 + 0.05 * (o.wide || 0));
    if (on > 2) L.sheet(k, b(22, 5, 0, 0, 120, 120), o.big ? '#f6dc92' : '#e6bf62', T15(o.big ? 9 : 7), { lift: 0, edge: 0, tex: 'chalk' }); L.sheet(k, b(20, 8, r * 0.12, r * 0.02, r * 1.62 * z, r * 1.5 * z), '#f6dc92', T15(9), { lift: 1.2, edge: 0.7, tex: 'chalk' }); if (o.big) L.sheet(k, b(20, 3, 0, 0, r * 1.37, r * 1.33), '#fbefc6', T15(9), { lift: 1, edge: 0.7, tex: 'chalk' }); };
  if (h.mono) { shape(h, kind, ['belly'], o.legs); return; } const q = apart(h, sheets); minus(q, apart(h, k => shape(k, kind, ['belly'], o.legs)), 'destination-in'); put(h, q); };
// she herself, in his units
L.asleep = (h, kind, o = {}) => { const [x, y, r] = L.belly(kind, o.legs), q = h.at(x, y, r * (o.big ? 1.07 : 1) / 100, -14, { px: (h.px || 100) * r * 2 / 122 }); q.lift = h.lift; q.thick = h.thick; L.her(q, o); };
// both, for the ending: there it lies on top of the dark, with the belly it falls on, and whatever is in front of it is cut out. o.on 1: only she
L.inside = (h, kind, o = {}) => { const q = apart(h, k => { if (!h.mono && (o.on || 3) > 2) { const d = Object.assign(Object.create(k), { light: KIT.light('night'), gloom: 0.4 }); if (root.CAST && root.CAST.KINDS[kind]) root.CAST.run(kind, d, { part: ['belly'], ...(o.legs ? { legs: o.legs } : {}) }, 'L'); else root.YOU.draw(d, { eyes: 'flat', part: ['belly'] }); } if (o.on !== 1) L.glow(k, kind, o); L.asleep(k, kind, o); }); minus(q, apart(h, k => shape(k, kind, ['arms', 'throat', 'jaw', 'head']))); put(h, q); };

/* ================= 5. the dark, and a hole in it ================= */
/* Everything is dark but the egg, and then less of it is: three sheets of black tracing paper lie over the pond, each with a hole in it. The holes grow, the nearest first.
   dark(h, [left, top, right, bottom], x, y, [r, r, r]): the radius of each hole; 0: that sheet has none; beyond the corners: that sheet is gone */
L.DARK = { col: '#07171d', a: [T15(9), T15(9), T15(9)], rim: '#5a8a7c', rima: 0.55 };
L.dark = (h, [l, t, r, b], x, y, R) => { const c = h.c, far = Math.max(...[[l, t], [r, t], [l, b], [r, b]].map(([u, v]) => Math.hypot(u - x, v - y))) * 1.04; for (let i = R.length - 1; i >= 0; i--) { if (R[i] > far) continue; const path = new Path2D(), box = [[l, t], [r, t], [r, b], [l, b]].map(p => h.T(p)); h.path(box, 0, 0, path); let P = null; if (R[i] > 0) { P = L.round(L.bites(24, 50 + i * 9)).map(([u, v]) => h.T([x + u * R[i], y + v * R[i]])); h.path(P, 0, 0, path); }
    c.fillStyle = css(L.DARK.col, L.DARK.a[i]); c.fill(path, 'evenodd'); if (P) { c.save(); c.clip(path, 'evenodd'); c.fillStyle = css(L.DARK.rim, L.DARK.rima); const [lx, ly] = h.light.dir, e = 0.9 * (h.thick || 1); c.fill(h.path(P, -lx * e, -ly * e)); c.restore(); } } };

/* ================= 6. rays ================= */
/* Forty-six uneven strips of paper that lie behind her, all pointed, no two alike: needles, blades, stumps, and two gaps. [direction in degrees, how far it reaches (1 = her rim), width at the rim, how far its point has slipped sideways, which paint].
   They begin well inside her disc, so that each can slide out and in as it is: o.slide(i) 0 .. 1 of a sixth of her radius. The longest lie undermost */
L.RAYPAINT = ['#f3e4b2', '#e3c374', '#b9c9a0', '#c99a45'];
L.RAYS = (() => { const r = rng(1969), list = []; let a = -97; for (let i = 0; i < 46; i++) { const kind = [0, 2, 1, 0, 2, 0, 1, 2, 0, 1][(i * 7 + (i > 22 ? 3 : 0)) % 10], reach = [1.72 + 0.34 * r(), 1.42 + 0.22 * r(), 1.2 + 0.13 * r()][kind], w = [0.045 + 0.03 * r(), 0.1 + 0.035 * r(), 0.062 + 0.04 * r()][kind]; list.push([a + (r() - 0.5) * 2.6, +reach.toFixed(3), +w.toFixed(3), +((r() - 0.5) * 0.09).toFixed(3), [0, 1, 2, 0, 3, 1, 0, 2, 1, 0, 2][(i * 5) % 11]]); a += (360 - 22) / 46 * (0.62 + 0.76 * r()) + (i === 11 ? 9 : i === 33 ? 13 : 0); }
  const k = 360 / (a + 97); return list.map(([d, ...q]) => [+(-97 + (d + 97) * k).toFixed(1), ...q]); })();
L.ray = ([a, reach, w, slip], out = 0) => { const c = Math.cos(a * D), s = Math.sin(a * D), at = (u, v) => [(u + out) * c - v * s, (u + out) * s + v * c], m = 1 + (reach - 1) * 0.42; return [[...at(0.78, -w * 0.5), 1], at(1, -w * 0.55), at(m, -w * 0.34 + slip * 0.35), [...at(reach, slip), 1], at(m, w * 0.36 + slip * 0.3), at(1, w * 0.5), [...at(0.78, w * 0.5), 1]]; };
L.rays = (h, R, o = {}) => { L.RAYS.map((q, i) => [q, i]).sort((p, q) => q[0][1] - p[0][1]).forEach(([q, i]) => { const z = typeof o.slide === 'function' ? o.slide(i) : o.slide || 0; h.at(0, 0, 1, 0, { seed: 300 + i }).piece(L.ray(q, z * 0.16).map(p => [p[0] * R, p[1] * R, ...(p[2] ? [1] : [])]), (o.paint || L.RAYPAINT)[q[4]], { flat: 1, lift: 2, edge: 0.8, ek: 0.5, tex: 'chalk', tk: 0.5, cut: 0.6, turn: 9 }); }); };
/* her three sheets in the eclipse: papers of the approved sky, one step darker than there, so that the rays stand out. In a sky that has an hour she takes that hour's own: rings 4 and 3 */
L.HERS = ['#43837d', '#296069', '#1e4552'];
L.hers = (h, R, papers = L.HERS, o = {}) => { const P = L.cut(R, { lie: 'her', steps: papers.length, cut: 3, px: 2 * R * h.k, ...o }); for (let i = P.length - 1; i >= 0; i--) L.paper(h, L.round(P[i]), papers[i]); };

/* ================= what is entered ================= */
/* the sets, for whoever wants a light round something: (0, 0) is the light itself, 100 units = the widest of the four sheets from edge to edge. Frames: one, two, three, four sheets.
     light.warm  light.cream  light.blue            in the air                  @1 .. @4 another cut of the scissors: two lights in one picture are never the same
     light.pool  light.pool.cream  light.pool.blue  the same, lying on the water, round something that sits in it: a third as high as it is wide                           */
const CUTS = { 1: { cut: 2 }, 2: { cut: 5 }, 3: { cut: 8 }, 4: { cut: 11 }, 5: { cut: 14 }, 6: { cut: 17 } }, STEPS = [1, 2, 3, 4].map(steps => ({ steps })), seen = o => (o.steps === undefined ? 4 : o.steps);
for (const [id, paint, lie, flat, cut] of [['light.warm', 'warm', 'hang', 1, 2], ['light.cream', 'cream', 'hang', 1, 5], ['light.blue', 'blue', 'hang', 1, 8], ['light.pool', 'pool', 'round', 0.33, 2], ['light.pool.cream', 'cream', 'round', 0.33, 11], ['light.pool.blue', 'blue', 'round', 0.33, 14]])
  KIT.thing(id, { seed: 2, box: flat < 1 ? [-54, -19, 54, 24] : [-53, -47, 56, 60], frames: STEPS, coats: CUTS }, (h, o) => L.rings(h, paint, 50, { lie, flat, cut: o.cut || cut, steps: seen(o) }));
/* the same for black, where tracing paper is only flat colour: painted paper, three sheets.  light.paper.warm: cream, sand, aubergine, on chalk      light.paper.hers: her three of the eclipse, 100 = the widest */
for (const [id, papers, lie, cut, o] of [['light.paper.warm', () => L.HICPAPERS, 'hang', 3, { tex: 'chalk', big: 1 }], ['light.paper.hers', () => L.HERS, 'her', 3, {}]]) KIT.thing(id, { seed: 2, box: lie === 'her' ? [-54, -51, 52, 55] : [-40, -36, 38, 41], frames: [{ steps: 1 }, { steps: 2 }, { steps: 3 }] }, (h, q) => { const R = lie === 'her' ? 50 / 2.6 : 50, P = L.cut(R, { lie, steps: q.steps || 3, cut, px: 2 * R * h.k }); for (let i = P.length - 1; i >= 0; i--) L.paper(h, L.round(P[i]), papers()[i], o); });
// slivers of the same light on water, by the piece. (0, 0) the middle, 100 long
for (const [id, col] of [['warm', '#efc65e'], ['pale', '#f5dc92'], ['cream', '#efdfae'], ['sage', '#b9c9a0'], ['blue', '#c4e2e2']]) KIT.thing('light.sliver.' + id, { seed: 5, coats: { 1: { n: 1 }, 2: { n: 2 }, 3: { n: 3 } } }, (h, o) => { const n = o.n || 1; L.sliver(h, [0, 0, 100, [8, 10, 7][n - 1], [0.4, 0.55, 0.66][n - 1]], col, n * 7 + col.charCodeAt(2)); });

for (const [n, q, box] of [['light.lamp.air', ['warm', 'hang', 1], [-51, -45, 54, 58]], ['light.lamp.water', ['pool', 'round', 0.33], [-53, -18, 53, 23]]]) KIT.thing(n, { seed: 2, box, frames: STEPS }, (h, o) => L.rings(h, q[0], 50, { lie: q[1], flat: q[2], cut: 2, steps: seen(o) })); // what these two were is light.warm and light.pool now

/* the porch lamp. Its sheets lie behind the house and the trees and in front of the hills, as hers do; on the meadow and on the water it lies in front of everything that is flat. (0, 0) is the light, 100 = 300 px on a wide page */
KIT.thing('lamp.glow', { seed: 2, box: [-51, -45, 54, 58], frames: STEPS }, (h, o) => L.rings(h, 'warm', 50, { cut: 2, steps: seen(o) }));
// all there is of it by day, and nobody has noticed: the bulb, and the ring of light on the wall behind it. Units of the house (P.house: the lamp hangs at 34, -13 of it)
L.BULB = { ring: [8.5, '#efb137', 0.5], bulb: [4, '#fbe9a6', 1] };
KIT.thing('lamp.bulb', { seed: 2, box: [-9.4, -9.4, 9.4, 9.4] }, h => { const b = (n, s, r) => L.round(L.bites(n, s)).map(([u, v]) => [u * r, v * r]); h.flat(b(12, 9, L.BULB.ring[0]), L.BULB.ring[1], { flat: 1, raw: 1, cut: 0, a: L.BULB.ring[2], tk: 0 }); h.flat(b(15, 4, L.BULB.bulb[0]), L.BULB.bulb[1], { flat: 1, raw: 1, cut: 0, tk: 0 }); });
KIT.thing('lamp.ground', { seed: 2, box: [-51, -14, 54, 18], frames: STEPS }, (h, o) => L.rings(h, 'pool', 50, { cut: 5, steps: seen(o), flat: 0.3 })); // it ends where the meadow ends: cut it off there, or it hangs in the air
// and on the water: eight slivers, further apart the nearer they come. (0, 0) is the waterline under the lamp, 100 = 200 px on a wide page. Two frames: it sways, one sliver this way, the next one that way
L.STREAK = [[0, 1.5, 17, 1.7, 0.5, 0], [2.4, 5, 20, 1.9, 0.42, 0], [-2, 9.4, 15, 1.8, 0.6, 1], [1.6, 15.4, 22, 2.4, 0.46, 0], [-3, 23.4, 17, 2.4, 0.58, 1], [2, 33.6, 25, 3, 0.52, 0], [-1.6, 47, 15, 2.6, 0.4, 1], [3, 63, 21, 3.2, 0.56, 0], [-1, 84, 12, 2.6, 0.5, 1]];
KIT.thing('lamp.water', { seed: 4, box: [-15, 0, 17, 87], frames: [{ sway: 0 }, { sway: 1 }] }, (h, o) => L.STREAK.forEach(([x, y, l, t, m, k], i) => L.sliver(h, [x + (o.sway ? (i % 2 ? -1 : 1) * (0.9 + 0.16 * i) : 0), y, l, t, m], k ? '#d8bd68' : '#f1cb6a', i + 20)));

/* a parcel in the web: a small pale sheet behind it, so that one can see there is something to be had. Five hang at once, so there are five cuts. (0, 0) is the parcel, 100 = the sheet */
KIT.thing('web.glow', { seed: 3, coats: { 1: { n: 1 }, 2: { n: 2 }, 3: { n: 3 }, 4: { n: 4 }, 5: { n: 5 } } }, (h, o) => { const n = o.n || 1, b = (seed, r, x, y) => L.round(L.bites(11, seed + n * 13)).map(([u, v]) => [u * r + x, v * r + y]); L.sheet(h, b(3, 48, 0, 1), '#efc066', T15(10), { lift: 0.9 }); }); // thinner it is olive in the evening and pea green at noon

/* thirty-four golden toads, one pool each. In the game all pools of one step are ONE sheet (light.data.json, pools): six cuts are enough, each turned to another toad. Here is one alone. (0, 0) is where he sits, 100 = the widest sheet */
for (const n of ['golden.halo', 'golden.glow']) KIT.thing(n, { seed: 2, box: [-53, -18, 53, 23], coats: CUTS, frames: n === 'golden.halo' ? [{ steps: 2 }, { steps: 3 }] : [{ steps: 3 }, { steps: 4 }] }, (h, o) => L.rings(h, 'gold', 50, { lie: 'round', flat: 0.33, cut: o.cut || 2, steps: seen(o) })); // evening and night; touched it steps up one

/* the Moon in his stomach.
     belly.glow      the light without her, (0, 0) and units are his: at rest, the sheet round her a breath wider, touched, one sheet only (how it lights up), and the last one for when he hangs. It lies between his body and his arms and gets wider with him
     belly.moon      she alone, (0, 0) her middle, 100 = her radius: asleep; touched, one lid half up. One picture for all fourteen: where she lies and how large she is stands in the table of places
     ending.belly    both, with arms, jaw and head cut out: what one sees of it on top of the dark. The game puts it together out of the other two: G.belly(.., { front }) */
const GLOW = [{ wide: 0 }, { wide: 1 }, { wide: 1, big: 1 }, { on: 2 }, { legs: 1 }], BREATH = [{ wide: 0 }, { wide: 1 }, { wide: 1, big: 1, lid: 1 }, { on: 1 }, { on: 2 }], bellyBox = kind => { const [x, y, r] = L.belly(kind); return kind === 'you' ? [-64, -67, 66, 49] : [x - r * 3, y - r * 2.6, x + r * 3, y + r * 2.4].map(Math.round); };
const KINDS = () => (root.CAST ? Object.keys(root.CAST.KINDS).filter(k => root.CAST.KINDS[k].big) : []);
KIT.thing('belly.glow', { seed: 21, box: bellyBox('you'), frames: GLOW }, (h, o) => L.glow(h, 'you', o));
KIT.thing('belly.moon', { seed: 21, box: [-109, -109, 111, 109], frames: [{}, { big: 1, lid: 1 }] }, (h, o) => { const q = h.at(0, 0, o.big ? 1.07 : 1, -14); q.lift = h.lift; q.thick = h.thick; L.her(q, o); });
for (const n of ['light.belly', 'ending.belly']) KIT.thing(n, { seed: 21, box: bellyBox('you'), frames: BREATH }, (h, o) => L.inside(h, 'you', o)); // two names in the lists, one thing
L.enter = () => { for (const k of KINDS()) if (k !== 'you' && !KIT.THINGS['belly.glow.' + k]) { KIT.thing('belly.glow.' + k, { seed: 21, get box() { return bellyBox(k); }, frames: GLOW }, (h, o) => L.glow(h, k, o)); KIT.thing('ending.belly.' + k, { seed: 21, get box() { return bellyBox(k); }, frames: BREATH }, (h, o) => L.inside(h, k, o)); } }; L.enter(); // everybody else one can play as, as soon as he is cut with CAST: belly.glow.wood ..
// what falls out of him, on the leaf between his hands. (0, 0) is where he sits, units are his. Under the leaf, on the water, lies belly.pool
KIT.thing('belly.pool', { seed: 2, box: [-53, -19, 53, 25], frames: STEPS }, (h, o) => L.rings(h, 'cream', 50, { lie: 'round', flat: 0.36, cut: 4, steps: seen(o) })); // her light, taken along: it lies on the water where in the sky it lay round her. 100 = the widest sheet, as wide as the pond
KIT.thing('belly.pad', { seed: 6, box: [-80, -6, 82, 42], frames: [{ steps: 2 }, { steps: 3 }] }, (h, o) => L.rings(h.at(1, 16.5), 'cream', 90, { lie: 'round', flat: 0.27, cut: 6, steps: o.steps || 2 }));

/* the egg shines on itself, on the leaf and on the water, in her colours, not in the lamp's. egg.lamp: one sheet close round it, two when it has been knocked at; (0, 0) is the middle of the egg, 100 = its radius.
   egg.pad: two sheets on the leaf under it; (0, 0) is the middle of the leaf, 100 = half its width, and it is a quarter as high as it is wide. The pool on the water round the leaf is light.pool.cream, or G.rings(c, 'cream', ..) */
L.EGG = { lamp: [[142, 137, 9, '#d6d9ae', T15(5)], [119, 115, 4, '#f3e4b2', T15(9)]], pad: [[81.2, 19.4, 18, 41, 1.2, 0.6, '#b5d0a8', T15(6)], [61.2, 14.1, 16, 44, -1.2, 0, '#efdfae', T15(8)]] };
KIT.thing('egg.lamp', { seed: 3, box: [-150, -150, 152, 142], frames: [{ steps: 1 }, { steps: 2 }] }, (h, o) => { for (const [a, b, seed, col, al] of L.EGG.lamp.slice(o.steps > 1 ? 0 : 1)) L.sheet(h, L.round(L.bites(20, seed)).map(([u, v]) => [u * a + 3, v * b - 5]), col, al, { lift: 1.2 }); });
KIT.thing('egg.pad', { seed: 6, box: [-86, -21, 87, 22] }, h => { for (const [a, b, n, seed, x, y, col, al] of L.EGG.pad) L.sheet(h, L.round(L.bites(n, seed)).map(([u, v]) => [u * a + x, v * b + y]), col, al, { lift: 0.8 }); });
KIT.thing('egg.wake', { seed: 3, box: [-100, -100, 100, 100], frames: [[12, 0, 0], [24, 9, 0], [62, 40, 16], [999, 90, 52]].map(R => ({ R })) }, (h, o) => L.dark(h, [-100, -100, 100, 100], 0, 0, o.R || [62, 40, 16])); // only to look at: it covers the window, so the game cuts it from the numbers
// the morning, strip by strip: strips of 960 units that lie behind the hills. (0, 0) is the middle of the pond on the upper edge of the bank, the pond is 840 wide
L.STRIPS.forEach((s, i) => KIT.thing('egg.morning.' + (i + 1), { seed: 61, box: [[-440, -126, 440, 6], [-440, -102, 440, 6], [-345, -80, 372, 6], [-200, -66, 240, 6]][i] }, h => L.morning(h, { only: i })));
KIT.thing('egg.morning', { seed: 61, box: [-440, -126, 440, 6], frames: [1, 2, 3].map(n => ({ n })) }, (h, o) => L.morning(h, { up: L.UP[o.n || 3] }));

/* the end. Her rings and her rays, (0, 0) her middle, 100 = her radius. In the game they are cut from the numbers in light.data.json, because they fill the window and move */
KIT.thing('ride.moon.glow', { seed: 3, box: [-196, -200, 212, 198] }, h => L.hers(h, 100, L.kitset('night').sky.slice(3).reverse()));
KIT.thing('eclipse.glow', { seed: 3, box: [-280, -262, 264, 284] }, h => L.hers(h, 100));
KIT.thing('eclipse.rays', { seed: 3, box: [-222, -222, 222, 222], frames: [{ slide: 0 }, { slide: 1 }] }, (h, o) => L.rays(h, 100, { slide: i => (o.slide ? K.hash(i, 5) : K.hash(i, 9)) }));
/* a hiccup of light. For a moment there is a slot of light in the dark, then three sheets fly out behind him and one sees who it is, black, with his mouth a crack open; and the light leaves from the middle outwards.
   Cream, sand and aubergine: the evening of the approved picture. Chalk, not roller: level strokes on brown are a plank.
   (0, 0) is his mouth, 100 = the widest sheet, 920 px on a wide page. He is a black shape in front of it, and the slot of his mouth is L.SLOT */
L.SLOT = '#fbeab4'; L.HICPAPERS = ['#efdfae', '#d0a067', '#573f5a']; L.HIC = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 0, 1]]; L.HICCUTS = [[0.44, 14, 9, 0.01, -0.15], [0.745, 18, 5, -0.01, -0.03], [1, 24, 2, 0.02, -0.01]];
KIT.thing('ending.hic', { seed: 3, box: [-54, -53, 54, 52], frames: L.HIC.slice(1).map((q, i) => ({ n: i + 1 })) }, (h, o) => { const on = L.HIC[o.n === undefined ? 3 : o.n], P = L.HICCUTS.map(([r, n, s, x, y]) => L.round(L.bites(n, s)).map(([u, v]) => [(u * r + x) * 50, (v * r + y) * 50])); for (let i = 2; i >= 0; i--) if (on[i]) L.paper(h, i > 0 && !on[i - 1] ? K.cutout(P[i], P[i - 1]) : P[i], L.HICPAPERS[i], { tex: 'chalk', big: 1 }); }); // a sheet whose neighbour inside has gone has a hole there
})(typeof self !== 'undefined' ? self : globalThis);
