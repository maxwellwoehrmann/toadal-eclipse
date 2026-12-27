/* VIEWS-HAND: what is behind a landmark in the round glass, the ones cut by hand (the others are in marks-views.js).
     view.<id>          one still picture, 200 units across, (0, 0) in the middle. Only the round middle of it is ever seen; the ring lies over its edge
   The thing itself stands in the middle, 140 across, so everything there is to tell is near the edge. Where the tongue comes from and where the Earth is (js/views.js: from, via) is not moved.
   There is one Earth. She is cut once, at six sizes. */
(function (root) {
'use strict';
const KIT = root.KIT, { ell, ring, band } = root.PAPERKIT, D = Math.PI / 180;
const rnd = seed => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const BOX = [-104, -104, 104, 104], view = (id, seed, f) => KIT.thing('view.' + id, { box: BOX, seed }, f), all = [[-112, -112, 1], [112, -112, 1], [112, 112, 1], [-112, 112, 1]];
const NAVY = '#122230', DEEP = '#182f42', DUSK = '#21455c', CREAM = '#f1e8cf', STRAW = '#e8cd85', ICE = '#b4cfd6';
// A sheet over everything on one side of a line. from, to: the line; what is to the right of it, going from one to the other, is covered
const torn = (h, col, x0, y0, x1, y1, seed, o = {}) => { const n = 12, r = rnd(seed), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, p = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = (r() - 0.5) * (o.w || 7) + 4 * Math.sin(seed + t * 7); p.push([x0 + dx * t + nx * a, y0 + dy * t + ny * a]); } p.push([x1 + nx * 260, y1 + ny * 260, 1], [x0 + nx * 260, y0 + ny * 260, 1]); return h.piece(p, col, { lift: 1.4, tex: 'roll', v: 0, ...o }); };
const disc = (x, y, r, k = 0.5, n = 0) => { const m = n || Math.max(14, Math.min(90, Math.round(r * 0.9))), q = rnd(Math.round(r * 7 + x)); return Array.from({ length: m }, (_, i) => { const a = i / m * 2 * Math.PI, d = r + (q() - 0.5) * k; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }); };
// Snips, in three sizes and three papers. not: where there are none
const snip = (h, x, y, r, col, q) => h.flat([[-0.9, -0.5], [0.1, -1.05], [1, -0.35], [0.7, 0.75], [-0.4, 0.95]].slice(0, q() > 0.45 ? 5 : 4).map(([a, b]) => { const t = q() * 0.5 - 0.25; return [x + (a * Math.cos(t) - b * Math.sin(t)) * r * (0.8 + 0.4 * q()), y + (a * Math.sin(t) + b * Math.cos(t)) * r * (0.8 + 0.4 * q()), 1]; }), col, { tex: 'chalk' });
const stars = (h, n, seed, not = () => false) => { const q = rnd(seed); for (let i = 0, k = 0; i < n && k < 900; k++) { const a = q() * 6.283, d = Math.sqrt(q()) * 97, x = Math.cos(a) * d, y = Math.sin(a) * d; if (not(x, y)) continue; i++; const z = i % 9 === 0 ? 2.1 : i % 3 === 0 ? 1.35 : 0.85; snip(h, x, y, z, i % 7 === 3 ? STRAW : i % 5 === 1 ? ICE : CREAM, q); } };
// The Earth. r: how large; air: how thick the air is; night: whether there is any on this side. land and cloud are shares of r.
const LAND = [[[-0.9, -0.5], [-0.62, -0.86], [-0.2, -0.95], [-0.12, -0.7], [-0.34, -0.5], [-0.4, -0.2], [-0.66, -0.12]], [[0.02, -0.86], [0.34, -0.88], [0.62, -0.6], [0.5, -0.36], [0.2, -0.3], [0.06, -0.52]], [[-0.5, 0], [-0.1, -0.12], [0.06, 0.16], [-0.12, 0.44], [-0.26, 0.76], [-0.44, 0.5]], [[0.52, 0.06], [0.9, -0.04], [0.98, 0.3], [0.62, 0.42]]];
const CLOUD = [[[-0.86, -0.3], [-0.5, -0.4], [-0.1, -0.36]], [[0.1, -0.02], [0.4, -0.12], [0.7, -0.1]], [[-0.44, 0.56], [-0.2, 0.52], [0.12, 0.6]]];
function earth(h, x, y, r, o = {}) {
  const air = o.air === undefined ? r * 0.05 + 1.6 : o.air, at = p => [x + p[0] * r, y + p[1] * r];
  if (air) [['#2f6076', 1], ['#5b97a5', 0.62], ['#a9d3cd', 0.28]].forEach(([col, k]) => h.piece(disc(x, y, r + air * k, 0.5), col, { lift: 0.5, tex: 'roll', v: 0, edge: 0.4 }));
  const sea = h.piece(disc(x, y, r, 0.3), '#3f86a3', { lift: 0.6, v: 0.05, tex: 'roll' });
  h.on(sea, () => {
    if (r > 14) h.piece((o.shoal || [[-1, 0.2], [-0.5, 0.06], [0, 0.24], [0.5, 0.1], [1, 0.26], [1, 1.1], [-1, 1.1]]).map(at), '#5ea0ac', { lift: 0.5, v: 0, tex: 'roll' });
    (o.land || LAND).forEach((L, i) => h.piece(L.map(at), i % 2 ? '#7fa04f' : '#6d9450', { lift: Math.min(1, r * 0.02 + 0.3), v: 0.1, tex: 'sponge' }));
    if (r > 14) (o.cloud || CLOUD).forEach((L, i) => h.piece(band(L.map(at), L.map((_, j) => (j === 1 ? 1 : 0.5) * (o.white || r * 0.085)), { ends: [1, 1] }), CREAM, { lift: 0.8, tex: 'chalk' }));
    if (o.pond) h.flat(ell(o.pond[0], o.pond[1], o.pond[2] || 1.6, (o.pond[2] || 1.6) * 0.6, 0, 10), '#a9d3cd', {});
    if (o.night) h.flat(o.night.map(at), '#0c1a28', { a: 0.62, tex: 'roll' });
  });
  return sea;
}
const NIGHT = [[-0.1, 1.2], [0.06, 0.8], [0.02, 0.45], [0.24, 0.1], [0.3, -0.2], [0.6, -0.5], [0.76, -0.9], [1.4, -0.9], [1.4, 1.3]];
// Night, two sheets of it
const space = (h, seed, tilt = 14, col = [NAVY, DEEP]) => { h.piece(all, col[0], { tex: 'roll', v: 0, lift: 0 }); torn(h, col[1], -112, 26 + tilt, 112, 26 - tilt, seed, { w: 9 }); };

/* ---------- where the sky goes black: the rim of the Earth, once from a parachute and twice from a rocket ---------- */
const high = (h, seed, Y, R, far, n) => { h.piece(all, NAVY, { tex: 'roll', v: 0, lift: 0 }); far.forEach(([d, col]) => h.piece(disc(0, Y, R + d, 1.6, 150), col, { tex: 'roll', v: 0, lift: 1.2 })); stars(h, n, seed, (x, y) => Math.hypot(x, y - Y) < R + far[1][0] - 5);
  const a = (deg, k) => [Math.sin(deg * D) * k, -Math.cos(deg * D) * k];
  earth(h, 0, Y, R, { air: far.length > 2 ? 11 : 9, white: 4.4, land: [[a(-17, 0.985), a(-9, 0.995), a(-5, 0.97), a(-8, 0.93), a(-15, 0.94)], [a(5, 0.965), a(9, 0.985), a(17, 0.98), a(18, 0.94), a(10, 0.9), a(6, 0.92)]], cloud: [[a(-6, 0.955), a(-2, 0.965), a(2, 0.96)], [a(1, 0.93), a(5, 0.945), a(8, 0.94)], [a(-20, 0.955), a(-16, 0.965), a(-12, 0.96)]], shoal: [a(-30, 0.9), a(-12, 0.93), a(0, 0.915), a(12, 0.935), a(30, 0.9), a(0, 0.5)] }); };
view('jump', 21, h => high(h, 5, 355, 293, [[84, DEEP], [52, DUSK], [27, '#2f6880']], 24));
for (const id of ['space80', 'space']) view(id, 22, h => high(h, 11, 286, 218, [[66, DEEP], [30, DUSK]], 40)); // it looks about the same
view('station', 23, h => { space(h, 3, -16); stars(h, 44, 17, (x, y) => Math.hypot(x + 10, y - 200) < 164); const a = (deg, k) => [Math.sin(deg * D) * k, -Math.cos(deg * D) * k];
  earth(h, -10, 200, 150, { air: 9, white: 5, land: [[a(-30, 0.96), a(-18, 0.985), a(-8, 0.96), a(-10, 0.86), a(-22, 0.82), a(-31, 0.88)], [a(6, 0.93), a(14, 0.97), a(24, 0.96), a(27, 0.86), a(16, 0.8), a(8, 0.85)]], cloud: [[a(-13, 0.93), a(-6, 0.95), a(2, 0.92)], [a(2, 0.84), a(8, 0.88), a(16, 0.86)], [a(-34, 0.86), a(-28, 0.88), a(-22, 0.9)]], shoal: [a(-60, 0.86), a(-20, 0.84), a(0, 0.88), a(20, 0.8), a(60, 0.8), a(0, 0.3)], night: [a(4, 1.1), a(9, 0.98), a(5, 0.9), a(12, 0.8), a(10, 0.6), a(80, 0.6), a(60, 1.2)] }); });
view('moonwide', 24, h => { space(h, 5, 18); stars(h, 46, 23, (x, y) => Math.hypot(x + 52, y - 132) < 92); earth(h, -52, 132, 84, { air: 6.5, white: 5.6, land: [[[-0.62, -0.62], [-0.4, -0.86], [0, -0.94], [0.04, -0.72], [-0.2, -0.5], [-0.5, -0.4]], [[0.24, -0.62], [0.52, -0.78], [0.72, -0.5], [0.6, -0.2], [0.3, -0.3]]], cloud: [[[-0.08, -0.8], [0.16, -0.86], [0.4, -0.8]], [[-0.1, -0.52], [0.14, -0.6], [0.36, -0.56]]] }); });
view('earth', 25, h => { space(h, 7, -14); stars(h, 48, 31, (x, y) => Math.hypot(x + 62, y - 84) < 53); earth(h, -62, 84, 46, { air: 4.6, night: NIGHT, pond: [-74, 58, 1.5] }); });
view('geo', 26, h => { space(h, 9, 12); stars(h, 48, 37, (x, y) => Math.hypot(x + 60, y - 64) < 32);
  const e = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 2 * Math.PI, c = Math.cos(a) * 98, s = Math.sin(a) * 50, k = -0.5; return [-60 + c * Math.cos(k) - s * Math.sin(k), 64 + c * Math.sin(k) + s * Math.cos(k)]; });
  for (let i = 0; i < 64; i += 2) { const a = e[i], b = e[(i + 1) % 64]; if (Math.max(Math.abs(a[0]), Math.abs(a[1])) < 108) h.piece(band([a, b], [1.5, 1.1], { ends: [0, 0] }), '#cdbf93', { lift: 0.6, tex: 'chalk', cut: 0.1 }); }
  earth(h, -60, 64, 24, { air: 3, night: NIGHT, white: 2.6 }); });
