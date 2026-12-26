/* THE SCREEN: who sits where, painted back to front. What stands still (place) can be baked once for every hour of the day;
   frogs, flies, tongue, Moon and letters are drawings of their own (pics.js, sprite).
     PICS.screen({ S, light: 'evening' | 'day' | 'night' })   840 x 800 css px
     PICS.close({ S, light })                                 800 x 800: the same moment from close by */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { Hand, Light, Sheets } = K, W = 840, H = 800, DARK = '#06151b';
// a light says what becomes of the colours of the animals; the place itself is cut from other paper (pond.js, SETS)
const LIGHTS = { evening: {},
  day: { gloom: 0.4, lamp: '#fff6d6', night: '#2a5a64', haze: '#b4d5cc', lit: 0.14, gain: 0.1, dim: 0.4, haz: 0.45, shade: [16, 44, 54], sa: 0.42 },
  night: { gloom: 0.8, lamp: '#e6ebc8', night: '#0a1a26', haze: '#1f454e', lit: 0.12, gain: 0.2, dim: 0.6, amb: 0.3, haz: 0.5, shade: [2, 8, 12], sa: 0.6 } };
const MOON = [664, 176, 0.84], YOU = [414, 700, 1.9];
// the catch: from behind the lower lip, between the eyes, out into the dark beside the Moon's lower rim. Beside his right eye it is at its narrowest, so that the eye has air. In the toad's units
const CATCH = { path: [[-4, -14], [-0.5, -35], [5.7, -58.3], [7.5, -77.1], [7.2, -98.5], [1, -120.4], [-7.5, -142], [-10.4, -160], [-5.4, -177], [6.6, -190.4], [24, -198.6], [46.6, -203.6]], width: [80, 44.6, 29.1, 22.7, 16.7, 16.2, 16.6, 17.6, 19, 22.4, 30, 36], fly: 'caught', flyk: 0.68, rise: 15 };
/* the seating plan, from the far shore to the front: [drawing, x, y, size, { pad: [x, y, rx, ry, how it is cut], far 0..1, gloom 0..1, floor: width of the shadow under it }].
   Whoever sits further from the Moon sits in more gloom, and all of them in more than he does: it is evening, and he is the one who is lit */
const SEATS = [
  ['common3', 142, 454, 0.5, { gloom: 0.26, pad: [142, 456, 58, 10, { ribs: 5, cut: 160, deep: 0 }], far: 0.2 }], // the committee on the far shore: one asleep,
  ['common1', 256, 457, 0.53, { gloom: 0.17, pad: [256, 459, 52, 10, { ribs: 5, cut: 20, deep: 0 }], far: 0.2 }], // one who has been told to look up,
  ['common2', 702, 455, 0.52, { gloom: 0.1, pad: [654, 459, 107, 13, { ribs: 7, cut: 200, deep: 0 }], far: 0.2 }], // one with a fly on his head,
  ['common0', 612, 459, 0.55, { gloom: 0.07, far: 0.14 }], // and the chairman
  ['dart1', 124, 507, 0.42, { gloom: 0.20, pad: [120, 522, 128, 23, { ribs: 8, cut: 206, deep: 1 }], far: 0.08, floor: 60 }], // a gang of three on one pad, and air between them
  ['dart0', 44, 519, 0.45, { gloom: 0.24, far: 0.04, floor: 60 }], ['dart2', 200, 527, 0.48, { gloom: 0.14, floor: 60 }],
  ['peeper1', 54, 597, 0.55, { gloom: 0.25, pad: [52, 602, 60, 16, { ribs: 7, cut: 150, deep: 1 }] }], // not convinced
  ['peeper0', 172, 606, 0.58, { gloom: 0.19, pad: [172, 612, 66, 18, { ribs: 7, cut: 60, deep: 1 }] }], // the tenor
  ['redeye0', 638, 550, 0.72, { gloom: 0.13, pad: [638, 558, 72, 18, { ribs: 7, cut: 100, deep: 1 }] }], // sits for a portrait
  ['redeye1', 804.4, 470, 0.7, { gloom: 0.13, rot: -4.1, stem: [818, 660, 796, 354], floor: 0 }], // went up for the view, and the reed feels it
  ['bull0', 745, 690, 0.99, { gloom: 0.15, pad: [742, 698, 128, 34, { ribs: 10, cut: 77, deep: 2 }], floor: 100 }], // the wrestler
  ['surinam0', 110, 728, 0.78, { gloom: 0.25, rot: -4, floor: 0, wet: [114, 743, 56, [[-1.3, -1, 0.7, 3], [0.1, 2.4, 1.3, 4], [1.3, -3, 0.6, 3], [-0.6, 6, 0.9, 3.4]]] }],
  ['you'],
  ['peeper2', 233, 773, 0.55, { gloom: 0.2, pad: [238, 775, 53, 12, { ribs: 6, cut: 250, deep: 2 }] }], // front row: from down here one sees best
  ['bull1', 631, 777, 0.86, { gloom: 0.14, floor: 0, wet: [634, 779, 48, [[-0.9, -0.2, 0.9, 3.6], [0.4, 0.3, 1.2, 4.4], [1.4, -0.3, 0.8, 3.4], [-0.2, 1.8, 1.5, 3.8], [0.8, 2.6, 0.7, 3], [-1.1, 1.5, 0.5, 2.6]]] }],
  ['redeye2', 783, 762, 0.7, { gloom: 0.17, pad: [781, 768, 57, 14, { ribs: 7, cut: 30, deep: 2 }], floor: 70 }]]; // has seen it all
