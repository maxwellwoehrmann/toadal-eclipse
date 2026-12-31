/* Toadal Eclipse: whatever flies about for half a second, out of paper: the star when your tongue hits something, the strokes after it, snippets,
   puffs, drops, the crown of water, seeds, notes. How it flies is said where it always was (scene.js, water.js, answers.js). Here are only the
   pictures for it, and each function says whether it had one.

   Nothing of this is turned round or gets fainter. A snippet shows the next of its pictures, and a ring is cut thinner until there is none of it
   left. What is a line has no picture: it is an outline, worked out for the size at which one sees it, so that a ring round a drop and one round
   a goliath have been cut with the same scissors. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperFx = {}),
    data = () => TE.sheetTable.data.fx,
    TAU = Math.PI * 2,
    WIDE = 1.42, // a golden toad from hand to hand, for each unit of its size
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    now = () => TE.scene.t,
    // one number between 0 and 1 for each pair of whole ones, always the same
    pick = (i, s) => {
      let h = (Math.imul(i + 1, 374761393) + Math.imul(s + 1, 1274126177)) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
  let asked = false;
  // Have they come? The first who wants to know sends for them.
  function on() {
    if (!TE.sheets || !TE.sheets.any || !data()) return false;
    if (!asked) TE.sheets.want('fx');
    asked = true;
    return TE.sheets.ready('fx');
  }

  /* ---------- pictures ---------- */
  // One of them, px pixels long, on whole dots. There are only a few sizes of each, a tenth apart, and nobody can tell.
  const STEP = Math.log(1.1);
  function stamp(c, name, frame, x, y, px) {
    const m = c.getTransform(),
      long = Math.exp(Math.round(Math.log(Math.max(2, px * Math.hypot(m.a, m.b))) / STEP) * STEP);
    if (!TE.sheets.handy(name, long, frame)) return; // it is asleep, and up again in three frames
    const s = TE.sheets.cut(name, long, frame);
    if (!s) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(s.cv, Math.round(m.a * x + m.c * y + m.e) + s.x, Math.round(m.b * x + m.d * y + m.f) + s.y);
    c.setTransform(m);
  }

  /* ---------- outlines ---------- */
  function lay(c, pieces, dx = 0, dy = 0) {
    c.beginPath();
    for (const p of pieces) {
      p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + dx, q[1] + dy));
      c.closePath();
    }
    c.fill();
  }
  // A strip along a line of points, wide(t) across at t = 0 to 1 of its way.
  function strip(line, wide) {
    const A = [],
      B = [],
      n = line.length,
      at = [0];
    for (let i = 1; i < n; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    line.forEach((q, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(n - 1, i + 1)],
        h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = wide(at[i] / (at[n - 1] || 1)) / 2;
      A.push([q[0] + ((b[1] - a[1]) / h) * w, q[1] - ((b[0] - a[0]) / h) * w]);
      B.unshift([q[0] - ((b[1] - a[1]) / h) * w, q[1] + ((b[0] - a[0]) / h) * w]);
    });
    return [...A, ...B];
  }
  const spindle = t => Math.pow(Math.sin(Math.PI * clamp(t)), 0.62);
  // The hour of the day, for whatever has the colour of the light in it.
  function hour() {
    const t = TE.scene.env.time % 1;
    return t < 0.14 || t > 0.97 ? 'dawn' : t < 0.45 ? 'day' : t < 0.7 ? 'evening' : 'night';
  }

  /* ---------- your star, and strokes ---------- */
  // They leave where the points of the star have just been, and get thinner and shorter on the way. n of them, out: how far they go, long, fat
  const STROKES = {
    star: { n: 9, out: 0.72, long: 0.86, fat: 0.2, steps: 5 },
    gold: { n: 9, out: 0.72, long: 1, fat: 0.2, steps: 6 },
    smack: { n: 7, out: 0.72, long: 0.84, fat: 0.25, steps: 4 },
    big: { n: 11, out: 1.3, long: 1.3, fat: 0.24, steps: 6 }
  };
  function strokes(c, s, kind, age, cut) {
    const K = STROKES[kind],
      p = Math.min(K.steps - 1, Math.floor(age * K.steps)) / K.steps,
      e = 1 - Math.pow(1 - p, 3),
      { x, y, r } = s,
      turn = ((s.a / 3) * 2 - 1) * 0.34,
      out = [];
    for (let i = 0; i < K.n; i++) {
      const a = turn + ((i + 0.34 * (pick(i, cut) - 0.5)) / K.n) * TAU,
        k = (i % 2 ? 1 : 0.76) + 0.16 * (pick(i, cut + 7) - 0.5),
        r0 = r * (0.78 + e * K.out) * (0.96 + 0.1 * pick(i, cut + 3)),
        l = r * K.long * (1 - 0.5 * p) * k,
        w = r * K.fat * (1 - 0.88 * p) * (0.84 + 0.34 * pick(i, cut + 5)),
        bow = (pick(i, cut + 11) - 0.5) * 0.9,
        m = 0.2 + 0.12 * pick(i, cut + 9),
        at = (u, v) => {
          const q = (v + bow * 4 * u * (1 - u)) * w;
          return [x + Math.cos(a) * (r0 + u * l) - Math.sin(a) * q, y + Math.sin(a) * (r0 + u * l) + Math.cos(a) * q];
        };
      if (w > 0.7) out.push([at(0, 0), at(m, -0.5), at(0.62, -0.3), at(1, 0), at(0.58, 0.28), at(m + 0.06, 0.48)]);
    }
    const e0 = clamp(r * 0.045, 0.8, 2.6),
      [edge, col] = data().line.stroke[s.big ? 'gold' : 'cream'];
    c.fillStyle = 'rgba(6,18,24,.5)';
    lay(c, out, -e0, e0 * 1.07);
    c.fillStyle = edge;
    lay(c, out, 0.55, -0.6);
    c.fillStyle = col;
    lay(c, out);
  }
  // s: as scene.js keeps it. first: so long there is only the star. life: and so long there are strokes after it.
  // Those of your own star are behind everybody: in front of you, with a fly off your own head, they would be tusks.
  let back = -1;
  P.smack = function (c, s, first, life) {
    if (!on()) return false;
    const cut = Math.floor(s.a * 997) % 9;
    if (s.t < first) {
      const n = Math.min(2, Math.floor((s.t / first) * 3));
      stamp(c, s.big ? 'star.gold' : 'star.hit', (n + cut) % 3, s.x, s.y, s.r * 2.37 * [0.78, 0.9, 1][n]);
    } else if (!s.star || back !== now()) strokes(c, s, s.star ? (s.big ? 'gold' : 'star') : s.big ? 'big' : 'smack', (s.t - first) / life, cut);
    return true;
  };
  P.behind = function (c, V, first) {
    if (!on()) return;
    back = now();
    for (const s of V.smacks) if (s.star && s.t >= first(s)) strokes(c, s, s.big ? 'gold' : 'star', (s.t - first(s)) / (s.big ? 0.26 : 0.17), Math.floor(s.a * 997) % 9);
    // What comes off your own catch falls down behind you as well. Otherwise you would be in tears after every meal.
    for (const b of V.bits) {
      if (b.back === undefined) b.back = V.smacks.some(s => s.star && Math.hypot(s.x - b.x, s.y - b.y) < V.U * 0.05);
      if (b.back) snippet(c, b);
    }
  };

  /* ---------- snippets ---------- */
  const DROP = ['up2', 'up', 'top', 'down', 'down2'],
    fall = v => DROP[v > 0.26 ? 0 : v > 0.08 ? 1 : v > -0.08 ? 2 : v > -0.26 ? 3 : 4];
  function snippet(c, b) {
    if (P.own && P.own(c, b)) return; // mud (paper-acts2.js)
    if (!b.of) {
      b.of = data().burst[b.col] || 'cream';
      b.at = Math.floor(Math.random() * 8);
      b.half = Math.random() < 0.5 ? 0 : 8; // there are two shapes of each
    }
    const px = b.s * 3;
    if (b.of === 'drop') return stamp(c, 'drop.water', fall(-b.vy / TE.scene.U), b.x, b.y, px * 0.9 * (b.life - b.t < 0.08 ? 0.6 : 1));
    // it does not turn, it shows the next of its eight pictures. In the end it stays on its edge, and is gone
    const n = b.life - b.t < 0.07 ? 2 : ((Math.floor(b.at + b.t * b.spin * 1.3) % 8) + 8) % 8;
    stamp(c, 'bit.' + b.of, b.half + n, b.x, b.y, px);
  }
  P.bit = function (c, b) {
    if (!on()) return false;
    if (!b.back || back !== now()) snippet(c, b);
    return true;
  };

  /* ---------- puffs ---------- */
  // A cloud, then strips of it, then slivers. What comes out of your mouth goes up between your eyes first, small and in one piece: torn in front
  // of your lips it would be a moustache.
  const OF = { '222,246,206': 'mint', '232,251,242': 'white', '244,252,240': 'white', '244,234,206': 'white', '236,244,240': 'cream' };
  P.PUFFS = OF;
  P.puff = function (c, p) {
    if (!on()) return false;
    const V = TE.scene;
    if (!p.of) {
      const h = V.hero,
        m = h && V.mouthOf(h);
      p.of = OF[p.col || '222,246,206'] || 'sand';
      p.cut = Math.random() < 0.5 ? 0 : 3;
      if (m && Math.hypot(m.x - p.x, m.y - p.y) < h.size * 0.2) p.brow = TE.toads.at(h, 'eyes')[0].y - h.size * 0.14;
    }
    if (p.brow !== undefined && !p.free && p.y < p.brow) p.free = p.t;
    const shut = p.brow !== undefined && !p.free,
      k = shut ? 0 : (p.t - (p.free || 0)) / (p.life - (p.free || 0)),
      full = p.r * 2 * (0.7 + k * 1.5),
      small = Math.min(full, V.hero.size * 0.2),
      w = shut ? small : p.free ? lerp(small, full, clamp((p.t - p.free) / 0.12)) : full,
      n = k < 0.24 ? 0 : k < 0.62 ? 1 : 2,
      tiny = !n && w < 48 && p.of !== 'sand';
    stamp(c, 'puff.' + p.of + (tiny ? '.small' : ''), tiny ? p.cut / 3 : p.cut + n, p.x, p.y, w);
    return true;
  };

  /* ---------- water ---------- */
  // Rings. thick: at the beginning. They are cut again, thinner and with more gaps, four times. k: 0 to 1
  const RING = {
      ages: [0, 0.2, 0.46, 0.74],
      fat: [1, 0.86, 0.68, 0.5],
      arcs: [
        [[[-58, 288]], [[-34, 98], [112, 214], [232, 312]], [[-8, 64], [84, 150], [176, 232], [262, 318]], [[14, 52], [98, 134], [196, 224], [286, 312]]],
        [[[-120, 226]], [[-108, -10], [8, 122], [142, 232]], [[-84, -34], [0, 50], [70, 138], [166, 218]], [[-66, -42], [18, 46], [86, 128], [188, 208]]]
      ]
    },
    cuts = new Map();
  function ringPath(r, age, cut) {
    const n = Math.round(Math.log(Math.max(1, r) / 6) / Math.log(1.2)),
      R = 6 * Math.pow(1.2, n),
      key = n * 100 + age * 10 + cut;
    let p = cuts.get(key);
    if (!p) {
      const w0 = clamp(0.62 + 0.3 * Math.pow(R, 0.52), 1.15, 7) * RING.fat[age],
        step = clamp(260 / R, 3, 15),
        s = cut * 17 + 5;
      p = new Path2D();
      RING.arcs[cut][age].forEach(([a, b], j) => {
        const m = Math.max(4, Math.ceil((b - a) / step)),
          line = [];
        for (let k = 0; k <= m; k++) {
          const t = lerp(a, b, k / m),
            u = (t * Math.PI) / 180,
            z = R * (1 + 0.02 * Math.sin(t / 23 + s + j) + 0.012 * Math.sin(t / 9 + s * 3));
          line.push([Math.cos(u) * z, Math.sin(u) * z * 0.32]);
        }
        strip(line, t => Math.max(0.35, w0 * (1 + 0.28 * Math.sin((lerp(a, b, t) * Math.PI) / 180)) * spindle(t) * (0.86 + 0.28 * pick(Math.round(t * 7) + j * 9, s)))).forEach((q, i) =>
          p[i ? 'lineTo' : 'moveTo'](q[0], q[1])
        );
        p.closePath();
      });
      cuts.set(key, p);
    }
    return [p, r / R];
  }
  // wet: it belongs to a drop, and is of its paper. Otherwise it is of the light's.
  P.ring = function (c, x, y, r, k, cut = 0, wet = false) {
    if (!on()) return false;
    const [path, z] = ringPath(r, RING.ages.filter(a => k >= a).length - 1, cut % 2),
      D = data(),
      h = hour();
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    if (r > 14) {
      c.translate(-0.7 / z, 0.9 / z);
      c.fillStyle = D.line.ring.shade;
      c.fill(path);
      c.translate(0.7 / z, -0.9 / z);
    }
    c.fillStyle = wet ? D.line.crown[h].front[0] : D.light[h];
    c.fill(path);
    c.restore();
    return true;
  };
  // The crown: one strip of water paper with points, bent round, and gone before anybody can wear it. It comes, it stands, it tears.
  const CROWN = { ages: [0, 0.26, 0.68], seed: { 7: 5, 9: 12 }, wide: [31, 41, 50], high: [21, 43, 27], foot: [8, 10, 11.5], lip: [1.06, 1.16, 1.2] },
    crowns = {};
  function crownPath(step, n) {
    const id = step + '/' + n;
    if (crowns[id]) return crowns[id];
    const W = CROWN.wide[step],
      H = CROWN.high[step],
      B = CROWN.foot[step],
      lip = CROWN.lip[step],
      r = i => pick(i - 1, CROWN.seed[n] - 1),
      rad = Math.PI / 180,
      path = p => {
        const q = new Path2D();
        p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y));
        q.closePath();
        return q;
      },
      wall = (a0, a1, m, tall, far) => {
        const p = [];
        for (let i = 0; i <= m * 2; i++) {
          const odd = i % 2,
            a = (lerp(a0, a1, i / (m * 2)) + (odd ? (r(i + far * 40) - 0.5) * 9 : 0)) * rad,
            up = odd ? H * tall * (0.74 + 0.4 * r(i + 11 + far * 30)) : H * tall * [0.5, 0.36, 0.2][step] * (0.8 + 0.4 * r(i + 21));
          p.push([Math.cos(a) * W * (odd ? lip + 0.1 * (up / H) : 1.03), Math.sin(a) * B * (odd ? 0.7 : 0.9) - up]);
        }
        for (let i = 0; i <= 20; i++) {
          const a = lerp(a1, a0, i / 20) * rad;
          p.push([Math.cos(a) * W * 0.94, Math.sin(a) * B]);
        }
        return path(p);
      },
      floor = [];
    for (let i = 0; i < 24; i++) floor.push([Math.cos((i / 24) * TAU) * W * 0.96, Math.sin((i / 24) * TAU) * B * 1.02 - 1]);
    return (crowns[id] = {
      back: wall(186, 354, n >> 1, 0.86, 1),
      floor: step < 2 ? path(floor) : null,
      front: wall(184, -4, n - (n >> 1), 1, 0),
      shade: path([[-70, -60], [-W * 0.62, -60], [-W * 0.55, -H * 0.5], [-W * 0.42, 0], [-W * 0.2, B * 0.36], [W * 0.14, B * 0.7], [W * 0.6, B * 0.8], [W * 1.02, B * 0.66], [W * 1.02, 40], [-70, 40]])
    });
  }
  // q: { x, y, r, life, t }, as water.js keeps it. big: somebody has fallen in, and not only a finger
  function crown(c, q, age, big) {
    const step = age < CROWN.ages[1] ? 0 : age < CROWN.ages[2] ? 1 : 2,
      S = crownPath(step, big ? 9 : 7),
      w = q.r * (big ? 4.4 : 5),
      k = w / 120,
      C = data().line.crown[hour()],
      e = clamp(w * 0.005, 0.45, 1.3) / k;
    c.save();
    c.translate(q.x, q.y);
    c.scale(k, k);
    for (const n of ['back', 'floor', 'front']) {
      if (!S[n]) continue;
      const [col, edge] = C[n];
      if (edge) {
        c.translate(0.68 * e, -0.73 * e);
        c.fillStyle = edge;
        c.fill(S[n]);
        c.translate(-0.68 * e, 0.73 * e);
      }
      c.fillStyle = col;
      c.fill(S[n]);
    }
    c.clip(S.front);
    c.fillStyle = C.shade[0];
    c.fill(S.shade);
    c.restore();
  }
  P.crown = (c, x, y, wide, age) => on() && (crown(c, { x, y, r: wide / 4.4 }, age, true), true);
  // One that rises behind somebody is painted before they are. That is asked just before, every time, or nobody is there.
  let standing = [],
    hidden = null,
    since = -9;
  P.rises = (c, q) => {
    if (!standing.length || !on()) return;
    hidden = o => o.y < q.y - q.size * 0.1 && Math.abs(o.x - q.x) < q.size * 0.5;
    since = now();
    for (const o of standing) if (hidden(o)) crown(c, o, (now() - o.t) / o.life, o.life > 0.3);
  };
  // Everything that is in the air over the water. drops, crowns, jet: as in water.js. bits: what a clod of ice or mud is of
  P.water = function (c, U, drops, crowns, jet) {
    if (!on()) return false;
    standing = crowns;
    for (const q of crowns) if (since !== now() || !hidden(q)) crown(c, q, (now() - q.t) / q.life, q.life > 0.3);
    if (jet && jet.h > U * 0.014) {
      const h = jet.h / (U * 0.17),
        n = h < 0.27 ? 0 : h < 0.48 ? 1 : 2,
        T = TE.sheetTable.things['drop.jet'];
      stamp(c, 'drop.jet', n * 2 + (Math.sin(now() * 11) > 0 ? 0 : 1), jet.x, jet.y, ((jet.h / [30, 62, 100][n]) * T.px) / T.unit);
    }
    for (const d of drops) {
      if (d.of === 'water') stamp(c, 'drop.water', fall(d.vz / U), d.x, d.y - d.z, d.s * 3.5);
      else {
        if (d.half === undefined) d.half = Math.floor(Math.random() * 16);
        stamp(c, d.of === 'ice' ? 'bit.ice' : 'bit.mud', (d.half & 8) + ((d.half + Math.floor(now() * 11)) % 8), d.x, d.y - d.z, d.s * 3.4);
      }
    }
    return true;
  };
  // What of it lies on the water: rings, and the shadows of drops, as long as there are not too many of them.
  P.dots = function (c, dots, drops) {
    if (!on()) return false;
    for (const d of dots) {
      const k = (now() - d.t) / 0.5;
      P.ring(c, d.x, d.y, d.r * (0.5 + k * 1.5), k, Math.floor(d.x) & 1, true);
    }
    if (drops.length < 26) for (const d of drops) stamp(c, 'drop.shadow', 0, d.x, d.y, d.s * 2.8);
    return true;
  };
  // The wake of a finger. pts: where it has been, the oldest first, as water.js keeps it: { x, y, t, v: how hard, cut: it was lifted before }. secs:
  // how long that can be seen. size(y): how near that is. Paper does not get fainter, so it comes apart, and never at the same places on both
  // sides. It does not go round a corner either: where the finger turns, another one begins.
  const TORN = [
    [[1, 0.86], [0.8, 0.66], [0.61, 0.43], [0.39, -0.01]],
    [[0.94, 0.75], [0.71, 0.5], [0.46, -0.01]]
  ];
  P.wake = function (c, pts, w, U, secs, size) {
    if (!on()) return false;
    const runs = [],
      out = [];
    let run = [];
    for (const p of pts) {
      const a = run[run.length - 1],
        b = run[run.length - 2];
      if (p.cut && a) {
        runs.push(run);
        run = [];
      } else if (b) {
        const ux = a.x - b.x,
          uy = (a.y - b.y) * 2,
          vx = p.x - a.x,
          vy = (p.y - a.y) * 2;
        if ((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1) < 0.5) {
          runs.push(run);
          run = [a];
        }
      }
      run.push(p);
    }
    runs.push(run);
    for (const r of runs) {
      if (r.length < 3) continue;
      const n = r.length;
      for (const i of [0, 1]) {
        const line = r.map((p, j) => {
          const a = r[Math.max(0, j - 1)],
            b = r[Math.min(n - 1, j + 1)],
            dx = b.x - a.x,
            dy = b.y - a.y,
            f = Math.hypot(dx, dy * 2) || 1,
            old = clamp((now() - p.t) / secs),
            o = (3 * w + old * U * 0.062) * p.v * size(p.y) * (i ? 1 : -1);
          return [p.x - ((dy * 2) / f) * o, p.y + (dx / f) * o * 0.5, old];
        });
        for (const [from, to] of TORN[i]) {
          const p = line.filter(q => q[2] <= from && q[2] >= to);
          if (p.length < 3) continue;
          const mid = clamp((p[0][2] + p[p.length - 1][2]) / 2),
            here = to < 0 && line[n - 1][2] < 0.08; // this is the end under the finger
          out.push(strip(p, t => Math.max(0.3, 3.4 * w * Math.pow(1 - mid, 0.8) * (here ? Math.min(1, Math.pow(t, 0.7) * 1.25) * (t > 0.86 ? (1 - t) / 0.14 : 1) : spindle(t)))));
        }
      }
    }
    c.fillStyle = data().line.ring.shade;
    lay(c, out, -0.7, 0.9);
    c.fillStyle = data().light[hour()];
    lay(c, out);
    return true;
  };
  // A hole in the ice or in the mud. k: how far it has opened. end: it closes again
  P.hole = function (c, x, y, r, ice, k, end) {
    if (!on()) return false;
    stamp(c, ice ? 'ice.hole' : 'mud.hole', k < 1 ? (end ? (k < 0.35 ? 'nearly' : 'closing') : 'gives') : 'open', x, y, r * 2.45);
    return true;
  };

  /* ---------- seeds, notes ---------- */
  P.seeds = function (c, list, U) {
    if (!on()) return false;
    const t = now();
    for (const s of list) {
      const q = Math.sin(t * 1.6 + s.a),
        age = t - s.t,
        end = clamp((s.life - age) / 0.5, 0.35, 1);
      if (s.rose) stamp(c, 'seed.petal.cream', Math.floor(((s.a + t * 1.4) / TAU) * 8) & 3, s.x, s.y, U * 0.023 * end);
      else stamp(c, 'seed.fluff', q < -0.35 ? 0 : q > 0.35 ? 2 : 1, s.x, s.y, U * 0.0135 * end * 1.2);
    }
    return true;
  };
  // n: { x, y, t, z, d, gold }, as answers.js keeps it.
  P.note = function (c, n, U) {
    if (!on()) return false;
    const k = n.t / 1.25,
      sway = Math.sin(n.t * 5) * n.d;
    stamp(
      c,
      n.gold ? 'note.gold' : 'note',
      k > 0.92 ? 'edge' : k > 0.8 ? 'turns' : sway < -0.35 ? 'left' : sway > 0.35 ? 'right' : 'up',
      n.x + sway * U * 0.006,
      n.y - U * 0.085 * (1 - (1 - k) ** 2),
      n.z * 2.35 * (k < 0.1 ? 0.5 + k * 5 : 1)
    );
    return true;
  };
  // What a sleeper blows out of its nose. It has three sizes and is never pricked.
  P.blown = (c, x, y, r) => on() && (stamp(c, 'water.bubble', r < 4 ? 'small' : r < 9 ? 'middle' : 'large', x, y, r * 2.2), true);

  /* ---------- the light of the golden ones ---------- */
  // Every one of them sits in a pool of light: one sheet by day, two in the evening, three at night, and one more while somebody is touching it.
  // Sheets of the same width are one sheet, so where two pools meet nothing gets brighter. They lie under all of the toads.
  // seat(i): x, y and size of the one at place i, from <= i < many. lit(i): is it being touched?
  P.pools = function (c, from, many, seat, lit) {
    const L = TE.sheets && TE.sheets.any && TE.sheetTable.data.light;
    if (!L || !L.golden) return false;
    const n = L.golden.steps[{ dawn: 'dawn', day: 'noon', evening: 'dusk', night: 'night' }[hour()]] || 2,
      lie = L.lie[L.golden.lie],
      cuts = L.cuts[10];
    for (let k = lie.length - 1; k >= 0; k--) {
      const [much, dx, dy] = lie[k];
      c.beginPath();
      for (let i = from; i < many; i++) {
        if (k >= n + (lit(i) ? 1 : 0)) continue;
        const [x, y, z] = seat(i),
          R = z * WIDE * L.golden.R,
          p = cuts[(i + k) % cuts.length],
          m = p.length / 2,
          at = j => [x + (((p[(j % m) * 2] / 1000) * much + dx) * R), y - z * 0.05 + ((p[(j % m) * 2 + 1] / 1000) * much + dy) * R * L.golden.flat],
          part = (a, b) => [lerp(a[0], b[0], L.soft), lerp(a[1], b[1], L.soft)];
        for (let j = 0; j < m; j++) {
          const a = at(j + m - 1),
            b = at(j),
            d = at(j + 1);
          c[j ? 'lineTo' : 'moveTo'](...part(b, a));
          c.quadraticCurveTo(...b, ...part(b, d));
        }
        c.closePath();
      }
      c.globalAlpha = L.paints.gold[k][1];
      c.fillStyle = L.paints.gold[k][0];
      c.fill();
    }
    c.globalAlpha = 1;
    return true;
  };
  P.stamp = stamp;
  Object.defineProperty(P, 'on', { get: on });
})(typeof window !== 'undefined' ? window : globalThis);
