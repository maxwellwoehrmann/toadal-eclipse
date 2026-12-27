/* SURINAM TOAD: 'surinam'. She has no mouth that opens, no tongue, no sac, and nobody carries her. So she is not put together out of parts: she is ONE whole picture, and over it lie small ones.
     surinam.P.rest   rest, and as patches over it shut, left, right, up, down (her eyes)          surinam.P.fold   half, folded: whole pictures again, for a closed fan has another outline. The eyes fit on all three
     surinam.P.young  peek, look, wave, wave2: the lid goes up, somebody looks out, waves, and goes back by the same way. (0, 0) is the middle of his lid. Laid on her at table.places [x, y, size]: five of them
     surinam.W. ..    she lies IN the pond, seen a little more from the side: legs what of her is under water (painted first of all, half clear), rest her back, above it, cut off where the water begins, far the same for a telephone
     surinam.L. ..    the same three for whoever plays as her, 2.53 and 3.8 dots a unit            surinam.shadow   her dark shape under the water, outline only
   With { young: 'wave' } she is surinam0 of the approved picture, cut for cut; at rest that lid lies shut, as all the others do. Lids are round pieces of paper with a darker one on them. Nowhere is there an empty hole:
   a hole is only seen with somebody in it, who fills it. (0, 0) is the water under the tip of her nose */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell, band, lerp, clamp, D } = K, { fingers, sheet, arm } = root.LIMBS, { put, limb } = root.KIN, CAST = root.CAST, KIT = root.KIT;
const P = { S: '#8c6a50', L: '#b9916a', M: '#5b4336', J: '#ecd9b4', W: '#75525a', T: '#dcbc8e', E: '#6e503f' };

/* a hind foot: five long toes and dark skin between them, scalloped like an umbrella. fold: 0 open, as approved, 1 an umbrella that has been put away */
function fan(h, x, y, a, l, spread, v, fold = 0) { const q = h.at(x, y, 1, a), n = 5, tips = [], pts = [[-4, -6]], s = lerp(spread, spread * 0.4, fold), deep = lerp(0.78, 0.86, fold), thin = lerp(1, 0.72, fold);
  for (let i = 0; i < n; i++) { const b = (i / (n - 1) - 0.5) * s, r = l * (0.84 + 0.22 * Math.sin((i + 0.7) / n * Math.PI)); tips.push([Math.cos(b * D) * r, Math.sin(b * D) * r]); if (i) { const m = ((i - 0.5) / (n - 1) - 0.5) * s; pts.push([Math.cos(m * D) * l * deep, Math.sin(m * D) * l * deep]); } pts.push([...tips[i], 1]); } pts.push([-4, 6]);
  put(q, pts, P.W, v, 1.6); tips.forEach((t, i) => q.piece(band([[-2, (i - 2) * 1.7], [t[0] * 0.55, t[1] * 0.52 + (i - 2) * 0.6], [t[0] * 1.04, t[1] * 1.04]], [3.6 * thin, 2.8 * thin, 1.7 * lerp(1, 0.86, fold)], { ends: [1, 1] }), P.T, { v: v + 0.1, lift: 0.7, edge: 0.3, tk: 0.2 })); }
const HANDL = [[158, 27, 4.6, 3, -10], [122, 33, 4.6, 3, -5], [86, 34, 4.6, 3, 0], [48, 27, 4.6, 3, 8]], HANDR = [[16, 25, 4.6, 3, 10], [52, 32, 4.6, 3, 6], [90, 35, 4.6, 3, 0], [126, 29, 4.6, 3, -6]];

