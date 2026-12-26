/* Writes things/garden.data.json: everything of the garden that is not a picture.      node bake/garden-numbers.js
   The outlines of the sheets are taken from the very hand that cut the approved picture (same points, same scissors, same seeds); the outlines of the trees are traced round the finished drawings, so that they fit to a fifth of a unit.
   All outlines are flat lists x, y, x, y in tenths of a unit of the approved picture, 840 wide */
const path = require('path'), fs = require('fs'), P = path.join(__dirname, '..'), start = require(path.join(P, 'kit/host.js')), N = start.N;
(async () => {
  const R = await start(), { KIT, POND, PAPERKIT: K, GARDEN: G, TREES } = R, tenth = v => Math.round(v * 10), flat = q => q.flatMap(p => [tenth(p[0]), tenth(p[1])]);
  // fewer points, and none further off than eps
  const thin = (p, eps) => { if (p.length < 5) return p; const far = (a, b) => { let m = 0, at = -1; const [x0, y0] = p[a], [x1, y1] = p[b % p.length], l = Math.hypot(x1 - x0, y1 - y0) || 1e-9; for (let i = a + 1; i < b; i++) { const [x, y] = p[i], t = l < 1e-6 ? 0 : Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / l / l)), d = Math.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)); if (d > m) { m = d; at = i; } } return [m, at]; };
    const keep = new Set([0]), go = (a, b) => { const [m, i] = far(a, b); if (m > eps && i > 0) { keep.add(i); go(a, i); go(i, b); } }; let o = 0, best = 0; p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (d > best) { best = d; o = i; } }); keep.add(o); go(0, o); go(o, p.length); return [...keep].sort((a, b) => a - b).map(i => p[i]); };
  // a hand that writes down what it cuts, at the size of the approved picture
  const c = N.createCanvas(4, 4).getContext('2d'), rec = (h, list) => Object.assign(h, { piece(pts, col, o = {}) { const q = K.Hand.prototype.piece.call(this, pts, col, o); list.push({ poly: q.poly, col, o }); return q; }, slit(line, w, o = {}) { const W = w * this.k, f = o.w || (t => Math.pow(Math.sin(Math.PI * K.clamp(t)), 0.62)); list.push({ poly: K.band(line.map(p => this.T(p)), t => Math.max(0.12, W * f(t)), { ends: [0, 0] }), col: o.col, o: { lift: 0, edge: 0 } }); } });
  const hand = (seed, list) => rec(new K.Hand(c, KIT.light('evening'), { seed }), list), T = POND.use('evening');

  /* the four sheets behind her: the first piece is the night itself */
  const sky = []; POND.sky(hand(11, sky), { moon: [0, 0] });
  const rings = sky.slice(1).map((q, i) => ({ paint: i + 1, group: i < 2 ? 'far' : 'near', lift: 3, edge: +(0.6 + (i + 1) * 0.12).toFixed(2), shine: q.o.ek, line: flat(thin(q.poly, 0.12)) }));

  /* the hills: the approved line in the middle, and the same country going on to both sides, for a window can be three times as wide as it is high. (0, 0) is the middle of the pond, 404 */
  const hill = [[-420, 336], [-340, 345], [-250, 352], [-160, 347], [-80, 341]], // low here: the last of the sun has to be seen over them
     more = [[930, 306], [1010, 324], [1080, 341], [1150, 350], [1230, 344], [1310, 328], [1400, 322], [1490, 334], [1580, 346]];
  const line = [[-1500, 470, 1], [-1500, 340], [-1380, 328], [-1270, 340], [-1160, 350], [-1050, 336], [-930, 322], [-820, 330], [-720, 346], [-620, 352], [-520, 346], ...hill, [-20, 336], [60, 326], [128, 338], [190, 330], [250, 346], [310, 344], [364, 360], [420, 352], [470, 362], [520, 360], [560, 344], [606, 338], [650, 350], [700, 330], [756, 314], [806, 318], [860, 312], ...more, [1680, 340], [1790, 326], [1900, 334], [2020, 348], [2140, 338], [2340, 330], [2340, 470, 1]];
  const hills = []; hand(13, hills).piece(line, T.far, { soft: 0.42 });
  const at0 = q => q.map(p => [p[0] - 420, p[1] - 404]);
  const lit = [[[596, 330], [650, 346], [700, 342], [745, 328], [800, 331], [850, 326], [905, 331], [950, 318], [950, 270], [596, 270]], [[400, 340], [430, 356], [470, 372], [500, 366], [560, 356], [540, 330]], // the approved two; the right one goes on where the trees of the approved picture hid it
    [[1240, 330], [1290, 346], [1350, 340], [1410, 332], [1480, 341], [1540, 336], [1480, 300], [1290, 300]], [[-200, 330], [-150, 356], [-90, 354], [-30, 342], [-40, 320]], [[-930, 310], [-880, 334], [-800, 346], [-720, 352], [-660, 340], [-740, 300]]];
  const patches = lit.map(q => { const l = []; hand(23, l).flat(q, T.farlit, { soft: 0.42 }); return flat(at0(thin(l[0].poly, 0.25))); });

  /* the meadow: the same edge, longer. y: 0 is where trees and house stand. Its lower end is under the water */
  const bank = [], edge = [[-20, 402], [90, 396], [220, 401], [340, 398], [470, 403], [600, 399], [720, 402], [860, 396]], left = [[-1460, 399], [-1300, 403], [-1160, 397], [-1010, 401], [-880, 398], [-720, 402], [-590, 397], [-450, 400], [-310, 396], [-160, 401]], right = [[1000, 400], [1140, 397], [1290, 403], [1420, 398], [1560, 401], [1720, 397], [1880, 402], [2040, 398], [2300, 400]];
  hand(15, bank).piece([[-1460, 640, 1], ...left, ...edge, ...right, [2300, 640, 1]], T.bank, { turn: 6 });
  /* what grows on it. Four things, no two the same: outlines, all of one paint. at: where it stands in the approved picture; the numbers are seen from there */
  const grass = []; TREES.tufts(hand(15, grass), T); const names = [['sedge', 100, 150], ['blade', 440, 470], ['thistle', 520, 560], ['reedgrass', 790, 840]], tufts = names.map(([n, a, b]) => { const mine = grass.filter(q => { const x = K.box(q.poly); return x[0] > a && x[2] < b; }), y = n === 'blade' ? 405 : 402, x = { sedge: 128, blade: 457, thistle: 543, reedgrass: 814 }[n]; return { is: n, y: y - 404, lines: mine.map(q => flat(thin(q.poly, 0.08).map(p => [p[0] - x, p[1] - y]))) }; });

  /* round everything that stands on the far bank: what a finger can touch, what cuts the Moon off, what lightning shows, and where the stars end. The lit edge of the paper belongs to it, its shadow does not.
     A trace round the finished drawing, holes and all; fill it 'evenodd' */
  const trace = (id, eps, least) => { const b = KIT.box(id), S = 8, m = 3, w = Math.ceil((b[2] - b[0] + 2 * m) * S), H = Math.ceil((b[3] - b[1] + 2 * m) * S), X = b[0] - m, Y = b[1] - m, q = N.createCanvas(w, H), g = q.getContext('2d'), t = KIT.of(id); g.scale(S, S);
    for (const e of [0, 0.35, 0.7]) t.draw(KIT.hand(g, { mono: '#000000', seed: t.seed }).at(-X + 0.68 * e, -Y - 0.73 * e, 1, 0, { seed: t.seed }), { ...t.arg });
    const d = g.getImageData(0, 0, w, H).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < H && d[(y * w + x) * 4 + 3] > 127, seen = new Set(), out = [];
    // along the edges between a dot that is paper and one that is not, paper on the right hand
    const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], solid = (x, y, k) => [[on(x, y), on(x, y - 1)], [on(x - 1, y), on(x, y)], [on(x - 1, y - 1), on(x - 1, y)], [on(x, y - 1), on(x - 1, y - 1)]][k];
    for (let y = 0; y <= H; y++) for (let x = 0; x <= w; x++) { const [r, l] = solid(x, y, 0); if (!r || l || seen.has(x + ',' + y + ',0')) continue; let a = x, z = y, k = 0; const p = []; do { seen.add(a + ',' + z + ',' + k); p.push([a, z]); a += DIR[k][0]; z += DIR[k][1]; for (const u of [1, 0, 3]) { const n = (k + u) % 4, [i, o] = solid(a, z, n); if (i && !o) { k = n; break; } } } while (!(a === x && z === y && k === 0) && p.length < 1e6);
      const s = p.map((v, i) => { const u = p[(i + 1) % p.length]; return [(v[0] + u[0]) / 2 / S + X, (v[1] + u[1]) / 2 / S + Y]; }); if (Math.abs(K.area(s)) > least) out.push(thin(s, eps)); } return out.map(flat); };
  const outlines = {}; for (const [n] of G.TREES) outlines[n] = trace('garden.' + n, n === 'willow' ? 0.3 : 0.2, 1.2); outlines.house = trace('garden.house', 0.12, 1);

  /* ---------- the stars ---------- */
  // twelve uneven snips, four of each size: corners in hundredths, 100 = how large the star is. The corner scissors leave when they are in a hurry
  const stars = [[[-60, -70, 90, -30, 10, 80], [-80, -10, 20, -90, 80, 40], [-40, -80, 70, -60, 50, 50, -70, 60], [-90, 20, 30, -80, 60, 70]], [[-70, -60, 40, -90, 90, 10, 0, 80], [-90, -30, 60, -80, 80, 60, -30, 70], [-50, -90, 90, -20, 20, 90, -80, 20], [-80, 40, -10, -90, 90, -10, 30, 60]], [[-90, -20, -10, -90, 80, -50, 70, 50, -20, 90], [-60, -80, 50, -90, 90, 20, 10, 80, -80, 40], [-90, 10, -40, -80, 60, -80, 90, 30, 0, 80], [-70, -70, 70, -80, 90, 40, -10, 90, -90, 30]]];
  const D = require('./garden-words.js')({ rings, hills: { paint: 'far', lift: 0.9, edge: 0.7, shine: 0.16, line: flat(at0(thin(hills[0].poly, 0.15))), lit: patches }, bank: { paint: 'bank', lift: 1.2, edge: 0.9, shine: 0.24, line: flat(at0(thin(bank[0].poly, 0.12))) }, tufts, outlines, stars, G,
    shade: flat(thin(K.curve([[-100, 2], [-74, -5], [-44, -4], [-18, -11], [22, -9], [52, -12], [84, -5], [100, 1], [72, 7], [28, 6], [-10, 11], [-52, 7]], true, 3), 0.15)) }); // what a cloud lays on the water at noon: 100 = half its width
  const file = path.join(P, 'things/garden.data.json'); fs.writeFileSync(file, JSON.stringify(D)); const kb = o => (JSON.stringify(o).length / 1024).toFixed(1);
  console.log(file, kb(D) + ' KB: ' + Object.keys(D).map(k => k + ' ' + kb(D[k])).join(', ') + '; outlines ' + Object.entries(outlines).map(([k, v]) => k + ' ' + v.length + '/' + v.reduce((a, q) => a + q.length / 2, 0)).join(', '));
})().catch(e => { console.log(e.stack); process.exit(1); });
