/* RED-EYED TREE FROG, as a kind (cast.js): 'redeye'. The Surinam toad stands in kin-redeye-surinam-2.js, and what both are looked at with in ../proof/kin-redeye-surinam.page.js.
   At rest she is redeye0 of the approved picture, cut for cut: that is why her parts have odd numbers, to('belly', 70). ../proof/kin-redeye-surinam.page.js --same counts the dots that differ.
   What is new is everything that moves:
     MOUTH   two of them, as he has. Heavy: flat lower lip, cream jaw, the tongue flat and dark behind it, for every mouth from which nothing comes. The funnel of the approved picture (o.tongue 0): only when something comes out or goes in
     EYES    awake or shut. She has no bored lid: wide, up, half and bored are all the same open eye, so whatever the game asks for, she is never sleepy. Frightened (wide) the slit opens to a broad oval.
             And nobody sees her half asleep either: low (she looks down) is awake, drop (she yawns, or is poked in the other eye) is shut.
             The five steps of the lid are for the one thing she is known for, and for a blink: shut, wake1, wake2, wake3, wake4, awake. The lid parts along the line that hangs and goes up AND down from it;
             a lid that only comes down from above is sleepy at every step
     BODY    the bars are on the body, not on the arm: when she is picked up the arms hang clear of it, and there is the whole flank */