/* the lids, close as blackberries, in rows that bend with the back: [x, y, size]. DUE is the one of the approved picture under which somebody is up early: larger, for he is nearly grown */
const LIDS = [[-25, -61, 4.8], [-12.6, -63.4, 5], [0, -64.4, 5], [12.6, -63.8, 5], [25, -61.4, 4.8], [-32, -52.4, 4.8], [-19, -54.6, 5.4], [-5.6, -55.8, 5.6], [32, -52.6, 4.8], [-25.6, -45, 5], [-12, -46.8, 5.4], [26.6, -43.6, 5], [-32, -37.4, 4.4], [-18.6, -38.6, 5], [-5, -39.4, 5.2], [9, -38.8, 5], [22, -36, 4.4]], DUE = [12, -49.4];
const PLACES = [[...DUE, 1], [-19, -54.6, 0.64], [-5, -39.4, 0.62], [32, -52.6, 0.58], [-25.6, -45, 0.6]];
const lid = (h, x, y, r) => { h.piece(ell(x, y, r, r * 0.62, 0, 12), P.E, { v: x > 8 ? 0.2 : -0.02, lift: 0.8, edge: 0.7, ek: 0.5, tk: 0.3, cut: 0 }); h.flat(ell(x - r * 0.12, y + r * 0.1, r * 0.6, r * 0.34, 0, 10), P.M, { v: x > 8 ? 0.1 : -0.1, cut: 0, tk: 0 }); };

// the larger lid has no dark middle: as large as this it would be a pit. One sees that it is a lid by its thickness, and by the crack at one side, where it was not put back quite straight
const due = h => { h.hole(ell(12.4, -49, 9.2, 5.9, 0, 16), null, { col: '#2a1a16', deep: 0, rim: P.L }); const Q = h.at(11.7, -49.9, 1, -3).piece(ell(0, 0, 9, 5.6, 0, 14), P.E, { v: 0.24, lift: 1.3, edge: 0.7, ek: 0.5, tk: 0.3, cut: 0 }); h.on(Q, () => h.flat([[0, -60], [6, -56], [8, -49], [16, -46], [24, -46], [24, -40], [0, -40]], P.E, { v: -0.06, tk: 0.2 })); };

/* somebody is up early. (0, 0) is the middle of his lid.
     peek   the lid stands a finger's breadth open and two eyes look out of the dark      look   his head is out as far as the eyes, the lid lies on it like a hat
     wave   the approved one: he holds the lid up with one hand, as one lifts the cover of a manhole      wave2   the hand has gone over to the other side */
function young(u, step) {
  const [X, Y] = DUE, q = u.at(-X, -Y, 1, 0), eyes = (dy, look = 0.5) => { for (const [x, y] of [[7.4, -48.4], [16.6, -48.8]]) { q.flat(ell(x, y + dy, 2.5, 2.3, 0, 10), P.J, { v: 0.1, cut: 0, tk: 0 }); q.flat(ell(x + look, y - 0.2 + dy, 1.7, 1.8, 0, 9), C.black, { flat: 1, cut: 0, tk: 0 }); } };
  q.seed = 88; q.n = 0; q.hole(ell(12, -49.4, 10.2, 6.6, 0, 16), null, { col: '#2a1a16', deep: 0, rim: P.L });
  const cover = (x, y, rot, rx = 10.6, ry = 3.6) => q.at(x, y, 1, rot).piece(ell(0, 0, rx, ry, 0, 12), P.E, { v: 0.45, lift: 2.2, edge: 0.7, ek: 0.5 });
  if (step === 'peek') { // no more of him than what fits under a lid that has only been lifted
    const F = q.path(ell(12, -49.4, 9.8, 6.2, 0, 24).map(p => q.T(p))); q.on(F, () => { q.n = 3; put(q, [[1, -40], [3, -46.4], [7, -48.6], [12, -49.2], [17, -48.8], [21, -46.6], [23, -40]], P.L, 0.05, 0.9); eyes(3); }); cover(11.6, -53.4, -8, 10.8, 5); return; }
  const wave = step === 'wave' || step === 'wave2', w2 = step === 'wave2'; if (wave) limb(q, w2 ? [[17.4, -47], [25, -51], [27.6, -59.4]] : [[17.4, -47], [23, -52.4], [21.6, -60.6]], [3.6, 3.2, 2.6], null, P.L, 0.3, { lift: 0.8, shade: 0 });
  q.n = 3; put(q, [[2.2, -47.4], [3.2, -52.4], [7, -56.6], [12, -58], [17, -56.8], [20.6, -52.6], [21.8, -47.4], [18, -43.9], [12, -42.6], [6, -43.9]], P.L, 0.2, 0.9);
  eyes(0, w2 ? 0.7 : 0.5); if (wave && !w2) cover(10.4, -59.2, -17); else cover(11.4, -57.4, -6, 10.8, 4);
  if (wave) { q.n = 9; put(q, sheet(fingers(w2 ? 28 : 21, w2 ? -60.6 : -61.6, w2 ? [[232, 5, 1.7, 1.3], [272, 5.4, 1.7, 1.3], [312, 4.6, 1.7, 1.3]] : [[196, 5.4, 1.7, 1.3], [230, 5, 1.7, 1.3], [268, 4.2, 1.7, 1.3]], 'blunt', { palm: 1.6 })), P.T, 0.3, 0.5); } }
