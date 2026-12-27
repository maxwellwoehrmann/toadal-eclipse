/* FINALE: what the ending needs as a picture. The sky of the ride, the eclipse, the hiccup and the ground are cut live (js/paper-end.js), because they fill the window.
     end.moon    she from very near, 100 units are her radius: asleep; one look down at whoever is there; wide awake, with an "oh"; and without a face, for the eclipse.
                 The same paper, lids and mouth as in things/moon.js, in one piece, because she is twice as large here as anywhere else */
(function (root) {
'use strict';
const KIT = root.KIT, T = KIT.THINGS, put = (h, id, arg) => { const t = T[id]; t.draw(h.at(0, 0, 1, 0, { seed: t.seed }), { ...t.arg, ...arg }); };
KIT.thing('end.moon', { box: [-110, -106, 108, 110], seed: 12, frames: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 3 }] }, (h, o) => {
  const n = o.n || 0, M = root.MOONS, eye = (s, look) => put(h, 'moon.eye.' + s, n ? { look: M.LOOKS[look], wide: n === 2 ? 1 : 0 } : { shut: 1 });
  put(h, 'moon.disc', { of: 'night' }); if (n === 3) return;
  eye('l', 2); eye('r', 1); put(h, 'moon.mouth', n === 2 ? { oh: 1 } : {});
});
})(typeof self !== 'undefined' ? self : globalThis);
