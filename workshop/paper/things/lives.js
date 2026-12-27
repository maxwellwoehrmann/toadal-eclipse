/* BETWEEN TWO LIVES (PLAN.md 3.38). The egg on its leaf, whoever is asleep in it, its thousands of brothers and sisters, the skin when it bursts, and the tadpole that swims round the leaf.
   Everything clear is tracing paper: a ring with a cut edge, a flat pale tint inside, no spot of light.

     egg.back  egg.front      three sheets of tracing paper, one behind whoever is in it and two in front, and the ring they are glued to.    100 = the radius of the egg, (0, 0) its middle
     egg.cracks               three pictures: two tapering cuts more with every knock
     hatch.skin               the ring, torn, on its way outwards: three pictures, lying flat
     sleeper.*  swimmer.*     whoever is in there, and he a moment later, seen from above. They turn all the time and the lamp does not, so nothing of the lamp is on these pieces: bare grey paper, no edge, no shadow.
                              js/paper-lives.js dips each of them in the colour of the body you are going to have and lays edge and shadow under it as it lies just then. The tail is a strip the game cuts itself      */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, { TAU, D, rng, hash, lerp, clamp, curve } = K, { trace } = root.KINB;
const GREY = '#d6d6d6', DEEP = '#b4b4b4', INK = '#16262a';
// round, but cut by hand: n bites, each radius a little different
const round = (rx, ry, n, seed, x = 0, y = 0, much = 0.035) => { const r = rng(seed * 71 + 5), a0 = r() * TAU, p = r() * TAU, out = []; for (let i = 0; i < n; i++) { const a = a0 + (i + (r() - 0.5) * 0.5) / n * TAU, k = 1 + much * Math.sin(2 * a + p) + much * 0.7 * (r() - 0.5); out.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return out; };
const bare = { flat: 1, tex: 'sponge', tk: 0.8, big: 1.2 };

/* ================= the egg ================= */
const RING = round(97, 95, 22, 4);
KIT.thing('egg.back', { seed: 4, box: [-104, -104, 104, 104] }, h => {
  trace(h, round(95, 93, 20, 4), '#a9d4c0', { a: 0.46, edge: 0, lift: 0, tk: 0.7 });
  trace(h, round(78, 74, 17, 9, 7, 9), '#dff0cf', { a: 0.42, edge: 0.8, lift: 1.1, sa: 0.2, tk: 0.7 });
});
KIT.thing('egg.front', { seed: 4, box: [-106, -106, 106, 106] }, h => {
  // the sheet in front is smaller than the egg, and has slipped to the other side
  trace(h, round(83, 86, 18, 14, -7, -4), '#e9f4dc', { a: 0.2, edge: 0.7, lift: 1, sa: 0.16, tk: 0.6 });
  // one bend in it, where the light falls: a plane, not a spot
  trace(h, [[8, -92, 1], [44, -82], [74, -56], [92, -18, 1], [70, -30], [44, -50], [22, -72]], '#f6f7dd', { a: 0.3, edge: 0, lift: 0, tk: 0.5 });
  const line = curve(RING, true, 2), w = i => 5.4 + 2 * Math.sin(i * 1.9) + 1.4 * Math.sin(i * 0.7 + 2);
  // a hoop, wider here and narrower there
  const n = line.length, out = [], inn = []; for (let i = 0; i < n; i++) { const [x, y] = line[i], l = Math.hypot(x, y), a = i / n * 9, t = w(a); out.push([x * (l + t * 0.5) / l, y * (l + t * 0.5) / l]); inn.push([x * (l - t * 0.5) / l, y * (l - t * 0.5) / l]); }
  h.piece(K.cutout(out, inn), '#dfead2', { flat: 1, lift: 2, edge: 0.8, tex: 'chalk', tk: 0.4, cut: 0 });
});
/* a crack: from the rim inwards, wide at the rim and nothing at its end; it goes through the ring as well. [where on the rim in degrees, how far in, which way it bends, how wide] */
const CRACKS = [[-58, 64, 1, 8.6], [150, 52, -1, 7.4], [22, 58, -1, 8], [-122, 68, 1, 8.6], [88, 54, 1, 7.4], [-18, 42, 1, 6.6]];
const crack = (h, [deg, far, way, w], wide = 1) => { const c = Math.cos(deg * D), s = Math.sin(deg * D), at = (r, v) => [c * r - s * v, s * r + c * v, 1], W = w * wide,
    z = [[103, 0, 1], [98 - far * 0.34, way * 6, 0.7], [98 - far * 0.52, -way * 2, 0.46], [98 - far, way * 7, 0.02]], o = { raw: 1, cut: 0, col: '#2a615f', deep: 0, rim: '#f7f8e2' };
  h.hole([...z.map(([r, v, k]) => at(r, v - W / 2 * k)), ...z.slice().reverse().map(([r, v, k]) => at(r, v + W / 2 * k))], null, o);
  // it forks once
  const [r, v] = z[1]; h.hole([at(r + 3, v - W * 0.3), at(r - far * 0.3, v + way * far * 0.34), at(r - 3, v + W * 0.3)], null, o); };
KIT.thing('egg.cracks', { seed: 4, box: [-106, -106, 106, 106], frames: [{ n: 1 }, { n: 2 }, { n: 3 }] }, (h, o) => { const n = o.n || 3; CRACKS.slice(0, n * 2).forEach((q, i) => crack(h, q, 0.86 + 0.24 * (n - 1 - (i >> 1))));
  // where two cuts meet a corner of the sheet stands up
  const flap = (p, l) => h.piece(p.map(q => [...q, 1]), '#f1f5e0', { flat: 1, lift: l, edge: 0.8, raw: 1, tex: 'chalk', tk: 0.4 });
  if (n > 1) flap([[86, 27], [66, 20], [60, 38], [80, 44]], [0.6, 86, 34, 3.4, 62, 28]); if (n > 2) flap([[-49, -78], [-32, -58], [-56, -50], [-66, -66]], [0.6, -60, -74, 3.4, -44, -54]); });

/* ================= it bursts ================= */
/* the ring lies on the water in rags: long ones first, thin at both ends. [how far out, how high, how many, how much of the ring there still is, how wide] */
const BURST = [[122, 64, 6, 0.9, 15], [170, 90, 8, 0.62, 13], [214, 114, 8, 0.36, 10]];
KIT.thing('hatch.skin', { seed: 12, box: [-250, -142, 250, 142], frames: BURST.map((q, i) => ({ i })) }, (h, o) => { const i = o.i || 0, [R, H, n, much, w] = BURST[i], r = rng(300 + i * 17); let a = r() * 0.6;
  for (let j = 0; j < n; j++) { const len = TAU / n * much * (0.66 + 0.62 * r()), m = a + TAU / n / 2, k = 0.95 + 0.11 * r(), out = [], inn = [], S = 7, lean = (r() - 0.5) * 0.12; for (let s = 0; s < S; s++) { const v = s / (S - 1), t = m + (v - 0.5) * len, q = k + lean * (v - 0.5) * 2, half = w * (0.12 + 0.88 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * v)), 0.7)) * (0.8 + 0.45 * r()) / 2, x = Math.cos(t), y = Math.sin(t); out.push([x * (R * q + half), y * (H * q + half * 0.8)]); inn.push([x * (R * q - half), y * (H * q - half * 0.8)]); }
    trace(h, out.concat(inn.reverse()), j % 3 ? '#d5e8d4' : '#eef4dc', { a: 0.72, edge: 0.9, lift: 1.6, sa: 0.3, tk: 0.5, seed: 700 + i * 20 + j }); a += TAU / n; } });

