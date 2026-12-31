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
    { hit, grit, hz, degree, triad, out, VOICES } = A.kit;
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
  // What is on just now, one of each sort: { step(dt), and perhaps end(cut), pose(q, p), tap(about), and a layer or two to paint on }.
  // time is how long it has been on. A step that says true was the last one.
  const shows = [];
  const gone = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on),
    showing = kind => shows.find(s => s.kind === kind);
  const act = (kind, make) => (t, done) => {
    if (gone()) return done(0.5);
    // Nobody does the same thing twice at once. If it is still taking its bow when it is asked again (the clawed frog does that), that was the bow.
    const last = showing(kind);
    if (last) over(last, true);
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
  // One that is not in the pond's own list, with all that anybody asks of those who are.
  const somebody = (id, x, y, size) => ({
    ...{ id, giga: true, x, y, size, u: x / V.W, v: 0, seed: 1, hats: [], look: { x: 0, y: 0 }, aim: { x: 0, y: 0 } },
    ...{ lean: 0, dx: 0, dip: 0, hop: 0, dropY: 0, sq: 0, sqv: 0, breath: 0, blink: 0, busy: 0 },
    ...{ strike: 0, gape: 0, aimed: 0, aimA: 0, nod: 0 } // how it goes for a fly
  });
  // The giga frog of a kind, wherever it is sitting (giants.js). If there is none to be seen, it is you.
  function star(kind) {
    const G = TE.giants || {},
      q = G.of && G.of(kind);
    if (q || !G.all || !G.seat) return q || V.hero;
    const all = G.all(),
      i = all.indexOf(kind);
    if (i < 0) return V.hero;
    const { x, y, z } = G.seat(i, all.length);
    return somebody(kind, x, y, z);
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
  // A fly that hangs where it is: it is moved like all the others, and then put back.
  const hang = f => (f.hung = { x: f.x, y: f.y, t: f.t, rot: f.rot });
  function hold(f, dt) {
    const h = f.hung;
    f.t = h.t; // not even its wings
    if (f.still) return void (f.stay += dt); // it is sitting on somebody, who may move
    f.x = h.x;
    f.y = h.y;
    f.rot = h.rot;
    f.vx = f.vy = 0;
  }
  function letGo(f) {
    f.hung = null;
    if (f.see) f.flee = f.see = 0;
    if (f.dead || f.held || f.loose) return;
    f.wait = 0;
    f.vx = rnd(-0.3, 0.3) * V.U;
    f.vy = rnd(-0.3, 0.12) * V.U;
  }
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
  const TENS = 'ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty',
    WORD = ('none one two three four five six seven eight nine ' + TENS).split(' '),
    word = n => WORD[n] || String(n);

  /* ---------- paper ---------- */
  // Something painted once, and stamped from then on.
  const sheets = TE.lost.keep(new Map());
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
  // The same, but round something, and not on it: an eye keeps its pupil.
  const halo = rgb =>
    sheet('halo' + rgb, 96, 96, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0.1, `rgba(${rgb},0)`);
      g.addColorStop(0.42, `rgba(${rgb},.95)`);
      g.addColorStop(0.62, `rgba(${rgb},.32)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    });
  const shine = (c, rgb, x, y, r, a, of = glow) => {
    c.globalAlpha = a;
    c.drawImage(of(rgb), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
  };
  // Something over the whole pond, with a hole in it where you are: you keep your own colours, and so does whatever is painted of you later on
  // (your tongue, and the lip in front of it). It is painted small, drawn large, and painted again only if anybody has moved.
  //   paint(g, w, h, at): at(x, y, r) is a place in the pond, in there
  const veils = TE.lost.keep(new Map());
  function veil(c, W, H, name, sig, paint) {
    const k = 160 / Math.max(W, H),
      at = (x, y, r) => [(x + 20) * k, (y + 20) * k, r * k],
      you = V.hero,
      hole = at(you.x, you.y - you.size * 0.55, you.size).map(Math.round),
      w = Math.ceil((W + 40) * k),
      h = Math.ceil((H + 40) * k),
      key = [sig, w, h, ...hole].join('|');
    let v = veils.get(name);
    if (!v) veils.set(name, (v = { cv: document.createElement('canvas') }));
    if (v.key !== key) {
      v.key = key;
      Object.assign(v.cv, { width: w, height: h });
      const g = v.cv.getContext('2d'),
        [x, y, r] = hole,
        soft = g.createRadialGradient(x, y, r * 0.45, x, y, r);
      paint(g, w, h, at);
      soft.addColorStop(0, '#000');
      soft.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = soft;
      g.fillRect(0, 0, w, h);
    }
    c.drawImage(v.cv, -20, -20, W + 40, H + 40);
  }
  // It gets dark, except round one place, and round you.
  function spotlight(c, x, y, r, a, W, H) {
    if (a <= 0 || TE.paperActs1.spot(c, x, y, r, a, W, H)) return;
    const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24;
    c.globalAlpha = a;
    veil(c, W, H, 'dark', [x, y, r].map(v => Math.round(v / 6)).join(), (g, w, h, at) => {
      const [X, Y, R] = at(x, y, r),
        v = g.createRadialGradient(X, Y, R, X, Y, at(0, 0, far)[2]);
      v.addColorStop(0, 'rgba(4,26,36,0)');
      v.addColorStop(0.4, 'rgba(4,26,36,.8)');
      v.addColorStop(1, 'rgba(4,26,36,1)');
      g.fillStyle = v;
      g.fillRect(0, 0, w, h);
    });
    c.globalAlpha = 1;
  }
  // It gets red round one place.
  function redden(c, x, y, r, a) {
    if (a <= 0) return;
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = a;
    c.drawImage(glow('196,70,58'), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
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
  // A quaver, for whoever has the sound off. It is 48 wide and 60 high.
  function note(c, col) {
    c.lineCap = c.lineJoin = 'round';
    for (const [w, ink] of [
      [11, INK],
      [4.6, col]
    ]) {
      c.strokeStyle = c.fillStyle = ink;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(24.5, 43);
      c.lineTo(24.5, 11);
      c.quadraticCurveTo(29, 21, 39, 25);
      c.stroke();
      c.lineWidth = w - 4;
      c.beginPath();
      c.ellipse(16, 45, 9.5, 7.2, -0.35, 0, TAU);
      c.fill();
      c.stroke();
    }
  }
  const quaver = col => sheet('quaver' + col, 96, 120, c => (c.scale(2, 2), note(c, col)));
  // A circle in two strokes: the dark one underneath, and the one you are meant to see.
  function hoop(c, x, y, r, w, col, a = 1) {
    if (r <= 0 || a <= 0 || TE.paperActs1.hoop(c, x, y, r, w, col, a)) return;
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

  /* ---------- what can be seen of a song ---------- */
  let notes = [];
  function sing(q, big) {
    if (notes.length > 40) return;
    const m = V.mouthOf(q);
    notes.push({ x: m.x, y: m.y - q.size * 0.2, t: 0, z: V.U * (big ? 0.08 : 0.05), side: Math.random() < 0.5 ? -1 : 1, col: big ? GOLD : CREAM });
  }
  // Somebody joins in. k: how gladly.
  function cheer(q, k = 1) {
    q.puffTo = 1;
    q.puffT = 0.18;
    if (!V.calm) V.hop(q, 0.34 * k);
  }
  V.join('step', dt => {
    if (!notes.length) return;
    for (const n of notes) n.t += dt;
    if (notes[0].t > 1.1 || gone()) notes = gone() ? [] : notes.filter(n => n.t < 1.1);
  });
  V.join('front', (c, W, H, U) => {
    for (const n of notes) {
      const u = n.t / 1.1,
        z = n.z * (0.6 + 0.4 * eOut(Math.min(1, u * 6)));
      if (TE.paperActs1.quaver(c, n, u, n.col === GOLD, U)) continue;
      c.globalAlpha = 1 - ramp(u, 0.55, 1);
      c.drawImage(quaver(n.col), n.x + n.side * U * (0.015 + 0.02 * Math.sin(u * 7)) - z * 0.4, n.y - U * 0.17 * eOut(u) - z, z * 0.8, z);
    }
    c.globalAlpha = 1;
  });

  /* ---------- wind ---------- */
  // On its way into somebody's mouth. You cannot see it, only what is in it: round and round and in, like water down a drain.
  let X = 0,
    Y = 0; // where the last at() was, so that nobody has to make a pair of numbers a thousand times a second
  // many: how many lines of it, far: from how far away, above: only from up there, if there is somebody sitting in front.
  function breeze(many, far, above) {
    const from = () => (above ? rnd(-2.9, -1.5) : rnd(0, TAU)),
      wisps = Array.from({ length: many }, () => ({ a: from(), d: Math.random(), v: rnd(0.8, 1.3), t: V.t }));
    let m = null,
      r = 0;
    const at = (w, d) => {
      const a = w.a + 1.5 * Math.sqrt(d),
        R = r * 0.7 + Math.pow(d, 1.5) * V.U * far;
      X = m.x + Math.cos(a) * R * 1.3;
      Y = m.y + Math.sin(a) * R * 0.85;
    };
    // to: whose mouth, size: how large it is, k: how hard it blows, loose: whatever is being blown about, with where it was a moment ago
    return (c, to, size, k, loose = []) => {
      if (k < 0.02) return;
      m = to;
      r = size;
      const way = new Path2D();
      for (const w of wisps) {
        w.d -= (V.calm ? 0.3 : 0.75) * w.v * (V.t - w.t);
        w.t = V.t;
        if (w.d < 0) Object.assign(w, { a: from(), d: rnd(0.45, 1) });
        const l = Math.min(0.24, (1.06 - w.d) * 0.7);
        at(w, w.d);
        way.moveTo(X, Y);
        for (let i = 1; i < 7; i++) {
          at(w, w.d + (l * i) / 6);
          way.lineTo(X, Y);
        }
      }
      for (const L of loose) {
        way.moveTo(L.x, L.y);
        way.lineTo(L.px, L.py);
      }
      if (TE.paperActs1.breeze(c, wisps, (w, d) => (at(w, d), [X, Y]), loose, k, V.U)) return;
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = Math.max(4, V.U * 0.0105);
      c.strokeStyle = `rgba(13,58,53,${0.32 * k})`;
      c.stroke(way);
      c.lineWidth = Math.max(2, V.U * 0.0052);
      c.strokeStyle = `rgba(240,250,246,${0.85 * k})`;
      c.stroke(way);
    };
  }

  /* ---------- coming forward ---------- */
  // Behind the bank there are cows in the way. Whoever has a solo comes over it, sits down in the shallow water behind everybody else, and goes
  // home afterwards. For as long as it is out it is painted here (TE.giants.away), in the light that is out there.
  //   q: a toad like any other, only larger. size: as a share of the pond. pose(q, p): what it is doing. deep: how much of it stays under water,
  //   as a share of its size; whoever is not only paddling comes up from below, and does not hop. back() sends it home.
  const LEAP = 0.46;
  let out_ = []; // whoever is out just now
  function forward(kind, size, pose, deep = 0) {
    const G = TE.giants || {},
      own = star(kind),
      o = { q: own, u: 1, back() {} };
    if (!own.giga || !G.away) return o; // it is you, and you are here already
    const still = out_.find(o => o.kind === kind);
    if (still) return Object.assign(still, { pose, size, deep, d: 1 }); // it was on its way home, and turns round
    const q = somebody(kind, own.x, own.y, V.U * size);
    Object.assign(o, { kind, q, pose, deep, own, size, u: 0, d: 1, k: own.size / q.size, next: rnd(1, 3), t: 0 });
    o.back = () => (o.d = -1);
    G.away[kind] = true;
    out_.push(o);
    if (!deep) A.sfx('a.leap');
    walk(o, 0);
    return o;
  }
  function gohome(o, cut) {
    const G = TE.giants;
    out_ = out_.filter(q => q !== o);
    delete G.away[o.kind];
    const q = G.of && G.of(o.kind);
    if (!cut && !o.deep && q && G.thud) G.thud(q);
  }
  // Where it is by now.
  function walk(o, dt) {
    const { q, own } = o,
      was = o.u,
      line = V.waterY(o.deep ? 0.1 : 0.05);
    o.t += dt;
    o.u = clamp(o.u + (o.d * dt) / (o.deep ? 0.4 : LEAP), 0, 1);
    q.size = V.U * o.size;
    const e = o.u,
      x = V.W * clamp(own.x / V.W, 0.36, 0.42);
    if (o.deep) {
      o.k = 1;
      q.x = x;
      q.y = line + q.size * (o.deep + (1 - o.deep + 0.1) * (1 - eOut(e)));
      o.line = line;
      o.wet = TE.backdrop.wetAt(S().pond, x / V.W, (line / V.H - V.hz) / (1 - V.hz));
    } else if (V.calm) {
      // no jumping about: it is not there, and then it is
      Object.assign(q, { x, y: line });
      o.k = 1;
    } else {
      q.x = lerp(own.x, x, e);
      q.y = lerp(own.y, line, e) - Math.sin(e * Math.PI) * V.U * 0.17;
      o.k = lerp(own.size / q.size, 1, soft(e));
      if (e < 1) q.sq = -0.9 * Math.sin(e * Math.PI);
    }
    if (!o.deep && was < 1 && e >= 1) {
      // it is heavy
      if (!V.calm) V.splash(q.x, line, q.size * 0.6);
      A.sfx('thump', { pan: panOf(q.x) });
      q.sqv = V.calm ? 0 : 17;
      if (!V.calm) {
        V.shake = Math.max(V.shake, 0.55);
        for (const t of V.toads) if (away(t, q) < V.U * 0.42) V.hop(t, 0.6);
      }
    }
    if (e >= 1)
      for (let n = Math.ceil(dt / 0.016), i = 0; i < n; i++) {
        q.sqv += ((-q.sq * 150 - q.sqv * 10) * dt) / n;
        q.sq = clamp(q.sq + (q.sqv * dt) / n, -1.2, 1.3);
      }
    q.breath = Math.sin(V.t * 1.3) * 0.05;
    const g = V.tongues.find(g => g.q === q && !g.over);
    q.strike = q.gape = clamp(q.strike + dt / (g ? 0.035 : -0.13), 0, 1);
    if (g) q.aimed = q.aimA = Math.atan2(g.tx - g.m.x, g.m.y - g.ty); // from straight up, and minus is to the left
    if ((o.next -= dt) < 0) o.next = rnd(2, 5);
    q.blink = o.next < 0.22 ? Math.sin((o.next / 0.22) * Math.PI) : 0;
    const f = V.ptr.in ? V.ptr : nearest(V.flies, q);
    if (f) {
      const dx = f.x - q.x,
        dy = f.y - q.y + q.size * 0.8,
        m = Math.hypot(dx, dy) || 1,
        k = towards(5, dt);
      q.look.x += (dx / m - q.look.x) * k;
      q.look.y += (dy / m - q.look.y) * k;
    }
    if (o.d < 0 && o.u <= 0) gohome(o);
  }
  V.join('step', dt => {
    for (const o of out_.slice()) gone() ? gohome(o, true) : walk(o, dt);
  });
  V.join('water', (c, W, H, U) => {
    for (const o of out_) {
      const { q } = o,
        p = { look: q.look, blink: q.blink, open: 0, puff: 0, squash: clamp(q.sq + q.breath, -1, 1), t: V.t };
      if (o.pose) o.pose(q, p);
      // whoever has a jaw opens it another way when it is after something (toads.js)
      if (q.strike && TE.toads.drawJaw) Object.assign(p, { strike: q.strike, aim: q.aimed, open: 0 });
      else p.open = Math.max(p.open, q.strike);
      TE.paperActs1.gapes(q, p);
      const rx = q.size * 0.56 * Math.min(1, o.u * 2),
        ry = q.size * 0.055;
      if (o.deep && !o.wet) {
        // on the ice, or on dried mud, there has to be a hole first
        oval(c, q.x, o.line, rx * 1.16, ry * 1.7);
        c.fillStyle = TE.light.col('#1d2b2c', 'mid');
        c.fill();
      }
      c.save();
      if (V.calm && !o.deep) c.globalAlpha = o.u;
      if (o.deep || (o.u < 0.35 && !V.calm)) {
        // from behind the bank, or out of the water, which goes round it
        c.beginPath();
        c.rect(0, 0, W, o.deep ? o.line : o.own.base || V.hz * H);
        if (o.deep) c.ellipse(q.x, o.line, rx, ry, 0, 0, TAU);
        c.clip();
      } else {
        c.beginPath();
        c.ellipse(q.x, V.waterY(0.05) + q.size * 0.02, q.size * 0.72 * o.u, q.size * 0.13 * o.u, 0, 0, TAU);
        c.fillStyle = 'rgba(3,40,42,.4)';
        c.fill();
      }
      // always from the same picture, however far away it is
      const at = { id: TE.variants.dress(q.id), x: q.x + (p.x || 0), y: q.y - q.hop + (p.y || 0) };
      Object.assign(at, { size: q.size, pose: p, z: 'mid', side: V.sideOf(q) });
      c.translate(at.x, at.y);
      c.scale(o.k || 1, o.k || 1);
      TE.toads.drawToad(c, at.id, 0, 0, q.size, p, V.dpr, at.z, at.side);
      c.restore();
      q.drawn = { ...at, at: V.t, t: V.t, frame: V.frame, a: 1, alpha: 1 }; // its lower lip goes in front of its tongue, later on (scene.js)
      if (o.kind === 'redeye') TE.paperActs1.rung(c, q, p.wide || 0);
      if (!o.deep || !o.wet || TE.paperActs1.lip(c, q.x, o.line, rx, ry, U)) continue;
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.ellipse(q.x, o.line, rx * (1 + 0.2 * i + 0.02 * Math.sin(V.t * 2 + i)), ry * (1 + 0.6 * i), 0, 0, i ? TAU : Math.PI);
        c.lineWidth = Math.max(1.6, U * 0.0045) * (1 - 0.4 * i);
        c.strokeStyle = `rgba(232,251,242,${0.7 - 0.35 * i})`;
        c.stroke();
      }
    }
  });

  /* ---------- the common toad: all together ---------- */
  // It comes down with a thump, and that is what they were waiting for: they lean back and hold their breath, all the way across the pond, and
  // strike on the same beat. How full the sky was is how well it went.
  const OUT = 0.085, // how long forty tongues are in the air
    FULL = 15; // this many flies are a full sky, if there is room for them
  function together(s, t, done) {
    const solo = forward('common', 0.42, (q, p) => s.pose(q, p)),
      lead = solo.q,
      cue = solo.u < 1 ? LEAP : 0,
      beat = A.next((cue ? 0.94 : 0.6) + OUT, 2),
      fire = beat.wait - OUT,
      who = new Map(),
      had = [],
      z = V.U * clamp(20 / V.U, 0.034, 0.05);
    let drops = [],
      hitAt = -1,
      shot = false,
      each = '',
      score = 0;
    for (const q of [...V.toads, V.hero, lead]) {
      const far = Math.hypot(q.x - lead.x, (q.y - lead.y) * 1.6) / V.U; // it goes round
      if (here(q) && !asleep(q)) who.set(q, { late: cue + Math.min(0.2, far * 0.18), side: q.x < V.W / 2 ? -1 : 1 });
    }
    A.hold(beat.wait + 0.25); // and nobody says anything
    V.after(cue, () => A.sfx('gasp', { secs: fire - cue }));
    V.lickBank = -8;
    const held = w => (s.time < fire ? soft(ramp(s.time, w.late, w.late + 0.34)) : 1 - ramp(s.time, fire, fire + 0.05));

    function strike() {
      const all = flies(true).sort((a, b) => (b.special ? 1 : 0) - (a.special ? 1 : 0)),
        mouths = [...who.keys()].filter(able).map(q => ({ q, m: V.mouthOf(q), list: [] }));
      shot = true;
      A.sfx('forty', { out: Math.max(0.03, A.until(beat.at)), n: all.length });
      // whoever is that large does not bother with what is right in front of its nose, and a tongue like that does not go round corners
      const big = mouths.find(o => o.q.giga),
        far = big && least(all, f => Math.abs(away(f, big.m) / V.U - 0.46));
      if (far) big.list = [far];
      const rest = mouths.filter(o => o !== big || mouths.length < 2);
      // and for everything else, the nearest mouth that has not got enough to do already
      for (const f of all) {
        const o = f !== far && least(rest, o => away(f, o.m) / V.U + o.list.length * 0.24);
        if (o) o.list.push(f);
      }
      const after = new Map(); // how many are after the same one
      for (const o of mouths) {
        const list = o === big ? o.list : o.list.sort((a, b) => away(a, o.m) - away(b, o.m)),
          // whoever has nothing of their own goes for somebody else's
          theirs = list.length ? null : least(all, f => away(f, o.m) / V.U + (after.get(f) || 0) * 0.16),
          first = list[0] || theirs || { x: o.m.x + rnd(-0.12, 0.12) * V.U, y: o.m.y - rnd(0.24, 0.42) * V.U, dead: true };
        if (theirs) after.set(theirs, (after.get(theirs) || 0) + 1);
        for (const f of list) f.held = true;
        const g = V.shoot(o.q, first, { quiet: 1, out: OUT, hold: 0.16, w: o.q.giga ? 1 : 1.15, chain: list.slice(1), onHit: g => land(g, list) });
        if (o.q.giga && g.w) g.w = o.q.size * 0.08; // there is a limit to them in the pond, and somebody so large is over it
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
      score = clamp(had.length / clamp(V.want * 0.8, 5, FULL), 0, 1); // on a small phone, early on, there never are fifteen
      each = '+' + TE.fmt(TE.game.rares.worth(t, score) / Math.max(1, had.length));
      had.slice(0, V.W < 500 ? 26 : 40).forEach((f, i) => {
        const k = ((i * 0.618) % 1) * 0.95; // how near it is: large ones come down at the front
        drops.push({
          ...{ x: clamp(f.x, 44, V.W - 64), y: f.x < V.hudW + 40 ? Math.max(f.y, V.clear + 26) : f.y },
          ...{ vx: rnd(-0.06, 0.06) * V.U, vy: -rnd(0.1, 0.26) * V.U, to: V.waterY(k) },
          ...{ k: 0.62 + 0.5 * k, wait: 0.24 + 0.4 * Math.random(), t: 0, i }
        });
      });
      drops.sort((a, b) => a.k - b.k);
      const large = V.U * clamp(0.05 + had.length * 0.0022, 0.05, 0.1);
      V.pop(V.W / 2, V.hz * V.H * 0.5, word(had.length) + ' at once', { size: large, col: had.length ? GOLD : CREAM, life: 1.5, rise: 0.03 })._strip = 1; // on a sign (paper-page.js)
    }
    s.step = dt => {
      if (s.time < fire) {
        if (s.time > fire - 0.2) V.hushed = Math.max(V.hushed || 0, V.t + 0.05); // they have noticed
        if (s.time > cue)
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
      solo.back();
      done(hitAt < 0 && !shot ? 0.5 : score);
    };
    s.pose = (q, p) => {
      const w = who.get(q);
      if (!w) return;
      const k = held(w);
      if (k <= 0) return;
      p.awake = true;
      p.blink = 0;
      p.cheeks = 0.75 * (q.giga ? Math.round(k * 3) / 3 : k); // whoever is that large is not painted sixty times a second
      p.look = { x: clamp((V.W / 2 - q.x) / V.W, -0.6, 0.6), y: -0.9 };
      p.lean = (p.lean || 0) + w.side * 0.12 * k + (V.calm ? 0 : Math.sin(V.t * 67 + q.x) * 0.014 * ramp(s.time, fire - 0.3, fire));
    };
    s.middle = (c, W, H) => {
      // it gets darker while they hold their breath, and it is light again the moment they do not
      const up = V.calm ? 0.35 : 0.04,
        k = soft(ramp(s.time, cue, cue + 0.4)) * (1 - ramp(s.time, fire - up, fire));
      if (k <= 0 || TE.paperActs1.hush(c, W, H, lead, k)) return;
      c.fillStyle = `rgba(6,40,46,${0.3 * k})`;
      c.fillRect(-20, -20, W + 40, H + 40);
    };
    s.front = (c, W, H, U) => {
      const p = hitAt < 0 ? 1 : (s.time - hitAt) / 0.13;
      if (p < 1 && !TE.paperActs1.stars(c, had, p, t.best)) {
        // a star for each of them, all at once, and gone again
        const cv = star5(t.best ? GOLD : '#fffdf0');
        c.globalAlpha = V.calm ? 0.5 * (1 - p) : 1 - p * p;
        for (const f of had) stamp(c, cv, f.x, f.y, ((f.r * (0.9 + 0.5 * eOut(p))) / 48) * V.dpr * (V.calm ? 0.8 : 1));
        c.globalAlpha = 1;
      }
      if (!drops.length) return;
      if (V.words > 1) return;
      const cv = label(each, V.small(z), t.best ? GOLD : CREAM);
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
    const solo = forward('peeper', 0.4, (q, p) => s.sings(q, p)),
      q = solo.q,
      first = A.next(1.3, 4),
      gap = A.BEAT * 4,
      list = Array.from({ length: BEATS }, (_, i) => ({ i, at: first.at + i * gap, got: 0, shy: 0, sung: false, been: false, end: 0 })),
      D = TE.game.derived,
      crew = [],
      order = Object.keys(CREW).sort((a, b) => (D.toad[b].n > 0 ? 1 : 0) - (D.toad[a].n > 0 ? 1 : 0));
    let live = false,
      clock = 0,
      wall = 0,
      hits = 0,
      tried = 0,
      meant = 0, // taps that cannot have been about anything else
      note = null, // 'early', or 'late'
      closed = 0;
    const green = (S().flags.encore || 0) < 2, // has not got the hang of it yet
      r = clamp(q.size * 0.5, 40, V.U * 0.22),
      middle = () => {
        s.x = clamp(q.x, r * 1.3 + 6, V.W - r * 1.3 - 6);
        s.y = q.y - q.size * 0.55;
      };
    middle();
    s.beatAt = -9;
    s.beats = list;
    const joined = o => crew.includes(o.id) || (o.id === 'peeper' && q.giga);
    // They sing by the clock of the sound card. If somebody switches the sound on or off it is another clock, and everything moves over.
    const setWatch = () => {
      live = A.running();
      clock = A.clock();
      wall = performance.now();
    };
    setWatch();
    const left = b => {
        if (A.running() !== live) {
          const by = A.clock() - clock - (performance.now() - wall) / 1000;
          for (const o of list) o.at += by;
          setWatch();
        }
        return b.at + A.lag() - A.clock(); // until it can be heard, and less than nothing once it has been
      },
      last = list[BEATS - 1];
    for (const b of list) b.left = () => left(b);
    A.hold(left(last) + 1.3);
    A.sfx('ahem', { at: first.at - gap * 2, gap });

    // about: it was a tap on a fly, and may have had nothing to do with the music, so it has to be nearer to count, and is not held against you.
    function tap(about) {
      if (t.auto || closed) return false;
      const b = least(list, o => Math.abs(left(o))),
        e = -left(b) - (V.ptr.mouse ? 0 : FINGER); // below nothing is early
      if (Math.abs(e) > gap * 0.6) return false; // it has not begun
      if (b.got) {
        // whoever only hammers away at it is making it harder for himself
        const next = list[b.i + 1];
        if (next && !about && V.t > b.got + 0.13) next.shy++;
        return true;
      }
      if (!about) meant++;
      const k = (about ? 0.6 : 1) * Math.pow(0.45, b.shy);
      if (e > -EARLY * k && e < LATE * k) {
        b.got = V.t;
        hits++;
        tried++;
        const id = order[crew.length];
        if (id) crew.push(id);
        A.sfx('joins', { id, n: hits, last: b === last });
        q.sqv = 6;
        for (const o of V.toads) if (o.id === id) cheer(o, 1);
        if (!V.calm) V.burst(s.x, s.y, 6, [GOLD, CREAM], 0.9, 0.9);
      } else if (!about) {
        b.shy++;
        tried++;
        note = { text: e < 0 ? 'early' : 'late', t: V.t };
        A.sfx('tick');
      }
      return true;
    }
    s.tap = tap;
    s.step = () => {
      middle();
      left(last);
      setWatch();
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
      if (!closed && left(last) < -LATE - 0.05) {
        closed = V.t;
        if (hits > BEATS / 2) S().flags.encore = (S().flags.encore || 0) + 1;
        t.at = { x: s.x, y: s.y };
        t.word = meant || hits > 4 ? `${word(hits)} out of ${word(BEATS)}` : '';
        if (hits === BEATS) for (const o of V.toads) V.after((o.x / V.W) * 0.3, () => V.hop(o, 0.9));
      }
      if (closed && !s.last && V.t > closed + 0.35) {
        s.last = true;
        pay();
      }
      return closed && V.t > closed + 1.1; // it takes a bow
    };
    // Whoever only listens gets the middle, and whoever tries gets at least as much.
    const pay = () => done(t.auto || !tried ? 0.5 : Math.max(0.5, hits / BEATS));
    s.end = cut => {
      if (cut) A.resume();
      solo.back();
      pay();
    };
    s.sings = (o, p) => {
      if (solo.u < 1) return;
      const l = list.reduce((a, b) => (Math.abs(left(b)) < Math.abs(a) ? left(b) : a), 9),
        k = l > 0 ? soft(ramp(-l, -0.13, 0)) : 1 - soft(ramp(-l, 0.05, 0.34));
      p.puff = Math.max(p.puff || 0, 0.25 + 0.75 * k);
      p.awake = true;
      p.blink = k > 0.7 ? 1 : 0;
      p.look = { x: 0, y: 0.2 };
      if (!V.calm) p.squash = (p.squash || 0) + 0.25 * k;
    };
    if (q === V.hero) s.pose = (o, p) => o === q && s.sings(o, p);
    const fade = () => (closed ? 1 - ramp(V.t, closed + 0.25, closed + 0.5) : ramp(s.time, LEAP, LEAP + 0.25));
    s.middle = (c, W, H) => {
      spotlight(c, s.x, s.y, r * 1.25, 0.5 * fade(), W, H);
      const k = fade() * (V.calm ? 0.34 : 0.2 + 0.42 * (1 - ramp(V.t, s.beatAt, s.beatAt + 0.4)));
      if (TE.paperActs1.on) return TE.paperActs1.singers(c, V.toads.filter(o => joined(o) && here(o)), k);
      c.globalCompositeOperation = 'lighter';
      for (const o of V.toads) if (joined(o) && here(o)) shine(c, '150,120,58', o.x, o.y - o.hop - o.size * 0.42, o.size * 0.85, k);
      c.globalCompositeOperation = 'source-over';
    };
    s.front = (c, W, H, U) => {
      const { x, y } = s,
        w = Math.max(2.4, U * 0.0052),
        go = U * 0.17; // how far apart they are
      if (t.auto) return;
      hoop(c, x, y, r, w * 1.5, MINT, 0.75 * fade());
      for (const b of list) {
        const l = left(b),
          u = l / gap;
        if (b.got) {
          const p = (V.t - b.got) / 0.32;
          if (p < 1) hoop(c, x, y, r * (1 + 0.45 * eOut(p)), w * 2.4 * (1 - p) + 0.5, GOLD, 1 - p);
        } else if (u < 2.3 && !b.end) {
          const a = u < 0 ? 1 - ramp(-l, 0, LATE) : Math.min(1, (2.3 - u) * 1.4);
          hoop(c, x, y, r + Math.max(0, u) * go, w * 1.25, b.shy ? '#8fb5ab' : CREAM, a);
        }
      }
      // eight of them, and how many you have had
      c.globalAlpha = fade();
      if (!TE.paperActs1.dots(c, list, x, y, r, U, fade())) list.forEach((b, i) => {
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
        say = (text, z, col) => V.text(c, clamp(x, text.length * z * 0.28 + 8, W - text.length * z * 0.28 - 8), y + r * 1.38 + V.small(z), text, z, col);
      const told = V.words > 1 || (TE.acts.speaking && TE.acts.speaking()); // it says so on the water already (acts.js)
      if (note && V.t - note.t < 0.45) say(note.text, z * 0.8, '#bfe0d3');
      else if (green && !told && !hits && !closed && left(list[4]) > 0) say('tap on the beat', z, CREAM);
      else if (l > 0 && l < gap * 2) say(l > gap ? 'three' : 'four', z * (1 + 0.15 * ((l / gap) % 1)), CREAM);
    };
  }
  // A tap anywhere is a tap on the beat. If there is a fly under it, it is that as well. And whoever puts a finger down to push the flies about
  // (the bullfrog) does not want a tongue to come out.
  V.join('hand', (what, x, y) => {
    if (what !== 'down' || !shows.length) return false;
    const song = showing('peeper'),
      fly = V.near(x, y, V.reach()).length > 0;
    if (!(song && song.tap(fly)) && !showing('bullfrog')) return false;
    if (fly) return false;
    V.sweepIn = 0.25; // and not the beginning of a long lick
    return true;
  });
  // The space bar is a tap on the beat too, and a hand going past, for whoever has not got one free. So is pressing the same button again.
  let key = -9; // when the space bar last was
  const again = {
    peeper: () => V.t > key + 0.4 && showing('peeper') && showing('peeper').tap(), // or else it was the same press, and it has been counted
    bullfrog: () => V.t > key + 0.4 && showing('bullfrog') && showing('bullfrog').gust()
  };
  if (root.addEventListener)
    root.addEventListener(
      'keydown',
      e => {
        if (e.code !== 'Space' || !shows.length || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.matches('input,textarea,select') || document.querySelector('dialog')) return;
        const own = !!e.target.closest('#strip'), // it is still on the button that started all this
          song = showing('peeper'),
          breath = showing('bullfrog');
        if (e.target.matches('button') && !own) return;
        if (own) key = V.t;
        if (song && !e.repeat) song.tap();
        if (breath && !e.repeat) breath.gust();
        if (breath || (own && song)) e.preventDefault();
        if (breath) e.stopPropagation(); // and no tongue comes out, which would only eat what you are pushing
      },
      true
    );

  /* ---------- the red-eyed tree frog: the stare ---------- */
  // It opens its eyes, and that is that. Whatever it can see hangs where it is for as long as the effect lasts (S.buffs.stare), and so does
  // whatever comes to see what is going on. When it has to blink, they all go on as if nothing had happened.
  const SPREAD = 1.9, // how fast it goes across the pond
    SHUT = 0.42; // until it has come up
  function stare(s, t, done) {
    const solo = forward('redeye', 0.5, (q, p) => s.looks(q, p), 0.42),
      q = solo.q,
      from = { x: q.x, y: q.y };
    let E = eyesOf(q),
      open = 0,
      k = 0,
      beatIn = 0,
      seen = 0;
    A.hold(t.time + 0.2);
    A.sfx('a.surface');
    const time = () => S().buffs.stare || 0;
    s.step = dt => {
      const left = time(),
        wave = (s.time - SHUT - 0.1) * SPREAD * V.U;
      E = eyesOf(q);
      Object.assign(from, { x: (E[0].x + E[1].x) / 2, y: E[0].y });
      if (!s.opened && s.time > SHUT) {
        s.opened = true;
        A.sfx('stare', { secs: t.time });
      }
      open = left > 0.9 ? soft(ramp(s.time, SHUT, SHUT + 0.1)) : Math.min(open, soft(clamp(left / 0.9, 0, 1)));
      k += ((left > 0.35 ? ramp(wave / V.U, 0, 0.6) : 0) - k) * towards(9, dt);
      V.lickBank = Math.min(V.lickBank, 0); // nobody else so much as blinks
      for (const o of S().specials) o.left = Math.min(o.stay, o.left + dt);
      for (const o of V.gliders) if (wave > away(o, from)) o.t -= dt / o.life; // not even those in the middle of something
      let tinks = 0;
      for (const f of V.flies) {
        if (f.dead || f.held || f.past || f.bent || f.loose || (f.leaving && !f.special)) continue;
        if (!f.hung) {
          // those who come later hurry in to see what is going on, and get some of the way before they are noticed
          if (s.time > SHUT + 0.9 && !f.see && !f.still) {
            f.see = V.t + rnd(0.25, 1.35);
            f.flee = f.special ? 1.4 : 2.7;
          }
          if (f.see > V.t || away(f, from) > wave || f.grow < 0.95 || f.x < V.W * 0.03 || f.x > V.W * 0.95 || f.y < V.H * 0.07 || behind(f)) continue;
          hang(f);
          seen++;
          if (tinks++ < 2 && (s.time < SHUT + 0.8 || Math.random() < 0.5)) A.sfx('hang', { n: seen, pan: panOf(f.x) });
        }
        hold(f, dt);
      }
      if ((beatIn -= dt) < 0 && left > 0.5) {
        beatIn = left < 3 ? 0.55 : 1.1;
        A.sfx('a.hush', { k: left < 3 ? 1 : 0.6 });
      }
      return left <= 0 && s.time > 0.3;
    };
    s.end = cut => {
      for (const f of V.flies) if (f.hung || f.see) letGo(f);
      A.resume();
      if (!cut) A.sfx('a.blink');
      solo.back();
      TE.game.recalc(); // what it is worth goes by an ordinary second, and not by one in which everything was worth four times as much
      done(0.5);
    };
    s.looks = (o, p) => {
      p.wide = open;
      p.blink = 1 - open;
      p.look = { x: 0, y: 0 };
    };
    s.pose = (o, p) => {
      if (o === q) return s.looks(o, p);
      if (s.time < SHUT) return;
      if (o.id === 'redeye') {
        p.wide = open;
        p.blink = 0;
      } else if (open > 0.5) {
        p.awake = true;
        p.blink = 0;
        const d = away(o, from) || 1;
        p.look = { x: clamp((from.x - o.x) / d, -1, 1), y: clamp((from.y - o.y) / d, -1, 1) };
      }
      p.squash = clamp(o.sq || 0, -1, 1); // nobody so much as breathes
    };
    s.middle = (c, W, H, U) => {
      if (k < 0.01 || TE.paperActs1.stare(c, W, H, U, { from, k, q, open, late: time() < 2 && !V.calm })) return;
      // By day it takes the other colours away, and by night, when there are not many left, it adds some of its own.
      const n = Math.round((TE.light.night || 0) * 4) / 4,
        share = (much, v) => Math.round(255 - (255 - v) * much);
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = k;
      veil(c, W, H, 'hush', n, (g, w, h) => {
        const v = g.createRadialGradient(w / 2, h * 0.42, h * 0.2, w / 2, h * 0.42, h * 0.8),
          col = [190, 72, 58].map(q => share(lerp(0.62, 0.4, n), q)),
          dark = lerp(0.34, 0.55, n);
        v.addColorStop(0, `rgb(${col})`);
        v.addColorStop(1, `rgb(${col.map(q => Math.round(q * dark))})`);
        g.fillStyle = v;
        g.fillRect(0, 0, w, h);
      });
      c.globalCompositeOperation = 'source-over';
      if (n) {
        c.globalAlpha = 0.24 * n * k;
        veil(c, W, H, 'wash', '', (g, w, h) => {
          g.fillStyle = 'rgb(150,38,34)';
          g.fillRect(0, 0, w, h);
        });
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      const late = time() < 2 && !V.calm ? 0.8 + 0.2 * Math.sin(V.t * 19) : 1;
      for (const e of E) shine(c, '255,60,40', e.x, e.y, e.r * 2.4, 0.62 * open * late, halo);
      c.globalCompositeOperation = 'source-over';
      for (const f of V.flies) if (f.hung && !f.dead) shine(c, '255,220,164', f.x, f.y, f.size * 0.95, 0.7 * late);
    };
    s.flies = (c, W, H, U) => {
      const p = (s.time - SHUT - 0.1) * SPREAD;
      if (p <= 0 || p > 1.7 || TE.paperActs1.wave(c, from.x, from.y, p * U, p / 1.7, U)) return;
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
  const YAWN = 0.5, // when it begins to open
    ROOM = 20, // how many it has room for
    TAKES = 0.5; // how often one lets go by itself
  function wide(s, t, done) {
    const solo = forward('bullfrog', 0.44, (q, p) => s.gapes(q, p)),
      q = solo.q,
      last = { x: V.ptr.x, y: V.ptr.y, on: false },
      blow = breeze(V.W < 500 ? 22 : 34, 0.62),
      cloud = [];
    let n = 0,
      wind = 0,
      nextIn = YAWN + 0.6,
      shut = 0,
      burp = 0,
      kick = -9,
      loose = [],
      gusts = [],
      gustIn = 0;
    A.hold(t.time + 1.4);
    const mouth = () => V.mouthOf(q),
      size = () => Math.max(q.size * 0.2, V.U * 0.05);
    // Off its feet: vx, vy is which way it was pushed.
    function tip(f, vx = 0, vy = 0) {
      let L = f.loose;
      if (!L) {
        if (n + loose.length > ROOM + 6) return;
        const either = () => (Math.random() < 0.5 ? -1 : 1);
        L = f.loose = {
          ...{ f, x: f.x, y: f.y, px: f.x, py: f.y, vx: f.vx || 0, vy: f.vy || 0, z: f.size },
          ...{ a: f.rot || 0, w: rnd(6, 12) * either(), side: either() }
        };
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
        on = P.in && (P.mouse || P.down),
        dx = P.x - last.x,
        dy = P.y - last.y,
        vx = dx / Math.max(dt, 0.008),
        vy = dy / Math.max(dt, 0.008),
        v = Math.hypot(vx, vy);
      if (on && last.on && wind > 0.3 && v > V.U * 0.12) {
        const R = Math.max(34, V.U * 0.085);
        let some = false;
        for (const f of flies(true)) {
          // how near it went past
          const u = clamp(((f.x - last.x) * dx + (f.y - last.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
          if (Math.hypot(f.x - last.x - dx * u, f.y - last.y - dy * u) > R) continue;
          const k = Math.min(1, (V.U * 0.9) / v) * 0.55;
          if (!f.loose) some = true;
          tip(f, vx * k, vy * k);
        }
        if (some) A.sfx('waft', { pan: panOf(P.x) });
        if ((gustIn -= dt) < 0 && v > V.U * 0.35) {
          gustIn = 0.09;
          gusts.push({ x: P.x, y: P.y, a: Math.atan2(vy, vx), r: R, t: 0 });
        }
      }
      Object.assign(last, { x: P.x, y: P.y, on });
      if (P.down) P.wet = true; // a finger that is pushing is only a finger
    }
    s.gust = () => {
      // for whoever has only a keyboard
      const m = mouth();
      if (shut || wind < 0.3) return;
      for (const f of flies()
        .filter(f => !f.loose)
        .sort((a, b) => away(a, m) - away(b, m))
        .slice(0, 2))
        tip(f);
      A.sfx('waft', { pan: panOf(m.x) });
    };
    s.step = dt => {
      const m = mouth(),
        r = size();
      V.lickBank = Math.min(V.lickBank, 0);
      for (const g of gusts) g.t += dt;
      while (gusts.length && gusts[0].t > 0.24) gusts.shift();
      if (!s.began && s.time > YAWN) {
        s.began = true;
        A.sfx('inhale', { secs: t.time - YAWN });
      }
      if (!shut) {
        wind = soft(ramp(s.time, YAWN + 0.15, YAWN + 0.7));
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
          L.vx += (((dx - dy * side) / d) * v - L.vx) * k;
          L.vy += (((dy + dx * side) / d) * v - L.vy) * k;
          L.x += L.vx * dt;
          L.y += L.vy * dt;
          L.px += (L.x - L.px) * towards(13, dt);
          L.py += (L.y - L.py) * towards(13, dt);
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
          q.sqv = V.calm ? 4 : 13;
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
        q.sqv = V.calm ? 3 : 10;
        const y = V.waterY(0.06),
          big = 0.6 + 0.6 * k;
        if (TE.powers.ring) TE.powers.ring({ x: q.x, y, from: 0.2, to: 0.5 + 0.7 * k, life: 0.8, a: 0.5, w: 0.03, col: '222,246,206' });
        // side by side, or else it is not a cloud but a lot of balls
        const many = 7 + Math.round(8 * k);
        for (let i = 0; i < many; i++) {
          const a = -0.45 - (2.25 * (i + rnd(0.1, 0.9))) / many;
          cloud.push({ a, v: rnd(0.15, 0.36) * big, r: rnd(0.045, 0.068) * big, t: -((i * 5) % many) * 0.018 });
        }
        for (const f of flies())
          if (away(f, m) < V.U * 0.5) {
            const d = away(f, m) || 1;
            f.vx += ((f.x - m.x) / d) * V.U * 1.2 * k;
            f.vy += ((f.y - m.y) / d) * V.U * 0.8 * k;
          }
        for (const o of V.toads)
          if (!V.calm && here(o) && !V.NO_PAD[o.id]) {
            o.blown = 0.26 * k * Math.sign(o.x - q.x || 1) * (1 - 0.6 * clamp(away(o, q) / V.U, 0, 1));
            o.happy = 0.4;
          }
      }
      if (burp && !s.last && s.time > burp + 0.34) {
        s.last = true; // what comes now is only good manners
        t.at = { x: q.x, y: Math.max(q.y - q.size * 0.7, V.clear + V.U * 0.18) }; // there has to be room for a word above it
        if (n >= ROOM) t.word = 'pardon';
        done(clamp(n / ROOM, 0, 1));
      }
      for (const p of cloud) p.t += dt;
      return burp && s.time > burp + 1.15;
    };
    s.end = cut => {
      for (const L of loose) drop(L);
      if (cut) A.resume();
      A.sfx('still');
      solo.back();
      done(Math.max(cut ? 0.5 : 0, Math.min(1, n / ROOM)));
    };
    s.gapes = (o, p) => {
      const k = soft(ramp(s.time, YAWN, YAWN + 0.3));
      if (s.time < YAWN) return;
      p.awake = true;
      if (!shut) {
        p.open = k;
        p.blink = 0;
        p.squash = -0.35 * k + (V.calm ? 0 : Math.sin(V.t * 31) * 0.03 * wind);
        p.look = { x: 0, y: -0.5 };
        p.full = n >= 14 ? 6 : n >= 6 ? 3 : 0;
        return;
      }
      const u = s.time - shut;
      p.full = burp ? 3 : 6;
      p.cheeks = burp ? 0 : 1;
      p.open = burp ? Math.sin(ramp(s.time, burp, burp + 0.45) * Math.PI) : 0;
      // to the left, to the right, and up
      p.look = u < 0.24 ? { x: 0, y: 0 } : u < 0.48 ? { x: -1, y: 0.1 } : u < 0.72 ? { x: 1, y: 0.1 } : { x: 0, y: -0.8 };
      p.blink = burp ? (s.time < burp + 0.42 ? 1 : 0) : u < 0.12 ? 1 : 0;
    };
    s.pose = (o, p) => {
      if (o === q) return s.gapes(o, p);
      if (wind <= 0 || V.calm) return;
      p.lean = (p.lean || 0) + clamp((q.x - o.x) / V.U, -0.7, 0.7) * 0.26 * wind * (1 + 0.12 * Math.sin(V.t * 9 + o.x));
      if (o.hero && p.hats && p.hats.length) p.lift = (5 + 3 * Math.sin(V.t * 21)) * wind;
    };
    s.middle = (c, W, H, U) => {
      const k = shut ? Math.max(0, 1 - (s.time - shut) * 4) : soft(ramp(s.time, YAWN, YAWN + 0.5));
      if (k > 0.01) spotlight(c, q.x, q.y - q.size * 0.55, q.size * 0.62, 0.42 * k, W, H);
    };
    s.flies = (c, W, H, U) => {
      const m = mouth(),
        r = size();
      blow(c, m, r, wind, loose);
      if (cloud.length && !TE.paperActs1.burp(c, cloud, m, r, ramp(s.time, burp, burp + 1.1), U)) {
        // It has been in there for a while.
        const p = ramp(s.time, burp, burp + 1.1);
        c.globalAlpha = 1 - soft(ramp(p, 0.45, 1));
        for (const [w, col] of [
          [Math.max(2.5, U * 0.005), INK],
          [0, TE.light.col('#cfe9b0', 'near')]
        ]) {
          c.beginPath();
          for (const g of cloud) {
            if (g.t <= 0) continue;
            const e = eOut(Math.min(1, g.t / 1.1)),
              R = g.r * U * (0.5 + 0.8 * e) + w,
              x = m.x + Math.cos(g.a) * (r * 0.8 + g.v * U * e),
              y = m.y + Math.sin(g.a) * (r * 0.4 + g.v * U * e * 0.8);
            c.moveTo(x + R, y);
            c.arc(x, y, R, 0, TAU);
          }
          c.fillStyle = col;
          c.fill();
        }
        c.globalAlpha = 1;
      }
      // and what your hand does to it
      if (TE.paperActs1.gusts(c, gusts, U)) return;
      for (const g of gusts) {
        const p = g.t / 0.24;
        for (const [w, col] of [
          [2.1, `rgba(13,58,53,${0.4 * (1 - p)})`],
          [1, `rgba(240,250,246,${0.9 * (1 - p)})`]
        ]) {
          c.beginPath();
          c.arc(g.x, g.y, g.r * (0.6 + 0.5 * p), g.a - 0.75, g.a + 0.75);
          c.lineCap = 'round';
          c.lineWidth = Math.max(2, U * 0.0055) * w;
          c.strokeStyle = col;
          c.stroke();
        }
      }
    };
    s.front = (c, W, H, U) => {
      if (!n || burp) return;
      const z = U * (0.06 + 0.04 * Math.min(1, n / ROOM)) * (1 + 0.3 * Math.max(0, 1 - (V.t - kick) / 0.12));
      V.text(c, q.x, Math.max(V.clear + z, q.y - q.size * 1.06), String(n), z, n >= ROOM ? GOLD : CREAM);
    };
  }

  /* ---------- the dart frog: contagious ---------- */
  // Your tongue has gone blue. Whatever you catch passes it on to the nearest one, and that one does the same, and so on for a dozen of them.
  // One chain for each lick, however many flies were on it, or nobody could follow it.
  const REACH = 0.2, // how close they have to be, as a share of the pond
    MOST = 12,
    STEP = 0.042, // a dozen in half a second
    HOP = 0.055; // how long a spark is in the air
  const STRING = [
    [0.0145, 'rgba(18,52,116,.8)'],
    [0.0078, '#58b4ff'],
    [0.0028, '#f2fbff']
  ];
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
  // A string of flies. from: whoever they have it from, take(f): counts one and says what it was worth, most: how many there may be.
  // When there is nobody left to pass it on to, whoever began it slurps them in, one after the other, like spaghetti.
  let strands = [];
  const SLURP = 0.036,
    WAY = 0.3;
  function strand(from, who, take, most) {
    const ch = {
      ...{ who, take, most, from: from.map(p => ({ x: p.x, y: p.y })), list: [], n: 0, sum: 0 },
      ...{ far: REACH, next: STEP * 0.7, t: 0, go: -1, whole: false, done: 0 }
    };
    strands.push(ch);
    return ch;
  }
  function pass(ch) {
    const list = ch.list,
      all = ch.from.concat(list),
      last = all[all.length - 1],
      crowd = V.flies.filter(f => V.plain(f) && f.grow > 0.6 && f.x > 4 && f.x < V.W - 4),
      far = (crowd.length < 14 ? 1.6 : 1) * ch.far * V.U,
      // it would rather go on than back, but if it has to it goes back
      to = nearest(crowd, last, far) || least(crowd, f => all.reduce((n, p) => Math.min(n, away(f, p)), 1e9), far);
    if (!to) return false;
    const by = least(all, p => away(p, to) * (p === last ? 0.7 : 1));
    ch.sum += ch.take(to);
    ch.n++;
    ch.t = 0;
    ch.far = REACH;
    to.dead = true;
    list.push({
      ...{ by, x: to.x, y: to.y, x0: to.x, y0: to.y, z: to.size * to.grow, id: to.look || to.type, seed: to.t },
      ...{ b: (ch.n % 2 ? 1 : -1) * rnd(0.6, 1.1), bend: rnd(-0.16, 0.16), t: 0, e: 0, down: false }
    });
    A.sfx('spark', { n: ch.n, pan: panOf(to.x) });
    return true;
  }
  function slurp(ch, dt) {
    const q = ch.who,
      m = V.mouthOf(q);
    if (ch.go < 0) A.sfx('slurp', { n: ch.n });
    ch.go = Math.max(0, ch.go) + dt;
    let left = 0;
    ch.list.forEach((f, i) => {
      const u = clamp((ch.go - i * SLURP) / WAY, 0, 1),
        j = f.bend * Math.sin(u * Math.PI);
      f.e = u * u * (1.5 - 0.5 * u);
      f.x = lerp(f.x0, m.x, f.e) - (m.y - f.y0) * j;
      f.y = lerp(f.y0, m.y, f.e) + (m.x - f.x0) * j;
      if (u < 1) left++;
      else if (!f.down) {
        f.down = true;
        if (!(q.gulp > 0.45)) q.gulp = 1;
        q.sqv += 1.2;
        A.sfx('glp');
      }
    });
    for (const p of ch.from) Object.assign(p, m);
    if (left) q.busy = Math.max(q.busy, 0.06);
    if (left) TE.paperActs1.eats(q);
    else if (!ch.done) {
      ch.done = V.t;
      if (q.hero) TE.game.emit('swallow');
    }
  }
  V.join('step', dt => {
    if (!strands.length) return;
    if (gone()) strands = [];
    for (const ch of strands) {
      ch.t += dt;
      for (const f of ch.list) f.t += dt;
      if (ch.whole && (ch.next -= dt) <= 0) slurp(ch, dt);
      if (ch.whole) continue;
      ch.next -= dt;
      while (ch.next <= 0 && !ch.whole) {
        ch.next += STEP;
        if (ch.n >= ch.most || !pass(ch)) {
          ch.whole = true;
          ch.next = 0.14; // long enough to see what you have done
        }
      }
    }
    if (strands.some(ch => ch.done && V.t > ch.done + 0.45)) strands = strands.filter(ch => !ch.done || V.t < ch.done + 0.45);
  });
  V.join('flies', (c, W, H, U) => {
    if (!strands.length) return;
    // from each to whoever has it from them: a hop through the air, and then it is a string
    const way = new Path2D();
    for (const ch of strands)
      for (const f of ch.list) {
        if (f.down) continue;
        const u = ramp(f.t, 0, HOP) / 6,
          b = f.b * (1 - f.e) * (1 - 0.45 * ramp(f.t, 0.1, 0.5)),
          dx = f.x - f.by.x,
          dy = f.y - f.by.y;
        way.moveTo(f.by.x, f.by.y);
        for (let i = 1; i < 7; i++) {
          const v = u * i,
            j = b * v * (1 - v);
          way.lineTo(f.by.x + dx * v - dy * j, f.by.y + dy * v + dx * j);
        }
      }
    c.lineCap = c.lineJoin = 'round';
    for (const [w, col] of TE.paperActs1.string(c, way, U) ? [] : STRING) {
      c.lineWidth = Math.max(1.2, U * w);
      c.strokeStyle = col;
      c.stroke(way);
    }
    for (const ch of strands)
      for (const f of ch.list) {
        if (f.down || f.t < HOP) continue;
        const u = (f.t - HOP) / 0.22,
          beat = ch.go < 0 ? 0.3 + 0.2 * Math.sin(V.t * 40 + f.seed) : undefined; // its wings, while there is still any point
        if (!TE.paperActs1.caught(c, f.x, f.y, f.z * (0.5 + 0.16 * Math.max(0, 1 - u)) * (1 - 0.4 * f.e), f.seed)) shine(c, '70,170,255', f.x, f.y, f.z * (0.95 + 0.5 * Math.max(0, 1 - u)), 0.85);
        drawFly(c, f.id, f.x, f.y, f.z * (1 - 0.4 * f.e), V.t + f.seed, f.e * 4 * Math.sign(f.bend), beat);
        if (u < 1) hoop(c, f.x, f.y, f.z * (0.4 + 0.5 * eOut(u)), Math.max(1, U * 0.0055 * (1 - u)), '#8fd2ff', 1 - u);
      }
  });
  // One number for each of them, and it grows.
  V.join('front', (c, W, H, U) => {
    if (V.words > 1) return;
    for (const ch of strands) {
      if (!ch.n || !ch.sum) continue;
      const f = ch.list[ch.list.length - 1],
        up = Math.max(0, ch.go),
        late = ramp(up, 0.55, 0.95),
        z = U * (0.036 + 0.0026 * ch.n) * (1 + 0.25 * Math.max(0, 1 - ch.t / 0.09)) * (TE.paperPage.on ? 1 - late * late : 1), // out of paper it leaves by getting smaller
        x = clamp(f.x0, z * 2.2, W - z * 2.2 - 40),
        y = Math.max(V.clear + z, f.y0 - U * 0.045 - up * U * 0.05);
      if (z < 4) continue;
      c.globalAlpha = TE.paperPage.on ? 1 : 1 - late;
      V.text(c, x, TE.paperPage.aside(ch, x, y, '+' + TE.fmt(ch.sum), z), '+' + TE.fmt(ch.sum), z, ch.n >= MOST ? GOLD : '#d9efff');
    }
    c.globalAlpha = 1;
  });
  function contagious(s, t, done) {
    const q = star('dart');
    let onWhip = null, // the string of whatever is on the long tongue
      flash = 0;
    const time = () => S().buffs.catching || 0;
    A.sfx('catching');
    if (q.giga) q.sqv = 9;
    // One more has caught it. It is counted like any other fly that your tongue has bounced on to.
    function take(f) {
      mine = true;
      const r = TE.game.catchFly('fly', undefined, f.daze ? 2 : f.still ? 1 : 0, true);
      mine = false;
      return r ? r.n : 0;
    }
    const infect = (from, count = take) => (from.length && strands.length < 9 ? strand(from, V.hero, count, MOST) : null);
    // Whatever has stuck to your tongue since the last time.
    function look() {
      for (const g of V.tongues) {
        if (!g.q.hero) continue;
        if (byHand && g.hit && g.load.length > (g.given || 0)) infect(g.load.slice(g.given || 0));
        g.given = g.load.length;
      }
      const w = V.whip;
      if (!w) onWhip = null;
      else if (w.on.length > (w.given || 0)) {
        const had = w.on.slice(w.given || 0).filter(b => !b.paid);
        if (onWhip && onWhip.go < 0 && onWhip.n < MOST - 2) onWhip.from.push(...had.map(b => ({ x: b.x, y: b.y })));
        else onWhip = infect(had) || onWhip;
      }
      if (w) w.given = w.on.length;
    }
    s.step = dt => {
      if (!s.gave && s.time > 0.4) {
        // it begins with somebody who has done nothing wrong
        const E = eyesOf(q);
        s.gave = true;
        flash = V.t;
        const ch = infect([{ x: (E[0].x + E[1].x) / 2, y: E[0].y }], t.auto ? () => 0 : take); // if nobody has asked for it, it is only for show
        if (ch) ch.far = 0.6; // it is a long way to the first one
      }
      if (time() > 0) look();
      for (const f of V.flies) {
        // there is always somebody who has to come and see for himself
        if (!V.plain(f) || f.still) continue;
        const edge = time() > 0 && (f.x < V.W * 0.08 || f.x > V.W * 0.92 || f.y < V.H * 0.08);
        if (edge !== !!f.keen) f.flee = (f.keen = edge) ? 2.6 : 0;
      }
      return time() <= 0 && s.time > 0.6 && !strands.some(ch => ch.who.hero);
    };
    s.end = () => {
      for (const f of V.flies) if (f.keen) f.keen = f.flee = 0;
      A.sfx('cured');
      done(0.5);
    };
    s.pose = (o, p) => {
      if (o === q) {
        p.glow = Math.max(p.glow || 0, 0.45 * Math.sin(clamp(s.time / 0.8, 0, 1) * Math.PI));
        p.awake = true;
      } else if (o.hero && time() > 0) p.tongue = BLUE.mid;
    };
    // who would have it from whom
    s.middle = (c, W, H, U) => {
      const k = Math.min(1, time()) * ramp(s.time, 0.4, 0.9);
      if (k <= 0) return;
      const list = V.flies.filter(f => V.plain(f) && f.grow > 0.6);
      c.beginPath();
      for (const f of list) {
        const o = least(list, o => (o === f ? 1e9 : away(o, f)), REACH * U);
        if (!o) continue;
        c.moveTo(f.x, f.y);
        c.lineTo(o.x, o.y);
      }
      if (TE.paperActs1.snips(c, k, U)) return;
      c.lineWidth = Math.max(1.4, U * 0.0034);
      c.strokeStyle = `rgba(110,190,255,${0.55 * k})`;
      c.setLineDash([U * 0.004, U * 0.011]);
      c.lineCap = 'round';
      c.stroke();
      c.setLineDash([]);
    };
    s.flies = (c, W, H, U) => {
      const p = (V.t - flash) / 0.4;
      if (flash && p < 1) {
        const E = eyesOf(q);
        hoop(c, (E[0].x + E[1].x) / 2, E[0].y, q.size * (0.2 + 0.5 * eOut(p)), U * 0.008 * (1 - p), BLUE.mid, 1 - p);
      }
    };
  }
  V.join('step', () => {
    if (game !== TE.game) wire();
    byHand = false;
  });
  const ink = V.ink;
  V.ink = q => (ink && ink(q)) || ((q.hero && S().buffs.catching > 0 && showing('dart')) || q.blue > V.t ? BLUE : null);
  V.join('number', o => {
    if (S().buffs.stare > 0) Object.assign(o, { size: o.size * 1.2, col: GOLD });
  });
  // How long there is left burns down round wherever you are looking (powers.js).
  const nothing = { step() {} };
  Object.assign(TE.powers.SHOW, { stare: { ...nothing, fuse: '#ff6a4d' }, catching: { ...nothing, fuse: '#6cc0ff' } });

  /* ---------- the small ones ---------- */
  // A hundred of a kind, and now and then a few of them do it for no reason. It has been paid already, and acts.js says how much.
  const small = {
    // all five of them, on the same beat
    common() {
      const list = ours('common').filter(able),
        b = A.next(0.42, 2);
      if (!list.length) return;
      const s = { kind: 'few', time: 0 };
      s.step = dt => {
        for (const q of list)
          if (s.time < b.wait - 0.07) {
            q.sq += (soft(ramp(s.time, 0.05, 0.3)) - q.sq) * towards(24, dt);
            q.sqv = 0;
          }
        if (s.time < b.wait - 0.07) return false;
        for (const q of list) if (able(q)) V.strike(q);
        A.sfx('slap', { at: b.at });
        return true;
      };
      s.pose = (q, p) => {
        if (!list.includes(q)) return;
        p.awake = true;
        p.cheeks = 0.8 * ramp(s.time, 0.05, 0.3);
        p.look = { x: 0, y: -0.9 };
      };
      shows.push(s);
    },
    // four notes, from left to right, and the last one together
    peeper() {
      const list = ours('peeper').sort((a, b) => a.x - b.x),
        b = A.next(0.2, 2),
        gap = A.BEAT * 2;
      if (!list.length) return;
      [5, 7, 8, 10].forEach((g, i) => {
        A.sfx('pipe', { at: b.at + i * gap, g, pan: panOf(list[0].x) });
        V.after(b.wait + i * gap, () => {
          for (const q of i < 3 ? [list[i % list.length]] : list) {
            cheer(q, i < 3 ? 1 : 1.6);
            sing(q, i === 3);
          }
        });
      });
    },
    // whatever is near enough stops where it is, for as long as they can keep it up
    redeye() {
      const list = ours('redeye');
      if (!list.length) return;
      const s = { kind: 'glance', time: 0 },
        x = list.reduce((n, q) => n + q.x, 0) / list.length,
        y = list.reduce((n, q) => n + q.y - q.size * 0.9, 0) / list.length,
        had = [],
        k = () => soft(ramp(s.time, 0.12, 0.3)) * (1 - soft(ramp(s.time, 1.5, 1.8)));
      s.step = dt => {
        V.lickBank = Math.min(V.lickBank, 0); // the others are too polite to eat in the middle of it
        if (k() > 0.6)
          for (const f of flies())
            if (!f.hung && had.length < 14 && Math.hypot(f.x - x, f.y - y) < V.U * 0.34) {
              hang(f);
              had.push(f);
              if (had.length < 4) A.sfx('hang', { n: had.length, pan: panOf(f.x) });
            }
        for (const f of had) if (f.hung && !f.dead && !f.held && !f.loose) hold(f, dt);
        return s.time > 1.8;
      };
      s.pose = (q, p) => {
        if (!list.includes(q)) return;
        p.blink = s.time < 0.14 ? 1 : 0;
        p.wide = k();
        p.look = { x: 0, y: -0.2 };
      };
      s.middle = (c, W, H, U) => {
        if (TE.paperActs1.glance(c, x, y, U, k(), list, had)) return;
        redden(c, x, y, U * 0.42, 0.85 * k());
        c.globalCompositeOperation = 'lighter';
        for (const q of list) for (const e of eyesOf(q)) shine(c, '255,60,40', e.x, e.y, e.r * 2.4, 0.34 * k(), halo);
        c.globalCompositeOperation = 'source-over';
        for (const f of had) if (f.hung && !f.dead) shine(c, '255,220,164', f.x, f.y, f.size * 0.95, 0.7 * k());
      };
      s.end = () => had.forEach(f => f.hung && letGo(f));
      shows.push(s);
    },
    // one of them breathes in, and three flies had not expected that
    bullfrog() {
      const q = ours('bullfrog').sort((a, b) => b.v - a.v)[0]; // whoever nobody is sitting in front of
      if (!q) return;
      const m = V.mouthOf(q),
        s = { kind: 'sip', time: 0 },
        blow = breeze(11, 0.27, true),
        k = () => soft(ramp(s.time, 0.1, 0.35)) * (1 - ramp(s.time, 1.3, 1.45)),
        list = flies()
          .filter(f => !f.hung && !f.loose)
          .sort((a, b) => away(a, m) - away(b, m))
          .slice(0, 3)
          .map((f, i) => ({ f, x0: f.x, y0: f.y, x: f.x, y: f.y, px: f.x, py: f.y, z: f.size, at: 0.3 + i * 0.16 }));
      for (const L of list) L.f.held = true;
      s.step = dt => {
        for (const L of list) {
          const u = ramp(s.time, L.at, L.at + 0.62),
            e = u * u,
            f = L.f;
          if (f.dead) continue;
          L.x = lerp(L.x0, m.x, e) + Math.sin(u * 8) * V.U * 0.02 * (1 - u);
          L.y = lerp(L.y0, m.y, e);
          L.px += (L.x - L.px) * towards(13, dt);
          L.py += (L.y - L.py) * towards(13, dt);
          Object.assign(f, { x: L.x, y: L.y, rot: u * (V.calm ? 1 : 9), size: L.z * (1 - 0.55 * e) });
          if (u < 1) continue;
          f.dead = true;
          q.sqv += 2;
          A.sfx('glp');
        }
        if (s.time > 2.15 && !s.last) {
          s.last = true;
          q.sqv = 6;
          A.sfx('burp', { k: 0.12 });
          for (let i = 0; i < 3; i++) {
            const [vx, vy, r] = [rnd(-0.03, 0.03), -rnd(0.07, 0.13), rnd(0.008, 0.014)].map(v => v * V.U);
            V.puffs.push({ x: m.x, y: m.y, vx, vy, r, t: -i * 0.06, life: 0.8 });
          }
        }
        return s.time > 2.4;
      };
      s.end = () => list.forEach(L => (L.f.dead = true));
      s.pose = (o, p) => {
        if (o !== q) return;
        p.awake = true;
        p.open = s.time < 1.4 ? soft(ramp(s.time, 0, 0.3)) : s.last ? 0.4 : 0;
        if (s.time > 1.4 && !s.last) {
          p.cheeks = 0.9;
          p.look = { x: s.time < 1.75 ? -1 : 1, y: 0 };
        }
      };
      s.flies = c => blow(c, m, q.size * 0.18, k(), list.filter(L => !L.f.dead));
      A.sfx('sip');
      shows.push(s);
    },
    // one of them has a blue tongue, and there are four more on the end of it
    dart() {
      const q = ours('dart').filter(able).sort((a, b) => b.x - a.x)[0],
        f = q && nearest(flies().filter(f => !f.still), q, V.U * 0.7);
      if (!f) return;
      f.held = true;
      q.blue = V.t + 1.6;
      V.shoot(q, f, {
        w: 1.1,
        onHit(g) {
          V.stick(g, f);
          V.smack(f.x, f.y, f.size * 0.5);
          strand([f], q, () => 0, 4);
        }
      });
      A.sfx('spark', { n: 0, pan: panOf(q.x) });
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
  // Painted afresh, and not from a stamp, because nobody knows how large it is going to be.
  function bug(c, x, y, z, rot = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(z / 40, z / 40);
    TE.flies.FLIES.fly(c, 0.35, 0);
    c.restore();
  }
  const icons = {
    // six of them, and one fly
    common: icon(c => {
      for (const [w, col] of [
        [6, '#a82a4c'],
        [3.6, '#ff6d8a']
      ]) {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.52;
          c.moveTo(Math.cos(a) * 25, Math.sin(a) * 25);
          c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8);
        }
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      bug(c, 0, 1, 29);
    }),
    // a note, and a ring that has got there
    peeper: icon(c => {
      hoop(c, 0, 0, 18.5, 3, GOLD);
      c.translate(-10.8, -14.6);
      c.scale(0.467, 0.467);
      note(c, CREAM);
    }),
    redeye: icon(c => {
      oval(c, 0, 0, 18.5, 18.5);
      c.fillStyle = '#17502a';
      c.fill();
      oval(c, 0, 0, 15.4, 15.4);
      c.fillStyle = '#e4362f';
      c.fill();
      oval(c, 0, 0, 3.4, 12);
      c.fillStyle = '#1b0a0c';
      c.fill();
      oval(c, 5.4, -6.2, 3.2, 2.9);
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.fill();
    }),
    // most of a bullfrog is mouth
    bullfrog: icon(c => {
      const { skin, ink } = LOOKS.bullfrog;
      oval(c, 0, 3, 23, 19);
      c.fillStyle = skin;
      c.fill();
      for (const d of [-1, 1]) {
        oval(c, d * 11, -12.5, 7.4, 7.4);
        c.fillStyle = ink;
        c.fill();
        oval(c, d * 11, -12.5, 5.6, 5.6);
        c.fillStyle = LOOKS.bullfrog.eye.iris;
        c.fill();
        oval(c, d * 10, -11.4, 3.2, 2.2);
        c.fillStyle = '#1b1a14';
        c.fill();
      }
      oval(c, 0, 6.5, 17, 11.5);
      c.fillStyle = ink;
      c.fill();
      oval(c, 0, 6.8, 14.8, 9.3);
      c.fillStyle = '#7d1f35';
      c.fill();
      bug(c, 1, 5.5, 18, 0.6);
    }),
    // one has it from the other
    dart: icon(c => {
      for (const [w, col] of [
        [9, '#17418a'],
        [5.4, '#58b4ff'],
        [1.8, '#f2fbff']
      ]) {
        c.beginPath();
        c.moveTo(-9, 11);
        c.lineTo(-7, -3);
        c.lineTo(6, 4);
        c.lineTo(9, -9);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      bug(c, -8, 9, 21.5, -0.25);
      bug(c, 8.5, -8, 21.5, 0.25);
    })
  };
  TE.paperActs1.icons(icons);

  /* ---------- sounds ---------- */
  const at = d => hz(degree(d) + 24); // the d-th note, from the D above middle C at 5
  let blowing = null; // the long breath, for as long as it lasts
  Object.assign(A.SFX, {
    // Forty of them, through the nose.
    gasp(d, t, o) {
      const k = (o.secs || 0.7) * 1000;
      for (let i = 0; i < 7; i++)
        grit(out(d, (i / 3 - 1) * 0.8, t), t + i * 0.022, { f: 380 + i * 45, f1: 1300 + i * 170, q: 0.9, a: k * (0.55 - i * 0.03), d: 70, l: 0.17 });
    },
    // They leave together, and they get there together. out: how long they are on their way. n: how many flies.
    forty(d, t, o) {
      const z = t + (o.out || OUT),
        n = o.n || 0;
      grit(d, t, { f: 520, f1: 3600, q: 1, a: (o.out || OUT) * 900, d: 30, l: 0.38 });
      for (let i = 0; i < 6; i++)
        hit(out(d, (i / 2.5 - 1) * 0.8, t), t + i * 0.004, { f: [[0, 400 + i * 30], [16, 800 + i * 40]], a: 1, d: 34, l: 0.07 });
      grit(d, z, { f: 3400, f1: 900, q: 0.7, a: 0.4, d: 85, l: 0.54 });
      hit(d, z, { type: 'triangle', f: [[0, 420], [20, 180], [240, 140]], a: 1, h: 14, d: 300, l: 0.3 });
      hit(d, z, { f: [[0, 170], [110, 52]], a: 2, h: 30, d: 360, l: 0.32 });
      const c = triad();
      [c[0], c[2], c[0] + 5, c[1] + 5, c[2] + 5, c[0] + 10].forEach((g, i) =>
        hit(d, z + 0.004 + i * 0.002, { type: 'triangle', f: at(g), a: 2, h: 20, d: 620, l: 0.095 })
      );
      for (let i = 0; i < Math.min(18, n); i++) {
        const x = at(5 + Math.floor(Math.random() * 9));
        hit(out(d, rnd(-0.8, 0.8), t), z + 0.012 + i * 0.011, { f: [[0, x * 1.8], [12, x]], a: 1, d: 70, l: 0.1 });
      }
      A.duck(0.2, 0.7);
    },
    patter(d, t, o) {
      const f = at(10 + ((o.n * 3) % 7));
      hit(d, t, { f: [[0, f * 0.7], [18, f]], a: 1, d: 70, l: 0.17 });
    },
    // Two bars' notice: somebody has cleared their throat.
    ahem(d, t, o) {
      for (const k of [0, 1]) {
        hit(d, t + k * o.gap, { type: 'triangle', f: [[0, 900], [12, 620]], a: 0.6, d: 60, l: 0.3 });
        grit(d, t + k * o.gap, { f: 2200, q: 1.4, a: 0.4, d: 16, l: 0.24 });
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
    // Something very large leaves the ground.
    'a.leap'(d, t) {
      grit(d, t, { f: 220, f1: 900, q: 0.8, a: 120, d: 160, l: 0.3 });
      hit(d, t, { f: [[0, 60], [160, 130]], a: 20, d: 200, l: 0.3 });
    },
    // And comes down.
    thump(d, t) {
      hit(d, t, { f: [[0, 120], [90, 38]], a: 1, h: 20, d: 420, l: 0.56 });
      grit(d, t, { f: 900, f1: 260, q: 0.6, a: 1, d: 260, l: 0.45 });
      grit(d, t + 0.05, { f: 2600, f1: 1100, q: 0.7, a: 30, d: 320, l: 0.2 });
    },
    // Something very large comes up, and would rather not be heard.
    'a.surface'(d, t) {
      grit(d, t, { f: 300, f1: 1300, q: 0.9, a: 260, d: 240, l: 0.38 });
      for (let i = 0; i < 4; i++) hit(d, t + 0.1 + i * 0.07, { f: [[0, 300 + i * 70], [30, 620 + i * 120]], a: 3, d: 60, l: 0.1 });
    },
    // A hand going past.
    waft(d, t) {
      grit(d, t, { f: 600, f1: 1500, q: 1.3, a: 50, d: 90, l: 0.42 });
    },
    pipe(d, t, o) {
      VOICES.peeper(d, t, degree(o.g), 1);
    },
    // Two eyes open, and a hand is laid on the strings.
    stare(d, t) {
      grit(d, t, { f: 3000, f1: 160, q: 0.8, a: 2, d: 420, l: 0.3 });
      for (const [k, l] of [[1, 0.13], [1.006, 0.11], [1.5, 0.055], [2.01, 0.035]]) hit(d, t + 0.05, { f: hz(12) * k, a: 30, h: 260, d: 1900, l });
      hit(d, t + 0.05, { f: at(15), a: 2, d: 900, l: 0.05 });
    },
    // One more that has stopped where it was.
    hang(d, t, o) {
      const f = at(12 + ((o.n || 0) % 6));
      hit(d, t, { f, a: 1, d: 130, l: 0.1 });
      hit(d, t, { f: f * 2.76, a: 1, d: 50, l: 0.04 });
    },
    // The only other thing there is to hear.
    'a.hush'(d, t, o) {
      for (const [a, v] of [[0, 1], [0.19, 0.7]]) hit(d, t + a, { f: [[0, 82], [70, 50]], a: 6, d: 170, l: 0.34 * v * (o.k || 1) });
    },
    'a.blink'(d, t) {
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
      grit(d, t, { f: 420, f1: 1700, q: 1.6, a: 700, d: 160, l: 0.24 });
    },
    // Something you would rather not have touched.
    catching(d, t) {
      [5, 6, 8, 9, 11].forEach((g, i) => hit(d, t + i * 0.05, { type: 'triangle', f: [[0, at(g) * 1.06], [30, at(g)]], a: 1, d: 260, l: 0.13 }));
      grit(d, t + 0.1, { type: 'highpass', f: 5200, q: 0.7, a: 120, d: 260, l: 0.08 });
    },
    // One more has it. n: how many that makes.
    spark(d, t, o) {
      const f = at(5 + Math.min(12, o.n || 0));
      hit(d, t, { type: 'triangle', f: [[0, f * 1.7], [9, f]], a: 0.6, d: 95, l: 0.3 });
      hit(d, t, { type: 'square', f: [[0, f * 3], [12, f * 2]], a: 0.5, d: 26, l: 0.045 });
      grit(d, t, { type: 'highpass', f: 5600, q: 0.7, a: 0.4, d: 16, l: 0.26 });
    },
    cured(d, t) {
      [9, 7, 5].forEach((g, i) => hit(d, t + i * 0.07, { type: 'triangle', f: at(g), a: 2, d: 220, l: 0.09 }));
    }
  });

  const CASTS = { common: together, peeper: encore, redeye: stare, bullfrog: wide, dart: contagious };
  for (const id in CASTS) {
    TE.acts.add('giga.' + id, { cast: act(id, CASTS[id]), small: small[id], icon: icons[id] });
    if (again[id]) TE.acts.add('giga.' + id, { press: again[id] });
  }
  // for looking at them
  TE.actsA = { shows, encore: () => showing('peeper') };
})(typeof window !== 'undefined' ? window : globalThis);
