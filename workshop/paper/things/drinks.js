/* DRINKS. What he has in his hand when he goes by one of a few names (js/names.js). Units: it stands on (0, 0), and a pint is 100 high.
     drink.negroni   a low tumbler, one large piece of ice, a strip of orange        drink.beer   a pint mug with a head on it. Its handle is on his other side
     drink.latte     an iced latte in a tall glass: the milk below, the coffee sinking into it, two pieces of ice and a straw
     drink.clay      nor to drink: a ball of clay, with somebody's thumb in it. Two crumbs were left over
     drink.bicycle   a small bicycle with a basket, on its stand. It looks to the left, and one can see through its wheels
     drink.camera    a camera that takes film, and the film
     drink.gi        a karate suit, folded, with a black belt round it
     drink.capybara  not a drink: a very young capybara who sits there and looks to the left, with a satsuma on its head. frames: awake, and with its eye shut
     drink.fox       nor is this: a fox, asleep, with her nose under her tail. frames: her side goes up and down (0, 1, 2), and one ear has heard something
     drink.monstera  a small monstera in a clay pot, that stands beside him. Few leaves, and large ones, or nobody can see the slits on a telephone */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, C = root.COLOURS, { ell, band, ring } = K, chalk = { tex: 'chalk', tk: 0.4 }, GLASS = '#b9d0cd', PALE = '#dfe9df';

KIT.thing('drink.negroni', { box: [-44, -92, 48, 8], seed: 11 }, h => {
  const g = h.piece([[-35, -66, 1], [35, -67, 1], [30, -4, 1], [24, 1], [-24, 2], [-30, -3, 1]], GLASS, { v: 0.05, lift: 2.6, ...chalk }); // the glass
  h.on(g, () => { h.flat([[-40, -12], [40, -13], [40, 10], [-40, 10]], PALE, { v: 0.1, cut: 0.5, ...chalk }); for (const x of [-17, -2, 14]) h.slit([[x * 1.06, -10], [x * 0.94, 0]], 1.6, { col: '#7fa09f' }); // it has a heavy bottom
    const d = [[-29.6, -51, 1], [-10, -52.4], [12, -50.6], [30.4, -52, 1], [26.4, -14, 1], [-26, -13, 1]];
    h.flat(d, '#b8371f', { v: 0.05, cut: 0.6 }); h.flat([[-30, -51, 1], [-9, -52.4, 1], [-13, -13, 1], [-27, -13, 1]], '#d2562c', { v: 0.12, cut: 0.4 }); h.flat([[18, -51, 1], [31, -52, 1], [27, -13, 1], [12, -13, 1]], '#8f2a1b', { v: -0.1, cut: 0.4 }); });
  const i = h.piece([[-17, -59, 1], [9, -66, 1], [17, -40, 1], [-9, -32, 1]], '#e9a78c', { v: 0.1, lift: 1.6, edge: 0.8, ...chalk }); // the ice, with the drink showing through it
  h.on(i, () => { h.flat([[-20, -62], [9, -70], [12, -57], [-15, -50]], '#f3dcc6', { v: 0.15, cut: 0.5, ...chalk }); h.slit([[-12, -46], [-3, -49], [2, -44]], 1.4, { col: '#c9684b' }); });
  h.piece([[-33, -65, 1], [-36, -69], [0, -71], [36, -70], [34, -65, 1], [0, -66]], PALE, { v: 0.2, lift: 1.2, edge: 0.8, ...chalk }); // its rim
  const o = h.piece(band([[20, -48], [27, -62], [27, -76], [18, -84], [10, -80]], [5, 7.4, 7.4, 6.6, 3.4]), '#d9782f', { v: 0.12, lift: 2.2 }); // a strip of orange, over the rim
  h.on(o, () => h.flat(band([[14, -50], [21, -62], [21.6, -74], [16, -80], [8, -77]], [2.4, 2.8, 2.8, 2.4, 2]), '#eccb95', { v: 0.1, cut: 0.4 }));
});

