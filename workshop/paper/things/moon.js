/* THE MOON. Parcel "moon": the approved Moon (kit/cut/moon.js) taken apart into what the game moves. 100 units are her radius, (0, 0) is her middle; all pieces have the same (0, 0).
     moon.disc@<hour>    she herself, without a face, in the paper of the hour
     moon.harvest .blue .honey .paper .super     the five one can choose after the first eclipse, without a face
     moon.red            on the night of a real one
     moon.eye.l, .r      an eye with its lid: shut, nearly shut, half open, wide open. There is no pupil in them: the engine puts it there and moves it (features in
                         js/paper-pond.js), so no open eye can ever be without one. Shut, the lid is all the way down: a rounded edge below, and nothing pale under it
     moon.mouth          flat, and an "oh" for the ending
     moon.off            switched off, eyes open (without pupils, as above) and shut       moon.back   turned round, with the label        moon.lamp   the shade alone        moon.cloud   the cloud alone
     moon.pill.*, moon.pick.*     the same as small pictures
   Phases are not pictures: the engine lays sky paper over her */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, C = root.COLOURS, { ell, clamp } = K, M = root.MOONS = {}, EYE = '#fbf3d6';
// paper of her, and of her seas
M.PAPER = { dusk: ['#f3e4b2', '#e2cd95'], night: ['#f6ecc6', '#e3d5a6'], dawn: ['#f2e9c8', '#e2d6ac'], noon: ['#eef0da', '#dadfc2'], harvest: ['#e6b566', '#cf974a'], blue: ['#bcd6dc', '#9dbec8'], honey: ['#f1d596', '#dfba74'], paper: ['#f4eedb', '#e4dcc4'], super: ['#f6ecc6', '#e3d5a6'], red: ['#a9512f', '#8a3a24'] };
// her seas: seen from far enough away they are a toad, and nobody has to notice. The first is the limb that falls away from the light
const SEAS = [[[-130, -30], [-96, -30], [-92, 8], [-74, 44], [-40, 74], [6, 90], [40, 92], [60, 130], [-130, 130]], [[-46, -84], [-22, -92], [-6, -80], [-16, -66], [-36, -62], [-50, -70]], [[58, -62], [74, -58], [84, -38], [74, -30], [60, -40]], [[46, 40], [64, 28], [80, 34], [74, 54], [54, 60], [44, 52]]];
const HOLES = [[22, -82, 6, 4.6], [-86, -8, 4.6, 6], [66, 6, 5, 4], [30, 74, 7, 4.4]];
const disc = (h, [col, sea], o = {}) => { const m = h.piece(ell(o.x || 0, o.y || 0, o.r || 100, o.r || 100, 0, 24), col, { v: 0.1, lift: o.lift === undefined ? 5 : o.lift, edge: 1, ek: 0.8, tex: 'chalk', tk: 0.7, soft: 0.4, turn: 13, amp: 0.6 });
  if (!o.bare) h.on(m, () => { const q = { tex: 'chalk' }; SEAS.forEach((p, i) => h.flat(p, sea, { v: i ? 0.3 : 0.12, ...q })); for (const [x, y, a, b] of HOLES) h.flat(ell(x, y, a, b, 0, 9), sea, { v: 0.25 }); }); return m; };
M.HOURS = ['dawn', 'noon', 'dusk', 'night'];
const coats = Object.fromEntries(M.HOURS.map(n => [n, { of: n }]));
KIT.thing('moon.disc', { seed: 12, coats }, (h, o) => disc(h, M.PAPER[o.of || 'dusk']));
KIT.thing('moon.harvest', { seed: 12 }, h => disc(h, M.PAPER.harvest));
KIT.thing('moon.blue', { seed: 12 }, h => disc(h, M.PAPER.blue));
KIT.thing('moon.red', { seed: 12 }, h => disc(h, M.PAPER.red));
// they sit very close
KIT.thing('moon.honey', { seed: 12 }, h => { disc(h, ['#e9bf7c', '#d6a55e'], { x: 78, y: -58, r: 50, bare: 1, lift: 4 }); disc(h, M.PAPER.honey); });
// there turn out to be several
KIT.thing('moon.paper', { seed: 12 }, h => { disc(h, ['#d8cfb4', 0], { x: 15, y: -13, bare: 1, lift: 4 }); disc(h, ['#e8e0c8', 0], { x: 7.5, y: -6.5, bare: 1, lift: 2.4 }); const m = disc(h, M.PAPER.paper, { lift: 2.4 });
  h.on(m, () => { h.flat([[-3, -110, 1], [120, -110, 1], [120, 110, 1], [2, 110, 1]], '#eae2ca', { v: 0.1, a: 0.6, cut: 0 }); h.slit([[-3, -104], [-1, 0], [2, 104]], 1.6, { col: '#bdb394', w: () => 1 }); h.slit([[-104, 4], [0, 2], [104, -3]], 1.2, { col: '#cbc1a2', w: () => 1 }); }); });
