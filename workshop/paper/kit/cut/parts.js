/* PARTS for whoever is no frog and no fly, and four who are cut with them: a duck, a stork, a person's hand, a crown. Read them before you cut a goat.
     PARTS.bead(h, x, y, r, { on, lid })            the eye of everybody else: a small dab of black paper. on: a pale disc under it, where the fur is dark. lid: a cut over it, [left, right] how far each end hangs down
     PARTS.awning(h, x, y, r, rot, look, gap, col)  the eye of something large with a face (the Moon, a house): a slot, a pale sheet behind it, a half disc folded down over it. gap 0 shut .. 1 open
     PARTS.goldeye(h, skin, x, y, r, o)             the eye of a toad: a hole, gold under it, the pupil a lying oval, the lid is the head's own skin. o.lid -1 open .. 0.34 bored .. 0.6 shut nearly; o.look [x, y]
     PARTS.mouth(h, points, width)                  one cut from corner to corner. The corners never lie higher than the middle
     PARTS.beak(h, upper, lower, line, col)         two pieces, the upper one over the lower one, and the cut between them
     PARTS.web(h, x, y, k, col, v)                  the foot of a water bird, seen from above: three toes and the skin between them, one piece
     PARTS.fold(h, piece, points, col, v)           a second plane on a piece: paint, no height                                                                                    */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell, band } = K, { arm, fingers, sheet, raw } = root.LIMBS, P = {};
const black = { flat: 1, cut: 0, tk: 0 };
P.bead = (h, x, y, r, o = {}) => { if (o.on) h.flat(ell(x, y, r * 1.75, r * 1.9, 0, 10), o.on, { cut: 0, tk: 0.2 }); h.flat(ell(x + (o.look || 0) * r * 0.5, y + r * 0.1, r, r * 1.15, 0, 10), C.black, black); if (o.lid) h.slit([[x - r * 2.1, y - r * 0.7 + o.lid[0] * r], [x, y - r * 1.05 + (o.lid[0] + o.lid[1]) / 2 * r], [x + r * 2.1, y - r * 0.7 + o.lid[1] * r]], Math.max(r * 0.75, 1.1 / h.k)); };
P.awning = (h, x, y, r, rot, look, gap, col) => root.MOON.lid(h, x, y, r, rot, look[0], look[1], gap, col);
P.goldeye = (h, S, x, y, r, o = {}) => { const e = h.at(x, y, 1, o.rot || 0), lid = o.lid === undefined ? 0.34 : o.lid, top = -r * lid, [lx, ly] = o.look || [0.02, 0.04]; e.hole([[-r, top, 1], [-r * 0.92, r * 0.36], [-r * 0.34, r * 0.94], [r * 0.4, r * 0.92], [r * 0.93, r * 0.32], [r, top, 1], [0, top + r * 0.06]], q => { q.flat(ell(0, 0, r * 1.1, r * 1.1), o.iris || C.gold, { v: 0.25, cut: 0 }); q.flat(ell(r * lx, r * ly, r * 0.6, r * 0.47), C.black, black); }, { deep: r * 0.17 });
  e.flat([[-r * 0.9, -r * 0.7], [-r * 0.3, -r * 1.3], [r * 0.5, -r * 1.32], [r * 1.1, -r * 0.76], [r * 1.1, top], [0, top + 0.6], [-r * 0.9, top - 0.6]], S, { v: 0.7 }); e.slit([[-r * 1.16, top - 0.4], [-r * 0.4, top + 0.6], [r * 0.4, top + 0.6], [r * 1.16, top - 0.4]], r * 0.2); };
