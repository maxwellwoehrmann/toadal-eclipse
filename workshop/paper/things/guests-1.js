/* GUESTS, the animals: whoever comes down to the pond when you have not moved for a minute. js/paper-guests.js puts the parts together and moves them.
   Units as in the old game (js/callers.js), so that nobody has to be placed anew:
     fox.body     (0, 0) is the middle of her head. She looks to the left, and the rest of her goes off to the right. She turns at (120, 10)
     fox.head     hangs at (34, 2). frames: her eye, up .. down, and shut         fox.ear, fox.far   the two ears, each at its own root
     fox.tongue   (0, 0) is where it comes out                                   (what is the same animal is one plan: K0, below)                */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, P = root.PARTS, { ell, band } = K, { arm, sheet, raw } = root.LIMBS;
const chalk = { tex: 'chalk' }, no = { flat: 1, cut: 0, tk: 0 }, on = (h, p, pts, col, v, o = {}) => h.on(p, () => h.flat(pts, col, { v, ...o }));

/* ---------- the fox ---------- */
const RUST = '#b4562c', DEEP = '#7d3a22', CREAM = '#e6d3a8', SOCK = '#2a2630', PALE = '#c9b081';
const F = root.GUESTFOX = {
  body(h) {
    const b = h.piece([[20, -24], [46, -38], [88, -44], [140, -40], [200, -30], [206, 190], [96, 190], [72, 156], [50, 122], [36, 88], [27, 54], [16, 22]], RUST, { v: 0, lift: 3, edge: 1 });
    on(h, b, [[0, -60], [60, -30], [130, -20], [220, -14], [220, -80], [0, -80]], DEEP, 0.1);
    on(h, b, [[92, 200], [104, 150], [120, 90], [150, 40], [220, 20], [220, 200]], RUST, -0.42);
    // the bib: cream, and torn below, where the fur ends
    h.piece([[14, 18], [30, 12], [54, 26], [76, 52], [90, 86], [94, 122], [84, 114, 1], [84, 144, 1], [72, 132, 1], [70, 160, 1], [54, 130], [40, 98], [30, 68], [21, 42]], CREAM, { v: 0, lift: 2, edge: 0.9, ...chalk });
  },
  far(h) { const e = h.piece([[-12, 8], [-13, -12], [-5, -40, 1], [6, -26], [13, -6], [13, 10]], DEEP, { v: -0.1, lift: 1.6, edge: 0.7 }); on(h, e, [[-20, -24], [0, -20], [20, -24], [20, -60], [-20, -60]], SOCK, 0); },
  ear(h) {
    const e = h.piece([[-15, 10], [-17, -10], [-8, -32], [3, -49, 1], [12, -30], [18, -8], [18, 12]], RUST, { v: 0.3, lift: 2.2, edge: 0.9 }); on(h, e, [[-30, -28], [-6, -22], [8, -27], [30, -26], [30, -70], [-30, -70]], SOCK, 0.1);
    h.piece([[-9, 9], [-9, -8], [-2, -29, 1], [6, -14], [9, 8]], '#6d3423', { v: 0, lift: 0.6, edge: 0.4 }); h.piece([[-10, 11], [-9, -2], [-4, -16, 1], [0, -4], [3, 12]], CREAM, { v: -0.2, lift: 0.8, edge: 0.5, ...chalk });
  },
  // look: -1 .. 1, where the pupil is. shut: 0 .. 1
  head(h, o = {}) {
    const p = h.piece([[-68, 6], [-60, -1], [-42, -5], [-28, -12], [-16, -25], [2, -33], [22, -30], [38, -16], [46, 4], [44, 20], [36, 30], [22, 30], [0, 26], [-30, 22], [-58, 18]], RUST, { v: 0.12, lift: 3, edge: 1 });
    on(h, p, [[-80, 0], [-44, -1], [-26, -6], [-10, -18], [8, -24], [30, -18], [60, 4], [60, -60], [-80, -60]], RUST, 0.42);
    on(h, p, [[8, 40], [16, 14], [30, -2], [60, -20], [70, 50]], RUST, -0.35);
    // her cheek and lip, one sheet of cream, torn behind into three points
    const m = h.piece([[-66, 13], [-52, 9], [-36, 9], [-20, 7], [-8, 1], [4, 2], [14, 8], [30, 6, 1], [26, 15], [40, 19, 1], [28, 24], [32, 36, 1], [16, 31], [8, 38, 1], [-4, 29], [-24, 25], [-46, 22], [-61, 19.6]], CREAM, { v: 0.1, lift: 1.8, edge: 0.8, ...chalk });
    on(h, m, [[-80, 15.6], [-46, 16.2], [-30, 18.6], [-14, 24], [10, 28], [50, 30], [50, 50], [-80, 50]], PALE, 0, chalk);
    h.slit([[-62, 14.6], [-48, 15.4], [-35, 17], [-26, 21.6]], 2);
    // the dark stroke from her eye down to the nose
    h.flat([[-46, 1], [-34, -3], [-24, -8], [-20, -3], [-30, 2], [-42, 5]], DEEP, { v: 0, cut: 0.3 });
    if (o.shut >= 1) { h.piece([[-29, -7], [-20, -13], [-8, -12], [0, -6], [-8, -2], [-20, -2]], RUST, { v: 0.35, lift: 0.8, edge: 0.4, tk: 0.3 }); h.slit([[-28, -6], [-19, -1.8], [-9, -1.6], [0, -5.6]], 2.4); }
    else {
      const top = -10.4 + 5 * (o.shut || 0);
      h.hole([[-26, -5.4, 1], [-18, top + 0.2], [-9, top], [-2, -6.4, 1], [-8, 0.6], [-18, 1.6]], q => { q.flat(ell(-14, -5, 16, 10), '#d9a441', { v: 0.1, cut: 0, tk: 0 }); q.flat(ell(-13.5 + (o.look || 0) * 5, -5, 2.7, 6.4, 8, 12), C.black, no); }, { deep: 1.2, cut: 0 });
      h.piece([[-29, -7], [-19, -15.4], [-7, -16], [2, -8], [-8, top], [-18, top + 0.2]], RUST, { v: 0.5, lift: 1, edge: 0.6, tk: 0.3 }); h.slit([[-28, -5.6], [-18, top + 0.2], [-8, top - 0.2], [1, -6.6]], 2);
    }
    h.piece([[-72, 6], [-69, 1.4], [-62, 1], [-58, 5], [-60, 11], [-67, 12]], SOCK, { v: 0.2, lift: 1.2, edge: 0.7 });
  },
  // long: 0 .. 1
  tongue(h, o = {}) { const l = o.long || 0, t = h.piece(raw(band([[3, -5], [-2, 2 + l * 3], [-5 - l * 2, 8 + l * 9], [-5 - l * 1, 12 + l * 16], [-3 + l * 5, 15 + l * 20]], [8, 8.4, 9.4, 9.8, 7.4], { ends: [0.6, 1], step: 0.6 }), { turn: 15, soft: 0.46 }), C.tongue, { v: 0, lift: 1.2, edge: 0.6 }); on(h, t, [[-20, -8], [-5, 2 + l * 3], [-8 - l * 2, 10 + l * 9], [-7 - l, 14 + l * 16], [-4 + l * 5, 22 + l * 20], [-30, 40]], C.tongue, -0.4); }
};
KIT.thing('fox.body', { seed: 11, box: [10, -50, 112, 134], points: { far: [8, -24], head: [34, 2] } }, h => F.body(h));
KIT.thing('fox.far', { seed: 12 }, h => F.far(h));
KIT.thing('fox.head', { seed: 13, patch: 1, points: { ear: [22, -24], tongue: [-56, 17] }, frames: [{ look: 0 }, { look: -1 }, { look: -0.5 }, { look: 0.5 }, { look: 1 }, { shut: 0.6 }, { shut: 1 }] }, (h, o) => F.head(h, o));
KIT.thing('fox.ear', { seed: 14 }, h => F.ear(h));
KIT.thing('fox.tongue', { seed: 15, frames: [{ long: 0 }, { long: 0.35 }, { long: 0.7 }, { long: 1 }] }, (h, o) => F.tongue(h, o));
// all of her, for looking at
KIT.thing('try.fox', { seed: 11, box: [-80, -80, 100, 150] }, (h, o) => { const a = h.at(120, 10, 1, (o.dip || 0) * -21.8, { seed: 11 }).at(-120, -10, 1, 0, { seed: 11 }); F.far(a.at(8, -24, 1, -8, { seed: 12 })); F.body(a); if (o.lap !== undefined) F.tongue(a.at(-56, 17, 1, (o.dip || 0) * 18, { seed: 15 }), { long: o.lap }); F.head(a.at(0, 0, 1, 0, { seed: 13 }), o); F.ear(a.at(22, -24, 1, 8 - (o.ear || 0) * 22, { seed: 14 })); });

