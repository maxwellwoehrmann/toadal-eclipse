/* Toadal Eclipse: the band.
   What the pond tells the sound, and what everybody does in time with it: throats, stamping, a newcomer's first bar, a drip that makes a ring.
   There is no sound made here, and nothing here changes a number. With the sound off they still keep time. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    A = TE.audio,
    V = TE.scene,
    X = TE.data;
  if (TE.band) return; // one band is enough
  let g = null,
    S,
    D,
    wait = 0,
    under = false, // in the egg
    taps = 0,
    hatched = false,
    fresh = null, // somebody new, who has not said anything yet
    greet = null, // somebody else, who would like to say hello
    met = -9,
    looked = null;
  const ending = () => TE.finale && TE.finale.on;
  Object.assign(A.SFX, A.CROAK); // powers.js decides when it croaks, and sounds.js how

  /* ---------- what it is like out there ---------- */
  function listen() {
    if (!g) return;
    const c = {},
      n = S.streak.n,
      egg = !!S.flags.egg;
    if (egg)
      c.common = 1; // that is Gerald. He said that he would wait
    else
      for (const q of X.TOADS) {
        c[q.id] = D.toad[q.id].n || (S.giga[q.id] ? 1 : 0); // a giga frog sings for all of them
        if (V.leaving && !V.toads.some(t => t.id === q.id && !t.left && !t.gone)) c[q.id] = 0; // as each kind leaves, so does its part
      }
    if (c.purple && !(D.toad.purple.total > 0)) c.purple = 0; // it only says anything when it is up
    if (S.golden && !egg && !ending()) c.golden = S.golden;
    Object.assign(A.state, {
      counts: c,
      night: D.night || egg ? 1 : 0,
      rain: V.rainK,
      pond: S.pond,
      egg: egg ? 1 : 0,
      leaving: V.leaving ? 1 : 0,
      bare: S.life.caught < 40 && !S.life.metas ? 1 : 0,
      saucy: TE.names.saucy(S.name) && !egg && !V.leaving && !ending(), // what they have to say at the end they say themselves
      // a long streak, and only while you are at it: stop for three seconds and so do they
      heat: S.quiet < 3 && S.streak.left > 0 && !egg && !V.leaving && !ending() ? (n >= 250 ? 3 : n >= 100 ? 2 : n >= 25 ? 1 : 0) : 0
    });
    A.light = V.W < 500 || !!V.slow;
    if (!A.running()) A.place(S.pond);
    if (egg !== under) sink(egg);
    // each tap on the egg lets in a bit more of the outside
    const now = egg && V.egg ? V.egg.n || 0 : 0;
    if (now > taps) A.lid([1200, 2200, 3600][Math.min(now, 3) - 1], 2, 0.03);
    taps = now;
  }
  // Whatever it looks like, and however you got there, being an egg is being under water. Coming out, it all arrives in a quarter of a second.
  // Then there is you, and Gerald, and after that only the water, until you catch something.
  function sink(down) {
    under = down;
    if (down) {
      A.lid(700, 4, 0.45);
      A.hold(1.6);
      return;
    }
    A.lid();
    A.hold(16);
    A.sfx('born', { body: S.body });
    hatched = true;
    V.after(0.5, () => {
      V.hero.puffTo = 1;
      V.hero.puffT = 0.2;
    });
    V.after(1.5, () => {
      const q = V.toads.find(q => q.id === 'common');
      if (!q) return;
      V.puffUp('common', 0.2);
      V.hop(q, 0.5);
    });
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
  const when = (at, fn) => V.after(A.until(at), fn);
  // Everybody's feet at once: up a little, and down. The longer the streak the harder. Four of them make a ring.
  function stamp(at, v) {
    const how = (6 + 2 * A.state.heat) * v,
      all = k => {
        if (V.calm || V.only) return;
        for (const q of V.toads) if (!q.dropY && !q.hop && !(q.busy > 0)) q.sqv += how * k;
        if (!(V.hero.busy > 0)) V.hero.sqv += how * k * 0.5;
      };
    when(at - 0.09, () => all(-0.6));
    when(at, () => {
      all(1);
      if (V.calm || V.only) return;
      const list = V.toads.filter(q => !q.on && !q.up && !q.away);
      for (let i = 0; i < 4 && list.length; i++) {
        const q = list[Math.floor(Math.random() * list.length)];
        V.ripple(q.x, q.y, q.size * 0.55);
      }
    });
  }
  function hops(at) {
    when(at, () => {
      if (!V.calm && !V.only) for (const q of V.toads) V.hop(q, 0.35);
    });
  }
  // Something has fallen in, on the side that it was heard on.
  function drop(what, pan, at) {
    when(at, () => {
      if (V.only) return;
      const x = V.W * (0.5 + pan * 0.55);
      if (what === 'ball') V.splash(x, V.waterY(0.45), V.U * 0.07);
      else V.ripple(x, V.waterY(Math.random() * 0.8), V.U * 0.035);
    });
  }

  /* ---------- somebody new ---------- */
  // Once they have landed, everybody stops and looks, and they get one bar to themselves. Not two people in eight seconds.
  function meet(p) {
    if (p.before || (p.auto && !p.first) || !A.SOLO[p.id] || V.only || ending() || V.t - met < 8) return false;
    met = V.t;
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
    if (V.only || V.leaving || ending() || fresh.t > 7) return void (fresh = null);
    const q = V.toads.find(q => q.id === fresh.id);
    if (fresh.t < 0.3 || (q && (q.dropY || q.away || q.up || q.show || q.hidden))) return;
    const s = A.solo(fresh.id);
    fresh = null;
    if (!q || V.lookAt) return;
    looked = { at: TE.toads.at(q, 'face'), till: V.t + (s ? A.until(s.till) : 2.5) };
    V.lookAt = looked.at;
  }

  /* ---------- who gets told about what ---------- */
  function wire() {
    g = TE.game;
    S = g.state;
    D = g.derived;
    under = !!S.flags.egg;
    A.listen = listen;
    A.onCroak = (id, at) => when(at, () => V.puffUp(id));
    A.onStamp = stamp;
    A.onHop = hops;
    A.onDrop = drop;
    g.on('catch', () => {
      if (hatched) A.resume(0.9);
      hatched = false;
    })
      .on('odd', p => {
        // the one that is on your tongue, or on its way out of the web
        const f = V.flies.find(f => f.special && f.type === p.type && f.held) || V.whip;
        if (p.byHand) A.sfx('got', { type: p.type, luck: p.luck, pan: f ? (f.x / V.W) * 1.2 - 0.6 : -0.5 });
      })
      .on('toad', p => {
        if (!p.gift && !meet(p) && !p.auto) greet = { id: p.id, n: p.n };
      })
      .on('milestone', p => {
        // twice as much is sung by the same people, so that will do for hello, and a newcomer waits for the end of it
        if (greet && greet.id === p.id) greet = null;
        if (fresh && fresh.id === p.id) fresh.t = -1.1;
      })
      .on('hat', () => ending() || A.sfx('hat'))
      .on('ach', (a, loud) => loud === false || ending() || A.sfx('wart'));
    listen();
  }
  V.join('step', dt => {
    if (g !== TE.game) wire();
    if ((wait -= dt) < 0) {
      wait = 0.2;
      listen();
    }
    if (greet) A.sfx('hello', greet);
    greet = null;
    stepNew(dt);
  });
  TE.band = { listen, meet };
})(typeof window !== 'undefined' ? window : globalThis);
