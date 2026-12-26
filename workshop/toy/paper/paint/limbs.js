/* LIMBS: arms, legs, hands and feet. An arm and its fingers are one piece of paper, cut in one go; so everything here gives back outlines
   that are laid together with sheet(...) and handed to hand.piece().
     arm(line, widths)                       a limb along a line, given by its widths
     fingers(x, y, list, tip, o)             list: [direction in degrees, length, width at the root, width at the tip, bend in degrees]
     sheet(outline, outline, ...)            several outlines, one piece                                                              */
(function (root) {
'use strict';
const K = root.PAPERKIT, { band, ell, D, hash } = K;
const raw = (p, o) => { p.o = { raw: 1, turn: 24, amp: 0.12, soft: 0.42, min: 0.8, ...o }; return p; };
const sheet = (...list) => { const many = []; for (const q of list) { if (!q) continue; if (q.many) many.push(...q.many); else if (Array.isArray(q[0]) && Array.isArray(q[0][0])) many.push(...q); else many.push(q); } return { many }; };
const arm = (line, widths, o = {}) => raw(band(line, widths, { ends: o.ends || [1, 1], step: 0.9 }), { turn: 20, soft: 0.4, ...o });
/* the ends of fingers. Each kind has its own, and that is how one tells them apart */
const TIPS = {
  blunt: null,                                                                                                     // toads, bullfrogs: simply round
  disc: (x, y, a, w, k) => raw(ell(x, y, w * 1.02 * k, w * 0.92 * k, a, 14), { cut: 0 }),                          // tree frogs: a coin
  bead: (x, y, a, w, k) => raw(ell(x, y, w * 0.74 * k, w * 0.7 * k, a, 12), { cut: 0 }),                           // peepers: a bead
  axe: (x, y, a, w, k) => { const c = Math.cos(a * D), s = Math.sin(a * D), at = (u, v) => [x + u * c - v * s, y + u * s + v * c, 1]; // dart frogs: a little axe with a nearly square end
    return raw([at(-w * 1.1, -w * 0.4), at(w * 0.2, -w * 0.98 * k), at(w * 0.74, -w * 0.9 * k), at(w * 0.96, 0), at(w * 0.7, w * 0.92 * k), at(w * 0.16, w * 0.98 * k), at(-w * 1.1, w * 0.4)], { cut: 0 }); },
  star: (x, y, a, w, k) => { const p = [], n = 4; for (let i = 0; i < n * 2; i++) { const b = (a - 54 + i * 108 / (n - 1) / 2 + (i > 6 ? 40 : 0)) * D, r = (i % 2 ? 0.5 : 1.5) * w * k; if (i < 7) p.push([x + Math.cos(b) * r, y + Math.sin(b) * r, 1]); } p.push([x - Math.cos(a * D) * w * 0.8, y - Math.sin(a * D) * w * 0.8]); return raw(p, { cut: 0 }); } }; // Surinam toad: four points
function fingers(x, y, list, tip = 'blunt', o = {}) {
  const out = [], seed = Math.round(x * 7 + y * 13); let i = 0;
  if (o.palm !== 0) out.push(raw(ell(x, y, o.palm || 7, (o.palm || 7) * (o.flat || 0.86), o.rot || 0, 14), { cut: 0 }));
  for (const [a, l, w0, w1, bend = 0] of list) {
    const b = bend * (0.8 + 0.4 * hash(i, seed)), u = a * D, v = (a + b) * D, k = 0.94 + 0.14 * hash(i++, seed + 5), m = [x + Math.cos(u) * l * 0.52, y + Math.sin(u) * l * 0.52], e = [m[0] + Math.cos(v) * l * 0.48, m[1] + Math.sin(v) * l * 0.48];
    out.push(raw(band([[x, y], m, e], [w0 * 1.15, (w0 + w1) / 2, w1], { ends: [1, tip === 'blunt' ? 1 : 0.6], step: 0.8 }), o.own === i ? { seed: 4711 } : {})); // own: a finger that was added later brings its own random number, so that nothing after it is cut differently
    if (TIPS[tip]) out.push(TIPS[tip](e[0], e[1], a + b, w1, (o.big || 1) * k)); }
  if (o.web) { const e = list.map(([a, l]) => [a, l * o.web]), p = [[x, y]]; e.forEach(([a, l], j) => { p.push([x + Math.cos(a * D) * l, y + Math.sin(a * D) * l]); if (j < e.length - 1) { const m = (a + e[j + 1][0]) / 2 * D, r = Math.min(l, e[j + 1][1]) * 0.86; p.push([x + Math.cos(m) * r, y + Math.sin(m) * r]); } }); out.push(p); }
  return out; }
root.LIMBS = { arm, fingers, sheet, raw, TIPS };
})(typeof self !== 'undefined' ? self : globalThis);
