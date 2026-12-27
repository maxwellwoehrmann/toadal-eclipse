/* Cuts the papers of the page and puts them into css/paper.css, between the two marks at its head.
     node workshop/paper/page/page-build.js <folder of the game> [--look out.html]
   A sheet is an SVG of three flat shapes: its shadow at the lower left, a hair of its cut edge at the upper right, and itself. So it is sharp on every screen and weighs half a KB.
   css/paper.css lays it with border-image: the corners stay as they were cut, whatever is between them is as long as the words want it. The grain lies on top, a tile of its own (page-grain.webp).
   What is round, or has a picture on it, is laid in one piece (slice 0 fill). */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const HERE = __dirname, [, , game, flag, look] = process.argv;
const rnd = seed => { let s = (Math.imul(seed, 2654435761) ^ 0x9e3779b9) >>> 0 || 1; const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f(); f(); f(); return f; };
const n1 = v => String(+v.toFixed(1)).replace(/^(-?)0\./, '$1.');
const d = (p, dx = 0, dy = 0) => 'M' + p.map(([x, y]) => n1(x + dx) + ' ' + n1(y + dy)).join('L') + 'z';
const esc = s => 'url("data:image/svg+xml,' + s.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
const svg = (W, H, body) => `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>${body}</svg>`;
const fill = (p, col, a) => `<path d='${p}' fill='${col}'${a ? ` fill-opacity='${a}'` : ''}/>`;
const SHADE = '#061218';

/* One sheet, w wide and h high, with room round it: 4 px on the left, 2 above, 2 on the right, 5 below.
   out: how far a corner may be out of place. mid: along the long sides, where the scissors changed their mind: [share of the length, how far out] for the upper and the lower edge */
