/* THE TONGUE: one sheet of hot pink paper, cut in one go. It starts behind the lower lip, broad; it is narrowest beside his eyes; and from there it swells into a flat round lobe with one shallow dent in its
   rim, as the tongue of a toad does in the photographs. Down its middle runs a crease, and that is what everybody knows a tongue by. The end carries on the bend of the strip and slants upwards: laid level it
   is a head on a long neck. Nothing is ever folded round the prey: a fold is a bun, a mitten or a slipper. What it has caught lies on the FRONT of the lobe, flat, with hands and feet pressed into the pink, and
   the tip looks out beside it. It is held, it holds nothing.
     TONGUE.draw(hand, o, lip)
       o.path    points from the root to the end, in the toad's units. The first one lies behind the lower lip. At the end it should slant upwards, 5 to 45 degrees
       o.width   how wide the sheet is at each of these points (or nothing: broad root, waist, and swelling from there on). The last width is the size of the lobe: rim, dent and seat go with it
       o.fly     what it has caught: a name in FLY. Then o.flyk its size, o.flyrot how it hangs there (degrees; as a rule it is thrown back towards the root, so that the tip is free)
       o.rise    how high the end lies above the page, in css px, o.low how high it lies at the chin: the shadow is tight there and wide at the tip
       o.side    1 or -1: the prey sits beside him, on the right or the left. The tongue leaves over that half of the lip and still comes from behind the other half
       o.over    the prey is lower than the lip: the tongue lies in front of the lip
       o.home    it is back in the mouth, short and broad, its prey still on the front of it: { home: 1, fly, flyk }. you.js paints this before the head, so that the upper lip lies over the fly
     lip()       paints the lower lip once more, in front of the root
     TONGUE.straight(o)   the longest stretch of either edge that looks as if it had been ruled, in the toad's units. His hand is 33 long, and it has to stay below that              */
(function (root) {
'use strict';
const K = root.PAPERKIT, { D, lerp, clamp, smooth, band } = K;
const HOT = '#ff5c7c', DEEP = '#d8405f', HOLLOW = '#b93450', LIT = '#ff8a9c';
const T = {};
T.widths = n => { const w = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); w.push(t < 0.46 ? lerp(60, 16, Math.pow(smooth(t / 0.46), 0.62)) : lerp(16, 36, Math.pow((t - 0.46) / 0.54, 2))); } return w; };

/* the end of the sheet. x runs on along the strip, y to the side that hangs; (0, 0) is the last point of the path; drawn for an end 32 wide.
   cap: its outline, from the upper edge of the strip round to the lower one, with the dent. rim: the narrow strip of it that turns up when something has been caught. crease: how the crease runs out in it.
   seat: where the waist of the fly is */
const END = { cap: [[7, -16.8], [14.6, -15.8], [21.2, -11.8], [24.4, -6], [22.6, -0.6], [24.2, 4.8], [21.8, 11.2], [15.6, 15.6], [7, 16.8]],
  rim: [[10, -17.4, 1], [18, -14.6], [23.6, -8], [30, 0], [26, 12], [17, 18, 1], [19.6, 10.6], [21.8, 5], [20, -0.6], [21.6, -6], [18.4, -11.6], [13.4, -14.8]], crease: [[0, 0], [5, 0.5], [9.6, 0.3], [14, -0.8]], seat: [-9, 1] };
const HOME = { path: [[-4, -14], [-3, -30], [0.4, -37], [5, -43]], width: [80, 50, 41, 38], seat: [2.6, -2], low: 1, rise: 3 }; // short and broad. Its tip ends below the upper lip, so that the eyes of the fly stand against the dark of the throat