// Day on this side, night on that one. You have been through both.
view('round', 27, h => { h.piece(all, '#8dc0c9', { tex: 'roll', v: 0, lift: 0 }); torn(h, '#a9d0cf', -112, -30, 112, -44, 4); torn(h, '#c6dfd3', -112, 26, 112, 14, 8);
  h.piece(disc(-66, -34, 15, 1), '#f3e3ae', { lift: 1.6, tex: 'chalk' }); h.piece([[-92, 46], [-86, 36], [-74, 35], [-66, 26], [-52, 28], [-46, 36], [-36, 38], [-32, 46, 1]], CREAM, { lift: 1.6, tex: 'chalk' });
  const side = (d, k) => [[14 + d, -114], [27 + d + k, -72], [36 + d, -30], [30 + d - k, 12], [20 + d, 48], [15 + d + k, 84], [18 + d, 114], [140, 114, 1], [140, -114, 1]];
  h.piece(side(0, 2), '#5b8ea3', { lift: 1.6, tex: 'roll', v: 0 }); h.piece(side(13, -2), '#2b5670', { lift: 1.6, tex: 'roll', v: 0 }); h.piece(side(27, 3), DEEP, { lift: 1.8, tex: 'roll', v: 0 }); const q = rnd(5); for (const [x, y, r] of [[74, -46, 4.2], [64, 62, 2.8], [88, 14, 2.4], [68, -72, 1.8]]) snip(h, x, y, r, CREAM, q); });