KIT.thing('drink.beer', { box: [-62, -116, 42, 8], seed: 12 }, h => {
  h.piece(band([[-28, -70], [-46, -72], [-54, -58], [-52, -36], [-42, -24], [-28, -26]], [6, 6.4, 6.6, 6.4, 6, 5.6]), GLASS, { v: 0.02, lift: 2.4, ...chalk }); // the handle
  const g = h.piece([[-33, -88, 1], [33, -89, 1], [34, -40], [30, -3, 1], [22, 1], [-22, 2], [-30, -2, 1], [-34, -40]], GLASS, { v: 0.05, lift: 2.6, ...chalk });
  h.on(g, () => { h.flat([[-40, -8], [40, -9], [40, 10], [-40, 10]], PALE, { v: 0.1, cut: 0.5, ...chalk });
    h.flat([[-29, -90], [29, -90], [30, -40], [26.4, -10, 1], [-26, -9, 1], [-30, -40]], '#b8722b', { v: 0.05, cut: 0.6 }); h.flat([[-31, -90, 1], [-10, -90, 1], [-12, -40], [-9, -9, 1], [-26, -9, 1], [-30, -40]], '#d0903f', { v: 0.12, cut: 0.4 }); h.flat([[17, -90, 1], [32, -90, 1], [30, -40], [26.4, -10, 1], [15, -9, 1]], '#8f5320', { v: -0.1, cut: 0.4 });
    for (const [x, y] of [[-17, -58], [1, -59], [18, -57], [-16, -32], [2, -33], [17, -31]]) h.dab(x, y, 6.2, 8.8, 0, x < -10 ? '#dfa95c' : x < 10 ? '#cb8538' : '#a5652a', { v: 0.12, lift: 0.8, edge: 0.6 }); }); // the dimples
  const f = h.piece([[-37, -84], [-40, -96], [-31, -104], [-20, -105], [-11, -112], [4, -113], [14, -106], [27, -107], [38, -98], [38, -86], [31, -80], [23, -83], [19, -70], [13, -67], [8, -72], [5, -82], [-8, -79], [-20, -84], [-29, -79]], C.lily || '#f4eedb', { v: 0.12, lift: 2.6, ...chalk }); // the head, and it runs down in one place
  h.on(f, () => { h.flat([[-44, -90], [-24, -93], [0, -89], [22, -94], [44, -90], [44, -60], [-44, -60]], '#ddd0ae', { v: -0.05, cut: 0.4, ...chalk }); for (const [x, y, r] of [[-22, -97, 2.4], [4, -103, 2.8], [23, -99, 2]]) h.dab(x, y, r, r * 0.8, 0, '#cdbd98', { lift: 0, cut: 0.2 }); });
});
const MILK = '#efe3c8', MIXED = '#c99a66', COFFEE = '#6b3f26';
KIT.thing('drink.latte', { box: [-50, -128, 42, 8], seed: 16 }, h => {
  // the straw stands behind the ice and leans out over the rim, to where his mouth is. On the other side it would be behind his arm
  const w = h.piece(band([[2, -40], [-10, -76], [-25, -121]], [7, 7, 7]), '#2f7f79', { v: 0.12, lift: 2 });
  h.on(w, () => { for (const y of [-114, -100, -86]) { const x = -10 - (-76 - y) / 3; h.flat([[x - 9, y - 1], [x + 9, y + 5], [x + 9, y + 11], [x - 9, y + 5]], MILK, { v: 0.1, cut: 0.3 }); } });
  const g = h.piece([[-31, -92, 1], [31, -93, 1], [28, -46], [24, -4, 1], [18, 1], [-18, 2], [-24, -3, 1], [-28, -46]], GLASS, { v: 0.05, lift: 2.6, ...chalk }); // a tall one
  h.on(g, () => { h.flat([[-40, -9], [40, -10], [40, 10], [-40, 10]], PALE, { v: 0.1, cut: 0.5, ...chalk });
    const all = [[-27, -80, 1], [27, -81, 1], [24, -46], [20, -10, 1], [-20, -9, 1], [-24, -46]];
    h.flat(all, MILK, { v: 0.05, cut: 0.5, ...chalk }); // the milk is at the bottom, and nobody has stirred
    h.flat([[-28, -82, 1], [28, -83, 1], [24, -42], [17, -36], [12, -24], [6, -23], [2, -37], [-6, -40], [-11, -30], [-16, -29], [-19, -41], [-25, -45]], MIXED, { v: 0.08, cut: 0.5 });
    h.flat([[-28, -82, 1], [28, -83, 1], [25, -57], [18, -52], [13, -42], [8, -43], [4, -55], [-5, -58], [-12, -50], [-17, -51], [-20, -59], [-27, -61]], COFFEE, { v: 0.05, cut: 0.5 }); // the coffee is on its way down
  });
  for (const [q, v] of [[[[-23, -84, 1], [-4, -91, 1], [3, -72, 1], [-16, -65, 1]], 0.16], [[[5, -82, 1], [22, -86, 1], [25, -68, 1], [8, -63, 1]], 0.06]]) { // two pieces of ice, that look out of it
    const i = h.piece(q, '#d3c3a6', { v, lift: 1.6, edge: 0.8, ...chalk }), [x, y] = q[0];
    h.on(i, () => { h.flat([[x - 4, y - 4], [x + 20, y - 11], [x + 20, y - 1], [x + 1, y + 5]], '#f6eedb', { v: 0.12, cut: 0.4, ...chalk }); h.slit([[x + 6, y + 13], [x + 13, y + 10]], 1.4, { col: '#a07a54' }); });
  }
  h.piece([[-29, -91, 1], [-32, -95], [0, -97], [32, -96], [30, -91, 1], [0, -92]], PALE, { v: 0.2, lift: 1.2, edge: 0.8, ...chalk }); // its rim
  h.piece([[-23, -60], [-19.6, -61], [-17, -22], [-19.6, -21]], PALE, { v: 0.2, lift: 0, edge: 0.3, ...chalk }); // and the light on it
});
const FUR = '#a86f40', DEEP = '#7f5030', SOFT = '#c08c58', NOSE = '#402a20', ZEST = '#e58a2e';
KIT.thing('drink.capybara', { box: [-62, -130, 56, 8], seed: 13, frames: [{}, { shut: 1 }] }, (h, o) => {
  // it sits like a loaf: a round back, and a haunch
  const b = h.piece([[-26, -52], [-8, -64], [16, -64], [36, -52], [48, -30], [49, -8], [42, 2], [0, 3], [-28, 2], [-33, -18]], FUR, { v: 0, lift: 2.8, tex: 'brush', tk: 0.6 });
  h.on(b, () => { h.flat([[-40, -30], [-22, -24], [-12, -8], [-12, 10], [-44, 10]], SOFT, { v: 0.05, cut: 0.4 }); h.flat([[24, -70], [34, -44], [38, -20], [36, 10], [60, 10], [60, -70]], DEEP, { v: 0.12, cut: 0.4 }); });
  const t = h.piece([[2, -4], [2, -20], [12, -32], [28, -32], [38, -20], [39, -4], [32, 3], [8, 3]], FUR, { v: 0.1, lift: 1.8 }); h.on(t, () => h.flat([[28, -40], [34, -22], [30, 8], [50, 8], [50, -40]], DEEP, { v: 0.14, cut: 0.4 }));
  h.piece([[-6, -4], [-2, -9], [12, -9], [17, -3], [14, 4], [-3, 4]], DEEP, { v: 0.05, lift: 1.2, edge: 0.7 }); // a back foot
  h.piece([[-29, -28], [-15, -30], [-12, -10], [-13, 3], [-31, 4], [-34, -1], [-30, -8]], FUR, { v: 0.16, lift: 1.6, edge: 0.8 }); h.slit([[-27, 3], [-26, -2]], 1.6, { col: DEEP }); h.slit([[-21, 3], [-20.6, -2]], 1.6, { col: DEEP }); // a front one
  h.piece([[-5, -92], [-6, -101], [2, -106], [9, -101], [8, -90]], DEEP, { v: 0, lift: 1.2, edge: 0.6 }); // the ear behind
  // the head is a brick with the corners off
  const m = h.piece([[-56, -72], [-53, -84], [-40, -91], [-18, -97], [6, -98], [22, -90], [29, -74], [26, -56], [12, -46], [-14, -43], [-40, -43], [-53, -49], [-57, -60]], FUR, { v: 0.14, lift: 2.8, tex: 'brush', tk: 0.6 });
  h.on(m, () => { h.flat([[-70, -100], [-44, -92], [-38, -76], [-40, -58], [-34, -40], [-70, -36]], DEEP, { v: 0.16, cut: 0.5 }); h.flat([[-34, -100], [0, -90], [26, -84], [40, -90], [30, -110], [-30, -110]], SOFT, { v: 0.02, cut: 0.4 }); h.flat([[-30, -38], [-10, -50], [16, -56], [34, -66], [40, -36]], DEEP, { v: 0.2, cut: 0.4 }); });
  h.dab(-50.5, -78, 3.4, 4.6, 14, NOSE, { lift: 0, cut: 0.2 }); h.dab(-42, -80, 2.8, 3.8, 10, NOSE, { lift: 0, cut: 0.2 }); // two nostrils, a long way from everything else
  h.slit([[-55, -57], [-44, -54.6], [-31, -57]], 2.6, { col: NOSE });
  // the eye: small, high up, far back, and not interested
  if (o.shut) h.slit([[-15, -76], [-8, -72.6], [0, -75]], 3.2, { col: NOSE });
  else { h.dab(-7.4, -74.6, 6.4, 6.6, 0, NOSE, { lift: 0, cut: 0.2 }); h.dab(-9.6, -73.8, 1.7, 1.7, 0, '#f1e2c2', { lift: 0, cut: 0 }); const l = h.piece([[-16.6, -76, 1], [-14, -83], [-7, -85.4], [1, -82.6], [3, -75.4, 1]], FUR, { v: 0.02, lift: 1.1, edge: 0.6 }); h.slit([[-16.4, -76], [-7, -76.6], [2.8, -75.6]], 2, { col: NOSE }); }
  const e = h.piece([[10, -84], [8, -95], [15, -103], [24, -99], [26, -88], [20, -81]], FUR, { v: 0.04, lift: 1.8, edge: 0.8 }); h.on(e, () => h.flat([[13, -84], [13, -94], [18, -98], [22, -93], [21, -84]], DEEP, { v: -0.1, cut: 0.3 }));
  // the satsuma, a little flat at the top, with its leaf still on
  const s = h.piece([[-31, -106], [-29, -117], [-19, -123], [-7, -122.6], [2, -116], [3.6, -106], [-2, -97], [-13, -94], [-25, -97]], ZEST, { v: 0.05, lift: 2.4, ...chalk });
  h.on(s, () => { h.flat([[-36, -112], [-28, -124], [-12, -126], [-16, -116], [-26, -106], [-34, -102]], '#f2ab4f', { v: 0.1, cut: 0.4 }); h.flat([[-6, -90], [-2, -104], [-4, -120], [10, -120], [10, -90]], '#c66a22', { v: 0, cut: 0.4 }); for (const [x, y] of [[-20, -103], [-11, -100], [-9, -109]]) h.dab(x, y, 1, 1, 0, '#c66a22', { lift: 0, cut: 0 }); });
  const f = h.piece([[-14, -121, 1], [-8, -128], [3, -129], [12, -124, 1], [4, -119.6], [-6, -118.6]], '#4f8a52', { v: 0.05, lift: 1.6, edge: 0.7 }); h.on(f, () => h.slit([[-13, -121], [0, -124.6], [11, -124]], 1.4, { col: '#2f5f3d' }));
  h.dab(-14, -121, 2.4, 1.8, 0, '#3b6b3f', { lift: 0.6, cut: 0.2 });
});
const RUST = '#b4562c', DARK = '#7d3a22', CREAM = '#e6d3a8', DUN = '#c9b081', SOCK = '#2a2630';
KIT.thing('drink.fox', { box: [-68, -74, 68, 10], seed: 14, frames: [{ air: 0 }, { air: 0.5 }, { air: 1 }, { air: 0, ear: 1 }] }, (h, o) => {
  const up = -(o.air || 0) * 2.6;
  // her back goes round in one curve, from her neck over to where the tail begins
  const b = h.piece([[-44, -30], [-34, -46 + up * 0.5], [-14, -57 + up], [12, -61 + up], [36, -54 + up], [54, -38 + up * 0.5], [60, -18], [54, -2], [36, 5], [-20, 5], [-46, -4], [-50, -18]], RUST, { v: 0, lift: 3, tex: 'brush', tk: 0.6 });
  h.on(b, () => {
    h.flat([[-60, -20], [-36, -40 + up * 0.5], [-10, -50 + up], [20, -53 + up], [44, -44 + up], [40, -80], [-60, -80]], RUST, { v: 0.42, cut: 0.4 });
    h.flat([[30, -70], [44, -44], [48, -20], [40, 10], [80, 10], [80, -70]], DARK, { v: 0.15, cut: 0.4 });
  });
  // her haunch
  const t = h.piece([[12, -8], [12, -28 + up * 0.4], [24, -40 + up * 0.5], [40, -38 + up * 0.5], [52, -24], [53, -8], [40, 2], [20, 2]], RUST, { v: 0.2, lift: 1.8 });
  h.on(t, () => h.flat([[38, -50], [44, -28], [40, -4], [60, 4], [70, -50]], DARK, { v: 0.2, cut: 0.4 }));
  // the ear behind, and the head, laid down flat, looking to the left and not looking at all
  h.piece([[-28, -36], [-24, -52], [-15, -60, 1], [-10, -48], [-10, -36]], DARK, { v: 0.1, lift: 1.4, edge: 0.7 });
  const m = h.piece([[-62, -11], [-54, -18], [-46, -29], [-32, -38], [-14, -38], [-2, -28], [1, -14], [-6, -4], [-24, -1], [-48, -4]], RUST, { v: 0.14, lift: 2.8, edge: 0.9 });
  h.on(m, () => { h.flat([[-70, -14], [-50, -20], [-40, -30], [-20, -34], [0, -28], [10, -40], [-20, -60], [-70, -40]], RUST, { v: 0.44, cut: 0.4 }); });
  const k = h.piece([[-60, -9], [-46, -13], [-34, -12], [-24, -15], [-10, -13], [-15, -8, 1], [-4, -5, 1], [-14, -1], [-32, 1], [-50, -2]], CREAM, { v: 0.1, lift: 1.4, edge: 0.7, ...chalk });
  h.on(k, () => h.flat([[-70, -5], [-40, -6], [-10, -3], [0, 10], [-70, 10]], DUN, { v: 0, cut: 0.4 }));
  h.slit([[-42, -20], [-34, -16.4], [-25, -18.6]], 2.8, { col: SOCK }); // her eye is a line that hangs
  h.piece([[-66, -12], [-62, -16.4], [-55, -15.6], [-53, -11], [-58, -7.6], [-64, -8]], SOCK, { v: 0.2, lift: 1.2, edge: 0.7 });
  // the ear in front. When somebody has said something it is turned a little
  const E = o.ear ? [[-22, -30], [-28, -46], [-27, -60, 1], [-14, -52], [-5, -40], [-6, -28]] : [[-20, -30], [-20, -48], [-13, -63, 1], [-4, -51], [1, -38], [-3, -28]];
  const e = h.piece(E, RUST, { v: 0.3, lift: 2.2, edge: 0.9 });
  h.on(e, () => { h.flat([[-40, -50], [-14, -48], [10, -52], [10, -80], [-40, -80]], SOCK, { v: 0.1, cut: 0.4 }); h.flat(o.ear ? [[-18, -29], [-22, -42], [-15, -44], [-10, -30]] : [[-15, -29], [-14, -44], [-8, -42], [-5, -29]], CREAM, { v: -0.2, cut: 0.4, ...chalk }); });
  // and the tail comes round in front of everything, with its white end at her nose
  const q = h.piece([[60, -20], [64, -6], [56, 5], [34, 9], [8, 9], [-16, 8], [-38, 6], [-52, 1, 1], [-38, -5], [-20, -6], [0, -12], [22, -14], [40, -16], [50, -24]], RUST, { v: 0.05, lift: 2.6, edge: 0.9, tex: 'brush', tk: 0.6 });
  h.on(q, () => {
    h.flat([[70, 0], [40, 2], [10, 2], [-20, 1], [-60, 3], [-60, 20], [70, 20]], DARK, { v: 0.2, cut: 0.4 });
    h.flat([[-60, -12], [-20, -12], [-26, -5, 1], [-14, -2, 1], [-24, 3, 1], [-14, 10, 1], [-60, 14]], CREAM, { v: 0.12, cut: 0.4, ...chalk });
  });
  for (const l of [[[6, -4], [22, -5], [36, -9]], [[16, 3], [32, 2], [46, -3]]]) h.slit(l, 1.6, { col: DARK });
});
const LEAF = '#3a7a4b', NIGHT = '#1f4f3a', LIT = '#5c9a57', RIB = '#a9c08a', CLAY = '#b9653c', BURNT = '#86432a';
// One half of a leaf, from where the stalk is to the tip: a lobe, three slits that go nearly as far as the rib, and a point. k: how far out, s: the slits a little higher up
const half = (k, s) => [[0.04, 0.04], [0.12, 0.18], [0.27, 0.25], [0.42, 0.18], [0.51, 0.04], [0.52, -0.05 - s, 1], [0.27, -0.045 - s], [0.23, -0.085 - s], [0.28, -0.12 - s], [0.53, -0.16 - s, 1], [0.505, -0.28 - s, 1], [0.25, -0.235 - s], [0.205, -0.275 - s], [0.25, -0.315 - s],
  [0.47, -0.39 - s, 1], [0.405, -0.5 - s, 1], [0.21, -0.42 - s], [0.17, -0.46 - s], [0.2, -0.5 - s], [0.33, -0.6 - s, 1], [0.17, -0.76]].map(([x, y, c]) => (c ? [x * k, y, c] : [x * k, y]));