/* they come out of the willow one by one, pass the big one, who has not noticed yet, and thicken to a cloud beside the Moon: [drawing, x, y, size (1 = 100 px), turn, turned round, coat] */
const FLIES = [['rub', 208, 236, 1.04, -4, 0, 'BLUE'], ['arms', 400, 224, 0.57, 6, 0, 'GREEN'], ['side', 322, 174, 0.55, -10, 0, 'GREEN'], ['turn', 440, 128, 0.55, 4, 1, 'BLUE'], ['up', 474, 184, 0.47, 34, 0, 'BLUE'], ['back', 100, 292, 0.5, -8, 0, 'GREEN'], ['dive', 553, 84, 0.5, 12, 0, 'BLUE'], ['loop', 767, 256, 0.5, 6, 0, 'GREEN'],
  ['mite0', 507, 108, 0.29, 10, 0, 'BLUE'], ['mite1', 500, 66, 0.3, -14, 0, 'GREEN'], ['mite2', 541, 134, 0.27, 30, 0, 'BLUE'], ['mite3', 530, 39, 0.26, 8, 0, 'BLUE'], ['mite0', 577, 44, 0.24, -12, 0, 'GREEN'], ['mite2', 577, 121, 0.25, -24, 0, 'GREEN'], ['mite4', 468, 82, 0.28, -6, 0, 'GREEN'], ['mite4', 330, 282, 0.3, 8, 1, 'BLUE'], ['mite1', 62, 206, 0.28, -6, 0, 'BLUE']];
// everything that does not move
function place(h, light) { const P = root.POND, on = seed => h.at(0, 0, 1, 0, { seed }); P.use(light);
  P.sky(on(11), { moon: MOON }); root.MOON.moon(h.at(...MOON, 0, { seed: 12 }), { col: P.T.moon });
  P.dusk(on(10)); P.trees(on(13)); P.poplars(on(20)); P.willow(on(14)); P.bank(on(15)); if (P.T.on) P.lamplight(h, 183, 404, 0.9); P.house(on(16), 176, 404, 0.9); P.cow(h.at(0, 0, 1, 0, { seed: 17, far: 0.12 }), 346, 419, 0.42);
  P.water(on(18)); P.road(on(19)); }
function family(h) { const P = root.POND, F = root.FAMILY, T = P.T;
  for (const [n, x, y, k, a] of SEATS) {
    if (n === 'you') { // his own pad, and his shadow on it
      P.pad(h, 418, 716, 218, 56, { cut: 118, ribs: 13, deep: 2, rim: 5 }); h.flat([[204, 704], [238, 734], [296, 752], [370, 758], [442, 752], [566, 728], [600, 706], [560, 690], [260, 690]], DARK, { a: 0.4, tk: 0 });
      root.YOU.strike(h.at(...YOU, 0, { seed: 21 }), { tongue: CATCH }); P.pad(h, 372, 783, 38, 8.6, { ribs: 6, cut: 200, deep: 2 }); P.lily(h, 368, 780, 0.7); continue; }
    if (a.pad) P.pad(h, ...a.pad); if (a.floor !== 0) h.flat(K.ell(x - 5 - k * 6, y + 1 + k * 3, k * (a.floor || 84), k * (a.floor || 84) * 0.13, 0, 16), DARK, { a: 0.34, tk: 0 });
    F[n](h.at(x, y, k, a.rot || 0, { seed: Math.round(x * 3 + y), far: a.far || 0, gloom: (a.gloom || 0) * (h.light.gloom === undefined ? 1 : h.light.gloom) }), a.stem ? { stem: () => P.bulrush(h, ...a.stem, { k: 1.1, bend: 0, w: 1.3 }) } : {}); // the reed goes through him
    if (n === 'common2') root.FLY.walk(h.at(704, 393, 0.4, -4)); if (a.wet) P.ripples(h, a.wet[0], a.wet[1], a.wet[2], T.water[2], { list: a.wet[3] }); } }
