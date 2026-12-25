/* Toadal Eclipse: what five of the giga frogs do, and how it looks.
     All together   the common toad. Every toad in the pond strikes at once
     Encore         the spring peeper. Eight beats, and you may join in
     The stare      the red-eyed tree frog. Nothing moves but you
     Open wide      the bullfrog. A very deep breath, and whatever was in the air
     Contagious     the dart frog. Whatever you catch passes it on
   What they pay is in rares.js, and who asks for them is in acts.js. Here is what you see and hear, and what you can do about it.
   Each has three parts: cast, for the giga frog; small, which a hundred ordinary ones do now and then of their own accord; and an icon. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    { oval, TAU } = TE.draw,
    { LOOKS } = TE.toads,
    { drawFly } = TE.flies,
    { tone, hit, grit, rattle, hz, degree, triad, out, VOICES } = A.kit;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    towards = (rate, dt) => 1 - Math.exp(-rate * dt),
    away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const INK = '#0d3a35',
    CREAM = '#fff6d6',
    GOLD = '#ffe27a',
    MINT = '#d6f7c0';
  const S = () => TE.game.state,
    panOf = x => clamp((x / V.W) * 1.5 - 0.75, -0.8, 0.8);

  /* ---------- whose turn it is ---------- */
  // What is on just now, one of each sort: { step(dt), and perhaps end(cut), pose(q, p), tap(x, y, soft), and a layer or two to paint on }.
  // time is how long it has been on. A step that says true was the last one.
  const shows = [];
  const gone = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on),
    showing = kind => shows.find(s => s.kind === kind);
  const act = (kind, make) => (t, done) => {
    if (gone() || showing(kind)) return done(0.5); // nobody does the same thing twice at once
    const s = { kind, t, time: 0 };
    make(s, t, done);
    shows.push(s);
  };
  function over(s, cut) {
    const i = shows.indexOf(s);
    if (i < 0) return;
    shows.splice(i, 1);
    if (s.end) s.end(cut);
  }
  V.join('step', dt => {
    const off = gone();
    for (const s of shows.slice())
      try {
        s.time += dt;
        if (off || s.step(dt)) over(s, off);
        else if (s.t && s.t.done && !s.last) over(s, true); // somebody else has said that it is over
      } catch (e) {
        over(s, true); // nobody is left standing there with their mouth open
        throw e;
      }
  });
  for (const layer of ['water', 'middle', 'flies', 'front', 'top'])
    V.join(layer, (c, W, H, U) => {
      for (const s of shows) if (s[layer]) s[layer](c, W, H, U);
    });
  V.join('pose', (q, p) => {
    for (const s of shows) if (s.pose) s.pose(q, p);
  });

  /* ---------- who is who ---------- */
  // The giga frog of a kind, wherever it is sitting (giants.js). If there is none to be seen, it is you.
  function star(kind) {
    const G = TE.giants || {},
      q = G.of && G.of(kind);
    if (q || !G.all || !G.seat) return q || V.hero;
    const all = G.all(),
      i = all.indexOf(kind);
    if (i < 0) return V.hero;
    const { x, y, z } = G.seat(i, all.length);
    return { id: kind, giga: true, x, y, size: z, u: x / V.W, v: 0, look: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, lean: 0, dx: 0, dip: 0, hop: 0, dropY: 0, sq: 0, sqv: 0, hats: [] };
  }
  const here = q => !q.dropY && !q.up && !q.home && !q.away && !q.gone && !q.hidden,
    asleep = q => !q.hero && !q.giga && q.id === 'spadefoot' && !(V.mudK > 0.5),
    able = q => here(q) && !V.NO_TONGUE[q.id] && !asleep(q) && !(q.hero && (V.whip || V.tied || V.lent || !TE.game.canLick())),
    ours = kind => V.toads.filter(q => q.id === kind && here(q));
  const eyesOf = q => {
    const e = LOOKS[q.id].eye || { x: 26, y: -84, r: 14 },
      p = V.place(q),
      k = (p.size || q.size) / 100;
    return [-1, 1].map(d => ({ x: p.x + d * e.x * k, y: p.y - (q.hop || 0) + e.y * k, r: e.r * k }));
  };
  // Flies that are anybody's. odd: those as well that are not ordinary ones.
  const flies = odd => V.flies.filter(f => V.plain(f) || (odd && f.special && !f.dead && !f.held && !f.leaving));
  // Whichever has the least of something.
  function least(list, much, most = 1e9) {
    let best = null;
    for (const o of list) {
      const n = much(o);
      if (n < most) {
        most = n;
        best = o;
      }
    }
    return best;
  }
  const nearest = (list, p, far) => least(list, f => away(f, p), far);
  // The counter and the buttons are in front of the sky, and nobody can tap what is behind them.
  const behind = f => (f.x > V.W - 130 && f.y < 88) || (f.x < V.hudW + 16 && f.y < V.hudH + 24);
  // An odd one, for real, whoever has caught it. Some of them need asking more than once. Says whether it has gone down.
  function odd(f, auto) {
    const g = TE.game;
    let r = null;
    for (let i = 0; i < 20 && !r && g.state.specials.some(s => s.uid === f.uid); i++) r = g.catchSpecial(f.uid, !auto);
    if (!r) return false;
    const y = f.y - f.size * 0.5,
      tag = V.tagOf(f.type, r.n);
    if (!TE.prizes.gives(f.type)) {
      // or else it is said when it comes out again (prizes.js)
      if (tag) V.pop(f.x, y, tag, { size: V.U * 0.07, col: GOLD, life: 1.6 });
      else if (r.n > 0) TE.ui.travel(r.n, f.x, y);
      else V.pop(f.x, y, 'it did not', { size: V.U * 0.04 });
    }
    V.burst(f.x, f.y, 14, [GOLD, CREAM, '#9be7d2'], 1.3, 1.3);
    A.sfx('gold');
    return true;
  }
  const WORD = 'none one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),
    word = n => WORD[n] || String(n);

  /* ---------- paper ---------- */
  // Something painted once, and stamped from then on.
  const sheets = new Map();
  function sheet(key, w, h, paint) {
    let cv = sheets.get(key);
    if (cv) return cv;
    if (sheets.size > 30) sheets.clear();
    cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w));
    cv.height = Math.max(1, Math.ceil(h));
    paint(cv.getContext('2d'), w, h);
    sheets.set(key, cv);
    return cv;
  }
  const glow = rgb =>
    sheet('glow' + rgb, 96, 96, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(0.4, `rgba(${rgb},.42)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    });
  const shine = (c, rgb, x, y, r, a) => {
    c.globalAlpha = a;
    c.drawImage(glow(rgb), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
  };
  // It gets dark, except round one place.
  function spotlight(c, x, y, r, a, W, H) {
    const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24,
      k = Math.round(clamp(r / far, 0.05, 0.9) * 20) / 20;
    c.globalAlpha = a;
    c.drawImage(
      sheet('stage' + k, 128, 128, (g, w) => {
        const v = g.createRadialGradient(w / 2, w / 2, (k * w) / 2, w / 2, w / 2, w / 2);
        v.addColorStop(0, 'rgba(4,26,36,0)');
        v.addColorStop(0.4, 'rgba(4,26,36,.8)');
        v.addColorStop(1, 'rgba(4,26,36,1)');
        g.fillStyle = v;
        g.fillRect(0, 0, w, w);
      }),
      x - far,
      y - far,
      far * 2,
      far * 2
    );
    c.globalAlpha = 1;
  }
  // The same number many times over.
  function label(text, z, col) {
    const d = V.dpr,
      w = text.length * z * 0.72 + z;
    return sheet(['label', text, Math.round(z), col, d].join('|'), w * d, z * 1.7 * d, c => {
      c.scale(d, d);
      V.text(c, w / 2, z * 1.15, text, z, col);
    });
  }
  function stamp(c, cv, x, y, k = 1) {
    const w = (cv.width / V.dpr) * k,
      h = (cv.height / V.dpr) * k;
    c.drawImage(cv, x - w / 2, y - h / 2, w, h);
  }
  // What a tongue does to a fly, for a moment.
  const star5 = col =>
    sheet('star' + col, 96, 96, c => {
      c.translate(48, 48);
      c.beginPath();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.3,
          l = i % 2 ? 19 : i % 4 ? 36 : 43;
        c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l);
      }
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 9;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = col;
      c.fill();
    });
  // A quaver, for whoever has the sound off.
  const quaver = col =>
    sheet('quaver' + col, 48, 60, c => {
      const shape = () => {
        c.beginPath();
        c.ellipse(16, 45, 9.5, 7.2, -0.35, 0, TAU);
        c.fill();
        c.stroke();
      };
      c.lineCap = c.lineJoin = 'round';
      for (const [w, col2] of [
        [11, INK],
        [4.6, col]
      ]) {
        c.strokeStyle = c.fillStyle = col2;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(24.5, 43);
        c.lineTo(24.5, 11);
        c.quadraticCurveTo(29, 21, 39, 25);
        c.stroke();
        c.lineWidth = w - 4;
        shape();
      }
    });
  // A circle in two strokes: the dark one underneath, and the one you are meant to see.
  function hoop(c, x, y, r, w, col, a = 1) {
    if (r <= 0 || a <= 0) return;
    c.globalAlpha = a;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.lineWidth = w * 2.1;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
    c.globalAlpha = 1;
  }

  /* ---------- the common toad: all together ---------- */
  // They lean back and hold their breath, all the way across the pond, and strike on the same beat. How full the sky was is how well it went.
  const OUT = 0.085, // how long forty tongues are in the air
    FULL = 15; // this many flies are a full sky
  function together(s, t, done) {
    const lead = star('common'),
      beat = A.next(0.6 + OUT, 2),
      fire = beat.wait - OUT,
      who = new Map(),
      had = [],
      z = V.U * clamp(20 / V.U, 0.034, 0.05);
    let drops = [],
      hitAt = -1,
      shot = false,
      each = '',
      score = 0;
    for (const q of [...V.toads, V.hero, lead])
      if (here(q) && !asleep(q)) who.set(q, { late: Math.min(0.2, (Math.hypot(q.x - lead.x, (q.y - lead.y) * 1.6) / V.U) * 0.18), side: q.x < V.W / 2 ? -1 : 1 });
    A.hold(beat.wait + 0.25); // and nobody says anything
    A.sfx('gasp', { secs: fire });
    V.lickBank = -8;
    const held = w => (s.time < fire ? soft(ramp(s.time, w.late, w.late + 0.34)) : 1 - ramp(s.time, fire, fire + 0.05));

    function strike() {
      const all = flies(true).sort((a, b) => (b.special ? 1 : 0) - (a.special ? 1 : 0)),
        mouths = [...who.keys()].filter(able).map(q => ({ q, m: V.mouthOf(q), list: [] }));
      shot = true;
      A.sfx('forty', { out: Math.max(0.03, A.until(beat.at)), n: all.length });
      // the nearest mouth that has not got enough to do already
      for (const f of all) {
        const o = least(mouths, o => away(f, o.m) / V.U + o.list.length * 0.24);
        if (o) o.list.push(f);
      }
      const after = new Map(); // how many are after the same one
      for (const o of mouths) {
        const list = o.list.sort((a, b) => away(a, o.m) - away(b, o.m)),
          // whoever has nothing of their own goes for somebody else's
          theirs = list.length ? null : least(all, f => away(f, o.m) / V.U + (after.get(f) || 0) * 0.16),
          first = list[0] || theirs || { x: o.m.x + rnd(-0.12, 0.12) * V.U, y: o.m.y - rnd(0.24, 0.42) * V.U, dead: true };
        if (theirs) after.set(theirs, (after.get(theirs) || 0) + 1);
        for (const f of list) f.held = true;
        V.shoot(o.q, first, { quiet: 1, out: OUT, hold: 0.16, w: o.q.giga ? 1.6 : 1.15, chain: list.slice(1), onHit: g => land(g, list) });
        o.q.sqv = V.calm ? 0 : -9;
      }
      for (const q of who.keys()) if (V.NO_TONGUE[q.id]) q.sqv = 9; // it is the thought that counts
    }
    function land(g, list) {
      if (hitAt < 0) {
        hitAt = s.time;
        V.spawnIn = 0.9; // and for a moment there is nothing up there at all
        V.stir(1);
        if (!V.calm) {
          V.stop = 0.12;
          V.shake = 0.9;
        }
      }
      for (const f of list) {
        if (f.dead) continue;
        if (f.special && !odd(f, t.auto)) {
          f.held = false;
          continue;
        }
        had.push({ x: f.x, y: f.y, r: f.size });
        V.stick(g, f);
      }
    }
    // What it was worth comes down like rain, a drop for every fly, once the flies themselves are out of the way.
    function tell() {
      score = clamp(had.length / FULL, 0, 1);
      each = '+' + TE.fmt(TE.game.rares.worth(t, score) / Math.max(1, had.length));
      had.slice(0, V.W < 500 ? 26 : 40).forEach((f, i) => {
        const k = ((i * 0.618) % 1) * 0.95; // how near it is: large ones come down at the front
        drops.push({ x: clamp(f.x, 44, V.W - 64), y: f.x < V.hudW + 40 ? Math.max(f.y, V.hudH + 26) : f.y, vx: rnd(-0.06, 0.06) * V.U, vy: -rnd(0.1, 0.26) * V.U, wait: 0.24 + 0.4 * Math.random(), t: 0, to: V.waterY(k), k: 0.62 + 0.5 * k, i });
      });
      drops.sort((a, b) => a.k - b.k);
      V.pop(V.W / 2, V.hz * V.H * 0.5, word(had.length) + ' at once', { size: V.U * clamp(0.05 + had.length * 0.0022, 0.05, 0.1), col: had.length ? GOLD : CREAM, life: 1.5, rise: 0.03 });
    }
    s.step = dt => {
      if (s.time < fire) {
        if (s.time > fire - 0.2) V.hushed = Math.max(V.hushed || 0, V.t + 0.05); // they have noticed
        for (const [q, w] of who) {
          q.sq += ((V.calm ? 0.3 : 0.95) * held(w) - q.sq) * towards(24, dt);
          q.sqv = 0;
        }
        return false;
      }
      if (!shot) strike();
      if (hitAt >= 0 && !each) tell();
      for (const d of drops) {
        if ((d.wait -= dt) > 0) continue;
        d.t += dt;
        d.vy += V.U * 2.6 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < d.to) continue;
        d.done = true;
        V.ripple(d.x, d.to, V.U * 0.02);
        A.sfx('patter', { n: d.i, pan: panOf(d.x) });
      }
      drops = drops.filter(d => !d.done);
      return s.time > (hitAt < 0 ? fire + 0.5 : hitAt + 1.35);
    };
    s.end = () => {
      t.word = score >= 1 ? 'every single one' : '';
      done(score);
    };
    s.pose = (q, p) => {
      const w = who.get(q);
      if (!w) return;
      const k = held(w);
      if (q.giga) {
        if (V.tongues.some(g => g.q === q && !g.over)) p.open = 1;
        p.squash = (V.calm ? 0.3 : 0.9) * k - 0.5 * ramp(s.time, fire, fire + 0.06) * (1 - ramp(s.time, fire + 0.2, fire + 0.5));
      }
      if (k <= 0) return;
      p.awake = true;
      p.blink = 0;
      p.cheeks = 0.75 * k;
      p.look = { x: clamp((V.W / 2 - q.x) / V.W, -0.6, 0.6), y: -0.9 };
      p.lean = (p.lean || 0) + w.side * 0.12 * k + (V.calm ? 0 : Math.sin(V.t * 67 + q.x) * 0.014 * ramp(s.time, fire - 0.3, fire));
    };
    s.middle = (c, W, H) => {
      const k = s.time < fire ? soft(ramp(s.time, 0.05, 0.5)) : 1 - ramp(s.time, fire + OUT + 0.05, fire + OUT + 0.4);
      if (k <= 0) return;
      c.fillStyle = `rgba(6,40,46,${0.3 * k})`;
      c.fillRect(-20, -20, W + 40, H + 40);
    };
    s.front = (c, W, H, U) => {
      const p = hitAt < 0 ? 1 : (s.time - hitAt) / 0.13;
      if (p < 1) {
        // a star for each of them, all at once, and gone again
        const cv = star5(t.best ? GOLD : '#fffdf0');
        c.globalAlpha = V.calm ? 0.5 * (1 - p) : 1 - p * p;
        for (const f of had) stamp(c, cv, f.x, f.y, ((f.r * (0.9 + 0.5 * eOut(p))) / 48) * V.dpr * (V.calm ? 0.8 : 1));
        c.globalAlpha = 1;
      }
      if (!drops.length) return;
      const cv = label(each, z, t.best ? GOLD : CREAM);
      for (const d of drops) if (d.wait <= 0) stamp(c, cv, d.x, d.y, d.k * (0.5 + 0.5 * eOut(Math.min(1, d.t / 0.12))));
    };
  }

  /* ---------- the spring peeper: encore ---------- */
  // They sing it again. A ring for each beat closes in on whoever is singing, and is there when the beat is. Whoever taps along brings in
  // somebody else, and whoever does not hears it anyway.
  const BEATS = 8,
    EARLY = 0.17, // how far off is still on the beat
    LATE = 0.21,
    FINGER = 0.045; // a finger is told about later than it was there
  const TUNE = [[5, 6], [7, 8], [9], [7, 8], [8], [6, 7], [8, 9], [10]], // two notes to a beat, by their place in the scale
    ROOTS = [0, 0, -1, -1, 1, 1, -2, 0]; // and what is underneath
  // Who comes in, in this order, those you have before those you have not. on: which quarters of a beat. every: how many beats between.
  const CREW = {
    common: { on: [0], up: 5, v: 0.8, pan: -0.3 },
    bullfrog: { on: [0], up: 0, v: 0.75, pan: 0, every: 2 },
    redeye: { on: [1, 3], up: 0, v: 0.85, pan: 0.3 },
    dart: { on: [2], up: 5, v: 0.8, pan: -0.5 },
    glass: { on: [0, 1, 2, 3], arp: [7, 9, 11, 9], v: 0.5, pan: 0.5 },
    wood: { on: [2], up: 5, v: 0.7, pan: -0.6 },
    flying: { on: [2], up: 8, v: 0.6, pan: 0.65 },
    clawed: { on: [1], up: 5, v: 0.7, pan: 0.15 },
    goliath: { on: [0], up: 5, v: 0.7, pan: 0, every: 2 },
    surinam: { on: [3], up: 5, v: 0.6, pan: -0.15 },
    cane: { on: [0], up: 0, v: 0.5, pan: 0.4, every: 4 }
  };
  function encore(s, t, done) {
    const q = star('peeper'),
      first = A.next(1.2, 4),
      gap = A.BEAT * 4,
      list = Array.from({ length: BEATS }, (_, i) => ({ i, at: first.at + i * gap, got: 0, shy: 0, sung: false, been: false, end: 0 })),
      D = TE.game.derived,
      crew = [],
      order = Object.keys(CREW).sort((a, b) => (D.toad[b].n > 0 ? 1 : 0) - (D.toad[a].n > 0 ? 1 : 0));
    let live = A.running(),
      clock = A.clock(),
      hits = 0,
      tried = 0,
      note = null, // 'early', or 'late'
      closed = 0;
    const green = (S().flags.encore || 0) < 2, // has not got the hang of it yet
      r = clamp(q.size * 0.5, 40, V.U * 0.22);
    s.r = r;
    s.beatAt = -9;
    s.x = clamp(q.x, r * 1.3 + 6, V.W - r * 1.3 - 6);
    s.y = q.y - q.size * 0.6;
    s.beats = list;
    const notes = [],
      joined = o => crew.includes(o.id) || (o.id === 'peeper' && q.giga);
    const left = b => b.at + A.lag() - A.clock(), // until it can be heard, and less than nothing once it has been
      last = list[BEATS - 1];
    for (const b of list) b.left = () => left(b);
    A.hold(left(last) + 1.3);
    A.sfx('ahem', { at: first.at - gap * 2, gap });

    function tap(x, y, soft_) {
      if (t.auto || closed) return false;
      let b = null;
      const mis = b => -left(b) - (V.ptr.mouse ? 0 : FINGER); // below nothing is early
      for (const o of list) if (!b || Math.abs(mis(o)) < Math.abs(mis(b))) b = o;
      const e = mis(b);
      if (e < -gap * 0.6 || e > gap * 0.6) return false; // it has not begun
      if (b.got) return true;
      if (e > -EARLY && e < LATE && b.shy < 2) {
        b.got = V.t;
        hits++;
        tried++;
        const id = order[crew.length];
        if (id) crew.push(id);
        A.sfx('joins', { id, n: hits, last: b === last });
        q.sqv = 6;
        for (const o of V.toads) if (o.id === id) cheer(o, 1);
        if (!V.calm) V.burst(s.x, s.y, 6, [GOLD, CREAM], 0.9, 0.9);
      } else if (!soft_) {
        b.shy++;
        tried++;
        note = { text: e < 0 ? 'early' : 'late', t: V.t };
        A.sfx('tick');
      }
      return true;
    }
    s.tap = tap;
    const cheer = (o, k) => {
      o.puffTo = 1;
      o.puffT = 0.18;
      if (!V.calm) V.hop(o, 0.34 * k);
    };
    // What they sing can be seen: one note from each kind on every beat, and a light on all of them.
    const sing = (o, big) => {
      const m = V.mouthOf(o);
      if (notes.length < 40) notes.push({ x: m.x, y: m.y - o.size * 0.2, t: 0, z: V.U * (big ? 0.08 : 0.05), side: Math.random() < 0.5 ? -1 : 1, col: big ? GOLD : CREAM });
    };
    s.step = dt => {
      // somebody has switched the sound on or off, and that is another clock
      const now = A.clock();
      if (A.running() !== live) {
        live = !live;
        for (const b of list) b.at += now - clock - dt;
      }
      clock = now;
      for (const b of list) {
        const l = left(b);
        if (!b.sung && l < 0.16) {
          b.sung = true;
          A.sfx('encore', { at: b.at, i: b.i, gap, crew: crew.slice() });
        }
        if (!b.been && l <= 0) {
          b.been = true;
          s.beatAt = V.t;
          for (const o of V.toads) if (joined(o)) cheer(o, b === last ? 2 : 1);
          for (const id of crew) {
            const o = pick(ours(id));
            if (o) sing(o);
          }
          sing(q, true);
          if (t.auto && b.i % 2) crew.push(order[crew.length]);
        }
        if (!b.end && l < -LATE) b.end = V.t;
      }
      for (const n of notes) n.t += dt;
      while (notes.length && notes[0].t > 1.1) notes.shift();
      if (!closed && left(last) < -LATE - 0.05) {
        closed = V.t;
        const n = t.auto || !tried ? -1 : hits;
        if (hits > BEATS / 2) S().flags.encore = (S().flags.encore || 0) + 1;
        t.at = { x: s.x, y: s.y };
        t.word = n >= 0 ? `${word(n)} out of ${word(BEATS)}` : '';
        if (n === BEATS) for (const o of V.toads) V.after((o.x / V.W) * 0.3, () => V.hop(o, 0.9));
      }
      return closed && V.t > closed + 0.55;
    };
    // Whoever only listens gets the middle, and whoever tries gets at least as much.
    s.end = cut => {
      if (cut) A.resume();
      done(t.auto || !tried ? 0.5 : Math.max(0.5, hits / BEATS));
    };
    s.pose = (o, p) => {
      if (o !== q) return;
      const l = list.reduce((a, b) => (Math.abs(left(b)) < Math.abs(a) ? left(b) : a), 9),
        k = l > 0 ? soft(ramp(-l, -0.13, 0)) : 1 - soft(ramp(-l, 0.05, 0.34));
      p.puff = Math.max(p.puff || 0, 0.25 + 0.75 * k);
      p.awake = true;
      p.blink = k > 0.7 ? 1 : 0;
      p.look = { x: 0, y: 0.2 };
      if (!V.calm) p.squash = (p.squash || 0) + 0.25 * k;
    };
    const fade = () => (closed ? 1 - ramp(V.t, closed + 0.25, closed + 0.5) : ramp(s.time, 0, 0.3));
    s.middle = (c, W, H) => {
      spotlight(c, s.x, s.y, r * 1.25, 0.5 * fade(), W, H);
      const k = fade() * (V.calm ? 0.34 : 0.2 + 0.42 * (1 - ramp(V.t, s.beatAt, s.beatAt + 0.4)));
      c.globalCompositeOperation = 'lighter';
      for (const o of V.toads) if (joined(o) && here(o)) shine(c, '150,120,58', o.x, o.y - o.hop - o.size * 0.42, o.size * 0.85, k);
      c.globalCompositeOperation = 'source-over';
    };
    s.front = (c, W, H, U) => {
      const { x, y } = s,
        w = Math.max(2.4, U * 0.0052),
        go = U * 0.17; // how far apart they are
      if (t.auto) return;
      for (const n of notes) {
        const u = n.t / 1.1,
          z = n.z * (0.6 + 0.4 * eOut(Math.min(1, u * 6)));
        c.globalAlpha = 1 - ramp(u, 0.55, 1);
        c.drawImage(quaver(n.col), n.x + n.side * U * (0.015 + 0.02 * Math.sin(u * 7)) - z * 0.4, n.y - U * 0.17 * eOut(u) - z, z * 0.8, z);
      }
      c.globalAlpha = 1;
      hoop(c, x, y, r, w * 1.5, MINT, 0.75 * fade());
      for (const b of list) {
        const l = left(b),
          u = l / gap;
        if (b.got) {
          const p = (V.t - b.got) / 0.32;
          if (p < 1) hoop(c, x, y, r * (1 + 0.45 * eOut(p)), w * 2.4 * (1 - p) + 0.5, GOLD, 1 - p);
        } else if (u < 2.3 && !b.end) hoop(c, x, y, r + Math.max(0, u) * go, w * 1.25, b.shy > 1 ? '#8fb5ab' : CREAM, clamp((2.3 - u) * 1.4, 0, 1) * (u < 0 ? 1 - ramp(-l, 0, LATE) : 1));
      }
      // eight of them, and how many you have had
      c.globalAlpha = fade();
      list.forEach((b, i) => {
        const a = Math.PI / 2 + ((BEATS - 1) / 2 - i) * 0.25,
          px = x + Math.cos(a) * r * 1.25,
          py = y + Math.sin(a) * r * 1.25,
          k = b.got ? 1 + 0.6 * (1 - ramp(V.t, b.got, b.got + 0.2)) : 1,
          z = Math.max(5, U * 0.012) * k;
        oval(c, px, py, z + 2, z + 2);
        c.fillStyle = INK;
        c.fill();
        oval(c, px, py, z, z);
        c.fillStyle = b.got ? GOLD : b.end ? '#4f7f76' : '#bfe0d3';
        c.fill();
      });
      c.globalAlpha = 1;
      // a count, so that nobody has to jump in; and what to do, for whoever has not done it yet
      const l = left(list[0]),
        z = clamp(U * 0.05, 18, 40),
        say = (text, z, col) => V.text(c, clamp(x, text.length * z * 0.28 + 8, W - text.length * z * 0.28 - 8), y + r * 1.38 + z, text, z, col);
      if (note && V.t - note.t < 0.45) say(note.text, z * 0.8, '#bfe0d3');
      else if (green && !TE.acts.speaking && !hits && !closed && left(list[4]) > 0) say('tap on the beat', z, CREAM); // or else it says so on the water (acts.js)
      else if (l > 0 && l < gap * 2) say(l > gap ? 'three' : 'four', z * (1 + 0.15 * ((l / gap) % 1)), CREAM);
    };
  }
  // A tap anywhere is a tap on the beat. If there is a fly under it, it is that as well.
  V.join('hand', (what, x, y) => {
    const s = what === 'down' && showing('peeper');
    if (!s) return false;
    const fly = V.near(x, y, V.reach()).length > 0;
    if (!s.tap(x, y, fly) || fly) return false;
    V.sweepIn = 0.25; // and not the beginning of a long lick
    return true;
  });
  if (root.addEventListener)
    root.addEventListener(
      'keydown',
      e => {
        const s = e.code === 'Space' && !e.repeat && showing('peeper');
        if (s && !document.querySelector('dialog') && !e.target.matches('input,textarea,select')) s.tap(0, 0, true);
      },
      true
    );

  /* ---------- the red-eyed tree frog: the stare ---------- */
  // It opens its eyes, and that is that. Whatever it can see hangs where it is for as long as the effect lasts (S.buffs.stare), and so does
  // whatever comes to see what is going on. When it has to blink, they all go on as if nothing had happened.
  const SPREAD = 1.9; // how fast it goes across the pond
  function stare(s, t, done) {
    const q = star('redeye'),
      E = eyesOf(q),
      from = { x: (E[0].x + E[1].x) / 2, y: E[0].y };
    let open = 0,
      k = 0,
      beatIn = 0,
      seen = 0;
    A.hold(t.time + 0.2);
    A.sfx('stare', { secs: t.time });
    const time = () => S().buffs.stare || 0;
    const release = f => {
      const h = f.hung;
      f.hung = null;
      f.flee = f.see = 0;
      if (f.dead || f.held || f.loose) return;
      f.wait = 0;
      f.vx = rnd(-1, 1) * V.U * 0.3;
      f.vy = rnd(-1, 0.4) * V.U * 0.3;
      if (h && h.still) f.stay = Math.min(f.stay, 0.3);
    };
    s.step = dt => {
      const left = time(),
        wave = (s.time - 0.16) * SPREAD * V.U;
      open = left > 0.9 ? soft(ramp(s.time, 0.05, 0.16)) : Math.min(open, soft(clamp(left / 0.9, 0, 1)));
      k += ((left > 0.35 ? ramp(wave / V.U, 0, 0.6) : 0) - k) * towards(9, dt);
      V.lickBank = Math.min(V.lickBank, 0); // nobody else so much as blinks
      for (const o of S().specials) o.left = Math.min(o.stay, o.left + dt);
      for (const o of V.gliders) if (wave > away(o, from)) o.t -= dt / o.life; // not even those in the middle of something
      let tinks = 0;
      for (const f of V.flies) {
        if (f.dead || f.held || f.past || f.bent || f.loose || (f.leaving && !f.special)) continue;
        if (!f.hung) {
          // those who come later hurry in to see what is going on, and get some of the way before they are noticed
          if (s.time > 0.9 && !f.see && !f.still) {
            f.see = V.t + rnd(0.25, 1.35);
            f.flee = f.special ? 1.4 : 2.7;
          }
          if (f.see > V.t || away(f, from) > wave || f.grow < 0.95 || f.x < V.W * 0.03 || f.x > V.W * 0.95 || f.y < V.H * 0.07 || behind(f)) continue;
          f.hung = { x: f.x, y: f.y, t: f.t, rot: f.rot, still: f.still, at: V.t };
          seen++;
          if (tinks++ < 2 && (s.time < 1 || Math.random() < 0.5)) A.sfx('hang', { n: seen, pan: panOf(f.x) });
        }
        const h = f.hung;
        if (f.still) f.stay += dt;
        else {
          f.x = h.x;
          f.y = h.y;
          f.vx = f.vy = 0;
          f.rot = h.rot;
        }
        f.t = h.t;
      }
      if ((beatIn -= dt) < 0 && left > 0.5) {
        beatIn = left < 3 ? 0.55 : 1.1;
        A.sfx('hush', { k: left < 3 ? 1 : 0.6 });
      }
      return left <= 0 && s.time > 0.3;
    };
    s.end = cut => {
      for (const f of V.flies) if (f.hung || f.see) release(f);
      A.resume();
      if (!cut) A.sfx('blink');
      done(0.5);
    };
    s.pose = (o, p) => {
      if (o === q || o.id === 'redeye') {
        p.wide = open;
        p.blink = o === q ? (s.time < 0.05 ? 1 : 1 - open) : 0;
        p.look = o === q ? { x: 0, y: 0 } : p.look;
      } else if (s.time > 0.3) {
        p.awake = true;
        p.blink = 0;
        const d = away(o, from) || 1;
        p.look = { x: clamp((from.x - o.x) / d, -1, 1), y: clamp((from.y - o.y) / d, -1, 1) };
      }
      if (s.time > 0.3) p.squash = clamp(o.sq || 0, -1, 1);
    };
    s.middle = (c, W, H, U) => {
      if (k < 0.01) return;
      // by day it takes the other colours away, and by night, when there are not many left, it adds its own
      const n = TE.light.night || 0;
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = `rgba(190,72,58,${lerp(0.62, 0.42, n) * k})`;
      c.fillRect(-20, -20, W + 40, H + 40);
      c.globalCompositeOperation = 'source-over';
      if (n > 0.05) {
        c.fillStyle = `rgba(150,38,34,${0.24 * n * k})`;
        c.fillRect(-20, -20, W + 40, H + 40);
      }
      c.globalAlpha = lerp(0.75, 0.5, n) * k;
      c.drawImage(
        sheet('hush', 96, 96, (g, w) => {
          const v = g.createRadialGradient(w / 2, w * 0.42, w * 0.2, w / 2, w * 0.42, w * 0.72);
          v.addColorStop(0, 'rgba(40,6,14,0)');
          v.addColorStop(1, 'rgba(40,6,14,1)');
          g.fillStyle = v;
          g.fillRect(0, 0, w, w);
        }),
        -20,
        -20,
        W + 40,
        H + 40
      );
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      const late = time() < 2 && !V.calm ? 0.8 + 0.2 * Math.sin(V.t * 19) : 1;
      for (const e of E) shine(c, '255,70,48', e.x, e.y, e.r * 2.6, 0.55 * open * late);
      c.globalCompositeOperation = 'source-over';
      for (const f of V.flies) if (f.hung && !f.dead) shine(c, '255,220,164', f.x, f.y, f.size * 0.95, 0.7 * late);
    };
    s.flies = (c, W, H, U) => {
      const p = (s.time - 0.16) * SPREAD;
      if (p <= 0 || p > 1.7) return;
      c.save();
      c.beginPath();
      c.arc(from.x, from.y, p * U, 0, TAU);
      c.lineWidth = U * 0.02 * (1 - p / 1.7);
      c.strokeStyle = `rgba(255,190,150,${0.5 * (1 - p / 1.7)})`;
      c.stroke();
      c.restore();
    };
  }

  /* ---------- the bullfrog: open wide ---------- */
  // It breathes in, and goes on breathing in. Flies can hold their own against it, mostly, until a hand goes past and they lose their footing.
  const YAWN = 0.35, // how long it takes to open
    ROOM = 20, // how many it has room for
    TAKES = 0.56; // how often one lets go by itself
  function wide(s, t, done) {
    const q = star('bullfrog'),
      last = { x: V.ptr.x, y: V.ptr.y, on: false },
      wisps = Array.from({ length: V.W < 500 ? 14 : 22 }, () => ({ a: rnd(0, TAU), d: Math.random(), v: rnd(0.8, 1.3), bend: rnd(-0.5, 0.5) }));
    let n = 0,
      wind = 0,
      nextIn = YAWN + 0.25,
      shut = 0,
      burp = 0,
      kick = -9,
      loose = [];
    A.hold(t.time + 1.4);
    A.sfx('inhale', { secs: t.time });
    const mouth = () => V.mouthOf(q),
      size = () => Math.max(q.size * 0.2, V.U * 0.045);
    // Off its feet: vx, vy is which way it was pushed.
    function tip(f, vx = 0, vy = 0) {
      let L = f.loose;
      if (!L) {
        if (n + loose.length > ROOM + 6) return;
        L = f.loose = { f, x: f.x, y: f.y, vx: f.vx || 0, vy: f.vy || 0, a: f.rot || 0, w: rnd(5, 11) * (Math.random() < 0.5 ? -1 : 1), side: Math.random() < 0.5 ? -1 : 1, z: f.size, t: 0 };
        f.hung = f.perch = null;
        f.still = false;
        loose.push(L);
      }
      L.vx += vx;
      L.vy += vy;
      const v = Math.hypot(L.vx, L.vy),
        most = V.U * 1.5;
      if (v > most) {
        L.vx *= most / v;
        L.vy *= most / v;
      }
    }
    function drop(L) {
      const f = L.f;
      f.loose = null;
      f.size = L.z;
      f.vx = L.vx * 0.4;
      f.vy = L.vy * 0.4 + V.U * 0.1;
      f.wait = 0;
    }
    function eat(L) {
      const f = L.f,
        m = mouth();
      f.loose = null;
      if (f.special) {
        f.x = m.x;
        f.y = m.y - size();
        f.size = L.z;
        if (!odd(f, t.auto)) return drop(L);
        n++;
      }
      f.dead = true;
      n++;
      kick = V.t;
      A.sfx('bead', { i: n - 1, pan: panOf(m.x) });
      if (n % 5 === 0) A.sfx('glp', { big: true });
    }
    function push(dt) {
      const P = V.ptr,
        on = P.in && (P.mouse || P.down);
      if (on && last.on && wind > 0.3) {
        const vx = (P.x - last.x) / Math.max(dt, 0.008),
          vy = (P.y - last.y) / Math.max(dt, 0.008),
          v = Math.hypot(vx, vy),
          R = Math.max(34, V.U * 0.085);
        if (v > V.U * 0.12)
          for (const f of flies(true)) {
            // how near it went past
            const dx = P.x - last.x,
              dy = P.y - last.y,
              u = clamp(((f.x - last.x) * dx + (f.y - last.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
            if (Math.hypot(f.x - last.x - dx * u, f.y - last.y - dy * u) > R) continue;
            const k = Math.min(1, (V.U * 0.9) / v) * 0.55;
            tip(f, vx * k, vy * k);
          }
      }
      Object.assign(last, { x: P.x, y: P.y, on });
      if (P.down) P.wet = true; // a finger that is pushing is only a finger
    }
    s.gust = () => {
      // for whoever has only a keyboard
      const m = mouth();
      for (const f of flies()
        .filter(f => !f.loose)
        .sort((a, b) => away(a, m) - away(b, m))
        .slice(0, 2))
        tip(f);
    };
    s.step = dt => {
      const m = mouth(),
        r = size();
      V.lickBank = Math.min(V.lickBank, 0);
      if (!shut) {
        wind = soft(ramp(s.time, YAWN * 0.6, YAWN + 0.5));
        push(dt);
        if ((nextIn -= dt) < 0) {
          nextIn = TAKES;
          const f = nearest(flies().filter(f => !f.loose), m);
          if (f) tip(f);
        }
        for (const L of loose) {
          const f = L.f;
          if (f.dead || f.held || f.leaving) {
            L.done = true;
            f.loose = null;
            f.size = L.z;
            continue;
          }
          const dx = m.x - L.x,
            dy = m.y - L.y,
            d = Math.hypot(dx, dy) || 1,
            v = V.U * (0.4 + 0.75 * (1 - clamp(d / (V.U * 0.75), 0, 1))) * wind,
            side = L.side * 0.55 * clamp(d / (V.U * 0.4), 0, 1),
            k = towards(d < r * 2 ? 14 : 3.4, dt);
          L.t += dt;
          L.vx += (((dx - dy * side) / d) * v - L.vx) * k;
          L.vy += (((dy + dx * side) / d) * v - L.vy) * k;
          L.x += L.vx * dt;
          L.y += L.vy * dt;
          L.a += (V.calm ? 0.15 : 1) * L.w * dt;
          f.x = L.x;
          f.y = L.y;
          f.rot = L.a;
          f.size = L.z * clamp(d / (r * 2.2), 0.3, 1);
          if (d < r * 0.6) {
            L.done = true;
            eat(L);
          }
        }
        loose = loose.filter(L => !L.done);
        if (n >= ROOM || s.time > t.time) {
          shut = s.time;
          loose.forEach(drop);
          loose = [];
          A.sfx('snap', { pan: panOf(m.x) });
          q.sqv = 9;
          if (!V.calm) V.shake = Math.max(V.shake, 0.35);
        }
        return false;
      }
      wind = Math.max(0, wind - dt * 5);
      // It shuts its mouth. It thinks about it.
      if (!burp && s.time > shut + (V.calm ? 0.7 : 0.95)) {
        burp = s.time;
        const k = clamp(n / ROOM, 0.15, 1);
        A.sfx('burp', { k: 0.25 + 0.75 * k });
        if (!V.calm) V.shake = Math.max(V.shake, 0.7 * k);
        V.stir(k);
        for (let i = 0; i < 4 + Math.round(8 * k); i++)
          V.puffs.push({ x: m.x + rnd(-0.03, 0.03) * V.U, y: m.y, vx: rnd(-0.16, 0.16) * V.U, vy: -rnd(0.05, 0.2) * V.U, r: rnd(0.014, 0.026) * V.U * (1 + k), t: -i * 0.03, life: rnd(0.8, 1.3) });
        for (const f of flies())
          if (away(f, m) < V.U * 0.5) {
            const d = away(f, m) || 1;
            f.vx += ((f.x - m.x) / d) * V.U * 1.2 * k;
            f.vy += ((f.y - m.y) / d) * V.U * 0.8 * k;
          }
        for (const o of V.toads)
          if (!V.calm && here(o) && !V.NO_PAD[o.id]) {
            o.blown = 0.24 * k * Math.sign(o.x - q.x || 1) * (1 - 0.6 * clamp(away(o, q) / V.U, 0, 1));
            o.happy = 0.4;
          }
        done(clamp(n / ROOM, 0, 1));
      }
      return burp && s.time > burp + 0.9;
    };
    s.end = cut => {
      for (const L of loose) drop(L);
      if (cut) A.resume();
      A.sfx('still');
      done(clamp(n / ROOM, 0, 1));
    };
    s.pose = (o, p) => {
      if (o === q) {
        const k = soft(ramp(s.time, 0, YAWN));
        p.awake = true;
        if (!shut) {
          p.open = k;
          p.blink = 0;
          p.squash = -0.45 * k + (V.calm ? 0 : Math.sin(V.t * 31) * 0.03 * wind);
          p.look = { x: 0, y: -0.5 };
          p.full = Math.min(7, Math.floor(n / 3));
          return;
        }
        const u = s.time - shut;
        p.open = burp ? 0.5 + 0.5 * Math.sin(ramp(s.time, burp, burp + 0.5) * Math.PI) : 0;
        if (burp && s.time > burp + 0.5) p.open = 0;
        p.cheeks = burp ? 0 : 0.95;
        p.full = burp ? 3 : 7;
        // to the left, to the right, and up
        p.look = u < 0.3 ? { x: 0, y: 0 } : u < 0.52 ? { x: -1, y: 0.1 } : u < 0.74 ? { x: 1, y: 0.1 } : { x: 0, y: -0.8 };
        p.blink = burp && s.time < burp + 0.45 ? 1 : u < 0.14 ? 1 : 0;
        p.squash = burp ? 0.1 : 0.35;
        return;
      }
      if (wind <= 0 || V.calm) return;
      p.lean = (p.lean || 0) + clamp((q.x - o.x) / V.U, -0.7, 0.7) * 0.24 * wind * (1 + 0.12 * Math.sin(V.t * 9 + o.x));
      if (o.hero && p.hats && p.hats.length) p.lift = (5 + 3 * Math.sin(V.t * 21)) * wind;
    };
    s.flies = (c, W, H, U) => {
      const m = mouth(),
        r = size();
      if (wind > 0.02) {
        // you cannot see the wind, only what is in it
        c.beginPath();
        for (const w of wisps) {
          w.d -= (V.calm ? 0.4 : 0.9) * w.v * 0.016;
          if (w.d < 0.04) Object.assign(w, { a: rnd(0, TAU), d: rnd(0.75, 1), bend: rnd(-0.5, 0.5) });
          const at = d => {
            const a = w.a + w.bend * d * 2.2,
              R = r * 0.6 + d * d * U * 0.62;
            return [m.x + Math.cos(a) * R * 1.2, m.y + Math.sin(a) * R * 0.8];
          };
          const l = 0.09 + 0.1 * (1 - w.d),
            [x0, y0] = at(w.d),
            [x1, y1] = at(Math.min(1, w.d + l / 2)),
            [x2, y2] = at(Math.min(1, w.d + l));
          c.moveTo(x0, y0);
          c.quadraticCurveTo(x1, y1, x2, y2);
        }
        c.lineCap = 'round';
        c.lineWidth = Math.max(1.6, U * 0.0042);
        c.strokeStyle = `rgba(240,250,246,${0.5 * wind})`;
        c.stroke();
      }
    };
    s.front = (c, W, H, U) => {
      if (!n || (burp && s.time > burp + 0.1)) return;
      const m = mouth(),
        z = U * (0.055 + 0.03 * Math.min(1, n / ROOM)) * (1 + 0.3 * Math.max(0, 1 - (V.t - kick) / 0.12));
      V.text(c, m.x, Math.max(V.hudH + z, q.y - q.size * 1.08), String(n), z, n >= ROOM ? GOLD : CREAM);
    };
  }
  if (root.addEventListener)
    root.addEventListener(
      'keydown',
      e => {
        const s = e.code === 'Space' && showing('bullfrog');
        if (s && !document.querySelector('dialog') && !e.target.matches('input,textarea,select,button')) s.gust();
      },
      true
    );

  /* ---------- the dart frog: contagious ---------- */
  // Your tongue has gone blue. Whatever you catch passes it on to the nearest one, and that one does the same, and so on for a dozen of them.
  const REACH = 0.25, // how close they have to be
    MOST = 12,
    STEP = 0.042; // a dozen in half a second
  const BLUE = { edge: '#17418a', mid: '#3f9cf0', core: 'rgba(214,240,255,.8)', wet: 'rgba(240,250,255,.95)', k: 1.12 };
  let game = null,
    byHand = false, // you have caught something in this frame, and not only your tongue has
    mine = false;
  function wire() {
    game = TE.game;
    game.on('catch', () => {
      if (!mine) byHand = true;
    });
  }
  function contagious(s, t, done) {
    const q = star('dart');
    let chains = [],
      sparks = [],
      coming = [],
      best = 0;
    const time = () => S().buffs.catching || 0;
    A.sfx('catching');
    s.infect = (p, by) => {
      if (chains.length > 14) return;
      chains.push({ n: 0, sum: 0, next: STEP, at: [{ x: p.x, y: p.y }], x: p.x, y: p.y, t: 0, by, over: 0 });
    };
    // it begins with somebody who has done nothing wrong
    const E = eyesOf(q),
      p0 = { x: (E[0].x + E[1].x) / 2, y: E[0].y };
    function pass(ch) {
      let to = null,
        from = null,
        far = (ch.n ? REACH : 0.6) * V.U;
      for (const f of V.flies) {
        if (!V.plain(f) || f.grow < 0.6 || f.x < 4 || f.x > V.W - 4) continue;
        for (const p of ch.at) {
          const d = Math.hypot(f.x - p.x, f.y - p.y) * (p === ch.at[ch.at.length - 1] ? 0.7 : 1); // it would rather go on than back
          if (d < far) {
            far = d;
            to = f;
            from = p;
          }
        }
      }
      if (!to) return false;
      let r = { n: 0 };
      if (!t.auto) {
        mine = true;
        r = TE.game.catchFly('fly', undefined, to.daze ? 2 : to.still ? 1 : 0, true) || r;
        mine = false;
      }
      to.dead = true;
      ch.n++;
      ch.sum += r.n;
      ch.t = 0;
      ch.x = to.x;
      ch.y = to.y;
      ch.at.push({ x: to.x, y: to.y });
      sparks.push({ x0: from.x, y0: from.y, x1: to.x, y1: to.y, t: 0, s: Math.random() * 9 });
      if (coming.length < 60) coming.push({ id: to.look || to.type, x: to.x, y: to.y, z: to.size * to.grow, t: -0.09, life: 0.3 + (away(to, V.hero) / V.U) * 0.22, seed: to.t, bend: rnd(-0.22, 0.22), last: ch });
      A.sfx('spark', { n: ch.n, pan: panOf(to.x) });
      return true;
    }
    s.step = dt => {
      if (!s.gave && s.time > 0.45) {
        s.gave = true;
        s.infect(p0, true);
      }
      if (byHand) {
        for (const g of V.tongues)
          if (g.q.hero && g.hit) {
            for (let i = g.given || 0; i < g.load.length; i++) s.infect(g.load[i]);
            g.given = g.load.length;
          }
      } else for (const g of V.tongues) if (g.q.hero) g.given = g.load.length;
      const w = V.whip;
      if (w) {
        for (let i = w.given || 0; i < w.on.length; i++) if (!w.on[i].paid) s.infect(w.on[i]);
        w.given = w.on.length;
      }
      for (const ch of chains) {
        ch.t += dt;
        if (ch.over) {
          ch.over += dt;
          continue;
        }
        ch.next -= dt;
        while (ch.next <= 0 && !ch.over) {
          ch.next += STEP;
          if (ch.n >= MOST || !pass(ch)) {
            ch.over = 0.001;
            best = Math.max(best, ch.n);
          }
        }
      }
      chains = chains.filter(ch => ch.over < 0.8 && (ch.n || !ch.over));
      for (const p of sparks) p.t += dt;
      sparks = sparks.filter(p => p.t < 0.2);
      let home = false;
      for (const f of coming) {
        f.t += dt;
        if (f.t > f.life - 0.12) V.hero.busy = Math.max(V.hero.busy, 0.06);
        if (f.t < f.life) continue;
        f.done = home = true;
      }
      if (home) {
        coming = coming.filter(f => !f.done);
        if (!(V.hero.gulp > 0.4)) V.hero.gulp = 1;
        V.hero.sqv += 1.5;
        A.sfx('glp');
        TE.game.emit('swallow');
      }
      return time() <= 0 && s.time > 0.3 && !chains.length && !coming.length;
    };
    s.end = () => {
      A.sfx('cured');
      done(0.5);
    };
    s.pose = (o, p) => {
      if (o === q) {
        const k = Math.sin(clamp(s.time / 0.7, 0, 1) * Math.PI);
        p.glow = Math.max(p.glow || 0, 0.4 * k);
        p.awake = true;
        if (!V.calm) p.squash = (p.squash || 0) + 0.5 * Math.sin(clamp(s.time / 0.5, 0, 1) * TAU) * (1 - ramp(s.time, 0.3, 0.6));
      } else if (o.hero && time() > 0) p.tongue = BLUE.mid;
    };
    // who would have it from whom
    s.middle = (c, W, H, U) => {
      const k = Math.min(1, time()) * ramp(s.time, 0.4, 0.9);
      if (k <= 0) return;
      const list = V.flies.filter(f => V.plain(f) && f.grow > 0.6);
      c.beginPath();
      for (let i = 0; i < list.length; i++) {
        let a = null,
          ad = REACH * 0.8 * U;
        for (let j = 0; j < list.length; j++) {
          if (i === j) continue;
          const d = away(list[i], list[j]);
          if (d < ad) {
            ad = d;
            a = list[j];
          }
        }
        if (!a) continue;
        c.moveTo(list[i].x, list[i].y);
        c.lineTo(a.x, a.y);
      }
      c.lineWidth = Math.max(1.2, U * 0.003);
      c.strokeStyle = `rgba(120,200,255,${0.5 * k})`;
      c.stroke();
    };
    s.flies = (c, W, H, U) => {
      if (sparks.length) {
        // the way it went, never quite straight
        for (const [w, col] of [
          [0.016, 'rgba(23,65,138,.55)'],
          [0.0085, '#7cc8ff'],
          [0.0035, '#ffffff']
        ]) {
          c.beginPath();
          for (const p of sparks) {
            const k = ramp(p.t, 0, 0.035),
              a = p.t < 0.1 ? 1 : 1 - ramp(p.t, 0.1, 0.2);
            if (a < 0.3 && w < 0.008) continue;
            const dx = p.x1 - p.x0,
              dy = p.y1 - p.y0;
            c.moveTo(p.x0, p.y0);
            for (let i = 1; i < 5; i++) {
              const u = (i / 5) * k,
                j = V.calm ? 0 : Math.sin(p.s * 7 + i * 2.6 + Math.floor(p.t * 45) * 1.7) * 0.13 * a;
              c.lineTo(p.x0 + dx * u - dy * j, p.y0 + dy * u + dx * j);
            }
            c.lineTo(p.x0 + dx * k, p.y0 + dy * k);
          }
          c.lineCap = c.lineJoin = 'round';
          c.lineWidth = U * w;
          c.strokeStyle = col;
          c.stroke();
        }
      }
      const m = coming.length && V.mouthOf(V.hero);
      for (const f of coming) {
        const u = clamp(f.t / f.life, 0, 1),
          e = u * u * (1.6 - 0.6 * u),
          x = lerp(f.x, m.x, e) - (m.y - f.y) * f.bend * Math.sin(e * Math.PI),
          y = lerp(f.y, m.y, e) + (m.x - f.x) * f.bend * Math.sin(e * Math.PI);
        shine(c, '90,180,255', x, y, f.z * 1.15, 0.8 * (1 - 0.4 * u));
        drawFly(c, f.id, x, y, f.z * (1 - 0.45 * e), V.t + f.seed, f.t < 0 ? 0 : u * 5 * Math.sign(f.bend), f.t < 0 ? 0.5 : undefined);
      }
    };
    s.front = (c, W, H, U) => {
      for (const ch of chains) {
        if (!ch.n || !ch.sum) continue;
        const a = 1 - ramp(ch.over, 0.5, 0.8),
          z = U * (0.034 + 0.0026 * ch.n) * (1 + 0.25 * Math.max(0, 1 - ch.t / 0.09));
        c.globalAlpha = a;
        V.text(c, clamp(ch.x, 40, W - 70), Math.max(V.hudH + z, ch.y - U * 0.045 - ch.over * U * 0.05), '+' + TE.fmt(ch.sum), z, ch.n >= MOST ? GOLD : '#d9efff');
      }
      c.globalAlpha = 1;
    };
  }
  V.join('step', () => {
    if (game !== TE.game) wire();
    byHand = false;
  });
  const ink = V.ink;
  V.ink = q => (ink && ink(q)) || (q.hero && S().buffs.catching > 0 && showing('dart') ? BLUE : null);
  V.join('number', o => {
    if (S().buffs.stare > 0) Object.assign(o, { size: o.size * 1.2, col: GOLD });
  });
  // How long there is left burns down round wherever you are looking (powers.js).
  const nothing = { step() {} };
  Object.assign(TE.powers.SHOW, { stare: { ...nothing, fuse: '#ff6a4d' }, catching: { ...nothing, fuse: '#6cc0ff' } });

  /* ---------- the small ones ---------- */
  // A hundred of a kind, and now and then a few of them do it for no reason. It has been paid already, and acts.js says how much.
  const small = {
    common() {
      const list = ours('common').filter(able),
        b = A.next(0.4, 4);
      for (const q of list) V.after(0.02, () => ((q.sqv = 11), (q.aimAt = { x: q.x, y: 0, t: V.t + b.wait })));
      V.after(b.wait - 0.07, () => {
        for (const q of list) if (able(q)) V.strike(q);
        A.sfx('slap');
      });
    },
    peeper() {
      const list = ours('peeper');
      let b = A.next(0.2, 2);
      TUNE.slice(4).forEach((g, i) => {
        const wait = b.wait + i * A.BEAT * 2;
        A.sfx('pipe', { at: b.at + i * A.BEAT * 2, g: g[0], pan: 0.3 });
        V.after(wait, () => {
          for (const q of list) {
            q.puffTo = 1;
            q.puffT = 0.16;
            if (!V.calm) V.hop(q, 0.3 + 0.1 * i);
          }
        });
      });
    },
    redeye() {
      const list = ours('redeye');
      if (!list.length) return;
      const s = { kind: 'glance', time: 0 },
        had = [];
      s.step = () => {
        for (const q of list)
          for (const f of flies())
            if (!f.hung && had.length < 9 && away(f, q) < V.U * 0.3) {
              had.push(f);
              f.hung = { x: f.x, y: f.y, t: f.t, rot: f.rot };
            }
        for (const f of had) if (!f.dead && !f.held && !f.loose && f.hung) Object.assign(f, { x: f.hung.x, y: f.hung.y, t: f.hung.t, rot: f.hung.rot, vx: 0, vy: 0 });
        return s.time > 1.3;
      };
      s.pose = (q, p) => list.includes(q) && ((p.wide = 1), (p.blink = 0));
      s.end = () => had.forEach(f => (f.hung = null));
      A.sfx('hang', { n: 3 });
      shows.push(s);
    },
    bullfrog() {
      const q = pick(ours('bullfrog'));
      if (!q) return;
      const m = V.mouthOf(q),
        s = { kind: 'sip', time: 0 },
        list = flies()
          .filter(f => !f.hung && !f.loose)
          .sort((a, b) => away(a, m) - away(b, m))
          .slice(0, 3)
          .map((f, i) => ({ f, x: f.x, y: f.y, z: f.size, at: 0.25 + i * 0.14 }));
      for (const L of list) L.f.held = true;
      s.step = () => {
        for (const L of list) {
          const u = ramp(s.time, L.at, L.at + 0.5),
            e = u * u;
          Object.assign(L.f, { x: lerp(L.x, m.x, e), y: lerp(L.y, m.y, e) + Math.sin(u * 9) * V.U * 0.006, rot: u * 7, size: L.z * (1 - 0.6 * e) });
          if (u >= 1) L.f.dead = true;
        }
        return s.time > 1.5;
      };
      s.end = () => list.forEach(L => (L.f.dead = true));
      s.pose = (o, p) => {
        if (o !== q) return;
        p.open = Math.sin(ramp(s.time, 0, 1.1) * Math.PI) > 0.2 ? 1 : 0;
        if (s.time > 1.1) p.cheeks = 0.8;
      };
      A.sfx('sip');
      shows.push(s);
    },
    dart() {
      const q = pick(ours('dart').filter(able));
      if (!q) return;
      V.strike(q);
      A.sfx('spark', { n: 1 });
    }
  };

  /* ---------- the buttons ---------- */
  // In a circle of radius r around (0, 0). Everything below is drawn as if r were 24.
  const icon = paint => (c, r) => {
    c.save();
    c.scale(r / 24, r / 24);
    c.lineCap = c.lineJoin = 'round';
    paint(c);
    c.restore();
  };
  const bug = (c, x, y, z, rot = 0) => drawFly(c, 'fly', x, y, z, 0, rot, 0.35);
  const icons = {
    common: icon(c => {
      for (const [w, col] of [
        [5.4, '#a82a4c'],
        [3.2, '#ff6d8a']
      ]) {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.52;
          c.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
          c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8);
        }
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      bug(c, 0, 0, 25);
    }),
    peeper: icon(c => {
      hoop(c, 0, 0, 18, 1.6, CREAM, 0.6);
      hoop(c, 0, 0, 12, 2, CREAM, 0.85);
      hoop(c, 0, 0, 6.4, 2.6, GOLD);
    }),
    redeye: icon(c => {
      oval(c, 0, 0, 16.5, 16.5);
      c.fillStyle = '#17502a';
      c.fill();
      oval(c, 0, 0, 13.6, 13.6);
      c.fillStyle = '#e4362f';
      c.fill();
      oval(c, 0, 0, 3, 10.4);
      c.fillStyle = '#1b0a0c';
      c.fill();
      oval(c, 4.6, -5.4, 2.9, 2.6);
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.fill();
    }),
    bullfrog: icon(c => {
      oval(c, 0, 2, 15.5, 12.4);
      c.fillStyle = '#33401a';
      c.fill();
      oval(c, 0, 2.4, 12.8, 9.8);
      c.fillStyle = '#7d1f35';
      c.fill();
      bug(c, 1, 1, 15, 0.5);
    }),
    dart: icon(c => {
      for (const [w, col] of [
        [6, '#17418a'],
        [3, '#8fd2ff']
      ]) {
        c.beginPath();
        c.moveTo(-13, 9);
        c.lineTo(-5, 1);
        c.lineTo(-1, 6);
        c.lineTo(8, -3);
        c.lineTo(13, -9);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      bug(c, -12, 9, 13);
      bug(c, 0, 2, 15);
      bug(c, 12, -9, 17);
    })
  };

  /* ---------- sounds ---------- */
  const at = d => hz(degree(d) + 24); // the d-th note, from the D above middle C at 5
  let blowing = null; // the long breath, for as long as it lasts
  Object.assign(A.SFX, {
    // Forty of them, through the nose.
    gasp(d, t, o) {
      const k = (o.secs || 0.7) * 1000;
      for (let i = 0; i < 7; i++) grit(out(d, (i / 3 - 1) * 0.8, t), t + i * 0.022, { f: 380 + i * 45, f1: 1300 + i * 170, q: 0.9, a: k * (0.55 - i * 0.03), d: 70, l: 0.075 });
    },
    // They leave together, and they get there together. out: how long they are on their way. n: how many flies.
    forty(d, t, o) {
      const z = t + (o.out || OUT),
        n = o.n || 0;
      grit(d, t, { f: 520, f1: 3600, q: 1, a: (o.out || OUT) * 900, d: 30, l: 0.5 });
      for (let i = 0; i < 6; i++) hit(out(d, (i / 2.5 - 1) * 0.8, t), t + i * 0.004, { f: [[0, 400 + i * 30], [16, 800 + i * 40]], a: 1, d: 34, l: 0.08 });
      grit(d, z, { f: 3400, f1: 900, q: 0.7, a: 0.4, d: 85, l: 0.85 });
      hit(d, z, { type: 'triangle', f: [[0, 420], [20, 180], [240, 140]], a: 1, h: 14, d: 300, l: 0.5 });
      hit(d, z, { f: [[0, 170], [110, 52]], a: 2, h: 30, d: 360, l: 0.55 });
      const c = triad();
      [c[0], c[2], c[0] + 5, c[1] + 5, c[2] + 5, c[0] + 10].forEach((g, i) => hit(d, z + 0.004 + i * 0.002, { type: 'triangle', f: at(g), a: 2, h: 20, d: 620, l: 0.12 }));
      for (let i = 0; i < Math.min(18, n); i++) {
        const x = at(5 + Math.floor(Math.random() * 9));
        hit(out(d, rnd(-0.8, 0.8), t), z + 0.012 + i * 0.011, { f: [[0, x * 1.8], [12, x]], a: 1, d: 70, l: 0.1 });
      }
      A.duck(0.2, 0.7);
    },
    patter(d, t, o) {
      const f = at(10 + ((o.n * 3) % 7));
      hit(d, t, { f: [[0, f * 0.7], [18, f]], a: 1, d: 70, l: 0.09 });
    },
    // Two bars' notice: somebody has cleared their throat.
    ahem(d, t, o) {
      for (const k of [0, 1]) {
        hit(d, t + k * o.gap, { type: 'triangle', f: [[0, 900], [12, 620]], a: 0.6, d: 60, l: 0.2 });
        grit(d, t + k * o.gap, { f: 2200, q: 1.4, a: 0.4, d: 16, l: 0.16 });
      }
    },
    // One beat of it. The tune is there whatever you do, and then everybody who has come in so far.
    encore(d, t, o) {
      const q = o.gap / 4,
        i = o.i,
        thin = 1 / Math.sqrt(1 + o.crew.length * 0.16);
      TUNE[i].forEach((g, j) => {
        VOICES.peeper(d, t + j * 2 * q, degree(g) - 12, j ? 1 : 1.6);
        hit(d, t + j * 2 * q, { type: 'triangle', f: at(g) / 2, a: 4, h: 20, d: j ? 130 : 260, l: j ? 0.06 : 0.12 });
      });
      for (const id of o.crew) {
        const P = CREW[id];
        if (!P || (P.every && i % P.every && i < BEATS - 1)) continue;
        for (const k of i === BEATS - 1 ? [0] : P.on)
          VOICES[id](out(d, P.pan, t), t + k * q, degree(P.arp ? P.arp[k] : ROOTS[i] + P.up), P.v * thin * Math.sqrt(A.even(id)) * 0.9);
      }
      if (i < BEATS - 1) return;
      const c = triad();
      [c[0], c[1] + 5, c[2] + 5, c[0] + 10, c[1] + 10]
        .slice(0, 3 + Math.round(o.crew.length / 3))
        .forEach((g, j) => hit(d, t + j * 0.012, { type: 'triangle', f: at(g), a: 4, h: 60, d: 1100, l: 0.13 }));
    },
    // Somebody else has come in.
    joins(d, t, o) {
      const f = at(4 + o.n);
      if (o.id) VOICES[o.id](d, t, degree(CREW[o.id].arp ? 7 : CREW[o.id].up), 0.9 * Math.sqrt(A.even(o.id)));
      hit(d, t, { type: 'triangle', f, a: 1, d: 190, l: 0.2 });
      hit(d, t, { f: f * 2, a: 1, d: 110, l: 0.06 });
      if (o.last) [0, 2, 4].forEach((g, i) => hit(d, t + 0.03 + i * 0.05, { f: at(10 + g) * 2, a: 2, d: 500, l: 0.07 }));
    },
    pipe(d, t, o) {
      VOICES.peeper(d, t, degree(o.g), 1);
    },
    // Two eyes open, and a hand is laid on the strings.
    stare(d, t) {
      grit(d, t, { f: 3000, f1: 160, q: 0.8, a: 2, d: 420, l: 0.3 });
      for (const [k, l] of [[1, 0.24], [1.006, 0.2], [1.5, 0.08], [2.01, 0.05]]) hit(d, t + 0.05, { f: hz(12) * k, a: 30, h: 260, d: 1900, l });
      hit(d, t + 0.05, { f: at(15), a: 2, d: 900, l: 0.05 });
    },
    // One more that has stopped where it was.
    hang(d, t, o) {
      const f = at(12 + ((o.n || 0) % 6));
      hit(d, t, { f, a: 1, d: 130, l: 0.045 });
      hit(d, t, { f: f * 2.76, a: 1, d: 50, l: 0.018 });
    },
    // The only other thing there is to hear.
    hush(d, t, o) {
      for (const [a, v] of [[0, 1], [0.19, 0.7]]) hit(d, t + a, { f: [[0, 82], [70, 50]], a: 6, d: 170, l: 0.34 * v * (o.k || 1) });
    },
    blink(d, t) {
      grit(d, t, { f: 260, f1: 2400, q: 0.8, a: 160, d: 90, l: 0.22 });
      hit(d, t, { f: [[0, at(5) * 0.7], [90, at(5)]], a: 20, d: 260, l: 0.1 });
    },
    // In, and in, and in.
    inhale(d, t, o) {
      const c = A.ctx,
        g = (blowing = c.createGain()),
        k = o.secs || 6;
      g.connect(d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(1, t + 0.7);
      g.gain.setValueAtTime(1, t + k);
      g.gain.linearRampToValueAtTime(0.0001, t + k + 0.12);
      grit(g, t, { f: 240, f1: 880, q: 0.8, a: 700, h: k * 1000 - 700, d: 200, l: 0.4 });
      grit(g, t, { f: 900, f1: 2300, q: 2.4, a: 1200, h: k * 1000 - 1200, d: 200, l: 0.1 });
      hit(g, t, { f: [[0, 58], [k * 1000, 92]], a: 500, h: k * 1000 - 500, d: 200, l: 0.12 });
    },
    still(d, t) {
      if (blowing) blowing.gain.cancelScheduledValues(t);
      if (blowing) blowing.gain.setTargetAtTime(0.0001, t, 0.03);
      blowing = null;
    },
    // And shut.
    snap(d, t) {
      A.SFX.still(d, t);
      hit(d, t, { f: [[0, 210], [70, 66]], a: 1, h: 14, d: 200, l: 0.6 });
      hit(d, t, { type: 'triangle', f: [[0, 520], [22, 210]], a: 1, d: 110, l: 0.34 });
      grit(d, t, { f: 1500, f1: 500, q: 0.8, a: 0.4, d: 60, l: 0.5 });
    },
    sip(d, t) {
      grit(d, t, { f: 420, f1: 1700, q: 1.6, a: 700, d: 160, l: 0.12 });
    },
    // Something you would rather not have touched.
    catching(d, t) {
      [5, 6, 8, 9, 11].forEach((g, i) => hit(d, t + i * 0.05, { type: 'triangle', f: [[0, at(g) * 1.06], [30, at(g)]], a: 1, d: 260, l: 0.13 }));
      grit(d, t + 0.1, { type: 'highpass', f: 5200, q: 0.7, a: 120, d: 260, l: 0.08 });
    },
    // One more has it. n: how many that makes.
    spark(d, t, o) {
      const f = at(5 + Math.min(12, o.n || 0));
      hit(d, t, { type: 'triangle', f: [[0, f * 1.7], [9, f]], a: 0.6, d: 85, l: 0.17 });
      hit(d, t, { type: 'square', f: [[0, f * 3], [12, f * 2]], a: 0.5, d: 26, l: 0.03 });
      grit(d, t, { type: 'highpass', f: 5600, q: 0.7, a: 0.4, d: 16, l: 0.14 });
    },
    cured(d, t) {
      [9, 7, 5].forEach((g, i) => hit(d, t + i * 0.07, { type: 'triangle', f: at(g), a: 2, d: 220, l: 0.09 }));
    }
  });

  const CASTS = { common: together, peeper: encore, redeye: stare, bullfrog: wide, dart: contagious };
  for (const id in CASTS) TE.acts.add('giga.' + id, { cast: act(id, CASTS[id]), small: small[id], icon: icons[id] });
  // for looking at them
  TE.actsA = { shows, encore: () => showing('peeper') };
})(typeof window !== 'undefined' ? window : globalThis);
