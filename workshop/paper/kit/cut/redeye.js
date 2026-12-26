/* RED-EYED TREE FROGS. A loaf with a red half ball bolted to each upper corner, a narrow bag under it, four long legs with air between them, orange gloves with a coin on every finger,
   blue wherever the green ends.
     redeye0  hands laid one over the other, as if for a portrait
     redeye1  went up a bulrush for the view, and now he is looking at it: of every hand two fingers go round the front of the stem and two behind it. (0, 0) is a point on the stem, the stem runs
              straight up through it, x = 0, about 9 thick. o.stem() paints the stem, when it is its turn; or o.part 'back' and 'front' give the two halves of him
     redeye2  asleep all day: a green pebble. One hand was forgotten outside */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { ell } = K, { fingers, sheet, arm } = root.LIMBS, { put, limb, mouth, nose, chin } = root.KIN, F = root.FAMILY;
const P = { S: '#4f8240', L: '#8bb052', B: '#ddd2ab', U: '#3a6796', T: '#d37a3e', P: '#3a6796', W: '#eddfb5', J: '#b9b083' };
const COIN = { palm: 6.4 }, turn = list => list.map(([a, l, w, t, b]) => [180 - a, l, w, t, -(b || 0)]);
/* the eye: an upright ball seen half from the side. A cream rim, a blue-black crescent on the side of the nose, the slit towards the outside, a green brow over it. n: where the nose is */
const lidded = (e, rx, ry, v) => { e.piece(ell(0, 0, rx * 1.1, ry * 1.06, 0, 18), P.S, { v, lift: 1.4, edge: 0.6, tk: 0.3 }); e.slit([[-rx, ry * 0.14], [-rx * 0.3, ry * 0.42], [rx * 0.4, ry * 0.42], [rx, ry * 0.1]], 2.3); };
function eye(h, x, y, n, o = {}) { const e = h.at(x, y, o.k || 1, o.rot || 0), rx = 9.6, ry = 13.2; if (h.shut) return lidded(e, rx, ry, o.v === undefined ? 0.4 : o.v); e.piece(ell(0, 0, rx * 1.12, ry * 1.08, 0, 20), P.W, { v: 0, lift: 1.8, edge: 0, cut: 0, tk: 0 }); e.flat(ell(0, 0, rx, ry, 0, 20), '#1c3550', { cut: 0, tk: 0 });
  const q = e.flat(ell(-1.2 * n, 0.3, rx * 0.93, ry * 0.97, 0, 20), '#cb3a22', { v: 0.08, cut: 0, tk: 0.3 }); e.on(q, () => { e.flat([[-rx * 2, ry * 0.2], [-rx * 0.3, ry * 0.52], [rx * 2, ry * 0.44], [rx * 2, ry * 2], [-rx * 2, ry * 2]], '#8f2a1a', { cut: 0, tk: 0 }); e.flat([[rx * 0.1, -ry * 1.2], [rx * 0.5, -ry * 0.62], [rx * 0.78, -ry * 0.2], [rx * 1.4, -ry * 0.2], [rx * 1.4, -ry * 1.4]], '#dd6a2a', { cut: 0, tk: 0 }); });
  const s = h.gaze ? h.gaze[0] * 4.4 : (o.look === undefined ? -2.6 * n : o.look); e.slit([[s, -ry * 0.74], [s + 0.3, 0], [s, ry * 0.72]], o.w || 5, { w: t => Math.pow(Math.sin(Math.PI * t), 0.8) });
  e.piece([[-rx * 1.04, -ry * 0.56], [-rx * 0.84, -ry * 1.02], [0, -ry * 1.27], [rx * 0.9, -ry * 1.04], [rx * 1.22, -ry * 0.3], [rx * 0.96, -ry * 0.62], [rx * 0.1, -ry * 0.98], [-rx * 0.76, -ry * 0.8]].map(([a, b]) => [a * n, b]), P.S, { v: o.v === undefined ? 0.4 : o.v, lift: 0.7, edge: 0.4, tk: 0.2 }); }
