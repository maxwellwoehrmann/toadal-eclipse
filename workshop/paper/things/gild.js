/* GILD: the giga golden frog. A hundred golden toads (kin-axolotl-golden.js) have become one, and there is hardly anything on it: smooth, plain, gold from its lids to its fingers.
     gild          the frog, 100 units are its size, (0, 0) the ground under its middle. Broad and low, because there is a Moon over the place where it sits. Whole at rest, and as patches over that:
                   how far its lids have come down, where it looks, and its throat when it sings. It never opens its mouth: it has nothing to say, and it has eaten
     gild.moss     what it sits on: a cushion of moss out of a cloud forest, and three leaves that have come down
     gild.halo     what says that it is royal, without a crown: one wreath of small gold leaves, standing behind its head. (0, 0) is where they all point to
     gild.leaf     four of them by themselves, for when the wreath opens, (0, 0) is their stalk */
(function (root) {
'use strict';
const K = root.PAPERKIT, { ell, curve, lerp, D } = K, { arm, fingers, sheet } = root.LIMBS, { put, limb, nose } = root.KIN, KIT = root.KIT, CAST = root.CAST;
const S = '#efb137', LIT = '#f8cb62', DEEP = '#d18f26', PALE = '#f4c866', LIP = '#fae09a', BALL = '#1b1a1d', RIM = '#f9d67f', LIGHT = '#f3ead0', MOSS = '#3f6b4c', MOSSY = '#5f8a52', DARK = '#23483f', STRAW = '#d8c27c';
const BOX = [-104, -112, 104, 22];

/* ---------- the frog ---------- */
const EYES = [[-33, -78.6, 10.2, 10.4, -6], [34.4, -79.6, 10.6, 10.8, 6]];
// a black ball under a gold lid, and in it one slit of light, like a little window: it tells where it looks
const eye = (h, e, i, lid, look) => { h.at(e[0], e[1], 1, e[4]).piece(ell(0, 0.4, e[2] * 1.26, e[3] * 1.2, 0, 22), lid > -0.5 ? RIM : S, { v: lid > -0.5 ? (i ? 0.2 : -0.05) : i ? 0.34 : 0.08, lift: 1.3, edge: 0.5, cut: 0, tk: 0.2 });
  CAST.eye(h, e, i ? -1 : 1, lid, look, { skin: S, iris: BALL, pouch: 0, v: i ? 0.4 : 0.14, cut: 2.2, fold: DEEP, bare: 1, under: (g, rx, ry) => { const x = rx * (0.26 + look[0] * 0.4), y = ry * (0.2 + look[1] * 0.3); g.flat([[x - 1.3, y - 3.6], [x + 1.4, y - 3], [x + 1.8, y + 2.5], [x - 0.5, y + 3.3]], LIGHT, { flat: 1, cut: 0, tk: 0 }); } }); };
const toes = (x, y, list, palm = 6) => fingers(x, y, list.map(([a, l, b]) => [a, l, 6.6, 4.8, b || 0]), 'blunt', { palm });
const HAM = [[[-30, -8], [-42, -34], [-60, -46], [-76, -38], [-81, -19], [-70, -3], [-44, 3]], [[32, -9], [46, -36], [64, -48], [79, -39], [84, -20], [73, -3], [46, 2]]];
function hind(h) { for (const [i, x, v, list] of [[0, -78, -0.3, [[200, 17], [176, 21], [152, 20], [128, 15]]], [1, 81, 0.04, [[-22, 16], [2, 21], [28, 20], [54, 15]]]]) {
  put(h, sheet([[x - (i ? 18 : -18), -10], [x, -10], [x, 2], [x - (i ? 18 : -18), 3]], toes(x, -3, list)), S, v, 1.6);
  const P = put(h, HAM[i], S, v + 0.06, 2.2, { turn: 13 }); h.on(P, () => { h.flat(i ? [[20, 10], [26, -26], [52, -18], [84, -9], [96, 14]] : [[-96, 12], [-96, -60], [-68, -50], [-66, -24], [-44, -12], [-30, 10]], S, { v: v - 0.32 }); if (i) h.flat([[56, -60], [72, -44], [80, -24], [100, -24], [100, -60]], LIT, { v: 0.04 }); }); } }
// one round back, that goes out to the shoulders and comes in again
const BACK = [[-20, -84], [-42, -72], [-58, -50], [-63, -26], [-55, -5], [-28, 1], [4, 2], [34, 0.6], [57, -6], [65, -27], [60, -51], [44, -73], [22, -85]];
function back(h) { hind(h); const P = put(h, BACK, S, -0.06, 2.4, { turn: 15, soft: 0.42 }); h.on(P, () => { h.flat([[-90, -92], [-40, -80], [-49, -48], [-52, -20], [-34, 12], [-90, 12]], S, { v: -0.42 }); h.flat([[38, -92], [50, -66], [58, -44], [60, -20], [90, -20], [90, -92]], LIT, { v: 0 }); }); }
const BELLY = [[-34, -58], [-44, -40], [-47, -20], [-36, -4], [-14, 0], [4, 0.6], [22, -0.4], [39, -5], [49, -21], [46, -41], [36, -58]];
function belly(h) { const P = put(h, BELLY, PALE, 0.04, 1.6, { tex: 'chalk', tk: 0.4 }); h.on(P, () => { h.flat([[-90, -60], [-30, -54], [-37, -30], [-30, -14], [-6, -7], [30, -9], [70, -24], [70, 20], [-90, 20]], PALE, { v: -0.32, tex: 'chalk' }); h.flat([[24, -60], [38, -42], [40, -24], [70, -24], [70, -60]], PALE, { v: 0.3, tex: 'chalk' }); }); }
// its throat, full by so much, 0 to 1. It hangs a little, for it is not young any more
function throat(h, k) { const w = 1 + 0.07 * k, y = 13 * k, P = put(h, [[-37, -60], [-38 * w, -50 + y * 0.6], [-27 * w, -42.6 + y], [-9, -39 + y * 1.1], [9, -38.8 + y * 1.1], [27 * w, -42.4 + y], [38.6 * w, -50.4 + y * 0.6], [38, -60]], PALE, 0.12, 1.6 + 1.6 * k, { tex: 'chalk', tk: 0.4 });
  h.on(P, () => { h.flat([[-60, -64], [-30, -56], [-25, -48 + y * 0.8], [-8, -44 + y], [12, -43.6 + y], [32, -48 + y], [60, -56], [60, 0], [-60, 0]], PALE, { v: -0.24, tex: 'chalk' }); }); }
// its elbows are out, and its hands lie flat on the moss, each turned a little towards the other
function arms(h) { limb(h, [[42, -58], [62, -44], [62, -22], [43, -4]], [16, 18, 15, 11], toes(43, -4, [[196, 15, 4], [160, 19, 0], [124, 19, 0], [84, 15, -6]], 7), S, 0.24, { lift: 2.2, shade: 0.34 });
  limb(h, [[-40, -58], [-60, -43], [-60, -21], [-41, -2]], [16, 18, 15, 11], toes(-41, -2, [[-14, 15, -4], [22, 19, 0], [58, 19, 0], [98, 15, 6]], 7), S, -0.04, { lift: 2.2, shade: 0.34 }); }
const MOUTH = [[-43.4, -57.4], [-38, -60], [-20, -61.6], [1, -61.8], [22, -61.8], [39.6, -60.6], [45.4, -58]];
function head(h, few) { // the lower jaw, a thread of lip, and the head, which is one piece with both eyes on top of it
  const J = put(h, [[-41, -66], [-42.6, -57], [-34, -51.4], [-16, -48.6], [2, -48], [20, -48.6], [37, -51.8], [44.6, -57.6], [43, -66]], DEEP, 0.3, 2, { turn: 13, soft: 0.42 }); h.on(J, () => h.flat([[-70, -70], [-38, -58], [-22, -54], [0, -52.6], [22, -53.4], [34, -56], [34, -30], [-70, -30]], DEEP, { v: -0.02 }));
  CAST.lip(h, MOUTH.slice(1, -1), LIP, 0, 0, { min: 1.9, max: 2.8 });
  const P = put(h, [[-41, -60, 1], [-47, -60.6], [-50.4, -66], [-49.6, -76], [-46.6, -85.4], [-39, -91.6], [-29.4, -92.4], [-20, -88.4], [-10, -86], [1, -85.4], [12, -86.2], [21.6, -89], [31, -93.2], [41, -92.2], [48.4, -86], [51.6, -76.4], [52, -66.4], [48.6, -61], [42.6, -60.6, 1], [22, -61.8], [1, -61.8], [-20, -61.6]], S, 0.14, 3, { turn: 15, soft: 0.44 });
  h.on(P, () => { h.flat([[-80, -40], [-80, -110], [-44, -104], [-45, -82], [-33, -68], [-14, -64.6], [0, -40]], S, { v: -0.24 }); h.flat([[20, -110], [36, -96], [45, -84], [45, -70], [36, -58], [80, -50], [80, -110]], LIT, { v: 0 }); });
  nose(h, [-7, -71.4, 1], [8.6, -71.8, -1], 0.95); h.slit(MOUTH, 2.5, { w: q => Math.pow(Math.sin(Math.PI * q), 0.4) }); }
// lid: how far its eyes are open. half: it is looking up, and then they are further open than usual
const FRAMES = { rest: {}, low: { lid: 0.12 }, shut: { lid: -1 }, left: { look: [-1, 0] }, right: { look: [1, 0] }, up: { look: [0, -1], lid: 0.5 }, down: { look: [0, 1], lid: 0.24 }, sings1: { full: 0.5, lid: 0.12 }, sings: { full: 1, lid: -1 } };
KIT.thing('gild', { box: BOX, seed: 1989, patch: 1, frames: Object.values(FRAMES), coats: FRAMES, points: { mouth: [1, -60] } }, (h, o) => {
  const H = h.at(0, 0, 1, 0, { seed: 1989 }), lid = o.lid === undefined ? 0.36 : o.lid, look = o.look || [0, 0];
  H.n = 2000; back(H); H.n = 3000; belly(H); H.n = 4000; throat(H, o.full || 0); H.n = 5000; arms(H); H.n = 6000; head(H); H.n = 7000; EYES.forEach((e, i) => eye(H, e, i, lid, look)); });

/* ---------- what it sits on ---------- */
KIT.thing('gild.moss', { box: [-122, -34, 122, 30], seed: 77 }, h => {
  const { leafy } = root.TREES, mound = (P, col, v, n, size = 11) => { h.n = n; return h.piece(leafy(P, size, size * 0.2, n), col, { v, lift: 1.8, tex: 'sponge', tk: 0.8, edge: 0.7, ek: 0.18, cut: 0 }); };
  h.flat(ell(-3, 13, 116, 10), '#06151b', { a: 0.34, tk: 0 });
  mound([[-114, 10], [-110, -2], [-96, -12], [-78, -16], [-50, -20], [0, -22], [52, -21], [84, -17], [101, -10], [112, 1], [115, 11], [60, 17], [0, 19], [-60, 17]], DARK, 0, 100);
  mound([[-103, 12], [-98, 2], [-82, -5], [-58, -7], [-30, -9], [8, -9], [44, -8], [74, -7], [94, -1], [105, 9], [70, 17], [10, 21], [-60, 18]], MOSS, 0.08, 200);
  mound([[20, 17], [30, 8], [52, 3], [78, 4], [97, 10], [84, 17], [50, 20]], MOSSY, 0.2, 300); mound([[-92, 14], [-78, 8], [-58, 7], [-40, 12], [-50, 18], [-76, 19]], MOSSY, -0.1, 400);
  for (const [x, y, a, k, col] of [[-83, 8, 24, 0.9, LIT], [89, 5, -32, 0.8, S], [60, 15, 66, 0.8, STRAW]]) leaf(h.at(x, y, k, a), col, 0.2, 1); });

/* ---------- the wreath ---------- */
// one leaf: pointed at both ends, a fold down the middle, and one half of it in the shade. It lies from its stalk upwards
const LEAF = [[0, 1, 1], [-4.6, -5], [-5.4, -11], [-3, -18], [0.4, -24, 1], [4, -17.4], [5.2, -10], [3.8, -4]];
function leaf(h, col, v, lift = 1.5) { const P = h.piece(LEAF, col, { v, lift, edge: 0.6, soft: 0.3 }); h.on(P, () => h.flat([[0, 6], [0.3, -10], [0.6, -30], [-20, -30], [-20, 6]], col, { v: v - 0.34 })); }
// Two rows from each shoulder up to the middle, and every leaf points on along the way: those of the outer row lean out, those of the inner one in, and over the forehead there is a gap
const RING = []; for (const side of [-1, 1]) for (let i = 0; i < 9; i++) for (const out of [1, 0]) { const t = (i + (out ? 0 : 0.5)) / 9, a = lerp(116, 7, t) * D, w = [0.4, -0.7, 0.9, -0.3, 0.6, -0.9, 0.2][(i * 2 + out + (side > 0 ? 3 : 0)) % 7];
  RING.push({ out, x: side * Math.sin(a) * (out ? 75 : 71), y: -Math.cos(a) * (out ? 41 : 38), a: side * (lerp(116, 7, t) - 90) + side * (out ? 34 : -20) + w * 5, k: (out ? 0.94 : 0.8) * lerp(1.06, 0.84, t) + w * 0.04, col: out ? [LIT, S, LIT, STRAW][(i + (side > 0 ? 1 : 0)) % 4] : [S, DEEP][i % 2], v: side * 0.16 + (out ? 0.08 : -0.1) }); }
KIT.thing('gild.halo', { box: [-104, -72, 104, 46], seed: 15 }, h => { for (const out of [0, 1]) RING.forEach((q, i) => { if (q.out !== out) return; h.n = 100 + i * 10; leaf(h.at(q.x, q.y, q.k, q.a), q.col, q.v); }); });
const COATS = [LIT, S, STRAW, DEEP];
KIT.thing('gild.leaf', { box: [-12, -28, 12, 6], seed: 15, frames: COATS.map((_, n) => ({ n })) }, (h, o) => { const n = o.n || 0; h.n = 100 + n * 10; leaf(h, COATS[n], 0.05); });
// what the game has to know (gild.data.json): node -e "require('./workshop/paper/kit/host.js')().then(() => console.log(JSON.stringify(GILD)))"
root.GILD = { frames: { gild: Object.keys(FRAMES), 'gild.leaf': ['pale', 'gold', 'straw', 'deep'] }, wreath: RING.map(q => [q.x, q.y, q.a, q.k].map(v => Math.round(v * 100) / 100).concat(COATS.indexOf(q.col))), neck: [1, -70], eyes: EYES.map(e => e.slice(0, 2)), mouth: [1, -60] };
// all of it, as it sits there, only to look at
KIT.thing('gild.all', { box: [-124, -132, 124, 32], seed: 1989, frames: [{}, { lid: -1 }, { full: 1, lid: -1 }] }, (h, o) => { const T = KIT.THINGS, as = (id, x, y, arg) => T[id].draw(h.at(x, y, 1, 0, { seed: T[id].seed }), { ...arg }); as('gild.moss', 0, 0); as('gild.halo', 1, -70); as('gild', 0, 0, o); });
})(typeof self !== 'undefined' ? self : globalThis);
