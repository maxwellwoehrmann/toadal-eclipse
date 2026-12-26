/* What several animals share: how an eye is made, how fingers are put down. Never a body: everybody has his own. */
(function (root) {
  'use strict';
  const I = root.Ink, P = root.Parts = {};

  /* THE EYE of a toad. A gold disc behind a level lid, the pupil hangs from the lid like something that has not got up yet,
     and on the side of the nose a wedge of pale skin: that wedge is what looks at you.
     w, h: half width and half height of what one sees ; nose: +1 the nose is to the right, -1 to the left ; look [-1..1, -1..1] ; at [x, y]: where the middle of the iris is, in half widths, if somebody has worked it out ; shut 0..1 */
  P.eye = function (g, x, y, w, h, o = {}) {
    const nose = o.nose ?? 1, lx = (o.look?.[0] ?? 0), ly = (o.look?.[1] ?? 0), tilt = o.tilt ?? 0, s = o.seed ?? 1, c = Math.cos(tilt), t = Math.sin(tilt), T = (u, v, p) => (p === undefined ? [x + u * c - v * t, y + u * t + v * c] : [x + u * c - v * t, y + u * t + v * c, p]), k = o.line ?? w * 0.17, top = -h + 2 * h * (o.shut ?? 0);
    const ball = [T(-w, top, 1), T(-w * 0.4, top - h * 0.1), T(w * 0.4, top - h * 0.1), T(w, top, 1), T(w * 0.94, h * 0.12), T(w * 0.62, h * 0.78), T(0, h * 1.04), T(-w * 0.62, h * 0.78), T(-w * 0.94, h * 0.12)];
    // shut: the ball has sunk into the head, and one line is left of it
    if ((o.shut ?? 0) > 0.9) { I.stroke(g, [T(-w * 1.15, h * 0.02, 0.4), T(-w * 0.5, h * 0.42, 1), T(w * 0.4, h * 0.44, 1.1), T(w * 1.15, 0, 0.4)], { w: k * 1.5, seed: s + 7, rough: 0.6 }); I.stroke(g, [T(-w * 0.7, h * 0.86, 0.1), T(0, h * 1.02, 0.8), T(w * 0.6, h * 0.84, 0.1)], { w: k * 0.5, seed: s + 5 }); return; }
    I.shape(g, ball, { col: o.white || Lt.moon, rough: 0.3, seed: s });
    I.inside(g, ball, () => { const ix = o.at ? o.at[0] * w : -nose * w * (o.wedge ?? 0.2) + lx * w * 0.24, iy = o.at ? o.at[1] * h : -h * 0.12 + ly * h * 0.2, ir = w * (o.iris ?? 0.82), D = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; D.push(T(ix + Math.cos(a) * ir * (1 + 0.03 * Math.sin(i * 2.3 + s)), iy + Math.sin(a) * ir * 1.02)); } I.shape(g, D, { col: o.col || Lt.gold, rough: 0.2, seed: s + 1 });
      if (o.deep) { const C = []; for (let i = 0; i <= 8; i++) { const a = 0.18 + i / 8 * 2.7; C.push(T(ix + Math.cos(a) * ir * 0.86, iy + Math.sin(a) * ir * 0.88, [0.02, 0.5, 0.85, 1, 1, 1, 0.85, 0.5, 0.02][i])); } I.stroke(g, C, { w: ir * 0.17, col: o.deep, seed: s + 9, rough: 0.5 }); }
      if (o.flecks) { const R = I.rng(s); for (let i = 0; i < 12; i++) { const a = 0.05 + i / 12 * 3.0 + R(-0.1, 0.1), r0 = ir * (0.6 + R(0.1)), r1 = ir * (0.8 + R(0.16)); I.stroke(g, [T(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0, 1), T(ix + Math.cos(a) * r1, iy + Math.sin(a) * r1, 0.2)], { w: w * 0.06, col: root.Lt.golddk, seed: i }); } }
      const pw = w * (o.pupil?.[0] ?? 0.56), ph = h * (o.pupil?.[1] ?? 0.62), px = o.at ? ix + o.at[0] * w * 0.3 : ix + lx * w * 0.2 + nose * w * 0.04, py = top - h * 0.02 + (o.at ? 0 : ly * h * 0.1); I.shape(g, [T(px - pw, py, 1), T(px + pw, py, 1), T(px + pw * 0.98, py + ph * 0.42), T(px + pw * 0.6, py + ph * 0.9), T(px, py + ph * 1.04), T(px - pw * 0.62, py + ph * 0.88), T(px - pw, py + ph * 0.4)], { rough: 0.2, seed: s + 3 }); }, { rough: 0.3, seed: s });
    if (o.under !== 0) I.stroke(g, [T(-w * 1.0, h * 0.1, 0.1), T(-w * 0.64, h * 0.84, 0.75), T(0, h * 1.1, 0.95), T(w * 0.64, h * 0.8, 0.5), T(w * 0.92, h * 0.3, 0.05)], { w: k * (o.under ?? 0.62), seed: s + 5 });
    // the lid: the heaviest line in the face
    const a0 = o.over?.[0] ?? 1.22, a1 = o.over?.[1] ?? 1.22; I.stroke(g, [T(-w * a0, top + h * 0.1, 0.35), T(-w * 0.55, top - h * 0.08, 1), T(w * 0.45, top - h * 0.1, 1.1), T(w * a1, top + h * 0.08, 0.4)], { w: k * 1.55, seed: s + 7, rough: 0.6 }); };

  // fingers: each one a middle line of its own [[x, y, width], ..], the last one lies on top
  P.fingers = function (g, list, o = {}) { list.forEach((f, i) => I.form(g, I.limb(f, { ends: [0, 1.05] }), { col: o.cols?.[i] || o.col, w: o.w, from: o.from ?? 0.3, seed: (o.seed ?? 1) + i * 5, back: o.back ?? 1, rough: 0.25, slip: 0.2 })); };

  /* a hand or a foot in one piece: a mitten in one colour, and every gap between two fingers is ONE stroke, from between the fingertips back to the knuckles, where it lifts.
     gaps: [x, y of the bottom of the gap, x, y where the stroke ends, bend x, y]. The heavy side lies under the hand as one black shape and not as a line round every finger */
  P.paw = function (g, pts, gaps, o = {}) { if (o.under !== 0) { const [hx, hy] = I.here(g); I.shape(g, pts, { seed: o.seed, off: [-hx * (o.under ?? 3), -hy * (o.under ?? 3)], rough: 0.3 }); } const w = o.w ?? 5, bays = gaps.map(q => [q[0], q[1], w * 1.5]); I.form(g, pts, { col: o.col, w: w * 0.8, from: o.from ?? 0.1, seed: o.seed, rough: 0.35, slip: 0.2, skip: (o.skip || []).concat(bays) }); gaps.forEach((q, i) => { const k = o.out ?? 0.42, dx = q[0] - q[2], dy = q[1] - q[3]; I.stroke(g, [[q[0] + dx * k, q[1] + dy * k, 0.4], [q[0], q[1], 1.05], [(q[0] * 0.55 + q[2] * 0.45) + (q[4] || 0), (q[1] * 0.55 + q[3] * 0.45) + (q[5] || 0), 0.8], [q[2], q[3], 0.03]], { w: w * 0.95, seed: (o.seed ?? 1) + 40 + i, rough: 0.6 }); }); };
})(typeof window === 'undefined' ? globalThis : window);