const M = [4, 2, 2, 5];
function corners(w, h, seed, out, o = {}) {
  const r = rnd(seed), j = () => r() * out, [L, T] = M, a = o.square ? 0 : 1;
  const up = o.up || [0.3 + r() * 0.4], lo = o.lo || [0.3 + r() * 0.4], side = h > 60;
  const p = [[L + j() * a, T + j()]];
  for (const t of up) p.push([L + w * t, T + (r() < 0.5 ? 0 : j() * 0.7)]);
  p.push([L + w - j() * a, T + j()]);
  if (side) p.push([L + w - j() * 0.4, T + h * (0.35 + r() * 0.3)]);
  p.push([L + w - j() * a, T + h - (o.flat ? 0 : j())]);
  for (const t of lo.slice().reverse()) p.push([L + w * t, T + h - (o.flat ? 0 : r() < 0.5 ? 0 : j() * 0.7)]);
  p.push([L + j() * a, T + h - (o.flat ? 0 : j())]);
  if (side) p.push([L + j() * 0.4, T + h * (0.35 + r() * 0.3)]);
  return p;
}
const sheet = (w, h, col, edge, seed, o = {}) => {
  const p = o.p || corners(w, h, seed, o.out === undefined ? 2 : o.out, o), l = o.lift === undefined ? 1.8 : o.lift, e = o.hair === undefined ? 0.8 : o.hair, low = o.low || 0;
  let s = '';
  if (o.behind) s += fill(d(o.behind[1], -1.4, 1.9), SHADE, 0.45) + fill(d(o.behind[1], 0.5, -0.6), o.behind[2]) + fill(d(o.behind[1]), o.behind[0]);
  if (l) s += fill(d(p, -l * 0.75, l * 0.95 + low), SHADE, o.dark || 0.5);
  if (low) s += fill(d(p, 0, low), o.under) + p.map(() => '').join('');
  if (e) s += fill(d(p, e * 0.7, -e * 0.75), edge);
  s += fill(d(p), col);
  return svg(w + M[0] + M[2], h + M[1] + M[3], s + (o.more ? o.more(p) : ''));
};
// a slit or a hole: what lies below, the shadow of its upper right rim in it, and the lower left rim, which catches the light
const hole = (w, h, col, seed, o = {}) => {
  const p = corners(w, h, seed, o.out === undefined ? 1.2 : o.out, o), k = o.deep || 1.6, q = p.map(([x, y]) => [x - k * 0.7, y + k * 0.9]);
  return svg(w + M[0] + M[2], h + M[1] + M[3], fill(d(p, -0.7, 0.8), o.rim || '#4d7d7c', o.ra || 0.8) + fill(d(p), o.over || '#081c22') + `<clipPath id='a'><path d='${d(p)}'/></clipPath><path clip-path='url(#a)' d='${d(q)}' fill='${col}'/>`);
};
// round, by short straight cuts
const round = (cx, cy, rx, ry, seed, n = 15, amp = 0.035, turn = 0) => { const r = rnd(seed), p = []; for (let i = 0; i < n; i++) { const a = ((i + (r() - 0.5) * 0.5) / n) * Math.PI * 2 + turn, k = 1 - r() * amp; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; };
const disc = (S, r, col, edge, seed, o = {}) => { const c = S / 2, p = round(c, c, r, r, seed, o.n || 15, o.amp || 0.035), l = o.lift === undefined ? 1.6 : o.lift; return svg(S, S, (l ? fill(d(p, -l * 0.7, l * 0.9), SHADE, 0.5) : '') + (edge ? fill(d(p, 0.55, -0.6), edge) : '') + fill(d(p), col) + (o.more || '')); };
// a hoop: the outer rim and the inner one are cut separately, so it is not equally wide
const hoop = (S, r, w, col, edge, seed, o = {}) => { const c = S / 2, a = round(c, c, r, r, seed, o.n || 17, 0.03), b = round(c, c, r - w, r - w, seed + 50, o.n || 15, 0.05).reverse(), q = (x, y) => d(a, x, y) + d(b, x, y); return svg(S, S, (o.in ? fill(d(round(c, c, r - w * 0.6, r - w * 0.6, seed + 50, 15, 0.02)), o.in, o.ia) : '') + (o.lift === 0 ? '' : `<path fill-rule='evenodd' d='${q(-1.1, 1.4)}' fill='${SHADE}' fill-opacity='.45'/>`) + (edge ? `<path fill-rule='evenodd' d='${q(0.5, -0.6)}' fill='${edge}'/>` : '') + `<path fill-rule='evenodd' d='${q(0, 0)}' fill='${col}'/>` + (o.more || '')); };

const CREAM = '#e9dcb2', HAIR = '#fbf4dc', STRAW = '#d8c27c', SHAIR = '#f3e6b4', PINK = '#ff5c7c', DEEP = '#cb3755', UNDER = '#8c1f3b', PALE = '#e8bfb4', CARD = '#1f4f5b', LOW = '#184049', RIM = '#4d7d7c', GOLD = '#efb137', PLATE = '#24535d';
const P = {};
/* ---------- slips: whatever is written on ---------- */
[11, 23, 38].forEach((s, i) => (P['slip-' + (i + 1)] = sheet(300, 90, CREAM, HAIR, s, { out: 3.4, up: i === 1 ? [0.34, 0.71] : [0.42 + i * 0.12], lo: i === 2 ? [0.3, 0.66] : [0.56 - i * 0.2] })));
[5, 17].forEach((s, i) => (P['strip-' + (i + 1)] = sheet(200, 36, CREAM, HAIR, s, { out: 1.6, lift: 1.6 })));
[7, 29, 52].forEach((s, i) => (P['straw-' + (i + 1)] = sheet(110, 40, STRAW, SHAIR, s, { out: 2.2, lift: 1.6 })));
[8, 31, 47].forEach((s, i) => (P['plate-' + (i + 1)] = sheet(110, 40, PLATE, RIM, s, { out: 2, lift: 1.6 })));
P['tray'] = sheet(300, 44, PLATE, RIM, 61, { out: 1.6, lift: 1.6 });
P['green'] = sheet(100, 22, '#2b6a40', '#63a06e', 12, { out: 1.2, lift: 1, hair: 0.6 });
P['save'] = sheet(100, 22, STRAW, SHAIR, 9, { out: 1.4, lift: 1.4, hair: 0.6 });
P['gold'] = sheet(90, 40, '#ffe27a', '#fff6cd', 21, { out: 2, low: 3, under: '#b98a22', lift: 1.4 });
P['twice'] = sheet(60, 26, GOLD, '#f8dcaa', 33, { out: 2, lift: 1.8 });
P['sold'] = sheet(300, 44, GOLD, '#f8dcaa', 63, { out: 1.6, lift: 1.4 });
/* The outline of a slip once more, as a polygon, bent just as border-image bends the sheet (slices and widths: above, right, below, left).
   What lies on the paper, its grain and the colour of the hour, is cut with it and so goes exactly as far as the paper does. */
const CUT = {};
const cut = (name, w, h, p, sl, wd = sl) => {
  const W = w + M[0] + M[2], H = h + M[1] + M[3], ax = [[W, sl[3], sl[1], wd[3], wd[1]], [H, sl[0], sl[2], wd[0], wd[2]]], q = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], t = []; q.push(a); for (const k of [0, 1]) for (const v of [ax[k][1], ax[k][0] - ax[k][2]]) { const u = (v - a[k]) / (b[k] - a[k]); if (u > 0.001 && u < 0.999) t.push(u); } t.sort((x, y) => x - y).forEach(u => q.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); });
  const one = (v, [S, s0, s1, w0, w1]) => { if (v <= s0) return n1((v * w0) / s0) + 'px'; const e = v >= S - s1 ? 1 : (v - s0) / (S - s0 - s1), px = e === 1 ? -((S - v) * w1) / s1 : w0 - e * (w0 + w1); return `calc(${n1(e * 100)}% ${px < 0 ? '-' : '+'} ${n1(Math.abs(px))}px)`; };
  CUT[name + '-cut'] = `polygon(${q.map(([x, y]) => one(x, ax[0]) + ' ' + one(y, ax[1])).join(', ')})`;
};
[11, 23, 38].forEach((s, i) => cut('slip-' + (i + 1), 300, 90, corners(300, 90, s, 3.4, { up: i === 1 ? [0.34, 0.71] : [0.42 + i * 0.12], lo: i === 2 ? [0.3, 0.66] : [0.56 - i * 0.2] }), [18, 24, 21, 24], [14, 18, 17, 18]));
[5, 17].forEach((s, i) => cut('strip-' + (i + 1), 200, 36, corners(200, 36, s, 1.6), [12, 16, 15, 16]));
/* ---------- prices ---------- */
[4, 19, 36].forEach((s, i) => { P['yes-' + (i + 1)] = sheet(96, 40, DEEP, '#f0798d', s, { out: 2.2, low: 3, under: UNDER, lift: 1.2, hair: 0.7 }); P['no-' + (i + 1)] = sheet(96, 40, PALE, '#f8e3d6', s, { out: 2.2, lift: 1.2, hair: 0.7 }); });
P['down'] = sheet(96, 40, '#b52c4b', '#e0687f', 19, { out: 2.2, lift: 0.7, hair: 0.5 }); P['gold-down'] = sheet(90, 40, '#f3d364', '#fff6cd', 21, { out: 2, lift: 0.7 });
P['big-down'] = sheet(240, 52, '#b52c4b', '#e0687f', 44, { out: 2.8, lift: 0.8, hair: 0.6, up: [0.36, 0.72], lo: [0.55] });
P['big'] = sheet(240, 52, DEEP, '#f0798d', 44, { out: 2.8, low: 4, under: UNDER, lift: 1.2, hair: 0.8, up: [0.36, 0.72], lo: [0.55] });
P['big-no'] = sheet(240, 52, '#b9918c', '#d6b3a9', 44, { out: 2.8, lift: 1.4, up: [0.36, 0.72], lo: [0.55] });
/* ---------- the evening card a picture lies on ---------- */
[3, 14, 27, 41].forEach((s, i) => { const r = rnd(s), j = () => r() * 2.4, p = [[2 + j(), 2 + j()], [28 + j(), 1.6 + j() * 0.3], [55 - j(), 2 + j()], [55.4 - j() * 0.4, 27 + j()], [55 - j(), 54.4 - j()], [27 - j(), 55 - j() * 0.3], [2 + j(), 54.6 - j()], [1.6 + j() * 0.4, 30 - j()]], y = 36 + i * 1.7; P['card-' + (i + 1)] = svg(57, 58, fill(d(p, -1.2, 1.6), SHADE, 0.45) + fill(d(p, 0.6, -0.6), '#5d8f8e') + fill(d(p), CARD) + `<clipPath id='a'><path d='${d(p)}'/></clipPath><path clip-path='url(#a)' d='M0 ${y}L${17 + i * 3} ${y - 3}L${38 - i * 2} ${y + 2}L57 ${y - 2}V58H0z' fill='${LOW}'/>`); });
/* ---------- tabs: the chosen one belongs to the straw edge of the sheet below it ---------- */
[[2, 1, 6], [13, 6, 0]].forEach(([s, a, b], i) => { const w = 110, h = 44, p = [[4 + 3.2, h + 2], [4 + 0.8 + i, 2 + a * 0.6], [4 + w * (0.38 + i * 0.2), 2.4 - i * 0.4], [4 + w - 1.6 + i * 0.6, 2 + b * 0.5], [4 + w - 3.4 + i, h + 2]]; P['tab-' + (i + 1)] = svg(w + 6, h + 2, fill(d(p, -1.3, 1.6), SHADE, 0.45) + fill(d(p, 0.7, -0.75), SHAIR) + fill(d(p), STRAW)); });
P['folder'] = (() => { const y = [3.6, 4.4, 3.4, 4.6, 3.8, 4.8, 3.6], p = y.map((v, i) => [i * 50, v]); return svg(300, 8, fill('M0 0H300V' + n1(y[6] + 2.2) + p.slice().reverse().map(([x, v]) => 'L' + x + ' ' + n1(v + 2.2)).join('') + 'z', SHADE, 0.4) + fill('M0 0H300V3.6' + p.slice().reverse().map(([x, v]) => 'L' + x + ' ' + n1(v)).join('') + 'z', STRAW)); })();
/* ---------- grooves and what slides in them ---------- */
P['groove'] = hole(200, 36, '#102b31', 71, { out: 1.4 });
P['slit'] = hole(200, 12, '#102b31', 72, { out: 1, deep: 1.3, rim: HAIR, ra: 1 });
P['rail'] = hole(200, 18, '#b9a868', 73, { out: 1.4, deep: 1.5, over: '#6f6440', rim: HAIR, ra: 1 }); // a groove in the cream sheet
P['rail-on'] = hole(60, 26, '#2b6a40', 74, { out: 1.4, deep: 1.5, over: '#143a22' });
P['rail-off'] = hole(60, 26, '#102b31', 74, { out: 1.4, deep: 1.5 });
P['knob'] = disc(24, 10, CREAM, HAIR, 6, { n: 13 });
P['knob-off'] = disc(24, 10, '#8fa39a', '#b9c7bd', 6, { n: 13 });
P['knob-green'] = disc(28, 12, '#2f7044', '#8fc09a', 10, { n: 14 });
P['square'] = hole(24, 24, '#c9b878', 75, { out: 1.6, deep: 1.7, over: '#6f6440', rim: HAIR, ra: 1 });
{ const h = [[9, 15.5], [12.4, 12.2], [16, 16.8], [25.6, 4.6], [29.6, 7.4], [17, 25]]; P['hook'] = svg(30, 31, fill(d(h, -1.1, 1.5), SHADE, 0.45) + fill(d(h, 0.5, -0.6), '#8fc09a') + fill(d(h), '#2b6a40')); }
{ const a = [[6.4, 8.6], [9.4, 5.8], [24, 20.6], [21.2, 23.8]], b = [[22, 6.2], [24.8, 9], [9, 24.4], [6, 21.6]]; const one = p => fill(d(p, -1.1, 1.4), SHADE, 0.4) + fill(d(p, 0.5, -0.6), '#7fa09c') + fill(d(p), '#3d5a5c'); P['cross'] = svg(30, 30, one(a) + one(b)); }
P['arrow'] = svg(18, 14, fill('M1.4 9.6L8.6 1.8L16.4 9L13.8 11.6L8.8 6.6L4 12z', '#3d5a5c'));
/* ---------- windows ---------- */
{ const w = 300, h = 220, [L, T] = M, p = [[L + 25, T + 1], [L + 150, T], [L + w - 1.4, T + 2.4], [L + w, T + 90], [L + w - 2.4, T + h - 0.6], [L + 170, T + h - 2.2], [L + 0.6, T + h], [L + 2.2, T + 120], [L, T + 23]]; P['window'] = sheet(w, h, CREAM, HAIR, 0, { p, lift: 3.4, dark: 0.55, hair: 1 }); }
/* ---------- gold, for whoever is royal ---------- */
{ const w = 300, h = 120, a = corners(w, h, 81, 1.4, { up: [0.4, 0.7], lo: [0.36, 0.62] }), b = a.map(([x, y]) => [x + (x < 100 ? 3.4 : x > 200 ? -3.2 : 0), y + (y < 60 ? 3.2 : -3.4)]); cut('royal', w, h, b, [16, 26, 19, 26], [14, 22, 17, 22]); P['royal'] = sheet(w, h, CREAM, HAIR, 0, { p: b, lift: 0, hair: 0.7, behind: [GOLD, a, '#f8dcaa'] }); }
P['here'] = sheet(300, 60, '#ffe27a', '#fff6cd', 82, { out: 1.6, lift: 1.2 });
/* ---------- hats: on a pink sheet, the one that is worn ---------- */
{ const w = 200, h = 160, a = corners(w, h, 83, 1.6), b = corners(w, h, 84, 1.8); const grow = a.map(([x, y]) => [x + (x < 60 ? -2.4 : x > 140 ? 2 : 0), y + (y < 60 ? -2 : y > 100 ? 2.6 : 0)]); const c = b.map(([x, y]) => [x + (x < 60 ? 1.6 : x > 140 ? -1.6 : 0), y + (y < 60 ? 1.6 : y > 100 ? -1.6 : 0)]); cut('worn', w, h, c, [22, 30, 28, 30], [18, 24, 22, 24]); P['worn'] = sheet(w, h, CREAM, HAIR, 0, { p: c, lift: 0, behind: [PINK, grow, '#ffb3c2'] }); }
{ const w = 110, h = 40, a = corners(w, h, 85, 1.6), b = a.map(([x, y]) => [x + (x < 40 ? 3 : x > 80 ? -3 : 0), y + (y < 20 ? 3 : -3)]); P['picked'] = sheet(w, h, PLATE, RIM, 0, { p: b, lift: 0, behind: [PINK, a, '#ffb3c2'] }); }
/* ---------- the pool ---------- */
[0, 1, 2, 3].forEach(i => { P['egg-' + (i + 1)] = hoop(72, 33, 3.6 + (i % 2) * 0.7, '#7fae98', '#b9d6c0', 90 + i * 7, { in: '#174a4c', lift: 1 }); });
[0, 1].forEach(i => { P['egg-got-' + (i + 1)] = hoop(72, 33.4, 7.2, '#a9d2a8', '#e2eed4', 120 + i * 7, { in: '#174a4c' }); });
P['egg-mist'] = hoop(72, 32, 2.2, '#3d7472', '', 131, { in: '#1b4e4f', lift: 0 });
P['ring-pink'] = hoop(80, 38.6, 3.6, PINK, '#ffb3c2', 141); P['ring-cream'] = hoop(80, 38.6, 3.4, '#efdfae', HAIR, 143);
P['level'] = disc(26, 11.4, '#17383f', RIM, 15, { n: 13, lift: 1.2 });
{ const w = 300, q = (y, col, hi, k) => { const p = [[0, y + 5 * Math.sin(k)], [46, y - 5], [104, y + 4], [160, y - 3], [214, y + 6], [262, y - 4], [300, y + 5 * Math.sin(k)]]; const s = p.map(([a, b]) => a + ' ' + n1(b)).join('L'), t = p.map(([a, b]) => a + ' ' + n1(b - 1)).join('L'), u = p.map(([a, b]) => a + ' ' + n1(b - 2.6)).join('L'); return fill('M' + u + 'V600H0z', SHADE, 0.25) + fill('M' + t + 'V600H0z', hi) + fill('M' + s + 'V600H0z', col); }; P['pool'] = svg(300, 600, fill('M0 0H300V600H0z', '#2a6166') + q(16, '#245a5f', '#34706f', 1) + q(170, '#1f5157', '#2d6668', 2.2) + q(350, '#1a474e', '#27595d', 4)).replace('<svg ', "<svg preserveAspectRatio='none' "); P['foot'] = svg(300, 100, fill('M0 14L38 8L92 15L150 7L206 14L258 6L300 14V100H0z', SHADE, 0.3) + fill('M0 16L38 10L92 17L150 9L206 16L258 8L300 16V100H0z', '#3f7a78') + fill('M0 17.2L38 11.2L92 18.2L150 10.2L206 17.2L258 9.2L300 17.2V100H0z', '#17434a')); }
{ const star = (r, k, s) => { const q = rnd(s), p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + (q() - 0.5) * 0.14, R = (i % 2 ? r * k : r) * (0.93 + q() * 0.12); p.push([10 + Math.cos(a) * R, 10.4 + Math.sin(a) * R]); } return p; }; const a = star(8.6, 0.47, 6), b = star(8.6, 0.47, 9); P['star'] = svg(20, 20, fill(d(a, -0.9, 1.2), SHADE, 0.45) + fill(d(a, 0.4, -0.5), '#f8dcaa') + fill(d(a), GOLD)); P['star-no'] = svg(20, 20, fill(d(b, -0.5, 0.6), RIM) + fill(d(b), '#0c2529')); }
/* ---------- post ---------- */
{ const w = 300, h = 130, [L, T] = M, p = [[L + 1, T + 1.4], [L + 170, T], [L + w - 14, T + 1], [L + w, T + 15], [L + w - 1, T + 70], [L + w - 0.4, T + h - 1], [L + 120, T + h], [L + 15, T + h - 0.8], [L, T + h - 14], [L + 1.6, T + 60]]; P['post'] = sheet(w, h, '#f3ead0', '#fffaf0', 0, { p, lift: 2.6 }); }
{ const w = 260, h = 90, [L, T] = M, p = [[L + 1, T + 5], [L + 30, T + 1.6], [L + 120, T], [L + 214, T + 3], [L + 245, T + 11], [L + w, T + 30], [L + w - 1.4, T + 60], [L + w - 3, T + h - 4], [L + 222, T + h - 1], [L + 130, T + h], [L + 44, T + h - 3.4], [L + 13, T + h - 13], [L, T + 58], [L + 1.8, T + 30]]; P['leaf'] = sheet(w, h, '#b9c980', '#dfe8b4', 0, { p, lift: 2 }); P['leaf-down'] = sheet(w, h, '#a9bb6c', '#dfe8b4', 0, { p, lift: 0.8 }); }
/* ---------- the near edge of the bank ---------- */
{ const r = rnd(77), blades = []; for (let x = 1; x < 236; x += 2.6 + r() * 4.2) { const w = 2.6 + r() * 2.8, h = 5 + r() * 12.6 * (0.55 + 0.45 * Math.sin(x / 19) ** 2) , lean = (r() - 0.42) * 7; blades.push([x, w, h, lean]); }
  let sil = 'M0 20V16.4H236V20z', lit = ''; for (const [x, w, h, k] of blades) for (const o of x + w + 7 > 236 ? [0, -236] : x < 6 ? [0, 236] : [0]) { const a = x + o, tip = a + w / 2 + k, y = 18 - h; sil += `M${n1(a)} 18L${n1(a + w * 0.2 + k * 0.4)} ${n1(18 - h * 0.55)}L${n1(tip)} ${n1(y)}L${n1(a + w * 0.95 + k * 0.45)} ${n1(18 - h * 0.5)}L${n1(a + w)} 18z`; lit += `M${n1(tip)} ${n1(y)}L${n1(a + w * 0.95 + k * 0.45)} ${n1(18 - h * 0.5)}L${n1(a + w)} 18H${n1(a + w * 0.55)}L${n1(a + w * 0.6 + k * 0.42)} ${n1(18 - h * 0.52)}z`; }
  P['grass'] = svg(236, 20, `<path d='${sil}'/>`); P['grass-lit'] = svg(236, 20, `<path d='${lit}' fill='#5a938a' fill-opacity='.75'/>`); }
{ const y = [0, 26, 47, 78, 101, 133, 158, 186, 214, 238, 260], x = [6, 9.4, 5.2, 7.8, 4.6, 8.8, 6.4, 9.8, 5.6, 8, 6], p = (k, dy) => 'M20 0' + x.map((v, i) => 'L' + n1(v + k) + ' ' + n1(y[i] + (i && i < 10 ? dy : 0))).join('') + 'L20 260z'; P['edge'] = svg(20, 260, fill(p(-3.4, 2), SHADE, 0.5) + fill(p(0, 0), '#3f7274') + fill(p(4.4, -3), '#2b5a60')); }
{ // seven blades, each with a lighter half, and where cattails grow a cattail
  const B = [[14, 8, 8, 60, -4], [25, 9, 7, 96, -7], [33, 10, 22, 150, -3], [42, 9, 25, 122, -6], [47, 10, 55, 176, 3], [55, 8, 70, 92, 5], [62, 7, 71, 56, 3]];
  const blade = ([x, w, tx, h, k]) => { const y = 202 - h, mx = x + (tx - x) * 0.45 + k * 0.6, my = 202 - h * 0.58; return fill(`M${x - w / 2} 202L${n1(mx - w * 0.42)} ${n1(my)}L${tx} ${y}L${n1(mx + w * 0.42)} ${n1(my + 6)}L${x + w / 2} 202z`, '#10292f') + fill(`M${n1(x + 0.6)} 202L${n1(mx + 0.4)} ${n1(my + 4)}L${tx} ${y}L${n1(mx + w * 0.42)} ${n1(my + 6)}L${x + w / 2} 202z`, '#24505a'); };
  const all = B.map(blade).join(''); P['reeds'] = svg(72, 200, all);
  P['reeds-cat'] = svg(72, 200, fill('M40.2 202L31.2 18L32.6 7L34 18L43 202z', '#10292f') + fill('M27.6 22L30.4 15.6L34.6 15.4L37.4 21.4L39.2 48.6L36.4 53.4L32 53.6L29.6 49.6z', '#7f3c28') + fill('M33.4 15.4L34.6 15.4L37.4 21.4L39.2 48.6L36.4 53.4L34.6 53.5z', '#b0693d') + all); }
{ const p = round(22, 23, 21, 21, 88, 19, 0.045); P['sticker'] = svg(44, 45, fill(d(p, -1.4, 1.8), SHADE, 0.5) + fill(d(p, 0.5, -0.6), HAIR) + fill(d(p), CREAM) + fill(d(round(22, 23, 18, 18, 89, 17, 0.05)), CARD)); }
P['butter'] = svg(100, 44, fill('M-2 -4H102V6C102 14 100 27 97 30C94 32 92 26 91 21C90 15 89 11 85 10C81 11 81 16 78 16C74 16 75 10 70 9H30C26 9 26 14 23 14C19 14 19 10 16 10C12 10 12 19 11 25C10 32 9 40 5 39C1 37 -2 20 -2 8z', '#f8dcaa') + fill('M-2 -4H101V4C101 12 99 26 96.400 28C94 29 93 24 92 19C91 14 89 9.500 85 8.500C80 9 80 14.500 77.500 14.500C74.500 14.500 75 8.500 70 7.500H30C25 7.500 25 12.500 22.500 12.500C19.500 12.500 19.500 8.500 16 8.500C11 8.500 11 18 10 24C9 31 8 38 5 37C2 35 -2 20 -2 8z', GOLD)).replace("<svg ", "<svg preserveAspectRatio='none' ");

