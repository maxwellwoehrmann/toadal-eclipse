/* ODD FLIES, second half: what they share. A bot, a robber, a soldier, a dance fly, a stone, the time, a lord, one from space and a star.
   Three of them are ordinary flies in somebody else's clothes (robber, soldier, space): those are coats, as in flies.js, and have all its poses. The others are cut anew,
   as the first half was (odd-a-0.js, ODDA): the thing itself, with the family's eyes, wings and legs.
     fly.<who>.<pose>       arms right left caught, three wing beats; frame = step * 3 + beat for whoever does something by itself (the lamp of the bot, the mirrors of the ball)
     fly.<who>.far.<pose>   the small cut
   space and star fly about among the ordinary ones, so they sit and faint as well.                                                                                       */
(function (root) {
'use strict';
const KIT = root.KIT, FK = root.FLYKIT, O = root.ODDA, B = root.ODDB = {};
B.WHO = ['bot', 'robber', 'soldier', 'dance', 'stone', 'time', 'lord', 'space', 'star'];
const SIT = { sit: 1, sitl: 1 }, STILL = { dazed: 1, dazedr: 1, caught: 1 };
B.POSES = { space: ['arms', 'right', 'left', 'up', 'back', 'sit', 'sitl', 'dazed', 'dazedr', 'caught'], star: ['arms', 'right', 'left', 'sit', 'sitl', 'dazed', 'dazedr', 'caught'] };
B.poses = who => B.POSES[who] || ['arms', 'right', 'left', 'caught'];
/* somebody ordinary, dressed up: c is a coat (flies.js), and whatever it wears is in c.wear */
B.dress = (who, c) => { c.name = who; const far = { ...c, ...(c.far || {}) };
  for (const [set, S, sub, q] of [[FK.F, FK.AT, '', c], [FK.G, FK.BT, '.far', far]]) for (const p of [...B.poses(who), ...(sub && who === 'space' ? ['hover'] : [])]) KIT.thing(`fly.${who}${sub}.${p}`, { seed: SIT[p] ? 5 : 8, frames: STILL[p] ? undefined : SIT[p] ? FK.SITS : FK.BEATS, points: S[p].points }, (h, o) => O.lay(h, k => set[p](k, q), { sits: SIT[p] || STILL[p], ...o }));
  KIT.thing('fly.' + who, { seed: 8 }, (h, o) => { const small = o.far || h.px < 50; O.lay(h, k => (small ? FK.G : FK.F).arms(k, small ? far : c), o); }); };
/* somebody cut anew: { pose: [large, small, points, points of the small one, frames] } */
B.enter = (who, poses) => { for (const p in poses) { const [near, far, points, farpoints, frames] = poses[p], fr = frames || (STILL[p] ? undefined : SIT[p] ? FK.SITS : FK.BEATS), sits = SIT[p] || STILL[p];
    KIT.thing(`fly.${who}.${p}`, { seed: SIT[p] ? 5 : 8, frames: fr, points }, (h, o) => O.lay(h, near, { sits, ...o })); if (far) KIT.thing(`fly.${who}.far.${p}`, { seed: SIT[p] ? 5 : 8, frames: fr, points: farpoints || points }, (h, o) => O.lay(h, far, { sits, ...o })); }
  KIT.thing('fly.' + who, { seed: 8, points: poses.arms[2] }, (h, o) => { const small = o.far || h.px < 50; O.lay(h, poses.arms[small && poses.arms[1] ? 1 : 0], o); }); };
// so many steps of it, each with the three beats
B.steps = n => Array.from({ length: n }, (_, step) => [0, 1, 2].map(beat => ({ step, beat }))).flat();
B.steel = '#93a0a8'; B.pale = '#c3cccb'; B.dim = '#5f6f7a'; B.dark = '#12202a'; B.soot = '#26333f';
})(typeof self !== 'undefined' ? self : globalThis);