/* ---------- the heron ----------
   (0, 0) is where her near foot stands in the water, and the far one at (27, -4)     heron.thigh, heron.shank  her legs, in two parts each; those of the far one are called .far
   heron.body   her neck begins at (-8, -158)     heron.neck  that, straight: from (0, 0) up to (0, -134)
   heron.scarf           two long feathers in front of her breast, at the root of her neck: they cover the joint
   heron.head            hangs at the end of the neck, (0, 0) is where that goes in. frames: her eye, front .. back, and shut. The neck is bent by the engine, so it has no edge and no shadow of its own     */
const GREY = '#7f93a3', ASH = '#c3ccc6', NIGHTY = '#2b3946', SHANK = '#a98544', BILL = '#c98f35', H = root.GUESTHERON = {
  // a leg in two parts, so that she can lift it. thigh: from the hip at (0, 0) down to what looks like a knee, and is not, at (0, 73). It covers the joint
  thigh(h, o = {}) { const far = o.far, col = far ? '#7e6538' : SHANK; h.piece(sheet(arm([[far ? -0.6 : 0.4, -8], [far ? 1 : -0.8, 38], [0, 73]], [far ? 9.4 : 10, 6.4, 6.4]), raw(ell(0, 73, 6.2, 7.4, far ? -8 : 10, 12), { cut: 0 })), col, { v: far ? -0.25 : 0.1, lift: far ? 1.4 : 2, edge: 0.7 }); if (!far) h.slit([[-5, 74], [0, 75.4], [5, 72.6]], 1.4); },
  // shank: from there, (0, 0), down to the water at (0, 67). toes: it is out of the water, and they hang
  shank(h, o = {}) { const far = o.far, col = far ? '#7e6538' : SHANK, bone = arm([[0, 0], [far ? 0.7 : -0.6, 34], [0, o.toes ? 66 : 70]], [6, 5, 5.6]), toe = (x, y, w) => arm([[0, 65], [x * 0.55, 65 + y * 0.4], [x, 65 + y]], [w, w * 0.8, w * 0.5], { ends: [1, 0.5] });
    h.piece(o.toes ? sheet(bone, toe(far ? -22 : -24, far ? 15 : 11, 4.6), toe(-13, far ? 23 : 21, 4.6), toe(-2, 24, 4.4), toe(13, 14, 4)) : bone, col, { v: far ? -0.25 : 0.1, lift: far ? 1.4 : 2, edge: 0.7 }); },
  body(h) {
    h.piece([[60, -150], [98, -146], [140, -118], [150, -104, 1], [120, -112], [128, -96, 1], [92, -112], [56, -124]], NIGHTY, { v: 0, lift: 2, edge: 0.8 });
    const b = h.piece([[-34, -160], [-26, -182], [-4, -198], [30, -208], [70, -204], [106, -186], [130, -160], [112, -136], [76, -122], [34, -115], [2, -118], [-22, -134]], GREY, { v: 0, lift: 3, edge: 1 });
    on(h, b, [[-50, -150], [-20, -140], [10, -128], [60, -132], [120, -146], [120, -90], [-50, -90]], GREY, -0.42);
    const w = h.piece([[0, -178], [28, -198], [64, -196], [98, -176], [118, -148], [96, -146], [100, -134, 1], [74, -138], [76, -124, 1], [46, -134], [16, -152]], GREY, { v: 0.3, lift: 2.4, edge: 0.9 }); on(h, w, [[30, -150], [50, -166], [80, -164], [130, -150], [130, -110], [40, -120]], NIGHTY, 0.2);
    h.slit([[24, -180], [44, -176], [66, -172]], 1.6); },
  scarf(h) { const a = [[-19, -2], [-13, -15], [0, -20], [12, -15], [15, -1], [9, 16], [5, 37, 1], [-1, 21], [-7, 52, 1], [-10, 23], [-17, 38, 1], [-18, 14]], p = h.piece(a, ASH, { v: 0.2, lift: 2, edge: 0.8, ...chalk }); on(h, p, [[-30, 0], [-12, 6], [-6, 24], [-4, 60], [-40, 60]], '#8fa09e', 0, chalk); },
  head(h, o = {}) {
    // the feather behind her ear is longer than it need be
    h.piece([[6, -9], [22, -13], [44, -9], [66, 3, 1], [42, -3], [20, -2]], NIGHTY, { v: 0, lift: 1.4, edge: 0.6 });
    const p = h.piece([[-18, -1], [-14, -10], [-2, -15.4], [12, -13], [20, -4], [20, 8], [10, 14], [-4, 13], [-15, 8]], ASH, { v: 0.3, lift: 2.2, edge: 0.9, ...chalk }); on(h, p, [[-10, -8], [2, -10.4], [14, -6], [30, 2], [30, -30], [-10, -30]], NIGHTY, 0.1); on(h, p, [[-30, 8], [0, 8], [30, 0], [30, 30], [-30, 30]], '#8fa09e', 0, chalk);
    P.beak(h, [[-12, -5], [-26, -4.4], [-52, 1], [-86, 9.6, 1], [-50, 7.4], [-12, 5]], [[-12, 2], [-50, 6], [-84, 10.4, 1], [-48, 11.6], [-12, 10]], [[-10, 4.4], [-30, 5.6], [-54, 7.6], [-80, 10]], BILL, { w: 1.6 });
    if (o.shut) { h.slit([[-11, -2], [-5, 0.4], [2, -1.6]], 2.2); return; }
    h.hole(ell(-4.6, -2, 5.6, 5, 0, 14), q => { q.flat(ell(-4.6, -2, 8, 8), '#d9b24a', { v: 0.2, cut: 0, tk: 0 }); q.flat(ell(-4.8 + (o.look || 0) * 2.4, -1.8, 2.4, 2.6, 0, 12), C.black, no); }, { deep: 0.8, cut: 0 });
    h.flat([[-12, -6], [-5, -9], [3, -7], [3, -4], [-5, -4.6], [-11, -3.4]], NIGHTY, { v: 0.1, cut: 0 }); h.slit([[-11.6, -3], [-5, -4.6], [2.4, -3.6]], 1.6); }
};
for (const far of [0, 1]) { const f = far ? '.far' : ''; KIT.thing('heron.thigh' + f, { seed: 21 + far }, h => H.thigh(h, { far })); KIT.thing('heron.shank' + f, { seed: 28 + far, frames: [{}, { toes: 1 }] }, (h, o) => H.shank(h, { far, ...o })); } KIT.thing('heron.body', { seed: 23, box: [-38, -212, 64, -110] }, h => H.body(h)); KIT.thing('heron.scarf', { seed: 24 }, h => H.scarf(h));
KIT.thing('heron.head', { seed: 25, patch: 1, frames: [{ look: 0 }, { look: -1 }, { look: -0.5 }, { look: 0.5 }, { look: 1 }, { shut: 1 }] }, (h, o) => H.head(h, o));
KIT.thing('heron.neck', { seed: 26, box: [-19, -142, 19, 8] }, h => { const w = [34, 26, 22, 20, 19, 17], line = w.map((q, i) => [0, 6 - i * 29.2]), p = h.piece(raw(band(line, w, { ends: [0, 0], step: 1 }), { cut: 0 }), ASH, { v: 0.2, lift: 0, edge: 0, cut: 0, ...chalk });
  // (left is where her breast is) in the shade below, and the row of dark dashes that every heron has there
  on(h, p, [[-30, 20], [-3, 20], [-5, -30], [-3, -60], [-5, -100], [-4, -150], [-30, -150]], '#8fa09e', 0, chalk); for (const [x, y, l, w] of [[-7, -20, 6, 2], [-2.4, -30, 4, 1.6], [-6.4, -40, 8, 2.2], [-3, -57, 5, 1.7], [-6, -68, 7, 2], [-3.6, -84, 4, 1.5], [-5.4, -97, 6, 1.8]]) h.flat([[x - w, y + l * 0.8, 1], [x + w * 0.7, y + l], [x + w, y - l * 0.7], [x - w * 0.4, y - l, 1]], NIGHTY, { v: 0, cut: 0.3 }); });
