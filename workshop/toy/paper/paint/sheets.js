/* THE SHEETS OF THE GAME: which parts are painted, and how large.
   Everything is measured in the px of the most important window, a telephone 390 wide, at double density: set "small" has 2 px for each of them, set "large" 3. A page takes from each group the set it needs.
   A job: { group, box: [left, up, right, down] around its origin in those px, draw(hand, o) -> what the game has to know about it (points in px), of: name of the part it is a variant of }.
   A variant ("of") keeps only what is different from its base, so it is laid over it */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { Hand, Light, Sheets } = K, JOBS = {}, S = { YOU: 1.265, Z: 1.265 / 1.9 };
const add = (group, name, box, draw, more = {}) => { JOBS[name] = { group, name, box, draw, ...more }; };
root.SHEETS = {
  S, JOBS, add,
  names: (want, set) => Object.values(JOBS).filter(j => want === 'all' || want.split(',').includes(j.group)).map(j => [j.group, j.name]),
  paint(name, set) {
    const j = JOBS[name], { data, w, h, ox, oy, meta } = raw(j, set), base = j.of ? raw(JOBS[j.of], set) : null, px = data;
    if (base) { // only what is different, and a seam of three pixels round it
      const D = new Uint8Array(w * h), q = base.data; if (base.w !== w || base.h !== h) throw new Error(name + ': not the box of ' + j.of);
      for (let i = 0; i < w * h; i++) { const k = i * 4; if (Math.abs(px[k] - q[k]) + Math.abs(px[k + 1] - q[k + 1]) + Math.abs(px[k + 2] - q[k + 2]) + Math.abs(px[k + 3] - q[k + 3]) > 6) D[i] = 1; }
      const g = j.seam === undefined ? 2 : j.seam, M = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[y * w + x]) for (let b = Math.max(0, y - g); b <= Math.min(h - 1, y + g); b++) for (let a = Math.max(0, x - g); a <= Math.min(w - 1, x + g); a++) M[b * w + a] = 1;
      for (let i = 0; i < w * h; i++) if (!M[i]) px[i * 4 + 3] = 0; }
    let a = w, b = h, c = -1, d = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 1) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
    if (c < 0) return { x: 0, y: 0, w: 0, h: 0, meta };
    const o = Sheets.canvas(c - a + 1, d - b + 1), g = o.getContext('2d'), im = new ImageData(px, w, h); g.putImageData(im, -a, -b);
    return { png: o.toDataURL('image/png'), x: a - ox, y: b - oy, w: o.width, h: o.height, meta: meta || undefined }; } };
const kept = {};
function raw(j, set) { // painted at twice the size, halved with every pixel weighed by its paint
  const key = j.name + set; if (kept[key]) { const q = kept[key]; return { ...q, data: new Uint8ClampedArray(q.data) }; }
  const Q = set === 'large' ? 3 : 2, big = set === 'large', [l, u, r, d] = j.box.map(v => Math.ceil(v)), W = (l + r) * Q, H = (u + d) * Q, c = Sheets.canvas(W * 2, H * 2), g = c.getContext('2d', { willReadFrequently: true });
  // the light set is painted at the size of the telephone, the large one as if somebody had come nearer: there the edges and the shadows are thicker too
  g.scale(4, 4); const z = big ? 1.5 : 1, h = new Hand(g, new Light(root.LIGHTS.evening), { seed: j.seed || 3 }); h.thick = big ? 1.15 : 0.9; h.lift = big ? 1.2 : 0.85; h.big = big;
  const meta = j.draw(h.at(l * z, u * z, z, 0, { seed: j.seed || 3 }), j) || undefined, s = g.getImageData(0, 0, W * 2, H * 2).data, o = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let R = 0, G = 0, B = 0, A = 0; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y * 2 + q) * W * 2 + x * 2 + p) * 4, a = s[i + 3]; R += s[i] * a; G += s[i + 1] * a; B += s[i + 2] * a; A += a; } const i = (y * W + x) * 4; if (A) { o[i] = R / A; o[i + 1] = G / A; o[i + 2] = B / A; o[i + 3] = A / 4; } }
  const res = { data: o, w: W, h: H, ox: l * Q, oy: u * Q, meta }; if (j.keep) kept[key] = { ...res, data: new Uint8ClampedArray(o) }; return res; }