// The one place on the way with nothing in it.
view('half', 28, h => { h.piece(all, NAVY, { tex: 'roll', v: 0, lift: 0 }); stars(h, 20, 43); earth(h, -74, 50, 8.4, { air: 1.8, land: [LAND[0], LAND[2]] }); h.piece(disc(80, -36, 4.6, 0.3), '#e9deba', { lift: 0.6, tex: 'chalk' }); h.flat(ell(78.8, -35, 1.4, 1.2, 0, 8), '#c5b88e', {}); });

/* ---------- after the Moon ---------- */
view('sun', 29, h => { h.piece(all, '#5b241f', { tex: 'roll', v: 0, lift: 0 }); [[118, '#7d2f23'], [103, '#a5432a'], [89, '#c66531'], [76, '#dc9040']].forEach(([r, col], i) => h.piece(disc(7 - i, i * 0.6, r, 4.5, 40), col, { lift: 1.6, tex: 'roll', v: 0 }));
  h.piece(disc(-74, -30, 4.2, 0.6), '#401a1a', { lift: 0.8 }); h.piece(disc(70, -56, 6.6, 0.8), '#401a1a', { lift: 1 }); h.flat(ell(68.6, -54.4, 2, 1.6, 0, 8), '#5b241f', {}); earth(h, -78, 46, 5, { air: 0, land: [LAND[0]] }); });