P.mouth = (h, pts, w) => h.slit(pts, w, { w: t => Math.pow(Math.sin(Math.PI * K.clamp(t)), 0.4) });
P.beak = (h, up, low, line, col, o = {}) => { const l = h.piece(low, col, { v: -0.35, lift: 1, edge: 0.5 }), u = h.piece(up, col, { v: 0.16, lift: 1.8, edge: 0.7 }); if (o.ridge) h.on(u, () => h.flat(o.ridge, col, { v: 0.5 })); P.mouth(h, line, o.w || 1.6); return [u, l]; };
P.web = (h, x, y, k, col, v = 0, o = {}) => h.at(x, y, k, o.rot || 0, { flip: o.flip }).piece([[-3, -3], [-1, -9], [4, -9], [6, -3], [15, -5], [24, 0, 1], [15, 2], [18, 8, 1], [8, 6], [5, 13, 1], [-1, 5], [-8, 6, 1], [-5, 0]], col, { v, lift: 1.6, edge: 0.6 });
P.fold = (h, p, pts, col, v, o = {}) => h.on(p, () => h.flat(pts, col, { v, ...o }));
root.PARTS = P;

/* ---------- who is cut with them ---------- */
const W = {}, INK = '#12202a', SOOT = '#26333f', HEAD = '#2f6a60', BILL = '#cf9a3c', RED = '#b8432b', SKIN = '#d0a383', NAVY = '#24374f';
/* a drake on the water. (0, 0) is the water line under his middle, 100 = beak to tail. He holds his bill a little too high. */
W.duck = (h, o = {}) => {
  const b = h.piece([[-50, -20], [-57, -33, 1], [-45, -29], [-28, -31], [-4, -33], [16, -34], [30, -27], [35, -14], [30, -1], [14, 4], [-20, 4], [-40, -4]], '#b9c4c4', { v: 0.05, lift: 2.2, edge: 0.8 });
  P.fold(h, b, [[-70, -14], [-40, -13], [-10, -8], [20, -7], [50, -12], [50, 12], [-70, 12]], '#b9c4c4', -0.42); P.fold(h, b, [[12, -44], [17, -28], [16, -12], [22, 8], [50, 8], [50, -44]], '#7a4a34', 0.02); P.fold(h, b, [[-66, -40], [-46, -36], [-42, -24], [-48, -8], [-66, -6]], SOOT, 0);
  const w = h.piece([[-45, -24], [-28, -33], [-6, -35], [9, -30], [11, -21], [0, -14], [-18, -13], [-36, -17]], '#8d98a2', { v: 0.1, lift: 2, edge: 0.7 }); P.fold(h, w, [[-50, -20], [-30, -21], [-8, -18], [14, -22], [14, -8], [-50, -8]], '#8d98a2', -0.35); h.on(w, () => h.flat([[-28, -24, 1], [-13, -25, 1], [-15, -17, 1], [-29, -17, 1]], '#335c89', { v: 0.1, cut: 0 })); h.slit([[-30, -28], [-12, -29], [4, -25]], 1.2, { col: SOOT });
  // neck and head are one piece, with a collar laid round it
  const n = h.piece([[15, -24], [17, -40], [16, -52], [21, -62], [31, -66], [41, -62], [44, -53], [40, -44], [35, -36], [36, -24]], HEAD, { v: 0.05, lift: 2.4, edge: 0.7 }); P.fold(h, n, [[8, -20], [8, -70], [23, -66], [22, -52], [25, -38], [24, -20]], HEAD, -0.4); P.fold(h, n, [[33, -72], [37, -58], [35, -46], [50, -40], [50, -72]], HEAD, 0.35);
  h.piece([[14, -28], [25, -25], [37, -28], [37, -24], [25, -21], [14, -23.6]], C.lily, { v: 0.1, lift: 0.9, edge: 0.5, tex: 'chalk' });
  P.beak(h, [[41, -59.6], [48, -58], [57, -58.6], [63, -57], [62, -53.8], [50, -53], [41, -52]], [[41, -54], [52, -53.6], [58, -53], [53, -50], [41, -49]], [[40, -51.6], [48, -53], [61, -54]], BILL, { w: 1.5 }); h.flat(ell(47, -56.8, 1.3, 0.7, -8, 6), INK, black); P.bead(h, 34.6, -56.4, 2, { on: '#c9d0b4', lid: [-0.2, 0.5] }); };
