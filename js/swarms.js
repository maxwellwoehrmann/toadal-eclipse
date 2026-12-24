/* Toadal Eclipse: what happens in the sky.
   Every evening, when the sun has only just gone, the midges come up off the water in three columns, like smoke, and stay for a
   quarter of a minute. And now and then, if somebody is catching, nine flies go over in formation.
   What they are worth is in core.js and data.js. Here is when they come, how they move, how the light falls on them, and how you
   lick them. Whoever is not there has missed nothing, and nobody mentions it. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    X = TE.data,
    A = TE.audio,
    { mix, alpha, oval, seeded, TAU } = TE.draw,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    soft = (a, b, v) => {
      const t = clamp((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    },
    say = (t, p, id) => TE.main.once(id) && TE.main.voice(t, { p });
  let M = null, // the midges, on an evening when they are up
    P = null, // the fly-past, while there is one
    S = null; // the state of the game

  /* ---------- when ---------- */
  // Neither of them ever starts on top of the other, or of anything else that is going on.
  const quiet = () => {
    const F = TE.moments;
    return !(
      M ||
      P ||
      V.only ||
      V.egg ||
      V.leaving ||
      V.noFlies ||
      V.noHero ||
      V.bent ||
      V.carry ||
      V.big > 0 ||
      S.flags.egg ||
      S.specials.length ||
      F.next.length ||
      F.bye ||
      F.wipe ||
      [F, TE.guests, TE.pairs].some(q => q && q.now) ||
      [TE.finale, TE.lives].some(q => q && q.on) ||
      document.querySelector('dialog')
    );
  };
  // Is it about to get dark? The very first evening takes four times as long over it.
  const nearly = () => S.time < 0.5 && ((0.5 - S.time) * X.DAY) / (S.flags.night ? 1 : 0.26) < 10;
  const PATIENCE = 40; // how long the midges wait for whoever is there to go. It is dark after that
  let due = -1, // how long they have been waiting, if they are
    clock = -1;
  function when(dt) {
    const D = TE.game.derived,
      gap = Math.abs(S.time - clock);
    // The clock has jumped, so somebody has been away for a while. Whatever it was is over by now.
    if (clock >= 0 && gap > 0.02 && gap < 0.98) cut();
    clock = S.time;
    if (M || P || due >= 0 || nearly()) {
      // everybody else waits their turn, so that there is an evening with nothing else in it
      S.nextSpecial = Math.max(S.nextSpecial, 1.5);
      S.guestIn = Math.max(S.guestIn, 3);
      if (S.rain.left <= 0) S.rain.next = Math.max(S.rain.next, 3);
    }
    if (due < 0) return;
    due += dt;
    const wet = S.rain.left > 0 && D.x('always.rain') === 1; // they would rather not get wet, but they only have the one evening
    if (quiet() && (!wet || due > PATIENCE)) rise();
    else if (due > PATIENCE + 5) due = -1;
  }
  function dusk() {
    if (S.life.caught >= 60) due = 0;
  }
  function cut() {
    if (M) hush(M);
    if (P) over();
    M = null;
    due = -1;
    V.few = 1;
  }

  /* ---------- the midges: three columns of them ---------- */
  const STAY = 16, // seconds
    FEW = 0.26, // how many of the ordinary flies stay to watch
    COLUMNS = [0.17, 0.47, 0.79],
    ICE = [0.37, 0.47, 0.575], // on the frozen lake there is only the one hole
    BINS = 8;

  function rise() {
    const many = V.W < 500 || V.slow ? 96 : 150,
      cols = (S.pond === 'frozen' ? ICE : COLUMNS).map((x, i) => ({
        x,
        x0: x,
        s: i * 2.1 + rnd(0, 1.2),
        side: i === 1 ? -1 : 1,
        roof: 1,
        had: [],
        thick: [],
        eye: { x: 0, y: 0, t: 0 }
      }));
    due = -1;
    M = { t: -1.1, born: V.t, go: STAY - 3, end: STAY, many, bite: Math.round(many / 9.4), cols, all: [], line: 0, left: many, done: 0, flown: [] };
    lay();
    const room = cols.reduce((a, q) => a + q.roof - 0.1, 0);
    // Each has a height of its own, spread evenly up its column, and a step of its own.
    cols.forEach((q, i) => {
      const n = i === 2 ? many - M.all.length : Math.round((many * (q.roof - 0.1)) / room),
        o = Math.random();
      for (let k = 0; k < n; k++) {
        const u = 0.1 + (q.roof - 0.1) * ((o + k * 0.6180339) % 1),
          z = Math.random();
        M.all.push({
          q,
          u,
          to: u,
          near: z < 0.4 ? 0 : z < 0.82 ? 1 : 2,
          r: Math.random() < 0.09 ? rnd(1.3, 2.1) : 0.12 + 0.88 * Math.pow(Math.random(), 0.7),
          a: rnd(0, TAU),
          b: rnd(0, TAU),
          f: rnd(2.8, 4.7) * (Math.random() < 0.5 ? -1 : 1),
          face: Math.floor(rnd(0, FACES)),
          late: k % 9 < 5 ? rnd(0, 0.5) : rnd(1.5, 8.5), // they do not all come at once, so nobody can eat them all at once
          x: q.x * V.W,
          y: M.base,
          k: 0,
          h: 0,
          off: 0,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0
        });
      }
      for (let k = 0; k < BINS; k++) {
        q.had.push(M.all.filter(m => m.q === q && bin(m.u) === k).length);
        q.thick.push(1);
      }
    });
    // The ordinary flies make room: most of them wander off to the sides. They can still be caught on the way.
    V.few = clamp(4.5 / (V.want || 10), FEW, 1);
    const some = V.flies.filter(V.plain).sort((a, b) => a.seed - b.seed);
    for (const f of some.slice(Math.max(4, Math.round(some.length * V.few)))) {
      f.off = true;
      f.still = false;
      f.perch = null;
      f.wait = 0;
      f.flee = 1.6;
      f.wx = f.x < V.W / 2 ? -90 : V.W + 90;
      f.wy = f.y + rnd(-0.1, 0.05) * V.H;
    }
    const of = M;
    V.after(1.2, () => {
      if (M !== of) return;
      if (!S.flags.b_midges) return say('The midges are up.', 3, 'midges');
      // It was. (Kirby and Spence, 1815; and John Swinton told the Royal Society in 1767, while there were still people about who had seen it.)
      M.steeple = say('In 1736 people thought Salisbury Cathedral was on fire. It was gnats.', 3, 'midges2');
    });
  }
  // The columns are shares of the pond, so they are worked out afresh every frame: it can change size at any moment.
  function lay() {
    const { W, H, U } = V,
      room = S.flags.susan && S.pond !== 'frozen' ? Math.max(0, (0.25 * U) / W - COLUMNS[0]) : 0; // Susan has things hanging up on that side
    M.cols.forEach((q, i) => (q.x = q.x0 + room * [1, 0.45, 0][i]));
    M.base = V.hz * H + (S.pond === 'frozen' ? 0.11 : 0.045) * H;
    M.top = 0.045 * H;
    for (const q of M.cols) {
      const x = q.x * W,
        roof = Math.max(M.top, x < V.hudW + 30 ? V.hudH + 16 : 0, x > W - 160 ? 100 : 0); // not behind the counter, where nobody could get at them
      q.roof = clamp((M.base - roof) / (M.base - M.top), 0.3, 1);
    }
  }
  const bin = u => clamp(Math.floor(u * BINS), 0, BINS - 1),
    dense = (q, u) => {
      const p = clamp(u * BINS - 0.5, 0, BINS - 1.001),
        i = Math.floor(p);
      return lerp(q.thick[i], q.thick[i + 1], p - i);
    },
    high = u => M.base - u * (M.base - M.top);
  // How a column stands at height u: where its middle is, and how far they stray from it.
  function middle(q, u, t) {
    if (V.calm) return q.x * V.W;
    // smoke bends upwards: every bend it has was further down a moment ago
    const lean = 0.055 * Math.sin(0.62 * t + q.s * 4 - 3.1 * u) + 0.03 * Math.sin(1.13 * t + q.s * 7 - 6.4 * u),
      over = 0.05 * q.side * Math.pow(clamp((u - 0.66) / 0.34, 0, 1), 2), // and right at the top it lies down
      gust = 0.09 * Math.exp(-Math.pow((t - 6.4 - q.x * 1.5) / 0.75, 2)); // somebody has opened a door somewhere
    return q.x * V.W + (lean + over + gust) * V.U * Math.pow(u, 1.5) * (1 - spire(q));
  }
  // The second evening, while somebody is telling you about Salisbury, the one in the middle stands up straight and comes to a point.
  const spire = q => (M.steeple && q === M.cols[1] ? soft(1.6, 3.4, M.t) * (1 - soft(7.6, 9.4, M.t)) : 0),
    width = (q, u, t) => {
      const loose = (0.011 + 0.058 * Math.pow(u, 0.75)) * (1 + 0.26 * Math.sin(8.2 * u - 1.7 * t + q.s * 5));
      return V.U * lerp(loose, u < 0.45 ? 0.036 : 0.052 * (1.02 - u), spire(q));
    },
    tri = v => (2 / Math.PI) * Math.asin(Math.sin(v)); // there and back again, with a corner at each end

  function stepMidges(dt) {
    if (!M) return;
    const was = M.t,
      t = (M.t += dt),
      T = V.calm ? t * 0.5 : t, // the time they keep
      U = V.U,
      go = 1 - Math.exp(-dt * 0.8),
      away = Math.max(0, t - M.go);
    lay();
    if ((V.leaving || V.noFlies || V.only || V.egg) && t < M.end - 1.6) {
      M.go = t; // everybody is going, so they go as well
      M.end = t + 1.6;
    }
    // Before there is anything to see there are rings on the water, and everybody looks round.
    if (t < 2.4 && Math.random() < dt * (t < 0 ? 26 : 12)) {
      const q = M.cols[Math.floor(rnd(0, 3))];
      V.ripple(q.x * V.W + rnd(-0.045, 0.045) * U, M.base + rnd(-0.008, 0.03) * U, U * rnd(0.01, 0.028));
    }
    if (was < 0 && t >= 0)
      for (const o of [...V.toads, V.hero]) o.aimAt = M.cols.reduce((a, q) => (Math.abs(q.x * V.W - o.x) < Math.abs(a.x * V.W - o.x) ? q : a)).eye;
    if (t > 0 && !M.done)
      for (const q of M.cols) {
        // up with them, and then up and down
        q.eye.x = q.x * V.W;
        q.eye.y = high(t < 3.1 ? (t / 3.1) * 0.9 : 0.55 + 0.35 * Math.cos((t - 3.1) * 0.7 + q.s * 0.2));
        q.eye.t = V.t + 0.5;
      }
    M.line = lerp(0.14, 0.62, soft(0, 11, t)); // up to here it is evening already; above it the sun is still shining
    for (const q of M.cols) q.now = new Array(BINS).fill(0);
    const wind = V.belch && V.belch.great && V.belch.t > 0.32 ? (V.belch.t - 0.32) * U * 1.75 : 0;
    for (const m of M.all) {
      if (m.got) continue;
      const p = clamp((t - m.late) / (0.5 + 2.6 * m.u), 0, 1),
        q = m.q;
      q.now[bin(m.u)]++;
      m.k = p;
      if (p <= 0) continue;
      m.u += (m.to - m.u) * go;
      const u = m.u * (1 - (1 - p) * (1 - p)) + away * away * 0.06 * (0.6 + m.r * 0.5);
      // Side to side in its own time, with corners in it. Up and down with everybody else, one after another.
      m.off = m.r * (0.7 * Math.sin(m.f * T + m.a) + 0.34 * Math.sin(m.f * 2.63 * T + m.b));
      m.x = middle(q, u, t) + width(q, u, t) * m.off * (1 + away * 0.25) + U * 0.007 * tri(12 * T + m.b * 3) + m.dx;
      m.y = high(u) + U * 0.018 * Math.sin(5.4 * T - 8 * u + m.a * 0.32) + U * 0.008 * Math.sin(m.f * 1.9 * T + m.b) + m.dy;
      m.h = u;
      if (wind) {
        const x = m.x - V.hero.x,
          y = m.y - V.hero.y + V.hero.size * 0.6,
          d = Math.hypot(x, y) || 1;
        if (Math.abs(d - wind) < U * 0.05) shove(m, x / d, y / d, U * 0.5);
      }
      m.vx += (-m.dx * 46 - m.vx * 7) * dt;
      m.vy += (-m.dy * 46 - m.vy * 7) * dt;
      m.dx += m.vx * dt;
      m.dy += m.vy * dt;
    }
    // How much of the smoke is left at each height. Where there was nobody to begin with, it is as thick as it is just below.
    for (const q of M.cols)
      for (let k = 0; k < BINS; k++) {
        const left = q.had[k] > 2 || !k ? Math.min(1, q.now[k] / Math.max(1, q.had[k])) : q.thick[k - 1];
        q.thick[k] += (left - q.thick[k]) * (1 - Math.exp(-dt * 6));
      }
    for (const f of M.flown) f.t += dt;
    M.flown = M.flown.filter(f => f.t < f.d);
    const w = V.whip;
    if (w && w.home < 0) stir(w.x, w.y, U * 0.13, U * 2.2 * dt);
    A.state.hush = Math.max(A.state.hush || 0, 0.5 * soft(-1.1, 0.2, t) * (1 - soft(2.5, 5, t))); // the chorus stops to look as well
    hum(M, t);
    if (t > M.end) {
      hush(M);
      M = null;
      V.few = 1;
    }
  }
  const shove = (m, x, y, k) => {
    m.vx += x * k;
    m.vy += y * k;
  };
  // Something has gone through them. They get out of its way, and then they come back to see what it was.
  function stir(x, y, r, k) {
    for (const m of M.all) {
      const dx = m.x - x,
        dy = m.y - y,
        d = Math.hypot(dx, dy) || 1;
      if (!m.got && d < r) shove(m, dx / d + (dy / d) * 0.7, dy / d - (dx / d) * 0.7, k * (1 - d / r));
    }
  }

  /* ---------- the light on them ---------- */
  // The bottom of a column is in the dusk. Higher up the sun has not quite gone, and up there they are made of gold.
  // The side towards the Moon is brighter than the other, like everything else in the pond.
  const FACES = 5,
    LITS = 4;
  let sheet = null,
    sheetKey = '';
  function tones() {
    const L = V.bg.light(),
      n = L.night,
      sun = mix('#ffcf5c', mix(L.glow, '#ffffff', 0.2), 0.25 + 0.7 * n),
      dusk = mix(mix(L.near, '#8a4660', 0.62), mix(L.near, '#8fc4bd', 0.35), n),
      pale = mix(mix(L.sky[1], L.glow, 0.45), '#ffffff', 0.35);
    return {
      sun,
      dusk,
      wing: [alpha(pale, 0.66), alpha(mix(L.glow, '#ffffff', 0.3), 0.86), alpha(mix(sun, '#fffdf0', 0.62), 0.98), '#fffef6'],
      body: [dusk, mix(dusk, '#7a4a26', 0.6), mix('#8a5620', dusk, 0.5 * n), mix('#c07c2a', dusk, 0.4 * n)]
    };
  }
  // Twenty units across. k: 0 wings up, 1 wings out. lit: 0 in the dusk, 3 just as it turns and catches the sun.
  function midge(c, k, lit, T) {
    if (lit > 1) {
      const g = c.createRadialGradient(0, -1, 0.5, 0, -1, lit > 2 ? 13 : 9);
      g.addColorStop(0, alpha(T.sun, lit > 2 ? 0.75 : 0.34));
      g.addColorStop(1, alpha(T.sun, 0));
      c.fillStyle = g;
      c.fillRect(-14, -14, 28, 28);
    }
    c.lineCap = 'round';
    c.strokeStyle = T.body[lit];
    c.beginPath();
    c.moveTo(0, -2.6);
    c.quadraticCurveTo(0.6, 1.5, -0.4, 5);
    c.lineWidth = 1.7;
    c.stroke();
    oval(c, 0, -2.6, 1.6, 1.7);
    c.fillStyle = T.body[lit];
    c.fill();
    c.fillStyle = T.wing[lit];
    for (const d of [-1, 1]) {
      oval(c, d * (k ? 5 : 3.2), k ? -2.4 : -5.4, 5, 2.2, d * (k ? -0.3 : -1));
      c.fill();
    }
  }
  // All of them on one sheet, painted once for the light of the evening: turned five ways, wings up and wings out, in four lights.
  // Under them a tall piece of dust, once in the dusk and once in the sun: the ones too far away to be anything else. And the haze.
  // It is painted a little in each frame, while there are still only rings on the water.
  function sheetFor() {
    const key = [V.U, V.dpr, M.born].join();
    if (key !== sheetKey) {
      sheetKey = key;
      const T = tones(),
        Z = clamp(V.U * 0.028, 12, 22),
        cv = (sheet && sheet.cv) || document.createElement('canvas'),
        cell = Math.ceil(Z * 1.5 * V.dpr),
        tw = Math.ceil(V.U * 0.36 * V.dpr),
        th = Math.ceil(V.U * 0.4 * V.dpr),
        more = Math.ceil(V.U * 0.09 * V.dpr), // the dust starts again at the bottom, so that a strip is never cut in two
        hz = Math.ceil(V.U * 0.12 * V.dpr),
        y0 = cell * LITS,
        dots = 1500 * clamp(Math.pow(V.U / 420, 1.4), 1, 2.4);
      cv.width = Math.max(cell * FACES * 2, tw * 2);
      cv.height = y0 + th + more + 12 + hz;
      const c = cv.getContext('2d'),
        jobs = [];
      sheet = { cv, cell, Z, tw, th, y0, hz, y1: cv.height - hz, jobs };
      for (let l = 0; l < LITS; l++) jobs.push(() => faces(c, l, T, sheet));
      for (let l = 0; l < 2; l++) {
        const r = seeded(77 + l * 5);
        for (let k = 0; k < dots; k += 150) jobs.push(() => dust(c, l, T, sheet, r, more));
        jobs.push(() => haze(c, l, l ? T.sun : T.dusk, sheet));
      }
    }
    for (let n = M.t < -0.1 ? 1 : 99; n > 0 && sheet.jobs.length; n--) sheet.jobs.shift()();
    return sheet;
  }
  function faces(c, l, T, { cell, Z }) {
    for (let i = 0; i < FACES * 2; i++) {
      c.save();
      c.translate((i + 0.5) * cell, (l + 0.5) * cell);
      c.rotate(((i >> 1) - 2) * 0.42);
      c.scale((Z * V.dpr) / 20, (Z * V.dpr) / 20);
      midge(c, i & 1, l, T);
      c.restore();
    }
  }
  function dust(c, l, T, { tw, th, y0 }, r, more) {
    const fine = V.dpr * clamp(V.U / 520, 0.74, 1.4),
      gold = [mix(T.sun, '#ffffff', 0.25), '#fffbe0'];
    for (let k = 0; k < 150; k++) {
      const y = r() * th,
        puff = 0.31 + 0.11 * Math.sin((y / th) * TAU * 3) + 0.05 * Math.sin((y / th) * TAU * 7 + 2),
        e = r() + r() + r() - 1.5, // most of them in the middle
        x = tw * (l + clamp(0.5 + e * puff, 0.01, 0.99)),
        s = (0.42 + 1.1 * Math.pow(r(), 3)) * fine,
        lit = e * 0.9 + r() - 0.5 > (l ? -0.42 : 0.5); // the side towards the Moon
      c.fillStyle = lit ? alpha(gold[r() < 0.25 ? 1 : 0], 0.55 + r() * 0.45) : alpha(T.dusk, 0.4 + r() * 0.4);
      for (const yy of y < more ? [y, y + th] : [y])
        if (s < 1) c.fillRect(x - s * 0.9, y0 + yy - s * 0.9, s * 1.8, s * 1.8);
        else {
          oval(c, x, y0 + yy, s, s);
          c.fill();
        }
    }
  }
  function haze(c, l, col, { hz, y1 }) {
    const x = hz * (l + 0.5),
      y = y1 + hz / 2,
      g = c.createRadialGradient(x, y, 0, x, y, hz / 2);
    g.addColorStop(0, alpha(col, l ? 0.56 : 0.5));
    g.addColorStop(0.45, alpha(col, l ? 0.25 : 0.2));
    g.addColorStop(1, alpha(col, 0));
    c.fillStyle = g;
    c.fillRect(hz * l, y1, hz, hz);
  }
  const BARE = 0.09, // there is next to nothing at the edges of the dust, so they are left out
    slice = v => 1 - Math.pow(1 - v, 1.4); // thinner towards the top, where they fade
  // A column is drawn in strips, each leaning the way the column leans just there, and the dust slides up through all of them.
  function drawSmoke(c, s, out) {
    const t = Math.max(0, M.t),
      U = V.U,
      up = Math.max(0, t - M.go),
      reach = clamp(t / 3.1, 0, 1), // how high it has got
      tall = M.base - M.top,
      n = Math.max(9, Math.round(tall / Math.max(13, U * 0.034))),
      lit = u => clamp((u - M.line) / 0.4 + 0.5 + up * 0.5 + wave(u, 5) * 0.4, 0, 1),
      ends = u => clamp((reach - u) * 7, 0, 1) * clamp((1 - u) * 3.2, 0, 1) * clamp(u * 12, 0, 1),
      seen = (q, u) => out * ends(u) * lerp(0.1, 1, dense(q, u)) * lerp(0.35, 1, clamp((q.roof - u) * 3 + 0.8, 0, 1)),
      B = c.getTransform(),
      edge = [];
    for (let i = 0; i <= n; i++) edge.push(Math.round((M.base - slice(i / n) * tall) * V.dpr) / V.dpr);
    for (const q of M.cols) {
      // the water has seen it too
      const w0 = U * 0.075,
        h0 = (V.H - M.base) * 0.62;
      c.globalAlpha = 0.5 * out * reach * lerp(0.1, 1, dense(q, 0.5));
      c.drawImage(s.cv, s.hz, s.y1, s.hz, s.hz, q.x * V.W - w0 + Math.sin(t * 1.3) * U * 0.006, M.base - h0 * 0.42, w0 * 2, h0 * 1.4);
      for (let i = 0; i < 5; i++) {
        const u = (i / 5 + q.s + t * 0.07) % 1,
          w = width(q, u, t) * 1.6 + U * 0.022,
          h = tall * 0.18,
          sun = clamp(lit(u) * 3 - 1, 0, 1);
        for (let l = 0; l < 2; l++) {
          c.globalAlpha = seen(q, u) * (l ? sun : 1 - sun);
          if (c.globalAlpha > 0.03) c.drawImage(s.cv, l * s.hz, s.y1, s.hz, s.hz, middle(q, u, t) - w, high(u) - h, w * 2, h * 2);
        }
      }
      let x2 = middle(q, 0, t);
      for (let i = 0; i < n; i++) {
        const u = slice((i + 0.5) / n),
          a = seen(q, u),
          x1 = x2,
          y1 = edge[i],
          y2 = edge[i + 1];
        x2 = middle(q, slice((i + 1) / n), t);
        if (a < 0.02) continue;
        const lean = (x2 - x1) / (y2 - y1),
          w = width(q, u, t) * (2.5 + up * 0.35) * (1 - 2 * BARE);
        c.setTransform(B.a, 0, B.a * lean, B.d, B.e + B.a * (x1 - lean * y1), B.f);
        for (let k = V.slow ? 1 : 2; k--; ) {
          // two of them, one sliding faster than the other, so it is never the same smoke twice
          const sy = s.y0 + ((((y2 + t * U * (k ? 0.13 : 0.075) + q.s * 90 * (k + 1)) * V.dpr) % s.th) + s.th) % s.th,
            wide = w * (k ? 0.72 : 1),
            sun = clamp((lit(u) - (k ? 0.4 : 0.15)) / 0.45, 0, 1);
          for (let l = 0; l < 2; l++) {
            c.globalAlpha = a * (k ? 0.8 : 1) * (l ? sun : 1 - sun);
            if (c.globalAlpha < 0.04) continue;
            c.drawImage(s.cv, (l + BARE) * s.tw, sy, s.tw * (1 - 2 * BARE), (y1 - y2) * V.dpr, -wide, y2, wide * 2, y1 - y2);
          }
        }
      }
      c.setTransform(B);
    }
  }
  // As one of them turns to the sun so does the next, and the light runs up the column.
  const wave = (u, sharp = 10) => (V.calm || M.t < 1.5 ? 0 : Math.pow(Math.max(0, Math.sin(2.1 * M.t - 7.5 * u)), sharp));
  function drawMidges(c, front) {
    if (!M) return;
    const s = sheetFor(),
      t = M.t,
      out = 1 - soft(M.end - 2, M.end, t),
      up = Math.max(0, t - M.go),
      beat = Math.floor(t * (V.calm ? 5 : 22));
    if (!front) drawSmoke(c, s, out);
    const big = s.Z * 1.5 * (V.bigFlies > 1 ? 1.3 : 1);
    M.all.forEach((m, i) => {
      if (m.k <= 0 || m.got || (m.near === 2) !== front) return;
      const turn = Math.sin(t * (1.4 + m.r) + m.b * 5),
        side = clamp((V.moon.x - m.q.x) * 7, -1, 1) * clamp(m.off, -1, 1),
        lit = clamp((m.h - M.line) / 0.3 + 0.5 + up * 0.6, 0, 1) * 1.5 + 0.55 * side + (V.calm ? 0 : 0.45 * turn) + 1.5 * wave(m.h + m.b * 0.02);
      c.globalAlpha = Math.min(1, m.k * 7) * out;
      stamp(c, m, beat + i, clamp(Math.round(lit), 0, 3), m.x, m.y, big * SIZES[m.near]);
    });
    c.globalAlpha = 1;
    // the ones that have just been caught, on their way to the end of the tongue
    if (front)
      for (const f of M.flown) {
        const k = Math.pow(clamp(f.t / f.d, 0, 1), 1.6);
        f.list.forEach((m, i) =>
          stamp(c, m, beat + i, 3 - (i & 1), lerp(m.x, f.at.x, k), lerp(m.y, f.at.y, k), big * SIZES[m.near] * lerp(1, f.small, k))
        );
      }
  }
  const SIZES = [0.5, 0.74, 1.05], // far away, not far, and quite near
    stamp = (c, m, beat, lit, x, y, z) =>
      c.drawImage(sheet.cv, (m.face * 2 + (beat & 1)) * sheet.cell, lit * sheet.cell, sheet.cell, sheet.cell, x - z / 2, y - z / 2, z, z);

  /* ---------- licking them ---------- */
  // They are too small to be caught one at a time. A lick takes whatever is in the ring, up to a mouthful: sixteen, or ten on a phone.
  function ring(x, y, r, most) {
    const a = [];
    for (const m of M.all) {
      const d = m.got || m.held || m.k < 0.2 ? r : Math.hypot(m.x - x, m.y - y);
      if (d < r) a.push([d, m]);
    }
    return a
      .sort((p, q) => p[0] - q[0])
      .slice(0, most)
      .map(p => p[1]);
  }
  // They are yours now. at: where the tongue is going, d: how long that will take it.
  function pull(list, at, d, small = 0.9) {
    for (const m of list) {
      if (!m.held) M.left--;
      m.got = true;
    }
    M.flown.push({ t: 0, d, at, list, small });
  }
  const lump = (k, x, y) => ({ id: 'midges', x, y, size: V.U * (0.046 + 0.052 * k), rot: rnd(-0.6, 0.6), t: rnd(0, 9) }),
    middleOf = list => ({ x: list.reduce((a, m) => a + m.x, 0) / list.length, y: list.reduce((a, m) => a + m.y, 0) / list.length, dead: true });
  // Over your own head, where nothing is in front of it.
  function above(h) {
    const q = V.hero;
    let tall = 0;
    for (const id of q.hats) tall += TE.toads.HAT_TALL[id] || 24;
    return [q.x, Math.max(q.y - q.size * (1.05 + tall / 100) - h, V.hudH + V.U * 0.1)];
  }
  const crown = n => V.pop(...above(0), '+' + TE.fmt(n), { size: V.U * 0.075, col: '#ffe27a', life: 1.7 });
  // n of them have gone down, on one lick. Says what that was worth, and what comes on top of it if they were nearly the last.
  function eaten(n, of) {
    const each = X.MIDGES / of.many,
      all = !of.done && of.left <= of.many * 0.07, // the last few would rather not be left behind
      got = TE.game.mouthful(each * n),
      more = all ? TE.game.bonus(each * of.left + X.MIDGES_ALL) : 0;
    if (all) finish(of);
    return [got, more];
  }
  const rides = []; // midges on the same lick as a fly, one lot for each lick that is on its way
  function tapped(x, y, r) {
    if (!M || M.done) return false;
    const got = ring(x, y, r, M.bite),
      n = got.length,
      fly = n && V.near(x, y, r)[0],
      of = M;
    if (!n || (fly && !V.plain(fly))) return false;
    if (!TE.game.canLick()) {
      if (!fly) TE.game.emit('noTongue');
      return !fly;
    }
    V.grab = null; // whoever is sitting behind them stays where he is
    if (fly) {
      // the fly comes first, and they come along with it
      pull(got, fly, 0.09);
      rides.push({ n, of, t: V.t });
      return false;
    }
    const at = middleOf(got),
      k = n / M.bite;
    at.x = lerp(x, at.x, 0.6);
    at.y = lerp(y, at.y, 0.6);
    V.shoot(V.hero, at, {
      w: 1 + k * 0.3,
      hold: 0.05,
      onHit(g) {
        const [worth, more] = eaten(n, of),
          z = V.U * (0.038 + 0.029 * k),
          pan = (at.x / V.W) * 1.2 - 0.6;
        g.load.push(lump(k, at.x, at.y));
        V.smack(at.x, at.y, V.U * (0.016 + 0.016 * k));
        V.pop(at.x, Math.max(at.y - V.U * 0.03, V.hudH + z), '+' + TE.fmt(worth), { size: z, life: 0.95 });
        if (more) V.after(0.42, () => crown(more));
        A.sfx('lick', { streak: S.streak.n, pan });
        A.sfx('midges', { n, pan });
        if (M === of) stir(at.x, at.y, V.U * 0.15, V.U * 0.42);
      }
    });
    pull(got, at, V.tongues[V.tongues.length - 1].out);
    return true;
  }
  // The fly has been licked, and is about to be told as one number. This is what came along with it.
  function came() {
    const a = rides.shift(),
      g = V.tongues.find(o => o.q === V.hero && o.hit && !o.over && !o.solo);
    let n = 0;
    if (a) {
      const [worth, more] = eaten(a.n, a.of);
      n = worth;
      if (g) g.load.push(lump(a.n / a.of.bite, g.tx, g.ty));
      if (more) V.after(0.42, () => crown(more));
      A.sfx('midges', { n: a.n });
    }
    const p = nine();
    if (p) V.after(0.3, () => crown(p));
    return n;
  }
  // On the long tongue three of them take up the room of one fly.
  function held(x, y, r, w) {
    if (!M || M.done || w.home >= 0 || V.t - (w.mite || 0) < 0.03) return false;
    const got = ring(x, y, r, 3);
    if (!got.length) return false;
    w.mite = V.t;
    w.mites = w.mites || [];
    for (const m of got) {
      let b = w.on[w.on.length - 1];
      if (b && b.mites < 3 && b.of === M) b.mites++;
      else {
        b = { id: 'midges', x: m.x, y: m.y, size: 0, t: 0, seed: 0, paid: true, mites: 1, of: M }; // drawn below, and not as a fly
        w.on.push(b);
      }
      w.mites.unshift({ x: m.x, y: m.y, t: 0, at: 0, face: m.face, side: rnd(-1, 1) });
      m.got = true;
      M.left--;
    }
    if (w.first < 0) w.first = 0;
    TE.game.holdStreak();
    A.sfx('midge', { i: w.on.length, n: got.length, pan: (x / V.W) * 1.2 - 0.6 });
    if (w.on.length < TE.game.derived.room) return false;
    V.reel(w);
    return true;
  }
  // They are strung out all along it, the last one nearest the tip, and they shuffle down to make room for the next.
  function string(c) {
    const w = V.whip,
      s = sheet;
    if (!w || !w.mites || !s) return;
    const L = Math.hypot(w.x - w.m.x, w.y - w.m.y) || 1,
      n = w.mites.length,
      step = Math.min(V.U * 0.026, (Math.max(L, V.U * 0.3) * 0.86) / n),
      beat = Math.floor(V.t * 16);
    for (let i = n - 1; i >= 0; i--) {
      const m = w.mites[i],
        k = clamp(m.t / 0.07, 0, 1),
        t = clamp(1 - (m.at * step + V.U * 0.008) / L, 0.05, 1),
        u = 1 - t,
        z = s.Z * 1.5 * (0.92 + 0.26 * Math.abs(m.side)) * clamp(t * 4, 0.5, 1),
        x = u * u * w.m.x + 2 * u * t * w.cx + t * t * w.x + m.side * V.U * 0.013,
        y = u * u * w.m.y + 2 * u * t * w.cy + t * t * w.y + Math.sin(m.side * 9) * V.U * 0.009;
      stamp(c, m, beat + i, i % 3 ? 2 : 3, lerp(m.x, x, k), lerp(m.y, y, k), z);
    }
  }
  // If there are midges on the long tongue, or the last of the nine, then everything on it is counted here when it gets home, flies
  // and all, so that it is still one number.
  let mine = null;
  function stepLick(dt) {
    while (rides.length && V.t - rides[0].t > 0.5) rides.shift();
    const w = V.whip;
    if (w && w.mites)
      w.mites.forEach((m, i) => {
        m.t += dt;
        m.at += (i - m.at) * (1 - Math.exp(-dt * 16));
      });
    if (mine && w !== mine) told(mine);
    if (w && w.home >= 0 && w !== mine && (w.mites || (P && !P.won && w.on.some(b => b.past) && P.list.every(f => f.dead)))) {
      mine = w;
      w.mine = w.on.filter(b => !b.paid);
      for (const b of w.mine) b.paid = true;
    }
  }
  function told(w) {
    mine = null;
    const r = TE.game.catchString(w.mine.map(b => b.still)) || { n: 0, count: 0 },
      on = w.on.filter(b => b.mites),
      n = on.reduce((a, b) => a + b.mites, 0),
      [worth, more] = n ? eaten(n, on[0].of) : [0, 0],
      // the first of the nine may have been there since before the tongue was long
      p = nine(w.on.filter(b => b.past || /^ace/.test(b.id)).length),
      gold = more || p,
      sum = r.n + worth + more + p,
      many = r.count + n,
      z = V.U * (gold ? 0.075 : Math.min(0.074, 0.042 + 0.0024 * many));
    if (!sum) return;
    V.pop(...above(0), '+' + TE.fmt(sum), { size: z, col: gold ? '#ffe27a' : r.crit ? '#ffd35a' : '#fff6d6', life: gold ? 1.7 : 1 });
    if (p && P.once) V.pop(...above(z * 1.05), `all ${V.WORD[P.list.length]} at once`, { size: V.U * 0.052, col: '#ffe27a', life: 1.9 });
    else if (many > 4 && (r.best || V.t - (V.boastAt || -9) > 8)) {
      V.boastAt = V.t;
      V.pop(...above(z * 1.05), `${V.WORD[many] || many} at once`, { size: V.U * 0.05, col: '#ffe27a', life: 1.4 });
    }
    if (many > 6) TE.moments.stream(V.hero.x, V.hero.y - V.hero.size * 0.5, Math.min(10, Math.round(many * 0.6)));
  }
  // For Space, and for sweeping without holding: where the nearest of them is.
  function nearest(x, y, far) {
    let best = V.keyHeld || joined(V.whip) ? ofNine(x, y, 1e9) : null; // anybody would
    if (M && !M.done && TE.game.canLick())
      for (const m of M.all) {
        if (m.got || m.held || m.k < 0.6) continue;
        const d = Math.hypot(m.x - x, m.y - y);
        if (d < far) {
          far = d;
          best = m;
        }
      }
    return best;
  }
  // The Big Croak takes whatever is left, eight to a tongue. Nobody says so. An instinct would not know what time it was.
  function croaked(c) {
    if (!M || M.done || (c && c.auto)) return;
    const of = M,
      rest = M.all.filter(m => !m.got && !m.held).sort((a, b) => a.q.x - b.q.x || b.y - a.y),
      who = [V.hero, ...V.toads].filter(q => !V.NO_TONGUE[q.id] && !q.dropY && !q.up && !q.away),
      n = rest.length;
    if (!n || !who.length) return;
    for (const m of rest) m.held = true;
    M.left -= n;
    for (let i = 0; i * 8 < n; i++)
      V.after(0.1 + i * 0.028, () => {
        if (M !== of) return;
        const some = rest.slice(i * 8, i * 8 + 8),
          at = middleOf(some);
        V.shoot(who[Math.floor(Math.random() * who.length)], at, {
          onHit(g) {
            g.load.push(lump(some.length / 16, at.x, at.y));
            V.smack(at.x, at.y, V.U * 0.016);
          }
        });
        pull(some, at, V.tongues[V.tongues.length - 1].out);
      });
    // One number for the lot of them. It is not a lick, so it does not count towards a streak.
    const got = TE.game.bonus((X.MIDGES * n) / of.many + X.MIDGES_ALL);
    V.after(0.4 + n * 0.0035, () => crown(got));
    finish(of, 0.8);
  }
  // That was all of them. A wave goes along the pond, from the left to the right.
  function finish(of, wait = 0.55) {
    of.done = of.t;
    of.end = Math.min(of.end, of.t + 2.2);
    of.go = of.end;
    V.few = 1;
    const last = of.all.filter(m => !m.got && !m.held);
    if (last.length && M === of) pull(last, V.mouthOf(V.hero), 0.42, 0.6);
    const list = [...V.toads, V.hero].filter(q => !q.dropY && !q.up && !q.away).sort((a, b) => a.x - b.x),
      gap = clamp(1.4 / list.length, 0.024, 0.1),
      note = i => Math.floor((i * 12) / list.length);
    list.forEach((q, i) =>
      V.after(wait + i * gap, () => {
        q.puffTo = 0.85;
        q.puffT = 0.16;
        if (!V.calm) {
          V.hop(q, 0.95);
          if (!q.hopv) q.sqv -= 6; // not everybody can jump
        }
        if (note(i) !== note(i - 1)) A.sfx('midgesGone', { n: note(i), pan: (q.x / V.W) * 1.4 - 0.7 });
      })
    );
    V.after(wait + 0.9, () => say('That was all of them.', 4, 'midges3'));
  }

  /* ---------- the fly-past ---------- */
  // Nine of them, in step. They come out from among the trees a long way off, so you hear them first, and they never dodge.
  // [forwards, down], in lengths of a fly. Each shape can be drawn in one stroke, if you are quick. smoke: the three that trail it.
  const nineOf = fn => [...Array(9)].map((_, i) => fn(i)),
    vee = [0, 1, 2, 3, 4].flatMap(i => (i ? [[2 - i, -i * 0.56], [2 - i, i * 0.56]] : [[2, 0]])),
    SHAPES = {
      arrow: { at: vee, smoke: [0, 7, 8] },
      astern: { at: t => nineOf(i => [4 - i, 0.85 * Math.sin(t * 2.6 - i * 0.8)]), smoke: [0, 4, 8] },
      diamond: {
        at: [[2.3, 0], [1.15, -0.85], [1.15, 0.85], [0, -1.7], [0, 0], [0, 1.7], [-1.15, -0.85], [-1.15, 0.85], [-2.3, 0]],
        smoke: [3, 5, 8]
      },
      wheel: {
        at: t =>
          nineOf(i => {
            const a = (i * TAU) / 9 + t * 3.77;
            return [1.75 * Math.cos(a), 1.75 * Math.sin(a)];
          }),
        smoke: [0, 3, 6]
      },
      slant: { at: nineOf(i => [(4 - i) * 0.78, (i - 4) * 0.52]), smoke: [0, 4, 8] },
      heart: { still: 1, at: heart, smoke: [0, 1, 2] },
      // nobody has said what for
      ask: {
        still: 1,
        at: [[-1.2, -1.2], [-0.75, -1.95], [0.05, -2.2], [0.85, -1.9], [1.2, -1.15], [0.85, -0.42], [0.18, 0.08], [0, 0.85], [0, 2.05]],
        smoke: [0, 4, 8]
      },
      gap: { at: vee.filter((_, i) => i !== 4), smoke: [0, 6, 7] }
    },
    TURN = ['arrow', 'astern', 'diamond', 'wheel', 'slant', 'heart', 'ask'],
    SMOKE = ['255,246,214', '191,228,234', '207,227,180'],
    CROSS = 6.2; // seconds
  // It comes apart down the middle, and then it thinks better of it.
  function heart(t) {
    const apart = 1.3 * Math.pow(Math.sin(Math.PI * clamp((t - 3) / 1.7, 0, 1)), 2);
    const half = [[0.42, 1.95], [1.4, 0.95], [2.05, -0.25], [1.2, -1.5]];
    return [[0, -0.75], ...half.flatMap(([x, y]) => [[-x - apart, y], [x + apart, y]])];
  }
  let busy = 0, // how long somebody has been catching since the last time
    rest = 100;
  function flypast(name) {
    const n = S.life.pasts || 0,
      lost = S.marks.space80 && (n % 5 === 4 || !S.flags.b_gap);
    name = name || (lost ? 'gap' : TURN[n % TURN.length]);
    S.life.pasts = n + 1;
    const d = Math.random() < 0.5 ? 1 : -1;
    P = { t: -0.9, name, d, list: [], smoke: [], key: '', road: [], eye: { x: 0, y: 0, t: 0 }, taken: 0, won: 0, once: false };
    const at = spots(0);
    for (let i = 0; i < at.length; i++) {
      // daze: worth two each, though nobody has knocked them over, which would be more than 0. past, spoken: nobody else's
      const f = V.newFly('fly', { past: i + 1, spoken: 1, daze: -1, held: true, look: d > 0 ? 'ace' : 'ace2', x: -99, y: -99, grow: 1, wait: 1e9 });
      P.list.push(f);
    }
    V.few = 0.5;
    P.smoke = SHAPES[name].smoke.map((i, k) => ({ f: P.list[i], col: SMOKE[k], at: [] }));
    const p = P;
    V.after(1.6, () => {
      if (P !== p) return;
      if (name === 'gap') say('There is a gap in it. It is about the size of a fly.', 3, 'gap');
      else say('There is a fly-past. Nobody has said what for.', 3, 'past');
    });
  }
  const spots = t => (typeof SHAPES[P.name].at === 'function' ? SHAPES[P.name].at(t) : SHAPES[P.name].at);
  // The way they go: up out of the trees on one side, over in a shallow arc, and down behind the reeds on the other.
  // It keeps out from under the counter and the buttons, wherever those happen to be.
  function road() {
    const { W, H, U } = V,
      key = [W, H, Math.round(V.hudW)].join();
    if (P.key === key) return P.road;
    P.key = key;
    const N = 48,
      R = U * 0.125,
      out = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N,
        k = lerp(0.2, 1, soft(0, 0.3, s)),
        x = W * (0.5 + P.d * (-0.42 + 1.2 * Math.pow(s, 1.3))),
        roof = Math.max(0.03 * H, x - R * k < V.hudW + 12 ? V.hudH + 14 : 0, x + R * k > W - 124 ? 80 : 0) + R * k,
        want = lerp(V.hz * H - U * 0.12, H * (0.31 - 0.13 * Math.sin(Math.PI * clamp((s - 0.12) / 0.8, 0, 1))), soft(0, 0.3, s));
      out.push({ x, k, roof, want, y: 0 });
    }
    // Room is made for the corners first, and then they are flown smoothly.
    out.forEach((q, i) => (q.y = Math.max(q.want, ...out.slice(Math.max(0, i - 4), i + 5).map(o => o.roof))));
    for (let n = 0; n < 16; n++) {
      const y = out.map(q => q.y);
      for (let i = 1; i < N; i++) out[i].y = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4;
    }
    return (P.road = out);
  }
  function along(s) {
    const r = road(),
      n = r.length - 1,
      at = v => {
        const p = clamp(v, 0, 1) * n,
          i = Math.min(n - 1, Math.floor(p)),
          k = p - i;
        return [lerp(r[i].x, r[i + 1].x, k), lerp(r[i].y, r[i + 1].y, k), lerp(r[i].k, r[i + 1].k, k)];
      },
      a = at(s - 0.03),
      b = at(s + 0.03);
    return [...at(s), Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) || 1)];
  }
  function stepPast(dt) {
    if (!P) {
      const here = S.quiet < 5 && TE.game.derived.sweep && TE.game.canLick() && S.life.caught > 150;
      if (here) busy += dt;
      if (here && busy > rest && due < 0 && !nearly() && quiet()) {
        busy = 0;
        rest = rnd(170, 260);
        flypast();
      }
      return;
    }
    const t = (P.t += dt),
      U = V.U;
    drone(P, t);
    if (V.noFlies || V.leaving || V.only || V.egg) return over();
    if (t < 0) return;
    const [x, y, k, slope] = along(t / CROSS),
      shape = SHAPES[P.name],
      turn = shape.still ? 0 : slope * 0.7,
      ca = Math.cos(turn),
      sa = Math.sin(turn),
      gap = U * 0.058 * k;
    if (!P.up) {
      P.up = true;
      V.flies.push(...P.list);
      for (const q of V.toads) q.aimAt = P.eye; // everybody's eyes go across the sky with them
    }
    Object.assign(P.eye, { x, y, t: V.t + 0.5 });
    spots(t).forEach(([a, b], i) => {
      const f = P.list[i];
      if (f.dead) return;
      f.x = x + (shape.still ? a : P.d * (a * ca - b * sa)) * gap; // a question mark only works one way round
      f.y = y + (a * sa + b * ca) * gap + Math.sin(V.t * 3.1 + i * 1.9) * U * 0.0022;
      f.size = U * 0.07 * k * V.bigFlies;
      f.rot = P.d * (0.14 + slope * 0.6);
      f.t = V.t; // all in step
      f.held = k < 0.72; // still too far away
      f.vx = f.vy = 0;
    });
    if (!V.calm)
      for (const s of P.smoke) {
        for (const q of s.at) q.t += dt;
        if (!s.f.dead) s.at.unshift({ x: s.f.x - P.d * s.f.size * 0.1, y: s.f.y + s.f.size * 0.12, k, t: 0 });
        while (s.at.length && s.at[s.at.length - 1].t > 1.25) s.at.pop();
      }
    // Everybody else gets out of the way, as you do.
    for (const f of V.flies) {
      const dx = (f.x - x - P.d * U * 0.1) / (U * 0.42),
        dy = (f.y - y) / (U * 0.26),
        d = dx * dx + dy * dy;
      if (d < 1 && V.plain(f) && !f.still) {
        const edge = f.y < V.H * (0.07 + 0.1 * (f.seed % 1)) || f.y > V.hz * V.H; // but nobody wants to stand right at the back
        f.y += (dy < 0 ? -1 : 1) * U * 0.62 * (1 - d) * dt * (edge ? 0.1 : 1);
        f.x -= P.d * U * 0.3 * (1 - d) * dt;
      }
    }
    P.taken = P.list.filter(f => f.dead).length;
    // If some of them are still on the tongue it is not over until they are home.
    if ((t > CROSS || (P.won && t > P.won + 1.5)) && !(V.whip && V.whip.on.some(b => b.past))) over();
  }
  function over() {
    for (const f of P.list) {
      if (V.noFlies || V.leaving) Object.assign(f, { past: 0, spoken: 0, daze: 0, held: false, wait: 0 });
      else f.dead = true;
    }
    drone(P, 99);
    P = null;
    V.few = 1;
  }
  // The smoke hangs about after they have gone, and gets wider, and thinks about something else.
  function drawPast(c, W, H, U) {
    if (!P) return;
    for (const s of P.smoke) {
      const n = s.at.length;
      if (n < 3) continue;
      const a = s.at[0],
        z = s.at[n - 1],
        old = s.at[0].t,
        g = c.createLinearGradient(a.x, a.y, z.x + 0.01, z.y),
        w = q => U * (0.0045 + 0.0125 * q.t) * q.k;
      g.addColorStop(0, `rgba(${s.col},${0.95 * (1 - clamp(old, 0, 1))})`);
      g.addColorStop(0.55, `rgba(${s.col},${0.62 * (1 - clamp(old, 0, 1))})`);
      g.addColorStop(1, `rgba(${s.col},0)`);
      c.beginPath();
      const step = Math.max(1, Math.floor(n / 16)),
        pts = s.at.filter((_, i) => i % step === 0 || i === n - 1),
        side = (i, d) => {
          const p = pts[Math.max(0, i - 1)],
            q = pts[Math.min(pts.length - 1, i + 1)],
            l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
            o = pts[i],
            k = d * w(o);
          return [o.x - ((q.y - p.y) / l) * k, o.y + ((q.x - p.x) / l) * k];
        };
      pts.forEach((_, i) => c.lineTo(...side(i, 1)));
      for (let i = pts.length - 1; i >= 0; i--) c.lineTo(...side(i, -1));
      c.closePath();
      c.fillStyle = g;
      c.fill();
    }
  }
  // Was that the last of them? Then there is something for it, and more if they were all on the one lick. on: how many of them that was.
  function nine(on = 1) {
    if (!P || P.won || P.list.some(f => !f.dead)) return 0;
    P.won = P.t;
    P.once = on === P.list.length;
    A.sfx('nine');
    for (const q of [...V.toads, V.hero]) {
      q.puffTo = 1;
      q.puffT = 0.55;
      if (!V.calm) q.sqv -= 4;
    }
    return TE.game.bonus(X.PAST[P.once ? 1 : 0]);
  }
  // The nearest of them that can be had.
  function ofNine(x, y, far) {
    let best = null;
    for (const f of P ? P.list : []) {
      const d = Math.hypot(f.x - x, f.y - y) - f.size * 0.45;
      if (!f.dead && !f.held && d < far) [far, best] = [d, f];
    }
    return best;
  }
  // If it is the nine you are pointing at, it is the nine you get: nobody else sticks to the long tongue on the way there, or
  // once it has one of them on it. And it does not come home while you go on finding them.
  const joined = w => P && w && w.on.some(b => b.past);
  function formed(x, y, r, w) {
    const f = w.home < 0 && ofNine(x, y, r);
    if (!f) {
      const them = joined(w) || ofNine(V.ptr.x, V.ptr.y, V.keyHeld ? 1e9 : V.U * 0.16);
      // an odd one, or the one with the bent wing, is another matter
      return them && !V.flies.some(o => (o.special || o.bent) && !o.dead && Math.hypot(o.x - x, o.y - y) < o.size + r);
    }
    f.dead = true;
    w.on.push({ id: f.look, x: f.x, y: f.y, size: f.size * f.grow, t: 0, seed: f.t, still: 2, past: f.past });
    w.first = clamp(w.first, 0, 0.7);
    w.stuckAt = 0.032;
    TE.game.holdStreak();
    A.sfx('bead', { i: w.on.length - 1, pan: (x / V.W) * 1.2 - 0.6 });
    return true;
  }
  // They have been given goggles, and scarves. You cannot have a display team without scarves.
  function ace(d) {
    const ink = '#1d2630',
      shut = (c, col) => {
        c.closePath();
        c.fillStyle = col;
        c.fill();
        c.lineWidth = 1.4;
        c.lineJoin = 'round';
        c.strokeStyle = ink;
        c.stroke();
      };
    return (c, f) => {
      TE.flies.FLIES.fly3(c, f);
      c.beginPath();
      c.ellipse(0, 7, 5.6, 8.4, 0, 0, TAU);
      shut(c, '#d2402f');
      c.beginPath();
      c.ellipse(0, 8.6, 5.2, 2.3, 0, 0, TAU);
      c.fillStyle = '#fff6d6';
      c.fill();
      c.beginPath();
      c.moveTo(-d * -4.6, -4.2);
      c.quadraticCurveTo(0, -1.4, -d * 5, -4.2);
      c.quadraticCurveTo(-d * 11, -7.5 + f * 3, -d * 17, -4 - f * 3);
      c.lineTo(-d * 16, 0.6 - f * 2);
      c.quadraticCurveTo(-d * 9, -3 + f * 2.4, -d * 4.4, 0.4);
      c.quadraticCurveTo(0, 2.6, -d * -4.8, -0.6);
      shut(c, '#fff6d6');
      c.beginPath();
      c.moveTo(-9, -8);
      c.bezierCurveTo(-10, -19, 10, -19, 9, -8);
      c.quadraticCurveTo(0, -12.6, -9, -8);
      shut(c, '#8a5a34');
      for (const k of [-1, 1]) {
        oval(c, k * 4.4, -9, 5, 5);
        c.fillStyle = '#ffe9b0';
        c.fill();
        c.lineWidth = 1.2;
        c.strokeStyle = ink;
        c.stroke();
        oval(c, k * 4.4, -9, 3.2, 3.3);
        c.fillStyle = '#d8403c';
        c.fill();
        oval(c, k * 4.4 + 1.1, -10.2, 1.3, 1.1);
        c.fillStyle = '#fff';
        c.fill();
      }
    };
  }
  // What a mouthful of midges looks like on the end of a tongue.
  const T0 = { sun: '#ffd672', wing: ['', '', '#fff6d2', '#fffdf0'], body: ['', '', '#7d4c20', '#8f5a24'] };
  function clump(c, f) {
    const r = seeded(87);
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate((i / 11 - 0.5) * 30 + (r() - 0.5) * 5, (r() - 0.5) * 26);
      c.rotate((r() - 0.5) * 3);
      const k = 0.62 + r() * 0.25;
      c.scale(k, k);
      midge(c, (f + r()) % 1 > 0.5 ? 1 : 0, 2, T0);
      c.restore();
    }
  }
  Object.assign(TE.flies.FLIES, { ace: ace(1), ace2: ace(-1), midges: clump });
  for (const id of ['ace', 'ace2', 'midges']) TE.flies.CROWD.add(id);

  /* ---------- what it sounds like ---------- */
  const { tone, hiss, hz, degree, out: panned } = A.kit,
    deg = d => degree(d, A.state.night > 0.5);
  Object.assign(A.SFX, {
    // A mouthful: as many small notes as there is room for.
    midges(d, t, o) {
      const n = Math.min(8, Math.ceil((o.n || 1) / 2));
      hiss(d, t, 0.05, 0.1, 1200, 3600, 1.4);
      for (let i = 0; i < n; i++) {
        const f = hz(deg(10 + ((i * 2) % 5) + (i >> 1)) + 24);
        tone(d, t + 0.012 + i * 0.022, 'sine', [[0, f * 1.2], [0.015, f], [0.07, f * 0.92]], [[0.003, 0.1], [0.08, 0]]);
      }
    },
    // Three more on the long tongue. They climb, like the flies do, but further up.
    midge(d, t, o) {
      for (let i = 0; i < (o.n || 1); i++) {
        const f = hz(deg(7 + (o.i || 0) + i) + 24);
        tone(d, t + i * 0.02, 'sine', [[0, f * 1.25], [0.014, f]], [[0.003, 0.075], [0.055, 0]]);
      }
    },
    // Somebody jumps, and then the one next to him.
    midgesGone(d, t, o) {
      const f = hz(deg(5 + (o.n || 0)) + 24);
      tone(d, t, 'triangle', [[0, f * 0.7], [0.03, f]], [[0.004, 0.13], [0.26, 0]]);
      tone(d, t, 'sine', [[0, f * 2]], [[0.004, 0.035], [0.12, 0]]);
    },
    // Everybody at once, once.
    nine(d, t) {
      const C = A.state.counts,
        ids = Object.keys(A.VOICES)
          .filter(id => id !== 'moon' && C[id] > 0)
          .slice(0, 6);
      if (!ids.length) ids.push('you');
      ids.forEach((id, i) => {
        const third = A.state.night > 0.5 ? 3 : 4;
        A.VOICES[id](panned(d, Math.sin(i * 2.4) * 0.7, t), t + 0.05 + i * 0.012, [0, third, 7, 12, 12 + third, 19][i], 0.85);
      });
      [5, 7, 8, 10].forEach((g, i) => tone(d, t + 0.05 + i * 0.05, 'triangle', [[0, hz(deg(g) + 24)]], [[0.006, 0.12], [0.9, 0]]));
    }
  });
  // Something you go on hearing for as long as it is there.
  function voice(bus, make) {
    const c = A.ctx;
    if (!A.on || A.muted || !c || c.state !== 'running') return null;
    const g = c.createGain(),
      nodes = [];
    g.gain.value = 0;
    g.connect(bus);
    const osc = (type, f, to) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.connect(to);
      o.start();
      nodes.push(o);
      return o;
    };
    return {
      ...make(c, g, osc),
      g,
      set: (v, secs = 0.12) => g.gain.setTargetAtTime(v, c.currentTime, secs),
      end() {
        g.gain.setTargetAtTime(0, c.currentTime, 0.12);
        for (const o of nodes) o.stop(c.currentTime + 0.8);
        setTimeout(() => g.disconnect(), 1200);
      }
    };
  }
  // The midges are a chord, very thin and very high up, and not quite steady. The fewer there are the less of it there is.
  function hum(m, t) {
    if (!m.hum) {
      if (t < 0 || m.done) return;
      m.hum = voice(A.ctx ? A._bus().air : null, (c, g, osc) => ({
        parts: [5, 7, 8, 10, 12].map((d, i) => {
          const v = c.createGain(),
            k = c.createGain(),
            deep = c.createGain();
          v.gain.value = 0;
          k.gain.value = 0.7;
          deep.gain.value = 0.3;
          osc('sine', 9 + i * 1.7, deep); // wings
          deep.connect(k.gain);
          const f = hz(deg(d) + 24);
          osc('sine', f * (1 + (i % 2 ? 0.0025 : -0.002)), k);
          osc('triangle', f * 2.003, v).detune.value = i * 3;
          k.connect(v);
          v.connect(g);
          return v;
        })
      }));
      if (!m.hum) return;
    }
    const share = m.left / m.many,
      now = A.ctx.currentTime;
    m.hum.set(0.016 * soft(0, 2.6, t) * (1 - soft(m.end - 2, m.end - 0.3, t)));
    m.hum.parts.forEach((v, i) => v.gain.setTargetAtTime(clamp(share * 5 - i, 0, 1) * (1 - i * 0.12), now, 0.15));
  }
  function hush(m) {
    if (m.hum) m.hum.end();
    m.hum = null;
  }
  // The fly-past is a long way off, and then it is not, and then it is again. Every one you take is one you cannot hear.
  function drone(p, t) {
    if (t > CROSS) {
      if (p.snd) p.snd.end();
      p.snd = null;
      p.quiet = true;
      return;
    }
    if (p.quiet) return;
    if (!p.snd) {
      p.snd = voice(A.ctx ? A._bus().sfx : null, (c, g, osc) => {
        const f = c.createBiquadFilter(),
          prop = c.createGain(),
          deep = c.createGain(),
          pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
        f.type = 'bandpass';
        f.frequency.value = 420;
        f.Q.value = 0.8;
        prop.gain.value = 0.72;
        deep.gain.value = 0.28;
        osc('sine', 19, deep);
        deep.connect(prop.gain);
        const os = [1, 1.006, 1.5].map((k, i) => {
          const v = c.createGain();
          v.gain.value = [0.5, 0.45, 0.22][i];
          v.connect(prop);
          return [osc('sawtooth', hz(12) * k, v), k];
        });
        prop.connect(f);
        f.connect(pan);
        pan.connect(g);
        return { os, pan };
      });
      if (!p.snd) return;
    }
    const s = clamp(t / CROSS, 0, 1),
      now = A.ctx.currentTime,
      near = 0.1 + 0.9 * Math.exp(-Math.pow((s - 0.55) / 0.26, 2)),
      left = 1 - p.taken / Math.max(1, p.list.length);
    p.snd.set(0.2 * near * soft(-0.9, 0.4, t) * (1 - soft(CROSS - 0.6, CROSS, t)) * left, 0.08);
    // it drops as they go by
    for (const [o, k] of p.snd.os) o.frequency.setTargetAtTime(hz(lerp(12, 7, soft(0.42, 0.72, s))) * k, now, 0.05);
    if (p.snd.pan.pan) p.snd.pan.pan.setTargetAtTime(p.d * lerp(-0.85, 0.85, s), now, 0.05);
  }

  /* ---------- hooks ---------- */
  // The Big Croak asks for every fly there is. The nine are only passing through.
  const croak = V.bigCroak;
  V.bigCroak = (...a) => {
    const spare = P ? P.list.filter(f => !f.held) : [];
    for (const f of spare) f.held = true;
    croak(...a);
    for (const f of spare) f.held = false;
  };
  let game = null;
  function meet() {
    game = TE.game;
    S = game.state;
    clock = -1;
    game
      .on('dusk', () => {
        clock = S.time;
        dusk();
      })
      .on('odd', () => {
        clock = S.time; // a fly that moves the clock on is not the same as nobody being there
      })
      .on('croak', croaked)
      .on('meta', cut);
  }
  function step(dt) {
    if (game !== TE.game) meet();
    when(dt);
    stepLick(dt);
    stepMidges(dt);
    stepPast(dt);
    for (const f of V.flies) if (f.off && (f.x < -24 || f.x > V.W + 24)) f.dead = true;
  }
  V.join('step', step);
  V.join('touch', (x, y, r, how, w) => (how === 'hold' ? held(x, y, r, w) || formed(x, y, r, w) : tapped(x, y, r)));
  V.join('worth', came);
  V.join('lure', nearest);
  // They come up on the far side of everybody, except through the hole in the ice, which is nearer.
  V.join('water', c => S && S.pond !== 'frozen' && drawMidges(c, false));
  V.join('middle', (c, W, H, U) => {
    if (S && S.pond === 'frozen') drawMidges(c, false);
    drawPast(c, W, H, U);
  });
  V.join('flies', c => drawMidges(c, true));
  V.join('front', string);
  TE.swarms = {
    dusk,
    flypast,
    get midges() {
      return M;
    },
    get past() {
      return P;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
