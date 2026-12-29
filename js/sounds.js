/* Toadal Eclipse: the single sounds.
   Each is a function (where to, when, options) and audio.js plays it: TE.audio.sfx('lick', { pan: 0.2 }).
   Every note is asked for by its place in the scale, never by its pitch, so whatever happens, by day or by night and in any pond, it is in tune. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    A = TE.audio,
    { tone, hiss, hit, grit, rattle, replay, degree, triad, out, VOICES } = A.kit,
    hz = A._hz,
    SFX = A.SFX,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)];
  // Where most of it happens: the d-th note, counted from the D above middle C at 5.
  const at = d => hz(degree(d) + 24);
  const note = (id, d) => degree(d) - (id === 'bullfrog' && d > 4 ? 12 : 0); // he does not go up there
  // The nearest note there is to so many hertz, for small things that are not worth writing a tune for.
  const near = f => A.tuned(Math.round(12 * Math.log2(f / hz(0))));
  // One filter that closes, opening and shutting as it goes: how sharp, and [seconds, hertz], ...
  const dull = (q, ...path) => ({ type: 'lowpass', q, path });
  const home = () => {
    const c = triad().map(d => d + 5);
    return [...c, c[0] + 5];
  };
  // Everybody comes home: the chord that ends things.
  const tail = (d, t, l = 0.16) => home().forEach((g, i) => hit(d, t + i * 0.014, { type: 'triangle', f: at(g), a: 4, d: 900, l }));

  /* ---------- your own catch ---------- */
  // This is heard ten thousand times. It is three sounds on one tongue: it leaves, it lands, and a moment later it goes down.
  let left = -9, // when the last one left
    lands = -9, // and when it gets there
    landed = -9,
    swallowed = -9,
    hauled = [-9, 0], // when the long tongue last came home, and with how many
    deep = 0,
    said = 5;

  // The note. It counts tongues in eights: seven of them wander, and the eighth comes home. There are ten ways of wandering, and six homes, each
  // a little higher than the last. Then it goes back to the first, and there are two of you singing. After that, three. It ends with the streak.
  const WAYS = [
    [0, 1, 2, 1, 3, 2, 1, 0],
    [0, 2, 1, 3, 2, 4, 2, 0],
    [2, 1, 0, 1, 2, 3, 1, 0],
    [4, 3, 2, 3, 1, 2, 1, 0],
    [0, 1, 3, 2, 4, 3, 1, 0],
    [3, 2, 3, 1, 2, 0, 1, 0],
    [2, 3, 4, 3, 2, 1, 2, 0],
    [1, 2, 0, 1, 3, 1, 2, 0],
    [0, -1, 0, 2, 1, 3, 2, 0],
    [4, 2, 3, 1, 2, 1, -1, 0]
  ];
  let turn = 0,
    way = 0,
    was = 0;
  function tune(streak) {
    if (streak < was || streak < 2) turn = 0;
    was = streak;
    const i = turn % 8,
      p = Math.floor(turn / 8) % 6,
      [, third, fifth] = home(),
      to = [5, 5, third, third, fifth, 10][p];
    if (!i) way = (way + 1 + Math.floor(Math.random() * (WAYS.length - 1))) % WAYS.length;
    return { d: p > 3 ? to - WAYS[way][i] : to + WAYS[way][i], home: i === 7, many: Math.min(3, 1 + Math.floor(turn++ / 48)) };
  }
  // Where it lands: a click, a note that stays where it is put, a bit of an edge, and two wet drops. There are three of each, so that no
  // two sound alike.
  function smack(d, t, g, v) {
    const n = degree(g),
      f = hz(n + 24);
    replay(
      'smack' + n + pick('abc'),
      0.25,
      (d, t, v) => {
        const b = rnd(1500, 2100);
        grit(d, t, { f: rnd(3500, 4300), f1: 2500, q: 0.8, a: 0.4, d: 17, l: 0.52 * v });
        hit(d, t, { f: [[0, f * 2.1], [13, f], [150, f * 0.95]], a: 1.2, h: 9, d: 175, l: 0.46 * v });
        hit(d, t, { type: 'triangle', f: [[0, f * 3.6], [9, f * 2]], a: 0.8, d: 60, l: 0.095 * v });
        hit(d, t + 0.008, { f: [[0, b], [22, b * 1.8]], a: 1, d: 30, l: 0.13 * v });
        hit(d, t + rnd(0.024, 0.038), { f: [[0, b * 1.5], [18, b * 2.5]], a: 1, d: 24, l: 0.08 * v });
      },
      d,
      t,
      v,
      rnd(-0.07, 0.07)
    );
  }
  // A smaller one, for every fly after the first.
  function dab(d, t, g, v) {
    const n = degree(g),
      f = hz(n + 24);
    replay(
      'dab' + n + pick('ab'),
      0.12,
      (d, t, v) => {
        grit(d, t, { f: rnd(3900, 4500), f1: 3000, q: 0.8, a: 0.4, d: 11, l: 0.3 * v });
        hit(d, t, { f: [[0, f * 1.9], [10, f]], a: 1, d: 95, l: 0.35 * v });
      },
      d,
      t,
      v,
      rnd(-0.07, 0.07)
    );
  }
  Object.assign(SFX, {
    // out: how long it will be on its way, in seconds.
    flick(d, t, o) {
      const ms = Math.round((o.out || 0.08) * 100) * 10,
        v = (o.v || 1) * (t - left < 0.25 ? 0.4 : 1);
      left = t;
      lands = t + (o.out || 0.08);
      replay(
        'flick' + ms,
        ms * 0.00125 + 0.03,
        (d, t, v) => {
          hit(d, t, { f: [[0, 430], [16, 820]], a: 1, d: 34, l: 0.16 * v });
          grit(d, t + 0.002, { f: 650, f1: 2900, q: 1.5, a: ms * 0.75, d: ms * 0.5 + 18, l: 0.36 * v });
        },
        d,
        t,
        v
      );
    },
    // streak: how long it is. more: how many more it bounced on to. beat(i): when that was, if not at once. crit: a lucky one. still: it was sitting down. deg: this note, and no other.
    lick(d, t, o) {
      const w = o.deg === undefined ? tune(o.streak || 0) : { d: o.deg, many: 1 },
        f = at(w.d),
        v = rnd(0.94, 1.06),
        calm = clamp((t - landed) / 0.4, 0, 1); // in a hurry there is only room for the one voice
      landed = t;
      said = w.d;
      smack(d, t, w.d, v);
      if (w.many > 1) hit(d, t + 0.012, { f: at(w.d + 2), a: 3, d: 190, l: 0.13 * v * calm });
      if (w.many > 2) hit(d, t + 0.02, { f: at(w.d + 4), a: 3, d: 210, l: 0.105 * v * calm });
      if (w.home) {
        hit(d, t, { type: 'triangle', f: f / 2, a: 2, h: 15, d: 380, l: 0.24 * v });
        hit(d, t + 0.004, { f: f * 2, a: 2, d: 300, l: 0.06 * v });
      }
      for (let i = 1; i <= Math.min(6, o.more || 0); i++) dab(d, t + (o.beat ? o.beat(i) : i * 0.032), Math.min(13, w.d + i), v * Math.pow(0.84, i));
      if (o.still) hit(d, t, { f: [[0, f], [26, f / 4]], a: 1.5, h: 20, d: 240, l: 0.4 });
      if (o.crit) for (const [k, l, ms] of [[2, 0.12, 520], [3.01, 0.085, 420], [5.43, 0.04, 260]]) hit(d, t + 0.03, { f: f * k, a: 1.5, d: ms, l });
    },
    // Down it goes: the same note, folded into a throat.
    glp(d, t, o) {
      deep = o.big && t - swallowed < 0.6 ? deep + 1 : 0; // something large takes three goes, and each is further down
      let x = hz(degree(said) + 12);
      while (x > 560) x /= 2;
      while (x < 280) x *= 2;
      if (o.big) x *= 0.75 * Math.pow(0.84, deep);
      const s = o.big ? 1.3 : 1,
        v = (t - swallowed < 0.35 ? 0.6 : 1) * (o.big ? 1.25 : 1);
      swallowed = t;
      replay(
        'glp' + Math.round(x) + s,
        0.14 * s,
        (d, t, v) => {
          const loud = [[0.005, 0.17 * v], [0.03 * s, 0.05 * v], [0.058 * s, 0.15 * v], [0.115 * s, 0]],
            throat = dull(4, [0, 900], [0.034 * s, 560], [0.1 * s, 1700]);
          tone(d, t, 'sawtooth', [[0, x * 1.2], [0.034 * s, x * 0.7], [0.1 * s, x * 1.5]], loud, throat);
          hit(d, t + 0.092 * s, { f: [[0, x * 2], [24, x * 3.4]], a: 1, d: 30, l: 0.09 * v });
        },
        d,
        t,
        v,
        rnd(-0.2, 0.2)
      );
      // the more there were, the more of a chord it is
      const n = t - hauled[0] < 0.4 ? hauled[1] : 0,
        rich = n > 11 ? 4 : n > 7 ? 3 : n > 4 ? 2 : n > 2 ? 1 : 0;
      home()
        .slice(0, rich)
        .forEach((g, i) => hit(d, t + 0.1 + i * 0.016, { type: 'triangle', f: at(g) / 2, a: 3, d: 210 + n * 13, l: 0.12 }));
    },
    // There was nothing there. (If no tongue has just left, this is the tongue leaving.)
    miss(d, t) {
      if (t - left > 0.03) return SFX.flick(d, t, { out: 0.11 });
      const z = lands;
      hit(d, z, { type: 'triangle', f: [[0, 360], [55, 250]], a: 2, d: 90, l: 0.34 });
      grit(d, z, { f: 1500, f1: 700, q: 1.1, a: 1, d: 45, l: 0.5 });
    },
    // It did not come off. There was more of it than that. k: how much of it you have had, 0 to 1.
    knock(d, t, o) {
      smack(d, t, 3 + Math.round(10 * (o.k || 0)), 0.75);
      hit(d, t, { type: 'triangle', f: [[0, 620], [30, 330]], a: 1.5, d: 60, l: 0.24 });
    }
  });

  /* ---------- one long lick ---------- */
  // Every fly that sticks is one higher than the last, and they go up in fives, like marks on a wall: the fifth has a weight on it, and the next five
  // start again one step up. So you can hear how many there are without looking. i: which one it is, from 0.
  const FROM = [5, 6, 5, 7, 5, 6, 7, 6];
  let licks = 0,
    first = 5;
  Object.assign(SFX, {
    bead(d, t, o) {
      const i = o.i || 0,
        k = i % 5,
        v = rnd(0.92, 1.06);
      if (!i) first = FROM[licks++ % FROM.length];
      const n = Math.min(13, first + Math.floor(i / 5) + k),
        f = at(n);
      said = n;
      landed = t;
      if (!i) return smack(d, t, n, 0.9 * v);
      dab(d, t, n, 1.45 * v);
      if (k === 4) {
        hit(d, t, { type: 'triangle', f: f / 2, a: 2, h: 10, d: 240, l: 0.27 * v });
        hit(d, t + 0.004, { f: f * 2, a: 2, d: 140, l: 0.07 * v });
      }
    },
    // The lot of them, coming home in a hurry.
    slurp(d, t, o) {
      const n = o.n || 1,
        v = Math.min(1, 0.5 + n * 0.06),
        x = at(5);
      hauled = [t, n];
      grit(d, t, { f: 600, f1: 3400, q: 2, a: 130, d: 60, l: 0.36 * v });
      tone(d, t, 'sine', [[0, x * 0.42], [0.16, x]], [[0.05, 0.05 * v], [0.14, 0.12 * v], [0.17, 0]]);
      for (let i = 0; i < Math.min(5, n - 1); i++) {
        const b = rnd(900, 1500);
        hit(d, t + 0.03 + 0.13 * Math.sqrt(i / 5), { f: [[0, b], [14, b * 1.7]], a: 1, d: 24, l: 0.075 * v });
      }
    }
  });

  /* ---------- everybody else's catch ---------- */
  // They land on the beat, and each has a mouth of its own size: hertz, how long, how loud. at: when. k: which sixteenth. A third on the
  // same one is only seen.
  const MOUTH = {
    you: [700, 80, 0.24],
    common: [620, 74, 0.22],
    peeper: [1500, 42, 0.15],
    redeye: [1150, 48, 0.18],
    bullfrog: [330, 128, 0.24],
    dart: [1900, 35, 0.13],
    wood: [820, 61, 0.2],
    glass: [2300, 96, 0.11],
    goliath: [250, 176, 0.26],
    clawed: [980, 54, 0.18],
    cane: [420, 102, 0.22]
  };
  let onBeat = 0,
    together = 0;
  Object.assign(SFX, {
    tiny(d, t, o) {
      if (t < A._rest().to) return;
      if (o.at === undefined || o.at !== onBeat) together = 0;
      onBeat = o.at;
      if (++together > 2) return;
      const [p, ms, l] = MOUTH[o.id] || MOUTH.common,
        f = near(p);
      replay(
        'tiny' + p + Math.round(f),
        ms / 1000 + 0.02,
        (d, t, v) => {
          hit(d, t, { f: [[0, f * 1.9], [11, f]], a: 1, d: ms, l: l * v });
          grit(d, t, { f: 3000, q: 0.9, a: 0.4, d: 9, l: 0.2 * v });
        },
        d,
        t,
        o.k % 4 ? (o.k % 2 ? 0.6 : 0.8) : 1
      );
    }
  });

  /* ---------- the shop ---------- */
  // An improvement is a chord, one note at a time. Several in a row carry on up from there, and settle when there are no more of them.
  const run = { n: 0, last: -9, free: 0, bell: 0 };
  const chime = (d, t, g, v, ms) => {
    hit(d, t, { type: 'triangle', f: at(g), a: 1.5, d: ms, l: 0.27 * v });
    hit(d, t, { f: at(g) * 3, a: 1, d: 90, l: 0.06 * v });
  };
  const SLOW = { bullfrog: 1, cane: 1, spadefoot: 1, goliath: 1 }; // with these, one or two of them are plenty
  let stretched = -9,
    slapped = -9;
  Object.assign(SFX, {
    upgrade(d, t) {
      run.n = t - run.last < 0.35 ? run.n + 1 : 0;
      run.last = t;
      if (!run.n) {
        grit(d, t, { f: 2600, q: 1, a: 0.4, d: 14, l: 0.3 });
        home().slice(0, 3).forEach((g, i) => chime(d, t + i * 0.055, g, 1, i === 2 ? 420 : 200));
        run.free = t + 0.165;
        return;
      }
      const z = Math.max(t, run.free),
        i = (run.n - 1) % 10;
      run.free = z + 0.055;
      chime(d, z, 10 + (i < 6 ? i : 10 - i), Math.max(0.5, Math.pow(0.96, run.n)), 170);
      clearTimeout(run.bell);
      run.bell = setTimeout(() => A.sfx('settle'), 240);
    },
    settle(d, t) {
      tail(d, t, 0.13);
      hit(d, t, { type: 'triangle', f: at(5) / 2, a: 2, h: 15, d: 600, l: 0.2 });
    },
    plop(d, t, o) {
      const f = 340 / Math.pow(o.size || 1, 0.7),
        v = o.v || 1;
      tone(d, t, 'sine', [[0, f * 0.7], [0.07, f * 2.3], [0.1, f * 2.5]], [[0.01, 0.34 * v], [0.06, 0.24 * v], [0.13, 0]]);
      hiss(d, t, 0.16, 0.1 * v, 1400, 500, 0.7);
      tone(d, t + 0.1, 'sine', [[0, f * 1.8], [0.05, f * 3]], [[0.006, 0.1 * v], [0.07, 0]]);
    },
    // Whoever it is says so, once they have landed. n: how many came.
    hello(d, t, o) {
      if (!VOICES[o.id]) return;
      home()
        .slice(0, o.n > 4 ? 3 : 1)
        .forEach((g, i) => VOICES[o.id](out(d, [0, -0.6, 0.6][i], t), t + 0.4 + i * 0.12, note(o.id, g), 0.85 * A.even(o.id) * (i ? 0.7 : 1)));
    },
    // Twice as much, sung by whoever it was, twice. i: which of them. up: the second time round.
    voice(d, t, o) {
      const c = triad(),
        i = o.i || 0;
      if (i > (SLOW[o.id] ? 1 : 4)) return;
      (VOICES[o.id] || VOICES.you)(d, t, note(o.id, [...c, 5, 5 + c[1], 5 + c[2], 10][i + (o.up ? 2 : 0)]), 0.62 * A.even(o.id));
    },
    double(d, t) {
      const c = home();
      hit(d, t, { f: [[0, 150], [60, 73]], a: 2, h: 20, d: 260, l: 0.34 });
      [c.slice(0, 3), [c[1], c[2], c[3], c[1] + 5]].forEach((chord, r) =>
        chord.forEach((g, i) => hit(d, t + 0.33 + r * 0.42 + i * 0.012, { type: 'triangle', f: at(g), a: 3, d: r ? 620 : 330, l: 0.17 }))
      );
    },
    // Rubber, and it ends on a note. left: how many more until there is something new to lick. The fewer, the higher, so you can hear it coming.
    stretch(d, t, o) {
      const y = hz(degree(10 - clamp(o.left === undefined ? A.toGo() : o.left, 0, 8)) + 12),
        x = y / 2.2,
        quick = t - stretched < 0.18;
      stretched = t;
      if (quick) {
        tone(d, t, 'sawtooth', [[0, x], [0.1, y * 1.1], [0.14, y]], [[0.02, 0.15], [0.11, 0.1], [0.17, 0]], dull(5, [0, 500], [0.12, 2100]));
        return void hit(d, t + 0.11, { type: 'triangle', f: y * 2, a: 2, d: 120, l: 0.08 });
      }
      const loud = [[0.02, 0.2], [0.2, 0.16], [0.27, 0.12], [0.42, 0]],
        rubber = dull(5, [0, 500], [0.2, 2100], [0.42, 900]);
      tone(d, t, 'sawtooth', [[0, x], [0.16, y * 1.16], [0.2, y * 0.95], [0.25, y * 1.07], [0.3, y]], loud, rubber);
      hit(d, t + 0.3, { type: 'triangle', f: y * 2, a: 2, d: 240, l: 0.12 });
    },
    // Something new. If the tongue has only just set off, this waits until it gets there.
    // If you have just hatched, it is only you.
    land(d, t) {
      if (A.state.egg) {
        A.lid();
        hit(d, t, { f: [[0, 170], [60, 80]], a: 2, h: 20, d: 260, l: 0.34 });
        return grit(d, t, { f: 2400, f1: 700, q: 0.6, a: 4, d: 420, l: 0.4 });
      }
      if (t - stretched < 0.05) t += 0.3;
      if (t - slapped > 0.05) {
        hit(d, t, { type: 'triangle', f: [[0, 420], [18, 185], [200, 165]], a: 1, h: 10, d: 260, l: 0.6 });
        grit(d, t, { f: 1900, f1: 700, q: 0.8, a: 0.4, d: 60, l: 0.7 });
      }
      const c = triad().map(g => g + 5);
      [...c, ...c.map(g => g + 5)].forEach((g, i) => {
        hit(d, t + 0.12 + i * 0.07, { type: 'triangle', f: at(g) / 2, a: 4, h: 40, d: 900 + i * 60, l: 0.23 });
        hit(d, t + 0.12 + i * 0.07, { f: at(g) * 2, a: 3, d: 500, l: 0.06 });
      });
      A.duck(0.35, 0.9, 0.04, 0.3);
    },
    // Uh-uh.
    no(d, t) {
      tone(d, t, 'triangle', [[0, 470], [0.07, 395]], [[0.006, 0.2], [0.05, 0.16], [0.075, 0]], { type: 'lowpass', q: 2, f: 1300 });
      tone(d, t + 0.1, 'triangle', [[0, 395], [0.1, 312]], [[0.006, 0.22], [0.07, 0.17], [0.11, 0]], { type: 'lowpass', q: 2, f: 1200 });
    },
    hat(d, t) {
      grit(d, t, { f: 560, q: 0.8, a: 5, d: 95, l: 0.8 });
      hit(d, t, { f: [[0, 300], [50, 210]], a: 4, d: 130, l: 0.4 });
      [1, 2].forEach((g, i) => hit(d, t + 0.13 + i * 0.09, { type: 'triangle', f: at(home()[g]), a: 2, d: 340, l: 0.22 }));
    },
    wart(d, t) {
      hit(d, t, { f: [[0, at(5)], [45, at(home()[2])]], a: 3, d: 200, l: 0.32 });
      hit(d, t + 0.05, { type: 'triangle', f: at(home()[2]), a: 2, d: 160, l: 0.12 });
    }
  });

  /* ---------- the big moments of the tongue ---------- */
  Object.assign(SFX, {
    // Something large turns up.
    arrive(d, t) {
      hiss(d, t, 0.32, 0.12, 300, 2400, 0.9);
      [0, 7, 12].forEach((s, i) => tone(d, t + 0.03 + i * 0.045, 'triangle', [[0, hz(s + 24) * 0.7], [0.12, hz(s + 24)]], [[0.06, 0.1], [0.42, 0]]));
    },
    // A very wet tongue on something that was not expecting it.
    slap(d, t) {
      slapped = t;
      grit(d, t, { f: 3600, f1: 1200, q: 0.7, a: 0.5, d: 45, l: 0.62 });
      hiss(d, t + 0.012, 0.16, 0.3, 1300, 320, 1.1);
      hit(d, t, { type: 'triangle', f: [[0, 420], [18, 185], [200, 165]], a: 1, h: 10, d: 220, l: 0.42 });
      hit(d, t, { f: [[0, 190], [90, 62]], a: 3, h: 20, d: 160, l: 0.45 });
    },
    unstick(d, t) {
      const f = at(5);
      hiss(d, t, 0.09, 0.16, 500, 2200, 2);
      tone(d, t + 0.05, 'sine', [[0, f * 0.3], [0.055, f * 1.42], [0.07, f * 1.33]], [[0.02, 0.2], [0.055, 0.3], [0.1, 0]]);
    },
    // One more, one more, one more.
    count(d, t, o) {
      const f = at(7 + Math.min(10, o.n || 0));
      hit(d, t, { f, a: 2, d: 150, l: 0.13 });
      hit(d, t, { f: f * 2.76, a: 1, d: 50, l: 0.03 });
    },
    // What a long streak turns into. k is how long it was, 0 to 1: a hiccup of a thing, or something the far bank can hear.
    burp(d, t, o) {
      const k = o.k || 0.2,
        dur = 0.2 + k * 0.8,
        f = hz(degree(k > 0.8 ? -1 : k > 0.5 ? 0 : k > 0.25 ? 1 : 3));
      rattle(d, t, f, {
        dur,
        rate: 31 - k * 7,
        from: 1.3,
        to: 0.68,
        level: 0.45 + k * 0.45,
        floor: 0.22,
        pulse: 0.017,
        mouth: [[350 - k * 90, 2.4, 1], [780 - k * 150, 3.4, 0.55], [1500, 5, 0.12]]
      });
      hiss(d, t, dur * 0.9, 0.04 + 0.05 * k, 520, 230, 0.8);
      if (k > 0.9) A.duck(0.08, dur + 0.7, 0.05, 0.5);
    },
    ribbit(d, t, o) {
      const g = o.deg === undefined ? Math.floor(Math.random() * 5) : o.deg;
      (VOICES[o.id] || VOICES.you)(d, t, degree(g), (o.v || 1) * 1.1 * Math.sqrt(A.even(o.id)));
    },
    lap(d, t) {
      hiss(d, t, 0.06, 0.07, 700, 1700, 2.2);
      tone(d, t + 0.03, 'sine', [[0, rnd(520, 680)], [0.05, 1050]], [[0.004, 0.06], [0.06, 0]]);
    },
    tick(d, t) {
      tone(d, t, 'triangle', [[0, 900], [0.02, 600]], [[0.002, 0.2], [0.03, 0]]);
    },
    moo(d, t) {
      rattle(d, t, 98, { dur: 1.1, rate: 120, from: 0.82, to: 0.78, level: 0.9, floor: 0.8, mouth: [[260, 2, 1], [620, 4, 0.5], [1400, 6, 0.12]] });
    },
    thaw(d, t) {
      for (let i = 0; i < 9; i++) {
        const f = at(15 + Math.floor(rnd(0, 6)));
        hit(out(d, rnd(-0.7, 0.7), t), t + i * 0.035, { f: [[0, f * 1.04], [30, f]], a: 1, d: 190, l: 0.12 });
      }
      hiss(d, t, 0.3, 0.16, 5000, 900, 0.8);
    },
    thunder(d, t) {
      hiss(d, t, 1.9, 2.2, 260, 60, 0.5, 'lowpass');
      hiss(d, t + 0.12, 1.2, 1.1, 620, 110, 0.6, 'lowpass');
    }
  });

  /* ---------- the big croak ---------- */
  // It is from The Frogs, by Aristophanes, and it says what it says: when each syllable starts and how long it is, in seconds. a, b: the shape of
  // the mouth, before and after. tip: the consonant. up: a note higher.
  const E = [600, 1850],
    O = [520, 980],
    EX = [600, 1950],
    AX = [820, 1350];
  const WORDS = [
    { say: 'BRE', at: 0, secs: 0.075, a: E, b: E, tip: 1700, hard: 1 },
    { say: 'KE', at: 0.078, secs: 0.065, a: E, b: E, tip: 1900, hard: 0.75 },
    { say: 'KE', at: 0.156, secs: 0.065, a: E, b: E, tip: 1900, hard: 0.75 },
    { say: 'KEX', at: 0.234, secs: 0.12, a: E, b: EX, tip: 2100, hard: 1 },
    { say: 'KO', at: 0.37, secs: 0.065, a: O, b: O, tip: 1300, hard: 0.8, up: 1 },
    { say: 'AX', at: 0.44, secs: 0.145, a: O, b: AX, hard: 1, up: 1 },
    { say: 'KO', at: 0.6, secs: 0.065, a: O, b: O, tip: 1300, hard: 0.8, up: 1 },
    { say: 'AX', at: 0.67, secs: 0.25, a: O, b: AX, hard: 1 }
  ];
  // One syllable out of one mouth: two strings a hair apart, chopped fifty times a second, and a mouth that changes shape while it is open.
  function speak(d, t, f, w, l, lead) {
    const c = A.ctx,
      T = w.secs,
      chop = c.createGain(),
      g = c.createGain(),
      n = Math.max(2, Math.round(T * 52));
    for (const k of [1, 1.007]) {
      const s = c.createOscillator();
      s.type = 'sawtooth';
      s.frequency.setValueAtTime(f * k * 1.12, t);
      s.frequency.exponentialRampToValueAtTime(f * k, t + T * 0.4);
      s.frequency.exponentialRampToValueAtTime(f * k * 0.9, t + T);
      s.connect(chop);
      s.start(t);
      s.stop(t + T + 0.04);
    }
    chop.gain.setValueAtTime(0, t);
    for (let i = 0; i < n; i++) {
      chop.gain.linearRampToValueAtTime(1, t + i / 52 + 0.003);
      chop.gain.linearRampToValueAtTime(0.3, t + i / 52 + 0.016);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(l, t + 0.008);
    g.gain.setValueAtTime(l, t + T * 0.72);
    g.gain.exponentialRampToValueAtTime(l / 500, t + T + 0.03);
    [[6, 1], [7, 0.85]].forEach(([q, z], i) => {
      const b = c.createBiquadFilter(),
        h = c.createGain();
      b.type = 'bandpass';
      b.Q.value = q;
      b.frequency.setValueAtTime(w.a[i], t);
      b.frequency.exponentialRampToValueAtTime(w.b[i], t + T * 0.75);
      h.gain.value = z;
      chop.connect(b);
      b.connect(h);
      h.connect(g);
    });
    g.connect(d);
    if (lead && w.tip) grit(d, t, { f: w.tip, q: 1.2, a: 0.4, d: 16, l: 0.16 * l });
  }
  let stopped = -99;
  // Whoever draws it, and whenever they say so, this is how it is said.
  A.CROAK = {
    // In through the nose, and everybody else is quiet. They stay quiet for a while afterwards, and so does the water, but not more than
    // once a minute.
    breath(d, t) {
      const full = t - stopped > 60;
      grit(d, t, { f: 420, f1: 1500, q: 0.7, a: 190, d: 60, l: 0.16 });
      A.hold(full ? 2.7 : 1.6);
      if (!full) return;
      stopped = t;
      A.dip(0.1, 1.2, 1.3);
    },
    // Out. Everybody you own joins in, up to five deep. v: how much they mean it.
    brekekekex(d, t, o) {
      const kinds = Object.keys(A.state.counts).filter(k => A.state.counts[k] > 0).length,
        v = o.v || 1,
        many = Math.min(A.light || v < 0.6 ? 3 : 5, 1 + Math.floor((kinds + 1) / 2.5)),
        [, third, fifth] = triad();
      for (const w of WORDS)
        for (let j = 0; j < many; j++) {
          const z = t + w.at + j * 0.006,
            f = hz(degree((w.up || 0) + [0, 5, fifth, -5, 5 + third][j]) + 12) * (1 + j * 0.003);
          speak(out(d, [0, -0.55, 0.55, -0.8, 0.8][j], z), z, f, w, [0.85, 0.42, 0.38, 0.5, 0.26][j] * v * w.hard, !j);
        }
      hit(d, t, { f: [[0, 128], [90, 64]], a: 3, h: 30, d: 260, l: 0.24 * v });
      hit(d, t + 0.67, { f: [[0, 140], [240, 62]], a: 4, h: 60, d: 480, l: 0.3 * v });
      if (v < 0.6) A.duck(0.35, 0.9);
    },
    croak(d, t) {
      SFX.breath(d, t);
      SFX.brekekekex(d, t + 0.2, {});
    }
  };
  Object.assign(SFX, A.CROAK);
  A.WORDS = WORDS;

  /* ---------- odd flies ---------- */
  // When one turns up it asks a quiet question. When you catch it, that is the answer. After a while people know who it is before they look.
  const bell = (d, t, g, l, ms = 700) => {
      hit(d, t, { f: at(g) * 2, a: 1.5, d: ms, l });
      hit(d, t, { f: at(g) * 5.52, a: 1, d: ms * 0.35, l: l * 0.33 });
    },
    pluck = (d, t, g, l) => hit(d, t, { type: 'triangle', f: [[0, at(g) * 1.03], [12, at(g)]], a: 1, d: 95, l }),
    clop = (d, t, f, l) => {
      hit(d, t, { type: 'triangle', f: [[0, f], [20, f * 0.7]], a: 0.6, d: 52, l });
      grit(d, t, { f: f * 1.8, q: 2, a: 0.4, d: 12, l: l * 0.7 });
    },
    rap = (d, t, l) => {
      hit(d, t, { type: 'triangle', f: [[0, 330], [30, 235]], a: 0.6, d: 85, l });
      grit(d, t, { f: 950, q: 1, a: 0.4, d: 14, l: l * 1.1 });
    },
    roll = (d, t, n, gap, l, up = 0) => {
      for (let i = 0; i < n; i++) grit(d, t + i * gap, { type: 'highpass', f: 1900, q: 0.7, a: 0.5, d: 32, l: l + i * up });
    },
    horn = (d, t, g, l, long, f1 = 1500) => {
      const loud = [[0.018, l], [long * 0.8, l * 0.78], [long, 0]];
      tone(d, t, 'sawtooth', [[0, at(g) * 0.98], [0.03, at(g)]], loud, dull(1, [0, 900], [0.08, f1]));
    };
  const ODD = {
    gold: {
      ask(d, t) {
        bell(d, t, 5, 0.068);
        bell(d, t + 0.15, 7, 0.068);
      },
      got(d, t) {
        [5, 7, 9, 10, 12, 14].forEach((g, i) => bell(d, t + i * 0.055, g, 0.14, 800));
        tail(d, t + 0.33);
      }
    },
    fruit: {
      ask(d, t) {
        pluck(d, t, 9, 0.2);
        pluck(d, t + 0.11, 7, 0.2);
      },
      got(d, t) {
        // forty at once
        for (let i = 0; i < 10; i++) dab(d, t + i * 0.034, 3 + i, 0.95);
        tail(d, t + 0.35, 0.12);
      }
    },
    horse: {
      ask(d, t) {
        [0, 0.11, 0.22].forEach((a, i) => clop(d, t + a, i === 2 ? 620 : 880, 0.3));
      },
      got(d, t) {
        [0, 0.1, 0.2, 0.4, 0.5, 0.6].forEach((a, i) => clop(d, t + a, i % 3 === 2 ? 620 : 880, 0.58));
        const whinny = [[0, 700], [0.09, 1350], [0.16, 1180], [0.24, 1300], [0.34, 980], [0.5, 520]];
        tone(d, t + 0.68, 'sawtooth', whinny, [[0.02, 0.34], [0.3, 0.27], [0.52, 0]], { type: 'bandpass', q: 1.4, f: 1500 });
      }
    },
    house: {
      ask(d, t) {
        [0, 0.15, 0.3].forEach(a => rap(d, t + a, 0.24));
      },
      got(d, t) {
        // there is somebody in
        [0, 0.13].forEach(a => rap(d, t + a, 0.36));
        const hinge = { type: 'bandpass', q: 4, path: [[0, 700], [0.36, 1500]] };
        tone(d, t + 0.32, 'sawtooth', [[0, 120], [0.1, 210], [0.2, 170], [0.36, 330]], [[0.02, 0.1], [0.3, 0.12], [0.38, 0]], hinge);
        VOICES.common(d, t + 0.8, 12, 1.3);
      }
    },
    butter: {
      ask: (d, t) => tone(d, t, 'sine', [[0, 760], [0.14, 1080], [0.3, 900]], [[0.04, 0.056], [0.22, 0.05], [0.34, 0]]),
      got(d, t) {
        tone(d, t, 'sine', [[0, 900], [0.1, 1500], [0.55, 430]], [[0.03, 0.16], [0.45, 0.125], [0.58, 0]]);
        hit(d, t + 0.6, { f: [[0, 300], [70, 760]], a: 4, d: 120, l: 0.21 });
      }
    },
    fire: {
      ask(d, t) {
        grit(d, t, { f: 3000, f1: 6000, q: 0.8, a: 50, d: 80, l: 0.27 });
        for (let i = 0; i < 4; i++) grit(d, t + 0.18 + rnd(0, 0.3), { f: rnd(2500, 5200), q: 3, a: 0.3, d: 7, l: 0.32 });
      },
      got(d, t) {
        grit(d, t, { f: 2200, f1: 6500, q: 0.7, a: 70, d: 200, l: 0.6 });
        for (let i = 0; i < 14; i++) grit(d, t + 0.2 + rnd(0, 0.7), { f: rnd(2200, 5600), q: 3, a: 0.3, d: 7, l: rnd(0.2, 0.6) });
        tail(d, t + 0.12, 0.17);
      }
    },
    dragon: {
      ask: (d, t) => rattle(d, t, near(92), { dur: 0.55, rate: 27, from: 0.8, to: 0.7, level: 0.5, floor: 0.2, mouth: [[420, 3, 1], [980, 5, 0.4]] }),
      got(d, t) {
        rattle(d, t, near(110), { dur: 0.3, rate: 30, from: 1.2, to: 0.6, level: 1.4, floor: 0.2, mouth: [[520, 3, 1], [1100, 5, 0.5]] });
        // and everything he was sitting on
        [5, 9, 7, 10, 12, 9, 14, 10, 15].forEach((g, i) => bell(d, t + 0.24 + i * 0.042 + rnd(0, 0.015), g, 0.136, 420));
      }
    },
    robber: {
      ask(d, t) {
        [9, 7, 8, 5].forEach((g, i) => pluck(d, t + i * 0.13, g, 0.24));
      },
      got(d, t) {
        rap(d, t, 0.57);
        for (let i = 0; i < 11; i++) hit(d, t + 0.05 + i * 0.028 + rnd(0, 0.012), { f: near(rnd(2300, 4600)), a: 0.6, d: 120, l: 0.17 });
        [5, 8, 7, 9, 10].forEach((g, i) => pluck(out(d, i * 0.2, t), t + 0.4 + i * 0.075, g, 0.57));
      }
    },
    dance: {
      ask(d, t) {
        [[0, 5, 0.38], [0.17, 9, 0.21], [0.34, 9, 0.21]].forEach(([a, g, l]) => pluck(d, t + a, g, l));
      },
      got(d, t) {
        // oom pah pah, oom pah pah, oom
        [[5], [9, 7], [9, 7], [3], [9, 6], [9, 6], [5]].forEach((pah, i) => {
          pluck(d, t + i * 0.16, pah[0], pah[1] ? 0.22 : 0.4);
          if (pah[1]) pluck(d, t + i * 0.16, pah[1], 0.18);
        });
        tail(d, t + 0.96, 0.12);
      }
    },
    may: {
      // one note, for as long as it has got
      ask(d, t, o) {
        const ms = (o.life || 5) * 1000,
          g = keep('may', d);
        hit(g, t, { f: at(12), a: 60, d: ms * 0.95, l: 0.055 });
        hit(g, t, { f: at(12) * 2, a: 60, d: ms * 0.62, l: 0.012 });
      },
      got(d, t, o) {
        drop('may', t);
        if (o.luck === false) {
          A.duck(0, 0.75, 0.03, 0.3);
          return SFX.tick(d, t + 0.5);
        }
        [5, 7, 9, 12, 14].forEach((g, i) => hit(d, t + i * 0.02, { f: at(g), a: 30, h: 200, d: 1700, l: 0.08 }));
      }
    },
    soldier: {
      ask(d, t) {
        roll(d, t, 4, 0.09, 0.11);
        grit(d, t + 0.36, { type: 'highpass', f: 1900, q: 0.7, a: 0.5, d: 70, l: 0.2 });
      },
      got(d, t) {
        roll(d, t, 7, 0.032, 0.14, 0.042);
        [[0.26, 5], [0.38, 5], [0.5, 7], [0.62, 10]].forEach(([a, g], i) => horn(d, t + a, g, 0.24, i === 3 ? 0.5 : 0.1, 2200));
      }
    },
    bot: {
      ask(d, t) {
        [15, 18, 15, 20].forEach((g, i) => tone(d, t + i * 0.055, 'square', [[0, at(g) / 2]], [[0.002, 0.04], [0.04, 0.04], [0.046, 0]]));
      },
      got(d, t) {
        [5, 7, 9, 10, 12].forEach((g, i) => {
          const long = i === 4 ? 0.3 : 0.058;
          tone(d, t + i * 0.07, 'square', [[0, at(g)]], [[0.002, 0.13], [long * 0.87, 0.1], [long, 0]], dull(1, [0, 3200]));
        });
      }
    },
    time: {
      ask(d, t) {
        [0, 0.5, 1].forEach((a, i) => clop(d, t + a, i % 2 ? 1300 : 1750, 0.26));
      },
      got(d, t) {
        // it runs out
        let gap = 0.13;
        for (let i = 0; i < 13; i++) {
          clop(d, t, i % 2 ? 1300 : 1750, 0.14 + i * 0.012);
          t += gap;
          gap *= 0.86;
        }
        for (const [k, l, ms] of [[1, 0.21, 1900], [2.4, 0.09, 1200], [3, 0.07, 900], [4.5, 0.035, 500]])
          hit(d, t + 0.05, { f: hz(24) * k, a: 2, d: ms, l });
      }
    },
    crane: {
      ask: (d, t) => tone(d, t, 'sawtooth', [[0, 150], [0.45, 260]], [[0.05, 0.31], [0.4, 0.31], [0.48, 0]], { type: 'bandpass', q: 5, f: 900 }),
      got(d, t) {
        for (let i = 0; i < 10; i++) clop(d, t + i * 0.055, 500 * Math.pow(1.09, i), 0.2);
        const up = [[0, 150], [0.55, 520], [0.62, 470]];
        tone(d, t + 0.05, 'sawtooth', up, [[0.03, 0.16], [0.5, 0.15], [0.68, 0]], dull(5, [0, 600], [0.55, 2100]));
        tail(d, t + 0.6, 0.14);
      }
    },
    stone: {
      ask(d, t) {
        hit(d, t, { type: 'triangle', f: [[0, 480], [24, 300]], a: 1, d: 120, l: 0.4 });
        grit(d, t, { f: 700, q: 1, a: 0.4, d: 30, l: 0.4 });
      },
      got(d, t) {
        grit(d, t, { f: 4200, f1: 700, q: 0.7, a: 0.4, d: 200, l: 0.7 });
        hit(d, t, { type: 'triangle', f: [[0, 300], [60, 110]], a: 1, d: 260, l: 0.38 });
        for (let i = 0; i < 8; i++) clop(d, t + 0.1 + i * 0.05 + rnd(0, 0.03), rnd(300, 900), 0.22 * (1 - i * 0.09));
        tail(d, t + 0.2, 0.17);
      }
    },
    lord: {
      ask(d, t) {
        [[0, 3], [0.2, 3], [0.4, 5]].forEach(([a, g], i) => [0, 2].forEach(k => horn(d, t + a, g + k, 0.055, i === 2 ? 0.7 : 0.17)));
      },
      got(d, t) {
        [[0, 3], [0.13, 3], [0.26, 5], [0.42, 7], [0.62, 10]].forEach(([a, g], i) => {
          for (const k of [0, 2, 4]) horn(d, t + a, g + k, 0.088, i === 4 ? 1.25 : 0.13, 2600);
        });
        hit(d, t + 0.62, { f: [[0, 150], [60, 73]], a: 2, h: 40, d: 600, l: 0.26 });
      }
    }
  };
  // Sounds that go on until somebody stops them. keep() is where to play one, and drop() is the end of it.
  const held = {};
  function keep(id, d) {
    drop(id, A.ctx.currentTime);
    const g = (held[id] = A.ctx.createGain());
    g.connect(d);
    return g;
  }
  function drop(id, t) {
    if (held[id]) held[id].gain.setTargetAtTime(0, t, 0.015);
    delete held[id];
  }
  let answered = -9;
  Object.assign(SFX, {
    appear(d, t, o) {
      (ODD[o.type] || ODD.gold).ask(d, t, o);
    },
    // The answer waits for the smack to be over. Two at once are only one and a bit.
    got(d, t, o) {
      if (t - answered < 0.3) return tail(d, t + 0.07, 0.1);
      answered = t;
      (ODD[o.type] || ODD.gold).got(d, t + 0.07, o);
      A.duck(0.25, 0.65);
    },
    // Something good, that was not a fly, or not one with a name.
    gold(d, t) {
      if (t - answered < 0.05) return;
      ODD.gold.got(d, t);
      A.duck(0.25, 0.65);
    }
  });
  A.ODD = ODD;
  A.drop = id => A.ctx && drop(id, A.ctx.currentTime);

  /* ---------- between lives ---------- */
  Object.assign(SFX, {
    // The first thing you say, as whatever you are now. And Gerald, who said that he would wait, says one back.
    born(d, t, o) {
      (VOICES[o.body] || VOICES.you)(d, t + 0.5, note(o.body, 5), 1.1 * A.even(o.body));
      VOICES.common(out(d, -0.25, t), t + 1.5, degree(5), 0.9);
    },
    // Something is put back where it was.
    back(d, t) {
      for (let i = 0; i < 16; i++) {
        const f = at(i);
        hit(d, t + i * 0.07, { f: [[0, f * 0.8], [50, f]], a: 10, d: 200, l: 0.08 });
      }
    }
  });

  /* ---------- the ending ---------- */
  // who, and what they say when they open them
  const EYES = {
    common: 5, peeper: 4, redeye: 0, bullfrog: 0, glass: 9, goliath: 5, dart: 3,
    wood: 4, surinam: 0, cane: 0, spadefoot: 2, flying: 7, clawed: 2, purple: 1
  };
  Object.assign(SFX, {
    // Everybody, all the way in.
    inhale(d, t) {
      for (const p of [-0.6, 0, 0.6]) grit(out(d, p, t), t + (p + 0.6) * 0.12, { f: 320, f1: 950, q: 0.8, a: 1650, d: 180, l: 0.2 });
    },
    rise(d, t) {
      tone(d, t, 'sine', [[0, 180], [3.2, 1500]], [[0.05, 0.13], [2.8, 0.1], [3.3, 0]]);
      hiss(d, t, 3, 0.07, 400, 4200, 0.7);
    },
    // The wind, for as long as there is any. It takes about eight seconds to run out of sky.
    ride(to, t) {
      const c = A.ctx,
        d = keep('ride', to),
        s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = A._noise();
      s.loop = true;
      f.type = 'bandpass';
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(400, t);
      f.frequency.exponentialRampToValueAtTime(2400, t + 7.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 2.5);
      g.gain.setValueAtTime(0.1, t + 5);
      g.gain.linearRampToValueAtTime(0.0001, t + 8.2);
      s.connect(f);
      f.connect(g);
      g.connect(d);
      s.start(t);
      s.stop(t + 8.3);
    },
    // One for each thing you pass, and they only ever go up. n: which.
    note(d, t, o) {
      const f = hz(degree(3 + (o.n || 0)) + 12);
      hit(d, t, { type: 'triangle', f, a: 6, d: 650, l: 0.22 });
      hit(d, t, { f: f * 2, a: 4, d: 380, l: 0.07 });
    },
    // It sounds like the first fly. Then it goes on for longer than a fly does.
    touch(d, t) {
      SFX.lick(d, t, { deg: 5 });
      for (const [k, l, ms] of [[1, 0.16, 3600], [1.5, 0.07, 3000], [2, 0.06, 2600], [3, 0.03, 2000], [4.01, 0.02, 1400]])
        hit(d, t + 0.012, { f: 293.66 * k, a: 6, h: 60, d: ms, l });
    },
    // Something enormous is on its way. Then it is not. secs: how long it takes.
    fall(d, t, o) {
      const secs = o.secs || 4.2,
        ms = secs * 495;
      grit(d, t, { f: 140, f1: 620, q: 0.5, a: ms, d: 28, l: 1.1 });
      hit(d, t + secs, { f: [[0, 1300], [20, 1760]], a: 1, d: 110, l: 0.2 });
    },
    moon(d, t) {
      tone(d, t, 'sine', [[0, 36], [2.4, 30]], [[0.3, 0.6], [2, 0.5], [3.6, 0]]);
      [0, 7, 12, 16, 19, 24].forEach((s, i) => VOICES.moon(d, t + i * 0.3, s, 1.6));
    },
    // It is a big thing to swallow, and it should be heard on a small speaker.
    gulp(d, t) {
      const loud = [[0.012, 0.5], [0.2, 0.42], [0.33, 0.08], [0.42, 0.36], [0.66, 0]],
        throat = dull(6, [0, 1500], [0.24, 560], [0.36, 620], [0.62, 1900]);
      tone(d, t, 'sawtooth', [[0, 360], [0.2, 150], [0.34, 120], [0.5, 190], [0.62, 320]], loud, throat);
      hit(d, t, { f: [[0, 170], [260, 48]], a: 6, h: 80, d: 420, l: 0.42 });
      for (let i = 0; i < 5; i++) {
        const b = rnd(420, 920);
        hit(d, t + 0.62 + i * 0.075 + rnd(0, 0.03), { f: [[0, b], [40, b * 1.7]], a: 2, d: 60, l: 0.09 * Math.pow(0.8, i) });
      }
    },
    hic(d, t) {
      tone(d, t, 'triangle', [[0, 330], [0.06, 720], [0.09, 690]], [[0.005, 0.3], [0.07, 0.25], [0.11, 0]]);
      [0, 4, 7].forEach((s, i) => tone(d, t + 0.12 + i * 0.05, 'sine', [[0, hz(s + 48)]], [[0.01, 0.08], [0.7, 0]]));
    },
    // Eyes, in the dark, and each pair is somebody. i: which pair.
    eyes(d, t, o) {
      const L = Object.keys(EYES).filter(id => A.state.counts[id] > 0),
        i = o.i || 0,
        id = L[i % L.length] || 'common';
      VOICES[id](out(d, [-0.5, 0.5, 0.2, -0.1, 0.6, 0][i % 6], t), t, degree(EYES[id]), 0.9 * A.even(id));
    },
    buzz(d, t) {
      const loud = [[0.3, 0.07], [2, 0.17], [4.2, 0.2], [4.6, 0]];
      tone(d, t, 'sawtooth', [[0, 190], [1, 215], [2, 180], [3.2, 205], [4.4, 165]], loud, { type: 'bandpass', q: 2, f: 900 });
    },
    // It stays.
    stays(d, t) {
      hit(d, t, { type: 'triangle', f: hz(12), a: 30, h: 60, d: 1800, l: 0.16 });
      hit(d, t, { f: hz(24), a: 30, h: 60, d: 1500, l: 0.1 });
      hit(d, t, { f: hz(36), a: 30, h: 60, d: 1100, l: 0.03 });
    },
    // Somebody comes into the sky (planets.js). id: who.
    comes(d, t, o) {
      const low = (f0, f1, ms, l, at = 0) => hit(out(d, 0.4, t), t + at, { type: 'triangle', f: [[0, f0], [ms, f1]], a: ms * 0.3, h: ms * 0.3, d: ms * 0.6, l });
      if (o.id === 'venus') [0, 4, 7, 11].forEach((n, i) => hit(out(d, i * 0.2 - 0.6, t), t + i * 0.62, { f: hz(n + 36), a: 160, d: 1500, l: 0.07 }));
      if (o.id === 'mars') {
        hiss(d, t, 0.5, 0.1, 500, 2600, 0.8);
        SFX.thud(d, t + 0.47, {});
      }
      if (o.id === 'mercury') {
        tone(d, t, 'sine', [[0, 620], [0.7, 1500], [0.86, 1180]], [[0.05, 0.05], [0.7, 0.05], [0.9, 0]]);
        tone(d, t + 1.4, 'sine', [[0, 1180], [0.7, 760]], [[0.05, 0.04], [0.6, 0.03], [0.8, 0]]);
      }
      if (o.id === 'jupiter') for (const at of [0, 1.28, 2.64]) low(62, 44, 700, 0.34, at), grit(out(d, 0.5, t), t + at, { f: 160, f1: 90, q: 0.6, a: 60, d: 620, l: 0.3 });
      if (o.id === 'saturn') for (let i = 0; i < 4; i++) hit(out(d, 0.4, t), t + 0.3 + i * 0.8, { f: hz([48, 43, 45, 36][i]), a: 5, d: 1500, l: 0.06 });
      if (o.id === 'uranus') for (let i = 0; i < 6; i++) low(96 - i * 5, 74, 380, 0.16, 0.1 + i * (0.36 + i * 0.05));
      if (o.id === 'neptune') hit(d, t + 1, { f: hz(33), a: 400, d: 1200, l: 0.04 }), hit(d, t + 3.4, { f: hz(28), a: 400, d: 1500, l: 0.06 });
      if (o.id === 'sun') [0, 7, 12, 16, 19].forEach((n, i) => hit(d, t + i * 0.55, { type: 'triangle', f: hz(n + 12), a: 700, h: 500, d: 2400, l: 0.09 }));
    },
    // What each of them says when it is hit. id: who.
    oh(d, t, o) {
      const [f, much, ms] = { venus: [420, 0.24, 380], mars: [250, 0.3, 200], mercury: [760, 0.2, 140], jupiter: [92, 0.42, 620], saturn: [340, 0.22, 420], uranus: [190, 0.24, 700], neptune: [300, 0.14, 300], sun: [118, 0.4, 900] }[o.id] || [440, 0.2, 300];
      hit(out(d, 0.3, t), t + 0.1, { type: 'triangle', f: [[0, f * 1.16], [ms * 0.3, f * 1.3], [ms, f * 0.84]], a: ms * 0.12, h: ms * 0.4, d: ms, l: much });
      hit(out(d, 0.3, t), t + 0.1, { f: [[0, f * 2.32], [ms, f * 1.7]], a: ms * 0.12, d: ms * 0.8, l: much * 0.3 });
    },
    // One of its moons, which has come along. n: which. Each a little lower.
    plip(d, t, o) {
      const f = hz(degree(9 - (o.n || 0)) + 24);
      hit(d, t, { f: [[0, f * 0.7], [60, f]], a: 4, d: 150, l: 0.16 });
    },
    // Somebody large has run into something.
    thud(d, t, o) {
      hit(d, t, { type: 'triangle', f: [[0, o.big ? 74 : 120], [160, o.big ? 34 : 52]], a: 3, h: 40, d: o.big ? 620 : 300, l: o.big ? 0.5 : 0.34 });
      grit(d, t, { f: 260, f1: 90, q: 0.6, a: 4, d: o.big ? 420 : 200, l: 0.4 });
    },
    // Nobody makes a noise about it. secs: how long it takes.
    hush(d, t, o) {
      hit(d, t, { f: [[0, hz(36)], [(o.secs || 4) * 900, hz(24)]], a: 900, h: 600, d: (o.secs || 4) * 700, l: 0.05 });
    },
    // It is as hot as it looks.
    hot(d, t) {
      hiss(d, t, 0.9, 0.16, 5200, 1400, 0.7);
      for (let i = 0; i < 5; i++) hit(out(d, i * 0.3 - 0.6, t), t + 0.06 + i * 0.05, { type: 'triangle', f: [[0, 700 + i * 90], [90, 1100 + i * 90]], a: 3, d: 90, l: 0.06 });
    },
    // Somebody small, who has come a long way: five hops, a pause, and then he says it, and nobody answers. secs: how long the hops take.
    small(d, t, o) {
      const hop = (o.secs || 4.2) / 5,
        p = out(d, 0.7, t);
      for (let i = 1; i < 6; i++) hit(p, t + i * hop, { f: [[0, 260], [30, 150]], a: 2, d: 90, l: 0.1 });
      VOICES.golden(p, t + hop * 5 + 1.2, 0, 1.6);
    }
  });
  if (!A.toGo) A.toGo = () => 5; // band.js knows better
})(typeof window !== 'undefined' ? window : globalThis);
