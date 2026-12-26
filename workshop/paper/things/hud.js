/* HUD: what stands on the water. One unit is one css px, except for the tadpole and the buttons.
   Buttons are the approved ones (pond.js, P.button); strips and cards are baked once and laid with border-image, so they are as wide as the words. bake/hud-src/bake.js puts all of it into page/paper-hud.css */
(function (root) {
'use strict';
const { KIT, PAPERKIT: K } = root, { ell } = K, P = root.POND, C = root.COLOURS, T = P.T;
const DARK = '#17383f', SLIP = '#e9dcb2';
// two nibbled leaves, and what is on them. The bite is at another place on each (the bite of the menu is that of the approved picture)
KIT.thing('hud.sound.on', { seed: 9, box: [-20, -20, 20, 20] }, h => P.button(h, 0, 0, 19, 'sound'));
KIT.thing('hud.sound.off', { seed: 9, box: [-20, -20, 20, 20] }, h => P.button(h, 0, 0, 19, 'mute'));
KIT.thing('hud.menu', { seed: 9, box: [-20, -20, 20, 20] }, h => P.button(h, 0, 0, 19, 'menu'));
/* a strip of paper, W wide and H high: crooked by hand, never the same way twice. q: how far each corner is out of place, and where the scissors changed their mind */
const strip = (h, W, H, col, q, o = {}) => { const [a, b, c, d, m, n] = q; const p = h.piece([[a, 0.6 + b, 1], [W * m, 0.2], [W - c, 0.4 + d, 1], [W - 0.4 - d * 0.5, H - 0.8 - a * 0.6, 1], [W * n, H - 0.2], [0.3 + b * 0.5, H - 0.6 - c * 0.7, 1]], col, { v: 0, lift: 2, edge: 0.7, ek: 0.3, tex: 'roll', grain: 0, big: 1.2, tk: 0.7, cut: 0, ...o }); return p; };
for (const [id, W, H, col, q, o] of [
  ['hud.pill.1', 240, 34, '#1c4550', [2.4, 0.6, 1.2, 2, 0.36, 0.66]], ['hud.pill.2', 240, 34, '#1c4550', [0.8, 2.2, 2.8, 0.4, 0.7, 0.3]],
  ['hud.voice', 420, 46, DARK, [2.4, 1.8, 1.6, 0.6, 0.48, 0.61]], ['hud.name.1', 150, 24, DARK, [1.6, 0.4, 0.6, 1.4, 0.4, 0.7]], ['hud.name.2', 150, 24, DARK, [0.4, 1.4, 1.8, 0.2, 0.66, 0.34]],
  ['hud.card', 360, 130, SLIP, [2, 1.4, 1, 2.6, 0.42, 0.63], { tex: 'brush', tk: 0.5, lift: 3.4, edge: 1 }]
]) KIT.thing(id, { seed: 40 + W + q[0] * 10, box: [-3, -1, W + 1, H + 4] }, h => strip(h, W, H, col, q, o));
/* the plates of the ladder: two leaves without a bite, dark enough for whatever lies on them */
[[5, 2.1], [11, 0.7]].forEach(([z, w], i) => KIT.thing('hud.plate.' + (i + 1), { seed: 60 + i, box: [-20, -20, 20, 20] }, h => { const p = []; for (let k = 0; k < 16; k++) { const a = (z + 22.5 * k) * K.D, r = 18.9 + Math.sin(a * 2 + w) * 0.7 + (K.hash(k, z) - 0.5) * 1.5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } h.piece(p, T.pad, { v: 0.05, lift: 2.4, edge: 0.9, ek: 0.34, soft: 0.45, amp: 0.2 }); }));
/* a tadpole, from the side, once ever: that is how ancient Egypt wrote a hundred thousand. He is busy with being a number */
KIT.thing('hud.tadpole', { seed: 12, box: [-24, -23, 40, 23] }, h => {
  const G = '#7d8a3c', F = '#a9b066';
  h.piece([[2, -9], [11, -13.4], [20, -12.6], [30, -6.4], [39.6, 3.4, 1], [30, 5.8], [20, 8.4], [11, 9.6], [3, 9]], F, { v: -0.2, lift: 1.4, tk: 0.5 }); // the fin goes all the way round the tail, and is thinner paper. It ends in one point: with two he is a fish
  h.piece([[4, -5.6], [14, -4.8], [25, -1.4], [35.4, 2.4, 1], [25, 2.8], [14, 4.6], [4, 7]], G, { v: -0.35, lift: 0.9 });
  const b = h.piece([[-21, 1], [-19.4, -7.6], [-12, -13.6], [-1, -14.6], [9, -10], [13.6, -1], [10.4, 8], [1, 13.4], [-11, 13], [-19, 8.4]], G, { v: 0.15, lift: 2.4, edge: 0.9 });
  h.on(b, () => { h.flat([[-26, 7], [-12, 7.6], [0, 6.4], [9, 2], [20, 2], [20, 22], [-26, 22]], '#cdbf88', { v: -0.3 }); h.flat([[0, -20], [5, -11], [8, -2], [20, -3], [20, -20]], G, { v: 0.5 }); });
  h.flat(ell(-10.4, -4.2, 3.7, 3.7, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }); h.piece([[-15.4, -4.2, 1], [-14.4, -8.4], [-10.2, -9.6], [-6, -7.8], [-5.2, -3.6, 1]], G, { v: 0.4, lift: 0.8, edge: 0.4 }); // his lid
  h.slit([[-20, 3.6], [-16.4, 4.8], [-12.4, 4.4]], 1.7); });
})(typeof self !== 'undefined' ? self : globalThis);
