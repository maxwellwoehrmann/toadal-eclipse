/* GARDEN. Parcel "garden": everybody's first picture, taken apart. The approved pond (kit/cut/pond.js, kit/cut/trees.js) in the layers in which the game slides, tints and cuts it.
   Two kinds of layers:
     PICTURES   what has a shape of its own: willow, poplars, hedge, pine, oak, alder, house, what is torn (the rest of the sun, the morning, the clouds), a star that lies in the water. They are here, and they are baked
     NUMBERS    what is only a large sheet: sky, the four rings behind the Moon, hills, meadow, tufts, and the outlines of all trees. They stand in garden.data.json, written by  node bake/garden-numbers.js  out of this
                file and the kit; garden-2.js lays them with plain canvas, at any size, in the paints of any hour (light.data.json, hours). What makes them paper is one grey tile: paper.roll, paper.sponge
   The names: garden.oak@dusk, @night, @dawn, @noon. Without an hour (sheet.js --on evening,night) a thing takes the hour of the light it is painted in.
   Units are those of the approved picture, 840 wide; a tree has its (0, 0) where it comes out of the grass, 404 in the approved picture. The house has units of its own */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, POND = root.POND, C = root.COLOURS, TREES = root.TREES, { ell, rng, lerp } = K, G = root.GARDEN = {};
G.HOURS = ['dawn', 'noon', 'dusk', 'night']; G.KITNAME = { dawn: 'dawn', noon: 'day', dusk: 'evening', night: 'night' };
G.FOOT = 404; // where the trees stand in the approved picture
const coats = Object.fromEntries(G.HOURS.map(n => [n, { hour: n }]));
/* every thing here is cut for the four hours, from the papers of the hour and in its light. s: how many units of the approved picture one of its own units is on a wide page. Shadow and cut edge are as long as they are there,
   whatever size it is baked at: they grow with the picture, or hills would lie higher than trees */
const coat = K.Hand.prototype.coat, grain = k => function (P, base, o = {}) { return coat.call(this, P, base, { ...o, big: (o.big || 1) * k }); }; // so does its grain
const as = (h, name, s, seed) => { const k = h.k / s; POND.use(name); return h.at(0, 0, 1, 0, { light: KIT.light(name), lift: k, thick: k, coat: grain(k), seed }); };
const cut = (id, o, s, f) => KIT.thing(id, { coats, ...o }, (h, a) => { const name = a.hour ? G.KITNAME[a.hour] : KIT.hourOf(h); return f(as(h, name, s, h.seed), POND.T, a, a.hour || G.HOURS.find(n => G.KITNAME[n] === name)); });
// what lies deeper than this nobody sees, the meadow is in front of it
const above = (h, y, f) => { const p = [[-900, -900, 1], [900, -900, 1], [900, y, 1], [-900, y, 1]].map(q => h.T(q)); h.on(h.path(p), () => f(h)); };

/* ================= 1. the trees ================= */
/* [name, x of its foot in the approved picture, seed, how to cut it]. The very same cuts: nobody has touched them. The hedge runs down into the grass on its left */
G.TREES = [['hedge', 570, 13, (h, T) => TREES.hedge(h, T)], ['alder', 812, 13, (h, T) => TREES.alder(h, T, 812, 404, 0.94)], ['pine', 640, 13, (h, T) => TREES.pine(h, T, 640, 404, 0.84)], ['oak', 734, 13, (h, T) => TREES.oak(h, T, 734, 404, 0.98)], ['poplars', 266, 20, (h, T) => TREES.poplars(h, T)], ['willow', 50, 14, (h, T) => TREES.willow(h, T)]];
for (const [n, x, seed, f] of G.TREES) cut('garden.' + n, { seed }, 1, (h, T) => above(h, 7, q => { const z = q.at(-x, -G.FOOT, 1, 0, { seed }); z.c = h.c; f(z, T); }));

/* ================= 2. the house ================= */
/* The approved house. Two things are new: its window with two panes has become two windows, for each of them is a switch, and what is lit is no longer painted into it. The house itself is dark; light is laid on it,
   window by window (garden.win.1, garden.win.2) and the open door with the light on the grass (garden.door). Units: its own, as in POND.house: 88 from the eaves to the post of the porch, (0, 0) the ground under its middle */