KIT.thing('drink.monstera', { box: [-62, -128, 62, 8], seed: 15 }, h => {
  // a leaf hangs from its stalk at (x, y), z long, turned (0: its tip is up); w: how much of its breadth one sees
  const leaf = (x, y, z, turn, w, v, far) => {
    const r = (turn * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), at = ([a, b, k]) => { const X = a * z * w, Y = b * z, p = [x + X * c - Y * s, y + X * s + Y * c]; return k ? [...p, k] : p; };
    const l = h.piece([...half(1, 0).map(at), at([0, -0.96, 1]), ...half(-0.95, 0.03).reverse().map(at)], far ? NIGHT : LEAF, { v, lift: far ? 1.6 : 2.4, edge: 0.8, tex: 'brush', tk: 0.5 });
    h.on(l, () => {
      const lit = c * 1 + s * 0.3 > 0 ? -1 : 1; // the half that is turned to the light, which comes from above on the left
      h.flat([[0, 0.1], [0, -0.95], [lit * 0.8, -0.95], [lit * 0.8, 0.5], [lit * 0.06, 0.4]].map(at), far ? LEAF : LIT, { v: far ? -0.25 : v, cut: 0.3 });
      h.slit([at([0, 0.03]), at([0.012, -0.4]), at([0, -0.84])], far ? 1.2 : 1.8, { col: far ? LIT : RIB });
      if (!far) for (const [a, b] of [[0.13, -0.17], [-0.12, -0.2], [0.11, -0.36], [-0.1, -0.39]]) { const [X, Y] = at([a, b]); h.dab(X, Y, z * 0.05 * w, z * 0.026, turn + (a > 0 ? -24 : 24), NIGHT, { lift: 0, cut: 0.2 }); } // and the holes, that have not become slits yet
    });
  };
  const stalk = (pts, far) => h.piece(band(pts, pts.map((_, i) => 3.4 - i * 0.5)), far ? NIGHT : LIT, { v: far ? 0.1 : -0.1, lift: 1, edge: 0.6 });
  stalk([[-3, -34], [-10, -58], [-20, -78]], 1); leaf(-19, -80, 40, -38, 0.94, 0.05, 1);
  stalk([[4, -34], [14, -60], [25, -72]], 1); leaf(24, -74, 40, 52, 0.94, 0.1, 1);
  stalk([[0, -34], [3, -56], [3, -78]]); leaf(3, -80, 47, 6, 1, 0.1);
  h.piece([[6, -34], [10, -52], [15.4, -66, 1], [13.6, -50], [10, -34]], '#8fb765', { v: 0.1, lift: 1, edge: 0.6 }); // a new one, still rolled up
  stalk([[-5, -34], [-14, -48], [-22, -54]]); leaf(-21, -54, 43, -104, 1, 0.05);
  stalk([[6, -33], [14, -44], [22, -48]]); leaf(21, -48, 43, 108, 1, 0);
  // the pot
  const b = h.piece([[-19, -28, 1], [19, -28, 1], [15, 1, 1], [8, 3], [-8, 3], [-15, 1, 1]], CLAY, { v: 0, lift: 2.4, ...chalk });
  h.on(b, () => { h.flat([[6, -40], [30, -40], [30, 10], [2, 10]], BURNT, { v: 0.25, cut: 0.4 }); h.flat([[-30, -24], [30, -23], [30, -18], [-30, -20]], BURNT, { v: 0, cut: 0.4 }); });
  const r = h.piece([[-23, -36, 1], [23, -37, 1], [21.4, -25, 1], [-21.6, -24.4, 1]], CLAY, { v: 0.16, lift: 2, edge: 0.9, ...chalk });
  h.on(r, () => h.flat([[9, -50], [40, -50], [40, 0], [7, 0]], BURNT, { v: 0.4, cut: 0.4 }));
});
const EARTH = '#c67c4e', WET = '#96542f', DRY = '#dfa274';
KIT.thing('drink.clay', { box: [-62, -84, 44, 9], seed: 17 }, h => {
  // round, and only a little flat where it lies
  const b = h.piece([...ell(-2, -38, 40, 39.4, 0, 30).filter(([, y]) => y < -3), [-16, 0.6], [12, 0.6]].sort((p, q) => Math.atan2(p[1] + 38, p[0] + 2) - Math.atan2(q[1] + 38, q[0] + 2)), EARTH, { v: 0.05, lift: 3, ...chalk });
  h.on(b, () => {
    h.flat(K.cutout(ell(-2, -38, 60, 60, 0, 30), ell(-10, -45, 39, 38, 0, 30)), WET, { v: 0.4, cut: 0.4, ...chalk }); // away from the light it is in its own shadow
    h.flat([[-37, -38], [-34, -56], [-22, -70], [-4, -75], [10, -72], [-3, -66], [-16, -58], [-25, -46], [-29, -31]], DRY, { v: 0.05, cut: 0.4, ...chalk });
    // somebody has put a thumb in it, and that is as far as it has got. Not in the middle, and not deep, or it is a doughnut
    h.dab(13.4, -45.4, 11.6, 14.6, 34, DRY, { v: 0.12, lift: 0, cut: 0.3 }); h.dab(12, -47.4, 10.2, 13.2, 34, '#b06a3f', { v: 0.1, lift: 0, cut: 0.3 });
    for (const r of [7.4, 4.6, 1.9]) h.slit([[8 - r * 0.8, -43 + r * 0.6], [10.4 - r * 0.9, -48 - r * 0.6], [13.4, -50 - r], [16 + r * 0.6, -47 - r * 0.5], [15 + r * 0.8, -43 + r * 0.4]], 1.5, { col: WET });
    // and it has been pressed flat here and there. No cracks, or it has a face
    h.flat([[-34, -30], [-26, -40], [-11, -37], [-5, -22], [-14, -9], [-28, -13]], '#d08a5c', { v: 0.05, cut: 0.4, ...chalk }); h.flat([[-3, -18], [9, -23], [21, -17], [18, -7], [4, -5]], '#b56f43', { v: 0, cut: 0.4, ...chalk });
  });
  // two crumbs that were left over, on the side where his arm is not
  for (const [x, y, r, v] of [[-40.6, -5.4, 8.6, 0.12], [-54, -1.4, 5, 0.05]]) { const q = h.piece([[x - r, y - r * 0.1], [x - r * 0.6, y - r * 0.8], [x + r * 0.2, y - r], [x + r * 0.9, y - r * 0.4], [x + r, y + r * 0.4], [x + r * 0.4, y + r * 0.9], [x - r * 0.6, y + r * 0.85]], EARTH, { v, lift: 1.8, edge: 0.8, ...chalk }); h.on(q, () => { h.flat([[x + r * 0.3, y - r * 1.2], [x + r * 0.45, y], [x - r * 0.1, y + r * 1.2], [x + r * 1.4, y + r * 1.2], [x + r * 1.4, y - r * 1.2]], WET, { v: 0.4, cut: 0.3 }); h.flat([[x - r, y - r * 0.2], [x - r * 0.5, y - r], [x + r * 0.2, y - r * 1.1], [x - r * 0.3, y - r * 0.4]], DRY, { v: 0, cut: 0.3 }); }); }
});
const FRAME = '#2f6f9c', SHADE = '#1f4d70', TYRE = '#26343a', STEEL = '#c4d2cd', HIDE = '#8a5733', WICKER = '#c79a5c';
KIT.thing('drink.bicycle', { box: [-72, -96, 72, 8], seed: 18 }, h => {
  const bar = (l, w, col, o) => h.piece(band(l, l.map(() => w)), col, { v: 0.08, lift: 1.4, edge: 0.7, ...o }), R = [40, -27], F = [-40, -27], B = [5, -25], S = [16, -62], H = [-23, -68], N = [-27, -56];
  for (const [x, y] of [R, F]) {
    for (let i = 0; i < 4; i++) { const a = 0.35 + (i * Math.PI) / 4, u = Math.cos(a) * 24, v = Math.sin(a) * 24; bar([[x - u, y - v], [x + u, y + v]], 1.7, STEEL, { v: 0.1, lift: 0.5, edge: 0.3 }); }
    h.piece(ring(ell(x, y, 25, 25, 0, 40), 6.4), TYRE, { v: 0.12, lift: 2, edge: 0.8 });
    h.dab(x, y, 4, 4, 0, STEEL, { v: 0, lift: 0.8, cut: 0.2 });
  }
  bar([[12, -26], [20, -10], [25, 3]], 3, STEEL, { v: -0.2 }); // the stand
  bar([S, R], 4, SHADE); bar([B, R], 4.4, SHADE); // what goes to the back wheel
  bar([B, [17.6, -70]], 5.4, FRAME); bar([S, H], 5.4, FRAME); bar([N, B], 6, FRAME);
  bar([[-21, -76], N, [-33, -42], F], 5, FRAME);
  h.dab(...B, 8, 8, 0, TYRE, { v: 0.2, lift: 1.4, cut: 0.3 }); h.dab(...B, 3.4, 3.4, 0, STEEL, { lift: 0, cut: 0.2 });
  bar([B, [-3, -13]], 3.2, STEEL); h.piece([[-10, -13, 1], [3, -13.6, 1], [3, -9, 1], [-10, -8.6, 1]], TYRE, { v: 0.2, lift: 1, edge: 0.6 }); // one pedal
  const s = h.piece([[3, -76], [12, -80], [27, -81], [34, -77], [31, -71], [18, -70.6], [8, -72]], HIDE, { v: 0.1, lift: 2, edge: 0.8 }); h.on(s, () => h.flat([[0, -73], [20, -74], [40, -76], [40, -60], [0, -60]], '#5f3a22', { v: 0.1, cut: 0.4 })); // the saddle
  bar([[-21, -76], [-19, -84], [-10, -87], [-4, -83]], 4, STEEL, { v: 0 }); bar([[-12, -87], [-3, -82]], 5.4, HIDE, { v: 0.05 }); // the handlebar, and what one holds on to
  const k = h.piece([[-56, -80, 1], [-25, -81, 1], [-29, -60, 1], [-33, -58], [-48, -58], [-52, -60, 1]], WICKER, { v: 0.05, lift: 2.4, ...chalk }); // the basket
  h.on(k, () => { h.flat([[-36, -90], [-20, -90], [-20, -50], [-38, -50]], '#9a713c', { v: 0.15, cut: 0.4 }); for (const y of [-72, -65]) h.slit([[-58, y], [-40, y + 0.8], [-22, y]], 1.6, { col: '#7f5a2d' }); for (const x of [-48, -40.6, -33]) h.slit([[x, -80], [x + 1, -56]], 1.4, { col: '#7f5a2d' }); });
  h.piece([[-58, -80, 1], [-57, -84.6, 1], [-24, -85.6, 1], [-23, -80.6, 1]], WICKER, { v: 0.25, lift: 1.4, edge: 0.7, ...chalk });
});
const LEATHER = '#2b3338', CHROME = '#cfd8d0', DULL = '#98a8a3';
KIT.thing('drink.camera', { box: [-68, -76, 48, 8], seed: 19 }, h => {
  // the film, in its tin, on the side where his arm is not
  const t = h.piece([[-62, -22, 1], [-43, -22, 1], [-43, 4], [-52, 6], [-62, 4]], '#c4553a', { v: 0.08, lift: 2, edge: 0.8 }); h.on(t, () => { h.flat([[-49, -30], [-49, 10], [-40, 10], [-40, -30]], '#94402c', { v: 0.2, cut: 0.4 }); h.flat([[-66, -14], [-40, -14], [-40, -6], [-66, -6]], '#efe4c4', { cut: 0.3 }); });
  h.piece([[-64, -25, 1], [-41, -25, 1], [-41, -20.6, 1], [-64, -20.6, 1]], LEATHER, { v: 0.1, lift: 1, edge: 0.6 }); h.piece([[-56, -30, 1], [-49, -30, 1], [-49, -25, 1], [-56, -25, 1]], LEATHER, { v: 0.2, lift: 0.6, edge: 0.4 });
  // what one turns and presses, behind the top
  for (const [x, y, w, k] of [[-24, -62, 13, 7], [20, -61, 15, 6], [34, -62.6, 6, 8]]) h.piece([[x - w / 2, y - k / 2, 1], [x + w / 2, y - k / 2, 1], [x + w / 2, y + k / 2 + 2, 1], [x - w / 2, y + k / 2 + 2, 1]], DULL, { v: 0.15, lift: 1.2, edge: 0.6 });
  // the hump with the prism, the top of bright metal, and the leather
  h.piece([[-15, -56, 1], [-9, -71, 1], [9, -71, 1], [15, -56, 1]], CHROME, { v: 0.02, lift: 2, edge: 0.8 }); h.flat([[-6, -68, 1], [6, -68, 1], [8, -60, 1], [-8, -60, 1]], LEATHER, { v: 0.1, cut: 0.4 });
  const b = h.piece([[-40, -54], [-37, -58, 1], [38, -58, 1], [42, -54], [42, -1], [39, 3], [-37, 3], [-40, -1]], LEATHER, { v: 0.06, lift: 3, ...chalk });
  h.on(b, () => {
    h.flat([[-50, -66], [50, -66], [50, -43], [-50, -43.6]], CHROME, { v: 0.06, cut: 0.5 }); h.flat([[30, -70], [27, -43], [50, -43], [50, -70]], DULL, { v: 0.1, cut: 0.4 });
    h.flat([[-50, -4], [50, -3.6], [50, 8], [-50, 8]], DULL, { v: 0.15, cut: 0.4 }); h.flat([[33, -43], [30, -4], [50, -4], [50, -43]], '#1b2226', { v: 0.1, cut: 0.3 });
    h.flat([[-34, -54, 1], [-22, -54, 1], [-22, -47, 1], [-34, -47, 1]], '#3c6e74', { v: -0.1, cut: 0.4 }); h.dab(28, -50.6, 3, 3, 0, '#c8452f', { v: 0, lift: 0, cut: 0.3 });
  });
  // the lens: hoop in hoop, and a piece of sky in it
  h.dab(1, -25, 24, 24, 0, DULL, { v: 0.05, lift: 3, cut: 0.6 }); h.dab(1, -25, 20.4, 20.4, 0, LEATHER, { v: 0.05, lift: 0.8, cut: 0.4 }); h.dab(1, -25, 15.6, 15.6, 0, '#4a5a5e', { v: 0.05, lift: 0, cut: 0.4 });
  h.dab(1, -25, 12.6, 12.6, 0, '#14202a', { v: 0.1, lift: 0, cut: 0.4 }); h.dab(2.4, -22.6, 8.4, 8, 0, '#24566a', { v: 0.1, lift: 0, cut: 0.3 }); h.dab(-3.6, -30.4, 4.6, 3.2, -38, '#cfe6e2', { v: 0, lift: 0, cut: 0.2 }); h.dab(6, -19, 2, 1.6, -38, '#8fc0bf', { v: 0, lift: 0, cut: 0.2 });
});
const COTTON = '#f7f2e4', FOLD = '#d5ccb6', CREASE = '#a89f8a', BELT = '#23282c', BELT2 = '#3b444a';
KIT.thing('drink.gi', { box: [-52, -66, 52, 9], seed: 20 }, h => {
  // the trousers at the bottom, folded twice
  for (const [y, k, v] of [[-7, 45, 0.1], [-16, 46.4, 0.05]]) { const q = h.piece([[-k, y - 5], [-k + 4, y - 9], [k - 4, y - 9], [k, y - 4], [k - 1, y + 7], [k - 5, y + 12], [-k + 5, y + 12], [-k, y + 7]], COTTON, { v, lift: 2.4, ...chalk }); h.on(q, () => { h.flat([[-60, y + 8.4], [60, y + 7.6], [60, y + 20], [-60, y + 20]], FOLD, { v: 0.1, cut: 0.4 }); h.flat([[k - 12, y - 14], [k - 14, y + 14], [k + 9, y + 14], [k + 9, y - 14]], FOLD, { v: 0.2, cut: 0.3 }); }); }
  // and the jacket on top, folded so that one sees how it is worn: one side over the other
  const j = h.piece([[-44, -24], [-45, -48], [-40, -56], [-20, -60], [-12, -61, 1], [0, -57], [12, -61, 1], [22, -60], [40, -56], [45, -47], [44, -24], [38, -19], [-38, -19]], COTTON, { v: 0.02, lift: 3, ...chalk });
  h.on(j, () => {
    h.flat([[30, -70], [26, -46], [31, -10], [60, -10], [60, -70]], FOLD, { v: 0.08, cut: 0.5, ...chalk }); h.flat([[-50, -21.4], [50, -22], [50, -10], [-50, -10]], FOLD, { v: 0.15, cut: 0.4 });
    h.flat([[-12, -66, 1], [12, -66, 1], [1, -45, 1]], CREASE, { v: 0.3, cut: 0.4 }); // the neck
    h.slit([[-33, -57], [-30, -44], [-32, -30]], 1.6, { col: FOLD }); });
  // the two collars
  h.piece(band([[13, -61.4], [2, -42], [-9, -19]], [8, 8.6, 8.6], { ends: [0, 0] }), COTTON, { v: 0.1, lift: 1.4, edge: 0.7, ...chalk }); h.piece(band([[-13, -61.4], [0, -42], [13, -19]], [8, 8.6, 8.6], { ends: [0, 0] }), COTTON, { v: 0, lift: 1.8, edge: 0.7, ...chalk });
  // the belt goes round all of it, with the knot in front and the two ends hanging down
  const g = h.piece([[-48, -33, 1], [48, -34, 1], [48.4, -22.6, 1], [-48, -21.6, 1]], BELT, { v: 0.05, lift: 2.6, edge: 0.8 }); h.on(g, () => { h.slit([[-50, -27.4], [0, -28], [50, -28.4]], 1.2, { col: BELT2 }); });
  for (const [l, v] of [[[[-3, -27], [-13, -13], [-21, 4]], 0.12], [[[3, -27], [11, -12], [16, 6]], 0]]) { h.piece(band(l, [9, 10, 10.6], { ends: [0, 0] }), BELT, { v, lift: 2.2, edge: 0.8 }); h.slit([l[0], l[1], [l[2][0] * 0.94, l[2][1] - 3]], 1.2, { col: BELT2 }); }
  h.piece(band([[-8.6, -34], [8.6, -21.6]], [12, 12], { ends: [0.4, 0.4] }), BELT2, { v: 0.12, lift: 2.2, edge: 0.8 });
});
})(typeof self !== 'undefined' ? self : globalThis);
