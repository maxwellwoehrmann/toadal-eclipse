/* GUESTS, in the Guide: 64 by 64, (0, 0) is the upper left corner of the card.
   guide.<who>   how somebody looks whom you have met        print.<mark>   what they leave, as long as you have not: mud, dry already, cut out flat, no edge and no shadow. The card in the Guide is as dark as the pond */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, { ell, band } = K, { raw } = root.LIMBS; if (!root.GUESTFOX) require('./guests-1.js'); if (!root.GUESTLEGS) require('./guests-2.js');
const F = root.GUESTFOX, H = root.GUESTHERON, D = root.GUESTDUCK, G = root.GUESTHOG, Q = root.GUESTLEGS, HANG = root.GUESTHANG, BOX = [0, 0, 64, 64];
const guide = (id, seed, fn) => KIT.thing('guide.' + id, { seed, box: BOX }, h => fn((x, y, k, turn = 0, s = seed) => h.at(x, y, k, turn, { seed: s }), h));
guide('fox', 11, at => { const a = at(35, 33, 0.47); F.far(a.at(8, -24, 1, -8)); F.body(a); F.head(a.at(0, 0, 1, 0, { seed: 13 }), { look: 0.3 }); F.ear(a.at(22, -24, 1, 8)); });
guide('heron', 21, at => { const a = at(66, 122, 0.43), n = a; H.body(a.at(4, 0, 1)); const p = n.piece(raw(band([[-4, -150], [-24, -176], [-22, -198], [-2, -216], [-14, -236], [-40, -234]], [34, 26, 22, 20, 19, 17], { ends: [0.6, 0.6], step: 0.7 }), { turn: 14, soft: 0.46 }), '#c3ccc6', { v: 0.2, lift: 2.4, edge: 0.9, tex: 'chalk' }); H.scarf(a.at(-10, -152, 1)); H.head(a.at(-46, -236, 1), { look: 0 }); });
guide('duck', 31, at => { const a = at(31, 42, 0.45); D.body(a); D.head(a.at(-26, -14)); const b = at(49, 55, 0.42, 0, 33); D.small(b, {}); D.chick(b.at(-10, -13), { way: 'back' }); });
guide('hedgehog', 41, at => { const a = at(30.6, 46, 0.55); G.body(a); G.head(a.at(20, -6, 1.1)); });
const WIDE = { oneboot: 29, explorer: 30, felt: 36, satin: 17 };
['slippers', 'oneboot', 'golfer', 'cones', 'cowboy', 'satin', 'explorer', 'climber', 'felt'].forEach((id, i) => guide(id, 50 + i * 3, at => { const k = id === 'satin' ? 0.37 : 0.52, a = at(32, 58, k), w = WIDE[id] || 32; Q[id](a.at(-w, 0), 0); Q[id](a.at(w, 0, 1, 0, { seed: 51 + i * 3 }), 1); if (HANG[id]) HANG[id](a.at(0, 0)); }));

