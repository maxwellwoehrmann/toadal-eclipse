/* Toadal Eclipse: the crowd.
   What they do when nothing is happening. Somebody yawns, and somebody else catches it. One goes to sleep on the next one. One goes
   for a fly, and there is no fly there. It is rare and small and makes no sound, and it stops at once if there is anything better
   to look at. Nothing here changes what anybody catches. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    { oval } = TE.draw,
    { LOOKS } = TE.toads,
    { shut, shows, watch, face } = TE.arrivals;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
  const S = () => TE.game.state,
    away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Whoever is at it just now: q.mood = { kind, t, ... }.
  const M = (TE.crowd = { on: [], wait: 9, bag: [], begin, MOODS: null });
  const ALOOF = { surinam: 1, spadefoot: 1, purple: 1, clawed: 1, axolotl: 1, wood: 1 }; // no neck, no mouth, in a block of ice, or not interested
  const free = q =>
    !q.mood && !q.show && !q.dropY && !q.up && !q.on && !q.home && !q.away && !(q.happy > 0) && !ALOOF[q.id] && !V.toads.some(o => o.on === q);
  const idle = () => V.toads.filter(free);
  const near = (q, list) => list.reduce((a, o) => (o !== q && away(o, q) < (a ? away(a, q) : V.U * 0.42) ? o : a), null);
  const quiet = () =>
    !shut() &&
    !shows.length &&
    !(V.big > 0) &&
    !V.belch &&
    !V.carry &&
    !V.lookAt &&
    !S().buffs.dance &&
    !(TE.moments.now || TE.moments.bye || TE.moments.wipe) &&
    !(TE.guests && TE.guests.now);
  function begin(q, kind, o) {
    q.mood = { kind, t: 0, was: 0, ...o };
    M.on.push(q);
    return true;
  }
  // No longer at it. startled: and would like it to be known that they were awake the whole time.
  function end(q, startled) {
    const m = q.mood;
    if (!m) return;
    q.mood = null;
    if (m.held) q.busy = 0;
    if (m.fly) m.fly.spoken = false;
    if (m.on && m.on.mood && m.on.mood.of === q) m.on.mood = null;
    if (!startled || V.calm) return;
    q.sqv = -8;
    q.blinkT = 0;
    watch(q, q.x - V.U, q.y - V.U * 0.2, 0.45);
    V.after(0.45, () => watch(q, q.x + V.U, q.y - V.U * 0.2, 0.5));
  }

  // Each says false if nobody can do it just now.
  M.MOODS = {
    yawn() {
      const q = pick(idle());
      return !!q && begin(q, 'yawn', { left: 2 + Math.floor(Math.random() * 4), had: [q] });
    },
    // One leans on another, and is gone. The other one does not move, out of politeness.
    lean() {
      const list = idle(),
        pairs = [];
      for (const a of list)
        for (const b of list) {
          const d = Math.abs(a.x - b.x) / a.size;
          if (a !== b && d > 0.6 && d < 1.45 && Math.abs(a.y - b.y) < a.size * 0.4 && Math.abs(a.size - b.size) < a.size * 0.4) pairs.push([a, b]);
        }
      const [a, b] = pick(pairs.filter(p => p[0] !== M.last)) || [];
      if (!a) return false;
      const d = Math.sign(b.x - a.x);
      M.last = a; // and next time it is somebody else's shoulder
      return begin(a, 'lean', { d, on: b, secs: rnd(5, 8) }) && begin(b, 'leant', { d, of: a });
    },
    // It goes across the pond like a small wind.
    blinks() {
      const d = Math.random() < 0.5;
      for (const q of [V.hero, ...V.toads]) V.after((d ? 1 - q.x / V.W : q.x / V.W) * 0.8, () => q.mood || (q.blinkT = 0.16));
    },
    // The fly was there a moment ago.
    miss() {
      const p = V.ptr,
        flies = V.flies.filter(f => V.plain(f) && !f.still && f.grow >= 1 && !(p.in && away(f, p) < V.U * 0.25)),
        list = idle().filter(q => q.id !== 'goliath');
      for (let i = 0; i < 9 && flies.length; i++) {
        const fly = pick(flies),
          q = near(fly, list);
        if (q) return (fly.spoken = begin(q, 'miss', { fly }));
      }
      return false;
    },
    nap() {
      const q = pick(idle());
      return !!q && begin(q, 'nap', { secs: rnd(7, 11), k: rnd(0.8, 1.2) });
    },
    // Two of them notice each other at the same moment.
    glance() {
      const list = idle(),
        q = pick(list),
        o = q && near(q, list);
      if (!o) return false;
      const d = q.x < o.x ? V.U : -V.U;
      watch(q, ...face(o), 1.3);
      V.after(0.35, () => watch(o, ...face(q), 1));
      V.after(1.4, () => {
        watch(q, q.x - d, q.y - V.U * 0.3, 1.1);
        watch(o, o.x + d, o.y - V.U * 0.3, 1.1);
      });
    },
    // The one in the mud has a look, with the one eye, to see what year it is.
    peek() {
      const q = V.toads.find(q => q.id === 'spadefoot' && !q.show && !q.mood && q.rise === undefined);
      return !!q && !(V.mudK > 0.1) && begin(q, 'peek', { side: Math.random() < 0.5 ? 0 : 1 });
    }
  };
  // What happens when, while they are at it. True means that it is over.
  const GOING = {
    yawn(q, m, t) {
      // It is catching. If you have not done anything for a while, it can get as far as you.
      if (m.left > 0 && m.was < 0.75 && t >= 0.75) {
        const list = idle();
        if (S().quiet > 6 && !V.hero.mood) list.push(V.hero);
        const o = near(q, list.filter(o => !m.had.includes(o)));
        if (o) begin(o, 'yawn', { left: m.left - 1, had: m.had }) && m.had.push(o);
      }
      return t > 1.75;
    },
    lean: (q, m, t) => t > m.secs && 'startled',
    leant: () => false,
    miss(q, m, t) {
      const f = m.fly;
      if (t < 1.1) {
        if (f.dead || f.held || f.leaving) return true;
        watch(q, f.x, f.y, 0.2);
      } else if (m.was < 1.1) {
        q.busy = 0;
        V.shoot(q, { x: f.x - f.vx * 0.09, y: f.y + V.U * 0.05, dead: true }, { w: 0.85, hold: 0.07 });
        f.vx += (Math.sign(f.vx) || 1) * V.U * 0.25;
        f.vy -= V.U * 0.18;
        const o = near(q, idle());
        if (o) V.after(0.4, () => watch(o, ...face(q), 1.2));
      }
      if (m.was < 1.75 && t >= 1.75) watch(q, q.x + (Math.random() < 0.5 ? -1 : 1) * V.U, q.y - V.U * 0.5, 1); // that did not happen
      return t > 2.9;
    },
    nap(q, m, t) {
      const nose = { x: q.x, y: q.y - q.size * 0.6 },
        woken = t > 4 && V.flies.some(f => !f.dead && away(f, nose) < q.size * 0.6);
      if (t < m.secs && !woken) return false;
      const [x, y, r] = bubble(q);
      V.burst(x, y - r, 4, ['#e8fbf2', '#cfeeee'], 0.35, 0.7);
      return 'startled';
    },
    peek: (q, m, t) => t > 2.4
  };
  const ASLEEP = { nap: 1, lean: 1 };
  function step(dt) {
    const ok = quiet();
    for (const q of M.on) {
      const m = q.mood;
      if (!m) continue;
      m.was = m.t;
      m.t += dt;
      // somebody who is busy with this does not go for flies
      if (ASLEEP[m.kind] || (m.kind === 'miss' && (m.t < 1.1 || m.t > 1.55))) q.busy = m.held = 0.05;
      const gone = q.hero ? q.busy > 0 || V.whip : !V.toads.includes(q) || q.up || q.dropY || q.on || q.happy > 0,
        over = !ok || gone || GOING[m.kind](q, m, m.t);
      if (over) end(q, over === 'startled');
    }
    if (M.on.length) M.on = M.on.filter(q => q.mood);
    if (!ok || M.on.length || V.toads.length < 5 || (M.wait -= dt) > 0) return;
    M.wait = rnd(6, 13);
    if (!M.bag.length) {
      M.bag = ['blinks', 'glance', 'peek'];
      const D = TE.game.derived;
      if (!V.calm && !(D.x('all.ice') > 1)) M.bag.push('yawn', 'lean', 'nap', ...(D.night ? ['nap', 'yawn', 'lean'] : ['miss', 'miss', 'glance']));
      M.bag.sort(() => Math.random() - 0.5);
    }
    if (M.MOODS[M.bag.pop()]() === false) M.wait = 1.5;
  }

  // How it looks.
  const LOOK = {
    yawn(q, m, P, t) {
      const k = Math.min(soft(ramp(t, 0.1, 0.6)), 1 - soft(ramp(t, 1.1, 1.4)));
      P.open = Math.max(P.open, 0.95 * k);
      P.blink = Math.max(P.blink, ramp(t, 0.3, 0.5) * (1 - ramp(t, 1.35, 1.5)));
      P.squash -= 0.75 * k;
      P.puff *= 1 - k;
    },
    nap(q, m, P, t) {
      const k = ramp(t, 0, 1.8);
      doze(P, t, k, k < 1 ? 0.3 * Math.abs(Math.sin(t * 5)) : 0); // it nods, twice, and then it has gone
    },
    lean(q, m, P, t) {
      doze(P, t, ramp(t, 0, 1.2), 0);
      P.lean = (P.lean || 0) + m.d * 0.36 * soft(ramp(t, 0.7, 2)) * (1 + 0.05 * Math.sin(t * 1.9));
    },
    leant(q, m, P, t) {
      const k = t < 1.8 ? 0 : bump(t % 4.4, 1.6, 3.4); // out of the corner of its eye
      P.lean = (P.lean || 0) + m.d * 0.1 * soft(ramp(t, 1.4, 2));
      P.look = { x: lerp(P.look.x, -m.d, k), y: lerp(P.look.y, -0.2, k) };
    },
    miss(q, m, P, t) {
      if (t < 1.1 || t > 1.6) P.open = 0;
      if (t < 1.1) P.squash += 0.5 * soft(ramp(t, 0.5, 0.95)) * (1 - ramp(t, 1.02, 1.1));
    },
    peek(q, m, P, t) {
      const lid = 1 - ramp(t, 0.1, 0.3) + ramp(t, 2, 2.15);
      P.wink = m.side ? [1, lid] : [lid, 1];
    }
  };
  function doze(P, t, k, nod) {
    P.blink = Math.max(P.blink, soft(k) - nod);
    P.open = 0;
    P.puff *= 0.4;
    P.squash = P.squash * 0.6 + 0.22 * k + Math.sin(t * 1.9) * 0.1 * k;
  }
  // It has a bubble at its nose. It is very peaceful.
  function bubble(q) {
    const t = q.mood.t - 1.9,
      k = q.size / 100,
      y = LOOKS[q.id].mouth ? LOOKS[q.id].mouth.y : -56,
      r = q.size * 0.19 * q.mood.k * ramp(t, 0, 0.9) * (0.68 + 0.32 * Math.sin(t * 1.9 - 1.2));
    return [q.x + 12 * k + r * 0.7, q.y - q.hop + (y - 9) * k - r * 0.75, r];
  }
  function draw(c) {
    for (const q of M.on) {
      if (!q.mood || q.mood.kind !== 'nap') continue;
      const [x, y, r] = bubble(q);
      if (r < 0.8) continue;
      oval(c, x, y, r, r);
      c.fillStyle = 'rgba(196,234,240,.72)';
      c.fill();
      c.lineWidth = Math.max(1, r * 0.14);
      c.strokeStyle = 'rgba(28,86,88,.8)';
      c.stroke();
      oval(c, x + r * 0.35, y - r * 0.4, r * 0.26, r * 0.2, 0.6);
      c.fillStyle = '#fff';
      c.fill();
    }
  }

  V.join('step', step);
  V.join('pose', (q, P) => {
    if (q.mood) LOOK[q.mood.kind](q, q.mood, P, q.mood.t);
  });
  V.join('middle', draw);
})(typeof window !== 'undefined' ? window : globalThis);