// fourteen per cent bigger
KIT.thing('moon.super', { seed: 12 }, h => disc(h.at(0, 0, 1.12, 0, { seed: 12 }), M.PAPER.super));

/* an eye: a slot with a pale sheet behind it, the pupil on that, and the lid a half disc folded down over it, flat, like an awning. The recipe is MOON.lid. gap: how much is open */
M.EYES = { l: [-46, -8, 25, 4], r: [24, -17, 27, 8] };
M.LOOKS = [[-1, 0.8], [-0.45, 1], [0.45, 1], [1, 0.8], [-1.1, -0.1], [1.1, -0.1]];
const LID = { dusk: '#ead79e' };
// all the way down it is a whole lid, and hangs lower in the middle than at its ends
function down(h, [x, y, r, rot]) { const e = h.at(x, y, 1, rot), low = r * 0.52, edge = [[r * 1.16, 1.2, 1], [r * 0.86, low * 0.62], [r * 0.36, low * 0.96], [-r * 0.3, low], [-r * 0.84, low * 0.64], [-r * 1.16, 1.2, 1]];
  e.piece([[-r * 1.16, 1.2, 1], [-r * 1.06, -r * 0.3], [-r * 0.62, -r * 0.6], [0, -r * 0.7], [r * 0.64, -r * 0.6], [r * 1.08, -r * 0.28], ...edge.slice(0, -1)], LID.dusk, { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.8, tex: 'chalk', tk: 0.5, turn: 18 });
  e.slit(edge.map(p => p.slice(0, 2)), 3, { w: v => Math.pow(Math.sin(Math.PI * clamp(v)), 0.3), col: '#5a4a2e' }); }
function lid(h, [x, y, r, rot], look, gap, lift = 0) { const e = h.at(x, y, 1, rot), d = r * gap, up = lift * r;
  e.hole(up ? [[-r, -up, 1], [-r, -up * 0.3], [-r * 0.8, d * 0.62], [-r * 0.3, d], [r * 0.34, d * 0.98], [r * 0.82, d * 0.56], [r, -up * 0.3], [r, -up, 1], [0, -up - 2]] : [[-r, 0, 1], [-r * 0.8, d * 0.62], [-r * 0.3, d], [r * 0.34, d * 0.98], [r * 0.82, d * 0.56], [r, 0, 1], [0, 0]], q => { q.flat(ell(0, 0, r * 1.2, r * 1.2), EYE, { v: 0, cut: 0, tk: 0.3 }); if (look) q.flat(ell(look[0] * r * 0.5, look[1] * d * 0.36 - up * 0.3, r * 0.3, r * 0.32, 0, 16), C.black, { flat: 1, cut: 0, tk: 0 }); }, { deep: 2.2, cut: 0, col: EYE });
  const t = -up; e.piece([[-r * 1.16, t + 1.2, 1], [-r * 1.06, t - r * 0.36 * (1 - lift * 0.5)], [-r * 0.62, t - r * 0.68 * (1 - lift * 0.5)], [0, t - r * 0.8 * (1 - lift * 0.5)], [r * 0.64, t - r * 0.68 * (1 - lift * 0.5)], [r * 1.08, t - r * 0.34 * (1 - lift * 0.5)], [r * 1.16, t + 1.2, 1], [0, t + 2.4]], LID.dusk, { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.8, tex: 'chalk', tk: 0.5, turn: 18 });
  e.slit([[-r * 1.16, t + 1], [0, t + 2.6], [r * 1.16, t + 1]], 2.6, { w: v => Math.pow(Math.sin(Math.PI * clamp(v)), 0.3), col: '#5a4a2e' }); }