(function (root) {
'use strict';
const { ell, band, curve, lerp, D } = root.PAPERKIT, { arm, fingers, sheet } = root.LIMBS, { put, limb, mouth, nose, chin } = root.KIN, C = root.COLOURS, CAST = root.CAST, between = CAST.between;

/* ================= paints: those of the approved one (kit/cut/redeye.js) ================= */
const S = '#4f8240', LIME = '#8bb052', CREAM = '#ddd2ab', BLUE = '#3a6796', ORANGE = '#d37a3e', LIP = '#eddfb5', JAW = '#b9b083', BAR = '#f0dfa6', RED = '#cb3a22', BLOOD = '#8f2a1a', INKY = '#1c3550', FOLD = '#2f5230';
const COIN = { palm: 6.4 };

/* ================= the outlines that move: [shut, wide open, a crack open], (0, 0) is the middle of her mouth, 64 above the ground ================= */
const Y0 = -64, UP = 7.6, up = (y, t) => y - UP * t;
// the upper lip, from left to right: a bar, its corners turned down
const ROOF = [
  [[-32.6, -2.4, 1], [-26, -1.7], [-18, -0.8], [0, 0], [19, -0.9], [28, -1.9], [35, -2.9, 1]],
  [[-34.6, -4.4, 1], [-29.6, -9.2], [-19, -10.8], [0, -11.2], [20, -11], [32, -9.8], [37, -5, 1]],
  [[-33.6, -3, 1], [-28, -5.8], [-18, -6.8], [0, -7], [19, -6.9], [30, -6.2], [36, -3.5, 1]]];
// the heavy lower lip: from the corners straight down, even outwards a little, and a flat bottom, a hair higher in the middle
const HEAVY = { rim: [
  [[-32.6, -2.4, 1], [-29, -2.1], [-24, -1.5], [-14, -0.6], [0, 0], [15, -0.7], [26, -1.6], [31.6, -2.4], [35, -2.9, 1]],
  [[-34.6, -4.4, 1], [-37.6, 4.6], [-37.8, 13.6], [-31.6, 20.8], [-16, 22.6], [1, 21.7], [20, 21.6], [34.4, 20.2], [40.2, 12.4], [40.2, 3.4], [37, -5, 1]],
  [[-33.6, -3, 1], [-34.4, 0.6], [-32.6, 4.2], [-24, 6], [-10, 6.2], [2, 5.4], [16, 5.5], [28, 5.9], [35.2, 3.6], [36.8, 0.1], [36, -3.5, 1]]] };
HEAVY.rim[0] = [[-32.6, -2.4, 1], [-30.4, -2.2], [-26.6, -1.8], [-20.6, -1], [-12, -0.5], [1, 0], [14, -0.6], [23, -1.3], [29.6, -2.1], [33, -2.6], [35, -2.9, 1]];
HEAVY.chin = [
  [[-34.4, -3.4, 1], [-31, 0.8], [-25.4, 2.6], [-15, 4.6], [0, 6], [15, 4.8], [26, 2.4], [33, 0.2], [37, -3.8, 1]],
  [[-37.6, -14, 1], [-43, 1], [-43.2, 17], [-34, 29.4], [1, 30.8], [35.4, 28.8], [45.2, 15.6], [45.6, 0], [40, -15, 1]],
  [[-35.4, -8, 1], [-38.6, -1], [-37, 7.4], [-24, 13], [1, 14.2], [25, 13.2], [39.2, 6.8], [41, -1.6], [37.8, -8.6, 1]]];
// the funnel of the approved picture, cut round a tongue
const FUNNEL = { rim: [HEAVY.rim[0],
  [[-34.6, -4.4, 1], [-33.8, 4], [-29.4, 12], [-22, 19.6], [-13.4, 25.6], [-3, 28.2], [6.6, 27.2], [17.4, 22], [27.6, 13.4], [35, 4], [37, -5, 1]],
  [[-33.6, -3, 1], [-32.8, 0.6], [-29, 3.6], [-21.6, 5.4], [-12.6, 6.4], [-2, 6.8], [8, 6.5], [18.4, 5.6], [28, 3.8], [34.6, 0.6], [36, -3.5, 1]]],
  chin: [HEAVY.chin[0],
  [[-37.6, -14, 1], [-40.4, 1], [-34.6, 14.6], [-20, 30], [-2, 36.8], [15.4, 31], [33.4, 15.6], [43, 0], [40, -15, 1]],
  [[-35.4, -8, 1], [-37.6, -1], [-34, 6.4], [-21.6, 12.4], [0, 14.6], [20.6, 12.4], [35.6, 6.2], [40.2, -1.6], [37.8, -8.6, 1]]] };

// how far the green of the cheeks runs down the hanging jaw, left and right. Under the mouth it stays cream: a pale band that went up to both corners would be a smile, and a rubber ring as well
HEAVY.green = [[[[-28, -34], [-36, -8], [-37, -5], [-38, -4], [-39, -3], [-44, 2]], [[-24, -34], [-30, -4], [-34, 8], [-33.6, 17], [-29.6, 22.4], [-34, 40]], [[-26, -34], [-33, -4], [-35.6, 0], [-35, 5], [-33.6, 8.4], [-38, 22]]],
  [[[30, -34], [38, -8], [39, -5], [40, -4], [41, -3], [46, 2]], [[28, -34], [32, -5], [36, 6], [36, 14], [32.4, 20.8], [37, 40]], [[28, -34], [35, -5], [37.6, -1], [37.4, 4], [36, 7.6], [40, 22]]]];
FUNNEL.green = [[HEAVY.green[0][0], [[-24, -34], [-30, -4], [-27, 13], [-18, 21.6], [-13.6, 25.4], [-17, 48]], [[-26, -34], [-33, -4], [-33, 1.6], [-29, 4], [-25.6, 6], [-29, 24]]],
  [HEAVY.green[1][0], [[28, -34], [32, -5], [26, 14], [19.4, 20.4], [15, 23.8], [19, 48]], [[28, -34], [35, -5], [34, 2], [29, 4.4], [26, 6.4], [29, 24]]]];

/* everything that depends on how her mouth stands, once. In places of the picture, not of the face */
function shape(o, cut = o.tongue === 0 ? FUNNEL : HEAVY) {
  const t = o.open, P = K => between(K, t).map(([x, y, c]) => (c ? [x, y + Y0, 1] : [x, y + Y0])), rim = P(cut.rim), roof = P(ROOF), lip = curve(rim, false, 0.7), bar = curve(roof, false, 0.7);
  return { t, cut, shut: t <= 0.02, rim, roof, bar, lip, chin: P(cut.chin), hole: [...lip, ...bar.slice().reverse().map(p => [p[0], p[1] - 3])] };
}

/* ================= the eye =================
   An upright ball seen half from the side: cream rim, blue-black crescent towards the nose, the slit towards the outside, a green brow. [x, y, turn, which way her nose is] */
const RX = 9.6, RY = 13.2, BALL = [[-35.6, -86, -4, 1], [38, -87.4, 4, -1]], REST = -2.6; // REST: so far from the middle of the ball the slit stands when she looks straight ahead
// where the slit is at rest: that is the place the table calls her eye, for everything is moved from there
const EYES = BALL.map(([x, y, rot, n]) => [Math.round((x + Math.cos(rot * D) * REST * n) * 100) / 100, Math.round((y + Math.sin(rot * D) * REST * n) * 100) / 100, RX, RY, rot]);
const SLIT = (() => { const L = [], R = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = lerp(-0.74, 0.72, u), m = (0.3 / RX) * Math.sin(Math.PI * u), w = 2.5 / RX * Math.pow(Math.sin(Math.PI * u), 0.8) + 0.006; L.push([m - w - 0.02, y - 0.04]); R.push([m + w - 0.02, y - 0.04]); } return [...R, ...L.reverse()]; })(); // the approved slit, in radii, for castpose.js
const BROAD = ell(-0.02, -0.03, 0.44, 0.76, 0, 26); // frightened, or in the dark: a ring of red is all that is left
// how far the lid is open: 0 shut .. 1 awake. Four steps that nobody else has, between drop, which is shut with her, and low, which is awake
const WAKE = { wake1: -0.02, wake2: 0.04, wake3: 0.1, wake4: 0.15 }; Object.assign(CAST.LIDS, WAKE);
const apart = lid => (lid < -0.05 ? 0 : lid < 0.01 ? 0.16 : lid < 0.07 ? 0.36 : lid < 0.125 ? 0.62 : lid < 0.175 ? 0.86 : 1);
const m = (P, n = 1) => P.map(([a, b, c]) => (c ? [a * RX * n, b * RY, 1] : [a * RX * n, b * RY]));
// the ball itself, as approved. bare: without the slit, for the game moves it
function ball(e, n, look, lid, bare, k) {
  const wide = lid > 0.8, [px, py] = CAST.pupilAt(look, 0.72), dx = (px - 0.02) * RX, dy = (py - 0.04) * RY;
  e.flat(ell(0, 0, RX, RY, 0, 20), INKY, { cut: 0, tk: 0 });
  const q = e.flat(ell(-1.2 * n, 0.3, RX * 0.93, RY * 0.97, 0, 20), RED, { v: 0.08, cut: 0, tk: 0.3 });
  e.on(q, () => { e.flat(m([[-2, 0.2], [-0.3, 0.52], [2, 0.44], [2, 2], [-2, 2]]), BLOOD, { cut: 0, tk: 0 }); e.flat(m([[0.1, -1.2], [0.5, -0.62], [0.78, -0.2], [1.4, -0.2], [1.4, -1.4]]), '#dd6a2a', { cut: 0, tk: 0 });
    if (wide) e.flat(BROAD.map(([a, b]) => [REST * n + (a + 0.02) * RX + dx * 0.7, (b + 0.04) * RY + dy * 0.7]), C.black, { flat: 1, cut: 0, tk: 0 }); });
  const s = REST * n + dx; if (!bare && !wide) e.slit([[s, -RY * 0.74 + dy], [s + 0.3, dy], [s, RY * 0.72 + dy]], 5 * (k || 1), { w: t => Math.pow(Math.sin(Math.PI * t), 0.8) });
}
const LINE = [[-1, 0.14], [-0.3, 0.42], [0.4, 0.42], [1, 0.1]]; // the line of the shut eye hangs
const BROW = [[-1.04, -0.56], [-0.84, -1.02], [0, -1.27], [0.9, -1.04], [1.22, -0.3], [0.96, -0.62], [0.1, -0.98], [-0.76, -0.8]]; // it stays where it is when the lid comes down: so she does not get smaller when she blinks, and in the pond the shut eye can lie over the open one
function eye(h, i, o, dy) {
  const [x, y, rot, n] = BALL[i], lid = o.lid[i], w = apart(lid), e = h.at(0, Y0, 1, 0).at(x, y - Y0 + dy, 1, rot), v = i ? 0.5 : 0.15, back = P => { const c = Math.cos(rot * D), s = Math.sin(rot * D); return curve(P, true, 2).map(p => [x + p[0] * c - p[1] * s, y + dy + p[0] * s + p[1] * c]); };
  if (w === 1) { // awake: the approved eye
    e.piece(ell(0, 0, RX * 1.12, RY * 1.08, 0, 20), LIP, { v: 0, lift: 1.8, edge: 0, cut: 0, tk: 0 }); ball(e, n, o.look[i], lid, !o.pupil);
    e.piece(m(BROW, n), S, { v, lift: 0.7, edge: 0.4, tk: 0.2 });
    return back(m([[-0.99, 0], [-0.8, 0.62], [0, 0.98], [0.76, 0.62], [0.9, 0], [0.86, -0.48], [0.1, -0.93], [-0.74, -0.7]], n)); }
  e.piece(ell(0, 0, RX * 1.13, RY * 1.09, 0, 20), S, { v, lift: 1.4, edge: 0.6, tk: 0.3 }); e.piece(m(BROW, n), S, { v: v + 0.02, lift: 0.7, edge: 0.4, tk: 0.2 });
  if (lid < -1.5) { e.slit(m([[-1.02, -0.18], [-0.3, 0.06], [0.34, 0.26], [1, 0.52]], n), 3); e.slit(m([[-0.8, -0.56], [-0.1, -0.34], [0.5, -0.1], [0.92, 0.1]], n), 1.6, { col: FOLD }); e.slit(m([[-0.6, 0.42], [0, 0.62], [0.42, 0.78]], n), 1.4, { col: FOLD }); return null; } // squeezed: it falls towards the nose
  if (!w) { e.slit(m(LINE), 2.3); return lid < -0.5 ? null : back([[-0.6, 5], [0.6, 5], [0, 5.6]]); } // drop: shut, but whoever asks for it wants a hole for the pupil. It gets one of half a unit, inside the black line
  // parting: a lens that opens from the line upwards and downwards
  const top = lerp(0.2, -0.99, w), low = lerp(0.52, 0.98, Math.min(1, w * 1.25)), side = lerp(0.3, 0.02, Math.min(1, w * 1.3)), r = lerp(0.72, 1, Math.min(1, w * 1.5)), hole = m([[-0.98 * r, side, 1], [-0.62 * r, lerp(low, side, 0.3)], [0, low], [0.62 * r, lerp(low, side, 0.3)], [0.98 * r, side - 0.03, 1], [0.64 * r, lerp(top, side, 0.26)], [0, top], [-0.64 * r, lerp(top, side, 0.26)]]);
  e.hole(hole, z => { z.flat(ell(0, 0, RX * 1.3, RY * 1.3), LIP, { cut: 0, tk: 0 }); ball(z, n, o.look[i], 0.72, !o.pupil); }, { deep: 1, cut: 0 });
  e.slit(m([w > 0.5 ? [-0.9 * r, lerp(top, side, 0.62)] : [-1.03 * r, side + 0.03], [-0.64 * r, lerp(top, side, 0.24)], [0, top - 0.01], [0.64 * r, lerp(top, side, 0.24)], w > 0.5 ? [0.9 * r, lerp(top, side, 0.62)] : [1.03 * r, side - 0.01]]), lerp(1.8, 1, w)); // only along the upper edge, and never beyond the lens: with a line at either side of it these are lashes
  return back(hole);
}

/* ================= the body ================= */
const TOESL = [[206, 18, 6, 4.8, 8], [181, 27, 6, 4.8, 0], [160, 26, 6, 4.8, -4], [136, 21, 6, 4.8, -6], [104, 13, 6, 4.6]], TOESR = [[-38, 16, 6, 4.8, -6], [-13, 25, 6, 4.8, 2], [10, 28, 6, 4.8, 5], [36, 22, 6, 4.8, 4], [66, 15, 6, 4.6]];
const bars = (h, list) => { for (const [x, y, w, z] of list) h.flat([[x - w, y - 1.6], [x + w, y - 2 * z - 1.4], [x + w, y - 2 * z + 1.4], [x - w, y + 1.8]], BAR, { cut: 0 }); };
// sitting: folded legs, the narrow bag with its flanks, and the upper arms, which lie under the throat
function back(h) {
  for (const [thigh, ankle, toes, shin, v] of [
    [[[-8, -20], [-38, -41], [-71, -49]], [[-42, -13], [-60, -7]], fingers(-62, -6, TOESL, 'disc', { palm: 6, web: 0.5 }), [[-74, -46.6], [-66, -28], [-45, -13]], -0.36],
    [[[8, -21], [41, -45], [74, -54]], [[45, -15], [64, -10]], fingers(66, -9, TOESR, 'disc', { palm: 6, web: 0.46 }), [[77, -51.6], [71, -31], [48, -15]], 0.12]]) {
    limb(h, thigh, [21, 22, 12], null, BLUE, v, { lift: 1.8, shade: 0.25 }); put(h, sheet(arm(ankle, [7.6, 8.6]), toes), ORANGE, v + 0.05, 1.4); limb(h, shin, [11, 17, 7.6], null, S, v + 0.08, { lift: 1.8, shade: 0.25 }); }
  const b = put(h, [[-20, -60], [-26, -42], [-24, -20], [-12, -9], [2, -7], [15, -10], [25, -22], [26, -44], [20, -60]], CREAM, 0, 2, { tex: 'chalk' });
  h.on(b, () => { h.flat([[-40, -70], [-17, -60], [-15, -34], [-11, 0], [-40, 0]], BLUE, { v: -0.1 }); h.flat([[40, -70], [19, -60], [17, -34], [12, 0], [40, 0]], BLUE, { v: 0.2 }); bars(h, [[-22, -47, 6.4, -1], [-22, -37, 6.4, -1], [-20, -27, 6.4, -1], [22, -49, 6.4, 1], [22, -39, 6.4, 1], [21, -29, 6.4, 1]]); });
  limb(h, [[-12, -55], [-31, -61], [-49, -57]], [16, 15, 10], null, BLUE, -0.15, { shade: 0.2 }); limb(h, [[12, -55], [34, -62], [52, -58]], [16, 15, 10], null, BLUE, 0.2, { shade: 0.2 });
}
// throat and chest: a funnel of cream paper. When she breathes it gets wider under the chin, and that is all: a fold of its own there is a third line under her mouth, and one of them would smile
function belly(h, o) {
  const a = Math.min(1.4, o.breath + o.puff), w = a * 3.6, q = put(h, [[-33, -66], [-28 - w * 0.8, -57 + a], [-19 - w, -47 + a * 1.6], [-16 - w * 0.4, -32], [-12, -14], [2, -8], [14, -14], [17 + w * 0.4, -33], [20 + w, -48 + a * 1.6], [29 + w * 0.8, -58 + a], [35, -67], [0, -64]], CREAM, 0.1, 1.6, { tex: 'chalk' });
  h.on(q, () => h.flat([[-50, -74], [-24 - w * 0.6, -60], [-10 - w * 0.5, -48], [-4, -34], [4, -24], [24, -22], [24, 0], [-50, 0]], CREAM, { v: -0.35, tex: 'chalk' }));
}
// she sings with her mouth shut, and one round bag of cream paper. It hangs from the chin and lies over the arms
function sac(h, o) { const p = o.puff, P = h.piece([[-30, -63], [lerp(-26, -39, p), lerp(-58, -48, p)], [lerp(-22, -36, p), lerp(-54, -31, p)], [lerp(-12, -20, p), lerp(-51, -18.6, p)], [2, lerp(-50, -14.6, p)], [lerp(15, 24, p), lerp(-51, -18, p)], [lerp(24, 39.6, p), lerp(-54, -31, p)], [lerp(28, 42, p), lerp(-58, -49, p)], [32, -64], [0, -70]], CREAM, { v: 0.3, lift: 1.4 + 2 * p, edge: 0.6, tex: 'chalk', turn: 13, soft: 0.42 });
  h.on(P, () => { const k = (a, b) => lerp(a, b, p); h.flat([[-60, -80], [k(-24, -33), -62], [k(-18, -26), k(-57, -40)], [k(-8, -12), k(-54.6, -28)], [k(8, 10), k(-53.4, -24)], [k(24, 30), k(-55, -27)], [50, k(-50, -30)], [50, 0], [-60, 0]], CREAM, { v: -0.3, tex: 'chalk' }); }); }
// forearms: green outside, a blue seam along the inside, and one hand laid over the other, as if for a portrait
function arms(h) {
  { const a = limb(h, [[53, -58], [48.6, -39], [20, -17]], [10.6, 16, 7.4], null, S, 0.35, { lift: 2.2, shade: 0 }); h.on(a, () => h.flat(arm([[46, -58], [40, -41], [16, -22]], [5, 7, 4]), BLUE, { v: 0.2 })); }
  { const a = limb(h, [[-50, -57], [-47, -38], [-19, -15]], [10.6, 16, 7.4], null, S, 0, { lift: 2.2, shade: 0 }); h.on(a, () => { h.flat(arm([[-43, -58], [-39, -40], [-15, -20]], [5, 7, 4]), BLUE, { v: 0 }); h.flat(arm([[-57, -56], [-55, -34], [-26, -9]], [7, 8, 5]), S, { v: -0.4 }); }); }
  put(h, sheet(arm([[23, -19], [14, -12]], [7.4, 8.6]), fingers(12, -11, [[108, 17, 6, 4.8, -6], [140, 23, 6, 4.8, -4], [172, 25, 6, 4.8, 0], [204, 19, 6, 4.8, 6]], 'disc', COIN)), ORANGE, 0.3, 1.8); put(h, sheet(arm([[-22, -17], [-12, -9]], [7.4, 8.6]), fingers(-10, -8, [[76, 15, 6, 4.8, 6], [42, 22, 6, 4.8, 4], [12, 26, 6, 4.8, 0], [-20, 21, 6, 4.8, -6]], 'disc', COIN)), ORANGE, 0.06, 2.4);
}

/* ================= in the air =================
   She is all leg. Nothing carries her, so everything hangs from the head: a long narrow bag with the whole flank to be seen, for the arms hang clear of it, and under it two long legs that nobody has told what to do.
   swing: 1 to the left, 2 to the right */
const sway = o => (o.legs === 1 ? -4 : 4);
const DROP = [{ hip: [[-10, -4], [-24, 11], [-31.6, 33]], shin: [[-31, 31], [-34.4, 44], [-27, 57]], ball: [-29, 69], toes: [[134, 15, 6, 4.8, 6], [109, 23, 6, 4.8, 2], [86, 25, 6, 4.8, 0], [63, 19, 6, 4.8, -4], [38, 12, 6, 4.6]], v: -0.3 },
  { hip: [[11, -5], [27, 5], [33, 24]], shin: [[32.6, 22], [36, 35], [27, 48]], ball: [30, 60], toes: [[143, 12, 6, 4.6], [116, 20, 6, 4.8, 4], [94, 26, 6, 4.8, 0], [71, 24, 6, 4.8, -2], [46, 16, 6, 4.8, -6]], v: 0.12 }];
// where a place on a folded leg has gone when it hangs (table.down): as far along the shin or the thigh as it was, and as far to one side
const SAT = [{ hip: [[-8, -20], [-38, -41], [-71, -49]], shin: [[-74, -46.6], [-66, -28], [-45, -13]] }, { hip: [[8, -21], [41, -45], [74, -54]], shin: [[77, -51.6], [71, -31], [48, -15]] }];
const along = (P, [x, y]) => { let best = null, L = 0; const len = []; for (let i = 0; i < 2; i++) len.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); for (let i = 0; i < 2; i++) { const [a, b] = [P[i], P[i + 1]], ux = (b[0] - a[0]) / len[i], uy = (b[1] - a[1]) / len[i], t = Math.min(len[i], Math.max(0, (x - a[0]) * ux + (y - a[1]) * uy)), dx = x - a[0] - ux * t, dy = y - a[1] - uy * t, d = Math.hypot(dx, dy); if (!best || d < best.d) best = { d, t: (L + t) / (len[0] + len[1]), side: ux * dy - uy * dx }; L += len[i]; } return best; };
const on = (P, t, side) => { const len = [0, 1].map(i => Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])), z = t * (len[0] + len[1]), i = z > len[0] ? 1 : 0, f = (z - (i ? len[0] : 0)) / len[i], ux = (P[i + 1][0] - P[i][0]) / len[i], uy = (P[i + 1][1] - P[i][1]) / len[i]; return [lerp(P[i][0], P[i + 1][0], f) - uy * side, lerp(P[i][1], P[i + 1][1], f) + ux * side]; };
function down(p) { const s = p[0] < 0 ? 0 : 1, shin = along(SAT[s].shin, p), hip = along(SAT[s].hip, p); if (Math.min(shin.d, hip.d) > 10 || Math.abs(p[0]) < 32) return null; return shin.d < 7 ? on(DROP[s].shin, lerp(0.16, 0.93, shin.t), shin.side * 0.75) : on(DROP[s].hip, lerp(0.3, 0.86, hip.t), hip.side * 0.8); }
function legs(h, o) { const d = sway(o); for (const { shin: [, , heel], ball: [x, y], toes, v } of DROP) put(h, sheet(arm([[heel[0] - Math.sign(x) * -1, heel[1] - 2], [x + d, y]], [6, 8.6]), fingers(x + d, y, toes.map(([a, ...q]) => [a - d * 2, ...q]), 'disc', { palm: 6, web: 0.46 })), ORANGE, v + 0.05, 1.4); }
function hung(h, o) {
  for (const { hip, shin, v } of DROP) { limb(h, shin, [12, 15, 7.6], null, S, v + 0.08, { lift: 1.8, shade: 0.25 }); limb(h, hip, [19, 19, 11], null, BLUE, v, { lift: 1.8, shade: 0.25 }); }
  const b = put(h, [[-20, -60], [-27, -42], [-28, -18], [-22, 3], [-9, 15], [5, 16.6], [20, 7], [29, -14], [28, -43], [20, -60]], CREAM, 0, 2, { tex: 'chalk' });
  h.on(b, () => { h.flat([[-46, -70], [-17, -60], [-15.6, -36], [-15, -12], [-9, 6], [-5, 24], [-46, 24]], BLUE, { v: -0.1 }); h.flat([[46, -70], [19, -60], [17.4, -36], [17, -14], [11, 4], [6, 24], [46, 24]], BLUE, { v: 0.2 }); bars(h, [[-23, -47, 6.6, -1], [-23, -36, 7, -1], [-23, -25, 7, -1], [-22, -14, 6.6, -1.2], [-19, -3.6, 6.4, -1.6], [23, -49, 6.6, 1], [23.4, -38, 7, 1], [24, -27, 7, 1], [24, -16, 6.8, 1.2], [21, -5, 6.4, 1.6]]); });
  limb(h, [[-12, -55], [-32, -59], [-49, -47]], [16, 15, 10], null, BLUE, -0.15, { shade: 0.2 }); limb(h, [[12, -55], [35, -60], [52, -49]], [16, 15, 10], null, BLUE, 0.2, { shade: 0.2 });
}
function bag(h, o) {
  const q = put(h, [[-33, -66], [-28, -57], [-18, -47], [-14.6, -32], [-14, -12], [-8, 7], [3, 13], [12, 7], [16.4, -12], [17.4, -33], [20, -48], [29, -58], [35, -67], [0, -64]], CREAM, 0.1, 1.6, { tex: 'chalk' });
  h.on(q, () => h.flat([[-50, -74], [-24, -60], [-9, -48], [-4, -30], [-3, -10], [6, 3], [20, 2], [20, 30], [-50, 30]], CREAM, { v: -0.35, tex: 'chalk' }));
}
function limp(h, o) { const d = sway(o);
  for (const [line, hand, a, v] of [[[[52, -52], [57 + d * 0.3, -31], [53 + d, -12]], [53 + d, -8], [[52, 16], [77, 24], [100, 24], [128, 17]], 0.35], [[[-49, -51], [-54 + d * 0.3, -30], [-50 + d, -10]], [-50 + d, -6], [[54, 17], [80, 24], [103, 25], [129, 16]], 0]]) { const r = line[0][0] > 0;
    put(h, sheet(arm([line[2], [hand[0], hand[1] + 1]], [7.4, 8.6]), fingers(hand[0], hand[1] + 2, a.map(([u, l], i) => [u - d * 1.2, l, 6, 4.8, (i - 1.5) * 4]), 'disc', COIN)), ORANGE, r ? 0.3 : 0.06, 1.8);
    const p = limb(h, line, [10.6, 15, 7.4], null, S, v, { lift: 2.2, shade: 0 }); h.on(p, () => { h.flat(arm(line.map(([x, y]) => [x + (r ? -6.4 : 6.4), y]), [5, 6, 4]), BLUE, { v: r ? 0.2 : 0 }); if (!r) h.flat(arm(line.map(([x, y]) => [x - 7, y]), [7, 7, 5]), S, { v: -0.4 }); }); } }