function words(h) { const P = root.POND, w = root.LETTERS.word, [ink, ink2] = P.T.words, e = w(h, 32, 86, 56, '24,180', ink, { seed: 5, flat: 1 }); w(h, e + 14, 86, 42, 'flies', ink, { seed: 9, flat: 1, dot: (x, y) => root.FLY.dot(h.at(x + 0.6, y - 9, 0.26, 0, { seed: 7 }), { col: ink }) }); // the dot of the i has sat down there by itself
  w(h, 34, 120, 23, '312 a second', ink2, { seed: 4, lift: 2, air: 9, flat: 1 }); P.button(h, 758, 38, 19, 'sound'); P.button(h, 806, 38, 19, 'menu'); }

function screen(o = {}) { const S = o.S || 4, c = Sheets.canvas(W * S, H * S), g = c.getContext('2d'), light = o.light || 'evening', h = new Hand(g, new Light(LIGHTS[light]), { seed: 3 }), P = root.POND; g.scale(S, S);
  place(h, light); family(h); root.REEDS.left(h.at(0, 0, 1, 0, { seed: 31 })); root.REEDS.right(h.at(0, 0, 1, 0, { seed: 32 }));
  for (const [n, x, y, k, rot, flip, coat] of FLIES) root.fly(h.at(x, y, k, rot, { flip, seed: x }), n, { coat: root.FLYCOAT[coat] }); words(h); return c; }

/* the same moment from close by: 800 x 800. The place is the same place, 1.62 times as large; only the Moon has come a little nearer, but she does that */
const NEAR = { z: 1.62, dx: -318, dy: -196, moon: [724, 142, 1.31], you: [338, 838, 3.72], flies: [['arms', 118, 214, 1.06, 6, 0, 'GREEN'], ['side', 226, 92, 0.86, -8, 0, 'BLUE'], ['mite1', 58, 84, 0.44, -10, 0, 'GREEN'], ['mite0', 306, 30, 0.4, 8, 0, 'BLUE'], ['mite2', 268, 214, 0.36, 26, 0, 'BLUE'], ['mite3', 30, 300, 0.42, -8, 0, 'BLUE']],
  tongue: { path: [[-4, -14], [-0.5, -35], [4.9, -54.4], [8.4, -79.1], [5, -98.7], [-4, -115.4], [-9.6, -130.4], [-5.6, -144.6], [8, -154.4], [29.4, -160]], width: [80, 44.6, 31.8, 20.8, 16.7, 16.6, 17.8, 20.4, 27.4, 36], fly: 'caught', flyk: 0.68, rise: 24, low: 1.6 } };
function close(o = {}) { const S = o.S || 4, c = Sheets.canvas(800 * S, 800 * S), g = c.getContext('2d'), light = o.light || 'evening', h = new Hand(g, new Light(LIGHTS[light]), { seed: 5 }), P = root.POND, T = P.use(light), { z, dx, dy, moon, you, flies, tongue } = NEAR, far = seed => h.at(dx, dy, z, 0, { seed, thick: 1.4, lift: 1.4 }), near = seed => h.at(0, 0, 1, 0, { seed, thick: 1.4, lift: 1.6 }); g.scale(S, S);
  P.sky(near(11), { moon: [moon[0], moon[1]], z: 1.7 }); root.MOON.moon(h.at(...moon, 0, { seed: 12, thick: 1.4, lift: 1.4 }), { col: T.moon });
  P.dusk(far(10)); P.trees(far(13)); P.poplars(far(20)); P.bank(far(15)); P.cow(far(17).at(0, 0, 1, 0, { far: 0.12 }), 588, 417, 0.42); P.water(far(18)); P.road(far(19));
  P.pad(near(22), 690, 580, 120, 17, { ribs: 7, cut: 200, deep: 0 }); root.FAMILY.common0(h.at(704, 582, 0.84, 0, { seed: 40, far: 0.12, thick: 1.1, lift: 1.2 }));
  P.pad(near(23), 60, 640, 120, 22, { ribs: 8, cut: 20, deep: 1 }); root.FAMILY.dart2(h.at(74, 640, 0.86, 0, { seed: 41, gloom: 0.06, thick: 1.1, lift: 1.2 }));
  for (const [n, x, y, k, rot, flip, coat] of flies) root.fly(h.at(x, y, k, rot, { flip, seed: x, thick: 1.2 }), n, { coat: root.FLYCOAT[coat], high: 6 + k * 8 });
  root.YOU.strike(h.at(...you, 0, { seed: 21, thick: 1.8, lift: 1.9 }), { tongue }); return c; }
Object.assign(root.PICS, { screen, close }); Object.assign(root, { LIGHTS, SCENE: { SEATS, FLIES, MOON, YOU, CATCH, NEAR, place, family, words } });
})(typeof self !== 'undefined' ? self : globalThis);
