/* (flies2, not flies-2: the kit loads by the alphabet, and flies.js has to be there first)
   WHAT THE ORDINARY FLY DOES BESIDES FLYING: it sits and is noticed, it is dazed and sees double, it sits on the wall of the shop, it is frozen in, it goes round a cow, it is money.
   And the parts of it that others wear (fly.part.*, FLYKIT.wings, FLYKIT.eyes, FLYKIT.legs). Everything that is only another name for a picture of flies.js stands at the end.                      */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, FK = root.FLYKIT, { ell, band, D, ring } = K, { COATS, F, G, AT, BT, HE, wing, bent, leg, eye, nape, belts, stripe, face, lay, hat, up, BEATS, SITS } = FK;
const GREY = '#8d98a2', DARK = '#12202a', STRAW = '#d8c27c', MIST = '#cfe0cf', thing = KIT.thing;

/* ================= for whoever cuts another fly =================
   The wings and the eyes are what makes a fly of a house and of an alarm clock. Never cut them in pairs: the right one is a little higher, a little larger, and the cap hangs differently.
     FLYKIT.wings(h, { at: [[x, y], [x, y]], l: 45, w: 25, turn: [170, -2], col, vein, plane: [0, 0.5] })   behind the body. h.beat (or o.beat) 1 up, 2 down
     FLYKIT.eyes(h, { at: [[x, y, r], [x, y, r]], cap: [[outside, inside], [inside, outside]], col, low, dark })   in front of it. Without cap it is awake
     FLYKIT.legs(h, [[[hip], [knee], [foot]], ..], w, col)                                                                                                                              */
FK.wings = (h, o = {}) => { const [a, b] = o.at || [[-12, 0], [13, -1]], l = o.l || 45, w = o.w || 25, t = o.turn || [170, -2], v = o.plane || [0, 0.5], c = { W: o.col, V: o.vein, bent: o.bent, U: o.under }, q = o.beat === undefined ? h : h.at(0, 0, 1, 0, { beat: o.beat });
  wing(q, c, a[0], a[1], t[0], l, w, v[0], { lean: 0.35, still: o.still }); return o.bent ? bent(q, c, b[0], b[1], t[1] - 10, l * 1.24, w * 1.04, v[1], { lean: -0.2, at: 0.54, fold: 53, still: o.still }) : wing(q, c, b[0], b[1], t[1], l, w, v[1], { lean: -0.35, still: o.still }); };
FK.eyes = (h, o = {}) => { const [a, b] = o.at || [[-12.4, -18, 11.8], [13.4, -19.6, 12.2]], cap = o.cap === undefined ? [[-0.12, 0.06], [0, -0.2]] : o.cap || [0, 0], c = { E: o.col, R: o.low, K: o.dark }; eye(h, c, a[0], a[1], a[2], cap[0], { rot: -6, tall: o.tall }); eye(h, c, b[0], b[1], b[2], cap[1], { rot: 6, tall: o.tall }); };
FK.legs = (h, list, w = 4.6, col) => { for (const q of list) leg(h, { K: col }, q, w); };
thing('fly.part.wings', { seed: 8, frames: BEATS }, (h, o) => FK.wings(h, o)); thing('fly.part.wings.bent', { seed: 8, frames: BEATS }, (h, o) => FK.wings(h, { bent: 1, ...o })); thing('fly.part.eyes', { seed: 8, frames: [{}, { cap: null }] }, (h, o) => FK.eyes(h, o));
thing('fly.part.legs', { seed: 8 }, (h, o) => FK.legs(h, [[[-11, 4], [-24, 6], [-29, 18], [-34, 20]], [[-10, 12], [-21, 18], [-24, 32], [-29, 35]], [[-6, 19], [-13, 31], [-10, 42], [-13, 45]], [[12, 3], [25, 3], [31, 14], [36, 15]], [[11, 11], [23, 15], [26, 28], [31, 30]], [[7, 18], [15, 29], [13, 41], [17, 43]]], o.w || 4.8, o.col));
// the body without wings, legs and head, for anything that is an insect under its pullover
thing('fly.part.insect', { seed: 8 }, (h, o) => { const c = { ...COATS.grey, ...(typeof o.coat === 'string' ? COATS[o.coat] : o.coat) }, a = h.piece([[-12, 8], [-16, 21], [-11, 34], [1, 39], [12, 33], [16, 20], [12, 8]], c.A, { v: 0.02, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 23], [0, 27], [20, 22], [20, 27], [0, 32], [-20, 28]], [[-14, 33], [0, 37], [14, 32], [12, 38], [0, 42], [-12, 38]]]);
  const t = h.piece([[-16, -6], [-18, 6], [-12, 17], [1, 20], [13, 16], [19, 5], [16, -7], [0, -11]], c.T, { v: 0.15, lift: up(h, 1.2), edge: 0.6 }); h.on(t, () => h.flat([[8, -16], [12, 0], [6, 22], [30, 22], [30, -16]], c.L, { v: 0 })); stripe(h, t, c, [[[[-7, -14], [-9, 4], [-6, 20]], [3, 4, 2]], [[[7, -14], [8, 4], [5, 20]], [3, 4, 2]]]); });