/* ================= jaw, mouth, head ================= */
function jaw(h, o, s) {
  const q = h.at(0, Y0, 1, 0), [fl, fr] = o.full;
  if (s.shut) { chin(q, [[-35, -1.6], [-18, -0.6], [0, 0], [19, -0.8], [37, -2]], 6, JAW, LIP, { lipw: 2.2, low: 0.52, flat: 1 }); return; }
  // the lower jaw: the cream chin of the approved one, only that it hangs. Beside the corners it is green like the cheek above it
  const t = s.t, P = h.piece([...s.chin, [24, Y0 - 22], [-24, Y0 - 22]], JAW, { v: 0, lift: 1.6 + 3 * t, edge: 0.6, tex: 'chalk', turn: 14, soft: 0.4 }), y = v => Y0 + v * t;
  h.on(P, () => { h.flat([[-60, y(-30)], [-39, y(-30)], [-40.6, y(2)], [-38, y(18)], [-30, y(26)], [-4, y(26.6)], [22, y(26.4)], [40, y(50)], [-60, y(50)]], JAW, { v: -0.32, tex: 'chalk' });
    const G = s.cut.green.map(K => between(K, t).map(([x, v]) => [x, v + Y0])); h.flat([[-70, Y0 - 34], ...G[0], [-70, Y0 + 60]], S, { v: -0.36 }); h.flat([[70, Y0 - 34], ...G[1], [70, Y0 + 60]], S, { v: 0 }); });
}
function inside(h, s) { h.hole(s.hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, s.rim, LIP, s.t, 0, LIPS); } // one dark hole
const LIPS = { max: 3.2 };
function head(h, o, s) {
  const { t, shut } = s, q = h.at(0, Y0, 1, 0), u = y => y - UP * t, [sl, sr] = o.sink, [fl, fr] = o.full; q.n = 4; // the scissors go on where they were after the chin
  const roof = s.roof.map(([x, y, c]) => (c ? [x, y - Y0, 1] : [x, y - Y0])), top = [[-41.4, u(-11)], [-40.6, u(-24) + sl * 3], [-34, u(-31.4) + sl * 5], [-18, u(-30) + sl * 2], [0, u(-28.4)], [18, u(-30) + sr * 2], [35, u(-33) + sr * 5], [43, u(-25) + sr * 3], [44.6, u(-11.6)]];
  const cheekL = fl > 0.5 ? [[-35, 2.4], [-42, 4.6], [-49.6, 1.6], [-52.6, -6], [-48, -13.4]] : shut ? [[-35, 1], [-39, -0.8]] : [[lerp(-35, -37.2, t), lerp(1, -1.6, t)], [lerp(-39, -41.6, t), lerp(-0.8, -3.6, t)]];
  const cheekR = fr > 0.5 ? [[50, -14.4], [56.6, -9.4], [57, -1.4], [51, 4.6], [43, 5.2], [37.4, 1.8]] : shut ? [[42, -1.4], [37.8, 0.5]] : [[lerp(42, 44.6, t), lerp(-1.4, -4.4, t)], [lerp(37.8, 39.8, t), lerp(0.5, -2.2, t)]];
  const hd = put(q, shut ? [[-32.6, -1.9, 1], ...cheekL, ...top, ...cheekR, [35, -2.4, 1], [19, -0.9], [0, -0.1], [-18, -0.7]] : [roof[0], ...cheekL, ...top, ...cheekR, ...curve(roof, false, 1).slice(1).reverse().map((p, i) => (i ? [p[0], p[1]] : [p[0], p[1], 1]))], S, 0.18, shut ? 2.6 : [0.1, 0, -4, 3, 0, u(-24)]);
  q.on(hd, () => { q.flat([[-60, 10], [-60, u(-40)], [-33, u(-34)], [-35, u(-18)], [-27, u(-8)], [-12, u(-2)], [-10, 10]], S, { v: -0.32 }); q.flat([[12, u(-44)], [28, u(-31)], [35, u(-18)], [34, u(-4)], [28, 8], [60, 8], [60, u(-44)]], LIME, { v: 0 }); });
  if (fl > 0.5 || fr > 0.5) q.on(hd, () => { const n = q.n; if (fr > 0.5) q.flat([[34, -26], [44, -13], [49, -9], [51, -2], [46, 9], [30, 9], [35.6, -1.6], [35, -12]], S, { v: 0.12 }); if (fl > 0.5) q.flat([[-60, -20], [-49, -10], [-46, -3], [-38, 0], [-30, 1], [-34, 12], [-60, 12]], S, { v: -0.55 }); q.n = n; });
  nose(q, [-7.4, u(-12), 1], [9, u(-12.4), -1], 0.84);
  if (shut) mouth(q, [[-36.6, -0.5], [-32.6, -2.4], [-18, -0.8], [0, 0], [19, -0.9], [35, -2.9], [39.4, -1]], 2.2);
}

