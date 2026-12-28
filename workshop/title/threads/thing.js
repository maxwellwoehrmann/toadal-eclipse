/* What Susan has hung up (look.js). One unit is one px of a screen of 1280 by 800, and of the letters 100 are the height of a capital.
     title.threads.T, .o, .a ..   the name of the game, letter by letter; (0, 0) is the hole its thread goes through. Frame 1: of dark paper, for a pale sky
     title.threads.fish           a flat fish, frame 0 New game, 1 Continue
     title.threads.leaf           a leaf of her own willow, Settings
     title.threads.duck           a drake, Guide
   (0, 0) of those three is the middle of their word; points a, b: the holes, at which the threads begin. */
(function (root) {
'use strict';
const KIT = root.KIT, K = root.PAPERKIT, C = root.COLOURS, L = root.LETTERS, P = root.POND, { ell, band } = K, { arm, sheet, raw } = root.LIMBS;
const CREAM = '#efdfae', INK = '#14313a', HOLE = '#0f1f26';
const hole = (h, x, y, r = 2.7) => h.flat(ell(x, y, r, r * 0.94, 0, 9), HOLE, { flat: 1, cut: 0, tk: 0 });
/* ---------- the name ---------- */
// [name, letter, where its hole is, x and y in the letter's own units, size, how light the paper is]
const NAME = [['T', 'T', 30, -92, 1.06, 0.1], ['o', 'o', 27, -65, 1, -0.05], ['a', 'a', 26, -66, 1, 0.14], ['d', 'd', 44, -94, 1, 0], ['a2', 'a.2', 30, -66, 1, -0.06], ['l', 'l', 13, -94, 1, 0.1],
  ['E', 'E', 23, -94, 1.06, 0.08], ['c', 'c', 25, -65, 1, -0.05], ['l2', 'l.2', 14, -94, 1, 0.04], ['p', 'p', 29, -66, 1, 0.12], ['s', 's', 26, -66, 1, -0.04], ['e', 'e', 29, -67, 1, 0.08]];
const tone = (h, o, v) => o.ink ? INK : h.tone ? K.css(h.tone(CREAM, v)) : CREAM;
const hex = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return c; return '#' + m[1].split(',').slice(0, 3).map(v => Math.round(+v).toString(16).padStart(2, '0')).join(''); };
const letter = (h, ch, x, y, k, v, o, more) => { L.lay(h, ch, hex(tone(h, o, v)), { x: -x * k, y: -y * k, k, lift: 5.2, edge: 1, bare: ch[0] === 'i', ...more }); };
for (const [id, ch, x, y, k, v] of NAME) KIT.thing('title.threads.' + id, { seed: 7, frames: [{}, { ink: 1 }] }, (h, o) => { letter(h, ch, x, y, k, v, o); hole(h, 0, 0); });
// the i: her thread goes through the Moon first, who is the dot on it, and she is asleep
KIT.thing('title.threads.i', { seed: 7, frames: [{}, { ink: 1 }] }, (h, o) => { h.flat(band([[0.4, 18], [0, 36]], [1.7, 1.7]), o.ink ? INK : '#e9e2cc', { flat: 1, cut: 0, tk: 0 }); letter(h, 'i', 13, -110, 1, 0, o); hole(h, 0.4, 42);
  root.MOON.moon(h.at(0.6, 13, 0.165, 4, { seed: 12, thick: 0.7, lift: 1.4 }), { col: P.T.moon, shut: 1 }); });

/* ---------- the three ---------- */
const plane = (h, p, pts, col, v) => h.on(p, () => h.flat(pts, col, { v }));
const word = (h, x, y, z, text, o = {}) => { let w = 0; for (const ch of text) w += ch === ' ' ? 30 : L.G[ch][0] + 6; w = (w - 6) * z / 100; L.word(h, x - w / 2, y + z * 0.5, z, text, o.col || CREAM, { lift: 2.6, seed: o.seed || 17 }); };
const FISH = '#c4522b', FIN = '#9c3d22';
KIT.thing('title.threads.fish', { seed: 14, points: { a: [-86, -57], b: [104, -61] }, frames: [{ text: 'New game' }, { text: 'Continue' }] }, (h, o) => {
  // fins first, they are thinner paper and lie behind him
  h.piece([[-150, -6], [-176, -30], [-206, -52], [-238, -66, 1], [-228, -34], [-214, -4], [-226, 26], [-232, 62, 1], [-200, 46], [-172, 24], [-150, 14]], FIN, { v: 0.05, lift: 3 });
  h.piece([[-70, -58], [-56, -90], [-34, -108, 1], [0, -104], [40, -98], [78, -88, 1], [70, -64]], FIN, { v: 0.2, lift: 2.6 });
  h.piece([[28, 58], [14, 84], [22, 100, 1], [48, 90], [70, 62]], FIN, { v: -0.2, lift: 2.6 }); h.piece([[-104, 40], [-122, 62], [-116, 78, 1], [-88, 70], [-66, 52]], FIN, { v: -0.3, lift: 2.6 });
  const b = h.piece([[-170, 4], [-160, -16], [-122, -46], [-70, -68], [0, -80], [70, -80], [130, -66], [176, -36], [205, -4], [210, 6], [198, 20], [168, 44], [118, 62], [50, 72], [-20, 70], [-86, 56], [-134, 34], [-162, 16]], FISH, { v: 0.1, lift: 4.4, edge: 1.1 });
  plane(h, b, [[-190, 6], [-130, 22], [-60, 44], [20, 52], [100, 46], [150, 30], [220, 14], [220, 100], [-190, 100]], FISH, -0.36); plane(h, b, [[-60, -90], [0, -72], [70, -70], [126, -56], [170, -28], [230, -10], [230, -100], [-60, -100]], FISH, 0.4);
  // his head: a cut behind the gills, an eye with a lid, and a mouth that has nothing to say
  h.slit([[146, -52], [136, -22], [138, 14], [150, 42]], 3.4, { col: '#6e2715' });
  h.piece([[118, 24], [104, 30], [86, 46, 1], [106, 48], [124, 38]], FIN, { v: 0.25, lift: 2 });
  h.flat(ell(174, -12, 9.4, 9.8, 0, 13), '#f4eedb', { v: 0, tk: 0.2, cut: 0.2 }); h.flat(ell(175.6, -9.6, 4.8, 5, 0, 11), C.black, { flat: 1, cut: 0, tk: 0 });
  h.piece([[162.6, -13, 1], [165, -22], [173, -26.4], [182, -24], [186.6, -14, 1], [174, -13]], FISH, { v: 0.5, lift: 1.2, edge: 0.5 }); h.slit([[160.6, -13.4], [174, -12.6], [188.6, -14.6]], 2.8);
  h.slit([[184, 14], [194, 12], [206, 13]], 3.2);
  word(h, -9, -1, o.text === 'Continue' ? 59 : 52.5, o.text || 'New game'); hole(h, -86, -57, 3); hole(h, 104, -61, 3); });
const LEAF = '#6a9440';
KIT.thing('title.threads.leaf', { seed: 23, points: { a: [2, -31] } }, h => {
  h.piece(band([[-112, 6], [-126, 9], [-139, 18]], [5, 4.4, 5.6], { ends: [1, 1] }), '#4d6b30', { v: 0.1, lift: 2 });
  const b = h.piece([[-120, 7, 1], [-98, -14], [-60, -32], [-10, -40], [40, -37], [84, -24], [118, -5], [140, 12, 1], [112, 18], [76, 28], [30, 35], [-20, 36], [-66, 30], [-100, 20]], LEAF, { v: 0.1, lift: 4, edge: 1 });
  plane(h, b, [[-130, 7], [-60, 8], [0, 6], [70, 7], [150, 12], [150, 60], [-130, 60]], LEAF, -0.36); plane(h, b, [[0, -50], [10, -33], [50, -28], [90, -14], [150, 10], [150, -50]], LEAF, 0.4);
  for (const l of [[[-88, 5], [-74, -10], [-62, -24]], [[98, 7], [108, 0], [116, -4]], [[-82, 9], [-66, 18], [-54, 27]], [[92, 10], [100, 14], [104, 18]]]) h.slit(l, 1.8, { col: '#48682e' });
  h.slit([[-112, 6], [-60, 6.6], [0, 5], [70, 6.6], [128, 11]], 2.6, { col: '#48682e' });
  word(h, 2, -1, 38, 'Settings', { seed: 5 }); hole(h, 2, -31, 2.4); });
const DUCK = '#7a4a34', HEAD = '#2f6a60', BILL = '#cf9a3c';
KIT.thing('title.threads.duck', { seed: 31, points: { a: [6, -41], b: [117, -47] } }, h => {
  h.piece([[84, -34], [102, -48], [116, -64], [134, -80, 1], [132, -62], [144, -58, 1], [130, -40], [134, -30, 1], [112, -16], [90, -8]], '#d2bc85', { v: 0.12, lift: 3, tex: 'chalk' }); // his tail, pale
  const b = h.piece([[-84, -10], [-74, -30], [-46, -44], [-8, -51], [34, -53], [72, -49], [100, -42], [122, -28, 1], [112, -6], [88, 20], [48, 37], [-8, 42], [-52, 34], [-78, 14]], DUCK, { v: 0.15, lift: 4.2, edge: 1 });
  plane(h, b, [[-100, 4], [-60, 17], [-10, 25], [40, 21], [84, 2], [130, -20], [130, 70], [-100, 70]], DUCK, -0.34); plane(h, b, [[-30, -70], [0, -45], [44, -43], [82, -36], [130, -26], [140, -70]], DUCK, 0.42);
  const n = h.piece([[-86, -8], [-92, -34], [-90, -58], [-80, -78], [-62, -88], [-44, -84], [-34, -70], [-36, -54], [-46, -42], [-48, -24], [-56, -10], [-72, -3]], HEAD, { v: 0.1, lift: 3.4, edge: 1 });
  plane(h, n, [[-100, -90], [-78, -80], [-82, -54], [-78, -30], [-70, 0], [-100, 0]], HEAD, -0.36); plane(h, n, [[-56, -100], [-48, -76], [-48, -56], [-30, -40], [-20, -100]], HEAD, 0.35);
  h.piece([[-91, -24], [-70, -17], [-48, -23], [-48, -15], [-70, -9], [-90, -16]], '#f4eedb', { v: 0.1, lift: 1.4, tex: 'chalk' });
  root.PARTS.beak(h, [[-80, -72], [-92, -70], [-108, -70], [-121, -67], [-120, -60], [-100, -58], [-81, -57]], [[-81, -61], [-104, -61], [-114, -59.6], [-104, -54], [-82, -52]], [[-79, -58], [-98, -59], [-119, -62]], BILL, { w: 2.2 });
  root.PARTS.bead(h, -67, -68, 3.4, { on: '#c9d0b4', lid: [0.5, -0.2] });
  word(h, 23, -2, 42, 'Guide', { seed: 9 }); hole(h, 6, -41, 2.4); hole(h, 117, -47, 2.6); });
})(typeof self !== 'undefined' ? self : globalThis);