/* ================= who is in it ================= */
/* Curled up, his nose to the left. Three ages, one for each knock: the longer you knock the more of him there is.       100 = the radius of the egg.
     sleeper.body 0 .. 2     sleeper.mark: what is paler on him     sleeper.eyes 0 shut, 1 one of them opens, 2 both     sleeper.iris the coloured part of those     sleeper.legs the first of his legs, at two */
const AGE = [
  [[-50, -6, 1], [-49, -22], [-34, -34], [-12, -37], [10, -28], [24, -9], [25, 9], [10, 24], [-13, 28], [-36, 20], [-49, 6]],
  [[-57, -5, 1], [-55, -22], [-40, -36], [-17, -40], [8, -32], [25, -13], [28, 7], [13, 24], [-12, 30], [-39, 23], [-55, 8]],
  [[-62, -3, 1], [-60, -21], [-45, -37], [-22, -43], [4, -36], [24, -19], [31, 2], [20, 22], [-6, 32], [-36, 28], [-58, 12]]];
const EYES = [[[-36, -19], [-34, 9]], [[-42, -20], [-40, 10]], [[-46, -21], [-44, 12]]], ER = [8.6, 9.6, 10.8];
const ages = AGE.map((q, n) => ({ n }));
KIT.thing('sleeper.body', { seed: 21, box: [-66, -48, 36, 38], frames: ages }, (h, o) => { const n = o.n || 0, p = h.flat(AGE[n], GREY, bare); h.on(p, () => { h.flat([[-20, -60], [40, -60], [50, 40], [-4, 44], [10, 22], [15, 0], [2, -24]], DEEP, { ...bare, a: 0.62 }); }); EYES[n].forEach(([x, y]) => h.flat(K.ell(x, y, ER[n] * 1.22, ER[n] * 1.16), GREY, bare)); });
KIT.thing('sleeper.mark', { seed: 22, box: [-66, -48, 36, 38], frames: ages }, (h, o) => { const n = o.n || 0, k = [0.86, 0.94, 1.04][n]; h.at(0, 0, k).flat([[-38, -6], [-24, -12], [-6, -11], [8, -4], [11, 2], [-2, 6], [-20, 6], [-34, 2]], GREY, { ...bare, a: 0.7 }); [[-8, -26, 4], [10, -15, 3.2], [-6, 19, 3.6], [12, 12, 2.6]].slice(0, n * 2).forEach(([x, y, r], i) => h.dab(x * k, y * k, r, r * 0.8, 20 * i, GREY, { flat: 1, tk: 0.5, a: 0.8 })); });
KIT.thing('sleeper.iris', { seed: 23, box: [-66, -48, 36, 38], frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => { const n = o.n || 0; EYES[n].forEach(([x, y], i) => { if (n + i < 2 || (n === 1 && i === 0)) return; h.flat(K.ell(x - 0.6, y, ER[n] * 0.84, ER[n] * 0.82), GREY, { ...bare, tk: 0.3 }); }); });
/* what is black in his eyes, and the cut of a lid that is shut. This one is not dipped in anything */
KIT.thing('sleeper.eyes', { seed: 24, box: [-66, -48, 36, 38], frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => { const n = o.n || 0; EYES[n].forEach(([x, y], i) => { const r = ER[n], open = n === 2 || (n === 1 && i === 1), s = i ? 1 : -1; if (open) { h.flat(K.ell(x - 1.6, y, r * 0.38, r * 0.52), INK, { flat: 1, tk: 0.2 }); return; }
    // asleep: his nose is to the left, so the lid is shut from the front to the back, and bends outwards
    h.slit([[x - r * 0.95, y - s * r * 0.1], [x - r * 0.4, y + s * r * 0.42], [x + r * 0.35, y + s * r * 0.44], [x + r * 0.95, y - s * r * 0.05]], r * 0.36, { col: INK }); }); });
KIT.thing('sleeper.legs', { seed: 25, box: [-20, -14, 40, 52] }, h => { h.flat([[-2, 8], [10, 6], [20, 14], [22, 25], [12, 33], [2, 38], [-6, 45, 1], [-7, 37], [-14, 37, 1], [-6, 31], [4, 25], [7, 19]], GREY, bare); });

/* ================= he swims ================= */
/* From above, his nose to the right.      100 = the radius of his body.     Two hind legs come first, then two front ones. (0, 0) of a leg is where it is fixed to him, and it is laid under the body */
KIT.thing('swimmer.body', { seed: 31, box: [-124, -96, 124, 96] }, h => { const p = h.flat([[116, -4], [108, -34], [82, -62], [40, -80], [-8, -84], [-58, -68], [-96, -36], [-112, 2], [-98, 40], [-56, 74], [-4, 86], [46, 78], [88, 56], [110, 28]], GREY, bare);
  h.on(p, () => { h.flat([[-140, -110], [-30, -110], [-66, -62], [-88, -20], [-86, 22], [-58, 66], [-20, 110], [-140, 110]], DEEP, { ...bare, a: 0.6 }); }); for (const [x, y] of [[52, -50], [54, 47]]) h.flat(K.ell(x, y, 33, 31), GREY, bare); });
KIT.thing('swimmer.mark', { seed: 32, box: [-124, -96, 124, 96] }, h => { h.flat([[96, -3], [70, -16], [36, -14], [-4, -20], [-50, -12], [-84, 3], [-46, 17], [2, 21], [40, 13], [74, 12]], GREY, { ...bare, a: 0.75 }); for (const [x, y, r, s] of [[-22, -54, 13, 10], [-60, -40, 9, 30], [8, 60, 12, -10], [-40, 48, 10, 15], [-74, 26, 7, 0]]) h.dab(x, y, r, r * 0.8, s, GREY, { flat: 1, tk: 0.5, a: 0.85 }); });
KIT.thing('swimmer.iris', { seed: 33, box: [-124, -96, 124, 96] }, h => { h.flat(K.ell(58, -52, 23, 21), GREY, { ...bare, tk: 0.3 }); h.flat(K.ell(60, 49, 22, 21.5), GREY, { ...bare, tk: 0.3 }); });
KIT.thing('swimmer.eyes', { seed: 34, box: [-124, -96, 124, 96] }, h => { h.flat(K.ell(66, -53, 9, 14), INK, { flat: 1, tk: 0.2 }); h.flat(K.ell(68, 48, 9, 13.5), INK, { flat: 1, tk: 0.2 }); h.slit([[106, -9], [104, -3], [105, 4]], 3, { col: INK }); });
// hind legs: thigh outwards, shin back, three toes with a web. Left and right are two cuts
const HIND = [[[8, -8], [2, -30], [-18, -52], [-40, -56], [-62, -42], [-88, -40], [-118, -54, 1], [-108, -36], [-126, -28, 1], [-106, -22], [-116, -6, 1], [-90, -18], [-60, -22], [-44, -34], [-28, -30], [-22, -10], [-10, 6]],
  [[8, 8], [4, 32], [-14, 54], [-36, 60], [-60, 46], [-84, 44], [-112, 60, 1], [-104, 42], [-124, 36, 1], [-104, 27], [-118, 12, 1], [-88, 21], [-58, 26], [-42, 38], [-28, 32], [-20, 10], [-8, -6]]];
const FORE = [[[-12, 4], [-10, -18], [2, -40], [20, -52], [40, -62, 1], [34, -48], [54, -46, 1], [38, -38], [48, -26, 1], [28, -32], [16, -22], [12, 2]], [[-12, -4], [-8, 20], [4, 42], [22, 50], [44, 62, 1], [36, 46], [56, 42, 1], [38, 36], [46, 22, 1], [28, 31], [16, 20], [12, -2]]];
KIT.thing('swimmer.hind', { seed: 35, box: [-130, -64, 14, 66], frames: [{ i: 0 }, { i: 1 }] }, (h, o) => { h.flat(HIND[o.i || 0], GREY, bare); });
KIT.thing('swimmer.fore', { seed: 36, box: [-16, -66, 60, 66], frames: [{ i: 0 }, { i: 1 }] }, (h, o) => { h.flat(FORE[o.i || 0], GREY, bare); });
})(typeof self !== 'undefined' ? self : globalThis);