view('pluto', 30, h => { space(h, 11, -20); stars(h, 46, 53, (x, y) => Math.hypot(x - 78, y - 50) < 14 || Math.hypot(x + 66, y + 40) < 11); snip(h, -66, -40, 5.6, '#f3e3ae', rnd(8)); const m = h.piece(disc(78, 50, 11, 0.8), '#9a9796', { lift: 1.2, tex: 'sponge' }); h.on(m, () => { h.flat(disc(83, 56, 11, 0.6), '#5f6570', { a: 0.6 }); h.flat(ell(74, 46, 2, 1.6, 0, 9), '#7f7f82', {}); }); });
// It has been on its way for a year.
view('ly', 31, h => { h.piece(all, NAVY, { tex: 'roll', v: 0, lift: 0 }); torn(h, DEEP, -112, 96, 112, -78, 6, { w: 10 }); stars(h, 26, 59); const q = rnd(4);
  for (let i = 0; i < 16; i++) { const a = -92 + (i % 4) * 50 + q() * 26, b = -84 + Math.floor(i / 4) * 48 + q() * 26, l = 9 + q() * 21; h.piece(band([[a, b], [a + l * 0.5, b - l * 0.48], [a + l, b - l]], [0.8, 2.2 + q(), 0.7], { ends: [1, 1] }), i % 4 === 1 ? STRAW : i % 3 ? '#cfdcd9' : ICE, { lift: 0.9, tex: 'chalk' }); } });
view('proxima', 32, h => { h.piece(all, '#241822', { tex: 'roll', v: 0, lift: 0 }); torn(h, '#3c1e27', -112, -20, 112, 10, 9, { w: 10 }); torn(h, '#54272a', -112, 34, 112, 62, 5, { w: 10 }); stars(h, 34, 61, (x, y) => Math.hypot(x - 68, y + 46) < 30);
  h.piece(disc(62, -52, 19, 1.8), '#5b2c2c', { lift: 1, tex: 'roll' }); h.piece(disc(62, -52, 11, 1), '#f3e3ae', { lift: 1.4, tex: 'chalk' }); h.piece(disc(82, -32, 11, 1.4), '#74382d', { lift: 1, tex: 'roll' }); h.piece(disc(82, -32, 6.2, 0.7), '#e0a35c', { lift: 1.2, tex: 'chalk' }); });
