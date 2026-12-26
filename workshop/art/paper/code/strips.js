/* TWO SHEETS TO SHOW, painted with the drawings of the game.
     PICS.strike()   one catch in six steps, him from the chest up, the same size in all of them, 1200 x 450 css px
     PICS.cast()     the seven kinds of the first life, large, on the plain colour of the pond, 1200 x 800 css px */
(function (root) {
'use strict';
const K = root.PAPERKIT, { Hand, Light, Sheets } = K, PICS = root.PICS;
/* what he does at each step. fly: the same blue bottle all the time: [drawing, x, y, size, turn] in his units, before it is stuck to anything */
const STEPS = [
  { open: 0, eyes: 'up', fly: ['arms', 29, -236, 0.68, 5] }, // he has seen it
  { open: 0.95, eyes: 'up', fly: ['arms', 29, -236, 0.68, 5], tongue: { path: [[-4, -15], [-0.5, -35], [6.4, -61.2], [7.6, -79.4], [1.6, -96], [-11, -111], [-18.6, -127], [-13, -143.4], [2, -151], [17, -157.6], [28, -170]], width: [80, 44.6, 28.6, 21.1, 17, 17, 18, 20, 24, 28.6, 32], rise: 10 } }, // half way: it goes for the fly like the end of a whip, in three bends, and the flat lobe comes last. Straight up it would be a stalk
  { open: 1, eyes: 'flat', tongue: { path: [[-4, -14], [-0.5, -35], [5.6, -57.9], [7.9, -80.4], [6.3, -97], [-2.7, -113.6], [-15, -132], [-21.6, -153], [-20.6, -174], [-11.6, -193], [3.4, -206.4], [20, -213.6], [36, -217.6]], width: [80, 44.6, 29.9, 21.1, 17, 16.4, 16.6, 17, 18, 19.6, 24, 31, 36], fly: 'caught', flyk: 0.68, rise: 15 } }, // stuck: the same fly, with quite another face
  { open: 0.97, eyes: 'flat', tongue: { home: 1, fly: 'caught', flyk: 0.45 } }, // home: the same tongue, short now, and the fly still on the front of it. Its brows have gone in under the upper lip already
  { open: 0, sunk: 1, wing: 1 }, // gone, but for a wing
  { open: 0, eyes: 'flat' }]; // nothing has happened
root.STEPS = STEPS;
PICS.strike = (o = {}) => { const S = o.S || 4, W = 1200, H = 450, n = STEPS.length, gap = 5, cw = (W - gap * (n + 1)) / n, c = Sheets.canvas(W * S, H * S), g = c.getContext('2d'), light = o.light || 'evening', P = root.POND, T = P.use(light), h = new Hand(g, new Light(root.LIGHTS[light]), { seed: 3 }), k = 1.37; g.scale(S, S);
  h.flat([[-9, -9, 1], [W + 9, -9, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], '#0c181b', { cut: 0, tk: 0.5 });
  STEPS.forEach((s, i) => { const x = gap + i * (cw + gap), X = x + cw * 0.482, Y = H + 1 * k, q = { tex: 'roll', grain: 0, big: 2.2, tk: 0.5, cut: 0, lift: 0 };
    g.save(); const F = new Path2D(); [[x + 0.6, gap + 0.4], [x + cw - 0.4, gap], [x + cw, H - gap - 0.5], [x, H - gap]].forEach((p, j) => (j ? F.lineTo(p[0], p[1]) : F.moveTo(p[0], p[1]))); F.closePath(); g.clip(F);
    h.piece([[x - 9, -9, 1], [x + cw + 9, -9, 1], [x + cw + 9, H + 9, 1], [x - 9, H + 9, 1]], T.sky[1], { ...q, edge: 0 }); h.at(0, 0, 1, 0, { seed: 5 }).piece(K.ell(x + cw * 0.96, 40, cw * 1.02, 236, 12, 26), T.sky[2], { ...q, cut: 1, turn: 13, lift: 2, edge: 0.8, ek: 0.2 });
    h.at(0, 0, 1, 0, { seed: 6 }).piece([[x - 9, H + 9, 1], [x - 9, 330], [x + cw * 0.3, 326], [x + cw * 0.7, 331], [x + cw + 9, 327], [x + cw + 9, H + 9, 1]], T.water[2], { ...q, cut: 1, turn: 6, lift: 1.2, edge: 0.9, ek: 0.24 });
    const t = h.at(X, Y, k, 0, { seed: 21, thick: 1.1 }); if (s.fly) { const [n2, fx, fy, fk, rot] = s.fly; root.fly(h.at(X + fx * k, Y + fy * k, fk * k * 0.98, rot, { seed: 8 }), n2, { coat: root.FLYCOAT.BLUE, high: 6 }); }
    root.YOU.draw(t, s); g.restore(); }); return c; };

/* the cast: [drawing, x, y of the ground, size, turn, width of the shadow on the floor] */
const CAST = [['FAMILY.redeye1', 1126, 258, 1.48, -4.4, 0], ['FAMILY.common1', 170, 232, 1.5, 0, 90], ['FAMILY.dart1', 452, 236, 1.5, 0, 84], ['FAMILY.peeper0', 768, 236, 1.48, 0, 92],
  ['FAMILY.common0', 184, 496, 1.32, 0, 112], ['YOU.sit', 578, 510, 1.74, 0, 118], ['FAMILY.surinam0', 972, 532, 1.22, 0, 0],
  ['FAMILY.peeper2', 144, 758, 1.36, 0, 82], ['FAMILY.redeye0', 418, 758, 1.42, 0, 100], ['FAMILY.dart2', 696, 760, 1.4, 0, 78], ['FAMILY.bull0', 1014, 762, 1.3, 0, 124]];
PICS.cast = (o = {}) => { const S = o.S || 4, W = 1200, H = 800, c = Sheets.canvas(W * S, H * S), g = c.getContext('2d'), light = o.light || 'evening', P = root.POND, T = P.use(light), h = new Hand(g, new Light(root.LIGHTS[light]), { seed: 3 }), get = p => p.split('.').reduce((a, b) => a[b], root); g.scale(S, S);
  h.piece([[-9, -9, 1], [W + 9, -9, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], T.water[2], { cut: 0, lift: 0, edge: 0, tex: 'roll', grain: 0, big: 2.2, tk: 0.5 }); h.flat([[-9, -9, 1], [W + 9, -9, 1], [W + 9, H + 9, 1], [-9, H + 9, 1]], T.water[2], { cut: 0, tex: 'roll', grain: 1.5, big: 3.3, tk: 0.5, a: 0.55 }); // two coats, so that no stroke comes twice
  CAST.forEach(([n, x, y, k, rot, w], i) => { const q = h.at(x, y, k, rot, { seed: 40 + i * 7, thick: 1.15, lift: 1.25 }); if (w) h.flat(K.ell(x - 8, y + 5, w * k, w * k * 0.1, 0, 26), '#06151b', { a: 0.3, tk: 0 }); get(n)(q, n === 'FAMILY.redeye1' ? { stem: () => P.bulrush(h, x + 46, 830, x - 13, 22, { k: 1.7, bend: 0, w: 2.7 }) } : {}); }); return c; };
})(typeof self !== 'undefined' ? self : globalThis);
