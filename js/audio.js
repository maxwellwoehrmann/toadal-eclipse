/* Toadal Eclipse: sound.
   Nothing is recorded; every sound is synthesised here. Each species is an instrument in the pond's chorus: bullfrogs
   play bass, peepers play the high bells, and so on. The more of a species you own, the more of its part it plays.
   This file is the instrument: the mixer, the clock, the voices, the chorus, and what each of the eight ponds sounds like.
   The single sounds, your own catch first among them, are in sounds.js. What the toads do in time with it all is in band.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = (...a) => a[Math.floor(Math.random() * a.length)];

  const A = {
    ctx: null,
    on: false,
    vol: { master: 0.55, sfx: 0.8, chorus: 0.55, air: 0.5 },
    muted: false,
    light: false, // a small screen or a struggling machine: no room around it, and nobody sings in threes
    // What the pond is like just now. band.js keeps it up to date. hush: how far the chorus holds its breath. still: the same for the air.
    // heat: how much they are getting behind you. egg: you are in one. bare: there is a toad, and a fly, and nothing else yet.
    state: { counts: {}, night: 0, rain: 0, hush: 0, still: 0, heat: 0, egg: 0, leaving: 0, bare: 0, pond: 'garden' },
    listen: null, // asked before every few notes, so that the state is always fresh
    onCroak: null, // (who, when): one loud note, so that a throat can go with it
    onStamp: null, // (when, how hard)
    onHop: null, // (when)
    onDrop: null, // (what, pan, when): something has fallen in the water
    sauce: null // (saucy.js): what goes on under the song while state.saucy, and where the frogs sing into then. Without it there is only the song
  };
  let bus = {},
    noiseBuf = null,
    step = 0,
    nextAt = 0,
    timer = 0,
    air = null,
    ends = [];

  /* ---------- the eight ponds ---------- */
  // beat: how fast. day, night: the five notes that everything there is tuned to, in semitones above D. bars: where the bass goes, by day
  // and by night. echo: seconds, how much of it comes round again, how loud, how dull. mine: how much of what you do comes back as well.
  // room: how long, how dull and how loud. water, wind: hertz, level. laps: how often the water says something small, how high, how loud.
  // insects: how many, compared with home.
  const DAY = [0, 2, 4, 7, 9],
    NIGHT = [0, 3, 5, 7, 10], // major and minor five-note scales
    GLAD = [0, 0, 5, 7, 0, 9, 5, 7],
    SAD = [0, 0, 3, 5, 0, 10, 5, 7];
  const PLACES = {
    garden: {
      beat: 94, day: DAY, night: NIGHT, bars: [GLAD, SAD],
      echo: [0.31, 0.32, 0.3, 1800], mine: 0, room: [0.8, 2600, 0.14],
      water: [420, 0.075], wind: [500, 0], laps: [1.1, 520, 0.02], insects: 1
    },
    // always night, and everything you say down there you hear again
    drain: {
      beat: 84, day: NIGHT, night: NIGHT, bars: [SAD, SAD],
      echo: [0.47, 0.5, 0.34, 1100], mine: 0.3, room: [1.8, 1500, 0.25],
      water: [1300, 0.012], wind: [110, 0.1], laps: [3, 300, 0.012], insects: 0
    },
    // very neat, and a little too quick
    golf: {
      beat: 100, day: DAY, night: [0, 2, 5, 7, 9], bars: [GLAD, GLAD],
      echo: [0.2, 0.1, 0.1, 2400], mine: 0, room: [0.35, 3200, 0.08],
      water: [420, 0.03], wind: [700, 0.02], laps: [2.4, 620, 0.014], insects: 0.8
    },
    forest: {
      beat: 104, day: [0, 2, 5, 7, 9], night: [0, 3, 5, 7, 9], bars: [GLAD, [0, 0, 5, 7, 0, 3, 5, 7]],
      echo: [0.23, 0.36, 0.26, 1500], mine: 0.06, room: [1.1, 1900, 0.2],
      water: [420, 0.03], wind: [500, 0], laps: [1.4, 460, 0.016], insects: 0.6
    },
    // nothing comes back at all
    desert: {
      beat: 76, day: [0, 4, 5, 7, 10], night: NIGHT, bars: [[0, 0, 5, 7, 0, 10, 5, 7], SAD],
      echo: [0.31, 0, 0, 1800], mine: 0, room: [0, 1000, 0],
      water: [420, 0.008], wind: [460, 0.12], laps: [0, 0, 0], insects: 0.35
    },
    moat: {
      beat: 84, day: [0, 2, 3, 7, 9], night: [0, 2, 3, 7, 8], bars: [[0, 0, 7, 3, 0, 9, 3, 7], [0, 0, 8, 7, 0, 3, 8, 7]],
      echo: [0.36, 0.3, 0.24, 1500], mine: 0.16, room: [1.7, 2100, 0.26],
      water: [420, 0.05], wind: [500, 0], laps: [1.8, 380, 0.018], insects: 0.6
    },
    // there is no water, because it is all ice, and it is a very large room with nobody in it
    frozen: {
      beat: 72, day: [0, 2, 4, 7, 11], night: [0, 2, 3, 7, 10], bars: [[0, 0, 4, 7, 0, 4, 2, 7], [0, 0, 3, 7, 0, 10, 3, 7]],
      echo: [0.52, 0.45, 0.36, 3200], mine: 0.24, room: [1.8, 5200, 0.3],
      water: [420, 0], wind: [5200, 0.006], laps: [0, 0, 0], insects: 0
    },
    // the other side of the valley agrees with you, a little later
    tarn: {
      beat: 90, day: DAY, night: NIGHT, bars: [GLAD, SAD],
      echo: [0.62, 0.42, 0.34, 2200], mine: 0.45, room: [0.4, 3000, 0.05],
      water: [420, 0.02], wind: [900, 0.045], laps: [2.2, 700, 0.013], insects: 0
    }
  };
  let P = PLACES.garden,
    BEAT = 60 / P.beat / 4; // one sixteenth
  const OPEN = 18000; // the lid on everything, when it is not on

  /* ---------- notes ---------- */
  const ROOT = 73.42; // low D
  const hz = semi => ROOT * Math.pow(2, semi / 12);
  const scale = () => (A.state.night > 0.5 ? P.night : P.day);
  // The d-th note of wherever you are, by day or by night, in semitones. Everything that has a note at all gets it here, so it all agrees.
  function degree(d) {
    const s = scale(),
      n = s.length;
    d = Math.round(d);
    return s[((d % n) + n) % n] + 12 * Math.floor(d / n);
  }
  // Which of the five are the chord you come home to: the first, the third or what there is of one, and the fifth.
  function triad() {
    const s = scale(),
      third = s.findIndex(q => q === 3 || q === 4);
    return [0, third > 0 ? third : s.indexOf(5), s.indexOf(7)];
  }
  // For sounds made in other files: the same, but a plain number of semitones is moved to the nearest note that belongs here.
  function tuned(semi) {
    if (semi % 1) return hz(semi);
    const at = ((semi % 12) + 12) % 12,
      near = [...scale(), 12].reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a));
    return hz(semi - at + near);
  }

  /* ---------- the mixer ---------- */
  // sfx, chorus and air each have a slider. Then all of it goes through the lid, which is only ever shut when you are in an egg.
  function build(ctx) {
    A.ctx = ctx;
    ends = [];
    panners = new WeakMap();
    const gain = (to, v = 1) => {
        const g = ctx.createGain();
        g.gain.value = v;
        if (to) g.connect(to);
        return g;
      },
      filter = (type, f, q, to) => {
        const b = ctx.createBiquadFilter();
        b.type = type;
        b.frequency.value = Math.min(f, ctx.sampleRate * 0.45);
        b.Q.value = q;
        if (to) b.connect(to);
        return b;
      };
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);
    const lid = filter('lowpass', OPEN, 0.7, comp),
      master = gain(lid);
    bus = { comp, lid, master, sfx: gain(master), chorus: gain(master), air: gain(master), inside: gain(comp) };
    bus.choir = gain(bus.chorus); // turned down for a moment when somebody else is speaking
    bus.dip = gain(bus.air);
    bus.weather = gain(bus.dip);
    bus.far = gain(bus.weather); // whatever calls from a long way off
    // the echo of the place, and the room it is in
    const d = ctx.createDelay(1),
      fb = gain(d, P.echo[1]),
      lp = filter('lowpass', P.echo[3], 0.7, fb),
      wet = gain(master, P.echo[2]),
      hall = gain(null, 1),
      hallWet = gain(master, 0);
    d.delayTime.value = P.echo[0];
    d.connect(lp);
    lp.connect(wet);
    bus.farSend = gain(d);
    bus.farSend.connect(hall);
    bus.far.connect(bus.farSend);
    bus.chorus.connect(d);
    bus.chorus.connect(hall);
    const back = gain(d, P.mine),
      near = gain(hall, 0.5);
    bus.sfx.connect(back);
    bus.sfx.connect(near);
    Object.assign(bus, { delay: d, fb, lp, wet, hall, hallWet, back, near, conv: null });
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 3.7), ctx.sampleRate);
    const b = noiseBuf.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    applyVolume(true);
  }
  // Noise, dying away, and getting duller as it goes. That is all that a room is.
  const indoors = () => (A.light ? 'none' : P); // which room there ought to be
  function room() {
    const c = A.ctx,
      [secs, dull, wet] = P.room,
      old = bus.conv;
    bus.room = indoors();
    bus.hallWet.gain.setTargetAtTime(0, c.currentTime, 0.08);
    bus.conv = null;
    if (old)
      setTimeout(() => {
        bus.hall.disconnect(old);
        old.disconnect();
      }, 700);
    if (!wet || A.light) return;
    const n = Math.floor(c.sampleRate * secs),
      B = c.createBuffer(2, n, c.sampleRate),
      a = 1 - Math.exp((-2 * Math.PI * dull) / c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const x = B.getChannelData(k);
      let y = 0;
      for (let i = 0; i < n; i++) {
        y += (Math.random() * 2 - 1 - y) * a * (1 - (0.6 * i) / n);
        x[i] = y * Math.exp((-6.9 * i) / n);
      }
    }
    const v = (bus.conv = c.createConvolver());
    v.buffer = B;
    bus.hall.connect(v);
    v.connect(bus.hallWet);
    bus.hallWet.gain.setTargetAtTime(wet * 3, c.currentTime + 0.3, 0.4);
  }
  function applyVolume(now) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime,
      set = (g, v) => (now ? g.gain.setValueAtTime(v, t) : g.gain.setTargetAtTime(v, t, 0.05)),
      all = A.muted ? 0 : A.vol.master;
    set(bus.master, all);
    set(bus.sfx, A.vol.sfx);
    set(bus.chorus, A.vol.chorus);
    if (bus.beat) set(bus.beatVol, A.vol.chorus);
    set(bus.air, A.vol.air);
    set(bus.farSend, A.vol.air);
    set(bus.inside, all * A.vol.sfx * 0.6);
  }
  // Under water. 700 Hz is the bottom of the pond, and OPEN is not there at all.
  function lid(f = OPEN, q = 0.7, tau = 0.09, wait = 0) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime + wait;
    for (const [p, v] of [[bus.lid.frequency, Math.min(f, A.ctx.sampleRate * 0.45)], [bus.lid.Q, q]]) {
      p.cancelScheduledValues(t);
      p.setTargetAtTime(v, t, tau);
    }
  }
  // The water and the insects, down to so much, from so many seconds away and for so long.
  function dip(to, wait, secs) {
    if (!A.ctx) return;
    const g = bus.dip.gain,
      t = A.ctx.currentTime + wait;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(to, t, 0.12);
    g.setTargetAtTime(1, t + secs, 0.17);
  }
  const singing = () => (bus.beat ? [bus.choir, bus.beat] : [bus.choir]);
  // The others make room for a moment. Of two at once, the one that asks for more is the one that counts.
  let low = { to: 1, till: 0 };
  function duck(to, secs, down = 0.04, up = 0.35) {
    if (!A.ctx) return;
    const t = A.ctx.currentTime,
      still = t < low.till;
    if (still && low.to < to && low.till >= t + secs) return;
    low = { to: still ? Math.min(to, low.to) : to, till: Math.max(low.till, t + secs) };
    for (const { gain: g } of singing()) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(low.to, t, down / 3);
      g.setTargetAtTime(1, low.till, up / 3);
    }
  }

  /* ---------- building blocks ---------- */
  // Every sounding thing is counted while it lasts, so that there can be a limit to it.
  function run(s, t, end, at) {
    at === undefined ? s.start(t) : s.start(t, at);
    s.stop(end);
    ends.push(end);
  }
  function busy() {
    const t = A.ctx ? A.ctx.currentTime : 0;
    ends = ends.filter(e => e > t);
    return ends.length;
  }
  // Left or right. The places to stand are kept and used again.
  let panners = new WeakMap();
  function out(dest, pan, t) {
    if (!pan || !A.ctx.createStereoPanner) return dest;
    const k = Math.round(clamp(pan, -1, 1) * 10) / 10;
    if (!k) return dest;
    let row = panners.get(dest);
    if (!row) panners.set(dest, (row = {}));
    if (!row[k]) {
      const p = (row[k] = A.ctx.createStereoPanner());
      p.pan.value = k;
      p.connect(dest);
    }
    return row[k];
  }
  const path = (param, t, list, unit = 1) =>
    list.forEach(([at, hz], i) => {
      hz = Math.min(hz, 18000); // nobody can hear more than that, and some machines cannot play it
      if (i) param.exponentialRampToValueAtTime(Math.max(1, hz), t + at * unit);
      else param.setValueAtTime(hz, t + at * unit);
    });
  // One tone with a pitch path [[time, hz], ...] and a loudness path [[time, level], ...]
  function tone(dest, t, type, pitch, loud, filter) {
    const c = A.ctx,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    path(o.frequency, t, pitch);
    g.gain.setValueAtTime(0.0001, t);
    loud.forEach(p => g.gain.linearRampToValueAtTime(Math.max(0.0001, p[1]), t + p[0]));
    let n = o;
    if (filter) {
      const f = c.createBiquadFilter();
      f.type = filter.type;
      f.Q.value = filter.q || 1;
      path(f.frequency, t, filter.path || [[0, filter.f]]);
      o.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(dest);
    run(o, t, t + loud[loud.length - 1][0] + 0.02);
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
    run(s, t, t + dur + 0.02, Math.random() * 3);
  }
  // Something struck: all there at once, and then it dies away. f: hertz, or a path [[ms, hz], ...]. a, h, d: ms to come, to stay and to go.
  // l: level. type: the wave. lp, q: a lowpass, if it should be duller.
  function hit(dest, t, o) {
    if (!(o.l > 0.0004) || o.f > 18000) return null; // an overtone that nobody can hear
    const c = A.ctx,
      s = c.createOscillator(),
      g = c.createGain(),
      a = t + (o.a || 1) / 1000,
      h = a + (o.h || 0) / 1000,
      e = h + o.d / 1000;
    s.type = o.type || 'sine';
    path(s.frequency, t, typeof o.f === 'number' ? [[0, o.f]] : o.f, 0.001);
    shape(g.gain, t, a, h, e, o.l);
    let n = s;
    if (o.lp) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lp;
      f.Q.value = o.q || 1;
      s.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(dest);
    run(s, t, e + 0.005);
    return s;
  }
  // The same for noise, through one filter that may slide from f to f1.
  function grit(dest, t, o) {
    if (!(o.l > 0.0004)) return;
    const c = A.ctx,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      a = t + (o.a || 0.5) / 1000,
      h = a + (o.h || 0) / 1000,
      e = h + o.d / 1000;
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = o.type || 'bandpass';
    f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, e);
    shape(g.gain, t, a, h, e, o.l);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    run(s, t, e + 0.005, Math.random() * 3);
  }
  function shape(p, t, a, h, e, l) {
    p.setValueAtTime(0.0001, t);
    p.exponentialRampToValueAtTime(l, a);
    p.setValueAtTime(l, h);
    p.exponentialRampToValueAtTime(l / 1000, e);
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
    run(osc, t, t + o.dur + 0.05);
  }

  /* ---------- the voices ---------- */
  // Each says one thing: (dest, time, semitones above low D, loudness 0..1)
  const THROATS = {
    you: (d, t, n, v) =>
      rattle(d, t, hz(n + 12), { dur: 0.2, rate: 34, from: 0.8, to: 0.9, level: 0.8 * v, mouth: [[480, 3, 1], [1100, 5, 0.4]] }),
    common: (d, t, n, v) =>
      rattle(d, t, hz(n + 24), { dur: 0.15, rate: 48, from: 0.78, to: 0.92, level: 0.62 * v, mouth: [[640, 4, 1], [1350, 6, 0.4]] }),
    peeper: (d, t, n, v) => {
      const f = hz(n + 60);
      tone(d, t, 'sine', [[0, f * 0.93], [0.07, f], [0.13, f * 1.015]], [[0.012, 0.1 * v], [0.08, 0.085 * v], [0.15, 0]]);
    },
    redeye: (d, t, n, v) => {
      hiss(d, t, 0.035, 0.22 * v, 2600, 1500, 3);
      tone(d, t, 'triangle', [[0, hz(n + 40)], [0.05, hz(n + 34)]], [[0.002, 0.2 * v], [0.06, 0]]);
    },
    bullfrog: (d, t, n, v) => {
      const mouth = [[190, 1.6, 1.1], [420, 3, 0.7], [900, 5, 0.24]];
      rattle(d, t, hz(n), { dur: 0.2, rate: 70, from: 0.92, to: 0.86, level: 0.92 * v, floor: 0.5, mouth });
      rattle(d, t + 0.23, hz(n), { dur: 0.26, rate: 70, from: 0.92, to: 0.86, level: 1.15 * v, floor: 0.5, mouth });
    },
    dart: (d, t, n, v) => {
      const f = hz(n + 62);
      for (let i = 0; i < 6; i++) tone(d, t + i * 0.034, 'sine', [[0, f], [0.02, f * 0.97]], [[0.004, 0.045 * v * (0.5 + i * 0.1)], [0.024, 0]]);
    },
    surinam: (d, t, n, v) => {
      for (const a of [0, 0.085]) tone(d, t + a, 'triangle', [[0, hz(n + 53)], [0.03, hz(n + 48)]], [[0.001, 0.13 * v], [0.05, 0]]);
    },
    wood: (d, t, n, v) => {
      const mouth = [[900, 5, 1], [1700, 7, 0.5]];
      for (let i = 0; i < 3; i++)
        rattle(d, t + i * 0.085, hz(n + 31 - i), { dur: 0.065, rate: 60, from: 1.1, to: 0.8, level: (0.5 - i * 0.1) * v, mouth });
    },
    spadefoot: (d, t, n, v) =>
      rattle(d, t, hz(n + 14), { dur: 0.42, rate: 90, from: 0.7, to: 0.74, level: 0.5 * v, floor: 0.55, mouth: [[560, 5, 1], [1500, 6, 0.5]] }),
    flying: (d, t, n, v) => {
      for (let i = 0; i < 4; i++)
        tone(d, t + i * 0.055, 'triangle', [[0, hz(n + 43 - i * 2)], [0.04, hz(n + 39 - i * 2)]], [[0.004, 0.11 * v * (1 - i * 0.16)], [0.05, 0]]);
    },
    glass: (d, t, n, v) => {
      const f = hz(n + 48);
      tone(d, t, 'sine', [[0, f]], [[0.004, 0.075 * v], [0.5, 0]]);
      tone(d, t, 'sine', [[0, f * 2.76]], [[0.002, 0.03 * v], [0.16, 0]]);
    },
    goliath: (d, t, n, v) => {
      const f = hz(n + 36);
      tone(d, t, 'sine', [[0, f * 0.94], [0.12, f], [0.5, f * 1.01], [0.74, f * 0.96]], [[0.08, 0.12 * v], [0.5, 0.11 * v], [0.78, 0]]);
      tone(d, t, 'sine', [[0, f * 2]], [[0.1, 0.02 * v], [0.6, 0]]);
    },
    clawed: (d, t, n, v) => {
      for (let i = 0; i < 5; i++) tone(d, t + i * 0.05, 'sine', [[0, hz(n + 28)], [0.03, hz(n + 23)]], [[0.003, 0.13 * v], [0.035, 0]]);
    },
    // A small motor, a long way from anybody who could switch it off.
    cane(d, t, n, v) {
      const mouth = [[600, 6, 1], [1250, 8, 0.35]];
      rattle(d, t, hz(n + 19), { dur: 1.5, rate: 17, from: 0.94, to: 0.9, pulse: 0.034, floor: 0.05, level: 0.62 * v, mouth });
    },
    // From under the ground.
    purple: (d, t, n, v) => {
      const mouth = [[430, 4, 1], [800, 5, 0.4]];
      for (let i = 0; i < 3; i++) rattle(d, t + i * 0.17, hz(n + 16), { dur: 0.09, rate: 44, from: 0.8, to: 1.1, level: 0.75 * v, mouth });
    },
    // Four taps. Nobody mentions it.
    golden: (d, t, n, v) => {
      const f = hz(n + 48);
      for (let i = 0; i < 4; i++) hit(d, t + i * 0.16, { type: 'triangle', f: [[0, f * 1.06], [9, f]], a: 1, d: 70, l: 0.2 * v });
    },
    moon: (d, t, n, v) => {
      for (const [k, l] of [[24, 0.06], [31, 0.04], [36.06, 0.035]]) tone(d, t, 'sine', [[0, hz(n + k)]], [[0.6, l * v], [1.8, l * v], [3, 0]]);
    }
  };
  // A pond of thousands says the same few things over and over. Each is worked out once, somewhere quiet, and after that only played back.
  // replay(name, seconds, how to make it, where, when, how loud, how far off the note in semitones)
  const kept = new Map();
  let wanted = [],
    printing = 0;
  function replay(key, secs, make, d, t, v, bend = 0) {
    if (!(v > 0)) return;
    const b = kept.get(key);
    if (!b) {
      if (b === undefined && A.on) {
        kept.set(key, null);
        wanted.push([key, secs, make]);
      }
      return make(d, t, v);
    }
    const s = A.ctx.createBufferSource(),
      g = A.ctx.createGain();
    s.buffer = b;
    if (bend) s.playbackRate.value = Math.pow(2, bend / 12);
    g.gain.value = v;
    s.connect(g);
    g.connect(d);
    run(s, t, t + b.duration + 0.02);
  }
  function print() {
    const C = root.OfflineAudioContext;
    if (!C || !wanted.length || printing > 1) return;
    const [key, secs, make] = wanted.shift(),
      was = A.ctx,
      count = ends;
    try {
      const c = new C(1, Math.ceil(was.sampleRate * secs), was.sampleRate),
        g = c.createGain();
      g.connect(c.destination);
      A.ctx = c;
      make(g, 0, 1);
      printing++;
      c.startRendering().then(
        b => {
          printing--;
          kept.set(key, b);
          if (kept.size > 280) kept.delete(kept.keys().next().value);
        },
        () => printing--
      );
    } catch (e) {
      wanted = [];
    }
    A.ctx = was;
    ends = count;
  }
  const LONG = { moon: 3.1, cane: 1.65, goliath: 0.85, golden: 0.7, bullfrog: 0.6, glass: 0.58, purple: 0.5, spadefoot: 0.52 };
  function sing(id, d, t, n, v) {
    const r = Math.round(n),
      bend = n - r + rnd(-0.05, 0.05); // nobody says it exactly the same way twice
    replay(id + r, LONG[id] || 0.34, (d, t, v) => THROATS[id](d, t, r, v), d, t, v, bend);
  }
  const VOICES = {};
  for (const id in THROATS) VOICES[id] = (d, t, n, v) => sing(id, d, t, n, v);
  // How much each has to raise its voice, or not, for all of them to sound as loud as Gerald when they are on their own.
  const LOW = { bullfrog: 0.5, goliath: 0.9, spadefoot: 1.2, cane: 1.6 },
    EVEN = { ...LOW, redeye: 1.6, dart: 2.2, surinam: 1.6, wood: 1.35, flying: 2.1, glass: 1.3, clawed: 1.7, golden: 2 },
    even = id => EVEN[id] || 1;

  /* ---------- the chorus ---------- */
  // The parts. x is loud, o is soft, . is a rest; one letter is a sixteenth note. More frogs reach further down the list.
  // s: whether they are the low ones, the middle or the high ones. slow: only every so many bars. wet: in the rain. apart: comes when it likes.
  const PARTS = {
    common: { s: 'm', at: [1, 10, 40], pat: ['....x.......x...', '..o.x..o..o.x..o', 'o.o.x.oo..o.x.oo'], deg: [5, 7, 5, 8, 6], pan: -0.25 },
    peeper: { s: 'h', at: [1, 10, 40], pat: ['..x...x...x...x.', '..x.o.x.o.x.o.xo', 'o.x.oox.o.x.ooxo'], deg: [2, 4, 5, 4, 7, 5, 4, 1], pan: 0.35 },
    redeye: { s: 'm', at: [1, 15], pat: ['....x.......x..o', '..o.x..o..o.x.oo'], deg: [0], pan: 0.15 },
    bullfrog: { s: 'l', at: [1, 20], pat: ['x.........x.....', 'x.....o...x...o.'], deg: [0, 0, 7, 12], bass: true, pan: -0.05 },
    dart: { s: 'h', at: [1, 20], pat: ['......x.......x.', '..x...x...x...x.'], deg: [3, 5, 4], pan: -0.45 },
    surinam: { s: 'm', at: [1, 20], pat: ['...x.......x..o.', '...x..o....x.oo.'], deg: [0, 2], pan: 0.5 },
    wood: { s: 'm', at: [1, 20], pat: ['........x.......', '..o.....x....o..'], deg: [4, 5, 7], pan: -0.55 },
    spadefoot: { s: 'l', at: [1], pat: ['............x...'], deg: [2, 1], pan: 0.25, slow: 2, wet: 'x...o...x...x...' }, // snoring
    flying: { s: 'h', at: [1], pat: ['..............x.'], deg: [9, 7, 8], pan: 0.6 },
    glass: { s: 'h', at: [1, 20], pat: ['x..x..x...o.....', 'x..x..x..xo.o..x'], deg: [7, 9, 11, 8, 10, 9], pan: -0.15 },
    goliath: { s: 'l', at: [1], pat: ['x...............'], deg: [4, 5, 7, 5], pan: 0, slow: 2 },
    clawed: { s: 'm', at: [1], pat: ['......x.........'], deg: [2, 4], pan: -0.35 },
    cane: { s: 'l', at: [1], pat: ['x...............'], deg: [0, 2], pan: 0.4, slow: 2 },
    purple: { s: 'm', at: [1], pat: ['..........x.....'], deg: [1], pan: -0.2, slow: 4 },
    moon: { s: 'p', at: [1], pat: ['x...............'], deg: [0, 2], pan: 0, slow: 2 },
    golden: { apart: 1, at: [1], pat: ['..........x.....'], deg: [5], pan: 0.7, slow: 4 }
  };
  // Sixteen bars. It swells, falls back, swells further, and stops. For a whole bar nobody says anything. Then somebody has to be the first,
  // and it is never the same one twice running. A pond that never stopped would be a machine.
  const FORM = ['m', 'mh', 'lmh', 'lmh', 'lmhp', 'lmhp', 'lh', 'l', 'm', 'mh', 'lmh', 'lmhp', 'lmhp', 'lmhp', 'lmhp', ''],
    ALONE = [1, 1, 0, 0], // one toad, talking to nobody, now and then
    BOTH = [
      [1, 1, 0, 0, 1, 0, 1, 0],
      [0, 0, 1, 1, 0, 1, 1, 0]
    ]; // two kinds answer each other
  let groove = 0,
    since = 0, // when they started stamping
    empty = false,
    rest = { from: -9, to: -9, r: 0, over: true };
  // Whether this kind sings on this sixteenth, and if it is the one that starts everybody off again.
  function turnOf(id, r, own, bar, k, hot) {
    if (own.length === 1) return hot || ALONE[bar % 4] ? 1 : 0;
    if (own.length === 2) return hot || BOTH[r][bar % 8] ? 1 : 0;
    const f = FORM[bar % 16];
    if (!f) return r === (bar >> 4) % own.length && (k === 12 || k === 14) ? 2 : 0;
    if (hot || f.includes(PARTS[id].s)) return 1;
    return !r && !own.some(q => f.includes(PARTS[q].s)) ? 1 : 0;
  }
  function playStep(i, t) {
    const s = A.state,
      bar = Math.floor(i / 16),
      k = i % 16,
      night = s.night > 0.5,
      base = P.bars[night ? 1 : 0][bar % 8],
      swing = k % 2 ? BEAT * 0.16 : 0,
      quiet = t < rest.to;
    if (!k) {
      if (!groove) since = t;
      groove = s.heat;
    }
    empty = !FORM[bar % 16];
    const hot = quiet || s.hush > 0.3 ? 0 : Math.min(groove, s.heat);
    if (hot) feet(k, bar, t, swing, hot);
    if (quiet) return;
    const choir = (A.sauce && A.sauce(bar, k, t, swing, base, hot)) || bus.choir;
    const all = Object.keys(PARTS).filter(id => s.counts[id] > 0),
      own = all.filter(id => !PARTS[id].apart),
      thin = 1 / Math.sqrt(1 + own.length * 0.22);
    for (const id of all) {
      const have = s.counts[id],
        Q = PARTS[id],
        r = own.indexOf(id);
      // after a silence they come back one kind at a time
      if (rest.to > 0 && t < rest.to + (Q.apart ? 64 : ((r + rest.r) % own.length) * 6) * BEAT) continue;
      const mine = Q.apart ? (FORM[bar % 16] ? 1 : 0) : turnOf(id, r, own, bar, k, hot);
      if (!mine) continue;
      const wet = Q.wet && s.rain > 0.4;
      if (Q.slow && !wet && mine < 2 && bar % Q.slow) continue;
      let lvl = 0;
      while (lvl + 1 < Q.at.length && have >= Q.at[lvl + 1]) lvl++;
      const ch = mine > 1 ? 'x' : (wet ? Q.wet : Q.pat[lvl])[k];
      if (ch === '.') continue;
      const loud = ch === 'x',
        turn = bar * 5 + Math.floor(k / 2),
        d = Q.deg[turn % Q.deg.length],
        z = t + swing,
        crowd = loud && have >= 50,
        semi = Q.bass ? bass(base, d) : degree(d) + (k < 8 && !(d % 5) ? base : 0),
        gently = (1 - s.hush) * (s.egg ? 0.3 : 1),
        v = (loud ? 1 : 0.5) * (mine > 1 ? 1.4 : 1) * (crowd ? 0.85 : 1) * thin * Math.sqrt(even(id)) * rnd(0.9, 1.1) * gently,
        say = (pan, late, n, k) => VOICES[id](out(choir, pan, t), z + late, n, v * k);
      if (v > 0.02) {
        say(Q.pan, rnd(0, 0.008), semi, 1);
        // Fifty of a kind have a second singer, a little late and a third higher. A hundred have one who is not quite in tune.
        if (crowd) say(-Q.pan * 1.4 || 0.5, rnd(0.022, 0.042), semi + (Q.bass ? 12 : degree(d + 2) - degree(d)), 0.5);
        if (crowd && have >= 100 && !A.light) say(Q.pan > 0 ? -0.85 : 0.85, rnd(0.045, 0.075), semi + pick(-0.09, 0.09), 0.42);
      }
      if (A.onCroak && loud) A.onCroak(id, z);
    }
  }
  // The root, the fifth or the octave, and never a fifth that does not belong here.
  const bass = (base, d) => base - (base > 6 ? 12 : 0) + (d === 7 && !scale().includes((base + 7) % 12) ? 12 : d);
  // They get behind you. At first everybody stamps on two and four. Then the reeds join in. In the empty bar the singing stops, and the
  // stamping does not.
  function feet(k, bar, t, swing, hot) {
    const v = (1 - A.state.hush) * (1 - 0.45 * clamp((t - since - 40) / 40, 0, 1)); // after a minute of it their feet get tired
    if (k === 4 || k === 12) stamp(t, v);
    else if (hot > 2 && (k === 7 || k === 14)) stamp(t + swing, v * 0.5);
    if (hot > 1 && FORM[bar % 16].length !== 1) {
      const long = k % 4 === 2,
        reed = (d, t, v) => grit(d, t, { type: 'highpass', f: 6500, q: 0.7, a: 0.5, d: long ? 48 : 18, l: v });
      replay('reed' + long, 0.07, reed, bus.choir, t + swing, (long ? 0.38 : k % 4 ? 0.2 : 0.14) * v);
    }
    if (hot > 2 && !k && A.onHop) A.onHop(t);
  }
  // A great many wet feet, half of them a little late.
  function stamp(t, v) {
    for (const p of [-0.4, 0.4])
      replay(
        'feet' + p,
        0.13,
        (d, t, v) => {
          grit(d, t, { f: 900, f1: 480, q: 0.8, a: 1, d: 80, l: 0.95 * v });
          hit(d, t, { f: [[0, 430], [30, 210]], a: 1, d: 95, l: 0.5 * v });
        },
        out(bus.choir, p, t),
        t + (p > 0 ? 0.012 : 0),
        v
      );
    if (A.onStamp) A.onStamp(t, v);
  }
  // Nobody says anything until then.
  function hold(secs, down = 0.03) {
    if (!running()) return;
    const t = A.ctx.currentTime;
    rest = { from: t, to: Math.max(rest.to, t + secs), r: Math.floor(Math.random() * 12), over: false };
    duck(0, rest.to - t - 0.06, down * 3, 0.03);
  }
  // Or until something happens.
  function resume(secs = 0) {
    const t = clock();
    if (!running() || rest.to < t + secs) return;
    rest.to = t + secs;
    low = { to: 1, till: 0 };
    for (const { gain: g } of singing()) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(1, Math.max(t, rest.to - 0.06), 0.01);
    }
  }
  // The first of a kind gets a bar to itself, once everybody has turned round. x is loud, o is soft, and the notes come in order.
  const SOLO = {
    common: ['x...o...x.x.x...', [5, 5, 7, 6, 5]],
    peeper: ['x.x.x.x.x.....xo', [2, 4, 5, 7, 9, 4, 5]],
    redeye: ['x.xx..x.x.xx....', [0]],
    bullfrog: ['x.......x.......', [0, -3]],
    dart: ['x...x..x..x.x...', [3, 5, 7, 5, 4]],
    surinam: ['x.....x.....x...', [0, 2, 0]],
    wood: ['....x.......x...', [4, 5]],
    cane: ['x...............', [0]],
    spadefoot: ['x.......x.......', [2, 1]],
    glass: ['x..x..x..x..x...', [7, 9, 11, 10, 12]],
    flying: ['x.......x...x...', [9, 8, 7]],
    purple: ['..x.x.x.........', [1, 1, 0]],
    goliath: ['x...............', [5]],
    clawed: ['x.x.x.x.x.x.x...', [2, 2, 4, 2, 4, 5, 2]]
  };
  function solo(id) {
    if (!running() || !SOLO[id]) return null;
    const b = next(0.35, 4),
      [pat, notes] = SOLO[id];
    duck(A.state.heat ? 0.45 : 0.1, b.at - A.ctx.currentTime + BEAT * 15, 0.18, 0.75);
    let j = 0;
    [...pat].forEach((ch, k) => {
      if (ch === '.') return;
      const t = b.at + (k + (k % 2 ? 0.16 : 0)) * BEAT;
      VOICES[id](bus.sfx, t, degree(notes[j++ % notes.length]) - (id === 'bullfrog' ? 12 : 0), even(id) * (ch === 'x' ? 1.15 : 0.7));
      if (A.onCroak) A.onCroak(id, t);
    });
    return { at: b.at, till: b.at + BEAT * 16 };
  }

  /* ---------- the clock ---------- */
  // Everything that keeps time keeps this time. When there is no sound there is still a beat, so the pond looks the same with it off.
  const running = () => A.on && A.ctx.state === 'running';
  const clock = () => (running() ? A.ctx.currentTime : (root.performance ? root.performance.now() : Date.now()) / 1000);
  const lag = () => (running() ? Math.min(0.25, A.ctx.outputLatency || 0) : 0); // some headphones are a quarter of a second behind
  // The next sixteenth (or every so many) that is seen at least so many seconds from now. at: when to play it. wait: when to show it. k: which one.
  function next(least = 0, every = 1) {
    const now = clock(),
      live = running() && nextAt > 0,
      from = live ? nextAt : 0,
      s0 = live ? step : 0;
    let k = s0 + Math.ceil((Math.max(now + 0.01, now + least - lag()) - from) / BEAT - 1e-6);
    while (((k % every) + every) % every) k++;
    const at = from + (k - s0 + (k & 1 ? 0.16 : 0)) * BEAT;
    return { at, k: ((k % 16) + 16) % 16, wait: Math.max(0, at + lag() - now) };
  }
  // How far it has got, in sixteenths, for anybody who would like to put a foot down at the right moment.
  const pulse = () => (running() && nextAt ? step - (nextAt - A.ctx.currentTime) / BEAT : clock() / BEAT);
  // How long until something planned for then will be heard.
  const until = at => Math.max(0, at + lag() - clock());
  function schedule() {
    if (!running()) return;
    const now = A.ctx.currentTime;
    if (nextAt < now - 0.3) {
      // it has been asleep, so it starts again at the top of a bar
      nextAt = now + 0.06;
      step = Math.ceil(step / 16) * 16;
    }
    while (nextAt < now + 0.28) {
      if (!rest.over && nextAt >= rest.to) {
        // whoever is first after a silence decides where the bar begins, and for a few bars anybody may join in
        rest.over = true;
        step = Math.ceil(step / 256) * 256 + (Object.keys(A.state.counts).filter(k => A.state.counts[k] > 0).length > 2 ? 32 : 0);
      }
      if (!(step % 16)) A.BEAT = BEAT = 60 / P.beat / 4;
      playStep(step, nextAt);
      step++;
      nextAt += BEAT;
    }
  }

  /* ---------- air: water, wind, rain, insects, and whatever lives there ---------- */
  // Every noise is played twice, once for each ear, from different places in the same long hiss.
  function startAir() {
    const c = A.ctx,
      loop = (type, f, q, side) => {
        const s = c.createBufferSource(),
          b = c.createBiquadFilter(),
          g = c.createGain();
        s.buffer = noiseBuf;
        s.loop = true;
        s.playbackRate.value = side > 0 ? 1 : 0.93;
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        g.gain.value = 0;
        s.connect(b);
        b.connect(g);
        g.connect(out(bus.weather, side * 0.8, 0));
        s.start(0, side > 0 ? 0.9 : 0.1);
        return { f: b.frequency, g: g.gain };
      },
      pair = (type, f, q) => [loop(type, f, q, -1), loop(type, f, q, 1)];
    air = {
      water: pair('lowpass', P.water[0], 0.4),
      wind: pair('bandpass', P.wind[0], 1.1),
      rain: pair('bandpass', 2600, 0.35),
      low: pair('lowpass', 700, 0.5),
      place: null,
      gust: 0,
      cricket: 0,
      lone: true,
      lap: 0,
      wet: 0,
      fall: -1,
      still: 0,
      said: 0,
      turns: []
    };
    callers();
  }
  const settle = (list, what, v, t, tau) => list.forEach((q, i) => q[what].setTargetAtTime(typeof v === 'function' ? v(i) : v, t, tau));
  // Somebody who lives there says something now and then. gap: seconds between, the least and the most. when: only by night, or only by day.
  const CALLERS = {
    garden: [
      {
        when: 'day',
        gap: [28, 60],
        say(d, t) {
          // a wood pigeon. He has only ever had the one thing to say
          for (const [a, l, f] of [[0, 0.2, 455], [0.26, 0.46, 492], [0.8, 0.34, 470], [1.22, 0.17, 462], [1.46, 0.26, 440]])
            tone(d, t + a, 'sine', [[0, f * 0.97], [l * 0.4, f], [l, f * 0.98]], [[0.05, 0.03], [l - 0.05, 0.027], [l + 0.03, 0]]);
        }
      },
      {
        when: 'night',
        gap: [40, 90],
        say(d, t) {
          tone(d, t, 'sine', [[0, 740], [0.12, 800], [0.55, 720]], [[0.05, 0.035], [0.4, 0.03], [0.6, 0]]);
          for (let i = 0; i < 14; i++) tone(d, t + 1.9 + i * 0.07, 'sine', [[0, 760]], [[0.02, 0.03 * (1 - i * 0.03)], [0.06, 0.006]]);
        }
      }
    ],
    drain: [
      {
        gap: [1.4, 4],
        small: 1,
        say(d, t, p) {
          const x = rnd(1000, 1900);
          hit(d, t, { f: [[0, x], [26, x * 1.9]], a: 1, d: 80, l: 0.13 });
          if (A.onDrop) A.onDrop('drip', p, t);
        }
      },
      {
        gap: [18, 40],
        say(d, t) {
          // a car, overhead, on its way to somewhere with no toads
          grit(d, t, { type: 'lowpass', f: 150, q: 0.7, a: 1400, d: 1900, l: 0.22 });
          hit(d, t + 1.35, { f: [[0, 78], [50, 52]], a: 2, d: 170, l: 0.08 });
          hit(d, t + 1.47, { f: [[0, 74], [50, 50]], a: 2, d: 170, l: 0.065 });
        }
      }
    ],
    golf: [
      {
        gap: [22, 45],
        say(d, t) {
          for (let i = 0; i < 14; i++) grit(d, t + i * 0.15, { f: 6200, q: 1.2, a: 1, d: 28, l: 0.11 });
          for (let i = 0; i < 15; i++) grit(d, t + 2.2 + i * 0.055, { f: 5200, q: 1.2, a: 1, d: 20, l: 0.055 });
        }
      },
      {
        gap: [45, 110],
        say(d, t, p) {
          hit(d, t, { type: 'triangle', f: [[0, 2100], [6, 1500]], a: 0.5, d: 45, l: 0.07 });
          grit(d, t, { f: 4000, a: 0.4, d: 8, l: 0.1 });
          // nothing, for as long as it takes
          hit(d, t + 1.9, { f: [[0, 240], [80, 640]], a: 8, d: 110, l: 0.11 });
          if (A.onDrop) A.onDrop('ball', p, t + 1.9);
        }
      }
    ],
    forest: [
      {
        gap: [0.4, 1.4],
        small: 1,
        say(d, t) {
          for (let i = 0; i < 5; i++) leaf(t + rnd(0, 0.5), 1);
        }
      },
      {
        gap: [12, 26],
        say(d, t) {
          // somebody with six legs and one idea
          const c = A.ctx,
            s = c.createOscillator(),
            l = c.createOscillator(),
            m = c.createGain(),
            f = c.createBiquadFilter(),
            g = c.createGain();
          s.type = 'sawtooth';
          s.frequency.value = 3900;
          l.type = 'square';
          l.frequency.value = 43;
          f.type = 'bandpass';
          f.frequency.value = 4200;
          f.Q.value = 3;
          l.connect(m.gain);
          s.connect(m);
          m.connect(f);
          f.connect(g);
          g.connect(d);
          shape(g.gain, t, t + 2.4, t + 3.6, t + 5.4, 0.012);
          run(s, t, t + 5.5);
          run(l, t, t + 5.5);
        }
      }
    ],
    desert: [
      {
        gap: [30, 70],
        say(d, t) {
          // somebody, whistling to somebody else
          const loud = [[0.03, 0.05], [0.7, 0.032], [1.7, 0]];
          tone(d, t, 'triangle', [[0, 440], [0.12, 587], [0.7, 587.3], [1.5, 440]], loud, { type: 'lowpass', q: 1, f: 1100 });
        }
      }
    ],
    moat: [
      {
        gap: [35, 80],
        say(d, t) {
          // from a window, high up
          [7, 6, 5, 7, 9].forEach((g, i) => hit(d, t + i * 0.34, { type: 'triangle', f: hz(degree(g) + 24), a: 2, d: 900, l: 0.06 }));
        }
      },
      {
        gap: [90, 200],
        say(d, t) {
          // the chapel
          for (const [k, l, m] of [[1, 0.03, 2600], [2, 0.021, 2000], [2.4, 0.018, 1500], [3, 0.011, 1100], [4.5, 0.007, 700]])
            hit(d, t, { f: 293.66 * k, a: 3, d: m, l });
        }
      }
    ],
    frozen: [
      {
        gap: [12, 30],
        say(d, t) {
          // the ice, singing. It really does that
          hit(d, t, { f: [[0, 2400], [45, 900], [420, 165]], a: 2, h: 20, d: 620, l: 0.07 });
        }
      },
      {
        gap: [30, 70],
        say(d, t) {
          tone(d, t, 'triangle', [[0, 96], [1.1, 84], [2.4, 90]], [[0.7, 0.06], [1.6, 0.042], [2.5, 0]], { type: 'lowpass', q: 2, f: 300 });
        }
      }
    ],
    tarn: [
      {
        gap: [10, 26],
        say(d, t) {
          // a cow, a long way down, who does not know that you can hear her
          for (let i = 0; i < 3; i++) {
            for (const [f, l] of [[540, 0.055], [800, 0.047]])
              hit(d, t, { type: 'square', f: f * (1 + (i % 2) * 0.012), a: 1, d: 260, l: l * (1 - i * 0.18), lp: 1500 });
            t += rnd(0.42, 0.75);
          }
        }
      }
    ]
  };
  // One drop, on one leaf.
  function leaf(t, v) {
    const x = rnd(480, 1500);
    hit(out(bus.weather, rnd(-1, 1), t), t, { f: [[0, x], [18, x * 1.35]], a: 1, d: 30, l: rnd(0.02, 0.06) * v });
  }
  const callers = () => {
    const t = A.ctx.currentTime;
    air.turns = (CALLERS[A.state.pond] || []).map(q => ({ q, at: t + (q.small ? rnd(...q.gap) : rnd(q.gap[0] * 0.3, q.gap[1] * 0.6)) }));
  };
  // Somewhere else. It takes about a second and a half to get there.
  function place(id) {
    const Q = PLACES[id];
    if (!Q || Q === P) return;
    P = Q;
    if (!running()) A.BEAT = BEAT = 60 / P.beat / 4; // otherwise it waits for the next bar
    if (!A.ctx) return;
    const t = A.ctx.currentTime,
      set = (p, v) => p.setTargetAtTime(v, t, 0.5);
    set(bus.delay.delayTime, P.echo[0]);
    set(bus.fb.gain, P.echo[1]);
    set(bus.wet.gain, P.echo[2]);
    set(bus.lp.frequency, P.echo[3]);
    set(bus.back.gain, P.mine);
    if (air) callers();
  }
  function tickAir() {
    const s = A.state;
    if (P !== PLACES[s.pond]) place(s.pond);
    if (!air || !running()) return;
    const t = A.ctx.currentTime,
      night = s.night > 0.4;
    if (bus.room !== indoors() && t > 1) room(); // the walls can wait until the first fly is down
    if (air.still !== s.still) {
      // where there is no air there is no echo either, so a silence there is a real one
      air.still = s.still;
      bus.weather.gain.setTargetAtTime(1 - s.still, t, 0.12);
      bus.back.gain.setTargetAtTime(P.mine * (1 - s.still), t, 0.12);
      bus.near.gain.setTargetAtTime(0.5 * (1 - s.still), t, 0.12);
    }
    // the wind changes its mind every few seconds, and the water comes and goes with it
    if (t > air.gust || air.place !== P) {
      const fresh = air.place !== P;
      air.gust = t + 2.6;
      air.place = P;
      settle(air.water, 'f', P.water[0], t, 0.4);
      settle(air.water, 'g', () => P.water[1] * rnd(0.5, 0.95), t, fresh ? 0.5 : 1.6);
      settle(air.wind, 'f', () => P.wind[0] * rnd(0.62, 1.7), t, fresh ? 0.3 : 1.1);
      settle(air.wind, 'g', () => P.wind[1] * rnd(0.35, 1.1), t, fresh ? 0.5 : 1.2);
    }
    // Rain arrives all at once. Then you get used to it.
    air.wet = s.rain > 0.3 ? air.wet || t : 0;
    const old = air.wet && t - air.wet > 6,
      fall = Math.round((old ? 0.41 : 1) * s.rain * 50) / 50;
    if (fall !== air.fall) {
      air.fall = fall;
      settle(air.rain, 'g', 0.17 * fall, t, old ? 3 : 0.8);
      settle(air.low, 'g', 0.2 * fall, t, old ? 3 : 0.8);
    }
    if (s.rain > 0.3 && Math.random() < 0.5 && P !== PLACES.forest) leaf(t + rnd(0, 0.2), s.rain);
    // When it gets dark the first cricket is on its own for a moment, to see if it is allowed.
    if (!night) {
      air.lone = true;
      air.cricket = t + rnd(0.6, 1.6);
    } else if (P.insects && s.rain < 0.3 && t > air.cricket) {
      const f = 4300 + rnd(0, 300),
        d = out(bus.weather, rnd(-0.8, 0.8), t);
      air.cricket = t + (air.lone ? 3 : rnd(0.9, 2.5) / P.insects);
      air.lone = false;
      for (let i = 0; i < 4; i++) tone(d, t + 0.05 + i * 0.055, 'sine', [[0, f]], [[0.008, 0.035], [0.026, 0.03], [0.036, 0]]);
    }
    if (P.laps[0] && t > air.lap) {
      const f = P.laps[1] * rnd(0.8, 1.5);
      air.lap = t + P.laps[0] * rnd(0.3, 1.7);
      hit(out(bus.weather, rnd(-0.9, 0.9), t), t + 0.02, { f: [[0, f], [40, f * 1.7]], a: 8, d: 70, l: P.laps[2] * rnd(0.4, 1) });
    }
    if (s.hush > 0.2 || s.still || s.egg || s.bare || empty || t < rest.to + 2) return;
    for (const c of air.turns) {
      if (t < c.at) continue;
      c.at = t + rnd(...c.q.gap);
      if (c.q.small ? s.rain > 0.3 && P === PLACES.drain : t - air.said < 6 || (c.q.when && (c.q.when === 'night') !== night)) continue;
      if (!c.q.small) air.said = t;
      const p = rnd(-0.8, 0.8);
      c.q.say(out(bus.far, p, t), t + 0.02, p);
    }
  }

  /* ---------- one-shot sounds ---------- */
  // They are all in sounds.js, and any other file may add its own.
  const SFX = {};
  // Each kind of sound has a ceiling: [the least seconds between two, how many a breath may have at full voice, what each one more is worth].
  // Two that are too close together are one. Your own catch is never one of those: it is only moved along a little.
  const CEILING = {
      lick: [0.045, 2, 0.94],
      flick: [0.05, 1, 0.8],
      bead: [0.024, 5, 0.955],
      slurp: [0.12, 2, 0.8],
      glp: [0.16, 2, 0.84],
      tiny: [0, 4, 0.9],
      plop: [0.045, 3, 0.82],
      count: [0.03, 5, 0.93],
      voice: [0.03, 4, 0.9],
      hello: [0.35, 1, 0.8],
      ribbit: [0.05, 2, 0.8],
      stretch: [0.09, 2, 0.85],
      no: [0.16, 1, 0.7],
      other: [0.012, 8, 0.88]
    },
    MINE = { lick: 1, bead: 1 },
    FULL = 110; // more than this many things sounding at once, and the small ones wait for next time
  const SMALL = { tiny: 1, count: 1, hello: 1 };
  const lately = {};
  // Sounds that may still be played if the browser was not quite awake when they were asked for, and how late, in seconds.
  const LATE = { flick: 0.03, tiny: 0, bead: 0.2, lick: 0.4, glp: 0.4, miss: 0.2 };
  let waiting = [],
    heard = false;
  function sfx(name, o = {}) {
    if (!A.on || A.muted || !SFX[name]) return;
    if (running()) {
      if (waiting.length) wake();
      return play(name, o, A.ctx.currentTime + 0.004);
    }
    waiting.push([name, o, clock()]);
    if (waiting.length > 12) waiting.shift();
  }
  // The first tap of the game is what switches the sound on, and that takes a moment. The first fly is not to be lost in it.
  function wake() {
    if (!running()) return;
    const now = root.performance.now() / 1000,
      list = waiting.filter(([name, , at]) => now - at < (heard || name === 'flick' ? (LATE[name] === undefined ? 0.25 : LATE[name]) : 1.5));
    waiting = [];
    list.forEach(([name, o, at]) => play(name, o, A.ctx.currentTime + 0.004 + at - list[0][2]));
    heard = true;
  }
  function play(name, o, t) {
    const [gap, many, less] = CEILING[name] || CEILING.other,
      kind = typeof o.n === 'string' ? name + o.n : name, // some files keep all of theirs under one name
      row = (lately[kind] = (lately[kind] || []).filter(q => t - q < 0.8 && q < t + 1)),
      last = row.length ? row[row.length - 1] : -1;
    if (o.at > t) t = o.at;
    if (t - last < gap - 0.001) {
      if (!MINE[name] || last - t > 0.09) return;
      t = last + gap;
    }
    if (SMALL[name] && busy() > FULL) return;
    row.push(t);
    heard = true;
    let d = A.state.egg ? bus.inside : bus.sfx;
    if (row.length > many) {
      const g = A.ctx.createGain();
      g.gain.value = Math.pow(less, row.length - many);
      g.connect(d);
      d = g;
    }
    // A sound is never worth stopping the pond for. If one breaks it says so, but nobody has to wait for it.
    try {
      SFX[name](out(d, o.pan, t), t, o);
    } catch (e) {
      setTimeout(() => {
        throw e;
      });
    }
  }

  /* ---------- on and off ---------- */
  // It is put together beforehand, without a sound, so that the first tap only has to switch it on.
  function ready() {
    const C = root.AudioContext || root.webkitAudioContext;
    if (A.ctx || !C) return !!A.ctx;
    try {
      build(new C({ latencyHint: 'interactive' }));
      startAir();
      // the pond comes up slowly, as if you had only just started listening
      for (const g of [bus.choir.gain, bus.weather.gain]) {
        g.setValueAtTime(0.0001, A.ctx.currentTime);
        g.setTargetAtTime(1, A.ctx.currentTime + 0.05, 0.5);
      }
    } catch (e) {
      A.ctx = null;
    }
    return !!A.ctx;
  }
  // Browsers only allow sound after a tap or key press, so this is called from the first one, and from every one after it.
  function start() {
    if (!ready()) return;
    if (!A.on) {
      A.on = true;
      nextAt = A.ctx.currentTime + 0.5;
      if (A.state.egg) lid(700, 4, 0.01);
      A.ctx.onstatechange = wake;
      timer = setInterval(tick, 90);
    }
    if (A.ctx.state !== 'running' && !A.muted) A.ctx.resume().catch(() => {});
  }
  function tick() {
    if (A.listen) A.listen();
    if (waiting.length) wake();
    schedule();
    tickAir();
    print();
  }
  // Asleep when the page is hidden, and when it is muted: there is no point playing to nobody.
  function pause(yes) {
    if (!A.on) return;
    (yes || A.muted ? A.ctx.suspend() : A.ctx.resume()).catch(() => {});
  }

  // Other files make their own sounds with these: Object.assign(TE.audio.SFX, { drip(d, t, o) { ... } }), then TE.audio.sfx('drip', { pan }).
  // hz() here only knows the notes of the pond you are in, so nothing made with it can be out of tune. degree(d) counts up them.
  // Anything that is heard often and always sounds the same should go through replay().
  A.kit = { tone, hiss, hit, grit, rattle, replay, hz: tuned, degree, triad, out, duck, next, VOICES };
  Object.assign(A, { start, pause, sfx, applyVolume, place, lid, duck, dip, hold, resume, solo }); // things to do to it
  Object.assign(A, { next, until, beat: pulse, clock, lag, busy, running, tuned, even }); // things to ask it
  Object.assign(A, { VOICES, PARTS, FORM, SOLO, PLACES, CALLERS, CEILING, SFX, BEAT });
  // for sounds.js, and for the test bench
  Object.assign(A, { _build: c => (build(c), room()), _step: playStep, _tick: tick, _air: startAir, _bus: () => bus });
  Object.assign(A, { _hz: hz, _noise: () => noiseBuf, _kept: kept, _rest: () => rest });
  TE.audio = A;
  if (root.document) {
    setTimeout(ready, 700);
    // as early as it can be, and on the way up as well, because that is the only time a phone will listen
    const first = () => TE.game && start();
    for (const k of ['pointerdown', 'keydown', 'pointerup', 'touchend', 'click']) root.addEventListener(k, first, { capture: true, passive: true });
  }
})(typeof window !== 'undefined' ? window : globalThis);