/* the line, its two edges and the frame of its end, once: everything else is made of them. A tongue that goes to the left is the same tongue turned round, so that what hangs still hangs */
function lay(o) {
  const path = o.path, n = path.length, w = o.width || T.widths(n), line = K.curve(path, false, 1), m = line.length;
  const at = path.map(p => { let b = 1e9, bi = 0; for (let i = 0; i < m; i++) { const e = Math.hypot(line[i][0] - p[0], line[i][1] - p[1]); if (e < b) { b = e; bi = i; } } return bi; });
  const wide = j => { let i = 0; while (i < n - 2 && j > at[i + 1]) i++; const u = clamp((j - at[i]) / (at[i + 1] - at[i] || 1)), a = w[Math.max(0, i - 1)], b = w[i], c = w[i + 1], d = w[Math.min(n - 1, i + 2)]; return Math.max(1, 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u)); };
  const normal = j => { const a = line[Math.max(0, j - 4)], b = line[Math.min(m - 1, j + 4)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  const at2 = (j, r) => { const [x, y] = normal(j), q = wide(j) / 2 * r; return [line[j][0] + x * q, line[j][1] + y * q]; };
  const every = f => { const s = []; for (let j = 0; j < m; j++) if (j % 4 === 0 || j === m - 1) s.push(f(j)); return s; }, edge = s => every(j => at2(j, s));
  const [tx, ty] = path[n - 1], [nx, ny] = normal(m - 1), dir = Math.atan2(nx, -ny) / D, left = Math.abs(dir) > 100, f = left ? -1 : 1, k = w[n - 1] / 32;
  const out = p => { const x = p[0] * k, y = p[1] * k * f, q = [tx - x * ny - y * nx, ty + x * nx - y * ny]; if (p[2]) q.push(1); return q; };
  const A = edge(f), B = edge(-f).reverse(), cap = K.curve([A[A.length - 1], ...END.cap.map(out), B[0]], false, 1).slice(1, -1); // A is the upper edge, B the one that hangs
  return { line, m, wide, normal, at: at2, every, edge, w, path, dir, left, f, out, A, B, cap }; }
T.lay = lay;
T.straight = o => { const g = lay(o); let best = 0, where = null; for (const s of [1, -1]) { const e = K.walk(g.edge(s), 1, false); for (let i = 0; i < e.length; i += 2) for (let j = i + 8; j < e.length; j += 2) { const a = e[i], b = e[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = 0; for (let k = i + 1; k < j; k += 2) d = Math.max(d, Math.abs((e[k][0] - a[0]) * (b[1] - a[1]) - (e[k][1] - a[1]) * (b[0] - a[0])) / l); if (d > l * 0.015) break; if (l > best) { best = l; where = [s, a.map(Math.round), b.map(Math.round)]; } } } return [Math.round(best), where]; };

// one cut of the knife along the middle, from the root towards the end. Its far edge catches the lamp
const crease = (h, mid, w0, w1) => { const [lx, ly] = h.light.dir, c = band(mid, t => lerp(w0, w1, Math.pow(t, 0.55)) * Math.pow(Math.min(1, t / 0.05 + 0.2, (1 - t) / 0.12), 0.6), { ends: [0, 0] }); h.flat(c.map(q => [q[0] + 0.5 * lx * h.flipped, q[1] + 0.5 * ly]), LIT, { raw: 1, cut: 0, tk: 0.3 }); h.flat(c, HOLLOW, { raw: 1, cut: 0, tk: 0.3 }); };

T.draw = function (h, o, lip) {
  if (o.home) o = { ...HOME, ...o };
  const g = lay(o), { line, m, wide, normal, at, every, path, left, f, out } = g, rise = o.rise === undefined ? 9 : o.rise, low = o.low === undefined ? 1 : o.low, [lx, ly] = h.light.dir, sx = lx * h.flipped, k = o.flyk || 0.68, F = root.FLY;
  // the fly: its waist, 24 of its units below its breast, lies on the lobe a little before its middle
  const rot = o.flyrot === undefined ? -13 * f : o.flyrot, a = rot * D, [fx, fy] = out(o.seat || END.seat), fly = (P, H = h) => P(H.at(fx + Math.sin(a) * 24 * k, fy - Math.cos(a) * 24 * k, k, rot, { seed: 5, flip: left && o.flyflip !== 0 }), o);
  const root0 = o.over ? (() => { const [x, y] = normal(0), w = wide(0) / 2 * f, z = []; for (let i = 1; i < 10; i++) { const t = i / 10 * Math.PI; z.push([line[0][0] - x * w * Math.cos(t) + y * w * f * 0.4 * Math.sin(t), line[0][1] - y * w * Math.cos(t) - x * w * f * 0.4 * Math.sin(t)]); } return z; })() : []; // over the lip one sees the root itself, and that is round
  const sheet = K.snip([...g.A, ...g.cap, ...g.B, ...root0], { seed: 9, turn: 9, max: 24, amp: 0.12, soft: 0.44, min: 2 });
  const inside = f2 => { // the lip hides what lies behind it, and nothing beside the mouth
    if (!o.rim || o.over || o.home) return f2(); let v = o.rim; const x0 = path[0][0], y = g.w[0] / 2 + 3; if (o.side > 0) v = v.filter(p => p[0] < x0 + y); if (o.side < 0) v = v.filter(p => p[0] > x0 - y); const z = v[v.length - 1], u = v[0]; h.on(h.path([...v, [z[0] + 2, z[1] - 3], [z[0] + 3, 900], [900, 900], [900, -1200], [-900, -1200], [-900, 900], [u[0] - 3, 900], [u[0] - 2, u[1] - 3]].map(p => h.T(p))), f2); };
  inside(() => {
    if (!h.mono) { // one shadow for sheet and fly together. It slips away the more the higher the thing lies, and has one soft step, that is all
      const b = K.box([...line, ...g.cap]), M = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], R = Math.max(b[2] - b[0], b[3] - b[1]) / 2 + 56;
      for (const [q, al] of [[1, 0.36], [1.17, 0.24]]) h.at(M[0], M[1], 1, 0).cast(z => { const u = z.at(-M[0], -M[1], 1, 0), off = j => { const d = lerp(low, rise, Math.pow(j / (m - 1), 1.25)) * q * (h.lift || 1) / h.k; return [-sx * d, -ly * d]; }, end = off(m - 1), mv = p => u.T([p[0] + end[0], p[1] + end[1]]);
        const E = s => every(j => { const p = at(j, s), d = off(j); return u.T([p[0] + d[0], p[1] + d[1]]); }); u.c.fillStyle = u.mono; u.c.fill(u.path([...E(f), ...g.cap.map(mv), ...E(-f).reverse()]));
        if (o.fly && F) fly(F[o.fly], u.at(end[0], end[1], 1, 0)); }, 0, { r: R, a: al }); }
    const S = h.piece(sheet, HOT, { lift: 0, edge: 0.9, ek: 0.4, raw: 1, cut: 0, tk: 0.5, seed: 77 });
    h.on(S, () => { // the sheet is creased along its middle, so the strip has two planes, and the one that is turned away from the lamp lies in shade, right up to the crease. Towards the end the crease opens and the sheet lies flat
      const slope = j => { const a = line[Math.max(0, j - 12)], b = line[Math.min(m - 1, j + 12)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }; // the light follows the large bend, not every snip
      for (const s of [1, -1]) { const dark = j => { const [u, v] = slope(j), t = j / (m - 1), q = -(u * sx + v * ly) * s, d = q > 0 ? 1 - Math.min(1, 1.5 * Math.pow(clamp(q), 0.8) * (0.86 + 0.14 * Math.sin(t * 9)) * lerp(0.5, 1, smooth(t / 0.3))) : 1; return o.home ? d : lerp(d, 1.02, smooth((t - 0.74) / 0.26)); };
        const A = [], B = []; for (let j = 0; j < m; j++) if (j % 4 === 0 || j === m - 1) { const d = dark(j); A.push(at(j, 1.6 * s)); B.push(at(j, (d < 1 ? d : 1.6) * s)); }
        h.flat([...A, ...B.reverse()], DEEP, { raw: 1, cut: 0, tk: 0.4 }); }
      const mid = []; for (let j = Math.round(0.03 * (m - 1)); j <= m - 1; j += 3) mid.push(line[j]); crease(h, [...mid, ...K.curve(END.crease.map(out), false, 1).slice(1)], 4.2, 1.4); });
    if (o.fly && F) { // where it lies he has sunk in a little: under each hand and foot the pink is deeper. And the rim beside him turns up towards the lamp, a finger's breadth, no more: broader and paler it is a fingernail
      h.on(S, () => { h.flat(END.rim.map(out), LIT, { cut: 0.3, tk: 0.3 }); const z = h.at(fx + Math.sin(a) * 24 * k, fy - Math.cos(a) * 24 * k, k, rot, { seed: 5, flip: left && o.flyflip !== 0 }); for (const [x, y] of F[o.fly].stuck || []) z.flat(K.ell(x - 1.4, y + 1.2, 6.6, 4.6, 0, 14), DEEP, { cut: 0, tk: 0.3 }); });
      fly(F[o.fly]); } });
  if (lip && !o.over) lip(); };
Object.assign(root, { TONGUE: T });
})(typeof self !== 'undefined' ? self : globalThis);