/* ---------- HIM. Units are his own, (0, 0) the ground under his middle ---------- */
const k = S.YOU, BOX = [128 * k, 132 * k, 128 * k, 42 * k], me = (h, o) => root.YOU.draw(h.at(0, 0, k, 0, { seed: 21 }), { eyes: 'flat', ...o }), pts = p => p.map(q => q.map(v => Math.round(v * 10) / 10)), LEVELS = [0, 0.2, 0.4, 0.6, 0.8, 1], BODY = ['back', 'belly', 'arms'];
add('you', 'body', BOX, h => { me(h, { part: BODY }); }, { keep: 1 });
for (const [i, b] of [[1, 0.2], [2, 0.4], [3, 0.6], [4, 0.8], [5, 1], [6, 1.8], [7, 2.7]]) add('you', 'air' + i, BOX, h => { me(h, { part: BODY, breath: b }); }, { of: 'body' }); // 1 to 5 he breathes, 6 and 7 he is puffed up
LEVELS.forEach((t, i) => {
  if (i) add('you', 'sag' + i, BOX, h => { me(h, { part: BODY, open: t }); }, { of: 'body' }); // the belly gives way to the jaw
  add('you', 'jaw' + i, BOX, h => { me(h, { part: ['jaw'], open: t }); });
  add('you', 'head' + i, BOX, h => { const m = me(h, { part: ['shade', 'head'], open: t }); return { rim: pts(m.rim), roof: pts(m.roof.filter((q, n, a) => n % 3 === 0 || n === a.length - 1).reverse()), eyes: m.eyes.map(e => e.slice(0, 2).map(v => Math.round(v * 10) / 10)) }; });
  if (i) add('you', 'lip' + i, BOX, h => { me(h, { part: ['lip'], open: t }); }); });
for (const [n, o] of [['sink1', { sunk: 0.5 }], ['sink2', { sunk: 1 }], ['sinkL', { sunkL: 1, sunkR: 0 }], ['sinkR', { sunkL: 0, sunkR: 1 }]]) add('you', n, BOX, h => { me(h, { part: ['head'], ...o }); });
add('you', 'cheeksJ', BOX, h => { me(h, { part: ['jaw'], cheeks: 1 }); }); add('you', 'cheeksH', BOX, h => { me(h, { part: ['head'], cheeks: 1 }); });
const LIDS = { wide: 0.72, up: 0.52, rise: 0.43, flat: 0.34, low: 0.2, half: -0.08, shut: 'shut' };
for (const i of [0, 1]) for (const n in LIDS) add('you', 'eye' + i + n, [26 * k, 26 * k, 26 * k, 26 * k], h => { const p = root.YOU.eye(h.at(0, 0, k, 0, { seed: 60 + i }), i, LIDS[n]); return p ? { hole: pts(p) } : undefined; });
for (const c of ['BLUE', 'GREEN']) for (const flip of [0, 1]) add('you', 'last' + c + (flip ? 'f' : ''), [60 * k, 30 * k, 60 * k, 45 * k], h => { root.FLY.leftover(h.at(0, 0, k, 0, { seed: 21, flip }), { coat: root.FLYCOAT[c] }); }); // what still looks out; f: when the tongue came home from the left

