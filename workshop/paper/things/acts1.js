/* ACTS1: what ten of the giga frogs do, the small part of it. The ten pictures for their buttons (seen at 17 to 34 px, in a round hole of dark green: five pieces, no more), and what is on the water while they do it:
   the stone that goes skimming, a heart that can be seen through somebody, and flakes that somebody has folded and cut.
     acts1.icon.<kind>      48 by 48, (0, 0) in the middle. What sticks out of the circle is cut off by it
     acts1.stone            flat, seen from the side a little; three pictures: it turns as it goes
     acts1.heart            at rest, half way, and when it beats                                          acts1.flake   three of them, folded in six                                          */
(function (root) {
'use strict';
const I = require('./icons-0.js'), K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, { ell, band, ring, cutout } = K, { bug, tongue } = I, D = Math.PI / 180;
const PINK = '#ff5c7c', LILY = '#f4eedb', CREAM = '#efdfae', BLUE = '#3f86d6', RED = '#c93d26', INK = '#0c181b', FROST = '#dfeceb', chalk = { tex: 'chalk', tk: 0.5 };
const at = (a, r) => [Math.cos(a * D) * r, Math.sin(a * D) * r], icon = (id, draw) => KIT.thing('acts1.icon.' + id, { box: [-24, -24, 24, 24], seed: 7 }, draw);

icon('common', h => { // six of them, and one fly
  for (const [a, bow] of [[30, 1.6], [92, -1.8], [148, 1.4], [212, -1.4], [268, 1.8], [331, -1.6]]) { const p = at(a, 26), q = at(a + bow * 7, 16), z = at(a, 5); h.piece(band([p, q, z], [6.4, 5, 5.6], { ends: [0, 1] }), PINK, { v: a > 80 && a < 220 ? -0.12 : 0.12, lift: 1.4, edge: 0.6 }); }
  bug(h, 0, 0.6, 33, 0, 'mite0'); });
icon('peeper', h => { // a note, and the ring that it has to meet
  h.piece(cutout(ell(0, 0, 21, 21, 0, 26), ell(0.3, -0.2, 16.6, 16.4, 0, 24)), '#9dbb9f', { v: 0.1, lift: 1.4, edge: 0.6 });
  h.piece([[-1.6, 5], [-0.8, -13.6, 1], [3, -13.4, 1], [6.4, -7.4], [11.4, -3.6], [11.2, 3, 1], [7.6, -0.6], [3.2, -3], [2.6, 8.4], [-1.4, 12.6], [-7.8, 11.6], [-9, 7.2], [-5.6, 4.2]], LILY, { v: 0.1, lift: 2, ...chalk }); });
icon('redeye', h => { // it does not blink
  h.piece(ell(0, 0, 21.4, 21.2, 0, 22), '#5f9a45', { v: 0, lift: 1.8, edge: 0.6 });
  const e = h.piece(ell(0.6, 0, 16.6, 16.8, 0, 20), RED, { v: 0.05, lift: 1.2, edge: 0.5 }); h.on(e, () => h.flat([[-22, 2], [-9, 5], [-3, 11], [8, 14], [10, 24], [-22, 24]], RED, { v: -0.35 }));
  h.flat([[0.6, -13.4, 1], [4.2, -5], [4.4, 4.6], [0.8, 13.6, 1], [-3, 4.6], [-2.8, -5]], INK, { tk: 0, cut: 0.4 });
  h.piece([[-19.6, -8.4], [-13, -17.4], [0, -21.8], [13.6, -17.6], [20.4, -8, 1], [10, -9.6], [-8, -9.2]], '#5f9a45', { v: 0.25, lift: 1.4, edge: 0.6 }); });
icon('bullfrog', h => { // most of him is mouth
  for (const [x, y, v] of [[-11.6, -13.4, 0], [11.8, -13.8, 0.2]]) { h.piece(ell(x, y, 7.6, 7.4, 0, 14), '#6b7f3c', { v, lift: 1.2, edge: 0.5 }); h.flat(ell(x, y + 0.6, 5.2, 4.6, 0, 12), '#e0b64f', { tk: 0.2, cut: 0.3 }); h.flat(ell(x, y + 1.6, 3, 2.6, 0, 10), INK, { tk: 0, cut: 0 }); h.piece([[x - 6.6, y - 0.2, 1], [x - 4.8, y - 5.4], [x + 0.2, y - 7.4], [x + 5, y - 5.2], [x + 6.8, y - 0.4, 1]], '#6b7f3c', { v: v + 0.15, lift: 0.7, edge: 0.4 }); }
  h.piece([[-22.6, 4], [-20, -8], [-9, -12.4], [9, -12.6], [20.4, -8.4], [22.8, 3.6], [18, 17], [0, 23], [-18, 17]], '#6b7f3c', { v: 0.1, lift: 2 });
  h.piece([[-19.4, 10.6, 1], [0, 9.4], [19.4, 10.2, 1], [15.4, 18.4], [0, 22.4], [-15.4, 18.6]], '#d2ab54', { v: -0.05, lift: 1, edge: 0.5 });
  h.flat([[-17, -5.2, 1], [0, -6], [17.2, -5.4, 1], [18, 4], [16.4, 12.4, 1], [0, 13.4], [-16.4, 12.6, 1], [-18, 4]], '#3a1622', { tk: 0, cut: 0.4 }); bug(h, 0.4, 4.2, 24, 14, 'mite0'); });
icon('dart', h => { // one has it from the other
  h.piece(band([[-11, 12], [-13.4, -5], [-1.4, 1.6], [8, 6.4], [9.6, -10]], [6, 6.4, 6.4, 6.4, 6], { ends: [1, 1] }), BLUE, { v: 0.12, lift: 1.8, edge: 0.7 }); bug(h, -10.6, 12, 22, -14, 'mite0'); bug(h, 9.4, -11, 22, 14, 'mite0'); });
icon('surinam', h => { // a back, a lid that is open, and somebody who is not sure
  const b = h.piece([[-25, 24], [-23, 9], [-12, 2.6], [10, 2], [22, 8], [25, 24]], '#8b6247', { v: 0.1, lift: 2 }); h.on(b, () => h.flat([[-30, 15], [-16, 14], [-7, 20], [4, 30], [-30, 30]], '#8b6247', { v: -0.35 }));
  h.piece([[-13.4, 10, 1], [-14.6, -3], [-9.4, -14.6], [1, -19], [11, -15], [15.6, -3], [14, 9.4, 1]], '#a97c5a', { v: 0.15, lift: 1.6, edge: 0.7 });
  h.flat(ell(0.3, 10.8, 14.6, 7, 0, 16), '#5a3b2e', { tk: 0.2, cut: 0.4 }); h.flat(ell(0.5, 11.2, 12.6, 5.6, 0, 16), '#ecc57a', { tk: 0.2, cut: 0.4 });
  h.on(h.path([[-24, -24], [24, -24], [24, 12], [9, 14.6], [0, 16], [-9, 14.6], [-24, 12]].map(p => h.T(p))), () => I.head(h, 0.4, 3.4, 16.6, { who: KIT.THINGS['common.head'] ? 'common' : 'you' })); });
const flake = (h, z, o = {}) => { // a disc of paper, folded three times, with bites out of it
  const w = o.w || 0.17, arm = []; for (let i = 0; i < 6; i++) { const a = i * 60 - 90 + (o.turn || 0), p = (r, d) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [r * c - d * s, r * s + d * c]; };
    const f = o.kind === 2 ? [[0.3, 0.13], [0.42, 0.34], [0.58, 0.3], [0.52, 0.1], [0.86, 0.1]] : o.kind === 1 ? [[0.36, 0.1], [0.62, 0.4], [0.74, 0.3], [0.6, 0.1], [0.84, 0.12]] : [[0.34, 0.09], [0.54, 0.36], [0.66, 0.29], [0.54, 0.08], [0.72, 0.08], [0.82, 0.22], [0.91, 0.14]];
    const L = f.map(([r, d]) => p(r * z, -d * z * (w / 0.17) * 0.94)), R = f.map(([r, d]) => p(r * z, d * z * (w / 0.17) * 0.94)).reverse(); arm.push(p(0.2 * z, -0.11 * z), ...L, p(z, 0), ...R, p(0.2 * z, 0.11 * z)); }
  const pts = arm.map(q => [q[0], q[1], 1]); return h.piece(o.hole === 0 ? pts : cutout(pts, ell(0, 0, 0.085 * z, 0.085 * z, 0, 6)), o.col || FROST, { v: o.v === undefined ? 0.15 : o.v, lift: o.lift || 1.6, edge: 0.6, cut: 0.4, ...chalk }); };
icon('wood', h => flake(h, 21.6, { w: 0.2, hole: 0, col: '#eef4ee', lift: 1.8 }));
const slice = (r, a, b) => [[0, 0, 1], ...Array.from({ length: 7 }, (_, i) => at(a + (b - a) * i / 6, r)).map((p, i) => (i % 6 ? p : [...p, 1]))];
icon('cane', h => { // a leaf in eight parts, and which one it is this time
  const A = 78.6, all = Array.from({ length: 19 }, (_, i) => at(A + 0 + 315 * i / 18, 20.6)); const l = h.piece([[0, 0, 1], ...all.map((p, i) => (i % 18 ? p : [...p, 1]))], '#4f8f62', { v: 0.05, lift: 2.2, edge: 0.7 });
  h.on(l, () => h.flat([[-26, 0], [-10, 3], [-2, 12], [4, 26], [-26, 26]], '#4f8f62', { v: -0.35 })); h.piece(slice(20, -56.4, -11.4), CREAM, { v: 0.2, lift: 0.8, edge: 0.5, ...chalk }); bug(h, -3.6, -3, 27, -8, 'mite0'); });
icon('spadefoot', h => { // it has been a dry year
  h.piece([[1.4, -3, 1], [-7.4, 9.4, 1], [-1.8, 9, 1], [-5.4, 21.6, 1], [8.8, 5, 1], [2.8, 5.4, 1], [8, -3.4, 1]], '#f6e7ae', { v: 0.2, lift: 1.6, edge: 0.6, cut: 0.6 });
  const c = h.piece([[-20.6, 1], [-20, -6.6], [-13, -9], [-10, -16], [0, -19], [8.6, -14.6], [16.6, -12.6], [20.8, -4.4], [19, 1.6], [0, 2.6]], '#8fa6ab', { v: 0.1, lift: 2.2 }); h.on(c, () => h.flat([[-26, -5], [-10, -3.4], [4, -6.4], [26, -3], [26, 9], [-26, 9]], '#8fa6ab', { v: -0.35 })); });
const heart = (h, z, o = {}) => { const P = [[0, 0.98, 1], [-0.62, 0.5], [-1.02, -0.06], [-0.98, -0.62], [-0.52, -0.92], [-0.1, -0.7], [0.02, -0.44, 1], [0.22, -0.78], [0.62, -0.94], [1.02, -0.56], [1, 0.02], [0.58, 0.52]].map(([x, y, w]) => (w ? [x * z, y * z, 1] : [x * z, y * z])); const p = h.piece(P, RED, { v: 0.12, lift: o.lift === undefined ? 1.8 : o.lift, edge: 0.7 });
  h.on(p, () => h.flat([[-1.3, -0.1], [-0.5, 0], [0, 0.42], [0.62, 0.3], [0.4, 1.3], [-1.3, 1.3]].map(q => q.map(v => v * z)), RED, { v: -0.4 })); };
icon('glass', h => { // one for every second, and what goes on ticking
  for (let i = 0; i < 8; i++) { const a = i * 45 - 84; h.piece(band([at(a, 19.6), at(a + 15, 19.8), at(a + 31, 19.5)], [4.4, 4.6, 4.2], { ends: [0.2, 0.2] }), '#cfe6e4', { v: 0.1, lift: 1.2, edge: 0.4 }); }
  heart(h.at(0, 0.8, 1, 0), 11.4); });

KIT.thing('acts1.heart', { box: [-14, -14, 14, 14], seed: 11, frames: [{ z: 9.6 }, { z: 11 }, { z: 12.4 }] }, (h, o) => heart(h, o.z || 9.6, { lift: 1.4 }));
KIT.thing('acts1.flake', { box: [-20, -20, 20, 20], seed: 5, frames: [{ kind: 0 }, { kind: 1, turn: 11 }, { kind: 2, turn: 23 }] }, (h, o) => flake(h, 18.6, { ...o, lift: 1.6, col: '#eef4ee' }));
const stones = [[[-15, 2], [-12, -4], [-2, -6.6], [9, -5.4], [15.4, -0.6], [13, 3.8], [2, 6], [-9, 5.6]], [[-14.6, 0.4], [-10, -5.6], [1, -6], [11.6, -4.4], [15, 1.6], [8, 5.8], [-4, 5.8], [-12.4, 4.4]], [[-15.4, 1], [-13, -3.4], [-5, -6.6], [6, -6.2], [14.6, -2.8], [14.4, 2.8], [5, 6.2], [-8, 5]]];
KIT.thing('acts1.stone', { box: [-17, -9, 17, 9], seed: 3, frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => { const G = '#87929b', n = o.n || 0, s = h.piece(stones[n], G, { v: 0.1, lift: 1.8, tex: 'sponge' }); h.on(s, () => { h.flat([[-20, 0], [-8, 1.4], [4, 3], [20, 1.4], [20, 12], [-20, 12]], G, { v: -0.42, tex: 'sponge' }); h.flat([[-6 + n * 3, -4], [2 + n * 3, -4.6], [5 + n * 3, -2.4], [-2 + n * 3, -1.8]], G, { v: 0.5 }); }); });
root.ACTS1 = { flake, heart, at };
})(typeof self !== 'undefined' ? self : globalThis);
