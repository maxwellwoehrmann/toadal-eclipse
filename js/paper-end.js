/* Toadal Eclipse: the ending, out of paper. What happens, when, and for how long is said in finale.js; here is only what it looks like.
   Going up, the sky is torn sheets that lie one behind the other: whoever is higher up sees the next one. The dark comes as a sheet with a hole in
   it that closes, and goes the same way. Light is flat pieces laid on each other, in the papers and the shapes the artists of the light have cut
   for it (sheet-table.js, light). Nothing here glows and nothing gets fainter. Only she herself is a picture. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    P = (TE.paperEnd = {}),
    V = TE.scene,
    TAU = Math.PI * 2,
    DEG = Math.PI / 180,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    pick = i => {
      const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }),
    L = () => TE.sheetTable.data.light,
    LAMP = [0.68, -0.73],
    LIST = { shadow: ['#061218', 0.5], glow: '#f6e6b4' };
  Object.defineProperty(P, 'on', { get: () => !!S && S.any && !!L() && !!L().hers });
  // There is one black, for the dark, for you and for the ground.
  Object.defineProperty(P, 'black', { get: () => (P.on ? L().eclipse.black : '') });
  P.start = () => {
    P.forget();
    if (!P.on) return;
    S.want('finale');
    if (root.setTimeout) for (let i = 0; i < 4; i++) setTimeout(() => TE.finale.on && band(i), 500 + i * 200); // the first ones while the tongues are still on their way
  };
  P.forget = () => {
    you = film = hiccup = plait = null;
    bands.clear();
  };
  const sheet = (c, path, col, U, o = {}) => TE.paperPond.kit.sheet(c, path, col, { u: U / 840, dpr: V.dpr, list: LIST, ...o }),
    grain = (c, col, U, kind = 'roll') => TE.paperPond.kit.paint(c, col, kind, 0.5, U / 840, V.dpr);
  // One of the outlines the artists have cut, corner by corner: so large that it is wide pixels across. n: which of them
  function outline(p, wide, n, x, y, r, high = 1) {
    const { cuts, soft: k } = L(),
      want = clamp(7 + 0.7 * Math.sqrt(wide), 10, 30),
      set = cuts[Object.keys(cuts).reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a))],
      Q = set[n % set.length],
      m = Q.length / 2,
      at = i => {
        const j = ((i + m) % m) * 2;
        return [x + (Q[j] / 1000) * r, y + (Q[j + 1] / 1000) * r * high];
      };
    for (let i = 0; i < m; i++) {
      const [a, b, d] = [at(i - 1), at(i), at(i + 1)];
      p[i ? 'lineTo' : 'moveTo'](lerp(b[0], a[0], k), lerp(b[1], a[1], k));
      p.quadraticCurveTo(b[0], b[1], lerp(b[0], d[0], k), lerp(b[1], d[1], k));
    }
    p.closePath();
  }

  /* ---------- she ---------- */
  // how: -1 awake, and looking anywhere but down, 0 asleep, 1 one look at what is coming, 2 wide awake, 3 without a face
  P.moon = (c, x, y, r, how) => {
    if (!S || !S.has('end.moon')) return false;
    S.draw(c, 'end.moon', x, y, r, { units: 100, keep: 1, frame: Math.abs(how) });
    if (how && how < 3) TE.paperPond.pupils(c, x, y, r, { t: V.t, calm: V.calm, hero: { x: x + r * 9, y: y + r }, lookAt: how > 0 && { x: x - r * 0.4, y: y + r * 4 } }, how === 2 ? 'wide' : 'half');
    return true;
  };
  // The other times she is of whatever paper she is of just now, and has the face she has over the pond.
  P.her = (c, x, y, r) =>
    P.on &&
    TE.paperPond.disc(c, x, y, r, V.dpr) &&
    TE.paperPond.face(c, { hero: V.hero, t: V.t, calm: V.calm, tongues: [], moon: { x, y, r, act: '' } }, 1, 1, 1);
  // The sheets of light behind her. papers: from the inside to the outside. t: they breathe, one after the other
  function hers(c, x, y, r, U, t, papers) {
    const { her } = L().lie;
    for (let i = papers.length - 1; i >= 0; i--) {
      const [k, dx, dy] = her[i],
        z = r * k * (1 + 0.02 * Math.sin(t * 1.3 - i * 0.9));
      sheet(c, (p, a, b) => outline(p, 2 * r * k, 5 + i, x + dx * r + a, y + dy * r + b, z), papers[i], U, { lift: 3.4, edge: 0.9, shine: 0.24 });
    }
  }

  /* ---------- the ride ---------- */
  // How high up a sheet ends, and its paper: from the evening over the pond to where there is nothing. The lower ones lie in front.
  const SKY = [
    [-0.03, '#a8765f'],
    [0.012, '#c18b68'],
    [0.048, '#d6a878'],
    [0.09, '#dfc293'],
    [0.14, '#c9cda4'],
    [0.2, '#a3c4aa'],
    [0.26, '#7fb0a4'],
    [0.325, '#5a9597'],
    [0.39, '#437e88'],
    [0.45, '#346a78'],
    [0.51, '#285767'],
    [0.57, '#1f4757'],
    [0.64, '#193a4a'],
    [0.72, '#152f3e'],
    [0.82, '#122734'],
    [2, '#0f202c']
  ];
  const stars = Array.from({ length: 130 }, (_, i) => [pick(i * 5), pick(i * 5 + 1), 0.6 + 1.6 * pick(i * 5 + 2), pick(i * 5 + 3)]);
  // How large she is up there, and where the one with the bent wing sits: in a wide window she would have her eyes above the upper edge.
  P.size = (U, H) => (P.on ? Math.min(U * 0.36, H * 0.27) : U * 0.36);
  P.perch = (r, H) => (P.on && H * 0.4 < r * 2.18 ? [-0.94, -0.3, -1.25] : [-0.5, -0.93, -0.35]);
  let lowest = SKY[0][1]; // the paper of the sheet that lies at the very bottom just now
  // One sheet of the sky, cut once and kept for as long as it is in sight: its torn edge, and under it one length of its paper.
  // The pond is still growing to the size of the window when it comes down, so it is cut for the window from the beginning.
  const bands = new Map();
  TE.lost.on(P.forget);
  function band(i) {
    const { dpr } = V,
      W = Math.max(innerWidth, V.W),
      U = Math.min(W, innerHeight * 1.15),
      wild = U * 0.028,
      key = [W, U, dpr, S.has('paper.roll')].join();
    let q = bands.get(i);
    if (q && q.key === key) return q;
    const tile = TE.sheetTable.data.garden.tiles.roll,
      len = Math.max(8, Math.round((tile[1] * U * dpr) / 840)) * (tile[2] ? 2 : 1), // as paper-pond.js makes it
      up = Math.ceil(wild * 1.7 * dpr) / dpr,
      top = Math.ceil(wild * 3.4 * dpr),
      cv = make(W * dpr, top),
      c = cv.getContext('2d'),
      paper = make(W * dpr, len), // nothing shows through this one, and so nothing need be mixed when it is laid down
      z = paper.getContext('2d', { alpha: false }),
      n = Math.max(12, Math.ceil(W / 26));
    c.setTransform(dpr, 0, 0, dpr, 0, up * dpr);
    sheet(
      c,
      (p, dx, dy) => {
        for (let j = 0; j <= n; j++) {
          const x = -20 + ((W + 40) * j) / n,
            t = x / U,
            y = wild * (0.9 * Math.sin(t * 3.1 + i * 2.3) + 0.45 * Math.sin(t * 7.7 + i * 5.1) + 0.2 * Math.sin(t * 19 + i * 3.7));
          p[j ? 'lineTo' : 'moveTo'](x + dx, y + 6 * (pick(i * 50 + j) - 0.5) * (U / 840) + dy);
        }
        p.lineTo(W + 30, top / dpr);
        p.lineTo(-30, top / dpr);
        p.closePath();
      },
      SKY[i][1],
      U,
      { lift: 0, edge: 1.5, shine: 0.45 }
    );
    z.setTransform(dpr, 0, 0, dpr, 0, up * dpr - top);
    z.fillStyle = grain(z, SKY[i][1], U);
    z.fillRect(0, top / dpr - up, W + 1, len / dpr);
    q = { key, cv, paper, up, top: top / dpr, long: len / dpr, wide: cv.width / dpr };
    bands.set(i, q);
    return q;
  }
  // p: how far up, by the logarithm. v: speed, near
  P.sky = (c, W, H, U, p, v) => {
    if (!P.on) return false;
    const tip = H * 0.4,
      long = H * 5.2,
      wild = Math.max(innerWidth, W, U) * 0.03, // no edge is further from its height than that
      yOf = h => Math.round((tip + (p - h) * long) * V.dpr) / V.dpr,
      seen = SKY.map(([h], i) => [yOf(h), i]).filter(([y, i]) => y < H + wild * 2 && (i ? yOf(SKY[i - 1][0]) : H + 1) > -wild * 2);
    for (const i of bands.keys()) if (!seen.some(q => q[1] === i)) bands.delete(i);
    lowest = SKY[seen[0][1]][1];
    c.save();
    c.imageSmoothingEnabled = false; // dot on dot
    for (let k = seen.length - 1; k >= 0; k--) {
      const [y, i] = seen[k],
        q = band(i),
        low = Math.min(H, i ? yOf(SKY[i - 1][0]) + q.up : H); // as far as the edge of the next one may hang down, and no further
      let at = y - q.up;
      if (at + q.top > 0) c.drawImage(q.cv, 0, at, q.wide, q.top);
      // below its edge it is the same length of paper again and again
      at += q.top;
      if (at < 0) at += Math.floor(-at / q.long) * q.long;
      for (; at < low; at += q.long) {
        const h = Math.min(q.long, low - at);
        c.drawImage(q.paper, 0, 0, q.paper.width, h * V.dpr, 0, at, q.wide, h);
      }
    }
    c.restore();
    // stars: slips, and the faster it goes the longer they are
    const many = clamp((p - 0.46) * 6) * stars.length,
      fast = v.speed || 0;
    ['#f1e8cf', '#b4cfd6', '#e8cd85'].forEach((col, k) => {
      c.fillStyle = col;
      for (let i = 0; i < many; i++) {
        const [a, b, z, d] = stars[i];
        if ((i % 5 === 1 ? 1 : i % 7 === 3 ? 2 : 0) !== k) continue;
        const w = z * (U / 840 + 0.5),
          h = w * (1 + fast * [7, 13, 21][i % 3]),
          x = a * W,
          y = ((b + p * (1.4 + z * 0.5)) % 1) * (H + h * 2) - h,
          s = (d - 0.5) * w * 0.5;
        // two snips that do not quite meet: that is crooked enough at this size, and one path with all of them in it would be as large as the sky
        c.fillRect(x - w * 0.5 + s, y - h * 0.5, w, h * 0.55);
        c.fillRect(x - w * 0.46 - s, y, w * 0.92, h * 0.5);
      }
    });
    // seven torn clouds, sinking past. The one that has begun to go by goes all the way
    for (let k = 0; k < 7; k++) {
      const all = k * 0.37 + p * 9,
        lap = Math.floor(all / 1.3);
      if ((lap * 1.3 - k * 0.37) / 9 > 0.44) continue;
      const w = U * (0.2 + (k % 3) * 0.12);
      S.draw(c, 'cloud.' + (1 + ((k + lap) % 4)), ((k * 0.618 + lap * 0.23) % 1) * W, ((all % 1.3) - 0.15) * H, w, { keep: 1 });
    }
    // and at the top she has two sheets of light with her, as over the pond
    if (v.near > 0) {
      const r = P.size(U, H),
        { rings } = L().hours.night;
      hers(c, W / 2, lerp(-r * 3.4, tip - r * 0.98, v.near), r, U, 0, [rings[3], rings[2]]);
    }
    return true;
  };
  // The plait of all the tongues, up to where it ends. It sways, but a new picture of it twenty-four times a second is enough.
  let plait = null;
  P.rope = (c, H, U, tip, at) => {
    if (!P.on) return false;
    const { dpr } = V,
      w = Math.ceil(U * 0.2 * dpr),
      left = Math.round(V.W * dpr / 2 - w / 2),
      top = Math.floor((tip - U * 0.05) * dpr),
      h = Math.ceil((H + U * 0.12) * dpr) - top, // as far down as the torn edge of the sheet that it comes down on
      n = Math.floor(V.t * 24);
    if (!plait || plait.cv.width !== w || plait.cv.height !== h) plait = { cv: make(w, h), n: -1 };
    if (plait.n !== n) {
      plait.n = n;
      const z = plait.cv.getContext('2d');
      z.setTransform(1, 0, 0, 1, 0, 0);
      z.clearRect(0, 0, w, h);
      z.setTransform(dpr, 0, 0, dpr, -left, -top);
      if (!TE.paperToads.rope(z, H + U * 0.12, U, tip, at)) return false;
    }
    c.drawImage(plait.cv, left / dpr, top / dpr, w / dpr, h / dpr);
    return true;
  };
  // The page has gone and the pond is wider than it was, so the way out is further off than whoever is on his way there thinks.
  P.shoo = () => {
    if (P.on && TE.finale.on) V.moon.act = ''; // and she is not behind a cloud, nor turned the other way, when everybody has come to look at her
    if (P.on) for (const f of V.flies) if (f.leaving && f.wx > 0) f.wx = V.W + 80;
  };
  // On a phone the button that skips it would lie on what he says, so it is at the top, where there is only sky.
  P.skip = b => {
    if (P.on && V.W < 640) b.style.cssText = 'bottom: auto; top: max(16px, env(safe-area-inset-top))';
  };
  // It all comes down from above, on one sheet, and goes up again. k: how much of it is there
  P.slide = (c, k, W, H, U, paint) => {
    if (!P.on || k >= 1) return paint();
    const up = (k - 1) * (H + U * 0.12),
      n = Math.max(12, Math.ceil(W / 30)),
      path = (d = 0) => {
        c.beginPath();
        c.moveTo(-9, -99);
        for (let j = 0; j <= n; j++) {
          const x = (W * j) / n;
          c.lineTo(x + d * LAMP[0], H + U * (0.05 + 0.03 * Math.sin((x / U) * 5) + 0.014 * Math.sin((x / U) * 17) + 0.008 * pick(j)) - d);
        }
        c.lineTo(W + 9, -99);
        c.closePath();
      };
    c.save();
    c.translate(0, up);
    c.save();
    c.fillStyle = 'rgba(6,18,24,.4)';
    path(U * -0.012);
    c.fill();
    path();
    c.fillStyle = lowest;
    c.fill();
    c.clip();
    paint();
    c.restore();
    c.restore();
  };

  /* ---------- the eclipse ---------- */
  // You, in black, with your hats. big: how many pixels 100 of your units are. { cv, x, y: where your feet are in it }
  let you = null,
    film = null,
    hiccup = null;
  function black(id, hats, big, col) {
    const key = [id, hats.join(), Math.round(big * V.dpr), col].join();
    if (you && you.key === key) return you;
    const half = (TE.toads.at(id, 'bulk') / 100) * big * 1.7, // feet, fins and gills and all
      up = Math.max(1.45, TE.paperToads.high(id, hats) + 0.1) * big,
      cv = make(half * 2 * V.dpr, (up + big * 0.3) * V.dpr),
      c = cv.getContext('2d');
    const pose = { hats, warts: TE.game.derived.warts, look: { x: 0, y: -1 }, whole: true };
    // out of the large sheet, which is here because you are in the pond. The small one may still be on its way, and then there would be nobody
    c.translate(half * V.dpr, up * V.dpr);
    if (!TE.paperToads.large(c, id, big * V.dpr, pose)) {
      c.scale(V.dpr, V.dpr);
      TE.toads.drawToad(c, id, 0, 0, big, pose, V.dpr);
    }
    you = { key, cv: S.shape(cv, col) || cv, x: half, y: up };
    if (hats.length) {
      // No light comes through between a hat and the head under it: the Moon in that gap is a mouth, and it grins.
      const at = TE.toads.at(id, 'hat'),
        z = you.cv.getContext('2d');
      z.globalCompositeOperation = 'source-over';
      z.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
      z.fillStyle = col;
      z.beginPath();
      z.ellipse(half + (at.x * big) / 100, up + ((at.y + 9) * big) / 100, big * 0.17, big * 0.13, 0, 0, Math.PI * 2);
      z.fill();
    }
    return you;
  }
  // Forty-six strips of paper, the longest undermost, all different. Each slides out and in as it is.
  function rays(c, x, y, r, U, t) {
    const { list, order, paints, slide } = L().rays;
    for (const i of order) {
      const [a, reach, w, slip, col] = list[i],
        C = Math.cos(a * DEG),
        Z = Math.sin(a * DEG),
        out = slide * (0.5 + 0.5 * Math.sin(t * 0.5 + a * 1.7 + reach * 9)),
        m = 1 + (reach - 1) * 0.42,
        Q = [
          [0.78, -w * 0.5],
          [1, -w * 0.55],
          [m, -w * 0.34 + slip * 0.35],
          [reach, slip],
          [m, w * 0.36 + slip * 0.3],
          [1, w * 0.5],
          [0.78, w * 0.5]
        ].map(([p, q]) => [x + (p * C - q * Z + C * out) * r, y + (p * Z + q * C + Z * out) * r]);
      sheet(
        c,
        (p, dx, dy) => {
          Q.forEach((q, j) => p[j ? 'lineTo' : 'moveTo'](q[0] + dx, q[1] + dy));
          p.closePath();
        },
        paints[col],
        U,
        { lift: 2, edge: 0.8, shine: 0.5, kind: 'sponge', tk: 0.35 }
      );
    }
  }
  // All of it: the dark, her light, she, you, and the ground, which has grass on it and your leaf.
  // who: whom he stands in front of. Behind the Sun there is no light but its own, and it is warmer.
  function scene(c, W, H, U, t, id, hats, who) {
    const E = L().eclipse,
      x = W / 2,
      y = H * 0.43,
      r = U * E.R,
      far = TE.paperToads.high(id, hats),
      bulk = TE.toads.at(id, 'bulk') / 100,
      foot = y + r * E.foot,
      // she is round, and one sees that she is: he stays inside her, with a pile of hats and with his feet
      big = r * Math.min(E.size, (E.foot + 0.86) / far, E.wide / bulk),
      floor = y + r * E.ground,
      col = E.black;
    c.fillStyle = col;
    c.fillRect(0, 0, W, H);
    hers(c, x, y, r, U, t, who === 'sun' ? L().hers.map((v, i) => TE.draw.mix(v, '#e8862a', [0.34, 0.42, 0.5][i] || 0.5)) : L().hers);
    rays(c, x, y, r, U, t);
    if (who === 'sun') TE.planets.draw(c, 'sun', x, y, (r * 1.06) / TE.planets.size('sun'), { bare: 1, dpr: V.dpr });
    else if (!P.moon(c, x, y, r, 3)) TE.paperPond.disc(c, x, y, r, V.dpr);
    const q = black(id, hats, big, col);
    c.drawImage(q.cv, x - q.x, foot - q.y, q.cv.width / V.dpr, q.cv.height / V.dpr);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-9, H + 9);
    c.lineTo(-9, floor);
    const n = Math.ceil(W / (U * 0.012));
    for (let i = 0; i <= n; i++) {
      const X = (W * i) / n,
        d = Math.abs(X - x) / r,
        tuft = Math.max(0, Math.sin((X / U) * 23 + 1.3) * Math.sin((X / U) * 9.1)) * (d < 1.5 ? 0.25 : 1),
        g = floor + U * 0.004 * Math.sin((X / U) * 14);
      c.lineTo(X, g);
      if (tuft > 0.12) c.lineTo(X + U * 0.006 * (pick(i) * 2.4 - 0.9), g - U * (0.012 + 0.05 * tuft * pick(i + 70)));
      c.lineTo(X + U * 0.0065, g);
    }
    c.lineTo(W + 9, floor);
    c.lineTo(W + 9, H + 9);
    c.closePath();
    // Your leaf, seen from the side: it stands up a little at both ends. It is one of those that grow out of the water, on a stalk
    const w = bulk * big * 1.28,
      e = U * 0.004;
    c.moveTo(x - w * 0.9, foot + e * 3);
    c.lineTo(x - w * 1.02, foot - e * 4);
    c.quadraticCurveTo(x - w * 0.8, foot, x - w * 0.5, foot - e);
    c.lineTo(x + w * 0.62, foot - e);
    c.quadraticCurveTo(x + w * 0.86, foot - e, x + w * 1.03, foot - e * 5);
    c.lineTo(x + w * 0.92, foot + e * 3);
    c.quadraticCurveTo(x + w * 0.4, foot + e * 9, x + e * 4, foot + e * 10);
    c.quadraticCurveTo(x + r * 0.1, lerp(foot, floor, 0.55), x + r * 0.02, floor + e * 4);
    c.lineTo(x - r * 0.07, floor + e * 4);
    c.quadraticCurveTo(x + r * 0.025, lerp(foot, floor, 0.55), x - e * 4, foot + e * 10);
    c.quadraticCurveTo(x - w * 0.5, foot + e * 9, x - w * 0.9, foot + e * 3);
    c.closePath();
    c.fill();
  }
  // She moves so slowly that twelve pictures a second are enough. k: how far the dark has come. from: where it comes from, and where it goes
  P.eclipse = (c, k, W, H, U, id, hats, from, who) => {
    if (!P.on) return false;
    const { dpr } = V,
      w = Math.round(W * dpr),
      h = Math.round(H * dpr),
      n = V.calm ? 0 : Math.floor(V.t * L().eclipse.often);
    if (!film || film.cv.width !== w || film.cv.height !== h || film.who !== who) film = { cv: make(w, h), n: -1, who };
    if (film.n !== n) {
      film.n = n;
      const z = film.cv.getContext('2d');
      z.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene(z, W, H, U, n / L().eclipse.often, id, hats, who);
    }
    if (k >= 1) {
      c.drawImage(film.cv, 0, 0, W, H);
      return true;
    }
    // It opens where she is, and goes over her, before there is anything to be seen of her in it: there is only one Moon.
    const x = from ? from[0] : W / 2,
      y = from ? from[1] : H * 0.43,
      r = k * 1.12 * Math.hypot(Math.max(x, W - x), Math.max(y, H - y)),
      e = U / 840;
    if (r < 2) return true;
    c.save();
    for (const [d, col] of from
      ? [
          [-5 * e, 'rgba(6,18,24,.5)'],
          [1.6 * e, '#3d5a5e']
        ]
      : []) {
      // when it goes there is nothing left for it to lie on
      c.beginPath();
      outline(c, 900, 3, x + LAMP[0] * d, y + LAMP[1] * d, r);
      c.fillStyle = col;
      c.fill();
    }
    c.beginPath();
    outline(c, 900, 3, x, y, r);
    c.clip();
    c.drawImage(film.cv, 0, 0, W, H);
    c.restore();
    return true;
  };

  /* ---------- and afterwards ---------- */
  // Eyes in the dark. q: whose, open: 0 to 1
  P.eyes = (c, list, iris, open) => {
    if (!P.on) return false;
    list.forEach(({ x, y, rx: r }, k) => {
      const lid = (z, m) => {
        c.beginPath();
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            d = r * z * (0.96 + 0.08 * pick(i + k * 14));
          c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + clamp(Math.sin(a) * d, -r * m, r * m));
        }
        c.closePath();
      };
      lid(1, open * 0.84);
      c.fillStyle = iris;
      c.fill();
      lid(0.44, open * 0.44);
      c.fillStyle = P.black;
      c.fill();
    });
    return true;
  };
  // The hiccup: for a moment there is light coming out of him, in three sheets that come one after the other and leave one after the other. In the
  // dark he sits black before them. If it has not got dark it is tracing paper, and the pond is seen through it. k: 1 to 0, as finale.js has it
  const since = k => {
      if (!hiccup || k > hiccup.k) hiccup = { t: V.t, k };
      hiccup.k = k;
      return V.t - hiccup.t;
    },
    now = (l, t) => l.reduce((v, s) => (t >= s[0] ? s[1] : v), l[0][1]);
  // The tracing paper stands behind him, among the others.
  const behind = {
    draw(c, W, H, U) {
      const D = L().hic.pond,
        paint = L().paints[D.paint],
        m = V.mouthOf(V.hero),
        R = U * 0.5;
      c.save();
      for (let i = now(D.steps, since(TE.finale.v.hic)) - 1; i >= 0; i--) {
        const [z, dx, dy] = L().lie[D.lie][i];
        c.beginPath();
        outline(c, 2 * R * z, D.cut * 5 + i, m.x + dx * R, m.y + dy * R, R * z);
        [c.fillStyle, c.globalAlpha] = paint[i];
        c.fill();
      }
      c.restore();
    }
  };
  V.join('among', () => {
    const v = TE.finale && TE.finale.on && P.on && TE.finale.v;
    if (!v || !(v.hic > 0) || v.dark >= 0.5) return [];
    behind.v = V.hero.v - 0.001;
    return [behind];
  });
  P.hic = (c, k, U, q, m, dark) => {
    if (!P.on) return false;
    if (dark < 0.5) return true;
    const D = L().hic,
      t = since(k),
      R = U * 0.5,
      on = now(D.steps, t);
    if (on)
      for (let i = 2; i >= 0; i--) {
        if (!on[i]) continue;
        const [z, , , dx, dy] = D.cuts[i],
          hole = i && !on[i - 1] ? D.cuts[i - 1] : null;
        c.save();
        if (hole) {
          // a sheet whose neighbour inside has gone has a hole there
          const p = new Path2D();
          p.rect(-99, -99, V.W + 198, V.H + 198);
          outline(p, 2 * R * hole[0], i * 2 - 1, m.x + hole[3] * R, m.y + hole[4] * R, R * hole[0]);
          c.clip(p, 'evenodd');
        }
        sheet(c, (p, a, b) => outline(p, 2 * R * z, i * 2 + 1, m.x + dx * R + a, m.y + dy * R + b, R * z), D.papers[i], U, { lift: 3.4, kind: 'sponge', tk: 0.35 });
        c.restore();
      }
    const p = V.where(q),
      s = black(q.id, q.hats || [], p.size || q.size, P.black);
    c.drawImage(s.cv, p.x - s.x, p.y - s.y, s.cv.width / V.dpr, s.cv.height / V.dpr);
    if (now(D.mouth, t)) {
      const w = (p.size || q.size) * 0.2;
      c.beginPath();
      [[-1, 0.2], [-0.72, -0.14], [-0.1, -0.25], [0.74, -0.16], [1, 0.16], [0.7, 0.24], [0, 0.17], [-0.7, 0.26]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](m.x + a * w, m.y + b * w));
      c.closePath();
      c.fillStyle = D.slot;
      c.fill();
    }
    return true;
  };
  // Under somebody small.
  P.golden = (c, x, y, z) => P.on && TE.paperPond.gleam(c, x, y - z * 0.06, z * 1.1, 1, '#e2a93c', L().golden.flat);
  // At the end of what there is to read there is a full stop.
  P.stop = (d, tries = 0) => {
    if (!P.on) return;
    if (!S.has('end.moon')) return void (tries < 40 && setTimeout(() => P.stop(d, tries + 1), 250)); // whoever comes back in the middle of them is there before her
    const last = [...d.querySelectorAll('p')].filter(p => !p.querySelector('button')).pop(),
      cv = make(56 * V.dpr, 56 * V.dpr),
      c = cv.getContext('2d');
    c.scale(V.dpr, V.dpr);
    P.moon(c, 28, 28, 23, 0);
    cv.style.cssText = 'display:block;width:56px;height:56px;margin:22px auto 6px';
    cv.setAttribute('aria-hidden', 'true');
    cv.anew = () => P.moon(c, 28, 28, 23, 0);
    last.after(cv);
  };
})(typeof window !== 'undefined' ? window : globalThis);
