/* Toadal Eclipse: what somebody out of an egg can do, and what four of the giga frogs do (flying, purple, goliath, clawed), out of paper. When any of it
   happens, where, and for how long is said in acts-c.js and acts-d.js, where it always was. Each function here says whether it has painted anything.
   Six verbs times six mods are thirty-six acts, and each of them is made out of the same few pieces in six colours. So nothing is baked: a piece is cut
   while the game runs, with the scissors of paper-nest.js, once for each colour and exactly as large as it is needed. There are no files for any of it.
     P.pic(id, blood, i)   one of the small pictures, for pic() in acts-d.js: a coin, a flame, a crystal ..
     everything else       what is too large for a picture or never the same twice: lightning, the edges of the pond, light, water that stands up
   Nothing glows. Light is three flat sheets lying on each other, and something that goes away gets thinner or comes apart. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    V = TE.scene,
    P = (TE.paperActs2 = {}),
    { making, Hand, ell, band, many, holed, canvas, css, tone, mix, hash } = TE.paperNest.scissors,
    TAU = Math.PI * 2,
    RAD = Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    soft = t => t * t * (3 - 2 * t),
    hex = q => '#' + q.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''),
    both = (a, b, t) => hex(mix(a, b, t)),
    on = () => !!S && S.any;
  Object.defineProperty(P, 'on', { get: on });

  /* ---------- paints ---------- */
  const LILY = '#f4eedb',
    CREAM = '#efdfae',
    STRAW = '#d8c27c',
    GOLD = '#e9b13a',
    BARK = '#5a3b2e',
    INK = '#14262e',
    // what is in their blood: its light side, itself, its dark side
    BLOOD = (P.BLOOD = {
      storm: ['#c4d2e6', '#7f98c6', '#35486f'],
      frost: ['#eaf2ea', '#a9d0d8', '#4f8da2'],
      ember: ['#f2b85c', '#df7430', '#97381f'],
      moon: ['#efe8ec', '#bdb2d8', '#5f5890'],
      gold: ['#f5dc92', GOLD, '#a8701f'],
      moss: ['#c6d68c', '#86a94a', '#41692f']
    }),
    SKY = {
      storm: ['#6f82a6', '#4a5b80', '#2c3a59'],
      frost: ['#dfe8e4', '#a7c1c9', '#6f93a4'],
      ember: ['#bd7a4e', '#8a4c39', '#57302e'],
      moon: ['#8d88b4', '#514e80', '#2e2d55'],
      gold: ['#d3bd83', '#8c7f68', '#585149'],
      moss: ['#dfe6d2', '#a6bfac', '#74978a']
    },
    HEAT = {
      storm: ['#cf4526', '#ec8f36', '#f6dc92'],
      frost: ['#3f7fb8', '#8fc4dc', '#f0f4ea'],
      ember: ['#d4431f', '#ee9032', '#f8df94'],
      moon: ['#dd9540', '#f0c670', '#faf0cf'],
      gold: ['#d68f22', '#f0bf44', '#faeeb4'],
      moss: ['#6f942f', '#b9c94c', '#f0f2bd']
    },
    GREEN = {
      storm: { leaf: '#4f8577', petal: ['#8ba3d6', '#c6d2ea', '#6b84c2'], cap: '#6f84bd', eye: STRAW },
      frost: { leaf: '#86ad9f', petal: [LILY, '#dbe8e8', '#bfd9df'], cap: '#b6d5de', eye: STRAW },
      ember: { leaf: '#5f8a3a', petal: ['#df7634', '#eba93e', '#cc4926'], cap: '#d9562b', eye: '#f2d483' },
      moon: { leaf: '#537192', petal: ['#c4b7df', '#eee7ee', '#a6c8da'], cap: '#8483c8', eye: LILY },
      gold: { leaf: '#9aa13d', petal: ['#e7b53b', '#f1d37e', '#d79826'], cap: '#e3a934', eye: LILY },
      moss: { leaf: '#6f9a3d', petal: [LILY, '#e7c253', '#8da2d0'], cap: '#c2452b', eye: '#e6b83e' }
    };

  /* ---------- what they are made of ---------- */
  // One leaf, from its foot to its tip, folded down the middle. w: half as wide as it is, bow: which way it bends
  function leaf(h, x, y, x1, y1, w, col, o = {}) {
    const dx = x1 - x,
      dy = y1 - y,
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      b = (o.bow || 0) * l,
      at = (k, d) => {
        const s = Math.sin(k * Math.PI) * b + d;
        return [x + dx * k + nx * s, y + dy * k + ny * s];
      },
      p = h.piece([[x, y, 1], at(0.26, w * 0.72), at(0.52, w), at(0.8, w * 0.52), [x1, y1, 1], at(0.8, -w * 0.52), at(0.52, -w), at(0.26, -w * 0.72)], col, { lift: 1.2, edge: 0.6, v: 0, ...o });
    if (w * h.k > 3 && !o.bare) {
      const s = nx - ny < 0 ? 2.4 : -2.4; // the half that is turned away from the lamp
      h.on(p, () => h.flat([[x, y, 1], at(0.3, 0), at(0.6, 0), [x1, y1, 1], at(0.6, w * s), at(0.3, w * s)], col, { v: (o.v || 0) - 0.42 }));
    }
    return p;
  }
  const strip = (h, line, w, col, o = {}) => h.piece(band(line, w), col, { lift: 1, edge: 0.5, tk: 0.4, ...o }),
    // the lower left of something, turned away from the lamp, and the upper right of it, turned towards it
    shade = (h, p, pts, col, v = -0.42) => h.on(p, () => h.flat(pts, col, { v })),
    bug = (h, x, y, k, col) => {
      for (const d of [-1, 1]) h.flat(ell(x + d * 14 * k, y - 6 * k, 12 * k, 7 * k, d * 26, 9), col, { cut: 0 });
      h.flat(ell(x, y + 6 * k, 7 * k, 14 * k, 0, 9), col, { cut: 0 });
      h.flat(ell(x, y - 13 * k, 9 * k, 7 * k, 0, 9), col, { cut: 0 });
    },
    round = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU, i));
  const COIN = {
    storm: [GOLD, '#b47c22'],
    frost: ['#e9dfb4', '#a9a27c'],
    ember: ['#e6802f', '#a53d1b'],
    moon: ['#d9d2e4', '#8f87b4'],
    gold: [GOLD, '#b0761f'],
    moss: ['#cbbb45', '#7f8630']
  };
  function money(h, x, y, k, m) {
    const [face, dark] = COIN[m],
      p = h.piece(ell(x, y, 47 * k, 47 * k, 0, 17), face, { lift: 2, edge: 0.9, v: 0.1, turn: 14 });
    h.on(p, () => {
      h.flat([[x - 60 * k, y - 20 * k], [x - 20 * k, y + 22 * k], [x + 40 * k, y + 34 * k], [x + 40 * k, y + 60 * k], [x - 60 * k, y + 60 * k]], face, { v: -0.36 });
      if (k * h.k > 0.16) h.flat(holed(ell(x, y, 38 * k, 38 * k, 0, 20), ell(x, y, 32 * k, 32 * k, 0, 20)), dark, { cut: 0 });
      bug(h, x, y, k, dark);
    });
  }

  /* ---------- the small pictures ---------- */
  // 100 units is what acts-d.js calls its size. (0, 0) is the middle of it, or the ground if it stands on some. at: how large it gets at the most, as a
  // share of the pond. box: [left, top, right, bottom], with room for its shadow and none for anything else (workshop/paper/snug.js says how much): what is
  // empty costs as much as the rest as soon as it is turned. There can be one box for each number of it, and for each blood.
  const PIC = (P.PIC = {});
  const wants = (id, m = 'storm', i = 0) => {
    const q = PIC[id],
      own = q.box[m] || q.box,
      [l, t, r, b] = own[0].length ? own[Math.min(i, own.length - 1)] : own,
      k = clamp((q.at * V.U * V.dpr) / 100, 0.12, 5);
    return [id + '.' + m + '.' + i, l, t, r - l, b - t, k, h => q.fn(h, i, m), 11 + i * 7];
  };
  // now: all of it at once, for whoever cannot wait (workshop/paper/snug.js)
  P.pic = (id, m = 'storm', i = 0, now) => {
    if (!PIC[id] || !on()) return null;
    const q = wants(id, m, i);
    return now ? cut(...q) : take(q[0], () => piece(...q));
  };
  // A piece of paper, and how it is cut: all of it at once, or a few strokes at a time. p is what is painted with, and there is nothing to be seen on it
  // before the last stroke has been done: nobody holds up a cloud with one half missing. step(much) goes on for about so many ms and says how many it
  // took. Each time all of it is gone through once more, but only what comes next is painted: to work out where a stroke goes costs little, the grain
  // on it costs a lot.
  const NOTHING = canvas(1, 1),
    SPEED = [4e5, 5e4], // dots in one ms: only paint, and grain on it
    GRAIN = 0.4, // and four bits of a new grain
    { fill } = CanvasRenderingContext2D.prototype;
  class Knife extends Hand {
    path(p, dx, dy) {
      const q = super.path(p, dx, dy),
        { width: w, height: h } = this.c.canvas,
        k = V.dpr;
      // how many dots of the picture that is, more or less
      let sum = 0;
      for (const l of p.many || [p]) {
        let one = 0,
          [x0, y0] = l[l.length - 1];
        x0 = clamp(x0 * k, 0, w);
        y0 = clamp(y0 * k, 0, h);
        for (const v of l) {
          const x = clamp(v[0] * k, 0, w),
            y = clamp(v[1] * k, 0, h);
          one += x0 * y - x * y0;
          x0 = x;
          y0 = y;
        }
        sum += Math.abs(one);
      }
      q.dots = sum / 2;
      return q;
    }
    // its grain has not been made yet: that first (step)
    coat(q, base, o) {
      const id = o.tk === 0 ? null : o.tex || 'brush';
      if (id && making(id).length) this.c.lacks(id);
      else super.coat(q, base, o);
    }
  }
  // w, h: how many dots it has. all: a function that says what there is to be done, one thing after the other. Before the first of them there is no canvas
  function strokes(p, w, h, all) {
    let c = null,
      list = null,
      i = 0, // which of them
      done = 0; // and how many strokes of it are there already
    p.cv = NOTHING;
    p.soon = true;
    return {
      p,
      bytes: w * h * 4,
      get cv() {
        return c && c.canvas;
      },
      step(much = Infinity) {
        const from = performance.now();
        let ms = 0;
        if (!c) list = all((c = canvas(w, h).getContext('2d')));
        while (i < list.length && ms + performance.now() - from < much) {
          let n = 0,
            full = false,
            grain = null;
          c.lacks = id => (full ? 0 : ((grain = making(id)), (full = true)));
          c.fill = (...q) => {
            if (full || n++ < done) return;
            done++;
            fill.apply(c, q);
            ms += 0.02 + ((q[0] && q[0].dots) || 0) / SPEED[c.globalCompositeOperation === 'overlay' ? 1 : 0];
            full = ms >= much || ms + performance.now() - from >= 2 * much;
          };
          c.save();
          try {
            list[i](c);
          } finally {
            c.restore();
            delete c.fill;
          }
          if (grain) {
            while (grain.length && ms + performance.now() - from < much) {
              for (const fn of grain.splice(0, 4)) fn();
              ms += GRAIN;
            }
            continue;
          }
          if (full) break; // if that was the last one, the next time finds nothing to do
          i++;
          done = 0;
        }
        if (i >= list.length && p.soon) {
          p.cv = c.canvas;
          p.soon = false;
          p.old = null;
        }
        return ms + performance.now() - from;
      }
    };
  }
  function piece(key, l, t, w, h, k, fn, seed = 3) {
    const u = k / V.dpr,
      X = Math.max(1, Math.ceil(w * k)),
      Y = Math.max(1, Math.ceil(h * k));
    return strokes({ l, t, w: X / k, h: Y / k, k, key, paper: true }, X, Y, () => [
      c => {
        c.scale(V.dpr, V.dpr);
        fn(new Knife(c, u * 100, seed).at(-l * u, -t * u, u, 0));
      }
    ]);
  }
  function cut(...a) {
    const q = piece(...a);
    q.step();
    return q.p;
  }
  // What has been cut ahead for an ability that nobody has used yet (at the end of this file). And what is wanted this moment, and is not there: it is cut
  // while the act is on, so much of it in each frame that nobody sees it, and until then its place is empty. That is a few frames at the most, and what
  // is small is there at once. If the pond has changed its size or its dots in the middle of it, what was there before stays until then.
  const shelf = TE.lost.keep(new Map()),
    hurry = TE.lost.keep(new Map()),
    before = TE.lost.keep(new Map()),
    size = () => [V.W, V.H, V.U, V.dpr].join();
  P.shelf = shelf; // for the tests
  P.late = () => [...hurry.values()].some(q => q.p.soon); // is there anything still missing?
  function go(q) {
    const A = TE.ahead;
    while (q.p.soon && A.room > 1) A.room -= q.step(A.room);
    if (q.asked && !q.p.soon) before.set(q.asked, q.p);
  }
  const held = key => [shelf, hurry].map(l => l.get(key)).find(q => q && q.at === size());
  function take(key, begin) {
    const q = held(key) || Object.assign(begin(), { at: size() });
    if (q.p.soon) {
      hurry.set(key, q);
      q.asked = key;
      go(q);
    } else before.set(key, q.p);
    if (q.p.soon && before.has(key)) q.p.cv = (q.p.old = before.get(key)).cv;
    return q.p;
  }
  // The hour lies over it like over everything else.
  P.lit = p => (p.soon ? (p.old ? P.lit(p.old) : p.cv) : TE.light.lit('acts2.' + p.key, p.cv, 'near', 1, 0, { paper: 1 }));

  // The weather. Three sheets of cloud, each of them cut from the same few discs
  PIC.cloud = {
    box: [[-101, -65, 99, 41], [-91, -66, 99, 44], [-98, -59, 101, 42]],
    at: 0.5,
    fn(h, i, m, sky = SKY[m]) {
      const r = n => hash(n + i * 31, 5),
        L = Array.from({ length: 7 }, (_, j) => {
          const u = (j + 0.5) / 7,
            up = Math.pow(Math.sin(u * Math.PI), 0.8);
          return [lerp(-80, 80, u) + r(j) * 10 - 5, 6 - up * (12 + r(j + 9) * 22), 17 + up * (14 + r(j + 19) * 12)];
        }),
        low = Array.from({ length: 5 }, (_, j) => [lerp(-70, 70, j / 4) + r(j + 40) * 14 - 7, 15 + r(j + 50) * 7 - Math.abs(j - 2) * 4, 17 + r(j + 60) * 11]),
        sheet = (dx, dy, k, list = L) => many(...list.map(([x, y, z]) => ell(x + dx, y + dy, z * k, z * k * 0.94, 0, 15)));
      h.piece(sheet(0, 0, 1, [...L, ...low]), sky[2], { lift: 3, edge: 0.8, turn: 17 });
      h.piece(sheet(5, -11, 0.86), sky[1], { lift: 2.4, edge: 0.7, turn: 17 });
      h.piece(sheet(12, -20, 0.58, L.filter((_, j) => (j + i) % 3 !== 1)), sky[0], { lift: 1.8, edge: 0.7, turn: 17 });
    }
  };
  // A fly that was in the way. It is done to a turn, and is not sorry.
  const toasted = (h, G, k = 1) => {
    const skin = G ? GOLD : '#b0642f',
      dark = G ? '#a8701f' : '#5b2c1c',
      z = 2.5 * k;
    for (const d of [-1, 1]) for (let j = 0; j < 3; j++) strip(h, [[d * 4 * z, (1 + j * 3.4) * z], [d * (11 - j) * z, (-0.6 + j * 3.2) * z, 1], [d * (9.4 - j) * z, (6 + j * 3.6) * z]], 1.9 * z, dark, { lift: 0.8 });
    // what is left of the wings
    for (const d of [-1, 1]) h.piece([[3, -4, 1], [12.4, -11.4, 1], [11.2, -7.4, 1], [15.4, -6.4, 1], [11, -3.8, 1], [12.6, -0.4, 1]].map(([x, y]) => [d * x * z, y * z, 1]), G ? LILY : '#8f8073', { lift: 1, v: d * 0.2 });
    const b = h.piece(ell(0, 7 * z, 6.9 * z, 9.6 * z, 0, 13), skin, { lift: 1.8, v: 0.1 });
    h.on(b, () => {
      h.flat([[-9, -4], [-3, 4], [-1, 12], [6, 18], [-10, 20]].map(q => q.map(v => v * z)), skin, { v: -0.45 });
      for (const y of [6, 10.6]) h.flat(band([[-8 * z, y * z], [0, (y + 1.7) * z], [8 * z, (y - 0.4) * z]], 1.7 * z), dark, { cut: 0 });
    });
    h.piece(ell(0, -2.4 * z, 6.4 * z, 5.6 * z, 0, 12), skin, { lift: 1.2, v: 0.2 });
    // eyes shut, and quite content
    for (const d of [-1, 1]) {
      h.piece(ell(d * 4.1 * z, -9 * z, 4.6 * z, 4.4 * z, 0, 12), G ? '#c98a26' : '#8f3a22', { lift: 1.4, v: d * 0.2 });
      h.slit([[(d * 4.1 - 2.9) * z, -8.6 * z], [d * 4.1 * z, -7 * z], [(d * 4.1 + 2.9) * z, -8.8 * z]], 1.3 * z);
    }
  };
  PIC.roast = { box: [-42, -37, 42, 47], at: 0.09, fn: (h, i, m) => toasted(h, m === 'gold') };
  // For one blink you can see right through it. Flies do not have bones. Nobody has told this one.
  PIC.bones = {
    box: [-56, -41, 55, 47],
    at: 0.1,
    fn(h) {
      const D = '#1a2740',
        W = '#eef3e6',
        z = 2.5;
      h.piece(many(ell(0, 6.6 * z, 7.4 * z, 10 * z, 0, 13), ...[-1, 1].flatMap(d => [ell(d * 11.5 * z, -5.6 * z, 9.6 * z, 5.6 * z, d * 24, 12), ell(d * 4.2 * z, -9.4 * z, 5.2 * z, 5.2 * z, 0, 12)])), D, { lift: 1.8, edge: 1 });
      h.flat(band([[0, -8], [1, 34]], 4.4), W);
      for (const [y, w] of [[1.4, 5], [4.8, 5.4], [8.2, 4.6]]) h.flat(band([[-w * z, (y + 1.6) * z], [0, (y - 0.6) * z], [w * z, (y + 1.6) * z]], [2.6, 4.4, 2.6]), W);
      for (const d of [-1, 1]) h.flat(band([[d * 6, -8], [d * 27, -20], [d * 44, -17]], [4.4, 3.4, 2.4]), W);
      h.piece([[-17, -26], [-9, -36], [9, -36], [17, -26], [13, -14], [7, -10, 1], [-7, -10, 1], [-13, -14]], W, { lift: 0.8 });
      for (const d of [-1, 1]) h.dab(d * 8, -24, 5.2, 5.8, 0, D, { n: 9 });
      for (const x of [-5, 0, 5]) h.flat([[x - 1, -14.6, 1], [x + 1, -14.6, 1], [x + 1, -8, 1], [x - 1, -8, 1]], D, { cut: 0 });
    }
  };
  // The same one, on ice: a block of tracing paper, and two sides of it folded back
  PIC.cube = {
    box: [-51, -52, 52, 51],
    at: 0.1,
    fn(h) {
      const ICE = '#a9d0d8';
      h.piece([[-46, -34, 1], [-34, -48, 1], [48, -46, 1], [48, 34, 1], [36, 46, 1], [-46, 44, 1]], '#6fa3b4', { lift: 2.6, edge: 0.9 });
      h.on(h.path(h.outline([[-46, -34, 1], [36, -33, 1], [36, 46, 1], [-46, 44, 1]], { cut: 0 })), () => toasted(h.at(-5, 6, 1, -4), false, 0.7));
      h.piece([[-46, -34, 1], [36, -33, 1], [36, 46, 1], [-46, 44, 1]], '#dceef0', { a: 0.42, lift: 0, edge: 0.8, tex: 'chalk' });
      h.piece([[-46, -34, 1], [-34, -48, 1], [48, -46, 1], [36, -33, 1]], '#eef6f0', { a: 0.9, lift: 0, edge: 0.8, tex: 'chalk' });
      h.piece([[36, -33, 1], [48, -46, 1], [48, 34, 1], [36, 46, 1]], ICE, { a: 0.8, lift: 0, edge: 0.6, v: 0.2, tex: 'chalk' });
      h.flat([[-38, 14, 1], [-36, -14, 1], [-18, -26, 1], [-30, -8, 1]], LILY, { a: 0.85 });
      h.flat([[-26, 20, 1], [-26, 8, 1], [-21, 2, 1], [-22, 16, 1]], LILY, { a: 0.7 });
    }
  };
  PIC.hail = {
    box: [-57, -53, 54, 57],
    at: 0.036,
    fn(h) {
      const p = h.piece([[-44, 4], [-32, -34], [2, -44], [38, -28], [45, 8], [26, 38], [-14, 42]], '#dfeeee', { lift: 2.4, edge: 1 });
      shade(h, p, [[-60, -30], [-20, 6], [10, 22], [50, 26], [40, 60], [-60, 60]], '#a9d0d8', -0.1);
    }
  };
  PIC.petal = {
    box: [-46, -54, 43, 55],
    at: 0.034,
    fn(h, i, m) {
      const col = { storm: '#8ba3d6', frost: LILY, ember: '#df7634', moon: '#c4b7df', gold: '#e7b53b', moss: '#f0dcc0' }[m],
        p = h.piece([[0, 46, 1], [-32, 16], [-34, -22], [i ? -10 : -16, -46], [0, i ? -48 : -32], [i ? 10 : 16, -46], [34, -22], [32, 16]], col, { lift: 2 });
      shade(h, p, [[0, 46, 1], [-3, 6], [0, -34], [-60, -50], [-60, 40]], col);
    }
  };
  // A coin. There is a fly on it, because that is what money is here.
  PIC.coin = { box: [-54, -53, 53, 55], at: 0.062, fn: (h, i, m) => money(h, 0, 0, 1, m) };
  // Somebody has put it up on your lily pad, to be on the safe side.
  PIC.rod = {
    box: [-23, -240, 22, 10],
    at: 0.3,
    fn(h) {
      const D = '#a8701f';
      h.piece([[-20, -6], [-12, -12], [12, -12], [20, -5], [15, 4], [-15, 5]], D, { lift: 2 });
      h.piece(band([[0, -6], [1, -100], [0, -200]], [8, 6.4, 5]), GOLD, { lift: 1.6 });
      for (const [y, r] of [[-70, 9], [-140, 11]]) {
        const p = h.piece(ell(0, y, r, r, 0, 12), '#f0cf7a', { lift: 1.6 });
        shade(h, p, [[-20, y - 4], [0, y + 3], [20, y + 5], [20, y + 20], [-20, y + 20]], GOLD, -0.3);
      }
      h.piece([[0, -238, 1], [8, -196, 1], [-8, -196, 1]], '#f0cf7a', { lift: 1.2 });
      h.piece(ell(0, -192, 11, 9, 0, 12), GOLD, { lift: 1.6 });
    }
  };

  // Fire: three sheets, and four ways of standing there
  PIC.flame = {
    box: [[-38, -115, 38, 12], [-38, -107, 37, 12], [-38, -121, 39, 12], [-37, -103, 38, 12]],
    at: 0.13,
    fn(h, i, m) {
      const [tx, ty, side] = [[6, -112, -22], [-10, -104, 18], [2, -118, -26], [12, -100, 24]][i],
        lick = (k, dy, col, o) =>
          h.piece(
            [
              [0, 7 + dy],
              [-25 * k, 2 + dy],
              [-34 * k, -18 * k + dy],
              [-28 * k, -42 * k + dy],
              [(-17 + side * 0.24) * k, -66 * k + dy],
              [tx * k, ty * k + dy, 1],
              [(14 + side * 0.3) * k, -66 * k + dy],
              [19 * k, -50 * k + dy, 1],
              [(31 - side * 0.22) * k, -75 * k + dy, 1],
              [36 * k, -36 * k + dy],
              [30 * k, -9 * k + dy],
              [16 * k, 4 + dy]
            ],
            col,
            o
          );
      HEAT[m].forEach((col, j) => lick([1, 0.68, 0.38][j], j, col, { lift: [2, 1.4, 1][j], edge: 0.6, v: j ? 0.1 : 0, tk: 0.4 }));
    }
  };

  /* ---------- what grows ---------- */
  PIC.bloom = {
    box: [[-40, -116, 45, 7], [-40, -104, 37, 7], [-40, -106, 51, 7]],
    at: 0.17,
    fn(h, i, m) {
      const G = GREEN[m],
        col = G.petal[i],
        [x, y] = [[4, -76], [-8, -84], [10, -66]][i];
      leaf(h, 0, 2, -37, -27, 9, G.leaf, { v: -0.3, bow: 0.1 });
      strip(h, [[0, 4], [i ? 8 : -6, y * 0.5], [x, y]], [5.6, 4.4, 4], G.leaf, { v: -0.1 });
      leaf(h, 1, 1, 35, -36, 9, G.leaf, { v: 0.2, bow: -0.1 });
      if (i === 1) {
        // a bell
        const b = h.at(x, y, 1, -14);
        const p = b.piece([[-7, -14], [-18, -2], [-23, 16], [-32, 28, 1], [-13, 21, 1], [0, 31, 1], [13, 21, 1], [32, 27, 1], [23, 15], [18, -2], [7, -14]], col, { lift: 2.2 });
        shade(b, p, [[-40, -20], [-8, -18], [-10, 8], [-4, 40], [-40, 40]], col);
        b.piece(ell(0, -13, 7, 5, 0, 9), G.leaf, { lift: 1 });
        return;
      }
      const n = i ? 5 : 9,
        r = i ? 24 : 27;
      round(n, (a, j) => {
        const q = h.at(x, y, 1, a / RAD + 12);
        i ? q.piece([[-5, -4], [-16, -20], [-10, -36], [0, -33], [11, -37], [16, -20], [5, -4]], col, { lift: 1.5, v: j % 2 ? -0.18 : 0.12 }) : q.piece([[-3, -4], [-7, -20], [-3, -r - 11], [4, -r - 10], [7, -18], [3, -4]], col, { lift: 1.3, v: [0.1, -0.24, 0.2][j % 3] });
      });
      const e = h.piece(ell(x, y, 10.5, 10, 0, 11), G.eye, { lift: 1.6 });
      shade(h, e, [[x - 20, y - 4], [x, y + 3], [x + 20, y + 5], [x + 20, y + 20], [x - 20, y + 20]], G.eye);
    }
  };
  PIC.green = {
    box: [[-43, -68, 44, 9], [-42, -88, 47, 7], [-43, -72, 45, 7], [-36, -96, 39, 7]],
    at: 0.16,
    fn(h, i, m) {
      const col = GREEN[m].leaf;
      if (i === 0) {
        // two leaves, and all of life before it
        strip(h, [[0, 5], [6, -18], [0, -36]], [6, 5, 4.4], col, { v: -0.2 });
        leaf(h, 1, -33, -41, -61, 14, col, { v: -0.12, bow: 0.12 });
        leaf(h, -1, -33, 42, -57, 14, col, { v: 0.35, bow: -0.12 });
      } else if (i === 1) {
        // ferns, before they have made up their minds
        leaf(h, 0, 3, -35, -15, 6, col, { v: -0.4 });
        for (const [x, y, r, d, w] of [[-14, -46, 13, -1, 6.6], [12, -68, 17, 1, 7.6]]) {
          const line = [[x * 0.2, 4], [x * 0.24, y * 0.5]];
          for (let j = 0; j <= 9; j++) {
            const t = j / 9,
              a = (d > 0 ? Math.PI : 0) + d * t * TAU * 1.12,
              q = r * (1 - 0.7 * t);
            line.push([x + d * r + Math.cos(a) * q, y + Math.sin(a) * q]);
          }
          strip(h, line, [w, w, w * 0.9, w * 0.6], col, { v: d * 0.2, lift: 1.5 });
        }
        leaf(h, 0, 3, 33, -21, 6, col, { v: 0 });
      } else if (i === 2) {
        for (const [x, y, k, v] of [[-22, -40, 0.9, -0.2], [22, -50, 1, 0.3], [0, -25, 0.75, 0.05]]) {
          strip(h, [[0, 4], [x * 0.42, y * 0.5], [x, y]], 4.4, col, { v: -0.3 });
          for (let j = 0; j < 3; j++) {
            const a = (j / 3) * TAU - Math.PI / 2;
            h.piece(ell(x + Math.cos(a) * 11 * k, y + Math.sin(a) * 10 * k, 11.5 * k, 10 * k, 0, 9), col, { lift: 1.3, v: v + [0.2, -0.05, -0.2][j] });
          }
        }
      } else [[-31, -52, 6], [36, -46, 5.4], [-14, -79, 6.6], [22, -70, 6.4], [4, -94, 7]].forEach(([x, y, w], j) => leaf(h, x * 0.26, 4, x, y, w, col, { v: [-0.45, -0.1, -0.15, 0.3, 0.12][j], bow: x > 0 ? 0.12 : -0.12 }));
    }
  };
  // Some people call them toadstools. Nobody here has ever sat on one.
  PIC.shroom = {
    box: [[-43, -82, 46, 11], [-50, -74, 58, 11]],
    at: 0.15,
    fn(h, i, m) {
      const cap = GREEN[m].cap,
        one = (x, k, turn, w) => {
          const q = h.at(x, 0, k, turn);
          const s = q.piece([[-10, 5], [-7, -18], [-9, -44, 1], [9, -44, 1], [7, -18], [12, 4]], '#eadfc0', { lift: 1.6 });
          shade(q, s, [[-20, -30], [-1, -26], [-2, 10], [-20, 10]], '#eadfc0', -0.3);
          const p = q.piece([[-39, -38, 1], [-32, -60], [-14, -74], [10, -75], [30, -62], [39, -38, 1], [16, -31], [-14, -30]], cap, { lift: 2.4, edge: 0.9 });
          q.on(p, () => {
            q.flat([[-50, -58], [-26, -46], [0, -42], [46, -46], [50, -20], [-50, -20]], cap, { v: -0.45 });
            for (const [a, b, r] of w) q.dab(a, b, r, r * 0.8, 0, LILY, { lift: 0.6, edge: 0.4 });
          });
        };
      if (i) {
        one(-19, 0.62, -8, [[-12, -56, 8], [12, -60, 6.6]]);
        one(15, 0.94, 5, [[-18, -52, 7.6], [4, -63, 6.4], [21, -50, 7]]);
      } else one(0, 1.05, 3, [[-17, -55, 7.6], [6, -64, 6.4], [21, -49, 6.8], [-1, -45, 4.6]]);
    }
  };
  // The one thing that grows only there.
  PIC.rare = {
    box: { storm: [-49, -133, 51, 7], frost: [-43, -116, 47, 7], ember: [-44, -128, 43, 14], moon: [-48, -133, 51, 7], gold: [-52, -131, 53, 8], moss: [-48, -134, 47, 10] },
    at: 0.18,
    fn(h, i, m) {
      const G = GREEN[m].leaf;
      ({
        // it likes it wet
        storm() {
          leaf(h, 0, 4, -46, -58, 7, G, { v: -0.35, bow: -0.1 });
          for (const [x, y, v] of [[-16, -92, -0.15], [18, -116, 0.2]]) {
            strip(h, [[x * 0.1, 4], [x * 0.4, y * 0.5], [x, y - 14]], [5, 4.4, 2.6], G, { v });
            const p = h.piece([[x - 8, y], [x, y - 5], [x + 8, y], [x + 8.6, y + 36], [x, y + 42], [x - 8.6, y + 36]], '#8a5636', { lift: 1.8, v });
            shade(h, p, [[x - 20, y - 10], [x - 3, y - 6], [x - 2, y + 50], [x - 20, y + 50]], '#8a5636');
          }
          leaf(h, 2, 4, 48, -66, 7, G, { v: 0.2, bow: 0.1 });
        },
        // a snowdrop, or two
        frost() {
          leaf(h, 0, 4, -31, -62, 7, G, { v: -0.3 });
          leaf(h, 2, 4, 35, -52, 7, G, { v: 0.1 });
          for (const [x, y, d] of [[-20, -84, -1], [24, -104, 1]]) {
            strip(h, [[0, 4], [x * 0.24, y * 0.62], [x * 0.52, y - 9], [x, y - 2]], [5, 4.4, 3.6, 3], G, { v: d * 0.2 });
            for (const a of [-28, 28, 0]) h.at(x, y, 1, a - d * 6).piece([[-3, 0], [-9, 16], [0, 36, 1], [9, 16], [3, 0]], LILY, { lift: 1.4, v: a < 0 ? -0.3 : a ? 0 : 0.2 });
            h.piece(ell(x, y, 6.4, 6, 0, 9), G, { lift: 1 });
          }
        },
        // hot
        ember() {
          strip(h, [[0, 4], [9, -46], [2, -94]], [6.4, 5.4, 4], G, { v: -0.2 });
          for (const [x, y, a, b, v] of [[0, -56, -41, -78, -0.35], [0, -74, 41, -96, 0.25], [2, -92, -16, -126, 0], [2, -34, 37, -48, 0]]) leaf(h, x, y, a, b, 8, G, { v });
          for (const [x, y, d] of [[-20, -58, -1], [23, -70, 1], [9, -30, 1]]) {
            const p = h.piece([[x - 7, y, 1], [x - 7, y + 18], [x + d * 12, y + 41, 1], [x + 10, y + 18], [x + 7, y, 1]], '#cf3b22', { lift: 1.8, v: 0.1 });
            shade(h, p, [[x - 20, y - 4], [x - 1, y], [x + 1, y + 20], [x + d * 12, y + 44], [x - 20, y + 44]], '#cf3b22');
            h.piece(ell(x, y - 1, 8, 4.4, 0, 9), G, { lift: 1 });
          }
        },
        // it opens at night, for the moths, who are never on time
        moon() {
          leaf(h, 0, 2, -45, -37, 12, G, { v: -0.3 });
          leaf(h, 0, 2, 43, -31, 12, G, { v: 0.1 });
          strip(h, [[0, 4], [-6, -36], [4, -76]], [6, 5, 4.4], G);
          round(5, (a, j) => {
            const q = h.at(4, -84, 1, a / RAD);
            const p = q.piece([[-3, -2], [-20, -22], [-12, -42], [0, -47, 1], [12, -42], [20, -22], [3, -2]], '#eee7ee', { lift: 1.6, v: [0.2, 0, -0.35, -0.3, 0.05][j] });
            q.on(p, () => q.flat([[-2, -4, 1], [0, -38, 1], [2, -4, 1]], '#a69acb', { cut: 0 }));
          });
          h.piece(ell(4, -84, 8.6, 8.4, 0, 10), STRAW, { lift: 1.4 });
        },
        // money does not grow on trees. It is a shrub
        gold() {
          for (const [x, y] of [[-34, -52], [36, -60], [-22, -88], [26, -98], [0, -114]]) strip(h, [[0, -20], [x * 0.3, y * 0.72], [x, y]], [4.6, 3], BARK);
          strip(h, [[0, 5], [-5, -50], [0, -92]], [8, 6, 4], BARK, { v: 0.1 });
          leaf(h, -1, -40, -26, -30, 6, G, { v: -0.2 });
          leaf(h, 1, -52, 24, -42, 6, G, { v: 0.2 });
          for (const [x, y] of [[-34, -52], [36, -60], [-22, -88], [26, -98], [0, -114], [2, -68]]) money(h, x, y, 0.3, 'gold');
        },
        // it has got a mouth, and it is open. Flies are advised to keep to the path
        moss() {
          leaf(h, 0, 2, -45, -31, 11, G, { v: -0.35 });
          leaf(h, 0, 2, 45, -27, 11, G, { v: 0 });
          const J = '#9dbb52';
          h.piece([[-20, -94, 1], [-27, -116], [-8, -131], [18, -127], [31, -106, 1], [8, -112]], '#bccf68', { lift: 2, v: -0.1 });
          const p = h.piece([[-4, 5], [-20, -20], [-25, -58], [-22, -92, 1], [4, -84], [28, -94, 1], [28, -56], [18, -18], [6, 5]], J, { lift: 2.4, v: 0.1 });
          h.on(p, () => {
            h.flat([[-40, -100], [-10, -90], [-12, -40], [0, 10], [-40, 10]], J, { v: -0.42 });
            for (const d of [-9, 4, 15]) h.slit([[d * 0.5, -14], [d * 1.2, -44], [d * 1.25, -74]], 2.6, '#a5492c');
          });
          h.piece([[-24, -92, 1], [-10, -99], [14, -100], [30, -94, 1], [14, -84], [-10, -83]], '#5a2a1f', { lift: 0.8, edge: 0.9, ek: 0.5 });
        }
      })[m]();
    }
  };
  // The leaf of something that has been told not to grow any further, and half of a palm.
  PIC.big = {
    box: [[-92, -192, 90, 11], [-55, -183, 71, 12]],
    at: 0.24,
    fn(h, i, m) {
      const G = GREEN[m].leaf;
      if (i) {
        const at = k => [Math.sin(k * 1.5) * 46 - 18, -178 * Math.sin(k * 1.35)];
        for (let j = 9; j > 0; j--) {
          const k = j / 9,
            [x, y] = at(k),
            l = 68 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.86 + 0.2);
          leaf(h, x, y, x - l * 0.88, y + l * (0.5 - k * 0.7), 7.4, G, { v: -0.42 + 0.1 * (j % 2), bow: -0.1 });
          leaf(h, x, y, x + l * 0.82, y + l * (0.62 - k * 0.35), 7.4, G, { v: 0.12 + 0.14 * (j % 2), bow: 0.1 });
        }
        return void strip(h, [[-18, 8], ...[0.2, 0.4, 0.6, 0.8, 1].map(at)], [7, 5, 2.4], G, { v: 0.5, lift: 1.4 });
      }
      // one with holes in it, that somebody has paid extra for
      strip(h, [[0, 8], [2, -20], [0, -50]], [8, 7], G, { v: -0.2 });
      // five fingers on either side: where one of them starts, how far it goes, and where it is on its way there
      const half = d => {
          const L = [];
          for (const [y, x1, y1, w] of [[-40, 66, -34, 17], [-68, 86, -70, 17], [-98, 88, -106, 16], [-126, 74, -139, 15], [-152, 44, -166, 13]]) {
            const x0 = 26 - (y < -140 ? 10 : 0);
            L.push([d * x0, y + w * 0.62, 1], [d * lerp(x0, x1, 0.55), lerp(y, y1, 0.5) + w * 0.86], [d * x1 * 0.95, y1 + w * 0.5], [d * x1, y1 - w * 0.2, 1], [d * lerp(x0, x1, 0.6), lerp(y, y1, 0.8) - w * 0.62], [d * (x0 + 4), y - w * 0.5]);
          }
          return L;
        },
        R = half(1),
        hole = (x, y, a) => ell(x, y, 4.2, 8.4, a, 9),
        p = h.piece(holed([[0, -26, 1], ...R, [0, -190, 1], ...half(-1).reverse()], hole(-19, -84, 38), hole(20, -86, -38), hole(-18, -114, 34), hole(19, -115, -34)), G, { lift: 3, edge: 0.9 });
      h.on(p, () => {
        h.flat([[0, -10, 1], [2, -100], [0, -195, 1], [-120, -195, 1], [-120, 0, 1]], G, { v: -0.55 });
        for (const [y, x, y1] of [[-46, 56, -37], [-74, 76, -73], [-104, 78, -109], [-132, 64, -142]]) for (const d of [-1, 1]) h.flat(band([[0, y + 7], [d * x * 0.5, lerp(y, y1, 0.5) + 2], [d * x, y1]], [3.4, 2.4, 0.8]), G, { v: d < 0 ? 0.1 : 0.75 });
        h.flat(band([[0, -20], [1, -110], [0, -184]], [5, 3.8, 1.4]), G, { v: 0.8 });
      });
    }
  };
  // Hanging in from the top, and at the end of it a flower.
  PIC.vine = {
    box: [[-35, -9, 41, 247], [-42, -9, 43, 183]],
    at: 0.18,
    fn(h, i, m) {
      const { leaf: G, petal, eye } = GREEN[m],
        far = i ? 150 : 214,
        n = i ? 7 : 10,
        at = k => [Math.sin(k * 4 + i) * 12, k * far],
        [x, y] = at(1);
      strip(h, [[at(0)[0], -8], ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(at)], [6, 5, 4], G, { v: -0.35 });
      for (let j = 1; j < n; j++) {
        const [a, b] = at(j / n),
          d = j & 1 ? 1 : -1;
        leaf(h, a, b, a + d * 28, b + 14 + (j % 3) * 3, 8, G, { v: d > 0 ? 0.2 : -0.25, bow: d * 0.12 });
      }
      round(5, (a, j) => h.at(x, y + 6, 1, a / RAD + 20).piece([[-3, -2], [-11, -12], [-6, -23], [6, -23], [11, -12], [3, -2]], petal[i ? 1 : 0], { lift: 1.4, v: j % 2 ? -0.2 : 0.1 }));
      h.piece(ell(x, y + 6, 6.6, 6.4, 0, 9), eye, { lift: 1.2 });
    }
  };
  // A piece of the bank, once it has let itself go.
  PIC.turf = {
    box: [-65, -44, 67, 19],
    at: 0.22,
    fn(h, i, m) {
      const { leaf: G, petal } = GREEN[m],
        r = n => hash(n + i * 53, 9),
        hump = (dy, k, s) => [[-61, 16, 1], ...Array.from({ length: 7 }, (_, j) => [-60 + j * 20, dy - (j % 2 ? 10 + r(j + s) * 9 : r(j + s) * 5) * k]), [61, 16, 1]];
      h.piece(hump(-6, 1, 0), G, { v: -0.55, lift: 1.2 });
      for (let j = 0; j < 9; j++) {
        const x = -54 + j * 13 + r(j + 20) * 6;
        leaf(h, x, 8, x + (r(j + 30) - 0.5) * 20, -14 - r(j + 40) * 28, 3.6, G, { v: r(j + 50) * 0.7 - 0.45, lift: 0.8, bare: 1 });
      }
      h.piece(hump(4, 0.7, 60), G, { v: 0.05, lift: 1.4 });
      for (let j = 0; j < 4; j++) h.dab(-44 + j * 28 + r(j + 70) * 12, 7 + r(j + 80) * 4, 3.6, 3, 0, j % 2 ? petal[j % 3] : G, { v: j % 2 ? 0 : 0.5, lift: 0.5 });
    }
  };
  // It does grow on trees after all.
  PIC.tree = {
    box: [-90, -199, 89, 10],
    at: 0.22,
    fn(h) {
      const G = '#6f8f34',
        T = '#8f5d38',
        crown = (dx, dy, k, list) => many(...list.map(([x, y, z]) => ell(x + dx, y + dy, z * k, z * k * 0.96, 0, 16))),
        ALL = [[-52, -104, 34], [50, -108, 35], [-28, -144, 37], [30, -148, 36], [0, -112, 40], [2, -168, 25]];
      const t = h.piece([[-24, 7, 1], [-10, -20], [-11, -62], [-26, -78], [-41, -92, 1], [-31, -101, 1], [-14, -84], [-2, -79, 1], [14, -90], [32, -113, 1], [42, -104, 1], [20, -80], [12, -58], [11, -18], [27, 7, 1], [2, -3]], T, { lift: 2 });
      shade(h, t, [[-60, -110], [-3, -70], [0, -40], [-4, 10], [-60, 10]], T);
      h.piece(crown(0, 0, 1, ALL), G, { v: -0.35, lift: 3 });
      h.piece(crown(7, -9, 0.84, ALL.filter((_, j) => j !== 4)), G, { v: 0.1, lift: 2 });
      h.piece(crown(12, -14, 0.56, [ALL[1], ALL[3], ALL[5]]), G, { v: 0.5, lift: 1.4 });
      for (const [x, y, k] of [[-58, -96, 0.27], [-34, -124, 0.25], [-62, -122, 0.2], [-10, -98, 0.26], [-24, -156, 0.25], [2, -132, 0.29], [22, -168, 0.24], [30, -110, 0.27], [58, -122, 0.25], [48, -92, 0.22], [44, -148, 0.24], [0, -184, 0.21]]) money(h, x, y, k, 'gold');
    }
  };

  /* ---------- ice ---------- */
  // Tracing paper, folded into a stone: whoever is inside is painted by the pond itself, and one sees them through it. How it is cut says whose it is.
  const PANE = { storm: ['#c4dbe6', '#6f94b4'], frost: ['#dcedee', '#6fa3b4'], ember: ['#efb474', '#a8442a'], moon: ['#dcd2e6', '#8279b0'], gold: ['#f0cc68', '#b0761f'], moss: ['#d6e8d8', '#6f9f8c'] };
  PIC.crystal = {
    box: { storm: [-79, -70, 49, 67], frost: [[-78, -77, 78, 78], [-65, -67, 65, 67], [-80, -79, 80, 80]], ember: [-48, -70, 49, 67], moon: [-48, -70, 49, 67], gold: [-55, -61, 53, 63], moss: [-79, -79, 78, 80] },
    at: 0.12,
    fn(h, i, m) {
      const [pane, dark] = PANE[m];
      if (m === 'moss') {
        // a flower: six petals of ice
        round(6, (a, j) => {
          const q = h.at(0, 0, 1, a / RAD + i * 11),
            p = q.piece([[-9, -20], [-24, -44], [-13, -68], [0, -76, 1], [13, -68], [24, -44], [9, -20]], pane, { a: 0.78, lift: 1.4, v: [0.3, 0.1, -0.25, -0.35, -0.1, 0.2][j], tex: 'chalk' });
          q.on(p, () => q.flat([[-1.6, -26, 1], [0, -64, 1], [1.6, -26, 1]], LILY, { cut: 0, a: 0.8 }));
        });
        h.piece(ell(0, 0, 37, 36, 0, 13), pane, { a: 0.46, lift: 1.2, edge: 1, tex: 'chalk' });
        return void h.flat([[-22, 8, 1], [-24, -10], [-8, -26, 1], [-15, -8]], LILY, { a: 0.7 });
      }
      let A = [
        [[-4, -66], [30, -46], [44, 4], [26, 52], [-12, 62], [-42, 26], [-38, -34]],
        [[6, -64], [38, -28], [40, 26], [10, 62], [-28, 50], [-44, 2], [-28, -48]],
        [[-14, -62], [22, -60], [46, -16], [34, 38], [-2, 62], [-38, 40], [-44, -20]]
      ][i];
      if (m === 'gold') A = [[-28, -58], [28, -57], [50, -32], [49, 32], [28, 58], [-28, 57], [-50, 32], [-49, -32]]; // cut like something that is kept in a bank
      // as cold as it gets: it has grown points
      if (m === 'frost') round(8, (a, j) => h.at(0, 0, 1, a / RAD + 14 + i * 40).piece([[-15, -34, 1], [0, j & 1 ? -62 : -77, 1], [15, -34, 1]], '#cfe6ea', { lift: 1.4, v: [0.4, 0.2, -0.1, -0.4, -0.5, -0.3, 0, 0.3][j] }));
      // the wind has been at it: icicles, and all of them sideways
      if (m === 'storm') for (const [y, l] of [[-34, 26], [-10, 34], [16, 30], [38, 22]]) h.piece([[-24, y - 9, 1], [-42 - l, y + 7, 1], [-24, y + 10, 1]], '#cfe2ea', { lift: 1.2, v: y > 0 ? -0.2 : 0.1 });
      const k = m === 'gold' ? 0.66 : 0.56,
        n = A.length,
        B = A.map(([x, y]) => [x * k + 2, y * k - 3, 1]),
        whole = A.map(q => [...q, 1]);
      h.piece(whole, pane, { a: 0.36, lift: 2.2, edge: 1.1, cut: 0, tex: 'chalk' });
      A.forEach((a, j) => {
        const b = A[(j + 1) % n],
          up = ((a[0] + b[0]) * 0.75 - (a[1] + b[1])) / 130; // the lamp is at the upper right
        h.flat([[...a, 1], [...b, 1], B[(j + 1) % n], B[j]], up > 0 ? both(pane, LILY, clamp(up * 0.8)) : both(pane, dark, clamp(-up * 1.1)), { a: 0.5 + 0.2 * Math.abs(up), cut: 0, tex: 'chalk' });
      });
      // a thin lit edge where it has been folded
      h.piece(holed(B.map(([x, y]) => [x * 1.03, y * 1.03, 1]), B.map(([x, y]) => [x * 0.955, y * 0.955, 1])), LILY, { a: 0.85, lift: 0, edge: 0, cut: 0 });
      if (m === 'ember') h.flat([[-10, 22], [-15, 6], [-4, -6, 1], [0, 2], [8, -12, 1], [15, 8], [8, 22]], '#ee9032', { a: 0.5 }); // something in there has not gone out
      h.flat([[-27, 10, 1], [-25, -18, 1], [-10, -36, 1], [-18, -12, 1]], LILY, { a: 0.8 });
      if (m === 'moon') for (const [x, y, z] of [[24, 24, 12], [-18, 38, 7], [18, -32, 7]]) h.flat(star(x, y, z), '#fbf5e4', { cut: 0 });
    }
  };
  const star = (x, y, r, slim = 0.24) => round(8, (a, i) => [x + Math.sin(a) * (i & 1 ? r * slim : r), y - Math.cos(a) * (i & 1 ? r * slim : r), 1]);
  PIC.shard = {
    box: [[-49, -54, 49, 40], [-42, -36, 46, 53], [-34, -53, 34, 53]],
    at: 0.05,
    fn(h, i, m) {
      const [pane, dark] = PANE[m],
        p = h.piece([[[-40, 30, 1], [4, -46, 1], [42, 22, 1]], [[-34, -30, 1], [40, -12, 1], [-6, 44, 1]], [[-20, -46, 1], [26, -30, 1], [16, 44, 1], [-26, 26, 1]]][i], pane, { lift: 2, edge: 1.2, cut: 0, v: 0.2 });
      h.on(p, () => h.flat([[[-40, 30, 1], [4, -46, 1], [-2, 10, 1], [42, 22, 1], [0, 60, 1]], [[-34, -30, 1], [2, -8, 1], [-6, 44, 1], [-60, 20, 1]], [[-20, -46, 1], [0, -4, 1], [16, 44, 1], [-60, 40, 1]]][i], both(pane, dark, 0.5), { cut: 0 }));
    }
  };
  PIC.flake = {
    box: [[-57, -53, 54, 56], [-45, -41, 43, 46]],
    at: 0.03,
    fn(h, i) {
      if (i) return void h.piece(ell(0, 0, 34, 33, 0, 9), LILY, { lift: 2 });
      const arm = a => band([[Math.cos(a) * 46, Math.sin(a) * 46], [-Math.cos(a) * 46, -Math.sin(a) * 46]], 11);
      h.piece(many(...[0.2, 0.2 + TAU / 6, 0.2 + TAU / 3].map(arm)), LILY, { lift: 2, cut: 0 });
    }
  };

  /* ---------- what is left afterwards ---------- */
  PIC.cinder = {
    box: [-45, -45, 46, 48],
    at: 0.042,
    fn(h) {
      h.piece([[-34, 6], [-22, -30], [10, -38], [38, -10], [28, 28], [-10, 36]], '#4a2a22', { lift: 2.4 });
      h.piece([[-20, 6], [-8, -20], [12, -24], [24, -4], [12, 17], [-8, 20]], '#df7430', { lift: 0.8 });
      h.dab(4, -5, 9, 8, 0, '#f6dc92');
    }
  };
  PIC.meringue = {
    // sponge, ice, and a hat that has seen a flame
    box: [-60, -86, 58, 43],
    at: 0.07,
    fn(h) {
      const s = h.piece([[-45, 4, 1], [-38, 26], [-20, 32], [22, 32], [38, 25], [45, 4, 1]], '#c08a4a', { lift: 2.4 });
      shade(h, s, [[-60, 0], [-20, 14], [20, 22], [60, 22], [60, 50], [-60, 50]], '#c08a4a');
      h.piece([[-50, 9], [-50, -12], [-34, -27], [0, -31], [35, -26], [51, -11], [49, 9], [0, 15]], LILY, { lift: 1.6, v: -0.25 });
      h.piece([[-33, -18], [-31, -42], [-9, -54], [16, -52], [33, -40], [35, -20], [0, -12]], LILY, { lift: 1.6, v: 0 });
      h.piece([[-15, -42], [-10, -58], [5, -80, 1], [13, -57], [18, -44], [2, -38]], LILY, { lift: 1.4, v: 0.3 });
      for (const [x, y, r] of [[5, -70, 5], [-25, -39, 7], [27, -37, 6.4], [-42, -9, 6], [41, -9, 6]]) h.dab(x, y, r, r * 0.6, x > 0 ? 25 : -25, '#d3934e');
    }
  };
  PIC.candle = {
    // on a leaf, because it has to get home by itself
    box: [-68, -56, 67, 32],
    at: 0.082,
    fn(h) {
      const G = '#4f8463',
        p = h.piece([[-62, 6], [-46, -5], [-8, -10], [36, -8], [62, 2, 1], [16, 6, 1], [58, 13, 1], [24, 22], [-24, 23], [-54, 15]], G, { lift: 2.4 });
      shade(h, p, [[-80, 4], [-20, 13], [40, 16], [40, 40], [-80, 40]], G);
      const w = h.piece([[-17, -36, 1], [-17, 0], [0, 7], [17, 0], [17, -36, 1]], LILY, { lift: 2, v: 0.1 });
      shade(h, w, [[-30, -40], [-5, -30], [-6, 20], [-30, 20]], LILY, -0.35);
      h.piece([[-17, -37], [-8, -43], [9, -43], [17, -37], [12, -31], [9, -18], [5, -30], [-6, -30], [-9, -23], [-13, -31]], '#fbf5e4', { lift: 0.8 });
      strip(h, [[0, -37], [1, -51]], 4, '#26333f', { lift: 0.6 });
    }
  };
  PIC.toast = {
    box: [-61, -58, 57, 57],
    at: 0.072,
    fn(h) {
      const slice = k => [[-36 * k, 49 * k, 1], [-39 * k, -6 * k, 1], [-53 * k, -26 * k], [-42 * k, -48 * k], [-18 * k, -51 * k], [0, -55 * k], [20 * k, -51 * k], [43 * k, -47 * k], [53 * k, -25 * k], [39 * k, -6 * k, 1], [37 * k, 48 * k, 1], [0, 52 * k]];
      h.piece(slice(1), '#a4602c', { lift: 2.6 });
      const p = h.piece(slice(0.82), '#e6b566', { lift: 0.8 });
      h.on(p, () => {
        h.flat([[-60, -20], [-22, 8], [-6, 40], [30, 60], [-60, 60]], '#e6b566', { v: -0.32 });
        bug(h, 0, 0, 1.05, '#8a5428'); // where other people have a face
      });
    }
  };
  PIC.drop = {
    // it is going up, so the tail of it is underneath
    box: [-44, -46, 41, 70],
    at: 0.03,
    fn(h) {
      const p = h.piece([[0, 56, 1], [-12, 28], [-32, 6], [-28, -26], [0, -39], [28, -26], [32, 6], [12, 28]], '#9fcbd6', { lift: 2.2 });
      shade(h, p, [[-60, -30], [-10, 0], [2, 60], [-60, 60]], '#5a938a', 0);
    }
  };
  PIC.leaf = {
    box: [-38, -62, 36, 71],
    at: 0.05,
    fn(h, i) {
      const col = i ? '#d98a2e' : '#e2bb4c',
        p = h.piece([[0, -56, 1], [24, -26], [29, 6], [14, 32], [3, 42, 1], [3, 60, 1], [-3, 60, 1], [-3, 42, 1], [-14, 32], [-29, 6], [-24, -26]], col, { lift: 2.2 });
      shade(h, p, [[0, -60, 1], [1, 0], [0, 64, 1], [-60, 64, 1], [-60, -60, 1]], col);
      h.slit([[0, 44], [1, 0], [0, -40]], 3.4, col, -0.8);
    }
  };

  /* ---------- something large and round ---------- */
  // What is in the middle of the ball, under all those flies. It is cut from a large sheet, and what goes round it is laid on.
  const disc = ell(0, 0, 50, 50, 0, 30),
    BALL = {
      // a night with clouds in it
      storm(h, p) {
        h.on(p, () => {
          for (const [y, x, l, v] of [[-26, 6, 46, 0.1], [2, -14, 58, 0.3], [25, 10, 42, 0]])
            h.piece([[x - l, y + 7], [x - l * 0.7, y - 1], [x - l * 0.4, y - 7], [x - l * 0.05, y - 5], [x + l * 0.2, y - 10], [x + l * 0.6, y - 4], [x + l, y + 5], [x + l * 0.3, y + 8], [x - l * 0.4, y + 9]], '#5d7199', { lift: 1.4, v });
        });
      },
      frost(h, p) {
        h.on(p, () => {
          for (const [y, w, v] of [[-25, 9, 0.4], [-2, 12, 0.5], [22, 9, 0.2]]) h.piece(band([[-56, y + 8], [-24, y - 5], [4, y + 3], [30, y + 5], [56, y - 7]], [w * 0.5, w, w * 1.2, w * 0.6]), '#dcedee', { lift: 1, v });
        });
      },
      // the crust of it has cracked, and there is more underneath
      ember(h, p) {
        h.on(p, () => {
          h.flat(ell(0, 0, 36, 36, 0, 14), '#f2b64e');
          for (const [i, a] of [[[-60, -14], [-54, -56], [-8, -56], [0, -26], [-14, -8]], [[6, -60], [5, -28], [20, -14], [60, -20], [60, -60]], [[-60, -6], [-16, -1], [-7, 17], [-14, 60], [-60, 60]], [[-8, -5], [3, -22], [18, -8], [60, -14], [60, 12], [22, 20], [0, 14]], [[-3, 21], [20, 26], [60, 18], [60, 60], [-8, 60]]].entries()) h.piece(a.map((q, j) => [...q, ...(j % 2 ? [] : [1])]), '#a63a22', { lift: 1.4, v: [0, 0.3, -0.45, 0.05, -0.3][i], edge: 0.8 });
        });
      },
      // a pearl, and not the Moon: there is only one of that, and you have to work for it
      moon(h, p) {
        h.on(p, () => {
          for (const [y, w, col] of [[-22, 12, '#fbf5ec'], [5, 15, '#d5dbe8'], [29, 11, '#e2d2dc']]) h.flat(band([[-56, y + 6], [-20, y - 6], [18, y + 7], [56, y - 5]], [w * 0.4, w, w, w * 0.5]), col);
          h.piece([[-34, -10, 1], [-30, -26], [-12, -38, 1], [-20, -22]], '#fbf5ec', { lift: 0.8 });
        });
      },
      gold(h, p) {
        h.on(p, () => {
          for (const [y, w] of [[-27, 6], [-6, 9], [16, 7], [35, 6]]) h.flat(band([[-56, y], [-10, y + 9], [56, y - 2]], [w * 0.4, w, w * 0.4]), '#c98a26');
          h.flat([[8, -46], [30, -36], [43, -16], [44, 6], [36, -10], [22, -28]], '#f5dc92');
        });
      },
      // a pond, without anything to hold it
      moss(h, p) {
        h.on(p, () => {
          h.flat([[-60, 6], [-20, -2], [20, 5], [60, -4], [60, 60], [-60, 60]], '#3d8a86', { v: -0.15 });
          for (const [i, [x, l, w]] of [[-30, 44, 6], [26, 46, 6], [-4, 48, 6], [-18, 62, 7], [12, 66, 7], [37, 30, 5]].entries()) leaf(h, x, 54, x + (x > 0 ? 9 : -7), 52 - l, w, i % 2 ? '#7da548' : '#4f8a4a', { v: i % 3 ? 0 : -0.3, lift: 1.4 });
          for (const [x, y, r] of [[-20, -20, 5], [-11, -32, 3.4], [22, -10, 4.4], [29, -25, 3.4]]) h.dab(x, y, r, r, 0, '#cfe8e0', { lift: 0.8, n: 9 });
        });
      }
    },
    ROUND = { storm: '#35456a', frost: '#8fc0d0', ember: '#ee9032', moon: '#e6deea', gold: '#e4a836', moss: '#66b0a6' };
  PIC.core = {
    box: [-53, -52, 53, 53],
    at: 0.38,
    fn(h, i, m) {
      const p = h.piece(disc, ROUND[m], { lift: 2.6, edge: 0.8, turn: 11, soft: 0.4 });
      h.on(p, () => h.flat([[4, -60], [34, -34], [44, 0], [38, 60], [70, 60], [70, -60]], ROUND[m], { v: 0.3 }));
      BALL[m](h, p);
    }
  };
  // The side of it that is away from the light: a flat shadow, and it has an edge.
  PIC.dusk = {
    box: [-52, -22, 33, 52],
    at: 0.38,
    fn(h) {
      const p = h.path(h.outline(ell(0, 0, 50.6, 50.6, 0, 30), { cut: 0 }));
      h.on(p, () => {
        h.flat([[-60, -34], [-37, -6], [-14, 24], [20, 40], [44, 42], [44, 70], [-60, 70]], '#0d2430', { a: 0.34, tk: 0 });
        h.flat([[-60, -4], [-43, 12], [-24, 34], [4, 49], [4, 70], [-60, 70]], '#0d2430', { a: 0.3, tk: 0 });
      });
    }
  };

  /* ---------- by hand, and every time anew ---------- */
  // What is as large as the pond or never the same twice. A way is a line round something; lay() puts paper there, with its shadow to the lower left
  // and its lit edge to the upper right, both of them as wide as e.
  const way = (list, closed = true) => {
      const p = new Path2D();
      list.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      if (closed) p.closePath();
      return p;
    },
    ways = lists => {
      const p = new Path2D();
      for (const l of lists) p.addPath(way(l));
      return p;
    },
    SHADE = 'rgba(6,18,24,.4)';
  function lay(c, p, col, e = 1.2, o = {}) {
    const at = (x, y, q) => {
      c.translate(x, y);
      c.fillStyle = q;
      c.fill(p, o.rule || 'nonzero');
      c.translate(-x, -y);
    };
    if (o.shade !== 0) at(-0.85 * e, e, o.shade || SHADE);
    if (o.edge !== 0) at(0.42 * e, -0.46 * e, o.edge || both(col, '#fffbe8', 0.55));
    c.fillStyle = col;
    c.fill(p, o.rule || 'nonzero');
  }
  const thick = () => clamp(V.U * 0.0021, 0.9, 2),
    // a strip along a line, w0 wide where it starts and w1 where it ends
    along = (L, w0, w1) => {
      const n = L.length - 1,
        side = d =>
          L.map((p, i) => {
            const a = L[Math.max(0, i - 1)],
              b = L[Math.min(n, i + 1)],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              w = (lerp(w0, w1, i / n) * d) / 2 / l;
            return [p[0] - (b[1] - a[1]) * w, p[1] + (b[0] - a[0]) * w];
          });
      return [...side(1), ...side(-1).reverse()];
    },
    bow = (x0, y0, cx, cy, x1, y1, n = 10, from = 0, to = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = lerp(from, to, i / n),
          v = 1 - u;
        return [v * v * x0 + 2 * u * v * cx + u * u * x1, v * v * y0 + 2 * u * v * cy + u * u * y1];
      }),
    // four times a second it is somewhere else, and in between it stays where it is
    beat = (n, v = 4) => (V.calm ? 0 : Math.floor(V.t * v) % n),
    rgbs = new Map(),
    paint = rgb => rgbs.get(rgb) || (rgbs.set(rgb, both(hex(rgb.split(',').map(Number)), '#e8d5a0', 0.18)), rgbs.get(rgb));

  // A light: three flat discs on each other. How strong it is says how large they are.
  const DISC = [0, 1, 2].map(j =>
    way(
      Array.from({ length: 21 }, (_, i) => {
        const a = (i / 21) * TAU + j,
          r = [1, 0.7, 0.42][j] * (0.965 + 0.07 * hash(i, 60 + j));
        return [Math.cos(a) * r, Math.sin(a) * r];
      })
    )
  );
  P.shine = (c, rgb, x, y, rx, ry, a) => {
    if (!on()) return false;
    const k = (0.5 + 0.38 * Math.sqrt(clamp(a))) * 0.92;
    c.save();
    c.globalCompositeOperation = 'source-over';
    c.translate(x, y);
    c.scale(rx * k, ry * k);
    c.fillStyle = paint(rgb);
    for (let j = 0; j < 3; j++) {
      c.globalAlpha = [0.17, 0.21, 0.26][j] * (0.55 + 0.45 * clamp(a * 2));
      c.fill(DISC[j]);
    }
    c.restore();
    return true;
  };
  // Something catches the light. Two of its four points are turned away from it
  const STAR = way(star(0, 0, 1, 0.26)),
    HALF = way([[0, -1], [0, 0], [0.18, 0.18], [0, 1], [-0.18, 0.18], [-1, 0], [-0.18, -0.18]]);
  P.glint = (c, x, y, r, col) => {
    if (!on()) return false;
    if (r < 0.8) return true;
    c.save();
    c.globalCompositeOperation = 'source-over';
    c.translate(x, y);
    c.scale(r, r);
    c.translate(-0.09, 0.11);
    c.fillStyle = 'rgba(6,18,24,.34)';
    c.fill(STAR);
    c.translate(0.09, -0.11);
    c.fillStyle = col;
    c.fill(STAR);
    if (r > 4) {
      c.fillStyle = 'rgba(120,96,60,.2)';
      c.fill(HALF);
    }
    c.restore();
    return true;
  };
  // Snippets, all of one colour at once.
  const SNIPS = ['#fbf5e4', '#f0c94f', '#e07c30', '#b9c8e4', '#dceaea', '#e9c65a', '#c3d488', '#d3cbe6', '#c2402a', '#8d969c'];
  P.snips = (c, list, U) => {
    if (!on()) return false;
    for (let k = 0; k < SNIPS.length; k++) {
      let some = false;
      for (const p of list) {
        if (p.c !== k) continue;
        if (!some) c.beginPath();
        some = true;
        const r = U * p.r * 1.35 * (1 - 0.75 * Math.pow(p.t / p.life, 2)) + 0.3,
          a = (p.r * 9e3 + Math.floor(p.t * 9) * 0.8) % TAU,
          s = Math.sin(a) * r,
          o = Math.cos(a) * r;
        c.moveTo(p.x + o, p.y + s);
        c.lineTo(p.x - s * 0.62, p.y + o * 0.62);
        c.lineTo(p.x - o * 0.9, p.y - s * 0.7);
        c.lineTo(p.x + s * 0.7, p.y - o * 0.6);
        c.closePath();
      }
      if (!some) continue;
      c.fillStyle = SNIPS[k];
      c.fill();
    }
    return true;
  };

  /* ---------- the edges of the pond ---------- */
  // Sheets with a hole in the middle, and they are pushed in from outside. What the edge of the hole looks like says what it is: fire stands at the bottom,
  // gold paper has been cut with the pinking shears, moss has got leaves. Only the night is tracing paper, and there is more of it.
  const edges = new Map();
  function edge(kind, W, H, U, j, frame) {
    const key = [kind, W, H, j, frame].join();
    let p = edges.get(key);
    if (p) return p;
    if (edges.size > 40) edges.clear();
    const deep = U * { fire: [0.092, 0.058, 0.026], night: [0.15, 0.1, 0.05], rays: [0.034, 0.018, 0], leaves: [0.056, 0.034, 0] }[kind][j],
      r = n => hash(n + frame * 97, 70 + j),
      L = [],
      far = [], // how far in it comes: below, on the right, above, on the left
      wide = { fire: 0.075, night: 0.21, rays: 0.036, leaves: 0.068 }[kind] * U * (1 - j * 0.1),
      f = kind === 'fire',
      // once round: where, which way it goes there, how far that side comes in
      sides = [[0, H, 1, 0, W, 0, -1, 1], [W, H, 0, -1, H, -1, 0, f ? 0.4 : 1], [W, 0, -1, 0, W, 0, 1, 1], [0, 0, 0, 1, H, 1, 0, f ? 0.4 : 1]];
    let m = 0;
    for (const [x, y, dx, dy, l, nx, ny, k] of sides) {
      const n = Math.max(3, Math.round(l / wide)),
        side = far.length,
        at = (u, d) => ((far[side] = Math.max(far[side] || 0, d * deep * k)), [x + dx * l * u + nx * d * deep * k, y + dy * l * u + ny * d * deep * k]);
      for (let i = 0; i < n; i++, m++) {
        const u = i / n,
          v = (i + 1) / n;
        if (f && ny > 0) L.push(at(u, -9)); // there is none at the top
        else if (f) {
          // a lick of it, that leans to one side
          const a = lerp(u, v, 0.3 + 0.5 * r(m + 500)),
            q = (0.55 + 0.9 * r(m)) * (kind === 'fire' && dy ? 1 - 0.8 * (dy > 0 ? 1 - u : u) : 1);
          L.push(at(u, 0.28), at(lerp(u, v, 0.14), 0.4 + q * 0.2), at(lerp(u, a, 0.62), 0.3 + q * 0.62), at(a, 0.35 + q), at(lerp(a, v, 0.3), 0.3 + q * 0.52), at(lerp(a, v, 0.7), 0.3 + q * 0.2));
        } else if (kind === 'rays') L.push(at(u, 0.5), at(lerp(u, v, 0.5), 1));
        else if (kind === 'leaves') L.push(at(u, 0.35), at(lerp(u, v, 0.12), 0.8), at(lerp(u, v, 0.4), 1.05), at(lerp(u, v, 0.8 + 0.1 * r(m)), 1.25 + 0.35 * r(m + 50)), at(lerp(u, v, 0.86), 0.8));
        else for (let q = 0; q < 9; q++) L.push(at(lerp(u, v, q / 9), 0.55 + (0.45 + 0.25 * r(m)) * Math.sin((q / 9) * Math.PI)));
      }
    }
    p = way(L);
    p.rect(-W, -H, 3 * W, 3 * H);
    p.far = far;
    edges.set(key, p);
    return p;
  }
  // Once they are all the way in they stay as they are. Then there are four strips of it, and what is in the middle of the pond costs nothing.
  let still = { of: '', at: new Map() };
  TE.lost.on(() => (still.of = ''));
  function strips(kind, W, H, U, f, sheets) {
    const of = [kind, W, H, V.dpr].join();
    if (still.of !== of) still = { of, at: new Map() };
    if (!still.at.has(f)) {
      const far = [0, 1, 2, 3].map(i => Math.min(Math.ceil(Math.max(...RIMS[kind].map((_, j) => edge(kind, W, H, U, j, kind === 'fire' ? (f + j) % 3 : 0).far[i])) + 4), i & 1 ? W / 2 : H / 2) | 0),
        [low, right, top, left] = far;
      still.at.set(f, [[0, 0, W, top], [0, H - low, W, low], [0, top, left, H - top - low], [W - right, top, right, H - top - low]].filter(q => q[2] > 0 && q[3] > 0).map(([x, y, w, h]) => {
        // from one whole dot to another, or it would be blurred
        const D = V.dpr,
          [x0, y0, x1, y1] = [Math.floor(x * D), Math.floor(y * D), Math.ceil((x + w) * D), Math.ceil((y + h) * D)],
          cv = Object.assign(document.createElement('canvas'), { width: x1 - x0, height: y1 - y0 }),
          c = cv.getContext('2d');
        // two of them never have the same dot
        c.beginPath();
        c.rect(0, y ? Math.round(y * D) - y0 : 0, x1 - x0, Math.round((y + h) * D) - Math.round(y * D));
        c.clip();
        c.setTransform(D, 0, 0, D, -x0, -y0);
        sheets(c, f);
        return { cv, x: x0, y: y0 };
      }));
    }
    return still.at.get(f);
  }
  const RIM = { '255,112,30': 'fire', '255,72,24': 'fire', '14,18,64': 'night', '255,190,50': 'rays', '110,190,60': 'leaves' },
    RIMS = { fire: ['#c8472a', '#e8883a', '#f6d68a'], night: ['#1c2650', '#172045', '#131a3a'], rays: ['#c8902c', GOLD], leaves: ['#5b8f3a', '#86a94a'] };
  // What lies behind the count while clouds or an evening have come over it: it chooses its paper by that (ground in paper-page.js).
  let above = null,
    snowed = -9,
    gilded = -9;
  const NEITHER = '#47707c';
  P.above = (m, k) => {
    above = { t: V.t, m, k };
    // On clouds the count is a light one, and there is a strip behind the letters: one of the three always has a light in it, or is a light one
    if (m && m !== 'snow' && k > 0.4) snowed = V.t;
  };
  // A number that rises in front of those clouds, or of an evening that has come out of turn. Some of what is behind it is dark and some is not, so it gets a strip.
  P.over = p =>
    on() && ((!!above && !!above.m && above.k > 0.4 && Math.abs(V.t - above.t) < 0.1 && p.y < V.U * 0.36) || (Math.abs(V.t - gilded) < 0.1 && p.y < V.hz * V.H));
  P.top = sky => {
    if (!on() || !above || Math.abs(V.t - above.t) > 0.1 || above.k < 0.4) return sky;
    if (!above.m) return both(sky, '#262a4c', above.k * 0.72);
    // On snow it is a dark one. But where it is dark otherwise (at night, and under the trees of the forest all day long) some of that is always behind it as well
    if (above.m === 'snow') return TE.cut && !TE.cut.ink(sky) ? ((snowed = V.t), NEITHER) : SKY.frost[1];
    return above.m === 'storm' || above.m === 'ember' ? SKY[above.m][1] : NEITHER;
  };
  // Snow right round the edge, and the count lies across that and whatever is dark behind it. Then the figures get a strip as well.
  // grand: so much of it that there is nothing else.
  P.snow = (k, grand) => {
    if (!on() || k < 0.4) return;
    const T = TE.cut,
      sky = T && T.ground && T.ground.light.sky[0];
    if (grand || !sky || T.ink(P.top(sky))) return void (grand && P.above('snow', k));
    P.above('gold', k);
  };
  P.snowed = () => on() && Math.abs(V.t - snowed) < 0.1;
  P.rim = (c, rgb, a, W, H, middle = 0) => {
    if (!on()) return false;
    const kind = RIM[rgb] || 'rays',
      night = kind === 'night',
      k = clamp(a / { fire: 0.16, night: 0.4, rays: 0.24, leaves: 0.26 }[kind]);
    if (night && !(above && above.m && V.t - above.t < 0.1)) P.above('', k);
    const far = V.U * (kind === 'fire' ? 0.2 : 0.13);
    c.save();
    c.globalCompositeOperation = 'source-over';
    if (middle) {
      c.globalAlpha = a * middle * (night ? 1 : 0.6);
      c.fillStyle = RIMS[kind][0];
      c.fillRect(-10, -10, W + 20, H + 20);
      c.globalAlpha = 1;
    }
    const sheets = (c, beat, q = () => 0) =>
        RIMS[kind].forEach((col, j) => {
          const d = far * q(j);
          c.save();
          c.translate(W / 2, H / 2 + (kind === 'fire' ? d : 0));
          c.scale(1 + (2 * d) / W, 1 + (kind === 'fire' ? 0 : (2 * d) / H));
          c.translate(-W / 2, -H / 2);
          const p = edge(kind, W, H, V.U, j, kind === 'fire' ? (beat + j) % 3 : 0);
          if (night) {
            c.globalAlpha = 0.24;
            c.fillStyle = col;
            c.fill(p, 'evenodd');
          } else lay(c, p, col, thick() * 1.2, { rule: 'evenodd' });
          c.restore();
        }),
      out = j => 1 - soft(clamp(k * 1.3 - j * 0.15)),
      f = kind === 'fire' ? beat(3, 5) : 0,
      m = c.getTransform();
    if (RIMS[kind].some((_, j) => out(j) > 0.001) || m.a !== V.dpr || m.b || m.e % 1 || m.f % 1) sheets(c, f, out);
    else {
      c.setTransform(1, 0, 0, 1, m.e, m.f);
      for (const q of strips(kind, W, H, V.U, f, sheets)) c.drawImage(q.cv, q.x, q.y);
    }
    c.restore();
    return true;
  };
  // Each of them lights the pond, for a blink.
  P.flash = (c, W, H, k, rgb) => {
    if (!on()) return false;
    c.globalAlpha = V.calm ? 0.06 : k > 0.5 ? 0.2 : 0.09;
    c.fillStyle = both(paint(rgb), LILY, 0.6);
    c.fillRect(-10, -10, W + 20, H + 20);
    c.globalAlpha = 1;
    return true;
  };
  // A warm light in your stomach, for as long as it lasts: it shines through, so there is not much left of it but the middle.
  P.belly = (c, m, x, y, rx, ry, k) => {
    if (!on()) return false;
    const q = 0.8 + 0.2 * clamp(k * 1.4),
      chin = TE.paperToads.chin(V.hero);
    c.save();
    c.beginPath();
    c.rect(x - 2 * rx, Math.max(chin, y - 2 * ry), 4 * rx, 6 * ry); // his jaw hangs down in front of it
    c.clip();
    c.globalCompositeOperation = 'source-over';
    c.translate(x, y);
    HEAT[m].forEach((col, j) => {
      c.save();
      c.scale(rx * q * [0.95, 0.68, 0.4][j], ry * q * [0.95, 0.68, 0.4][j]);
      c.globalAlpha = clamp(k * 4) * [0.3, 0.4, 0.6][j];
      c.fillStyle = col;
      c.fill(DISC[j]);
      c.restore();
    });
    c.restore();
    return true;
  };
  // Ice on a window is white paper that somebody has folded a few times and been at with the scissors. It is as large as the pond, and there is nothing
  // in the middle of it.
  // This is a list of what there is to be cut for it, one after the other; P.sheet has got it.
  P.rime = () => false;
  function rime(c, W, H, U, much) {
    const e = U * (much ? 0.3 : 0.18),
      h = new Knife(c, U * 0.1, 21),
      at = [],
      todo = [];
    // where along the edge, which way is in, and how far one may go there
    const go = (x, y, dx, dy, l, a) => {
      const n = Math.max(3, Math.round(l / (U * 0.115)));
      for (let i = 0; i <= n; i++) at.push([x + (dx * l * i) / n, y + (dy * l * i) / n, a, i === 0 || i === n ? 1 : i & 1 ? 0.66 : 0.4]);
    };
    go(0, 0, 1, 0, W, 90);
    go(W, 0, 0, 1, H, 180);
    go(W, H, -1, 0, W, 270);
    go(0, H, 0, -1, H, 0);
    // six arms, and each of them has got arms: the half of it that is in the picture
    const flake = (x, y, r, turn, col, v, lift) => {
      const arms = [];
      for (let i = 0; i < 6; i++) {
        const a = turn * RAD + (i / 6) * TAU,
          p = (d, s) => [x + Math.cos(a) * d - Math.sin(a) * s, y + Math.sin(a) * d + Math.cos(a) * s];
        arms.push([p(0, -r * 0.075), p(r * 0.94, -r * 0.05), p(r, 0), p(r * 0.94, r * 0.05), p(0, r * 0.075)].map(q => [...q, 1]));
        for (const [d, l] of [[0.42, 0.34], [0.68, 0.22]])
          arms.push([p(r * (d - 0.05), 0), p(r * (d + l * 0.75), -r * l), p(r * (d + l * 0.75 + 0.07), -r * l * 0.8), p(r * (d + 0.09), 0), p(r * (d + l * 0.75 + 0.07), r * l * 0.8), p(r * (d + l * 0.75), r * l)].map(q => [...q, 1]));
      }
      arms.push(ell(x, y, r * 0.3, r * 0.3, turn, 6).map(q => [...q, 1]));
      h.piece(many(...arms), col, { v, lift, edge: 0.8, cut: 0, tex: 'chalk' });
    };
    // first a strip of it all the way round, with points
    for (const [d, col, v] of [[0.36, '#a9cdd8', 0], [0.2, '#dbe9ea', 0.2]]) {
      const L = [];
      at.forEach(([x, y, a, k], i) => {
        const q = at[(i + 1) % at.length],
          s = Math.sin(a * RAD),
          o = Math.cos(a * RAD),
          l = e * d * (0.7 + 0.6 * k);
        if (q[2] !== a) return void L.push([x + (o - s) * l * 0.8, y + (s + o) * l * 0.8, 1]);
        const mx = (x + q[0]) / 2,
          my = (y + q[1]) / 2,
          b = 0.75 + 0.5 * hash(i, 31 + d * 100);
        L.push([x + o * l * 0.55, y + s * l * 0.55, 1], [mx + o * l * b * 1.25, my + s * l * b * 1.25, 1]);
      });
      todo.push(() => h.piece(holed([[-90, -90, 1], [W + 90, -90, 1], [W + 90, H + 90, 1], [-90, H + 90, 1]], L), col, { v, lift: 2.2, edge: 1, cut: 0, tex: 'chalk' }));
    }
    at.forEach(([x, y, a, k], i) => {
      if (k === 1 && i % 2 === 0 && at[(i + 1) % at.length][2] !== a) return; // the corner has got one already
      if (!much && k < 0.6 && hash(i, 41) < 0.4) return;
      todo.push(() => flake(x, y, e * k * (0.8 + 0.18 * hash(i, 42)) * (k === 1 ? 1 : 0.95), a + 30 * hash(i, 43), i % 3 ? '#f1f5ec' : '#cfe3e8', 0.1, k === 1 ? 3 : 2.2));
    });
    return todo;
  }

  /* ---------- storm ---------- */
  // A cloud with a light in it, for a blink.
  PIC.lightcloud = { box: PIC.cloud.box, at: 0.5, fn: (h, i, m) => PIC.cloud.fn(h, i, m, [LILY, BLOOD[m][0], BLOOD[m][1]]) };
  P.lightcloud = (c, stamp, q, m, x, y, z, a) => {
    if (!on()) return false;
    if (q.lit < 0.3) return true;
    c.globalAlpha = a;
    stamp(c, P.keep('lightcloud', m, q.i), x, y, z);
    return true;
  };
  const kept = TE.lost.keep(new Map());
  let was = '';
  P.keep = (id, m, i = 0) => {
    const now = [V.U, V.dpr].join();
    if (now !== was) kept.clear();
    was = now;
    const key = id + m + i;
    let p = kept.get(key);
    if (!p && !(p = P.pic(id, m, i)).soon) kept.set(key, p);
    return p;
  };
  // Lightning is a strip that somebody has cut in a hurry. It is there, it is thinner, and it is in pieces.
  P.bolt = (c, b, U) => {
    if (!on()) return false;
    const [lit, col, dark] = BLOOD[b.m],
      k = b.t / b.life,
      e = thick(),
      w = U * 0.021 * b.w,
      thin = V.calm ? (k < 1 ? 0.6 : 0) : b.t < 0.06 ? 1 : b.t < 0.085 ? 0 : k < 0.5 ? 0.85 : k < 0.74 ? 0.5 : k < 1 ? 0.24 : 0;
    if (thin) {
      const lay2 = (q, col, o) => lay(c, ways([along(b.P, w * 1.3 * q * thin, w * 0.4 * q * thin), ...b.twigs.map(t => along(t, w * 0.62 * q * thin, w * 0.12 * thin))]), col, e, o);
      lay2(1.25, b.m === 'storm' ? '#e8c65c' : col, { edge: dark, shade: 'rgba(6,18,24,.5)' });
      lay2(0.55, b.m === 'moon' || b.m === 'frost' || b.m === 'storm' ? '#fdf8e6' : both(lit, '#fffbe8', 0.5), { shade: 0, edge: 0 });
    }
    // in the light of the Moon it stays for a while, as a thread
    if (b.m === 'moon' && b.t > 0.2 && b.t < 1.5) {
      const n = b.P.length - 1,
        whole = 1 - 0.8 * ramp(b.t, 0.6, 1.5);
      lay(c, ways(b.P.slice(1).map((p, i) => along([b.P[i], [lerp(b.P[i][0], p[0], whole), lerp(b.P[i][1], p[1], whole)]], Math.max(1.4, U * 0.004), Math.max(1.4, U * 0.004)))), lit, e * 0.6);
      for (let i = 1; i < n; i += 2) P.glint(c, b.P[i][0], b.P[i][1], U * 0.018 * whole, '#fdf8e6');
    }
    return true;
  };
  P.zap = (c, b, U) => {
    if (!on()) return false;
    const k = b.t / 0.17;
    if (k >= 1 || b.quiet) return true;
    const [lit, col] = BLOOD[b.m],
      [x, y] = b.P[b.P.length - 1],
      R = U * 0.072 * b.w * (k < 0.33 ? 0.8 : k < 0.7 ? 1.1 : 0.7);
    for (const [r, q] of [[1, b.m === 'storm' ? '#e8c65c' : col], [0.66, lit], [0.36, '#fdf8e6']])
      lay(c, way(round(18, (a, i) => { const d = R * r * (i & 1 ? 0.5 : 0.86 + 0.24 * Math.sin(i * 5.3 + b.a)); return [x + Math.cos(a + b.a) * d, y + Math.sin(a + b.a) * d]; })), q, thick());
    return true;
  };
  // The cloud that has not finished: three drops at a time.
  P.rain = (c, x, y, z, t) => {
    if (!on()) return false;
    const L = [];
    for (let i = 0; i < 4; i++) {
      const d = (Math.floor(t * 9 + i * 2.4) % 9) / 9,
        a = x + (i - 1.5) * z * 0.28 - d * z * 0.05,
        b = y + z * (0.14 + d * 0.66),
        r = z * 0.03;
      L.push([[a + r * 0.4, b - r * 3], [a + r, b], [a, b + r], [a - r, b]]);
    }
    lay(c, ways(L), '#bfdbe2', 1);
    return true;
  };

  /* ---------- frost ---------- */
  // The others feel it: a hoop, cut thinner until it comes apart.
  P.shock = (c, r, U) => {
    if (!on()) return false;
    const k = r.t / 0.4,
      R = U * (0.05 + 0.24 * (1 - Math.pow(1 - k, 3))),
      w = U * 0.02 * (1 - k * 0.8),
      parts = k < 0.45 ? 1 : k < 0.75 ? 3 : 5,
      L = [];
    for (let i = 0; i < parts; i++) {
      const a0 = (i / parts) * TAU + r.x,
        a1 = a0 + (TAU / parts) * (parts > 1 ? 0.72 : 1),
        n = Math.ceil(34 / parts);
      L.push(along(Array.from({ length: n + 1 }, (_, j) => [r.x + Math.cos(lerp(a0, a1, j / n)) * R, r.y + Math.sin(lerp(a0, a1, j / n)) * R]), w, w));
    }
    lay(c, ways(L), '#e4eeec', thick());
    return true;
  };

  /* ---------- moon ---------- */
  // Three shafts of light, and each of them is two long strips with one edge that somebody has cut without a ruler.
  P.beams = (c, a, R, k, W, H, U) => {
    if (!on()) return false;
    if (k < 0.03) return true;
    c.save();
    c.globalCompositeOperation = 'source-over';
    [[0.36, 0.36, 1], [0.12, 0.22, 0.8], [0.62, 0.2, 0.8]].forEach(([to, wide, b], j) => {
      const x = to * W - a.x,
        y = H * 0.94 - a.y,
        l = Math.hypot(x, y) * Math.min(1, 0.4 + k * 1.2);
      c.save();
      c.translate(a.x, a.y);
      c.rotate(Math.atan2(y, x) - Math.PI / 2);
      for (const q of [1, 0.6]) {
        const w = wide * W * q * 0.5;
        c.globalAlpha = (0.05 + 0.07 * clamp(k)) * b;
        c.fillStyle = q === 1 ? '#c9c4e6' : '#efe9f0';
        c.beginPath();
        c.moveTo(-w * 0.3, R * 0.7);
        for (let i = 1; i <= 4; i++) c.lineTo(-w * (0.3 + 0.7 * (i / 4)) * (0.95 + 0.1 * hash(i, j + 3)), lerp(R * 0.7, l, i / 4));
        c.lineTo(-w * 0.35, l * (1.015 + 0.02 * hash(j, 8)));
        c.lineTo(w * 0.4, l * 0.985);
        for (let i = 4; i; i--) c.lineTo(w * (0.3 + 0.7 * (i / 4)) * (0.95 + 0.1 * hash(i, j + 13)), lerp(R * 0.7, l, i / 4));
        c.lineTo(w * 0.3, R * 0.7);
        c.closePath();
        c.fill();
      }
      c.restore();
    });
    c.restore();
    return true;
  };
  // The water stands up to have a look: three sheets of it, and slivers on their way up.
  P.tide = (c, x, y, w, h, lean, k, L) => {
    if (!on()) return false;
    const body = both(L.water[1], '#4f9f9c', 0.45 - 0.2 * L.night),
      e = thick(),
      side = q => {
        const up = [];
        for (let i = 0; i <= 9; i++) {
          const u = i / 9,
            v = 1 - u,
            b = [w * q, w * 0.42 * q, w * 0.16 * q, w * 0.035 * q],
            g = [0, h * 0.02, h * 0.42, h];
          up.push([v * v * v * b[0] + 3 * v * v * u * b[1] + 3 * v * u * u * b[2] + u * u * u * b[3], v * v * v * g[0] + 3 * v * v * u * g[1] + 3 * v * u * u * g[2] + u * u * u * g[3]]);
        }
        return up;
      };
    [[1, both(body, L.water[2], 0.45)], [0.76, body], [0.36, both(body, '#dcefe6', 0.4)]].forEach(([q, col], j) => {
      const s = side(q),
        low = Array.from({ length: 9 }, (_, i) => [x + w * q * Math.cos((i / 8) * Math.PI), y + w * q * 0.12 * Math.sin((i / 8) * Math.PI)]);
      lay(c, way([...s.map(([a, b]) => [x - a + lean * (b / h), y - b]), ...s.slice().reverse().map(([a, b]) => [x + a + lean * (b / h), y - b]), ...low]), col, e, { shade: j ? SHADE : 0 });
    });
    const step = V.calm ? 0 : (Math.floor(V.t * 6) % 6) / 6,
      up = [];
    for (const q of [-0.92, -0.66, -0.2, 0.24, 0.6, 0.88]) {
      const s = side(Math.abs(q)),
        d = Math.sign(q);
      for (let i = 0; i < 3; i++) {
        const u = (i + step + Math.abs(q)) / 3 % 1,
          j = clamp(Math.floor(u * 8), 0, 8),
          [a, b] = s[j],
          [a1, b1] = s[Math.min(9, j + 1)],
          p = [x + d * a + lean * (b / h), y - b],
          r = [lerp(p[0], x + d * a1 + lean * (b1 / h), 0.7), lerp(p[1], y - b1, 0.7)];
        up.push(along([p, [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], r], V.U * 0.008, V.U * 0.002));
      }
    }
    c.fillStyle = both(body, '#eef6ea', 0.62);
    c.fill(ways(up));
    return true;
  };
  // What goes round it: a hoop, half of it behind.
  P.hoop = (c, b, r, back) => {
    if (!on()) return false;
    const arc = (R, w) => {
      const n = 22,
        q = Array.from({ length: n + 1 }, (_, i) => {
          const a = (back ? Math.PI : 0) + (i / n) * Math.PI,
            u = Math.cos(a) * r * R,
            v = Math.sin(a) * r * R * 0.24;
          return [b.x + u * 0.96 + v * 0.28, b.y + v * 0.96 - u * 0.28];
        });
      return way(along(q, r * w, r * w));
    };
    lay(c, arc(1.64, 0.22), '#9cc7d4', thick());
    lay(c, arc(1.68, 0.08), '#eef4ec', thick() * 0.7);
    return true;
  };
  // Rays, as in the pictures: none of them in your face. They turn when they feel like it.
  P.rays = (c, b, r) => {
    if (!on()) return false;
    const turn = V.calm ? 0 : Math.floor(b.spin * 1.4) * 0.09,
      cut = (l0, l1, w) =>
        ways(
          Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * TAU + turn,
              l = r * lerp(i & 1 ? l0 : l1, 1.2, ramp(Math.sin(a), 0.1, 0.8)),
              p = (d, s) => [b.x + Math.cos(a + s) * d, b.y + Math.sin(a + s) * d];
            return l > r * 1.4 && [p(r * 1.14, -w), p(l, 0), p(r * 1.14, w)];
          }).filter(Boolean)
        );
    c.save();
    c.globalCompositeOperation = 'source-over';
    lay(c, cut(1.75, 2.15, 0.15), '#cfc5e2', thick());
    lay(c, cut(1.5, 1.8, 0.075), '#f3ecee', thick() * 0.6, { shade: 0 });
    c.restore();
    return true;
  };

  /* ---------- ember ---------- */
  // How a spark got from one to the next: a strip, and it burns up from behind.
  P.trail = (c, x0, y0, x1, y1, m, U, t) => {
    if (!on()) return false;
    const from = ramp(t, 0.05, 0.14) * 0.9;
    HEAT[m].forEach((col, j) => lay(c, way(along(bow(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 - U * 0.03, x1, y1, 8, from), U * [0.004, 0.002, 0][j], U * [0.018, 0.011, 0.005][j])), col, thick() * 0.8, { shade: j ? 0 : SHADE, edge: 0 }));
    return true;
  };

  /* ---------- gold ---------- */
  // Whatever time it is, the Sun looks in from the side.
  P.sun = (c, H, U, red, k) => {
    if (!on()) return false;
    const [a, b, d] = red ? ['#c4502a', '#e2803a', '#f3b566'] : ['#d9922c', '#efb83f', '#f8e0a0'],
      r = U * 0.125,
      x = lerp(-r * 1.7, r * 0.12, soft(clamp(k * 1.3))),
      y = V.hz * H - U * 0.12,
      e = thick() * 1.4,
      turn = V.calm ? 0 : beat(2, 1.2) * 0.13;
    lay(c, way(round(26, (q, i) => [x + Math.cos(q + turn) * r * (i & 1 ? 1.12 : i % 4 ? 1.36 : 1.55), y + Math.sin(q + turn) * r * (i & 1 ? 1.12 : i % 4 ? 1.36 : 1.55)])), a, e);
    for (const [q, col] of [[1, b], [0.66, d]]) lay(c, way(round(19, (g, i) => [x + Math.cos(g) * r * q * (0.98 + 0.04 * hash(i, 12)), y + Math.sin(g) * r * q * (0.98 + 0.04 * hash(i, 13))])), col, e);
    return true;
  };
  // Five long strips of light from there, and what is left of it on the water.
  P.evening = (c, W, H, U, red, k) => {
    if (!on()) return false;
    if (k > 0.4) gilded = V.t;
    const y0 = V.hz * H,
      col = red ? ['#d9622c', '#ea8a3c', '#f3b566'] : ['#dfa236', '#efc05a', '#f7dc97'],
      x = 0,
      y = y0 - U * 0.12;
    c.save();
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 5; i++) {
      const a = 0.16 - i * 0.135,
        w = 0.03 + (i % 2) * 0.026,
        l = W * 1.25 * clamp(k * 1.4 - i * 0.08);
      if (l < 9) continue;
      c.globalAlpha = 0.17;
      c.fillStyle = col[i % 2 ? 2 : 1];
      c.fill(way([[x, y], [x + Math.cos(a - w) * l, y + Math.sin(a - w) * l], [x + Math.cos(a) * l * 1.03, y + Math.sin(a) * l * 1.03], [x + Math.cos(a + w) * l, y + Math.sin(a + w) * l]]));
      c.fill(way([[x, y], [x + Math.cos(a - w * 0.4) * l, y + Math.sin(a - w * 0.4) * l], [x + Math.cos(a + w * 0.3) * l * 0.98, y + Math.sin(a + w * 0.3) * l * 0.98]]));
    }
    // what lies on the water is slivers, longer the nearer they are
    c.globalAlpha = 0.5 * clamp(k * 1.5);
    const L = [];
    for (let i = 0; i < 9; i++) {
      const v = (i + 0.5) / 9,
        a = x + U * (0.02 + 0.3 * v + 0.14 * (hash(i, 90) - 0.5)) + (beat(2, 1.6) === i % 2 ? U * 0.006 : 0),
        b = V.waterY(v * 0.8),
        l = U * (0.05 + 0.13 * hash(i, 91)) * (0.6 + v);
      L.push([[a - l, b], [a, b - U * 0.0035 * (1 + v)], [a + l, b], [a, b + U * 0.0035 * (1 + v)]]);
    }
    c.fillStyle = col[2];
    c.fill(ways(L));
    c.restore();
    return true;
  };
  // Every tongue leaves a strip of it behind. It is in the air: yours begins where your face ends, and not on it (off).
  P.gilt = (c, p, cx, cy, k, U, pale) => {
    if (!on()) return false;
    if (p.off === undefined) p.off = p.hero ? Math.min(0.6, (V.hero.size * 0.5) / (Math.hypot(p.x - p.m.x, p.y - p.m.y) || 1)) : 0;
    const w = p.w * (p.faint ? 0.7 : 1),
      from = lerp(p.off, 1, (1 - k) * 0.85),
      e = thick() * 0.8,
      cut = z => way(along(bow(p.m.x, p.m.y, cx, cy, p.x, p.y, 12, from), w * z * 0.3, w * z * (0.4 + 0.6 * k)));
    lay(c, cut(1.5), pale ? '#a79bd0' : '#d9992e', e, { shade: p.faint ? 0 : SHADE });
    if (!p.faint) lay(c, cut(0.7), pale ? '#ece6f0' : '#f4d684', e, { shade: 0, edge: 0 });
    return true;
  };
  // The light arrives as a strip that goes over everything once.
  P.sweep = (c, x, U, H, col) => {
    if (!on()) return false;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = paint(col);
    for (const [a, b, o] of [[0, 0.42, 0.12], [0.12, 0.36, 0.13], [0.22, 0.31, 0.16]]) {
      c.globalAlpha = o;
      c.fillRect(x + U * a, -10, U * (b - a), H + 20);
    }
    c.globalAlpha = 1;
    return true;
  };
  // Where one of them has gone in: a hole in the water with an edge of light, and it closes.
  P.sunk = (c, r, U) => {
    if (!on()) return false;
    const k = r.t / r.life,
      z = U * r.z,
      L = (w, h) => way(round(11, (a, i) => [r.x + Math.cos(a) * w * (0.94 + 0.1 * hash(i, 77)), r.y + Math.sin(a) * h * (0.94 + 0.1 * hash(i, 78))]));
    const [lit, col] = BLOOD[r.m],
      w = 1 - k * k;
    c.globalAlpha = 0.5;
    c.fillStyle = col;
    c.fill(L(z * (0.7 + 0.5 * k) * w, z * (0.24 + 0.16 * k) * w));
    c.globalAlpha = 1;
    c.fillStyle = lit;
    c.fill(L(z * 0.48 * w, z * 0.17 * w));
    P.glint(c, r.x, r.y - z * 0.12, z * 0.62 * (1 - k), '#fdf8e6');
    return true;
  };
  // Some of it is put by. There is ice on it, so that nobody spends it.
  P.pile = (c, p, U, k, jump) => {
    if (!on()) return false;
    const z = U * 0.05,
      e = thick(),
      slab = (x, y, w, h) => way(round(13, (a, i) => [x + Math.cos(a) * w * (0.97 + 0.05 * hash(i, 5)), y + Math.sin(a) * h]));
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(6,18,24,.34)';
    c.fill(slab(p.x - z * 0.14, p.y + z * 0.14, z * 0.66, z * 0.24));
    const n = Math.ceil(p.n * clamp(k * 1.6)); // one after the other
    for (let i = 0; i < n; i++) {
      const y = p.y - i * U * 0.0088 - (i === p.n - 1 ? jump * U * 0.008 : 0),
        x = p.x + Math.sin(i * 2.7) * U * 0.0026;
      c.fillStyle = '#9a7a2c';
      c.fill(slab(x, y + U * 0.0058, z * 0.52, z * 0.2));
      lay(c, slab(x, y, z * 0.52, z * 0.2), i & 1 ? '#e6cf86' : '#efe0ac', e * 0.7, { shade: 0 });
    }
    if (n) P.glint(c, p.x - z * 0.2, p.y - (n - 1) * U * 0.0088, U * 0.016 * (0.6 + 0.4 * Math.sin(V.t * 3 + p.x)), '#fdf8e6');
    return true;
  };

  /* ---------- moss ---------- */
  // Round an egg the time goes by, quickly: a clock without a face.
  P.clock = (c, x, y, r, a, k) => {
    if (!on()) return false;
    const from = -Math.PI / 2,
      full = Math.max(0.02, (((a - from) % TAU) + TAU) % TAU),
      e = thick(),
      arc = (R, to, n) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + (to * i) / n) * R, y + Math.sin(from + (to * i) / n) * R]);
    c.save();
    c.globalCompositeOperation = 'source-over';
    const R = r * (0.8 + 0.2 * k);
    c.globalAlpha = 0.34;
    c.fillStyle = '#cfe0a4';
    c.fill(way([[x, y], ...arc(R * 1.04, a - from >= TAU ? full : Math.min(full, a - from), 20)]));
    c.globalAlpha = 1;
    lay(c, ways(Array.from({ length: 12 }, (_, i) => { const q = (i / 12) * TAU, d = i % 3 ? 0.12 : 0.22; return along([[x + Math.cos(q) * R, y + Math.sin(q) * R], [x + Math.cos(q) * R * (1 + d), y + Math.sin(q) * R * (1 + d)]], r * 0.09, r * 0.09); })), '#efe9c8', e);
    lay(c, way(along([[x - Math.cos(a) * R * 0.14, y - Math.sin(a) * R * 0.14], [x + Math.cos(a) * R * 1.02, y + Math.sin(a) * R * 1.02]], r * 0.12, r * 0.03)), '#41692f', e);
    c.restore();
    return true;
  };
  // It has been put under glass: tracing paper, and the ribs are strips.
  P.glass = (c, W, H, U, k, y0) => {
    if (!on()) return false;
    const top = H * 0.02,
      n = 7,
      T = lerp(y0, top, k), // it is put up from the ground
      side = (x0, x1, m = 14) =>
        Array.from({ length: m + 1 }, (_, i) => {
          const u = i / m,
            v = 1 - u,
            hY = y0 - (y0 - T) * 0.86;
          return [v * v * v * x0 + 3 * v * v * u * x0 + 3 * v * u * u * lerp(x0, x1, 0.45) + u * u * u * x1, v * v * v * y0 + 3 * v * v * u * hY + 3 * v * u * u * T + u * u * u * T];
        }),
      rib = i => {
        const u = i / n;
        return side(lerp(-0.02, 1.02, u) * W, W * (0.5 + (u - 0.5) * 0.09));
      },
      R = Array.from({ length: n + 1 }, (_, i) => rib(i)),
      e = thick();
    c.save();
    // every second pane is a little lighter, and two of them have been wiped
    for (let i = 0; i < n; i++) {
      c.globalAlpha = [0.12, 0.2][i % 2];
      c.fillStyle = i % 2 ? '#f3e8c4' : '#dfe8d0';
      c.fill(way([...R[i], ...R[i + 1].slice().reverse()]));
    }
    c.globalAlpha = 0.2;
    c.fillStyle = '#fbf5e4';
    for (const [x, w] of [[0.15, 0.05], [0.23, 0.02], [0.71, 0.06]]) c.fill(way([[W * x, y0], [W * (x + w), y0 - U * 0.01], [W * (x + w + 0.11), lerp(y0, H * 0.14, k)], [W * (x + 0.12), lerp(y0, H * 0.12, k)]]));
    c.globalAlpha = 1;
    const w = Math.max(2, U * 0.0085),
      bars = [0.36, 0.68].map(v => {
        const j = Math.round(v * 14);
        return along(R.map(r => r[Math.min(13, j)]), w * 0.8, w * 0.8);
      });
    // whoever is large sits in front of it
    const h = V.hero,
      low = r => (Math.abs(r[0][0] - h.x) < h.size * 0.86 ? r.filter(q => q[1] < h.y - h.size * 1.02) : r);
    lay(c, ways([...R.map(r => along(low(r), w * 1.15, w * 0.6)), ...bars]), '#efe6c8', e, { shade: 'rgba(6,18,24,.45)' });
    c.restore();
    return true;
  };

  /* ---------- hats ---------- */
  // For a mine in the moonlight, and for somebody who has just finished school. (0, 0) is where it sits, and 100 is as large as whoever wears it.
  const HAT = {
    miner(h) {
      const b = h.piece([[-31, 3, 1], [-28, -13], [-14, -25], [3, -27], [19, -22], [29, -11], [31, 3, 1]], GOLD, { lift: 1.6 });
      shade(h, b, [[-40, -30], [-15, -20], [-12, 6], [-40, 8]], GOLD);
      h.piece([[-6, -26], [5, -27], [4, -12], [5, 2, 1], [-5, 2, 1], [-5, -12]], '#f1cc6c', { lift: 0.8 });
      h.piece([[-37, 0], [-30, -3], [30, -3], [37, 1], [33, 6], [-32, 6]], '#c98a26', { lift: 1.2 });
      h.piece(ell(3, -11, 10, 9.6, 0, 11), '#5a3b2e', { lift: 1.4 });
      h.piece(ell(3, -11, 7, 6.6, 0, 10), '#fbf5e4', { lift: 0.6 });
    },
    mortar(h) {
      const b = h.piece([[-20, 4], [-20, -14, 1], [20, -14, 1], [20, 4], [0, 8]], '#2f3a63', { lift: 1.4 });
      shade(h, b, [[-30, -20], [-4, -14], [-5, 12], [-30, 12]], '#2f3a63', -0.5);
      h.piece([[-41, -15, 1], [-1, -28, 1], [41, -17, 1], [2, -4, 1]], '#44528a', { lift: 2.2, edge: 1 });
      h.piece(band([[1, -16], [18, -14], [29, -10], [30, 4]], 3.4), GOLD, { lift: 0.8 });
      h.piece([[27, 2, 1], [33, 2, 1], [35, 15, 1], [25, 15, 1]], GOLD, { lift: 1 });
    }
  };
  P.hat = (c, id) => {
    if (!on()) return false;
    const m = c.getTransform(),
      k = Math.hypot(m.a, m.b),
      step = Math.pow(1.19, Math.ceil(Math.log(Math.max(0.2, k)) / Math.log(1.19) - 0.05)),
      key = 'hat.' + id + step.toFixed(3) + '@' + V.dpr;
    if (!kept.has(key)) kept.set(key, cut(key, -46, -36, 92, 58, step, HAT[id], 5));
    const p = kept.get(key);
    c.drawImage(p.cv, p.l, p.t, p.w, p.h);
    return true;
  };

  /* ---------- what the giants do ---------- */
  // Bits and puffs keep the colour whoever throws them has given them: mud is mud, and breath is not sand.
  const SOIL = ['#4b3a2a', '#6a5340', '#34271c'];
  if (TE.paperFx) {
    TE.paperFx.own = (c, b) => {
      const i = SOIL.indexOf(b.col);
      if (i < 0) return false;
      const r = b.s * (b.life - b.t < 0.1 ? 0.8 : 1.35),
        a = Math.floor(b.t * b.spin * 1.6 + b.s * 40) * 0.9;
      lay(c, way(round(5, (q, j) => [b.x + Math.cos(q + a) * r * (j % 2 ? 1 : 0.76), b.y + Math.sin(q + a) * r * (j % 2 ? 0.7 : 0.9)])), ['#5a4330', '#7a5b40', '#3f2e21'][i], thick() * 0.7);
      return true;
    };
    for (const [of, l] of Object.entries({ white: ['232,249,255', '236,232,255', '240,252,255', '246,242,238', '238,240,236', '240,236,230', '244,238,232'], cream: ['255,248,214', '255,238,222', '255,244,226'], mint: ['214,232,176'] })) for (const q of l) TE.paperFx.PUFFS[q] = of;
  }

  /* ---------- water that stands up ---------- */
  // Two sheets, one behind whoever is in it and one in front, cut into points. At the end there are only the points.
  P.curtain = (c, s, front, of) => {
    if (!on()) return false;
    const p = s.t / s.life,
      n = s.n + (front ? 1 : 0),
      up = Math.sin(Math.pow(p, 0.5) * Math.PI) * s.h * (front ? 0.72 : 1),
      R = s.r * (0.8 + 0.42 * (1 - Math.pow(1 - p, 3))),
      at = (a, k) => [s.x - Math.cos(a) * R * (1 + 0.24 * k), s.y + (front ? 1 : -1) * Math.sin(a) * R * 0.3 - up * k],
      apart = p > 0.62,
      e = thick();
    if (up < 1 || p > 0.97) return true;
    const w = Math.PI / n,
      points = (tall, slim) =>
        Array.from({ length: n }, (_, i) => {
          const a = w * (i + 0.5 + 0.16 * Math.sin(i * 3.1 + s.seed)),
            k = tall * (0.6 + 0.4 * Math.sin(i * 2.4 + s.seed + (front ? 2 : 0))) * (0.62 + 0.38 * Math.sin(a)),
            g = w * 0.42 * slim;
          return { a, k, g };
        }),
      sheet = (tall, slim) => {
        if (apart) return ways(points(tall, slim * (1.7 - p)).filter((_, i) => p < 0.85 || i % 2).map(({ a, k, g }) => [at(a - g * 0.7, k * 0.42), at(a - g * 0.3, k * 0.86), at(a + g * 0.1, k), at(a + g * 0.5, k * 0.8), at(a + g * 0.6, k * 0.4), at(a, k * 0.24)]));
        const L = [at(0, 0)];
        points(tall, slim).forEach(({ a, k, g }, i) => {
          L.push(at(a - g, k * 0.45), at(a - g * 0.45, k * 0.9), at(a + g * 0.12, k), at(a + g * 0.6, k * 0.82), at(a + g, k * 0.42));
          if (i < n - 1) L.push(at(w * (i + 1), tall * 0.17 * (1 - p)));
        });
        L.push(at(Math.PI, 0));
        for (let i = 1; i < 6; i++) L.push(at(Math.PI * (1 - i / 6), -0.05));
        return way(L);
      },
      [light, dark] = of,
      ground = both(dark, '#2f6a6d', s.of === 'water' ? 0.3 : 0);
    const whole = sheet(1, front ? 1 : 1.1);
    P.inFront(c, [s.x - R * 1.3, s.y - up * 1.05, s.x + R * 1.3, s.y + R * 0.33], c => c.fill(whole));
    if (!front) {
      lay(c, whole, ground, e);
      return true;
    }
    lay(c, whole, both(light, dark, 0.45), e);
    lay(c, sheet(0.62, 0.62), light, e * 0.7);
    return true;
  };
  // Where somebody goes into the water there is a sliver of light on it, round the front of them.
  P.wet = (c, x, y, w) => {
    if (!on()) return false;
    const L = Array.from({ length: 13 }, (_, i) => {
      const a = -0.2 + (i / 12) * (Math.PI + 0.4);
      return [x + Math.cos(a) * w * 1.02, y + Math.sin(a) * w * 0.15];
    });
    const n = L.length - 1,
      z = Math.max(2, w * 0.034),
      side = d => L.map(([a, b], i) => [a, b + d * z * Math.sin((i / n) * Math.PI) * (0.8 + 0.4 * hash(i, 3))]);
    lay(c, way([...side(0.5), ...side(-0.5).reverse()]), '#d6e8d6', thick() * 0.7, { edge: 0 });
    return true;
  };

  /* ---------- the flying frog ---------- */
  // The air, coming off the ends of it: strips, pointed at both ends.
  P.streak = (c, L, w, fast) => {
    if (!on()) return false;
    if (L.length < 3) return true;
    const n = L.length - 1,
      side = d =>
        L.map((p, i) => {
          const a = L[Math.max(0, i - 1)],
            b = L[Math.min(n, i + 1)],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            z = (d * w * (0.5 + fast) * Math.sin(((i + 0.4) / (n + 0.8)) * Math.PI)) / l;
          return [p[0] - (b[1] - a[1]) * z, p[1] + (b[0] - a[0]) * z];
        });
    lay(c, way([...side(1), ...side(-1).reverse()]), '#e8f0e2', thick() * 0.7, { edge: 0 });
    return true;
  };

  /* ---------- the goliath frog ---------- */
  // A stone, flat enough, in eight steps of going round once. 100 is how wide it is.
  const GROWS = [[0.3, -13, 24, 11, 1], [1.5, 7, 12, 6, 0], [2.7, -7, 18, 9, 1], [3.8, 5, 13, 7, 0], [4.9, -14, 20, 10, 1], [5.6, 11, 10, 5, 0]];
  const flint = (h, i, grey) => {
    const G = grey ? '#9aa39e' : '#7d8a86',
      p = h.piece([[-50, 2], [-45, -11], [-26, -21], [1, -25], [27, -20], [46, -9], [50, 4], [41, 15], [20, 21], [-5, 23], [-30, 19], [-45, 12]], G, { lift: 2.2, edge: 1, v: -0.25 });
    h.on(p, () => {
      h.piece([[-56, -16], [-40, -8], [-10, -4], [20, -6], [44, -5], [60, -14], [40, -40], [-40, -40]], G, { v: 0.35, lift: 0.8, edge: 0.4 });
      for (const [b, y, w, l, moss] of GROWS) {
        const a = (i / 8) * TAU + b,
          f = Math.cos(a);
        if (f > 0.1) h.piece(ell(Math.sin(a) * 47, y, w * f + 2, l, 0, 9), moss ? (grey ? '#b9c1b8' : '#7e9b45') : G, { lift: 0.8, edge: 0.4, v: moss ? 0 : -0.6 });
      }
    });
  };
  P.stone = (c, x, y, r, a, tip, grey) => {
    if (!on()) return false;
    const i = ((Math.floor((a / TAU) * 8) % 8) + 8) % 8,
      k = Math.ceil(((r * 2 * V.dpr) / 100) * 16) / 16,
      key = `stone${i}${grey ? 'g' : ''}@${k}.${V.dpr}`;
    if (!kept.has(key)) kept.set(key, cut(key, -58, -34, 114, 66, k, h => flint(h, i, grey), 9));
    const p = kept.get(key),
      z = (r * 2) / 100;
    c.save();
    c.translate(x, y);
    c.rotate(tip);
    c.drawImage(P.lit(p), p.l * z, p.t * z, p.w * z, p.h * z);
    c.restore();
    return true;
  };
  // The hoop that closes in on the place where it is going to land. When it has shut, that is the moment.
  P.cue = (c, x, y, R, w, now, k) => {
    if (!on()) return false;
    const parts = 4,
      gap = now ? 0 : 0.3 * (1 - k) + 0.06,
      e = thick(),
      ways4 = (d, z) =>
        ways(
          Array.from({ length: parts }, (_, i) => {
            const a0 = (i / parts) * TAU + gap,
              a1 = ((i + 1) / parts) * TAU - gap,
              L = (q, b) => Array.from({ length: 10 }, (_, j) => { const a = lerp(a0, a1, (b ? 9 - j : j) / 9); return [x + Math.cos(a) * (R + q), y + Math.sin(a) * (R + q) * 0.34]; });
            return [...L(d + z / 2), ...L(d - z / 2, true)];
          })
        );
    lay(c, ways4(0, w * 2.2), now ? GOLD : '#efe6c4', e, { shade: 'rgba(6,18,24,.5)' });
    return true;
  };

  /* ---------- the purple frog ---------- */
  // A lump of mud, about a hundred across, with whatever was growing on it still growing on it, and a number cut out of paper: by somebody who has only got
  // the one finger, and scissors.
  const TURF = {
      frozen: ['#cddde0', '#eef4ee', '#b2ccd4'],
      desert: ['#c0a057', '#d9bf7c', '#a08345'],
      drain: ['#6b7558', '#8b9169', '#4d5a4a'], // what grows down there has not got a name yet
      moat: ['#5f9478', '#86b193', '#456f60'],
      other: ['#6f9a3d', '#8db04c', '#4f7c36']
    },
    here = () => TE.game.state.pond,
    turfOf = id => TURF[here()] || TURF[id] || TURF.other,
    DIGIT = {
      1: h => [band([[-9, -20], [3, -31], [2, 2]], [6, 9, 10])],
      2: h => [band([[-12, -21], [-6, -31], [5, -32], [12, -23], [6, -12], [-10, -1]], [7, 9, 9, 10, 9, 8]), [[-14, -6, 1], [14, -7, 1], [14, 3, 1], [-14, 4, 1]]],
      3: h => [band([[-12, -29], [1, -33], [11, -25], [5, -17], [-3, -16]], [7, 9, 10, 9, 7]), band([[-3, -16], [9, -14], [13, -5], [3, 3], [-13, -1]], [7, 9, 10, 9, 7])]
    };
  function sod(h, n, sign, turf) {
    const f = n === 2 ? -1 : 1,
      r = i => hash(i + n * 40, 17),
      E = '#6f5138',
      X = l => l.map(([x, y, s]) => [x * f, y, ...(s ? [1] : [])]);
    // roots, that had been going somewhere
    for (const [x, y, d] of [[-52, -20, -1], [51, -27, 1], [-30, 8, -1], [27, 9, 1]]) strip(h, [[x * f, y], [(x + d * 8) * f, y + 5], [(x + d * 9) * f, y + 13 + r(x + 60) * 4]], [4, 3, 1.4], '#b08a5c', { lift: 1 });
    const p = h.piece(X([[-49, -56], [-20, -62], [16, -62], [48, -55], [56, -34], [54, -8], [41, 8], [13, 13], [-18, 12], [-43, 7], [-56, -10], [-57, -36]]), E, { lift: 3, edge: 0.8, turn: 20 });
    h.on(p, () => {
      h.flat(X([[-70, -26], [-34, -20], [-20, 2], [20, 4], [60, -8], [70, 30], [-70, 30]]), E, { v: -0.45 });
      h.flat(X([[-70, -38], [-30, -44], [10, -39], [70, -47], [70, -80], [-70, -80]]), E, { v: -0.6 }); // damp, just under the grass
      for (const [x, y, z, v] of [[41, -15, 6.4, 0], [-42, -26, 5.4, 0.2], [-37, 1, 4.6, -0.2]]) h.piece(ell(x * f, y, z, z * 0.8, 0, 9), '#a4a897', { lift: 1, v });
      for (let i = 0; i < 5; i++) h.dab((r(i) - 0.5) * 92, -34 + r(i + 9) * 40, 3.4, 2.6, 0, E, { v: 0.5 });
    });
    // the grass: blades, and in front of them the edge of it, hanging over the sides a little
    for (let i = 0; i < 9; i++) {
      const x = -46 + i * 11.6;
      leaf(h, x, -54, x + (r(i + 30) - 0.5) * 17, -76 - r(i + 50) * 15, 4.2, turf[i % 3 === 1 ? 1 : i % 2 ? 0 : 2], { bare: 1, lift: 0.9, v: i < 3 ? -0.2 : 0 });
    }
    const g = h.piece(X([[-58, -44, 1], [-53, -61], [-22, -70], [15, -69], [50, -61], [59, -42, 1], [47, -47], [36, -38, 1], [24, -49], [10, -41, 1], [-4, -50], [-18, -39, 1], [-31, -49], [-44, -36, 1]]), turf[0], { lift: 2, edge: 0.8 });
    h.on(g, () => {
      h.flat([[-70, -50], [-20, -52], [20, -50], [70, -54], [70, -30], [-70, -30]], turf[0], { v: -0.35 });
      h.flat([[-6, -80], [44, -66], [62, -48], [70, -80]], turf[1], { v: 0.2 });
    });
    if (sign) for (const l of DIGIT[sign](h)) h.piece(l, '#e6d3a4', { lift: 1.4, edge: 0.7, v: 0.1 });
  }
  const lump = (id, px) => {
    const [, n, m, turf] = /^lump(\d)(\d?)(frozen|desert|other)$/.exec(id),
      k = Math.max(0.2, Math.ceil(px * V.dpr * 8 - 0.01) / 8);
    return [id + here() + '@' + k, -70, -102, 140, 126, k, h => sod(h, +n, m, turfOf(turf)), +n];
  };
  P.print = (c, id, px) => {
    if (!on() || !/^lump\d/.test(id)) return false;
    const q = lump(id, px);
    let p = kept.get(q[0]);
    if (!p && !(p = take(q[0], () => piece(...q))).soon) kept.set(q[0], p);
    c.drawImage(P.lit(p), p.l * px, p.t * px, p.w * px, p.h * px);
    return true;
  };
  // The swelling, with its grass still on, and the cracks it leaves behind. n: how many cracks, b: which way they lie
  P.mole = (c, x, y, w, h, n, b, U, turf, light) => {
    if (!on()) return false;
    const e = thick(),
      col = turfOf(turf),
      L = q => light(q);
    if (n > 1) {
      const line = Array.from({ length: n + 1 }, (_, i) => [x - b * i * U * 0.03, y + (i % 2 ? -1 : 1) * U * 0.0045]);
      lay(c, way(along(line, U * 0.019, U * 0.007)), L('#8a6a49'), e, { shade: 0 });
      c.fillStyle = L('#2c2018');
      c.fill(way(along(line, U * 0.011, U * 0.003)));
    }
    if (w > 1) {
      const at = l => l.map(([p, q]) => [x + p * w, y + q * h]);
      lay(c, way(at([[-1.15, 0.08], [-0.86, -0.14], [-0.6, -0.42], [-0.4, -0.84], [-0.12, -1.04], [0.2, -1.02], [0.44, -0.78], [0.66, -0.36], [0.88, -0.12], [1.15, 0.08], [0.5, 0.17], [-0.5, 0.17]])), L('#7a5b40'), e);
      for (let i = -3; i < 4; i++) {
        const u = x + i * w * 0.16,
          v = y - h * (0.93 - Math.abs(i) * 0.1),
          t = U * (0.019 + ((i * 7) & 3) * 0.0035),
          d = i * U * 0.004;
        lay(c, way([[u - U * 0.005, v], [u + d * 0.5 - U * 0.003, v - t * 0.6], [u + d, v - t], [u + d * 0.4 + U * 0.004, v - t * 0.5], [u + U * 0.005, v]]), L(col[i & 1 ? 1 : 2]), e * 0.7);
      }
      lay(c, way(at([[-0.62, -0.36], [-0.42, -0.84], [-0.12, -1.06], [0.2, -1.04], [0.46, -0.78], [0.64, -0.38], [0.44, -0.5], [0.3, -0.34], [0.1, -0.52], [-0.1, -0.36], [-0.3, -0.54], [-0.44, -0.36]])), L(col[0]), e * 0.8);
    }
    return true;
  };
  // Whatever stands in front of the toads for a while: their tongues come up from behind it, and not out of it (paper-toads.js).
  P.inFront = (c, box, paint) => on() && TE.paperToads.inFront && c === TE.scene.c && TE.paperToads.inFront(c, box, paint);
  P.stands = (c, stamp, p, x, y, z) => {
    if (!on()) return false;
    const k = z / 100,
      draw = c => stamp(c, p, x, y, z);
    draw(c);
    P.inFront(c, [x + p.l * k, y + p.t * k, x + (p.l + p.w) * k, y + (p.t + p.h) * k], draw);
    return true;
  };
  // The crack begins in the grass, and not in the air above that.
  const inTurf = L => {
    const i = L.findIndex(p => p[1] > -71);
    if (i < 1) return L;
    const [a, b] = [L[i - 1], L[i]];
    return [[lerp(a[0], b[0], (-71 - a[1]) / (b[1] - a[1])), -71], ...L.slice(i)];
  };
  // It cracks: a slit, and a torn edge of the paper on both sides of it.
  P.crack = (c, L, n, s) => {
    if (!on()) return false;
    if (n < 2) return true;
    const l = inTurf(L.slice(0, n)).map(([x, y]) => [x * s, y * s]);
    lay(c, way(along(l, 8 * s, 5 * s)), '#d9c096', thick() * 0.6, { edge: 0 });
    c.fillStyle = INK;
    c.fill(way(along(l, 4.4 * s, 1.4 * s)));
    return true;
  };
  // And where it has come apart one sees how thick it was. d: which half
  P.torn = (c, L, s, d, light) => {
    if (!on()) return false;
    const l = inTurf(L).map(([x, y]) => [x * s, y * s]),
      far = w => [...l, ...l.slice().reverse().map(([x, y], i) => [x + d * w * s * (0.8 + 0.4 * hash(i, 7)), y])];
    c.fillStyle = light('#4a3526');
    c.fill(way(far(8)));
    c.fillStyle = light('#d9c096');
    c.fill(way(far(2.8)));
    return true;
  };
  // What was in it is worth looking at: a paper sun, for a moment. It is cut smaller when it goes.
  P.burst = (c, x, y, r, a) => {
    if (!on()) return false;
    const k = a > 0.9 ? 1 : a > 0.66 ? 0.8 : a > 0.42 ? 0.5 : 0, // in three steps
      e = thick();
    if (!k) return true;
    const ring = (n, R, q) => way(round(n * 2, (g, i) => [x + Math.cos(g + 0.2) * R * (i & 1 ? q : 1), y + Math.sin(g + 0.2) * R * (i & 1 ? q : 1)]));
    const sun = ring(13, r * 0.6 * k, 0.72);
    lay(c, sun, '#e6d2a0', e);
    P.inFront(c, [x - r * 0.6, y - r * 0.6, x + r * 0.6, y + r * 0.6], c => c.fill(sun));
    lay(c, ring(11, r * 0.4 * k, 0.78), '#f6efd4', e);
    return true;
  };
  P.hole = (c, x, y, rx, ry, col) => {
    if (!on()) return false;
    if (rx < 2) return true;
    lay(c, way(round(17, (a, i) => [x + Math.cos(a) * rx * (0.96 + 0.08 * hash(i, 21)), y + Math.sin(a) * ry * (0.94 + 0.12 * hash(i, 22))])), col, thick(), { shade: 0 });
    return true;
  };
  // It has been asleep in there. It had no idea. L: the middle of it, from the ground up, u: how sorry it is, light: the light of the hour
  P.worm = (c, L, u, light) => {
    if (!on()) return false;
    const S = light('#b06d4b'),
      n = L.length - 1,
      [x, y] = L[n],
      e = 1.3;
    const all = way([...along(L, 22, 16)]);
    lay(c, all, S, e);
    P.inFront(c, [Math.min(...L.map(q => q[0])) - 14, Math.min(...L.map(q => q[1])) - 12, Math.max(...L.map(q => q[0])) + 14, Math.max(...L.map(q => q[1]))], c => (c.fill(all), c.beginPath(), c.arc(x, y, 9.6, 0, TAU), c.fill()));
    c.fillStyle = light('#8a5038');
    c.fill(way([...L.map(([a, b], i) => [a - 11 + i * 0.3, b]), ...L.slice().reverse().map(([a, b]) => [a - 3.4, b])]));
    // it is a grown worm
    lay(c, way(along(L.slice(3, 6), 25, 24)), light('#d6a078'), e);
    for (const i of [1, 2, 7, 8]) {
      c.fillStyle = light('#7c4631');
      c.fill(way([[L[i][0] - 8, L[i][1] - 1], [L[i][0], L[i][1] + 2.4], [L[i][0] + 8, L[i][1] - 1], [L[i][0], L[i][1] + 0.6]]));
    }
    lay(c, way(round(13, a => [x + Math.cos(a) * 9.6, y + Math.sin(a) * 9.2])), S, e);
    const ex = x + u * 3,
      ey = y + u * 4,
      dot = (a, b, r, col) => {
        c.fillStyle = col;
        c.fill(way(round(8, q => [a + Math.cos(q) * r, b + Math.sin(q) * r * 1.15])));
      };
    // two small eyes, and lids that have gone up in the middle
    for (const d of [-1, 1]) {
      dot(ex + d * 4.5, ey - 0.6, 3.2, light('#efe3c8'));
      dot(ex + d * 4.2 + u, ey + 0.4 + u, 1.9, INK);
      c.fillStyle = light('#8a5038');
      c.fill(way([[ex + d * 9, ey - 2.4], [ex + d * 8.6, ey - 5.6], [ex + d * 1.6, ey - 7.4], [ex + d * 1.4, ey - 4.6]]));
    }
    c.fillStyle = INK;
    c.fill(way([[ex - 3.4, ey + 7], [ex, ey + 5.4], [ex + 3.4, ey + 7], [ex, ey + 6.6]]));
    return true;
  };

  /* ---------- the clawed frog ---------- */
  // Her arm, and four long fingers, and what she is called after. S, E, W: shoulder, elbow, wrist. up: which way the hand points, open: how far it is
  P.arm = (c, S, E, W, up, open, wag, L, s) => {
    if (!on()) return false;
    if (!L.genes) L = { ...L, skin: TE.light.col('#a8b3ae', 'far'), ink: TE.light.col('#3f4c4d', 'far') }; // what she is cut from
    const e = clamp(1 / s, 0.6, 1.6) * thick() * 0.8,
      limb = bow(S[0] * 1.42, S[1] + 4, E[0], E[1], W[0], W[1], 9),
      joint = (x, y, r) => round(11, a => [x + Math.cos(a) * r, y + Math.sin(a) * r]).reverse(),
      F = [-0.8, -0.27, 0.25, 0.76].map((b, i) => {
        const k = up + (b + wag * i) * open,
          n = [19, 24, 24, 19][i];
        return [Math.cos(k), Math.sin(k), n];
      }),
      [x, y] = W,
      dark = both(L.skin, L.ink, 0.35);
    // the nails are behind the tips of them
    c.fillStyle = L.ink;
    for (const [a, b, n] of F) c.fill(way([[x + a * (n - 2) - b * 3, y + b * (n - 2) + a * 3], [x + a * (n + 8), y + b * (n + 8)], [x + a * (n - 2) + b * 3, y + b * (n - 2) - a * 3]]));
    F.forEach(([a, b, n], i) => lay(c, way(along([[x, y], [x + a * n * 0.6, y + b * n * 0.6], [x + a * n, y + b * n]], 8, 5.4)), i < 2 ? dark : L.skin, e));
    lay(c, ways([along(limb, 16, 10.5), joint(...limb[0], 8.6), joint(...W, 6.4)]), L.skin, e);
    c.fillStyle = dark;
    const n = limb.length,
      edge = along(limb, 16, 10.5),
      [one, two] = [edge.slice(0, n).reverse(), edge.slice(n)];
    c.fill(way([...limb, ...(one[n >> 1][0] < two[n >> 1][0] ? one : two)])); // the side that is turned away from the lamp
    c.fillStyle = L.skin;
    c.fill(way(joint(x, y, 5.6)));
    return true;
  };
  // What goes over, as under the lid of a photocopier: three strips of light, and the one in front has got a hard edge.
  P.scan = (c, x, w, H, a) => {
    if (!on()) return false;
    c.globalCompositeOperation = 'source-over';
    const k = V.calm ? 0.5 : 1;
    for (const [l, r, o, col] of [[-0.5, 0.3, 0.13, '#dbeadb'], [-0.24, 0.3, 0.2, '#e6f0de'], [0.06, 0.28, 0.5, '#f6f5e2']]) {
      c.globalAlpha = o * k;
      c.fillStyle = col;
      c.fill(way([[x + l * w * a, -9], [x + r * w * a, -9], [x + r * w * a + w * 0.03, H * 0.4], [x + r * w * a - w * 0.01, H + 9], [x + l * w * a, H + 9], [x + l * w * a - w * 0.03, H * 0.6]]));
    }
    c.globalAlpha = 1;
    return true;
  };
  // Somebody she has copied: cut from the same sheets, and then there was not much ink left. What has been cut once is only bleached once.
  const plain = new WeakMap(),
    lit = TE.light.lit;
  let inkless = false;
  function bleached(cv) {
    let b = plain.get(cv);
    if (b) return b;
    b = canvas(cv.width, cv.height);
    const c = b.getContext('2d'),
      { width: w, height: h } = b;
    c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = 'color';
    c.globalAlpha = 0.94;
    c.fillStyle = '#93a39c';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.18;
    c.fillStyle = '#f1efe2';
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(cv, 0, 0);
    plain.set(cv, b);
    return b;
  }
  TE.light.lit = (key, cv, z, side, u, o) => (inkless && o && o.paper !== undefined ? lit(key + '~', bleached(cv), z, side, u, o) : lit(key, cv, z, side, u, o));
  P.copy = (c, paint) => {
    if (!on()) return false;
    inkless = true;
    try {
      paint(c);
    } finally {
      inkless = false;
    }
    return true;
  };
  // You, as she sees you: with your mouth shut, and with your tongue out. h: you, tall: how high your hats are, P: as for drawToad
  P.snap = (h, tall, pose) => {
    const long = Math.ceil(h.size * V.dpr),
      k = long / 100,
      cv = canvas(250 * k, (172 + tall) * k),
      [x, y] = [Math.round(125 * k), Math.round((132 + tall) * k)];
    TE.toads.drawToad(cv.getContext('2d'), TE.variants.of(h), x, y, long, pose, 1, 'hero', 1);
    return { cv: bleached(cv), x, y, long, open: !!pose.open };
  };
  // One of the twenty. It stands up on its hinge, puts out its tongue, and is folded down again.
  P.ghost = (c, q, face) => {
    if (!on()) return false;
    const out = TE.paperToads.licks(q),
      f = face[out ? 1 : 0],
      { t } = q,
      up = t < 0.04 ? 0.45 : t < 0.08 ? 0.84 : t < 0.46 || out ? 1 : t < 0.52 ? 0.78 : t < 0.58 ? 0.46 : 0.18,
      m = c.getTransform(),
      k = (q.size * m.a) / f.long,
      M = [k, 0, 0, k * up, Math.round(m.e + q.x * m.a), Math.round(m.f + q.y * m.d)],
      u = q.size / 100;
    lay(c, way(round(15, a => [q.x - 3 * u + Math.cos(a) * 64 * u, q.y + 3 * u + Math.sin(a) * 10 * u])), 'rgba(6,30,36,.42)', 0, { shade: 0, edge: 0 });
    c.save();
    c.setTransform(...M);
    c.drawImage(f.cv, -f.x, -f.y);
    c.restore();
    TE.paperToads.twin(c, q, f, M);
    return true;
  };

  /* ---------- cut ahead ---------- */
  // As soon as somebody is there who can do one of the thirty-six, whatever is large in it is cut, a strip at a time while nothing is going on
  // (paper-ahead.js), and waits on the shelf until it is asked for. What is small can be cut when it is wanted.
  const three = id => m => [0, 1, 2].map(i => [id, m, i]),
    four = id => m => [0, 1, 2, 3].map(i => [id, m, i]),
    LARGE = {
      storm: m => [...three('cloud')(m), ...three('lightcloud')(m), ['bones'], m === 'frost' ? ['cube'] : ['roast', m === 'gold' ? 'gold' : 'storm'], ...(m === 'gold' ? [['rod']] : [])],
      frost: three('crystal'),
      ember: m => [...four('flame')(m), ...({ frost: [['meringue']], moon: [['candle']], gold: [['toast']], moss: [['green', m], ['green', m, 1], ['shroom', m], ['shroom', m, 1], ['bloom', m, 1]] }[m] || [])],
      moon: m => [['core', m], ['dusk'], ...(m === 'storm' ? three('cloud')(m) : m === 'moss' ? [['bloom', m], ['bloom', m, 2], ['green', m, 1], ['green', m, 2], ['shroom', m]] : [])],
      gold: m => [['coin', m]],
      moss: m => [...three('turf')(m), ...three('bloom')(m), ...four('green')(m), ['shroom', m], ['shroom', m, 1], ['rare', m], ...(m === 'gold' ? [['tree']] : [])]
    },
    MODS = {
      storm: () => [['cloud', 'storm', 1]],
      frost: grand => [['rime', grand ? 1 : 0]],
      moss: grand => [['vine', 'moss'], ['vine', 'moss', 1], ['big', 'moss'], ...(grand ? [['big', 'moss', 1]] : [])]
    },
    DIM = /^(cloud|turf|bloom|green|shroom|rare|tree|vine|big)$/, // the others have a light of their own
    MOST = 5e7, // bytes. A pond has got other things to keep as well
    CALM = 5; // ms of strokes at a time, while nothing is going on
  // The frost: a strip, and then one flake after the other
  function frosted(grand) {
    const k = V.dpr;
    return strokes({}, Math.ceil(V.W * k), Math.ceil(V.H * k), c => rime(c, V.W, V.H, V.U, grand).map(fn => c => (c.scale(k, k), fn())));
  }
  // For sheet() in acts-d.js.
  const ice = {};
  TE.lost.on(() => Object.values(ice).forEach(q => (q.now = '')));
  P.sheet = id => {
    const grand = /^rime(\d)$/.exec(id),
      now = size();
    if (!grand || !on()) return null;
    if (!ice[id] || ice[id].now !== now) ice[id] = { now, p: take(id, () => frosted(+grand[1])), from: ice[id] ? -9 : V.t };
    const q = ice[id];
    if (q.p.soon && !q.p.old) q.from = V.t;
    q.t = V.t;
    return q.p.cv;
  };
  // It comes in from outside. How far it may have got, 0 to 1, if it has only just been finished
  P.slid = cv => {
    for (const id in ice) if (ice[id].p.cv === cv) return clamp((V.t - ice[id].from) / 0.4);
    return 1;
  };
  // whose: which of the two below. list: [what it is called on the shelf, how it is begun, whether it wants the light of the hour as well]
  function steps(whose, list, grain = ['brush']) {
    const now = size(),
      todo = [],
      names = new Set(list.map(q => q[0]));
    for (const [key, q] of shelf) if (q.whose === whose && (q.at !== now || !names.has(key))) shelf.delete(key);
    // the grain comes first, four bits of it at a time
    if (list.length) for (const id of grain) for (let i = making(id).length; i > 0; i -= 4) todo.push(c => making(id).length && (making(id).splice(0, 4).forEach(fn => fn()), c.drawImage(making(id).cv, 0, 0, 1, 1)));
    let bytes = 0;
    for (const [key, begin, dim] of list) {
      const q = held(key) || Object.assign(begin(), { at: now });
      bytes += q.bytes;
      if (bytes > MOST) break;
      shelf.set(key, Object.assign(q, { whose }));
      todo.push(c => {
        if (!q.p.soon) return;
        q.step(CALM);
        c.drawImage(q.cv, 0, 0, 1, 1); // it is only painted when somebody has a look at it
        if (q.p.soon) return 'more';
      });
      if (dim) todo.push(c => c.drawImage(P.lit(q.p), 0, 0, 1, 1)); // and once in the light of the hour
    }
    return todo;
  }
  // What one of them takes, for steps()
  const needs = ({ verb, mod }) =>
    [...LARGE[verb](mod), ...(MODS[mod] ? MODS[mod](verb === mod) : [])].map(([id, m = 'storm', i = 0]) => {
      const key = id === 'rime' ? id + m : [id, m, i].join('.');
      return [key, id === 'rime' ? () => frosted(m) : () => piece(...wants(id, m, i)), DIM.test(id)];
    });
  // One of them has been used, and not everything is there: what has been asked for goes first, and what is left of the time in each frame is for the rest
  // of the list, before anybody asks.
  let last = null,
    over = 0;
  V.join('step', () => {
    const t = on() && TE.acts && TE.acts.now;
    if (t && t !== last && t.verb && LARGE[t.verb]) for (const [key, begin] of needs(t)) if (!hurry.has(key) || hurry.get(key).at !== size()) hurry.set(key, held(key) || Object.assign(begin(), { at: size() }));
    if (t) over = V.t;
    last = t;
    for (const id in ice) if (Math.abs(V.t - ice[id].t) > 3) delete ice[id];
    for (const [key, q] of hurry) if (q.at !== size() || (Math.abs(V.t - over) > 3 && !q.p.soon)) hurry.delete(key);
    if (before.size && Math.abs(V.t - over) > 3) before.clear();
  });
  V.join('top', () => {
    if (hurry.size) for (const asked of [true, false]) for (const q of hurry.values()) if (!!q.asked === asked) go(q);
  });
  const can = () => TE.game.rares.abilities(),
    soon = () => can().filter(q => q.verb).sort((a, b) => a.left - b.left);
  if (TE.ahead) {
    TE.ahead.add({
      name: 'thirty-six',
      ripe: () => on() && can().some(q => q.verb && q.left <= 0),
      when: () => on() && (soon().length > 0 || (steps('thirty-six', []), false)), // or away with it
      of: () => soon().map(q => q.verb + '.' + q.mod).sort().join(),
      steps: () =>
        steps(
          'thirty-six',
          [...new Map(soon().flatMap(needs).map(q => [q[0], q])).values()],
          soon().some(q => q.verb === 'frost' || q.mod === 'frost') ? ['brush', 'chalk'] : ['brush'] // ice is of another paper
        )
    });
    const has = id => () => on() && can().some(q => q.kind === id && q.from === 'giga');
    TE.ahead.add({
      name: 'lumps',
      when: has('purple'),
      steps: () => steps('lumps', [1, 2, 3].map(n => lump('lump' + n + n + (/frozen|desert/.test(here()) ? here() : 'other'), (V.U * 0.156) / 100)).map(q => [q[0], () => piece(...q), true]))
    });
    // They themselves. All that he is made of lies in his drawer; this is a copy of it in the light of the two places where he is in the first moments, one
    // for each place, and only if there is room for them.
    const seat = id => (TE.giants && TE.giants.of && TE.giants.of(id)) || {};
    for (const id of ['purple', 'flying', 'goliath', 'clawed'])
      TE.ahead.add({
        name: id,
        when: () => has(id)() && !!seat(id).drawer && !seat(id).filling && TE.sheets.roomy,
        of: () => seat(id).drawer.key + seat(id).size.toFixed(1),
        steps: () => ['far', 'mid'].flatMap(zone => [0, 1].map(open => c => TE.toads.drawToad(c, TE.variants.dress(id), 0, 0, seat(id).size, { look: { x: 0, y: 0 }, open }, V.dpr, zone)))
      });
    TE.ahead.add({
      name: 'stone',
      when: has('goliath'),
      steps: () => Array.from({ length: 8 }, (_, i) => c => P.stone(c, 0, 0, V.U * 0.042, ((i + 0.5) / 8) * TAU, 0, false))
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