// A long torn haze, thick in the middle. a: how steep; two papers, one on the other
const haze = (h, x, y, l, w, a, cols, seed) => cols.forEach((col, k) => { const q = rnd(seed + k), n = 11, up = [], down = [], z = 1 - k * 0.34; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, d = Math.sqrt(Math.max(0, 1 - t * t)) * w * z, bow = 5 * Math.sin(t * 2.4 + seed); up.push([t * l * z, bow - d * (0.75 + 0.5 * q())]); down.unshift([t * l * z, bow + d * (0.75 + 0.5 * q())]); } h.piece([...up, ...down].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]), col, { lift: 1.1, tex: 'roll', v: 0 }); });
view('galaxy', 33, h => { h.piece(all, '#1c1d33', { tex: 'roll', v: 0, lift: 0 }); torn(h, '#262442', -112, 60, 112, -40, 4, { w: 11 }); haze(h, -34, 42, 96, 21, -0.7, ['#3b3359', '#51456f', '#6b5b86'], 3); haze(h, 48, -46, 76, 17, -0.7, ['#3b3359', '#51456f'], 8); stars(h, 90, 67); });
view('andromeda', 34, h => { h.piece(all, '#1b2436', { tex: 'roll', v: 0, lift: 0 }); torn(h, '#2b2b42', -112, -50, 112, 52, 7, { w: 11 }); haze(h, 44, 50, 88, 24, 0.62, ['#4a3750', '#6a4d66', '#8a6a80'], 5); haze(h, -50, -48, 74, 19, 0.62, ['#30445a', '#48637a'], 9); stars(h, 64, 71); });
// Everything there is, and then a bit where there is nothing: the back of the paper.
view('edge', 35, h => { h.piece(all, '#171b2c', { tex: 'roll', v: 0, lift: 0 }); torn(h, '#20223a', -112, 66, 60, -112, 3, { w: 10 }); const q = rnd(13), P = [[-86, -14], [-74, -44], [-56, -66], [-28, -82], [4, -86], [-62, -20], [-42, -48], [-10, -66], [-84, 20], [-66, 46], [-42, 62], [-16, 78], [14, 84], [-54, 12], [-38, 86]];
  [[0, 5], [5, 1], [1, 2], [2, 6], [6, 7], [7, 3], [3, 4], [0, 8], [8, 13], [8, 9], [9, 10], [10, 14], [14, 11], [11, 12], [5, 13]].forEach(([a, b]) => { const A = P[a], B = P[b]; h.piece(band([A, [(A[0] + B[0]) / 2 + 2, (A[1] + B[1]) / 2 - 2], B], [0.7, 0.9, 0.7], { ends: [0, 0] }), '#6f7a95', { lift: 0.5, tex: 'chalk', cut: 0 }); });
  P.forEach(([x, y], i) => { const a = i * 1.3, w = 4 + (i % 3) * 1.4; h.piece(band([[x - Math.cos(a) * w, y - Math.sin(a) * w], [x, y], [x + Math.cos(a) * w, y + Math.sin(a) * w]], [0.6, w * 0.72, 0.6], { ends: [1, 1] }), i % 4 === 2 ? STRAW : i % 2 ? '#c9c2d6' : CREAM, { lift: 0.8, tex: 'chalk' }); });
  torn(h, '#e3d6b4', 58, 112, 50, -112, 6, { w: 11, lift: 2, tex: 'chalk' }); torn(h, '#b3a17c', 64, 112, 56, -112, 6, { w: 11, lift: 0, tex: 'sponge' }); });