/* ================= all of her ================= */
const draw = (h, o, to) => {
  const s = shape(o), open = !s.shut, rise = -UP * s.t;
  if (o.legs && to('legs')) legs(h, o);
  if (to('back', 0)) o.legs ? hung(h, o) : back(h);
  if (to('belly', 70)) o.legs ? bag(h, o) : belly(h, o);
  if (to('arms', 74)) o.legs ? limp(h, o) : arms(h);
  if (o.puff && to('throat')) sac(h, o);
  if (to('jaw')) jaw(h, o, s);
  if (open && to('inside')) inside(h, s);
  if (open && to('shade')) CAST.shade(h, s.hole, 4.6);
  if (to('head')) head(h, o, s);
  const holes = to('eyes') ? [0, 1].map(i => (o.eye === undefined || o.eye === i ? eye(h, i, o, rise + o.sink[i] * 3) : null)) : [];
  if (open && to('lip')) CAST.lip(h, s.rim, LIP, s.t, 1, LIPS);
  return { rim: curve(s.rim, false, 2.4).map(p => [p[0], p[1]]), roof: curve(s.roof, false, 2.4).map(p => [p[0], p[1]]), eyes: EYES.map((e, i) => [e[0], e[1] + rise + o.sink[i] * 3]), holes };
};

