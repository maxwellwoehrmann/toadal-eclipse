/* HIM, IN PIECES. The same drawing as in you.js, statement for statement, only that every piece can be painted alone: a tongue and a fly have to get between them.
   From back to front: body (with the arms), throat (cut out where the arms lie on it), mouth (what one sees through the open lips), face (both lips and the upper half, with a hole where the mouth is open), eyes. */
(function (root) {
  'use strict';
  const I = root.Ink, P = root.Parts, You = root.You, Hero = root.Hero = {};
  const S = (g, p, w, x) => I.stroke(g, p, { w, ...x });
  const broom = (g, p, w, side, sd, x) => S(g, p, w, { seed: sd, lean: side, bite: 0.62, dry: [0.62, 0.72, 1], rough: 0.7, ...x });
  Hero.light = [0.5, -0.866];

  /* the outlines at this opening.  sink [left, right]: how far each eye has gone down into the head ; cheeks 0..1: a full mouth */
  Hero.shapes = (t, o = {}) => { const a = You.shapes(t, 0), b = You.shapes(t, 10), [sl, sr] = o.sink || [0, 0], k = o.cheeks || 0;
    // the first moment and the last one before it is shut: the jaw hangs a little lower in the middle than the straight way would have it, so it is a mouth and not a pair of lips
    const out = { 0: 0.5, 1: 1, 2: 0.9, 3: 0.35, 18: 0.35, 19: 0.9, 20: 1, 21: 0.5 };
    a.sk = a.sk.map((q, i) => { const s = i <= 10 ? sl : sr, d = (b.sk[i][1] - q[1]) / 10, c = (out[i] || 0) * k; return [q[0] + (i <= 10 ? -1 : 1) * 9 * c, q[1] + d * s + 3 * c]; });
    a.bottom = a.we[6][1]; a.top = a.sk[26][1]; return a; };

  // ---------- everything that never moves
  Hero.body = g => { You.body(g); I.shape(g, [[-104, -128], [-120, -92], [-122, -46], [-60, -18], [0, -10], [64, -18], [126, -46], [130, -84], [114, -128]], { col: You.throat(), seed: 72 }); You.arms(g); };

  /* ---------- the throat, and the shade the face throws on the shoulder.  o.gape ; o.gulp 0..1 where the lump is on its way down ; o.puff 0..1 */
  Hero.throat = (g, o = {}) => { const t = o.gape ?? 0, cut = () => { const cv = I.make(g.canvas.width, g.canvas.height), c = cv.getContext('2d'); c.setTransform(g.getTransform()); You.arms(c); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(cv, 0, 0); g.restore(); };
    You.breast(g, { gape: t, gulp: o.gulp ? 1 : 0, lump: o.lump }); cut(); You.cheekshade(g, { gape: t }); };

  /* what is going down. Alone, so that it can be moved. It is a hill UNDER the skin: it has no outline, or it would be an egg, and no corners, or it would be a second mouth. It catches a little
     light on the side of the Moon, and on the other side it goes over into the shade of the throat */
  Hero.lump = g => { const th = You.throat(), skin = Lt.mix(Lt.you, th, 0.1), B = [[-33, -72], [-27, -84], [-10, -91.6], [12, -92.6], [32, -86.4], [41, -74], [36, -61.4], [19, -54], [-4, -52.6], [-24, -58.6]];
    I.shape(g, B, { col: Lt.mix(th, skin, 0.2), seed: 83, rough: 1.4, off: [-3.4, 3] }); I.shape(g, B, { col: skin, seed: 83, rough: 1.4 }); I.inside(g, B, () => broom(g, [[-20, -94, 0.02], [-31, -82, 0.7], [-31, -66, 1], [-16, -54, 1], [8, -49, 0.9], [30, -54, 0.02]], 17, -1, 84, { col: Lt.mix(th, skin, 0.3), dry: [0.5, 0.7, 1], bite: 0.7 }), { seed: 83, rough: 1.4 });
    S(g, [[4, -89.4, 0.02], [18, -89, 0.9], [30, -83, 1], [36.6, -74, 0.02]], 5.6, { col: Lt.youh, seed: 85, rough: 0.7, cap: [0, 0] }); };

  /* the throat full of air, as toads do when they have something to say. It hangs from the whole length of the mouth, in front of his arms, and it is the same skin, only stretched, so more light gets into it.  k 0..1 */
  Hero.puff = (g, k) => { const th = You.throat(), t = 0.25 + 0.75 * k, Y = y => -112 + (y + 112) * t, X = x => x * (0.94 + 0.06 * t), M = l => l.map(q => [X(q[0]), Y(q[1]), ...q.slice(2)]), B = M([[-101, -114], [-118, -92], [-124, -62], [-113, -32], [-86, -8], [-46, 6], [2, 10], [50, 6], [90, -8], [117, -32], [127, -62], [121, -92], [105, -114], [60, -118], [0, -118], [-60, -118]]), skin = Lt.mix(Lt.you, Lt.cream, 0.1 + 0.16 * k), lit = Lt.mix(skin, Lt.cream, 0.34);
    I.shape(g, B, { seed: 72, rough: 0.8, off: [-2, 4] }); I.shape(g, B, { col: skin, seed: 72, rough: 0.8 });
    I.inside(g, B, () => { broom(g, M([[-104, -118, 0.6], [-122, -80, 1], [-112, -38, 1.1], [-74, -6, 1.1], [-22, 10, 1], [36, 9, 0.8], [84, -6, 0.4]]), 34 * (0.6 + 0.4 * k), -1, 76, { col: Lt.mix(th, skin, 0.12), dry: [0.5, 0.62, 1], bite: 0.6 }); S(g, M([[-96, -108, 0.3], [-40, -101, 1], [10, -100, 1], [62, -102, 1], [108, -110, 0.3]]), 10, { col: Lt.mix(th, skin, 0.25), seed: 77 }); S(g, M([[62, -84, 0.02], [92, -70, 0.9], [103, -48, 1], [94, -26, 0.02]]), 9 * (0.5 + 0.5 * k), { col: lit, seed: 78, cap: [0, 0] });
      for (const [x, y, r] of [[30, -62, 2.4], [52, -76, 1.8], [8, -72, 1.9], [66, -44, 2.4], [-12, -46, 1.8], [38, -30, 2], [80, -60, 1.6], [12, -26, 1.7]]) I.dot(g, X(x), Y(y), r, { col: Lt.mix(th, skin, 0.4), seed: 5, flat: 0.9 }); }, { seed: 72, rough: 0.8 }); I.edge(g, B, { w: 6.4, seed: 79, skip: [[2, -118, 112]] }); };

  // in the mouth everything is measured from the lower lip: half open the floor has come up. y as it is when he is wide open -> y at this opening
  Hero.lift = q => { const k = Math.min(1, (q.bottom - q.top) / 107); return y => q.bottom + (y + 48) * k; };
  Hero.mouth = (g, o = {}) => { const t = o.gape ?? 1, q = Hero.shapes(t, o), { we, j } = q, up = Hero.lift(q), soft = Lt.mix(Lt.pinkd, Lt.wine, 0.55), L = p => p.map(r => [r[0], up(r[1]), ...r.slice(2)]), big = we.map(([x, y], i) => { const cx = 2, cy = (q.bottom + q.top) / 2, l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * 2, y + (y - cy) / l * 2]; });
    I.shape(g, big, { col: Lt.wine, seed: 53, rough: 0.6 });
    I.inside(g, big, () => { const D = r => r.map(p => [p[0], -140 + (p[1] + 140) * (0.25 + 0.75 * j), p[2]]);
      I.shape(g, D([[-72, -172], [-68, -132], [-52, -114], [-22, -105], [6, -104], [36, -108], [60, -121], [76, -136], [82, -172]]), { col: Lt.wined, seed: 54, rough: 1 }); if (j > 0.3) broom(g, D([[-80, -148, 0.6], [-64, -126, 1], [-44, -113, 1], [-18, -106, 1], [8, -105, 1], [38, -110, 1], [62, -124, 1], [86, -148, 0.6]]), 24 * j, 1, 58, { col: Lt.wined, dry: [0.55, 0.62, 1], bite: 0.5, streak: 1.2 });
      // the bed of the tongue: as broad as the jaw, in the dark
      I.shape(g, L([[-110, -80], [-84, -90], [-64, -90], [-46, -92], [-30, -100], [-10, -112], [18, -112], [38, -100], [54, -92], [74, -91], [94, -94], [120, -84], [120, 0], [-110, 0]]), { col: soft, seed: 57, rough: 1.4 }); S(g, L([[-88, -84, 0.03], [-66, -84, 0.8], [-46, -86, 1], [-30, -94, 0.7], [-22, -106, 0.03]]), 5, { col: Lt.wine, seed: 58 }); S(g, L([[96, -88, 0.03], [76, -85, 0.7], [56, -86, 0.9], [44, -92, 0.03]]), 4, { col: Lt.wine, seed: 59 }); }, { seed: 53, rough: 0.6 }); };

  /* ---------- the face without its eyes: the lower lip as a ring, then the upper half. What one sees through is left out.  Its own sheet of paper, because of the hole */
  Hero.face = (g, o = {}) => { const t = o.gape ?? 0, F = o.face || {}, q = Hero.shapes(t, o), { u, j, sk, jw, we } = q, m = Lt.you, open = j < 0.075 ? 0 : 0.24 + 0.76 * I.step(0.075, 0.26, j), [hx, hy] = I.here(g);
    if (t > 0.02) { if (open > 0) I.shape(g, jw, { seed: 52, rough: 0.7, off: [-hx * 1.5 * open, -hy * 1.5 * open] }); I.shape(g, jw, { col: Lt.mix(Lt.cream, Lt.creamd, 0.22 * (1 - open)), seed: 52, rough: 0.7 });
      I.inside(g, jw, () => S(g, [[jw[1][0] - 3, jw[1][1] - 8 * open, 0.7], [jw[2][0] - 3, jw[2][1], 1], [jw[3][0] - 2, jw[3][1] + 2, 1], [jw[4][0], jw[4][1] + 3, 0.7], [jw[5][0], jw[5][1] + 4 - 3 * (1 - open), 0.05]], 7 + 9 * open, { col: Lt.creamd, seed: 59 }), { rough: 0.7, seed: 52 }); if (open > 0) I.edge(g, jw, { w: 9 * open, from: 0.0, seed: 102, slip: 0.1 });
      I.shape(g, we, { seed: 53, rough: 0.6, op: 'destination-out' });
      S(g, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i, n) => [we[i][0], we[i][1], [0.1, 0.9, 1.1, 1.15, 1.1, 1, 0.9, 0.75, 0.6, 0.4, 0.05][n]]), 4.6 * Math.min(1, j * 3), { seed: 56, rough: 0.6 }); }
    I.form(g, sk, { col: m, w: 0, seed: 51, rough: 0.7 });
    if (F.plain !== 1) I.inside(g, sk, () => broom(g, [[sk[5][0] - 8, sk[5][1] + 6, 0.02], [sk[4][0] + 1, sk[4][1] + 6, 0.66], [sk[3][0] + 4, sk[3][1], 0.95], [sk[2][0] + 6, sk[2][1], 1.05], [sk[1][0] + 7, sk[1][1] + 3, 1], [sk[0][0] + 10, sk[0][1] + 10, 0.6]], 38, -1, F.sd ?? 83, { col: Lt.youd, dry: [0.55, 0.62, 1], bite: 0.5, streak: 1.2 }), { seed: 51, rough: 0.7 });
    I.inside(g, sk, () => { for (const [r, w, sd] of [[[4, 5, 6, 7, 8], 15, 76], [[12, 13, 14, 15, 16, 17, 18], 17, 77]]) if (hx > 0 || sd === 77) broom(g, r.map((i, n, z) => [sk[i][0], sk[i][1] + 3, n === 0 ? 0.35 : n === z.length - 1 ? 0.5 : 1]), w, 1, sd, { col: Lt.youh, dry: [0.5, 0.98, 1.6] }); }, { seed: 51, rough: 0.7 });
    I.edge(g, sk, { w: 8, seed: 101, skip: [[2, sk[26][1], 104], [-96, sk[0][1], 16], [102, sk[21][1], 24]] }); I.glow(g, sk, { w: 5, inset: 0.6, seed: 55, skip: [[0, -196, 40], [100, sk[21][1], 46], [60, sk[24][1], 40]] });
    const ny = 14 * (1 - u); for (const [x, y, d] of [[-24, -173, 0.5], [31, -176, -0.42]]) I.shape(g, [[-5.5, 0.4], [-2.6, -2.8], [2, -2.6], [5.6, 0.6], [2.4, 2], [-2.4, 2.2]].map(r => [x + r[0] * Math.cos(d) - r[1] * Math.sin(d), y + ny * 2 + r[0] * Math.sin(d) + r[1] * Math.cos(d)]), { seed: x, rough: 0.2, fine: 0.2 });
    const on = (i, k, a, v, p) => [sk[i][0] + (sk[k][0] - sk[i][0]) * a[0] + v[0], sk[i][1] + (sk[k][1] - sk[i][1]) * a[1] + v[1], p], lip = [[sk[2][0], sk[2][1] + 7, 0.02], [sk[1][0], sk[1][1] + 0.4, 0.34], [sk[0][0], sk[0][1] + 0.4, 0.42], ...[[31, 0.42], [30, 0.5], [29, 0.7], [28, 0.92], [27, 1.02], [26, 1.04], [25, 1], [24, 0.86], [23, 0.62], [22, 0.46]].map(([i, p]) => [sk[i][0], sk[i][1] + 0.4, p]), [sk[21][0], sk[21][1] + 0.2, 0.36], on(21, 20, [0.6, 0.6], [1, 1], 0.24), on(20, 19, [0.12, 0.12], [0.3, 0], 0.02)]; S(g, lip, 6.8, { seed: 78, rough: 0.6, cap: [0.5, 0.5] }); };

  /* ---------- the eyes in pieces. Each one is painted round (0, 0), which is its middle.  i: 0 the left one, 1 the right one
     ball: the white, cut off by the lid ; iris, pupil: laid into it by the page ; lines: what lies on top */
  Hero.eyes = [{ x: -61, y: -186, nose: 1, tilt: -0.02, seed: 31 }, { x: 64, y: -192, nose: -1, tilt: -0.05, seed: 41 }];
  const W = Hero.eyeW = 27, H = Hero.eyeH = 21, LINE = 4.8;
  const T = i => { const c = Math.cos(Hero.eyes[i].tilt), t = Math.sin(Hero.eyes[i].tilt); return (u, v, p) => (p === undefined ? [u * c - v * t, u * t + v * c] : [u * c - v * t, u * t + v * c, p]); };
  Hero.lidTop = lid => -H + 2 * H * lid;
  Hero.ball = (g, i, lid) => { const t = T(i), top = Hero.lidTop(lid); I.shape(g, [t(-W, top, 1), t(-W * 0.4, top - H * 0.1), t(W * 0.4, top - H * 0.1), t(W, top, 1), t(W * 0.94, H * 0.12), t(W * 0.62, H * 0.78), t(0, H * 1.04), t(-W * 0.62, H * 0.78), t(-W * 0.94, H * 0.12)].filter((q, k) => k < 4 || lid < 0.56 || q[1] > top + 1), { col: Lt.moon, rough: 0.3, seed: Hero.eyes[i].seed }); };
  Hero.iris = (g, i) => { const t = T(i), s = Hero.eyes[i].seed, ir = W * 0.82, D = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; D.push(t(Math.cos(a) * ir * (1 + 0.03 * Math.sin(k * 2.3 + s)), Math.sin(a) * ir * 1.02)); } I.shape(g, D, { col: Lt.gold, rough: 0.2, seed: s + 1 }); };
  // it hangs from the lid: (0, 0) is where it is fastened. It is longer than one sees, upwards, so that nothing can come between it and the lid
  Hero.pupil = (g, i) => { const t = T(i), pw = W * 0.62, ph = H * 0.84; I.shape(g, [t(-pw, -6, 1), t(pw, -6, 1), t(pw, 0, 1), t(pw * 0.98, ph * 0.42), t(pw * 0.6, ph * 0.9), t(0, ph * 1.04), t(-pw * 0.62, ph * 0.88), t(-pw, ph * 0.4), t(-pw, 0, 1)], { rough: 0.2, seed: Hero.eyes[i].seed + 3 }); };
  Hero.lines = (g, i, lid) => { const t = T(i), s = Hero.eyes[i].seed, top = Hero.lidTop(lid), k = LINE, a = 1.12;
    S(g, [t(-W, H * 0.1, 0.1), t(-W * 0.64, H * 0.84, 0.75), t(0, H * 1.1, 0.95), t(W * 0.64, H * 0.8, 0.5), t(W * 0.92, H * 0.3, 0.05)].filter((q, n) => lid < 0.5 || (n > 0 && n < 4)), k * 0.62, { seed: s + 5 });
    S(g, [t(-W * a, top + H * 0.1, 0.35), t(-W * 0.55, top - H * 0.08, 1), t(W * 0.45, top - H * 0.1, 1.1), t(W * a, top + H * 0.08, 0.4)], k * 1.55, { seed: s + 7, rough: 0.6 }); };
  Hero.shut = (g, i) => { const t = T(i), s = Hero.eyes[i].seed, k = LINE; S(g, [t(-W * 1.15, H * 0.02, 0.4), t(-W * 0.5, H * 0.42, 1), t(W * 0.4, H * 0.44, 1.1), t(W * 1.15, 0, 0.4)], k * 1.5, { seed: s + 7, rough: 0.6 }); S(g, [t(-W * 0.7, H * 0.86, 0.1), t(0, H * 1.02, 0.8), t(W * 0.6, H * 0.84, 0.1)], k * 0.5, { seed: s + 5 }); };
})(typeof window === 'undefined' ? globalThis : window);