const STEPS = { peek: { step: 'peek' }, look: { step: 'look' }, wave: { step: 'wave' }, wave2: { step: 'wave2' } };

/* two beads on the rim, far apart. She has no lids and cannot blink; when the game wants them shut, the skin round them closes like a purse */
const EYES = [[-20, -9.6, 5, 4, 0], [21.4, -10, 5, 4, 0]];
function bead(h, i, o) { const [x, y] = EYES[i], l = o.lid[i], [lx, ly] = o.look[i]; put(h, ell(x, y, 5, 4, 0, 12), P.L, i ? 0.3 : 0, 1, { cut: 0 });
  if (l < 0) { h.slit([[x - 4.6, y], [x, y + 1.6], [x + 4.6, y - 0.2]], 1.7); return; }
  const k = l > 0.8 ? 1.14 : 1, dx = clamp(lx, -1, 1) * 1.7, dy = clamp(ly, -1, 1) * 1; h.flat(ell(x + dx, y - 0.4 + dy, 3.1 * k, 2.8 * k, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }); h.flat(ell(x + 0.9 + dx, y - 1.4 + dy, 0.8, 0.7, 0, 6), P.J, { cut: 0, tk: 0 }); }

const draw = (h, o, to) => {
  if (to('back', 0)) { const f = o.fold || 0; // everything that lies behind: fans, thighs
    fan(h, -62, -50, 190 + 14 * f, 50, 80, -0.1, f); fan(h, 65, -53, -11 - 17 * f, 50, 82, 0.25, f);
    put(h, [[-34, -60], [-50, -66], [-66, -61], [-72, -51], [-62, -42], [-40, -42]], P.S, -0.35, 1.8); put(h, [[38, -63], [54, -69], [69, -64], [75, -54], [65, -45], [44, -45]], P.S, 0.12, 1.8); }
  if (to('arms', 4)) { // handlebars, and at their ends pale hands with a star on every finger
    limb(h, [[-42, -28], [-66, -31], [-80, -21], [-80, -3]], [15, 14, 12, 8.4], null, P.S, -0.18, { lift: 1.8, shade: 0.3 }); limb(h, [[44, -30], [69, -34], [84, -24], [85, -6]], [15, 14, 12, 8.4], null, P.S, 0.25, { lift: 1.8, shade: 0.3 });
    put(h, sheet(fingers(-80, -1, HANDL, 'star', { palm: 5.4 })), P.T, -0.05, 1.4); put(h, sheet(fingers(85, -4, HANDR, 'star', { palm: 5.4 })), P.T, 0.28, 1.4); }
  if (to('jaw', 32)) { const j = put(h, [[-45, -15, 1], [-40, -5], [-24, 3.4], [-7, 7.4], [9, 7.6], [26, 4], [41, -4], [46, -15, 1], [0, -14]], P.J, 0.1, 2.4, { tex: 'chalk' }); h.on(j, () => h.flat([[-60, -6], [-38, -3], [-22, 2], [-5, 4.8], [11, 4.8], [30, 1.6], [48, -6], [60, 16], [-60, 16]], P.J, { v: -0.34, tex: 'chalk' })); } // one long pale lip, right across
  if (to('head', 36)) { // the tray: head and body in one piece, square behind, ragged at the corners of the mouth, thorns along the edge, and a houseful on it
    const b = put(h, [[-6, -72], [10, -72], [27, -69.6], [40, -63.6], [46.6, -56, 1], [48.6, -54], [50, -46], [50, -39, 1], [52.6, -37.6], [53.6, -30], [55.6, -25, 1], [49, -23], [48, -19.6], [54, -14.6, 1], [46.4, -14], [39, -8], [28, -2.6], [15, 0.6], [7, 1.4, 1], [-6, 1.2, 1], [-14, 0.4], [-27, -3], [-38, -8.6], [-45.6, -14.4], [-53, -15.4, 1], [-47.4, -20.4], [-48.4, -24], [-54.6, -26.4, 1], [-52.4, -32], [-51.4, -39], [-48.6, -40, 1], [-49, -47], [-47.6, -54.6], [-45, -56.4, 1], [-38, -64], [-24, -69.8]], P.S, 0.42, 3.4, { turn: 18, soft: 0.34 });
    h.on(b, () => { h.flat([[-6, -67.6], [10, -67.6], [26, -65], [37, -58.6], [42.6, -48], [44, -36], [44, -24], [35, -13.6], [20, -6.6], [6, -4], [-6, -4.2], [-20, -7], [-34, -14.6], [-43, -25], [-43.4, -36], [-42, -47], [-35.4, -58], [-23, -65]], P.S, { v: -0.12 });
      h.flat([[-80, 10], [-80, -100], [-30, -78], [-35, -56], [-38, -36], [-34, -22], [-20, -10], [-5, -3], [0, 10]], P.S, { v: -0.42 });
      for (const [q, v] of [[[[-33, -27], [-22, -31], [-13, -26], [-17, -20], [-28, -19]], 0.25], [[[6, -25], [16, -29], [24, -24], [15, -17], [8, -19]], 0.3], [[[31, -44], [40, -46], [41, -34], [34, -33]], 0.3], [[[-6, -14], [3, -15.6], [5, -11], [-3, -9]], 0.3]]) h.flat(q, P.M, { v, a: 0.55, tk: 0.5 }); });
    for (const l of LIDS) lid(h, ...l); const at = PLACES[o.at || 0]; if (o.young !== undefined && (o.at || 0) === 0) young(h.at(at[0], at[1], at[2], 0, { seed: 88 }), o.young); else { due(h); if (o.young !== undefined) young(h.at(at[0], at[1], at[2], 0, { seed: 88 }), o.young); }
    for (const x of [-2.6, 4.2]) h.flat(ell(x, -2.4, 1.1, 0.8, 0, 7), C.black, { flat: 1, cut: 0, tk: 0 });
    if (!o.blind) h.slit([[-44, -12.6], [-38, -7.8], [-27, -2.2], [-14, 1.2], [0, 2.2], [15, 1.4], [28, -1.8], [39, -7.2], [45, -12.2]], 2.4, { w: t => Math.pow(Math.sin(Math.PI * t), 0.35) }); }
  if (to('eyes', 110)) for (const i of [0, 1]) if (o.eye === undefined || o.eye === i) { h.n = 110 + 4 * i; bead(h, i, o); }
  return { eyes: EYES.map(e => [e[0], e[1]]), holes: [] };
};