/* a stork. (0, 0) is the ground between his feet, 100 = his height. He is waiting for one of you to move. */
W.stork = (h, o = {}) => {
  const leg = (x, v, dx) => { h.piece(sheet(arm([[x, -44], [x + dx, -23], [x + dx * 0.4, -1]], [2.8, 2.6, 2.4]), raw(ell(x + dx, -23, 2.4, 2.8, 0, 9), { cut: 0 }), arm([[x + dx * 0.4 - 2, -1], [x + dx * 0.4 + 8, 0.6]], [2.4, 1.6]), arm([[x + dx * 0.4, -1.4], [x + dx * 0.4 + 5, 3.4]], [2.2, 1.5])), RED, { v, lift: 1.4, edge: 0.5 }); }; leg(3, -0.4, 1.4); leg(-6, 0.1, -1.2);
  h.piece([[-20, -52], [-34, -45], [-49, -35, 1], [-36, -36], [-24, -39], [-10, -42]], INK, { v: 0.1, lift: 1.6, edge: 0.6, ek: 0.2, tk: 0.3 });
  const b = h.piece([[-32, -46], [-22, -57], [-6, -62], [8, -60], [15, -53], [13, -45], [3, -39.6], [-12, -38], [-24, -40]], C.lily, { v: 0.1, lift: 2.4, edge: 0.7, tex: 'chalk' }); P.fold(h, b, [[-40, -48], [-22, -48], [-6, -45], [8, -47], [22, -52], [22, -30], [-40, -30]], '#d9cba0', 0, { tex: 'chalk' });
  const w = h.piece([[-37, -43], [-24, -54], [-6, -58.6], [4, -55], [3, -48], [-8, -43.4], [-22, -41]], C.lily, { v: 0.2, lift: 2, edge: 0.7, tex: 'chalk' }); h.on(w, () => h.flat([[-44, -30], [-42, -48], [-24, -47], [-15, -40], [-10, -30]], INK, { v: 0.1, tk: 0.2 })); h.slit([[-20, -52], [-10, -52], [-2, -50]], 0.9, { col: '#8d98a2' });
  // the neck: one strip in an S, and he looks along it
  const n = h.piece(raw(band([[7, -52], [16, -60], [12, -71], [10, -81], [18, -88]], [13, 9.4, 6.6, 6.4, 8], { ends: [1, 1], step: 0.7 }), { turn: 18, soft: 0.42 }), C.lily, { v: 0.15, lift: 2, edge: 0.7, tex: 'chalk' }); h.on(n, () => h.flat(band([[1, -50], [11.4, -60], [8, -70], [6, -82]], [5, 4, 3, 3]), '#d9cba0', { raw: 1, cut: 0, tex: 'chalk' }));
  const hd = h.piece([[11, -89], [14, -95.4], [21, -97], [27, -94], [29, -89], [25, -85], [17, -84]], C.lily, { v: 0.3, lift: 1.6, edge: 0.7, tex: 'chalk' }); h.on(hd, () => h.flat([[19, -93.4], [30, -94], [30, -88], [22, -88.4]], INK, { cut: 0.3, tk: 0 }));
  P.beak(h, [[26, -93.4], [40, -89], [62, -79.6, 1], [40, -85.4], [26, -88.2]], [[26, -89], [42, -85], [60, -79.4, 1], [40, -83.4], [25, -86]], [[25, -88.4], [42, -85.2], [60, -79.8]], RED, { w: 1.1 }); P.bead(h, 22.8, -91, 1.15, { on: '#efe2bf', lid: [-0.1, 0.3] }); };
