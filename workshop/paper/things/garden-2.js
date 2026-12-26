/* GARDEN, THE GAME'S SIDE. What js/backdrop.js needs to lay the garden: plain canvas, no kit. It reads no dots of any picture, so it also works when the page is opened from a folder. Copy it over.
     const G = GARDENGAME(data, hours, stamp)            data: garden.data.json, hours: light.data.json, hours. stamp(c, id, x, y, px): lays the picture id with its (0, 0) at x, y, one of its units px long
     const P = G.place(W, H, hz)                         where everything stands in a pond W x H with its horizon at hz (css px): P.u (px for a unit), P.tree.oak = [x, y, u], P.house { x, y, u }, P.top, P.foot, P.water
     G.still(c, P, 'dusk', moon)                         everything beyond the water, house included, with its lights as the hour has them. moon { x, y, r, gone } in px; the Moon herself is laid between G.sky and G.land, see there
       G.sky(c, P, hour, moon)                           the night paper, and the rings behind her
       G.land(c, P, hour, { win: [1, 0], bare })         the torn sky, hills, trees, meadow, house. win: which windows are lit; left out: as the hour has it. The door is open when a window is lit and it is dark outside
     G.far(P)                                            the bare far layer: one Path2D round everything that stands beyond the water. Fill it 'evenodd'. Black: lightning. destination-out: cuts trees out of the Moon
     G.roof(P, 200)                                      where the stars end: 200 heights across the pond, as shares of hz
     G.tree(c, P, x, y)                                  which tree is under a finger, or null       G.window(P, x, y) 0, 1, 'smoke' or null       G.smoke(P) [x, y] of the chimney's upper edge
     G.look(c, P, i, k)                                  somebody looks out of window i, which has just been lit again: a dark head against the light. k 0 .. 1: how far they have come up
     G.star(c, i, x, y, r, turn)                         star i as a snip of paper with radius r. The caller sets fillStyle and calls it between beginPath() and fill(): ninety of them are one fill
     G.falls(c, x, y, d, U, k)                           a star that has been knocked down, k 0 .. 1 of its way, d 1 to the right, -1 to the left     G.wink(c, i, x, y, r, k)     in Calm it only winks
     G.cloudPaint(hours, rain)                           with what the pale clouds are multiplied. hours: shares, { dusk: 0.7, night: 0.3 }      G.cloudShadow(c, x, y, wide, a)
     G.shadow(c, x, y, wide)                             the flat shadow under a souvenir
     G.sheet(c, path, paint, o)                          one large sheet of paper of any outline: hard shadow, cut edge, grain. For the other ponds and the water too
   Set G.dpr before painting, and call G.tile('roll', image, x, y, k) once when the sheet with the paper has come: where its (0, 0) lies in it, k dots for a unit. Without it the sheets have no grain, and everything else is right */