/* ================= the same frog for 50 px, and her face for 44 =================
   Cut anew with larger scissors: nothing thinner than 6 units, no cut under 4, eyes a third larger, two planes, no nostrils, and of all her bars two on each side */
const BIG = 1.3, WIDER = [[-37, -86.6, -4, 1], [39.6, -88, 4, -1]];
const FARMOUTH = { at: 0.5, roof: [ROOF[0], [[-34.6, -4.4, 1], [-28, -10.6], [-14, -12], [2, -12.4], [18, -12.2], [31, -11], [37, -5, 1]], [[-33.6, -3.4, 1], [-27, -8], [-14, -9.2], [2, -9.4], [18, -9.3], [30, -8.4], [36, -4, 1]]],
  heavy: { rim: [HEAVY.rim[0], [[-34.6, -4.4, 1], [-38.4, 5], [-38.4, 14.6], [-31.6, 22.4], [-16, 24.4], [1, 23.6], [20, 23.4], [34.4, 22], [41, 13.4], [41, 4], [37, -5, 1]], [[-33.6, -3.4, 1], [-35.6, 2.4], [-34, 8.6], [-25.4, 11.4], [-11, 11.8], [2, 11], [16, 11], [29, 11.2], [36.8, 8], [38, 1.8], [36, -4, 1]]],
    chin: [HEAVY.chin[0], [[-37.6, -14, 1], [-45, 1], [-45.4, 18], [-35, 32.4], [1, 34], [36.4, 32], [47.4, 17], [47.8, 0], [40, -15, 1]], [[-36, -10, 1], [-41, -1], [-39.6, 11], [-26, 19.6], [1, 21], [27, 19.8], [42, 10.4], [43.6, -1.6], [38.4, -11, 1]]] },
  funnel: { rim: FUNNEL.rim, chin: [HEAVY.chin[0], [[-37.6, -14, 1], [-42, 1], [-36, 16], [-21, 33], [-2, 40], [16, 34], [35, 17], [44.6, 0], [40, -15, 1]], FUNNEL.chin[2]] } };