/* ---------- FLIES. Units: 100 from wing tip to wing tip, (0, 0) the middle of the breast. Each has a manner, and each manner its pictures; the wings beat in three of them ---------- */
S.FLY = 0.64; S.BIG = 0.86;
const FB = z => [68 * z, 82 * z, 68 * z, 66 * z], buzz = (name, coat, z, o = {}) => h => { const q = h.at(0, 0, z, 0, { seed: 8, beat: o.beat || 0, hand: o.hand || 0, flick: o.flick || 0, swing: o.swing || 1 }); root.fly(q, name, { coat: root.FLYCOAT[coat], high: o.high }); };
const mirror = f => h => { const q = Object.create(h); return f(h.at(0, 0, 1, 0, { flip: 1 })); }; // turned round, but the lamp stays where it is
for (const c of ['BLUE', 'GREEN']) { const C1 = c[0], B1 = c === 'BLUE';
  for (const b of [0, 1, 2]) { add('flies', 'arms' + C1 + b, FB(S.FLY), buzz('arms', c, S.FLY, { beat: b })); add('flies', 'side' + C1 + b, FB(S.FLY), buzz('side', c, S.FLY, { beat: b })); add('flies', 'side' + C1 + b + 'f', FB(S.FLY), mirror(buzz('side', c, S.FLY, { beat: b }))); if (B1) add('flies', 'back' + C1 + b, FB(S.FLY), buzz('back', c, S.FLY, { beat: b })); }
  for (const b of [0, 1]) for (const n of B1 ? ['turn', 'up', 'dive', 'loop'] : ['turn', 'up', 'dive']) add('flies', n + C1 + b, FB(S.FLY), buzz(n, c, S.FLY, { beat: b * 2, swing: 0.9 }));
  for (const b of [0, 1]) add('flies', 'walk' + C1 + b, FB(S.FLY), buzz('walk', c, S.FLY, { hand: b, high: 1.6 })); add('flies', 'walk' + C1 + 2, FB(S.FLY), buzz('walk', c, S.FLY, { flick: 1, high: 1.6 }));
  add('flies', 'caught' + C1, [70, 62, 70, 54], h => { root.FLY.caught(h.at(0, 0, 1, 0, { seed: 5 }), { coat: root.FLYCOAT[c] }); }); } // 100 px large. On the tongue it is always turned and smaller, and its shadow is drawn together with that of the tongue
for (const b of [0, 1, 2]) for (const m of [0, 1]) add('flies', 'rubB' + b + m, FB(S.BIG), buzz('rub', 'BLUE', S.BIG, { beat: b, hand: m }));
// the big one comes in at its own size, seen from the side (always from the left), and turns to face us
for (const b of [0, 1, 2]) { add('flies', 'bigsideB' + b, FB(S.BIG), buzz('side', 'BLUE', S.BIG, { beat: b })); if (b < 2) add('flies', 'bigturnB' + b, FB(S.BIG), mirror(buzz('turn', 'BLUE', S.BIG, { beat: b * 2, swing: 0.9 }))); }

/* ---------- the moment of the hit: two stars of paper, laid on each other, and the splinters that fly off. And a tile of the pink paper, for the grain of the tongue ---------- */
const burst = (n, r0, r1, seed, turn) => { const p = [], r = K.rng(seed); for (let i = 0; i < n * 2; i++) { const a = (i + (r() - 0.5) * 0.5) / (n * 2) * K.TAU + turn, q = i % 2 ? r0 * (0.92 + 0.16 * r()) : r1 * (0.84 + 0.3 * r()); p.push([Math.cos(a) * q, Math.sin(a) * q, 1]); } return p; };
add('flies', 'star', [80, 80, 80, 80], h => { h.piece(burst(9, 37, 66, 5, 0.2), C.cream, { v: 0.2, lift: 3.4, edge: 0.9, ek: 0.7, tex: 'chalk', cut: 0, raw: 1 }); h.piece(burst(8, 27, 50, 11, 0.5), C.gold, { v: 0.15, lift: 1.4, edge: 0.7, tex: 'brush', cut: 0, raw: 1 }); });
add('flies', 'pink', [0, 0, 48, 48], h => { h.piece([[-20, -20, 1], [80, -20, 1], [80, 80, 1], [-20, 80, 1]], '#ff5c7c', { lift: 0, edge: 0, cut: 0, tk: 0.62, tex: 'brush', seed: 77 }); });
[[25, 8.4], [20, 9.6], [29, 7.4]].forEach(([l, w], i) => add('flies', 'chip' + i, [22, 16, 22, 16], h => { h.piece([[-l / 2, 0, 1], [-l * 0.1, -w / 2], [l / 2, -w * 0.1, 1], [l * 0.06, w / 2]], i === 1 ? C.gold : C.cream, { v: 0.2, lift: 1.6, edge: 0.7, tex: 'chalk', cut: 0 }); }));

/* ---------- the others. Every one of them once as he sits, and over it two patches: looking at the tongue (l), eyes shut (b). They sit in the gloom of their place in the picture.
   [size, gloom, far, seed, where the tongue is from there, what he does with his eyes when it passes] */