/* ================= the same for 50 px, and her face for 34 =================
   50 px are 252 units: nothing under 7 units, no cut under 6. A tray with a dozen lids has six, a fan of five rays has three, a hand of four fingers three. Somebody in the lid is a pale spot with two eyes */
function far(h, o) { const f = o.fold || 0, hold = o.young;
  for (const [x, y, a, l, v, n] of [[-60, -51, 190 + 14 * f, 52, -0.05, 1], [63, -54, -11 - 17 * f, 53, 0.3, -1]]) { const q = h.at(x, y, 1, a), s = lerp(37, 15, f), rays = [-1, 0, 1].map(i => [Math.cos(i * s * D) * l, Math.sin(i * s * D) * l]), gap = i => { const b = i * s / 2 * D, d = l * lerp(0.74, 0.86, f); return [Math.cos(b) * d, Math.sin(b) * d]; };
    q.piece([[-6, -8], [...rays[0], 1], gap(-1), [...rays[1], 1], gap(1), [...rays[2], 1], [-6, 8]], P.W, { v, lift: 1.4 }); rays.forEach((t, i) => q.flat(band([[-2, (i - 1) * 3], [t[0] * 1.03, t[1] * 1.03]], [8, 5.6], { ends: [1, 1] }), P.T, { v: v + 0.1, cut: 0 }));
    h.piece(n > 0 ? [[-30, -62], [-52, -66], [-72, -56], [-66, -42], [-36, -40]] : [[34, -64], [56, -69], [75, -58], [69, -45], [40, -43]], P.S, { v: n > 0 ? -0.3 : 0.15, lift: 1.6 }); }
  for (const [line, x, y, a, v] of [[[[-40, -30], [-72, -31], [-81, -18], [-80, -2]], -80, 0, [156, 98, 46], -0.1], [[[42, -32], [75, -34], [86, -21], [85, -5]], 85, -3, [18, 74, 128], 0.28]]) { h.piece(sheet(fingers(x, y, a.map(u => [u, 33, 9, 8]), 'blunt', { palm: 8 })), P.T, { v, lift: 1.4 }); h.piece(arm(line, [15, 14, 13, 11]), P.S, { v: v - 0.05, lift: 1.8 }); }
  tray(h, o, 1.7, 1.7); }