/* the face from the front, 80 across, (0, 0) the middle of the mouth: a thin cream lip under one line, and the loaf on it */
function face(h, x, y, rot, o = {}) { const q = h.at(x, y, 1, rot); 
  chin(q, [[-35, -1.6], [-18, -0.6], [0, 0], [19, -0.8], [37, -2]], 6, P.J, P.W, { lipw: 2.2, low: 0.52, flat: 1 });
  const hd = put(q, [[-32.6, -1.9, 1], [-35, 1], [-39, -0.8], [-41.4, -11], [-40.6, -24], [-34, -31.4], [-18, -30], [0, -28.4], [18, -30], [35, -33], [43, -25], [44.6, -11.6], [42, -1.4], [37.8, 0.5], [35, -2.4, 1], [19, -0.9], [0, -0.1], [-18, -0.7]], P.S, 0.18, 2.6);
  q.on(hd, () => { q.flat([[-60, 10], [-60, -40], [-33, -34], [-35, -18], [-27, -8], [-12, -2], [-10, 10]], P.S, { v: -0.32 }); q.flat([[12, -44], [28, -31], [35, -18], [34, -4], [28, 8], [60, 8], [60, -44]], P.L, { v: 0 }); });
  eye(q, -35.6, -22, 1, { rot: -4, v: 0.15, w: o.w, look: o.look }); eye(q, 38, -23.4, -1, { rot: 4, v: 0.5, w: o.w, look: o.look === undefined ? undefined : o.look + 0.6 }); nose(q, [-7.4, -12, 1], [9, -12.4, -1], 0.84);
  mouth(q, [[-36.6, -0.5], [-32.6, -2.4], [-18, -0.8], [0, 0], [19, -0.9], [35, -2.9], [39.4, -1]], 2.2); }
const bars = (h, list) => { for (const [x, y, w, z] of list) h.flat([[x - w, y - 1.6], [x + w, y - 2 * z - 1.4], [x + w, y - 2 * z + 1.4], [x - w, y + 1.8]], '#f0dfa6', { cut: 0 }); };

