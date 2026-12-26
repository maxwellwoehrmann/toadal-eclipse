/* Toadal Eclipse: the first fly that you did not catch yourself.
   Nobody explains this kind of game to a newcomer, so this has to: whoever you have paid for goes on eating without you, and all of it
   is yours. It happens once ever, and it takes about as long as a blink. Every fly hangs where it is, you and Gerald look at the same
   one, and he gets it, with a tongue as thick as yours, and what it was worth goes up to be counted. After that he is one of them.
   The rules know nothing of this. The fly has been paid for before anybody looks up, and all that waits is the count. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio;
  const LOOK = 0.28, // how long they look at it, at the least. The tongue lands on the beat after that: about a third of a second
    GLANCE = 0.12, // and at another one, if you have taken the first from under his nose
    MANNERS = 0.7, // so long he waits for you to finish your mouthful, because nobody can look up while they swallow
    TURN = 4.5, // so long for what is being told just then: who he is, or what you have licked off a price. The count waits a little longer
    PATIENCE = 1.5; // and so long for a good one in the open sky, and then any will do
  const flags = () => TE.game.state.flags, // gerald: he has moved in, and has not caught anything so far
    shut = () => V.only || V.egg || V.leaving;
  let hush = 0, // from the moment he moves in until he catches one nobody talks about anything else, but not for longer than this
    due = null, // his first fly, which has been earned and not been seen yet. tell: how to say so, at last. told: how long he has been listening
    now = null, // the fly they are both looking at, and since when
    out = -9; // until when his tongue is on its way there. Then he is told about, and until then nothing else may begin

  // Not one that is close to your hand. A good one is in the sky, and a little way off, so that everybody can see how far he gets, and
  // not right beside the count, so that what it was worth has some way to go.
  function choose(q) {
    const m = V.mouthOf(q),
      p = V.ptr,
      yours = p.in || V.t - (V.tapT || -9) < 2;
    let best = null,
      bd = 1e9;
    for (const f of V.flies) {
      if (!V.plain(f) || f.still || f.spoken || f.grow < 0.7 || f.x < 12 || f.x > V.W - 12) continue;
      if (yours && Math.hypot(f.x - p.x, f.y - p.y) < V.U * 0.17) continue;
      const far = Math.hypot(f.x - m.x, f.y - m.y) / V.U,
        high = f.y > V.U * 0.15 && f.y < m.y - V.U * 0.06,
        open = far > 0.14 && high && Math.abs(f.x - V.W / 2) < V.W * 0.35 && !(f.x < V.hudW + V.U * 0.1 && f.y < V.hudH + V.U * 0.2),
        d = Math.abs(far - 0.34) + (open ? 0 : 9);
      if (d < bd && (open || due.t > PATIENCE)) {
        bd = d;
        best = f;
      }
    }
    return best;
  }
  function look(q, f, secs) {
    const beat = A.next(secs, 1);
    f.spoken = true; // and nobody else helps themselves to it
    now = { q, f, t: 0, beat, at: beat.wait };
    if (V.calm) return;
    V.hushed = Math.max(V.hushed || 0, V.t + beat.wait);
    q.sqv -= 3;
  }
  const never = f => {
    f.spoken = false;
    now = null;
  };
  const eating = () => V.hero.gulp > 0 || !!V.whip || V.tongues.some(g => g.q === V.hero && !g.over),
    listening = () => TE.ui.showing() || [TE.data.TOAD.common.hello, TE.text.SAY.daisy].some(TE.ui.telling);
  function step(dt) {
    if (hush > 0 && flags().gerald && !V.taken() && ![TE.data.TOAD.common.hello, TE.text.SAY.daisy].some(TE.ui.telling)) {
      hush -= dt;
      TE.ui.hold(0.2);
    }
    if (!due) return;
    if (shut()) return drop();
    due.t += dt;
    if (!now) {
      const q = V.toads.find(q => q.id === 'common' && q.i === 0 && !q.at);
      if (!q || q.busy > 0 || q.dropY || q.up || q.home || q.away) return;
      if (V.noFlies || V.taken()) return; // it can wait until everybody is looking
      if (V.lent || (due.t < MANNERS && eating())) return;
      if (due.told < TURN && listening()) return void (due.told += TE.ui.telling(TE.data.TOAD.common.hello) ? 0 : dt); // who he is comes before what he has done
      const f = choose(q);
      return f && look(q, f, LOOK);
    }
    const { q, f } = now;
    now.t += dt;
    TE.ui.hold(0.2);
    if (q.up || q.away || !V.toads.includes(q)) return never(f);
    if (!V.plain(f)) {
      // you were quicker. There are others
      const g = choose(q);
      return g ? look(q, g, GLANCE) : never(f);
    }
    for (const o of [q, V.hero]) if (!(o.hero && V.tongues.some(g => g.q === o && !g.over))) o.aimAt = { x: f.x, y: f.y, t: V.t + 0.1 };
    const m = V.mouthOf(q),
      fly = Math.min(0.11, 0.045 + (Math.hypot(f.x - m.x, f.y - m.y) / V.U) * 0.05);
    if (now.t >= now.at - fly) lick(q, f, Math.max(0.045, now.at - now.t));
  }
  // How thick a tongue is, next to the others: it goes by the size of whoever it belongs to.
  const thick = q => Math.min(1.2, Math.max(0.42, q.size / (V.U * 0.23)));
  function lick(q, f, secs) {
    const { n, tell } = due,
      late = due.t > 5, // the count has given up waiting for it
      { beat } = now;
    delete flags().gerald; // that was it, whatever happens to the page
    due = now = null;
    out = V.t + secs + 0.15;
    f.held = true;
    (V.ghosts = V.ghosts || []).push({ f, t: V.t }); // if you were just about to tap it, there was another one behind it
    A.sfx('tiny', { id: q.id, at: beat.at, k: 0, pan: q.u * 1.4 - 0.7 });
    V.shoot(q, f, {
      w: thick(V.hero) / thick(q),
      out: secs,
      hold: 0.12,
      quiet: true,
      onHit(g) {
        V.stick(g, f);
        V.hit(f.x, f.y, Math.max(36, V.bang(f)), true);
        A.sfx('lick', { deg: 7, pan: (f.x / V.W) * 1.2 - 0.6 });
        const o = { size: V.U * 0.05, col: '#fff6d6' }, // as large as one of yours, and the same colour
          at = [f.x, V.above(f, o.size)];
        V.after(V.BEAT, () => (late ? V.pop(...at, '+' + TE.fmt(n), o) : tell(...at, o)));
        // tag: if nobody has got round to saying who he is by now, then this will do
        TE.main.voice('Gerald has caught one. He says you can count it.', { p: 5, cue: 1, now: 1, tag: q.id });
      },
      onHome() {
        // and now he would like to know whether you saw that
        const { watch, face } = TE.arrivals;
        q.happy = 0;
        watch(q, ...face(V.hero), 1.1);
        watch(V.hero, ...face(q), 0.9);
        if (!V.calm) V.hop(q, 0.6);
      }
    });
  }
  // It is another life, or there is something much larger going on. The fly counts all the same.
  function drop() {
    if (due) due.tell();
    due = now = null;
    delete flags().gerald;
  }

  /* ---------- hooks ---------- */
  let wired = false;
  V.join('step', dt => {
    if (!wired) {
      wired = true;
      TE.game.on('toad', p => {
        if (!p.first || p.id !== 'common' || p.gift || TE.game.state.life.metas) return;
        flags().gerald = 1;
        hush = 12;
      });
    }
    step(dt);
  });
  const others = V.autoLick;
  V.autoLick = (id, n) => {
    if (id !== 'common' || !flags().gerald || shut()) return others(id, n);
    if (due) V.owed[id] = (V.owed[id] || 0) + n; // one thing at a time
    else due = { n, t: 0, told: 0, tell: TE.ui.owe(n) };
  };
  V.stage.gerald = () => !!now || V.t < out;
})(typeof window !== 'undefined' ? window : globalThis);