const Z = S.Z, dark = '#06151b', KIN = {
  common3: [0.5, 0.2, 0.14, 882, 'peek'], common1: [0.53, 0.14, 0.14, 1225, [0.8, -0.2]], common2: [0.52, 0.1, 0.14, 2561, [-1, 1]], common0: [0.55, 0.07, 0.1, 2295, [-1, -0.3]],
  dart1: [0.44, 0.18, 0.06, 879, [1, 0]], dart0: [0.46, 0.2, 0.04, 651, [1, 0]], dart2: [0.5, 0.12, 0, 1127, [1, 0]], peeper1: [0.56, 0.2, 0, 759, [1, -0.5]], redeye0: [0.72, 0.12, 0, 2464, [-1, 0]],
  bull0: [0.99, 0.14, 0, 2925, [-1, -0.4]], surinam0: [0.78, 0.22, 0, 1058, null], peeper2: [0.56, 0.16, 0, 1472, [0.8, -0.3]], bull1: [0.86, 0.13, 0, 2670, [-0.9, -0.7]], redeye2: [0.7, 0.15, 0, 3111, 'peek'] };
S.KIN = KIN;
const REACH = [128, 128, 128, 44], sit = (n, more = {}, set = {}) => h => { const [k, gloom, far, seed] = KIN[n], q = h.at(0, 0, k * Z, n === 'surinam0' ? -4 : 0, { seed, far, gloom }); Object.assign(q, set); root.FAMILY[n](q, more); };
for (const n in KIN) { const [k, , , , look] = KIN[n], box = REACH.map(v => v * k * Z), g = { gaze: look };
  add('kin', n, box, sit(n), { keep: 1 }); if (look) add('kin', n + 'l', box, sit(n, {}, look === 'peek' ? { peek: 1 } : g), { of: n, seam: 1 }); if (look !== 'peek') add('kin', n + 'b', box, sit(n, {}, { shut: 1 }), { of: n, seam: 1 }); }
// the tenor. Mostly he only sits there; now and then he fills his bag, and then he shuts his eyes
{ const box = REACH.map(v => v * 0.58 * Z), t = (pf, set) => h => { const q = h.at(0, 0, 0.58 * Z, 0, { seed: 1122, gloom: 0.16 }); Object.assign(q, set); root.FAMILY.peeper0(q, { puff: pf }); };
  add('kin', 'peeper0', box, t(0), { keep: 1 }); add('kin', 'peeper0l', box, t(0, { gaze: [1, -0.4] }), { of: 'peeper0', seam: 1 }); add('kin', 'peeper0b', box, t(0, { shut: 1 }), { of: 'peeper0', seam: 1 }); [0.36, 0.7, 1].forEach((v, i) => add('kin', 'tenor' + (i + 1), box, t(v))); }
// the climber and his reed are one piece. (0, 0) is where he holds on. Below him the reed runs out of his picture, at 200; on a telephone it goes on from there down to the edge of the window (stalk), cut
// out of the very same painting, so that one does not see where they meet. On a wide page that place lies behind the big bullfrog
{ const k = 0.7 * Z, FOOT = 200, LOW = 400, more = (LOW + 112) / 312, [l, r] = [90 * k, 62 * k], c = set => h => { const P = root.POND; P.use('evening'); const q = h.at(0, 0, k, -4.1, { seed: 2883, gloom: 0.12 }); Object.assign(q, set); root.FAMILY.redeye1(q, { stem: () => P.bulrush(h, (-8.6 + 19.6 * more) * Z, LOW * Z, -8.6 * Z, -112 * Z, { k: 1.1 * Z, bend: 0, w: 0.95, wide: [4 + 2 * more, 4 + more, 4] }) }); }, box = [l, 200 * Z + 60, r, FOOT * Z];
  add('kin', 'redeye1', box, c(), { keep: 1 }); add('kin', 'redeye1l', box, c({ gaze: [-1, 0] }), { of: 'redeye1', seam: 1 }); add('kin', 'redeye1b', box, c({ shut: 1 }), { of: 'redeye1', seam: 1 }); add('land', 'stalk', [l, -FOOT * Z, r, LOW * Z], c()); }

