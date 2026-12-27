/* MARKS-VIEWS: what is behind a landmark in the round glass (js/moments.js, js/views.js).
     view.<id>          one still picture, 200 units across, (0, 0) in the middle. Only the round middle of it is ever seen; the ring lies over its edge
     glass.rim          the ring, in the same units: its hole is 189 across, with the shadow it throws in
   Eight of the ones on the ground are the game's own (views.js), converted: only their skies are cut here, which were one gradient and are three or four sheets now, each torn off
   a bit further down. The others are cut in views-hand.js. */
(function (root) {
'use strict';
const KIT = root.KIT, ids = 'daisy gnome cattail giraffe oak redwood eiffel cloud andes plane jump space80 space station moonwide earth geo round half sun pluto ly proxima galaxy andromeda edge'.split(' ');
const PAINT = { eiffel: { '#b9a9b4': '#9a93a6' }, sun: {} };
const hex = q => { q = String(q).trim(); const m = q.match(/rgba?\(([^)]*)\)/); return m ? m[1].split(',').slice(0, 3).map(Number) : q.length === 4 ? [1, 2, 3].map(i => parseInt(q[i] + q[i], 16)) : [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)); };
const mix = (a, b, k) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const dark = q => { const [r, g, b] = hex(q); return r * 0.3 + g * 0.59 + b * 0.11 < 34; };
// Whoever lays a gradient over everything gets sheets instead
function sheets(c, seed) {
  const fill = c.fillRect.bind(c), make = c.createLinearGradient.bind(c);
  c.createLinearGradient = (...a) => { const g = make(...a), add = g.addColorStop.bind(g); g.sheets = []; g.addColorStop = (at, col) => { g.sheets.push([at, col]); add(at, col); }; return g; };
  // a star with four points becomes a crooked snip
  let quads = 0, others = 0, tips = []; const { beginPath, moveTo, lineTo, quadraticCurveTo, fill: full } = Object.getPrototypeOf(c), o = c;
  o.beginPath = (...a) => { quads = others = 0; tips = []; return beginPath.apply(c, a); }; o.moveTo = (...a) => { tips.push(a); return moveTo.apply(c, a); }; o.lineTo = (...a) => { others++; return lineTo.apply(c, a); }; o.quadraticCurveTo = (...a) => { quads++; tips.push(a.slice(2)); return quadraticCurveTo.apply(c, a); };
  o.fill = (...a) => { if (quads === 4 && !others && tips.length === 5) { const x = (Math.min(...tips.map(q => q[0])) + Math.max(...tips.map(q => q[0]))) / 2, y = (Math.min(...tips.map(q => q[1])) + Math.max(...tips.map(q => q[1]))) / 2, r = (Math.max(...tips.map(q => q[0])) - x) * 0.52; beginPath.call(c); [[-0.2, -1], [0.75, -0.62], [1, 0.3], [0.1, 1], [-0.9, 0.42]].forEach((p, i) => (i ? lineTo : moveTo).call(c, x + p[0] * r, y + p[1] * r)); c.closePath(); } return full.apply(c, a); };
  c.fillRect = (x, y, w, h) => {
    const g = c.fillStyle; if (!g || !g.sheets || w < 2) return fill(x, y, w, h); if (g.sheets.length < 2) { c.fillStyle = g.sheets[0][1]; return fill(x, y, w, h); }
    const at = t => { const s = g.sheets, i = Math.max(0, s.findIndex(q => q[0] >= t) - 1), a = s[i], b = s[Math.min(s.length - 1, i + 1)]; return mix(a[1], b[1], b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0); }, n = dark(at(1)) ? 1 : dark(at(0)) ? 3 : g.sheets.length > 2 ? 5 : 4;
    c.fillStyle = at(0); fill(-1.15, -1.15, 2.3, 2.3);
    for (let i = 1; i < n; i++) { const Y = -1.05 + 1.62 * i / n, k = seed * 1.7 + i * 2.3; c.beginPath(); c.moveTo(-1.15, 1.15); for (let j = 0; j <= 9; j++) c.lineTo(-1.15 + 2.3 * j / 9, Y + 0.045 * Math.sin(k + j * 0.9) + 0.022 * Math.sin(k * 3 + j * 2.4)); c.lineTo(1.15, 1.15); c.closePath(); c.fillStyle = at(i / (n - 1)); c.fill(); }
    c.fillStyle = g;
  };
}
const HAND = 'daisy giraffe oak eiffel jump space80 space station moonwide earth geo round half sun pluto ly proxima galaxy andromeda edge'.split(' ');
ids.forEach((id, n) => HAND.includes(id) || KIT.old('view.' + id, [-100, -100, 100, 100], (c, TE, load) => { if (!TE.views) load('views.js'); c.scale(100, 100); sheets(c, n + 1); TE.views.V[id].back(c); }, { unit: 1, warp: 0, paint: PAINT[id] }));
const { ell, ring } = root.PAPERKIT;
KIT.thing('glass.rim', { box: [-112, -112, 112, 112], seed: 11 }, h => { h.flat(ring(ell(-1.6, 1.8, 99.4, 99.4, 0, 46), 9), '#06151b', { a: 0.5, raw: 1, cut: 0.3, tk: 0 }); h.piece(ring(ell(0, 0, 103, 103, 0, 44), 11.5), '#143a42', { raw: 1, cut: 0.16, v: 0.1, lift: 3 }); h.piece(ring(ell(0.4, -0.4, 101.6, 101.6, 0, 40), 8), '#efe2bf', { raw: 1, cut: 0.16, v: 0.1, lift: 1.6, tex: 'chalk' }); });
})(typeof self !== 'undefined' ? self : globalThis);