/* ---------- the rare ones and the giga frogs ---------- */
// How rare somebody is: the paper of the card. Whoever nobody has ever heard of has a dark one with a cream edge
[['#a9c97c', '#dcecc0', 101], ['#93c1d6', '#d3e8f0', 113], ['#b9a8dc', '#e2d9f2', 127], [GOLD, '#f8dcaa', 131], ['#e7975a', '#f8d2b0', 149], ['#122c33', '#efdfae', 151]].forEach(([col, hair, s], i) => (P['tier-' + i] = sheet(100, 120, col, hair, s, { out: 2.2, lift: 1.8, hair: i > 4 ? 1.2 : 0.8 })));
P['chosen'] = sheet(100, 120, '#17383f', '#4d7d7c', 157, { out: 2, lift: 1.6 }); P['chosen-2'] = sheet(100, 120, PINK, '#ffb3c2', 157, { out: 2, lift: 1.6 });
// Nothing is paid for it, so it is green, and stands on an edge like whatever can be pressed
P['go'] = sheet(110, 40, '#397a49', '#8fc09a', 163, { out: 2.2, low: 3, under: '#1a4427', lift: 1.2, hair: 0.7 }); P['go-down'] = sheet(110, 40, '#316b40', '#7fb08a', 163, { out: 2.2, lift: 0.7, hair: 0.5 });
P['large'] = sheet(200, 46, GOLD, '#f8dcaa', 167, { out: 2, low: 3, under: '#a8761b', lift: 1.4 }); P['large-down'] = sheet(200, 46, '#e3a42c', '#f8dcaa', 167, { out: 2, lift: 0.7 });
// a window in the cream sheet: a picture lies behind it, and this lies on the picture
{ const w = 300, h = 160, p = [[5, 5.8], [150, 4], [295, 6.6], [296, 80], [294.4, 155], [140, 156.6], [6.2, 154.2], [4.4, 70]], out = 'M0 0H300V160H0z', q = p.map(([x, y]) => [x - 2.4, y + 3]);
  P['mat'] = svg(w, h, `<path fill-rule='evenodd' d='${d(p)}${d(q)}' fill='${SHADE}' fill-opacity='.42'/><path fill-rule='evenodd' d='${out}${d(p)}' fill='${CREAM}'/><path fill-rule='evenodd' d='${d(p.map(([x, y]) => [x < 150 ? x - 0.9 : x + 0.2, y > 80 ? y + 0.9 : y - 0.2]))}${d(p)}' fill='${HAIR}'/>`); }