/* ---------- the place. Its units are those of the approved picture, 840 wide; each piece has its origin where one takes hold of it ---------- */
const land = (name, x, y, box, f, more) => add('land', name, box.map(v => v * Z), h => { const P = root.POND; P.use('evening'); f(h.at(-x * Z, -y * Z, Z, 0, { seed: 13, ...(more && more.o) }), P, P.T); }, more), Q = { tex: 'roll', grain: 0, big: 2.2, tk: 0.5, soft: 0.27, turn: 13, max: 120, amp: 1.1 };
// her light: four sheets round the Moon, each a little further back. Origin: the Moon
add('sky', 'rings', [352 * Z, 262 * Z, 300 * Z, 540 * Z], h => { const P = root.POND; P.use('evening'); const q = h.at(0, 0, Z, 0, { seed: 11 }); q.lift = h.lift * 0.85; for (const [dx, dy, rx, ry, rot, n, i, lift, ek] of [[108, -58, 452, 424, 8, 30, 1, 3, 0.14], [84, 84, 331, 430, 0, 26, 2, 3, 0.18], [50, -31, 186, 178, 30, 24, 3, 3, 0.22], [20, -13, 114, 110, 0, 22, 4, 3, 0.3]]) q.piece(K.ell(dx, dy, rx, ry, rot, n), P.T.sky[i], { ...Q, lift, edge: 0.6 + i * 0.12, ek }); });
// plain paper for whatever the pieces do not reach: the night above, the deep water below. They are turned over at their edges, so that they join
for (const [n, c] of [['night', T => T.sky[0]], ['deep', T => T.water[4]]]) add('sky', n, [0, 0, 220, 150], h => { const P = root.POND; P.use('evening'); h.piece([[-20, -20, 1], [240, -20, 1], [240, 170, 1], [-20, 170, 1]], c(P.T), { ...Q, cut: 0, lift: 0, edge: 0 }); });
land('dusk', 0, 340, [24, 40, 520, 34], (h, P) => P.dusk(h), { o: { seed: 10 } });
land('hills', 420, 400, [440, 120, 440, 62], (h, P, T) => { const q = { tex: 'sponge', tk: 0.9, soft: 0.42 }, f = h.piece([[-20, 466], [-20, 338], [60, 326], [128, 338], [190, 330], [250, 346], [310, 344], [364, 360], [420, 352], [470, 362], [520, 360], [560, 344], [606, 338], [650, 350], [700, 330], [756, 314], [806, 318], [860, 312], [860, 466]], T.far, { ...q, lift: 0.9, edge: 0.7, ek: 0.16 }); h.on(f, () => { h.flat([[596, 330], [650, 344], [676, 360], [690, 344], [740, 318], [770, 330], [800, 360], [820, 330], [870, 300], [870, 270], [596, 270]], T.farlit, q); h.flat([[400, 340], [430, 356], [470, 372], [500, 366], [560, 356], [540, 330]], T.farlit, q); }); });
const tree = n => (h, P, T) => root.TREES[n](h, T);
land('willow', 50, 440, [150, 262, 150, 34], tree('willow'), { o: { seed: 14 } }); land('poplars', 266, 404, [42, 128, 36, 12], tree('poplars'), { o: { seed: 20 } }); land('hedge', 570, 404, [46, 40, 46, 10], tree('hedge')); land('pine', 640, 404, [60, 116, 66, 14], (h, P, T) => root.TREES.pine(h, T, 640, 404, 0.84)); land('oak', 734, 404, [96, 116, 96, 14], (h, P, T) => root.TREES.oak(h, T, 734, 404, 0.98)); land('alder', 812, 404, [64, 200, 76, 14], (h, P, T) => root.TREES.alder(h, T, 812, 404, 0.94));
land('bank', 420, 440, [440, 50, 440, 32], (h, P) => P.bank(h), { o: { seed: 15 } }); land('house', 176, 404, [44, 64, 52, 20], (h, P) => { P.lamplight(h, 183, 404, 0.9); P.house(h.at(0, 0, 1, 0, { seed: 16 }), 176, 404, 0.9); }); land('cow', 346, 419, [34, 36, 34, 8], (h, P) => P.cow(h.at(0, 0, 1, 0, { seed: 17, far: 0.12 }), 346, 419, 0.42));
land('water', 420, 440, [440, 6, 440, 372], (h, P) => P.water(h), { o: { seed: 18 } });
land('road', 670, 440, [116, 8, 110, 232], (h, P, T) => { for (const [x, y, l, t, c] of [[676, 443, 210, 4, 0], [648, 449, 120, 4.5, 0], [712, 453, 150, 5.5, 0], [610, 455, 60, 3, 1], [668, 461, 170, 6, 0], [742, 464, 70, 4, 1], [632, 470, 90, 4.5, 0], [700, 475, 130, 6, 0], [600, 482, 56, 3.4, 1], [670, 486, 96, 5, 0], [734, 492, 70, 5, 1], [628, 499, 74, 5, 0], [696, 505, 96, 5.5, 0], [606, 517, 66, 4.4, 1], [676, 528, 60, 4, 1], [694, 588, 110, 6.4, 0], [622, 596, 76, 6, 0], [664, 608, 60, 4.4, 1], [640, 622, 104, 7.6, 0], [604, 642, 54, 5, 1], [650, 658, 50, 5, 0]]) P.sliver(h, x, y, l, t, c ? T.road[1] : T.road[0], { v: 0.15, edge: 0, lift: 1 }); }, { o: { seed: 19 } });
land('gleam', 190, 440, [220, 8, 220, 46], (h, P, T) => { for (const [x, y, l, t, c] of [[60, 445, 150, 4, 1], [196, 450, 120, 4, 2], [330, 446, 130, 3.4, 1], [40, 462, 90, 4, 2], [212, 469, 76, 3.6, 1], [340, 462, 70, 3, 0], [76, 476, 60, 3.4, 0]]) P.sliver(h, x, y, l, t, T.glow[c], { v: 0.1, edge: 0, lift: 0.6, a: 0.85 }); for (const [x, y, l, t] of [[204, 446, 26, 3], [208, 453, 18, 2.6], [203, 460, 22, 2.8], [207, 468, 12, 2.2]]) P.sliver(h, x, y, l, t, C.gold, { v: 0.1, edge: 0, lift: 0 }); }, { o: { seed: 19 } });
/* the leaves. floor: who sits on them throws a shadow: [x, y, size, width] */
const pad = (name, rx, ry, o, floor = []) => land(name, 0, 0, [rx * 1.08 + 8, ry * 1.12 + 4, rx * 1.06 + 4, ry * 1.2 + 8], (h, P) => { P.pad(h, 0, 0, rx, ry, o); for (const [x, y, k, w = 84] of floor) h.flat(K.ell(x - 5 - k * 6, y + 1 + k * 3, k * w, k * w * 0.13, 0, 16), dark, { a: 0.34, tk: 0 }); });
pad('padone', 58, 10, { ribs: 5, cut: 160, deep: 0 }, [[0, -2, 0.5]]); pad('padtwo', 52, 10, { ribs: 5, cut: 20, deep: 0 }, [[0, -2, 0.53]]); pad('padpair', 107, 13, { ribs: 7, cut: 200, deep: 0 }, [[48, -4, 0.52], [-42, 0, 0.55]]); pad('paddarts', 128, 23, { ribs: 8, cut: 206, deep: 1 }, [[4, -15, 0.42, 60], [-76, -3, 0.45, 60], [80, 5, 0.48, 60]]); pad('paddart', 60, 14, { ribs: 7, cut: 206, deep: 1 }, [[2, -5, 0.5, 60]]);
pad('padpeep', 60, 16, { ribs: 7, cut: 150, deep: 1 }, [[2, -5, 0.55]]); pad('padtenor', 66, 18, { ribs: 7, cut: 60, deep: 1 }, [[0, -6, 0.58]]); pad('padred', 74, 18, { ribs: 7, cut: 100, deep: 1 }, [[0, -8, 0.72]]); pad('padbull', 128, 34, { ribs: 10, cut: 77, deep: 2 }, [[3, -8, 0.99, 100]]); pad('padback', 53, 12, { ribs: 6, cut: 250, deep: 2 }, [[-5, -2, 0.55]]); pad('padsleep', 57, 14, { ribs: 7, cut: 30, deep: 2 }, [[2, -6, 0.7, 70]]);
land('padyou', 414, 700, [222, 46, 230, 78], (h, P) => { P.pad(h, 418, 716, 218, 56, { cut: 118, ribs: 13, deep: 2, rim: 5 }); h.flat([[204, 704], [238, 734], [296, 752], [370, 758], [442, 752], [566, 728], [600, 706], [560, 690], [260, 690]], dark, { a: 0.4, tk: 0 }); });
land('lily', 370, 783, [44, 30, 44, 14], (h, P) => { P.pad(h, 372, 783, 38, 8.6, { ribs: 6, cut: 200, deep: 2 }); P.lily(h, 368, 780, 0.7); });
land('wetflat', 112, 736, [80, 14, 80, 20], (h, P, T) => P.ripples(h, 114, 743, 56, T.water[2], { list: [[-1.3, -1, 0.7, 3], [0.1, 2.4, 1.3, 4], [1.3, -3, 0.6, 3], [-0.6, 6, 0.9, 3.4]].map(([a, b, c, d]) => [a * 0.8, b * 0.5, c, d]) })); land('wetbull', 631, 777, [100, 6, 100, 20], (h, P, T) => P.ripples(h, 634, 779, 48, T.water[2], { list: [[-0.9, -0.2, 0.9, 3.6], [0.4, 0.3, 1.2, 4.4], [1.4, -0.3, 0.8, 3.4], [-0.2, 1.8, 1.5, 3.8], [0.8, 2.6, 0.7, 3], [-1.1, 1.5, 0.5, 2.6]] }));
// what stands nearest to us, in both corners. Origin: the corner of the picture
land('reedsL', 0, 800, [26, 262, 158, 6], h => root.REEDS.left(h), { o: { seed: 31 } }); land('reedsR', 840, 800, [110, 232, 30, 6], h => root.REEDS.right(h), { o: { seed: 32 } });