/* ---------- on the ground ---------- */
const sky = (h, cols, seed, top = -44, step = 40) => { h.piece(all, cols[0], { tex: 'roll', v: 0, lift: 0 }); cols.slice(1).forEach((col, i) => torn(h, col, -112, top + i * step, 112, top + i * step + (i % 2 ? 8 : -6), seed + i * 3)); };
const puff = (h, x, y, k, col = CREAM) => h.piece([[-24, 0, 1], [-25, -7], [-17, -11], [-12, -20], [2, -23], [11, -17], [18, -14], [26, -7], [27, 0, 1]].map(p => [x + p[0] * k, y + p[1] * k, p[2]]), col, { lift: 1.5, tex: 'chalk' });
// Down there, a blade is as thick as a tree.
const blade = (h, x, y, w, l, lean, col, v = 0) => h.piece([[x - w / 2, y, 1], [x - w * 0.46 + lean * 0.2, y - l * 0.45], [x + lean, y - l, 1], [x + w * 0.6 + lean * 0.34, y - l * 0.42], [x + w / 2, y, 1]], col, { lift: 1.6, v, tex: 'sponge', turn: 90 });
view('daisy', 41, h => { sky(h, ['#93c6cc', '#b5d8cf', '#dfe6c4'], 3, -36, 52);
  [[-96, 17, 150, 26], [-66, 14, 176, -14], [-30, 15, 128, 16], [16, 13, 150, 22], [52, 16, 186, -18], [92, 15, 160, -30]].forEach(([x, w, l, lean], i) => blade(h, x, 112, w, l, lean, i % 2 ? '#9db863' : '#a9c274'));
  [[-84, 22, 128, -20], [-46, 18, 92, 18], [36, 17, 86, -14], [74, 24, 146, 16], [104, 20, 104, -14]].forEach(([x, w, l, lean], i) => blade(h, x, 114, w, l, lean, i % 2 ? '#7c9f4c' : '#6d9450', 0.05));
  const b = h.at(74, 6, 1, 20); b.piece(ell(0, -8.6, 4.4, 3.8, 0, 14), '#26313a', { lift: 0.8 }); const s = b.piece(ell(0, 0, 8.4, 9, 0, 20), '#c6492f', { lift: 1.2 }); b.on(s, () => { b.slit([[0, -10], [0.3, 10]], 1.1); for (const [x, y, r] of [[-4.2, -3, 1.6], [4.4, -2.4, 1.5], [-3.6, 3.6, 1.5], [3.8, 4.2, 1.6]]) b.flat(ell(x, y, r, r, 0, 9), '#26313a', {}); }); // somebody else who lives down here
  h.piece([[-112, 88], [-60, 82], [-10, 86], [40, 80], [112, 88], [112, 114, 1], [-112, 114, 1]], '#4f7a45', { lift: 1.6, tex: 'sponge' }); });
view('giraffe', 42, h => { sky(h, ['#a9cfc9', '#d3dfb9', '#efdfa8'], 5, -40, 44); h.piece(disc(-60, -44, 15, 1), '#f8edc6', { lift: 1.5, tex: 'chalk' }); h.piece([[-112, 34], [-70, 22], [-20, 25], [30, 32], [112, 28], [112, 114, 1], [-112, 114, 1]], '#c4b179', { lift: 1.2, tex: 'roll' });
  const t = h.at(72, 48, 1); t.piece([[-5, 2, 1], [-3, -30], [-13, -52], [-9, -54], [0, -36], [10, -56], [14, -54], [5, -30], [5, 2, 1]], '#6b4c34', { lift: 1.4, tex: 'brush' }); t.piece([[-44, -52, 1], [-32, -62], [-8, -67], [18, -66], [36, -59], [42, -52, 1], [20, -49], [-4, -51], [-24, -48]], '#7d8f45', { lift: 2, tex: 'sponge' }); t.piece([[-24, -66, 1], [-10, -76], [12, -76], [26, -67, 1], [2, -63]], '#94a553', { lift: 1.6, tex: 'sponge' }); // one flat thorn tree
  h.piece([[-112, 50], [-40, 46], [30, 50], [112, 44], [112, 114, 1], [-112, 114, 1]], '#d8b95f', { lift: 1.6, tex: 'roll' }); h.piece([[-112, 82], [-30, 72], [50, 74], [112, 66], [112, 114, 1], [-112, 114, 1]], '#c7a24c', { lift: 1.4, tex: 'roll' });
  for (const [x, y, l, a] of [[-88, 86, 34, -8], [-78, 90, 44, 4], [-68, 92, 30, 12], [58, 92, 34, -10], [68, 90, 46, 2], [80, 84, 36, 10]]) blade(h, x, y + 8, 6, l, a, '#ecd48c'); });
