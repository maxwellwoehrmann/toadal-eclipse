/* Toadal Eclipse: the powers.
   The Big Croak. What an odd fly does to the pond once you have eaten it. A full stomach, and what comes of it.
   The sums were all done in core.js before any of this starts, so it is only for show, and any of it can be cut short. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    { oval, mix, smooth, seeded, hexToRgb, TAU } = TE.draw,
    { tall, at: whereOn } = TE.toads,
    { tone, hiss, rattle, hz, degree, VOICES } = A.kit;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    eOut = t => 1 - (1 - t) * (1 - t),
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    towards = (rate, dt) => 1 - Math.exp(-rate * dt),
    INK = '#0d3a35',
    CREAM = '#fff6d6',
    GOLD = '#ffe27a',
    MINT = '#d6f7c0',
    FLAT = 0.34; // how flat something round looks when it is lying on the water
  const quiet = () => V.only || V.egg || V.noHero || V.leaving || (TE.finale && TE.finale.on);
  const all = () => [...V.toads, V.hero],
    here = q => !q.dropY && !q.up && !q.home && !q.away && !q.gone,
    face = q => whereOn(q, 'face');

  /* ---------- sounds ---------- */
  // BRE ke ke KEX, ko AX, ko AX: when each part starts, how long it is, how hard, and on which note. How it sounds is in sounds.js.
  const SAID = [
    [0, 0.07, 1, 0],
    [0.078, 0.055, 0.6, 0],
    [0.156, 0.055, 0.6, 0],
    [0.234, 0.11, 1, 7],
    [0.37, 0.055, 0.6, 7],
    [0.44, 0.13, 1, 4],
    [0.6, 0.055, 0.6, 7],
    [0.67, 0.17, 1, 0]
  ];
  const ping = (d, t, f, v, long, type = 'sine') =>
    tone(
      d,
      t,
      type,
      [[0, f]],
      [
        [0.003, v],
        [long, 0]
      ]
    );
  Object.assign(A.SFX, {
    // One more fly, one more step up.
    tally(d, t, o) {
      const f = hz(degree(4 + Math.min(15, o.n || 0), 0) + 24);
      ping(d, t, f, 0.16, 0.12, 'triangle');
      ping(d, t, f * 2, 0.06, 0.07);
    },
    // That is the lot.
    tallied(d, t) {
      [0, 4, 7, 12].forEach((s, i) => ping(d, t + i * 0.022, hz(s + 48), 0.1, 0.5, 'triangle'));
    },
    // Somebody small, who was not ready.
    late(d, t, o) {
      const v = VOICES[o.id] || VOICES.common;
      v(d, t, degree(3), 0.5);
      v(d, t + 0.13, degree(2), 0.7);
    },
    // A tongue that is hotter than the fly was expecting.
    sizzle(d, t) {
      hiss(d, t, 0.13, 0.42, 5200, 2400, 0.8);
    },
    whoomp(d, t) {
      hiss(d, t, 0.34, 0.3, 240, 1500, 0.7);
      tone(
        d,
        t,
        'sine',
        [
          [0, 70],
          [0.12, 130],
          [0.3, 60]
        ],
        [
          [0.03, 0.15],
          [0.32, 0]
        ]
      );
    },
    tsss(d, t) {
      hiss(d, t, 0.7, 0.16, 6200, 2600, 0.7);
    },
    // Two halves of a coconut.
    clop(d, t, o) {
      const f = hz(o.k ? 46 : 50),
        v = 0.24 * o.v;
      tone(
        d,
        t,
        'triangle',
        [
          [0, f * 1.25],
          [0.03, f]
        ],
        [
          [0.001, v],
          [0.055, 0]
        ]
      );
      hiss(d, t, 0.02, 0.1 * o.v, 1900, 900, 2);
    },
    // Somebody keeping time, very quietly, on something hollow.
    beat(d, t, o) {
      if (o.k) return hiss(d, t, 0.04, 0.035, 8000, 6000, 0.8, 'highpass');
      tone(
        d,
        t,
        'sine',
        [
          [0, 130],
          [0.05, 58]
        ],
        [
          [0.003, 0.13],
          [0.14, 0]
        ]
      );
    },
    zip(d, t, o) {
      const f = 760 + (o.k % 5) * 90;
      tone(
        d,
        t,
        'square',
        [
          [0, f],
          [0.03, f * 1.5],
          [0.055, f * 1.1]
        ],
        [
          [0.002, 0.06],
          [0.055, 0]
        ],
        { type: 'lowpass', f: 2600, q: 0.7 }
      );
    },
    // The robot starts, and the robot stops.
    boot(d, t) {
      [0, 7, 12].forEach((s, i) => ping(d, t + i * 0.07, hz(s + 48), 0.05, 0.09, 'square'));
    },
    unplug(d, t) {
      tone(
        d,
        t,
        'square',
        [
          [0, 620],
          [0.5, 70]
        ],
        [
          [0.01, 0.05],
          [0.42, 0.04],
          [0.5, 0]
        ],
        { type: 'lowpass', f: 1500, q: 0.7 }
      );
    },
    slip(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 700],
          [0.07, 1500],
          [0.13, 1050]
        ],
        [
          [0.01, 0.045],
          [0.1, 0.035],
          [0.14, 0]
        ]
      );
    },
    // Something is moving about down there. k: 0 to 1, how close it is.
    gurgle(d, t, o) {
      const k = o.k || 0;
      rattle(d, t, 62 + k * 40, {
        dur: 0.2,
        rate: 19 + k * 9,
        from: 0.8,
        to: 1.35,
        level: 0.32 + 0.2 * k,
        floor: 0.2,
        mouth: [
          [260 + k * 160, 3, 1],
          [620, 5, 0.3]
        ]
      });
    },
    // One of them has turned over.
    flop(d, t, o) {
      const f = hz(degree(12 - (o.n % 6), A.state.night > 0.5) + 24);
      tone(
        d,
        t,
        'sine',
        [
          [0, f],
          [0.11, f * 0.55]
        ],
        [
          [0.005, 0.07],
          [0.12, 0]
        ]
      );
    }
  });
  /* ---------- light, and rings on the water ---------- */
  const painted = TE.lost.keep(new Map());
  // Something painted once and stamped from then on.
  function art(key, w, h, paint) {
    let cv = painted.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = Math.ceil(w);
      cv.height = Math.ceil(h);
      paint(cv.getContext('2d'), w, h);
      if (painted.size > 40) painted.clear();
      painted.set(key, cv);
    }
    return cv;
  }
  const glow = rgb =>
    art('glow' + rgb, 128, 128, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(0.35, `rgba(${rgb},.5)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    });
  // One round puff of something. Speeds and sizes are shares of the pond.
  const puff = (x, y, vx, up, r, o) => V.puffs.push({ x, y, vx: vx * V.U, vy: -up * V.U, r: r * V.U, t: 0, life: 1, ...o });
  const shine = (c, rgb, x, y, rx, ry, a) => {
    c.globalAlpha = a;
    c.drawImage(glow(rgb), x - rx, y - ry, rx * 2, ry * 2);
    c.globalAlpha = 1;
  };

  // from, to: how wide, in pond units. w: how thick. A ring whose t is below nothing has not started yet.
  const rings = [];
  const ring = o => rings.length < 14 && rings.push({ t: 0, from: 0, to: 1, life: 0.7, w: 0.034, a: 0.6, col: '255,246,214', ...o });
  // One that starts from the edge of your own lily pad.
  const wave = o => ring({ x: V.hero.x, y: V.hero.y, from: V.leafOf(V.hero).rx / V.U, ...o });
  function drawRings(c, W, H, U) {
    if (!rings.length) return;
    c.save();
    c.beginPath();
    c.rect(0, V.hz * H, W, H);
    c.clip();
    for (const r of rings) {
      if (r.t <= 0) continue;
      const p = r.t / r.life,
        R = U * lerp(r.from, r.to, eOut(p)),
        z = Math.min(R, U * r.w * (r.in ? 0.3 + 0.7 * p : 1 - p * 0.75)),
        a = r.a * (r.in ? Math.min(1, p * 2) : Math.min(1, (1 - p) * 1.6)) * (V.calm ? 0.5 : 1);
      if (TE.paperPowers.ring(c, r, R, z, p, U)) continue;
      const band = (o, i, col) => {
          c.beginPath();
          c.ellipse(r.x, r.y, o, o * FLAT, 0, 0, TAU);
          c.ellipse(r.x, r.y, Math.max(0, i), Math.max(0, i) * FLAT, 0, 0, TAU);
          c.fillStyle = col;
          c.fill('evenodd');
        };
      band(R + z * 0.22, R, `rgba(13,58,53,${a * 0.45})`);
      band(R, R - z, `rgba(${r.col},${a})`);
      if (!r.in) band(R - z, R - z * 4, `rgba(${r.col},${a * 0.2})`);
    }
    c.restore();
  }

  /* ---------- the Big Croak ---------- */
  // Everybody breathes in. There is a moment of nothing. Then it goes out over the water, and whatever it gets to, answers.
  const BREATH = 0.2,
    OUT = 0.25, // the breath, and the nothing
    FRONT = 0.62, // how long it takes to get to the far end
    HOLD = 0.5, // how long you may look at what it won
    CARRY = 0.27; // and how long that takes to reach the counter
  let C = null;
  // When the noise gets there. A toad hears it across the water, a fly hears it through the air.
  const when = d => FRONT * (1 - Math.sqrt(1 - clamp(d / C.span, 0, 1))),
    toToad = q => Math.hypot(q.x - V.hero.x, (q.y - V.hero.y) / FLAT) / V.U,
    toFly = f => Math.hypot(f.x - C.m.x, f.y - C.m.y) / V.U;

  function bigCroak(p = {}) {
    if (C) settle();
    if (quiet()) return;
    const self = !!p.auto,
      flies = V.flies.filter(V.plain);
    C = {
      t: 0,
      out: self ? 0 : OUT,
      self,
      n: p.n || 0,
      cold: p.cold || 0,
      all: flies.length,
      got: 0,
      shown: 0,
      kick: 0,
      note: 0,
      rang: -9,
      full: -1,
      m: V.mouthOf(V.hero),
      hear: new Map(),
      shots: []
    };
    C.span = clamp(Math.max(...all().map(toToad), ...flies.map(toFly)) + 0.02, 0.7, 1.7);
    for (const q of all()) C.hear.set(q, C.out + (q.hero ? 0 : when(toToad(q))));
    share(flies);
    V.big = 1.3;
    V.hush(-8); // nobody helps themselves just now
    V.spawnIn = C.out + FRONT + (self ? 0.1 : 0.55);
    if (self) return;
    V.pops = V.pops.filter(p => !p.prize); // one large thing to read at a time
    $('#pond').classList.add('croaking');
    V.due = C.n + C.cold;
    V.hushed = V.t + OUT + FRONT;
    V.stare = V.t + OUT;
    for (const q of all()) q.thinkIn = 0;
    A.sfx('breath'); // and nobody else says anything until it is over
    wave({ from: 0.62, to: V.leafOf(V.hero).rx / V.U, life: BREATH, w: 0.02, a: 0.4, in: true });
    const b = $('#btnCroak');
    if (b && b.animate && !V.calm) b.animate([{ scale: 0.84 }, { scale: 1.14 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
  }
  // Who takes which. The nearest mouth gets it, unless that one has enough to do already. Several close together go on one tongue.
  function share(flies) {
    const asleep = q => q.id === 'spadefoot' && !q.hero && !q.at && !(V.mudK > 0.5),
      able = q => here(q) && !V.NO_TONGUE[q.id] && !asleep(q) && !(q.hero && (V.whip || V.tied || !TE.game.canLick())),
      mouths = all()
        .filter(able)
        .map(q => ({ q, m: V.mouthOf(q), at: C.hear.get(q) + (q.hero ? 0.5 : 0.03), list: [] }));
    for (const f of flies.map(f => ({ f, at: C.out + when(toFly(f)) })).sort((a, b) => a.at - b.at)) {
      let best = null,
        bd = 1e9;
      for (const o of mouths) {
        const d = Math.hypot(f.f.x - o.m.x, f.f.y - o.m.y) / V.U + o.list.length * 0.2 + (o.q.hero ? 0.3 : 0);
        if (d < bd) {
          bd = d;
          best = o;
        }
      }
      if (best) best.list.push(f);
      else C.shots.push({ at: f.at, q: null, list: [f.f] });
    }
    for (const o of mouths) {
      let free = o.at;
      while (o.list.length) {
        const first = o.list.shift(),
          s = [first.f];
        for (let i = 0; i < o.list.length && s.length < 3; i++) {
          const a = s[s.length - 1],
            b = o.list[i].f;
          if (Math.hypot(b.x - a.x, b.y - a.y) < V.U * 0.3) s.push(o.list.splice(i--, 1)[0].f);
        }
        const at = Math.max(free, first.at - 0.07);
        C.shots.push({ at, q: o.q, list: s });
        free = at + 0.3;
      }
    }
    C.shots.sort((a, b) => a.at - b.at);
  }
  function fire(s) {
    const mine = C,
      list = s.list.filter(V.plain);
    if (list.length < s.list.length) tally(s.list.length - list.length); // you were quicker, and it is yours either way
    if (!list.length) return;
    if (!s.q || !here(s.q) || (s.q.hero && V.whip)) {
      for (const f of list) {
        f.dead = true;
        V.smack(f.x, f.y, f.size * 0.5);
      }
      return tally(list.length);
    }
    for (const f of list) f.held = true;
    V.shoot(s.q, list[0], {
      quiet: 1,
      w: s.q.hero ? 1.15 : 0.95,
      chain: list.slice(1),
      onHit(g) {
        for (const f of list) {
          V.stick(g, f);
          V.smack(f.x, f.y, f.size * 0.5);
        }
        if (C === mine) tally(list.length);
      }
    });
  }
  function tally(n) {
    C.got += n;
    C.kick = C.t;
    if (C.self || C.t - C.rang < 0.035) return;
    C.rang = C.t;
    A.sfx('tally', { n: C.note++ });
  }
  // It has got as far as this one.
  function answer(q) {
    const near = 1 - clamp(toToad(q) / C.span, 0, 1);
    q.lit = 1;
    q.awake = V.t + 0.5;
    q.puffTo = 1;
    q.puffT = C.self ? 0.2 : 0.34;
    q.sqv = C.self ? 4 : 8;
    if (V.calm) return;
    V.hop(q, (C.self ? 0.4 : 0.6) + 0.35 * near);
    if (V.NO_PAD[q.id]) return;
    q.dipv = V.U * (C.self ? 0.1 : 0.2);
    V.ripple(q.x, q.y, q.size * 0.85);
  }
  // Whatever is still owed is paid, and that is that. If there was any ice about, this is when it gives way: it has been quiet for
  // just long enough.
  function settle() {
    if (C && C.cold) TE.prizes.thaw(C.cold);
    V.due = 0;
    C = null;
    $('#pond').classList.remove('croaking');
  }
  function stepCroak(dt) {
    if (!C) return;
    if (quiet()) return settle();
    TE.game.waitStreak(); // there is not a fly left in the sky, so a run waits until there is
    const c = C,
      was = c.t,
      q = V.hero,
      over = at => was < at && c.t >= at;
    c.t += dt;
    // breathing in, and holding it until it is your turn
    for (const [o, at] of c.hear)
      if (c.t >= at) {
        c.hear.delete(o);
        answer(o);
      } else if (!c.self) {
        o.sq += ((V.calm ? -0.35 : o.hero ? -1 : -0.8) - o.sq) * towards(20, dt);
        o.sqv = 0;
        if (!o.hero || TE.toads.LOOKS[o.id].sac !== false) {
          o.puffTo = 0.5;
          o.puffT = 0.05;
        }
      }
    // the flies would like to know what that was going to be
    if (!c.self && c.t < OUT) for (const f of V.flies) if (V.plain(f) && !f.still) f.rot += (clamp((q.x - f.x) / V.U, -1, 1) * 0.6 - f.rot) * towards(26, dt);
    if (c.self ? was === 0 : over(OUT)) {
      q.sqv = c.self ? 6 : 15;
      q.busy = 0.3;
      V.stir(c.self ? 0.35 : 1);
      A.sfx('brekekekex', { v: c.self ? 0.4 : 1 });
      wave({ to: c.span * 1.08, life: FRONT, a: c.self ? 0.42 : 0.6 });
      if (c.self) wave({ to: c.span * 0.8, life: FRONT, a: 0.3, t: -0.16 });
      else {
        if (!V.calm) V.shake = 0.85;
        spell(c);
      }
    }
    while (c.shots.length && c.t >= c.shots[0].at) fire(c.shots.shift());
    if (c.self) {
      if (over(0.42)) V.pop(q.x, crown(), '+' + TE.fmt(c.n), { size: V.U * 0.045, col: GOLD, life: 1.4 });
      if (c.t > 1.4) settle();
      return;
    }
    // KOAX, and KOAX
    for (const i of [4, 6])
      if (over(OUT + SAID[i][0])) {
        wave({ to: c.span * (i === 4 ? 0.95 : 0.8), life: FRONT, a: 0.5 });
        if (!V.calm) V.shake = Math.max(V.shake, 0.4);
        V.stir(1);
      }
    for (const i of [5, 7])
      if (over(OUT + SAID[i][0]))
        for (const o of V.toads)
          if (!(o.busy > 0)) {
            o.puffTo = 1;
            o.puffT = 0.12;
            if (!V.calm) o.sqv += 3;
          }
    if (c.full < 0 && (c.got >= c.all ? c.t > OUT + 0.75 : c.t > OUT + 1.4)) {
      c.full = c.kick = c.t;
      A.sfx('tallied');
      // and now they are all looking at you. They lose interest one at a time.
      V.stare = V.t + 1.35;
      for (const o of V.toads) {
        o.thinkIn = Math.random() * 0.12;
        o.awake = V.t + 0.8 + Math.random() * 0.7;
      }
    }
    c.shown += ((c.full > 0 ? 1 : c.got / Math.max(1, c.all)) - c.shown) * towards(26, dt);
    if (c.full < 0) return;
    if (c.t > c.full + 0.25) c.shown = 1;
    const home = c.full + HOLD + CARRY;
    if (over(home)) {
      V.due = c.cold;
      TE.ui.bump();
      for (let i = 0; i < 5; i++) V.after(i * 0.055, () => A.sfx('count', { n: 2 + i * 2 }));
    }
    if (over(home + 0.35)) {
      settle();
      if (!c.cold && (TE.game.state.life.croaks === 2 || Math.random() < 0.25)) straggler();
    }
  }
  // Somebody small at the back has only just got to the end of it.
  function straggler() {
    const list = V.toads.filter(q => here(q) && !(q.busy > 0) && q.v < 0.5 && !V.NO_TONGUE[q.id]).sort((a, b) => a.size - b.size),
      q = pick(list.slice(0, 5));
    if (!q) return;
    q.puffTo = 1;
    q.puffT = 0.3;
    q.sqv = 5;
    V.say(q, 'koax', q.name, 1.5);
    A.sfx('late', { id: q.id, pan: q.u * 1.4 - 0.7 });
    V.stare = 0;
    for (const o of all())
      if (o !== q) {
        o.aimAt = { ...face(q), t: V.t + 1.1 };
        o.thinkIn = Math.random() * 0.15;
      }
    // it is easier if you shut your eyes
    V.after(0.75, () => {
      q.happy = 0.5;
      q.sqv = -4;
    });
  }
  // Above your head, hats and all.
  const crown = () => Math.max(whereOn(V.hero, 'top', V.hero, 5 + tall(V.hero.hats)).y, V.hudH + V.U * 0.1);
  // One flap of the mouth for each part of the word.
  function lips(t) {
    let o = 0.2;
    for (const [at, len, hard] of SAID) if (t >= at && t < at + len) o = 0.45 + 0.55 * hard * Math.sin(((t - at) / len) * Math.PI);
    return t < 0 || t > 0.86 ? 0 : o;
  }

  /* ---------- very large letters ---------- */
  // Each part is painted once, with the outline and the face kept apart, so that they can sit as close together as they like.
  const FONT = '"Bagel Fat One","Baloo 2",sans-serif';
  // Two lines and a sum have to fit between the counter and whoever is sitting at the back.
  function layout() {
    const W = V.W,
      H = V.H,
      room = top => clamp((V.hz * H - V.U * 0.075 - top) / 3.3, 25, Math.min(V.U * 0.1, 84)),
      beside = room(H * 0.04),
      clear = W / 2 - beside * 3.3 > V.hudW + 12, // next to the counter, if the pond is wide enough for that
      top = clear ? H * 0.04 : V.hudH + 4;
    return TE.paperPage.beside({ z: clear ? beside : room(top), x: W / 2, y: Math.max(top + (clear ? beside : room(top)) * 0.8, H * 0.2) });
  }
  // two: the parts arrive in pairs, and not all at once
  function word(parts, first, two) {
    const z = V.small(layout().z),
      d = V.dpr,
      probe = V.c;
    probe.save();
    probe.font = `${z}px ${FONT}`;
    if (TE.paperPage.on) probe.letterSpacing = TE.cut.wide(z) * z + 'px';
    const wide = probe.measureText(parts.join('')).width;
    let before = '';
    const list = parts.map((p, i) => {
      const text = p.trim(),
        x0 = probe.measureText(before + (p === text ? '' : ' ')).width,
        w = probe.measureText(text).width,
        paint = edge => {
          const cv = document.createElement('canvas');
          cv.width = Math.ceil((w + z * 0.6) * d);
          cv.height = Math.ceil(z * 1.6 * d);
          const c = cv.getContext('2d');
          c.scale(d, d);
          if (TE.paperPage.part(c, text, z, edge, two ? i > 1 : i === 2, [layout().x, layout().y + (two ? z * 1.17 : 0), wide])) return cv;
          c.font = `${z}px ${FONT}`;
          c.lineJoin = 'round';
          c.lineWidth = z * 0.27;
          c.strokeStyle = INK;
          c.fillStyle = CREAM;
          c[edge ? 'strokeText' : 'fillText'](text, z * 0.3, z * 1.14);
          return cv;
        };
      before += p;
      return { x: x0 + w / 2 - wide / 2, w: w + z * 0.6, h: z * 1.6, edge: paint(true), face: paint(false), at: SAID[first + i][0] };
    });
    probe.restore();
    return { list, wide, z, two };
  }
  const spell = c => {
    c.words = [word(['BRE', 'KE', 'KE', 'KEX'], 0), word(['KO', 'AX', ' KO', 'AX'], 4, true)];
    c.wrote = V.words; // how much was to be written then
  };
  // It arrives too large, goes a little too small, and is then the right size.
  const slam = t => (V.calm || t > 0.16 ? 1 : t < 0.085 ? lerp(1.6, 0.92, t / 0.085) : lerp(0.92, 1, (t - 0.085) / 0.075));
  function drawWord(c, word, x, y, t, fade) {
    const L = word.list;
    for (const kind of ['edge', 'face'])
      L.forEach((p, i) => {
        // whatever comes in together grows from the same middle
        const [a, b] = word.two ? (i < 2 ? [L[0], L[1]] : [L[2], L[3]]) : [L[0], L[3]],
          t0 = t - a.at,
          mid = (a.x + b.x) / 2,
          s = slam(t0),
          ago = t - p.at,
          k = V.calm || ago < 0 ? 0 : Math.max(0, 1 - ago / 0.13),
          u = p.x / (word.wide / 2);
        if (t0 < 0) return;
        c.save();
        TE.paperPage.inside(c, x + mid, y, ((b.x - a.x + Math.max(a.w, b.w)) / 2) * s * (1 + k * 0.1));
        c.globalAlpha = fade * clamp(t0 / (V.calm ? 0.12 : 0.03), 0, 1);
        c.translate(x + mid + (p.x - mid) * s, y + (u * u * 0.13 - k * 0.1) * word.z);
        c.rotate(u * 0.07);
        c.scale(s * (1 + k * 0.14), s * (1 + k * 0.14));
        TE.paperPage.leave(c, fade);
        c.drawImage(p[kind], -p.w / 2, -p.h * 0.52, p.w, p.h);
        c.restore();
      });
  }
  function drawWords(c) {
    if (!C || !C.words) return;
    if (C.wrote !== V.words) spell(C); // somebody would like it smaller, or large again
    const [one, two] = C.words,
      { x, y, z: large } = layout(),
      z = one.z,
      t = C.t - OUT,
      fade = C.full < 0 ? 1 : clamp(1 - (C.t - C.full - HOLD + 0.24) / 0.2, 0, 1);
    C.sumAt = [x, y + z * (TE.paperPage.on ? 2.66 : 2.5), (V.words ? large : z) * 1.14];
    if (fade <= 0 || V.words > 1) return;
    drawWord(c, one, x, y, t, fade);
    drawWord(c, two, x, y + z * 1.17, t, fade);
    c.globalAlpha = 1;
  }
  function drawSum(c) {
    if (!C || !C.sumAt || !(C.got || C.full > 0)) return;
    let [x, y, z] = C.sumAt;
    const done = C.full > 0,
      go = done ? clamp((C.t - C.full - HOLD) / CARRY, 0, 1) : 0;
    if (go >= 1) return;
    z *= 1 + (done ? 0.3 : 0.12) * Math.max(0, 1 - (C.t - C.kick) / (done ? 0.16 : 0.07));
    if (go > 0) {
      const n = $('#count').getBoundingClientRect(),
        b = V.cv.getBoundingClientRect(),
        e = V.calm ? go : go * go;
      x = lerp(x, n.left - b.left + n.width * 0.4, e);
      y = lerp(y, n.top - b.top + n.height * 0.8, e) - Math.sin(go * Math.PI) * V.U * 0.03;
      z *= lerp(1, 0.45, e);
    }
    V.text(c, x, y, '+' + TE.fmt(Math.max(1, Math.floor(C.n * C.shown))), z, GOLD, undefined, 0, TE.paperPage.once(C, x, y, z, GOLD));
  }

  /* ---------- what an odd fly does to you ---------- */
  // One row for every effect in data.js. on(p): it begins. step(dt, p): while it lasts; p.left is in seconds. off(p, cut): it is over,
  // or the whole pond is.
  const live = {};
  let leaning = 0; // who is making everybody lean is up to them, but letting go of it happens in one place
  const lean = (q, to, rate, dt) => {
    leaning = V.t + 1;
    if (!q.blown) q.lean += (to - q.lean) * towards(rate, dt);
  };
  const HOT = { edge: '#a8401c', mid: '#ff9a2e', core: '#fff0b0', wet: '#fffbe0', k: 1.12 },
    THICK = { ...V.PINK, k: 1.4 };
  // It is going out: pink, orange, pink, orange.
  const cooling = p => p.left < 3 && !V.calm && (p.left * 2) % 1 < 0.45;
  V.ink = q => {
    if (TE.finale && TE.finale.on) return null;
    if (!q.hero) return live.horse ? THICK : null;
    const p = live.fire;
    if (!p || cooling(p)) return null;
    if (!V.calm || p.left > 3) return HOT;
    const k = p.left / 3;
    return { ...HOT, edge: mix(V.PINK.edge, HOT.edge, k), mid: mix(V.PINK.mid, HOT.mid, k) };
  };

  const STRIDE = 0.5,
    embers = [],
    ember = (x, y, vx, up, life, z = 1) => embers.push({ x, y, vx, vy: -up, t: 0, life, z, c: embers.length & 1 }),
    prints = [];
  const SHOW = {
    // It has left its light on. You can see it through your skin, and it has got into your tongue.
    fire: {
      on() {
        // once it is down
        V.after(0.26, () => {
          if (!live.fire) return;
          const m = V.mouthOf(V.hero);
          A.sfx('whoomp');
          V.hero.sqv = 8;
          V.hero.busy = Math.max(V.hero.busy, 0.32);
          for (let i = 0; i < (V.calm ? 4 : 13); i++) ember(m.x + rnd(-0.025, 0.025) * V.U, m.y, rnd(-0.12, 0.12), rnd(0.1, 0.44), rnd(0.4, 0.85), 2.1);
        });
      },
      step(dt, p) {
        const g = V.whip || V.tongues.find(g => g.q.hero && !g.over);
        if (!g || (p.next = (p.next || 0) - dt) > 0 || embers.length > 11) return;
        p.next = 0.06;
        const k = Math.random();
        ember(lerp(g.m.x, g.x, k), lerp(g.m.y, g.y, k), rnd(-0.03, 0.03), 0.15, 0.45);
      },
      off(p, cut) {
        if (cut) return;
        const m = V.mouthOf(V.hero);
        A.sfx('tsss');
        V.hero.busy = Math.max(V.hero.busy, 0.35);
        for (let i = 0; i < 5; i++)
          puff(m.x, m.y, rnd(-0.03, 0.05), rnd(0.1, 0.16), rnd(0.012, 0.02), { t: -i * 0.09, life: 1.1, col: '236,244,240' });
      }
    },
    // One horsepower. You cannot see the horse, but everybody is on it.
    horse: {
      on(p) {
        p.n = 0;
        p.next = 0;
        p.caps = new Set();
      },
      step(dt, p) {
        V.lickBank += dt * (V.W < 500 ? 5 : 8); // twice as fast, so twice as many tongues
        // the caps go on from left to right, and come off the same way
        for (const q of V.toads) {
          const on = p.t > q.u * 0.6 && p.left > (1 - q.u) * 0.4;
          if (on === p.caps.has(q)) continue;
          p.caps[on ? 'add' : 'delete'](q);
          q.sqv += on ? 7 : -4;
        }
        const ease = Math.min(1, p.t * 3) * Math.min(1, p.left * 2);
        if (!V.calm && !live.dance) for (const q of V.toads) if (here(q)) lean(q, Math.sin((p.t / STRIDE - q.x / V.W) * TAU) * 0.11 * ease, 22, dt);
        if ((p.next -= dt) > 0) return;
        p.next += STRIDE;
        const n = p.n++,
          x = (((n * 0.17) % 1.28) - 0.12) * V.W,
          y = V.waterY(0.44 + 0.08 * Math.sin(n * 0.7)),
          loud = clamp(1.25 - p.t * 0.22, 0.18, 1) + (p.left < 2 ? 0.4 : 0); // it goes off round the pond, and it does come back
        for (let i = 0; i < 3; i++)
          V.after(i * 0.115, () => {
            const u = x + i * 0.045 * V.W,
              v = y + (i & 1 ? -0.012 : 0.012) * V.U;
            A.sfx('clop', { k: i & 1, v: loud * (i === 2 ? 1 : 0.75), pan: (u / V.W) * 1.6 - 0.8 });
            if (prints.length < 12) prints.push({ x: u, y: v, t: 0 });
          });
        if (V.calm) return;
        for (const q of V.toads) V.after((q.x / V.W) * STRIDE, () => live.horse && V.hop(q, 0.72));
      }
    },
    // Everybody knows the same dance. There are only two moves in it.
    dance: {
      on(p) {
        p.beat = Math.floor(A.beat() / 2);
      },
      step(dt, p) {
        const b = A.beat(),
          sway = Math.sin((b / 4) * Math.PI),
          s = Math.sign(sway) * Math.pow(Math.abs(sway), 0.6) * (V.calm ? 0.035 : 0.16) * Math.min(1, p.t * 2) * Math.min(1, p.left);
        for (const q of V.toads) if (here(q)) lean(q, s * (Math.floor(q.v * 6) & 1 ? -1 : 1), 16, dt);
        if (!V.whip && !V.tongues.some(g => g.q.hero)) V.hero.leanTo = s;
        // a foot goes down exactly when the chorus does
        const next = Math.floor((b + 0.7) / 2);
        if (Math.abs(next - p.beat) > 4) p.beat = next; // somebody has switched the sound on, and that is another clock
        if (next > p.beat) {
          p.beat = next;
          if (A.on && !A.muted && A.ctx.state === 'running')
            A.SFX.beat(A._bus().sfx, A.ctx.currentTime + Math.max(0.005, (next * 2 - b) * A.BEAT), { k: next & 1 });
          if (!(next & 1) && !V.calm) for (const q of all()) if (!(q.busy > 0)) q.sqv += 5;
        }
      }
    },
    // It did not agree with being swallowed, so it has come out again to help.
    bot: {
      on(p) {
        Object.assign(p, { owed: 0, go: 0, next: 0, k: 0, rods: [], x: 0, y: 0, size: 0, a: 0 });
      },
      step: stepBot,
      off: dropBot
    },
    // Everything is a quarter off, and a bit slippery. That goes for the price buttons as well (style.css).
    butter: {
      on() {
        $('#game').classList.add('buttered');
      },
      step(dt, p) {
        const far = (V.calm ? 0.05 : 0.15) * Math.min(1, p.t) * Math.min(1, p.left);
        for (const q of all()) {
          if (!here(q) || (V.NO_PAD[q.id] && !q.hero)) continue;
          const w = V.t * (1.1 + (q.seed % 1) * 0.5) + q.seed * 7,
            x = Math.sin(w) + 0.35 * Math.sin(w * 2.3);
          q.dx = x * far * q.size * (q.hero ? 0.5 : 1);
          if (!q.hero && !live.dance && !live.horse) lean(q, -Math.cos(w) * far * 0.9, 12, dt);
        }
        if ((p.next = (p.next || 0.4) - dt) < 0) {
          p.next = rnd(1.4, 3);
          A.sfx('slip', { pan: rnd(-0.7, 0.7) });
        }
      },
      off() {
        $('#game').classList.remove('buttered');
      }
    },
    // It was only you. They have dressed for it now.
    awake: {
      on() {
        dressed = true;
      },
      step(dt, p) {
        for (const q of V.toads)
          if (q.id === 'spadefoot') q.aimAt = { ...(p.left > 2.4 ? { x: q.x + V.U * 0.1, y: 0 } : face(V.hero)), t: V.t + 0.2 };
      },
      off(p, cut) {
        if (cut || TE.game.derived.raining || !V.toads.some(q => q.id === 'spadefoot')) return;
        if (TE.main.once('noRain')) TE.main.voice('There was no rain. They have gone back down without a word.', { p: 3, need: 1 });
      }
    }
  };
  let dressed = false, // the ones in the mud
    warmth = 0; // how many of these there are at once
  function stepPowers(dt) {
    const B = TE.game.state.buffs,
      off = quiet();
    for (const id in SHOW) {
      const left = off ? 0 : B[id] || 0;
      let p = live[id];
      if (left > 0) {
        if (!p) {
          p = live[id] = { t: 0, left, full: left };
          if (SHOW[id].on) SHOW[id].on(p);
        }
        if (left > p.left) p.full = left; // another one
        p.left = left;
        p.t += dt;
        SHOW[id].step(dt, p);
      } else if (p) {
        delete live[id];
        if (SHOW[id].off) SHOW[id].off(p, off);
      }
    }
    if (dressed && !live.awake && !(V.mudK > 0.05)) dressed = false;
    if (!live.butter) for (const q of all()) if (q.dx) q.dx = Math.abs(q.dx) < 0.3 ? 0 : q.dx * (1 - towards(7, dt));
    if (leaning > V.t && !live.horse && !live.dance && !live.butter)
      for (const q of V.toads) if (q.lean && !q.blown) q.lean = Math.abs(q.lean) < 0.004 ? 0 : q.lean * (1 - towards(9, dt));
    for (const e of embers) {
      e.t += dt;
      e.x += e.vx * V.U * dt;
      e.y += e.vy * V.U * dt;
    }
    for (let i = embers.length; i--; ) if (embers[i].t > embers[i].life) embers.splice(i, 1);
    for (const e of prints) e.t += dt;
    while (prints.length && prints[0].t > 1.1) prints.shift();
    stepWreck(dt);
    const many = Object.keys(live).filter(id => id !== 'awake').length;
    warmth += ((many > 1 ? 0.22 + 0.06 * many : 0) - warmth) * towards(3, dt);
  }

  /* ---------- the robot ---------- */
  // Eight a second, dead straight, and it has never once missed.
  let wreck = null;
  const STEEL = ['#46545c', '#c9d6dc', '#8fa3ad'];
  function stepBot(dt, p) {
    const q = V.hero,
      m = V.mouthOf(q),
      hx = q.x - V.leafOf(q).rx + q.size * 0.06,
      hy = whereOn(q, 'top', q, 30).y;
    if (p.t < 0.4) return;
    if (!p.out) {
      p.out = V.t;
      q.busy = Math.max(q.busy, 0.22);
      q.sqv = 9;
      p.x = m.x;
      p.y = m.y;
      A.sfx('boot');
    }
    const k = clamp((V.t - p.out) / 0.55, 0, 1),
      tired = p.left < 3 && !V.calm ? 1 : 0;
    p.size = clamp(V.U * 0.14, 54, 120) * lerp(0.3, 1, eOut(k));
    p.x = lerp(m.x, hx, eOut(k)) + Math.sin(V.t * 2.1) * V.U * 0.008 * k;
    p.y = lerp(m.y, hy, spring(k)) + Math.sin(V.t * 3.4) * V.U * 0.007 * k + (tired ? Math.max(0, Math.sin(V.t * 9)) * V.U * 0.012 : 0);
    p.a += ((p.rods.length ? clamp((p.rods[0].x - p.x) / V.U, -0.5, 0.5) * 0.5 : 0) - p.a) * towards(18, dt);
    for (const r of p.rods) {
      r.t += dt;
      if (!r.hit && r.t >= 0.045) {
        r.hit = true;
        if (!r.f.dead) {
          r.look = r.f.look || r.f.type;
          r.x = r.f.x;
          r.y = r.f.y;
          r.f.dead = true;
          V.smack(r.x, r.y, r.z * 0.45);
          if (V.t - (p.told || 0) > 0.34) {
            p.told = V.t;
            V.pop(r.x, r.y - r.z * 0.4, '+' + TE.fmt(p.owed), { size: V.U * 0.033, col: '#dbe8ee', life: 0.75, need: false });
            p.owed = 0;
          }
          A.sfx('zip', { k: p.k++, pan: (r.x / V.W) * 1.2 - 0.6 });
        }
      }
    }
    p.rods = p.rods.filter(r => r.t < 0.13);
    if (k < 1 || p.go < 1 || V.hushed > V.t || (p.next -= dt) > 0) return;
    p.next = 0.115;
    // It leaves a few for you. It was asked to help, and not to take over.
    const free = V.flies.filter(f => V.plain(f) && !f.still && f.grow > 0.7),
      f = free.length > Math.max(5, V.want * 0.5) && pick(free);
    if (!f) return;
    p.go--;
    f.held = true;
    p.rods.push({ f, t: 0, x: f.x, y: f.y, z: f.size });
  }
  function drawBot(c) {
    const p = live.bot;
    if (p && p.out) {
      body(c, p.x, p.y, p.size, p.a, p.left < 3 && Math.sin(V.t * 23) > 0.3);
      const x0 = p.x - Math.sin(p.a) * p.size * 0.14,
        y0 = p.y + p.size * 0.14;
      for (const r of p.rods) {
        const k = r.t < 0.045 ? r.t / 0.045 : 1 - clamp((r.t - 0.06) / 0.07, 0, 1),
          x = lerp(x0, r.x, k),
          y = lerp(y0, r.y, k),
          w = V.U * 0.011;
        // three lengths of tube, one inside the other
        if (!TE.paperFlies.reach(c, x0, y0, x, y, w)) for (const [thick, col, cap] of [
          [1.8, STEEL[0], 'round'],
          [1, STEEL[1], 'butt']
        ])
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.moveTo(lerp(x0, x, i / 3), lerp(y0, y, i / 3));
            c.lineTo(lerp(x0, x, (i + 1) / 3), lerp(y0, y, (i + 1) / 3));
            c.lineCap = cap;
            c.lineWidth = w * (1.15 - i * 0.28) * thick;
            c.strokeStyle = col;
            c.stroke();
          }
        if (r.hit && r.look) TE.flies.drawFly(c, r.look, x, y, r.z * (0.5 + 0.5 * k), 0, 0, 0.1);
        if (TE.paperFlies.hand(c, x0, y0, x, y, w)) continue;
        oval(c, x, y, w * 1.25, w * 1.25);
        c.fillStyle = STEEL[2];
        c.fill();
        c.lineWidth = w * 0.4;
        c.strokeStyle = STEEL[0];
        c.stroke();
      }
    }
    if (wreck) body(c, wreck.x, wreck.y, wreck.size, wreck.a, true);
  }
  function body(c, x, y, size, a, dark) {
    if (TE.paperFlies.helper(c, x, y, size, a, dark)) return;
    const k = size / 40;
    TE.flies.drawFly(c, 'bot', x, y, size, dark ? 0 : V.t, a, dark ? 0.2 : undefined);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k);
    // it has been with toads for a while, and has picked up the eyelids
    c.fillStyle = '#25323a';
    c.fillRect(-8.2, -7.8, 16.4, dark ? 8.6 : 3.6);
    c.restore();
  }
  function dropBot(p, cut) {
    for (const r of p.rods) if (!r.hit) r.f.held = false; // it lets go of whatever it was about to have
    if (!p.out || cut) return;
    A.sfx('unplug');
    wreck = { x: p.x, y: p.y, size: p.size, a: p.a, vy: V.calm ? 0.1 : -0.14, to: V.waterY(0.62), t: 0 };
  }
  function stepWreck(dt) {
    const w = wreck;
    if (!w) return;
    w.t += dt;
    w.vy += (V.calm ? 0.6 : 2.2) * dt;
    w.y += w.vy * V.U * dt;
    if (!V.calm) w.a += dt * 1.6;
    if (w.y < w.to) return;
    wreck = null;
    V.splash(w.x, w.to, w.size * 0.8);
    A.sfx('plop', { size: 0.9, pan: (w.x / V.W) * 1.4 - 0.7 });
    for (let i = 0; i < 4; i++)
      puff(w.x, w.to, rnd(-0.03, 0.03), rnd(0.02, 0.05), rnd(0.004, 0.008), { t: -0.35 - i * 0.16, life: 0.6, col: '232,251,242' });
  }
  const lick = V.autoLick;
  V.autoLick = (id, n) => {
    const p = live.bot;
    if (id !== 'you' || !p) return lick(id, n);
    p.owed += n;
    p.go = Math.min(3, p.go + 1);
  };

  /* ---------- painting them ---------- */
  // Horseshoes, going from left to right.
  function drawPrints(c, W, H, U) {
    if (TE.paperPowers.prints(c, prints, U)) return;
    for (const e of prints) {
      const k = e.t / 1.1,
        r = U * 0.019 * (1 + k * 0.35);
      for (const [w, col] of [
        [0.95, `rgba(13,58,53,${0.6 * (1 - k)})`],
        [0.5, `rgba(255,246,214,${0.95 * (1 - k)})`]
      ]) {
        c.beginPath();
        c.ellipse(e.x, e.y, r, r * 0.52, 0, -2.35, 2.35);
        c.lineCap = 'round';
        c.lineWidth = r * w;
        c.strokeStyle = col;
        c.stroke();
      }
    }
  }
  // A pat of butter on every lily pad, going the way butter goes.
  const pat = () =>
    art('pat' + V.dpr, 200 * V.dpr, 80 * V.dpr, c => {
      c.scale(V.dpr, V.dpr);
      c.translate(100, 36);
      c.beginPath();
      smooth(c, [
        [-84, 2],
        [-62, -13],
        [-10, -19],
        [48, -15],
        [82, 0],
        [66, 15],
        [30, 18],
        [8, 25],
        [-20, 19],
        [-60, 17]
      ]);
      c.fillStyle = '#ffd658';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#9a6a14';
      c.stroke();
      c.beginPath();
      c.ellipse(-42, 5, 22, 4, 0.1, 0, TAU);
      c.ellipse(52, 4, 13, 3, -0.1, 0, TAU);
      c.fillStyle = 'rgba(255,250,214,.85)';
      c.fill();
    });
  function under(c, q, at) {
    const p = live.butter;
    if (!p || (V.NO_PAD[q.id] && !q.hero) || !here(q) || q.on) return;
    if (TE.paperPowers.butter(c, q, at.x, at.y + q.dip, whereOn(q, 'pad').rx, p)) return;
    const r = whereOn(q, 'pad').rx * Math.min(1, p.t * 1.6) * (0.72 + 0.2 * Math.min(1, p.t / 8)) * Math.min(1, p.left * 2);
    c.drawImage(pat(), at.x - r, at.y + q.dip - r * 0.3, r * 2, r * 0.8);
  }
  // Two or more at once, and the evening leans in to have a look.
  function drawWarmth(c, W, H) {
    if (warmth < 0.01 || TE.paperPowers.on) return; // light is not poured over paper
    c.globalAlpha = warmth * (V.calm ? 1 : 0.88 + 0.12 * Math.cos((A.beat() / 4) * TAU));
    c.drawImage(
      art('warm', 96, 96, (k, w) => {
        const g = k.createRadialGradient(w / 2, w * 0.5, w * 0.3, w / 2, w * 0.5, w * 0.72);
        g.addColorStop(0, 'rgba(255,176,72,0)');
        g.addColorStop(0.45, 'rgba(255,170,66,.34)');
        g.addColorStop(1, 'rgba(255,150,50,1)');
        k.fillStyle = g;
        k.fillRect(0, 0, w, w);
      }),
      -10,
      -10,
      W + 20,
      H + 20
    );
    c.globalAlpha = 1;
  }
  // The Moon does this for nobody else.
  function drawBall(c, W, H) {
    const p = live.dance;
    if (!p || V.moon.gone || V.moon.act === 'off') return;
    const u = Math.min(W, H * 1.15),
      x = V.moon.x * W,
      y = V.moon.y * H,
      r = V.moon.r * u * (TE.planets.size() || 1),
      a = Math.min(1, p.t * 2) * Math.min(1, p.left);
    if (TE.paperPowers.ball(c, x, y, r, V)) return;
    c.save();
    c.translate(x, y);
    c.rotate(-0.12);
    c.globalAlpha = a;
    c.lineWidth = Math.max(1, r * 0.03);
    c.strokeStyle = 'rgba(96,88,66,.5)';
    c.beginPath();
    for (let i = -3; i < 4; i++) {
      const v = Math.sin(i * 0.42) * r,
        w = Math.cos(i * 0.42) * r;
      c.moveTo(-w, v);
      c.quadraticCurveTo(0, v + r * 0.07, w, v);
    }
    const turn = (V.calm ? 0.12 : 0.5) * V.t;
    for (let i = 0; i < 9; i++) {
      const k = Math.cos(((i + turn) % 9) * (Math.PI / 9));
      c.moveTo(0, -r);
      c.bezierCurveTo(k * r * 1.33, -r * 0.6, k * r * 1.33, r * 0.6, 0, r);
    }
    c.stroke();
    // a few of the tiles are looking straight at you
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) {
      const tw = Math.sin(V.t * (V.calm ? 1 : 3.1) + i * 2.4);
      if (tw < 0.2) continue;
      const v = (((i * 5) % 7) - 3) * 0.42,
        k = Math.sin(i * 1.9) * 0.8;
      c.globalAlpha = a * tw;
      c.fillRect(Math.cos(v) * r * k - r * 0.07, Math.sin(v) * r - r * 0.07, r * 0.15, r * 0.14);
    }
    c.restore();
  }
  // And what it throws about the place.
  function drawLights(c, W, H, U) {
    const p = live.dance;
    if (!p || TE.paperPowers.lights(c, W, H, U, V.t * (V.calm ? 0.02 : 0.085) * W)) return;
    const w = Math.round(W / 2),
      h = Math.round(H / 2),
      sheet = art('spots' + w + 'x' + h, w, h, k => {
        const R = seeded(5);
        for (let i = 0; i < 26; i++) {
          const x = R() * w,
            v = R(),
            y = v * h,
            z = (U / 2) * lerp(0.016, 0.034, Math.abs(v - 0.25)),
            wet = v > V.hz ? 0.42 : 0.9;
          k.fillStyle = ['rgba(255,246,214,.9)', 'rgba(214,247,192,.9)', 'rgba(190,226,240,.9)'][i % 3];
          for (const dx of [-w, 0, w]) {
            k.save();
            k.translate(x + dx, y);
            k.scale(1, wet);
            k.rotate(0.3 + R() * 0.5);
            k.beginPath();
            k.roundRect(-z, -z, z * 2, z * 2, z * 0.35);
            k.fill();
            k.restore();
          }
        }
      }),
      go = ((V.t * (V.calm ? 0.02 : 0.085)) % 1) * W;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.34 * Math.min(1, p.t * 2) * Math.min(1, p.left) * (V.calm ? 0.7 : 0.7 + 0.3 * Math.abs(Math.cos((A.beat() / 4) * Math.PI)));
    c.drawImage(sheet, -go, 0, W, H);
    c.drawImage(sheet, W - go, 0, W, H);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  function drawHeat(c, W, H, U) {
    const p = live.fire,
      q = V.hero;
    if (!p) return;
    const beat = V.calm ? 0.8 : 0.62 + 0.38 * Math.sin(V.t * 2.7) * (p.left < 3 ? Math.sign(Math.sin(V.t * 17)) : 1),
      { x, y, rx, ry } = whereOn(q, 'heat');
    if (TE.paperPowers.heat(c, x + q.dx, y + q.dip - q.hop, rx, ry, beat)) return;
    c.globalCompositeOperation = 'lighter';
    shine(c, '255,150,40', x + q.dx, y + q.dip - q.hop, rx, ry, 0.52 * beat * Math.min(1, p.t * 3));
    c.globalCompositeOperation = 'source-over';
  }
  function drawEmbers(c, W, H, U) {
    if (TE.paperPowers.embers(c, embers, U)) return;
    for (const k of [0, 1]) {
      let some = false;
      c.beginPath();
      for (const e of embers)
        if (e.c === k) {
          const r = U * 0.0062 * e.z * (1 - e.t / e.life);
          c.moveTo(e.x + r, e.y);
          c.arc(e.x, e.y, r, 0, TAU);
          some = true;
        }
      if (!some) continue;
      c.fillStyle = k ? '#ff8a3d' : '#ffce3a';
      c.fill();
    }
  }

  /* ---------- how long it lasts ---------- */
  // Anything your tongue should hurry for burns down like a fuse, round wherever you are looking: the pointer, or your own lily pad.
  function clocks() {
    const a = [];
    if (live.fire) a.push({ k: live.fire.left / live.fire.full, col: '#ffb13d', hot: true });
    if (rush) a.push({ k: 1 - rush.t / rush.secs, col: GOLD });
    for (const id in live) if (SHOW[id].fuse) a.push({ k: live[id].left / live[id].full, col: SHOW[id].fuse }); // a row of SHOW may ask for one, by its colour
    return a;
  }
  // behind: how much of the far side cannot be seen, because you are sitting in front of it
  function fuse(c, x, y, rx, ry, o, w, a0 = -Math.PI / 2, behind = 0) {
    if (TE.paperPowers.fuse(c, x, y, rx, ry, o, w, a0, behind)) return;
    const k = clamp(o.k, 0, 1),
      a1 = a0 + TAU * k,
      far = a0 + Math.PI;
    if (k <= 0) return;
    for (const [z, col] of [
      [w * 1.9, 'rgba(13,58,53,.6)'],
      [w, o.col]
    ]) {
      c.beginPath();
      if (behind) {
        c.ellipse(x, y, rx, ry, 0, a0, Math.min(a1, far - behind));
        if (a1 > far + behind) {
          c.moveTo(x + Math.cos(far + behind) * rx, y + Math.sin(far + behind) * ry);
          c.ellipse(x, y, rx, ry, 0, far + behind, a1);
        }
      } else c.ellipse(x, y, rx, ry, 0, a0, a1);
      c.lineCap = 'round';
      c.lineWidth = z;
      c.strokeStyle = col;
      c.stroke();
    }
    // the end that is burning
    if (Math.abs(a1 - far) < behind) return;
    const ex = x + Math.cos(a1) * rx,
      ey = y + Math.sin(a1) * ry,
      r = w * (V.calm ? 1.3 : 1.35 + 0.45 * Math.sin(V.t * 40) * Math.sin(V.t * 27));
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + V.t * (V.calm ? 0 : 3),
        d = i & 1 ? r * 0.7 : r * 1.9;
      c[i ? 'lineTo' : 'moveTo'](ex + Math.cos(a) * d, ey + Math.sin(a) * d);
    }
    c.closePath();
    c.fillStyle = '#fffbe0';
    c.fill();
  }
  // Where you are looking: at the pointer, or at the end of your tongue if there is a finger there, or else at yourself.
  const eyesOn = () => (V.ptr.in && V.ptr.mouse ? V.ptr : V.ptr.down && V.whip ? V.whip : null);
  function drawClocks(c) {
    const at = eyesOn();
    if (at)
      clocks().forEach((o, i) => {
        const r = V.reach() + 5 + i * 8;
        fuse(c, at.x, at.y, r, r, o, 3.6);
      });
  }
  function drawPadClocks(c, W, H, U) {
    if (eyesOn()) return;
    const q = V.hero;
    clocks().forEach((o, i) => {
      const r = V.leafOf(q).rx + q.size * 0.11 + i * U * 0.026;
      fuse(c, q.x, q.y + q.dip, r, r * 0.375, o, Math.max(3.6, U * 0.0085), Math.PI / 2, 0.5);
    });
  }

  /* ---------- a full stomach ---------- */
  // You fill up as you go. When a streak stops there is a small burp, and when you are full there is a large one.
  const WIND = 0.32, // how long you breathe in for
    LAST = 0.85, // from here on you can feel it coming
    OVER = TE.data.OVER; // how long they stay upside down
  let B = null,
    rush = null,
    thin = 0,
    hic = 0,
    beatAt = -9,
    badge = { n: 0, at: -9 },
    hung = { t: -9, x: 0, y: 0 }; // where that is, in toads from your middle
  const near = () => (B ? 0 : clamp(((TE.game.state.streak.full || 0) - LAST) / (1 - LAST), 0, 1));

  function burp(n, pay, great) {
    if (quiet() || (B && !great)) return;
    B = { t: 0, k: great ? 1 : (n / (n + 60)) * 0.7, n, pay, great, len: 0 };
    if (TE.toads.LOOKS[V.hero.id].sac !== false) {
      V.hero.puffTo = 1;
      V.hero.puffT = WIND;
    }
    if (!great) return;
    A.duck(0.12, 1.5);
    V.hushed = V.t + WIND; // they have heard about this
    V.stare = V.t + WIND + 1.3;
    for (const q of V.toads) q.thinkIn = 0;
  }
  function stepBurp(dt) {
    const q = V.hero,
      b = B,
      st = TE.game.state.streak,
      lv = b && b.t < WIND ? Math.max(q.full, b.great ? 5 : 0) : Math.floor((st.full || 0) * 5.99);
    if (lv > q.full) {
      q.full = lv;
      q.sqv += 4;
    } else if (lv < q.full && (thin -= dt) < 0) {
      q.full--;
      thin = 0.05;
    }
    // it is on its way
    const w = near();
    if (w > 0 && !quiet() && st.idle < 2) {
      hic += dt * lerp(1.5, 3.6, w);
      if (hic >= 1) {
        hic = 0;
        beatAt = V.t;
        A.sfx('gurgle', { k: w });
        if (!V.calm) {
          q.sqv += 4 + 5 * w;
          q.dipv = V.U * 0.09;
          V.ripple(q.x, q.y, q.size * 1.05);
          const m = V.mouthOf(q);
          puff(m.x + rnd(-0.03, 0.03) * V.U, m.y, rnd(-0.02, 0.02), 0.07, rnd(0.006, 0.011), { life: 0.7 });
        }
      }
    }
    if (!b) return;
    const was = b.t,
      over = at => was < at && b.t >= at,
      m = V.mouthOf(q);
    b.t += dt;
    if (b.t < WIND) {
      q.sq += ((b.great ? -1 : -0.6) - q.sq) * towards(12, dt);
      q.sqv = 0;
    } else if (was < WIND) {
      const k = b.k;
      b.len = 0.2 + k * 0.8;
      q.busy = b.len;
      q.sqv = b.great ? 14 : 9;
      A.sfx('burp', { k });
      smoke.push({ x: m.x, y: m.y, t: 0, k, great: b.great });
      wave({ to: b.great ? 1.5 : 0.35 + k * 0.6, life: b.great ? 0.8 : 0.5, a: 0.3 + 0.25 * k, w: 0.012 + 0.02 * k, col: '222,246,206' });
      V.stir(k);
      for (let i = 0; i < 2 + Math.round(k * 6); i++)
        puff(m.x + rnd(-0.02, 0.02) * V.U, m.y, rnd(-0.07, 0.07), rnd(0.09, 0.2), rnd(0.012, 0.02) * (1 + k), { t: -i * 0.05, life: rnd(0.8, 1.3) });
      if (b.pay) V.pop(m.x, crown(), '+' + TE.fmt(b.pay), { size: V.U * (0.044 + 0.03 * k), col: MINT, life: 1.4, need: !!b.great });
      // everybody gets some of it
      for (const o of V.toads) {
        const d = clamp(1 - Math.hypot(o.x - q.x, o.y - q.y) / V.U, 0, 1);
        o.sqv += 5 * k;
        if (b.great && !V.calm) {
          o.blown = 0.34 * Math.sign(o.x - q.x || 1) * (0.35 + d);
          o.happy = 0.45;
          o.awake = V.t + 1.3 + Math.random() * 0.6;
        }
      }
      if (b.great) {
        if (!V.calm) V.shake = 0.7;
        rush = { t: 0, secs: OVER + 0.35, all: 0, got: 0 };
      }
      TE.game.emit('burp', b);
    } else if (b.t < WIND + b.len) q.sq += Math.sin(b.t * 90) * (V.calm ? 0.01 : 0.05);
    if (b.great && b.len && over(WIND + b.len)) q.happy = 0.6;
    if (over(WIND + b.len + 0.35) && b.n >= 30 && !b.great) {
      // The others give it a mark. Nobody has ever been given a ten for anything under five hundred.
      const list = V.toads.filter(o => here(o) && !V.NO_PAD[o.id]),
        mark = b.n >= 500 ? 9 : clamp(Math.round(1 + b.k * 8 + rnd(-1, 0.6)), 0, 8);
      if (list.length) V.say(pick(list), ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][mark] + ' out of ten', '', 1.5);
    }
    if (b.t > WIND + b.len + 1) B = null;
  }
  // What it looks like going past: a ring of the stuff. Whatever it goes over, goes over.
  const smoke = [],
    PUFFS = 15;
  const smokeR = s => V.hero.size * 0.36 + (s.great ? s.t * 1.5 : eOut(s.t / 0.7) * (0.08 + 0.26 * s.k)) * V.U;
  function stepSmoke(dt) {
    for (const s of smoke) {
      s.t += dt;
      if (!s.great || !rush) continue;
      const far = smokeR(s);
      let n = 0;
      for (const f of V.flies)
        if (V.plain(f) && !f.daze && Math.hypot(f.x - s.x, f.y - s.y) < far && s.t < 1.1) {
          f.daze = 0.001;
          f.still = true;
          f.perch = null;
          f.stay = OVER + Math.random() * 0.4;
          f.vx = f.vy = 0;
          rush.all++;
          if (n++ < 2) A.sfx('flop', { n: rush.all, pan: (f.x / V.W) * 1.2 - 0.6 });
        }
    }
    for (let i = smoke.length; i--; ) if (smoke[i].t > (smoke[i].great ? 1.1 : 0.7)) smoke.splice(i, 1);
  }
  function drawSmoke(c, W, H, U) {
    for (const s of smoke) {
      const life = s.great ? 1.1 : 0.7,
        p = s.t / life,
        R = smokeR(s),
        r = U * (0.02 + 0.026 * s.k) * (0.7 + p * 1.3),
        a = (1 - p) * Math.min(1, s.t / 0.09) * (V.calm ? 0.5 : 0.8);
      if (TE.paperPowers.smoke(c, s, R, r, p)) continue;
      for (const [d, col] of [
        [r * 0.16, `rgba(13,58,53,${a * 0.42})`],
        [0, `rgba(222,246,206,${a})`]
      ]) {
        c.beginPath();
        for (let i = 0; i < PUFFS; i++) {
          const b = (i / PUFFS) * TAU + s.t * 0.5,
            z = r * (0.8 + 0.35 * Math.sin(i * 2.3)) + d,
            x = s.x + Math.cos(b) * R,
            y = s.y + Math.sin(b) * R * 0.86;
          c.moveTo(x + z, y);
          c.arc(x, y, z, 0, TAU);
        }
        c.fillStyle = col;
        c.fill();
      }
    }
  }

  /* ---------- and for five seconds, everything is upside down ---------- */
  function stepRush(dt) {
    if (!rush) return;
    rush.t += dt;
    const left = V.flies.filter(f => f.daze > 0 && !f.dead).length;
    if (left > 4) V.spawnIn = Math.max(V.spawnIn, 0.1); // nobody new comes near the place
    if (rush.t < 1.1 || (left && rush.t < rush.secs)) return;
    const every = rush.all > 3 && rush.got >= rush.all;
    rush = null;
    if (!every || quiet()) return;
    A.sfx('tallied');
    if (!V.calm) V.toads.forEach(q => V.after((q.x / V.W) * 0.4, () => V.hop(q, 0.9)));
    if (TE.main.once('allOver')) TE.main.voice('Not one of them got up again.', { p: 3 });
  }
  const dim = () => (rush ? clamp(rush.t / 0.35, 0, 1) * clamp((rush.secs - rush.t) / 0.4, 0, 1) : 0);
  // The pond steps back, and there is a light on every one of them.
  function drawRush(c, W, H, U) {
    if (!rush) return;
    const k = dim();
    c.fillStyle = `rgba(6,44,50,${0.34 * k})`;
    c.fillRect(-20, -20, W + 40, H + 40);
    if (TE.paperFlies.on) return;
    const late = rush.secs - rush.t < 1 && !V.calm ? 0.65 + 0.35 * Math.sin(V.t * 26) : 1;
    for (const f of V.flies)
      if (f.daze > 0 && !f.dead) shine(c, '255,226,122', f.x, f.y, f.size * 1.5, f.size * 1.5, 0.85 * late * Math.min(1, f.daze * 5));
  }
  // They are seeing double. So are you.
  function drawDouble(c, W, H, U) {
    if (!rush || TE.paperFlies.on) return;
    let some = false;
    for (const f of V.flies) {
      if (!(f.daze > 0) || f.dead) continue;
      const a = Math.min(1, f.daze * 4) * f.size * 0.42,
        w = V.t * 3 + f.seed;
      c.globalAlpha = 0.72;
      TE.flies.drawFly(c, f.look || f.type, f.x + Math.cos(w) * a, f.y + Math.sin(w * 0.8) * a * 0.4, f.size * f.grow, f.t, f.rot, 0.06);
    }
    c.globalAlpha = 1;
    // stars, in the traditional arrangement
    c.beginPath();
    for (const f of V.flies) {
      if (!(f.daze > 0) || f.dead) continue;
      for (let i = 0; i < 3; i++) {
        const w = V.t * (V.calm ? 1.2 : 4.4) + f.seed + (i * TAU) / 3,
          x = f.x + Math.cos(w) * f.size * 0.62,
          y = f.y - f.size * 0.62 + Math.sin(w) * f.size * 0.17,
          r = Math.max(1.4, f.size * 0.052) * (1 + 0.35 * Math.sin(w));
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
        some = true;
      }
    }
    if (!some) return;
    c.lineWidth = Math.max(1.2, U * 0.002);
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = GOLD;
    c.fill();
  }

  /* ---------- how you are doing ---------- */
  function drawBadge(c, W, H, U) {
    const g = TE.game,
      st = g.state.streak,
      n = st.n;
    if (n < (g.state.life.caught < 60 ? 8 : 3) || V.only) return; // to begin with there is a toad, and a fly, and nothing else
    const D = g.derived,
      q = V.hero,
      small = V.phone, // out of the narrator's way
      times = 1 + Math.min(n, D.streakCap) * D.streakStep,
      top = n >= D.streakCap,
      full = clamp(st.full || 0, 0, 1),
      soon = near() > 0,
      gone = clamp((st.left / D.streakTime) * 3, 0, 1), // it shrinks away in its last moments
      king = small && V.toads.some(o => o.reigns === 'king'), // and it is in front of nobody with a crown (court.js)
      dx = small ? (king ? 1.66 : 1.02) : whereOn(q.id, 'all').rx / 100, // at the tips of your toes, or beside your head
      dy = small ? (V.others.length ? 1.1 : 0.7) : H - q.y < 80 ? 0.4 : V.others.length ? 0.3 : 0.08, // clear of two lines at your feet, or of three
      k = 1 - Math.exp(-7 * Math.max(0, V.t - hung.t));
    hung = { t: V.t, x: hung.x + (dx - hung.x) * k, y: hung.y + (dy - hung.y) * k };
    const x = q.x - q.size * hung.x,
      y = TE.paperRares.above(x, q.y - q.size * hung.y, Math.max(24, U * 0.046) * 1.17);
    if (n !== badge.n) badge = { n, at: V.t };
    const kick = Math.max(0, 1 - (V.t - badge.at) / 0.14),
      thump = V.calm ? 0 : Math.max(0, 1 - (V.t - beatAt) / 0.2),
      R = Math.max(24, U * 0.046) * (0.7 + 0.3 * gone) * (1 + 0.13 * kick + 0.2 * thump),
      w = Math.max(4, R * 0.17);
    V.disc = { x, y, r: R + w, t: V.t }; // numbers keep out of its way
    if (soon && !TE.paperPage.on) shine(c, '255,226,122', x, y, R * 1.9, R * 1.9, 0.45 + 0.4 * thump);
    c.beginPath();
    c.arc(x, y, R + w * 0.8, 0, TAU);
    c.fillStyle = 'rgba(13,58,53,.8)';
    c.fill();
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.lineWidth = w;
    c.strokeStyle = 'rgba(214,247,192,.16)';
    c.stroke();
    if (full > 0.004) {
      c.beginPath();
      c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * full);
      c.lineCap = 'round';
      c.strokeStyle = soon ? GOLD : MINT;
      c.stroke();
    }
    TE.paperPage.dial(c, x, y, R + w * 0.8, w, full, { ink: soon ? GOLD : MINT, behind: soon && GOLD });
    const text = n > 99999 ? TE.fmt(n) : String(n),
      z = R * 0.8 * Math.min(1, 3.1 / text.length);
    const worth = times < 1.05 ? '' : '×' + times.toFixed(1); // it is not worth mentioning yet
    V.text(c, x, y + z * (worth ? 0.2 : 0.36), text, z, CREAM, 0);
    if (worth) V.text(c, x, y + R * 0.66, worth, Math.max(11, R * 0.43), top ? GOLD : '#dff2d8', 0);
  }

  /* ---------- hooks ---------- */
  let wired = false,
    sizzled = -9;
  function wire(g) {
    wired = true;
    g.on('catch', r => {
      if (live.fire && V.t - sizzled > 0.07) {
        sizzled = V.t;
        A.sfx('sizzle');
      }
      if (rush) rush.got += r.over || (r.still === 2 ? 1 : 0);
    });
  }
  function step(dt) {
    if (!wired) wire(TE.game);
    for (const r of rings) r.t += dt;
    for (let i = rings.length; i--; ) if (rings[i].t >= rings[i].life) rings.splice(i, 1);
    stepPowers(dt);
    stepBurp(dt);
    stepSmoke(dt);
    stepRush(dt);
    stepCroak(dt);
    for (const q of all()) {
      if (q.lit > 0) q.lit = Math.max(0, q.lit - dt / 0.26);
      if (q.blown) {
        q.lean = q.blown * Math.cos(q.blown0 * 11) * Math.exp(-q.blown0 * 5);
        q.blown0 += dt;
        if (q.blown0 > 0.8) q.lean = q.blown = 0;
      } else q.blown0 = 0;
      if (q.dip || q.dipv) {
        q.dipv = (q.dipv || 0) + (-q.dip * 420 - (q.dipv || 0) * 13) * dt;
        q.dip += q.dipv * dt;
        if (Math.abs(q.dip) < 0.05 && Math.abs(q.dipv) < 1) q.dip = q.dipv = 0;
      }
    }
  }
  // How dark somebody is, so that the light can go easy on the pale ones.
  const shades = {};
  const dark = id => shades[id] || (shades[id] = 1.25 - hexToRgb(TE.toads.LOOKS[id].skin).reduce((a, v) => a + v, 0) / 765);
  function pose(q, p) {
    if (q.lit > 0 && !TE.paperPowers.on) p.glow = q.lit * (C && C.self ? 0.25 : 0.46) * dark(q.id);
    if (q.awake > V.t) p.awake = true;
    if (C && !C.self) {
      if (C.hear.has(q)) {
        p.awake = true;
        p.blink = 0;
        if (q.hero && !V.calm) p.full = Math.max(p.full || 0, Math.min(5, Math.ceil((C.t / BREATH) * 5)));
        if (q.hero) p.cheeks = Math.min(1, C.t / 0.12) * 0.85;
      }
      if (q.hero) p.open = Math.max(p.open, lips(C.t - OUT));
    }
    if (dressed && q.id === 'spadefoot' && !q.hero) {
      p.hats = SOUWESTER;
      if (live.awake && live.awake.left < 2.4) p.blink = Math.max(p.blink, 0.45); // and there it is
    }
    if (live.horse && live.horse.caps.has(q) && !p.hats) p.hats = CAP;
    if (live.butter) p.awake = true;
    if (!q.hero) return;
    if (live.fire && !cooling(live.fire)) p.tongue = HOT.mid;
    const w = near(),
      up = V.calm ? 0 : Math.max(0, 1 - (V.t - beatAt) / 0.24); // it comes up, and he gets it down again
    if (w > 0) {
      p.awake = true;
      p.cheeks = 0.2 + 0.3 * w + 0.45 * up;
      p.full = up > 0.3 ? 7 : 6;
      if (V.calm) return;
      p.lean += Math.sin(V.t * 57) * 0.008 * (0.4 + w);
      p.squash = clamp(p.squash + 0.12 * w + Math.sin(V.t * 44) * 0.06 * (0.3 + w), -1, 1);
    }
    if (B && B.t < WIND) {
      p.cheeks = Math.min(1, B.t / 0.1) * (B.great ? 1 : 0.5 + 0.5 * B.k);
      p.awake = true;
      p.blink = 0;
      if (B.great) p.full = 7;
    } else if (B && B.great && B.t < WIND + B.len) p.blink = 1;
  }
  const SOUWESTER = ['souwester'],
    CAP = ['jockey'];
  // Neither of these is for sale.
  TE.toads.HATS.jockey = c => {
    const K = '#17302f',
      dome = () => {
        c.beginPath();
        c.moveTo(-28, 3);
        c.bezierCurveTo(-31, -20, -18, -31, 0, -31);
        c.bezierCurveTo(18, -31, 31, -20, 28, 3);
        c.quadraticCurveTo(0, 9, -28, 3);
        c.closePath();
      };
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 3;
    c.strokeStyle = K;
    dome();
    c.fillStyle = '#2f9e94';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#fff6d6';
    c.beginPath();
    c.moveTo(0, -34);
    c.bezierCurveTo(-13, -24, -13, -8, -10, 10);
    c.lineTo(10, 10);
    c.bezierCurveTo(13, -8, 13, -24, 0, -34);
    c.fill();
    c.restore();
    dome();
    c.stroke();
    // the peak, and the button on top
    c.beginPath();
    c.moveTo(-23, 1);
    c.bezierCurveTo(-20, -9, 20, -9, 23, 1);
    c.bezierCurveTo(20, 12, -20, 12, -23, 1);
    c.closePath();
    c.fillStyle = '#ffd35a';
    c.fill();
    c.stroke();
    oval(c, 0, -31.5, 4.6, 3.8);
    c.fillStyle = '#ffd35a';
    c.fill();
    c.stroke();
    c.restore();
  };
  TE.toads.HAT_TALL.jockey = 33;
  TE.toads.HATS.souwester = c => {
    const K = '#4a3208';
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 3;
    c.strokeStyle = K;
    c.beginPath();
    c.moveTo(-46, 7);
    c.bezierCurveTo(-34, -8, -28, -4, -25, -6);
    c.bezierCurveTo(-26, -30, -14, -36, 0, -36);
    c.bezierCurveTo(14, -36, 26, -30, 25, -6);
    c.bezierCurveTo(30, -4, 40, -6, 50, 9);
    c.bezierCurveTo(30, 3, 14, 6, 0, 6);
    c.bezierCurveTo(-16, 6, -30, 3, -46, 7);
    c.closePath();
    c.fillStyle = '#f7c531';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-25, -6);
    c.quadraticCurveTo(0, 1, 25, -6);
    c.moveTo(0, -36);
    c.quadraticCurveTo(-3, -18, 0, -3);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(74,50,8,.55)';
    c.stroke();
    c.beginPath();
    c.moveTo(9, -29);
    c.quadraticCurveTo(17, -24, 18, -14);
    c.lineWidth = 3.4;
    c.strokeStyle = 'rgba(255,255,235,.75)';
    c.stroke();
    c.restore();
  };
  TE.toads.HAT_TALL.souwester = 36;

  V.join('step', step);
  V.join('pose', pose);
  V.join('under', under);
  V.join('number', o => {
    if (live.fire) Object.assign(o, { size: o.size * 1.25, col: '#ffd36b' });
    if (rush && (o.lick.over || o.lick.still === 2)) Object.assign(o, { size: o.size * 1.2, col: GOLD });
  });
  V.join('moon', drawBall);
  V.join('water', drawRings);
  V.join('water', drawPrints);
  V.join('middle', drawHeat);
  V.join('middle', drawLights);
  V.join('middle', drawRush);
  V.join('middle', drawPadClocks);
  V.join('flies', drawDouble);
  V.join('flies', drawSmoke);
  V.join('flies', drawBot);
  V.join('front', drawEmbers);
  V.join('front', drawWarmth);
  V.join('front', drawWords);
  V.join('top', drawBadge);
  V.join('top', drawClocks);
  V.join('top', drawSum);
  // Nobody hums while everybody is listening.
  const hum = V.puffUp;
  V.puffUp = (...a) => (C && !C.self ? 0 : hum(...a));
  Object.assign(V, { bigCroak, burp });
  V.stage.powers = () => !!(C || rush);
  TE.powers = { live, SHOW, ring };
})(typeof window !== 'undefined' ? window : globalThis);
