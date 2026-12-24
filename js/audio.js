/* Toadal Eclipse: sound.
   Nothing is recorded; every sound is synthesised here. Each species is an instrument in the pond's chorus: bullfrogs
   play bass, peepers play the high bells, and so on. The more of a species you own, the more of its part it plays. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const A = {
    ctx: null,
    on: false,
    vol: { master: 0.55, sfx: 0.8, chorus: 0.55, air: 0.5 },
    muted: false,
    state: { counts: {}, night: 0, rain: 0, hush: 0, pond: 'garden' },
    onCroak: null
  };
  let bus = {},
    noiseBuf = null,
    step = 0,
    nextAt = 0,
    timer = 0,
    air = null,
    lastLick = 0,
    lastGulp = 0,
    walk = 6;

  /* ---------- notes ---------- */
  const DAY = [0, 2, 4, 7, 9],
    NIGHT = [0, 3, 5, 7, 10]; // major and minor five-note scales
  const BARS_DAY = [0, 0, 5, 7, 0, 9, 5, 7],
    BARS_NIGHT = [0, 0, 3, 5, 0, 10, 5, 7];
  const ROOT = 73.42; // low D
  const hz = semi => ROOT * Math.pow(2, semi / 12);
  function degree(d, night) {
    const s = night ? NIGHT : DAY,
      n = s.length;
    return s[((d % n) + n) % n] + 12 * Math.floor(d / n);
  }

  /* ---------- building blocks ---------- */
  function build(ctx) {
    A.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    const master = ctx.createGain();
    master.connect(comp);
    comp.connect(ctx.destination);
    const mk = () => {
      const g = ctx.createGain();
      g.connect(master);
      return g;
    };
    bus = { master, sfx: mk(), chorus: mk(), air: mk() };
    // a small pond-shaped echo for the chorus
    const d = ctx.createDelay(1),
      fb = ctx.createGain(),
      lp = ctx.createBiquadFilter(),
      wet = ctx.createGain();
    d.delayTime.value = 0.31;
    fb.gain.value = 0.32;
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    wet.gain.value = 0.3;
    bus.chorus.connect(d);
    d.connect(lp);
    lp.connect(fb);
    fb.connect(d);
    lp.connect(wet);
    wet.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const b = noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < b.length; i++) {
      s = (s * 16807) % 2147483647;
      b[i] = s / 1073741823.5 - 1;
    }
    applyVolume(true);
  }
  function applyVolume(now) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime,
      set = (p, v) => (now ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, 0.05));
    set(bus.master.gain, A.muted ? 0 : A.vol.master);
    set(bus.sfx.gain, A.vol.sfx);
    set(bus.chorus.gain, A.vol.chorus);
    set(bus.air.gain, A.vol.air);
  }
  function out(dest, pan, t) {
    if (!pan || !A.ctx.createStereoPanner) return dest;
    const p = A.ctx.createStereoPanner();
    p.pan.setValueAtTime(clamp(pan, -1, 1), t);
    p.connect(dest);
    return p;
  }
  // One tone with a pitch path [[time, hz], ...] and a loudness path [[time, level], ...]
  function tone(dest, t, type, pitch, loud, filter) {
    const c = A.ctx,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    pitch.forEach((p, i) => (i ? o.frequency.exponentialRampToValueAtTime(Math.max(1, p[1]), t + p[0]) : o.frequency.setValueAtTime(p[1], t + p[0])));
    g.gain.setValueAtTime(0.0001, t);
    loud.forEach(p => g.gain.linearRampToValueAtTime(Math.max(0.0001, p[1]), t + p[0]));
    const end = t + loud[loud.length - 1][0] + 0.02;
    let n = o;
    if (filter) {
      const f = c.createBiquadFilter();
      f.type = filter.type;
      f.Q.value = filter.q || 1;
      (filter.path || [[0, filter.f]]).forEach((p, i) =>
        i ? f.frequency.exponentialRampToValueAtTime(p[1], t + p[0]) : f.frequency.setValueAtTime(p[1], t + p[0])
      );
      o.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(end);
    return o;
  }
  function hiss(dest, t, dur, level, f0, f1, q, type) {
    const c = A.ctx,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = type || 'bandpass';
    f.Q.value = q || 1.2;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + Math.min(0.008, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.02);
  }
  // The heart of a croak: a tone chopped into quick pulses, squeezed through one or two mouth shapes.
  function rattle(dest, t, f, o) {
    const c = A.ctx,
      osc = c.createOscillator(),
      chop = c.createGain(),
      body = c.createGain();
    osc.type = o.type || 'sawtooth';
    osc.frequency.setValueAtTime(f * (o.from || 1), t);
    osc.frequency.linearRampToValueAtTime(f, t + o.dur * 0.35);
    osc.frequency.linearRampToValueAtTime(f * (o.to || 1), t + o.dur);
    const n = Math.max(1, Math.round(o.dur * o.rate));
    chop.gain.setValueAtTime(0, t);
    for (let i = 0; i < n; i++) {
      const a = t + i / o.rate,
        env = Math.sin((Math.PI * (i + 0.7)) / (n + 0.4));
      chop.gain.linearRampToValueAtTime(env, a + 0.003);
      chop.gain.linearRampToValueAtTime(env * (o.floor || 0.06), a + Math.min(0.9 / o.rate, o.pulse || 0.02));
    }
    chop.gain.linearRampToValueAtTime(0, t + o.dur + 0.02);
    body.gain.setValueAtTime(o.level, t);
    osc.connect(chop);
    for (const [ff, q, k] of o.mouth) {
      const b = c.createBiquadFilter(),
        g = c.createGain();
      b.type = 'bandpass';
      b.frequency.value = ff;
      b.Q.value = q;
      g.gain.value = k;
      chop.connect(b);
      b.connect(g);
      g.connect(body);
    }
    body.connect(dest);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  }

  /* ---------- the voices ---------- */
  // Each plays one note: v(dest, time, semitones above low D, loudness 0..1)
  const VOICES = {
    you: (d, t, n, v) =>
      rattle(d, t, hz(n + 12), {
        dur: 0.2,
        rate: 34,
        from: 0.8,
        to: 0.9,
        level: 0.8 * v,
        mouth: [
          [480, 3, 1],
          [1100, 5, 0.4]
        ]
      }),
    common: (d, t, n, v) =>
      rattle(d, t, hz(n + 24), {
        dur: 0.15,
        rate: 48,
        from: 0.78,
        to: 0.92,
        level: 0.62 * v,
        mouth: [
          [640, 4, 1],
          [1350, 6, 0.4]
        ]
      }),
    peeper: (d, t, n, v) => {
      const f = hz(n + 60);
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 0.93],
          [0.07, f],
          [0.13, f * 1.015]
        ],
        [
          [0.012, 0.1 * v],
          [0.08, 0.085 * v],
          [0.15, 0]
        ]
      );
    },
    redeye: (d, t, n, v) => {
      hiss(d, t, 0.035, 0.22 * v, 2600, 1500, 3);
      tone(
        d,
        t,
        'triangle',
        [
          [0, hz(n + 40)],
          [0.05, hz(n + 34)]
        ],
        [
          [0.002, 0.2 * v],
          [0.06, 0]
        ]
      );
    },
    bullfrog: (d, t, n, v) => {
      for (const [a, l, k] of [
        [0, 0.2, 0.8],
        [0.23, 0.26, 1]
      ])
        rattle(d, t + a, hz(n + 0), {
          dur: l,
          rate: 70,
          from: 0.92,
          to: 0.86,
          level: 1.15 * v * k,
          floor: 0.5,
          mouth: [
            [190, 1.6, 1.1],
            [420, 3, 0.6],
            [900, 5, 0.12]
          ]
        });
    },
    dart: (d, t, n, v) => {
      const f = hz(n + 62);
      for (let i = 0; i < 6; i++)
        tone(
          d,
          t + i * 0.034,
          'sine',
          [
            [0, f],
            [0.02, f * 0.97]
          ],
          [
            [0.004, 0.045 * v * (0.5 + i * 0.1)],
            [0.024, 0]
          ]
        );
    },
    surinam: (d, t, n, v) => {
      for (const a of [0, 0.085])
        tone(
          d,
          t + a,
          'triangle',
          [
            [0, hz(n + 53)],
            [0.03, hz(n + 48)]
          ],
          [
            [0.001, 0.13 * v],
            [0.05, 0]
          ]
        );
    },
    wood: (d, t, n, v) => {
      for (let i = 0; i < 3; i++)
        rattle(d, t + i * 0.085, hz(n + 31 - i), {
          dur: 0.065,
          rate: 60,
          from: 1.1,
          to: 0.8,
          level: 0.5 * v * (1 - i * 0.2),
          mouth: [
            [900, 5, 1],
            [1700, 7, 0.5]
          ]
        });
    },
    spadefoot: (d, t, n, v) =>
      rattle(d, t, hz(n + 14), {
        dur: 0.42,
        rate: 90,
        from: 0.7,
        to: 0.74,
        level: 0.5 * v,
        floor: 0.55,
        mouth: [
          [560, 5, 1],
          [1500, 6, 0.5]
        ]
      }),
    flying: (d, t, n, v) => {
      for (let i = 0; i < 4; i++)
        tone(
          d,
          t + i * 0.055,
          'triangle',
          [
            [0, hz(n + 43 - i * 2)],
            [0.04, hz(n + 39 - i * 2)]
          ],
          [
            [0.004, 0.11 * v * (1 - i * 0.16)],
            [0.05, 0]
          ]
        );
    },
    glass: (d, t, n, v) => {
      const f = hz(n + 48);
      tone(
        d,
        t,
        'sine',
        [[0, f]],
        [
          [0.004, 0.075 * v],
          [0.5, 0]
        ]
      );
      tone(
        d,
        t,
        'sine',
        [[0, f * 2.76]],
        [
          [0.002, 0.03 * v],
          [0.16, 0]
        ]
      );
    },
    goliath: (d, t, n, v) => {
      const f = hz(n + 36);
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 0.94],
          [0.12, f],
          [0.5, f * 1.01],
          [0.74, f * 0.96]
        ],
        [
          [0.08, 0.12 * v],
          [0.5, 0.11 * v],
          [0.78, 0]
        ]
      );
      tone(
        d,
        t,
        'sine',
        [[0, f * 2]],
        [
          [0.1, 0.02 * v],
          [0.6, 0]
        ]
      );
    },
    clawed: (d, t, n, v) => {
      for (let i = 0; i < 5; i++)
        tone(
          d,
          t + i * 0.05,
          'sine',
          [
            [0, hz(n + 28)],
            [0.03, hz(n + 23)]
          ],
          [
            [0.003, 0.13 * v],
            [0.035, 0]
          ]
        );
    },
    moon: (d, t, n, v) => {
      for (const [k, l] of [
        [24, 0.06],
        [31, 0.04],
        [36.06, 0.035]
      ])
        tone(
          d,
          t,
          'sine',
          [[0, hz(n + k)]],
          [
            [0.6, l * v],
            [1.8, l * v],
            [3, 0]
          ]
        );
    }
  };

  // The parts. x is loud, o is soft, . is a rest; one letter is a sixteenth note. More frogs reach further down the list.
  const PARTS = {
    common: { at: [1, 10, 40], pat: ['....x.......x...', '..o.x..o..o.x..o', 'o.o.x.oo..o.x.oo'], deg: [5, 7, 5, 8, 6], pan: -0.25 },
    peeper: { at: [1, 10, 40], pat: ['..x...x...x...x.', '..x.o.x.o.x.o.xo', 'o.x.oox.o.x.ooxo'], deg: [2, 4, 5, 4, 7, 5, 4, 1], pan: 0.35 },
    redeye: { at: [1, 15], pat: ['....x.......x..o', '..o.x..o..o.x.oo'], deg: [0], pan: 0.15 },
    bullfrog: { at: [1, 20], pat: ['x.........x.....', 'x.....o...x...o.'], deg: [0, 0, 2, 1], bass: true, pan: -0.05 },
    dart: { at: [1, 20], pat: ['......x.......x.', '..x...x...x...x.'], deg: [3, 5, 4], pan: -0.45 },
    surinam: { at: [1, 20], pat: ['...x.......x..o.', '...x..o....x.oo.'], deg: [0, 2], pan: 0.5 },
    wood: { at: [1, 20], pat: ['........x.......', '..o.....x....o..'], deg: [4, 5, 7], pan: -0.55 },
    spadefoot: { at: [1], pat: ['............x...'], deg: [2, 1], pan: 0.25 },
    flying: { at: [1], pat: ['..............x.'], deg: [9, 7, 8], pan: 0.6 },
    glass: { at: [1, 20], pat: ['x..x..x...o.....', 'x..x..x..xo.o..x'], deg: [7, 9, 11, 8, 10, 9], pan: -0.15 },
    goliath: { at: [1], pat: ['x...............'], deg: [4, 5, 7, 5], pan: 0, slow: 2 },
    clawed: { at: [1], pat: ['......x.........'], deg: [2, 4], pan: -0.35 },
    moon: { at: [1], pat: ['x...............'], deg: [0, 2], pan: 0, slow: 2 }
  };
  const BEAT = 60 / 94 / 4;

  function playStep(i, t) {
    const s = A.state,
      bar = Math.floor(i / 16),
      k = i % 16,
      night = s.night > 0.5,
      rootSemi = (night ? BARS_NIGHT : BARS_DAY)[bar % 8],
      swing = k % 2 ? BEAT * 0.16 : 0;
    const total = Object.keys(PARTS).filter(id => s.counts[id] > 0).length,
      duck = 1 / Math.sqrt(1 + total * 0.22);
    for (const id in PARTS) {
      const have = s.counts[id] || 0;
      if (!have) continue;
      const P = PARTS[id];
      if (P.slow && bar % P.slow) continue;
      let lvl = 0;
      while (lvl + 1 < P.at.length && have >= P.at[lvl + 1]) lvl++;
      const ch = P.pat[lvl][k];
      if (ch === '.') continue;
      const turn = bar * 5 + Math.floor(k / 2),
        d = P.deg[turn % P.deg.length],
        semi = P.bass ? rootSemi - (rootSemi > 6 ? 12 : 0) + degree(d, night) : degree(d, night) + (k < 8 && !(d % 5) ? rootSemi % 12 : 0);
      const v = (ch === 'x' ? 1 : 0.5) * duck * (0.9 + Math.random() * 0.2) * (1 - s.hush);
      if (v > 0.02) VOICES[id](out(bus.chorus, P.pan, t), t + swing + Math.random() * 0.008, semi, v);
      if (A.onCroak && ch === 'x') A.onCroak(id, t + swing);
    }
  }
  function schedule() {
    if (!A.on || A.ctx.state !== 'running') return;
    const now = A.ctx.currentTime;
    if (nextAt < now - 0.3) nextAt = now + 0.06;
    while (nextAt < now + 0.28) {
      playStep(step, nextAt);
      step++;
      nextAt += BEAT;
    }
  }

  /* ---------- air: water, crickets, rain ---------- */
  function startAir() {
    const c = A.ctx,
      loop = (type, f, q, g0) => {
        const s = c.createBufferSource(),
          f1 = c.createBiquadFilter(),
          g = c.createGain();
        s.buffer = noiseBuf;
        s.loop = true;
        f1.type = type;
        f1.frequency.value = f;
        f1.Q.value = q;
        g.gain.value = g0;
        s.connect(f1);
        f1.connect(g);
        g.connect(bus.air);
        s.start();
        return { f: f1.frequency, g: g.gain };
      };
    air = { water: loop('lowpass', 420, 0.4, 0.05), rain: loop('bandpass', 2600, 0.35, 0), rainLow: loop('lowpass', 700, 0.5, 0), cricket: 0 };
    const l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = 0.13;
    lg.gain.value = 0.02;
    l.connect(lg);
    lg.connect(air.water.g);
    l.start();
  }
  function tickAir() {
    if (!air || A.ctx.state !== 'running') return;
    const c = A.ctx,
      t = c.currentTime,
      s = A.state;
    air.rain.g.setTargetAtTime(0.17 * s.rain, t, 0.8);
    air.rainLow.g.setTargetAtTime(0.2 * s.rain, t, 0.8);
    if (s.night > 0.4 && s.rain < 0.3 && t > air.cricket) {
      air.cricket = t + 0.9 + Math.random() * 1.6;
      const f = 4300 + Math.random() * 300,
        p = Math.random() * 1.6 - 0.8,
        d = out(bus.air, p, t);
      for (let i = 0; i < 4; i++)
        tone(
          d,
          t + 0.05 + i * 0.055,
          'sine',
          [[0, f]],
          [
            [0.008, 0.035 * s.night],
            [0.026, 0.03 * s.night],
            [0.036, 0]
          ]
        );
    }
    if (s.rain > 0.3 && Math.random() < 0.5) {
      const f = 900 + Math.random() * 1500;
      tone(
        out(bus.air, Math.random() * 2 - 1, t),
        t + Math.random() * 0.2,
        'sine',
        [
          [0, f],
          [0.05, f * 1.7]
        ],
        [
          [0.004, 0.05 * s.rain],
          [0.07, 0]
        ]
      );
    }
  }

  /* ---------- one-shot sounds ---------- */
  const SFX = {
    // The catch. It has to survive being heard ten thousand times, so it wanders around the scale instead of climbing,
    // and a longer streak adds a quiet second and third voice rather than a higher one.
    lick(d, t, o) {
      const night = A.state.night > 0.5,
        k = o.streak || 0;
      walk = clamp(walk + Math.floor(Math.random() * 5) - 2, 3, 11);
      const f = hz(degree(walk, night) + 24) * (1 + (Math.random() - 0.5) * 0.012),
        v = 0.85 + Math.random() * 0.2;
      hiss(d, t, 0.05, 0.13 * v, 800 + Math.random() * 300, 3200, 1.6);
      tone(
        d,
        t + 0.035,
        'sine',
        [
          [0, f * 1.45],
          [0.035, f],
          [0.12, f * 0.64]
        ],
        [
          [0.006, 0.27 * v],
          [0.05, 0.18 * v],
          [0.13, 0]
        ]
      );
      tone(
        d,
        t + 0.035,
        'triangle',
        [
          [0, f * 2],
          [0.05, f * 1.4]
        ],
        [
          [0.003, 0.045 * v],
          [0.05, 0]
        ]
      );
      if (k >= 10) {
        const h = hz(degree(walk + 2, night) + 24);
        tone(
          d,
          t + 0.045,
          'sine',
          [
            [0, h * 1.2],
            [0.03, h],
            [0.14, h * 0.8]
          ],
          [
            [0.006, 0.09],
            [0.15, 0]
          ]
        );
      }
      if (k >= 25) {
        const h = hz(degree(walk + 4, night) + 24);
        tone(
          d,
          t + 0.055,
          'sine',
          [
            [0, h * 1.2],
            [0.03, h],
            [0.16, h * 0.85]
          ],
          [
            [0.006, 0.07],
            [0.17, 0]
          ]
        );
      }
    },
    miss(d, t) {
      hiss(d, t, 0.08, 0.3, 1600, 700, 1.4);
    },
    // Down it goes.
    glp(d, t, o) {
      const f = (o.big ? 150 : 210) + Math.random() * 40;
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 1.5],
          [0.045, f * 0.62],
          [0.085, f * 0.95]
        ],
        [
          [0.006, 0.17],
          [0.05, 0.11],
          [0.095, 0]
        ]
      );
    },
    // One toad of a kind, on its own.
    voice(d, t, o) {
      const n = degree([0, 2, 4, 5, 7][(o.i || 0) % 5], A.state.night > 0.5) + (o.up ? 5 : 0);
      (VOICES[o.id] || VOICES.you)(d, t, n, 0.62);
    },
    // Twice as much, said twice.
    double(d, t) {
      [0, 1].forEach(r =>
        [0, 4, 7].forEach((s, i) => {
          const f = hz(s + 36 + r * 12);
          tone(
            d,
            t + 0.26 + r * 0.42 + i * 0.012,
            'triangle',
            [[0, f]],
            [
              [0.005, 0.11],
              [0.34, 0]
            ]
          );
        })
      );
    },
    // Another one on the tongue. They climb, and start again with every lick.
    bead(d, t, o) {
      const f = hz(degree(3 + (o.i || 0), A.state.night > 0.5) + 24);
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 1.35],
          [0.02, f],
          [0.07, f * 0.8]
        ],
        [
          [0.003, 0.15],
          [0.03, 0.09],
          [0.075, 0]
        ]
      );
      hiss(d, t, 0.02, 0.05, 2600, 1500, 1.4);
    },
    // The lot of them, coming home.
    slurp(d, t, o) {
      const v = Math.min(1, 0.45 + (o.n || 1) * 0.06);
      hiss(d, t, 0.15, 0.2 * v, 700, 3000, 2.4);
      tone(
        d,
        t,
        'sine',
        [
          [0, 240],
          [0.15, 620]
        ],
        [
          [0.05, 0.07 * v],
          [0.13, 0.1 * v],
          [0.16, 0]
        ]
      );
    },
    // It did not stick. There is more of it than that.
    knock(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 620],
          [0.03, 330]
        ],
        [
          [0.002, 0.2],
          [0.05, 0]
        ]
      );
      hiss(d, t, 0.03, 0.12, 2600, 1400, 1.2);
    },
    // Something large turns up.
    arrive(d, t) {
      hiss(d, t, 0.32, 0.12, 300, 2400, 0.9);
      [0, 7, 12].forEach((s, i) =>
        tone(
          d,
          t + 0.03 + i * 0.045,
          'triangle',
          [
            [0, hz(s + 24) * 0.7],
            [0.12, hz(s + 24)]
          ],
          [
            [0.06, 0.1],
            [0.42, 0]
          ]
        )
      );
    },
    // A very wet tongue on something that was not expecting it.
    slap(d, t) {
      hiss(d, t, 0.035, 0.5, 3600, 1200, 0.7);
      hiss(d, t + 0.012, 0.16, 0.3, 1300, 320, 1.1);
      tone(
        d,
        t,
        'sine',
        [
          [0, 190],
          [0.09, 62]
        ],
        [
          [0.003, 0.55],
          [0.06, 0.32],
          [0.14, 0]
        ]
      );
    },
    unstick(d, t) {
      hiss(d, t, 0.09, 0.16, 500, 2200, 2);
      tone(
        d,
        t + 0.05,
        'sine',
        [
          [0, 170],
          [0.055, 820],
          [0.07, 760]
        ],
        [
          [0.02, 0.2],
          [0.055, 0.3],
          [0.1, 0]
        ]
      );
    },
    // One more, one more, one more.
    count(d, t, o) {
      const f = hz(degree(9 + Math.min(14, o.n || 0), 0) + 24);
      tone(
        d,
        t,
        'sine',
        [[0, f]],
        [
          [0.003, 0.075],
          [0.09, 0]
        ]
      );
      tone(
        d,
        t,
        'sine',
        [[0, f * 2.76]],
        [
          [0.002, 0.018],
          [0.035, 0]
        ]
      );
    },
    // What a long streak turns into. k is how long it was, 0 to 1: a hiccup of a thing, or something the far bank can hear.
    burp(d, t, o) {
      const k = o.k || 0.2,
        dur = 0.2 + k * 0.8;
      rattle(d, t, 96 - k * 34, {
        dur,
        rate: 31 - k * 7,
        from: 1.3,
        to: 0.68,
        level: 0.45 + k * 0.45,
        floor: 0.22,
        pulse: 0.017,
        mouth: [
          [350 - k * 90, 2.4, 1],
          [780 - k * 150, 3.4, 0.55],
          [1500, 5, 0.1]
        ]
      });
      hiss(d, t, dur * 0.9, 0.04 + 0.05 * k, 520, 230, 0.8);
    },
    tiny(d, t, o) {
      const f = hz(degree(8 + Math.floor(Math.random() * 5), A.state.night > 0.5) + 24);
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 1.3],
          [0.06, f * 0.7]
        ],
        [
          [0.004, 0.05],
          [0.07, 0]
        ]
      );
    },
    plop(d, t, o) {
      const f = 340 / Math.pow(o.size || 1, 0.7);
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 0.7],
          [0.07, f * 2.3],
          [0.1, f * 2.5]
        ],
        [
          [0.01, 0.34],
          [0.06, 0.24],
          [0.13, 0]
        ]
      );
      hiss(d, t, 0.16, 0.1, 1400, 500, 0.7);
      tone(
        d,
        t + 0.1,
        'sine',
        [
          [0, f * 1.8],
          [0.05, f * 3]
        ],
        [
          [0.006, 0.1],
          [0.07, 0]
        ]
      );
    },
    lap(d, t) {
      hiss(d, t, 0.06, 0.07, 700, 1700, 2.2);
      tone(
        d,
        t + 0.03,
        'sine',
        [
          [0, 520 + Math.random() * 160],
          [0.05, 1050]
        ],
        [
          [0.004, 0.06],
          [0.06, 0]
        ]
      );
    },
    tick(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 900],
          [0.02, 600]
        ],
        [
          [0.002, 0.2],
          [0.03, 0]
        ]
      );
    },
    no(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 170],
          [0.09, 130]
        ],
        [
          [0.005, 0.2],
          [0.11, 0]
        ]
      );
    },
    upgrade(d, t) {
      [0, 2, 4].forEach((g, i) => {
        const f = hz(degree(5 + g, 0) + 26);
        tone(
          d,
          t + i * 0.06,
          'sine',
          [[0, f]],
          [
            [0.004, 0.15],
            [0.22, 0]
          ]
        );
        tone(
          d,
          t + i * 0.06,
          'sine',
          [[0, f * 3]],
          [
            [0.002, 0.03],
            [0.08, 0]
          ]
        );
      });
    },
    stretch(d, t, o) {
      const f = 150 + (o.n || 0) * 3;
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, f],
          [0.16, f * 2.6],
          [0.2, f * 2.1],
          [0.25, f * 2.5],
          [0.3, f * 2.2]
        ],
        [
          [0.02, 0.13],
          [0.2, 0.1],
          [0.32, 0]
        ],
        {
          type: 'lowpass',
          q: 5,
          path: [
            [0, 500],
            [0.2, 1900],
            [0.32, 900]
          ]
        }
      );
    },
    gold(d, t) {
      [0, 2, 4, 5, 7, 9].forEach((g, i) => {
        const f = hz(degree(5 + g, 0) + 31);
        tone(
          d,
          t + i * 0.055,
          'sine',
          [[0, f]],
          [
            [0.004, 0.11],
            [0.4, 0]
          ]
        );
        tone(
          d,
          t + i * 0.055,
          'sine',
          [[0, f * 2.76]],
          [
            [0.002, 0.035],
            [0.14, 0]
          ]
        );
      });
    },
    appear(d, t) {
      [7, 9].forEach((g, i) =>
        tone(
          d,
          t + i * 0.09,
          'sine',
          [[0, hz(degree(g, 0) + 31)]],
          [
            [0.01, 0.06],
            [0.3, 0]
          ]
        )
      );
    },
    // deg: everybody has a note of their own, and the tune in answers.js relies on it.
    ribbit(d, t, o) {
      const own = o.deg !== undefined;
      (VOICES[o.id] || VOICES.you)(d, t, degree(own ? o.deg : Math.floor(Math.random() * 5), own && A.state.night > 0.5), 1.1);
    },
    land(d, t) {
      [0, 4, 7, 12].forEach((s, i) =>
        tone(
          d,
          t + i * 0.09,
          'triangle',
          [[0, hz(s + 36)]],
          [
            [0.01, 0.16],
            [0.5, 0]
          ]
        )
      );
      VOICES.bullfrog(d, t, 0, 0.8);
      VOICES.goliath(d, t + 0.1, 12, 0.9);
    },
    croak(d, t, o) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 48],
          [0.5, 96],
          [1, 52]
        ],
        [
          [0.05, 0.5],
          [0.6, 0.4],
          [1.1, 0]
        ]
      );
      hiss(d, t, 1, 0.13, 300, 1800, 0.6);
      Object.keys(VOICES).forEach((id, i) => {
        if (id === 'you' || (A.state.counts[id] || 0) > 0)
          for (let r = 0; r < 3; r++) VOICES[id](out(d, Math.sin(i * 2.4) * 0.8, t), t + 0.02 + r * 0.21 + i * 0.013, [0, 4, 7][r], 0.75);
      });
    },
    moo(d, t) {
      rattle(d, t, 98, {
        dur: 1.1,
        rate: 120,
        from: 0.82,
        to: 0.78,
        level: 0.9,
        floor: 0.8,
        mouth: [
          [260, 2, 1],
          [620, 4, 0.5],
          [1400, 6, 0.12]
        ]
      });
    },
    note(d, t, o) {
      const f = hz(degree(5 + ((o.n || 0) % 12), 0) + 24);
      tone(
        d,
        t,
        'triangle',
        [[0, f]],
        [
          [0.006, 0.2],
          [0.5, 0]
        ]
      );
      tone(
        d,
        t,
        'sine',
        [[0, f * 2]],
        [
          [0.004, 0.07],
          [0.3, 0]
        ]
      );
    },
    rise(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 180],
          [3.2, 1500]
        ],
        [
          [0.05, 0.13],
          [2.8, 0.1],
          [3.3, 0]
        ]
      );
      hiss(d, t, 3, 0.07, 400, 4200, 0.7);
    },
    fall(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 1300],
          [3.6, 210]
        ],
        [
          [0.05, 0.11],
          [3.2, 0.09],
          [3.7, 0]
        ]
      );
    },
    gulp(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 240],
          [0.16, 70],
          [0.3, 46]
        ],
        [
          [0.01, 0.6],
          [0.16, 0.5],
          [0.36, 0]
        ]
      );
      tone(
        d,
        t + 0.32,
        'sine',
        [
          [0, 90],
          [0.1, 190]
        ],
        [
          [0.01, 0.24],
          [0.14, 0]
        ]
      );
    },
    hic(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 330],
          [0.06, 720],
          [0.09, 690]
        ],
        [
          [0.005, 0.3],
          [0.07, 0.25],
          [0.11, 0]
        ]
      );
      [0, 4, 7].forEach((s, i) =>
        tone(
          d,
          t + 0.12 + i * 0.05,
          'sine',
          [[0, hz(s + 48)]],
          [
            [0.01, 0.08],
            [0.7, 0]
          ]
        )
      );
    },
    buzz(d, t) {
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, 190],
          [1, 215],
          [2, 180],
          [3.2, 205],
          [4.4, 165]
        ],
        [
          [0.3, 0.07],
          [2, 0.17],
          [4.2, 0.2],
          [4.6, 0]
        ],
        { type: 'bandpass', q: 2, f: 900 }
      );
    },
    thaw(d, t) {
      for (let i = 0; i < 9; i++) {
        const f = 1800 + Math.random() * 2600;
        tone(
          d,
          t + i * 0.035,
          'sine',
          [
            [0, f],
            [0.05, f * 0.8]
          ],
          [
            [0.002, 0.06],
            [0.09, 0]
          ]
        );
      }
      hiss(d, t, 0.3, 0.16, 5000, 900, 0.8);
    },
    thunder(d, t) {
      hiss(d, t, 1.9, 2.2, 260, 60, 0.5, 'lowpass');
      hiss(d, t + 0.12, 1.2, 1.1, 620, 110, 0.6, 'lowpass');
    },
    meta(d, t) {
      for (let i = 0; i < 16; i++) {
        const f = hz(degree(i, 0) + 24);
        tone(
          d,
          t + i * 0.07,
          'sine',
          [
            [0, f * 0.8],
            [0.05, f],
            [0.12, f * 1.25]
          ],
          [
            [0.01, 0.13],
            [0.2, 0]
          ]
        );
      }
      tone(
        d,
        t,
        'sine',
        [
          [0, 70],
          [1.3, 290]
        ],
        [
          [0.2, 0.2],
          [1.2, 0.16],
          [1.6, 0]
        ]
      );
    },
    moon(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 36],
          [2.4, 30]
        ],
        [
          [0.3, 0.6],
          [2, 0.5],
          [3.6, 0]
        ]
      );
      [0, 7, 12, 16, 19, 24].forEach((s, i) => VOICES.moon(d, t + i * 0.3, s, 1.6));
    }
  };

  function sfx(name, o = {}) {
    if (!A.on || A.muted || !SFX[name] || A.ctx.state !== 'running') return;
    const t = A.ctx.currentTime + 0.004;
    if (name === 'lick' || name === 'tiny') {
      if (t - lastLick < (name === 'tiny' ? 0.12 : 0.07)) return;
      lastLick = t;
    }
    if (name === 'glp') {
      if (t - lastGulp < 0.13) return;
      lastGulp = t;
    }
    SFX[name](out(bus.sfx, o.pan, t), t, o);
  }

  // Browsers only allow sound after a tap or key press, so this is called from the first one.
  function start() {
    if (A.on) {
      if (A.ctx.state === 'suspended' && !A.muted) A.ctx.resume().catch(() => {});
      return;
    }
    const C = root.AudioContext || root.webkitAudioContext;
    if (!C) return;
    try {
      build(new C({ latencyHint: 'interactive' }));
      A.on = true;
      nextAt = A.ctx.currentTime + 0.5;
      startAir();
      (A.muted ? A.ctx.suspend() : A.ctx.resume()).catch(() => {});
      timer = setInterval(() => {
        schedule();
        tickAir();
      }, 90);
    } catch (e) {
      A.on = false;
    }
  }
  // Asleep when the page is hidden, and when it is muted: there is no point playing to nobody.
  function pause(yes) {
    if (!A.on) return;
    (yes || A.muted ? A.ctx.suspend() : A.ctx.resume()).catch(() => {});
  }

  // How far the chorus has got, in sixteenths, for anybody who would like to put a foot down at the right moment.
  const beat = () => (A.on && A.ctx.state === 'running' ? step - (nextAt - A.ctx.currentTime) / BEAT : performance.now() / 1000 / BEAT);
  // Other files make their own sounds with these: Object.assign(TE.audio.SFX, { drip(d, t, o) { ... } }), then TE.audio.sfx('drip', { pan }).
  A.kit = { tone, hiss, rattle, hz, degree, out, VOICES };
  Object.assign(A, { start, pause, beat, sfx, applyVolume, VOICES, PARTS, SFX, _build: build, _step: playStep, _bus: () => bus, BEAT });
  TE.audio = A;
})(typeof window !== 'undefined' ? window : globalThis);