/* ---------- prints ---------- */
const MUD = '#b3925f', DAMP = '#7f7152';
const flat = (h, p, o = {}) => h.flat(p, MUD, { cut: 0.4, tk: 0.4, ...o });
const mark = (id, seed, fn) => KIT.thing('print.' + id, { seed, box: BOX }, fn);
// the two of them and one small one of each of theirs. The middle toe is the longest, and what is between them is skin
mark('web', 61, h => { const f = (x, y, k, r, a = 0) => flat(h.at(x, y, k, r), [[-1.4, 12], [-3.6, 4], [-13, -6, 1], [-6.4, -9], [0, -16 - a, 1], [6, -9.6], [13, -8, 1], [4.4, 4], [1.6, 12]]); f(20, 47, 1, 24); f(35, 24, 1, 14, 1); f(48, 53, 0.55, 30); f(57, 36, 0.55, 12, 1); });
// a very small hand, six times, and uphill
mark('hands', 62, h => { const f = (x, y, r, long) => { const q = h.at(x, y, 1, r); flat(q, ell(0, 2, 3.6, 3, 0, 10)); for (const [a, l] of [[-64, 5.6], [-30, 7.6], [2, 8.6 + long], [32, 7.4], [66, 5.2]]) flat(q, band([[Math.sin(a * K.D) * 2.4, 1.6 - Math.cos(a * K.D) * 2.4], [Math.sin(a * K.D) * l, 1.6 - Math.cos(a * K.D) * l]], [2.2, 1.7], { ends: [1, 1], step: 0.6 }), { cut: 0 }); }; f(9, 53, 30, 0); f(22, 41, 40, 1); f(30, 52, 34, 0); f(41, 28, 38, 1); f(50, 38, 26, 0); f(56, 13, 32, 1); });
mark('paw', 63, h => { const f = (x, y, r, w) => { const q = h.at(x, y, 1.12, r); flat(q, [[0, -1], [6 + w, 4], [5, 9.4], [0.4, 7.6], [-4.4, 9], [-6.4, 4.4]]); for (const [a, b, t, l] of [[-8, -1.6, -22, 4], [-3.4, -8.6, -8, 4.6], [3, -8.8, 7, 4.4 + w], [7.8, -2, 24, 4]]) { flat(q, ell(a, b, 2.7, l, t, 11)); flat(q.at(a, b, 1, t), [[-1, -l - 0.6], [0.2, -l - 3.4, 1], [1.2, -l - 0.4]], { cut: 0 }); } }; f(20, 45, 14, 0); f(43, 21, 24, 0.6); });
mark('toes', 64, h => { const f = (x, y, r, k) => { const q = h.at(x, y, k, r); for (const [a, b, w] of [[-13, -13, 3.6], [1, -23, 4], [13, -12, 3.6], [-1.6, 15, 3.2]]) flat(q, raw(band([[0, 0], [a * 0.5 + 0.6, b * 0.52], [a, b]], [w, w * 0.8, w * 0.5], { ends: [1, 0.3], step: 0.8 }), { soft: 0.4 }), {}); flat(q, ell(0, 0, 3.4, 3.2, 0, 10)); }; f(18, 45, -4, 1); f(44, 29, 18, 1.04); });
// soles. The left one is a little behind
const pair = (h, l, r) => { l(h.at(20, 39, 1, -7)); r(h.at(44, 29, 1, 5)); }, cut = (h, p, fn) => { const q = h.piece(p, MUD, { lift: 0, edge: 0, cut: 0.4, tk: 0.4 }); if (fn) h.on(q, fn); };
const gap = (h, y, x0 = -12, x1 = 12, w = 2) => ({ line: [[x0, y + 1.4], [0, y], [x1, y - 1]], w });
// whatever is not in the mud is not there: it is taken out of the outline, so that the card shows through
const SOLE = { l: [[-7, 2], [-9.4, -8], [-7, -18], [0, -22], [6.4, -17], [7, -6], [6, 2]], r: [[-6, 2], [-7, -7], [-6, -18], [1, -21.4], [8, -17], [9, -7], [7, 2]] }, HEEL = { l: [[-6, 7], [6, 6], [6, 15], [0, 18.4], [-6, 15.4]], r: [[-5.6, 6], [6.4, 7], [6, 15.6], [0.4, 18], [-6, 14.6]] };
const bars = (pts, n, a, b) => { const P = K.curve(pts, true, 1), out = []; for (let i = 0; i < n; i++) { const y0 = a + (b - a) * i / n, y1 = y0 + (b - a) / n * 0.66, w = y => { const x = []; P.forEach((p, j) => { const q = P[(j + 1) % P.length]; if ((p[1] - y) * (q[1] - y) < 0) x.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); }); return x.length < 2 ? null : [Math.min(...x), Math.max(...x)]; }, s = w(y0), t = w(y1); if (s && t) out.push([[s[0], y0 + 0.5, 1], [s[1], y0 - 0.5, 1], [t[1], y1 - 0.4, 1], [t[0], y1 + 0.6, 1]]); } return out; };
// somebody who does not lift his feet
mark('slippers', 65, h => pair(h, q => { flat(q, [[-7, 16], [-8.6, 4], [-10, -8], [-8, -19], [0, -23], [7, -18], [7.4, -6], [6, 6], [6, 16], [0, 20]]); }, q => { flat(q, [[-6, 16], [-6, 5], [-7.6, -7], [-6, -18], [1, -22.6], [8.6, -18], [10, -7], [8, 5], [7.4, 16], [0.6, 19.6]]); }));
const ribs = (q, s, n = 5, o = { cut: 0.2 }) => { for (const b of bars(SOLE[s], n, -21, 3)) flat(q, b, o); for (const b of bars(HEEL[s], 2, 8, 18)) flat(q, b, o); };
// one boot, and one sock with a toe through it
mark('oneboot', 66, h => pair(h, q => ribs(q, 'l'), q => { q.flat([[-4.6, 15], [-5.4, 8], [-3.4, 1], [-4, -5], [-7, -11], [-4, -16], [3, -16.6], [8, -11], [7.4, -4], [4.4, 2], [5.4, 9], [4.4, 15.4], [0, 18]], DAMP, { cut: 0.4, tk: 0.4 }); flat(q, ell(-4.4, -20.6, 3, 3.8, -10, 11)); }));
// five spikes and a heel
mark('golfer', 68, h => pair(h, ...['l', 'r'].map(s => q => { dotted(q, SOLE[s], s === 'l' ? [[-3.4, -15.4], [2.6, -14.6], [-4, -8.4], [2.4, -7.6], [-0.6, -2]] : [[-1.6, -15], [4, -15.4], [-2, -8], [4, -8.6], [1.4, -2.4]]); flat(q, HEEL[s]); })));
mark('cones', 67, h => pair(h, q => ribs(q, 'l', 4), q => ribs(q, 'r', 4)));
mark('cowboy', 69, h => pair(h, q => { flat(q, [[-5.6, 3], [-7.4, -6], [-5.4, -15], [-0.6, -25, 1], [4.6, -15], [6, -6], [5, 3]]); flat(q, [[-4.4, 9], [4.6, 8.4], [5, 15], [0, 18], [-4.8, 15.4]]); }, q => { flat(q, [[-5, 3], [-6, -6], [-4.4, -15.4], [1, -25.4, 1], [5.6, -15], [7.4, -6], [5.8, 3]]); flat(q, [[-4.6, 8.4], [4.6, 9], [4.8, 15.6], [0.2, 18.2], [-4.8, 15]]); }));
mark('satin', 70, h => { const f = (q, m) => { flat(q, [[-4, 1], [-5 - m, -6], [-3, -13], [0.4 + m, -17], [3.4, -12], [4.6 + m, -6], [3.6, 1]]); flat(q, ell(0, 8.6, 2.2, 2.4, 0, 10)); }; f(h.at(22, 40, 1, -8), 0); f(h.at(41, 31, 1, 6), 0.6); });
// a new pair: every bar is in two halves, and they meet in an arrow
mark('explorer', 71, h => pair(h, ...['l', 'r'].map(s => q => { for (const [pts, n, a, b] of [[SOLE[s], 4, -20, 2], [HEEL[s], 2, 8.6, 17.6]]) for (const [A, B, E, G] of bars(pts, n, a, b)) { const m = (A[0] + B[0]) / 2, d = 1.8; flat(q, [[A[0], A[1] + d, 1], [m - 0.8, A[1] - 0.4, 1], [m - 0.8, G[1] - 0.4, 1], [G[0], G[1] + d * 0.6, 1]], { cut: 0 }); flat(q, [[m + 0.8, B[1], 1], [B[0], B[1] + d, 1], [E[0], E[1] + d * 0.6, 1], [m + 0.8, E[1], 1]], { cut: 0 }); } })));
// and these have been up a great many mountains: only the rim is left, and a bit in the middle
mark('climber', 72, h => pair(h, ...['l', 'r'].map(s => q => { for (const [pts, x, y, k] of [[SOLE[s], s === 'l' ? -0.8 : 0.9, -9, 0.58], [HEEL[s], 0.2, 12, 0.5]]) { const P = K.curve(pts, true, 1).map(p => [p[0], p[1]]), I = P.map(p => [x + (p[0] - x) * k, y + (p[1] - y) * (k + 0.12)]).reverse(); q.flat([...P, P[0], I[I.length - 1], ...I], MUD, { raw: 1, cut: 0, tk: 0.4 }); } flat(q, [[-3, -13], [3, -13.6], [3.4, -7], [-2.6, -6]]); })));
// felt does not leave much: large, round, and a seam across
mark('felt', 73, h => pair(h, ...['l', 'r'].map(s => q => { const m = s === 'l' ? -1 : 0; flat(q, [[-8 + m, 1], [-10.4 + m, -8], [-7.6 + m, -19], [0, -23.4], [8, -18.6], [10 + m, -8], [8, 0.4]], { cut: 0.5 }); flat(q, [[-7.6 + m, 3.4], [7.6, 2.8], [8, 12], [4.6, 19], [-3.6, 19.4], [-7.8, 12]], { cut: 0.5 }); })));
// a sheet of mud with holes in it: round each hole the outline goes in and out again through a cut so thin that nobody sees it
function dotted(q, pts, holes) { const P = K.curve(pts, true, 1).map(p => [p[0], p[1]]); let out = P; for (const [x, y] of holes) { let b = 0, d = 1e9; out.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; b = i; } }); const a = Math.atan2(out[b][1] - y, out[b][0] - x), c = []; for (let i = 0; i <= 12; i++) { const t = a - i / 12 * Math.PI * 2; c.push([x + Math.cos(t) * 1.7, y + Math.sin(t) * 1.7]); } out = [...out.slice(0, b + 1), ...c, ...out.slice(b)]; } q.flat(raw(out, { cut: 0 }), MUD, { raw: 1, cut: 0, tk: 0.4 }); }
})(typeof self !== 'undefined' ? self : globalThis);