G.WIN = [[[-27.4, -19, 1], [-16.6, -19.6, 1], [-16.4, -7.4, 1], [-27.2, -7, 1]], [[-11.6, -19.7, 1], [-1.2, -20, 1], [-1.4, -8, 1], [-11.4, -7.6, 1]]]; G.DOOR = [[3.4, -18.6, 1], [13.8, -18.4, 1], [13.8, 0, 1], [3.4, 0, 1]];
const pane = { cut: 0, tk: 0.3 }, house = (id, f) => cut(id, { seed: 16 }, 1, f);
house('garden.house', (q, T, a, hour) => {
  const glass = { dawn: '#4f7a7a', noon: '#2c4654', dusk: '#1c3440', night: '#10212a' }[hour]; // glass shows the sky of the hour, a tone darker
  q.piece([[-31, 0, 1], [-32, -26, 1], [28, -27, 1], [29, 0, 1]], C.aubergine, { v: -0.1, lift: 3 }); q.piece([[-40, -22, 1], [-28, -50, 1], [24, -53, 1], [36, -23, 1], [0, -21]], C.rust, { v: 0.1, lift: 3, edge: 0.9 });
  q.piece([[10, -48, 1], [10, -64, 1], [20, -65, 1], [20, -48, 1]], C.rust, { v: -0.3, lift: 1.5 }); G.WIN.forEach(w => q.flat(w, glass, { flat: 1, ...pane })); q.flat(G.DOOR, '#7b4f3a', { v: -0.1, ...pane }); q.flat(ell(11.6, -8.6, 0.8, 0.8, 0, 6), '#d8c27c', { v: 0, cut: 0, tk: 0 });
  q.piece([[16, -22, 1], [48, -20, 1], [47, -17, 1], [16, -18, 1]], C.rust, { v: -0.1, lift: 1.4 }); q.piece([[43, -18, 1], [45.5, -18, 1], [45.5, 0, 1], [43, 0, 1]], C.aubergine, { lift: 1 }); });
// what is lit is lit in the same way at any hour, or a lamp would be duller at midnight than at tea time
const lit = (id, f) => KIT.thing(id, { seed: 16 }, h => f(as(h, 'evening', 1, 16), POND.T));
G.WIN.forEach((w, i) => lit('garden.win.' + (i + 1), q => q.flat(w, C.gold, { v: 0.4, ...pane })));
// somebody has left the door open, and the light lies on the grass as a door lies
lit('garden.door', (q, T) => { q.flat(G.DOOR, C.gold, { v: 0.1, ...pane }); q.flat([[3.4, 0.2, 1], [13.8, 0.2, 1], [9.4, 13.4, 1], [-6.4, 12.8, 1]], T.lamp || '#c99a3c', { tex: 'brush', cut: 0, a: 0.6 }); });
/* whoever has put it back on: head and shoulders, seen against the light, in a nightcap. Black paper, no face. (0, 0) is the middle of the window sill, in units of the house; the window cuts off whatever does not fit into it */
KIT.thing('garden.face', { seed: 4 }, h => { const q = { flat: 1, lift: 0, edge: 0, tk: 0, cut: 0 }; h.piece([[-5.4, 5, 1], [-5.2, -0.6], [-4.4, -2.6], [-2.3, -3.6], [-2.2, -4.4], [-3.5, -5.6], [-3.7, -7.4], [-2.9, -9.2], [-1.2, -10.4], [1, -10.6], [3, -9.7], [4.4, -7.4], [4.9, -4.6], [4.1, -4.3], [2.9, -6.2], [1.9, -7.4], [1.7, -5.6], [0.6, -4.4], [0.8, -3.4], [3, -2.4], [4, -0.4], [4.2, 5, 1]], '#12202a', q); });

/* ================= 3. what is torn ================= */
/* the rest of the sun, low on the left, and only at dusk. The three strips of POND.dusk, dot for dot, but they begin 280 units further to the left: a window can be much wider than the approved picture. (0, 0): the middle of the pond, 404 */
G.DUSK = [[[-300, 312], [-210, 318], [-110, 309], [-30, 313], [60, 306], [190, 311], [330, 318], [452, 330], [512, 338], [440, 344], [300, 342], [120, 338], [-30, 344], [-160, 342], [-300, 346]], [[-300, 334], [-190, 338], [-80, 331], [90, 326], [230, 330], [352, 338], [420, 344], [330, 352], [150, 354], [-30, 356], [-300, 357]], [[-300, 349], [-180, 346], [-60, 344], [80, 338], [200, 340], [318, 346], [398, 351], [320, 359], [120, 366], [-30, 368], [-300, 368]]];
KIT.thing('garden.dusk', { seed: 10, box: [-725, -104, 100, -34] }, h => { const z = as(h, 'evening', 1, 10); G.DUSK.forEach((pts, i) => z.at(-420, -G.FOOT, 1, 0, { seed: 10 + i }).piece(pts, POND.T.glow[i], { torn: 0.8, tex: 'roll', grain: 0, big: 2, tk: 0.5, lift: 2.4, edge: 0.6, ek: 0.2 })); });
/* the morning: the four strips of parcel light (LIGHT.STRIPS), the first two of them longer, so that they reach across a wide page. (0, 0): the middle of the pond, 404 */
G.MORNING = [[[-560, -66], [-470, -72], [-350, -88], [-210, -92], [-70, -106], [70, -117], [200, -112], [320, -98], [470, -92], [560, -84], [560, 20], [-560, 20]], [[-560, -40], [-470, -46], [-390, -52], [-270, -66], [-130, -76], [10, -90], [130, -94], [250, -83], [350, -68], [470, -58], [560, -50], [560, 24], [-560, 24]]];
KIT.thing('garden.morning', { seed: 61, box: [-520, -121, 520, -34] }, h => { const L = root.LIGHT, z = as(h, 'dawn', 1, 61); L.STRIPS.forEach(([col, pts], i) => z.at(0, 0, 1, 0, { seed: 61 + i }).piece(G.MORNING[i] || pts, col, { flat: 1, torn: 0.9, tex: 'roll', grain: 0, big: 2, tk: 0.5, lift: 2, edge: 0.6, ek: 0.24 })); });
/* four clouds, torn and not cut, for the game has four of them: long low strips that somebody has laid over each other, no wool. Pale: the game multiplies them with the paper of the hour (garden.data.json, clouds.paint), so one set
   does for all hours, for rain, and for whatever lies between. 100 = half as wide as the cloud (cloudAt() in js/backdrop.js), (0, 0) the middle of its lower edge */
