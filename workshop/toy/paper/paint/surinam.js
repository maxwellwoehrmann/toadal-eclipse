/* A SURINAM TOAD. As flat as a tray, or as a dead leaf that somebody gave eyes: two black beads at the front rim and under them one long pale lip right across. Handlebars for arms with a star on every
   finger, two enormous fans for feet, and a houseful on her back. She floats; (0, 0) is the water under the tip of her nose, and she is seen from about 30 degrees above.
     surinam0  the mother. One of the lids has lifted: somebody is up early, and holds it himself                                                                                                   */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell, band, D } = K, { fingers, sheet, arm } = root.LIMBS, { put, limb } = root.KIN, F = root.FAMILY;
const P = { S: '#8c6a50', L: '#b9916a', M: '#5b4336', J: '#ecd9b4', W: '#75525a', T: '#dcbc8e', E: '#6e503f' };
/* a hind foot: five long pale toes and dark skin between them, scalloped like an umbrella */
function fan(h, x, y, a, l, spread, v) { const q = h.at(x, y, 1, a), n = 5, tips = [], pts = [[-4, -6]];
  for (let i = 0; i < n; i++) { const b = (i / (n - 1) - 0.5) * spread, r = l * (0.84 + 0.22 * Math.sin((i + 0.7) / n * Math.PI)); tips.push([Math.cos(b * D) * r, Math.sin(b * D) * r]); if (i) { const m = ((i - 0.5) / (n - 1) - 0.5) * spread; pts.push([Math.cos(m * D) * l * 0.78, Math.sin(m * D) * l * 0.78]); } pts.push([...tips[i], 1]); } pts.push([-4, 6]);
  put(q, pts, P.W, v, 1.6); tips.forEach((t, i) => q.piece(band([[-2, (i - 2) * 1.7], [t[0] * 0.55, t[1] * 0.52 + (i - 2) * 0.6], [t[0] * 1.04, t[1] * 1.04]], [3.6, 2.8, 1.7], { ends: [1, 1] }), P.T, { v: v + 0.1, lift: 0.7, edge: 0.3, tk: 0.2 })); }
