/* WATERPLAY. How the pieces of parcel "water" move, in plain canvas code: the engine may take it over (js/mirror.js V.water, js/backdrop.js pad, lotus, blade, cattail and glints). The proofs are made with it.
     const G = WATERPLAY(data, { lay, cut, mix })     data: things/water.data.json
       lay(c, id, frame, x, y, k, { sx, sy, alpha })     one picture, its (0, 0) at x, y, k css px for one of its units (TE.sheets.draw with { units: 100 } and size 100 k)
       cut(id, frame, k, dots) -> { cv, x, y }           the same cut to size: a canvas in dots, and where its upper left corner lies, seen from its (0, 0)
       mix(a, b, t)                                      two paints
     G.size(W, H, horizon, moon)                         css px of the pond; the line of the water and the place of the Moon as shares of it
     G.step(dt, { calm, rain }), G.stir(k, y)            as mirror.js has them now
     G.water(c, hours)                                   the five sheets. hours: { dusk: 1 }, or two while one goes over into the other: { dusk: 0.3, night: 0.7 }
     G.road(c, hours, { lit, rain }), G.own(c, x, y, k), G.glow(c, hours)      the slivers
     G.ripples(c, which, x, y, hours), G.leaf(c, row, frame, x, y, rx, hours, { turn, k }), G.lotus(c, x, y, k, open, hours), G.reeds(c, hours, sway), G.bend(c, id, frame, x, y, k, tip, push)   */