// a frame of cream, for the one that has been pressed
{ const w = 60, h = 60, a = corners(56, 52, 179, 1.6), b = a.map(([x, y]) => [x + (x < 30 ? 3.4 : -3.4), y + (y < 28 ? 3.4 : -3.4)]), q = (x, y) => d(a, x, y) + d(b, x, y); P['round'] = svg(w + 2, h, `<path fill-rule='evenodd' d='${q(-1.1, 1.4)}' fill='${SHADE}' fill-opacity='.45'/><path fill-rule='evenodd' d='${q(0.6, -0.6)}' fill='${HAIR}'/><path fill-rule='evenodd' d='${q(0, 0)}' fill='#efdfae'/>`); }
// now is a good moment: a golden star behind it
{ const r = rnd(173), p = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, k = i % 2 ? 24.6 : 28.6 + r() * 1.6; p.push([31 + Math.cos(a) * k, 31 + Math.sin(a) * k]); } P['halo'] = svg(62, 62, fill(d(p, -1.1, 1.5), SHADE, 0.45) + fill(d(p, 0.5, -0.6), '#f8dcaa') + fill(d(p), GOLD)); }

/* ---------- what is painted, and not cut ---------- */
const grain = path.join(HERE, 'page-grain.webp');
execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('L'); w, h = im.size
out = Image.new('RGBA', (w, h)); a = im.load(); b = out.load()
for y in range(h):
    for x in range(w):
        v = a[x, y] - 128
        k = min(255, int(round(abs(v) * float(sys.argv[3]) / 8.0)) * 8)
        b[x, y] = (255, 246, 214, k) if v > 0 else (16, 30, 34, k)