const HAND = [[158, 27, 4.6, 3, -10], [122, 33, 4.6, 3, -5], [86, 34, 4.6, 3, 0], [48, 27, 4.6, 3, 8]];
F.surinam0 = (h, o = {}) => {
  // everything that lies behind: fans, thighs
  fan(h, -62, -50, 190, 50, 80, -0.1); fan(h, 65, -53, -11, 50, 82, 0.25);
  put(h, [[-34, -60], [-50, -66], [-66, -61], [-72, -51], [-62, -42], [-40, -42]], P.S, -0.35, 1.8); put(h, [[38, -63], [54, -69], [69, -64], [75, -54], [65, -45], [44, -45]], P.S, 0.12, 1.8);
  // handlebars, and at their ends pale hands with a star on every finger
  limb(h, [[-42, -28], [-66, -31], [-80, -21], [-80, -3]], [15, 14, 12, 8.4], null, P.S, -0.18, { lift: 1.8, shade: 0.3 }); limb(h, [[44, -30], [69, -34], [84, -24], [85, -6]], [15, 14, 12, 8.4], null, P.S, 0.25, { lift: 1.8, shade: 0.3 });
  put(h, sheet(fingers(-80, -1, HAND, 'star', { palm: 5.4 })), P.T, -0.05, 1.4); put(h, sheet(fingers(85, -4, [[16, 25, 4.6, 3, 10], [52, 32, 4.6, 3, 6], [90, 35, 4.6, 3, 0], [126, 29, 4.6, 3, -6]], 'star', { palm: 5.4 })), P.T, 0.28, 1.4);
  // the lower jaw: one long pale lip, right across
  const j = put(h, [[-45, -15, 1], [-40, -5], [-24, 3.4], [-7, 7.4], [9, 7.6], [26, 4], [41, -4], [46, -15, 1], [0, -14]], P.J, 0.1, 2.4, { tex: 'chalk' }); h.on(j, () => h.flat([[-60, -6], [-38, -3], [-22, 2], [-5, 4.8], [11, 4.8], [30, 1.6], [48, -6], [60, 16], [-60, 16]], P.J, { v: -0.34, tex: 'chalk' }));
  // the tray: head and body in one piece, square behind, ragged at the corners of the mouth, thorns along the edge
  const b = put(h, [[-6, -72], [10, -72], [27, -69.6], [40, -63.6], [46.6, -56, 1], [48.6, -54], [50, -46], [50, -39, 1], [52.6, -37.6], [53.6, -30], [55.6, -25, 1], [49, -23], [48, -19.6], [54, -14.6, 1], [46.4, -14], [39, -8], [28, -2.6], [15, 0.6], [7, 1.4, 1], [-6, 1.2, 1], [-14, 0.4], [-27, -3], [-38, -8.6], [-45.6, -14.4], [-53, -15.4, 1], [-47.4, -20.4], [-48.4, -24], [-54.6, -26.4, 1], [-52.4, -32], [-51.4, -39], [-48.6, -40, 1], [-49, -47], [-47.6, -54.6], [-45, -56.4, 1], [-38, -64], [-24, -69.8]], P.S, 0.42, 3.4, { turn: 18, soft: 0.34 });
  h.on(b, () => { // a raised rim and a flat back inside it: that is what makes a tray of her
    h.flat([[-6, -67.6], [10, -67.6], [26, -65], [37, -58.6], [42.6, -48], [44, -36], [44, -24], [35, -13.6], [20, -6.6], [6, -4], [-6, -4.2], [-20, -7], [-34, -14.6], [-43, -25], [-43.4, -36], [-42, -47], [-35.4, -58], [-23, -65]], P.S, { v: -0.12 });
    h.flat([[-80, 10], [-80, -100], [-30, -78], [-35, -56], [-38, -36], [-34, -22], [-20, -10], [-5, -3], [0, 10]], P.S, { v: -0.42 });
    for (const [q, v] of [[[[-33, -27], [-22, -31], [-13, -26], [-17, -20], [-28, -19]], 0.25], [[[6, -25], [16, -29], [24, -24], [15, -17], [8, -19]], 0.3], [[[31, -44], [40, -46], [41, -34], [34, -33]], 0.3], [[[-6, -14], [3, -15.6], [5, -11], [-3, -9]], 0.3]]) h.flat(q, P.M, { v, a: 0.55, tk: 0.5 }); });
  // lids, close as blackberries, in rows that bend with the back. One of them stands open
  for (const [x, y, r] of [[-25, -61, 4.8], [-12.6, -63.4, 5], [0, -64.4, 5], [12.6, -63.8, 5], [25, -61.4, 4.8], [-32, -52.4, 4.8], [-19, -54.6, 5.4], [-5.6, -55.8, 5.6], [32, -52.6, 4.8], [-25.6, -45, 5], [-12, -46.8, 5.4], [26.6, -43.6, 5], [-32, -37.4, 4.4], [-18.6, -38.6, 5], [-5, -39.4, 5.2], [9, -38.8, 5], [22, -36, 4.4]]) { h.piece(ell(x, y, r, r * 0.62, 0, 12), P.E, { v: x > 8 ? 0.2 : -0.02, lift: 0.8, edge: 0.7, ek: 0.5, tk: 0.3, cut: 0 }); h.flat(ell(x - r * 0.12, y + r * 0.1, r * 0.6, r * 0.34, 0, 10), P.M, { v: x > 8 ? 0.1 : -0.1, cut: 0, tk: 0 }); }
  // somebody is up early. He has pushed the lid up with one hand, as one lifts the cover of a manhole, and looks out over the rim as far as his eyes: more is not called for yet
  { const u = h.at(0, 0, 1, 0, { seed: 88 }); h.n += 9; // (his own hand, so that every other cut on her stays the same)
    u.hole(ell(12, -49.4, 10.2, 6.6, 0, 16), null, { col: '#2a1a16', deep: 0, rim: P.L });
    limb(u, [[17.4, -47], [23, -52.4], [21.6, -60.6]], [3.6, 3.2, 2.6], null, P.L, 0.3, { lift: 0.8, shade: 0 });
    put(u, [[2.2, -47.4], [3.2, -52.4], [7, -56.6], [12, -58], [17, -56.8], [20.6, -52.6], [21.8, -47.4], [18, -43.9], [12, -42.6], [6, -43.9]], P.L, 0.2, 0.9);
    for (const [x, y] of [[7.4, -48.4], [16.6, -48.8]]) { u.flat(ell(x, y, 2.5, 2.3, 0, 10), P.J, { v: 0.1, cut: 0, tk: 0 }); u.flat(ell(x + 0.5, y - 0.2, 1.7, 1.8, 0, 9), C.black, { flat: 1, cut: 0, tk: 0 }); }
    u.at(10.4, -59.2, 1, -17).piece(ell(0, 0, 10.6, 3.6, 0, 12), P.E, { v: 0.45, lift: 2.2, edge: 0.7, ek: 0.5 });
    put(u, sheet(fingers(21, -61.6, [[196, 5.4, 1.7, 1.3], [230, 5, 1.7, 1.3], [268, 4.2, 1.7, 1.3]], 'blunt', { palm: 1.6 })), P.T, 0.3, 0.5); }
  // two beads on the rim, far apart, and the nostrils at the very tip
  for (const [x, y] of [[-20, -9.6], [21.4, -10]]) { put(h, ell(x, y, 5, 4, 0, 12), P.L, x < 0 ? 0 : 0.3, 1, { cut: 0 }); if (h.shut) { h.slit([[x - 4.6, y], [x, y + 1.6], [x + 4.6, y - 0.2]], 1.7); continue; } h.flat(ell(x, y - 0.4, 3.1, 2.8, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }); h.flat(ell(x + 0.9, y - 1.4, 0.8, 0.7, 0, 6), P.J, { cut: 0, tk: 0 }); }
  for (const x of [-2.6, 4.2]) h.flat(ell(x, -2.4, 1.1, 0.8, 0, 7), C.black, { flat: 1, cut: 0, tk: 0 });
  h.slit([[-44, -12.6], [-38, -7.8], [-27, -2.2], [-14, 1.2], [0, 2.2], [15, 1.4], [28, -1.8], [39, -7.2], [45, -12.2]], 2.4, { w: t => Math.pow(Math.sin(Math.PI * t), 0.35) }); };
})(typeof self !== 'undefined' ? self : globalThis);