// tray, lip, eyes, lids. eye: how much larger the eyes are than in life
function tray(h, o, eye, step, high = 0) {
  h.piece([[-33, -10, 1], [-36, 0], [-26, 6], [0, 8], [27, 6.2], [38.4, 0.4], [35, -10, 1], [0, -14]], P.J, { v: 0.05, lift: 2, tex: 'chalk' }); // the pale lip and the cut end before the corners, and the ends of the cut go down a touch: bent as in life, and as thick as small cuts are, it is a grin
  const b = h.piece([[-4, -73 - high], [24, -71 - high], [42, -63 - high * 0.8], [50, -50], [52, -34], [57, -25, 1], [49, -21], [47, -12], [35, -2.4], [2, 0.8], [-34, -2.8], [-46, -12.6], [-49, -21], [-56, -26, 1], [-51, -36], [-49, -50], [-40, -64 - high * 0.8], [-24, -71 - high]], P.S, { v: 0.36, lift: 2.8 }); h.on(b, () => h.flat([[-80, 10], [-80, -100], [-28, -84], [-36, -56], [-37, -34], [-20, -12], [0, 0], [0, 10]], P.S, { v: -0.35 }));
  const L = [[-27, -57, 8], [-6, -60, 8.4], [-29, -39, 7.6], [-8, -41, 8.4], [30, -40, 7.6]]; for (const [x, y, r] of L) h.flat(ell(x, y - high * 0.6, r, r * 0.68, 0, 12), P.E, { v: x > 8 ? 0 : -0.25, cut: 0.6 });
  const [x, y] = [17, -57 - high * 0.6]; if (o.young === undefined) h.flat(ell(x, y, 9.6, 6.8, 0, 12), P.E, { v: 0, cut: 0.6 });
  else { h.piece(ell(x, y + 1, 11.4, 9.4, 0, 14), P.L, { v: 0.35, lift: 1.2 }); for (const d of [-4.8, 4.8]) h.flat(ell(x + d, y + 1.6, 2.7, 3, 0, 9), C.black, { flat: 1, cut: 0, tk: 0 }); h.piece(ell(x - 1, y - 7.4, 11.6, 4.6, -9, 12), P.E, { v: 0.4, lift: 1.6 }); if (o.young !== 'look' && o.young !== 'peek') h.piece(arm([[x + 11.6, y + 2], [x + 18, y - 5], [x + 15.6, y - 15]], [5, 5, 6.6]), P.T, { v: 0.35, lift: 1 }); }
  if (!o.blind) EYES.forEach(([ex, ey], i) => { const X = ex * 1.12, Y = ey - 5, l = o.lid[i], [lx, ly] = o.look[i]; h.piece(ell(X, Y, 5.4 * eye, 4.7 * eye, 0, 14), P.L, { v: i ? 0.35 : 0.1, lift: 1.4 }); if (l < 0) h.slit([[X - 5 * eye, Y], [X, Y + 2 * eye], [X + 5 * eye, Y - 0.2]], 2 * step); else { h.flat(ell(X + lx * 2.4, Y + ly * 1.6, 3.7 * eye, 3.4 * eye, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); h.flat(ell(X + lx * 2.4 + 1.8, Y - 2.4 + ly * 1.6, 1.1 * eye, eye, 0, 8), P.J, { cut: 0, tk: 0 }); } });
  if (!o.blind) h.slit([[-38.4, -0.8], [-32, -2.2], [-16, 0.4], [0, 1.1], [17, 0.6], [34, -1.9], [41, -0.2]], 2.7 * step, { w: t => Math.pow(Math.sin(Math.PI * t), 0.5) }); }
// for a square: the front half of her, with a star hand on both sides of the chin and one lid with somebody in it
function face(h, o) { for (const [x, y, a, v] of [[-39, 6, [150, 100, 52], -0.05], [40, 4, [26, 80, 128], 0.3]]) h.piece(sheet(fingers(x, y, a.map(u => [u, 20, 7.4, 7]), 'blunt', { palm: 8 })), P.T, { v, lift: 1.6 }); tray(h, { ...o, young: 'look' }, 1.62, 1.5, 9); }

const t = CAST.kind('surinam', draw, {
  seed: 1058, wide: 145, lid: 0.72, eyes: EYES, pupil: 'dot', nose: [0.8, -2.4, 6], belly: [1, -32, 30, 16], hat: [0.6, -17, 0, 0.8], places: PLACES, warts: PLACES.slice(1, 4).map(([x, y, k]) => [x, y, 5]), box: [-140, -100, 140, 50], far, face, farwide: 50, extra: [{ id: 'surinam.shadow', px: 331 }]
});
/* her own sets. She does not open, sink or hang: those pictures go */
const own = CAST.SETS.surinam, EYEFRAMES = { rest: {}, shut: { eyes: 'shut' }, left: { gaze: [-1, 0] }, right: { gaze: [1, 0] }, up: { gaze: [0, -1] }, down: { gaze: [0, 1] } }, FOLDS = { half: { fold: 0.55 }, folded: { fold: 1 } };
for (const n in own.P) { delete KIT.THINGS[n]; delete own.P[n]; } own.L = {};
for (const S of ['P', 'L']) { const enter = (n, o, frames, f) => { const name = 'surinam.' + S + '.' + n; own[S][name] = Object.keys(frames); KIT.thing(name, { seed: 1058, frames: Object.values(frames), coats: frames, arg: { ...Object.values(frames)[0] }, ...o }, f); };
  enter('rest', { patch: 1, box: [-126, -96, 128, 40] }, EYEFRAMES, (h, a) => CAST.run('surinam', h, a, S)); enter('fold', { box: [-126, -96, 128, 40] }, FOLDS, (h, a) => CAST.run('surinam', h, a, S));
  enter('young', { box: [-13, -17, 19, 9] }, STEPS, (h, a) => young(h.at(0, 0, 1, 0, { seed: 88 }), a.step)); }
for (const [n, frames] of [['far', { rest: {}, shut: { eyes: 'shut' }, folded: { fold: 1 }, young: { young: 'wave' } }], ['head', { rest: {}, shut: { eyes: 'shut' } }]]) { const T = KIT.THINGS['surinam.' + n]; own[n === 'far' ? 'F' : 'H']['surinam.' + n] = Object.keys(frames); T.frames = Object.values(frames); T.coats = frames; T.arg = {}; }
// her dark shape under the water, before she comes up: only the outline, in one paint, without edge and shadow
KIT.thing('surinam.shadow', { seed: 1058, box: [-126, -96, 128, 40] }, h => { const H = h.at(0, 0, 1, 0); H.mono = h.mono || '#0f3039'; CAST.run('surinam', H, { fold: 0.55 }); });

/* ================= in the water =================
   The pond is seen at a slant and she was painted from straight above, so on it she was a sticker. Here she is flatter, and in two sheets that the game lays down separately: `legs`, all of her as she is seen through water
   (paler, bluer, no thorns and no lids, and her shadow on the mud, away from her, as with everything that floats), and `rest`, the back with the houseful on it and her eyes, cut off along the line where the water laps over it.
   DRY is that line, in the units of the tray: the rim of her lies under it all the way round, and so does her mouth, which is seen from here a smile. She breathes through what is left. */
const FLAT = 0.76, DRY = [[-47.4, -24], [-48, -36], [-43.6, -49.6], [-34, -60.6], [-17, -67.4], [2, -69.4], [21, -67.4], [37, -60], [45.8, -48.6], [49, -35], [48, -23], [39.6, -12], [25, -4.4], [9, -0.8], [-7, -0.9], [-23, -4.4], [-38, -12]],
  WET = '#a9cfcb', grown = (p, dx, dy) => { const cx = 0.6, cy = -31; return p.map(([x, y]) => [cx + (x - cx) * (1 + dx / 46), cy + (y - cy) * (1 + dy / 36)]); };
const slant = (h, o) => h.at(0, 0, 1, 0, { sy: FLAT, seed: 1058, ...o });
function legs(h, o) { const f = o.fold || 0, S = slant(h.at(-7, 13, 1, 0)), H = slant(h, { far: 0.62, lift: 0.4 });
  S.mono = h.mono || '#0f3a47'; for (const [g, m] of [[S, 1], [H, 0]]) { const n = m ? null : undefined;
    if (o.small) { for (const [x, y, a, l, v] of [[-60, -51, 190 + 14 * f, 52, 0.1], [63, -54, -11 - 17 * f, 53, 0.4]]) { const q = g.at(x, y, 1, a), s = lerp(37, 15, f), rays = [-1, 0, 1].map(i => [Math.cos(i * s * D) * l, Math.sin(i * s * D) * l]), gap = i => { const b = i * s / 2 * D, d = l * lerp(0.74, 0.86, f); return [Math.cos(b) * d, Math.sin(b) * d]; };
        q.piece([[-6, -8], [...rays[0], 1], gap(-1), [...rays[1], 1], gap(1), [...rays[2], 1], [-6, 8]], P.W, { v, lift: 0 }); rays.forEach((t, i) => q.flat(band([[-2, (i - 1) * 3], [t[0] * 1.03, t[1] * 1.03]], [8, 5.6], { ends: [1, 1] }), P.T, { v, cut: 0 })); }
      for (const [line, x, y, a] of [[[[-40, -30], [-72, -31], [-81, -18], [-80, -2]], -80, 0, [156, 98, 46]], [[[42, -32], [75, -34], [86, -21], [85, -5]], 85, -3, [18, 74, 128]]]) { g.piece(sheet(fingers(x, y, a.map(u => [u, 33, 9, 8]), 'blunt', { palm: 8 })), P.T, { v: 0.2, lift: 0 }); g.piece(arm(line, [15, 14, 13, 11]), P.S, { v: 0.1, lift: 0.8 }); } }
    else { fan(g, -62, -50, 190 + 14 * f, 50, 80, 0.1, f); fan(g, 65, -53, -11 - 17 * f, 50, 82, 0.4, f);
      limb(g, [[-42, -28], [-66, -31], [-80, -21], [-80, -3]], [15, 14, 12, 8.4], null, P.S, 0, { lift: 0.8, shade: 0 }); limb(g, [[44, -30], [69, -34], [84, -24], [85, -6]], [15, 14, 12, 8.4], null, P.S, 0.35, { lift: 0.8, shade: 0 });
      put(g, sheet(fingers(-80, -1, HANDL, 'star', { palm: 5.4 })), P.T, 0.1, 0); put(g, sheet(fingers(85, -4, HANDR, 'star', { palm: 5.4 })), P.T, 0.4, 0); }
    put(g, [[-34, -60], [-50, -66], [-66, -61], [-72, -51], [-62, -42], [-40, -42]], P.S, -0.1, 0.8); put(g, [[38, -63], [54, -69], [69, -64], [75, -54], [65, -45], [44, -45]], P.S, 0.3, 0.8);
    put(g, grown(DRY, 9, 7.5), P.S, 0.1, 1); if (n === undefined) g.flat(grown(DRY, 4.6, 4.2), P.M, { v: 0, cut: 0 }); } }
// her back. small: for a telephone. The light edge is the water against her, and it is thicker towards us
function back(h, o) { const H = slant(h), low = slant(h.at(-0.6, 1.3, 1, 0)); if (!h.mono) { low.flat(grown(DRY, 1.9, 1.8), WET, { v: 0.3, cut: 0, tk: 0 }); low.flat(grown(DRY, 0.5, 0.1), P.M, { v: -0.5, cut: 0, tk: 0 }); }
  const p = H.flat(DRY, P.S, { v: 0.2, cut: 0.5 }); if (h.mono) return;
  H.on(p, () => { if (o.small) tray(H, { ...o, blind: 1 }, 1.7, 1.7); else draw(H, { ...o, blind: 1 }, w => w === 'head'); });
  EYES.forEach(([x, y], i) => { if (o.small) { const l = o.lid[i], X = x * 1.12, Y = (y - 5) * FLAT, e = 1.7; h.piece(ell(X, Y, 5.4 * e, 4.4 * e, 0, 14), P.L, { v: i ? 0.35 : 0.1, lift: 1.2 }); if (l < 0) h.slit([[X - 5 * e, Y], [X, Y + 2 * e], [X + 5 * e, Y - 0.2]], 3.4); else { const [lx, ly] = o.look[i]; h.flat(ell(X + lx * 2.4, Y + ly * 1.6, 3.7 * e, 3.2 * e, 0, 14), C.black, { flat: 1, cut: 0, tk: 0 }); h.flat(ell(X + lx * 2.4 + 1.8, Y - 2.2 + ly * 1.6, 1.1 * e, e, 0, 8), P.J, { cut: 0, tk: 0 }); } }
    else { const q = h.at(0, y * FLAT - y, 1, 0, { seed: 1058 }); q.n = 110 + 4 * i; bead(q, i, o); } }); }
const LEGS = { rest: {}, half: { fold: 0.45 } }, WBOX = [-128, -76, 130, 42];
own.W = {}; const wet = (n, o, frames, f) => { const name = 'surinam.W.' + n; own.W[name] = Object.keys(frames); KIT.thing(name, { seed: 1058, frames: Object.values(frames), coats: frames, arg: { ...Object.values(frames)[0] }, ...o }, f); };
wet('legs', { box: WBOX }, LEGS, legs); wet('few', { box: WBOX }, LEGS, (h, a) => legs(h, { ...a, small: 1 }));
wet('rest', { patch: 1, box: WBOX }, EYEFRAMES, (h, a) => back(h, CAST.pose(a, t))); wet('far', { box: WBOX }, { rest: {}, shut: { eyes: 'shut' } }, (h, a) => back(h, { ...CAST.pose({ far: 1, ...a }, t), small: 1 }));
})(typeof self !== 'undefined' ? self : globalThis);
