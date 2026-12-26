/* WHAT THE RELATIVES SHARE: how a limb is cut, how the side away from the Moon is painted, how a wart lies on a back.
   Units of every animal: 100 = its size, (0, 0) = the ground under it, up is minus. Every kind has a file of its own, every animal a function of its own: FAMILY.name(hand, o) */
(function (root) {
'use strict';
const K = root.PAPERKIT, { ell, hash } = K, { arm, fingers, sheet, raw } = root.LIMBS, KIN = {}, FAMILY = {};
KIN.put = (h, pts, col, v = 0, lift = 1.6, o = {}) => h.piece(pts, col, { v, lift, edge: 0.6, ...o });
/* arm or leg with its hand, cut in one go. line, w: the limb and its widths; hand: what fingers(...) gives, or nothing.
   shade: how much darker the side is that the Moon does not reach, dark: which side that is, -1 the left (usual) */
KIN.limb = (h, line, w, hand, col, v = 0, o = {}) => {
  const P = KIN.put(h, hand ? sheet(arm(line, w, o.arm), hand) : arm(line, w, o.arm), col, v, o.lift || 2, o.q), d = o.dark || -1, s = o.shade === undefined ? 0.38 : o.shade;
  if (s) h.on(P, () => h.flat(arm(line.map(([x, y], i) => [x + d * w[i] * 0.46, y + w[i] * 0.1]), w.map(q => q * 0.6)), col, { v: v - s, tk: 0.5 }));
  return P; };
// the ends of the fingers in another paint. hand: what fingers(...) gave
KIN.tips = (h, P, hand, col, v = 0.2) => h.on(P, () => hand.forEach((q, i) => { if (i && i % 2 === 0) h.flat(q, col, { v, tk: 0.2 }); }));
// warts: every one a small round piece with its own little shadow. list: [x, y, radius, plane]
KIN.warts = (h, S, list, k = 1) => { for (const [x, y, r, v] of list) h.dab(x, y, r * 1.14 * k, r * k, 0, S, { v: (v || 0) + 0.24, lift: 0.8, edge: 0.45, tk: 0.1 }); };
KIN.spots = (h, col, list, o = {}) => { for (const [x, y, rx, ry, rot] of list) h.flat(ell(x, y, rx, ry === undefined ? rx : ry, rot || 0, 9), col, { cut: 0, tk: 0.2, ...o }); };
// the mouth: one cut, cheek to cheek. It keeps its width almost to the corners
KIN.mouth = (h, pts, w = 2.6) => h.slit(pts, w, { w: t => Math.pow(Math.sin(Math.PI * t), 0.4) });
/* the lower jaw of a shut mouth, painted before the head, which lies over its upper edge. A shallow crescent that runs to a point in both corners. It hangs in the shade of the upper jaw,
   so it is darker than face and belly, and of the lip one sees a pale thread, thickest in the middle, nothing at the ends. line: the mouth, corner to corner. deep: how far the chin hangs below it */
KIN.chin = (h, line, deep, col, lip, o = {}) => { if (h.headonly) h.c = h.headonly; const l = K.curve(line, false, 0.9).map(p => [p[0], p[1]]), n = l.length, u0 = o.low || 0.5, f = u => Math.pow(Math.sin(Math.PI * Math.pow(u, Math.log(0.5) / Math.log(u0))), o.full || 0.8), at = i => l[Math.max(0, Math.min(n - 1, i))];
  const low = []; for (let i = 0; i <= 12; i++) { const u = i / 12, p = at(Math.round(u * (n - 1))); low.push([p[0], p[1] + deep * f(u)]); } low[0].push(1); low[12].push(1);
  const top = [[line[line.length - 1][0] * 0.6, line[0][1] - 6], [line[0][0] * 0.6, line[0][1] - 6]], P = KIN.put(h, [...low, ...top], col, o.v || 0, o.lift === undefined ? 1.6 : o.lift, { tex: o.tex || 'chalk', amp: 0.2, turn: 12, soft: 0.42 });
  if (!o.flat) h.on(P, () => h.flat([[low[0][0] - 20, low[0][1] - 9], ...low.slice(1, 9).map(([x, y], i) => [x + 1, y - deep * (0.62 - 0.07 * i)]), [low[9][0], low[9][1] + 9], [low[0][0] - 20, low[6][1] + 9]], col, { v: (o.v || 0) - 0.36, tex: o.tex || 'chalk' }));
  if (lip) { const w = o.lipw || 1.9, a = l.map((p, i) => [p[0], p[1] + 0.2]), b = l.map((p, i) => [p[0], p[1] + 0.2 + 1.1 + w * Math.pow(Math.sin(Math.PI * i / (n - 1)), 0.7) - 1.1 * Math.pow(Math.abs(2 * i / (n - 1) - 1), 5)]); h.flat([...a, ...b.reverse()], lip, { raw: 1, cut: 0, v: o.lipv || 0.05, tex: 'chalk', tk: 0.5 }); } return P; };
KIN.nose = (h, a, b, k = 1) => { for (const [x, y, d] of [a, b]) h.flat(ell(x, y, 1.9 * k, 1.15 * k, -24 * d, 8), root.COLOURS.black, { flat: 1, cut: 0, tk: 0 }); };
Object.assign(root, { KIN, FAMILY });
})(typeof self !== 'undefined' ? self : globalThis);