function bigeye(h, i, o, x, y, k) { // k: how much larger than in life
  const [, , rot, n] = BALL[i], lid = o.lid[i], w = apart(lid), e = h.at(x, y, k, rot), v = i ? 0.5 : 0.1, [lx, ly] = o.look[i];
  if (!w || lid < -0.5) { e.piece(ell(0, 0, RX * 1.08, RY * 1.03, 0, 18), S, { v, lift: 1.4, edge: 0.6, tk: 0.3 }); if (lid < -1.5) e.slit(m([[-1.02, -0.2], [-0.3, 0.06], [0.34, 0.28], [1, 0.56]], n), 4); else e.slit(m([[-1, 0.12], [-0.3, 0.46], [0.4, 0.46], [1, 0.08]]), 3.4); return; }
  e.piece(ell(0, 0, RX * 1.13, RY * 1.09, 0, 20), w === 1 ? LIP : S, { v: w === 1 ? 0 : v, lift: 1.6, edge: 0, cut: 0, tk: 0 });
  const q = e.flat(ell(-0.4 * n, 0.4, RX * 0.94, RY * 0.94 * (w === 1 ? 1 : 0.4 + 0.6 * w), 0, 20), RED, { v: 0.08, cut: 0, tk: 0.2 }); e.on(q, () => { e.flat(m([[-2, 0.3], [0, 0.6], [2, 0.5], [2, 2], [-2, 2]]), BLOOD, { cut: 0, tk: 0 });
    const s = REST * 0.8 * n + lx * 3, d = ly * 3; if (lid > 0.8) e.flat(ell(s, d, RX * 0.46, RY * 0.72, 0, 16), C.black, { flat: 1, cut: 0, tk: 0 }); else e.slit([[s, -RY * 0.86 + d], [s + 0.3, d], [s, RY * 0.8 + d]], 6, { w: t => Math.pow(Math.sin(Math.PI * t), 0.7) }); });
  if (w === 1) e.piece(m([[-1.1, -0.44], [-0.9, -1.04], [0, -1.32], [0.95, -1.06], [1.26, -0.24], [0.94, -0.58], [0.1, -0.92], [-0.76, -0.74]], n), S, { v, lift: 0.6, edge: 0.4, tk: 0.2 });
}
const biglip = (q, lip) => q.flat(band(lip, z => 4.4 * Math.pow(Math.sin(Math.PI * z), 2.8), { ends: [0, 0] }), LIP, { raw: 1, cut: 0, v: 0.1, tex: 'chalk', tk: 0.3 });
// head and jaw of both small cuts. (0, 0) is the middle of her mouth
function bighead(q, o, eyes, k, cutw) {
  const t = o.open, shut = t <= 0.02, u = y => y - UP * t, F = o.tongue === 0 ? FARMOUTH.funnel : FARMOUTH.heavy, rim = between(F.rim, t, 0.5), roof = between(FARMOUTH.roof, t, 0.5), bar = curve(roof, false, 0.8), lip = curve(rim, false, 0.8);
  if (shut) { q.piece([[-35, -3, 1], [-28, 4], [-10, 8], [4, 8.6], [20, 7], [31, 3], [38, -4, 1], [20, -12], [-20, -12]], JAW, { v: 0, lift: 1.6, tex: 'chalk', edge: 0.6 }); }
  else { const P = q.piece([...between(F.chin, t, 0.5), [24, -22], [-24, -22]], S, { v: -0.2, lift: 1.8 + 1.6 * t }), low = Math.max(...rim.map(p => p[1])), wide = o.tongue === 0 ? 14 : 30; q.on(P, () => q.flat([[-wide, low - 12], [wide, low - 12], [wide + 5, low + 20], [-wide - 5, low + 20]], JAW, { v: -0.05, tex: 'chalk' }));
    q.hole([...lip, ...bar.slice().reverse().map(p => [p[0], p[1] - 3])], null, { col: C.throat, deep: 2.6, raw: 1, cut: 0 }); biglip(q, lip); }
  const [sl, sr] = o.sink, L = shut ? [[-32.6, -1.9, 1], [-36, 2], [-41, 0]] : [[roof[0][0], roof[0][1], 1], [lerp(-36, -38, t), lerp(1, -1, t)], [lerp(-41, -43, t), lerp(-1, -4, t)]], R = shut ? [[43.6, -1], [38.6, 1.6], [35, -2.4, 1]] : [[lerp(43.6, 46, t), lerp(-1.4, -5, t)], [lerp(38.6, 40.6, t), lerp(1, -2, t)]];
  const hd = q.piece([...L, [-43, u(-12)], [-41.6, u(-24) + sl * 3], [-33, u(-31.6) + sl * 4], [0, u(-28.6)], [34, u(-33) + sr * 4], [44, u(-25) + sr * 3], [46, u(-12)], ...R, ...(shut ? [[19, -0.9], [0, -0.1], [-18, -0.7]] : bar.slice(1).reverse().map((p, i) => (i ? p : [p[0], p[1], 1])))], S, { v: 0.2, lift: shut ? 2.6 : [0.2, 0, -4, 2.8, 0, u(-24)] });
  q.on(hd, () => { q.flat([[-60, 10], [-60, u(-42)], [-32, u(-36)], [-33, u(-16)], [-20, u(-6)], [-8, 10]], S, { v: -0.3 }); q.flat([[22, u(-46)], [34, u(-30)], [36, u(-12)], [30, 10], [62, 10], [62, u(-46)]], LIME, { v: 0 }); });
  eyes.forEach(([x, y], i) => bigeye(q, i, o, x, u(y - Y0) + o.sink[i] * 3, k)); if (shut) q.slit([[-37.4, 0], [-32.6, -2.2], [-16, -0.7], [1, 0], [19, -0.9], [35, -2.8], [40.4, -0.4]], cutw, { w: z => Math.pow(Math.sin(Math.PI * z), 0.42) });
  return { rim: curve(rim, false, 2.4).map(p => [p[0], p[1] + Y0]), roof: curve(roof, false, 2.4).map(p => [p[0], p[1] + Y0]) };
}
function far(h, o) {
  const d = sway(o), three = (x, y, a, l) => fingers(x, y, a.map((u, i) => [u, l[i], 8.4, 6.8]), 'disc', { palm: 7.6, web: 0.5 }), two = (x, y0, y1, w) => { for (const y of [y0, y1]) h.flat([[x - w, y - 2.4], [x + w, y - 2.4], [x + w, y + 2.4], [x - w, y + 2.4]], BAR, { cut: 0 }); };
  if (o.legs) {
    for (const [hip, knee, heel, ball, a, v] of [[[-10, 0], [-25, 34], [-19 + d * 0.3, 57], [-20 + d * 0.5, 68], [120, 90, 60], -0.28], [[11, -2], [27, 24], [20 + d * 0.3, 46], [22 + d * 0.5, 57], [122, 92, 62], 0.14]]) { h.piece(sheet(arm([heel, ball], [10, 10]), three(...ball, a.map(q => q - d), [16, 24, 16])), ORANGE, { v, lift: 1.4 }); h.piece(arm([knee, [(knee[0] + heel[0]) / 2 + Math.sign(knee[0]) * 1.5, (knee[1] + heel[1]) / 2], heel], [14, 15, 10]), S, { v, lift: 1.8 }); h.piece(arm([hip, [(hip[0] + knee[0]) / 2 + Math.sign(knee[0]) * 3, (hip[1] + knee[1]) / 2 - 3], knee], [21, 21, 14]), BLUE, { v, lift: 1.8 }); }
    const b = h.piece([[-22, -62], [-29, -42], [-30, -18], [-24, 4], [-8, 17], [6, 18], [22, 7], [31, -14], [30, -43], [22, -62]], BLUE, { v: 0, lift: 2 }); h.on(b, () => { two(-24, -36, -20, 9); two(25, -38, -22, 9); h.flat([[-26, -70], [-17, -44], [-14, -10], [-4, 12], [2, 30], [12, 8], [17, -14], [19, -46], [28, -70]], CREAM, { v: 0.05, tex: 'chalk' }); });
    for (const [line, x, y, a, v] of [[[[-16, -56], [-51, -51], [-56, -28], [-55 + d, -8]], -55 + d, -4, [64, 90, 118], -0.05], [[[17, -57], [54, -52], [60, -30], [58 + d, -10]], 58 + d, -6, [60, 88, 114], 0.3]]) { h.piece(sheet(arm([line[3], [x, y + 2]], [10, 10]), three(x, y, a.map(q => q - d), [18, 25, 18])), ORANGE, { v, lift: 1.6 }); h.piece(arm(line, [13, 14, 16, 10]), S, { v, lift: 2.2 }); }
  } else {
    for (const [thigh, foot, a, l, shin, v] of [[[[-8, -20], [-38, -41], [-72, -49]], [[-42, -12], [-63, -5]], [196, 166, 132], [22, 27, 22], [[-75, -46], [-67, -27], [-45, -12]], -0.34], [[[8, -21], [41, -45], [75, -54]], [[45, -14], [67, -8]], [-26, 6, 40], [22, 28, 22], [[78, -51], [72, -30], [48, -14]], 0.12]]) { h.piece(arm(thigh, [21, 22, 14]), BLUE, { v, lift: 1.8 }); h.piece(sheet(arm(foot, [10, 10]), three(foot[1][0], foot[1][1], a, l)), ORANGE, { v: v + 0.05, lift: 1.4 }); h.piece(arm(shin, [13, 19, 10]), S, { v: v + 0.08, lift: 1.8 }); }
    const b = h.piece([[-22, -62], [-28, -42], [-25, -18], [-12, -7], [2, -5], [15, -8], [26, -20], [29, -44], [22, -62]], BLUE, { v: 0, lift: 2 }); h.on(b, () => { two(-23, -44, -30, 8); two(24, -46, -32, 8); });
    h.piece([[-33, -66], [-26, -56], [-18, -46], [-14, -14], [2, -6], [15, -14], [20, -47], [29, -57], [35, -67], [0, -64]], CREAM, { v: 0.1, lift: 1.6, tex: 'chalk' });
    h.piece(arm([[14, -55], [51, -59], [48.6, -38], [18, -14]], [14, 12, 18, 10]), S, { v: 0.32, lift: 2.2 }); h.piece(arm([[-14, -55], [-48, -58], [-47, -37], [-17, -12]], [14, 12, 18, 10]), S, { v: -0.12, lift: 2.2 });
    h.piece(sheet(arm([[-20, -14], [22, -15]], [10, 10]), fingers(2, -9, [[150, 23, 8.6, 6.8], [108, 19, 8.6, 6.8], [66, 20, 8.6, 6.8], [24, 25, 8.6, 6.8]], 'disc', { palm: 9 })), ORANGE, { v: 0.15, lift: 2 });
  }
  return bighead(h.at(0, Y0, 1, 0, { seed: 77 }), o, WIDER, BIG, 4.6);
}
// only her face, to fill a square: the loaf higher than it is in life, eyes half as large again, and under the chin a piece of cream throat
function face(h, o) {
  const tall = 1.3, H = h.at(0, Y0, 1, 0, { seed: 78, sy: tall }), t = o.open; h.piece([[-31, -66], [-27, -50], [-19, -40 + t * 10], [2, -36 + t * 10], [22, -41 + t * 10], [30, -52], [35, -67]], CREAM, { v: 0.1, lift: 1.8, tex: 'chalk' });
  return bighead(H, o, [[-36, -88], [38.4, -89.4]], 1.42, 4.8);
}