out.save(sys.argv[2], 'WEBP', lossless=True, quality=100, method=6, exact=False)`, path.join(HERE, '../out/letters-paper.webp'), grain, '0.5']);
const data = f => `url(data:image/webp;base64,${fs.readFileSync(f).toString('base64')})`;
const hud = [...fs.readFileSync(path.join(HERE, 'paper-hud.css'), 'utf8').matchAll(/--hud-([\w-]+): (url\([^)]*\));/g)];
const fly = /--fly: (url\("[^"]*"\))/.exec(fs.readFileSync(path.join(HERE, 'flies.css'), 'utf8'))[1], dot = /#unit \.fly::before[^}]*background: (url\([^)]*\))/.exec(fs.readFileSync(path.join(HERE, 'letters.css'), 'utf8'))[1];
const lines = [`--p-letters: ${data(path.join(HERE, '../out/letters-paper.webp'))};`, `--p-grain: ${data(grain)};`, `--p-dot: ${dot};`, `--p-fly: ${fly};`, ...hud.map(([, n, u]) => `--p-hud-${n}: ${u};`), ...Object.entries(CUT).map(([n, v]) => `--p-${n}: ${v};`), ...Object.entries(P).map(([n, s]) => `--p-${n}: ${esc(s)};`)];
if (game) {
  const f = path.join(game, 'css/paper.css'), s = fs.readFileSync(f, 'utf8'), r = /(\/\* baked >> \*\/)[^]*?(\/\* << baked \*\/)/; if (!r.test(s)) throw new Error('css/paper.css has lost its marks');
  fs.writeFileSync(f, s.replace(r, (_, a, b) => a + '\nhtml.paper {\n  ' + lines.join('\n  ') + '\n}\n' + b));
  const used = new Set([...s.replace(r, '').matchAll(/var\(--p-([\w-]+)/g)].map(m => m[1])), all = lines.map(l => /--p-([\w-]+)/.exec(l)[1]);
  console.log('css/paper.css ' + (fs.statSync(f).size / 1024).toFixed(1) + ' KB; never used: ' + (all.filter(n => !used.has(n)).join(' ') || 'nothing') + '; not there: ' + ([...used].filter(n => !all.includes(n)).join(' ') || 'nothing')); }
if (flag === '--look') { fs.writeFileSync(look, `<body style="background:#1c434a;color:#efdfae;font:12px sans-serif;margin:12px;display:flex;flex-wrap:wrap;gap:14px">${Object.entries(P).map(([n, s]) => `<div>${n}<br>${s.replace(/id='a'/g, `id='${n}'`).replace(/url\(#a\)/g, `url(#${n})`)}</div>`).join('')}</body>`); }