view('oak', 43, h => { sky(h, ['#8fc4cf', '#b3d6d3'], 7, -10); puff(h, -58, -48, 0.95); puff(h, 64, -36, 0.75); h.piece([[-112, 30], [-60, 18], [-10, 26], [40, 16], [112, 24], [112, 114, 1], [-112, 114, 1]], '#93b98c', { lift: 1.4, tex: 'roll' });
  const F = ['#a5b957', '#d6bd62', '#86a650', '#c2c873', '#759a4b', '#e2cd80'], row = [36, 45, 60, 84, 114]; let k = 0;
  h.piece([[-112, 36], [112, 36, 1], [112, 114, 1], [-112, 114, 1]], '#86a650', { lift: 1.2 }); for (let i = 0; i < 4; i++) { const n = 6 - i, a = row[i], b = row[i + 1]; for (let j = -n; j < n; j++) { const at = (u, z) => [(u + (i % 2) * 0.5) / n * (92 + (z - 36) * 2.1), z, 1]; if (at(j, a)[0] > 112 || at(j + 1, a)[0] < -112) continue; h.piece([at(j, a), at(j + 1, a), at(j + 1, b + 0.6), at(j, b + 0.6)], F[(k = (k + 1 + (i * j & 1)) % F.length)], { lift: 0.4, tex: i % 2 ? 'roll' : 'sponge', cut: 0.2 }); } }
  // it has a green roof, and next to it is a pond
  h.piece([[-75, 41, 1], [-61, 41.4, 1], [-61, 53, 1], [-75, 53, 1]], CREAM, { lift: 1.2, tex: 'chalk' }); h.flat([[-70, 46, 1], [-66, 46, 1], [-66, 53, 1], [-70, 53, 1]], '#6b4c34', {}); h.piece([[-79, 43, 1], [-73, 33, 1], [-63, 33.4, 1], [-57, 43, 1]], '#3f7a4b', { lift: 1.2, v: 0.1 });
  h.piece([[-67, 60], [-58, 54.6], [-46, 54], [-35, 57], [-33, 62], [-42, 65.6], [-56, 66]], '#4f7a45', { lift: 0 }); h.piece([[-65, 60], [-57, 55.8], [-46, 55.2], [-37, 58], [-35.4, 61.6], [-43, 64.4], [-56, 64.8]], '#7fc0c0', { lift: 0.4, tex: 'roll' }); });
view('eiffel', 44, h => { sky(h, ['#7f7a96', '#a9929f', '#dcc39a', '#efdcae'], 9, -58, 30); puff(h, 62, -48, 0.7, '#e9dcc4');
  h.piece([[-112, 14], [-92, 4], [-62, -4], [-30, 6], [0, 20], [30, 28], [30, 50, 1], [-112, 50, 1]], '#6d7a80', { lift: 1.4, tex: 'sponge' });
  const c = h.at(-62, -2, 1); c.piece([[-19, 1, 1], [-19, -12, 1], [19, -12, 1], [19, 1, 1]], '#efe8d6', { lift: 1.2, tex: 'chalk' }); for (const x of [-14, 14]) c.piece([[x - 5, -11, 1], [x - 5, -17], [x, -26, 1], [x + 5, -17], [x + 5, -11, 1]], '#e4dcc8', { lift: 1, tex: 'chalk' }); c.piece([[-9, -11, 1], [-9, -21], [-7, -30], [0, -40, 1], [7, -30], [9, -21], [9, -11, 1]], '#f7f1e2', { lift: 1.4, tex: 'chalk' }); for (const x of [-7, 0, 7]) c.flat([[x - 1.8, 1, 1], [x - 1.8, -5], [x, -7.4], [x + 1.8, -5], [x + 1.8, 1, 1]], '#6d7a80', {}); // the white one, on its hill
  const q = rnd(6); [[40, '#a08e98', '#5c6478', 0], [62, '#c9b79c', '#47566c', 1]].forEach(([y, wall, roof, lit]) => { for (let x = -108; x < 106;) { const w = 17 + q() * 12, t = 10 + q() * 13; h.piece([[x, y - t, 1], [x + w, y - t, 1], [x + w, 112, 1], [x, 112, 1]], wall, { lift: 0.8, v: q() * 0.24 - 0.12, tex: 'chalk' }); h.piece([[x - 0.6, y - t + 1, 1], [x + 3.4, y - t - 9, 1], [x + w - 3.4, y - t - 9.4, 1], [x + w + 0.6, y - t + 1, 1]], roof, { lift: 1, v: q() * 0.2 - 0.1 }); if (lit) for (let i = 0; i < 2; i++) if (q() > 0.35) h.flat([[x + 4 + i * 8, y - t + 5, 1], [x + 8 + i * 8, y - t + 5, 1], [x + 8 + i * 8, y - t + 11, 1], [x + 4 + i * 8, y - t + 11, 1]], '#f0c764', {}); x += w; } });
  h.piece([[-112, 80], [-40, 75], [30, 78], [112, 73], [112, 114, 1], [-112, 114, 1]], '#6d9450', { lift: 1.6, tex: 'sponge' }); });
})(typeof self !== 'undefined' ? self : globalThis);
