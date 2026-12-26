/* ODD FLIES, first half: every one is a real insect whose name has been taken at its word. A house fly is a house.
   What makes a fly of it is the family's: the red eyes under their dark caps, the wings, the legs (FLYKIT, flies.js). Everything else is the thing itself.
   Units: 100 = the argument size of drawFly = from wing tip to wing tip, (0, 0) is the middle of the body and stays there in every pose, for touch goes by it.
     fly.<who>            the portrait: large with everything, under 50 px the small cut
     fly.<who>.<pose>     arms (facing us) right left: three wing beats each; caught: one picture. right and left are two cuts, not one turned round
     fly.<who>.far.<pose> the small cut: few pieces, thick legs, eyes a third larger
   who: house horse fruit butter dragon fire may crane. One file for two of them: odd-a-1.js ..
   This file is what they share. (odd-a-0, because the kit loads by the alphabet)                                                                                                             */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, KIT = root.KIT, FK = root.FLYKIT, { ell, band, D } = K, { up } = FK, O = root.ODDA = {};
O.WHO = ['house', 'horse', 'fruit', 'butter', 'dragon', 'fire', 'may', 'crane']; O.DARK = '#12202a'; O.RED = '#c93d26'; O.RUST = '#8e2417';
/* laid as a fly is laid: bare (no shadow outside its outline; so they are baked), or with its shadow a good way below. An odd one reaches further than a fly does: r */
O.lay = (h, f, o = {}) => { const q = h.at(0, 0, 1, 0, { beat: o.beat || h.beat || 0, step: o.step || h.step || 0 }), fn = k => f(k, o); if (o.bare) return FK.bare(q, fn); if (!o.sits) q.cast(fn, o.high || 3.4 + h.k * 7, { r: 96, a: 0.36, steps: h.k > 0.7 ? 2 : 1 }); return fn(q); };
/* who, { pose: [large, small, points of the large one, points of the small one, frames] } */
O.enter = (who, poses) => { for (const p in poses) { const [near, far, points, farpoints, frames] = poses[p], fr = frames || (p === 'caught' ? undefined : FK.BEATS);
    KIT.thing(`fly.${who}.${p}`, { seed: 8, frames: fr, points }, (h, o) => O.lay(h, near, o)); if (far) KIT.thing(`fly.${who}.far.${p}`, { seed: 8, frames: fr, points: farpoints || points }, (h, o) => O.lay(h, far, o)); }
  KIT.thing('fly.' + who, { seed: 8, points: poses.arms[2] }, (h, o) => { const small = o.far || h.px < 50; O.lay(h, poses.arms[small && poses.arms[1] ? 1 : 0], o); }); };
/* nine pictures: three of whatever it does by itself (the mane, the flame), each with three beats of the wings. frame = step * 3 + beat */
O.NINE = [0, 1, 2].flatMap(step => [0, 1, 2].map(beat => ({ step, beat })));
O.eyes = (h, a, b, cap, o = {}) => { const c = { E: o.E, R: o.R, K: o.K }; FK.eye(h, c, a[0], a[1], a[2], cap[0], { rot: o.rot ? o.rot[0] : -6, tall: o.tall }); FK.eye(h, c, b[0], b[1], b[2], cap[1], { rot: o.rot ? o.rot[1] : 6, tall: o.tall }); };
O.eye = (h, x, y, r, cap, o = {}) => FK.eye(h, { E: o.E, R: o.R, K: o.K }, x, y, r, cap, o);
O.wings = (h, o) => FK.wings(h, o);
O.leg = (h, list, w = 4.8, col) => { for (const q of list) FK.leg(h, { K: col }, q, w); };
O.on = (h, P, list) => h.on(P, () => { for (const [pts, col, o] of list) h.flat(pts, col, o || {}); });
O.snout = (h, x, y, k = 1) => h.at(x, y, k).piece([[-3, -7, 1], [3, -7, 1], [2.6, -2], [5, 1], [0, 3], [-5, 1], [-2.4, -2]], O.DARK, { v: 0.1, lift: up(h, 1), edge: 0.5, ek: 0.25, tk: 0.2 });
/* it knows that it is over: the eyes of the approved one (kit/cut/fly.js, caught). disc: how much of the eye is white, look: where it looks, brow: 1 or -1 which end hangs, 0 none */
const BROW = [[-1.02, -0.86], [-0.74, -1.2], [-0.2, -1.5], [0.4, -1.72], [0.78, -1.6], [0.66, -1.36], [0.2, -1.24], [-0.36, -1.02], [-0.78, -0.78]];
O.fright = (h, x, y, r, disc, look, brow, o = {}) => { const e = h.piece(ell(x, y, r, r * 1.05, 0, 20), o.E || O.RED, { v: 0.12, lift: up(h, 1.2), edge: 0.6, ek: 0.35, cut: 0.4, turn: 20, soft: 0.42, amp: 0.2, tk: 0.3 });
  h.on(e, () => h.flat([[x - r * 1.4, y + r * 0.2], [x - r * 0.62, y + r * 0.66], [x + r * 0.3, y + r * 0.84], [x + r * 1.4, y + r * 0.66], [x + r * 1.4, y + r * 1.6], [x - r * 1.4, y + r * 1.6]], o.R || O.RUST, { tk: 0.2 }));
  const w = h.piece(ell(x + 0.1 * r, y - 0.05 * r, r * disc, r * disc * 1.03, 0, 18), C.lily, { v: 0.25, lift: up(h, 0.5), edge: 0.3, cut: 0, tk: 0.2 }), p = o.pupil || 0.18; h.on(w, () => h.flat(ell(x + (0.1 + look[0]) * r, y + (look[1] - 0.05) * r, r * p, r * p * 1.1, 0, 12), C.black, { flat: 1, cut: 0, tk: 0 }));
  if (brow) h.piece(BROW.map(([a, b]) => [x + a * r * brow, y + b * r + (o.up || 0)]), o.K || O.DARK, { v: 0.14, lift: up(h, 1.4), edge: 0.7, ek: 0.36, tk: 0.2, cut: 0.4 }); };
// the round mouth that goes with it
O.oh = (h, x, y, k = 1) => { const q = h.at(x, y, k); q.piece([[-5.4, -6.6], [0.2, -9.8], [6, -6.6], [6.8, 1], [0.8, 6.6], [-5.8, 1.6]], O.DARK, { v: 0.05, lift: up(h, 1), edge: 0.5, tk: 0.2 }); q.flat([[-3, -4.4], [0.3, -6.4], [3.6, -4.2], [3.8, 0.4], [0.6, 3.4], [-3.2, 0.6]], '#8b2f36', { tk: 0 }); };
})(typeof self !== 'undefined' ? self : globalThis);