F.redeye0 = (h, o = {}) => {
  // the folded legs, behind everything. Thigh, foot, shin; the left knee stands a little lower than the right one
  for (const [thigh, ankle, toes, shin, v] of [
    [[[-8, -20], [-38, -41], [-71, -49]], [[-42, -13], [-60, -7]], fingers(-62, -6, [[206, 18, 6, 4.8, 8], [181, 27, 6, 4.8, 0], [160, 26, 6, 4.8, -4], [136, 21, 6, 4.8, -6], [104, 13, 6, 4.6]], 'disc', { palm: 6, web: 0.5 }), [[-74, -46.6], [-66, -28], [-45, -13]], -0.36],
    [[[8, -21], [41, -45], [74, -54]], [[45, -15], [64, -10]], fingers(66, -9, [[-38, 16, 6, 4.8, -6], [-13, 25, 6, 4.8, 2], [10, 28, 6, 4.8, 5], [36, 22, 6, 4.8, 4], [66, 15, 6, 4.6]], 'disc', { palm: 6, web: 0.46 }), [[77, -51.6], [71, -31], [48, -15]], 0.12]]) {
    limb(h, thigh, [21, 22, 12], null, P.U, v, { lift: 1.8, shade: 0.25 }); put(h, sheet(arm(ankle, [7.6, 8.6]), toes), P.T, v + 0.05, 1.4); limb(h, shin, [11, 17, 7.6], null, P.S, v + 0.08, { lift: 1.8, shade: 0.25 }); }
  const b = put(h, [[-20, -60], [-26, -42], [-24, -20], [-12, -9], [2, -7], [15, -10], [25, -22], [26, -44], [20, -60]], P.B, 0, 2, { tex: 'chalk' }); h.on(b, () => { h.flat([[-40, -70], [-17, -60], [-15, -34], [-11, 0], [-40, 0]], P.P, { v: -0.1 }); h.flat([[40, -70], [19, -60], [17, -34], [12, 0], [40, 0]], P.P, { v: 0.2 }); bars(h, [[-22, -47, 6.4, -1], [-22, -37, 6.4, -1], [-20, -27, 6.4, -1], [22, -49, 6.4, 1], [22, -39, 6.4, 1], [21, -29, 6.4, 1]]); });
  limb(h, [[-12, -55], [-31, -61], [-49, -57]], [16, 15, 10], null, P.U, -0.15, { shade: 0.2 }); limb(h, [[12, -55], [34, -62], [52, -58]], [16, 15, 10], null, P.U, 0.2, { shade: 0.2 });
  // throat and chest: a funnel of cream paper
  { const q = put(h, [[-33, -66], [-28, -57], [-19, -47], [-16, -32], [-12, -14], [2, -8], [14, -14], [17, -33], [20, -48], [29, -58], [35, -67], [0, -64]], P.B, 0.1, 1.6, { tex: 'chalk' }); h.on(q, () => h.flat([[-50, -74], [-24, -60], [-10, -48], [-4, -34], [4, -24], [24, -22], [24, 0], [-50, 0]], P.B, { v: -0.35, tex: 'chalk' })); }
  // forearms: green outside, a blue seam along the inside
  { const a = limb(h, [[53, -58], [48.6, -39], [20, -17]], [10.6, 16, 7.4], null, P.S, 0.35, { lift: 2.2, shade: 0 }); h.on(a, () => h.flat(arm([[46, -58], [40, -41], [16, -22]], [5, 7, 4]), P.U, { v: 0.2 })); }
  { const a = limb(h, [[-50, -57], [-47, -38], [-19, -15]], [10.6, 16, 7.4], null, P.S, 0, { lift: 2.2, shade: 0 }); h.on(a, () => { h.flat(arm([[-43, -58], [-39, -40], [-15, -20]], [5, 7, 4]), P.U, { v: 0 }); h.flat(arm([[-57, -56], [-55, -34], [-26, -9]], [7, 8, 5]), P.S, { v: -0.4 }); }); }
  // one hand over the other
  put(h, sheet(arm([[23, -19], [14, -12]], [7.4, 8.6]), fingers(12, -11, [[108, 17, 6, 4.8, -6], [140, 23, 6, 4.8, -4], [172, 25, 6, 4.8, 0], [204, 19, 6, 4.8, 6]], 'disc', COIN)), P.T, 0.3, 1.8); put(h, sheet(arm([[-22, -17], [-12, -9]], [7.4, 8.6]), fingers(-10, -8, [[76, 15, 6, 4.8, 6], [42, 22, 6, 4.8, 4], [12, 26, 6, 4.8, 0], [-20, 21, 6, 4.8, -6]], 'disc', COIN)), P.T, 0.06, 2.4);
  face(h, 0, -64, 0); };

/* the climber's own head. He went up for the view, and now he is looking at it: the head is turned to the left, away from the reed, so that neither eye is behind the stem. The near eye stands on the
   corner beside the reed, its lid half down; the far one looks over the edge of the forehead on the other side; between them the snout, blunt, a little lowered. (0, 0) is the middle of his mouth */