const PALE = '#f1f2ec', cloud = (n, seed, sheets) => KIT.thing('cloud.' + n, { seed }, h => { const q = as(h, 'evening', 1.6, seed); sheets.forEach(([v, pts], i) => q.piece(pts, PALE, { torn: 0.75, tex: 'roll', grain: 0, big: 1.6, tk: 0.5, v, lift: i ? 3 : 6, edge: 1.2, ek: 0.4 })); });
cloud(1, 41, [[-0.3, [[-58, -10], [-44, -23], [-20, -31], [6, -36], [28, -32], [46, -24], [72, -20], [66, -8], [10, -4]]], [0.1, [[-100, 0], [-84, -8], [-56, -10], [-34, -19], [-4, -22], [18, -15], [44, -17], [62, -9], [88, -6], [100, 1], [62, 3], [0, 2], [-60, 4]]]]);
cloud(2, 42, [[-0.3, [[-20, -9], [4, -18], [36, -21], [60, -15], [86, -14], [100, -7], [70, -2], [10, -3]]], [0.1, [[-100, 1], [-90, -9], [-62, -13], [-40, -24], [-12, -25], [2, -14], [30, -10], [58, -7], [66, 1], [20, 4], [-40, 3]]]]);
cloud(3, 43, [[-0.3, [[-84, -13], [-60, -22], [-24, -21], [-2, -30], [26, -33], [40, -20], [30, -8], [-50, -5]]], [0.1, [[-72, 2], [-64, -8], [-30, -11], [-8, -9], [20, -20], [52, -22], [74, -12], [100, -8], [92, 2], [40, 4], [-20, 3]]], [0.35, [[-100, 3], [-86, -4], [-50, -5], [-22, 0], [-30, 5], [-70, 6]]]]);
cloud(4, 44, [[0.1, [[-100, 1], [-78, -8], [-48, -8], [-26, -20], [8, -27], [34, -21], [48, -11], [80, -10], [100, 0], [54, 4], [-10, 3], [-56, 5]]]]);

/* ================= 4. a star that has been knocked down ================= */
/* It has to be somewhere: a scrap of pale paper, seen lying down, half under water. It does not glow. Two pictures, the second a little deeper and paler (it breathes); (0, 0) is its middle, 100 = its width with the water round it */
KIT.thing('star.sunk', { seed: 6, frames: [{}, { low: 1 }], box: [-56, -22, 56, 22] }, (h, o) => { const q = as(h, 'evening', 0.4, 6), y = o.low ? 2 : 0;
  POND.sliver(q, -12, 13, 74, 5, '#4d8781', { edge: 0, lift: 0 }); q.piece([[-33, -2 + y, 1], [-9, -5 + y, 1], [3, -17 + y, 1], [11, -5 + y, 1], [35, -4 + y, 1], [17, 4 + y, 1], [21, 14 + y, 1], [-1, 7 + y, 1], [-22, 12 + y, 1], [-15, 3 + y, 1]], o.low ? '#a9b795' : '#cfcf9f', { v: 0, lift: 1.4, edge: 0.6, tex: 'chalk', tk: 0.4, soft: 0.2 });
  POND.sliver(q, 18, 8 + y * 0.5, 62, 4.6, '#7ba797', { edge: 0, lift: 0 }); });

/* ================= 5. the paper itself ================= */
/* One grey tile for every large sheet in the game: sky, hills, meadow, water, all eight ponds. Dye it once with the paint one needs (garden-2.js, G.paint), and a sheet is one fill. It is the kit's own paper: roll with level strokes, sponge
   with blots. roll is 300 x 200 units and is laid down turned over at its edges, four times, so that it joins; strokes do not mind. Blots do, one sees faces in them: sponge is 256 x 256 units, as large as the kit's own sheet of it, and
   simply goes on. What is baked round a tile does not belong to it */
G.TILES = { roll: [300, 200, 1], sponge: [256, 256, 0] };
for (const [n, big] of [['roll', 2.2], ['sponge', 1]]) KIT.thing('paper.' + n, { seed: 3, box: [0, 0, G.TILES[n][0], G.TILES[n][1]] }, h => as(h, 'evening', 1, 3).piece([[-60, -60, 1], [360, -60, 1], [360, 320, 1], [-60, 320, 1]], '#808080', { flat: 1, cut: 0, lift: 0, edge: 0, tex: n, grain: 0, big, tk: 1 }));
})(typeof self !== 'undefined' ? self : globalThis);
