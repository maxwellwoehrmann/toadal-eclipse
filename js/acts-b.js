/* Toadal Eclipse: what the giga frogs do, and how it looks: Surinam toad, wood frog, cane toad, spadefoot and glass frog. See acts.js.
   Full term, Ice age, Double or quits, Call the storm, Hold your breath. Each of them is played in a different way, and each is over by itself
   if nobody plays. What they are worth is worked out in rares.js; here is only what happens, and how well it went. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    { oval, mix, alpha, seeded, TAU } = TE.draw,
    { tone, hiss, hit, grit, replay, hz, degree, out, VOICES } = A.kit;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    towards = (rate, dt) => 1 - Math.exp(-rate * dt),
    pan = x => (x / V.W) * 1.2 - 0.6,
    sfx = (n, o) => A.sfx(n, o);
  const INK = '#0d3a35',
    CREAM = '#fff6d6',
    GOLD = '#ffe27a',
    MINT = '#d6f7c0',
    COLD = '#d8f4ff';

  /* ---------- what all five of them need ---------- */
  // Each of them is on for a few seconds, and then it is not there at all. t: how long it has been going on. cast: what the rules made of it.
  const on = {};
  let g = null,
    paid = 0; // what the last one was worth
  const shut = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on);
  const passed = (s, at) => s.was < at && s.t >= at;
  function begin(kind, cast, done, o) {
    if (g !== TE.game) {
      g = TE.game;
      g.on('castEnd', p => (paid = p.n));
    }
    if (on[kind]) pay(on[kind]); // somebody has said the same thing twice
    return (on[kind] = { kind, cast, done, t: 0, was: 0, score: 0.5, paid: false, ...o });
  }
  // It has gone this well. What comes back is what it was worth, for whoever would like to show it.
  function pay(s, score = s.score) {
    if (s.paid) return 0;
    s.paid = true;
    s.cast.told = true; // nobody else has to say the number
    paid = 0;
    s.done(score);
    return paid;
  }
  // The sum: it hangs there for as long as it takes to read, and goes to be counted.
  const tell = (n, x, y, o = {}) => n > 0 && TE.ui.travel(n, x, y, { size: V.U * 0.074, wait: 0.55, ...o });
  // Where the giga frog of a kind is sitting: its feet, and how large it is.
  function her(kind) {
    const G = TE.giants || {},
      all = G.all ? G.all() : [],
      i = all.indexOf(kind),
      p = (G.at && G.at(kind)) || (i >= 0 && G.seat && G.seat(i, all.length));
    return p ? { x: p.x, y: p.y, z: p.z || p.size || V.U * 0.3 } : { x: V.W * 0.3, y: V.hz * V.H + V.U * 0.03, z: V.U * 0.3 };
  }
  // How it is played, in two words, for whoever has never done it. Once they have, nobody mentions it again.
  const knows = kind => !!g.state.flags['a_' + kind],
    learnt = kind => (g.state.flags['a_' + kind] = 1);
  function cue(c, text, x, y, a, z = clamp(V.U * 0.036, 15, 27)) {
    if (a <= 0) return;
    c.globalAlpha = Math.min(1, a);
    V.text(c, x, y, text, z, CREAM, 0.26, 800);
    c.globalAlpha = 1;
  }
  const sheet = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w));
    cv.height = Math.max(1, Math.ceil(h));
    return cv;
  };
  const kept = {};
  const keep = (id, key, fn) => (kept[id] && kept[id].key === key ? kept[id].cv : (kept[id] = { key, cv: fn() }).cv);

  /* ---------- the wood frog: Ice age ---------- */
  // Wood frogs freeze solid every winter, and start again in spring. This time everybody does. The ice is one sheet, over everything.
  // It breaks where it is hit: every crack runs until it meets another one, so what falls out of the picture in the end are the very pieces
  // that you can see beforehand.
  const FREEZE = 0.55, // how long it takes to get to the other side
    CRACKS = 10,
    AGAIN = 0.055; // so near an old one it only chips
  const frosty = () => {
    const n = V.bg.light().night;
    return {
      ice: mix('#c9edf8', '#6ea8c6', n * 0.8),
      pale: mix('#f6fdff', '#bfe2f0', n * 0.7),
      deep: mix('#3f86aa', '#0f3a5a', n * 0.8),
      tint: mix('#b9dff2', '#a4cdf0', n)
    };
  };

  // One feather of frost: a stem that bends, and barbs on either side of it that bend the same way and get smaller towards the end.
  function feather(c, x, y, a, len, r, w) {
    const n = Math.round(clamp(len / (V.U * 0.02), 5, 15)),
      bend = (0.5 + r()) * (r() < 0.5 ? -1 : 1) * 0.75;
    let px = x,
      py = y,
      h = a - bend * 0.3;
    for (let i = 0; i < n; i++) {
      const k = i / n,
        s = (len / n) * (1.25 - 0.5 * k),
        nx = px + Math.cos(h) * s,
        ny = py + Math.sin(h) * s,
        z = w * (1 - 0.8 * k);
      limb(c, px, py, nx, ny, 0, z, z * 0.86);
      if (i > 0)
        for (const d of [-1, 1]) {
          const l = len * 0.4 * Math.sin(Math.PI * (0.2 + 0.8 * (1 - k))) * (0.7 + 0.5 * r()),
            b = h + d * 0.86,
            ex = px + Math.cos(b) * l,
            ey = py + Math.sin(b) * l;
          limb(c, px, py, ex, ey, -d * l * 0.16, z * 0.72, 0);
          if (l > w * 6)
            for (const q of [0.36, 0.62])
              for (const e of [-1, 1]) {
                const mx = lerp(px, ex, q),
                  my = lerp(py, ey, q),
                  m = l * 0.3 * (1.2 - q);
                limb(c, mx, my, mx + Math.cos(b + e * 0.8) * m, my + Math.sin(b + e * 0.8) * m, 0, z * 0.42, 0);
              }
        }
      px = nx;
      py = ny;
      h += bend / n;
    }
  }
  // From here to there, as thick as w0 at one end and w1 at the other, and bent sideways by so much.
  function limb(c, x0, y0, x1, y1, bow, w0, w1) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1,
      ux = -(y1 - y0) / l,
      uy = (x1 - x0) / l,
      mx = (x0 + x1) / 2 + ux * bow,
      my = (y0 + y1) / 2 + uy * bow,
      m = (w0 + w1) / 2;
    c.moveTo(x0 + ux * w0, y0 + uy * w0);
    c.quadraticCurveTo(mx + ux * m, my + uy * m, x1 + ux * w1, y1 + uy * w1);
    c.lineTo(x1 - ux * w1, y1 - uy * w1);
    c.quadraticCurveTo(mx - ux * m, my - uy * m, x0 - ux * w0, y0 - uy * w0);
  }
  function flake(c, x, y, z, a, w) {
    for (let i = 0; i < 6; i++) {
      const h = a + (i * TAU) / 6,
        X = Math.cos(h),
        Y = Math.sin(h);
      limb(c, x, y, x + X * z, y + Y * z, 0, w, w * 0.5);
      for (const d of [-1, 1]) limb(c, x + X * z * 0.55, y + Y * z * 0.55, x + X * z * 0.55 + Math.cos(h + d) * z * 0.34, y + Y * z * 0.55 + Math.sin(h + d) * z * 0.34, 0, w * 0.8, w * 0.3);
    }
  }
  // The sheet, painted once. Thick at the edges and thin in the middle, or nobody could see the flies in it.
  function pane(s) {
    const { W, H, U, dpr } = V,
      cv = sheet(W * dpr, H * dpr),
      c = cv.getContext('2d'),
      r = seeded(s.seed),
      F = s.F;
    c.scale(dpr, dpr);
    c.fillStyle = alpha(F.pale, 0.1);
    c.fillRect(0, 0, W, H);
    // a light that comes from nowhere in particular
    c.save();
    c.translate(W * 0.5, H * 0.5);
    c.rotate(0.6);
    c.fillStyle = alpha('#ffffff', 0.1);
    for (const [x, w] of [
      [-0.62, 0.1],
      [-0.47, 0.035],
      [0.08, 0.17],
      [0.32, 0.05],
      [0.66, 0.09]
    ])
      c.fillRect(x * W, -W - H, w * W, (W + H) * 2);
    c.restore();
    let q = c.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.34, W / 2, H * 0.48, Math.hypot(W, H) * 0.54);
    q.addColorStop(0, alpha(F.ice, 0));
    q.addColorStop(1, alpha(F.ice, 0.66));
    c.fillStyle = q;
    c.fillRect(0, 0, W, H);
    // feathers all the way round, and the largest in the corners
    const edge = [],
      z = clamp(U / 640, 0.75, 1.5);
    for (const [x, y, a] of [
      [0, 0, 0.78],
      [W, 0, 2.36],
      [W, H, 3.93],
      [0, H, 5.5]
    ])
      for (const d of [-1, 0, 1]) edge.push([x + Math.cos(a + 1.57) * d * U * 0.05, y + Math.sin(a + 1.57) * d * U * 0.05, a + d * 0.52, U * (d ? 0.23 : 0.33) * (0.85 + 0.3 * r()), 2.6 * z]);
    for (const [len, x, y, dx, dy, a] of [
      [W, 0, -3, 1, 0, 1.57],
      [W, 0, H + 3, 1, 0, 4.71],
      [H, -3, 0, 0, 1, 0],
      [H, W + 3, 0, 0, 1, 3.14]
    ]) {
      const n = Math.round(len / (U * 0.2));
      for (let i = 0; i < n; i++) {
        const p = ((i + 0.3 + 0.4 * r()) / n) * len;
        edge.push([x + dx * p, y + dy * p, a + (r() - 0.5) * 0.9, U * (0.07 + 0.11 * r()), 1.7 * z]);
      }
    }
    const all = (k, more) => {
      c.beginPath();
      for (const [x, y, a, l, w] of edge) feather(c, x, y, a, l, k, w + more);
      for (let i = 0; i < 7; i++) flake(c, W * (0.14 + 0.72 * k()), H * (0.16 + 0.66 * k()), U * (0.012 + 0.016 * k()), k(), 0.9 * z + more * 0.5);
      c.fill();
    };
    c.save();
    c.translate(1.2 * z, 1.8 * z);
    c.fillStyle = alpha(F.deep, 0.3);
    all(seeded(s.seed + 1), 0.5 * z);
    c.restore();
    c.fillStyle = alpha(F.pale, 0.92);
    all(seeded(s.seed + 1), 0);
    return cv;
  }

  // Which piece somebody has hit, and is this point in it?
  const within = (p, x, y) => {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[i],
        [bx, by] = p[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inn = !inn;
    }
    return inn;
  };
  const area = p => p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2;
  // Where the way from a to b leaves the piece: how far along, and through which side.
  function leaves(p, a, b, skip) {
    let best = null;
    const rx = b[0] - a[0],
      ry = b[1] - a[1];
    for (let i = 0; i < p.length; i++) {
      if (skip && (i === skip[0] || i === skip[1])) continue;
      const [cx, cy] = p[i],
        [dx, dy] = p[(i + 1) % p.length],
        sx = dx - cx,
        sy = dy - cy,
        d = rx * sy - ry * sx;
      if (Math.abs(d) < 1e-9) continue;
      const t = ((cx - a[0]) * sy - (cy - a[1]) * sx) / d,
        u = ((cx - a[0]) * ry - (cy - a[1]) * rx) / d;
      if (t > 1e-6 && t <= 1 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, side: i };
    }
    return best && { side: best.side, at: [a[0] + rx * best.t, a[1] + ry * best.t] };
  }
  // A crack: from here, more or less in this direction, until there is nothing left to crack. It never turns round.
  function run(p, from, a, step, skip) {
    const pts = [from];
    let at = from,
      h = a;
    for (let i = 0; i < 40; i++) {
      h = a + clamp(h - a + rnd(-0.5, 0.5), -0.42, 0.42);
      const l = step * rnd(0.6, 1.4),
        to = [at[0] + Math.cos(h) * l, at[1] + Math.sin(h) * l],
        e = leaves(p, at, to, i ? null : skip);
      if (e) {
        pts.push(e.at);
        return { pts, side: e.side };
      }
      pts.push((at = to));
    }
    return null;
  }
  // The corners of a piece from one of its sides round to another.
  function between(p, i, j) {
    const a = [];
    for (let k = (i + 1) % p.length; ; k = (k + 1) % p.length) {
      a.push(p[k]);
      if (k === j || a.length > p.length) return a;
    }
  }
  // One good knock: three or four cracks from where it was hit, and a few more from those.
  function knock(s, x, y) {
    const i = s.pieces.findIndex(q => within(q.p, x, y));
    if (i < 0) return false;
    const p = s.pieces[i].p,
      U = V.U,
      big = area(p) > U * U * 0.12,
      n = big ? 4 : 3,
      a0 = rnd(0, TAU),
      rays = [];
    for (let k = 0; k < n; k++) {
      const r = run(p, [x, y], a0 + ((k + rnd(-0.16, 0.16)) * TAU) / n, U * 0.05);
      if (r) rays.push(r);
    }
    if (rays.length < 2) return false;
    const list = [];
    for (let k = 0; k < rays.length; k++) {
      const a = rays[k],
        b = rays[(k + 1) % rays.length],
        same = a.side === b.side && rays.length > 1 && far(a.pts[a.pts.length - 1], p[a.side]) <= far(b.pts[b.pts.length - 1], p[a.side]);
      list.push([...a.pts, ...(same ? [] : between(p, a.side, b.side)), ...b.pts.slice(1).reverse()]);
    }
    s.pieces.splice(i, 1);
    for (const r of rays) s.lines.push({ pts: r.pts, t: s.t, w: 1 });
    // some of the cracks have cracks of their own
    for (let k = 0; k < list.length; k++) {
      const q = list[k],
        m = rays[k].pts.length;
      if (m > 3 && area(q) > U * U * 0.035) {
        const v = Math.floor(rnd(0.35, 0.75) * (m - 1)) || 1,
          h = Math.atan2(q[v][1] - q[v - 1][1], q[v][0] - q[v - 1][0]) + rnd(0.6, 1.05),
          r = run(q, q[v], h, U * 0.036, [v - 1, v]);
        if (r) {
          const end = r.side,
            one = [...r.pts, ...between(q, end, v).slice(0, -1)],
            two = [...between(q, (v - 1 + q.length) % q.length, end), ...r.pts.slice(1).reverse()];
          s.lines.push({ pts: r.pts, t: s.t + 0.05 + 0.02 * v, w: 0.6 });
          if (area(one) > 9 && area(two) > 9) {
            s.pieces.push({ p: one, tone: rnd(-1, 1), t: s.t + 0.1 }, { p: two, tone: rnd(-1, 1), t: s.t + 0.1 });
            continue;
          }
        }
      }
      if (area(q) > 9) s.pieces.push({ p: q, tone: rnd(-1, 1), t: s.t + 0.06 });
    }
    return true;
  }
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // Painted into the sheet as soon as it is as long as it is going to be, so that ten knocks cost no more than one.
  // Wide where it was hit and nothing at the far end; dark on one side, because the sheet is as thick as your thumb.
  function crackLine(c, pts, w, F, k = 1) {
    const n = pts.length - 1,
      go = n * k,
      m = Math.ceil(go),
      at = i => {
        const j = Math.min(n - 1, Math.floor(i)),
          q = Math.min(1, i - j);
        return [lerp(pts[j][0], pts[j + 1][0], q), lerp(pts[j][1], pts[j + 1][1], q)];
      },
      P = [];
    if (go <= 0) return;
    for (let i = 0; i < m; i++) P.push(at(i));
    P.push(at(go));
    const side = (d, dx, dy, more) =>
        P.map((p, i) => {
          const a = P[Math.max(0, i - 1)],
            b = P[Math.min(P.length - 1, i + 1)],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            z = (w * (1 - 0.82 * Math.pow(i / Math.max(1, n), 0.7)) + more) * d * (i % 2 ? 1.15 : 0.8);
          return [p[0] - ((b[1] - a[1]) / l) * z + dx, p[1] + ((b[0] - a[0]) / l) * z + dy];
        }),
      shape = (dx, dy, more, col) => {
        c.beginPath();
        [...side(1, dx, dy, more), ...side(-1, dx, dy, more).reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        c.fillStyle = col;
        c.fill();
      };
    shape(w * 0.7, w * 1.1, w * 0.25, alpha(F.deep, 0.55));
    shape(0, 0, 0, '#ffffff');
  }
  const outline = (c, p) => {
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
  const thick = l => clamp(V.U / 260, 1.3, 3.2) * l.w;
  function etch(s) {
    const c = s.pane.getContext('2d'),
      F = s.F;
    c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    for (const q of s.pieces)
      if (!q.done && s.t >= q.t) {
        q.done = true;
        outline(c, q.p);
        c.fillStyle = q.tone > 0 ? alpha('#ffffff', 0.04 + 0.2 * q.tone) : alpha(F.deep, 0.03 - 0.17 * q.tone);
        c.fill();
      }
    for (const l of s.lines)
      if (!l.done && s.t >= l.t + 0.16) {
        l.done = true;
        crackLine(c, l.pts, thick(l), F);
      }
  }

  let shards = [];
  // It lets go. k: how hard. At 1 it all flies apart at once; at 0 it slides off in one piece, like snow off a roof.
  function shatter(s, x, y, k) {
    const { U, W, H } = V,
      F = s.F;
    for (const q of s.pieces) {
      const n = q.p.length,
        mx = q.p.reduce((a, p) => a + p[0], 0) / n,
        my = q.p.reduce((a, p) => a + p[1], 0) / n,
        dx = (mx - x) / U,
        dy = (my - y) / U,
        d = Math.hypot(dx, dy) || 1,
        v = k * U * rnd(0.35, 0.75) * (1.15 - Math.min(0.7, d * 0.5));
      shards.push({
        p: q.p.map(p => [p[0] - mx, p[1] - my]),
        x: mx,
        y: my,
        vx: (dx / d) * v + rnd(-0.05, 0.05) * U * k,
        vy: (dy / d) * v * 0.7 - U * (0.35 * k + rnd(0, 0.2) * k),
        spin: rnd(-2.4, 2.4) * k,
        rot: 0,
        flip: rnd(0, TAU),
        turn: rnd(2, 6) * (Math.random() < 0.5 ? -1 : 1) * k,
        t: k > 0.5 ? -Math.min(0.07, d * 0.05) : -rnd(0, 0.35) * Math.min(1, s.pieces.length - 1),
        g: lerp(1.5, 2.1, k),
        tone: q.tone,
        cut: Math.floor(rnd(0, n)),
        splash: rnd(V.hz + 0.08, 0.98) * H,
        F
      });
    }
    // the largest are the furthest away from us, so they go first
    shards.sort((a, b) => area(b.p) - area(a.p));
  }
  function stepShards(dt) {
    if (!shards.length) return;
    const { U, H } = V;
    let wet = 0;
    for (const q of shards) {
      q.t += dt;
      if (q.t <= 0) continue;
      q.vy += U * q.g * dt;
      const y0 = q.y;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.rot += q.spin * dt;
      q.flip += q.turn * dt;
      if (y0 < q.splash && q.y >= q.splash && wet++ < 2 && q.x > 0 && q.x < V.W) TE.water.crown(q.x, q.splash, 0.8);
      if (q.y > H + U * 0.4) q.gone = true;
    }
    shards = shards.filter(q => !q.gone && q.t < 1.6);
  }
  function drawShards(c) {
    const w = clamp(V.U / 260, 1.4, 3);
    for (const q of shards) {
      const a = Math.cos(q.rot),
        b = Math.sin(q.rot),
        // it turns over as it goes, and catches the light when it does
        f = q.turn ? 0.45 + 0.55 * Math.abs(Math.cos(q.flip)) : 1,
        n = q.p.length,
        at = i => {
          const [x, y] = q.p[(i + n) % n];
          return [q.x + (x * a - y * b) * f, q.y + x * b + y * a];
        },
        path = (i0, m, mid) => {
          c.beginPath();
          if (mid) c.moveTo(q.x, q.y);
          for (let i = 0; i < m; i++) c[i || mid ? 'lineTo' : 'moveTo'](...at(i0 + i));
          c.closePath();
        },
        fade = 1 - ramp(q.t, 1.1, 1.6);
      path(0, n);
      c.globalAlpha = 0.78 * fade;
      c.fillStyle = q.F.ice;
      c.fill();
      // two tones: one side of it is turned away
      path(q.cut, Math.max(3, Math.ceil(n * 0.5)), true);
      c.globalAlpha = (0.25 + 0.3 * f) * fade;
      c.fillStyle = q.tone > 0 ? '#ffffff' : q.F.deep;
      c.fill();
      path(0, n);
      c.globalAlpha = 0.95 * fade;
      c.lineJoin = 'round';
      c.lineWidth = w;
      c.strokeStyle = '#ffffff';
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function freeze(cast, done) {
    const s = begin('wood', cast, done, {
      seed: 1 + Math.floor(rnd(0, 9999)),
      from: her('wood'),
      hits: [],
      count: [],
      lines: [],
      W: V.W,
      H: V.H,
      F: frosty(),
      end: FREEZE + cast.time,
      stiff: new Map(),
      slip: 0
    });
    s.pieces = [{ p: [[-3, -3], [V.W + 3, -3], [V.W + 3, V.H + 3], [-3, V.H + 3]], tone: 0, t: 99 }];
    s.from.y -= s.from.z * 0.4;
    s.span = Math.max(...[[0, 0], [V.W, 0], [0, V.H], [V.W, V.H]].map(p => far(p, [s.from.x, s.from.y]))) * 1.12;
    s.pane = pane(s);
    sfx('icerace', { pan: pan(s.from.x) });
    if (cast.auto) for (let i = 0; i < 5; i++) V.after(FREEZE + 0.5 + i * 0.6, () => on.wood === s && !s.over && strike(s, rnd(0.2, 0.8) * V.W, rnd(0.25, 0.8) * V.H));
  }
  // Everybody it has got to so far keeps still, exactly as they were.
  const reach = s => s.span * eOut(ramp(s.t, 0, FREEZE)),
    caughtIn = (s, x, y) => s.t >= FREEZE || Math.hypot(x - s.from.x, y - s.from.y) < reach(s);
  function strike(s, x, y) {
    const U = V.U;
    if (s.hits.some(h => far(h, [x, y]) < U * AGAIN) || !knock(s, x, y)) {
      // there is a hole there already
      sfx('chip', { pan: pan(x) });
      return V.burst(x, y, 3, ['#ffffff', '#d8f4ff'], 0.5, 0.8);
    }
    s.hits.push([x, y]);
    const n = s.hits.length;
    s.at = [x, y];
    s.kick = V.t;
    sfx('crack', { n, pan: pan(x) });
    V.burst(x, y, 7, ['#ffffff', '#eafaff', s.F.ice], 0.9, 1);
    if (!V.calm) V.shake = Math.max(V.shake, 0.22 + n * 0.03);
    if (n < CRACKS) s.count.push({ x: clamp(x, U * 0.05, V.W - U * 0.05), y: Math.max(y, V.hudH + U * 0.08), n: CRACKS - n, t: s.t });
    if (n >= CRACKS) burst(s, 1);
    else if (n > 2) learnt('wood');
  }
  // It goes, all at once.
  function burst(s, k) {
    if (s.over) return;
    s.over = s.t;
    s.force = k;
    etch(s);
    s.end = s.t + (k > 0.5 ? 0.1 : 0); // for a moment nothing happens. Then
    if (k > 0.5 && !V.calm) V.stop = 0.07;
    sfx(k > 0.5 ? 'crash' : 'slide');
    if (k > 0.5) learnt('wood');
  }
  function thawed(s) {
    const { U, W, H } = V,
      k = s.force,
      [x, y] = s.at || [W / 2, H * 0.4];
    delete on.wood;
    V.hushed = 0;
    if (V.calm || !s.hits.length) gone = { pane: s.pane, t: 0, y: s.slip, v: V.U * 0.1 };
    else shatter(s, x, y, k);
    V.stir(1);
    if (k > 0.5 && !V.calm) V.shake = 1;
    // and there they all are again
    for (const f of V.flies) if (V.plain(f) && !f.still) f.vy = -U * rnd(0, 0.25);
    [...V.toads].forEach((q, i) =>
      V.after((k > 0.5 ? 0.12 : 0.3) + rnd(0, 0.35), () => {
        if (!V.toads.includes(q)) return;
        q.blinkT = 0.16;
        if (V.calm) return;
        V.hop(q, 0.55);
        q.sqv -= 5;
        if (i % 3 === 0) V.burst(q.x, q.y - q.size * 0.6, 3, ['#ffffff', '#bfe6f2'], 0.6, 0.9);
      })
    );
    sfx('thaw');
    const n = pay(s, 0.5 + s.hits.length / (CRACKS * 2));
    tell(n, W / 2, Math.max(H * 0.34, V.hudH + U * 0.12), { size: U * (0.066 + 0.03 * k), col: COLD });
  }
  let gone = null; // nobody has touched it, so it comes off in one piece, like snow off a roof. (Or it only melts, if things are to be calm.)
  function stepWood(dt) {
    stepShards(dt);
    if (gone) {
      gone.t += dt;
      gone.v += V.U * 2.4 * dt;
      gone.y += V.calm ? 0 : gone.v * dt;
      if (gone.t > (V.calm ? 0.8 : 1.4)) gone = null;
    }
    const s = on.wood;
    if (!s) return;
    if (shut() || s.paid) {
      V.hushed = 0;
      delete on.wood;
      return void pay(s);
    }
    if (s.W !== V.W || s.H !== V.H) refit(s);
    if (s.t < s.end) {
      V.hushed = Math.max(V.hushed || 0, V.t + 0.1);
      V.lickBank = Math.min(V.lickBank, 0.2); // no tongues either, apart from yours
      for (const q of V.gliders) q.t -= dt / q.life;
      for (const q of V.toads) {
        if (q.away || q.up || !caughtIn(s, q.x, q.y - q.size * 0.5)) continue;
        if (!s.stiff.has(q)) s.stiff.set(q, { hop: q.hop, sq: clamp(q.sq + (q.breath || 0), -0.6, 0.6), lean: q.lean || 0 });
        q.hop = s.stiff.get(q).hop;
        q.hopv = 0;
        q.puffTo = q.sqv = q.sq = 0;
      }
    }
    if (passed(s, FREEZE)) {
      sfx('frozen');
      if (!V.calm) V.stop = 0.05;
    }
    etch(s);
    // it is not going to hold for much longer
    const left = s.end - s.t;
    if (!s.over) {
      for (const at of [1.7, 0.9]) if (s.end - s.was > at && left <= at) (s.slips = (s.slips || 0) + 1), sfx('creak2', { n: s.slips });
      s.slip += ((s.slips || 0) * V.U * 0.012 - s.slip) * towards(14, dt);
      if (left <= 0) burst(s, 0.12 + 0.3 * (s.hits.length / CRACKS));
    }
    if (s.over && s.t >= s.end) thawed(s);
  }
  // The pond has changed its size in the middle of all this.
  function refit(s) {
    const kx = V.W / s.W,
      ky = V.H / s.H,
      move = p => {
        p[0] *= kx;
        p[1] *= ky;
      },
      seen = new Set();
    for (const l of [...s.pieces.map(q => q.p), ...s.lines.map(q => q.pts), s.hits])
      for (const p of l)
        if (!seen.has(p)) {
          seen.add(p);
          move(p);
        }
    s.from.x *= kx;
    s.from.y *= ky;
    s.span *= Math.max(kx, ky);
    s.W = V.W;
    s.H = V.H;
    s.pane = pane(s);
    for (const q of [...s.pieces, ...s.lines]) q.done = false;
  }
  function drawGone(c, W, H, U) {
    if (gone) {
      if (V.calm) c.globalAlpha = 1 - ramp(gone.t, 0, 0.8);
      const a = Math.min(0.09, (gone.y / H) * 0.12);
      c.save();
      c.translate(0, gone.y);
      c.rotate(a);
      c.drawImage(gone.pane, 0, 0, W, H);
      c.restore();
      c.globalAlpha = 1;
    }
    drawShards(c);
  }
  // The cold takes the warmth out of every colour, and leaves the rest of them alone. It is over everything, reeds and all.
  function drawWood(c, W, H, U) {
    const s = on.wood;
    if (!s) return;
    const k = ramp(s.t, 0, FREEZE);
    c.save();
    if (k < 1) {
      // It comes across in needles, some a good deal longer than others.
      const R = reach(s),
        n = 132,
        r = seeded(s.seed);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = ((i + r() * 0.7) / n) * TAU,
          q = i & 1 ? R * (1 + 0.16 * r() * r() * (i % 5 === 0 ? 2.4 : 1)) : R * (0.9 + 0.03 * r());
        c.lineTo(s.from.x + Math.cos(a) * q, s.from.y + Math.sin(a) * q);
      }
      c.closePath();
      c.lineWidth = Math.max(2, U * 0.007);
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineJoin = 'miter';
      c.stroke();
      c.clip();
    }
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = s.F.tint;
    c.fillRect(-20, -20, W + 40, H + 40);
    c.globalCompositeOperation = 'source-over';
    if (s.slip > 0.4) c.translate(0, s.slip);
    c.drawImage(s.pane, 0, 0, W, H);
    // whatever is still running
    for (const l of s.lines) if (!l.done && s.t > l.t) crackLine(c, l.pts, thick(l), s.F, ramp(s.t, l.t, l.t + 0.16));
    c.restore();
    // one glint, all the way across, when it has shut
    const sh = ramp(s.t, FREEZE, FREEZE + 0.5);
    if (sh > 0 && sh < 1 && !V.calm) {
      c.save();
      c.translate(lerp(-0.3, 1.3, sh) * W, H / 2);
      c.rotate(0.45);
      c.fillStyle = `rgba(255,255,255,${0.34 * Math.sin(sh * Math.PI)})`;
      c.fillRect(-U * 0.05, -H * 1.5, U * 0.1, H * 3);
      c.fillRect(U * 0.08, -H * 1.5, U * 0.025, H * 3);
      c.restore();
    }
    // how many more it needs
    for (const q of s.count) {
      const t = s.t - q.t,
        z = U * (0.062 + 0.003 * (CRACKS - q.n)) * (V.calm ? 1 : t < 0.12 ? 1.7 - (t / 0.12) * 0.7 : 1);
      if (t > 0.85) continue;
      c.globalAlpha = 1 - ramp(t, 0.5, 0.85);
      V.text(c, q.x, q.y - U * (0.03 + 0.04 * eOut(ramp(t, 0, 0.8))), String(q.n), z, '#ffffff');
    }
    c.globalAlpha = 1;
    if (!knows('wood') && !s.over && s.hits.length < 3) cue(c, 'Break it', W / 2, V.hz * H - U * 0.1, ramp(s.t, FREEZE, FREEZE + 0.2));
  }
  // What has settled on them: a little on top of each eye, as those are what sticks out.
  V.join('worn', (c, q, pose, foot, z) => {
    const s = on.wood;
    if (!s || !s.stiff.has(q)) return;
    const L = TE.toads.LOOKS[q.id];
    if (!L.mouth || L.eye.r < 9) return;
    const f = foot.size / 100,
      y = foot.y + (L.eye.y - L.eye.r * 0.78) * f * (1 - (pose.squash || 0) * 0.2);
    for (const [k, col] of [
      [1.16, L.ink],
      [1, z ? TE.light.col('#f6fdff', z) : '#f6fdff']
    ]) {
      c.beginPath();
      for (const d of [-1, 1]) {
        const x = foot.x + d * L.eye.x * f - (pose.lean || 0) * (L.eye.y - L.eye.r) * f,
          r = L.eye.r * f;
        c.moveTo(x + r * k, y);
        c.ellipse(x, y, r * 0.98 * k, r * 0.46 * k, d * 0.16, 0, TAU);
      }
      c.fillStyle = col;
      c.fill();
    }
  });
  // Only their eyes can move, and they follow whoever is making that noise.
  V.join('pose', (q, pose) => {
    const s = on.wood,
      k = s && s.stiff.get(q);
    if (!k || q.away || q.up || (s.over && s.t > s.end)) return;
    const h = s.at || (V.ptr.in ? [V.ptr.x, V.ptr.y] : [V.hero.x, V.hero.y]),
      dx = h[0] - q.x,
      dy = h[1] - (q.y - q.size * 0.8),
      m = Math.max(V.U * 0.12, Math.hypot(dx, dy)),
      ow = s.kick && V.t - s.kick < 0.11 ? 1 : 0;
    pose.squash = k.sq;
    pose.lean = k.lean;
    pose.look = { x: dx / m, y: dy / m };
    pose.blink = ow;
    pose.puff = pose.open = 0;
    pose.wide = 0.5;
  });
  V.join(
    'touch',
    (x, y, r, how) => {
      const s = on.wood;
      if (how !== 'tap' || !s || s.over || V.t - (s.last || -1) < 0.05 || !caughtIn(s, x, y)) return false;
      s.last = V.t;
      strike(s, x, y);
      return !V.near(x, y, r).length; // a fly that is stuck in it is a fly as well
    },
    true
  );

  /* ---------- hooks ---------- */
  V.join('step', dt => {
    if (!g) return;
    for (const k in on) {
      on[k].was = on[k].t;
      on[k].t += dt;
    }
    stepWood(dt);
  });
  V.join('front', (c, W, H, U) => {
    drawGone(c, W, H, U);
  });
  V.join('top', (c, W, H, U) => {
    drawWood(c, W, H, U);
  });

  /* ---------- sounds ---------- */
  const at = (d, up = 24) => hz(degree(d) + up);
  Object.assign(A.SFX, {
    // Frost, coming across in a hurry: a great many small things, each a little higher than the last.
    icerace(d, t) {
      hiss(d, t, 0.6, 0.3, 700, 5200, 0.8);
      for (let i = 0; i < 16; i++) hit(out(d, rnd(-0.7, 0.7), t), t + 0.02 + i * 0.032, { f: at(8 + i), a: 1, d: 90 + i * 6, l: 0.05 + 0.02 * Math.random() });
    },
    // Shut.
    frozen(d, t) {
      grit(d, t, { f: 4200, f1: 1800, q: 0.7, a: 0.5, d: 60, l: 0.5 });
      for (const [g, l] of [[10, 0.11], [12, 0.08], [14, 0.06]]) hit(d, t, { f: at(g, 36), a: 1, d: 900, l });
      hit(d, t, { type: 'triangle', f: at(0, 12), a: 2, d: 260, l: 0.24 });
    },
    // n: how many there have been. The nearer it is to giving way the higher it gets.
    crack(d, t, o) {
      const n = o.n || 1;
      for (const a of [0, 0.021, 0.05]) grit(d, t + a, { f: 5200 - a * 40000, f1: 1500, q: 0.8, a: 0.4, d: 34, l: 0.5 - a * 5 });
      hit(d, t, { type: 'triangle', f: [[0, 520], [40, 130]], a: 1, d: 110, l: 0.34 });
      hit(d, t + 0.012, { f: at(4 + n, 24), a: 1, d: 240, l: 0.16 });
      hit(d, t + 0.012, { f: at(4 + n, 24) * 2.76, a: 1, d: 90, l: 0.05 });
      for (let i = 0; i < 3 + n / 2; i++) grit(d, t + 0.05 + rnd(0, 0.16), { f: rnd(3500, 6500), q: 3, a: 0.3, d: 9, l: 0.2 });
    },
    chip(d, t) {
      grit(d, t, { f: 2600, f1: 1500, q: 1.2, a: 0.4, d: 26, l: 0.34 });
      hit(d, t, { type: 'triangle', f: [[0, 340], [22, 240]], a: 1, d: 50, l: 0.2 });
    },
    creak2(d, t, o) {
      tone(d, t, 'sawtooth', [[0, 92 + 14 * (o.n || 0)], [0.12, 130], [0.3, 84]], [[0.02, 0.13], [0.2, 0.1], [0.32, 0]], { type: 'bandpass', q: 5, f: 620 });
      grit(d, t + 0.05, { f: 3800, f1: 2200, q: 1, a: 0.5, d: 70, l: 0.2 });
    },
    // All of it.
    crash(d, t) {
      hit(d, t, { type: 'triangle', f: [[0, 240], [90, 52]], a: 1, h: 20, d: 420, l: 0.6 });
      hiss(d, t, 0.09, 0.9, 6200, 1500, 0.6);
      hiss(d, t + 0.09, 0.9, 0.4, 5200, 1100, 0.6);
      for (let i = 0; i < 22; i++) {
        const z = t + 0.09 + Math.pow(Math.random(), 1.6) * 0.9;
        hit(out(d, rnd(-0.8, 0.8), z), z, { f: at(10 + Math.floor(rnd(0, 11)), 24) * (Math.random() < 0.3 ? 2 : 1), a: 0.6, d: rnd(60, 240), l: rnd(0.04, 0.11) });
      }
      A.duck(0.2, 0.7);
    },
    // Off the roof.
    slide(d, t) {
      hiss(d, t, 0.8, 0.34, 1500, 300, 0.7);
      hiss(d, t + 0.62, 0.3, 0.4, 700, 260, 0.6);
    }
  });

  TE.acts.add('giga.wood', { cast: freeze });
  // for the test bench: what there is to hit
  TE.acts.peek = what => null;
})(typeof window !== 'undefined' ? window : globalThis);