/* ---------- the Moon. Her face without pupils, and the holes in which they move. Units: 100 = her radius ---------- */
S.MOON = 60; const MK = S.MOON / 100;
add('moon', 'moon', [70, 66, 66, 72], h => { const P = root.POND; P.use('evening'); root.MOON.moon(h.at(0, 0, MK, 0, { seed: 12 }), { col: P.T.moon, look: [0, 90] }); }, { keep: 1 });
add('moon', 'moonshut', [70, 66, 66, 72], h => { const P = root.POND; P.use('evening'); const q = h.at(0, 0, MK, 0, { seed: 12 }); root.MOON.moon(q, { col: P.T.moon, look: [0, 90], shut: 1 }); }, { of: 'moon', seam: 1 });

/* ---------- letters. They are cut for the number of the picture; what it did not have is a y, a plus, and every figure by itself ---------- */
S.CAP = 46; // height of a figure
{ const G = root.LETTERS.G; G.y = [57, [[0, -71], [25, -73], [26, -24], [32, -25], [32, -71], [57, -74], [56, 12], [42, 27], [6, 28], [5, 8], [32, 7], [32, -2], [23, 2], [10, 1], [0, -13]]]; G['+'] = [54, [[17, -79], [35, -81], [35, -59], [54, -61], [55, -40], [35, -38], [35, -16], [17, -15], [17, -37], [-1, -36], [0, -57], [17, -58]]];
  const w = (h, text, cap, o = {}) => { const P = root.POND; P.use('evening'); return root.LETTERS.word(h, 0, 0, cap, text, P.T.words[0], { flat: 1, lift: 2.6, ...o }); };
  for (const ch of '0123456789') add('hud', 'n' + ch, [4, 56, 40, 8], h => ({ w: w(h, ch, S.CAP, { seed: 20 + +ch * 3 }) })); add('hud', 'comma', [4, 20, 20, 16], h => ({ w: w(h, ',', S.CAP, { seed: 3 }) }));
  add('hud', 'fly', [4, 44, 80, 16], h => ({ w: w(h, 'fly', S.CAP * 0.75, { seed: 9 }) })); add('hud', 'flies', [4, 48, 110, 8], h => ({ w: w(h, 'flies', S.CAP * 0.75, { seed: 9, dot: (x, y) => root.FLY.dot(h.at(x + 0.6, y - 8, 0.23, 0, { seed: 7 }), { col: root.POND.T.words[0] }) }) }));
  add('hud', 'plus', [26, 24, 26, 10], h => { const q = h.at(-20, 0, 1, 0, { seed: 5 }); w(q, '+1', 27, { seed: 12, lift: 2.2 }); });
  for (const on of [1, 0]) add('hud', on ? 'sound' : 'mute', [24, 24, 24, 26], h => { const P = root.POND; P.use('evening'); P.button(h.at(0, 0, 1, 0, { seed: 9 }), 0, 0, 19, on ? 'sound' : 'mute'); }); }
})(typeof self !== 'undefined' ? self : globalThis);