/* one loose wing, for when that is all that is left. (0, 0) is where it was fastened, 46 long. Two cuts: the left one and the right one */
thing('part.up.wing', { seed: 4, frames: [{}, { i: 1 }] }, (h, o) => { o.i ? wing(h, {}, 0, 0, -150, 46, 27, 0.1, { lean: 0.35, still: 1 }) : wing(h, {}, 0, 0, -28, 46, 26, 0.45, { lean: -0.35, still: 1 }); });

/* ================= sitting, so that you notice it =================
   Twelve snips of pale paper round the fly, pointed at both ends, no two alike. They creep like caterpillars: in the second picture every one has stretched its head forward; then the ring turns by FLYKIT.CREEP degrees, the first picture again, and the tails have caught up.
   Radius 60 for a fly of 100, its middle 24 above the feet: any wider, and it lays white teeth on the mouth of whoever is sat on */
FK.CREEP = 5;
thing('fly.sitting.ring', { seed: 6, frames: [{}, { i: 1 }] }, (h, o) => { const n = 12, R = 60, P = (a, r) => [Math.cos(a * D) * r, Math.sin(a * D) * r]; for (let i = 0; i < n; i++) { const a = i * 360 / n + (K.hash(i, 5) - 0.5) * 6, l = 11 + K.hash(i, 9) * 4 + (o.i ? FK.CREEP : 0), w = 1.35 + K.hash(i, 13) * 0.45, b = i % 3 ? 0 : 0.7;
    h.piece([[...P(a, R + b), 1], P(a + l * 0.4, R + w), P(a + l * 0.72, R + w * 0.8), [...P(a + l, R - b), 1], P(a + l * 0.62, R - w), P(a + l * 0.3, R - w * 0.7)], '#dfe8c8', { v: 0.1, lift: 0.7, edge: 0.4, cut: 0, tex: 'chalk', tk: 0.3 }); } });

/* ================= dazed =================
   The disc: one of three that go round over the head, on a flat ring round AT.dazed.stars; those at the back pass behind the head. Straw, not gold. And the second picture of it, that slides beside the first one: the same fly, cut out of tracing paper */
AT.dazed.stars = [-24, -27, 27, 7.5]; BT.dazed.stars = [-22, -27, 28, 8];
thing('fly.dazed.star', { seed: 9 }, h => h.dab(0, 0, 5.6, 5.2, 20, STRAW, { v: 0.35, lift: 1, edge: 0.6, n: 8, tk: 0.2 }));
const disc = (h, i, [x, y, rx, ry], back) => { const a = (i * 120 + 20) * D, s = Math.sin(a); if (s < 0 === !!back) h.dab(x + Math.cos(a) * rx, y + s * ry, 5.6 * (1 + 0.2 * s), 5.2 * (1 + 0.2 * s), 20 + i * 40, STRAW, { v: 0.35, lift: up(h, 1.6), edge: 0.6, n: 8, tk: 0.2, seed: 90 + i }); };
const GHOST = { T: '#a9c9c0', L: '#bdd8cc', S: '#8fb5ae', A: '#a0c2ba', B: '#8fb5ae', W: '#c4dccf', V: '#9dbfb6', E: '#b7c9b8', R: '#a3bcae', K: '#83aaa5', F: '#b9d2c6' };
for (const [n, p] of [['fly.dazed.double', 'dazed'], ['fly.dazedr.double', 'dazedr']]) { thing(n, { seed: 8 }, (h, o) => lay(h, h.px < 50 || o.far ? G[p] : F[p], { coat: GHOST, sits: 1, ...o })); thing(n + '.far', { seed: 8 }, (h, o) => lay(h, G[p], { coat: GHOST, sits: 1, ...o })); }
// the three of them in one still, to look at
thing('fly.dazed.stars', { seed: 8 }, (h, o) => { const far = h.px < 50, at = (far ? BT : AT).dazed.stars; KIT.of('fly.dazed.double').draw(h.at(20, 5, 1, 0), { bare: 1, far }); for (const i of [0, 1, 2]) disc(h, i, at, 1); lay(h, far ? G.dazed : F.dazed, { coat: 'grey', sits: 1, bare: o.bare }); for (const i of [0, 1, 2]) disc(h, i, at); });

