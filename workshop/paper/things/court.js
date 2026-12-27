/* THE COURT AND WHOEVER ARRIVES (PLAN.md 3.31; js/court.js, js/arrivals.js). They themselves are the animals people know (things/kin-*.js); here is what is round them for a moment.

     court.under  court.collar     the water round the neck of somebody who swims: it lies in front of him, and is white where he pushes it.        100 = half as wide as he is there, (0, 0) the line of the water
     court.hill       what you took the goliath for: a knoll with grass on it, and a daisy. Its eyes are its own (court.look): half open, and open
                      100 = the size of the goliath (q.size), (0, 0) his feet
     court.swell      the mud before somebody comes out of it, in four pictures                    100 = the size of whoever is in there                       */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, { D, rng, hash, lerp } = K;
const wavy = (from, to, y, n, much, seed) => { const r = rng(seed), out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([lerp(from, to, t), y(t) + (r() - 0.5) * much]); } return out; };

/* ================= the collar ================= */
const COLLAR = [[104, 25, 1], [100, 27, 2], [107, 23, 3]];
// what one sees of him under the water: one flat tint, and it lies behind him
KIT.thing('court.under', { seed: 4, box: [-112, -22, 112, 42] }, h => { h.flat(K.ell(-3, 9, 98, 27, 0, 17), '#0b3a42', { a: 0.4, tk: 0.3 }); });
KIT.thing('court.collar', { seed: 5, box: [-120, -16, 120, 44], frames: COLLAR.map((q, i) => ({ i })) }, (h, o) => { const [w, d, s] = COLLAR[o.i || 0], r = rng(40 + s);
  const low = [], top = [], n = 15, big = 9 + 2 * r(); for (let i = 0; i <= n; i++) { const a = Math.PI * (0.015 + 0.97 * i / n), t = Math.sin(a), x = Math.cos(a), end = i === 0 || i === n; low.push([x * w * (1 + 0.02 * (r() - 0.5)), t * d + (end ? 0 : 2.6 * (r() - 0.5)), end ? 1 : 0]); top.push([x * w * (end ? 1 : 0.965 - 0.02 * t), t * d - (end ? 0.6 : (0.34 + 0.66 * Math.pow(t, 1.5)) * big * (0.72 + 0.5 * r())), end ? 1 : 0]); }
  h.piece([...low, ...top.reverse()], '#dcebdc', { flat: 1, lift: 1.9, edge: 0.9, tex: 'chalk', tk: 0.4, torn: 0.5 });
  // and two crumbs that have come off it
  for (const [x, y, l, t] of [[-w * 0.86, 15 + s, 15, -24], [w * 0.8, 18 - s, 12, 28]]) h.at(x, y, 1, t).piece([[-l, 0, 1], [-l * 0.2, -2.6], [l, -0.6, 1], [l * 0.1, 2.4]], '#dcebdc', { flat: 1, lift: 1.1, edge: 0.6, tk: 0.3 }); });

