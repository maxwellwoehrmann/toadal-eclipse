/* Toadal Eclipse: bets.
   Now and then, while you are busy catching, one of them says that you cannot do something. Nothing happens if you do not. If you
   do, they pay up, one fly at a time, out of their own mouth. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    { oval, TAU } = TE.draw,
    { ONE, at: whereOn } = TE.toads,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)];
  const { secs: PAYS, every: GAP } = TE.data.BETS; // what they pay, in seconds of what the pond makes, and how many seconds of catching there are between two of them
  const g = () => TE.game,
    S = () => TE.game.state,
    D = () => TE.game.derived;
  // A fly that nobody else will touch for the moment.
  const loose = () => V.flies.filter(f => V.plain(f) && !f.still && !f.perch && f.grow > 0.9 && f.y > V.H * 0.12);
  const sitOn = (now, q, dx, dy) => {
    const far = f => Math.hypot(f.x - q.x, f.y - q.y),
      f = pick(
        loose()
          .sort((a, b) => far(a) - far(b))
          .slice(0, 3)
      ); // one that is not far from there, or it takes all day
    if (!f) return false;
    f.past = f.bet = true;
    f.wait = 0;
    f.perch = { q, dx, dy };
    now.fly = f;
  };
  // Keeps the fly of a bet where it is until the bet is over.
  const stays = now => {
    const f = now.fly;
    if (f.still) f.stay = 9;
    else if (!f.perch && !f.dead) sitOn(now, now.sits, now.dx, now.dy);
  };

  /* ---------- what they say you cannot do ---------- */
  // when: may it be said now. say: how he puts it. ears: events that count towards it, each saying how much. watch: every frame, 'won' or 'lost'.
  // soon: before any of the others, because nobody finds these by themselves.
  const BETS = [
    {
      id: 'tongue',
      soon: true,
      secs: 40,
      when: () => !S().flags.b_tongue && g().canLick(),
      say: () => 'bet you cannot pull your own tongue',
      watch: () => (V.whip && V.whip.by && V.whip.len > V.U * 0.2 ? 'won' : '')
    },
    {
      id: 'throw',
      soon: true,
      secs: 40,
      when: () => !S().flags.b_thrown,
      say: () => 'bet you cannot throw me in',
      watch: n => (n.q.away && n.q.away.kind && n.q.away.kind !== 'air' && n.q.away.kind !== 'sit' ? 'won' : ''),
      pays: 'I did say that'
    },
    {
      id: 'head',
      secs: 14,
      when: () => loose().length > 2,
      say: () => 'bet you cannot get the one on my head',
      begin: n => sitOn(n, (n.sits = n.q), (n.dx = 0.02), (n.dy = whereOn(n.q, 'top', ONE, 2).y)),
      watch: n => (n.fly.dead ? 'won' : stays(n))
    },
    {
      id: 'still',
      secs: 40,
      n: () => 3,
      when: () => S().life.settled > 1,
      say: () => 'bet you cannot get three that are sitting still',
      ears: { catch: r => (r.stills !== undefined ? r.stills : r.still === 1 ? 1 : 0) }
    },
    {
      id: 'once',
      secs: 30,
      when: () => D().sweep && g().canLick(),
      say: n => `bet you cannot get ${n.word} at once`,
      begin(n) {
        n.goal = clamp((S().life.bestLick || 0) - 1, 3, D().room - 1);
        n.word = ['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'][n.goal] || n.goal;
      },
      ears: { catch: (r, n) => (r.count >= n.goal ? 1 : 0) }
    },
    {
      id: 'leave',
      secs: 8,
      when: () => loose().length > 2 && !V.lookAt,
      say: () => 'bet you cannot leave that one alone',
      begin(n) {
        sitOn(n, (n.sits = V.hero), (n.dx = 0.01), (n.dy = whereOn(V.hero, 'bridge', ONE, -2).y));
      },
      ears: { catch: () => -1 },
      watch(n) {
        if (n.fly.dead) return 'lost';
        stays(n);
        if (!n.fly.still) n.t = Math.min(n.t, 0.2); // it only counts from when it has sat down
      },
      patient: true
    },
    {
      id: 'hat',
      secs: 20,
      when: () => loose().length > 4,
      say: () => 'bet you cannot get the one with the hat',
      begin(n) {
        n.fly = pick(loose());
        n.fly.past = n.fly.hat = true;
      },
      watch: n => (n.fly.dead ? 'won' : '')
    },
    {
      id: 'on',
      secs: 30,
      when: n => !!friend(n),
      begin: n => (n.other = friend(n)),
      say: n => `bet you cannot get ${n.other.name} on top of me`,
      watch: n => (n.other.on === n.q ? 'won' : '')
    },
    {
      id: 'moon',
      secs: 20,
      when: () => !S().course && D().reach < 3e6 && S().life.moonTaps > 0,
      say: () => 'bet you cannot reach the Moon',
      ears: { moonTap: () => 1 },
      pays: 'close'
    },
    { id: 'moo', secs: 25, when: () => (V.cowAt || []).length > 0, say: () => 'bet you cannot make her moo', ears: { cowTap: () => 1 } },
    {
      id: 'wake',
      secs: 25,
      n: () => 5,
      when: n => n.q.id !== 'spadefoot' && !D().raining && V.toads.some(q => q.id === 'spadefoot'),
      say: () => 'bet you cannot wake him',
      ears: { pet: q => (q.id === 'spadefoot' ? 1 : 0) }
    },
    {
      id: 'croak',
      secs: 60,
      when: () => D().canCroak && S().croak < 25 && V.want > 16,
      say: () => 'bet you cannot croak with fifteen of them up there',
      ears: { croak: () => (V.flies.filter(f => !f.special && !f.dead).length >= 15 ? 1 : 0) }
    },
    {
      id: 'again',
      secs: 75,
      when: () => S().life.burps > 3 && (S().streak.full || 0) > 0.25 && (S().streak.full || 0) < 0.6,
      say: () => 'bet you cannot burp again',
      ears: { full: () => 1 }
    }
  ];
  const friend = n => {
    const list = V.toads.filter(q => q !== n.q && q.id !== n.q.id && !q.on && !q.up && !q.dropY && V.hasPad(q));
    return list.length && V.hasPad(n.q) ? pick(list) : null;
  };

  /* ---------- one at a time ---------- */
  const M = { now: null, busy: 0, next: rnd(...GAP), toss: [] };
  const elsewhere = () => V.taken('bets');
  const calm = () => S().specials.length === 0 && !Object.keys(S().buffs).length;
  function offer(id) {
    const who = V.toads.filter(q => !q.dropY && !q.up && !q.on && !q.home && !q.away && V.hasPad(q));
    if (!who.length) return false;
    const n = { q: pick(who), t: 0, got: 0 },
      said = (S().flags.bets || '').split(','),
      can = BETS.filter(b => (id ? b.id === id : true) && b.when(n));
    if (!can.length) return false;
    let list = can.filter(b => !said.includes(b.id));
    if (!list.length) {
      S().flags.bets = '';
      list = can;
    }
    const b = list.find(b => b.soon) || pick(list);
    n.b = b;
    n.need = b.n ? b.n() : 1;
    n.left = b.secs;
    if (b.begin && b.begin(n) === false) return false;
    S().flags.bets = [S().flags.bets, b.id].filter(Boolean).join();
    M.now = n;
    V.say(n.q, b.say(n), n.q.name, 2.8, true);
    TE.audio.sfx('ribbit', { id: n.q.id });
    return true;
  }
  function over(how) {
    const n = M.now;
    M.now = null;
    M.busy = 0;
    M.next = rnd(...GAP);
    if (n.fly && !n.fly.dead) {
      n.fly.past = n.fly.bet = false;
      n.fly.stay = 0;
      // Off he goes, and he can still be caught on the way out (swarms.js).
      if (n.fly.hat) Object.assign(n.fly, { off: true, still: false, perch: null, wait: 0, flee: 1.6, wx: n.fly.x < V.W / 2 ? -90 : V.W + 90, wy: n.fly.y });
    }
    if (!V.toads.includes(n.q)) return;
    if (how !== 'won') {
      if (how === 'lost' && S().quiet < 5) V.say(n.q, 'thought not', n.q.name, 1.5);
      return;
    }
    V.say(n.q, n.b.pays || 'fine', n.q.name, 1.5);
    S().life.bets = (S().life.bets || 0) + 1;
    for (let i = 0; i < 5; i++) M.toss.push({ q: n.q, t: -0.45 - i * 0.1, i });
  }
  function step(dt) {
    stepToss(dt);
    const n = M.now;
    if (!n) {
      if (S().quiet < 4) M.busy += dt;
      if (M.busy < M.next || !g().mayBet() || elsewhere() || !calm() || V.hero.busy > 0) return;
      if (!offer()) M.busy -= 6; // nobody could think of anything
      return;
    }
    if (elsewhere() && !(n.b.id === 'croak' && V.stage.powers())) return over('off'); // a croak that was not enough may be followed by one that is
    n.t += dt;
    if (n.t > 1.4) n.left -= dt; // he has to finish speaking first
    if (n.t > 14 && !n.again && n.left > 5) {
      n.again = true; // perhaps you were busy
      V.say(n.q, n.b.say(n), n.q.name, 2.8, true);
    }
    const w = n.b.watch && n.b.watch(n, dt);
    if (n.b.patient && n.t <= 0.2) n.left = n.b.secs;
    if (w === 'won' || w === 'lost') return over(w);
    if (n.left <= 0) over(n.b.patient ? 'won' : 'lost');
  }
  function hear(name, p) {
    const n = M.now,
      ear = n && n.b.ears && n.b.ears[name];
    if (!ear) return;
    const k = ear(p, n);
    if (k < 0) {
      if (n.fly && n.fly.still) over('lost');
      return;
    }
    n.got += k;
    if (n.got >= n.need) over('won');
  }

  /* ---------- paying up ---------- */
  const FLY = 0.36;
  function stepToss(dt) {
    if (!M.toss.length) return;
    let last = false;
    for (const f of M.toss) {
      const was = f.t;
      f.t += dt;
      if (f.t > 0) V.hero.busy = Math.max(V.hero.busy, 0.05);
      if (was < 0 && f.t >= 0 && V.toads.includes(f.q)) f.q.busy = 0.12;
      if (f.t >= FLY) {
        f.done = true;
        TE.audio.sfx('count', { n: 3 + f.i * 2 });
        if (!(V.hero.gulp > 0.4)) V.hero.gulp = 1;
        V.hero.sqv += 2;
        last = f.i === 4;
      }
    }
    M.toss = M.toss.filter(f => !f.done);
    if (!last) return;
    V.hero.busy = 0;
    const n = g().bonus(PAYS),
      h = V.hero;
    V.pop(h.x, whereOn(h, 'top', h, 10).y, '+' + TE.fmt(n), { size: V.U * 0.055, col: '#ffe27a', life: 1.3 });
  }

  /* ---------- drawing ---------- */
  function draw(c, W, H, U) {
    for (const f of M.toss) {
      if (f.t < 0 || !V.toads.includes(f.q)) continue;
      const k = f.t / FLY,
        a = V.mouthOf(f.q),
        b = V.mouthOf(V.hero);
      TE.flies.drawFly(c, 'fly', lerp(a.x, b.x, k), lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * U * 0.16, U * 0.045, V.t + f.i, k * 9);
    }
    const n = M.now;
    if (!n) return;
    if (n.fly && n.fly.hat && !n.fly.dead && !TE.paperFlies.hatted()) {
      const f = n.fly,
        k = (f.size * f.grow) / 78;
      c.save();
      c.translate(f.x, f.y);
      c.rotate(f.rot || 0);
      c.translate(0, -f.size * 0.3);
      c.scale(k, k);
      TE.toads.HATS.top(c);
      c.restore();
    }
    // A small tag over his head: what is left to do, and how long there is to do it in.
    const show = clamp((n.t - 2.6) * 5, 0, 1) * clamp(n.left * 4, 0, 1);
    if (!show) return;
    const p = V.where(n.q),
      R = Math.max(10, U * 0.021),
      x = p.x,
      y = whereOn(n.q, 'top', p, n.b.id === 'head' ? 42 : 16).y - R;
    c.globalAlpha = show;
    oval(c, x, y, R, R);
    c.fillStyle = '#fff8df';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(13,58,53,.35)';
    c.stroke();
    c.beginPath();
    c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(n.left / n.b.secs, 0, 1));
    c.lineWidth = Math.max(2.5, U * 0.005);
    c.strokeStyle = '#2f7d4a';
    c.stroke();
    TE.paperPage.dial(c, x, y, R + 1, Math.max(3, R * 0.16), clamp(n.left / n.b.secs, 0, 1), { pale: 1 });
    if (n.need > 1) V.text(c, x, y + R * 0.36, n.need - n.got, R * 1.1, '#173f38', 0);
    else TE.flies.drawFly(c, 'fly', x, y, R * 1.5, 0.1, 0, 0.1);
    c.globalAlpha = 1;
  }
  let wired = null;
  V.join('step', dt => {
    if (wired !== TE.game) {
      wired = TE.game;
      for (const e of ['catch', 'moonTap', 'cowTap', 'pet', 'croak', 'full']) wired.on(e, p => hear(e, p));
    }
    step(dt);
  });
  V.join('flies', draw);
  V.stage.bets = () => !!(M.now || M.toss.length);
  Object.assign(M, { BETS, offer });
  TE.bets = M;
})(typeof window !== 'undefined' ? window : globalThis);