M.GAP = { l: [0.62, 0.74], r: [0.72, 0.8] };
// ajar: on the way from half to wide, and back. Where a lid goes up the slot goes up with it, all the way under it, or its corners can be seen as two torn edges
const SETS = [{ shut: 1 }, { low: 1 }, { half: 1 }, { wide: 1 }, { ajar: 1 }];
M.LOW = 0.34; // so much of it is open on the way down, and on the way up again
for (const s of ['l', 'r']) KIT.thing('moon.eye.' + s, { seed: s === 'l' ? 21 : 22, frames: SETS }, (h, o) => (o.shut ? down(h, M.EYES[s]) : lid(h, M.EYES[s], o.look, o.low ? M.LOW : o.ajar ? (M.GAP[s][0] + M.GAP[s][1]) / 2 : M.GAP[s][o.wide ? 1 : 0], o.wide ? 0.42 : o.ajar ? 0.2 : 0)));
const mouth = (h, col) => h.slit([[-34, 45], [-22, 42.6], [-6, 42], [8, 43.4]], 4.8, { col, w: t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.4) });
KIT.thing('moon.mouth', { seed: 23, box: [-40, 30, 16, 62], frames: [{}, { oh: 1 }] }, (h, o) => (o.oh ? h.hole(ell(-12, 45, 9, 11, 6, 12), null, { deep: 1.6, col: '#3a2a1c' }) : mouth(h)));

/* ---------- when she sulks ---------- */
// switched off: a dark disc, a rim that still catches some light, and two eyes in it that nobody has switched off
KIT.thing('moon.off', { seed: 12, frames: [{}, { shut: 1 }] }, (h, o) => { const m = h.piece(ell(0, 0, 100, 100, 0, 24), '#1b3a44', { v: 0, lift: 5, edge: 1.6, ek: 0.5, tex: 'chalk', tk: 0.7, soft: 0.4, turn: 13, amp: 0.6 });
  h.on(m, () => { SEAS.forEach((p, i) => h.flat(p, '#17343e', { flat: 1, tk: 0.5, v: 0, tex: 'chalk' })); });
  for (const s of ['l', 'r']) { const [x, y, r, rot] = M.EYES[s], e = h.at(x, y, 1, rot), d = r * M.GAP[s][0];
    if (o.shut) { e.slit([[-r * 0.9, 2], [0, 5], [r * 0.9, 2]], 3.4, { col: '#a9bfae', w: v => Math.pow(Math.sin(Math.PI * clamp(v)), 0.3) }); continue; }
    e.hole([[-r, 0, 1], [-r * 0.8, d * 0.62], [-r * 0.3, d], [r * 0.34, d * 0.98], [r * 0.82, d * 0.56], [r, 0, 1]], q => { q.flat(ell(0, 0, r * 1.2, r), '#efe9cf', { v: 0, cut: 0, tk: 0.3 }); }, { deep: 2.2, cut: 0, col: '#efe9cf' }); } });
// turned round: nothing is on it but a pin, a thread, and what hangs on the thread
KIT.thing('moon.back', { seed: 12 }, h => { const m = h.piece(ell(0, 0, 100, 100, 0, 24), '#dccb98', { v: 0.1, lift: 5, edge: 1, ek: 0.8, tex: 'chalk', tk: 0.8, soft: 0.4, turn: 13, amp: 0.6 }); h.on(m, () => { h.flat(SEAS[0], '#cdb983', { v: 0.12, tex: 'chalk' }); h.flat([[-30, -110], [10, -90], [44, -96], [70, -40], [110, -30], [110, -120]], '#e4d5a6', { v: 0.1, a: 0.7 }); });
  const q = h.at(0, 14, 1, -7); for (const s of [-1, 1]) q.slit([[s * 52, -26], [s * 26, -54], [0, -74]], 1.7, { col: '#4a3c26', w: () => 1 }); h.piece(ell(-9, -60, 5.4, 5.4, 0, 9), C.rust, { lift: 1.6, edge: 0.7, tk: 0.3 });
  q.piece([[-66, -32, 1], [64, -34, 1], [66, 36, 1], [-64, 38, 1]], C.lily, { v: 0.05, lift: 3.4, edge: 1, ek: 0.7, tex: 'chalk', tk: 0.5 }); for (const s of [-1, 1]) q.piece(ell(s * 52, -25, 3, 3, 0, 8), '#7a6a44', { lift: 0, edge: 0, cut: 0, tk: 0 });
  KIT.word(q, -50, 1, 29, 'DO NOT', '#3b2f1f', { seed: 5, flat: 1, air: 8 }); KIT.word(q, -31, 31, 27, 'LICK', '#3b2f1f', { seed: 9, flat: 1, air: 8 }); });