(function (root) {
'use strict';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), LAMP = [0.68, -0.73]; // where the light comes from: the upper right, always
root.GARDENGAME = (data, hours, stamp) => {
  const G = { dpr: 1, data }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = q => '#' + q.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const make = (w, h) => (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h)), lin = v => (clamp(v, 0, 255) / 255) ** 2.2;
  const edgeOf = (col, lamp, k) => { const L = rgb(lamp); return hex(rgb(col).map((v, i) => 255 * lerp(lin(v * 1.25 + 12), lin(L[i]), k) ** (1 / 2.2))); }; // where paper is cut it catches the lamp: the recipe of the kit
  // an outline into a path: at x, y, one unit k px long
  const trace = (p, L, x, y, k) => { k /= 10; for (let i = 0; i < L.length; i += 2) i ? p.lineTo(x + L[i] * k, y + L[i + 1] * k) : p.moveTo(x + L[0] * k, y + L[1] * k); p.closePath(); return p; };

  /* ---------- paper ---------- */
  const tiles = {}, dyed = new Map(); let mixed = '';
  G.tile = (name, image, x, y, k) => { const [w, h, turned] = data.tiles[name]; tiles[name] = { image, x, y, w: w * k, h: h * k, k, n: turned ? 2 : 1 }; dyed.clear(); };
  // a paint with the grain of the paper in it. The tile is cut to the size of the screen first: then one dot of it is one dot there. Strokes are laid down four times, turned over, so that they join
  G.paint = (c, col, kind, tk, u) => { const T = tiles[kind]; if (!T || !tk) return col; const z = u * G.dpr / T.k, now = z.toFixed(3); if (now !== mixed) { dyed.clear(); mixed = now; } const key = [kind, col, tk].join(); let p = dyed.get(key);
    if (!p) { const w = Math.max(8, Math.round(T.w * z)), h = Math.max(8, Math.round(T.h * z)), n = T.n, q = make(w * n, h * n), g = q.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w * n, h * n); g.globalCompositeOperation = 'overlay'; g.globalAlpha = tk; g.imageSmoothingQuality = 'high';
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { g.setTransform(a ? -1 : 1, 0, 0, b ? -1 : 1, a * 2 * w, b * 2 * h); g.drawImage(T.image, T.x, T.y, T.w, T.h, 0, 0, w, h); }
      p = c.createPattern(q, 'repeat'); p.setTransform(new DOMMatrix([1 / G.dpr, 0, 0, 1 / G.dpr, 0, 0])); dyed.set(key, p); } return p; };
  /* path(p, dx, dy) puts the outline into p. o: u px for a unit, list the paints of the hour, lift, edge, shine, kind 'roll' 'sponge', tk */
  G.sheet = (c, path, col, o) => { const { u, list } = o, d = (o.lift === undefined ? 3 : o.lift) * u, e = (o.edge === undefined ? 0.8 : o.edge) * u, at = v => { const p = new Path2D(); path(p, LAMP[0] * v, LAMP[1] * v); return p; }, whole = at(0);
    if (d) { c.save(); c.globalAlpha *= list.shadow[1]; c.fillStyle = list.shadow[0]; c.fill(at(-d)); c.restore(); } if (e) { c.fillStyle = edgeOf(col, list.glow, o.shine || 0.2); c.fill(at(e)); }
    c.fillStyle = G.paint(c, col, o.kind || 'roll', o.tk === undefined ? 0.5 : o.tk, o.grain ? u * o.grain : u); c.fill(whole); return whole; };

  /* ---------- where everything stands ---------- */
  G.place = (W, H, hz) => { const q = data.place, U = Math.min(W, H * 1.15), t = clamp((W - q.from[0]) / (q.from[1] - q.from[0])), u = U / lerp(...q.units, t), top = hz - q.top * U, foot = top + q.foot * u, x = n => lerp(...['narrow', 'wide'].map(k => q[k][n][0] * W + q[k][n][1] * u), t), tree = {};
    for (const n in data.outlines) if (n !== 'house') tree[n] = [x(n), foot, u]; const tuft = Object.fromEntries(data.tufts.map(t => [t.is, x(t.is)])); return { W, H, U, hz, u, top, foot, water: hz + q.water * U, tree, tuft, house: { x: x('house'), y: foot, u: lerp(...q.house, t) * U / 88 } }; };

  /* ---------- the sky ---------- */
  G.sky = (c, P, hour, moon) => { const L = hours[hour], o = { u: P.u, list: L }; c.fillStyle = G.paint(c, L.rings[0], 'roll', 0.5, P.u); c.fillRect(0, 0, P.W, P.water + 2); if (!moon || moon.gone) return;
    // the two inner sheets belong to her and are as large as she is. The two outer ones have to go down behind the hills, or they are bags that hang in the air: in a high window they are larger
    const near = moon.r / 84, far = Math.max(near, (P.hz - moon.y) / data.reach); c.save(); c.beginPath(); c.rect(0, 0, P.W, P.water + 2); c.clip();
    for (const r of data.rings) { const k = r.group === 'far' ? far : near; G.sheet(c, (p, dx, dy) => trace(p, r.line, moon.x + dx, moon.y + dy, k), L.rings[r.paint], { ...o, lift: r.lift, edge: r.edge, shine: r.shine }); } c.restore(); };

  /* ---------- the far bank ---------- */
  const lampsAt = (hour, win) => data.house.on[hour] ? [1, 1].map((v, i) => (win && win[i] !== undefined ? win[i] : v)) : [0, 0].map((v, i) => (win && win[i] !== undefined ? win[i] : v));
  G.land = (c, P, hour, o = {}) => { const L = hours[hour], { u, foot, W } = P, X = W / 2, all = { u, list: L }; c.save(); c.beginPath(); c.rect(0, 0, W, P.water + 0.03 * P.U); c.clip();
    if (hour === 'dusk') stamp(c, 'garden.dusk', X, foot, u * Math.max(1, W / u / 1400)); if (hour === 'dawn') stamp(c, 'garden.morning', X, foot, u * Math.max(1, W / u / 1036));
    { const q = data.hills, hill = G.sheet(c, (p, dx, dy) => trace(p, q.line, X + dx, foot + dy, u), L.far, { ...all, ...q, kind: 'sponge', tk: 0.9 }); c.save(); c.clip(hill); c.fillStyle = G.paint(c, L.farlit, 'sponge', 0.9, u); for (const l of q.lit) c.fill(trace(new Path2D(), l, X, foot, u)); c.restore(); }
    for (const n of data.order) if (P.tree[n]) stamp(c, 'garden.' + n + '@' + hour, ...P.tree[n]);
    { const q = data.bank; G.sheet(c, (p, dx, dy) => trace(p, q.line, X + dx, foot + dy, u), L.bank, { ...all, ...q, kind: 'roll', tk: 0.62 }); }
    for (const q of data.tufts) { const x = P.tuft[q.is], put = d => { const p = new Path2D(); for (const l of q.lines) trace(p, l, x - 0.68 * d, foot + q.y * u + 0.73 * d, u); return p; }; c.save(); c.globalAlpha *= L.shadow[1]; c.fillStyle = L.shadow[0]; c.fill(put(0.8 * u)); c.restore(); c.fillStyle = L.grass; c.fill(put(0)); }
    if (o.bare === undefined) G.house(c, P, hour, o.win); c.restore(); };
  // the house, dark, and on it whatever is lit
  G.house = (c, P, hour, win) => { const h = P.house, on = lampsAt(hour, win); stamp(c, 'garden.house@' + hour, h.x, h.y, h.u); if (data.house.on[hour] && (on[0] || on[1])) stamp(c, 'garden.door', h.x, h.y, h.u); on.forEach((v, i) => v && stamp(c, 'garden.win.' + (i + 1), h.x, h.y, h.u)); };
  G.still = (c, P, hour, moon, o) => { G.sky(c, P, hour, moon); G.land(c, P, hour, o); };
  G.look = (c, P, i, k) => { const h = P.house, [x, y] = data.house.sill[i]; c.save(); c.clip(trace(new Path2D(), data.house.win[i], h.x, h.y, h.u)); stamp(c, 'garden.face', h.x + x * h.u, h.y + (y + data.house.rise * (1 - k)) * h.u, h.u); c.restore(); };

  /* ---------- what one can touch, what hides the Moon ---------- */
  const treePath = (P, n) => { const p = new Path2D(), [x, y, u] = P.tree[n] || [P.house.x, P.house.y, P.house.u]; for (const l of data.outlines[n]) trace(p, l, x, y, u); return p; };
  /* every piece is a path of its own, for where two of them overlap 'evenodd' would open a hole: fill them one after the other. G.fill does that */
  G.far = P => P.far || (P.far = [...Object.keys(data.outlines).map(n => treePath(P, n)), trace(new Path2D(), data.hills.line, P.W / 2, P.foot, P.u), trace(new Path2D(), data.bank.line, P.W / 2, P.foot, P.u)]);
  G.fill = (c, P) => { for (const p of G.far(P)) c.fill(p, 'evenodd'); };
  G.tree = (c, P, x, y) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let hit = null; for (const n of data.order) if (P.tree[n] && c.isPointInPath(treePath(P, n), x, y, 'evenodd')) hit = n; c.restore(); return hit; };
  G.window = (P, x, y) => { const h = P.house, X = (x - h.x) / h.u, Y = (y - h.y) / h.u, [l, t, r, b] = data.house.stack; if (X > l - 6 && X < r + 6 && Y > t - 22 && Y < b) return 'smoke'; return X > -40 && X < 36 && Y > -52 && Y < 4 ? (X < -14 ? 0 : 1) : null; };
  G.smoke = P => [P.house.x + data.house.chimney[0] * P.house.u, P.house.y + data.house.chimney[1] * P.house.u];
  // the highest paper in each of n columns, out of the outlines alone
  G.roof = (P, n = 200) => { const out = new Float32Array(n).fill(1), one = (L, x, y, k) => { k /= 10; for (let i = 0; i < L.length; i += 2) { const j = (i + 2) % L.length, a = [x + L[i] * k, y + L[i + 1] * k], b = [x + L[j] * k, y + L[j + 1] * k], s = n / P.W, lo = Math.min(a[0], b[0]) * s, hi = Math.max(a[0], b[0]) * s; for (let m = Math.max(0, Math.floor(lo)); m <= Math.min(n - 1, Math.floor(hi)); m++) { const t = clamp(((m + 0.5) / s - a[0]) / (b[0] - a[0] || 1e-9)); out[m] = Math.min(out[m], lerp(a[1], b[1], t) / P.hz); } } };
    for (const k in data.outlines) { const [x, y, u] = P.tree[k] || [P.house.x, P.house.y, P.house.u]; for (const l of data.outlines[k]) one(l, x, y, u); } one(data.hills.line, P.W / 2, P.foot, P.u); return out; };

  /* ---------- stars ---------- */
  const shapes = data.stars.shapes.flat();
  G.star = (c, i, x, y, r, turn = 0) => { const s = shapes[i % shapes.length], a = Math.cos(turn) * r / 100, b = Math.sin(turn) * r / 100; for (let j = 0; j < s.length; j += 2) { const X = x + s[j] * a - s[j + 1] * b, Y = y + s[j] * b + s[j + 1] * a; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
  G.fallen = [-33, -8, -9, -12, 0, -36, 11, -11, 35, -9, 16, 7, 22, 29, -1, 14, -22, 26, -14, 6]; // the shape of it when one sees it from close by: five points, none like the other
  G.falls = (c, x, y, d, U, k) => { const at = q => [x + d * U * 0.068 * q, y + U * 0.145 * q * (0.6 + 0.4 * q)], [ax, ay] = at(Math.max(0, k - 0.5)), [bx, by] = at(k), l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l, w = Math.max(1.1, U * 0.0034) * (1 - k ** 4), r = U * 0.016 * (1 - 0.5 * k * k) / 34;
    c.fillStyle = '#b9c9a0'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, 0.6) + nx * w * 0.8, lerp(ay, by, 0.6) + ny * w * 0.8); c.lineTo(bx + nx * w, by + ny * w); c.lineTo(bx - nx * w, by - ny * w); c.lineTo(lerp(ax, bx, 0.5) - nx * w * 0.5, lerp(ay, by, 0.5) - ny * w * 0.5); c.closePath(); c.fill(); // it runs out to a point, it does not fade
    const s = Math.cos(k * 2.4 * d), t = Math.sin(k * 2.4 * d), F = G.fallen; c.fillStyle = '#f4eedb'; c.beginPath(); for (let i = 0; i < F.length; i += 2) c.lineTo(bx + (F[i] * s - F[i + 1] * t) * r, by + (F[i] * t + F[i + 1] * s) * r); c.closePath(); c.fill(); };
  // it opens, looks, and is what it was before: the same star in three sizes, with hard steps between them, as one lays one snip on another
  G.wink = (c, i, x, y, r, k) => { const z = r * (k < 0.15 ? 0.6 : k < 0.6 ? 1.25 : k < 0.8 ? 0.85 : 0.45) / 34, t = (i % 7 - 3) * 0.12, s = Math.cos(t), n = Math.sin(t), F = G.fallen; c.fillStyle = '#f4eedb'; c.beginPath(); for (let j = 0; j < F.length; j += 2) c.lineTo(x + (F[j] * s - F[j + 1] * n) * z, y + (F[j] * n + F[j + 1] * s) * z); c.closePath(); c.fill(); };

  /* ---------- clouds, and two shadows ---------- */
  G.cloudPaint = (share, rain = 0) => { let v = [0, 0, 0], sum = 0; for (const n in data.clouds.paint) if (share[n]) { sum += share[n]; v = v.map((a, i) => a + rgb(data.clouds.paint[n])[i] * share[n]); } const R = rgb(data.clouds.rain); return hex(v.map((a, i) => a / (sum || 1) * lerp(1, R[i] / 255, rain))); };
  G.cloudShadow = (c, x, y, wide, a = 1) => { const q = data.clouds.shadow; c.save(); c.globalAlpha *= q.a * a; c.fillStyle = q.paint; c.fill(trace(new Path2D(), q.line, x, y, wide / 200)); c.restore(); };
  G.shadow = (c, x, y, wide) => { c.save(); c.globalAlpha *= 0.5; c.fillStyle = '#0b2024'; c.beginPath(); c.ellipse(x - wide * 0.06, y, wide / 2, wide * 0.085, 0, 0, 7); c.fill(); c.restore(); };
  return G; };
})(typeof window !== 'undefined' ? window : globalThis);
