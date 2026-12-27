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
    { Hand, ell, band, many, holed, canvas, css, tone, mix, hash } = TE.paperNest.scissors,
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
  // share of the pond. box: [left, top, right, bottom], with room for its shadow
  const PIC = (P.PIC = {});
  P.pic = (id, m = 'storm', i = 0) => {
    const q = PIC[id];
    if (!q || !on()) return null;
    const [l, t, r, b] = q.box,
      k = clamp((q.at * V.U * V.dpr) / 100, 0.12, 5);
    return cut(id + '.' + m + '.' + i, l, t, r - l, b - t, k, h => q.fn(h, i, m), 11 + i * 7);
  };
  function cut(key, l, t, w, h, k, fn, seed = 3) {
    const cv = canvas(w * k, h * k),
      c = cv.getContext('2d'),
      u = k / V.dpr;
    c.scale(V.dpr, V.dpr);
    fn(new Hand(c, u * 100, seed).at(-l * u, -t * u, u, 0));
    return { cv, l, t, w: cv.width / k, h: cv.height / k, k, key, paper: true };
  }
  // The hour lies over it like over everything else.
  P.lit = p => TE.light.lit('acts2.' + p.key, p.cv, 'near', 1, 0, { paper: 1 });

  // The weather. Three sheets of cloud, each of them cut from the same few discs
  PIC.cloud = {
    box: [-116, -78, 114, 54],
    at: 0.5,
    fn(h, i, m) {
      const r = n => hash(n + i * 31, 5),
        L = Array.from({ length: 7 }, (_, j) => {
          const u = (j + 0.5) / 7,
            up = Math.pow(Math.sin(u * Math.PI), 0.8);
          return [lerp(-80, 80, u) + r(j) * 10 - 5, 6 - up * (12 + r(j + 9) * 22), 17 + up * (14 + r(j + 19) * 12)];
        }),
        low = Array.from({ length: 5 }, (_, j) => [lerp(-70, 70, j / 4) + r(j + 40) * 14 - 7, 15 + r(j + 50) * 7 - Math.abs(j - 2) * 4, 17 + r(j + 60) * 11]),
        sheet = (dx, dy, k, list = L) => many(...list.map(([x, y, z]) => ell(x + dx, y + dy, z * k, z * k * 0.94, 0, 15)));
      h.piece(sheet(0, 0, 1, [...L, ...low]), SKY[m][2], { lift: 3, edge: 0.8, turn: 17 });
      const mid = h.piece(sheet(5, -11, 0.86), SKY[m][1], { lift: 2.4, edge: 0.7, turn: 17 });
      void mid;
      h.piece(sheet(12, -20, 0.58, L.filter((_, j) => (j + i) % 3 !== 1)), SKY[m][0], { lift: 1.8, edge: 0.7, turn: 17 });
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
  PIC.roast = { box: [-62, -60, 60, 66], at: 0.09, fn: (h, i, m) => toasted(h, m === 'gold') };
  // For one blink you can see right through it. Flies do not have bones. Nobody has told this one.
  PIC.bones = {
    box: [-62, -60, 62, 66],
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
    box: [-60, -62, 62, 60],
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
    box: [-54, -52, 52, 56],
    at: 0.036,
    fn(h) {
      const p = h.piece([[-44, 4], [-32, -34], [2, -44], [38, -28], [45, 8], [26, 38], [-14, 42]], '#dfeeee', { lift: 2.4, edge: 1 });
      shade(h, p, [[-60, -30], [-20, 6], [10, 22], [50, 26], [40, 60], [-60, 60]], '#a9d0d8', -0.1);
    }
  };
  PIC.petal = {
    box: [-46, -56, 46, 58],
    at: 0.034,
    fn(h, i, m) {
      const col = { storm: '#8ba3d6', frost: LILY, ember: '#df7634', moon: '#c4b7df', gold: '#e7b53b', moss: '#f0dcc0' }[m],
        p = h.piece([[0, 46, 1], [-32, 16], [-34, -22], [i ? -10 : -16, -46], [0, i ? -48 : -32], [i ? 10 : 16, -46], [34, -22], [32, 16]], col, { lift: 2 });
      shade(h, p, [[0, 46, 1], [-3, 6], [0, -34], [-60, -50], [-60, 40]], col);
    }
  };
  // A coin. There is a fly on it, because that is what money is here.
  PIC.coin = { box: [-54, -52, 52, 56], at: 0.062, fn: (h, i, m) => money(h, 0, 0, 1, m) };
  // Somebody has put it up on your lily pad, to be on the safe side.
  PIC.rod = {
    box: [-30, -242, 28, 12],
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
    box: [-46, -124, 48, 16],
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
    box: [-54, -120, 54, 12],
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
    box: [-54, -100, 54, 12],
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
    box: [-54, -88, 54, 12],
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
    box: [-62, -136, 60, 14],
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
    box: [-96, -194, 92, 12],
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
      const L = [[0, -28, 1], [-30, -20], [-46, -28, 1], [-52, -40, 1], [-74, -42], [-80, -58, 1], [-50, -66, 1], [-60, -74, 1], [-82, -76], [-86, -92, 1], [-53, -96, 1], [-62, -106, 1], [-78, -112], [-78, -128, 1], [-45, -122, 1], [-54, -136, 1], [-60, -146], [-50, -158, 1], [-20, -144, 1], [-18, -164], [0, -188, 1]],
        R = L.slice(1, -1).reverse().map(([x, y, s], j) => [-x + (j % 3) - 1, y + (j % 4), ...(s ? [1] : [])]),
        hole = (x, y, a) => ell(x, y, 4.6, 9, a, 9),
        p = h.piece(holed([...L, ...R], hole(-24, -76, 34), hole(25, -78, -36), hole(-22, -108, 30), hole(24, -109, -34)), G, { lift: 3, edge: 0.9 });
      h.on(p, () => {
        h.flat([[0, -10, 1], [2, -100], [0, -195, 1], [-120, -195, 1], [-120, 0, 1]], G, { v: -0.4 });
        h.flat([[14, -190], [52, -150], [60, -100], [70, -50], [110, -40], [110, -190]], G, { v: 0.34 });
        for (const y of [-52, -82, -112]) for (const d of [-1, 1]) h.slit([[0, y + 6], [d * 28, y - 4], [d * 60, y - 16]], 2.4, G, d < 0 ? -0.75 : -0.35);
        h.flat(band([[0, -26], [1, -110], [0, -180]], [4.4, 3.4, 1.4]), G, { v: 0.6 });
      });
    }
  };
  // Hanging in from the top, and at the end of it a flower.
  PIC.vine = {
    box: [-48, -8, 46, 246],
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
    box: [-64, -46, 64, 18],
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
    box: [-98, -202, 98, 12],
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
    box: [-82, -82, 80, 84],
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
    box: [-52, -56, 54, 56],
    at: 0.05,
    fn(h, i, m) {
      const [pane, dark] = PANE[m],
        p = h.piece([[[-40, 30, 1], [4, -46, 1], [42, 22, 1]], [[-34, -30, 1], [40, -12, 1], [-6, 44, 1]], [[-20, -46, 1], [26, -30, 1], [16, 44, 1], [-26, 26, 1]]][i], pane, { lift: 2, edge: 1.2, cut: 0, v: 0.2 });
      h.on(p, () => h.flat([[[-40, 30, 1], [4, -46, 1], [-2, 10, 1], [42, 22, 1], [0, 60, 1]], [[-34, -30, 1], [2, -8, 1], [-6, 44, 1], [-60, 20, 1]], [[-20, -46, 1], [0, -4, 1], [16, 44, 1], [-60, 40, 1]]][i], both(pane, dark, 0.5), { cut: 0 }));
    }
  };
  PIC.flake = {
    box: [-54, -54, 52, 56],
    at: 0.03,
    fn(h, i) {
      if (i) return void h.piece(ell(0, 0, 34, 33, 0, 9), LILY, { lift: 2 });
      const arm = a => band([[Math.cos(a) * 46, Math.sin(a) * 46], [-Math.cos(a) * 46, -Math.sin(a) * 46]], 11);
      h.piece(many(...[0.2, 0.2 + TAU / 6, 0.2 + TAU / 3].map(arm)), LILY, { lift: 2, cut: 0 });
    }
  };

  /* ---------- what is left afterwards ---------- */
  PIC.cinder = {
    box: [-46, -46, 46, 48],
    at: 0.042,
    fn(h) {
      h.piece([[-34, 6], [-22, -30], [10, -38], [38, -10], [28, 28], [-10, 36]], '#4a2a22', { lift: 2.4 });
      h.piece([[-20, 6], [-8, -20], [12, -24], [24, -4], [12, 17], [-8, 20]], '#df7430', { lift: 0.8 });
      h.dab(4, -5, 9, 8, 0, '#f6dc92');
    }
  };
  PIC.meringue = {
    // sponge, ice, and a hat that has seen a flame
    box: [-60, -86, 58, 38],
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
    box: [-72, -56, 68, 30],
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
    box: [-58, -62, 56, 62],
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
    box: [-42, -46, 40, 62],
    at: 0.03,
    fn(h) {
      const p = h.piece([[0, 56, 1], [-12, 28], [-32, 6], [-28, -26], [0, -39], [28, -26], [32, 6], [12, 28]], '#9fcbd6', { lift: 2.2 });
      shade(h, p, [[-60, -30], [-10, 0], [2, 60], [-60, 60]], '#5a938a', 0);
    }
  };
  PIC.leaf = {
    box: [-40, -62, 40, 66],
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
    box: [-58, -56, 56, 60],
    at: 0.38,
    fn(h, i, m) {
      const p = h.piece(disc, ROUND[m], { lift: 2.6, edge: 0.8, turn: 11, soft: 0.4 });
      h.on(p, () => h.flat([[4, -60], [34, -34], [44, 0], [38, 60], [70, 60], [70, -60]], ROUND[m], { v: 0.3 }));
      BALL[m](h, p);
    }
  };
  // The side of it that is away from the light: a flat shadow, and it has an edge.
  PIC.dusk = {
    box: [-56, -56, 56, 56],
    at: 0.38,
    fn(h) {
      const p = h.path(h.outline(ell(0, 0, 50.6, 50.6, 0, 30), { cut: 0 }));
      h.on(p, () => {
        h.flat([[-60, -34], [-37, -6], [-14, 24], [20, 40], [44, 42], [44, 70], [-60, 70]], '#0d2430', { a: 0.34, tk: 0 });
        h.flat([[-60, -4], [-43, 12], [-24, 34], [4, 49], [4, 70], [-60, 70]], '#0d2430', { a: 0.3, tk: 0 });
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
