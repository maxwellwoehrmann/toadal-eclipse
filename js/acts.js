/* Toadal Eclipse: abilities, and who shows them.
   The rules (rares.js) say what an ability is worth; the files acts-*.js show it, and play along with whoever used it. Each adds itself:
     TE.acts.add('giga.peeper', { cast(t, done) { ... }, small(p) { ... }, icon(c, r) { ... } })
   or 'verb.storm' and so on, for what comes out of an egg.
     cast(t, done)   show it. t is what g.rares.cast() made (see begin() there): t.time, t.power, t.best, t.mod ... Call done(score) once, 0 to 1.
                     t.told = true before that, if you show what it was worth yourself (it is in castEnd): then nobody else does.
     small(p)        a kind that is grown up does its trick by itself, for a second or two, and nobody has to do anything. p: { kind, n }
     icon(c, r)      for its button: paints in a circle of radius r around (0, 0)
   Whatever has nobody to show it gets a ring on the water. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    list = {};
  const add = (id, o) => (list[id] = Object.assign(list[id] || {}, o)),
    of = t => list[t.verb ? 'verb.' + t.verb : 'giga.' + (t.q.row.id || t.kind)];
  let busy = 0; // until when something large is going on
  V.stage.acts = () => V.t < busy;
  function cast(t) {
    t.mine = true;
    busy = V.t + t.time + 0.5;
    const o = of(t);
    let over = false;
    const done = score => {
      if (over) return;
      over = true;
      busy = Math.min(busy, V.t + 0.5);
      TE.game.rares.settle(t, score);
    };
    if (o && o.cast) return o.cast(t, done);
    for (let i = 0; i < 4; i++) V.after(i * 0.15, () => V.ripple(V.hero.x, V.hero.y, V.U * (0.2 + i * 0.12)));
    TE.audio.sfx('ribbit', { id: t.kind });
    V.after(Math.min(1.2, t.time), () => done(0.5));
  }
  function small(p) {
    if (V.taken('acts')) return;
    const o = list['giga.' + p.kind];
    if (o && o.small) return o.small(p);
    for (const q of V.toads) if (q.id === p.kind) V.hop(q, 0.7);
  }
  function over(p) {
    if (p.n && !p.cast.told) V.pop(V.hero.x, V.hero.y - V.hero.size * 1.5, '+' + TE.fmt(p.n), { size: V.U * 0.07, col: '#ffe27a', life: 1.6 });
  }
  // called by main.js when there is a game
  function wire(g) {
    g.on('cast', cast).on('castEnd', over).on('trick', small);
  }
  TE.acts = { add, list, of, wire };
})(typeof window !== 'undefined' ? window : globalThis);
