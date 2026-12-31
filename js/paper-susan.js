/* Toadal Eclipse: Susan, cut out of paper, and everything that is thread.
   She herself is a puppet: two pieces of violet paper, a lid for each eye, and eight legs of two strips each. Her feet hold on to the web where
   they are, whatever the rest of her does, so when she leans, nods or jumps one sees it in her knees. Her web is thread and not paper: it is laid
   down once, with all its knots, and drawn anew only while somebody is shaking it.
   scene.js, pairs.js and prizes.js ask here first. Without a table of sheets nothing in here does anything. 1000 of her units are as wide as the pond. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperSusan = {}),
    S = TE.sheets,
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, k) => a + (b - a) * k,
    SILK = '#f1ecdc',
    SHADE = 'rgba(6,20,26,.34)';
  const here = id => {
    if (!S.any) return false;
    if (S.has(id)) return true;
    S.want('susan');
    return false;
  };
  // She is there from the first picture on, and so is whoever hangs in her web.
  S.first(save => {
    if (!save || !save.flags || !save.flags.susan) return [];
    const coats = (Array.isArray(save.web) ? save.web : []).map(w => w && TE.paperFlies.kit.coat(w.type));
    return ['susan', ...new Set(coats.filter(Boolean).map(q => q.far))];
  });
  const silk = () => TE.draw.mix(TE.light.col(SILK), SILK, 0.3); // it catches whatever light there is

  /* ---------- her web ---------- */
  // Six strings, four rounds and a small one in the middle. No two rounds are the same distance apart on two strings, one piece of it has gone, and
  // where that was somebody has put a new thread, straight across.
  const ROUNDS = [
      [0.1, 0.09, 0.11, 0.1, 0.09, 0.1],
      [0.27, 0.24, 0.29, 0.26, 0.24, 0.27],
      [0.46, 0.44, 0.49, 0.43, 0.46, 0.45],
      [0.69, 0.66, 0.7, 0.65, 0.68, 0.7],
      [0.89, 0.93, 0.88, 0.9, 0.87, 0.92]
    ],
    GONE = [4, 1], // this round, between this string and the next
    HEAVY = [2, 3]; // and here it hangs lower than it should
  function weave(c, x, y, R, ang, aside, U) {
    const on = (i, f) => {
        const a = ang(i),
          b = aside ? aside(i, f * R) : [0, 0];
        return [x + Math.cos(a) * R * f + b[0], y + Math.sin(a) * R * f + b[1]];
      },
      spokes = new Path2D(),
      rounds = new Path2D(),
      thin = new Path2D(),
      knots = new Path2D(),
      dab = (p, r, k) => {
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * TAU + k;
          knots[j ? 'lineTo' : 'moveTo'](p[0] + Math.cos(a) * r * (1 + 0.25 * ((j + k) % 2)), p[1] + Math.sin(a) * r);
        }
        knots.closePath();
      };
    for (let i = 0; i < 6; i++) {
      const m = on(i, 0.5),
        e = on(i, 1.03);
      spokes.moveTo(x, y);
      spokes.quadraticCurveTo(2 * m[0] - (x + e[0]) / 2, 2 * m[1] - (y + e[1]) / 2, e[0], e[1]);
      dab(e, U * 0.0034, i);
    }
    ROUNDS.forEach((f, k) => {
      for (let i = 0; i < 5; i++) {
        if (k === GONE[0] && i === GONE[1]) continue;
        const a = on(i, f[i]),
          b = on(i + 1, f[i + 1]),
          g = (ang(i) + ang(i + 1)) / 2,
          low = k === HEAVY[0] && i === HEAVY[1] ? 0.72 : 0.86,
          mid = ((f[i] + f[i + 1]) / 2) * R * low,
          s = [x + Math.cos(g) * mid, y + Math.sin(g) * mid + U * 0.002],
          to = (k + i) % 3 ? rounds : thin;
        if (aside) for (const q of [0, 1]) s[q] += (aside(i, f[i] * R)[q] + aside(i + 1, f[i + 1] * R)[q]) / 2;
        to.moveTo(a[0], a[1]);
        to.quadraticCurveTo(s[0], s[1], b[0], b[1]);
        if (k && (k * 7 + i * 5) % 4 !== 1) dab(a, U * 0.0023, k + i);
      }
    });
    const a = on(GONE[1], 0.93),
      b = on(GONE[1] + 1, 0.8);
    thin.moveTo(a[0], a[1]);
    thin.lineTo(b[0], b[1]);
    c.lineCap = 'round';
    const wide = [Math.max(1.2, U * 0.0024), Math.max(1, U * 0.0018), Math.max(0.8, U * 0.0013)];
    c.save();
    c.translate(-Math.max(0.8, U * 0.0018), Math.max(0.9, U * 0.002));
    c.strokeStyle = SHADE;
    [spokes, rounds, thin].forEach((p, i) => ((c.lineWidth = wide[i]), c.stroke(p)));
    c.restore();
    c.strokeStyle = c.fillStyle = silk();
    [spokes, rounds, thin].forEach((p, i) => ((c.lineWidth = wide[i]), c.stroke(p)));
    c.fill(knots);
  }
  let kept = { key: '' };
  TE.lost.on(() => (kept.key = ''));
  // What she has caught while one was away hangs there at once, and nobody knew of it before.
  const coats = () => {
    for (const w of TE.game.state.web) {
      const q = TE.paperFlies.kit.coat(w.type);
      if (q && !S.ready(q.far)) S.want(q.far);
    }
  };
  P.web = (c, x, y, R, ang, aside, shaken) => {
    if (!here('susan.back')) return false;
    coats();
    const V = TE.scene,
      U = V.U;
    if (shaken) {
      weave(c, x, y, R, ang, aside, U);
      return true;
    }
    const dpr = V.dpr,
      key = [U, dpr, silk(), y % 1].join(),
      top = Math.ceil(R * 1.08);
    if (kept.key !== key) {
      const cv = kept.cv || document.createElement('canvas');
      cv.width = Math.ceil((R * 1.1 + 6) * dpr);
      cv.height = Math.ceil(top * 2 * dpr);
      const g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      weave(g, 0, top + (y % 1), R, ang, null, U);
      kept = { key, cv };
    }
    c.drawImage(kept.cv, x, Math.floor(y) - top, kept.cv.width / dpr, kept.cv.height / dpr);
    return true;
  };

  /* ---------- threads ---------- */
  // Whatever is one thread, or two halves of one.
  P.strand = (c, U, pts, k = 1) => {
    if (!S.any) return false;
    const p = new Path2D(),
      w = Math.max(1.25, U * 0.0027) * k;
    for (const [ax, ay, cx, cy, bx, by] of pts) {
      p.moveTo(ax, ay);
      p.quadraticCurveTo(cx, cy, bx, by);
    }
    c.lineCap = 'round';
    c.lineWidth = w;
    c.strokeStyle = SHADE;
    c.save();
    c.translate(-w * 0.8, w * 0.9);
    c.stroke(p);
    c.restore();
    c.strokeStyle = silk();
    c.stroke(p);
    return true;
  };
  // Four drops hang on it, none of them where one would expect it, and now and then a short piece of it is brighter, further along each time.
  const DEW = [
    [0.24, 1],
    [0.43, 0.75],
    [0.6, 1.15],
    [0.81, 0.85]
  ];
  P.dew = (c, U, on, k, t, calm) => {
    if (!S.any) return false;
    c.beginPath();
    for (const [q, z] of DEW)
      if (q < k) {
        const [x, y] = on(q),
          r = Math.max(1.3, U * 0.0038) * z;
        c.moveTo(x, y - r * 0.4);
        c.lineTo(x + r * 0.95, y + r * 1.2);
        c.lineTo(x + r * 0.5, y + r * 2.1);
        c.lineTo(x - r * 0.45, y + r * 2.15);
        c.lineTo(x - r * 0.95, y + r * 1.3);
        c.closePath();
      }
    c.fillStyle = TE.light.col('#cfe6e2');
    c.fill();
    const p = ((t + 1.5) % 2.4) / 0.6;
    if (p < 1 && !calm) {
      c.beginPath();
      for (let i = 0; i < 5; i++) c.lineTo(...on(clamp(p - 0.05 + i * 0.025, 0, k)));
      c.lineWidth = Math.max(1.7, U * 0.0034); // hardly wider than the thread: it is light and not a stick
      c.strokeStyle = '#fffaf0';
      c.stroke();
    }
    return true;
  };
  // What holds a parcel when somebody pulls at it. When it goes, each of the three curls back to where it was made fast.
  P.tug = (c, U, L, k) => {
    if (!S.any) return false;
    P.strand(
      c,
      U,
      [
        [2.5, 2.6],
        [3.5, 2.3],
        [-1.7, 2.5]
      ].map(([a, far]) => {
        const x = L.x + Math.cos(a) * L.r * far,
          y = L.y + Math.sin(a) * L.r * far,
          ex = lerp(x, L.f.x, k),
          ey = lerp(y, L.f.y, k),
          curl = (1 - k) * L.r * 0.9;
        return [x, y, (x + ex) / 2 + curl, (y + ey) / 2 + curl, ex, ey];
      }),
      1.1
    );
    return true;
  };

  /* ---------- parcels ---------- */
  // r: half as large as whatever is in it. n: so many turns there are round it, of four.
  P.silk = (c, x, y, r, n = 4) => {
    if (!here('silk.wrap')) return false;
    const small = r < 17;
    if (n > 0) S.draw(c, small ? 'silk.wrap.small' : 'silk.wrap', x, y, r * 2.08, { units: 100, frame: Math.min(small ? 3 : 4, Math.ceil(n)) - 1, keep: 1, grow: n < 4, z: 'mid', u: 0.1 });
    return true;
  };
  // She turns it round and lays a band over it, four times. Meanwhile it struggles, less and less.
  P.bundle = (c, id, x, y, r, w, rot) => {
    if (!here('silk.wrap')) return false;
    const V = TE.scene;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    TE.flies.drawFly(c, id, 0, 0, r * 1.95, V.t, 0, 0.1 + 0.5 * (1 - w) * (0.5 + 0.5 * Math.sin(V.t * 55)));
    P.silk(c, 0, 0, r, Math.min(4, Math.floor(w * 4 + 0.35)));
    c.restore();
    return true;
  };

  /* ---------- she herself ---------- */
  const BONE = 28,
    // where her feet are, from where she likes to sit, and where the legs come out of her
    FEET = [
      [
        [-50, -33],
        [-61, -7],
        [-55, 22],
        [-40, 43]
      ],
      [
        [53, -29],
        [59, -4],
        [57, 18],
        [36, 46]
      ]
    ],
    HIPS = [
      [8, -7],
      [10, -3],
      [10, 3],
      [7, 7]
    ],
    // hanging on her thread: two feet hold it, the others have nothing to do
    HANG = [
      [2.5, -40],
      [28, -12],
      [29, 13],
      [15, 32]
    ],
    EYES = [
      [-6.6, -9.9],
      [6.2, -9.3]
    ];
  // Two strips from the hip to the foot; the knee is up and away from her, as far as there is leg for it.
  function leg(c, u, hx, hy, fx, fy, side, i) {
    let dx = fx - hx,
      dy = fy - hy,
      d = Math.hypot(dx, dy) || 0.01;
    const far = Math.min(d, BONE * 1.96);
    dx /= d;
    dy /= d;
    const out = Math.sqrt(BONE * BONE - (far / 2) ** 2),
      s = -dy * side * 0.6 - dx * 0.8 > 0 ? 1 : -1, // which way is up, and out
      kx = hx + (dx * far) / 2 - dy * out * s,
      ky = hy + (dy * far) / 2 + dx * out * s,
      o = { units: 100, frame: (i + (side > 0 ? 1 : 0)) % 3, keep: 1, z: 'mid', u: 0.1 };
    S.draw(c, 'susan.thigh', hx * u, hy * u, 100 * u, { ...o, turn: Math.atan2(ky - hy, kx - hx) });
    S.draw(c, 'susan.shin', kx * u, ky * u, 100 * u, { ...o, turn: Math.atan2(hy + dy * far - ky, hx + dx * far - kx) });
  }
  let winked = { t: 0, next: 4 };
  // o: { x, y: where she is, x0, y0: where her thread begins, home: where she sits when nothing is the matter }
  P.her = (c, o) => {
    if (!here('susan.head')) return false;
    const V = TE.scene,
      U = V.U,
      u = U / 1000,
      busy = V.spider || {},
      T = V.strings || { nod: 0, look: [0, 0], foot: () => 0 },
      J = V.jig,
      far = u < 0.55 ? 3 : 0, // on a telephone her eyes are larger
      down = clamp((busy.y || 0) / (U * 0.035)), // how much of her weight is on her own thread
      lean = down ? -Math.atan2(busy.x || 0, Math.max(1, busy.y || 1)) * down : clamp((o.x - o.home[0]) / U, -0.03, 0.03) * 5,
      shrug = TE.pairs && TE.pairs.shrug > 0 ? Math.sin(clamp(TE.pairs.shrug / 0.5) * Math.PI) : 0,
      lx = clamp(J.lx + T.look[0], -1, 1),
      ly = clamp(J.ly + T.look[1], -1, 1),
      wipe = busy.wipe || 0;
    if (V.t > winked.t + winked.next || V.t < winked.t) winked = { t: V.t, next: 3 + ((V.t * 7) % 4) };
    const lids = busy.shut || V.t - winked.t < 0.13 ? 2 : shrug > 0.3 || (Math.abs(lx) + Math.abs(ly) < 0.15 && Math.sin(V.t * 0.23) > 0.55) ? 1 : 0;
    if (busy.y > 1) P.strand(c, U, [[o.x0, o.y0 - U * 0.02, (o.x0 + o.x) / 2, (o.y0 + o.y) / 2, o.x, o.y - 16 * u]]);
    c.save();
    c.translate(o.x, o.y);
    c.rotate(lean);
    const hx = (o.home[0] - o.x) / u,
      hy = (o.home[1] - o.y) / u,
      cos = Math.cos(-lean),
      sin = Math.sin(-lean),
      go = (side, i) => {
        const s = side ? 1 : -1,
          [rx, ry] = FEET[side][i],
          // on the web they stay where they are
          X = rx + hx,
          Y = ry + hy - T.foot(s, i) * 17;
        let fx = X * cos - Y * sin,
          fy = X * sin + Y * cos;
        if (down) {
          const kick = Math.sin(V.t * 3.1 + i * 1.7 + side) * 2.5;
          fx = lerp(fx, s * HANG[i][0], down);
          fy = lerp(fy, HANG[i][1] + (i ? kick : 0), down);
        }
        if (!i && wipe) {
          fx = lerp(fx, s * 5.2, wipe);
          fy = lerp(fy, -20 + 15 * (busy.rub || 0), wipe);
        }
        leg(c, u, s * HIPS[i][0], HIPS[i][1] - shrug * 5, fx, fy, s, i);
      },
      over = wipe > 0.05 ? 1 : 0; // when she wipes her face they are in front of it, and otherwise behind
    for (let i = 3; i >= over; i--) for (const side of [0, 1]) go(side, i);
    const at = { units: 100, keep: 1, z: 'mid', u: 0.1 },
      hX = lx * 2.2,
      hY = ly * 1.6 + shrug * 3;
    S.draw(c, 'susan.back', -lx * 0.8 * u, shrug * -1.5 * u, 100 * u, { ...at, turn: 0.03 * Math.sin(V.t * 1.1) });
    c.translate(hX * u, hY * u);
    c.rotate(lx * 0.07 + shrug * 0.12);
    S.draw(c, 'susan.head', 0, 0, 100 * u, { ...at, turn: 1e-4, frame: far ? 1 : 0 });
    if (lids < 2)
      for (const [x, y] of EYES) S.draw(c, 'susan.pupil', (x * (far ? 1.06 : 1) + lx * 2.3) * u, (y + 1.9 + ly * 1.7) * u, 100 * u, { ...at, turn: 1e-4, frame: far ? 1 : 0 });
    S.draw(c, 'susan.lids', 0, 0, 100 * u, { ...at, turn: 1e-4, frame: lids + far });
    c.rotate(-lx * 0.07 - shrug * 0.12);
    c.translate(-hX * u, -hY * u);
    if (over) for (const side of [0, 1]) go(side, 0);
    c.restore();
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
