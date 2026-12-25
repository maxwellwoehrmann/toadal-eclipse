/* Toadal Eclipse: the nest. Where the eggs of the rare ones lie in the pond, and how they are laid, kept warm and hatched. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene;
  const spot = i => ({ x: V.hero.x + V.hero.size * (0.62 + i * 0.42), y: V.hero.y + V.hero.size * 0.2, z: V.hero.size * 0.42 });
  V.join('middle', c => {
    if (V.egg || V.only) return;
    TE.game.state.eggs.forEach((e, i) => {
      const p = spot(i);
      TE.eggs.draw(c, e, p.x, p.y, p.z, { t: V.t, ripe: !e.left, squash: e.left ? 0 : Math.sin(V.t * 12) * 0.4 });
    });
  });
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap' || V.egg) return false;
    const i = TE.game.state.eggs.findIndex((e, i) => Math.hypot(x - spot(i).x, y - spot(i).y + spot(i).z * 0.5) < spot(i).z * 0.6);
    if (i < 0) return false;
    const e = TE.game.state.eggs[i];
    e.left > 0 ? TE.game.rares.warm(e.u) : TE.game.rares.hatchEgg(e.u);
    return true;
  });
  TE.nest = { spot };
})(typeof window !== 'undefined' ? window : globalThis);
