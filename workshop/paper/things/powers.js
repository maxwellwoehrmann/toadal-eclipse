/* POWERS: what an odd fly does to the pond, as far as it is a picture. Rings, prints, cords, spots of light and embers are cut live (js/paper-powers.js).
     butter.pat, butter.pat.b     a pat of butter on a lily pad: spreading, whole, shrinking. 100 units across, (0, 0) is the middle of the pad
     dance.moon                   the tiles of a mirror ball, to be laid over the Moon's own paper: four turns. 100 units are her radius. They leave room for her eyes and her mouth */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, { ell } = K, BUTTER = '#eed68c', PALE = '#f6e8b8', DEEP = '#d9b566';
// three outlines each: it has only just been laid down, it has run, it has nearly gone
const PATS = [
  [[[-27, -3], [-20, -9], [-2, -11], [17, -9], [27, -2], [20, 6], [3, 8], [-17, 7]], [[-45, 0], [-36, -7], [-10, -11], [20, -9.6], [43, -2], [38, 6], [24, 8], [15, 7.4], [10, 12.6], [3, 13.4], [0, 8.6], [-16, 9.6], [-35, 8]], [[-31, 1], [-20, -4], [2, -6.4], [24, -4], [33, 1], [21, 5], [12, 4.6], [8, 9.4], [3, 9.6], [1, 5.4], [-15, 6]]],
  [[[-25, -1], [-16, -8.6], [4, -10.4], [23, -7], [26, 1], [12, 7], [-8, 8], [-21, 5]], [[-42, -2], [-26, -9], [2, -11.4], [30, -7], [45, 1], [33, 7.6], [10, 9], [-6, 8.4], [-12, 13], [-19, 12.6], [-22, 7.6], [-37, 5.6]], [[-34, 0], [-17, -5.4], [6, -6], [27, -3], [30, 3], [10, 6], [-5, 5.6], [-10, 9.6], [-15, 9], [-18, 4.6]]]
];
PATS.forEach((P, n) => KIT.thing('butter.pat' + (n ? '.b' : ''), { box: [-50, -16, 50, 18], seed: 14 + n * 9, frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => {
  const i = o.n || 0, p = h.piece(P[i], BUTTER, { v: 0.05, lift: i === 1 ? 1.5 : 1.8, tex: 'chalk', tk: 0.4, soft: 0.5, turn: 14 });
  h.on(p, () => { h.flat([[-60, 20], [-60, -3], [-30, 3.4], [2, 6], [36, 3], [60, 6], [60, 20]], DEEP, { a: 0.5, tex: 'chalk' }); h.flat([[-60, -20], [60, -20], [60, 1], [24, -5.4], [-4, -7.6], [-60, -2]], PALE, { a: 0.55, tex: 'chalk' }); });
  if (!i) { // the pat itself, still with corners
    const q = h.at(0, -3, 1, n ? -4 : 3); q.piece([[-15, -5, 1], [9, -7, 1], [15, 0, 1], [-10, 2.4, 1]], PALE, { v: 0.35, lift: 1.4, tex: 'chalk', tk: 0.4 }); q.piece([[-10, 2.4, 1], [15, 0, 1], [15, 4.6, 1], [-10, 7.2, 1]], BUTTER, { v: -0.1, lift: 0.8, tex: 'chalk', tk: 0.4 }); q.piece([[-15, -5, 1], [-10, 2.4, 1], [-10, 7.2, 1], [-15, -0.4, 1]], DEEP, { v: -0.2, lift: 0, tex: 'chalk', tk: 0.4 }); }
}));
/* The ball. Rows of tiles go round her, so towards the rim they are narrower; each turn moves them on by a quarter of a tile. No tile where her face is */
const TILE = ['#f4eedb', '#d9e6df', '#b9d3d8', '#efdfae', '#e4d6b0', '#a9c3cc', '#f8f3e2', '#cfe0c4'], ROWS = [-64, -42, -20, 3, 26, 48, 69], D = Math.PI / 180, r = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
KIT.thing('dance.moon', { box: [-101, -101, 101, 101], seed: 6, frames: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 3 }] }, (h, o) => {
  const turn = (o.n || 0) / 4, at = (lat, lon) => { const c = Math.cos(lat * D) * 96; return [Math.sin(lon * D) * c, Math.sin(lat * D) * 96 - Math.cos(lon * D) * Math.cos(lat * D) * 7 + 5]; };
  for (let j = 0; j < 6; j++) { const wide = 26 + (Math.abs(j - 2.5) > 2 ? 12 : Math.abs(j - 2.5) > 1 ? 4 : 0), n = Math.round(360 / wide), step = 360 / n;
    for (let i = 0; i < n; i++) { const lon = ((i + turn + (j % 2) * 0.5) * step + 720) % 360 - 180; if (Math.abs(lon) > 84) continue; const a = lon - step * 0.43, b = lon + step * 0.43, k = (i * 5 + j * 3) % n, w = (s, t) => 2.6 * (r(k * 3 + s, j * 7 + t) - 0.5), y0 = ROWS[j] + 1.8, y1 = ROWS[j + 1] - 1.8, p = [at(y0 + w(0, 1), Math.max(-88, a)), at(y0 + w(1, 1), Math.min(88, b)), at(y1 + w(2, 1), Math.min(88, b)), at(y1 + w(3, 1), Math.max(-88, a))], mx = p.reduce((s, q) => s + q[0], 0) / 4, my = p.reduce((s, q) => s + q[1], 0) / 4;
      if (Math.abs(p[1][0] - p[0][0]) < 5 || (my > -44 && my < 4 && mx > -78 && mx < 66) || (my > 24 && my < 58 && mx > -46 && mx < 26)) continue; // her eyes, and what she thinks of it
      const lit = (mx - my) / 140; h.piece(p.map(q => [...q, 1]), TILE[Math.floor(r(k + 1, j + 2) * TILE.length)], { v: 0.45 * lit - 0.05, lift: 1.1, edge: 0.6, tk: 0.2, cut: 0 }); } }
});
})(typeof self !== 'undefined' ? self : globalThis);
