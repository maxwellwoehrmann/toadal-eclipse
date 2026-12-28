/* The three leaves of the menu, each with its word lying on it, and what each throws on the water.
     title.pads.new       a young leaf with a bud that has not opened yet: New game
     title.pads.play      the same leaf later: somebody has had a bite of it, and the lily is open: Continue
     title.pads.settings  one the snails have been at
     title.pads.guide     a small round one with a turned-up edge, and a drop that has stayed on it
     title.pads.*.shadow  the dark under each
     title.z              what he says meanwhile
   (0, 0) is the middle of the leaf, 100 is half its width. The words are cut from the letters of the count (LETTERS.G) and lie as the leaf lies: a little lower than they are wide, and a little narrower at the back */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, G = root.LETTERS.G, { D, rng, lerp, ell, mix } = K, CREAM = '#efdfae', DARK = '#06151b';
const soften = (p, r) => { const o = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), ra = Math.min(r, la * 0.35), rc = Math.min(r, lc * 0.35), A = [lerp(b[0], a[0], ra / la), lerp(b[1], a[1], ra / la)], B = [lerp(b[0], c[0], rc / lc), lerp(b[1], c[1], rc / lc)]; for (let j = 0; j <= 4; j++) { const t = j / 4, u = 1 - t; o.push([u * u * A[0] + 2 * u * t * b[0] + t * t * B[0], u * u * A[1] + 2 * u * t * b[1] + t * t * B[1]]); } } return o; };

/* a word that lies down. high: a capital, in units. flat: how much lower it is for lying. back: how much narrower it gets towards the back */
function word(h, text, x, y, high, o = {}) {
  const k = high / 100, air = o.air || 7, flat = o.flat || 0.86, back = o.back || 0.0016, r = rng(o.seed || 5), c = h.c, [lx, ly] = h.light.dir, all = []; let long = -air; for (const ch of text) long += ch === ' ' ? 26 : G[ch][0] + air;
  let u = -long / 2; for (const ch of text) { if (ch === ' ') { u += 26; continue; } const g = G[ch], a = (r() - 0.5) * 4 * D, up = (r() - 0.5) * 3.4, m = g[0] / 2; for (const p of g.slice(1)) if (p !== 'dot') all.push(soften(p, 2.8).map(([px, py]) => { const X = (u + m + (px - m) * Math.cos(a) - py * Math.sin(a)) * k, Y = ((px - m) * Math.sin(a) + py * Math.cos(a) + up) * k; return h.T([x + X * (1 + Y * back), y + Y * flat]); })); u += g[0] + air; }
  const make = (dx, dy) => { const P = new Path2D(); for (const p of all) h.path(p, dx, dy, P); return P; }, s = o.lift || 2.6, e = 0.9, base = K.hex(CREAM);
  if (h.mono) { c.fillStyle = h.mono; c.fill(make(0, 0), 'evenodd'); return; }
  c.fillStyle = K.css(h.light.shade, 0.62); c.fill(make(-lx * s, -ly * s), 'evenodd'); c.fillStyle = K.css(mix(base, '#ffffff', 0.5)); c.fill(make(lx * e, ly * e), 'evenodd'); const P = make(0, 0); c.fillStyle = K.css(base); c.fill(P, 'evenodd');
  const pt = K.Sheets.pattern(c, 'chalk'); pt.setTransform(new DOMMatrix([0.25, 0, 0, 0.25, 40, 9])); c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.6; c.fillStyle = pt; c.fill(P, 'evenodd'); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }

/* the outline of a leaf. cut: where the notch is, wide: how wide it is open at the edge, tip: how far in it goes. bites: [angle, how far along the edge, how deep]. fold: from this angle to that one it has turned up, and there it ends in a straight line.
   Angles are those of the round leaf one would see from above, so there is as much edge in ten degrees at its ends as in the middle */