function cheek(h, x, y, rot) { const q = h.at(x, y, 1, rot);
  chin(q, [[-34, -1.4], [-20, -0.5], [-4, -0.1], [12, -0.7], [26, -2.2]], 7, P.J, P.W, { lipw: 2.2, low: 0.46, flat: 1 });
  eyeball(q, -29.4, -23, 8, 12.4, -7, 3); // the far one first: the forehead cuts off its inner edge
  const hd = put(q, [[-32.4, -1.7, 1], [-35.4, 1], [-39.4, -0.6], [-41, -7], [-38.6, -11.6], [-32, -14.4], [-26, -19.4], [-23.8, -26], [-24.4, -32], [-20, -35], [-10, -32], [2, -30.6], [12, -34], [24, -35.4], [32.6, -30], [36.4, -19], [36, -8], [32.8, -0.2], [29, 0.9], [25.4, -2.4, 1], [12, -0.8], [-4, -0.2], [-20, -0.6]], P.S, 0.12, 2.6);
  q.on(hd, () => { q.flat([[-60, 14], [-60, -24], [-36, -12], [-31, -5.4], [-17, -2], [-10, 14]], P.S, { v: -0.32 }); q.flat([[8, -46], [20, -34], [28, -24], [30, -10], [25, 0], [28, 12], [60, 12], [60, -46]], P.L, { v: 0 }); });
  q.piece([[-21, -31], [-24, -36], [-30, -37.6], [-36, -34.4], [-38.6, -28.6], [-34.6, -31.6], [-29, -33], [-24, -31]], P.S, { v: 0.2, lift: 0.8, edge: 0.5, tk: 0.2 }); // a thin brow holds it in the head
  eyeball(q, 21.4, -23, 10.4, 13.6, 5, 3.4); // the near one
  if (h.shut) return lidded(q.at(21.4, -23, 1, 5), 10.4, 13.6, 0.4), nose(q, [-30, -9.4, 1], [-18.6, -9.8, -1], 0.84), mouth(q, [[-37, -0.3], [-32.4, -2.1], [-20, -0.9], [-4, -0.3], [12, -0.8], [25.4, -2.8], [29.6, -0.9]], 2.2); q.piece([[33.8, -20.6], [33.4, -29.6], [27.4, -37.6], [18.4, -39.2], [11.4, -34.2], [8.8, -26], [14.4, -24], [23.4, -22]], P.S, { v: 0.45, lift: 1.4, edge: 0.6, tk: 0.3 }); q.slit([[34.8, -20], [24.4, -21.6], [15.4, -23.6], [8, -26.6]], 2.3); // and its lid
  nose(q, [-30, -9.4, 1], [-18.6, -9.8, -1], 0.84); mouth(q, [[-37, -0.3], [-32.4, -2.1], [-20, -0.9], [-4, -0.3], [12, -0.8], [25.4, -2.8], [29.6, -0.9]], 2.2); }
// a red ball with a cream rim and the slit in it. look: how far the slit stands towards the nose
const eyeball = (h, x, y, rx, ry, rot, look) => { if (h.gaze) look = -h.gaze[0] * 3.6; const e = h.at(x, y, 1, rot); e.piece(ell(0, 0, rx * 1.12, ry * 1.08, 0, 20), P.W, { v: 0, lift: 1.8, edge: 0, cut: 0, tk: 0 }); e.flat(ell(0, 0, rx, ry, 0, 20), '#1c3550', { cut: 0, tk: 0 }); const q = e.flat(ell(-0.8, 0.3, rx * 0.93, ry * 0.97, 0, 20), '#cb3a22', { v: 0.08, cut: 0, tk: 0.3 });
  e.on(q, () => { e.flat([[-rx * 2, ry * 0.2], [-rx * 0.3, ry * 0.52], [rx * 2, ry * 0.44], [rx * 2, ry * 2], [-rx * 2, ry * 2]], '#8f2a1a', { cut: 0, tk: 0 }); }); e.slit([[-look, -ry * 0.74], [-look + 0.3, 0], [-look, ry * 0.72]], 5, { w: t => Math.pow(Math.sin(Math.PI * t), 0.8) }); };

