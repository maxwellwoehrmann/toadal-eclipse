/* WHAT HAPPENS IN THE SKY: midges in the evening, and nine flies in pullovers.
   Paper has no smoke. A column of midges is three torn sheets of thin paper, one behind the other, the colours of the strip of evening over the hills: plum at the foot, clay in the
   middle, straw where the sun still is. On them lie the ones that are too far away to be anything else, as snips. In front of them the midges fly by themselves.
     midge.one              frame = tone * 10 + turn * 2 + wings (tone 0 in the dusk, 1 in the light, 2 as it catches the sun; turn 0..4; wings 0 up, 1 out). 20 units
     midges.wide / .tall    frame 0..2: the three sheets of a column, from the back to the front, 100 units wide at the top; (0, 0) the middle of its foot. Two shapes: 250 and 560 high
     midges.steeple.wide / .tall   the one that comes to a point (Salisbury, 1736)
     midges.mirror          a pale sliver on the water, 100 wide
     fly.midges.arms        a mouthful: twelve in a heap, three pictures. 100 units
     fly.ace.right .left .caught   the display team, and .far: frame = look * 3 + beat (look 1: across, at the wing man) */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, FK = root.FLYKIT, O = root.ODDA, { ell, band, D } = K, { up } = FK, rng = K.rng || (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const PLUM = '#5f5568', PLUMLIT = '#7d6a74', CLAY = '#a8785f', STRAW = '#d9b27c', SUN = '#f0d9a0', CREAM = '#f8efd6', INK = '#232a38', GOLD = C.gold;
/* ---------- one of them ---------- */
const BODY = ['#30323f', '#4e3a35', '#6a4a34'], WING = [['#8b7d8b', '#a294a0'], ['#dcc39a', '#f0e2c0'], ['#fbf3da', '#fffdf2']];
const midge = (h, f) => { const tone = Math.floor(f / 10), out = f % 2, q = h.at(0, 0, 1, ((Math.floor(f / 2) % 5) - 2) * 24), W = WING[tone];
  const slip = (s, col) => q.flat(out ? [[0, -2.6], [s * 4, -6.4], [s * 9.6, -6], [s * 9, -2.8], [s * 4.4, -0.8]] : [[0, -2.8], [s * 1, -7.6], [s * 4.4, -10.8], [s * 6.4, -8.6], [s * 4, -4.2]], col, { cut: 0, tk: 0, v: 0 });
  slip(-1, W[0]); q.flat(band([[0, -4.4], [0.9, -0.6], [0.6, 3], [-1.2, 6.8]], [2.6, 3, 2.2, 0.9], { ends: [1, 0] }), BODY[tone], { raw: 1, cut: 0, tk: 0, v: 0 }); slip(1, W[1]); };
KIT.thing('midge.one', { seed: 2, box: [-10, -10, 10, 10], frames: Array.from({ length: 30 }, (_, f) => ({ f })) }, (h, o) => midge(h, o.f || 0));
/* ---------- a column ---------- */
// Half its width at height u (0 the foot, 1 the top) for each of the three, in units, and how far it strays from the middle: smoke bends upwards, so every bend is a little wider than the one below
const pulse = (u, p, k = 9) => 1 + 0.2 * Math.sin(k * u + p), SHAPE = [{ w: u => (4.5 + 15 * Math.pow(u, 0.8)) * pulse(u, 0.4), lean: u => u * 15 * Math.sin(5.2 * u + 0.6), seed: 11, a: 0.24, top: 1 }, { w: u => (4 + 11 * Math.pow(u, 0.74)) * pulse(u, 2.6), lean: u => u * 14 * Math.sin(6.4 * u + 3.4), seed: 23, a: 0.28, top: 0.92 }, { w: u => (3 + 7.5 * Math.pow(u, 0.8)) * pulse(u, 4.6, 11), lean: u => u * 11 * Math.sin(7.4 * u + 1.9), seed: 37, a: 0.36, top: 0.8 }],
  SPIRE = { w: u => (u < 0.46 ? 15 - 5 * u : u < 0.5 ? 14.6 : 12.6 * (1 - u) * 1.9 + 0.5), lean: () => 0, seed: 51, a: 0.72, top: 1, spire: 1 };
const column = (h, s, H, first) => { const r = rng(s.seed), n = Math.round(H / 14), L = [], R = [], j = () => (r() - 0.5) * (s.spire ? 1.4 : 2.6);
  for (let i = 0; i <= n; i++) { const u = (i / n) * s.top, end = Math.max(0, i / n - 0.56) / 0.44, w = s.w(u) * (s.spire ? 1 : 1 - 0.96 * Math.pow(end, 1.6)); L.push([s.lean(u) - w + j(), -u * H]); R.push([s.lean(u) + w + j(), -u * H]); }
  const pts = [...L, ...R.reverse()], P = h.path(h.outline(pts, { torn: 1.2, seed: s.seed }));
  h.flat(pts, PLUM, { a: s.a, torn: 1.2, seed: s.seed, tex: 'roll', tk: 0.9 });
  // what the sun still reaches: each torn on the slant, now this way and now the other, along the bend of the smoke
  const tear = (u, dir, col, a) => { const y = x => -u * H + dir * x * 0.95 + (r() - 0.5) * 9, X = [-80, -50, -30, -16, -4, 8, 20, 34, 52, 80]; h.flat([...X.map(x => [x, y(x)]), [80, -H * 1.6], [-80, -H * 1.6]], col, { a, torn: 1.4, tex: 'roll', tk: 0.9 }); };
  h.on(P, () => { const d = first === 1 ? -1 : 1, e = 0.05 * first; tear(0.2 + e, d, PLUMLIT, s.a * 0.9); tear(0.4 + e, -d, CLAY, s.a * 0.8); tear(0.62 + e, d, STRAW, s.a * 0.7); tear(0.84 + e * 0.6, -d, SUN, s.a * 0.6); });
  // the crowd. Most of them are in the middle, and the higher they are the more of the sun they have
  const many = Math.round((s.spire ? 560 : 620) * Math.pow(H / 250, 0.8)); for (let i = 0; i < many; i++) { const u = (0.02 + 0.97 * Math.pow(r(), 0.85)) * s.top, e = r() + r() + r() - 1.5, w = s.w(u), x = s.lean(u) * 0.8 + e * w * (s.spire ? 0.72 : 1.45), y = -u * H, z = (0.7 + 0.8 * Math.pow(r(), 2)) * (0.8 + first * 0.14), a = r() * Math.PI, lit = u + e * 0.16 + (r() - 0.5) * 0.25, col = lit < 0.2 ? INK : lit < 0.38 ? (r() < 0.55 ? INK : CLAY) : lit < 0.58 ? (r() < 0.35 ? INK : STRAW) : lit < 0.78 ? (r() < 0.2 ? '#4a3a3c' : SUN) : r() < 0.1 ? GOLD : r() < 0.2 ? '#5c4038' : CREAM, c = Math.cos(a) * z, q = Math.sin(a) * z;
    h.flat([[x - c * 1.4, y - q * 1.4, 1], [x + q * 0.5, y - c * 0.5, 1], [x + c * 1.4, y + q * 1.4, 1], [x - q * 0.42, y + c * 0.42, 1]], col, { cut: 0, tk: 0, v: 0, a: 0.95 }); } };
for (const [n, H] of [['wide', 250], ['tall', 560]]) { KIT.thing('midges.' + n, { seed: 3, box: [-54, -H - 6, 54, 3], frames: [0, 1, 2].map(f => ({ f })) }, (h, o) => column(h, SHAPE[o.f || 0], H, o.f || 0)); KIT.thing('midges.steeple.' + n, { seed: 3, box: [-20, -H - 3, 20, 3] }, h => column(h, SPIRE, H, 1)); }
KIT.thing('midges.mirror', { seed: 4 }, h => { h.flat([[-50, 0.4, 1], [-22, -2.4], [6, -3], [30, -1.8], [50, 0, 1], [26, 2.4], [-4, 3.2], [-28, 2]], '#c9a98a', { a: 0.75, v: 0, tk: 0.4 }); h.flat([[-26, 7, 1], [-6, 5.4], [14, 5.6], [34, 7.4, 1], [10, 9], [-10, 8.8]], '#8f7a80', { a: 0.6, v: 0, tk: 0.4 }); });
/* ---------- a mouthful ---------- */
const HEAP = [[-28, 14, -40], [-10, 22, 20], [12, 20, -15], [30, 12, 35], [-34, -4, 60], [-14, 4, -25], [6, 2, 10], [26, -6, -50], [-22, -20, 15], [0, -18, -10], [18, -24, 30], [-4, -34, 5]];
KIT.thing('fly.midges.arms', { seed: 6, frames: [0, 1, 2].map(f => ({ f })) }, (h, o) => HEAP.forEach(([x, y, a], i) => { const f = o.f || 0, k = i + f; midge(h.at(x + ((k * 7) % 3) - 1, y + ((k * 5) % 3) - 1, 1.75 + 0.3 * (i % 3), a + ((k * 13) % 3) * 9), (i % 4 ? 20 : 10) + ((i * 3) % 5) * 2 + (k % 2)); }));

/* ---------- the display team ----------
   Red pullover, cream belt, a leather cap, goggles, and a scarf, because you cannot have a display team without scarves. They fly in step, so nobody of them does anything of their
   own, except that now and then one looks across to see whether the others are doing it too */
const RED = '#b23a2c', REDLIT = '#d25a44', REDDARK = '#7c251d', BELT = '#f1e6c8', LEATHER = '#5a3f30', LEATHERLIT = '#80604a', GLASS = '#bcd6d8', SCARF = '#f6edd5', SCARFDARK = '#d9caa6', K1 = '#1b2831';
const scarf = (h, x, y, b, d, k = 1) => { const w = [0, 4, -4][b], tail = (dx, dy) => [[x, y], [x - d * 22, y - 7 + dy * 0.4], [x - d * 44, y - 1 + dy * 0.7 - w * 0.7], [x - d * (62 + dx), y - 5 + dy + w]]; h.piece(band(tail(-8, 9), [6 * k, 7 * k, 8.6 * k, 9.4 * k], { ends: [0, 0] }), SCARFDARK, { raw: 1, v: 0.05, lift: up(h, 1), edge: 0.5 }); h.piece(band(tail(4, 0), [6.4 * k, 8 * k, 10 * k, 11 * k], { ends: [0, 0] }), SCARF, { raw: 1, v: 0.1, lift: up(h, 1.4), edge: 0.5 }); };
// a side of him: d 1 to the right, -1 to the left. The two are cut each on its own, so they are not the same fly turned over
const side = d => (h, o) => { const b = h.beat || 0, far = o.small, m = p => p.map(([x, y, z]) => [x * d, y, z]), look = o.look, w = far ? 1.3 : 1, L = d < 0;
  FK.wing(h, {}, 1 * d, -9, d > 0 ? -106 : -70, 40, far ? 25 : 22, 0, { lean: 0.3 * d });
  O.leg(h, far ? [m([[-10, 9], [-20, 18], [-30, 17]]), m([[4, 10], [0, 22], [-10, 25]])] : [m([[-14, 8], [-24, 15], [-36, 13], [-41, 15]]), m([[-4, 10], [-11, 20], [-23, 21], [-28, 24]]), m([[8, 9], [6, 20], [-5, 24], [-9, 27]])], far ? 7 : 5);
  scarf(h, 12 * d, -8, b, d, w);
  const P = h.piece(m(L ? [[-46, 5], [-36, -7], [-18, -12], [4, -13], [17, -9], [19, 2], [10, 11], [-10, 14], [-32, 12]] : [[-45, 3], [-34, -9], [-14, -13], [8, -13], [18, -8], [19, 3], [9, 12], [-12, 14], [-34, 11]]), RED, { v: 0.12, lift: up(h, 1.4), edge: 0.7 }); h.on(P, () => { h.flat(m([[-60, -30], [30, -30], [30, -7], [8, -9], [-14, -9], [-36, -4], [-60, 3]]), REDLIT, { v: -0.05, tk: 0.5 }); h.flat(m([[-60, 30], [30, 30], [30, 5], [8, 8], [-14, 9], [-36, 8], [-60, 6]]), REDDARK, { v: 0.1, tk: 0.5 }); h.flat(m(far ? [[-19, -30, 1], [-10, -30, 1], [-9, 30, 1], [-19, 30, 1]] : [[-18, -30, 1], [-12, -30, 1], [-11, 30, 1], [-17.6, 30, 1]]), BELT, { v: 0.1, tk: 0.3 }); h.flat(m([[-60, -30], [-39, -30], [-38, 30], [-60, 30]]), K1, { v: 0.05, tk: 0.3 }); });
  h.piece(band(m([[13, -13], [17, -2], [13, 8]]), far ? 9 : 7.4, { ends: [1, 1] }), SCARF, { raw: 1, v: 0.2, lift: up(h, 1), edge: 0.5 });
  // his head: the family's eye behind a pane, and a cap down to his neck
  const x = 28 * d, y = -4, r = far ? 13.4 : 12; if (!far) h.at(40 * d, 4, 0.72, -36 * d).piece([[-3, -7, 1], [3, -7, 1], [2.6, -2], [5, 1], [0, 3], [-5, 1], [-2.4, -2]], K1, { v: 0.1, lift: up(h, 1), edge: 0.5, tk: 0.2 });
  h.piece(m([[13, 7], [10, -6], [14, -17], [25, -21], [36, -17], [40, -9], [30, 0], [22, 12]]), LEATHER, { v: 0.1, lift: up(h, 1.4), edge: 0.6, tex: 'chalk' }); if (!far) h.piece(m([[16, 4, 1], [21, 4, 1], [22, 14], [18, 15]]), LEATHERLIT, { v: 0.1, lift: up(h, 0.8), edge: 0.4 });
  h.piece(ell(x, y, r + 2.6, r + 2.2, 0, 18), C.lily, { v: 0.1, lift: up(h, 1.2), edge: 0.5 }); h.piece(band(m([[27, -18], [19, -17], [12, -9]]), 3, { ends: [1, 1] }), K1, { v: 0.1, lift: 0, edge: 0.3, tk: 0.1 });
  const E = h.piece(ell(x, y, r, r * 0.98, 0, 18), O.RED, { v: 0.1, lift: 0, edge: 0.4, cut: 0.4, tk: 0.3 }); h.on(E, () => { h.flat([[x - 20, y + 5], [x, y + 8], [x + 20, y + 5], [x + 20, y + 30], [x - 20, y + 30]], O.RUST, { tk: 0.2 }); if (look) { h.flat(ell(x - 3 * d, y - 3, r * 0.56, r * 0.56, 0, 14), C.lily, { v: 0.1, cut: 0.3 }); h.flat(ell(x - 5.4 * d, y - 4.6, r * 0.26, r * 0.26, 0, 10), K1, { v: 0, cut: 0.2 }); } else h.flat([[x - 20, y - 30], [x + 20, y - 30], [x + 20, y - 0.6 * d - 1, 1], [x - 20, y + 0.6 * d - 1, 1]], K1, { v: 0.02, tk: 0.2 }); h.flat([[x + 5, y - 30, 1], [x + 9, y - 30, 1], [x + 1, y + 30, 1], [x - 4, y + 30, 1]], GLASS, { a: 0.4, v: 0, tk: 0, cut: 0 }); });
  FK.wing(h, {}, -1 * d, -9, d > 0 ? -140 : -36, 44, far ? 27 : 23, 0.5, { lean: 0.45 * d }); };
const caught = (h, o) => { const far = o.small; O.wings(h, { at: [[-12, 1], [13, -1]], l: 43, w: far ? 29 : 27, turn: [-174, -12], still: 1 }); O.leg(h, far ? [[[-8, 26], [-22, 28], [-29, 40]], [[8, 26], [21, 27], [29, 38]]] : [[[-9, 22], [-21, 23], [-27, 34], [-33, 34]], [[9, 22], [21, 22], [28, 32], [33, 31]]], far ? 7 : 5.2);
  const P = h.piece([[-14, -6], [-17, 10], [-12, 27], [0, 36], [12, 27], [17, 9], [14, -7]], RED, { v: 0.12, lift: up(h, 1.4), edge: 0.7 }); h.on(P, () => { h.flat([[4, -40, 1], [8, 0, 1], [3, 50, 1], [40, 50], [40, -40]], REDLIT, { v: -0.05, tk: 0.5 }); h.flat([[-30, 14, 1], [30, 13, 1], [30, 19, 1], [-30, 20, 1]], BELT, { v: 0.1, tk: 0.3 }); h.flat([[-30, 29], [30, 28], [30, 50], [-30, 50]], K1, { v: 0.05, tk: 0.3 }); });
  h.piece(band([[8, 0], [20, 6], [30, 2], [42, 8]], [7, 8, 9, 10], { ends: [0, 0] }), SCARF, { raw: 1, v: 0.1, lift: up(h, 1.2), edge: 0.5 }); h.piece(band([[-14, -2], [0, 4], [14, -3]], 8, { ends: [1, 1] }), SCARF, { raw: 1, v: 0.2, lift: up(h, 1), edge: 0.5 });
  O.leg(h, far ? [[[-14, 6], [-32, 4], [-40, -16]], [[14, 5], [33, 2], [42, -19]]] : [[[-14, 4], [-30, 3], [-37, -11], [-43, -14]], [[14, 3], [31, 1], [39, -15], [44, -19]]], far ? 7 : 5.4);
  h.piece([[-27, -14], [-25, -32], [-12, -43], [4, -45], [20, -40], [28, -28], [28, -14], [0, -6]], LEATHER, { v: 0.1, lift: up(h, 1.4), edge: 0.6, tex: 'chalk' });
  // the goggles have gone up, and are no help at all
  h.at(3, -39, 1, 9).piece(band([[-25, 6], [0, 0], [25, 6]], 4, { ends: [1, 1] }), K1, { v: 0.1, lift: up(h, 0.8), edge: 0.3 }); for (const [x, y] of [[-8, -43], [14, -40]]) { h.piece(ell(x, y, 9.4, 7, 9, 16), C.lily, { v: 0.1, lift: up(h, 1.2), edge: 0.5 }); h.flat(ell(x, y, 6.6, 4.6, 9, 14), GLASS, { v: 0, cut: 0.3, tk: 0.2 }); }
  O.fright(h, -12.6, -18, far ? 14 : 13, 0.56, [0.2, 0], 0); O.fright(h, 13.6, -19.6, far ? 15.2 : 14, 0.62, [0.2, 0], 0); O.oh(h, 0.6, 1, far ? 0.9 : 0.8); };
const LOOK = [0, 1].map(look => FK.BEATS.map(b => ({ ...b, look }))).flat();
for (const [sub, small] of [['', 0], ['.far', 1]]) { for (const [p, fn] of [['right', side(1)], ['left', side(-1)]]) KIT.thing(`fly.ace${sub}.${p}`, { seed: 8, frames: LOOK, points: { smoke: [p === 'right' ? -40 : 40, 6] } }, (h, o) => O.lay(h, k => fn(k, { ...o, small }), o)); KIT.thing(`fly.ace${sub}.caught`, { seed: 8 }, (h, o) => O.lay(h, k => caught(k, { ...o, small }), { sits: 1, ...o })); }
})(typeof self !== 'undefined' ? self : globalThis);
