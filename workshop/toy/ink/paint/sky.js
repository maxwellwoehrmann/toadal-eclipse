/* THE SKY. The Moon stands at (664, 176), 84 to each side. Its light goes out into the dusk in rings: dull orange, rust, old rose, plum, and then the night.
   Each border is one long stroke of a wide brush that starts wet and runs dry. The Moon has no face. It has seas, and if one looks
   long enough the seas are a toad, sitting, and the small round one in front of him, Crisium, is his fly. */
(function (root) {
  'use strict';
  const I = root.Ink, Pond = root.Pond = { W: 840, H: 800, hz: 440, moon: [664, 176, 84], bandR: [142, 236, 352, 500] };
  const S = (g, p, w, x) => I.stroke(g, p, { w, ...x });
  const arc = (cx, cy, r, a0, a1, wob = 0, seed = 1, flat = 1) => { const n = Math.max(5, Math.ceil(Math.abs(a1 - a0) / 0.22)), P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, q = r + (I.n1(i * 0.7, seed) - 0.5) * 2 * wob; P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * flat, i === 0 ? 0.42 : i === 1 ? 0.92 : 1]); } return P; }; Pond.arc = arc;
  // a circle drawn by somebody who can draw circles: never quite round, never with a corner
  const round = (cx, cy, r, wob, seed, flat = 1) => { const P = [], h = i => I.hash(i, seed) * 6.283, k = wob / r; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, q = r * (1 + k * (0.62 * Math.sin(2 * a + h(1)) + 0.5 * Math.sin(3 * a + h(2)) + 0.24 * Math.sin(5 * a + h(3)))); P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * flat]); } return P; }; Pond.round = round;

  Pond.sky = function (g, o = {}) { const [x, y] = o.at || Pond.moon, B = Lt.bands, R = o.R || Pond.bandR, f = o.fat || 1; g.fillStyle = B[4]; g.fillRect(-10, -10, 860, 820);
    const D = (r, col, seed) => I.shape(g, round(x, y, r, r * 0.012, seed), { col, seed, rough: 0.6 });
    // [band, how far outside its border, from, to, width, how it dries, bristles]
    const ring = (i, dr, a0, a1, w, d, st, sd) => S(g, arc(x, y, R[i] + dr * f, a0, a1, 2.5, sd).map((p, j, z) => { if (dr > 20) return [p[0], p[1], j < 3 ? 0.04 + j * 0.3 : 1]; const q = (1 - I.step(0, 0.3, j / (z.length - 1))) * (w * 0.62 + dr) * f, l = Math.hypot(p[0] - x, p[1] - y); return [p[0] - (p[0] - x) / l * q, p[1] - (p[1] - y) / l * q, p[2]]; }), w * f, { col: B[i], seed: 30 + sd, dry: d, streak: st });
    D(R[3], B[3], 3); ring(3, 11, 2.5, 3.9, 34, [0, 1, 1.4], 1.5, 1); ring(3, 44, 2.86, 3.5, 12, [0.2, 1, 1], 1.1, 2);
    D(R[2], B[2], 4); ring(2, 12, 4.05, 2.5, 38, [0, 1, 1.6], 1.6, 3); ring(2, 42, 3.9, 3.2, 9, [0.2, 1, 1.2], 1, 13);
    D(R[1], B[1], 5); ring(1, 10, 2.05, 3.95, 30, [0, 1, 1.5], 1.4, 4); ring(1, 40, 3.95, 3.0, 8, [0.3, 1, 1], 1, 5);
    D(R[0], B[0], 6); ring(0, 8, 1.5, 4.5, 22, [0, 1, 1.6], 1.2, 6); ring(0, 30, 2.1, 3.5, 6, [0.2, 1, 1.2], 1, 7);
    if (o.right) { ring(0, 8, 1.2, -1.3, 20, [0, 1, 1.5], 1.2, 8); ring(1, 10, 1.0, -1.1, 28, [0, 1, 1.6], 1.4, 9); ring(2, 12, 0.7, -0.9, 34, [0, 1, 1.6], 1.6, 10); } };

  /* ---------- THE MOON. All in hundredths of its radius, so it can be drawn as large as it likes to come.
     Real seas are old round basins that ran into each other: a broken shore, bays, a few islands, patches of deeper water, bright young craters lying across all of it. This sea sits: a round back, a blunt
     head, a throat, two arms of water. His eye is a crater like the others, only it lies in the right place. He has no mouth and no feet drawn on him: one sees them anyway */
  Pond.toadsea = [[61, -21], [58, -31], [48, -39], [39, -44], [34, -54], [23, -58], [12, -53], [4, -45], [-9, -43], [-24, -37], [-40, -25], [-53, -7], [-62, 12], [-65, 30], [-56, 43], [-38, 47], [-18, 48], [2, 49], [9, 44], [1, 38], [-7, 34], [0, 27], [8, 20], [14, 30], [17, 42], [25, 49], [39, 49], [46, 44], [40, 39], [33, 34], [33, 20], [40, 8], [47, -3], [56, -10]];
  Pond.seas = [ // x, y, radius, how flat, tone: 0 shallow, 1 sea, 2 deep
    [-46, -42, 12, 0.8, 0], [-68, -14, 10, 1.1, 0], [64, 22, 9, 1.2, 0], [-76, 40, 7, 1, 0], [22, 64, 9, 0.6, 0], [54, 62, 8, 0.7, 0], [-32, 65, 9, 0.6, 0], [-4, -60, 9, 0.7, 0],
    // bays along his back, where a toad has warts, and what the tide has left at the ends of the two arms
    [-11, -40, 6.6, 0.8, 1], [-28, -32, 7.6, 0.9, 1], [-44, -18, 8.4, 1, 1], [-57, 1, 7.6, 1.1, 1], [-65, 22, 8.6, 1, 1], [-56, 42, 9, 0.8, 1], [52, 45, 3.4, 0.7, 1], [15, 47, 3.2, 0.7, 1],
    [-28, -8, 15, 0.84, 2], [-42, 24, 15, 0.84, 2], [-4, -24, 8.6, 0.9, 2], [44, -27, 7, 0.7, 2], [-10, 14, 7.4, 0.9, 2], [25, 2, 7, 1.5, 2], [-22, 38, 6.4, 0.6, 2]];
  Pond.disc = function (g, o = {}) { const [x, y, r] = o.at || Pond.moon, k = r / 100, edge = round(0, 0, 100, 1.2, 5), opt = { rough: 0.3, fine: 0.2, seed: 5 }; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(o.turn ?? -0.1);
    I.shape(g, edge, { col: Lt.moon, ...opt });
    const sea = Lt.sea, deep = Lt.sead, pale = Lt.seal, M = Lt.moon, C = (u, v, q, sd, col = sea, fl = 1) => I.shape(g, round(u, v, q, q * 0.1, sd, fl), { col, seed: sd, rough: 1.8, fine: 0.8 });
    I.inside(g, edge, () => {
      for (const t of [0, 1, 2]) { if (t === 1) I.shape(g, Pond.toadsea, { col: sea, seed: 8, rough: 2.6, fine: 1 }); for (const [i, [u, v, q, fl, tone]] of Pond.seas.entries()) if (tone === t) C(u, v, q, 40 + i, [pale, sea, deep][t], fl); }
      // Crisium and its two small neighbours: the fly
      C(80, -33, 9, 15, sea, 0.86); C(80, -33, 4.6, 16, deep, 0.8); C(70, -42, 5, 18, pale, 0.6); C(89, -43, 4.6, 20, pale, 0.6);
      // young craters are bright, wherever they fell
      for (const [u, v, q] of [[25, -43.4, 6], [-23, 3, 3.6], [-46, -4, 2.6], [-17, -29, 2.4], [-56, 27, 2.2], [3, -2, 2]]) I.dot(g, u, v, q, { col: M, seed: u });
      const T = [-10, 73]; for (const [a, l, w] of [[-2.95, 50, 3.4], [-2.45, 30, 2.4], [-1.95, 44, 3], [-1.1, 26, 2.4], [-0.42, 62, 3.4], [0.3, 34, 2.6], [1.2, 18, 2], [2.4, 30, 2.6]]) S(g, [[T[0] + Math.cos(a) * 7, T[1] + Math.sin(a) * 7, 1], [T[0] + Math.cos(a + 0.03) * l * 0.5, T[1] + Math.sin(a + 0.03) * l * 0.5, 0.7], [T[0] + Math.cos(a + 0.08) * l, T[1] + Math.sin(a + 0.08) * l, 0.05]], w, { col: Lt.moonl, seed: 40 + l }); I.dot(g, T[0], T[1], 5, { col: Lt.moonl, seed: 3 }); S(g, arc(T[0], T[1], 6, 2.2, 5.4, 0.3, 3), 1.7, { col: sea, seed: 9 });
      for (const [u, v, q, k] of [[67, 42, 6, 0], [75, 19, 3, 1], [38, 77, 4.6, 0], [17, 87, 2.4, 1], [-79, 21, 3, 1], [-52, 66, 5.4, 0], [-34, 83, 2.6, 1], [59, -68, 3, 1], [-73, -42, 4.4, 0], [57, 62, 2, 1], [-20, -72, 3.4, 1], [14, -78, 5, 0], [36, -86, 2.4, 1], [-46, -74, 2.6, 1]]) { if (k) I.dot(g, u, v, q, { col: pale, seed: u }); else { I.dot(g, u, v, q, { col: Lt.moonl, seed: u }); S(g, arc(u, v, q, 2.0 + I.hash(u, 1), 4.4 + I.hash(u, 2) * 1.4, 0.4, q), 1.5, { col: sea, seed: 70 + u }); } }
    }, opt); g.restore(); };

  // a leaf is one touch of the brush: put down blunt, lifted to a point
  const leaf = (c, x, y, l, a, w) => { const u = Math.cos(a), v = Math.sin(a), P = (p, q) => [x + p * u - q * v, y + p * v + q * u]; c.moveTo(...P(-l * 0.08, 0)); c.bezierCurveTo(...P(l * 0.02, -w * 0.95), ...P(l * 0.5, -w * 0.85), ...P(l, 0)); c.bezierCurveTo(...P(l * 0.56, w * 0.6), ...P(l * 0.1, w * 1.05), ...P(-l * 0.08, 0)); };
  Pond.leaf = leaf;
  /* THE CROWN of a tree far away. It is grown and not stamped: a bough goes into every cluster, twigs come out of it all round, and every leaf sits on a twig. So nothing can hang in the air, the edge is lace
     because it is made of twig ends, and where two clusters do not quite meet one sees the sky, and the bough that crosses it.
     lobes [x, y, rx, ry] clusters, the last one lies in front ; limbs: boughs, middle lines [x, y, width] ; leaf length ; twigs 0..1 ; lit 0..1: how many leaves on the side of the Moon have a little colour in them */
  Pond.crown = function (g, o) { const cv = I.make(g.canvas.width, g.canvas.height), c = cv.getContext('2d'), sd = o.seed ?? 1, R = I.rng(sd), L = o.leaf ?? 6, col = o.col || Lt.tree; c.setTransform(g.getTransform());
    for (const [i, b] of (o.limbs || []).entries()) S(c, b, 1, { col, seed: 60 + i, cap: [0, 0], rough: 1.6 });
    o.lobes.forEach(([x, y, rx, ry], k) => { const h1 = I.hash(k, sd) * 6.28, h2 = I.hash(k, sd + 1) * 6.28, m = (rx + ry) / 2, reach = t => (1 + 0.1 * Math.sin(2 * t + h1) + 0.09 * Math.sin(3 * t + h2) + 0.07 * Math.sin(5 * t + h1 * 2)) * (Math.sin(t) > 0 ? 1 - 0.2 * Math.sin(t) : 1), at = (t, q) => { const r = reach(t) * q; return [x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r]; }, solid = t => 0.84 + 0.05 * Math.sin(7 * t + h2) + 0.03 * Math.sin(11 * t + h1), core = []; for (let i = 0; i < 44; i++) core.push(at(i / 44 * 6.283, solid(i / 44 * 6.283))); I.shape(c, core, { col, seed: sd + k, rough: 1 });
      const out = Math.PI * (rx + ry) * 0.9; c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.beginPath();
      // the edge: small leaves of all sizes, thick in one place and thin in another. Every one of them starts inside the black
      for (let i = 0, n = Math.round(out / (L * 0.24)); i < n; i++) { const t = (i + R(-0.5, 0.5)) / n * 6.283, thick = I.n1(t * 2.3 + k * 7, sd + 9); if (R() > Math.max(o.least ?? 0.34, 0.2 + thick * 1.1)) continue; const l = L * (0.42 + 0.72 * R() * (0.4 + thick)), P = at(t, solid(t) - 0.12 * l / L), a = Math.atan2(P[1] - y, P[0] - x) + R(-0.95, 0.95) + 0.2 * Math.cos(t); leaf(c, P[0], P[1], l, a, l * R(0.27, 0.44)); } c.fill();
      // and here and there a twig that has got further than the others
      for (let i = 0, n = Math.max(3, Math.round(out / (L * 3.4))); i < n; i++) { if (R() < 0.3 || R() > (o.twigs ?? 1)) continue; const t = (i + R(-0.5, 0.5)) / n * 6.283, A = at(t, solid(t) - 0.08), len = L * R(1.3, 2.4), a0 = Math.atan2(A[1] - y, A[0] - x) + R(-0.5, 0.5) + 0.16 * Math.cos(t), dx = Math.cos(a0) * len, dy = Math.sin(a0) * len; c.lineWidth = L * 0.17; c.beginPath(); c.moveTo(...A); c.lineTo(A[0] + dx, A[1] + dy); c.stroke(); c.beginPath(); for (let q = 0; q < 5; q++) { const f = 0.3 + 0.15 * q, l = L * R(0.5, 0.85); leaf(c, A[0] + dx * f, A[1] + dy * f, l, a0 + (q % 2 ? 1 : -1) * R(0.4, 0.95), l * R(0.26, 0.38)); } leaf(c, A[0] + dx * 0.94, A[1] + dy * 0.94, L * R(0.6, 0.9), a0 + R(-0.3, 0.3), L * R(0.18, 0.26)); c.fill(); }
      // the leaves that look at the Moon, a few on the upper corner of the cluster
      const to = Math.atan2((Pond.moon[1] - y) / ry, (Pond.moon[0] - x) / rx) - 0.25; c.fillStyle = o.litcol || Lt.leafd; c.beginPath(); for (const [q, wd, d] of [[0.82, 0.8, 1], [0.66, 0.5, 0.6]]) for (let t = to - wd; t < to + wd; t += L * 1.1 / (m * q)) { if (R() > (o.lit ?? 0.7) * d * (1.1 - 0.7 * Math.abs(t - to) / wd)) continue; const P = at(t + R(-0.06, 0.06), q * R(0.93, 1.02)), l = L * R(0.5, 0.9); leaf(c, P[0], P[1], l, Math.atan2(Math.sin(t) * ry, Math.cos(t) * rx) + R(-0.6, 0.6), l * R(0.26, 0.38)); } c.fill(); });
    for (const [i, b] of (o.over || []).entries()) S(c, b, 1, { col, seed: 80 + i, cap: [0, 0], rough: 1.6 });
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore(); };
  // a poplar: one upright flame that comes to a point, and all its leaves point the way it does
  Pond.poplar = function (g, x, top, w, lean, seed, foot = 440) { const R = I.rng(seed), h = foot - top, L = Math.max(3.6, w * 0.17), at = t => w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.02 + t * 0.62)), 0.85) * (1 + 0.07 * Math.sin(t * 17 + seed) + 0.05 * Math.sin(t * 31 + seed * 2)), X = t => x + lean * (1 - t) * (1 - t), T = [0, 0.04, 0.1, 0.18, 0.28, 0.4, 0.55, 0.7, 0.85, 1]; I.shape(g, T.map(t => [X(t) - at(t) * 0.86, top + L * 0.6 + t * h]).concat(T.slice().reverse().map(t => [X(t) + at(t) * 0.86, top + L * 0.6 + t * h])), { col: Lt.tree, seed, rough: 1.4 });
    g.save(); g.fillStyle = Lt.tree; g.beginPath(); for (let i = 0, n = Math.round(h / L * 7); i < n; i++) { const t = Math.pow(i / n, 1.12) * 0.97, sd = i % 2 ? 1 : -1, l = L * R(0.6, 1.35), a = -1.57 + sd * R(0.1, 0.62); leaf(g, X(t) + sd * at(t) * R(0.6, 0.84), top + L * 0.7 + t * h, l, a, l * R(0.22, 0.34)); } leaf(g, X(0), top + L * 1.2, L * 1.7, -1.57 + lean * 0.02, L * 0.3); leaf(g, X(0) - 0.8, top + L * 1.6, L * 1.2, -1.95, L * 0.26); leaf(g, X(0) + 0.8, top + L * 1.7, L * 1.2, -1.2, L * 0.26); g.fill();
    g.fillStyle = Lt.leafd; g.beginPath(); for (let i = 0; i < h / L * 0.42; i++) { const t = R(0.06, 0.66), l = L * R(0.7, 1.05), k = x < Pond.moon[0] ? 1 : -1; leaf(g, X(t) + k * at(t) * R(0.3, 0.74), top + t * h + l * 0.5, l, -1.57 + k * R(0.1, 0.4), l * 0.24); } g.fill(); g.restore(); };
})(typeof window === 'undefined' ? globalThis : window);