const spot = (o, a, k = 1) => [Math.cos(a * D) * o.rx * k, Math.sin(a * D) * o.ry * k];
function edge(o, dx = 0, dy = 0, less = 0) { const r = rng(o.seed), p = [], a0 = o.cut + o.wide / 2, a1 = o.cut + 360 - o.wide / 2, rx = o.rx - less, ry = o.ry - less * 0.62, at = (a, k) => [Math.cos(a * D) * rx * k + dx, Math.sin(a * D) * ry * k + dy], up = a => { while (a < a0) a += 360; return a; };
  const odd = [...(o.bites || []).map(([m, w, d]) => [up(m) - w, up(m) + w, d]), ...(o.fold ? [[up(o.fold[0]), up(o.fold[1]), 0]] : [])].sort((a, b) => a[0] - b[0]); let a = a0; const step = () => 360 / 17 * Math.min(1, 0.42 + 0.62 * Math.abs(Math.sin(a * D))), wob = () => 0.975 + 0.045 * r();
  const put = to => { while (a < to - 4) { p.push(at(a, wob() * (a === a0 ? 0.965 : 1))); a += step(); } };
  for (const [u, v, d] of odd) { put(u); const m = (u + v) / 2, w = (v - u) / 2; p.push([...at(u, 1), 1]); if (d) p.push(at(m - w * 0.7, 1 - d * 0.62), at(m - w * 0.05, 1 - d), at(m + w * 0.66, 1 - d * 0.74)); p.push([...at(v, 1), 1]); a = v + step() * 0.7; }
  put(a1); p.push(at(a1, 0.965)); const t = spot(o, o.cut, o.tip); p.push([t[0] + dx * 0.4, t[1] + dy * 0.4, 1]); return p; }

const PAINT = { // paper, the side to the Moon, the rim
  a: ['#2f6f60', '#478a6d', '#a3cdab'], b: ['#3a7566', '#558f75', '#a3cdab'], c: ['#2c6660', '#44826f', '#8fbf9f'] };
const LEAF = {
  play: { rx: 103, ry: 41, cut: 306, wide: 17, tip: 0.6, seed: 11, paint: 'a', ribs: 11, from: [27, -17] },
  settings: { rx: 101, ry: 40, cut: 226, wide: 19, tip: 0.64, seed: 42, paint: 'b', ribs: 9, from: [-30, -16], bites: [[333, 9, 0.17], [351, 6, 0.09], [68, 8, 0.12]] },
  guide: { rx: 97, ry: 42, cut: 64, wide: 18, tip: 0.7, seed: 73, paint: 'c', ribs: 8, from: [20, 18], fold: [188, 240] } };
LEAF.old = { ...LEAF.play, bites: [[31, 9, 0.17], [50, 7, 0.12]] };

function leaf(h, o) { const [paper, lit, rim] = PAINT[o.paint], [vx, vy] = o.from, r = rng(o.seed + 5);
  h.piece(edge(o), rim, { lift: 0, edge: 0.7, ek: 0.5, tex: 'chalk', tk: 0.4, soft: 0.42 });
  const m = h.piece(edge(o, -0.8, 0.7, 3.4), paper, { lift: 0, edge: 0, soft: 0.42 });
  h.on(m, () => {
    h.flat([[46, -60], [70, -24], [84, 2], [74, 26], [52, 60], [140, 60], [140, -60]], lit, {});
    h.flat([[-140, -6], [-92, 2], [-66, 21], [-24, 31], [20, 36], [40, 60], [-140, 60]], paper, { v: -0.24 });
    for (let i = 0; i < o.ribs; i++) { const a = o.cut + 20 + (322 * (i + 0.28 * r())) / (o.ribs - 0.72), z = 0.84 + 0.1 * r(), ex = Math.cos(a * D) * o.rx * z, ey = Math.sin(a * D) * o.ry * z, b = (r() - 0.5) * 5; h.slit([[vx, vy], [lerp(vx, ex, 0.5) + b, lerp(vy, ey, 0.5) + b * 0.4], [ex, ey]], 1.25, { col: mix(paper, rim, 0.3), w: t => Math.pow(1 - t, 0.5) * 0.9 + 0.1 }); } });
  return m; }