/* ================= the hill ================= */
const GREEN = { D: '#3f6b45', M: '#55834d', L: '#7a9f57', H: '#9db968' };
const blade = (h, x, y, l, bend, w, col) => h.piece([[x - w, y + 5], [x - w * 0.75 + bend * 0.3, y - l * 0.5], [x + bend, y - l, 1], [x + w * 0.8 + bend * 0.4, y - l * 0.46], [x + w, y + 5]], col, { lift: 1, edge: 0.7, tex: 'chalk', tk: 0.5 });
KIT.thing('court.hill', { seed: 9, box: [-118, -112, 118, 14] }, h => {
  // the tuft behind the crown first
  for (const [x, y, l, b] of [[-20, -72, 15, -5], [-13, -74, 20, 3], [44, -64, 15, 6]]) blade(h, x, y, l, b, 2.6, GREEN.D);
  const p = h.piece([[-112, 12, 1], [-106, -8], [-92, -24], [-72, -34], [-58, -54], [-42, -68], [-20, -71], [2, -77], [24, -72], [42, -69], [58, -56], [70, -37], [92, -22], [106, -6], [111, 12, 1]], GREEN.M, { lift: 2.6, torn: 1, tex: 'brush', tk: 1.4 });
  h.on(p, () => {
    // the side away from the lamp, and the side towards it
    h.flat([[-130, 30], [-130, -50], [-84, -34], [-66, -20], [-70, -4], [-40, 6], [-30, 30]], GREEN.D, { a: 0.9, tex: 'brush' });
    h.piece([[8, -84], [60, -70], [120, -30], [120, 2], [92, -4], [74, -16], [56, -36], [34, -52], [14, -60]], GREEN.L, { lift: 0.8, edge: 0.6, tex: 'brush' });
    // two sheets that fold over, and could be brows
    h.piece([[-52, -66], [-20, -66], [-16, -58], [-30, -55], [-48, -56], [-58, -52]], GREEN.D, { lift: 0.6, edge: 0.5, tex: 'chalk' });
    h.piece([[22, -66], [54, -66], [60, -52], [48, -57], [32, -56], [20, -59]], GREEN.M, { lift: 0.6, edge: 0.6, tex: 'chalk' });
    for (const [x, y, r, s] of [[-74, -10, 9, 0], [-8, -30, 11, 20], [26, -14, 8, 0], [84, 2, 10, 0], [-34, -4, 6, 10]]) h.dab(x, y, r * 1.5, r * 0.6, s, x > 0 ? GREEN.H : GREEN.L, { flat: 1, tk: 0.5, a: 0.55 });
  });
  for (const [x, y, l, b, c] of [[-60, -48, 13, -4, 'L'], [-54, -52, 17, 2, 'M'], [-4, -72, 14, -4, 'L'], [62, -46, 14, 5, 'H'], [68, -41, 18, 8, 'L'], [-92, -20, 12, -5, 'M'], [94, -18, 13, 5, 'H'], [30, -70, 12, 3, 'H']]) blade(h, x, y, l, b, 2.5, GREEN[c]);
  // and a daisy
  root.ICONS.daisy(h, 15, -97, 9, { stalk: [[11, -70], [13, -84]], turn: 8 });
});
// Two eyes in a hill. He looks at you: to the right, or with left: 1 to the left
KIT.thing('court.look', { seed: 11, box: [-52, -76, 54, -44], frames: [{ k: 0 }, { k: 1 }, { k: 1, left: 1 }] }, (h, o) => { const s = o.left ? -1 : 1; for (const [x, y, rx, ry] of [[-35, -58, 9.4, 8.8], [36.6, -59, 9.7, 9]]) {
  h.hole(K.ell(x, y, rx, o.k ? ry : ry * 0.42, 0, 13), k => { k.flat(K.ell(x, y, rx * 1.2, ry * 1.2, 0, 12), '#c99a3d', { tex: 'sponge', tk: 0.4 }); k.flat(K.ell(x + s * 3, y + 0.5, rx * 0.56, ry * 0.42, 0, 11), '#17241c', { tk: 0.2 }); if (o.k) k.flat([[x - 16, y - 16], [x + 16, y - 16], [x + 16, y - ry * 0.42], [x - 16, y - ry * 0.3]], GREEN.D, { tex: 'chalk' }); }, { col: '#22301f', deep: 1.4, rim: GREEN.H }); } });

/* ================= the mud swells ================= */
const MUD = { D: '#4b3a2a', M: '#6a5340', L: '#836a50' }, HIGH = [11, 22, 35, 50];
KIT.thing('court.swell', { seed: 15, box: [-82, -60, 82, 18], frames: HIGH.map((q, i) => ({ i })) }, (h, o) => { const H = HIGH[o.i === undefined ? 3 : o.i], s = o.i || 0, f = 1 - s * 0.03;
  const p = h.piece([[-76 * f, 4], [-58 * f, -3 - H * 0.08], [-38 * f, -H * 0.42], [-21, -H * 0.86], [-3 + s, -H], [16, -H * 0.9], [36 * f, -H * 0.5], [55 * f, -H * 0.12 - 3], [77 * f, 3], [50, 12], [4, 15], [-46, 12]], MUD.D, { lift: 2.2, tex: 'chalk', tk: 0.9 });
  h.on(p, () => { h.piece([[2, -H * 1.2], [30, -H * 1.1], [90, -4], [80, 10], [44, 4], [26, -H * 0.24], [12, -H * 0.6]], MUD.M, { lift: 0.7, edge: 0.6, tex: 'chalk' }); h.flat([[-90, 8], [-40, 5], [10, 8], [90, 5], [90, 30], [-90, 30]], MUD.M, { tex: 'chalk', a: 0.8 }); });
  // it cracks where it is stretched
  if (s > 1) h.slit([[-14, -H * 0.8], [-8, -H * 0.56], [-15, -H * 0.36], [-9, -H * 0.16]], 1.5 + s * 0.5, { col: '#33271c' }); if (s > 2) h.slit([[17, -H * 0.7], [24, -H * 0.5], [21, -H * 0.3]], 2, { col: '#33271c' }); });
})(typeof self !== 'undefined' ? self : globalThis);