KIT.thing('try.heron', { seed: 21, box: [-190, -270, 160, 10] }, (h, o) => { const s = o.stoop || 0, L = (a, b) => a + (b - a) * s, line = [[-4, -150], [L(-24, -20), L(-176, -182)], [L(-22, -34), L(-198, -204)], [L(-2, -58), L(-216, -196)], [L(-14, -74), L(-236, -172)], [L(-46, -92) + 6, L(-236, -150) + 2]];
  for (const [x, y, far] of [[37, -144, 1], [10, -140, 0]]) { H.shank(h.at(x - 6, y + 73, 1, 3.4, { seed: 28 + far }), { far, toes: o.toes }); H.thigh(h.at(x, y, 1, 4.7, { seed: 21 + far }), { far }); } H.body(h.at(0, 0, 1, 0, { seed: 23 })); const n = h.piece(raw(band(line, [34, 26, 22, 20, 19, 17], { ends: [0.6, 0.6], step: 0.7 }), { turn: 14, soft: 0.46 }), ASH, { v: 0.2, lift: 2.4, edge: 0.9, ...chalk }); H.scarf(h.at(-10, -152, 1, 0, { seed: 24 })); H.head(h.at(L(-46, -92), L(-236, -150), 1, L(1, -24), { seed: 25 }), o); });