const thing = (id, seed, fn) => KIT.thing('title.pads.' + id, { seed }, fn);
thing('new', 31, h => { leaf(h, LEAF.play); root.WATER.lily(h.at(-73, -28, 0.92, -7, { seed: 77 }), 0.06); word(h, 'New game', 0, 15.5, 33, { seed: 8 }); });
thing('play', 31, h => { leaf(h, LEAF.old); root.WATER.lily(h.at(-73, -26, 0.92, -3, { seed: 77 }), 1); word(h, 'Continue', 0, 15.5, 36, { seed: 4 }); });
thing('settings', 33, h => { leaf(h, LEAF.settings); for (const [x, y, a, b, t] of [[50, -24, 5, 2.5, 8], [36, -29.5, 2.6, 1.4, -6]]) h.hole(ell(x, y, a, b, t, 9), q => q.flat(ell(x, y, 12, 8), '#12303a', { tk: 0.3 }), { deep: 0.9 }); word(h, 'Settings', 0, 16, 37, { seed: 12 }); });
thing('guide', 35, h => { leaf(h, LEAF.guide);
  const [p, q] = LEAF.guide.fold.map(v => spot(LEAF.guide, v)), on = (u, d) => [lerp(p[0], q[0], u) + d * 0.5, lerp(p[1], q[1], u) + d]; // its edge has turned up, and lilies are dark red underneath
  h.piece([[...p, 1], on(0.12, 5.4), on(0.42, 9.4), on(0.76, 6.8), [...q, 1]], '#7d6a78', { v: 0.12, lift: 2, edge: 0.8, turn: 13 });
  word(h, 'Guide', 1, 17, 42, { seed: 3 });
  const d = h.piece([[64, -20], [70, -25.5], [79, -25], [84, -19.5], [79, -14.5], [69, -14.6]], '#8fbcb4', { v: 0, lift: 1.4, edge: 0.6, tex: 'chalk' }); h.on(d, () => { h.flat([[58, -22], [68, -19], [80, -16], [90, -12], [60, -6]], '#4d8781', {}); h.flat([[74, -30], [77, -23], [82, -19], [92, -18], [90, -32]], '#d5e6d8', {}); }); });
for (const [id, o] of [['new', LEAF.play], ['play', LEAF.old], ['settings', LEAF.settings], ['guide', LEAF.guide]]) thing(id + '.shadow', 30, h => h.flat(edge(o, 0, 0, -0.6), DARK, { tk: 0, soft: 0.42 }));
// the z he sleeps with, the same as everybody's (kin-spadefoot-purple-2.js): that sheet is not there yet when the game is opened
KIT.thing('title.z', { seed: 614, box: [-12, -13, 12, 13], frames: [{ n: 0 }, { n: 1 }] }, (h, a) => h.piece(a.n ? [[-7, -8, 1], [7.4, -9, 1], [8, -4.6, 1], [-0.6, 4.6, 1], [7.6, 3.8, 1], [7, 8.6, 1], [-8, 9, 1], [-7.4, 4.6, 1], [0.8, -4.2, 1], [-7, -3.8, 1]] : [[-7.6, -9, 1], [7, -8, 1], [7.6, -4, 1], [-1.4, 4, 1], [8, 4.6, 1], [7.4, 9, 1], [-7.6, 8.2, 1], [-8, 4, 1], [1.2, -4, 1], [-7, -4.6, 1]], '#efe5c6', { v: 0.1, lift: 1.4, tex: 'chalk' }));
root.TITLEPADS = { LEAF, edge };
})(typeof self !== 'undefined' ? self : globalThis);
