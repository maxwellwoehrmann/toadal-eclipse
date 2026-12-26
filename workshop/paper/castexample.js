/* A SKELETON for things/kin-....js: a plain brown frog that can do everything the game asks for. Copy it, rename 'example', then cut your own animal into it, part by part.
     node castcheck.js example out.png --with castexample.js
   It is dull on purpose. Whoever keeps its outline, its eyes or its hands has cut the same animal twice: PAPER.md, chapter 8, and the photographs */
(function () {
'use strict';
const { ell, curve, lerp } = PAPERKIT, { arm, fingers, sheet } = LIMBS, C = COLOURS;
const SKIN = '#a07a48', BELLY = '#d9c391', LIP = '#ecd9b0', FOOT = '#7b5534', UP = 9; // UP: so far he lifts his head when he opens his mouth
/* outlines that move, each cut three times, point for point: [shut, wide open, a crack open]. The crack is what matters: a mouth opens as a flat slot, like a letter box, and only then does the jaw fall.
   Without it the lower lip is a bow all the way, and a bow is a smile. Wide open it is widest BELOW its corners: from them the sides go down, even outwards a little, and then round to a flat, heavy lip; and the corners
   hang lower than the middle of the upper lip. Keep that, whatever else you change (cast.js, 2) */
const RIM = [ // lower lip, from left to right
  [[-44, -55, 1], [-38, -54.4], [-21, -53], [0, -52], [21, -53], [39, -54.6], [45, -55.4, 1]],
  [[-45, -57, 1], [-48.6, -42], [-40, -24.6], [-3, -22.8], [39, -24], [49.4, -41], [46, -57, 1]],
  [[-45, -56.6, 1], [-43.4, -50.4], [-31, -46.2], [-2, -46.4], [30, -46], [44.4, -50], [46, -56.8, 1]]];
const ROOF = [ // upper lip: a bar, its ends turned down a touch
  [[-44, -55, 1], [-30, -53.6], [0, -52], [30, -53.8], [45, -55.4, 1]],
  [[-45, -57, 1], [-39, -62.6], [0, -65], [40, -62.6], [46, -57, 1]],
  [[-45, -56.6, 1], [-38, -58.6], [0, -59.6], [39, -58.8], [46, -56.8, 1]]];
const CHIN = [ // the outer edge of the jaw
  [[-44, -57, 1], [-46, -49], [-24, -43], [0, -41], [25, -43], [47, -49], [45, -57, 1]],
  [[-47, -64, 1], [-55.4, -41], [-43, -14.4], [-3, -10.6], [42, -13.8], [56.6, -40], [48, -64, 1]],
  [[-46, -62, 1], [-49.4, -48], [-31, -37.4], [-1, -36], [30, -37], [50.4, -47], [47, -62, 1]]];
const EYES = [[-27, -79, 9.4, 9.8, -2], [28, -80, 10, 10, 3]];

const draw = (h, o, to) => {
  const t = o.open, open = t > 0.02, up = y => y - UP * t, rim = CAST.between(RIM, t), roof = CAST.between(ROOF, t), hole = [...curve(rim, false), ...curve(roof, false).reverse()], [sl, sr] = o.sink, [fl, fr] = o.full;
  const eyes = EYES.map((e, i) => [e[0], up(e[1]) + o.sink[i] * 3, e[2], e[3], e[4]]), few = o.far; // few: the same animal for 50 px, without everything that is small

  if (o.legs && to('legs')) { const d = o.legs === 1 ? -5 : 5; for (const [x, s, v] of [[-78, -1, -0.4], [80, 1, 0.1]]) h.piece(sheet(arm([[x, 8], [x + s * 6 + d * 0.36, 24], [x + s + d * 0.76, 42], [x + s + d * 0.94, 50]], [22, 17, 10, 12]), fingers(x + s + d * 0.96, 51, [[118 - d * 1.3, 15, 7, 5.4], [95 - d * 1.3, 21, 7, 5.4], [70 - d * 1.3, 17, 7, 5.4]], 'blunt', { palm: 6 })), FOOT, { v, lift: 2 }); } // shin and foot: they come out from under the thighs that are let down, hang outside the hands, and swing from the hip as a whole
  if (!o.legs) { if (to('toeL')) h.piece(sheet([[-62, -8], [-82, -9], [-82, 4], [-64, 2]], fingers(-81, -2, [[186, 17, 7.4, 5.6], [158, 21, 7.4, 5.6], [132, 16, 7.4, 5.6]], 'blunt', { palm: 7 })), FOOT, { v: -0.4, lift: 1.4 });
    if (to('toeR')) h.piece(sheet([[62, -10], [82, -11], [82, 2], [64, 0]], fingers(82, -5, [[-8, 16, 7.4, 5.6], [18, 21, 7.4, 5.6], [46, 17, 7.4, 5.6]], 'blunt', { palm: 7 })), FOOT, { v: 0.05, lift: 1.4 }); }
  /* body and thighs, in one piece here. In the air it is ANOTHER one, and so is the belly: nothing carries it now, so all that it sat on hangs. A sack, narrower than it was wide on the ground, the thighs let down to
     where the knees are, and lowest of all the belly, 18 units and more below what is beside it. If you leave it as it sat, cut off level between hanging arms, it is a table with four legs */
  if (to('back')) { const P = h.piece(o.legs ? [[-54, 14], [-70, 22], [-85, 28], [-93, 16], [-90, -2], [-84, -18], [-87, -40], [-70, -64], [-38, -80], [2, -85], [42, -79], [73, -62], [88, -38], [85, -18], [92, -2], [95, 14], [86, 26], [71, 20], [55, 13], [0, 18]]
      : [[-76, 3], [-90, -14], [-88, -40], [-70, -64], [-38, -80], [2, -85], [42, -79], [73, -62], [90, -38], [92, -12], [78, 3], [0, 6]], SKIN, { v: -0.5, lift: 3 });
    h.on(P, () => h.flat([[36, -95], [64, -66], [74, -34], [68, 10], [72, 40], [110, 40], [110, -95]], SKIN, { v: 0.15 })); if (!few) for (const [x, y, r] of [[-70, -50, 2.6], [-78, -34, 1.7], [68, -56, 2.4]]) h.dab(x, y, r * 1.1, r, 0, SKIN, { v: x < 0 ? -0.2 : 0.4, lift: 0.9, edge: 0.5 }); }
  if (to('belly')) { const b = o.breath * 3 + t * 8, pale = { v: 0, lift: 2, tex: 'chalk', tk: 0.4 }, P = h.piece(o.legs ? [[-42, -56], [-50, -34], [-55, -8], [-50, 14], [-32, 29], [-4, 34], [24, 31], [46, 18], [56, -6], [52, -36], [44, -56]] : [[-42, -56], [-48, -34], [-46, -10], [-28, 5], [4, 8], [34, 4], [49, -12], [50, -36], [44, -56]], BELLY, pale);
    h.on(P, () => h.flat(o.legs ? [[-70, -60], [-36, -50], [-38, -8], [-22, 11], [2, 17], [36, 10], [74, -14], [74, 46], [-70, 46]] : [[-70, -60], [-36, -50], [-30, -20], [-8, -4], [30, -5], [70, -16], [70, 20], [-70, 20]], BELLY, { v: -0.35, tex: 'chalk' }));
    if (!few) { const F = h.piece([[-41, -60], [-47, -44 + b], [-42, -29 + b], [-25, -20 + b], [-3, -16.4 + b], [22, -18 + b], [41, -27 + b], [49, -42 + b], [44, -60]], BELLY, { ...pale, v: 0.12, lift: 1.6 }); h.on(F, () => h.flat([[-60, -60], [-40, -52], [-37, -36 + b], [-22, -27 + b], [2, -23.6 + b], [28, -26 + b], [44, -36 + b], [70, -48 + b], [70, 10], [-60, 10]], BELLY, { v: -0.22, tex: 'chalk' })); } } // the throat is a fold, and a fold is a piece of its own: it goes up and down with his breath and gives way to the jaw. A thin bow there would be a second mouth, and it would smile
  if (to('arms') && !o.legs) { h.piece(sheet(arm([[50, -50], [70, -38], [66, -16], [58, 0]], [17, 21, 16, 14]), fingers(57, 2, [[28, 18, 8.6, 6.6, 8], [62, 22, 8.6, 6.6], [96, 22, 8.6, 6.6], [140, 20, 8.6, 6.4, 8]], 'blunt', { palm: 8 })), SKIN, { v: 0.3, lift: 2.4 });
    h.piece(sheet(arm([[-46, -50], [-69, -40], [-66, -18], [-52, -1]], [17, 21, 17, 14]), fingers(-51, 1, [[112, 19, 8.6, 6.6], [74, 24, 8.6, 6.6], [38, 26, 8.6, 6.6], [6, 22, 8.4, 6.4, 8]], 'blunt', { palm: 8 })), SKIN, { v: -0.05, lift: 2.6 }); }
  else if (to('arms')) { const d = o.legs === 1 ? -4 : 4; // it hangs: from the same shoulders straight down, and the fingers have nothing to hold on to
    h.piece(sheet(arm([[50, -50], [66, -38], [67 + d * 0.4, -12], [66 + d, 8]], [17, 21, 14, 11]), fingers(66 + d, 9, [[58 - d, 16, 8, 6], [81 - d, 24, 8.4, 6.4], [102 - d, 23, 8.4, 6.2], [126 - d, 14, 8, 6]], 'blunt', { palm: 6.6 })), SKIN, { v: 0.3, lift: 2.4 });
    h.piece(sheet(arm([[-46, -50], [-66, -40], [-68 + d * 0.4, -14], [-66 + d, 6]], [17, 21, 14, 11]), fingers(-66 + d, 7, [[54 - d, 16, 8, 6], [77 - d, 24, 8.4, 6.2], [98 - d, 25, 8.4, 6.4], [122 - d, 15, 8, 6]], 'blunt', { palm: 6.6 })), SKIN, { v: -0.05, lift: 2.6 }); }
  if (o.puff && to('throat')) h.piece(ell(1, lerp(-46, -26, o.puff), lerp(26, 52, o.puff), lerp(8, 32, o.puff), 0, 18), LIP, { v: 0.15, lift: 3, tex: 'chalk', tk: 0.4 }); // the sac, for a singer. It lies over the arms and under the jaw
  if (to('jaw')) { h.piece([...CAST.between(CHIN, t).map(([x, y, c]) => (c ? [x, y, 1] : [x < -30 ? x - 5 * fl : x > 30 ? x + 5 * fr : x, y])), [20, -70], [-20, -70]], SKIN, { v: -0.35, lift: 1.8 + 2.6 * t }); if (!open) CAST.lip(h, RIM[0], LIP, 0); }
  if (open && to('inside')) { h.hole(hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, rim, LIP, t); } // one dark hole. CAST lays the tongue into it
  if (open && to('shade')) CAST.shade(h, hole);
  // a full cheek is a ball at the corner of the mouth, not a wider face: it takes the place of the one point that is there otherwise
  const cheekL = fl > 0.5 ? [[-48, -50.6], [-58, -50], [-65, -57], [-63, -67.4], [-54, -74.6]] : [[-49, -64 - 5 * t]], cheekR = fr > 0.5 ? [[55, -75.6], [65, -69], [68, -59], [61.6, -51], [50, -50.4]] : [[51, -64 - 5 * t]];
  if (to('head')) { const mouth = curve(roof, false, 1), P = h.piece([[mouth[0][0], mouth[0][1], 1], ...cheekL, [-48, up(-82)], [-39, up(-95) + 5 * sl], [-27, up(-99) + 8 * sl], [-14, up(-94) + 3 * sl], [2, up(-92)], [17, up(-95) + 3 * sr], [29, up(-100) + 8 * sr], [41, up(-95) + 5 * sr], [49, up(-82)], ...cheekR, [mouth[mouth.length - 1][0], mouth[mouth.length - 1][1], 1], ...mouth.slice(1, -1).reverse()], SKIN, { v: 0.3, lift: open ? 2 : 3 });
    h.on(P, () => { h.flat([[-70, -40], [-70, up(-110)], [-40, up(-106)], [-42, up(-84)], [-26, up(-68)], [-8, up(-50)]], SKIN, { v: -0.25 }); h.flat([[32, up(-112)], [42, up(-92)], [46, up(-70)], [70, -50], [70, up(-112)]], SKIN, { v: 0.6 }); });
    if (!few) for (const [x, y] of [[-6, -68], [6, -68.6]]) h.at(x, up(y), 1, 10).hole(ell(0, 0, 1.8, 1.2, 0, 8), null, { cut: 0, deep: 0, rim: SKIN }); if (!open) h.slit([[-47, -53.4], [-42, -55.4], [-20, -52.8], [1, -52], [24, -53], [43, -55.8], [48, -53.4]], few ? 4.6 : 2.8, { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) }); }
  const holes = to('eyes') ? CAST.eyes(h, o, eyes.map(e => (few ? [e[0], e[1], e[2] * 1.35, e[3] * 1.3, e[4]] : e)), { skin: SKIN, iris: C.copper, v: 0.5, ...(few ? { cut: 4, pouch: 0 } : {}) }) : [];
  if (open && to('lip')) CAST.lip(h, rim, LIP, t, 1);
  return { rim: curve(rim, false, 2.4), roof: curve(roof, false, 2.4), eyes, holes };
};

CAST.kind('example', draw, {
  seed: 7, big: 1, sac: 1, sings: { eyes: 'low' }, wide: 110, lid: 0.34, eyes: EYES, pupil: 'bar', mouth: { corners: [[-44, -55], [45, -55.4]], root: [-2, -12] }, nose: [0, -68, 7], belly: [2, -22, 40, 24], hat: [1, -93, 0, 0.85], pad: 98, water: -64,
  ankles: [[-68, -3, 9], [68, -5, 9]], warts: [[-70, -50, 2.6], [68, -56, 2.4], [2, -86, 2]], skin: SKIN, rests: { side: h => FAMILY.common1(h, {}) }
});
})();
