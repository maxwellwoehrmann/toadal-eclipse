/* Toadal Eclipse: the arrivals.
   Everybody who comes to live here turns up like themselves. The small ones fall out of the sky, the large ones fall harder, and
   the ones who live in the water or the mud were in it all along. Then what it looks like to buy a great many, and what it looks
   like when a kind of toad becomes twice as good.
   All of it is only for show. The rules have already happened by the time it starts, and any of it can be dropped half way. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval, line, smooth, mix, TAU } = TE.draw,
    { LOOKS, BOX, UNITS, drawToad, tall, at: whereOn } = TE.toads,
    { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), // from 0 to 1 between two moments
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))), // up and down again between two moments
    ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t)); // something that has just been hit
  const sweep = (list, gone) => {
      for (let i = list.length - 1; i >= 0; i--) if (gone(list[i])) list.splice(i, 1);
    },
    passed = (e, at) => e.was < at && e.t >= at; // has this moment just come?
  const G = () => TE.game,
    S = () => TE.game.state;
  const NO_PAD = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1 },
    HEAVY = { bullfrog: 1, cane: 1, goliath: 1.9 };
  // Nobody turns up in the middle of these.
  const shut = () => V.only || V.egg || V.leaving || (TE.finale && TE.finale.on);
  const panOf = q => (q.x / V.W) * 1.4 - 0.7,
    sound = (name, q, o) => A.sfx(name, { size: LOOKS[q.id].scale, pan: panOf(q), ...o });

  /* ---------- sounds of their own ---------- */
  const { tone, hiss, rattle, hz, degree, VOICES } = A.kit;
  // One note that slides from one pitch to another in slide seconds, and is gone after secs.
  const slip = (d, t, type, from, to, slide, secs, level, rise = 0.004) =>
    tone(d, t, type, [[0, from], [slide, to]], [[rise, level], [secs, 0]]);
  Object.assign(A.SFX, {
    // Another one, and another one: each a step further up the scale, until there is a pause.
    onemore(d, t, o) {
      const f = hz(degree((o.size > 1.25 ? 0 : o.size < 0.75 ? 9 : 5) + (o.i || 0), A.state.night > 0.5) + 12),
        v = o.i > 8 ? 0.72 : 1;
      slip(d, t, 'sine', f * 0.5, f, 0.045, 0.14, 0.24 * v, 0.01);
      hiss(d, t, 0.07, 0.05 * v, 1500, 600, 0.8);
    },
    // Somebody who has never been told to put anything down gently. k: 1 a bullfrog, 2 a goliath.
    thud(d, t, o) {
      const k = o.k || 1,
        f = 1 / Math.sqrt(k);
      slip(d, t, 'sine', 96 * f, 44 * f, 0.13 * k, 0.19 * k, 0.5 + 0.12 * k);
      hiss(d, t, 0.1 * k, 0.32, 420, 120, 0.6, 'lowpass');
      hiss(d, t + 0.03, 0.28 * k, 0.11 * k, 1900, 420, 0.7);
    },
    // The ground, when it has something to say.
    rumble(d, t, o) {
      const s = o.secs || 1;
      hiss(d, t, s, 0.6, 90, 160, 0.7, 'lowpass');
      slip(d, t, 'sine', 40, 55, s, s, 0.2, s * 0.7);
    },
    blub(d, t, o) {
      const f = (o.f || 260) * (0.9 + Math.random() * 0.2);
      slip(d, t, 'sine', f, f * 2.1, 0.05, 0.06, 0.15, 0.006);
    },
    // A block of ice, put down on a leaf.
    clunk(d, t) {
      slip(d, t, 'triangle', 880, 640, 0.05, 0.07, 0.22);
      slip(d, t, 'sine', 210, 150, 0.08, 0.12, 0.3);
      for (let i = 0; i < 4; i++) slip(d, t + 0.03 + i * 0.035, 'sine', 2100 + Math.random() * 1700, 2000, 0.07, 0.07, 0.04);
    },
    // One toe.
    tap: (d, t) => slip(d, t, 'triangle', 1500, 950, 0.018, 0.035, 0.34, 0.001),
    clack: (d, t, o) => slip(d, t, 'triangle', o.f || 420, (o.f || 420) * 0.72, 0.03, 0.06, 0.2, 0.002),
    // Two eyes, both at once, and wide.
    open: (d, t) => slip(d, t, 'triangle', 480, 1250, 0.09, 0.24, 0.12, 0.008),
    // It is the size of a paper clip.
    peep(d, t) {
      VOICES.peeper(d, t, 4, 2.4);
      VOICES.peeper(d, t + 0.13, 9, 2.6);
    },
    // Cows. n is which: they are not all the same size.
    low(d, t, o) {
      const k = [1, 1.13, 1.32, 1.42, 1.3][(o.n || 0) % 5];
      rattle(d, t, 98 * k, {
        dur: o.n ? 0.8 : 1.05,
        rate: 120,
        from: 0.82,
        to: 0.78,
        level: (o.v || 1) * (o.n ? 0.62 : 0.85),
        floor: 0.8,
        mouth: [260 * k, 620 * k, 1400].map((f, i) => [f, 2 + i * 2, [1, 0.5, 0.12][i]])
      });
    },
    // The first one has a bell. You can tell that she has thought about it.
    bell(d, t) {
      const k = 0.99 + Math.random() * 0.02;
      slip(d, t, 'triangle', 560 * k, 556 * k, 0.1, 0.17, 0.1, 0.002);
      slip(d, t, 'triangle', 836 * k, 830 * k, 0.1, 0.13, 0.07, 0.002);
    },
    // A very small coronation.
    crowned(d, t) {
      [0, 7, 12, 16].forEach((s, i) => slip(d, t + (i ? 0.1 + i * 0.012 : 0), 'triangle', hz(s + 24), hz(s + 24), 0.5, 0.7, i ? 0.075 : 0.12, 0.02));
      slip(d, t, 'sine', 2093, 2093, 0.2, 0.3, 0.06, 0.002);
    },
    wing: (d, t) => hiss(d, t, 0.16, 0.5, 800, 260, 0.8),
    // Somebody has found the switch.
    lamp(d, t) {
      for (const at of [0, 0.12, 0.3]) slip(d, t + at, 'square', 1400, 1300, 0.01, 0.014, 0.045, 0.001);
      [36, 43, 52].forEach((s, i) => slip(d, t + 0.3, 'sine', hz(s), hz(s), 0.5, 1.1, 0.06 - i * 0.015, 0.05));
    },
    // Everybody, slightly off the ground.
    hum(d, t) {
      for (const [type, k, l] of ['sine', 'triangle'].map((n, i) => [n, 1 + i, i ? 0.03 : 0.12]))
        tone(d, t, type, [0, 1.2, 3.4, 4.2].map((s, i) => [s, [110, 165, 165, 104][i] * k]), [0.6, 3.4, 4.3].map((s, i) => [s, i < 2 ? l : 0]));
    }
  });

  /* ---------- what a landing does to everybody else ---------- */
  // Lily pads give. Each is a small spring, up and down and from side to side, and is forgotten once it is still again.
  const afloat = new Set(),
    BIGGER = 1.08; // how large lily pads are, once they are the bigger sort
  function padOf(q) {
    afloat.add(q);
    return q.pad || (q.pad = { y: 0, vy: 0, a: 0, va: 0, k: 1, grow: 0, t: 0 });
  }
  function push(q, down, turn = 0) {
    if (V.calm) return;
    const p = padOf(q);
    p.vy = Math.min(p.vy + down * V.U, V.U * 0.45);
    p.va = clamp(p.va + turn, -1.6, 1.6);
  }
  // A squash (more than 0) or a stretch, and whatever comes of it.
  const kick = (q, v) => {
    if (!V.calm) q.sqv = v;
  };
  // From a share of its size to all of it: a new one coming up, or an old one getting larger.
  const spread = (q, from, wait = 0) => Object.assign(padOf(q), { k: from, grow: from, t: -wait });
  function stepPads(dt) {
    V.padK = S().up.pads ? BIGGER : 1;
    for (const q of afloat) {
      const p = q.pad,
        n = Math.ceil(dt / 0.02), // in small steps, because on a slow machine a spring in large steps throws people at the Moon
        h = dt / n;
      for (let i = 0; i < n; i++) {
        p.vy += (-p.y * 240 - p.vy * 12) * h;
        p.y += p.vy * h;
        p.va += (-p.a * 95 - p.va * 4.6) * h;
        p.a += p.va * h;
      }
      if (p.grow) {
        const k = ramp((p.t += dt), 0, 0.32);
        p.k = lerp(p.grow, 1, V.calm ? soft(k) : past(k));
        if (k >= 1) p.grow = 0;
      }
      const still = p.k === 1 && Math.abs(p.y) < 0.2 && Math.abs(p.vy) < 2 && Math.abs(p.a) < 0.004 && Math.abs(p.va) < 0.04;
      q.y = V.waterY(q.v) + (still ? 0 : p.y);
      if (still) {
        q.pad = null;
        afloat.delete(q);
      }
    }
  }
  // It goes out from there in a ring: the near ones are lifted first, and higher.
  function shock(q, k, far = 0.26, speed = 1.9) {
    if (V.calm) return;
    for (const o of [V.hero, ...V.toads]) {
      const d = Math.hypot(o.x - q.x, (o.y - q.y) * 1.6) / V.U;
      if (o === q || d > far || o.dropY || o.up || o.hidden || o.away) continue;
      const p = k * (1 - (0.65 * d) / far);
      V.after(0.03 + d / speed, () => {
        V.hop(o, p);
        push(o, 0.1 * p, (o.x < q.x ? -1 : 1) * p * 0.7);
      });
    }
  }
  // Somebody close by has made a noise.
  function flinch(q, r) {
    for (const o of [V.hero, ...V.toads])
      if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < r * V.U) {
        o.happy = Math.max(o.happy || 0, 0.35);
        if (!V.calm) o.sqv += 6;
      }
  }
  // Looking at things. A toad can be asked to, and mostly will.
  const watch = (q, x, y, secs) => {
      q.aimAt = { x, y, t: V.t + secs };
      q.thinkIn = 0;
    },
    face = q => {
      const p = whereOn(q, 'face', q, 10);
      return [p.x, p.y];
    };
  function stare(x, y, secs, share = 1) {
    for (const o of [V.hero, ...V.toads]) if (Math.random() < share) watch(o, x, y, secs);
  }

  /* ---------- water ---------- */
  // Bubbles: up through it, a moment on top of it, and gone.
  const bubbles = [];
  function bubble(x, y, r, wait = 0) {
    if (bubbles.length < 24) bubbles.push({ x: x + rnd(-3, 3) * r, y, r: r * rnd(0.6, 1.2), t: -wait, life: rnd(0.45, 0.7) });
  }
  function stepBubbles(dt) {
    for (const b of bubbles) {
      const was = b.t;
      b.t += dt;
      if (was < 0 && b.t >= 0 && Math.random() < 0.6) A.sfx('blub', { pan: panOf(b) });
      if (b.t >= b.life) V.ripple(b.x, b.y, b.r * 2.4);
    }
    sweep(bubbles, b => b.t >= b.life);
  }
  function drawBubbles(c) {
    for (const b of bubbles) {
      if (b.t < 0) continue;
      const k = b.t / b.life,
        r = b.r * (0.5 + 0.5 * k),
        y = b.y - V.U * 0.02 * k;
      if (TE.paperCourt.bubble(c, b.x, y, b.r, k)) continue;
      oval(c, b.x, y, r, r);
      c.fillStyle = 'rgba(214,246,238,.28)';
      c.fill();
      c.lineWidth = Math.max(1, r * 0.2);
      c.strokeStyle = 'rgba(236,255,250,.85)';
      c.stroke();
      oval(c, b.x + r * 0.35, y - r * 0.35, r * 0.24, r * 0.2);
      c.fillStyle = '#fff';
      c.fill();
    }
  }
  // It gets out of the way: a ring of drops, up and outwards, from the edge of whatever has just come down.
  function splat(x, y, r, n, k = 1) {
    if (V.calm) n /= 3;
    for (let i = 0; i < n && V.bits.length < 260; i++) {
      const a = (TAU * (i + Math.random())) / n;
      V.bits.push({
        x: x + Math.cos(a) * r,
        y: y + Math.sin(a) * r * 0.32,
        vx: Math.cos(a) * V.U * rnd(0.08, 0.24) * k,
        vy: -V.U * rnd(0.24, 0.5) * k * (1 - 0.3 * Math.sin(a)),
        t: 0,
        life: rnd(0.5, 0.85),
        s: V.U * rnd(0.005, 0.01) * Math.sqrt(k),
        col: pick(['#e8fbf2', '#e8fbf2', '#bfe9dc']),
        spin: rnd(-4, 4)
      });
    }
  }

  /* ---------- how each of them arrives ---------- */
  // Each has a plan, in seconds. Those who fall start counting when they land, the others when they set off.
  //   0.5(e, q): what happens at that moment. end: when it is over.
  //   start, step(e, q, t, dt), pose(e, q, P, t): the rest of it. under: painted on the water. over: painted in front of everybody.
  //   hello: when the narrator says who it is. named: how much later you are told what they are called.
  //   e.first: the first one ever. Those take their time. gentle: nothing in it that anybody in Calm would mind.
  const shows = [];
  const PLANS = {
    common: {
      end: 0.9,
      0.42: speak,
      0.5: (e, q) => watch(q, ...face(V.hero), 0.9)
    },
    // It is the size of a paper clip, and it is very loud.
    peeper: {
      end: 1.3,
      hello: 0.3,
      0.2(e, q) {
        q.puffTo = 1.15;
        q.puffT = 0.36;
        if (!e.first) return sound('voice', q, { id: 'peeper', up: 1, i: q.i });
        sound('peep', q);
        for (let i = 0; i < 3; i++) TE.powers.ring({ x: q.x, y: q.y, from: 0.05, to: 0.42, life: 0.75, w: 0.022, a: 0.55, t: -i * 0.1 });
        flinch(q, 0.45);
      }
    },
    // She keeps them shut until she has everybody's attention.
    redeye: {
      end: 1.7,
      hello: 0.62,
      0.62(e, q) {
        kick(q, -7);
        watch(q, ...face(V.hero), 1.2);
        if (!e.first) return speak(e, q);
        const m = V.mouthOf(q);
        sound('open', q);
        V.smack(m.x, m.y - q.size * 0.24, q.size * 0.5);
        kick(V.hero, -9);
        watch(V.hero, ...face(q), 1);
        shock(q, 0.5, 0.2);
      },
      pose(e, q, P, t) {
        P.blink = t < 0.62 ? 1 : 0;
        if (t > 0.62) P.squash -= 0.35 * (1 - ramp(t, 0.8, 1.6));
      }
    },
    // Very calm. Lands as if it had been there all along, and taps one toe.
    dart: {
      end: 1.4,
      flat: 0.7,
      0.4: tapToe,
      0.55: tapToe,
      0.7: tapToe,
      pose(e, q, P) {
        P.blink = 0;
        P.look = { x: 0, y: 0 };
      },
      over(c, e, q, t) {
        const k = e.tap === undefined ? 1 : (t - e.tap) / 0.12,
          z = q.size;
        if (k >= 1) return;
        const toe = whereOn(q, 'toe');
        if (TE.paperCourt.tap(c, toe.x, toe.y, z, k)) return;
        c.save();
        c.translate(toe.x, toe.y);
        for (const a of [-1.9, -1.1, -0.3]) {
          const x = Math.cos(a) * z,
            y = Math.sin(a) * z,
            [r0, r1] = [0.1 + 0.1 * k, 0.2 + 0.16 * k];
          line(c, [[x * r0, y * r0], [x * r1, y * r1]], Math.max(1.2, z * 0.05 * (1 - k)), '#fff6d6');
        }
        c.restore();
      }
    },
    // A block of ice with somebody in it. He says it is fine. (All of that is in landed(), because there is a pond where everybody is.)
    wood: { end: 1.5 },
    // First there is a splash, and nobody. Then there is what it had for lunch. Then there is the rest of it.
    glass: {
      end: 1.6,
      hello: 0.5,
      1.4: speak,
      pose(e, q, P, t) {
        P.fade = 0.1 + (e.falling ? 0 : 0.9 * soft(ramp(t, 0.55, 1.35)));
      },
      over(c, e, q, t) {
        const a = e.falling ? 1 : 1 - ramp(t, 1.05, 1.5),
          p = whereOn(q, 'meal');
        c.globalAlpha = a;
        if (a > 0 && !TE.paperToads.lunch(c, q)) drawFly(c, 'fly', p.x, p.y + q.dropY - q.hop, q.size * 0.42, 1, 0.25, 0.1);
        c.globalAlpha = 1;
      }
    },
    // He looks at you as if deciding something. You look somewhere else.
    bullfrog: {
      end: 3,
      hello: 0.4,
      0.12: (e, q) => watch(V.hero, ...face(q), 1.3),
      0.3: (e, q) => watch(q, ...face(V.hero), 2.4),
      0.8: speak,
      1.5(e, q) {
        if (!e.first) return;
        watch(V.hero, V.hero.x + (q.x > V.hero.x ? -1 : 1) * V.U, V.hero.y - V.U * 0.7, 1.1);
        V.hero.blinkT = 0.16;
      },
      pose(e, q, P, t) {
        if (t > 0.3) P.blink = 0;
      }
    },
    // You only bought the one.
    cane: {
      end: 1.9,
      hello: 0.7,
      0.4: speak,
      0.55: (e, q) => e.first && drop('cane', 1, q, 0),
      0.95: (e, q) => e.first && drop('cane', 1, q, 0)
    },
    // The first time it has been there for a while, and you had taken it for something else.
    goliath: {
      end: 2.2,
      hello: 0.35,
      hill: 1.75,
      gentle: 1,
      start(e, q) {
        if (!e.first) return;
        e.hill = 0.001;
        q.hidden = true;
        sound('rumble', q, { secs: 1.3 });
      },
      // Until it jumps. In Calm it only takes the grass off.
      before(e, q, dt) {
        const t = (e.hill += dt);
        hold(q);
        if (t < 1) {
          if (!V.calm) V.shake = Math.max(V.shake, 0.32 * ramp(t, 0, 0.7));
          if (Math.random() < dt * 9) V.ripple(q.x + rnd(-0.7, 0.7) * q.size, q.y, q.size * 0.5);
        }
        if (Math.random() < dt * 5) stare(q.x, whereOn(q, 'face').y, 0.7, 0.4);
        if (t < this.hill) return;
        e.hill = 0;
        q.hidden = false;
        q.dropY = V.calm ? 0 : -1;
        q.vy = -V.H * 1.55;
        V.burst(...face(q), 18, ['#7fae52', '#5f8f3c', '#a8d977', '#fff6d6'], 1.2, 1.3);
        sound('wing', q);
      },
      land(e, q) {
        if (V.calm) return;
        sound('thud', q, { k: 2.4 });
        V.shake = 1;
        V.stop = 0.05;
        for (let i = 0; i < 3; i++) V.rings.push({ x: q.x, y: q.y, t: -i * 0.13, r: q.size * (1.1 + i * 0.7) });
        splat(q.x, q.y, q.size * 0.75, 30, 1.55);
        shock(q, 1.25, 2.8, 2.3);
        for (const f of V.flies) {
          const d = Math.hypot(f.x - q.x, f.y - q.y) / V.U;
          if (d > 0.8 || f.still || !V.plain(f)) continue;
          f.vx += (Math.sign(f.x - q.x) || 1) * (0.8 - d) * V.U;
          f.vy -= (0.9 - d) * V.U * 0.7;
        }
        if (e.first && V.cowAt.length) V.after(1, () => A.sfx('low', { v: 0.5, pan: -0.3 }));
      },
      pose(e, q, P, t) {
        if (V.calm && !e.first) P.fade = soft(ramp(t, 0, 0.6));
      },
      under(c, e, q) {
        if (e.hill) hill(c, q, e.hill);
      }
    },
    // A dark shape under the water, some bubbles, and then she is lying on it as if she had been left there.
    surinam: {
      end: 2.3,
      hello: 0.95,
      gentle: 1,
      start(e, q) {
        q.hidden = true;
        e.side = q.x < V.W / 2 ? 1 : -1;
        for (let i = 0; i < 5; i++) bubble(q.x + rnd(-0.2, 0.2) * q.size, q.y, q.size * 0.05, 0.3 + i * 0.13);
      },
      0.85(e, q) {
        q.hidden = false;
        V.ripple(q.x, q.y, q.size * 0.55);
        V.ripple(q.x, q.y, q.size * 0.4);
        sound('plop', q, { size: 1.5 });
      },
      1.75: e => e.first && V.birth(),
      pose(e, q, P, t) {
        P.fade = ramp(t, 0.85, 1.08);
        if (!V.calm) P.squash += ring(t - 0.95, 0.8, 15, 5);
      },
      under(c, e, q, t) {
        const a = 0.5 * ramp(t, 0, 0.45) * (1 - ramp(t, 0.95, 1.2));
        if (a > 0) shadow(c, q, q.x + e.side * V.U * 0.2 * (1 - eOut(ramp(t, 0, 0.9))), q.y + q.size * 0.1 * (1 - ramp(t, 0.8, 1)), a);
      }
    },
    // It smiles at you. You smile back. Neither of you mentions it.
    axolotl: {
      end: 2.9,
      hello: 1,
      gentle: 1,
      start(e, q) {
        e.from = V.W + q.size * 0.8 - q.x;
        e.wake = 0;
        q.away = { x: q.x + e.from, y: q.y, size: q.size, v: q.v };
      },
      0.95(e, q) {
        q.away = null;
        kick(q, 9);
        V.splash(q.x, q.y, q.size * 0.7);
        sound('plop', q, { size: 0.9 });
      },
      1.15: (e, q) => watch(q, ...face(V.hero), 1.3),
      1.45(e, q) {
        watch(V.hero, ...face(q), 0.9);
        if (e.first) V.hero.happy = 0.75;
      },
      2.45(e, q) {
        watch(q, q.x + V.U, q.y - V.U, 0.8);
        if (e.first) watch(V.hero, V.hero.x - V.U, V.hero.y - V.U, 0.8);
      },
      step(e, q, t, dt) {
        if (!q.away) return;
        q.away.x = q.x + e.from * (1 - eOut(ramp(t, 0, 0.95)));
        q.away.y = q.y + Math.sin(t * 13) * V.U * 0.005;
        if ((e.wake -= dt) > 0) return;
        e.wake = 0.075;
        V.ripple(q.away.x + q.size * 0.4, q.y, q.size * 0.3);
      },
      pose(e, q, P, t) {
        if (q.away) P.lean = -0.24 * (1 - ramp(t, 0.5, 0.95)) + Math.sin(t * 13) * 0.09;
      }
    },
    // Down past the Moon, slowly, and on to the edge of your own lily pad. She takes off the helmet, looks around, puts it back on,
    // and goes to where she lives. The next ones already know the way.
    clawed: {
      end: 4.7,
      hello: 2.2,
      named: 1.3,
      gentle: 1,
      floats: 1,
      start(e, q) {
        e.t = e.first ? 0 : 0.6;
        q.away = { x: V.W / 2, y: -q.size, size: q.size, v: e.first ? V.hero.v + 0.01 : q.v };
      },
      1.9(e, q) {
        sound('clack', q, { f: 300 });
        kick(q, 6);
        if (e.first && q.away) {
          push(V.hero, 0.1, -0.4);
          return watch(V.hero, q.away.x, whereOn(q, 'face', { ...q.away, size: q.size }).y, 1.9);
        }
        q.away = null;
        q.tips = V.t + 0.3;
        V.ripple(q.x, q.y, q.size * 0.6);
        push(q, 0.14, 0.5);
      },
      2.35: e => e.first && A.sfx('clack', { f: 620 }),
      3.35(e, q) {
        if (!e.first) return;
        A.sfx('clack', { f: 430 });
        kick(q, 5);
        q.blinkT = 0.16;
      },
      3.7: e => e.first && push(V.hero, 0.08, -0.4),
      4.2(e, q) {
        if (!e.first) return;
        q.away = null;
        kick(q, 9);
        V.splash(q.x, q.y, q.size);
        sound('plop', q);
        push(q, 0.2, 0.6);
      },
      step(e, q, t) {
        if (!q.away) return;
        const h = V.hero,
          // where she comes down, and how large
          [x, y, z] = e.first ? [h.x - V.leafOf(h).rx + h.size * 0.24, h.y + h.size * 0.03, 1.22] : [q.x, q.y, 1],
          k = ramp(t, e.first ? 0 : 0.6, 1.9),
          w = Math.pow(1 - k, 1.5),
          j = ramp(t, 3.7, 4.2);
        q.away.x = lerp(x, q.x, j) + (V.W * 0.62 - x) * Math.pow(1 - k, e.first ? 4 : 1.5) * 0.8 + Math.sin(t * 3.4) * V.U * 0.05 * w; // round your face, and not across it
        q.away.y = lerp(-q.size * 0.5, lerp(y, q.y, j), k * (1.3 - 0.3 * k)) - Math.sin(j * Math.PI) * V.U * 0.16;
        q.away.size = q.size * lerp(z, 1, j);
      },
      pose(e, q, P, t) {
        if (q.away && t < 1.9) {
          P.lean = Math.cos(t * 3.4) * 0.17 * (1 - ramp(t, 1.4, 1.9));
          P.squash = -0.25;
          P.look = { x: 0, y: 0.6 };
        } else if (e.first && t < 3.7) {
          P.helm = 52 * (past(ramp(t, 2.35, 2.6)) * (1 - soft(ramp(t, 3.15, 3.35))));
          if (t > 2.5 && t < 3.15) P.look = { x: t < 2.82 ? -0.9 : 0.9, y: -0.1 };
        } else if (q.away) P.squash = -0.7;
      }
    },
    // The mud swells. One eye. The other eye. That will do for this year.
    spadefoot: {
      end: 2.7,
      hello: 0.8,
      gentle: 1,
      start(e, q) {
        q.heap = 0;
        q.rise = -1;
        for (let i = 0; i < 3; i++) bubble(q.x, q.y, q.size * 0.05, 0.1 + i * 0.16);
      },
      0.5(e, q) {
        sound('blub', q, { f: 130 });
        V.ripple(q.x, q.y, q.size * 0.8);
      },
      1.05: (e, q) => sound('clack', q, { f: 700 }),
      1.45(e, q) {
        sound('clack', q, { f: 820 });
        watch(q, ...face(V.hero), 0.9);
      },
      2.25: (e, q) => sound('clack', q, { f: 260 }),
      step(e, q, t) {
        q.busy = 0.05; // not now
        q.heap = past(ramp(t, 0, 0.5));
        q.rise = lerp(-1, G().derived.thunder ? 1 : 0, soft(ramp(t, 0.7, 0.95)));
        e.dome = bump(t, 0.4, 0.95);
      },
      pose(e, q, P, t) {
        const again = ramp(t, 2.25, 2.37);
        P.open = 0;
        P.wink = [1.05, 1.45].map(s => Math.max(1 - ramp(t, s, s + 0.07), again));
      },
      done(e, q) {
        q.busy = 0;
      }
    },
    // The mud heaves, twice. A nose comes out of it, meets your eye, and goes back in.
    purple: {
      end: 3.1,
      hello: 2.5,
      gentle: 1,
      start(e, q) {
        q.heap = 0;
        q.rise = -1;
      },
      0.5: (e, q) => sound('blub', q, { f: 110 }),
      0.95(e, q) {
        sound('blub', q, { f: 90 });
        push(V.hero, 0.08, 0.3);
        stare(q.x, q.y, 1.6, 0.5);
      },
      1.35(e, q) {
        sound('plop', q, { size: 0.8 });
        V.burst(q.x, q.y - q.size * 0.2, 7, ['#4b3a2a', '#6a5340'], 0.7, 1.1);
      },
      2.4(e, q) {
        sound('blub', q, { f: 170 });
        V.ripple(q.x, q.y, q.size * 0.7);
      },
      step(e, q, t) {
        const night = G().derived.toad.purple.total > 0; // it will risk it for longer
        q.heap = past(ramp(t, 0, 0.45));
        q.rise = lerp(lerp(-1, 0.62, past(ramp(t, 1.3, 1.55))), night ? 1 : 0, soft(ramp(t, 2.36, 2.5)));
        e.dome = 0.8 * bump(t, 0.4, 0.85) + 1.15 * bump(t, 0.85, 1.4);
      },
      pose(e, q, P, t) {
        P.squash += 0.3 * (bump(t, 1.6, 1.72) + bump(t, 1.78, 1.9)); // sniff, sniff
        P.look = t < 2 ? { x: -0.7, y: -0.2 } : { x: 0.8, y: -0.1 };
      }
    }
  };
  // In Calm nobody falls. They come out of the evening.
  const QUIETLY = {
    end: 0.7,
    hello: 0.3,
    0.02(e, q) {
      V.ripple(q.x, q.y, q.size * 0.5);
      sound('plop', q);
    },
    pose(e, q, P, t) {
      P.fade = soft(ramp(t, 0, 0.6));
    }
  };
  function tapToe(e, q) {
    e.tap = e.t;
    sound('tap', q);
  }
  // Everybody is an instrument (audio.js). This is them, on their own, saying which one.
  function speak(e, q) {
    q.puffTo = 0.85;
    q.puffT = 0.3;
    sound('voice', q, { id: q.id, i: q.i });
  }

  // A toad seen through the water, or through what you took it for.
  const flatArt = TE.lost.keep(new Map());
  function flat(id, px, col) {
    const base = TE.toads.bodySprite(id, px),
      key = id + base.width + col;
    let s = flatArt.get(key);
    if (s) return s;
    if (flatArt.size > 8) flatArt.clear();
    s = document.createElement('canvas');
    s.width = base.width;
    s.height = base.height;
    const k = s.getContext('2d');
    k.drawImage(base, 0, 0);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = col;
    k.fillRect(0, 0, s.width, s.height);
    flatArt.set(key, s);
    return s;
  }
  function shadow(c, q, x, y, a, z = 0.95) {
    const k = (q.size / 100) * z;
    c.globalAlpha = a;
    c.drawImage(flat(q.id, q.size * V.dpr, '#06282d'), x + BOX.x * k, y + BOX.y * k * 0.8, BOX.w * k, BOX.h * k * 0.8);
    c.globalAlpha = 1;
  }
  function hill(c, q, t) {
    if (TE.paperCourt.hill(c, q, t)) return;
    const L = V.bg.light(),
      k = q.size / 100,
      up = eOut(ramp(t, 0, 1.05)),
      col = mix(mix(L.mid, L.near, 0.45), '#6f9a4a', 0.35),
      shake = V.calm || t > 1.05 ? 0 : Math.sin(t * 60) * 1.2,
      crouch = 1 - 0.16 * soft(ramp(t, 1.55, 1.75)),
      crown = whereOn(q, 'head', UNITS).y;
    c.save();
    c.beginPath();
    c.rect(q.x - q.size * 2, q.y - q.size * 2.5, q.size * 4, q.size * 2.5);
    c.clip();
    c.translate(q.x + shake, q.y + (1 - up) * q.size * 1.05);
    c.scale(k * 1.04, k * 1.04 * crouch);
    c.drawImage(flat('goliath', q.size * V.dpr, col), BOX.x, BOX.y, BOX.w, BOX.h);
    // there is grass on it, and a daisy
    for (let i = 0; i < 9; i++) {
      const x = -52 + i * 13,
        y = crown - 5 + Math.abs(x) * 0.33;
      TE.backdrop.blade(c, x, y + 5, 11 + ((i * 7) % 5) * 2.4, ((i * 5) % 7) - 3, Math.sin(t * 3 + i) * 1.5, 5, i % 2 ? L.near : col);
    }
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 6;
      oval(c, 12 + (i < 6 ? Math.cos(a) * 4.4 : 0), crown - 12 + (i < 6 ? Math.sin(a) * 4.4 : 0), 3.1, 3.1);
      c.fillStyle = i < 6 ? '#fffdf0' : '#ffce3a';
      c.fill();
    }
    c.restore();
    // and then it opens its eyes
    const { iris } = TE.light.look('goliath', TE.light.zone(q)).eye,
      wide = ramp(t, 1.12, 1.2) * (1 - bump(t, 1.38, 1.5));
    if (wide > 0.02)
      for (const e of whereOn(q, 'eyes', UNITS)) {
        const x = q.x + e.x * k * 1.04,
          y = q.y + e.y * k * 1.04 * crouch,
          r = e.rx * k;
        oval(c, x, y, r * 1.05, r * 1.05 * wide);
        c.fillStyle = iris;
        c.fill();
        oval(c, x + clamp((V.hero.x - x) / V.U, -1, 1) * r * 0.4, y, r * 0.55, r * 0.36 * wide);
        c.fillStyle = '#17120e';
        c.fill();
      }
  }
  // A swelling in the mud.
  function dome(c, q, b) {
    if (TE.paperCourt.swell(c, q, b)) return;
    const z = q.size,
      swell = (x, k, h) => {
        c.beginPath();
        smooth(c, [
          [q.x + x - 0.7 * z * k, q.y],
          [q.x + x - 0.4 * z * k, q.y - 0.09 * z * h],
          [q.x + x - 0.2 * z * k, q.y - 0.36 * z * h],
          [q.x + x, q.y - 0.46 * z * h],
          [q.x + x + 0.2 * z * k, q.y - 0.36 * z * h],
          [q.x + x + 0.4 * z * k, q.y - 0.09 * z * h],
          [q.x + x + 0.7 * z * k, q.y],
          [q.x + x, q.y + 0.13 * z]
        ]);
        c.fill();
      };
    c.fillStyle = TE.light.col('#4b3a2a', 'front');
    swell(0, 1, b);
    c.fillStyle = TE.light.col('#6a5340', 'front');
    swell(z * 0.07, 0.62, b * 0.8);
  }
  /* ---------- taking a seat ---------- */
  for (const P of [...Object.values(PLANS), QUIETLY])
    P.cues = Object.keys(P)
      .filter(k => +k > 0)
      .map(k => [+k, P[k]]);
  // Above the picture, until it is their turn.
  function hold(q) {
    q.dropY = -q.y - q.size * 2;
    q.vy = 0;
  }
  // The scene says that somebody has a seat who did not have one a moment ago.
  let fresh = [];
  function sit(q) {
    fresh.push(q);
    if (shut() || S().run.secs < 0.5) return; // on the first morning they are simply there, as they always have been
    const own = PLANS[q.id] || PLANS.common,
      plan = V.calm && !own.gentle ? QUIETLY : own;
    if (V.calm || plan.floats) q.dropY = 0;
    if (!NO_PAD[q.id]) padOf(q).k = 0;
    const falling = !!q.dropY || !!plan.hill,
      solid = q.id === 'wood' || G().derived.x('all.ice') > 1;
    q.show = { q, id: q.id, plan, t: 0, wait: 0, first: false, falling, solid };
    q.hidden = true;
    shows.push(q.show);
  }
  function begin(e, q) {
    e.on = true;
    q.hidden = false;
    if (q.pad) spread(q, 0.001);
    if (e.falling && !V.calm) {
      // the heavy ones are out of the picture for longer, and then in a hurry
      q.dropY = HEAVY[q.id] ? -q.y - q.size * 1.3 : -V.H * 0.35 - q.y * 0.4;
      q.vy = HEAVY[q.id] ? V.H * 1.1 : 0;
    }
    if (e.plan.start) e.plan.start(e, q);
  }
  // The scene has put them down. This is how it feels.
  function landed(e, q) {
    const k = HEAVY[q.id] || 0,
      P = e.plan;
    e.falling = false;
    e.t = 0;
    e.flat = e.solid || V.calm ? 0 : P.flat || (k ? 2.1 : 1.55);
    for (const o of V.toads) if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < V.U * 0.3) watch(o, ...face(q), 0.9);
    if (e.first) watch(V.hero, ...face(q), 0.8);
    if (e.solid) {
      // it does not bounce
      sound('clunk', q);
      V.burst(q.x, q.y - q.size * 0.4, 9, ['#eafaff', '#bfe6f2', '#ffffff'], 0.9, 1.2);
    }
    if (P.land) return P.land(e, q); // that one sees to everything
    push(q, k ? 0.42 : 0.2, rnd(0.3, 0.7) * (Math.random() < 0.5 ? -1 : 1));
    shock(q, k ? 0.95 : 0.55, k ? 0.5 : 0.26);
    if (!k) return;
    sound('thud', q, { k });
    V.shake = Math.max(V.shake, 0.3);
    V.rings.push({ x: q.x, y: q.y, t: -0.05, r: q.size * 0.9 }, { x: q.x, y: q.y, t: -0.2, r: q.size * 1.2 });
    splat(q.x, q.y, q.size * 0.9, 18);
  }
  function finish(e) {
    const q = e.q;
    if (e.plan.done) e.plan.done(e, q);
    if (e.solid) q.lean = 0;
    q.show = q.away = null;
    q.hidden = false;
    q.heap = q.rise = undefined;
    e.over = true;
  }
  function stepShow(e, dt) {
    const q = e.q,
      P = e.plan;
    if (shut() || !V.toads.includes(q) || q.gone) {
      if (q.pad) spread(q, 0.001);
      return finish(e); // gone: it has not come by itself, and whoever is bringing it will put it down
    }
    if (!e.on && V.welcome()) e.wait = Math.max(e.wait, 0.3 + dt); // not behind the card
    if ((e.wait -= dt) > 0) {
      q.busy = 0.05; // nobody catches anything before they are here
      return e.falling && hold(q);
    }
    if (!e.on) begin(e, q);
    if (e.hill) return P.before(e, q, dt);
    if (e.falling) {
      if (q.dropY) return;
      landed(e, q);
    }
    if (q.up && q.away) V.carry = q.up = null; // not while they are on their way
    const was = e.t;
    e.t += dt;
    for (const [at, fn] of P.cues) if (was < at && e.t >= at) fn(e, q);
    if (P.step) P.step(e, q, e.t, dt);
    if (e.solid && e.flat === 0 && !V.calm) q.lean = ring(e.t, 0.2, 15, 3.6) * Math.min(1, e.t * 14);
    if (e.t >= P.end) finish(e);
  }
  // How long it is until the narrator should say who that was.
  function until(e) {
    const { hello = 0.35, hill } = e.plan;
    return e.wait + hello + (!e.falling ? 0 : e.first && hill ? hill + 0.62 : HEAVY[e.id] ? 0.33 : 0.49);
  }

  /* ---------- the ones there is no room for ---------- */
  // The pads are full, so they land on somebody, apologise, and get into the water.
  const drops = [],
    FALL = 0.26,
    SIT = 0.1,
    LEAP = 0.34;
  const seated = id => V.toads.filter(q => q.id === id && !q.at && !q.dropY && !q.up && !q.home && !q.away && !q.show); // at: nobody lands on a king
  // onto: on the head of this one, and now. Whoever says so has seen to the way down. (at: or how much of that is behind them)
  function drop(id, n = 1, onto, at = onto ? FALL - 0.001 : 0) {
    const list = onto ? [onto] : seated(id).filter(q => !q.on),
      room = Math.min(V.calm ? 1 : 6, 9 - drops.length) - drops.filter(p => p.id === id).length;
    for (let i = 0; i < Math.min(n, room) && list.length; i++) {
      const q = pick(list);
      drops.push({ id, q, t: at - i * rnd(0.06, 0.1), d: Math.random() < 0.5 ? -1 : 1, size: q.size * 0.84 });
    }
  }
  const beside = q => V.leafOf(q).rx + q.size * 0.07; // from the middle of somebody to the water next to his pad
  function stepDrops(dt) {
    for (const p of drops) {
      const q = p.q,
        was = p.t;
      p.t += dt;
      if (was < FALL && p.t >= FALL) {
        q.sqv += 11;
        push(q, 0.14, p.d * -0.5);
        V.smack(q.x, whereOn(q, 'head', q, 2).y, q.size * 0.2);
      }
      if (p.t < FALL + SIT + LEAP) continue;
      p.done = true;
      const x = q.x + p.d * beside(q);
      V.ripple(x, q.y + q.size * 0.1, q.size * 0.4);
      V.burst(x, q.y + q.size * 0.1, 3, ['#e8fbf2', '#bfe9dc'], 0.6, 0.9);
    }
    sweep(drops, p => p.done || shut());
  }
  // On the way down they all look the same, and legs are a great many strokes of the pen, so that part is painted once and stamped.
  const stamps = TE.lost.keep(new Map());
  function falling(c, id, x, y, size, d, z, side) {
    const px = Math.ceil(size / 3) * 3,
      key = [id, px, d, z, side, V.dpr].join(),
      hour = TE.light.stamp(),
      room = whereOn({ id }, 'bulk', UNITS) / 100;
    let s = stamps.get(key);
    if (!s || s.hour !== hour) {
      const k = (px / 100) * V.dpr * room,
        cv = s ? s.cv : document.createElement('canvas');
      if (!s && stamps.size > 40) stamps.clear();
      if (!s) stamps.set(key, (s = { cv }));
      s.hour = hour;
      cv.width = 200 * k;
      cv.height = 220 * k;
      const g = cv.getContext('2d');
      drawToad(g, id, 100 * k, 160 * k, px * V.dpr, { look: { x: d * 0.6, y: 0.3 }, squash: -1, open: 0.7, dangle: 1 }, 1, z, side);
    }
    size *= room;
    c.drawImage(s.cv, x - size, y - size * 1.6, size * 2, size * 2.2);
  }
  function drawDrops(c) {
    for (const p of drops) {
      if (p.t < 0) continue;
      const q = p.q,
        z = TE.light.zone(q),
        side = V.sideOf(q),
        top = whereOn(q, 'head', q, -4 - Math.max(0, q.sq) * 16).y,
        look = { x: p.d * 0.6, y: 0.3 };
      let x = q.x,
        y = top,
        size = p.size,
        P = { look, squash: 1.3 * Math.sin(((p.t - FALL) / SIT) * Math.PI) };
      if (p.t < FALL) {
        falling(c, p.id, x, lerp(-q.size * 0.4, top, Math.pow(p.t / FALL, 2)), size, p.d, z, side);
        continue;
      }
      if (p.t > FALL + SIT) {
        const k = (p.t - FALL - SIT) / LEAP;
        x += p.d * beside(q) * k;
        y = lerp(top, q.y + q.size * 0.12, k * k) - Math.sin(k * Math.PI) * q.size * 0.45;
        size *= 1 - 0.25 * k;
        P = { look, squash: -0.5 };
      }
      drawToad(c, p.id, x, y, size, P, V.dpr, z, side);
    }
  }
  // Those who do not fall out of the sky have their own way of saying that there is one more of them.
  const heaving = [],
    copies = [],
    nodded = {};
  const NOD = {
    surinam(q) {
      for (let i = 0; i < 3; i++) bubble(q.x, q.y + q.size * 0.1, q.size * 0.05, i * 0.09);
      q.sqv += 6;
    },
    axolotl: q => leap(q, 0.8),
    goliath(q) {
      q.sqv = 12;
      sound('thud', q, { k: 1 });
      V.ripple(q.x, q.y, q.size);
      shock(q, 0.45, 0.4);
    },
    spadefoot: q => heaving.push({ q, t: 0 }),
    purple: q => heaving.push({ q, t: 0 }),
    clawed: q => copies.push({ q, t: 0 })
  };
  function nod(id) {
    if (V.t - (nodded[id] || -9) < 0.17) return;
    nodded[id] = V.t;
    if (id === 'flying') return glide();
    const q = pick(seated(id));
    if (!q) return;
    if (V.calm) V.ripple(q.x, q.y, q.size * 0.5);
    else NOD[id](q);
  }
  // Up out of the water and back into it. V.hop is for people with somewhere to stand.
  function leap(q, k) {
    if (q.hop || V.calm) return;
    q.hopv = V.U * 0.62 * k;
    q.sqv = -5;
    V.after(0.37 * k, () => V.splash(q.x, q.y, q.size * 0.6));
  }
  // She has been cloned. The copy comes down, not quite in focus, and then there is only her.
  function drawCopies(c) {
    for (const { q, t } of copies) {
      const k = ramp(t, 0, 0.55);
      c.globalAlpha = 0.5 * (1 - k * 0.6);
      for (const d of [-1, 1])
        drawToad(
          c,
          q.id,
          q.x + d * q.size * (0.05 + 0.4 * (1 - k)),
          q.y - V.U * 0.16 * (1 - k * k),
          q.size,
          { look: { x: 0, y: 0.4 }, squash: -0.3 },
          V.dpr,
          TE.light.zone(q),
          V.sideOf(q)
        );
    }
    c.globalAlpha = 1;
  }

  /* ---------- the flying frog ---------- */
  // They have no seat. They come over, and that is them.
  const over = (d, t, y0, size, life) =>
    V.gliders.push({ id: 'flying', d, t, y0, size: V.U * size, life, aim: { x: 0, y: 0 }, look: { x: 0, y: 0 }, open: 0 });
  function glide() {
    if (V.gliders.length < (V.calm ? 1 : 4)) over(Math.random() < 0.5 ? 1 : -1, 0, rnd(0.02, 0.2), rnd(0.085, 0.105), rnd(2.6, 3.4));
  }
  // The first one arrives from above, with a slap. It is your head that is slapped.
  let flyer = null;
  const SLAP = 1.15,
    OFF = 2.35,
    GONE = 3.85;
  // The top of you: above the hats, and above whoever is sitting on them.
  function summit() {
    const h = V.hero;
    let { y } = whereOn(h, 'head', h, tall(h.hats)),
      r = h;
    for (let i = 0; i < 9 && (r = V.toads.find(o => o.on === r)); i++) y = whereOn(r, 'head', { x: 0, y, size: r.size }, -4).y;
    return [h.x, y];
  }
  function stepFlyer(dt) {
    if (flyer && !flyer.t && V.welcome()) return;
    const f = flyer,
      h = V.hero;
    if (!f) return;
    f.was = f.t;
    f.t += dt;
    V.gliders.length = 0; // one at a time
    if (passed(f, SLAP)) {
      const [x, y] = summit();
      A.sfx('slap');
      V.smack(x, y - f.size * 0.1, f.size * 0.5, true);
      h.happy = 0.55;
      if (!V.calm) {
        V.stop = 0.05;
        h.sqv = 17;
        push(h, 0.3, 0.5);
        shock(h, 0.5, 0.4);
      }
    }
    if (passed(f, SLAP + 0.45)) stare(...summit(), 1, 0.8);
    if (passed(f, OFF)) {
      A.sfx('unstick');
      if (!V.calm) h.sqv = -9;
    }
    if (f.t > GONE || shut()) flyer = null;
  }
  function drawFlyer(c, W, H) {
    if (!flyer || flyer.t < 0) return;
    const t = flyer.t,
      [x, y] = summit(),
      P = { look: { x: -0.7, y: 0.2 }, squash: -0.2, t };
    let px = x,
      py = y,
      z = flyer.size;
    if (t < SLAP) {
      // in from the top right, past the Moon
      const k = Math.pow(t / SLAP, 1.25),
        u = 1 - k,
        bend = (a, b, d) => u * u * a + 2 * u * k * b + k * k * d;
      px = bend(W * 0.98, lerp(W, x, 0.45), x);
      py = bend(-H * 0.16, y - H * 0.08, y);
      z *= 0.7 + 0.3 * k;
      P.lean = -0.45 * u;
      P.open = 0.5 * ramp(k, 0.6, 0.9);
    } else if (t < OFF) {
      const s = t - SLAP;
      py += z * 0.06;
      P.squash = s < 0.12 ? 2 : ring(s - 0.12, 1.2, 20, 6);
      P.blink = s < 0.3 ? 1 : 0;
      P.look.x = s < 0.75 ? -0.8 : 0.9;
    } else {
      const k = ramp(t, OFF, GONE);
      px = lerp(x, -W * 0.14, k * (0.5 + 0.5 * k));
      py = y - Math.sin(Math.min(1, k * 1.25) * Math.PI) * H * 0.2 + k * H * 0.02;
      P.lean = -0.4 * Math.min(1, k * 4);
      if (k < 0.12) P.squash = -1.1;
    }
    P.part = t >= SLAP && t < OFF ? ['slap', P.blink ? 'down' : P.look.x < 0 ? 'left' : 'right'] : ['glide', P.open > 0.3 ? 'leftopen' : 'left'];
    drawToad(c, 'flying', px, py, z, P, V.dpr, 'hero', px < V.moon.x * W ? 1 : -1);
  }

  /* ---------- somebody has bought some ---------- */
  let lately = { id: '', k: 1 }; // what was bought last, and how many times over that has doubled them
  function bought(p) {
    const seats = fresh.filter(q => q.id === p.id && q.show),
      others = fresh.filter(q => q.id !== p.id && q.show),
      first = seats[0];
    fresh = [];
    lately = { id: p.id, k: doublings(p.before, p.before + p.n) };
    if (shut()) return;
    if (first && p.first) first.show.first = true;
    // One at a time, please. And if she has brought copies of everybody else, they wait until she has sat down.
    const queue = shows.filter(e => !e.on).length - seats.length - others.length;
    seats.forEach((q, i) => (q.show.wait = queue * 0.09 + i * 0.16));
    others.forEach((q, i) => (q.show.wait = (p.first ? 4.4 : 0.4) + i * 0.16));
    if (p.auto && !p.first) {
      const q = Math.random() < 0.3 && pick(seated(p.id));
      if (q) V.hop(q, 0.6);
      return;
    }
    if (p.id === 'flying' && p.first) flyer = { t: 0, was: 0, size: V.U * 0.15 };
    else if (p.n > seats.length) {
      if (NOD[p.id] || p.id === 'flying') nod(p.id);
      else drop(p.id, p.n - seats.length);
    }
    if (p.n > 1 || (!first && !p.first)) count(p.id, p.n);
    if (first && (p.n === 1 || p.first)) meet(first); // a crowd introduces itself
    if (!p.first) return;
    const at = p.id === 'flying' ? SLAP + 0.2 : first ? until(first.show) : 0.2;
    TE.ui.hold(at + 0.2);
    V.after(at, () => TE.main.voice(X.TOAD[p.id].hello, { p: 3, cue: 1, tag: p.id })); // everybody is looking at them just now
  }
  // One number for each kind, that adds itself up for as long as you go on, and a note that goes up with it.
  const counts = [],
    LINGER = 0.9;
  let noteAt = -9;
  function count(id, n) {
    let w = counts.find(w => w.id === id);
    if (!w) counts.push((w = { id, n: 0, big: 0, run: -1, t: 0, at: above(id) }));
    w.run = w.t > 0.6 ? 0 : w.run + 1; // after a pause the scale starts again
    w.n += n;
    w.big += n > 9 ? 4 : 1;
    w.t = 0;
    if (V.t - noteAt < 0.055) return; // held down, they come faster than anybody could hear
    noteAt = V.t;
    A.sfx('onemore', { i: Math.min(11, w.run), size: LOOKS[id].scale, pan: panOf({ x: w.at[0] }) });
  }
  // Over the heads of a kind. If they sit on both sides of you, over the ones on the side of the first.
  function above(id) {
    const all = V.toads.filter(q => q.id === id),
      one = all.find(q => q.i === 0) || all[0],
      list = all.filter(q => Math.abs(q.u - one.u) < 0.3),
      U = V.U;
    if (!list.length) return [V.W * 0.54, Math.max(V.H * 0.26, V.hudH + U * 0.12)];
    const x = list.reduce((a, q) => a + q.x, 0) / list.length;
    let y = Math.min(...list.map(q => whereOn(q, 'count', { x, y: V.waterY(q.v) }).y));
    for (const r of buttons()) if (x > r.left - U * 0.05 && x < r.right + U * 0.05) y = Math.min(y, r.top - U * 0.02);
    return [x, y];
  }
  // The two buttons at the bottom, in the pond's own pixels. Nothing can be read behind them.
  function buttons() {
    const b = V.cv.getBoundingClientRect();
    return [...document.querySelectorAll('#btnCroak, #btnStretch')]
      .map(n => n.getBoundingClientRect())
      .filter(r => r.width)
      .map(r => ({ left: r.left - b.left, right: r.right - b.left, top: r.top - b.top }));
  }
  // The first time you ever see somebody, you are told what they are called. Not at the very beginning: there is enough to look at.
  const names = [];
  function meet(q) {
    const F = S().flags,
      e = q.show,
      k = 'n_' + q.id; // how many of them you know
    if ((F[k] || 0) > q.i) return;
    F[k] = q.i + 1;
    if (G().derived.total < 4) return;
    V.after(until(e) + (e.first ? (e.plan.named || 0) - 0.1 : 0), () => V.toads.includes(q) && names.push({ q, t: 0, not: buttons() }));
  }

  /* ---------- twice as much ---------- */
  // Buying a great many at once can go past more than one of the numbers that double them.
  function doublings(a, b) {
    let k = X.MILESTONES.filter(m => m > a && m <= b).length;
    for (let m = 400; m <= b; m += 100) if (m > a) k++;
    return k;
  }
  // From now on they all catch twice as much. So they do it twice, all together. Tells you how much it was, all told.
  const signs = [];
  let nextAt = 0;
  function double(id) {
    const by = Math.pow(id === 'surinam' ? X.BROOD : 2, lately.id === id ? Math.max(1, lately.k) : 1),
      // Not in front of the Moon while there is nothing else in the sky, nor under the title. It keeps until that has gone.
      go = left => (left > 0 && V.stage.chase() ? V.after(0.25, () => go(left - 0.25)) : twice(id, by));
    go(12);
    return by;
  }
  function twice(id, by) {
    const list = V.toads.filter(q => q.id === id && !q.up && !q.home).sort((a, b) => a.x - b.x),
      word = '×' + TE.fmt(by),
      wait = Math.max(0, nextAt - V.t, V.big);
    if (shut() || (!list.length && id !== 'flying')) return;
    if (wait > 1.5) {
      // two are waiting already, and that is enough: the rest only say it
      if (signs.length < 4) signs.push({ word, t: -0.05, small: 1, at: above(id) });
      if (!V.calm) for (const q of list) V.after(rnd(0, 0.2), () => V.hop(q, 0.7));
      return;
    }
    nextAt = V.t + wait + 1.05;
    V.after(wait, () => {
      if (shut()) return;
      A.sfx('double');
      signs.push({ word, t: -0.26, at: above(id) });
      if (id === 'flying') for (let i = 0; i < 3; i++) over(-1, -0.05 * i, 0.05 + i * 0.05, 0.1, 2.3);
      for (let r = 0; r < (V.calm ? 1 : 2); r++) {
        list.forEach((q, i) =>
          V.after(r * 0.42 + i * 0.035, () => {
            if (V.calm) return;
            q.sqv = -8;
            q.puffTo = 0.8;
            q.puffT = 0.15;
            sound('voice', q, { id, up: r, i });
          })
        );
        V.after(0.26 + r * 0.42, () => {
          for (const q of list) if (!q.dropY && !q.show) (FLOURISH[id] || V.strike)(q, r);
        });
      }
    });
  }
  // Not everybody has a tongue to do it with.
  const FLOURISH = {
    surinam: q => leap(q, 1),
    clawed(q) {
      V.hop(q, 1);
      q.tips = V.t; // she lifts it to you
    },
    purple(q, r) {
      if (!r) V.purpleUp = Math.max(V.purpleUp, 1.5);
      q.sqv = -8;
    },
    // Woken for this. It had better be worth it.
    spadefoot(q, r) {
      if (!r) q.woken = V.t;
      V.strike(q);
    },
    goliath(q) {
      V.strike(q);
      V.ripple(q.x, q.y, q.size);
      shock(q, 0.5, 0.45);
    }
  };
  function stepWoken(q) {
    const t = V.t - q.woken;
    q.rise = Math.max(V.mudK || 0, soft(ramp(t, 0, 0.14)) * (1 - soft(ramp(t, 1.1, 1.4))));
    if (t > 1.4) q.woken = q.rise = undefined;
  }

  /* ---------- the writing in the air ---------- */
  // The big ones have their place. The small ones make room for them, and for each other.
  function write(c, W, H, U) {
    if (V.words > 1) return;
    const taken = [];
    function room(x, y, w, h, first) {
      x = clamp(x, w / 2 + 8, W - w / 2 - (V.lane ? 48 : 12));
      y = Math.max(y, V.hudH + h, x + w / 2 > W - 120 ? 60 + h : 0); // below the counter, and the buttons
      for (let i = 0, b; i < 5 && !first; i++) {
        b = taken.find(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < (b.h + h) * 0.5);
        if (!b) break;
        y = b.y + (b.y > H * 0.3 ? -1 : 1) * (b.h + h) * 0.58;
      }
      taken.push({ x, y, w, h });
      return [x, y];
    }
    signs.sort((a, b) => (a.small || 0) - (b.small || 0));
    for (const s of signs) {
      // it lands, it is said a second time, and it goes
      const t = s.t,
        z = U * (s.small ? 0.056 : 0.088),
        again = s.small ? 0 : 0.3 * Math.max(0, 1 - Math.abs(t - 0.44) / 0.09),
        k = V.calm ? 1 : t < 0.11 ? lerp(1.7, 1, eOut(t / 0.11)) : 1 + again,
        [x, y] = room(s.at[0], s.at[1] - z * 0.5, z * 0.75 * s.word.length, z, !s.small);
      if (t < 0) continue; // but the others are out of the way by the time it comes
      c.globalAlpha = Math.min(1, t / (V.calm ? 0.2 : 0.05)) * (1 - ramp(t, 1.25, 1.5));
      V.text(c, x, y + z * 0.3 * (k - 1), s.word, z * k, '#ffe27a', undefined, 0, { keep: s });
      if (!s.rung && !s.small && !V.calm) V.smack(x, y - z * 0.34, z * 0.62, true);
      s.rung = true;
    }
    for (const w of counts) {
      const z = U * lerp(0.042, 0.062, Math.min(1, w.big / 12)),
        k = V.calm ? 1 : 1 + 0.32 * Math.max(0, 1 - w.t / 0.13),
        text = '+' + TE.fmt(w.n),
        [x, y] = room(w.at[0], w.at[1] - U * 0.012, z * 0.56 * text.length, z);
      w.y = w.y === undefined ? y : lerp(y, w.y, Math.exp((w.seen - V.t) * 22)); // it moves over, but it does not jump
      w.seen = V.t;
      c.globalAlpha = 1 - ramp(w.t, LINGER - 0.25, LINGER);
      V.text(c, x, w.y, text, z * k, '#d6f7c0', undefined, 0, { keep: w });
    }
    for (const { q, t, not } of names) {
      const p = V.where(q),
        z = Math.max(12, U * 0.034),
        w = z * 0.55 * q.name.length,
        top = whereOn(q, 'name', p).y - U * 0.01 * eOut(ramp(t, 0, 0.3)),
        b = not.find(b => top > b.top && p.x + w / 2 > b.left && p.x - w / 2 < b.right),
        [x, y] = room(!b ? p.x : b.left > W / 2 ? b.left - w / 2 - 4 : b.right + w / 2 + 4, top, w, z);
      c.globalAlpha = Math.min(1, t / 0.12) * (1 - ramp(t, 1.15, 1.45));
      V.text(c, x, y, q.name, z, '#fff6d6', 0.24, 700);
    }
    c.globalAlpha = 1;
  }

  /* ---------- hooks ---------- */
  // A list of things that last for a while: [the list, for how long].
  const PASSING = [[signs, 1.5], [counts, LINGER], [names, 1.45], [heaving, 0.4], [copies, 0.55]];
  let lookIn = 2;
  V.join('seat', sit);
  V.join('step', dt => {
    stepPads(dt);
    for (const e of shows) stepShow(e, dt);
    sweep(shows, e => e.over);
    stepDrops(dt);
    stepBubbles(dt);
    stepFlyer(dt);
    for (const q of V.toads) if (q.woken !== undefined) stepWoken(q);
    for (const [list, secs] of PASSING) sweep(list, p => (p.t += dt) > secs);
    // Cane toads turn up without being asked, and so do other people's children.
    if ((lookIn -= dt) > 0) return;
    lookIn = 1.5;
    if (shut()) return;
    V.syncToads();
    for (const q of fresh) if (q.show) q.show.wait = rnd(0, 0.4);
    if (fresh.length === 1 && fresh[0].show) meet(fresh[0]);
    fresh = [];
  });
  V.join('pose', (q, P) => {
    const e = q.show;
    if (q.pad && q.pad.a) P.lean = (P.lean || 0) + q.pad.a * 1.3;
    if (q.tips !== undefined) {
      const t = V.t - q.tips;
      P.helm = 34 * bump(t, 0, 0.42);
      if (t > 0.42) q.tips = undefined;
    }
    if (!e) {
      if (q.id === 'spadefoot' && !q.hero && !q.at && !(V.mudK > 0.3) && q.rise === undefined) P.blink = 1; // it is asleep
      return;
    }
    if (e.falling && q.dropY && !e.solid) {
      // long and thin, with a view of where it is going
      const v = clamp(q.vy / (V.H * 1.7), -0.6, 1);
      P.squash = -1.15 * Math.abs(v);
      P.dangle = 1;
      P.open = HEAVY[q.id] ? 0 : 0.5 * v;
      P.look = { x: 0, y: v > 0 ? 0.7 : -0.6 };
    } else if (e.flat && e.t < 0.5) P.squash = ring(e.t, e.flat, 23, 8) + q.breath;
    if (e.plan.pose) e.plan.pose(e, q, P, e.t);
  });
  V.join('water', c => {
    for (const e of shows) if (e.on && e.plan.under) e.plan.under(c, e, e.q, e.t);
  });
  V.join('middle', (c, W, H) => {
    for (const e of shows) {
      if (e.dome > 0.02) dome(c, e.q, e.dome);
      if (e.on && e.plan.over) e.plan.over(c, e, e.q, e.t);
    }
    for (const h of heaving) dome(c, h.q, 0.75 * bump(h.t, 0, 0.4));
    drawCopies(c);
    drawDrops(c);
    drawFlyer(c, W, H);
    drawBubbles(c);
  });
  V.join('top', write);
  V.volley = double;
  V.stage.arrivals = () => shows.some(e => e.first); // the first of a kind has everybody's attention
  TE.arrivals = { bought, drop, double, doublings, shows, shut, push, spread, shock, watch, face, stare, BIGGER, NO_PAD };
})(typeof window !== 'undefined' ? window : globalThis);