/* ---------- the duck and her four ----------
   (0, 0) is the water line, they swim to the left, and there is nothing of them below it. Her bill is a little too high.
   duck.body, duck.head (hangs at (-26, -14))     duckling.body (frames: two cuts)     duckling.head (hangs at (-13, -13). frames: left, the other cut, to us, back over his shoulder, and that with his eye shut) */
const DUN = '#94704a', DUST = '#6f5034', TAN = '#c3a071', BLUE = '#335c89', STRAW = '#dcc06a', CAP = '#7b5a30', ORANGE = '#c57c33', D = root.GUESTDUCK = {
  body(h) {
    h.piece([[34, -14], [46, -26], [60, -37, 1], [57, -26], [62, -20, 1], [50, -10], [38, -2]], DUST, { v: 0, lift: 1.6, edge: 0.7 });
    const b = h.piece([[-42, -12], [-34, -21], [-16, -25], [10, -27], [34, -23], [47, -13], [44, -1], [34, 4], [10, 3], [-14, 4.4], [-34, 3], [-42, -3]], DUN, { v: 0.08, lift: 2.6, edge: 0.9 }); on(h, b, [[-60, -6], [-30, -6], [0, -4], [30, -6], [60, -10], [60, 20], [-60, 20]], DUN, -0.42);
    on(h, b, [[-60, -30], [-34, -24], [-22, -14], [-24, 0], [-30, 12], [-60, 12]], TAN, -0.1);
    const w = h.piece([[-18, -17], [-4, -26], [16, -28], [36, -21], [50, -15, 1], [34, -9], [40, -5, 1], [16, -5], [-8, -8]], DUN, { v: 0.36, lift: 2.2, edge: 0.9 }); on(h, w, [[14, -15, 1], [31, -16, 1], [32, -8.6, 1], [15, -7, 1]], BLUE, 0.1); on(h, w, [[11.4, -16, 1], [14, -16, 1], [15, -6, 1], [12.4, -6, 1]], C.lily, 0.1, chalk);
    for (const l of [[[-8, -18], [0, -15.6], [9, -17.4]], [[4, -23.6], [13, -21], [23, -22.6]]]) h.slit(l, 1.6, { col: DUST }); },
  head(h, o = {}) {
    const n = h.piece([[-15, 6], [-17, -8], [-15, -20], [-20, -28], [-19, -38], [-10, -45], [2, -44], [9, -36], [9, -26], [5, -16], [9, -4], [13, 6], [0, 11]], DUN, { v: 0.2, lift: 2.4, edge: 0.9 }); on(h, n, [[-30, -33], [-14, -35], [0, -34], [8, -31], [20, -26], [20, -60], [-30, -60]], DUST, 0.1); on(h, n, [[-30, 14], [-30, -10], [-12, -14], [-8, -2], [4, 6], [6, 20]], DUN, -0.3); on(h, n, [[-24, -26], [-10, -25], [-2, -21], [2, -12], [-6, -14], [-20, -14]], TAN, 0.2);
    P.beak(h, [[-15, -35], [-24, -33], [-33, -34], [-39, -32.4], [-38, -29], [-26, -28.4], [-15, -27.6]], [[-15, -30], [-28, -29], [-36, -29], [-30, -25.4], [-16, -25]], [[-15, -27], [-24, -28.4], [-37, -29.6]], ORANGE, { w: 1.4 });
    h.slit([[-15, -33], [-6, -33.4], [5, -30]], 1.7, { col: '#3f2c1e' }); P.bead(h, -7, -33.4, 2, { on: TAN, lid: [0, 0.2] }); },
  small(h, o = {}) { const two = o.two;
    const b = h.piece(two ? [[-24, -9], [-14, -17], [4, -18], [17, -17], [28, -24, 1], [27, -11], [20, -1], [10, 3], [-10, 3.6], [-22, 1]] : [[-23, -10], [-12, -18], [6, -17], [18, -18], [29, -21, 1], [26, -9], [19, 0], [4, 3.4], [-14, 3], [-22, 0]], STRAW, { v: two ? 0.05 : 0.14, lift: 2.2, edge: 0.8 });
    on(h, b, [[-6, -30], [2, -14], [18, -11], [40, -14], [40, -40]], CAP, 0.1); on(h, b, [[-40, -3], [-10, -4], [16, -5], [40, -12], [40, 20], [-40, 20]], STRAW, -0.42);
    h.piece(two ? [[-9, -11], [2, -14], [16, -8, 1], [3, -5], [-6, -6]] : [[-8, -12], [4, -13.4], [15, -6.6, 1], [2, -4.6], [-7, -6]], STRAW, { v: 0.3, lift: 1.2, edge: 0.6 }); },
  chick(h, o = {}) { const w = o.way || 'left', two = o.two;
    if (w === 'left') {
      P.beak(h, [[-15, -14], [-23, -12.6], [-28, -12.4], [-27, -9.4], [-15, -8]], [[-15, -10], [-26, -9.6], [-22, -7], [-15, -6.4]], [[-15, -8.4], [-21, -9.4], [-27, -9.8]], ORANGE, { w: 1.2 });
      const p = h.piece(two ? [[-19, -13], [-17, -23], [-7, -28.4], [4, -26], [9, -17], [7, -6], [2, 2], [-8, 4], [-16, -3]] : [[-19.6, -14], [-15, -25], [-4, -28.6], [6, -24], [9, -14], [6, -4], [-1, 3.6], [-10, 3], [-17, -5]], STRAW, { v: two ? 0.16 : 0.24, lift: 2, edge: 0.8 }); on(h, p, [[-30, -20], [-14, -21], [-4, -19], [4, -12], [20, -4], [20, -40], [-30, -40]], CAP, 0.1); on(h, p, [[-30, -2], [-8, -2], [4, -6], [20, 0], [20, 20], [-30, 20]], STRAW, -0.35);
      P.bead(h, -9, -14.6, 2.1); return; }
    if (w === 'front') { const p = h.piece([[-16, -14], [-13, -25], [-3, -29], [8, -25], [12, -14], [8, -3], [-2, 3], [-12, -3]], STRAW, { v: 0.2, lift: 2, edge: 0.8 }); on(h, p, [[-30, -19], [-12, -20], [-2, -18], [8, -20.6], [30, -18], [30, -40], [-30, -40]], CAP, 0.1); on(h, p, [[-30, 0], [-6, -3], [8, -7], [20, -4], [20, 20], [-30, 20]], STRAW, -0.35);
      h.piece([[-9, -10], [-2, -13], [5, -10.4], [3, -5.6], [-2, -4.4], [-7, -5.4]], ORANGE, { v: 0.2, lift: 1.4, edge: 0.6 }); P.bead(h, -9, -14.6, 2); P.bead(h, 5.6, -15, 2); return; }
    // over his shoulder: cut anew, a little rounder, and he holds it up
    P.beak(h, [[10, -17], [18, -17.6], [24, -18.6], [24, -15.4], [12, -11.6]], [[10, -13], [23, -15.4], [19, -11.6], [11, -9.4]], [[11, -12.4], [17, -13.8], [23.4, -16]], ORANGE, { w: 1.2 });
    const p = h.piece([[14.6, -18], [12, -27], [2, -31], [-8, -28], [-13, -18], [-11, -7], [-6, 2], [4, 3.6], [11, -4], [14, -11]], STRAW, { v: 0.24, lift: 2, edge: 0.8 }); on(h, p, [[30, -24], [10, -24], [0, -20], [-6, -12], [-24, -6], [-24, -44], [30, -44]], CAP, 0.1); on(h, p, [[-30, 0], [-6, -1], [6, -4], [20, -8], [20, 20], [-30, 20]], STRAW, -0.35);
    if (o.shut) h.slit([[1, -18.4], [4.6, -16.6], [8.6, -18.6]], 1.8); else P.bead(h, 5, -18.4, 2.2); }
};
KIT.thing('duck.body', { seed: 31, points: { head: [-26, -14] } }, h => D.body(h)); KIT.thing('duck.head', { seed: 32 }, h => D.head(h));
KIT.thing('duckling.body', { seed: 33, points: { head: [-10, -13] }, frames: [{}, { two: 1 }] }, (h, o) => D.small(h, o)); KIT.thing('duckling.head', { seed: 34, frames: [{}, { two: 1 }, { way: 'front' }, { way: 'back' }, { way: 'back', shut: 1 }] }, (h, o) => D.chick(h, o));
KIT.thing('try.duck', { seed: 31, box: [-72, -64, 66, 8] }, (h, o) => { D.body(h.at(0, 0, 1, 0, { seed: 31 })); D.head(h.at(-26, -14, 1, 0, { seed: 32 })); });
KIT.thing('try.duckling', { seed: 31, box: [-44, -50, 34, 8] }, (h, o) => { D.small(h.at(0, 0, 1, 0, { seed: 33 }), o); D.chick(h.at(-10, -13, 1, 0, { seed: 34 }), o); });