// it says it has always been a lamp: the shade, with a hem and seven threads. It hangs by a cord from out of the picture
KIT.thing('moon.lamp', { seed: 31 }, h => { h.slit([[0, -168], [0, -122]], 3, { col: '#3a2a1c', w: () => 1 });
  for (let i = -3; i < 4; i++) { const x = i * 31, y = -33 + (9 - i * i) * 1.1; h.piece([[x - 2.2, y - 4, 1], [x + 2.2, y - 4, 1], [x + 3.4, y + 15, 1], [x - 3.2, y + 16, 1]], C.straw, { lift: 1.6, edge: 0.5, tk: 0.3, cut: 0.6 }); }
  h.piece([[-60, -126, 1], [60, -127, 1], [112, -38, 1], [60, -27], [0, -23], [-60, -26], [-111, -36, 1]], '#cf8140', { v: 0.1, lift: 6, edge: 1.2, ek: 0.5, tex: 'roll', tk: 0.6, turn: 14 });
  h.flat([[14, -124, 1], [58, -124, 1], [108, -39, 1], [58, -29], [26, -27, 1]], '#dc9654', { v: 0.1, a: 0.7 });
  h.piece([[-112, -44, 1], [-60, -34], [0, -31], [60, -35], [112, -46, 1], [115, -36, 1], [60, -25], [0, -21], [-60, -24], [-114, -34, 1]], C.rust, { v: 0.05, lift: 1.8, edge: 0.7, tk: 0.5, turn: 14 }); h.piece([[-63, -131, 1], [63, -132, 1], [65, -122, 1], [-65, -121, 1]], C.rust, { v: 0.05, lift: 1.8, edge: 0.7, tk: 0.5 }); });
// behind a cloud, and not all of her fits: torn, three strips
KIT.thing('moon.cloud', { seed: 41 }, h => { const q = { torn: 0.75, tex: 'roll', grain: 0, big: 1.6, tk: 0.5, edge: 1.2, ek: 0.4 };
  h.piece([[-92, 10], [-78, -22], [-44, -34], [-14, -28], [8, -52], [44, -58], [72, -36], [100, -28], [112, 14], [60, 40], [-60, 40]], '#a9bdb8', { ...q, v: -0.2, lift: 7 });
  h.piece([[-140, 44], [-126, 14], [-88, 6], [-62, -14], [-22, -12], [6, 4], [40, -14], [82, -8], [100, 14], [134, 22], [146, 50], [80, 62], [-70, 62]], '#c1d0c6', { ...q, v: 0, lift: 6 });
  h.piece([[-158, 66], [-132, 46], [-96, 42], [-66, 26], [-24, 32], [4, 44], [48, 30], [92, 40], [130, 44], [160, 64], [110, 76], [20, 80], [-90, 78]], '#d6dfcf', { ...q, v: 0.1, lift: 5 }); });
/* ---------- small ones ---------- */
const face = (h, half) => { lid(h, M.EYES.l, half && M.LOOKS[0], half ? 0.62 : 0.07); lid(h, M.EYES.r, half && M.LOOKS[0], half ? 0.72 : 0.07); mouth(h); };
for (const n of ['harvest', 'blue', 'honey', 'paper', 'super']) KIT.thing('moon.pick.' + n, { seed: 12 }, h => { const s = n === 'super' ? 1.12 : 1; if (n === 'honey') disc(h, ['#e9bf7c', '#d6a55e'], { x: 78, y: -58, r: 50, bare: 1, lift: 4 }); if (n === 'paper') { disc(h, ['#d8cfb4', 0], { x: 15, y: -13, bare: 1, lift: 4 }); disc(h, ['#e8e0c8', 0], { x: 7.5, y: -6.5, bare: 1, lift: 2.4 }); } const q = s === 1 ? h : h.at(0, 0, s, 0, { seed: 12 }); disc(q, M.PAPER[n]); face(q, 1); });

})(typeof self !== 'undefined' ? self : globalThis);