/* ================= on the wall =================
   Seen from above, head up, both wings laid back over the belly, one over the other. It has only come in for a moment */
const wall = (h, c) => {
  leg(h, c, [[-8, -8], [-20, -16], [-17, -29], [-20, -33]], 4.6); leg(h, c, [[8, -9], [21, -15], [23, -28], [27, -31]], 4.6); leg(h, c, [[-10, 1], [-25, -2], [-36, 8], [-40, 7]], 4.6); leg(h, c, [[10, 0], [26, -4], [35, 4], [40, 3]], 4.6); leg(h, c, [[-9, 8], [-23, 16], [-27, 33], [-32, 37]], 4.6); leg(h, c, [[9, 7], [23, 13], [29, 29], [34, 32]], 4.6);
  const a = h.piece([[-12, 4], [-14, 18], [-9, 33], [0, 40], [9, 33], [14, 18], [12, 4]], c.A, { v: 0.05, lift: up(h, 1), edge: 0.6 }); belts(h, a, c, [[[-20, 24], [0, 21], [20, 24], [20, 30], [0, 27], [-20, 30]]]);
  wing(h, c, 5, -4, 68, 48, 22, 0.35, { lean: -0.5, still: 1 }); wing(h, c, -5, -4, 109, 49, 22, 0.05, { lean: 0.5, still: 1 });
  const t = h.piece([[-13, -13], [-16, -2], [-13, 7], [0, 10], [13, 7], [16, -3], [13, -14], [0, -17]], c.T, { v: 0.15, lift: up(h, 1.4), edge: 0.6 }); stripe(h, t, c, [[[[-8, -16], [-9, -3], [-6, 9]], [2.6, 3.8, 2]], [[[-1, -18], [-1, -3], [-1, 10]], [2, 3, 2]], [[[7, -16], [7, -3], [5, 9]], [2.6, 3.8, 2]]]);
  face(h, c, [[-8, -20], [0, -31], [8, -20], [0, -13]], 0); nape(h, c, -9.8, -20.6, 10, 16); nape(h, c, 10, -21.6, 10.2, -16); };
const wallfar = (h, c) => { for (const q of [[[-9, -6], [-23, -14], [-21, -30]], [[9, -6], [24, -13], [26, -28]], [[-9, 0], [-28, -1], [-38, 9]], [[9, -1], [29, -3], [39, 6]], [[-8, 6], [-24, 16], [-28, 34]], [[8, 6], [24, 14], [30, 31]]]) leg(h, c, q, 6.4);
  wing(h, c, 5, -4, 70, 49, 27, 0.35, { lean: -0.5, still: 1 }); wing(h, c, -5, -4, 108, 50, 27, 0.05, { lean: 0.5, still: 1 }); const t = h.piece([[-13, -14], [-17, -1], [-12, 9], [0, 12], [12, 9], [17, -2], [13, -15]], c.T, { v: 0.15, lift: up(h, 1.3), edge: 0.6 }); h.on(t, () => h.flat([[-3, -20], [3, -20], [2.4, 14], [-2.4, 14]], c.S, { tk: 0.2 })); nape(h, c, -10.6, -19.4, 12, 14); nape(h, c, 11, -20.6, 12.2, -14); };
for (const n of ['fly.wall', 'wallfly']) thing(n, { seed: 8 }, (h, o) => lay(h, h.px < 34 || o.far ? wallfar : wall, { coat: 'grey', sits: 1, ...o }));

/* ================= under 14 px: round a cow, in the ice =================
   Three to five pieces. The eyes are a third of it, there are no legs but where they are the joke */
