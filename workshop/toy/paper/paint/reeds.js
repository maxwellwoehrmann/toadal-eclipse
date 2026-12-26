/* REEDS. What stands nearest to us, in both front corners: almost black, one lit edge. Every blade is drawn once: how it leans, where it bends, whether it has been broken.
     REEDS.left(hand), REEDS.right(hand)      T is the paper in use (pond.js) */
(function (root) {
'use strict';
const K = root.PAPERKIT, { band, clamp } = K, R = {}, T = () => root.POND.T;
/* a blade: broad above the root, running out to a point. The half that faces the Moon is a little lighter; the fold between the halves runs up the middle */
R.blade = (h, pts, w, o = {}) => { const t = T(), f = u => w * (u < 0.3 ? 0.72 + 0.28 * Math.sin(u / 0.3 * Math.PI / 2) : Math.pow(clamp((1 - u) / 0.7), 0.82)) + 0.3, p = h.piece(band(pts, f, { ends: [0, 0] }), o.col || t.reed, { lift: o.lift || 3, edge: 0.7, ek: 0.2, tex: 'brush', tk: 0.5, cut: 0.4, turn: 9, amp: 0.2, soft: 0.45 }), line = K.curve(pts, false, 2), n = line.length;
  const side = o.side || 1, a = [], b = []; line.forEach((q, i) => { const g = line[Math.max(0, i - 2)], e = line[Math.min(n - 1, i + 2)], l = Math.hypot(e[0] - g[0], e[1] - g[1]) || 1, nx = -(e[1] - g[1]) / l * side, ny = (e[0] - g[0]) / l * side, r = f(i / (n - 1)); a.push([q[0] + nx * r * 0.06, q[1] + ny * r * 0.06]); b.push([q[0] + nx * r * 0.8, q[1] + ny * r * 0.8]); }); h.on(p, () => h.flat([...a, ...b.reverse()], t.reedlit, { raw: 1, cut: 0, tk: 0.4, a: 0.9 })); return p; };
/* arrowhead: a leaf like the point of an arrow on a long stalk */
R.arrow = (h, x, y, k, rot, stalk) => { const t = T(); h.piece(band(stalk, [4.4, 3.4, 2.6], { ends: [0, 0] }), t.reed, { lift: 2.4, edge: 0.6, ek: 0.2 }); const q = h.at(x, y, k, rot), p = q.piece([[0, -46, 1], [9, -30], [14, -12], [13, 0], [17, 14], [20, 30, 1], [10, 18], [3, 6], [0, 3], [-4, 6], [-11, 17], [-21, 26, 1], [-17, 10], [-13, -2], [-13, -14], [-8, -31]], t.reed, { lift: 3, edge: 0.8, ek: 0.24, tk: 0.5 });
  q.on(p, () => q.flat([[0, -50], [1.4, -20], [0.6, 4], [8, 16], [24, 40], [40, 10], [30, -50]], t.reedlit, { tk: 0.4, a: 0.9 })); };
R.left = h => { const P = root.POND, t = T();
  R.blade(h, [[-22, 830], [-20, 738], [-9, 640], [16, 544]], 19, { lift: 4 });
  P.bulrush(h, 9, 836, 13, 672, { k: 1.2, rot: 2, stem: t.reed, old: 1 });
  R.blade(h, [[-2, 838], [10, 776], [34, 722], [71, 679]], 16);
  R.blade(h, [[14, 842], [38, 806], [75, 786], [118, 782], [150, 791]], 10.5, { side: 1 }); // the low one that has lain down
  R.blade(h, [[2, 838], [2, 790], [-3, 742], [-13, 700]], 14);
  R.arrow(h, 84, 806, 0.62, 58, [[40, 846], [54, 826], [74, 812]]); };
R.right = h => { R.blade(h, [[859, 834], [853, 742], [843, 656], [822, 575]], 20, { lift: 4 });
  R.blade(h, [[847, 838], [846, 782], [852, 724], [866, 672]], 15);
  // one was broken by the wind: it goes up, and then it does not
  R.blade(h, [[856, 840], [851, 806], [842, 776], [827, 751]], 12);
  R.blade(h, [[846, 844], [826, 820], [798, 806], [762, 802], [736, 808]], 9.5, { side: -1 }); };
root.REEDS = R;
})(typeof self !== 'undefined' ? self : globalThis);