/* ---------- the hedgehog ----------
   (0, 0) is the water line, and it faces right. hog.body: mostly pins     hog.head (hangs at (20, -6). frames: eye open, shut)     hog.paw, hog.paw2 (what it takes hold of the edge with, (0, 0) is the edge) */
const PIN = '#6b5140', TIP = '#c9b089', SNOUT = '#c49a6c', G = root.GUESTHOG = {
  // a row of pins: up the outside from a to b, and back along where the paper ends. Each a little different, and they lean back
  comb(cx, cy, rx, ry, a, b, n, long, seed) { const p = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n, w = K.hash(i, seed), v = K.hash(i, seed + 9), r = 1 + long * (0.72 + 0.6 * w), u = t + 0.09, f = q => [Math.cos(q) * rx, -Math.sin(q) * ry]; const [x0, y0] = f(t); p.push([cx + x0, cy + y0, 1]); if (i < n) { const m = t + (b - a) / n * (0.42 + 0.2 * v) , [x1, y1] = f(m + 0.1); p.push([cx + x1 * r, cy + y1 * r, 1]); } } return p; },
  body(h) { const PI = Math.PI, row = (rx, ry, a, b, n, l, s, v, col, low) => { const p = G.comb(-8, 5, rx, ry, a, b, n, l, s), q = h.piece([...p, ...low], col, { v, lift: 1.7, edge: 0.7, cut: 0, soft: 0.1 }); return q; };
    row(44, 38, PI * 1.0, PI * 0.06, 15, 0.24, 3, -0.3, PIN, [[36, 4], [10, 3], [-20, 4], [-46, 3]]);
    row(38, 30, PI * 1.0, PI * 0.1, 12, 0.24, 5, 0.05, PIN, [[30, 4], [8, 4], [-20, 3], [-44, 4]]);
    row(30, 21, PI * 0.98, PI * 0.12, 9, 0.3, 8, 0.35, PIN, [[22, 4], [-4, 3], [-24, 4], [-38, 4]]);
    row(20, 12, PI * 0.98, PI * 0.14, 6, 0.42, 12, 0.1, TIP, [[12, 4], [-8, 3], [-28, 4]]); },
  head(h, o = {}) {
    h.piece([[-8, -10], [-7, -19], [0, -22], [6, -17], [5, -8]], SNOUT, { v: -0.2, lift: 1.4, edge: 0.6 });
    const p = h.piece([[-14, -4], [-8, -13], [4, -14], [14, -8], [24, -4], [33, -3], [34, 1.6], [22, 6], [8, 10], [-6, 10], [-14, 5]], SNOUT, { v: 0.2, lift: 2.2, edge: 0.8 }); on(h, p, [[-30, 2], [0, 3], [16, 3], [40, -1], [40, 20], [-30, 20]], '#e0c496', 0, chalk);
    h.piece(ell(-1, -13, 5.4, 6, -14, 12), SNOUT, { v: 0.35, lift: 1.1, edge: 0.6 }); h.flat(ell(-0.4, -12.4, 2.9, 3.5, -14, 10), '#8e6a48', { cut: 0 });
    h.slit([[29, 3.2], [22, 4], [16, 6.4]], 1.4); h.piece(ell(34, -1.6, 3.8, 3.4, 0, 12), C.black, { v: 0, lift: 0.8, edge: 0.5 });
    if (o.shut) h.slit([[7, -4], [11, -2.4], [15, -4]], 1.9); else P.bead(h, 11.4, -4, 2.5, { lid: [0.1, 0.3] }); },
  paw(h, o = {}) { const p = h.piece(o.two ? [[-6, 8], [-6, -1], [-1, -4.6], [5, -3], [8, 1, 1], [5, 1.6], [6.4, 4, 1], [3, 4], [2, 9]] : [[-7, 8], [-6, -2], [0, -5], [6, -3.4], [9.6, 0.4, 1], [6, 1.4], [8, 4.4, 1], [3.6, 4], [3, 9]], SNOUT, { v: o.two ? 0.3 : 0.1, lift: 1.4, edge: 0.6 }); }
};
KIT.thing('hog.body', { seed: 41, points: { head: [20, -6] } }, h => G.body(h)); KIT.thing('hog.head', { seed: 42, patch: 1, frames: [{}, { shut: 1 }] }, (h, o) => G.head(h, o)); KIT.thing('hog.paw', { seed: 43, frames: [{}, { two: 1 }] }, (h, o) => G.paw(h, o));
KIT.thing('try.hog', { seed: 41, box: [-66, -52, 64, 12] }, (h, o) => { const r = o.rest ? 1 : 0; G.body(h.at(0, 0, 1, 0, { seed: 41 })); if (r) G.paw(h.at(28, -2, 1, 0, { seed: 43 }), {}); G.head(h.at(20, -6 - r * 2, 1, r * -11, { seed: 42 }), o); if (r) G.paw(h.at(40, -1, 1, 0, { seed: 44 }), { two: 1 }); });
})(typeof self !== 'undefined' ? self : globalThis);