// 68 places for warts, found by castwarts.js out of twelve lists: only those that have paper and room when she sits AND when she hangs, for her legs are thin
const PLACES = [[20.3,-84.5,2.6,21,1], [-49,-41.1,4.2,12,2], [32.2,-25.7,2,23,2], [49.7,-37.6,3.8,19,2], [77.7,-43.9,1.8,22,0], [-49.7,-15.9,3.2,9,0], [-74.2,-46.7,2.9,9,0], [-67.9,-27.1,3.5,1,0], [65.1,-22.9,1.6,23,0], [-40.6,-58.6,2.6,32,0], [-28.7,-21.5,2,17,2], [35.7,-60,2,35,0], [47.6,-15.2,1.8,16,0], [65.8,-53,2,35,0], [-37.1,-45.3,1.7,35,0], [-41.3,-29.2,1.8,11,2], [-68.6,-36.9,1.9,11,0], [63.7,-29.2,1.7,16,0], [39.2,-29.2,1.6,22,2], [-60.2,-47.4,2.5,33,0], [-56.7,-25,2,10,0], [-58.1,-18,1.7,4,0], [8.4,-88,1.7,16,1], [-51.8,-55.1,1.9,16,2], [39.9,-50.2,1.9,35,0], [74.9,-50.2,2.5,14,0], [-33.6,-57.2,1.7,35,0], [44.1,-31.3,1.9,22,2], [54.6,-47.4,1.9,22,2], [11.9,-83.1,2.1,23,1], [55.3,-20.1,1.5,17,0], [-45.5,-33.4,1.7,11,2], [77,-34.8,2,16,0], [-33.6,-26.4,1.6,11,2], [62.3,-47.4,2,35,0], [27.3,-24.3,1.5,23,2], [23.8,-89.4,1.6,16,1], [38.5,-44.6,1.3,35,0], [-61.6,-30.6,2.1,11,0], [53.2,-52.3,1.6,23,2], [40.6,-56.5,1.9,35,0], [-52.5,-47.4,1.3,17,2], [13.3,-88.7,1.5,16,1], [-72.8,-32,1.6,10,0], [72.8,-41.1,1.8,16,0], [70,-25,1.3,23,0], [42.7,-36.2,1.3,22,2], [-38.5,-25,1.3,10,2], [57.4,-24.3,1.3,17,0], [54.6,-42.5,1.3,22,2], [-48.3,-50.2,1.9,16,2], [68.6,-37.6,1.7,17,0], [70.7,-32.7,1.3,17,0], [-60.2,-42.5,1.3,34,0], [47.6,-45.3,1.3,22,2], [32.2,-57.2,1.3,34,0], [-35,-40.4,1.3,34,0], [32.9,-39,1.3,34,0], [-49.7,-34.1,1.3,10,2], [61.6,-55.8,1.3,35,0], [-74.9,-39,1.3,4,0]];
CAST.kind('redeye', draw, {
  seed: 2464, big: 1, sac: 1, sings: { eyes: 'up' }, wide: 94, lid: 0.72, eyes: EYES, pupil: SLIT, lids: Object.keys(WAKE),
  mouth: { corners: [[-32.6, -66.4], [35, -66.9]], root: [-3, -36], tongue: 0.64 }, nose: [1, -76, 6], belly: [1, -32, 17, 20], hat: [-5, -94, 0, 0.8], pad: 98, water: -76, skin: S, lit: [LIME], marks: [BLUE], down, warts: PLACES, far, face, farwide: 50,
  rests: { asleep: h => root.KIT.THINGS.redeye2.draw(h.at(0, 0, 1, 0, { seed: 3111 }), {}), climbs: (h, o) => root.KIT.THINGS.redeye1.draw(h.at(0, 0, 1, 0, { seed: 2883, shut: o.lid[0] < 0 }), {}) }
});