/* a person's hand, coming in from the left, back of the hand up: sleeve, cuff, four fingers cut in one go with the hand, the thumb a piece of its own on top. (0, 0) is where it takes hold: between thumb and forefinger. 100 = knuckles to cuff */
W.hand = (h, o = {}) => { const S = o.skin || SKIN;
  h.piece([[-150, -30, 1], [-98, -33, 1], [-97, 24, 1], [-150, 30, 1]], o.sleeve || NAVY, { v: -0.05, lift: 3, edge: 0.8 }); const c = h.piece([[-104, -29, 1], [-86, -30, 1], [-85, 21, 1], [-103, 22, 1]], C.cream, { v: 0.1, lift: 2, edge: 0.7, tex: 'chalk' }); P.fold(h, c, [[-110, 4], [-80, 2], [-80, 40], [-110, 40]], '#d2bc85', 0, { tex: 'chalk' });
  const f = [[[-34, -20], [-14, -25], [6, -14]], [[-32, -8], [-6, -10], [10, 0]], [[-34, 4], [-10, 5], [4, 12]], [[-40, 14], [-22, 17], [-9, 21]]], w = [[13, 12, 9], [13.4, 12.4, 9.4], [13, 12, 9], [11.4, 10, 8]];
  const p = h.piece(sheet([[-90, -21], [-66, -26], [-42, -27], [-28, -24], [-24, -8], [-25, 8], [-36, 21], [-62, 20], [-90, 14]], ...f.map((l, i) => arm(l, w[i]))), S, { v: 0.12, lift: 2.6, edge: 0.7 }); h.on(p, () => { h.flat([[-100, 0], [-66, 4], [-40, 9], [-14, 16], [10, 22], [10, 50], [-100, 50]], S, { v: -0.34 }); });
  for (const q of [[[-36, -14.6], [-20, -17], [-3, -9.6]], [[-36, -2], [-20, -2.6], [-2, 4]], [[-40, 9], [-26, 10.4], [-10, 15]]]) h.slit(q, 1.7, { col: '#7a4a34', w: t => Math.pow(t, 0.4) * 0.9 + 0.1 });
  for (const [x, y, r] of [[4.4, -14.6, 38], [8, -0.8, 40], [1.6, 11, 34]]) h.at(x, y, 1, r).flat(ell(0, 0, 3.3, 2.5, 0, 9), '#e6cdb0', { v: 0.15, cut: 0, tk: 0 }); // the nails: paint, a tone lighter. No gleam
  const t = h.piece(raw(band([[-52, -22], [-34, -34], [-14, -36], [2, -29]], [17, 15, 12, 10], { ends: [1, 1], step: 0.8 }), { turn: 20, soft: 0.4 }), S, { v: 0.26, lift: 2.4, edge: 0.7 }); h.on(t, () => h.flat([[-60, -26], [-34, -31], [-12, -32], [6, -24], [6, -10], [-60, -10]], S, { v: -0.12 })); h.at(-0.6, -31.4, 1, 28).flat(ell(0, 0, 3.6, 2.6, 0, 9), '#e6cdb0', { v: 0.2, cut: 0, tk: 0 }); };
/* the crown: one strip of gold paper with five teeth, bent round; the back of it shows. Gold is for kings, for the rare and for the very large. (0, 0) is the middle of its lower edge, 40 wide */
W.crown = (h, o = {}) => { const G = C.gold; h.piece([[-17, -7], [-12, -11], [0, -12.4], [12, -11], [17, -7], [0, -2]], '#9a6a22', { v: -0.2, lift: 0.6, edge: 0.4 });
  const c = h.piece([[-19, -3], [-23, -22, 1], [-13, -13, 1], [-9, -27, 1], [0.6, -15, 1], [8, -29, 1], [13, -13.6, 1], [23.4, -23, 1], [19, -3], [9, 0.6], [0, 1.6], [-10, 0.8]], G, { v: 0.1, lift: 2, edge: 0.9 }); P.fold(h, c, [[-30, -30], [-13, -30], [-11, -12], [-13, 8], [-30, 8]], G, -0.4); P.fold(h, c, [[11, -34], [13, -14], [10, 8], [34, 8], [34, -34]], G, 0.4); h.slit([[-17.4, -4.6], [0, -1.4], [17.8, -4.6]], 1.3, { col: '#9a6a22' });
  for (const [x, y, r, q] of [[-22.8, -23, 2.6, C.red], [-8.8, -28, 2.6, '#335c89'], [8.2, -30, 3, C.red], [23.2, -24, 2.6, '#335c89']]) h.dab(x, y, r, r, 0, q, { v: 0.2, lift: 0.8, edge: 0.5, n: 9 }); };
root.WHO = W;
})(typeof self !== 'undefined' ? self : globalThis);
