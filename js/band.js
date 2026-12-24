/* Toadal Eclipse: the band.
   What the pond tells the sound, and what everybody does in time with it: throats, stamping, a newcomer's first bar, a drip that makes a ring.
   There is no sound made here, and nothing here changes a number. With the sound off they still keep time. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    A = TE.audio,
    V = TE.scene,
    X = TE.data;
  let g = null,
    S,
    D,
    wait = 0,
    fresh = null, // somebody new, who has not said anything yet
    looked = null;
  const ending = () => TE.finale && TE.finale.on;

  /* ---------- what it is like out there ---------- */
  function listen() {
    const c = {},
      n = S.streak.n;
    if (S.flags.egg)
      c.common = 1; // that is Gerald. He said that he would wait
    else
      for (const q of X.TOADS) {
        c[q.id] = D.toad[q.id].n;
        if (V.leaving && !V.toads.some(t => t.id === q.id && !t.left)) c[q.id] = 0; // as each kind leaves, so does its part
      }
    if (c.purple && !(D.toad.purple.total > 0)) c.purple = 0; // it only says anything when it is up
    if (S.golden && !S.flags.egg && !ending()) c.golden = S.golden;
    Object.assign(A.state, {
      counts: c,
      night: D.night || S.flags.egg ? 1 : 0,
      rain: V.rainK,
      pond: S.pond,
      egg: S.flags.egg ? 1 : 0,
      // a long streak, and only while you are at it: stop for three seconds and so do they
      heat: S.quiet < 3 && S.streak.left > 0 && !V.leaving && !ending() ? (n >= 250 ? 3 : n >= 100 ? 2 : n >= 25 ? 1 : 0) : 0
    });
    A.light = V.W < 500 || !!V.slow;
    if (!A.running()) A.place(S.pond);
  }
  // How many more stretches until there is something new to lick.
  A.toGo = () => {
    if (!g) return 5;
    const next = g.ladder[S.run.marks],
      to = Math.min(next ? next.m : Infinity, D.reach < g.moonM() ? g.moonM() : Infinity);
    return isFinite(to) ? Math.max(0, Math.ceil(Math.log(to / D.reach) / Math.log(D.ratio) - 1e-6)) : 0;
  };

  /* ---------- in time ---------- */
  // The sound is planned a quarter of a second ahead, so whatever goes with it waits until it can be heard.
  const when = (at, fn) => V.after(Math.max(0, A.until(at)), fn);
  A.onCroak = (id, at) => when(at, () => V.puffUp(id));
  // Everybody's feet at once. Four of them make a ring.
  A.onStamp = (at, v) =>
    when(at, () => {
      if (V.calm || V.only) return;
      for (const q of V.toads) if (!q.dropY && !q.hop) q.sqv += 2.6 * v;
      if (!V.hero.busy) V.hero.sqv += 1.6 * v;
      const list = V.toads.filter(q => !q.on && !q.up && !q.away);
      for (let i = 0; i < 4 && list.length; i++) {
        const q = list[Math.floor(Math.random() * list.length)];
        V.ripple(q.x, q.y, q.size * 0.3);
      }
    });
  A.onHop = at =>
    when(at, () => {
      if (!V.calm && !V.only) for (const q of V.toads) V.hop(q, 0.35);
    });
  A.onDrop = (what, pan, at) =>
    when(at, () => {
      if (V.only) return;
      const x = V.W * (0.5 + pan * 0.55),
        y = V.waterY(what === 'ball' ? 0.45 : Math.random() * 0.8);
      if (what === 'ball') V.splash(x, y, V.U * 0.07);
      else V.ripple(x, y, V.U * 0.035);
    });

  /* ---------- somebody new ---------- */
  // Everybody stops and looks. They get one bar.
  function meet(p) {
    if (p.gift || p.before || (p.auto && !p.first) || !A.SOLO[p.id] || V.only || ending()) return false;
    fresh = { id: p.id, t: 0 };
    return true;
  }
  function stepNew(dt) {
    if (looked && V.t > looked.till) {
      if (V.lookAt === looked.at) V.lookAt = null;
      looked = null;
    }
    if (!fresh) return;
    fresh.t += dt;
    const q = V.toads.find(q => q.id === fresh.id);
    if (V.only || ending() || fresh.t > 5) return void (fresh = null);
    if (fresh.t < 0.3 || (q && (q.dropY || q.hidden || q.away || q.up))) return; // once they have landed
    const s = A.solo(fresh.id);
    fresh = null;
    if (!s || !q || V.lookAt) return;
    looked = { at: { x: q.x, y: q.y - q.size * 0.6 }, till: V.t + A.until(s.till) };
    V.lookAt = looked.at;
  }

  function step(dt) {
    if (g !== TE.game) {
      g = TE.game;
      S = g.state;
      D = g.derived;
      g.on('toad', p => {
        if (!meet(p) && !p.auto) A.sfx('hello', { id: p.id, n: p.n });
      })
        .on('hat', () => A.sfx('hat'))
        .on('ach', (a, loud) => loud !== false && A.sfx('wart'));
      listen();
    }
    if ((wait -= dt) < 0) {
      wait = 0.2;
      listen();
    }
    stepNew(dt);
  }
  V.join('step', step);
  TE.band = { listen, meet };
})(typeof window !== 'undefined' ? window : globalThis);
