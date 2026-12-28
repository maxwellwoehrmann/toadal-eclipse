/* The title as a poster: she stands low behind the pond, larger than she will ever be again, and everything there is to say has been cut out of her, so the
   night is seen through it. Whoever is about to press a word is answered with an eclipse: the shadow of a toad's head comes up behind the one who is asleep, and
   where it lies the paper is dark and the words are alight. When somebody chooses it goes right over her, the picture comes down to the pond, and out of
   the shadow comes the ordinary Moon in her ordinary place, looking as she always does.
   There is only ever one of her: as long as this is up the pond's own Moon (V.moon) IS the large one, and js/paper-pond.js lays the sky and the light on the
   water to match. The horizon (V.hz) is lower than usual as well, because the picture looks up. Both go back in leave(). */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    T = TE.title,
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    chance = n => (((Math.sin(n * 127.1 + 3.7) * 43758.5453) % 1) + 1) % 1;
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });

  /* ---------- what she is made of ---------- */
  // By the hour: her paper, the paper under it, its cut edge. The five one can choose after the first eclipse are here as well (js/data.js, moonType).
  const HERS = {
      dusk: ['#f3e4b2', '#e4d09a', '#fbf4dc'],
      night: ['#f6ecc6', '#e5d8ab', '#fdf8e6'],
      dawn: ['#f2e9c8', '#e2d6ac', '#fcf8e8'],
      noon: ['#f1f0d8', '#dcdfc0', '#fdfdf2'],
      harvest: ['#e6b566', '#cf974a', '#f6dcaa'],
      blue: ['#bcd6dc', '#9dbec8', '#e2eff1'],
      honey: ['#f1d596', '#dfba74', '#fbeed0'],
      paper: ['#f4eedb', '#e4dcc4', '#fdfaf0']
    },
    // behind her, and in the shadow
    DARK = { hole: '#12303b', deep: '#081a22', shade: '#173a45', sea: '#13323d', edge: '#4c8580', cast: 'rgba(6,18,24,.42)' };
  // 100 is her radius. Her seas are where they always are (workshop/paper/things/moon.js), and between the words there are some holes.
  const SEAS = [
      [-130, -20, -99, -26, -93, 10, -76, 46, -44, 76, 4, 92, 40, 94, 60, 130, -130, 130],
      [46, 22, 66, 12, 92, 18, 96, 44, 70, 62, 50, 50]
    ],
    HOLES = [
      [-86, -9, 4.4, 5.8],
      [89, -3, 3.6, 5],
      [3, 30, 5.2, 3.6],
      [-4, 21, 2.4, 1.8]
    ];
  // Scissors: short bites that are nearly straight.
  function snip(p, x, y, r, n, seed, rough = 0.004, sy = r) {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * chance(seed + i)) / n) * TAU,
        k = 1 + (chance(seed * 3 + i) - 0.5) * 2 * rough,
        X = x + Math.cos(a) * r * k,
        Y = y + Math.sin(a) * sy * k;
      i ? p.lineTo(X, Y) : p.moveTo(X, Y);
    }
    p.closePath();
    return p;
  }
  // A curve through some points, for what has no corners.
  function curve(p, L, x, y, k, shut = true) {
    const n = L.length / 2,
      at = i => [x + L[((i + n) % n) * 2] * k, y + L[((i + n) % n) * 2 + 1] * k];
    p.moveTo(...at(0));
    for (let i = 0; i < (shut ? n : n - 1); i++) {
      const a = at(shut || i ? i - 1 : 0),
        b = at(i),
        c = at(i + 1),
        d = at(shut || i < n - 2 ? i + 2 : i + 1);
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    p.closePath();
    return p;
  }
  const paper = (c, col, kind, tk) => {
    const K = TE.paperPond && TE.paperPond.kit;
    return K && TE.paperPond.now ? K.paint(c, col, kind, tk, TE.paperPond.now.u, V.dpr) : col;
  };
  // The chalk that is in large letters as well
  function chalk(c, w, a) {
    if (!TE.cut || !TE.cut.paper) return;
    const p = c.createPattern(TE.cut.paper, 'repeat');
    p.setTransform(new DOMMatrix([0.6, 0, 0, 0.6, 0, 0]));
    c.save();
    c.globalCompositeOperation = 'overlay';
    c.globalAlpha = a;
    c.fillStyle = p;
    c.fillRect(-w, -w, w * 2, w * 2);
    c.restore();
  }

  /* ---------- where everything is ---------- */
  // R: her radius, x and y her middle, hz the horizon; all of the poster in px. The hills reach .175 U over the horizon in the middle of the pond, and at both
  // sides there are trees of .4 U: in a narrow window the words are up there above them, and in a wide one she lies lower, between them.
  function poster(W, H) {
    const U = Math.min(W, H * 1.15),
      tall = clamp((H / W - 0.9) / 0.5),
      hz = lerp(0.775, 0.68, tall),
      top = H * 0.011,
      foot = 0.355, // where the last line ends, R = 1
      low = Math.min(W * 0.53, H * 0.424),
      free = low * 0.88 < W / 2 - U * 0.205,
      up = free ? 0.175 : 0.4,
      R = free ? low : Math.max(Math.min(W * 0.525, (hz * H - top - up * U) / (1 + foot)), (W / 2 - U * 0.205) / 0.88);
    return { W, H, U, tall, hz, R, x: W / 2, y: Math.max(hz * H - (R * 0.88 < W / 2 - U * 0.2 ? 0.175 : up) * U - R * foot, R + top) };
  }
  const hourOf = N => (!N ? 'dusk' : N.q.b && N.q.k > 0.5 ? N.q.b : N.q.a);
  const NAME = [...'Toadal Eclipse'];
  // Every letter for itself: { ch, x, y, turn, z }, R = 1
  function letters(c, words) {
    const font = z => (c.font = `${z}px ${TE.cut ? TE.cut.FONT : 'sans-serif'}`),
      wide = (ch, z) => (font(100), (c.measureText(ch).width / 100) * z),
      out = [],
      seen = {},
      twin = ch => ((seen[ch] = (seen[ch] || 0) + 1) % 2 || !TE.cut || !TE.cut.other ? ch : TE.cut.other(ch)),
      hand = i => (chance(i * 7.7) - 0.5) * 2;
    // the name goes round
    {
      const z = 0.275,
        r = 0.695,
        gap = 0.03 * z,
        w = NAME.map(ch => (ch === ' ' ? 0.2 * z : wide(ch, z)) + gap),
        long = w.reduce((a, b) => a + b, 0),
        rr = r + z * 0.2; // it is measured a little above their feet, or their heads would stand too far apart
      let a = -long / 2 / rr;
      NAME.forEach((ch, i) => {
        const m = a + w[i] / 2 / rr;
        a += w[i] / rr;
        if (ch !== ' ') out.push({ ch: twin(ch), x: Math.sin(m) * r, y: -Math.cos(m) * r, turn: m + hand(i) * 0.022, z: z * (/[TE]/.test(ch) ? 1.05 : 1) });
      });
    }
    const line = (text, x, y, z) => {
      const w = [...text].map(ch => (ch === ' ' ? 0.22 * z : wide(ch, z)) + 0.03 * z),
        long = w.reduce((a, b) => a + b, 0);
      let a = x - long / 2;
      [...text].forEach((ch, i) => {
        if (ch !== ' ') out.push({ ch: twin(ch), x: a + w[i] / 2, y: y + hand(i + text.length) * 0.012 * z, turn: hand(i * 3 + text.length) * 0.026, z });
        a += w[i];
      });
      return { x: x - long / 2, y: y - z * 0.82, w: long, h: z * 1.04 };
    };
    return { all: out, box: { play: line(words.play, 0, 0.075, 0.345), settings: line(words.settings, -0.485, 0.32, 0.182), guide: line(words.guide, 0.505, 0.32, 0.182) } };
  }

  /* ---------- she is painted, once for each size of the window ---------- */
  // bright: she herself, and the night in the words. dim: she in the shadow, and the light in the words. out: in the shadow, and nothing more to say.
  function paint(P, words) {
    const { R } = P,
      d = V.dpr,
      pad = R * 0.05 + 6,
      size = (R + pad) * 2 * d,
      sheet = () => {
        const cv = make(size, size),
          c = cv.getContext('2d');
        c.setTransform(d, 0, 0, d, (R + pad) * d, (R + pad) * d);
        return [cv, c];
      },
      N = TE.paperPond && TE.paperPond.now,
      kind = TE.game.state.moonType,
      [col, under, edge] = HERS[kind] || HERS[hourOf(N)] || HERS.dusk,
      u = R / 100,
      [bright, a] = sheet(),
      [dim, b] = sheet(),
      [out, o] = sheet(),
      [mask, m] = sheet(),
      [tmp, t] = sheet(),
      L = letters(a, words),
      write = c => {
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        for (const q of L.all) {
          c.save();
          c.translate(q.x * R, q.y * R);
          c.rotate(q.turn);
          c.font = `${q.z * R}px ${TE.cut ? TE.cut.FONT : 'sans-serif'}`;
          c.fillText(q.ch, 0, 0);
          c.restore();
        }
      },
      lay = (c, cv, dx = 0, dy = 0) => c.drawImage(cv, -(R + pad) + dx, -(R + pad) + dy, R * 2 + pad * 2, R * 2 + pad * 2),
      wipe = () => {
        t.globalCompositeOperation = 'source-over';
        t.clearRect(-R - pad, -R - pad, (R + pad) * 2, (R + pad) * 2);
      },
      all = c => c.fillRect(-R - pad, -R - pad, (R + pad) * 2, (R + pad) * 2),
      round = snip(new Path2D(), 0, 0, R, 46, 12, 0.0035),
      seas = SEAS.map(q => curve(new Path2D(), q, 0, 0, u)),
      holes = HOLES.map(([x, y, rx, ry], i) => snip(new Path2D(), x * u, y * u, rx * u, 9, i * 9 + 4, 0.05, ry * u)),
      deep = Math.max(1.6, 0.0125 * R), // how thick her paper is
      thin = Math.max(0.8, 0.0042 * R);
    m.fillStyle = '#000';
    write(m);
    // she, bright
    a.save();
    a.translate(-deep * 0.9, deep);
    a.fillStyle = DARK.cast;
    a.fill(round);
    a.restore();
    a.save();
    a.translate(thin, -thin);
    a.fillStyle = edge;
    a.fill(round);
    a.restore();
    a.fillStyle = col;
    a.fill(round);
    a.save();
    a.clip(round);
    a.fillStyle = under;
    a.globalAlpha = 0.62;
    seas.forEach(p => a.fill(p));
    a.globalAlpha = 1;
    for (const p of holes) {
      a.save();
      a.translate(-thin, thin);
      a.fillStyle = edge;
      a.fill(p);
      a.restore();
      a.save();
      a.clip(p);
      a.fillStyle = '#a8935c';
      a.fill(p);
      a.translate(-deep * 0.5, deep * 0.55);
      a.fillStyle = under;
      a.fill(p);
      a.restore();
    }
    chalk(a, R + pad, 0.55);
    a.restore();
    // she, in the shadow, a little smaller, so that there is a thin bright line round it
    const dark = (c, r) => {
      const p = snip(new Path2D(), 0, 0, r, 46, 12, 0.0035);
      c.fillStyle = paper(c, DARK.shade, 'roll', 0.5);
      c.fill(p);
      c.save();
      c.clip(p);
      c.fillStyle = DARK.sea;
      c.globalAlpha = 0.8;
      seas.forEach(q => c.fill(q));
      holes.forEach(q => c.fill(q));
      c.restore();
    };
    dark(b, R * 1.03);
    dark(o, R * 1.03);
    // the words. In a hole the shadow lies on the side the light comes from
    const cut = (c, fill, dusk, rim) => {
      if (rim) {
        wipe();
        lay(t, mask, -thin * 1.1, thin * 1.1);
        t.globalCompositeOperation = 'source-in';
        t.fillStyle = rim;
        all(t);
        lay(c, tmp);
      }
      wipe();
      lay(t, mask);
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = dusk;
      all(t);
      lay(c, tmp);
      wipe();
      lay(t, mask);
      t.globalCompositeOperation = 'source-in';
      lay(t, mask, -deep * 0.8, deep * 0.9);
      t.fillStyle = fill(t);
      all(t);
      lay(c, tmp);
    };
    cut(a, c => paper(c, DARK.hole, 'roll', 0.6), DARK.deep, edge);
    cut(b, () => col, '#b7a56c', DARK.edge);
    return {
      bright, dim, out, R, pad, box: L.box,
      inks: [
        { white: '#fbf3d6', lid: under, edge, line: '#5a4a2e', cast: 'rgba(80,60,24,.34)' },
        { white: '#efe9cf', lid: '#20484f', edge: DARK.edge, line: '#0a1c24', cast: 'rgba(6,18,24,.5)' }
      ]
    };
  }

  /* ---------- her eyes ---------- */
  // Between her name and the first word. The recipe is that of workshop/paper/things/moon.js: a slot with a pale sheet behind it, and a lid folded down over it.
  // They are cut here because on the sheet they are a quarter as large. [x, y, r, turn, how much of it is open], 100 is her radius
  const EYES = [
    [-24, -38, 13, 4, 0.62],
    [21, -41, 14.4, 8, 0.72]
  ];
  const lidOf = (r, shut) =>
    shut
      ? [-1.16 * r, 1, -1.06 * r, -0.3 * r, -0.62 * r, -0.6 * r, 0, -0.7 * r, 0.64 * r, -0.6 * r, 1.08 * r, -0.28 * r, 1.16 * r, 1, 0.86 * r, 0.32 * r, 0.36 * r, 0.5 * r, -0.3 * r, 0.52 * r, -0.84 * r, 0.33 * r]
      : [-1.16 * r, 1, -1.06 * r, -0.36 * r, -0.62 * r, -0.68 * r, 0, -0.8 * r, 0.64 * r, -0.68 * r, 1.08 * r, -0.34 * r, 1.16 * r, 1, 0, 2];
  const poly = (L, x = 0, y = 0) => {
    const p = new Path2D();
    for (let i = 0; i < L.length; i += 2) i ? p.lineTo(L[i] + x, L[i + 1] + y) : p.moveTo(L[i] + x, L[i + 1] + y);
    p.closePath();
    return p;
  };
  const slot = (r, gap) => [-r, 0, -0.8 * r, gap * 0.62 * r, -0.3 * r, gap * r, 0.34 * r, gap * 0.98 * r, 0.82 * r, gap * 0.56 * r, r, 0];
  // ink: { white, lid, edge, line, cast }. at: where she looks, both from -1 to 1
  function eye(c, [x, y, r, turn, gap], u, ink, shut, at) {
    c.save();
    c.translate(x * u, y * u);
    c.scale(u, u);
    c.rotate((turn * Math.PI) / 180);
    if (!shut) {
      const s = poly(slot(r, gap));
      c.fillStyle = ink.edge;
      c.fill(poly(slot(r, gap), -0.5, 0.6));
      c.fillStyle = ink.white;
      c.fill(s);
      c.save();
      c.clip(s);
      c.beginPath();
      c.ellipse(at[0] * r * 0.55, lerp(0.13, 0.36, at[1] * 0.5 + 0.5) * r, r * 0.3, r * 0.32, 0, 0, TAU);
      c.fillStyle = '#0c181b';
      c.fill();
      c.fillStyle = 'rgba(60,44,20,.4)'; // what the lid throws on it
      c.fill(poly([-r * 1.2, -4, r * 1.2, -4, r * 1.2, 2.2, 0, 3.6, -r * 1.2, 2.2]));
      c.restore();
    }
    const L = lidOf(r, shut);
    c.fillStyle = ink.cast;
    c.fill(poly(L, -0.8, 0.9));
    c.fillStyle = ink.edge;
    c.fill(poly(L, 0.45, -0.45));
    c.fillStyle = ink.lid;
    c.fill(poly(L));
    // the cut along its lower edge, widest in the middle
    c.fillStyle = ink.line;
    c.beginPath();
    c.moveTo(-1.16 * r, 1);
    if (shut) {
      c.bezierCurveTo(-0.7 * r, 0.62 * r, 0.7 * r, 0.62 * r, 1.16 * r, 1);
      c.bezierCurveTo(0.7 * r, 0.62 * r - 2, -0.7 * r, 0.62 * r - 2, -1.16 * r, 1);
    } else {
      c.quadraticCurveTo(0, 5, 1.16 * r, 1);
      c.quadraticCurveTo(0, 0.6, -1.16 * r, 1);
    }
    c.fill();
    c.restore();
  }

  /* ---------- the shadow ---------- */
  // A toad's head from the front, 1 is half its width; (0, 0) is between his eyes and as high as their tops. How deep it is between them: dip.
  const HEAD = [-1.6, 3.6, -1.5, 1.7, -1.32, 1.22, -1.07, 1.02, -1.1, 0.78, -1.08, 0.56, -0.98, 0.36, -0.98, 0.18, -0.9, 0.04, -0.74, -0.02, -0.57, 0.02, -0.45, 0.08, -0.3, 0.125, 0, 0.135, 0.31, 0.12, 0.45, 0.07, 0.58, 0, 0.76, -0.03, 0.92, 0.04, 1, 0.19, 0.99, 0.37, 1.09, 0.58, 1.1, 0.8, 1.08, 1.03, 1.34, 1.24, 1.52, 1.7, 1.6, 3.6];
  // Where it is, R = 1: x, y (the tops of his eyes) and s (half its width)
  const REST = { x: 0, y: 1.04, s: 0.5, dip: 1.5 },
    ON = { play: { x: 0, y: -0.325, s: 0.86, dip: 1 }, settings: { x: -0.53, y: 0.07, s: 0.42, dip: 1.4 }, guide: { x: 0.54, y: 0.07, s: 0.38, dip: 1.4 } },
    ALL = { x: 0, y: -1.4, s: 1.7, dip: 1 };

  const HALO = 0.6; // the sheets of light round her (js/paper-pond.js) are as large as if she were only that large, or there would be no night left
  // Leaving: the shadow is over all of her after so many seconds, she is where she belongs, and the shadow has gone on
  const DARKER = 0.34,
    HOME = 1.15,
    CLEAR = 1.65;
  let Q = null; // everything there is as long as this is up

  function dress(box, o) {
    const B = V.bg;
    Q = { box, words: Object.fromEntries(o.items.map(i => [i.id, i.text])), b: {}, on: '', near: '', down: '', shade: { ...REST }, look: [-0.6, 0.6], shut: false, blink: 3, t: 0, gone: -1, own: { hang: B.hang, sky: B.sky }, r: V.moon.r, eaten: !!V.moon.gone, home: null, mine: null };
    for (const i of o.items) {
      const b = (Q.b[i.id] = document.createElement('button'));
      b.dataset.id = i.id;
      b.setAttribute('aria-label', i.text);
      b.className = 'moonword';
      b.onclick = () => o.pick(i.id);
      b.onpointerenter = e => e.pointerType !== 'touch' && (Q.near = i.id);
      b.onpointerdown = () => (Q.near = Q.down = i.id);
      b.onpointerup = () => (Q.down = '');
      b.onpointerleave = b.onpointercancel = () => Q.near === i.id && (Q.near = Q.down = '');
      b.onfocus = () => (Q.on = b.matches(':focus-visible') ? i.id : '');
      b.onblur = () => Q.on === i.id && (Q.on = '');
      box.append(b);
    }
    B.hang = hang;
    B.sky = () => {}; // see hang
    stand();
  }
  // The pond is put where the poster wants it, or on its way back. V.resize puts it all where it belongs, and that is remembered.
  function stand() {
    const M = V.moon,
      my = Q.mine;
    if (!my || V.hz !== my.hz || M.x !== my.x || M.y !== my.y) Q.home = { x: M.x, y: M.y, hz: V.hz };
    if (!Q.P || Q.P.W !== V.W || Q.P.H !== V.H) (Q.P = poster(V.W, V.H)), (Q.art = null);
    const { P, home } = Q,
      k = Q.gone < 0 ? 1 : V.calm ? (Q.gone < DARKER ? 1 : 0) : 1 - soft(ramp(Q.gone, DARKER * 0.6, HOME));
    Q.k = k;
    V.hz = lerp(home.hz, P.hz, k);
    M.x = lerp(home.x, P.x / P.W, k);
    M.y = lerp(home.y, P.y / P.H, k);
    Q.R = Q.eaten ? P.R * k : Q.r * P.U * Math.pow(P.R / P.U / Q.r, k);
    M.r = Q.eaten ? Q.r : (Q.R / P.U) * lerp(1, HALO, k);
    Q.mine = { x: M.x, y: M.y, hz: V.hz };
    // The pond that was cut for the poster is not to be laid under the ordinary one while that comes, with her large sheets of light. js/paper-pond.js does
    // so for one that is as wide as the window; one that is not has its sky laid anew.
    const N = TE.paperPond && TE.paperPond.now;
    if (Q.gone >= 0 && N && N.g && N.g.W === V.W && Math.abs(N.g.hz - Q.home.hz * V.H) > 1) N.g.W -= 0.01;
  }
  V.join('size', q => {
    if (Q && q.hero) stand();
    return 1;
  });
  function over() {
    Object.assign(V.bg, Q.own);
    Object.assign(V.moon, { x: Q.home.x, y: Q.home.y, r: Q.r });
    V.hz = Q.home.hz;
    Q = null;
  }

  /* ---------- she ---------- */
  // In the garden the hills and the trees stand in front of her. In the other places there is something large in the middle, and there she has come down as
  // far as the water, in front of all of it.
  const forward = () => TE.game.state.pond !== 'garden';
  function hang(c, W, H, env, fn) {
    if (Q.k === 0) return passed(c, W, H, env, fn);
    if (forward()) return void (V.bg.sky = Q.own.sky);
    // The clouds are behind her, or they would go by in front of the words. On her way back they are in front of her again.
    if (Q.gone < 0.5) Q.own.sky.call(V.bg, c, W, H, env);
    else V.bg.sky = Q.own.sky;
    she(c, W, H);
  }
  function she(c, W, H) {
    const { P } = Q,
      key = [P.W, P.H, V.dpr, !!(TE.cut && TE.cut.paper), !!TE.paperPond.now, TE.game.state.moonType, hourOf(TE.paperPond.now), document.fonts && document.fonts.check('40px "Bagel Fat One"')].join();
    if (!Q.art || (Q.art.key !== key && Q.gone < 0)) {
      Q.art = Object.assign(paint(P, Q.words), { key });
      place();
    }
    const A = Q.art,
      x = V.moon.x * W,
      y = V.moon.y * H,
      r = Q.R,
      k = r / P.R,
      half = (A.R + A.pad) * k,
      line = V.hz * H + 0.02 * V.U,
      d = V.dpr,
      whole = v => Math.round(v * d) / d,
      // as long as she stands still a dot of hers is a dot on the screen, and that is three times as quick
      lay = cv => (Q.k === 1 ? c.drawImage(cv, whole(x - half), whole(y - half), cv.width / d, cv.height / d) : c.drawImage(cv, x - half, y - half, half * 2, half * 2)),
      sh = Q.shade;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, line);
    c.clip();
    const face = (cv, n) => {
      lay(cv);
      if (Q.eaten) return;
      c.save();
      c.translate(x, y);
      for (const e of EYES) eye(c, e, r / 100, A.inks[n], Q.shut, Q.look);
      c.restore();
    };
    face(A.bright, 0);
    c.save();
    c.beginPath();
    c.arc(x - r * 0.007, y + r * 0.007, r * 0.974, 0, TAU);
    c.clip();
    // If she has been eaten this is only where she was: dark, with the light in the words. Then it is the other way round, and what comes up is bright.
    if (Q.eaten) lay(A.dim);
    if (sh.y < 0.98) veil(c, x, y, r, sh, () => (Q.eaten ? lay(A.bright) : face(A.dim, 1)));
    if (Q.gone >= 0 && Q.last.y < 0.98) veil(c, x, y, r, Q.last, () => lay(A.out));
    c.restore();
    if (!forward()) land(c, Math.floor((x - half) * V.dpr) / V.dpr, Math.ceil(half * 2 * V.dpr) / V.dpr);
    c.restore();
  }
  // She is the ordinary one again, and what lay over her goes on to the lower left.
  function passed(c, W, H, env, fn) {
    V.bg.sky = Q.own.sky;
    Q.own.hang.call(V.bg, c, W, H, env, fn);
    if (V.calm || V.moon.gone || V.moon.up || !Q.art) return;
    const { R, pad, out } = Q.art,
      x = V.moon.x * W,
      y = V.moon.y * H,
      r = Q.R,
      half = ((R + pad) * r) / R,
      t = soft(ramp(Q.gone, HOME, CLEAR)) * 2.15 * r;
    if (t >= 2.1 * r) return;
    c.save();
    c.beginPath();
    c.arc(x, y, r * 0.99, 0, TAU);
    c.clip();
    c.beginPath();
    c.arc(x - t * 0.86, y + t * 0.5, r * 0.975, 0, TAU);
    c.clip();
    c.drawImage(out, x - half, y - half, half * 2, half * 2);
    c.restore();
  }
  function veil(c, x, y, r, sh, fn) {
    const p = curve(new Path2D(), HEAD.map((v, i) => (i % 2 && Math.abs(HEAD[i - 1]) < 0.55 ? v * sh.dip : v)), x + sh.x * r, y + sh.y * r, sh.s * r),
      e = Math.max(0.8, Q.P.R * 0.004);
    c.save();
    c.translate(-e * 1.6, -e * 1.2);
    c.fillStyle = DARK.cast;
    c.fill(p);
    c.restore();
    c.save();
    c.translate(e, -e);
    c.fillStyle = DARK.edge;
    c.fill(p);
    c.restore();
    c.save();
    c.clip(p);
    fn();
    c.restore();
  }
  // Whatever stands on the far bank stands in front of her. It has been cut out already, all of it in one piece (js/paper-pond.js).
  function land(c, x, w) {
    const N = TE.paperPond.now;
    if (!N || !N.g) return;
    const { a, b, k } = N.q,
      A = N.g.sets[a] && N.g.sets[a].shore,
      B = b && k > 0.02 && N.g.sets[b] && N.g.sets[b].shore,
      put = q => c.drawImage(q.cv, q.x / N.dpr, q.y / N.dpr, q.cv.width / N.dpr, q.cv.height / N.dpr);
    c.save();
    c.beginPath();
    c.rect(x, 0, w, V.H);
    c.clip();
    if (N.put) {
      if (N.g.shore || A) N.put(N.g.shore || A); // it is on its way
    } else if (A) {
      put(A);
      if (B) {
        c.globalAlpha = k;
        put(B);
        c.globalAlpha = 1;
      }
      if (N.kind.lamps) N.kind.lamps(c, N.g, N.q);
    }
    c.restore();
  }

  // She looks at the word somebody is about to press, at the pointer, or down at whoever is asleep there; and sometimes she would rather not.
  function look(dt) {
    const { P } = Q,
      id = Q.near || Q.on,
      p = V.ptr,
      n = Math.floor(V.t / 4.3),
      far = chance(n);
    if (p && (!Q.ptr || Math.hypot(p.x - Q.ptr[0], p.y - Q.ptr[1]) > 2)) (Q.ptr = [p.x, p.y]), (Q.felt = V.t);
    const at = id
        ? [P.x + (Q.art ? Q.art.box[id].x + Q.art.box[id].w / 2 : 0) * P.R, P.y + P.R * 0.2]
        : p && V.t - (Q.felt === undefined ? -9 : Q.felt) < 2.2
          ? Q.ptr
          : far < 0.6
            ? [V.hero.x, V.hero.y - V.hero.size]
            : [P.x + (far < 0.8 ? -1 : 1) * P.R * 3, P.y],
      dx = at[0] - P.x,
      dy = at[1] - (P.y - P.R * 0.36),
      d = Math.hypot(dx, dy) || 1,
      m = Math.min(1, d / (P.R * 0.6)),
      k = V.calm ? 1 : 1 - Math.exp(-dt * 14);
    Q.look[0] += (clamp((dx / d) * 1.3, -1, 1) * m - Q.look[0]) * k;
    Q.look[1] += (clamp(dy / d, -1, 1) * m - Q.look[1]) * k;
    Q.blink -= dt;
    if (Q.blink < 0) Q.blink = 2.5 + 4 * Math.random();
    Q.shut = Q.gone > 0.1 || (!V.calm && Q.blink < 0.13);
  }

  /* ---------- the buttons lie on the words ---------- */
  function place() {
    const { P, art, b } = Q;
    for (const id in b) {
      const q = art.box[id],
        h = Math.max(id === 'play' ? 60 : 48, q.h * P.R),
        w = q.w * P.R + (id === 'play' ? 28 : 24);
      Object.assign(b[id].style, { left: P.x + (q.x + q.w / 2) * P.R - w / 2 + 'px', top: P.y + (q.y + q.h / 2) * P.R - h / 2 + 'px', width: w + 'px', height: h + 'px' });
    }
  }

  T.looks.moon = {
    dress,
    hero(W, H) {
      const { tall } = poster(W, H),
        { id } = V.hero;
      // the widest of them only just fits, and the flat one has his hands in front of him
      return { x: W / 2, y: H * (lerp(0.935, 0.845, tall) - (id === 'surinam' ? 0.045 : 0)), size: lerp(1, id === 'goliath' ? 1.44 : 1.75, tall) };
    },
    step(dt) {
      if (!Q) return;
      Q.t += dt;
      if (Q.gone >= 0) Q.gone += dt;
      stand();
      // Now and then it comes up by itself, slowly, and goes again. Nobody has to be near for an eclipse.
      const id = Q.near || Q.on,
        slow = !id && !V.calm && Q.t % 15 > 7 && Q.t % 15 < 10.6,
        to = { ...(Q.gone >= 0 ? (Q.eaten ? REST : ALL) : ON[id] || (slow ? ON.play : REST)) };
      Q.pace = Q.gone >= 0 ? 14 : id ? 8 : slow ? 2.4 : Q.pace > 8 ? 8 : Math.max(3, (Q.pace || 3) - dt * 4);
      const k = V.calm ? 1 : 1 - Math.exp(-dt * Q.pace);
      if (Q.gone >= 0) {
        // the light in the words goes out from below, a moment later
        const v = V.calm ? 1 : soft(ramp(Q.gone, 0.08, DARKER));
        Q.last = { x: 0, y: lerp(1, -1.4, v), s: lerp(0.9, 1.7, v), dip: 1 };
      }
      if (Q.gone < 0 && Q.down) (to.y -= 0.035), (to.s += 0.02);
      if (Q.gone < 0 && !V.calm) to.y -= 0.012 * Math.sin(V.t * 1.15); // he breathes, and so does it
      for (const n in to) Q.shade[n] += (to[n] - Q.shade[n]) * k;
      look(dt);
      if (Q.gone > CLEAR) over();
    },
    leave() {
      Q.gone = 0;
      Q.last = { x: 0, y: 1, s: 0.9, dip: 1 };
    }
  };
  // Whatever happens, she is put back.
  V.join('sky', (c, W, H) => {
    if (Q && !T.on) over();
    if (Q && Q.k && forward()) she(c, W, H);
  });
})(typeof window !== 'undefined' ? window : globalThis);
