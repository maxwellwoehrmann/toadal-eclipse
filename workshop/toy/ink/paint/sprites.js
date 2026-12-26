/* WHAT IS PAINTED AHEAD. A group is one sheet: k [on the small sheets, on the large ones] pixels to a unit ; list(q) its sprites: name, box in units round the anchor, paint(g).  See bake.js */
(function (root) {
  'use strict';
  const I = root.Ink, S = root.SPRITES = {}, n2 = v => String(Math.round(v * 100));

  // ---------- him. The anchor is the ground between his hands
  const GAPES = [0, 0.35, 0.6, 1], LIDS = [0, 0.06, 0.12, 0.18, 0.24, 0.3, 0.4, 0.52, 0.66, 0.82], head = [-150, -250, 150, 0], eye = [-40, -36, 40, 36];
  // the faces he has with his mouth shut: [name, cheeks, how far the left eye is down, the right one]
  const SHUT = [['0', 0, 0, 0], ['c1', 0.5, 0, 0], ['c2', 1, 0, 0], ['g1', 0.55, 5, 5], ['g2', 0.25, 10, 10], ['g3', 0, 14, 14], ['s1', 0, 6, 6], ['l1', 0.2, 7, 0], ['l2', 0, 14, 1], ['r1', 0.2, 0, 7], ['r2', 0, 1, 14]];
  S.you = { k: [1.16, 2.6], light: [0.5, -0.866], list: () => [
    { name: 'body', box: [-262, -220, 262, 56], paint: g => Hero.body(g) },
    ...GAPES.map(t => ({ name: 'throat' + n2(t), box: head, paint: g => Hero.throat(g, { gape: t }) })),
    ...GAPES.filter(Boolean).map(t => ({ name: 'mouth' + n2(t), box: head, paint: g => Hero.mouth(g, { gape: t }) })),
    ...GAPES.filter(Boolean).map(t => ({ name: 'face' + n2(t), box: head, paint: g => Hero.face(g, { gape: t }) })),
    ...SHUT.map(([n, c, l, r]) => ({ name: 'shut' + n, box: head, paint: g => Hero.face(g, { gape: 0, cheeks: c, sink: [l, r] }) })),
    ...[0, 1].flatMap(i => [{ name: 'iris' + i, box: eye, paint: g => Hero.iris(g, i) }, { name: 'pupil' + i, box: eye, paint: g => Hero.pupil(g, i) }, { name: 'closed' + i, box: eye, paint: g => Hero.shut(g, i) }, ...LIDS.flatMap((l, n) => [{ name: 'ball' + i + n, box: eye, paint: g => Hero.ball(g, i, l) }, { name: 'lines' + i + n, box: eye, paint: g => Hero.lines(g, i, l) }])]),
    { name: 'wing', box: head, paint: g => { const w = Lt.wingd; Lt.wingd = Lt.mix(Lt.moon, w, 0.55); You.wing(g); Lt.wingd = w; } },
    { name: 'lump', box: head, paint: g => Hero.lump(g) }, ...[0.2, 0.5, 0.78, 1].map((k, i) => ({ name: 'puff' + (i + 1), box: [-150, -140, 150, 40], paint: g => Hero.puff(g, k) }))],
    more: () => ({ gapes: GAPES, lids: LIDS, shut: SHUT, eyes: Hero.eyes.map(e => [e.x, e.y, e.nose]), W: Hero.eyeW, H: Hero.eyeH,
      // up: how much lower his eyes sit ; top, bottom: the two lips in the middle ; hole: what is open between them, all the way round
      at: GAPES.map(t => { const q = Hero.shapes(t), r = v => +v.toFixed(1), id = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, C = I.curve(q.we, id, true, 7); return { up: +(9 * (1 - q.u)).toFixed(2), top: r(q.top), bottom: r(q.bottom), hole: t ? C.flatMap(([x, y]) => [r(x), r(y)]) : [] }; }) }) };

  /* ---------- the fly that has been caught. The anchor is the middle of the fly ; 1 unit is one of his. r: it hangs on a tongue that came from the left, l: from the right.
     behind: its wings ; front: the rest of it, and the end of the tongue that has gone round it and lies on its belly ; shock: it has just understood, home: it sees where this is going */
  const LOBE = [[25.6, 11.4], [19, 10.8], [12, 11], [4, 10.2], [-2.6, 8.4], [-7.6, 8.6], [-11, 11.8], [-11.6, 16.4], [-10.2, 20.6], [-10.4, 24.4], [-12.6, 29], [-12, 34], [-8, 37], [0, 36.6], [9, 34.6], [18, 33.4], [25.4, 31.6], [30.4, 26.4], [31.4, 19.6], [29.6, 14]];
  const own = (g, sd, f) => { g.save(); g.translate(sd * 2, 2); g.scale(sd * 1.34, 1.34); g.rotate(-0.36); f(g); g.restore(); };
  const lobe = q => { const un = I.here(q).map(v => -v), R = { seed: 63, rough: 0.3 }, low = LOBE.map(r => [r[0] + un[0] * 0.9, r[1] + un[1] * 1.9]), st = (p, w, x) => I.stroke(q, p, { w, ...x }); I.shape(q, low, { ...R, off: [un[0] * 1.5, un[1] * 2] }); I.shape(q, low, { ...R, col: Lt.pinkd }); I.shape(q, LOBE, { ...R, col: Lt.pink });
    I.inside(q, LOBE, () => { for (const [i, h] of [[[32, 16.4, 1], [24, 16.2, 0.9], [15, 16.4, 0.6], [5, 16, 0.02]], [[32, 21, 1], [25, 21.4, 0.8], [17, 22.2, 0.5], [10, 23.2, 0.02]], [[-13, 35, 0.4], [-6, 38.6, 1], [4, 37.4, 1], [15, 35, 0.8], [26, 32, 0.02]]].entries()) st(h, [1.5, 1.2, 3][i], { col: Lt.pinkd, seed: 69 + i, cap: [0.4, 0] }); }, R); I.edge(q, low, { w: 3.4, seed: 111, from: 0.1, inset: -0.5 }); };
  // gum: a flare in the colour of the tongue, and out of it a thread that ends at the foot that pulls. a where it leaves the tongue, u which way it starts, b the foot
  const gum = (q, a, u, b, h, w, col) => { const wet = Lt.mix(Lt.pink, Lt.moonl, 0.46), X = t => [a[0] + (b[0] - a[0]) * t + h * Math.sin(Math.PI * t), a[1] + (b[1] - a[1]) * t], v = [-u[1], u[0]], P = (f, z) => [a[0] + v[0] * f * w + u[0] * z, a[1] + v[1] * f * w + u[1] * z]; I.shape(q, [[...P(-1, -2), 1], P(-0.42, 0.8), P(-0.16, 3.4), [...X(0.4), 1], P(0.16, 3.4), P(0.42, 0.8), [...P(1, -2), 1]], { col, seed: 71, rough: 0.1, fine: 0.2 }); I.stroke(q, [[...X(0.2), 0.02], [...X(0.36), 0.8], [...X(0.6), 0.7], [...X(0.84), 0.9], [...X(1), 1.6]], { w: 1.9, col: wet, seed: 71 + h * 5, rough: 0.3, cap: [0, 0.8] }); };
  const box = [-75, -70, 75, 95], WING = () => Lt.mix(Lt.moon, Lt.wingd, 0.55);
  S.caught = { k: [1.16, 2.6], light: [0.5, -0.866], list: () => [1, -1].flatMap(sd => { const n = sd > 0 ? 'r' : 'l'; return [
    { name: 'behind' + n, box, paint: g => own(g, sd, q => { const w = Lt.wingd; Lt.wingd = WING(); Fly.caught(q, 'behind'); Lt.wingd = w; }) },
    ...[['shock', [0.2, 0.4]], ['home', [-1.6, 3.6]]].map(([m, look]) => ({ name: m + n, box, paint: g => own(g, sd, q => { { const W = [[31, 20], [30, 11], [25, 6.4], [17, 5], [9, 6], [10, 26], [24, 28]]; I.shape(q, W, { seed: 65, rough: 0.4, off: [0.5, -0.5] }); I.shape(q, W, { col: Lt.pinkd, seed: 65, rough: 0.4 }); } Fly.caught(q, 'front', { look }); lobe(q); gum(q, [23.4, 7.4], [Math.cos(-1.1), Math.sin(-1.1)], [33.2, -11], -1.6, 4.4, Lt.pink); gum(q, [22, 34.6], [Math.cos(1.3), Math.sin(1.3)], [25.4, 55], -2, 4.4, Lt.pink); }) }))]; }),
    // where the strap ends, and the two feet it still has to hold, seen from the middle of the fly
    more: () => { const c = Math.cos(-0.36), n = Math.sin(-0.36), G = (u, v) => [+(2 + (u * c - v * n) * 1.34).toFixed(1), +(2 + (u * n + v * c) * 1.34).toFixed(1)]; return { end: G(9, 18.6), feet: [G(-32, -14), G(-29.6, 53)] }; } };
})(typeof window === 'undefined' ? globalThis : window);
/* the rest of them */
(function (root) {
  'use strict';
  const I = root.Ink, S = root.SPRITES, K = root.Kin, Pond = root.Pond, MOON = [664, 176];
  // ---------- the flies. 1 unit is one of the drawing ; z how large this one is among the others. 1, 0, -1 the wings, s: it has seen it
  const KINDS = { a: 1.16, b: 1.04, g: 1, i: 1.08, o: 0.98, n: 1.02, m: 0.98, e: 0.94, j: 0.96, c: 1.08 }, fbox = [-46, -48, 46, 46];
  const fly = (n, beat, seen) => g => { Fly.beat = beat; Fly.seen = seen; Fly[n](g); Fly.beat = 0; Fly.seen = false; };
  S.flies = { k: [1.36, 2.95], light: [0.5, -0.866], list: q => Object.entries(KINDS).flatMap(([n, z]) => { const f = n === 'g' ? 'gf' : n, k = S.flies.k[q] * z; return [{ name: n + '1', k, box: fbox, paint: fly(f, 1) }, { name: n + '0', k, box: fbox, paint: fly(f, 0) }, { name: n + '-1', k, box: fbox, paint: fly(f, -1) }, { name: n + 's', k, box: fbox, paint: fly(f, 0, true) }, ...(n === 'g' ? [{ name: 'sit0', k, box: fbox, paint: fly('g', 0) }, { name: 'sit1', k, box: fbox, paint: fly('g2', 0) }, { name: 'sits', k, box: fbox, paint: fly('g', 0, true) }] : [])]; }), more: () => ({ z: KINDS }) };

  /* ---------- the hit: three pictures. First it is there, then it comes apart, then there is nothing left of it but where it was. 1 unit is one of his */
  const spikes = [[0, 1], [1, 0.8], [2, 1.02], [3, 0.74], [4, 0.94], [5, 0.84], [6, 1.04], [7, 0.76], [8, 0.92], [9, 0.8], [10, 0.98]], ang = i => i / 11 * 6.283 + 0.22 * (I.hash(i, 5) - 0.5) - 0.3;
  const star = (g, R, r) => { const P = []; for (const [i, l] of spikes) { const a = ang(i), b = i === 10 ? (ang(10) + ang(0) + 6.283) / 2 : (ang(i) + ang(i + 1)) / 2; P.push([Math.cos(a) * R * l, Math.sin(a) * R * l, 1], [Math.cos(b) * r, Math.sin(b) * r, 1]); } I.shape(g, P, { seed: 4, rough: 0.4, off: [-2.6, 4.6] }); I.shape(g, P, { col: Lt.moonl, seed: 4, rough: 0.4 }); I.edge(g, P, { w: 4.4, seed: 14, from: 0.3 }); };
  const rays = (g, r0, r1, w, odd) => { for (const pass of [0, 1]) for (const [i, l] of spikes) { const a = ang(i) + 0.05, q = l * (odd && i % 2 ? 0.86 : 1), c = Math.cos(a), s = Math.sin(a), P = [[c * r0 * q, s * r0 * q, 0.3], [c * (r0 * 0.6 + r1 * 0.4) * q, s * (r0 * 0.6 + r1 * 0.4) * q, 1], [c * r1 * q, s * r1 * q, 0.03]]; I.stroke(g, pass ? P : P.map(([x, y, p]) => [x - 1.8, y + 3, p + 0.12]), { w: pass ? w : w + 2.4, col: pass ? Lt.moonl : I.INK, seed: 20 + i, rough: 0.6, cap: [0.8, 0] }); } };
  S.star = { k: [1.16, 2.6], light: [0.5, -0.866], list: () => { const box = [-130, -130, 130, 130]; return [{ name: 's0', box, paint: g => star(g, 88, 47) }, { name: 's1', box, paint: g => rays(g, 58, 108, 15) }, { name: 's2', box, paint: g => rays(g, 86, 118, 8, true) }]; } };

  // ---------- the lettering. Every figure twice, so that two of them beside each other are not the same one ; adv: how far it is to the next one
  const G = Words.glyphs; G.y = [5, [[0.8, 4.4, 0.85], [1.0, 6.7, 1.05], [2.3, 8.2, 0.95], [4.0, 6.6, 0.7]], [[4.5, 4.2, 0.9], [4.3, 7.6, 1.05], [3.3, 11.2, 0.95], [1.0, 12.4, 0.5]]]; G['+'] = [6, [[0.6, 5.9, 0.8], [3.2, 5.6, 1], [5.9, 5.8, 0.75]], [[3.3, 3.2, 0.8], [3.1, 5.8, 1.05], [3.3, 8.4, 0.75]]];
  const adv = (ch, h, fat) => +((G[ch][0] + 0.55 + fat * 0.34) * h / 10).toFixed(1), word = (g, t, h, fat, seed) => Words.write(g, t, 0, 0, h, { fat, seed });
  const knob = (g, on) => { const c = { col: Lt.moon }; I.shape(g, Pond.round(0, 0, 20.5, 0.7, 1), { seed: 1, rough: 0.7 }); const X = on ? 0 : 0; I.shape(g, [[-10 + X, -4, 1], [-5 + X, -4.4, 1], [2 + X, -10.4, 1], [2 + X, 10.6, 1], [-5 + X, 4.6, 1], [-10 + X, 4.4, 1]], { ...c, rough: 0.3 }); if (on) { I.stroke(g, [[6, -5, 0.7], [8.6, 0, 1], [6, 5, 0.6]], { w: 2.2, ...c }); I.stroke(g, [[10.4, -8.4, 0.6], [14, 0, 1], [10.4, 8.4, 0.5]], { w: 2.2, ...c }); } else { I.stroke(g, [[6.4, -4, 0.8], [10, 0, 1], [13.6, 4.4, 0.7]], { w: 2.5, ...c }); I.stroke(g, [[13.4, -4.4, 0.8], [10, 0, 1], [6.4, 4.4, 0.7]], { w: 2.5, ...c, seed: 5 }); } };
  S.words = { k: [1.7, 2.7], list: () => { const box = [-12, -70, 130, 30]; return [...'0123456789'].flatMap(d => [{ name: 'a' + d, box, paint: g => word(g, d, 47, 2.2, 5 + +d * 3) }, { name: 'b' + d, box, paint: g => word(g, d, 47, 2.2, 131 + +d * 3) }]).concat([{ name: 'comma', box, paint: g => word(g, ',', 47, 2.2, 5) }, { name: 'fly', box, paint: g => word(g, 'fly', 30, 1.9, 9) }, { name: 'flies', box, paint: g => word(g, 'flies', 30, 1.9, 9) },
    { name: 'plus', box, paint: g => { g.save(); g.translate(-0.8, 1.6); Words.write(g, '+1', 0, 0, 27, { fat: 4, seed: 6, col: I.INK }); g.restore(); Words.write(g, '+1', 0, 0, 27, { fat: 2.1, seed: 6 }); } }, { name: 'loud', box: [-24, -24, 24, 24], paint: g => knob(g, true) }, { name: 'quiet', box: [-24, -24, 24, 24], paint: g => knob(g, false) }]); }, more: () => ({ adv: Object.fromEntries([...'0123456789,'].map(d => [d, adv(d, 47, 2.2)])), plus: Words.width('+1', 27, { fat: 2.1 }) }) };
})(typeof window === 'undefined' ? globalThis : window);
/* the others, and what they sit on. 1 unit is a pixel of the approved picture ; the anchor is where they sit */
(function (root) {
  'use strict';
  const I = root.Ink, S = root.SPRITES, K = root.Kin, Pond = root.Pond, [MX, MY] = Pond.moon;
  // name: [who, x, y in the approved picture (that is where their light comes from), size, veil, brush, looks]
  const C = K.common, Q = K.peeper, R = K.redeye, D = K.dart, B = K.bullfrog, WHO = {
    chair: [C.a, 231, 443.6, 0.58, 0.1, 0.8, { up: [0.55, -1], in: [1, -0.15] }], sofa: [C.b, 308, 450, 0.58, 0.1, 0.8, { up: [0.7, -0.9], in: [0.9, 0.1] }], tall: [C.c, 564, 447, 0.57, 0.1, 0.8, { up: [-0.6, -0.9], in: [-1, 0.1] }],
    dream: [C.e, 642, 449, 0.57, 0.1, 0.8, {}], nap: [C.d, 755, 451, 0.58, 0.1, 0.8, null], blue: [D.a, 75, 525, 0.54, 0.14, 0.88, { up: [0.9, -0.9] }], step: [D.b, 222, 506, 0.48, 0.14, 0.88, { up: [0.6, -1] }],
    grey: [Q.b, 80, 623, 0.53, 0.14, 0.88, { up: [0.9, -0.8], in: [1, 0] }], singer: [Q.a, 187, 619, 0.55, 0.14, 0.88, { up: [0.5, -0.9] }], sleep: [R.b, 594, 531, 0.56, 0.1, 0.92, null], red: [R.a, 724, 562, 0.74, 0.1, 0.92, { up: [-0.7, -0.9], in: [-1, 0] }],
    bull: [B.a, 744, 725, 0.645, 0.1, 0.92, { up: [-0.6, -0.9], in: [-1, 0.1] }], diver: [B.c, 700, 640, 0.6, 0.1, 0.92, { up: [-0.5, -1], in: [-1, 0] }], flat: [K.surinam.a, 88, 731, 0.69, 0.1, 0.92, null] };
  const box = [-115, -135, 115, 60], paint = (w, now, puff) => g => { const [f, x, y, s, veil, fine] = WHO[w]; I.toward(x, y, MX, MY); Lt.veil(veil); I.fine = fine; I.rim = Lt.mix(Lt.rim, Lt.dusk, veil); K.now = now || null; K.puff = puff ?? 0; g.scale(s, s); f(g); K.now = null; };
  const PUFFS = [0.3, 0.62, 0.86, 1];
  S.crowd = { k: [1.7, 2.7], list: () => Object.entries(WHO).flatMap(([n, w]) => [{ name: n, box, paint: paint(n) }, ...(w[6] ? [{ name: n + '.shut', box, base: n, paint: paint(n, { shut: true }) }, ...Object.entries(w[6]).map(([l, look]) => ({ name: n + '.' + l, box, base: n, paint: paint(n, { look }) }))] : []), ...(n === 'singer' ? PUFFS.map((p, i) => ({ name: 'singer.p' + (i + 1), box, base: n, paint: paint(n, null, p) })) : [])]) };

  // ---------- the leaves, each with the shade of whoever sits on it. The anchor is where they sit
  const depth = (veil, fine, x, y, f) => g => { I.toward(x, y, MX, MY); Lt.veil(veil); I.fine = fine; I.rim = Lt.mix(Lt.rim, Lt.dusk, veil); f(g); }, pad = (dx, dy, w, o) => g => Pond.pad(g, dx, dy, w, o);
  const cast = (dx, dy, w, o, s, p, b, x) => g => { const L = Pond.pad(g, dx, dy, w, o); Pond.cast(g, L, 0, 0, s, p, b, x); };
  S.pads = { k: [1.7, 2.7], list: () => { const box = [-130, -60, 130, 90]; return [
    { name: 'step', box, paint: depth(0.14, 0.88, 120, 520, cast(5, 6, 41, { seed: 4, cut: 150, veins: 4 }, 0.48, [[46, -3, 0.7], [20, -1, 1], [-24, 0, 1], [-62, 1, 0.9], [-104, 4, 0.5]], 21)) },
    { name: 'blue', box, paint: depth(0.14, 0.88, 120, 520, cast(1, 6, 50, { seed: 5, cut: 60, veins: 4 }, 0.54, [[80, -4, 0.6], [44, -2, 1], [0, 0, 1.05], [-42, 1, 1], [-74, 2, 0.9], [-112, 5, 0.5]], 21)) },
    { name: 'duo', box: [-130, -60, 130, 90], paint: depth(0.14, 0.88, 160, 610, g => { const c = Pond.pad(g, 0, 10, 100, { seed: 6, cut: 100, veins: 6 }); Pond.shade(g, -54, 5, 34); Pond.cast(g, c, 53, 0, 0.55, [[84, 0, 0.6], [50, 2, 1], [10, 3, 1.05], [-30, 4, 1], [-64, 5, 0.8], [-110, 8, 0.4]], 23, { seed: 9 }); }) },
    { name: 'singer', box, paint: depth(0.14, 0.88, 160, 610, cast(-4, 8, 60, { seed: 16, cut: 112, veins: 5 }, 0.55, [[84, 0, 0.6], [50, 2, 1], [10, 3, 1.05], [-30, 4, 1], [-64, 5, 0.8], [-100, 8, 0.4]], 21, { seed: 9 })) },
    { name: 'grey', box, paint: depth(0.14, 0.88, 160, 610, g => { Pond.pad(g, 2, 6, 54, { seed: 26, cut: 64, veins: 5 }); Pond.shade(g, 0, 1, 36); }) },
    { name: 'sleep', box, paint: depth(0.1, 0.92, 590, 530, g => { Pond.pad(g, 0, 4, 46, { seed: 7, cut: 128, veins: 4 }); Pond.shade(g, -2, 0, 34); }) },
    { name: 'red', box, paint: depth(0.1, 0.92, 720, 560, cast(4, 9, 68, { seed: 8, cut: 70, veins: 5 }, 0.74, [[86, -4, 0.6], [50, -3, 1], [6, -2, 1.05], [-40, 0, 1], [-70, 2, 0.8], [-104, 6, 0.4]], 22, { seed: 7 })) },
    { name: 'bull', box, paint: depth(0.1, 0.92, 737, 700, g => { Pond.pad(g, 0, 12, 80, { seed: 9, cut: 118, veins: 7 }); Pond.shade(g, -2, 5, 66); }) },
    { name: 'flat', box: [-150, -70, 150, 80], paint: depth(0.1, 0.92, 100, 730, g => Pond.rings(g, 0, 6, 98, { seed: 12, n: 2, a: 0.5, gap: 0.15, w: 3 })) },
    { name: 'diver', box: [-130, -50, 150, 70], paint: depth(0.1, 0.92, 700, 640, g => Pond.rings(g, 14, 2, 84, { seed: 22, n: 2, a: 0.2, gap: 0.2, w: 3 })) }]; } };
})(typeof window === 'undefined' ? globalThis : window);
/* the pond */
(function (root) {
  'use strict';
  const I = root.Ink, S = root.SPRITES, Pond = root.Pond, V = root.Wide, lit = (x, y, f) => g => { I.toward(x, y, 664, 176); f(g); }, off = (x, y, f) => g => { g.translate(-x, -y); f(g); };
  // rings: the anchor is the middle of the Moon. Below they go on behind the hills
  S.sky = { k: [1.286, 2.7], list: () => [{ name: 'rings', bare: true, box: [-590, -350, 420, 564], paint: g => V.rings(g) }, { name: 'moon', box: [-90, -90, 90, 90], paint: g => V.moon(g) }, { name: 'moon.shut', box: [-90, -90, 90, 90], base: 'moon', paint: g => V.blink(g) },
    ...[1.1, 1.4, 1.8].map((r, i) => ({ name: 'star' + i, box: [-6, -6, 6, 6], paint: g => I.dot(g, 0, 0, r, { col: Lt.star, seed: 3 + i }) }))] };
  // the anchor of everything on the bank is the foot of the bank, y = 443 ; of hills, hedge, bank the left end ; of the trees the edge of the window they stand at
  const X0 = -320, X1 = 1160, wide = [0, -110, X1 - X0, 30];
  S.land = { k: [1.6, 2.7], list: () => [{ name: 'hills', bare: true, box: wide, paint: off(X0, 443, V.hills) }, { name: 'hedge', bare: true, box: wide, paint: off(X0, 443, V.hedge) }, { name: 'bank', bare: true, box: [0, -40, X1 - X0, 13], paint: off(X0, 443, V.bank) },
    { name: 'treeL', bare: true, box: [-60, -330, 220, 16], paint: off(0, 443, V.treeL) }, { name: 'treeR', bare: true, box: [-90, -300, 60, 16], paint: off(840, 443, V.treeR) }, { name: 'popA', box: [-30, -150, 30, 20], paint: off(704, 443, V.popA) }, { name: 'popB', box: [-34, -190, 34, 20], paint: off(731, 443, V.popB) },
    { name: 'house', box: [-60, -90, 60, 20], paint: g => { I.toward(80, 430, 664, 176); Pond.house(g, 0, 0); } }, { name: 'cow', box: [-50, -60, 50, 10], paint: g => { I.toward(150, 430, 664, 176); Pond.cow(g, 0, 0, 0.86); } }] };
  // pools and leaf: the anchor is where he sits ; wood: the foot of the bank ; road: right under the Moon
  S.pool = { k: [1.2083, 2.7], list: () => [{ name: 'pools', bare: true, box: [-620, -215, 620, 215], paint: V.pools }, { name: 'leaf', box: [-260, -90, 260, 170], paint: V.leaf }, ...[0, 1, 2].map(r => ({ name: 'drop' + r, box: [-90, -40, 90, 40], paint: g => V.drop(g, r) }))] };
  S.water = { k: [1.6, 2.7], list: () => [{ name: 'woodL', bare: true, box: [-150, -3, 420, 90], paint: off(0, 443, V.woodL) }, { name: 'woodR', bare: true, box: [-420, -3, 150, 80], paint: off(840, 443, V.woodR) }, { name: 'woodM', bare: true, box: [1, -3, 699, 14], paint: off(0, 443, V.woodM) }, { name: 'road', box: [-90, 0, 90, 75], paint: off(664, 443, V.road) },
    { name: 'reedsL', bare: true, box: [-16, -270, 70, 14], paint: off(0, 800, V.reedsL) }, { name: 'reedsR', bare: true, box: [-70, -60, 24, 14], paint: off(840, 800, V.reedsR) }] };
})(typeof window === 'undefined' ? globalThis : window);