F.redeye1 = (h, o = {}) => { const W = { palm: 0 };
  const back = () => { // everything of him that the stem runs in front of: the far arm and the far thigh come round it, and of every hand two fingers
    limb(h, [[-10, -58], [12, -72], [33, -91]], [15, 14, 10], null, P.U, 0.05, { shade: 0.2 }); limb(h, [[-16, -8], [12, -10], [35, 2]], [20, 20, 12], null, P.U, 0, { shade: 0.25 });
    put(h, sheet(fingers(6, -132, [[221, 21, 6, 4.8, 6], [148, 19, 6, 4.8, -4]], 'disc', W)), P.T, -0.12, 1); put(h, sheet(fingers(-8, -34, [[-43, 23, 6, 4.8, 8], [40, 21, 6, 4.8, -6]], 'disc', W)), P.T, -0.12, 1); put(h, sheet(fingers(8, 39, [[139, 23, 6, 4.8, 6], [219, 19, 6, 4.8, -4]], 'disc', W)), P.T, -0.12, 1);
    // the leg that has nothing to do: a thick thigh, a shin, and a long foot that swings
    limb(h, [[-26, -10], [-47, 6], [-58, 27]], [21, 20, 12], null, P.U, -0.25, { shade: 0.25 }); limb(h, [[-59, 24], [-55, 42], [-47, 62]], [11, 15, 7.4], null, P.S, -0.08, { shade: 0.35 });
    put(h, sheet(arm([[-47.6, 58], [-43, 76]], [7.2, 8.4]), fingers(-42, 77, [[134, 16, 6, 4.8, 6], [107, 23, 6, 4.8, 2], [80, 24, 6, 4.8, 0], [54, 18, 6, 4.8, -6]], 'disc', { palm: 5.6, web: 0.44 })), P.T, -0.05, 1.6);
    // a narrow bag of a body, belly to the stem. Its side: cream bars on teal
    const b = put(h, [[-50, -60], [-54, -42], [-49, -20], [-38, -2], [-22, 7], [-8, 4], [-3, -12], [-1, -38], [-4, -60], [-28, -68]], P.S, -0.1, 2.4); h.on(b, () => { h.flat([[-74, 10], [-74, -80], [-54, -70], [-52, -40], [-40, -10], [-28, 10]], P.S, { v: -0.45 }); h.flat([[-44, -80], [-46, -48], [-41, -22], [-28, 0], [-20, 14], [10, 14], [10, -80]], P.P, { v: 0 }); bars(h, [[-37, -48, 9, 1.6], [-35, -37, 9, 1.6], [-32, -26, 9, 1.8], [-26, -14, 9, 2]]); h.flat([[-27, -80], [-28, -50], [-23, -24], [-11, -4], [-6, 14], [12, 14], [12, -80]], P.B, { v: 0.08, tex: 'chalk' }); h.flat([[-27, -80], [-28, -50], [-23, -24], [-11, -4], [-6, 14], [0, 10], [-9, -14], [-14, -40], [-13, -80]], P.B, { v: -0.35, tex: 'chalk' }); });
    limb(h.at(0, 0, 1, 0, { seed: 63 }), [[-42, -62], [-57, -49], [-61, -33]], [15, 15, 10.6], null, P.U, -0.2, { shade: 0.2 }); // the near upper arm: out of the shoulder, from under the jaw
    put(h, [[-74, -72], [-66, -61], [-48, -54], [-27, -55.4], [-13, -65], [-44, -80]], P.B, 0.1, 1.6, { tex: 'chalk' });
    cheek(h, -42, -72, -1); };
  const front = () => {
    // the arm that reaches up, on the other side of the stem. The hand takes it from the right, the thumb side in front
    limb(h, [[34, -92], [27, -111], [9, -129]], [10.6, 14, 7.2], null, P.S, 0.35, { shade: 0.3 });
    put(h, sheet(arm([[12, -126], [6, -132]], [7.4, 9]), fingers(6, -132, [[197, 19, 6.2, 4.8, 6], [172, 18, 6.2, 4.8, -4]], 'disc', { palm: 6.2 })), P.T, 0.3, 1.8);
    // the foot that holds on
    limb(h, [[36, 0], [31, 18], [12, 35]], [11, 15.6, 7.4], null, P.S, 0.3, { shade: 0.3 });
    put(h, sheet(arm([[14, 33], [8, 39]], [7.4, 9]), fingers(8, 39, [[193, 22, 6.2, 4.8, 6], [166, 23, 6.2, 4.8, -4]], 'disc', { palm: 6.2 })), P.T, 0.25, 1.8);
    // the forearm across the chest, and its hand round the stem from the left
    h.n += 4; { const a = limb(h, [[-62, -34], [-41, -24], [-11, -33]], [11, 15, 7.4], null, P.S, 0.1, { lift: 2.4, shade: 0 }); h.on(a, () => { h.flat(arm([[-60, -44], [-40, -33], [-8, -39]], [6, 7, 4]), P.U, { v: 0 }); h.flat(arm([[-64, -27], [-42, -16], [-8, -27]], [6, 7, 4]), P.S, { v: -0.35 }); }); }
    put(h, sheet(arm([[-16, -32], [-8, -34]], [7.4, 9]), fingers(-8, -34, [[-15, 21, 6.2, 4.8, 6], [12, 22, 6.2, 4.8, -4]], 'disc', { palm: 6.2 })), P.T, 0.2, 2.4); };
  if (o.part !== 'front') back(); if (o.stem) o.stem(); if (o.part !== 'back') front(); };

