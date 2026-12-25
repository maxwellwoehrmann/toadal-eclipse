/* Toadal Eclipse: what the narrator says about boxes, rares, eggs, armies and giga frogs. wire(g) is called by main.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  function wire(g) {
    const say = (t, o) => TE.main.voice(t, { p: 3, ...o }),
      X = TE.data;
    g.on('box', p => p.first && say('Something is floating. It has a lid.', { p: 5 }))
      .on('opened', p => say(`${p.rare.m}. ${X.TIERS[p.rare.t].name}.`, { p: 5 }))
      .on('laid', () => say('There is an egg.'))
      .on('ripe', () => say('The egg is moving.'))
      .on('hatched', p => say(`${p.rare.m}. ${X.TIERS[p.rare.t].name}.`, { p: 5 }))
      .on('army', p => say(`There are ${TE.fmt(p.n)} of them now. They have been talking.`, { p: 4 }))
      .on('giga', () => say('It is one giga frog.', { p: 6 }));
  }
  TE.tales = { wire };
})(typeof window !== 'undefined' ? window : globalThis);
