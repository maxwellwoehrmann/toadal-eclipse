/* Toadal Eclipse: the same song, only saucier.
   Whoever is called MakeItSaucy (names.js) has brought a drum machine. The frogs go on singing what they always sing, bar for bar and note for note: that is
   audio.js, and nothing in it is any different for this. Here is what goes on underneath: drums, a wooden frog that is scraped with a stick, a bass, chords,
   a tune, and now and then one of the frogs is asked to say it again.
   Nothing is fetched. Every sample is worked out once, in numbers, the first time somebody asks for it, a little at a time.
     TE.audio.sauce(bar, k, t, swing, base, hot)   from audio.js, for every sixteenth: where the frogs are to sing into, or nothing if it is off
     TE.saucy.now()   all samples at once (workshop/kit/song.js) */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    A = TE.audio,
    { degree, out } = A.kit,
    TAU = Math.PI * 2,
    { exp, sin, tanh, min, max, floor, PI } = Math;

  /* ---------- the samples ---------- */
  let R = 44100, // how many numbers make a second here
    full = 0; // and how many out there
  // Its own noise, so that the pond has all its luck to itself.
  const hissing = seed => () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  // A saw without the edges that turn into gravel when it is played high.
  function saw(f, p = 0) {
    const d = f / R;
    return () => {
      p += d;
      if (p >= 1) p -= 1;
      let v = 2 * p - 1;
      if (p < d) {
        const x = p / d;
        v -= x + x - x * x - 1;
      } else if (p > 1 - d) {
        const x = (p - 1) / d;
        v -= x * x + x + x + 1;
      }
      return v;
    };
  }
  // One filter that can be turned while it plays: .low, .band and .high of whatever went in.
  function filter() {
    const o = { low: 0, band: 0, high: 0 };
    let a = 0,
      b = 0,
      was = 0,
      g = 0;
    return (x, f, q = 0.7) => {
      if (f !== was) g = Math.tan((PI * min((was = f), R * 0.45)) / R);
      const k = 1 / q,
        high = (x - (g + k) * a - b) / (1 + g * (g + k)),
        band = g * high + a,
        low = g * band + b;
      a = g * high + band;
      b = g * band + low;
      o.low = low;
      o.band = band * k;
      o.high = high;
      return o;
    };
  }
  const fade = (t, secs, last) => min(1, max(0, (secs - t) / last));
  const metal = () => {
    const step = [2050, 3070, 3690, 4120, 5430, 7970].map(f => f / R),
      at = step.map((_, i) => i / 6);
    return () => {
      let s = 0;
      for (let i = 0; i < 6; i++) {
        at[i] = (at[i] + step[i]) % 1;
        s += at[i] < 0.5 ? 1 : -1;
      }
      return s / 6;
    };
  };
  // Dragged along its back: tick, tick, tick, and there is a hollow in it, because it is a frog.
  const scrape = (secs, from, to) => () => {
    const n = hissing(11),
      hollow = filter(),
      wood = filter(),
      edge = filter();
    let next = 0,
      since = 9,
      hard = 1;
    return t => {
      if (t >= next) {
        since = 0;
        hard = 0.75 + 0.25 * n();
        next += (from + (to - from) * (t / secs)) * (1 + 0.12 * n());
      }
      const x = n() * exp(-since / 0.0011) * hard;
      since += 1 / R;
      return (hollow(x, 880, 7).band * 1.3 + wood(x, 2150, 8).band + edge(x, 4600, 4).band * 0.7) * sin(PI * min(1, t / secs)) ** 0.6;
    };
  };
  const chordy = (cents, f, open, shut) => side => {
    const all = cents.map((c, i) => saw(f * 2 ** ((side ? -c : c) / 1200), ((i * 0.37 + side * 0.21) % 1))),
      soft = filter();
    return t => soft(all.reduce((s, q) => s + q(), 0) / all.length, open(t), 0.9).low * shut(t);
  };
  // name: [seconds, one ear or two, what it is at any moment, and whether there is nothing high in it: then half as many numbers do]
  const D3 = A._hz(24),
    MAKE = {
      kick: [0.45, 1, () => {
        const n = hissing(3);
        let p = 0;
        return t => {
          p += (TAU * (54 + 130 * exp(-t / 0.024) + 320 * exp(-t / 0.004))) / R;
          return tanh(1.9 * sin(p) * exp(-t / 0.1) * min(1, t / 0.0008)) * fade(t, 0.45, 0.06) + n() * exp(-t / 0.003) * 0.3;
        };
      }],
      boom: [1.7, 1, () => {
        let p = 0;
        return t => {
          p += (TAU * (39 + 90 * exp(-t / 0.05))) / R;
          return tanh(1.7 * sin(p) * exp(-t / 0.5) * min(1, t / 0.001)) * fade(t, 1.7, 0.4);
        };
      }, true],
      snare: [0.24, 1, () => {
        const n = hissing(5),
          mid = filter(),
          top = filter();
        let p = 0;
        return t => {
          p += (TAU * (196 + 90 * exp(-t / 0.01))) / R;
          const x = n();
          return sin(p) * exp(-t / 0.045) * 0.6 + mid(x, 2500, 0.8).band * exp(-t / 0.045) + top(x, 6200).high * exp(-t / 0.03) * 0.3;
        };
      }],
      clap: [0.34, 2, side => {
        const n = hissing(side ? 29 : 17),
          a = filter(),
          b = filter();
        return t => {
          const x = n() * (t < 0.031 ? exp(-(t % 0.0105) / 0.0034) : exp(-(t - 0.031) / 0.07));
          return (a(x, 1450, 1.2).band + b(x, 2900, 1.6).band * 0.55) * fade(t, 0.34, 0.08);
        };
      }],
      hat: [0.08, 1, () => {
        const m = metal(),
          n = hissing(7),
          f = filter();
        return t => f(m() * 0.7 + n() * 0.6, 8200, 0.8).high * exp(-t / 0.014);
      }],
      open: [0.36, 1, () => {
        const m = metal(),
          n = hissing(9),
          f = filter();
        return t => f(m() * 0.7 + n() * 0.6, 7600, 0.8).high * exp(-t / 0.1) * fade(t, 0.36, 0.08);
      }],
      shaker: [0.12, 1, () => {
        const n = hissing(13),
          f = filter();
        return t => f(n(), 6400, 1.1).band * sin(PI * min(1, t / 0.11)) ** 2;
      }],
      drum: [0.3, 1, () => {
        const n = hissing(15),
          f = filter();
        let p = 0;
        return t => {
          p += (TAU * 200 * (1 + 0.28 * exp(-t / 0.012))) / R;
          return sin(p) * exp(-t / 0.08) + f(n(), 1800, 1).band * exp(-t / 0.006) * 0.5;
        };
      }],
      frog: [0.29, 1, scrape(0.28, 0.0135, 0.0085)],
      frogs: [0.1, 1, scrape(0.09, 0.0095, 0.0075)],
      bass: [1.1, 1, () => {
        const f = A._hz(0),
          a = saw(f, 0.3),
          soft = filter();
        let p = 0;
        return t => {
          p += (TAU * f * (1 + 0.5 * exp(-t / 0.011))) / R;
          return tanh(1.6 * (0.6 * sin(p) + 0.9 * soft(a(), 380 + 2100 * exp(-t / 0.08), 1.4).low)) * min(1, t / 0.003) * (t < 0.14 ? 1 : exp(-(t - 0.14) / 0.3)) * fade(t, 1.1, 0.1);
        };
      }, true],
      stab: [0.9, 2, chordy([-14, -6, 0, 7, 13], D3, t => 900 + 6200 * exp(-t / 0.13), t => min(1, t / 0.003) * exp(-t / 0.21) * fade(t, 0.9, 0.1)), true],
      pad: [2.7, 2, chordy([-11, -4, 4, 10], D3, t => 1100 + 1300 * sin((PI * t) / 2.7), t => min(1, t / 0.16) * fade(t, 2.7, 0.5)), true],
      // It says wow, and if one listens closely there is a croak at the front of it.
      lead: [0.6, 1, () => {
        const f = A._hz(36),
          a = saw(f),
          b = saw(f * 1.006, 0.4),
          m1 = filter(),
          m2 = filter(),
          soft = filter();
        return t => {
          const x = a() + 0.7 * b(),
            w = sin(PI * min(1, t / 0.34)),
            croak = 1 - 0.6 * exp(-t / 0.07) * ((t * 42) % 1 > 0.5 ? 1 : 0);
          return (m1(x, 460 + 780 * w, 4).band + 0.65 * m2(x, 1150 + 1500 * w, 6).band + 0.3 * soft(x, 1500).low) * croak * min(1, t / 0.007) * exp(-t / 0.26) * fade(t, 0.6, 0.1);
        };
      }, true],
      arp: [0.45, 1, () => {
        const f = A._hz(48);
        return t => sin(TAU * f * t + 1.7 * exp(-t / 0.06) * sin(TAU * 2 * f * t)) * exp(-t / 0.13) * min(1, t / 0.002) * fade(t, 0.45, 0.1);
      }],
      crash: [1.9, 2, side => {
        const m = metal(),
          n = hissing(side ? 37 : 31),
          f = filter();
        return t => f(m() * 0.4 + n(), 5200, 0.7).high * exp(-t / 0.42) * fade(t, 1.9, 0.5);
      }],
      rise: [2.4, 1, () => {
        const n = hissing(41),
          f = filter();
        return t => f(n(), 420 * 17 ** (t / 2.4), 2.2).band * (t / 2.4) ** 2 * fade(t, 2.4, 0.02);
      }],
      back: [0.9, 1, () => {
        const n = hissing(43),
          f = filter();
        return t => f(n(), 4200, 0.7).high * (t / 0.9) ** 3 * fade(t, 0.9, 0.012);
      }]
    };
  let shelf = {}, // name: a buffer
    todo = null, // what is still to be worked out: [[name, ear], ..]
    now = null; // the one that is being worked out
  // So many milliseconds of it. A whole one would be seen on a phone.
  function work(ms) {
    const till = performance.now() + ms;
    while (todo.length || now) {
      if (!now) {
        const [name, ear] = todo.shift(),
          [secs, ears, how, low] = MAKE[name];
        R = low ? full / 2 : full;
        const n = Math.ceil(secs * R),
          b = shelf[name] || (shelf[name] = A.ctx.createBuffer(ears, n, R));
        now = { x: b.getChannelData(ear), f: how(ear), i: 0, most: 0 };
      }
      const { x, f } = now,
        n = x.length;
      while (now.i < n) {
        const to = min(n, now.i + 512);
        for (let i = now.i; i < to; i++) {
          x[i] = f(i / R);
          now.most = max(now.most, x[i], -x[i]);
        }
        now.i = to;
        if (performance.now() > till) return;
      }
      const k = 0.9 / now.most;
      for (let i = 0; i < n; i++) x[i] *= k; // all of them are equally loud, and the desk decides
      now = null;
    }
  }
  // Whether they are all there.
  function made() {
    if (A.ctx.sampleRate !== full) {
      full = A.ctx.sampleRate;
      shelf = {};
      now = null;
      todo = Object.keys(MAKE).flatMap(k => (MAKE[k][1] > 1 ? [[k, 0], [k, 1]] : [[k, 0]]));
    }
    return !todo.length && !now;
  }
  // A little at a time, and in between the pond has its turn.
  let working = false;
  function ready() {
    if (made()) return true;
    if (!working) {
      working = true;
      let last = performance.now();
      const next = () => {
        if (!A.ctx || made()) working = false;
        else {
          // where everything takes long already, a quarter more of it is not seen either
          work(min(25, max(4, (performance.now() - last) / 4)));
          last = performance.now();
          setTimeout(next, 12);
        }
      };
      next();
    }
    return false;
  }

  /* ---------- the desk ---------- */
  let M = null;
  function desk() {
    const c = A.ctx,
      bus = A._bus();
    if (M && M.c === c) return M;
    const gain = (to, v = 1) => {
        const g = c.createGain();
        g.gain.value = v;
        g.connect(to);
        return g;
      },
      soft = (to, f) => {
        const b = c.createBiquadFilter();
        b.type = 'lowpass';
        b.frequency.value = f;
        b.Q.value = 0.7;
        b.connect(to);
        return b;
      };
    // it goes by the same slider as the song, and makes room for the same people (audio.js), but the echo of the place is not for drums
    const slider = (bus.beatVol = gain(bus.master, A.vol.chorus)),
      all = gain((bus.beat = gain(slider)), 0.82), // audio.js turns the one, and this is how loud it all is next to the frogs
      pump = gain(all),
      tone = soft(pump, 16000),
      echo = c.createDelay(1.5),
      dull = soft(echo, 2600),
      again = gain(dull, 0.36);
    echo.connect(again);
    echo.connect(gain(pump, 0.5));
    return (M = { c, all, drums: gain(all, 1), low: gain(all, 1), pump, tone, echo, send: dull, synths: gain(tone, 1), voices: gain(bus.choir, 1.15) });
  }
  // One of them, played: so many semitones up, so loud, so long.
  function play(name, t, v, { up = 0, pan = 0, to = M.drums, long = 0, send = 0, rate = 1 } = {}) {
    if (!(v > 0.003) || !shelf[name]) return;
    const s = A.ctx.createBufferSource(),
      g = A.ctx.createGain();
    s.buffer = shelf[name];
    s.playbackRate.value = rate * 2 ** (up / 12);
    g.gain.setValueAtTime(v, t);
    s.connect(g);
    g.connect(out(to, pan, t));
    if (send) {
      const e = A.ctx.createGain();
      e.gain.value = send;
      g.connect(e);
      e.connect(M.send);
    }
    s.start(t);
    if (long) {
      g.gain.setTargetAtTime(0, t + long, 0.035);
      s.stop(t + long + 0.3);
    }
  }

  /* ---------- what is played ---------- */
  // k kick, d the snare that is always a little early, c clap, h hats, o open hats, g the wooden frog, p hand drums, b bass, s chords, short, w chords, long,
  // l the tune, a small notes, v somebody says it again. Sixteen bars, the frogs' own ones: in the last of them nobody plays, and then everybody does.
  const FULL = 'kdhbsw*',
    BARS = ['kdhbsw*', 'kdhbsw', 'kdhgbswv', 'kdhgbswf', 'kdchogbswl', 'kdchogbswl', 'hgwbv', 'cgbwvf', 'kdchobsa*', 'kdchobsav', 'kdchogbswa', 'kdchogbsav', 'kdchogpbswl*', 'kdchogpbswl', 'kdchogpbswlr', '-'];
  // Two ways of doing it, sixteen bars each. A big letter is loud.
  const WAYS = [
    {
      k: 'x...x...x...x...',
      d: '...x..x....x..x.',
      c: '....x.......x...',
      h: 'x-o-x-o-x-o-x-oo',
      o: '..............x.',
      g: 'L.ssL.ssL.ssL.ss',
      p: '..o...xx..o...x.',
      b: [[0, 0, 2.6, 1], [3, 0, 2, 0.8], [6, 12, 1.2, 0.6], [8, 0, 2.6, 0.95], [11, 7, 2, 0.8], [14, 0, 1.6, 0.7]],
      s: [[0, 2.6, 0.85], [3, 1.7, 0.65], [6, 1.5, 0.8], [11, 1.7, 0.7], [14, 1.3, 0.6]]
    },
    {
      k: 'x...x...x...x..-',
      d: '.......-........',
      c: '....x.......x...',
      h: 'o-.-o-.-o-.-o-.-',
      o: '..x...x...x...x.',
      g: '....L.ss....L.ss',
      p: '...x..x...x.o.xo',
      b: [[0, 0, 1.2, 0.75], [2, 0, 1.7, 1], [6, 0, 1.7, 1], [7, 12, 0.8, 0.5], [10, 0, 1.7, 1], [13, 7, 0.9, 0.6], [14, 12, 1.4, 0.75]],
      s: [[2, 1.6, 0.85], [6, 1.6, 0.7], [9, 1, 0.45], [10, 1.6, 0.85], [14, 1.6, 0.75]]
    }
  ];
  // Two bars of tune: [which sixteenth, which note of the scale, how long]. It asks, and then it answers.
  const TUNES = [
      [[[0, 12, 2], [3, 13, 2], [6, 12, 1.6], [8, 10, 2], [11, 11, 2], [14, 12, 1.8]], [[0, 10, 2], [3, 9, 2], [6, 10, 4]]],
      [[[0, 15, 1.6], [2, 14, 1], [3, 15, 2], [6, 13, 1.6], [8, 12, 2], [11, 13, 3]], [[0, 12, 2], [3, 10, 2], [6, 12, 1.6], [10, 11, 1.6], [12, 10, 4]]],
      [[[0, 14, 4], [6, 13, 4], [12, 12, 3]], [[0, 12, 2], [3, 13, 2], [6, 14, 1.6], [8, 15, 2], [11, 14, 2], [14, 13, 2]]]
    ],
    AGAIN = [
      [[10, 5, 1], [11, 5, 0.7], [12, 7, 1], [14, 6, 0.9]],
      [[2, 5, 0.9], [3, 5, 0.6], [5, 7, 0.9], [6, 8, 1]],
      [[8, 7, 1], [9, 7, 0.6], [10, 7, 0.8], [11, 7, 0.5], [12, 5, 1]]
    ],
    QUICK = ['common', 'peeper', 'redeye', 'bullfrog', 'dart', 'surinam', 'wood', 'glass', 'flying', 'clawed'], // who can say it twice in one breath
    LOUD = { x: 1, o: 0.55, '-': 0.26, L: 1, s: 0.6 };
  // The notes of the place that go with the bass, the third first, laid so that no hand has to move far.
  function chord(base) {
    const five = [0, 1, 2, 3, 4].map(degree),
      notes = [base];
    for (const want of [[3, 4], [7], [10, 11], [2], [9], [5]]) {
      const n = five.find(q => want.includes((((q - base) % 12) + 12) % 12));
      if (n !== undefined && notes.length < 4) notes.push(n);
    }
    return notes.map(n => 19 + ((((n - 19) % 12) + 12) % 12)).sort((a, b) => a - b);
  }

  let on = false,
    from = 0;
  A.sauce = (bar, k, t, swing, base, hot) => {
    if (!A.state.saucy && !on) return null;
    const all = ready();
    if (!k) {
      // it comes in at the top of a bar, and goes at the top of one
      if (!on && all) {
        on = true;
        from = bar;
      } else if (on && !A.state.saucy) {
        on = false;
        return null;
      }
    }
    if (!on || !all) return null;
    desk();
    const B = A.BEAT,
      b = bar % 16,
      way = WAYS[(bar >> 4) % 2],
      L = b < 14 && bar >= from && bar - from < 2 ? FULL : BARS[b],
      z = t + swing,
      v = (1 - A.state.hush) * (A.state.egg ? 0.3 : 1),
      has = q => L.includes(q),
      hits = (q, name, loud, o) => {
        const h = has(q) && LOUD[way[q][k]];
        if (h) play(name, z, h * loud * v, o);
        return h;
      };
    if (!k) {
      M.echo.delayTime.setTargetAtTime(3 * B, t, 0.02);
      // without the kick it is behind a door, and then somebody opens it
      const f = M.tone.frequency;
      f.cancelScheduledValues(t);
      if (b === 6) f.setTargetAtTime(700, t, 0.25);
      else if (b === 7) f.setTargetAtTime(9000, t, B * 6);
      else f.setTargetAtTime(16000, t, 0.02);
    }
    if (v < 0.02) return M.voices;

    /* the drums */
    const kick = hits('k', 'kick', 0.36);
    if (kick > 0.5)
      for (const [g, to, full = 1] of [[M.pump, 0.3], [M.low, 0.42], [M.voices, 0.62, 1.15]]) {
        g.gain.setTargetAtTime(to * full, z, 0.006);
        g.gain.setTargetAtTime(full, z + 0.075, 0.08);
      }
    hits('d', 'snare', 0.34);
    const clap = hits('c', 'clap', 0.42);
    if ((k === 4 || k === 12) && !hot && (clap || has('k')) && A.onStamp) A.onStamp(t, 0.6); // everybody has feet
    hits('h', 'hat', 0.36 * (k % 4 ? 1 : 0.8), { pan: 0.2 });
    hits('o', 'open', 0.22, { pan: 0.2 });
    if (has('g')) {
      const q = way.g[k];
      if (q === 'L') play('frog', z, 0.24 * v, { pan: -0.4 });
      else if (q === 's') play('frogs', z, (k % 4 === 2 ? 0.2 : 0.14) * v, { pan: -0.4 });
    }
    if (has('p') || hot) {
      const h = LOUD[way.p[k]];
      if (h) play('drum', z, 0.17 * h * v, { pan: 0.45, up: [0, 0, -5, 3][(k >> 1) % 4] });
    }
    if (hot > 1 || b > 11) play('shaker', z, (k % 4 === 2 ? 0.14 : 0.07) * v, { pan: -0.2 });
    if (has('f') && k > 11) for (const q of k > 13 ? [0, 0.5] : [0]) play('snare', z + q * B, (0.1 + 0.07 * (k - 11)) * v, { up: (k - 12) * 1.5 });
    if (has('r')) {
      if (!k) play('rise', t, 0.2 * v, { rate: 2.4 / (16 * B) });
      if (k > 7) for (const q of k > 11 ? [0, 0.5] : [0]) play('snare', t + q * B, (0.03 + 0.03 * (k - 7)) * v, { up: (k - 8) * 0.9 });
    }
    if (has('*') && !k) play('crash', t, 0.2 * v);
    if (L === '-') {
      // it all stops. One long scrape, whoever goes first says that it is about to, and it is on again
      if (!k) {
        play('boom', t, 0.4 * v);
        play('crash', t, 0.16 * v);
        for (const n of chord(base)) play('stab', t, 0.12 * v, { up: n - 24, to: M.synths, send: 0.9 });
      }
      if (k === 8) {
        play('frog', t, 0.24 * v, { pan: -0.3, rate: 0.62 });
        play('back', t + max(0, 8 * B - 0.9), 0.26 * v);
      }
      return M.voices;
    }

    /* the band */
    const notes = has('s') || has('w') || has('a') ? chord(base) : null;
    if (has('b'))
      for (const [at, step, long, loud] of way.b)
        if (at === k) {
          const low = base - (base > 6 ? 12 : 0),
            n = step === 7 && ![0, 1, 2, 3, 4].some(q => degree(q) === (base + 7) % 12) ? 12 : step; // never a fifth that does not belong here
          play('bass', z, 0.24 * loud * v, { up: low + n, to: M.low, long: long * B });
        }
    if (has('s'))
      for (const [at, long, loud] of way.s)
        if (at === k) notes.forEach((n, i) => play('stab', z + i * 0.004, 0.155 * loud * v, { up: n - 24, to: M.synths, long: long * B, send: at === 14 ? 0.5 : 0.12 }));
    if (has('w') && !k) notes.forEach(n => play('pad', t, 0.045 * v, { up: n - 24, to: M.synths, long: 15 * B, rate: 1 }));
    if (has('a') && 'x.xx.xx.x.xx.xx.'[k] === 'x') play('arp', z, (k % 4 ? 0.08 : 0.11) * v, { up: notes[(k * 3 + bar) % notes.length] + (k % 6 > 3 ? 12 : 0) - 24, pan: k % 4 < 2 ? -0.5 : 0.5, to: M.synths, send: 0.4 });
    if (has('l'))
      for (const [at, d, long] of TUNES[(bar >> 4) % 3][bar & 1]) if (at === k) play('lead', z, 0.31 * v, { up: degree(d) - 36, to: M.synths, long: long * B, pan: 0.1, send: 0.35 });
    if (has('v')) {
      const who = QUICK.filter(id => A.state.counts[id] > 0),
        id = who[(bar >> 2) % (who.length || 1)];
      if (id)
        for (const [at, d, loud] of AGAIN[(bar >> 1) % 3])
          if (at === k) {
            A.VOICES[id](out(M.voices, k % 2 ? 0.35 : -0.35, t), z, degree(d) - (id === 'bullfrog' ? 12 : 0), 0.75 * loud * Math.sqrt(A.even(id)) * v);
            if (A.onCroak) A.onCroak(id, z);
          }
    }
    return M.voices;
  };
  TE.saucy = {
    get on() {
      return on;
    },
    now() {
      if (!made()) work(Infinity);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