/* what the pond needs besides: the four steps of the lid as patches over redeye.P.rest (she lands with her eyes shut and opens them after 0.6 s: shut, wake1 .. wake4, rest). And who sleeps needs no patches */
{ const own = CAST.SETS.redeye.P, set = (n, frames) => { const T = root.KIT.THINGS[n]; own[n] = Object.keys(frames); T.frames = Object.values(frames); T.coats = frames; T.arg = {}; };
  set('redeye.P.rest', { ...root.KIT.THINGS['redeye.P.rest'].coats, ...Object.fromEntries(Object.keys(WAKE).map(n => [n, { eyes: n }])) }); set('redeye.P.asleep', { rest: {} }); set('redeye.P.climbs', { rest: {}, shut: { eyes: 'shut' } }); // asleep is redeye2, climbs is redeye1 with its bulrush, one picture, (0, 0) is a point of the stem: only for a wide pond. Its shut eye is a whole picture too
  for (const [n, from] of [['redeye.P.asleep', 'redeye2'], ['redeye.P.climbs', 'redeye1']]) { const T = root.KIT.THINGS[n]; let box = null; delete T.patch; Object.defineProperty(T, 'box', { enumerable: true, get: () => box || (box = root.KIT.box(from)) }); } }

/* ================= her tongue =================
   For TONGUE.draw (kit/cut/tongue.js), every point seen from table.mouth.root, [-3, -36], which lies behind the lower lip. Hers is long and thin and keeps clear of both eyes. home: it is back in the mouth with what it has caught.
     redeye.catch   the whole frog with her tongue out: { arg: { tongue: { fly: 'caught' } } }        redeye.home   it is in the mouth again. { far: 1 }: both, cut for 50 px */
const PINK = CAST.KINDS.redeye.tongue = { path: [[0, 0], [1.6, -14], [4.8, -29], [6.6, -44], [5.4, -60], [0.6, -77], [-5, -94], [-7, -109], [-3, -123], [6.4, -133], [19.6, -139.6], [34.6, -142.6]], width: [50, 28.4, 19, 14.4, 11, 10.6, 10.8, 11.6, 13, 15.4, 20, 24.4], flyk: 0.45, rise: 9,
  home: { path: [[0, 0], [0.6, -11], [2.4, -17], [6, -21.6]], width: [52, 33, 28.6, 27], flyk: 0.32 } };
const LOWEST = Math.max(...FUNNEL.rim[1].map(p => p[1])) + Y0, KIT = root.KIT;
function pink(h, m, { home, ...o } = {}) { const [x0, y0] = CAST.KINDS.redeye.mouth.root, at = P => P.map(([x, y]) => [x0 + x, y0 + y]);
  if (!home) return root.TONGUE.draw(h, { rim: m.rim, path: at(PINK.path), width: PINK.width, rise: PINK.rise, fly: 'caught', flyk: PINK.flyk, ...o });
  h.on(h.path([...m.rim, ...m.roof.slice().reverse()].map(p => h.T(p))), () => root.TONGUE.draw(h.at(0, Math.max(...m.rim.map(p => p[1])) - LOWEST), { path: at(PINK.home.path), width: PINK.home.width, fly: 'caught', flyk: PINK.home.flyk, ...o })); } // the jaw takes tongue and fly up with it
const whole = (h, p, before) => { const H = h.at(0, 0, 1, 0, { seed: 2464 }); if (p.far) { const m = far(H, p); if (before) before(H, m); return m; }
  let first = 1; return draw(H, p, (n, k) => { if (first && before && (n === 'shade' || n === 'head')) { first = 0; before(H, draw(H, p, () => false)); } H.n = k === undefined ? 1000 * (CAST.PARTS.indexOf(n) + 1) : k; return true; }); };
KIT.thing('redeye.catch', { seed: 2464 }, (h, o) => { const { tongue, ...a } = o, p = CAST.pose({ open: 1, eyes: 'half', gaze: [0.4, -1], ...a, tongue: 0 }, CAST.KINDS.redeye), m = whole(h, p), H = h.at(0, 0, 1, 0, { seed: 2464 }); pink(H, m, tongue); if (p.far) biglip(H.at(0, Y0, 1, 0), m.rim.map(([x, y]) => [x, y - Y0])); else CAST.lip(H, m.rim, LIP, p.open, 1, LIPS); });
KIT.thing('redeye.home', { seed: 2464 }, (h, o) => { const { tongue, ...a } = o; whole(h, CAST.pose({ open: 1, ...a, tongue: 0 }, CAST.KINDS.redeye), (H, m) => pink(H, m, { home: 1, ...tongue })); });
})(typeof self !== 'undefined' ? self : globalThis);