(function (root) {
'use strict';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
root.WATERPLAY = (D, { lay, cut, mix }) => {
  const S = D.sheets, n = S.at.length, phase = S.at.map((_, i) => i * 1.9 + 0.6), want = S.at.map(() => 0), now = S.at.map(() => 0), G = { W: 0, H: 0, u: 1, t: 0, now }; let calm = 0;
  // u: one unit, in css px. down: how much higher than wide the units are here, because the water of a telephone is deeper than that of the picture. wide: the window may be wider than the sheets are
  G.size = (W, H, hz, moon) => { G.W = W; G.H = H; G.u = Math.min(W, H * 1.15) / 840; G.line = hz * H; G.down = (H - G.line) / (D.unit.deep * G.u); G.moon = moon * W; const spare = S.spare * G.u; G.wide = Math.max(1, (G.moon + spare) / (-S.left * G.u), (W - G.moon + spare) / (S.right * G.u)); return G; };
  const at = i => [Math.sin(phase[i]) * S.slide[i] * (1 + 2 * now[i]) * (calm ? 0.35 : 1), Math.sin(phase[i] * 1.31 + i) * S.bob[i] * (1 + 2 * now[i]) * (calm ? 0.35 : 1)]; // how far each sheet has slid, and risen, in units
  G.at = at; G.yOf = i => G.line + S.at[i] * G.u * G.down; // where a sheet begins, away from the Moon
  G.stir = (k, y) => { if (calm) return; for (let i = 0; i < n; i++) { const a = G.yOf(i), b = i < n - 1 ? G.yOf(i + 1) : G.H, f = y === undefined ? 1 : y >= a && y <= b ? 1 : clamp(1 - Math.min(Math.abs(y - a), Math.abs(y - b)) / (0.09 * G.H)); want[i] = Math.min(1, want[i] + k * f); } };
  G.step = (dt, o = {}) => { calm = o.calm ? 1 : 0; G.t += dt; const fade = Math.pow(0.5, dt / 0.35), quick = Math.min(1, dt * 18), rain = calm ? 0 : 0.35 * (o.rain || 0); for (let i = 0; i < n; i++) { want[i] *= fade; now[i] += (Math.max(want[i], rain) - now[i]) * quick; phase[i] += dt * S.speed[i] * (calm ? 0.55 : 1 + 3 * now[i]); } };
  const pair = hours => Object.entries(hours).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2), paint = (hours, f) => { const [a, b] = pair(hours), x = f(D.hours[a[0]]); return b ? mix(x, f(D.hours[b[0]]), b[1] / (a[1] + b[1])) : x; };
  // the first hour as it is, and the second one laid over it sheet by sheet: both are cut with the same scissors, so their edges lie on each other
  G.water = (c, hours) => { const [a, b] = pair(hours), u = G.u; for (let i = 0; i < n; i++) { const [x, y] = at(i), o = { sx: G.wide, sy: G.down }, X = G.moon + x * u, Y = G.line + (i ? y * u : 0); lay(c, 'water.paper@' + a[0], i, X, Y, u, o); if (b) lay(c, 'water.paper@' + b[0], i, X, Y, u, { ...o, alpha: b[1] / (a[1] + b[1]) }); }
    const y = G.line + S.foot * u * G.down; if (y < G.H) { c.fillStyle = paint(hours, h => h.sheets[4]); c.fillRect(0, y - 1, G.W, G.H - y + 1); } };
  /* slivers. All of one paper are one path: first the shadow of all, then they. list: [x, y, length, thickness, paper, shape], from X, Y; down: their places go down with the water, stretch: and apart with the window */
  const sheetOf = y => { let i = 0; while (i < n - 1 && y > S.at[i + 1]) i++; return i; };
  const slivers = (c, list, papers, X, Y, o = {}) => { const u = G.u, k = o.k || 1, dn = o.down || 1, st = o.stretch || 1, jig = calm ? 0.4 : 1, lies = list.map(([x, y, l, t, p, s], i) => { const w = o.lies ? 1 : 0.8 + 0.26 * Math.sin(G.t * 1.15 * (calm ? 0.5 : 1) + i * 2.4), on = o.lies ? [0, 0] : at(sheetOf(y)), far = o.lies ? 0 : Math.sin(G.t * 0.7 + i * 2.2) * (0.8 + y / 60) * jig; return [X + (x * st * k + far + on[0]) * u, Y + (y * dn * k + (y > 34 ? on[1] : 0)) * u, l * k * u * w * (o.long || 1), Math.max(0.9, t * k * u), p, s]; });
    const run = (p, dx, dy) => { c.beginPath(); for (const [x, y, l, t, q, s] of lies) { if (p >= 0 && q !== p) continue; let first = 1; for (const [a, b] of D.slivers[s]) { const xx = x + a * l + dx, yy = y + b * t + dy; if (first) c.moveTo(xx, yy); else c.lineTo(xx, yy); first = 0; } c.closePath(); } };
    const [col, al] = o.shadow || [[6, 18, 24], 0.5], d = 1.1 * u; run(-1, -0.68 * d, 0.73 * d); c.fillStyle = `rgba(${col},${al})`; c.fill(); papers.forEach((q, i) => { run(i, 0, 0); c.fillStyle = q; c.fill(); }); };
  // the Moon's road. With a thin Moon and in the rain there are fewer of them, the short ones go first; none is paler
  const rank = D.road.map((q, i) => [q[2], i]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
  G.road = (c, hours, o = {}) => { const share = clamp((o.lit === undefined ? 1 : o.lit) * (1 - 0.7 * (o.rain || 0))), keep = new Set(rank.slice(0, Math.round(D.road.length * share))); slivers(c, D.road.filter((q, i) => keep.has(i)), [0, 1].map(p => paint(hours, h => h.road[p])), G.moon, G.line, { down: G.down }); };
  G.own = (c, x, y, k = 1) => slivers(c, D.own.list.slice(0, Math.round(D.own.list.length * clamp(k))), D.own.papers, x, y, {});
  G.glow = (c, hours) => { for (const [h, much] of Object.entries(hours)) { const q = D.glow[h]; if (!q || much < 0.08) continue; slivers(c, q.list.map(s => [s[0], s[1], s[2], s[3] * Math.min(1, much * 1.4), s[4], s[5]]), q.papers, q.from === 'left' ? 0 : G.W / 2, G.line, { down: G.down, stretch: q.from === 'left' ? 1 : Math.max(1, G.W / 840 / G.u) }); } };
  G.streaks = (c, hours) => { for (const p of [1, 2]) slivers(c, D.streaks.filter(q => q[4] === p).map(q => [q[0], q[1], q[2], q[3], 0, q[5]]), [paint(hours, h => h.sheets[p])], G.moon, G.line, { down: G.down }); };
  G.ripples = (c, which, x, y, hours) => slivers(c, D.ripples[which].map(q => [q[0], q[1], q[2], q[3], 0, q[5]]), [paint(hours, h => h.sheets[2])], x, y, {});
  // a leaf: its shadow stays flat on the water, the leaf tilts. rx: half its width in css px; k: how far it has popped up; dip: how far it is pushed under
  const tilted = (c, x, y, turn, fn) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); fn(); c.restore(); };
  const both = (c, id, f, x, y, z, hours) => { const [a, b] = pair(hours); lay(c, id + '@' + a[0], f, x, y, z); if (b) lay(c, id + '@' + b[0], f, x, y, z, { alpha: b[1] / (a[1] + b[1]) }); };
  G.leaf = (c, row, f, x, y, rx, hours, o = {}) => { const yours = row === 'yours', z = rx / D.pads[row].rx * (o.k === undefined ? 1 : o.k); if (z < 0.01) return; const id = yours ? 'pad.yours' : 'pad.leaf.' + row; lay(c, yours ? 'pad.yours.shadow' : 'pad.shadow.' + row, f, x, y, z, { alpha: D.pads.shadow }); tilted(c, x, y, o.turn, () => both(c, id, f, 0, 0, z, hours)); };
  G.shade = (c, x, y, rx) => lay(c, 'pad.yours.shade', 0, x, y, rx / D.pads.yours.rx, { alpha: D.pads.shade });
  G.lotus = (c, x, y, k, open, hours, veil) => { const z = k * D.lotus.pad; lay(c, 'lotus.pad.shadow', 0, x, y, z, { alpha: D.pads.shadow }); both(c, 'lotus.pad', 0, x, y, z, hours); lay(c, 'lotus', Math.round(clamp(open) * 4), x + D.lotus.on[0] * z, y + D.lotus.on[1] * z, k, { veil }); };
  /* bending. The picture is cut level into slices, and each is pushed sideways until its foot is where the one below ends: a line of short straight pieces, as scissors make them. tip: how far to the side the tip ends (lean + sway + push),
     push: how much of that somebody is doing; what is bent over is not as tall. Gives back [x, y, turn] of the tip */
  const off = s => (s <= 0 ? 0 : Math.pow(s, 1.75));
  G.bend = (c, id, f, x, y, k, tip, push = 0, H = 1, dots = 1) => { const q = cut(id, f, k, dots), h = H * k, m = Math.abs(tip) > h * 0.16 ? 7 : 4, low = 1 - Math.min(0.3, (push * push * 0.45) / (h * h)), w = q.cv.width, all = q.cv.height, foot = -q.y; // foot: the row of the picture on which it stands
    for (let i = 0; i < m; i++) { const s0 = i / m, s1 = (i + 1) / m, o0 = off(s0) * tip, lean = (off(s1) * tip - o0) / (h * (s1 - s0)), a = i === m - 1 ? 0 : Math.max(0, Math.round(foot - s1 * h * dots)), b = i ? Math.round(foot - s0 * h * dots) : all; if (b <= a) continue; // rows a to b
      // the cuts lie on whole dots, so the slices need not overlap: where they do, the shadow in the picture is painted twice and shows as a dash
      const up = row => (foot - row) / dots, to = row => Math.round((y - up(row) * low) * dots) / dots, side = row => o0 + lean * (up(row) - s0 * h), top = to(a), end = to(b); if (end <= top) continue;
      c.save(); c.transform(1, 0, (side(b) - side(a)) / (end - top), 1, x + side(b), end); c.drawImage(q.cv, 0, a, w, b - a, q.x / dots, top - end, w / dots, end - top); c.restore(); }
    return [x + tip, y - h * low, Math.atan((off(1) - off(1 - 1 / m)) * m * tip / h) * 0.9]; };
  G.head = (c, rush, step, k, hour) => lay(c, 'reed.head.' + (rush + 1) + '@' + hour, step, 0, 0, k);
  // everything in the two corners. sway(i): how far the wind has the tip of number i, in css px; push(i): how far a finger has it; grown(i): 0 burst .. 1
  G.reeds = (c, hours, sway = () => 0, push = () => 0, grown = () => 1, dots = 1) => { const [[a]] = pair(hours), u = G.u; let i = 0;
    D.reeds.list.forEach(([side, kind, f, x, lean]) => { const X = side ? G.W - x * u : x * u, Y = G.H + 3 * u, j = i++; if (kind === 'lying') return lay(c, 'reed.lying@' + a, f, side ? G.W : 0, G.H, u); const R = kind === 'rush', H = R ? D.reeds.rushes[f] : D.reeds.blades[f], tip = lean * u + sway(j) + push(j), end = G.bend(c, (R ? 'reed.bare@' : 'reed.blade@') + a, f, X, Y, u, tip, push(j), H, dots);
      if (R) { const g = grown(j), n2 = D.reeds.heads.filter(v => v <= g + 1e-6).length - 1; if (n2 >= 0) tilted(c, end[0] + D.reeds.tips[f] * u, end[1], end[2], () => G.head(c, f, n2, u, a)); } }); };
  // water in a hole. path(c, more, dx, dy): the engine's outline of the hole, larger by more px and shifted, as one path; r: its half width; rim: the paint of what it was made in, one step darker
  // all five sheets, their places pressed together until they fit; they slide as many units as outside. The rim throws its shadow on the water from the upper right, which is what makes it a hole and not a stone
  G.hole = (c, x, y, r, hours, path, rim) => { const [a, b] = pair(hours), H = D.hole, u = r / H.half, dn = r * 2 * H.flat / (S.foot * u), top = y - r * H.flat * 1.02, d = Math.max(1.5, r * H.lip); c.save(); path(c, d * 0.7, 0, 0); c.fillStyle = rim; c.fill(); path(c, 0, 0, 0); c.clip(); c.fillStyle = paint(hours, h => h.sheets[4]); c.fillRect(x - r * 1.3, y - r, r * 2.6, r * 2);
    for (let i = 0; i < n; i++) { const [dx, dy] = at(i), o = { sy: dn }, X = x + (dx + H.from) * u, Y = top + (i ? dy * u * 0.5 : 0); lay(c, 'water.paper@' + a[0], i, X, Y, u, o); if (b) lay(c, 'water.paper@' + b[0], i, X, Y, u, { ...o, alpha: b[1] / (a[1] + b[1]) }); }
    path(c, 0, -d * 0.8, d); c.rect(x + r * 2, y - r * 2, -r * 4, r * 4); c.fillStyle = 'rgba(6,18,24,.5)'; c.fill('evenodd'); c.restore(); };
  // a tadpole. q: { x, y, a: where it is heading, wag: -1 .. 1, legs: 0, 2, 4, k }
  G.tadpole = (c, q) => { const z = 0.00088 * 840 * G.u * (q.k || 1), n2 = q.legs ? q.legs / 2 : 0; c.save(); c.translate(q.x, q.y); c.scale(1, D.tadpole.flat); c.rotate(q.a || 0); c.save(); c.translate(D.tadpole.joint[0] * z, 0); c.rotate((q.wag || 0) * D.tadpole.wag); lay(c, 'tadpole.tail', n2, 0, 0, z); c.restore(); lay(c, 'tadpole.body', n2, 0, 0, z); c.restore(); };
  return G; };
})(typeof self !== 'undefined' ? self : globalThis);