F.redeye2 = (h, o = {}) => {
  const b = put(h, [[-62, 2], [-72, -8], [-67, -26], [-47, -41], [-18, -49], [14, -50], [42, -44], [58, -30], [62, -12], [52, 2], [0, 4]], P.S, -0.1, 2.4); h.on(b, () => { h.flat([[-20, -62], [10, -45], [38, -36], [52, -18], [50, 10], [80, 10], [80, -62]], P.L, { v: -0.05 }); h.flat([[-90, 10], [-90, -30], [-60, -24], [-42, -8], [-10, 0], [10, 10]], P.S, { v: -0.45 }); });
  // one arm has slid out from under him, to the left, and lies there with its fingers open
  put(h, sheet(arm([[-24, 1], [-34, 3]], [8, 8.6]), fingers(-34, 3, [[206, 15, 6, 4.8, 4], [178, 19, 6, 4.8, 0], [150, 18, 6, 4.8, -4], [118, 11, 6, 4.8]], 'disc', { palm: 5.6 })), P.T, 0.1, 1.6); put(h, arm([[-4, -6], [-14, -3], [-28, 0]], [15, 14, 8]), P.U, -0.05, 1.8);
  const t = put(h, [[-56, 3], [-64, -6], [-55, -21], [-32, -27], [-13, -19], [-13, -4], [-28, 3]], P.S, 0.05, 2); h.on(t, () => h.flat([[-80, 10], [-80, -30], [-55, -18], [-44, -4], [-20, 10]], P.S, { v: -0.35 })); h.flat([[-23, 3], [-13, -4], [-11, -14], [-5, -8], [-9, 3]], P.U, { v: 0 });
  chin(h, [[-11, -4], [4, -3], [24, -2], [44, -3], [57.4, -4.2]], 6.4, P.J, P.W, { lipw: 2, low: 0.46, flat: 1, full: 0.55 });
  const hd = put(h, [[-8, -4.3, 1], [-10.4, -1.6], [-14.4, -3.4], [-16.2, -14.6], [-10, -28], [4, -35], [20, -33.4], [34, -37], [49, -36], [60, -25], [63.6, -13], [61.6, -3.6], [57.4, -1.9], [54.8, -4.7, 1], [44, -3.2], [24, -2.2], [4, -3.2]], P.S, 0.25, 2.6); h.on(hd, () => { h.flat([[-30, 10], [-30, -40], [-6, -32], [-3, -18], [10, -7], [26, 4]], P.S, { v: -0.3 }); h.flat([[46, -44], [55, -26], [54, -8], [80, -8], [80, -44]], P.L, { v: 0.1 }); });
  // lids like two buttons, shut from below
  for (const [x, y, v, r] of [[1, -22, 0.35, -12], [47, -24.6, 0.6, 12]]) { h.piece(ell(x, y, 9.6, 7.4, r, 14), P.S, { v, lift: 1.4, edge: 0.6 }); if (h.peek && x < 20) { h.at(x, y, 1).hole([[-8, 0.4, 1], [8, 0, 1], [5, 5], [-4, 5.4]], q => { q.flat(ell(0, 0, 11, 9), '#cb3a22', { cut: 0, tk: 0 }); q.slit([[1.4, -6], [1.6, 1], [1.4, 7]], 4.4); }, { deep: 1, cut: 0 }); h.slit([[x - 9.4, y + 0.6], [x, y - 0.4], [x + 9.4, y + 0.2]], 2.2); } else h.slit([[x - 9.4, y + 0.8], [x - 3, y + 4.4], [x + 4, y + 4.2], [x + 9.4, y + 0.4]], 2.1); } nose(h, [18, -16, 1], [31, -16.6, -1], 0.8);
  mouth(h, [[-12, -2.8], [-8, -4.9], [4, -3.2], [24, -2.2], [44, -3.3], [54.8, -5.2], [59, -3.1]], 2.1); };
})(typeof self !== 'undefined' ? self : globalThis);