const T = {};
T.arms = (h, c, o) => { wing(h, c, -9, 4, 178, 46, 34, 0.05, { lean: 0.3 }); wing(h, c, 9, 2, -7, 46, 34, 0.5, { lean: -0.3 }); if (o.legs) for (const q of [[[-9, 20], [-20, 26], [-17, 42]], [[8, 20], [20, 24], [24, 40]]]) leg(h, c, q, 9); h.piece([[-16, 0], [-17, 18], [-8, 35], [2, 38], [12, 33], [18, 16], [16, 0]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); eye(h, c, -14, -9, 16.4, [-0.34, 0.06]); eye(h, c, 15, -11, 17, [0.04, -0.4]); };
T.right = (h, c, o) => { wing(h, c, 2, -8, -128, 46, 33, 0.4, { lean: 0.4 }); if (o.legs) for (const q of [[[-10, 8], [-14, 22], [-26, 26]], [[6, 9], [8, 24], [-3, 32]]]) leg(h, c, q, 9); h.piece([[-40, 5], [-28, -9], [-6, -14], [16, -11], [20, 2], [8, 13], [-14, 15], [-32, 13]], c.T, { v: 0.12, lift: up(h, 1.2), edge: 0.6 }); eye(h, c, 22, -7, 18, [-0.36, 0.06]); };
T.left = (h, c, o) => { wing(h, c, -1, -9, -44, 47, 33, 0.5, { lean: -0.4 }); if (o.legs) for (const q of [[[10, 8], [17, 20], [29, 21]], [[-6, 9], [-4, 24], [8, 31]]]) leg(h, c, q, 9); h.piece([[41, 0], [27, -13], [6, -15], [-16, -9], [-18, 4], [-6, 14], [16, 13], [33, 9]], c.T, { v: 0.16, lift: up(h, 1.2), edge: 0.6 }); eye(h, c, -22, -5, 18, [0.1, -0.34]); };
for (const p in T) thing('fly.tiny.' + p, { seed: 8, frames: BEATS }, (h, o) => lay(h, (q, c) => T[p](q, c, o), { coat: 'grey', ...o }));
// around her head. Three of them, never the same way
for (const n of ['fly.cow', 'cow.flies']) thing(n, { seed: 8, frames: [{ p: 'right' }, { p: 'left' }, { p: 'arms' }] }, (h, o) => lay(h, (q, c) => T[o.p || 'right'](q, c, o), { coat: 'grey', ...o }));
/* in the ice: stopped in the middle of a beat, each at its own odd angle (the turn is cut in, so that the light still comes from the upper right). Its paint has gone cold */
const COLD = { T: '#7fa3bd', L: '#b7d0df', S: '#3d5a75', A: '#7fa3bd', B: '#3d5a75', W: '#d5e4e4', V: '#93a9b4', E: '#a8604f', R: '#7c3f38', K: '#2b4452', F: '#b9c4c4' }, ICE = [{ p: 'arms', turn: 52, beat: 1 }, { p: 'right', turn: -38, beat: 2 }, { p: 'left', turn: 158, beat: 0 }];
for (const n of ['fly.ice', 'ice.flies']) thing(n, { seed: 8, frames: ICE }, (h, o) => { const i = { ...ICE[0], ...o }; lay(h.at(0, 0, 1, i.turn), (q, c) => T[i.p](q, c, { legs: 1 }), { coat: COLD, sits: 1, bare: 1, beat: i.beat }); });

/* ================= money =================
   The fly in front of every price: one colour, 17 x 15 px, so it is only a shape, and on an ordinary screen it is 17 x 15 dots: two units are one dot, and it is cut on that grid.
   Two eyes, a little smaller than the wings and a dot apart; the breast close under them, but not joined to them (joined it was a frog from above); one dot of belt left open; mostly belly; legs with one full row of dots in them.
   (Five equal blobs with equal gaps were the paw of a dog, four petals and two grey dots a flower.) In css it is a mask (out/flies-price.svg, and as text in things/flies.data.json) */
{ const two = (x, y, r, q, s) => ell(x, y, r, q, 0, 30).filter(p => (s < 0 ? p[0] < 15.9 : p[0] > 18.1));
  FK.PRICE = [[[0.2, 15.4], [1.2, 12], [4.8, 10.2], [9.2, 10.8], [12.6, 12.2, 1], [14.6, 10.8], [19.6, 10.6], [21.6, 11.8, 1], [25.2, 9.8], [29.6, 9.2], [33, 11.2], [33.9, 14.4], [31, 17.1], [26.2, 17], [22.4, 15.8, 1], [22, 18, 1], [12, 18.1, 1], [11.6, 16.2, 1], [7.6, 17.9], [3, 18.1]], [[11.6, 20.1, 1], [22.4, 19.9, 1], [21.8, 25], [17.6, 30], [12.6, 25.4]], two(11.9, 4.8, 4.3, 4.6, -1), two(22.2, 4.5, 4.5, 4.6, 1),
    [[9.6, 19, 1], [10.6, 21.8, 1], [8.4, 24.2], [8.1, 29.6, 1], [5.1, 29.6, 1], [5.3, 22.8]], [[24.4, 18.4, 1], [23.4, 21.4, 1], [25.6, 23.6], [26, 29.2, 1], [29.1, 29.2, 1], [28.7, 22.4]]]; }
for (const n of ['fly.price', 'price.fly']) thing(n, { seed: 8 }, (h, o) => { const q = h.at(-17, -15); for (const p of FK.PRICE) q.flat(p, o.col || DARK, { flat: 1, cut: 0, tk: 0 }); });

/* ================= a hat for somebody who is no gentleman =================
   "Bet you cannot get the one with the hat." The hat alone, to be laid on any pose at its point hat [x, y, turn, size]; over: for the one that is seen from above */
thing('bet.hat', { seed: 8 }, h => hat(h, [0, 0, 0, 1])); thing('bet.hat.over', { seed: 8 }, h => hat(h, [0, 0, 0, 1], { over: 1 }));
thing('fly.bet.hat', { seed: 8, frames: BEATS }, (h, o) => lay(h, (q, c) => { const far = q.px < 50; (far ? G : F).arms(q, c); hat(q, (far ? BT : AT).arms.hat); }, { coat: 'grey', ...o }));

/* ================= other names for the same picture ================= */
const near = (a, b) => (h, c, o) => (h.px < 50 ? b : a)(h, c, o), as = (names, f, o = {}, meta = {}) => names.forEach(n => thing(n, { seed: o.sits ? 5 : 8, ...meta }, (h, q) => lay(h, f, { ...o, ...q })));
// the one of the whole story, sitting very still: on the next sight, on every postcard, on the Moon, on your nose, and as a hat. The black shape of it in front of the Moon, only from the side: from the front it was a mouse with two round ears
as(['fly.worn', 'hat.fly', 'climb.fly', 'postcard.fly', 'ride.fly', 'ending.fly'], near(F.sitl, G.sitl), { coat: 'bent', sits: 1 }); as(['glass.fly'], near(F.sitl, G.sitl), { coat: 'bent', sits: 1 }, { frames: SITS }); as(['fly.bent'], near(F.arms, G.arms), { coat: 'bent' }, { frames: BEATS });
for (const [n, p] of [['fly.bent.shadow', 'left'], ['fly.bent.shadow.right', 'right'], ['fly.bent.shadow.left', 'left']]) thing(n, { seed: 8, frames: BEATS }, (h, o) => { const q = h.at(0, 0, 1, 0, { beat: o.beat || 0 }); q.mono = '#101e25'; F[p](q, HE); });
// further off: the small one, a fifth smaller, and the air between it and you
thing('fly.far', { seed: 8, frames: BEATS }, (h, o) => lay(h.at(0, 0, 1, 0, { far: 0.44 }), G.arms, { coat: 'grey', ...o }));
as(['fly.sitting'], near(F.sit, G.sit), { coat: 'grey', sits: 1 }, { frames: SITS }); as(['fly.edge'], near(F.sitl, G.sitl), { coat: 'grey', sits: 1 }); as(['fly.dazed'], near(F.dazed, G.dazed), { coat: 'grey', sits: 1 });
as(['fly.pill', 'pill.awake', 'fly.bet'], G.arms, { coat: 'grey', sits: 1 }); as(['fly.web'], near(F.up, G.up), { coat: 'gold', sits: 1 });
// many at once, never the same stamp twice running
const ROW = ['arms', 'right', 'up', 'left', 'hover'], some = list => list.map(p => ({ p }));
for (const n of ['fly.toss', 'bet.toss', 'fly.icons']) thing(n, { seed: 8, frames: some(ROW) }, (h, o) => lay(h, G[o.p || 'arms'], { coat: 'grey', sits: 1, ...o })); for (const n of ['fly.stream', 'travel.flies']) thing(n, { seed: 8, frames: some(['left', 'up', 'arms']) }, (h, o) => lay(h, G[o.p || 'left'], { coat: 'grey', ...o })); for (const n of ['fly.snack', 'hand.snacks']) thing(n, { seed: 8, frames: some(['arms', 'right', 'left']) }, (h, o) => lay(h, near(F[o.p || 'arms'], G[o.p || 'arms']), { coat: 'grey', sits: 1, ...o }));
// their portraits, each in another pose, as somebody sits for a photograph
for (const [n, p] of Object.entries({ grey: 'arms', green: 'right', blue: 'up', brown: 'sit', suit: 'arms', plum: 'left', silver: 'back', pearl: 'sitl', tophat: 'arms', gold: 'arms' })) thing('fly.' + n, { seed: p[0] === 's' ? 5 : 8, frames: p[0] === 's' ? SITS : BEATS }, (h, o) => lay(h, near(F[p], G[p]), { coat: n, sits: p[0] === 's', small: h.px < 50, ...o }));
Object.assign(FK, { T, wall, wallfar, COLD, GHOST, ICE });
})(typeof self !== 'undefined' ? self : globalThis);
