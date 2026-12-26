/* THE MOON. She has seen everything, twice. Units: 100 = her radius, (0, 0) her middle.
     MOON.moon(hand, o)   o.look [x, y] where her pupils go, -1 .. 1 (she looks down at what the toad is up to), o.squint 0 .. 1, o.face 0 for the back of her head */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell } = K, CREAM = '#f3e4b2', SEA = '#e2cd95', EYE = '#fbf3d6';
function moon(h, o = {}) {
  const col = o.col || CREAM, q = { tex: 'chalk' }, m = h.piece(ell(0, 0, 100, 100, 0, 24), col, { v: 0.1, lift: o.lift === undefined ? 5 : o.lift, edge: 1, ek: 0.8, tex: 'chalk', tk: 0.7, soft: 0.4, turn: 13, amp: 0.6 });
  h.on(m, () => { // her seas, and the limb that falls away from the light
    h.flat([[-130, -30], [-96, -30], [-92, 8], [-74, 44], [-40, 74], [6, 90], [40, 92], [60, 130], [-130, 130]], SEA, { v: 0.12, ...q });
    h.flat([[-46, -84], [-22, -92], [-6, -80], [-16, -66], [-36, -62], [-50, -70]], SEA, { v: 0.3, ...q }); h.flat([[58, -62], [74, -58], [84, -38], [74, -30], [60, -40]], SEA, { v: 0.3, ...q }); h.flat([[46, 40], [64, 28], [80, 34], [74, 54], [54, 60], [44, 52]], SEA, { v: 0.3, ...q });
    for (const [x, y, a, b] of [[22, -82, 6, 4.6], [-86, -8, 4.6, 6], [66, 6, 5, 4], [30, 74, 7, 4.4]]) h.flat(ell(x, y, a, b, 0, 9), SEA, { v: 0.25 }); });
  if (o.face === 0) return m;
  // her face is turned towards the fly, so everything has slipped down to the left
  const [lx, ly] = o.look || [-1, 0.8], s = o.squint === undefined ? 1 : o.squint;
  const gap = o.shut ? 0.1 : 0; root.MOON.EYES = [[-46, -8, 25, 4, K.lerp(0.62, 0.4, s)], [24, -17, 27, 8, K.lerp(0.72, 0.56, s)]];
  lid(h, -46, -8, 25, 4, lx, ly, gap || K.lerp(0.62, 0.4, s), col); lid(h, 24, -17, 27, 8, lx, ly, gap || K.lerp(0.72, 0.56, s), col);
  h.slit([[-34, 45], [-22, 42.6], [-6, 42], [8, 43.4]], 4.8, { w: t => Math.pow(Math.sin(Math.PI * K.clamp(t)), 0.4) }); return m; }
/* an eye is a slot in the paper with a pale sheet behind it, the lid a half disc folded down over it: flat, like an awning. gap: how much is still open */
function lid(h, x, y, r, rot, lx, ly, gap, col) { const e = h.at(x, y, 1, rot), d = r * gap;
  e.hole([[-r, 0, 1], [-r * 0.8, d * 0.62], [-r * 0.3, d], [r * 0.34, d * 0.98], [r * 0.82, d * 0.56], [r, 0, 1]], q => { q.flat(ell(0, 0, r * 1.2, r), EYE, { v: 0, cut: 0, tk: 0.3 }); q.flat(ell(lx * r * 0.52, ly * d * 0.42, r * 0.3, r * 0.32, 0, 16), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 2.2, cut: 0, col: EYE });
  e.piece([[-r * 1.16, 1.2, 1], [-r * 1.06, -r * 0.36], [-r * 0.62, -r * 0.68], [0, -r * 0.8], [r * 0.64, -r * 0.68], [r * 1.08, -r * 0.34], [r * 1.16, 1.2, 1], [0, 2.4]], '#ead79e', { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.8, tex: 'chalk', tk: 0.5, turn: 18 });
  e.slit([[-r * 1.16, 1], [0, 2.6], [r * 1.16, 1]], 2.6, { w: t => Math.pow(Math.sin(Math.PI * K.clamp(t)), 0.3), col: '#5a4a2e' }); }
root.MOON = { lid, moon };
})(typeof self !== 'undefined' ? self : globalThis);
