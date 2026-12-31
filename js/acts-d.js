/* Toadal Eclipse: what somebody out of an egg can do.
   They have two things in their blood. The first is what happens, and is called the verb; the second is how, and is called the mod. Six times
   six is thirty-six, and nobody has drawn thirty-six of anything: each verb below asks its mod what colour it is, what falls out of it, what
   is left lying about afterwards, and what kind of evening it is meanwhile.
     storm    lightning, eight times, and eight flies who were in the way. They come down done to a turn, and somebody has their mouth open
     frost    every fly stops where it is, in a small crystal. A tongue goes through it like a spoon through the top of an egg
     ember    whatever you catch sets fire to the one next to it, and that one to the next
     moon     the tide turns. Everything in the sky goes into one large ball, and then the ball goes into you
     gold     late sun, at whatever time it is. Every tongue leaves a line of gold in the air, and every catch drops a coin of light
     moss     it grows. Over the bank, over the pads, and out of all of it come recruits
   As a mod each of them does the same to every verb, so that after a while people know it when they see it: storm brings its weather, and does it
   again; frost comes in from the edges of the picture; ember is as warm as your streak is long; moon is a light from above; gold ends in
   coins; moss has leaves on, and ends in recruits. Twice the same is the largest there is.
   What it all pays is in rares.js, and who asks for it is in acts.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval, smooth, mix, alpha, seeded, TAU } = TE.draw,
    { drawToad } = TE.toads,
    { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))),
    towards = (rate, dt) => 1 - Math.exp(-rate * dt),
    apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const S = () => TE.game.state,
    panOf = x => clamp((x / V.W) * 1.5 - 0.75, -0.8, 0.8),
    sfx = (name, o) => A.sfx(name, o),
    GOLD = '#ffe27a',
    FLAT = 0.34; // how flat something round looks when it is lying on the water

  /* ---------- what is in their blood ---------- */
  // hot: the middle of it, lit: its light side, main, deep: its dark side, ink: the line round it, glow: its light, in red, green and blue.
  const BLOOD = {
    storm: { hot: '#ffffff', lit: '#c6dcff', main: '#7f9fe6', deep: '#33457d', ink: '#1a2549', glow: '164,196,255' },
    frost: { hot: '#ffffff', lit: '#e2f8ff', main: '#a4e0f5', deep: '#3d8ab2', ink: '#1b5472', glow: '178,234,255' },
    ember: { hot: '#fff6cc', lit: '#ffc65c', main: '#ff8b33', deep: '#c4451b', ink: '#6a2011', glow: '255,150,62' },
    moon: { hot: '#ffffff', lit: '#f1edff', main: '#cbc3f3', deep: '#6d65ab', ink: '#2d2b5c', glow: '220,214,255' },
    gold: { hot: '#fffce4', lit: '#ffec9c', main: '#ffcf48', deep: '#b97a14', ink: '#5d3a08', glow: '255,216,104' },
    moss: { hot: '#f6ffdc', lit: '#cfee90', main: '#8ec54c', deep: '#407c2d', ink: '#1f4220', glow: '182,238,126' }
  };

  /* ---------- small pictures ---------- */
  // Everything there is to see is painted once, and stamped from then on: PIC below says what there is. Each is drawn as if it were 100 units
  // large, about (0, 0): its middle, or the ground for whatever stands on it. at: how large it usually is, as a share of the pond.
  // fn(c, B, i, m): B the colours, m whose, i which one of n.
  const OUT = TE.paperActs2, // the same things out of paper: as soon as there is any, that is what is painted
    PIC = {},
    made = TE.lost.keep(new Map()),
    was = { U: 0, W: 0, H: 0, dpr: 0, pond: '' }; // for which pond, and how large
  const paper = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
  function pic(id, m = 'storm', i = 0) {
    const key = id + '.' + m + '.' + i;
    let p = made.get(key);
    if (p) return p;
    if ((p = OUT.pic(id, m, i))) return made.set(key, p) && p; // out of paper
    const q = PIC[id],
      [l, t, w, h] = q.box,
      k = Math.min(5, (q.at * V.U * V.dpr * 1.1) / 100),
      cv = paper(w * k, h * k),
      c = cv.getContext('2d');
    c.scale(k, k);
    c.translate(-l, -t);
    c.lineJoin = c.lineCap = 'round';
    q.fn(c, BLOOD[m], i, m);
    made.set(key, (p = { cv, l, t, w, h, k, key }));
    return p;
  }
  // The same picture in the light of the hour, for whatever is not a light itself.
  const lit = (p, own = 0.35) => p.paper ? OUT.lit(p) : TE.light.lit('d.' + p.key, p.cv, 'near', 1, p.k, { tall: true, own, plain: 0.25 });
  // z: how large, x, y: where. turn: radians, and sx, sy squash it.
  function stamp(c, p, x, y, z, turn = 0, sx = 1, sy = 1, cv = p.cv) {
    const k = z / 100;
    if (!turn && sx === 1 && sy === 1) return c.drawImage(cv, x + p.l * k, y + p.t * k, p.w * k, p.h * k);
    c.save();
    c.translate(x, y);
    if (turn) c.rotate(turn);
    c.scale(sx * k, sy * k);
    c.drawImage(cv, p.l, p.t, p.w, p.h);
    c.restore();
  }
  // Something the size of the whole pond: painted once for each size, at no more than one and a half times as many points as it has.
  function sheet(id, fn, sharp = 1.5) {
    const key = 'sheet.' + id;
    let cv = made.get(key) || (OUT.sheet && OUT.sheet(id));
    if (!cv) {
      const k = Math.min(sharp, V.dpr);
      cv = paper(V.W * k, V.H * k);
      const c = cv.getContext('2d');
      c.scale(k, k);
      c.lineJoin = c.lineCap = 'round';
      fn(c, V.W, V.H, V.U);
      made.set(key, cv);
    }
    return cv;
  }
  const fill = (c, col, ink, w) => {
    c.fillStyle = col;
    c.fill();
    if (!ink) return;
    c.lineWidth = w;
    c.strokeStyle = ink;
    c.stroke();
  };
  const poly = (c, pts) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
  const blob = (c, pts) => {
    c.beginPath();
    smooth(c, pts);
  };
  const glow = rgb => {
    const key = 'glow.' + rgb;
    let cv = made.get(key);
    if (cv) return cv;
    cv = paper(128, 128);
    const c = cv.getContext('2d'),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, a] of [[0, 1], [0.3, 0.55], [0.62, 0.17], [1, 0]]) g.addColorStop(at, `rgba(${rgb},${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    made.set(key, cv);
    return cv;
  };
  const shine = (c, rgb, x, y, rx, ry, a) => {
    if (a < 0.01 || OUT.shine(c, rgb, x, y, rx, ry, a)) return;
    c.globalAlpha = Math.min(1, a);
    c.drawImage(glow(rgb), x - rx, y - ry, rx * 2, ry * 2);
    c.globalAlpha = 1;
  };
  // The edges of the picture in one colour, and in the middle only so much of it: 0 is nothing, 1 is as much as at the edges.
  const rim = (c, rgb, a, W, H, middle = 0) => {
    if (a < 0.01 || OUT.rim(c, rgb, a, W, H, middle)) return;
    const key = 'rim.' + rgb + '.' + middle;
    let cv = made.get(key);
    if (!cv) {
      cv = paper(96, 96);
      const k = cv.getContext('2d'),
        g = k.createRadialGradient(48, 46, 26, 48, 48, 68);
      for (const [at, v] of [[0, 0], [0.5, 0.3], [1, 1]]) g.addColorStop(at, `rgba(${rgb},${middle + (1 - middle) * v})`);
      k.fillStyle = g;
      k.fillRect(0, 0, 96, 96);
      made.set(key, cv);
    }
    c.globalAlpha = Math.min(1, a);
    c.drawImage(cv, 0, 0, W, H);
    c.globalAlpha = 1;
  };

  /* ---------- whose turn it is ---------- */
  // What is on: { t: the ability (rares.js), verb, mod, time: how long it has been on, T: how long it is meant to be, k: how much of it there is
  // to see just now, 0 to 1, end: when it was over, q: who does it, from: their mouth ... }. The last of one may overlap the first of another.
  const shows = [],
    VERB = {},
    MOD = {};
  const shut = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on);
  const cast = verb => (t, done) => {
    if (shut()) return done(0.5);
    while (shows.length > 1) drop(shows[0]);
    const mod = t.mod || verb,
      s = {
        ...{ t, done, verb, mod, B: BLOOD[mod], own: BLOOD[verb], T: t.time, time: 0, k: 0, end: 0, out: 0.42, speed: 2.3 },
        ...{ grand: verb === mod && !t.auto, small: !!t.auto, twice: mod === 'storm' && !t.again && !t.auto, hot: 0, bright: 0, light: {} },
        open: 0,
        look: null
      };
    s.first = mod === 'storm' && t.again > 0;
    s.second = s.twice && !s.first;
    s.q = actor(t);
    s.from = mouth(s.q);
    begin(s);
    shows.push(s);
    VERB[verb].start(s);
    if (MOD[mod].start) MOD[mod].start(s);
  };
  // How it went, from 0 to 1, and where the sum comes from.
  function tell(s, score, at) {
    if (s.told) return;
    s.told = true;
    s.score = clamp(score, 0, 1);
    if (at) s.t.at = at;
    s.done(s.score);
  }
  function close(s) {
    if (s.end) return;
    s.end = s.time;
    if (VERB[s.verb].close) VERB[s.verb].close(s);
    if (MOD[s.mod].close) MOD[s.mod].close(s);
  }
  function drop(s) {
    const i = shows.indexOf(s);
    if (i < 0) return;
    close(s);
    shows.splice(i, 1);
    if (VERB[s.verb].gone) VERB[s.verb].gone(s);
    leave(s);
    tell(s, 0.5);
  }
  // The pond has changed its size in the middle of all this. Everything that has a place gets the same place again; if it is another pond
  // altogether (somebody has turned their phone round), whatever was on is over, and has been paid.
  function resize(kx, ky) {
    if (Math.abs(kx - 1) > 0.15 || Math.abs(ky - 1) > 0.15) {
      loose.length = dots.length = snacks.length = rests.length = hops.length = 0;
      for (const s of shows.slice()) drop(s);
      return;
    }
    const move = o => {
      for (const [k, n] of [['x', kx], ['y', ky], ['x0', kx], ['y0', ky], ['x1', kx], ['y1', ky], ['low', ky]]) if (typeof o[k] === 'number') o[k] *= n;
    };
    for (const list of [loose, dots, snacks, rests, hops]) list.forEach(move);
    for (const s of shows) {
      s.roofed = null;
      for (const o of [s.from, s.ball, s.b0, s.tree, s.at, s.last]) if (o) move(o);
      for (const list of [s.ice, s.piles, s.trails, s.burnt]) if (list) list.forEach(move);
      for (const ch of s.chains || []) [ch.at, ...ch.pts].forEach(move);
    }
  }
  const FADE = 0.9; // how long the last of it takes to go
  // you, and all the others
  const everybody = fn => {
    for (const q of V.toads) fn(q);
    if (V.hero) fn(V.hero);
  };
  function step(dt) {
    if (V.U !== was.U || V.W !== was.W || V.H !== was.H || V.dpr !== was.dpr || S().pond !== was.pond) {
      if (was.W && (V.W !== was.W || V.H !== was.H)) resize(V.W / was.W, V.H / was.H);
      Object.assign(was, { U: V.U, W: V.W, H: V.H, dpr: V.dpr, pond: S().pond });
      made.clear();
    }
    const off = shut();
    if (off) {
      for (const s of shows.slice()) drop(s);
      loose.length = dots.length = snacks.length = rests.length = hops.length = 0;
    }
    for (const s of shows.slice())
      try {
        s.time += dt;
        if (s.t.done && !s.end) close(s);
        s.k = s.end ? 1 - ramp(s.time, s.end, s.end + FADE) : ramp(s.time, 0.05, 0.75);
        s.hot = s.mod === 'ember' ? s.hot + (Math.min(1, S().streak.n / 50) - s.hot) * towards(4, dt) : 0;
        s.bright = s.mod === 'moon' ? (s.t.best || TE.game.derived.night ? 1 : 0.45) : 0;
        act(s, dt);
        VERB[s.verb].step(s, dt);
        if (MOD[s.mod].step) MOD[s.mod].step(s, dt);
        if (s.end && s.time > s.end + FADE + (s.more || 0)) drop(s);
      } catch (e) {
        drop(s); // nobody is left standing there with their mouth open
        throw e;
      }
    hour();
    stepLoose(dt);
  }
  // Which layer somebody paints on: a verb and a mod may both have something there.
  for (const layer of ['sky', 'water', 'middle', 'flies', 'front', 'top'])
    V.join(layer, (c, W, H, U) => {
      for (const s of shows) {
        const v = VERB[s.verb][layer],
          m = MOD[s.mod][layer];
        if (v) v(s, c, W, H, U);
        if (m) m(s, c, W, H, U);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
      }
      if (LOOSE[layer]) LOOSE[layer](c, W, H, U);
    });

  // What kind of evening it is. dull: how much of the light goes, as it does before rain. wet: how hard it looks as if it is raining. It is
  // only for show: what the rules call rain is in core.js. hour: the light of another time of day.
  let holding = 0;
  function hour() {
    let dull = 0,
      wet = 0,
      at = 0;
    for (const s of shows) {
      const L = s.light;
      dull = Math.max(dull, (L.dull || 0) * s.k);
      wet = Math.max(wet, (L.wet || 0) * s.k);
      if (L.hour && !s.end && s.time > s.out) at = L.hour;
    }
    if (dull > 0.02) V.air.rain = Math.max(V.air.rain, dull);
    if (wet > 0.02) V.rainK = Math.max(V.rainK, wet);
    if (at && !V.held) V.held = holding = at;
    else if (!at && holding) {
      if (V.held === holding && !(TE.finale && TE.finale.on)) V.held = 0;
      holding = 0;
    }
  }

  /* ---------- who does it ---------- */
  // You, if it is you. Or the one of its kind who is easiest to see. And if there is nobody of its kind in the pond, it leans into the picture.
  const here = q => !q.dropY && !q.up && !q.on && !q.home && !q.away && !q.gone && !q.hidden;
  function actor(t) {
    const r = t.rare,
      id = r ? r.k : t.kind;
    if (!r || S().me === r.u) return V.hero;
    const own = V.toads.filter(q => q.id === id && here(q)),
      self = own.find(q => q.rare && q.rare.u === r.u);
    if (self) return self;
    // how much of somebody is behind somebody else
    const hidden = q => V.toads.reduce((n, o) => n + (o !== q && o.v > q.v && Math.abs(o.x - q.x) < q.size * 0.6 && o.y - o.size < q.y - q.size * 0.3 ? 1 : 0), 0) + (Math.abs(q.x - V.hero.x) < V.hero.size * 0.6 && q.v < V.hero.v ? 2 : 0);
    return own.sort((a, b) => hidden(a) - hidden(b) || b.v - a.v)[0] || guest(r);
  }
  // It has come in from the side, large, holding on to the edge of the picture. It is made like anybody else.
  const GUEST = 0.4;
  function guest(r) {
    return { id: r.k, rare: r, guest: true, k: 0, to: 1, v: 0.9, x: 0, y: 0, size: V.U * GUEST, turn: 0.55, hats: [], sq: 0, sqv: 0, hop: 0, dropY: 0, dx: 0, dip: 0, lean: 0, seed: 1, look: { x: 0.6, y: -0.4 }, busy: 0 };
  }
  function seat(q) {
    const z = (q.size = V.U * GUEST),
      k = soft(q.k);
    q.x = lerp(-z * 0.95, -z * 0.03, k);
    q.y = V.H * (V.H < 460 ? 0.8 : 0.84) + (1 - k) * z * 0.12;
    q.turn = lerp(0.2, 0.52, k);
  }
  // Where a mouth is, whoever's.
  function mouth(q) {
    if (!q.guest) return V.mouthOf(q);
    seat(q);
    const m = TE.toads.mouthPoint(q.id),
      z = q.size / 100;
    return { x: q.x - m.y * z * Math.sin(q.turn), y: q.y + m.y * z * Math.cos(q.turn) };
  }
  function begin(s) {
    const { q } = s;
    s.name = X.BLENDS[s.verb] && X.BLENDS[s.verb][s.mod];
    q.acting = s;
    if (q.guest) return sfx('d.lean', { pan: -0.6 });
    if (!q.hero && (q.id === 'spadefoot' || q.id === 'purple')) q.rise = q.rise || 0.01; // it was asleep in the mud
    // it stands up, so to speak
    if (!q.hero)
      s.paint = (c, draw) => {
        const k = 1 + 0.34 * (s.up || 0),
          p = V.where(q);
        c.save();
        c.translate(p.x, p.y);
        c.scale(k, k);
        c.translate(-p.x, -p.y);
        draw();
        c.restore();
      };
  }
  function leave(s) {
    const { q } = s;
    if (q.acting === s) q.acting = null;
    if (s.paint && q.paint === s.paint) q.paint = null;
    if (q.rise !== undefined && !q.guest) delete q.rise;
  }
  // They breathe in, and at s.out it comes out. After that each verb says what they are doing: s.open their mouth, s.look where they look.
  function act(s, dt) {
    const { q, time } = s,
      before = time - dt,
      on = s.end ? 1 - ramp(time, s.end + 0.2, s.end + 0.7) : 1;
    s.up = V.calm ? on * ramp(time, 0, 0.3) : on * (time < 0.3 ? Math.max(0, past(time / 0.3)) : 1);
    if (s.paint && !q.paint && here(q)) q.paint = s.paint; // hands.js tidies up after everybody, every time
    if (q.rise !== undefined && !q.guest) q.rise = on * ramp(time, 0, 0.18);
    if (q.guest) {
      // once it has done what it came for it only looks round the corner
      const most = time > s.out + 1.3 ? Math.max(0.6, q.k - dt * 0.8) : 1;
      q.k = clamp(q.k + (dt * (s.end ? -1 : 1)) / 0.34, 0, most);
      seat(q);
      q.sqv += (-q.sq * 200 - q.sqv * 12) * Math.min(dt, 0.03);
      q.sq = clamp(q.sq + q.sqv * Math.min(dt, 0.03), -1, 1);
      if (q.busy > 0) q.busy -= dt;
    }
    if (time < s.out) {
      if (!V.calm) q.sq += (-0.85 - q.sq) * towards(14, dt);
      q.puffTo = 0.7;
      q.puffT = 0.05;
    } else if (before < s.out) {
      s.from = mouth(q);
      q.sqv = V.calm ? 0 : 15;
      q.busy = 0.4;
      if (!q.hero && !q.guest && !V.calm) V.hop(q, 0.5);
      if (!q.guest && !V.calm) TE.powers.ring({ x: q.x, y: q.y, from: 0.04, to: 0.62, life: 0.75, w: 0.028, a: 0.55, col: s.own.glow });
      if (!s.small && s.name) title(s);
    }
    if (s.look) q.aimAt = { x: s.look.x, y: s.look.y, t: V.t + 0.15 };
  }
  // Its name, once, over whoever does it.
  function title(s) {
    const q = s.q,
      U = V.U,
      x = q.guest ? q.x + q.size * 0.75 : q.x,
      y = q.guest ? q.y - q.size * 1.05 : V.where(q).y - q.size * (q.hero ? 1.2 : 1.6);
    V.pop(x, Math.max(y, V.hudH + U * 0.1), s.second ? 'again' : s.name, { size: clamp(U * 0.056, 20, 40), col: s.B.lit, life: 1.5, rise: 0.035 });
  }
  V.join('under', (c, q, at) => {
    const s = q.acting;
    if (!s || q.hero) return;
    const z = q.size * (0.9 + 0.35 * s.up);
    c.globalCompositeOperation = 'lighter';
    shine(c, s.own.glow, at.x, at.y - z * 0.5, z * 1.15, z * 1.05, 0.62 * s.up * (s.end ? s.k : 1));
    c.globalCompositeOperation = 'source-over';
  });
  function pose(q, p) {
    const s = q.acting;
    if (s) {
      p.awake = true;
      if (s.time < s.out) p.blink = Math.max(p.blink || 0, ramp(s.time, 0.08, 0.2));
      p.open = Math.max(p.open || 0, s.open);
      if (s.end || s.time > s.out) p.glow = Math.max(p.glow || 0, 0.3 * s.up * (1 - ramp(s.time, s.out, s.out + 0.8)));
    }
    for (const s of shows) if (VERB[s.verb].pose) VERB[s.verb].pose(s, q, p);
  }
  V.join('pose', pose);
  function drawGuest(c, s) {
    const q = s.q;
    if (!q.guest || q.k <= 0) return;
    const p = { look: q.look, blink: 0, open: q.busy > 0 ? 1 : 0, puff: s.time < s.out ? 0.7 : 0, squash: clamp(q.sq + Math.sin(V.t * 1.9) * 0.04, -1, 1), t: V.t };
    if (s.look) {
      const m = mouth(q),
        d = Math.hypot(s.look.x - m.x, s.look.y - m.y) || 1,
        a = Math.atan2(s.look.y - m.y, s.look.x - m.x) - q.turn;
      q.look.x += (Math.cos(a) * Math.min(1, d / 90) - q.look.x) * 0.2;
      q.look.y += (Math.sin(a) * Math.min(1, d / 90) - q.look.y) * 0.2;
    }
    pose(q, p);
    c.save();
    c.translate(q.x, q.y);
    c.globalCompositeOperation = 'lighter';
    shine(c, s.own.glow, q.size * 0.4, -q.size * 0.6, q.size, q.size * 0.9, 0.34 * q.k);
    c.globalCompositeOperation = 'source-over';
    c.rotate(q.turn);
    drawToad(c, TE.variants.look(q.rare), 0, 0, q.size, p, V.dpr, 'near', 1);
    c.restore();
  }
  // How long ago whatever came out of them got to this place. Less than nothing: it is still on its way.
  const since = (s, x, y) => s.time - s.out - Math.hypot(x - s.from.x, (y - s.from.y) * (y > V.hz * V.H ? 1.6 : 1)) / (V.U * s.speed);

  /* ---------- whatever falls, flies or lies about ---------- */
  // They outlive whoever let them go, so they are nobody's.
  const loose = [], // small pictures in the air
    dots = [], // sparks: only a dot, in one of these colours
    snacks = [], // on their way into somebody's mouth
    rests = [], // what has come down, and lies on the water for a while
    INKS = ['#fffbe4', '#ffd05a', '#ff8b33', '#c6dcff', '#e2f8ff', '#ffe27a', '#d8f3a0', '#e4dcff', '#d8432a', '#8f9aa8'],
    many = n => (V.calm ? Math.ceil(n * 0.4) : V.slow ? Math.ceil(n * 0.6) : n);
  // o: vx, vy in ponds a second, g: how heavy, z: how large, life, turn, vr: how fast it turns, low: where the water is for it,
  // hops: how often it bounces, wet: whether it makes a ring, on(p): it has come down, flip: like a coin, sway: like a leaf, wait, draw(c, p, U)
  const LOOSE_MOST = 120;
  function toss(id, m, i, x, y, o) {
    if (loose.length >= (V.slow ? 60 : LOOSE_MOST)) return null;
    const p = { ...{ id, m, i, x, y, vx: 0, vy: 0, g: 0.9, z: 0.03, t: 0, life: 1, turn: rnd(0, TAU), vr: rnd(-7, 7), low: 0, hops: 0, sway: 0, flip: 0, fade: 0.25, seed: rnd(0, 9), layer: 0 }, ...o };
    if (p.wait) p.t = -p.wait;
    loose.push(p);
    return p;
  }
  // n sparks, in some of the colours above.
  function sparks(x, y, n, cols, speed = 0.2, o = {}) {
    n = many(n);
    for (let i = 0; i < n && dots.length < 170; i++) {
      const a = o.up ? -Math.PI / 2 + rnd(-o.up, o.up) : rnd(0, TAU),
        v = speed * rnd(0.35, 1);
      dots.push({ x, y, vx: Math.cos(a) * v + (o.wind || 0), vy: Math.sin(a) * v, g: o.g === undefined ? 0.5 : o.g, r: rnd(0.0022, 0.0048) * (o.r || 1), t: 0, life: rnd(0.35, 0.8) * (o.life || 1), c: cols[i % cols.length] });
    }
  }
  // Something comes down in the water and stays: where, how near it is, and for how long.
  function rest(id, m, i, x, y, z, life, o) {
    if (rests.length > 26) rests.splice(rests.findIndex(r => !r.keep) < 0 ? 0 : rests.findIndex(r => !r.keep), 1);
    const r = { ...{ id, m, i, x, y, z, life, t: 0, v: V.depthOf(y), seed: rnd(0, 9) }, ...o };
    rests.push(r);
    return r;
  }
  // Somewhere on the water: not under your own feet, and not where nobody could see it. near: rather here.
  function puddle(near) {
    const h = V.hero;
    let best = null,
      most = -1e9;
    for (let i = 0; i < 26; i++) {
      const x = near ? clamp(near + rnd(-0.24, 0.24) * V.W, V.W * 0.05, V.W * 0.92) : rnd(0.06, 0.9) * V.W,
        v = rnd(0.04, 0.96),
        y = V.waterY(v);
      if (Math.abs(x - h.x) < h.size * 0.62 && v < h.v + 0.03 && v > 0.3) continue;
      // the less there is in front of it, the better: somebody, or only what they are sitting on
      let n = Math.random() * 0.6;
      for (const q of V.toads) {
        if (q.v <= v || q.away) continue;
        const dx = Math.abs(q.x - x) / q.size,
          up = (q.y - y) / q.size;
        if ((dx < 0.5 && up < 0.95) || (up < 0.34 && dx < 0.95)) n -= 1;
      }
      for (const r of rests) if (Math.abs(r.x - x) < V.W * 0.09 && Math.abs(r.y - y) < V.H * 0.05) n -= 0.8; // and not on top of the last one
      if (n > most) {
        most = n;
        best = { x, y, v };
      }
    }
    return best || { x: V.W * 0.2, y: V.waterY(0.9), v: 0.9 };
  }

  // Whoever has nothing better to do, has a mouth, and is awake.
  const able = q => here(q) && !V.NO_TONGUE[q.id] && q.id !== 'wood' && !(q.id === 'spadefoot' && !q.hero && !(V.mudK > 0.5));
  // Who is under it. They take turns.
  function under(x, first) {
    let best = null,
      least = 1e9;
    if (first && able(V.hero)) return V.hero;
    everybody(q => {
      if (!able(q)) return;
      let n = Math.abs(q.x - x) / V.U + (q.hero ? 0.05 : 0) - q.v * 0.08;
      for (const o of snacks) if (o.q === q) n += 0.22;
      if (V.t - (q.served || -9) < 2.5) n += 0.12;
      if (n < least) {
        least = n;
        best = q;
      }
    });
    return best;
  }
  // Down it goes, into a mouth that is open already. o: z how large, wait: how long it hangs there first, T: how long it falls,
  // art(c, f, U): how it is painted, trail(f): what it leaves behind it, home(f): it is in.
  function serve(x, y, q, o) {
    const f = { ...{ x, y, x0: x, y0: y, q, t: -(o.wait || 0.2), T: 0.56, z: V.U * 0.055, spin: rnd(4, 8) * (Math.random() < 0.5 ? -1 : 1), puff: 0 }, ...o };
    if (q) q.served = V.t;
    snacks.push(f);
    return f;
  }
  function stepSnack(f, dt) {
    f.t += dt;
    if (f.hang) f.hang(f, dt);
    if (f.t <= 0) return false;
    const u = Math.min(1, f.t / f.T),
      m = f.q ? mouth(f.q) : { x: f.x0, y: V.waterY(0.6) };
    f.x = lerp(f.x0, m.x, soft(u));
    f.y = lerp(f.y0, m.y, u * u) - Math.sin(Math.min(1, u * 2) * Math.PI) * V.U * 0.025;
    if (f.trail && (f.puff -= dt) < 0) {
      f.puff = 0.055;
      f.trail(f);
    }
    if (f.q) {
      f.q.aimAt = { x: f.x, y: f.y, t: V.t + 0.12 };
      if (u > 0.3) f.q.busy = Math.max(f.q.busy, 0.06);
    }
    if (u < 1) return false;
    if (f.q) {
      f.q.gulp = 1;
      f.q.side = 0;
      f.q.sqv += 7;
      f.q.happy = Math.max(f.q.happy || 0, 0.32);
      sfx('glp');
    }
    if (f.home) f.home(f);
    return true;
  }

  function stepLoose(dt) {
    const U = V.U;
    for (let i = loose.length; i--; ) {
      const p = loose[i];
      if ((p.t += dt) < 0) continue;
      p.vy += p.g * dt;
      if (p.sway) {
        p.vx += (Math.sin(p.t * 3 + p.seed) * p.sway + (p.wind || 0) - p.vx) * towards(3, dt);
        p.vy = Math.min(p.vy, p.sink || 0.1);
      }
      p.x += p.vx * U * dt;
      p.y += p.vy * U * dt;
      p.turn += p.vr * dt;
      if (p.low && p.vy > 0 && p.y >= p.low) {
        p.y = p.low;
        if (p.on && p.on(p) === false) p.on = null;
        if (p.hops-- > 0) {
          p.vy *= -0.45;
          p.vx *= 0.6;
        } else {
          loose.splice(i, 1);
          continue;
        }
      }
      if (p.t > p.life) loose.splice(i, 1);
    }
    for (let i = dots.length; i--; ) {
      const p = dots[i];
      if ((p.t += dt) > p.life) {
        dots.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt;
      p.x += p.vx * U * dt;
      p.y += p.vy * U * dt;
    }
    for (let i = snacks.length; i--; ) if (stepSnack(snacks[i], dt)) snacks.splice(i, 1);
    for (let i = rests.length; i--; ) if ((rests[i].t += dt) > rests[i].life) rests.splice(i, 1);
    stepHops(dt);
  }
  function drawLoose(c, U, layer) {
    for (const p of loose) {
      if (p.t < 0 || p.layer !== layer) continue;
      const a = Math.min(1, (p.life - p.t) / p.fade),
        sx = p.flip ? Math.cos(p.t * p.flip + p.seed) : 1;
      if (Math.abs(sx) < 0.04) continue;
      c.globalAlpha = Math.max(0, a);
      if (p.draw) p.draw(c, p, U);
      else stamp(c, pic(p.id, p.m, p.i), p.x, p.y, p.z * U * (p.grow ? Math.min(1, p.t / p.grow) : 1), p.sway ? Math.sin(p.t * 3 + p.seed) * 0.7 : p.turn, sx, 1);
    }
    c.globalAlpha = 1;
  }
  const LOOSE = {
    middle(c, W, H, U) {
      for (const s of shows) drawGuest(c, s);
      drawLoose(c, U, 0);
    },
    flies(c, W, H, U) {
      for (const f of snacks) f.art(c, f, U);
    },
    front(c, W, H, U) {
      drawLoose(c, U, 1);
      if (!dots.length || OUT.snips(c, dots, U)) return;
      for (let k = 0; k < INKS.length; k++) {
        let some = false;
        for (const p of dots) {
          if (p.c !== k) continue;
          if (!some) c.beginPath();
          some = true;
          const r = U * p.r * (1 - p.t / p.life) + 0.3;
          c.moveTo(p.x + r, p.y);
          c.arc(p.x, p.y, r, 0, TAU);
        }
        if (!some) continue;
        c.fillStyle = INKS[k];
        c.fill();
      }
    }
  };
  // How large something is that comes up out of nothing and goes the same way.
  const swell = (t, life, up = 0.3, down = 0.35) => (t < up ? Math.max(0, past(t / up)) : t > life - down ? Math.max(0, (life - t) / down) : 1);
  const NOBODY = [];
  V.join('among', () => {
    if (!rests.length && !hops.length) return NOBODY;
    const list = [];
    for (const r of rests) list.push({ v: r.v, draw: (c, W, H, U) => (r.draw ? r.draw(c, r, U) : OUT.stands(c, stamp, pic(r.id, r.m, r.i), r.x, r.y, r.z * U * swell(r.t, r.life)) || stamp(c, pic(r.id, r.m, r.i), r.x, r.y, r.z * U * swell(r.t, r.life), 0)) });
    for (const h of hops) if (h.v !== undefined) list.push({ v: h.v, draw: (c, W, H, U) => drawHop(c, h, U) });
    return list;
  });

  /* ---------- recruits ---------- */
  // They come out of whatever is growing there, small, and go off over the bank to where the others are. A few of them stand for all of them.
  const hops = [];
  const LEAPS = 3;
  // n: how many the rules say. from(i): where one of them comes out, { x, y }.
  function recruits(s, n, from) {
    if (!n || s.small) return;
    const kinds = [...new Set(TE.game.rares.led().flatMap(r => (r.w ? [r.k, r.w] : [r.k])))].filter(id => TE.game.bought(id));
    if (!kinds.length) return;
    const show = Math.min(V.calm ? 8 : V.slow ? 9 : 16, n);
    for (let i = 0; i < show; i++) {
      const p = from(i),
        far = rnd(-0.22, 0.22) * V.W;
      hops.push({
        ...{ id: kinds[i % kinds.length], i, x0: p.x, y0: p.y, x: p.x, y: p.y, x1: clamp(p.x + far, V.W * 0.04, V.W * 0.9), y1: V.hz * V.H - V.U * 0.004, t: -i * 0.07 - rnd(0, 0.05), leap: 0 },
        ...{ z: V.U * lerp(0.05, 0.075, clamp(V.depthOf(p.y), 0, 1)), flip: far < 0, hat: s.verb === 'moss' && s.mod === 'moon' ? MORTAR : null }
      });
    }
    s.led = n;
  }
  const LEAP = 0.44,
    WAIT = 0.12;
  function stepHops(dt) {
    for (let i = hops.length; i--; ) {
      const h = hops[i],
        was = h.t;
      h.t += dt;
      if (h.t < 0) continue;
      if (was < 0) {
        sfx('d.hop', { i: h.i, pan: panOf(h.x0) });
        sparks(h.x0, h.y0, 4, [6, 0], 0.14, { up: 0.9 });
      }
      const n = Math.floor(h.t / (LEAP + WAIT)),
        k = clamp((h.t - n * (LEAP + WAIT)) / LEAP, 0, 1),
        a = n / LEAPS,
        b = (n + 1) / LEAPS;
      if (n >= LEAPS) {
        hops.splice(i, 1);
        continue;
      }
      const u = lerp(a, b, soft(k));
      h.air = Math.sin(k * Math.PI);
      h.x = lerp(h.x0, h.x1, u);
      h.y = lerp(h.y0, h.y1, u);
      h.v = V.depthOf(h.y);
      if (n !== h.leap) {
        h.leap = n;
        if (V.depthOf(h.y) > 0) V.ripple(h.x, h.y, V.U * 0.035);
        if (h.i % 3 === 0) sfx('d.pat', { pan: panOf(h.x) });
      }
    }
  }
  function drawHop(c, h, U) {
    if (h.t < 0) return;
    const e = V.calm ? 0 : h.air,
      p = { squash: e ? -0.5 * e : 0.35, look: { x: h.flip ? -0.7 : 0.7, y: -0.4 }, awake: true, t: V.t };
    if (h.hat) p.hats = h.hat;
    c.globalAlpha = V.calm ? Math.min(1, h.t * 4) : 1;
    drawToad(c, TE.variants.dress(h.id), h.x, h.y - e * U * 0.09, h.z * Math.min(1, 0.3 + h.t * 5), p, V.dpr, TE.light.zone(h), V.sideOf(h));
    c.globalAlpha = 1;
  }

  /* ---------- pictures: what comes out of a storm ---------- */
  // The top, the middle and the underside of a cloud, whoever's it is.
  const SKY = {
    storm: ['#7d8db5', '#51618b', '#323d62'],
    frost: ['#e6f3f8', '#a9c6d6', '#7698ae'],
    ember: ['#c98a5e', '#925540', '#5f3230'],
    moon: ['#9a96c8', '#55528a', '#312f5c'],
    gold: ['#d8c594', '#8d8271', '#5b5552'],
    moss: ['#e8f3e6', '#b0cabb', '#7fa294']
  };
  PIC.cloud = {
    box: [-112, -74, 224, 122],
    at: 0.52,
    n: 3,
    fn(c, B, i, m) {
      const r = seeded(31 + i * 13),
        L = [];
      for (let j = 0; j < 8; j++) {
        const u = (j + 0.5) / 8,
          up = Math.pow(Math.sin(u * Math.PI), 0.8);
        L.push([lerp(-80, 80, u) + r() * 8 - 4, 8 - up * (14 + r() * 26), 15 + up * (14 + r() * 13)]);
      }
      const shape = (dx, dy, k) => {
        c.beginPath();
        for (const [x, y, z] of L) {
          c.moveTo(x + dx + z * k, y + dy);
          c.arc(x + dx, y + dy, z * k, 0, TAU);
        }
        if (dx) return;
        // it hangs down a little, and nowhere as far as next to it
        const q = seeded(77 + i * 5);
        for (let j = 0; j < 6; j++) {
          const x = lerp(-74, 74, j / 5) + q() * 10 - 5,
            z = 13 + q() * 12,
            y = 13 + q() * 9 - Math.abs(j - 2.5) * 2.5;
          c.moveTo(x + z * 1.2, y);
          c.ellipse(x, y, z * 1.2, z, 0, 0, TAU);
        }
      };
      shape(0, 0, 1);
      fill(c, SKY[m][2]);
      c.save();
      c.clip();
      shape(-5, -10, 0.95);
      fill(c, SKY[m][1]);
      shape(-9, -21, 0.72);
      fill(c, SKY[m][0]);
      c.restore();
    }
  };
  // A fly that was in the way. It is done to a turn, and is not sorry.
  PIC.roast = {
    box: [-58, -58, 116, 116],
    at: 0.075,
    fn(c, B, i, m) {
      const G = m === 'gold',
        ink = G ? '#6b430a' : '#3b1b0d',
        [skin, light, dark] = G ? ['#ffcf48', '#fff3b4', '#d99a22'] : ['#c1692a', '#f4bd72', '#8f4419'];
      c.scale(2.5, 2.5);
      c.lineWidth = 1.7;
      c.strokeStyle = ink;
      for (const d of [-1, 1])
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.moveTo(d * 4, 1 + j * 3.4);
          c.quadraticCurveTo(d * (12 - j), -1 + j * 3, d * (9 - j * 1.2), 6 + j * 3.6);
          c.stroke();
        }
      // what is left of the wings
      for (const d of [-1, 1]) {
        c.beginPath();
        c.moveTo(d * 3, -4);
        c.lineTo(d * 12, -11);
        c.lineTo(d * 11.4, -7.4);
        c.lineTo(d * 15, -6.4);
        c.lineTo(d * 11, -3.6);
        c.lineTo(d * 12.4, -0.6);
        c.closePath();
        fill(c, G ? '#fff0b8' : '#7d6a5c', ink, 1.4);
      }
      oval(c, 0, 7, 6.8, 9.4);
      fill(c, skin, ink, 1.9);
      c.save();
      c.clip();
      oval(c, 4, 11, 7, 9);
      fill(c, dark);
      oval(c, 0.4, 5.6, 5.4, 7.4);
      fill(c, skin);
      c.restore();
      for (const y of [6, 10.4]) {
        c.beginPath();
        c.moveTo(-5.2, y);
        c.quadraticCurveTo(0, y + 2.2, 5.2, y);
        c.lineWidth = 1.2;
        c.strokeStyle = dark;
        c.stroke();
      }
      oval(c, 0, -2.4, 6.4, 5.8);
      fill(c, skin, ink, 1.9);
      oval(c, -2.4, 3.4, 1.7, 3.2, 0.3);
      fill(c, light);
      oval(c, -2, -4, 2, 1.3, -0.5);
      fill(c, light);
      // eyes shut, and quite content
      for (const d of [-1, 1]) {
        oval(c, d * 4, -9, 4.4, 4.4);
        fill(c, G ? '#e2a62a' : '#a34a2a', ink, 1.8);
        c.beginPath();
        c.arc(d * 4, -9.4, 2.3, 0.35, Math.PI - 0.35);
        c.lineWidth = 1.5;
        c.strokeStyle = ink;
        c.stroke();
      }
    }
  };
  // For one blink you can see right through it. Flies do not have bones. Nobody has told this one.
  PIC.bones = {
    box: [-62, -58, 124, 116],
    at: 0.085,
    plain: 1,
    fn(c) {
      c.scale(2.5, 2.5);
      oval(c, 0, 6.6, 7.4, 10);
      fill(c, '#131a33');
      for (const d of [-1, 1]) {
        oval(c, d * 11.5, -5.6, 9.6, 5.6, d * 0.42);
        fill(c, 'rgba(19,26,51,.9)');
        oval(c, d * 4.2, -9.4, 5.2, 5.2);
        fill(c, '#131a33');
      }
      c.strokeStyle = '#f4fbff';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, -3);
      c.lineTo(0, 13.5);
      for (const [y, w] of [[1.4, 5], [4.8, 5.4], [8.2, 4.6]]) {
        c.moveTo(-w, y + 1.6);
        c.quadraticCurveTo(0, y - 1.4, w, y + 1.6);
      }
      for (const d of [-1, 1]) {
        c.moveTo(d * 3, -3.4);
        c.lineTo(d * 11, -8);
        c.lineTo(d * 18, -7);
      }
      c.stroke();
      oval(c, 0, -9, 7.4, 5.4);
      fill(c, '#f4fbff');
      for (const d of [-1, 1]) {
        oval(c, d * 3.2, -9.4, 2.1, 2.3);
        fill(c, '#131a33');
      }
      c.fillStyle = '#131a33';
      c.fillRect(-2.6, -5.6, 1, 1.8);
      c.fillRect(-0.5, -5.4, 1, 1.8);
      c.fillRect(1.6, -5.6, 1, 1.8);
    }
  };
  // The same one, on ice.
  PIC.cube = {
    box: [-60, -60, 120, 120],
    at: 0.08,
    plain: 1,
    fn(c) {
      const B = BLOOD.frost;
      c.save();
      c.scale(0.72, 0.72);
      PIC.roast.fn(c, B, 0, 'storm');
      c.restore();
      c.save();
      c.rotate(-0.12);
      c.beginPath();
      c.roundRect(-44, -42, 88, 86, 15);
      c.fillStyle = 'rgba(190,234,250,.5)';
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = B.ink;
      c.stroke();
      c.beginPath();
      c.moveTo(-31, 22);
      c.lineTo(-31, -20);
      c.quadraticCurveTo(-30, -30, -18, -30);
      c.lineTo(4, -30);
      c.lineWidth = 7;
      c.strokeStyle = 'rgba(255,255,255,.92)';
      c.stroke();
      c.beginPath();
      c.moveTo(32, 2);
      c.lineTo(32, 26);
      c.quadraticCurveTo(31, 33, 22, 33);
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(61,138,178,.55)';
      c.stroke();
      c.restore();
    }
  };
  PIC.hail = {
    box: [-58, -58, 116, 116],
    at: 0.028,
    plain: 1,
    fn(c) {
      oval(c, 0, 0, 46, 43);
      fill(c, '#dff4fb', '#3d7f9f', 9);
      oval(c, -13, -14, 15, 12);
      fill(c, '#ffffff');
    }
  };
  // A small one, a large one and one that has lost its stalk. In whatever colour is wanted.
  PIC.petal = {
    box: [-56, -56, 112, 112],
    at: 0.032,
    n: 2,
    fn(c, B, i, m) {
      const col = { storm: ['#8fa8f0', '#6d86d8'], frost: ['#f3fbff', '#c4e6f3'], ember: ['#ff8a5c', '#e2552f'], moon: ['#d9ccff', '#a99ae6'], gold: ['#ffe07a', '#f2b632'], moss: ['#fdf3e2', '#f3c7a0'] }[m];
      c.beginPath();
      c.moveTo(0, 46);
      c.bezierCurveTo(-46, 22, -40, -40, i ? -8 : -14, -44);
      c.quadraticCurveTo(0, i ? -50 : -30, i ? 8 : 14, -44);
      c.bezierCurveTo(40, -40, 46, 22, 0, 46);
      fill(c, col[0], mix(col[1], '#2a2438', 0.45), 7);
      c.beginPath();
      c.moveTo(0, 36);
      c.quadraticCurveTo(-4, 0, 0, -22);
      c.lineWidth = 6;
      c.strokeStyle = col[1];
      c.stroke();
    }
  };
  // A coin. There is a fly on it, because that is what money is here.
  PIC.coin = {
    box: [-56, -56, 112, 112],
    at: 0.05,
    fn(c, B, i, m) {
      const [face, light, dark, ink] = {
        storm: ['#ffcf48', '#fff2b0', '#d2941c', '#5d3a08'],
        frost: ['#f3e6b0', '#ffffff', '#c3b98a', '#4c6470'],
        ember: ['#ff9b3a', '#ffe9a0', '#d64a1c', '#6a2011'],
        moon: ['#dcd8ee', '#ffffff', '#a39cc9', '#3a3769'],
        gold: ['#ffd54f', '#fff8cc', '#dc9e20', '#5d3a08'],
        moss: ['#e6d34e', '#fbf7b4', '#9aa52c', '#36501a']
      }[m];
      oval(c, 0, 0, 47, 47);
      fill(c, dark, ink, 9);
      oval(c, -2, -2, 39, 39);
      fill(c, face);
      c.beginPath();
      c.arc(-2, -2, 33, 0, TAU);
      c.lineWidth = 4;
      c.strokeStyle = dark;
      c.stroke();
      // the fly
      c.fillStyle = dark;
      for (const d of [-1, 1]) {
        oval(c, -2 + d * 14, -6, 12, 7, d * 0.5);
        c.fill();
      }
      oval(c, -2, 6, 7, 14);
      c.fill();
      oval(c, -2, -13, 9, 7);
      c.fill();
      c.beginPath();
      c.arc(-2, -2, 40, 3.5, 4.5);
      c.lineWidth = 8;
      c.strokeStyle = light;
      c.stroke();
    }
  };
  // Somebody has put it up on your lily pad, to be on the safe side. There is a fly on top that turns with the wind.
  PIC.rod = {
    box: [-34, -240, 68, 250],
    at: 0.17,
    plain: 1,
    fn(c) {
      const B = BLOOD.gold;
      c.beginPath();
      c.roundRect(-20, -10, 40, 14, 7);
      fill(c, B.main, B.ink, 5);
      c.beginPath();
      c.moveTo(-4, -8);
      c.lineTo(-2.4, -196);
      c.lineTo(2.4, -196);
      c.lineTo(4, -8);
      c.closePath();
      fill(c, B.main, B.ink, 5);
      for (const [y, r] of [[-70, 8], [-140, 10]]) {
        oval(c, 0, y, r, r);
        fill(c, B.lit, B.ink, 5);
      }
      c.beginPath();
      c.moveTo(0, -236);
      c.lineTo(-7, -196);
      c.lineTo(7, -196);
      c.closePath();
      fill(c, B.hot, B.ink, 5);
      oval(c, 0, -190, 11, 11);
      fill(c, B.main, B.ink, 5);
    }
  };

  /* ---------- lightning ---------- */
  // A crooked way from here to there, and not the same one twice.
  function zag(x0, y0, x1, y1, n, wild) {
    const a = [[x0, y0]],
      l = Math.hypot(x1 - x0, y1 - y0) || 1;
    for (let i = 1; i < n; i++) {
      const k = i / n,
        w = (i & 1 ? 1 : -1) * rnd(0.25, 1) * wild * l * (1 - 0.35 * k);
      a.push([lerp(x0, x1, k) + (-(y1 - y0) / l) * w, lerp(y0, y1, k) + ((x1 - x0) / l) * w]);
    }
    a.push([x1, y1]);
    return a;
  }
  // The same as something flat: w0 wide where it starts, and w1 where it ends.
  function strip(c, P, w0, w1) {
    const n = P.length - 1;
    for (const d of [1, -1])
      for (let j = 0; j <= n; j++) {
        const i = d > 0 ? j : n - j,
          a = P[Math.max(0, i - 1)],
          b = P[Math.min(n, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          w = (lerp(w0, w1, i / n) * d) / 2 / l;
        c[d > 0 && !j ? 'moveTo' : 'lineTo'](P[i][0] - (b[1] - a[1]) * w, P[i][1] + (b[0] - a[0]) * w);
      }
    c.closePath();
  }
  function bolt(s, P, o) {
    const twigs = [];
    for (let i = 0; i < (o.twigs || 0); i++) {
      const p = P[2 + ((i * 2) % Math.max(1, P.length - 4))],
        d = i & 1 ? 1 : -1;
      if (p) twigs.push(zag(p[0], p[1], p[0] + d * V.U * rnd(0.06, 0.15), p[1] + V.U * rnd(0.05, 0.14), 4, 0.2));
    }
    s.bolts.push({ t: 0, w: 1, a: 0, m: s.mod, life: 0.36, ...o, P, twigs });
  }
  function drawBolt(c, b, U) {
    if (OUT.bolt(c, b, U)) return;
    const B = BLOOD[b.m],
      k = b.t / b.life,
      a = V.calm ? Math.sin(Math.min(1, k) * Math.PI) * 0.8 : b.t < 0.06 ? 1 : b.t < 0.085 ? 0.25 : k < 0.45 ? 1 : Math.max(0, (1 - k) / 0.55),
      w = U * 0.017 * b.w;
    if (a > 0.01) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = a * 0.24;
      c.beginPath();
      b.P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = w * 2.7;
      c.strokeStyle = `rgb(${B.glow})`;
      c.stroke();
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = a;
      for (const [k0, col] of [[1, B.main], [0.46, B.hot]]) {
        c.beginPath();
        strip(c, b.P, w * 1.25 * k0, w * 0.34 * k0);
        for (const t of b.twigs) strip(c, t, w * 0.55 * k0, w * 0.1);
        if (k0 === 1) {
          c.lineJoin = 'round';
          c.lineWidth = Math.max(1.6, w * 0.42);
          c.strokeStyle = B.ink;
          c.stroke();
        }
        c.fillStyle = col;
        c.fill();
      }
    }
    // in the light of the Moon it stays for a while, as a thread
    if (b.m === 'moon' && b.t < 1.5) {
      c.globalAlpha = 0.75 * (1 - b.t / 1.5) * ramp(b.t, 0.1, 0.3);
      c.beginPath();
      b.P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.lineWidth = Math.max(1, U * 0.0026);
      c.strokeStyle = B.lit;
      c.stroke();
      for (let i = 1; i < b.P.length - 1; i += 2) glint(c, b.P[i][0], b.P[i][1], U * 0.011, B.hot);
    }
    c.globalAlpha = 1;
  }
  // Something catches the light: a star with four points.
  function glint(c, x, y, r, col) {
    if (OUT.glint(c, x, y, r, col)) return;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2,
        d = i & 1 ? r * 0.22 : r;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  // And where it hits, for a moment, there is nothing to be seen but a star with a great many of them.
  function drawZap(c, b, U) {
    if (OUT.zap(c, b, U)) return;
    const k = b.t / 0.17;
    if (k >= 1 || b.quiet) return;
    const B = BLOOD[b.m],
      [x, y] = b.P[b.P.length - 1],
      R = U * 0.062 * b.w * (0.6 + 0.6 * eOut(k)),
      n = 9;
    c.globalAlpha = V.calm ? 0.5 * (1 - k) : 1 - k * k;
    for (const [r, col, ink] of [[1, B.main, 1], [0.6, B.hot, 0]]) {
      c.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = (i / n) * Math.PI + b.a,
          d = R * r * (i & 1 ? 0.46 : 0.86 + 0.24 * Math.sin(i * 5.3 + b.a));
        c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      c.closePath();
      fill(c, col, ink && B.ink, Math.max(1.6, U * 0.005));
    }
    c.globalAlpha = 1;
  }

  /* ---------- storm ---------- */
  // When it strikes, as shares of the time there is. Never more than three times in a second, for whoever is sensitive to such things.
  const STRIKES = [0.18, 0.27, 0.355, 0.44, 0.525, 0.605, 0.685, 0.81],
    BANK = [[0.2, 0.02, 0.62, 0], [0.52, -0.01, 0.7, 0], [0.84, 0.015, 0.62, 0], [0.06, 0.085, 0.5, 1], [0.35, 0.075, 0.56, 1], [0.66, 0.08, 0.54, 1], [0.95, 0.09, 0.5, 1]];
  VERB.storm = {
    start(s) {
      const more = s.grand ? 1 : 0;
      Object.assign(s, { n: 0, hits: 0, bolts: [], flash: 0, at: null, last: null, speed: 3, roof: 0, roofed: null });
      s.light.dull = { storm: 1, frost: 0.6, ember: 0.25, moon: 0.5, gold: 0.6, moss: 0.35 }[s.mod];
      s.clouds = BANK.map(([x, y, z, front], i) => {
        const moon = V.moon.x;
        if (s.mod === 'moon' && !V.moon.gone && Math.abs(x - moon) < 0.2) x = moon + (x < moon ? -0.27 : 0.25); // it leaves a place for the Moon to look through
        return { x, y: y + more * 0.03, z: z * (1 + more * 0.12), front, i: i % 3, from: x < 0.5 ? -0.55 : 1.55, wait: (i % 4) * 0.05, seed: i * 1.7, lit: 0 };
      });
      sfx('d.gather', { secs: STRIKES[0] * s.T, m: s.mod });
    },
    step(s, dt) {
      const at = STRIKES[s.n] * s.T;
      s.roof = s.end ? 1 - soft(ramp(s.time, s.end + 0.1, s.end + FADE)) : 1;
      s.flash = Math.max(0, s.flash - dt / (V.calm ? 0.5 : 0.2));
      for (const q of s.clouds) q.lit = Math.max(0, q.lit - dt / 0.26);
      for (const b of s.bolts) b.t += dt;
      if (s.bolts.length && s.bolts[0].t > 1.5) s.bolts.shift();
      s.look = s.n < 1 ? { x: V.W * 0.5, y: 0 } : s.at;
      if (s.n < STRIKES.length && !s.end && s.time >= at) strike(s, s.n++);
      // the one who asked for it calls for each of them
      if (s.n && s.n < STRIKES.length && s.time > STRIKES[s.n] * s.T - 0.16) {
        s.q.puffTo = 0.8;
        s.q.puffT = 0.08;
      }
      if (!s.told && s.n >= STRIKES.length && s.time > STRIKES[7] * s.T + 0.75) tell(s, s.hits / STRIKES.length);
    },
    sky(s, c, W, H, U) {
      const up = (1 - s.roof) * -U * (OUT.on ? 0.5 : 0.3), // paper goes away, and does not fade
        thin = OUT.on ? 1 : s.roof;
      if (s.lost !== TE.lost.n) (s.lost = TE.lost.n), (s.roofed = null);
      const still = s.time > 1.1 && s.roofed;
      OUT.above(s.mod, s.roof);
      // once they are all there it is one roof, and one picture
      if (s.time > 1.1 && !s.roofed && !OUT.late()) s.roofed = roofOf(s, W, U);
      c.globalAlpha = thin;
      if (still) c.drawImage(s.roofed, Math.sin(V.t * 0.5) * U * 0.008 - U * 0.02, up, W + U * 0.04, U * 0.4);
      for (const front of [0, 1])
        for (const q of s.clouds) {
          if (q.front !== front || (still && q.lit < 0.02)) continue;
          const k = past(clamp((s.time - q.wait) / 0.75, 0, 1)),
            z = q.z * U * 1.02,
            x = lerp(q.from, q.x, k) * W + Math.sin(V.t * 0.5) * U * 0.008,
            y = q.y * U + up + (V.calm ? 0 : q.lit * U * 0.006),
            p = pic('cloud', s.mod, q.i);
          c.globalAlpha = OUT.on ? 1 : Math.min(1, k * 2) * s.roof;
          if (!still) stamp(c, p, x, y, z / 1.6, 0, 1, 1, lit(p, 0.5));
          if (q.lit > 0.02 && !OUT.lightcloud(c, stamp, q, s.mod, x, y, z / 1.6, thin)) {
            c.globalCompositeOperation = 'lighter';
            c.globalAlpha = 0.75 * q.lit * s.roof;
            stamp(c, p, x, y, z / 1.6);
            shine(c, s.B.glow, x, y + z * 0.1, z * 0.34, z * 0.2, q.lit);
            c.globalCompositeOperation = 'source-over';
          }
        }
      c.globalAlpha = 1;
    },
    flies(s, c, W, H, U) {
      if (s.mod === 'gold') rod(s, c, U);
      for (const b of s.bolts) drawBolt(c, b, U);
      for (const b of s.bolts) drawZap(c, b, U);
    },
    // each of them lights the pond, for a blink, and most of all where it is
    front(s, c, W, H, U) {
      if (s.flash <= 0.01 || !s.at || OUT.flash(c, W, H, s.flash, s.B.glow)) return;
      c.globalCompositeOperation = 'lighter';
      shine(c, s.B.glow, s.at.x, s.at.y, U * 0.95, U * 0.95, (V.calm ? 0.24 : 0.52) * s.flash * s.flash);
      c.globalCompositeOperation = 'source-over';
    },
    // everybody shuts their eyes, a moment too late, and then has them wide open
    pose(s, q, p) {
      if (s.end || !s.n || q === s.q || q.busy > 0) return;
      if (s.flash > 0.3 && !V.calm) p.blink = 1;
      else p.awake = true;
    }
  };
  function roofOf(s, W, U) {
    const k = OUT.on ? V.dpr : Math.min(1.5, V.dpr),
      cv = paper((W + U * 0.04) * k, U * 0.4 * k),
      c = cv.getContext('2d');
    c.scale(k, k);
    for (const front of [0, 1])
      for (const q of s.clouds) {
        const p = pic('cloud', s.mod, q.i);
        if (q.front === front) stamp(c, p, q.x * W + U * 0.02, q.y * U, (q.z * U * 1.02) / 1.6, 0, 1, 1, lit(p, 0.5));
      }
    return cv;
  }
  // Is there a finger there? Then it is not ours to take.
  const wanted = f => V.ptr.in && apart(f, V.ptr) < V.U * 0.1;
  const inSight = f => f.x > V.W * 0.035 && f.x < V.W * 0.955 && f.y > V.H * 0.1 && f.y < V.hz * V.H && !(f.x < V.hudW + 8 && f.y < V.hudH + 10);
  function strike(s, i) {
    const U = V.U,
      big = i === STRIKES.length - 1,
      all = V.flies.filter(f => V.plain(f) && f.grow > 0.5 && inSight(f) && !wanted(f)),
      low = all.filter(f => f.y > V.H * 0.26), // there has to be some way for it to go
      list = low.length > 2 ? low : all,
      last = s.last || { x: V.W * rnd(0.2, 0.8), y: 0 },
      // not twice in the same place, and the last one in the middle
      f = list.sort((a, b) => (big ? Math.abs(a.x - V.W / 2) - Math.abs(b.x - V.W / 2) : Math.abs(b.x - last.x) - Math.abs(a.x - last.x)))[big ? 0 : Math.floor(Math.random() * Math.min(4, list.length))],
      at = (s.at = s.last = f ? { x: f.x, y: f.y } : puddle(V.W * rnd(0.2, 0.8))),
      cloud = s.clouds.filter(q => q.front).sort((a, b) => Math.abs(a.x * V.W - at.x) - Math.abs(b.x * V.W - at.x))[0],
      top = { x: lerp(cloud.x * V.W, at.x, 0.55) + rnd(-0.05, 0.05) * U, y: (cloud.y + 0.06) * U },
      w = (big ? 1.75 : 1.1) * (1 + 0.8 * s.hot) * (s.grand ? 1.25 : 1) * (s.small ? 0.7 : 1);
    cloud.lit = 1;
    if (s.mod === 'gold') {
      // that is what the rod is for: it goes there first, and then to where it was going
      const p = rodTip(s);
      bolt(s, zag(top.x, top.y, p.x, p.y, 7, 0.09), { w, twigs: 1, a: 0, quiet: 1 });
      bolt(s, zag(p.x, p.y, at.x, at.y, 6, 0.1), { w: w * 0.85, twigs: 1, a: rnd(0, 3) });
      s.rodLit = 1;
    } else bolt(s, zag(top.x, top.y, at.x, at.y, 8, 0.1), { w, twigs: big || s.grand ? 5 : 3, a: rnd(0, 3) });
    if (s.grand && !V.calm)
      for (let j = 0; j < 2; j++) {
        // and a few more that hit nobody in particular
        const p = puddle(V.W * (j ? rnd(0.62, 0.92) : rnd(0.08, 0.38))),
          h = V.hero;
        if (Math.abs(p.x - h.x) < h.size) p.x = h.x + (j ? 1 : -1) * h.size * rnd(1.1, 1.7); // and certainly not you
        const x = clamp(p.x + rnd(0, 0.12) * V.W * (j ? 1 : -1), 0, V.W);
        V.after(0.05 + j * 0.06, () => {
          bolt(s, zag(x, 0.09 * U, p.x, p.y, 9, 0.08), { w: w * 0.6, twigs: 2, a: rnd(0, 3) });
          if (TE.water.ground(p.x, p.y) === 'water') TE.water.crown(p.x, p.y, 1.2);
        });
      }
    s.flash = 1;
    sfx('d.bolt', { n: i, m: s.mod, big, pan: panOf(at.x) });
    if (big) {
      sfx('thunder');
      if (!V.calm && !s.small) {
        V.flash = Math.max(V.flash, 0.42);
        V.shake = 0.9;
        V.stop = 0.05;
        for (const q of V.toads) V.after(Math.min(0.25, apart(q, at) / (U * 4)), () => V.hop(q, 0.5));
      }
    } else if (!V.calm && !s.small) V.shake = Math.max(V.shake, 0.32);
    V.stir(big ? 0.9 : 0.4);
    for (const q of V.toads) {
      q.lit = Math.max(q.lit || 0, (V.calm ? 0.4 : 1) * (1 - ramp(apart(q, at), U * 0.2, U * 1.1)));
      if (Math.random() < 0.4) q.aimAt = { ...at, t: V.t + 0.5 };
    }
    if (V.hero) V.hero.lit = V.calm ? 0.3 : 0.8;
    if (STRUCK[s.mod]) STRUCK[s.mod](s, at, big);
    if (!f) {
      if (TE.water.ground(at.x, at.y) === 'water') TE.water.crown(at.x, at.y, big ? 2 : 1.3);
      return;
    }
    s.hits++;
    f.dead = true;
    roast(s, f, big);
  }
  // It hangs there for as long as it takes to notice, and then it comes down.
  function roast(s, f, big) {
    const z = f.size * f.grow * 1.12,
      m = s.mod,
      q = under(f.x, big && V.hero.busy <= 0 && !V.whip);
    sparks(f.x, f.y, big ? 16 : 9, SPARK[m], 0.42);
    V.after(0.12, () => sfx('d.fry', { m, pan: panOf(f.x) }));
    serve(f.x, f.y, q, {
      z,
      wait: 0.32,
      T: 0.58,
      seed: f.seed,
      art(c, n, U) {
        const age = n.t + 0.32,
          x = n.x + (age < 0.12 && !V.calm ? Math.sin(age * 190) * U * 0.004 : 0),
          turn = n.t > 0 ? n.t * n.spin : Math.sin(age * 9) * 0.12;
        if (age < 0.13 && !V.calm) return stamp(c, pic('bones'), x, n.y, z * (1.2 - age), 0);
        const p = m === 'frost' ? pic('cube') : pic('roast', m === 'gold' ? 'gold' : 'storm'),
          k = 1 - 0.3 * ramp(n.t, n.T * 0.7, n.T);
        if (m === 'ember') fire(c, 'ember', x, n.y + z * 0.1, z * (1.05 + 0.6 * s.hot) * k, n.seed + age, n.t > 0 ? -0.2 * Math.sign(n.spin) : 0);
        if (m === 'moon' || m === 'gold') shine(c, BLOOD[m].glow, x, n.y, z * 0.95, z * 0.95, 0.55);
        stamp(c, p, x, n.y, z * k * (m === 'frost' ? 1.25 : 1), turn);
      },
      trail(n) {
        if (m === 'ember') sparks(n.x, n.y, 2, [1, 2], 0.05, { g: -0.1, r: 1.3 });
        else if (m === 'moss') toss('petal', 'moss', 0, n.x, n.y, { vx: rnd(-0.05, 0.05), g: 0.1, sway: 0.1, z: 0.024, life: 0.9 });
        else if (V.puffs.length < 46) V.puffs.push({ x: n.x, y: n.y, vx: 0, vy: -U_(0.05), r: U_(0.008), t: 0, life: 0.55, col: m === 'frost' ? '224,246,255' : '214,214,220' });
      },
      home(n) {
        if (!n.q) return;
        const p = mouth(n.q);
        // it is still warm
        for (let j = 0; j < (V.calm ? 1 : 3); j++)
          V.puffs.push({ x: p.x + rnd(-1, 1) * U_(0.012), y: p.y, vx: rnd(-0.03, 0.03) * V.U, vy: -U_(rnd(0.05, 0.1)), r: U_(0.011), t: -0.12 - j * 0.08, life: 0.8, col: m === 'ember' ? '120,104,104' : m === 'frost' ? '230,248,255' : '226,226,230' });
        if (m === 'gold') coin(p.x, p.y, 'gold', { vx: rnd(-0.16, 0.16), vy: -0.5 });
        if (m === 'moss' && !n.q.hero) bloom(n.q);
      }
    });
  }
  const U_ = k => k * V.U,
    SPARK = { storm: [0, 3, 3], frost: [4, 0, 4], ember: [1, 2, 0], moon: [7, 0, 7], gold: [5, 0, 1], moss: [6, 0, 6] };
  // What each kind of storm does besides, when it strikes.
  const STRUCK = {
    // as large as peas, and they bounce
    frost(s, at, big) {
      for (let i = 0, n = many(big ? 12 : 6); i < n; i++) hail(at.x + rnd(-0.3, 0.3) * V.W);
    },
    // whatever it hit is on fire for a while
    ember(s, at) {
      const p = puddle(at.x);
      rest('', 'ember', 0, p.x, p.y, 0.075 * (1 + 0.7 * s.hot), rnd(1.6, 2.4), { draw: (c, r, U) => fire(c, 'ember', r.x, r.y, r.z * U * swell(r.t, r.life), r.t + r.seed, 0, true) });
    },
    moss(s, at) {
      for (let i = 0; i < many(5); i++) toss('petal', pick(['moss', 'ember', 'gold']), i & 1, at.x, at.y, { vx: rnd(-0.28, 0.28), vy: rnd(-0.3, 0.05), g: 0.25, sway: 0.12, z: 0.03, life: 1.5 });
      const p = puddle(at.x);
      rest('bloom', 'ember', pick([0, 1, 2]), p.x, p.y, 0.085, 3.4);
    },
    gold(s, at) {
      coin(at.x, at.y, 'gold', { vx: rnd(-0.1, 0.1), vy: -0.25 });
    }
  };
  function hail(x) {
    const v = rnd(0.02, 0.98);
    toss('hail', 'frost', 0, x + V.U * 0.06, -V.U * 0.03 - rnd(0, 0.2) * V.U, {
      vx: -0.1,
      vy: 1.1,
      g: 1.6,
      z: lerp(0.02, 0.034, v),
      life: 1.6,
      low: V.waterY(v),
      hops: 2,
      layer: 1,
      on(p) {
        if (p.hops > 1) sfx('d.tick', { pan: panOf(p.x) });
        else V.ripple(p.x, p.y, V.U * 0.02);
      }
    });
  }
  // Where the rod is, and its tip.
  const rodAt = () => ({ x: V.hero.x - V.hero.size * 0.8, y: V.hero.y - V.hero.size * 0.06 }),
    rodTip = s => {
      const p = rodAt();
      return { x: p.x, y: p.y - V.hero.size * 1.02 * 2.36 * 0.72 };
    };
  function rod(s, c, U) {
    const k = s.end ? 1 - soft(ramp(s.time, s.end + 0.3, s.end + 0.8)) : past(ramp(s.time, 0.1, 0.45)),
      p = rodAt(),
      z = V.hero.size * 1.02 * 0.72;
    if (k <= 0) return;
    s.rodLit = Math.max(0, (s.rodLit || 0) - 0.05);
    const q = pic('rod');
    stamp(c, q, p.x, p.y, z, V.calm ? 0 : Math.sin(V.t * 60) * 0.02 * s.rodLit, 1, k, lit(q, 0.6));
    const tip = rodTip(s);
    if (k > 0.9) glint(c, tip.x, tip.y, U * (0.012 + 0.02 * s.rodLit), '#fffce4');
  }

  /* ---------- pictures: fire ---------- */
  const HEAT = {
    storm: ['#e2491d', '#ff9a34', '#fff0a6', '#7a2412'],
    frost: ['#3f8fe0', '#9ad8ff', '#ffffff', '#1d4a86'],
    ember: ['#e8451a', '#ff9a2c', '#fff2a2', '#7a2010'],
    moon: ['#f2a848', '#ffe08c', '#fffbe6', '#7c5328'],
    gold: ['#eda01c', '#ffd84e', '#fffcd4', '#75490c'],
    moss: ['#86ad2c', '#d3e24e', '#fcffd6', '#3a5a1a']
  };
  // A small one. It stands on (0, 0), and there are four of it, so that it does not stand still.
  PIC.flame = {
    box: [-46, -124, 92, 136],
    at: 0.09,
    n: 4,
    fn(c, B, i, m) {
      const [out, mid, core, ink] = HEAT[m],
        lick = [[6, -112, -22], [-10, -104, 18], [2, -118, -26], [12, -100, 24]][i],
        tongue = (k, dy, col, line) => {
          const [tx, ty, side] = lick;
          c.beginPath();
          c.moveTo(0, 6 + dy);
          c.bezierCurveTo(-42 * k, 6 + dy, -42 * k, -34 * k + dy, -20 * k + side * 0.2, -56 * k + dy);
          c.quadraticCurveTo((-10 + side * 0.3) * k, -74 * k + dy, tx * k, ty * k + dy);
          c.quadraticCurveTo((20 + side * 0.4) * k, -70 * k + dy, 20 * k, -52 * k + dy);
          c.quadraticCurveTo((26 + side * 0.2) * k, -60 * k + dy, (30 - side * 0.2) * k, -70 * k + dy);
          c.bezierCurveTo(46 * k, -30 * k + dy, 40 * k, 6 + dy, 0, 6 + dy);
          fill(c, col, line, 7);
        };
      tongue(1, 0, out, ink);
      tongue(0.72, 1, mid);
      tongue(0.42, 2, core);
    }
  };
  // t: its own time, turn: which way it leans, wet: it is lying on the water, and there is a light under it
  function fire(c, m, x, y, z, t, turn = 0, wet = false) {
    if (z < 1) return;
    const i = V.calm ? 0 : Math.floor(t * 11) & 3,
      k = V.calm ? 1 : 1 + 0.07 * Math.sin(t * 23),
      warm = BLOOD[{ storm: 'ember', moon: 'gold' }[m] || m].glow;
    c.globalCompositeOperation = 'lighter';
    shine(c, warm, x, y - z * 0.35, z * 1.25, z * 1.25, 0.5);
    if (wet) shine(c, warm, x, y + z * 0.08, z * 1.1, z * 0.3, 0.6);
    c.globalCompositeOperation = 'source-over';
    stamp(c, pic('flame', m, i), x, y, z, turn, 2 - k, k);
  }

  /* ---------- pictures: what grows ---------- */
  // leaf: its green, and the shadow of it. petal, dark, eye: a flower, its shadow, and the middle of it. Never pink: that is a tongue.
  const GREEN = {
    storm: { leaf: '#5fa58c', dim: '#2f6e64', ink: '#173d3c', petal: ['#8ea6f2', '#c9d6ff', '#6f8ce6'], dark: '#4a62b8', eye: '#ffe27a' },
    frost: { leaf: '#9fcfbf', dim: '#5d9a90', ink: '#275a5c', petal: ['#ffffff', '#e4f6ff', '#cfe9f8'], dark: '#8fc3d8', eye: '#ffe9a0' },
    ember: { leaf: '#5f9a3c', dim: '#33661f', ink: '#1f3d16', petal: ['#ff7a3a', '#ffb13c', '#e8492c'], dark: '#b5321c', eye: '#ffe98c' },
    moon: { leaf: '#5d83a6', dim: '#35527e', ink: '#1b2a52', petal: ['#d9ccff', '#f4efff', '#b3e2ff'], dark: '#8a78cc', eye: '#fffbe0' },
    gold: { leaf: '#b5b83e', dim: '#7d7f1e', ink: '#4a430c', petal: ['#ffd54f', '#ffeb9a', '#ffbe2e'], dark: '#c98a18', eye: '#fff8d0' },
    moss: { leaf: '#74b43c', dim: '#3f7a2c', ink: '#1d3f1c', petal: ['#fffaf0', '#ffd95a', '#9db4f5'], dark: '#c9b98a', eye: '#ffc53a' }
  };
  const blade = (c, x, y, x1, y1, w, col, ink) => {
    // one leaf, from its foot to its tip
    const dx = x1 - x,
      dy = y1 - y,
      l = Math.hypot(dx, dy) || 1,
      nx = (-dy / l) * w,
      ny = (dx / l) * w;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + dx * 0.45 + nx, y + dy * 0.45 + ny, x1, y1);
    c.quadraticCurveTo(x + dx * 0.55 - nx, y + dy * 0.55 - ny, x, y);
    fill(c, col, ink, 4);
  };
  const stalk = (c, x1, y1, bend, G, w = 6) => {
    for (const [k, col] of [[w + 5, G.ink], [w, G.leaf]]) {
      c.beginPath();
      c.moveTo(0, 2);
      c.quadraticCurveTo(bend, y1 * 0.5, x1, y1);
      c.lineWidth = k;
      c.strokeStyle = col;
      c.stroke();
    }
  };
  PIC.bloom = {
    box: [-52, -118, 104, 128],
    at: 0.1,
    n: 3,
    fn(c, B, i, m) {
      const G = GREEN[m],
        col = G.petal[i],
        [x, y] = [[4, -76], [-8, -84], [10, -66]][i];
      blade(c, 0, 0, -36, -26, 11, G.leaf, G.ink);
      blade(c, 0, 0, 34, -34, 11, G.dim, G.ink);
      stalk(c, x, y, i ? 9 : -8, G);
      if (i === 1) {
        // a bell
        c.save();
        c.translate(x, y);
        c.rotate(-0.25);
        c.beginPath();
        c.moveTo(-7, -14);
        c.bezierCurveTo(-26, -6, -25, 18, -31, 27);
        c.lineTo(-13, 20);
        c.lineTo(0, 30);
        c.lineTo(13, 20);
        c.lineTo(31, 27);
        c.bezierCurveTo(25, 18, 26, -6, 7, -14);
        c.closePath();
        fill(c, col, mix(G.dark, G.ink, 0.5), 5);
        c.beginPath();
        c.moveTo(-10, -6);
        c.quadraticCurveTo(-17, 4, -18, 14);
        c.lineWidth = 5;
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.stroke();
        c.restore();
        return;
      }
      const n = i ? 5 : 9,
        r = i ? 22 : 24;
      for (let j = 0; j < n; j++) {
        c.save();
        c.translate(x, y);
        c.rotate((j / n) * TAU + 0.2);
        oval(c, 0, -r * (i ? 0.86 : 1), r * (i ? 0.62 : 0.32), r * (i ? 0.72 : 0.72));
        fill(c, j % 2 && !i ? mix(col, G.dark, 0.16) : col, mix(G.dark, G.ink, 0.45), 4);
        c.restore();
      }
      oval(c, x, y, r * 0.44, r * 0.42);
      fill(c, G.eye, mix(G.dark, G.ink, 0.45), 4);
      oval(c, x - r * 0.12, y - r * 0.14, r * 0.14, r * 0.1);
      fill(c, '#fffdf0');
    }
  };
  PIC.green = {
    box: [-52, -100, 104, 110],
    at: 0.09,
    n: 4,
    fn(c, B, i, m) {
      const G = GREEN[m];
      if (i === 0) {
        // two leaves, and all of life before it
        stalk(c, 0, -34, 7, G);
        blade(c, 0, -34, -40, -62, 15, G.leaf, G.ink);
        blade(c, 0, -34, 40, -56, 15, mix(G.leaf, '#ffffff', 0.18), G.ink);
      } else if (i === 1) {
        // ferns, before they have made up their minds
        for (const [x, y, r, d, w] of [[-16, -44, 13, -1, 6], [14, -66, 17, 1, 7]]) {
          for (const [k, col] of [[w + 5, G.ink], [w, d > 0 ? mix(G.leaf, '#ffffff', 0.12) : G.leaf]]) {
            c.beginPath();
            c.moveTo(x * 0.2, 2);
            c.quadraticCurveTo(x * 0.1, y * 0.6, x, y);
            for (let j = 0; j <= 22; j++) {
              const t = j / 22,
                a = (d > 0 ? Math.PI : 0) + d * t * TAU * 1.25,
                q = r * (1 - 0.72 * t);
              c.lineTo(x + d * r + Math.cos(a) * q, y + Math.sin(a) * q);
            }
            c.lineWidth = k * (1 - 0.1);
            c.strokeStyle = col;
            c.stroke();
          }
        }
        blade(c, 0, 2, -34, -14, 7, G.dim, G.ink);
        blade(c, 0, 2, 32, -20, 7, G.dim, G.ink);
      } else if (i === 2) {
        for (const [x, y, k] of [[-22, -40, 0.9], [22, -48, 1], [0, -24, 0.75]]) {
          c.beginPath();
          c.moveTo(0, 2);
          c.quadraticCurveTo(x * 0.4, y * 0.5, x, y);
          c.lineWidth = 6;
          c.strokeStyle = G.ink;
          c.stroke();
          for (let j = 0; j < 3; j++) {
            const a = (j / 3) * TAU - Math.PI / 2;
            oval(c, x + Math.cos(a) * 11 * k, y + Math.sin(a) * 10 * k, 11 * k, 10 * k);
            fill(c, j ? G.leaf : mix(G.leaf, '#ffffff', 0.2), G.ink, 4);
          }
        }
      } else for (const [x, y, w] of [[-30, -52, 7], [-14, -78, 8], [4, -92, 8], [22, -68, 7], [36, -44, 6]]) blade(c, x * 0.28, 2, x, y, w, x > 0 ? G.dim : G.leaf, G.ink);
    }
  };
  // Some people call them toadstools. Nobody here has ever sat on one.
  PIC.shroom = {
    box: [-52, -92, 104, 102],
    at: 0.09,
    n: 2,
    fn(c, B, i, m) {
      const [cap, dark, spot, stem] = {
          storm: ['#7c8fd0', '#50609c', '#e4ebff', '#e6e2d6'],
          frost: ['#cfeaf6', '#8cbdd2', '#ffffff', '#f2f8fa'],
          ember: ['#ef5a2c', '#b53a1c', '#fff0c8', '#f6e2be'],
          moon: ['#8f9cff', '#5c5fc4', '#e8fbff', '#dcd9f6'],
          gold: ['#ffc93c', '#cf8f18', '#fff6c8', '#fbeab2'],
          moss: ['#d8452c', '#a02c1a', '#fff6e6', '#f6ebd2']
        }[m],
        ink = GREEN[m].ink,
        one = (x, z, lean) => {
          c.save();
          c.translate(x, 0);
          c.scale(z, z);
          c.rotate(lean);
          c.beginPath();
          c.moveTo(-10, 3);
          c.quadraticCurveTo(-6, -24, -8, -44);
          c.lineTo(8, -44);
          c.quadraticCurveTo(6, -24, 11, 3);
          c.closePath();
          fill(c, stem, ink, 5);
          c.beginPath();
          c.moveTo(-38, -38);
          c.bezierCurveTo(-36, -84, 36, -84, 38, -38);
          c.quadraticCurveTo(0, -26, -38, -38);
          c.closePath();
          fill(c, cap, ink, 5);
          c.save();
          c.clip();
          c.beginPath();
          c.ellipse(8, -30, 40, 17, 0, 0, TAU);
          fill(c, dark);
          for (const [a, b, r] of [[-16, -56, 8], [6, -64, 6.5], [20, -48, 7], [-2, -44, 5]]) {
            oval(c, a, b, r, r * 0.8);
            fill(c, spot);
          }
          c.restore();
          c.restore();
        };
      if (i) {
        one(-18, 0.62, -0.12);
        one(16, 0.95, 0.08);
      } else one(0, 1.05, 0.05);
    }
  };
  // The one thing that grows only there.
  PIC.rare = {
    box: [-60, -132, 120, 142],
    at: 0.12,
    fn(c, B, i, m) {
      const G = GREEN[m];
      if (m === 'frost') {
        // a snowdrop, or two
        blade(c, 0, 2, -30, -62, 9, G.leaf, G.ink);
        blade(c, 2, 2, 34, -52, 9, G.dim, G.ink);
        for (const [x, y, d] of [[-20, -84, -1], [24, -104, 1]]) {
          c.beginPath();
          c.moveTo(0, 2);
          c.bezierCurveTo(x * 0.2, y * 0.7, x * 0.4, y - 16, x, y);
          for (const [w, col] of [[10, G.ink], [5, G.leaf]]) {
            c.lineWidth = w;
            c.strokeStyle = col;
            c.stroke();
          }
          for (const a of [-0.55, 0.55, 0]) {
            c.save();
            c.translate(x, y);
            c.rotate(a - d * 0.1);
            oval(c, 0, 17, 9, 17);
            fill(c, a ? '#eaf6fb' : '#ffffff', '#4d8398', 4.5);
            c.restore();
          }
          oval(c, x, y - 1, 6, 6);
          fill(c, G.leaf, G.ink, 4);
        }
      } else if (m === 'ember') {
        // hot
        stalk(c, 2, -92, 10, G);
        for (const [x, y, a, b] of [[0, -56, -40, -78], [0, -74, 40, -96], [2, -92, -16, -124], [0, -34, 36, -48]]) blade(c, x, y, a, b, 10, x ? G.dim : G.leaf, G.ink);
        for (const [x, y, d] of [[-20, -58, -1], [22, -70, 1], [8, -30, 1]]) {
          c.beginPath();
          c.moveTo(x - 7, y);
          c.quadraticCurveTo(x - 8, y + 22, x + d * 12, y + 40);
          c.quadraticCurveTo(x + 12, y + 18, x + 7, y);
          c.closePath();
          fill(c, '#e8392a', '#6a1a10', 4.5);
          c.beginPath();
          c.moveTo(x - 2, y + 6);
          c.quadraticCurveTo(x - 2, y + 16, x + d * 4, y + 25);
          c.lineWidth = 4;
          c.strokeStyle = '#ffb09a';
          c.stroke();
          oval(c, x, y - 1, 8, 5);
          fill(c, G.leaf, G.ink, 4);
        }
      } else if (m === 'gold') {
        // money does not grow on trees. It is a shrub
        stalk(c, 0, -90, -8, G, 7);
        for (const [x, y] of [[-34, -52], [36, -60], [-22, -88], [26, -98], [0, -114], [2, -66]]) {
          c.beginPath();
          c.moveTo(0, -30);
          c.quadraticCurveTo(x * 0.3, y * 0.8, x, y);
          c.lineWidth = 6;
          c.strokeStyle = G.ink;
          c.stroke();
          c.save();
          c.translate(x, y);
          c.scale(0.3, 0.3);
          PIC.coin.fn(c, B, 0, 'gold');
          c.restore();
        }
      } else if (m === 'moon') {
        // it opens at night, for the moths, who are never on time
        blade(c, 0, 0, -44, -36, 14, G.dim, G.ink);
        blade(c, 0, 0, 42, -30, 14, G.leaf, G.ink);
        stalk(c, 4, -70, -9, G);
        for (let j = 0; j < 5; j++) {
          c.save();
          c.translate(4, -84);
          c.rotate((j / 5) * TAU);
          c.beginPath();
          c.moveTo(0, 0);
          c.bezierCurveTo(-26, -14, -17, -42, 0, -44);
          c.bezierCurveTo(17, -42, 26, -14, 0, 0);
          fill(c, '#f3eeff', '#5b51a0', 4.5);
          c.beginPath();
          c.moveTo(0, -6);
          c.lineTo(0, -33);
          c.lineWidth = 4;
          c.strokeStyle = '#b9aaf0';
          c.stroke();
          c.restore();
        }
        oval(c, 4, -84, 8, 8);
        fill(c, '#fffbd8', '#5b51a0', 4);
      } else if (m === 'storm') {
        // it likes it wet
        for (const [x, y, d] of [[-16, -92, 0], [18, -116, 1]]) {
          stalk(c, x, y, x * 0.2, G, 5);
          c.beginPath();
          c.roundRect(x - 9, y - 4, 18, 44, 9);
          fill(c, '#8a5a3a', '#3b2216', 5);
          c.beginPath();
          c.moveTo(x - 3, y + 6);
          c.lineTo(x - 3, y + 26);
          c.lineWidth = 4;
          c.strokeStyle = 'rgba(255,225,180,.45)';
          c.stroke();
          c.beginPath();
          c.moveTo(x, y - 6);
          c.lineTo(x, y - 14);
          c.lineWidth = 4;
          c.strokeStyle = G.ink;
          c.stroke();
        }
        blade(c, 0, 2, -46, -58, 8, G.leaf, G.ink);
        blade(c, 0, 2, 48, -66, 8, G.dim, G.ink);
      } else {
        // it has got a mouth, and it is open. Flies are advised to keep to the path
        blade(c, 0, 0, -44, -30, 13, G.leaf, G.ink);
        blade(c, 0, 0, 44, -26, 13, G.dim, G.ink);
        c.beginPath();
        c.moveTo(-3, 2);
        c.bezierCurveTo(-30, -20, -30, -66, -22, -92);
        c.quadraticCurveTo(4, -78, 28, -94);
        c.bezierCurveTo(34, -60, 28, -18, 5, 2);
        c.closePath();
        fill(c, '#a6cf52', G.ink, 5);
        for (const d of [-8, 4, 15]) {
          c.beginPath();
          c.moveTo(d * 0.4, -12);
          c.quadraticCurveTo(d * 1.3, -44, d * 1.2, -74);
          c.lineWidth = 3.4;
          c.strokeStyle = 'rgba(200,70,40,.6)';
          c.stroke();
        }
        oval(c, 3, -92, 26, 9, -0.03);
        fill(c, '#7c2f22', '#c2502c', 7);
        c.beginPath();
        c.moveTo(-24, -92);
        c.bezierCurveTo(-34, -132, 26, -140, 30, -108);
        c.quadraticCurveTo(4, -120, -24, -92);
        fill(c, '#c7de6a', G.ink, 5);
      }
    }
  };
  // Whatever has come up on somebody's lily pad. a: where on the edge of it. It is painted with them: the back half behind them.
  function sow(q, id, m, i, o = {}) {
    if ((V.NO_PAD[q.id] && !q.hero) || q.id === 'clawed') return null;
    const list = q.sown || (q.sown = []);
    if (list.length > 7) list.shift();
    const p = { id, m, i, a: rnd(0, TAU), t: 0, z: rnd(0.8, 1.15), life: 3, wait: 0, seed: rnd(0, 9), ...o };
    p.t = -p.wait;
    list.push(p);
    return p;
  }
  const bloom = q => sow(q, 'bloom', pick(['moss', 'storm', 'ember']), pick([0, 1, 2]), { a: rnd(0.15, 0.85) * Math.PI, life: 2.6, z: 1.15 });
  function sownOn(c, q, front) {
    const list = q.sown;
    if (!list || !list.length || q.away || q.up) return;
    const r = q.size * (q.hero ? 1.04 : 0.95);
    for (const p of list) {
      if (p.t <= 0 || Math.sin(p.a) > 0.12 !== front) continue;
      const k = swell(p.t, p.life, 0.34, 0.4),
        x = q.x + Math.cos(p.a) * r * 0.88,
        y = q.y + (q.dip || 0) - q.size * 0.03 + Math.sin(p.a) * r * 0.34 * 0.86,
        e = pic(p.id, p.m, p.i);
      if (k <= 0.01) continue;
      stamp(c, e, x, y, q.size * 0.44 * p.z, V.calm ? 0 : Math.sin(V.t * 1.7 + p.seed) * 0.06, k, k, lit(e, 0.5));
    }
  }
  V.join('under', (c, q) => sownOn(c, q, false));
  V.join('worn', (c, q) => sownOn(c, q, true));

  /* ---------- pictures: the edges of the pond ---------- */
  // Ice comes in from the edges, like on a window. One feather of it: a stem, and barbs on both sides that get smaller towards the end.
  function feather(c, x, y, a, l, r) {
    const bend = (r() - 0.5) * 0.9;
    let px = x,
      py = y;
    const n = Math.max(5, Math.round(l / 5));
    c.moveTo(x, y);
    for (let i = 1; i <= n; i++) {
      const k = i / n,
        b = a + bend * k,
        s = l / n;
      px += Math.cos(b) * s;
      py += Math.sin(b) * s;
      c.lineTo(px, py);
      const q = l * 0.34 * (1 - k) * (0.7 + r() * 0.5);
      for (const d of [-1, 1]) {
        const e = b + d * 0.95;
        c.moveTo(px, py);
        c.lineTo(px + Math.cos(e) * q, py + Math.sin(e) * q);
      }
      c.moveTo(px, py);
    }
  }
  const rime = thick =>
    sheet('rime' + thick, (c, W, H, U) => {
      if (OUT.rime(c, W, H, U, thick)) return;
      const r = seeded(17),
        d = U * (thick ? 0.2 : 0.11);
      for (const [x0, y0, x1, y1] of [[0, 0, d, 0], [W, 0, W - d, 0], [0, 0, 0, d * 0.8], [0, H, 0, H - d]]) {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(236,250,255,.82)');
        g.addColorStop(0.45, 'rgba(208,238,250,.3)');
        g.addColorStop(1, 'rgba(208,238,250,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
      }
      const n = thick ? 64 : 42,
        round = 2 * (W + H);
      for (const [w, col] of [[U * 0.0042, 'rgba(255,255,255,.62)'], [U * 0.0018, 'rgba(255,255,255,.95)']]) {
        const q = seeded(5);
        c.beginPath();
        for (let i = 0; i < n; i++) {
          let at = ((i + q() * 0.8) / n) * round;
          const [x, y, a] = at < W ? [at, 0, Math.PI / 2] : (at -= W) < H ? [W, at, Math.PI] : (at -= H) < W ? [W - at, H, -Math.PI / 2] : [0, H - (at - W), 0],
            corner = 1 + 0.9 * Math.pow(Math.max(0, 1 - Math.min(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / (U * 0.4)), 1.4);
          feather(c, x, y, a + (q() - 0.5) * 1.1, U * (thick ? 0.12 : 0.062) * (0.55 + q() * 0.8) * corner, q);
        }
        c.lineWidth = Math.max(0.8, w);
        c.strokeStyle = col;
        c.stroke();
      }
      void r;
    }, OUT.on ? 9 : 1.5);
  // Leaves hang in from above, and stand in the corners. thick: a good many more of them, and larger.
  PIC.big = {
    // the leaf of something that has been told not to grow any further
    box: [-88, -190, 176, 200],
    at: 0.3,
    n: 2,
    fn(c, B, i, m) {
      const G = GREEN[m];
      if (i) {
        // half of a palm: it bends over, and hangs its hair down on both sides
        const at = k => [Math.sin(k * 1.5) * 46 - 18, -178 * Math.sin(k * 1.35)];
        for (let j = 10; j > 0; j--) {
          const k = j / 10,
            [x, y] = at(k),
            l = 66 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.86 + 0.2);
          blade(c, x, y, x - l * 0.86, y + l * (0.5 - k * 0.7), 8, G.dim, G.ink);
          blade(c, x, y, x + l * 0.8, y + l * (0.62 - k * 0.35), 8, G.leaf, G.ink);
        }
        for (const [w, col] of [[11, G.ink], [6, mix(G.leaf, '#ffffff', 0.3)]]) {
          c.beginPath();
          c.moveTo(-18, 4);
          for (let k = 0; k <= 1; k += 0.1) c.lineTo(...at(k));
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
        return;
      }
      // one with holes in it, that somebody has paid extra for
      stalk(c, 0, -60, 0, G, 8);
      c.beginPath();
      c.moveTo(0, -30);
      const cut = [[-46, -28], [-78, -56], [-50, -66], [-84, -88], [-54, -96], [-80, -124], [-46, -122], [-54, -154], [-20, -144], [0, -186], [20, -144], [54, -154], [46, -122], [80, -124], [54, -96], [84, -88], [50, -66], [78, -56], [46, -28]];
      cut.forEach(([x, y], j) => (j & 1 ? c.quadraticCurveTo(x * 1.12, y + 14, x, y) : c.lineTo(x, y)));
      c.closePath();
      fill(c, G.leaf, G.ink, 6);
      c.save();
      c.clip();
      c.fillStyle = G.dim;
      c.globalAlpha = 0.55;
      c.fillRect(0, -200, 100, 220);
      c.globalAlpha = 1;
      c.restore();
      c.beginPath();
      c.moveTo(0, -34);
      c.lineTo(0, -168);
      for (const y of [-56, -84, -112]) {
        c.moveTo(0, y + 8);
        c.lineTo(-56, y - 14);
        c.moveTo(0, y + 8);
        c.lineTo(56, y - 14);
      }
      c.lineWidth = 4;
      c.strokeStyle = mix(G.leaf, '#ffffff', 0.45);
      c.stroke();
      for (const [x, y] of [[-24, -78], [24, -78], [-22, -108], [22, -108]]) {
        oval(c, x, y, 5, 8, x > 0 ? -0.6 : 0.6);
        fill(c, G.ink);
      }
    }
  };
  // Hanging in from the top: a long one with leaves on both sides, and at the end of it a flower.
  PIC.vine = {
    box: [-46, -4, 92, 260],
    at: 0.2,
    n: 2,
    fn(c, B, i, m) {
      const G = GREEN[m],
        far = i ? 150 : 214,
        at = k => [Math.sin(k * 4 + i) * 12, k * far];
      c.beginPath();
      c.moveTo(0, -4);
      for (let k = 0; k <= 1; k += 0.05) c.lineTo(...at(k));
      for (const [w, col] of [[9, G.ink], [5, G.dim]]) {
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      for (let j = 1; j < (i ? 7 : 10); j++) {
        const [x, y] = at(j / (i ? 7 : 10)),
          d = j & 1 ? 1 : -1;
        blade(c, x, y, x + d * 27, y + 15, 9, d > 0 ? G.leaf : mix(G.leaf, G.dim, 0.5), G.ink);
      }
      const [x, y] = at(1);
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * TAU + 0.3;
        oval(c, x + Math.cos(a) * 11, y + 6 + Math.sin(a) * 11, 9, 9);
        fill(c, G.petal[i ? 1 : 0], mix(G.dark, G.ink, 0.5), 4);
      }
      oval(c, x, y + 6, 7, 7);
      fill(c, G.eye, G.ink, 3);
    }
  };
  // [across, which vine, how long], and for the corners: [across, down, which leaf, how large, turned by]
  const HANG = [[0.05, 0, 0.9], [0.13, 1, 0.8], [0.34, 1, 0.55], [0.47, 0, 0.62], [0.6, 1, 0.7], [0.72, 0, 0.6], [0.86, 1, 1]],
    CORNER = [[-0.02, 0.62, 0, 0.9, 1], [1.02, 0.7, 1, 0.9, -1.05], [0.02, 0.98, 1, 1.05, 0.5], [0.98, 1.0, 0, 1.1, -0.55], [0.3, 1.06, 1, 0.7, 0.16], [0.72, 1.08, 0, 0.62, -0.16]];
  function foliage(s, c, W, H, U, thick) {
    const k = s.k,
      m = s.mod;
    HANG.forEach(([x, i, z], j) => {
      if (!thick && (j === 2 || j === 3 || j === 4 || j === 5)) return;
      const e = past(clamp(k * 1.7 - j * 0.09, 0, 1)),
        p = pic('vine', m, i);
      if (e > 0.01) stamp(c, p, x * W, -U * 0.01, U * 0.115 * z * (thick ? 1.35 : 1), V.calm ? 0 : Math.sin(V.t * 1.1 + j * 1.9) * 0.06, 1, e, lit(p, 0.5));
    });
    CORNER.forEach(([x, y, i, z, a], j) => {
      if (!thick && j !== 0 && j !== 3) return;
      const e = past(clamp(k * 1.6 - j * 0.08, 0, 1)),
        p = pic('big', m, i);
      if (e > 0.01) stamp(c, p, x * W, y * H, U * 0.17 * z * (thick ? 1.2 : 0.8), a + (V.calm ? 0 : Math.sin(V.t * 0.9 + j) * 0.035), e, e, lit(p, 0.5));
    });
  }

  /* ---------- how: what each of the second ones does to whatever the first one is ---------- */
  // It brings its own weather, and when it is over there is a small cloud over whoever did it, that has not finished.
  let left = null; // { q, t }
  MOD.storm = {
    start(s) {
      s.light.dull = Math.max(s.light.dull || 0, s.grand ? 1 : 0.7);
      s.light.wet = s.grand ? 1 : 0.75;
      if (s.second) left = null;
      s.gust = 0.5;
    },
    step(s, dt) {
      if ((s.gust -= dt) < 0 && !s.end && !V.calm) {
        s.gust = rnd(0.7, 1.3);
        TE.water.gust(() => -0.42);
      }
      if (left && left.s === s && s.end) left.t += dt;
    },
    close(s) {
      if (s.first && !s.small && !shut()) {
        left = { q: s.q, t: V.t, m: s.verb };
        V.after(0.5, () => sfx('d.grumble', { pan: panOf(s.from.x) }));
      }
    }
  };
  V.join('front', (c, W, H, U) => {
    if (!left) return;
    const t = V.t - left.t,
      q = left.q,
      k = Math.min(1, t / 0.5) * (1 - ramp(t, 5.4, 6));
    if (t > 6 || shut()) return void (left = null);
    if (k <= 0) return;
    const p = q.guest ? { x: W * 0.12, y: H * 0.5 } : V.where(q),
      z = U * 0.13,
      x = p.x + Math.sin(V.t * 1.3) * U * 0.01,
      y = p.y - q.size * (q.guest ? 0 : q.hero ? 1.45 : 1.35) - z * 0.2,
      e = pic('cloud', 'storm', 1);
    // three drops at a time
    if (!OUT.rain(c, x, y, z, V.t * (V.calm ? 0.8 : 1.9))) {
      c.globalAlpha = 0.85 * k;
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const d = (V.t * (V.calm ? 0.8 : 1.9) + i * 0.27) % 1;
        c.moveTo(x + (i - 1.5) * z * 0.28, y + z * (0.12 + d * 0.62));
        c.lineTo(x + (i - 1.5) * z * 0.28 - z * 0.02, y + z * (0.12 + d * 0.62) + z * 0.1);
      }
      c.lineCap = 'round';
      c.lineWidth = Math.max(1.6, U * 0.004);
      c.strokeStyle = '#d4ecf8';
      c.stroke();
    }
    c.globalAlpha = k;
    stamp(c, e, x, y, z * 0.62 * (0.6 + 0.4 * k), 0, 1, 1, lit(e, 0.6));
    c.globalAlpha = 1;
  });
  // From the edges inwards.
  MOD.frost = {
    start(s) {
      s.flakes = 0;
    },
    step(s, dt) {
      s.flakes += dt * (V.calm ? 2 : s.grand ? 9 : 5) * s.k;
      while (s.flakes > 1) {
        s.flakes--;
        toss('flake', 'frost', pick([0, 1]), rnd(-0.05, 1.05) * V.W, -V.U * 0.02, { vy: 0.1, g: 0.1, sway: 0.05, sink: rnd(0.1, 0.17), z: rnd(0.014, 0.026), life: 5, vr: 0.6, layer: 1 });
      }
    },
    front(s, c, W, H) {
      OUT.snow(s.k, s.grand);
      // only the edges of the sheet: there is nothing in the middle of it
      const cv = rime(s.grand ? 1 : 0),
        far = (1 - eOut(Math.min(s.k, OUT.slid(cv)))) * V.U * 0.12,
        k = cv.width / W,
        e = V.U * (s.grand ? 0.3 : 0.18),
        e2 = H - e * 2;
      c.globalAlpha = Math.min(1, s.k * 1.3) * (s.grand ? 1 : 0.92);
      c.drawImage(cv, 0, 0, cv.width, e * k, 0, -far, W, e);
      c.drawImage(cv, 0, cv.height - e * k, cv.width, e * k, 0, H - e + far, W, e);
      c.drawImage(cv, 0, e * k, e * k, e2 * k, -far, e, e, e2);
      c.drawImage(cv, cv.width - e * k, e * k, e * k, e2 * k, W - e + far, e, e, e2);
      c.globalAlpha = 1;
    }
  };
  PIC.flake = {
    box: [-54, -54, 108, 108],
    at: 0.024,
    n: 2,
    plain: 1,
    fn(c, B, i) {
      if (i) return void (oval(c, 0, 0, 34, 34), fill(c, '#ffffff'));
      c.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU,
          x = Math.cos(a),
          y = Math.sin(a);
        c.moveTo(0, 0);
        c.lineTo(x * 46, y * 46);
        for (const d of [-0.7, 0.7]) {
          c.moveTo(x * 26, y * 26);
          c.lineTo(x * 26 + Math.cos(a + d) * 17, y * 26 + Math.sin(a + d) * 17);
        }
      }
      c.lineWidth = 9;
      c.strokeStyle = '#ffffff';
      c.stroke();
    }
  };
  // As warm as your streak is long.
  MOD.ember = {
    start(s) {
      s.up_ = 0;
    },
    step(s, dt) {
      s.up_ += dt * s.k * (V.calm ? 2 : 5 + 22 * s.hot + (s.grand ? 6 : 0));
      while (s.up_ > 1) {
        s.up_--;
        const x = rnd(0, 1) * V.W,
          y = V.H * rnd(0.72, 1.02);
        if (dots.length < 150) dots.push({ x, y, vx: rnd(-0.04, 0.04), vy: -rnd(0.12, 0.34), g: -0.05, r: rnd(0.0022, 0.0052), t: 0, life: rnd(0.9, 2), c: pick([1, 2, 2, 0]) });
      }
    },
    front(s, c, W, H) {
      const beat = V.calm ? 1 : 0.88 + 0.12 * Math.sin(V.t * 5.2);
      c.globalCompositeOperation = 'lighter';
      rim(c, s.verb === 'moon' ? '255,72,24' : '255,112,30', s.k * beat * (0.2 + 0.46 * s.hot + (s.grand ? 0.14 : 0)), W, H, s.verb === 'moon' ? 0.4 : 0);
      c.globalCompositeOperation = 'source-over';
    }
  };
  // A light from above. By day the Moon does what it can.
  const moonAt = () => ({ x: V.moon.x * V.W, y: V.moon.y * V.H });
  MOD.moon = {
    start(s) {
      s.dust = 0;
      sfx('d.silver', { v: s.bright || 0.5 });
    },
    step(s, dt) {
      s.dust += dt * s.k * (4 + 8 * s.bright);
      while (s.dust > 1) {
        s.dust--;
        const k = Math.random(),
          a = moonAt();
        dots.length < 150 && dots.push({ x: lerp(a.x, V.W * 0.42, k) + rnd(-0.2, 0.2) * V.U * (0.3 + k), y: lerp(a.y, V.H * 0.8, k), vx: rnd(-0.015, 0.015), vy: rnd(0, 0.03), g: 0, r: rnd(0.002, 0.0042), t: 0, life: rnd(0.8, 1.8), c: 7 });
      }
    },
    middle(s, c, W, H, U) {
      // it is easier to see if the rest of the evening keeps back a little, and most of all from candles
      rim(c, '14,18,64', s.k * (s.bright < 1 ? 0.46 : 0.42) * (s.verb === 'storm' || s.verb === 'ember' ? 1.25 : 1), W, H, 0.4);
      if (V.moon.gone) return;
      const a = moonAt(),
        R = V.moon.r * U,
        k = s.k * (0.12 + 0.88 * s.bright * s.bright) * (V.calm ? 1 : 0.93 + 0.07 * Math.sin(V.t * 1.3));
      if (OUT.beams(c, a, R, k, W, H, U)) return;
      // three shafts of it, that get wider on their way down
      c.globalCompositeOperation = 'lighter';
      const beam = made.get('beam') || (made.set('beam', beamArt()), made.get('beam'));
      for (const [to, wide, b] of [[0.36, 0.36, 0.4], [0.12, 0.22, 0.24], [0.62, 0.2, 0.22]]) {
        const x = to * W - a.x,
          y = H * 0.94 - a.y;
        c.save();
        c.translate(a.x, a.y);
        c.rotate(Math.atan2(y, x) - Math.PI / 2);
        c.globalAlpha = Math.min(1, b * k);
        c.drawImage(beam, (-wide * W) / 2, R * 0.6, wide * W, Math.hypot(x, y));
        c.restore();
      }
      shine(c, '236,232,255', a.x, a.y, R * 2.4, R * 2.4, 0.42 * k);
      c.globalCompositeOperation = 'source-over';
    }
  };
  function beamArt() {
    const cv = paper(64, 256),
      c = cv.getContext('2d'),
      g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(226,222,255,.95)');
    g.addColorStop(0.7, 'rgba(206,204,250,.42)');
    g.addColorStop(1, 'rgba(206,204,250,0)');
    c.beginPath();
    c.moveTo(24, 0);
    c.lineTo(40, 0);
    c.lineTo(64, 256);
    c.lineTo(0, 256);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    // soft at both sides
    const h = c.createLinearGradient(0, 0, 64, 0);
    for (const [at, a] of [[0, 0], [0.32, 1], [0.68, 1], [1, 0]]) h.addColorStop(at, `rgba(0,0,0,${a})`);
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = h;
    c.fillRect(0, 0, 64, 256);
    return cv;
  }
  // It ends in money.
  MOD.gold = {
    front(s, c, W, H, U) {
      if (s.verb !== 'gold') {
        c.globalCompositeOperation = 'lighter';
        rim(c, '255,190,50', s.k * 0.26, W, H);
        c.globalCompositeOperation = 'source-over';
      }
      twinkle(c, W, H, U, s.k, '#fff6c8', s.grand ? 14 : 9);
    },
    close(s) {
      if (s.small || shut()) return;
      const n = many(s.grand ? 26 : 18),
        m = s.verb === 'moss' ? 'gold' : s.coins || 'gold',
        tree = s.tree;
      for (let i = 0; i < n; i++) {
        const v = rnd(0.05, 0.98);
        coin(tree ? tree.x + rnd(-0.14, 0.14) * V.U : rnd(0.06, 0.92) * V.W, tree ? tree.y + rnd(-0.1, 0.06) * V.U : -V.U * 0.05, m, { vx: tree ? rnd(-0.35, 0.35) : 0, vy: tree ? rnd(-0.35, 0) : rnd(0.15, 0.4), low: tree ? 0 : V.waterY(v), z: lerp(0.036, 0.056, v), wait: i * 0.045 + rnd(0, 0.05), layer: 1, big: 1 });
      }
      sfx('d.shower', { n });
    }
  };
  // Stars that come and go: always in the same places, but never all of them at once.
  function twinkle(c, W, H, U, k, col, n) {
    if (k < 0.02) return;
    c.globalAlpha = k;
    for (let i = 0; i < n; i++) {
      const t = Math.sin(V.t * (V.calm ? 0.8 : 2.1) + i * 2.4);
      if (t < 0.25) continue;
      const x = ((i * 0.618 + 0.13) % 1) * W,
        v = (i * 0.37 + 0.2) % 1;
      glint(c, x, i % 3 ? V.waterY(v) : V.hz * H * (0.3 + v * 0.6), U * (0.012 + 0.012 * t) * (i % 4 ? 1 : 1.5), col);
    }
    c.globalAlpha = 1;
  }
  // A coin, on its way down. Where it lands there is a light on the water, for as long as it takes to sink.
  function coin(x, y, m, o = {}) {
    const v = V.depthOf(o.low || V.waterY(rnd(0.1, 0.95)));
    return toss('coin', m, 0, x, y, {
      vx: 0,
      vy: -0.3,
      g: 1.5,
      z: lerp(0.034, 0.052, clamp(v, 0, 1)),
      turn: rnd(-0.3, 0.3),
      vr: 0,
      flip: rnd(9, 15),
      life: 3,
      fade: 0.15,
      ...o,
      low: o.low || V.waterY(clamp(v, 0, 1)),
      on(p) {
        const wet = TE.water.ground(p.x, p.y) === 'water';
        if (wet) V.ripple(p.x, p.y, V.U * 0.034);
        sfx('d.coin', { m, pan: panOf(p.x) });
        rest('', m, 0, p.x, p.y, p.z, m === 'ember' ? 0.7 : 1.25, { draw: coinLight });
        if (m === 'ember') {
          for (let i = 0; i < 2 && V.puffs.length < 46; i++) V.puffs.push({ x: p.x, y: p.y, vx: rnd(-0.02, 0.02) * V.U, vy: -U_(rnd(0.05, 0.09)), r: U_(0.008), t: -i * 0.07, life: 0.7, col: '244,238,232' });
          sfx('d.hiss', { pan: panOf(p.x) });
        }
        if (p.landed) p.landed(p);
      }
    });
  }
  function coinLight(c, r, U) {
    if (OUT.sunk(c, r, U)) return;
    const k = r.t / r.life,
      a = Math.min(1, r.t / 0.08) * (1 - k),
      z = U * r.z;
    c.globalCompositeOperation = 'lighter';
    shine(c, BLOOD[r.m].glow, r.x, r.y, z * (1.4 + k), z * (0.5 + 0.36 * k), a);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = a;
    oval(c, r.x, r.y, z * 0.5, z * 0.18);
    fill(c, BLOOD[r.m].lit);
    glint(c, r.x, r.y - z * 0.1, z * 0.62 * (1 - k), '#fffdf0');
    c.globalAlpha = 1;
  }
  // It has leaves on it, and somebody is sitting in them.
  MOD.moss = {
    front(s, c, W, H, U) {
      foliage(s, c, W, H, U, s.grand);
    },
    close(s) {
      if (s.verb === 'moss' || s.small || shut()) return;
      const n = s.t.recruits || 0;
      recruits(s, n, i => (i % 3 ? puddle() : { x: rnd(0.08, 0.9) * V.W, y: V.hz * V.H + V.U * 0.01 }));
      if (n) sfx('d.sprout', { n: 5 });
    }
  };

  /* ---------- pictures: ice ---------- */
  // One crystal, and you can see through it. Whoever is inside is painted by the pond itself. How it is cut says whose it is.
  PIC.crystal = {
    box: [-76, -80, 152, 160],
    at: 0.12,
    n: 3,
    fn(c, B, i, m) {
      const [body, facet, dark, ink] = {
          storm: ['176,226,246', '255,255,255', '66,132,184', '#1b5472'],
          frost: ['190,238,255', '255,255,255', '58,140,190', '#164e70'],
          ember: ['255,206,150', '255,246,214', '206,84,36', '#7a2c18'],
          moon: ['214,206,255', '255,255,255', '112,102,186', '#37346e'],
          gold: ['255,216,92', '255,250,206', '196,128,18', '#5d3a08'],
          moss: ['206,244,226', '255,255,255', '76,152,122', '#1f5a4a']
        }[m],
        cut = [
          [[-4, -66], [30, -46], [44, 4], [26, 52], [-12, 62], [-42, 26], [-38, -34]],
          [[6, -64], [38, -28], [40, 26], [10, 62], [-28, 50], [-44, 2], [-28, -48]],
          [[-14, -62], [22, -60], [46, -16], [34, 38], [-2, 62], [-38, 40], [-44, -20]]
        ][i];
      let P = cut;
      if (m === 'gold') P = [[-28, -58], [28, -58], [50, -32], [50, 32], [28, 58], [-28, 58], [-50, 32], [-50, -32]]; // cut like something that is kept in a bank
      if (m === 'moss') {
        // a flower: six petals of ice
        for (let j = 0; j < 6; j++) {
          c.save();
          c.rotate((j / 6) * TAU + i * 0.2);
          c.beginPath();
          c.moveTo(0, -22);
          c.bezierCurveTo(-34, -40, -20, -74, 0, -76);
          c.bezierCurveTo(20, -74, 34, -40, 0, -22);
          c.fillStyle = j & 1 ? 'rgba(236,252,248,.72)' : 'rgba(206,240,236,.72)';
          c.fill();
          c.lineWidth = 5;
          c.strokeStyle = ink;
          c.stroke();
          c.beginPath();
          c.moveTo(0, -34);
          c.lineTo(0, -62);
          c.lineWidth = 4;
          c.strokeStyle = 'rgba(255,255,255,.95)';
          c.stroke();
          c.restore();
        }
        oval(c, 0, 0, 39, 39);
        c.fillStyle = `rgba(${body},.42)`;
        c.fill();
        c.lineWidth = 5;
        c.strokeStyle = ink;
        c.stroke();
        c.beginPath();
        c.arc(0, 0, 31, 3.4, 4.6);
        c.lineWidth = 7;
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.stroke();
        return;
      }
      if (m === 'frost')
        // as cold as it gets: it has grown points
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * TAU + 0.2 + i,
            r = j & 1 ? 62 : 76;
          poly(c, [[Math.cos(a - 0.22) * 34, Math.sin(a - 0.22) * 34], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.22) * 34, Math.sin(a + 0.22) * 34]]);
          c.fillStyle = j & 1 ? '#c4ecfb' : '#eefaff';
          c.fill();
          c.lineWidth = 5;
          c.strokeStyle = ink;
          c.stroke();
        }
      if (m === 'storm')
        // the wind has been at it: icicles, and all of them sideways
        for (const [y, l] of [[-34, 26], [-10, 34], [16, 30], [38, 22]]) {
          poly(c, [[-26, y - 9], [-40 - l, y + 7], [-26, y + 10]]);
          c.fillStyle = '#def4fd';
          c.fill();
          c.lineWidth = 5;
          c.strokeStyle = ink;
          c.stroke();
        }
      // the inner face, a little up and to the left
      const k = m === 'gold' ? 0.66 : 0.56,
        Q = P.map(([x, y]) => [x * k - 3, y * k - 4]),
        n = P.length;
      poly(c, P);
      c.fillStyle = `rgba(${body},.4)`;
      c.fill();
      for (let j = 0; j < n; j++) {
        const a = P[j],
          b = P[(j + 1) % n],
          up = -(a[0] + b[0]) * 0.6 - (a[1] + b[1]); // which way it faces: the light is up on the left
        poly(c, [a, b, Q[(j + 1) % n], Q[j]]);
        c.fillStyle = up > 0 ? `rgba(${facet},${Math.min(0.72, 0.16 + up / 200)})` : `rgba(${dark},${Math.min(0.5, 0.1 - up / 320)})`;
        c.fill();
      }
      if (m === 'ember') {
        // something in there has not gone out
        const g = c.createRadialGradient(0, 6, 2, 0, 6, 40);
        g.addColorStop(0, 'rgba(255,232,150,.42)');
        g.addColorStop(0.5, 'rgba(255,140,50,.3)');
        g.addColorStop(1, 'rgba(255,110,40,0)');
        poly(c, P);
        c.fillStyle = g;
        c.fill();
      }
      c.lineWidth = 2.4;
      c.strokeStyle = `rgba(${facet},.8)`;
      for (let j = 0; j < n; j++) {
        c.beginPath();
        c.moveTo(...P[j]);
        c.lineTo(...Q[j]);
        c.lineTo(...Q[(j + 1) % n]);
        c.stroke();
      }
      poly(c, P);
      c.lineWidth = 6;
      c.strokeStyle = ink;
      c.stroke();
      // and two strokes of the window it is standing at
      c.beginPath();
      c.moveTo(-26, 2);
      c.lineTo(-22, -26);
      c.lineTo(-8, -40);
      c.lineWidth = 7;
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.stroke();
      if (m === 'moon') for (const [x, y, r] of [[24, 24, 12], [-18, 36, 7], [20, -34, 6]]) glint(c, x, y, r, '#ffffff');
    }
  };
  PIC.shard = {
    box: [-54, -54, 108, 108],
    at: 0.045,
    n: 3,
    fn(c, B, i, m) {
      const col = { storm: '#cdeefb', frost: '#e2f7ff', ember: '#ffc08a', moon: '#ded7ff', gold: '#ffd95e', moss: '#dcf6ec' }[m];
      poly(c, [[[-40, 30], [4, -46], [42, 22]], [[-34, -30], [40, -12], [-6, 44]], [[-20, -46], [26, -30], [16, 44], [-26, 26]]][i]);
      fill(c, col, { storm: '#2a6d8f', frost: '#2a6d8f', ember: '#8a3a1c', moon: '#514c94', gold: '#7a4c0c', moss: '#2f7460' }[m], 9);
      poly(c, [[[-22, 20], [0, -20], [6, 14]], [[-20, -20], [14, -12], [-6, 14]], [[-10, -30], [10, -22], [4, 16]]][i]);
      fill(c, '#ffffff');
    }
  };

  /* ---------- frost ---------- */
  // It breathes out, and as far as its breath gets, nobody moves. Whoever comes to see what has happened is next.
  VERB.frost = {
    start(s) {
      Object.assign(s, { ice: [], broken: 0, speed: 1.7, need: clamp(Math.round((V.want || 20) * 0.7 * (s.T / 8)), 6, 34), shocks: [], mist: 0 });
      for (const f of V.flies) f.cold = 0;
      sfx('d.breath');
    },
    step(s, dt) {
      const { time, out } = s,
        on = !s.end && time < s.T - 0.05,
        U = V.U;
      // it takes a while to breathe all of that out
      const blow = time > out && time < out + 0.75;
      s.open = blow ? 0.75 : 0;
      s.look = blow || time < out ? { x: V.W * 0.5, y: V.H * 0.2 } : null;
      if (blow && (s.mist -= dt) < 0 && V.puffs.length < 60) {
        s.mist = V.calm ? 0.09 : 0.035;
        const m = mouth(s.q),
          a = Math.atan2(V.H * 0.22 - m.y, V.W * 0.5 - m.x) + rnd(-0.55, 0.55),
          v = U * rnd(0.5, 1.1);
        V.puffs.push({ x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: U * rnd(0.016, 0.034), t: 0, life: rnd(0.6, 1), col: { ember: '255,238,222', moon: '236,232,255', gold: '255,248,214' }[s.mod] || '232,249,255' });
      }
      if (on && time > out)
        for (const f of V.flies) {
          if (f.ice || !V.plain(f) || f.grow < 0.6) continue;
          f.cold = (f.cold || 0) + dt;
          if (time < out + 1 ? since(s, f.x, f.y) > 0 : f.cold > 0.12 + (f.seed % 1) * 0.5 && inSight(f)) freeze(s, f);
        }
      for (let i = s.ice.length; i--; ) {
        const r = s.ice[i],
          f = r.f;
        r.t += dt;
        r.shake = Math.max(0, r.shake - dt * 2.4);
        if (f.dead) {
          s.ice.splice(i, 1);
          shatter(s, r);
          continue;
        }
        if (r.go && time > r.go) {
          s.ice.splice(i, 1);
          thaw(s, r);
          continue;
        }
        if (r.go || (s.T - time < 0.9 && !s.end)) r.shake = Math.max(r.shake, 0.5); // it will not be long now
        if (f.held) continue;
        // it is moved like all the others, and then put back
        f.x = r.x;
        f.y = r.y;
        f.t = r.ft;
        f.rot = r.rot;
        f.vx = f.vy = 0;
        f.still = false;
        f.perch = null;
        f.spoken = true; // the others leave it alone: this is for you
      }
      for (const r of s.shocks) r.t += dt;
      if (s.shocks.length && s.shocks[0].t > 0.4) s.shocks.shift();
      if (s.mod === 'storm' && !s.end && Math.random() < dt * (V.calm ? 4 : 16)) toss('flake', 'frost', 1, V.W * rnd(0.3, 1.3), -U * 0.02, { vx: -0.7, vy: 0.75, g: 0.2, z: rnd(0.01, 0.018), life: 1.6, vr: 0, layer: 1 });
      if (s.grand && !s.end && Math.random() < dt * 2.2) {
        // you can see everybody's breath
        const q = pick(V.toads);
        if (q && here(q)) {
          const m = V.mouthOf(q);
          for (let j = 0; j < 2 && V.puffs.length < 50; j++) V.puffs.push({ x: m.x, y: m.y, vx: rnd(0.01, 0.05) * U, vy: -U * 0.03, r: q.size * 0.1, t: -j * 0.1, life: 1.1, col: '240,252,255' });
        }
      }
      if (time >= s.T && !s.told) tell(s, 0.45 + 0.55 * Math.min(1, s.broken / s.need));
    },
    close(s) {
      for (const r of s.ice) r.go = s.time + rnd(0, 0.5);
      if (s.ice.length) sfx('d.thaw');
    },
    gone(s) {
      for (const r of s.ice.splice(0)) thaw(s, r);
    },
    flies(s, c, W, H, U) {
      if (!s.grand) OUT.snow(s.k); // they are lighter than the sky at night, and there may be some behind the count
      for (const r of s.shocks) {
        const k = r.t / 0.4,
          R = U * (0.05 + 0.24 * eOut(k));
        if (OUT.shock(c, r, U)) continue;
        c.beginPath();
        c.arc(r.x, r.y, R, 0, TAU);
        c.lineWidth = U * 0.02 * (1 - k);
        c.strokeStyle = `rgba(240,252,255,${0.8 * (1 - k)})`;
        c.stroke();
      }
      const glows = { ember: '255,150,62', moon: '214,208,255', gold: '255,214,90' }[s.mod];
      for (const r of s.ice) {
        const k = V.calm ? Math.min(1, r.t * 4) : Math.max(0, past(Math.min(1, r.t / 0.2))),
          j = r.shake && !V.calm ? Math.sin(V.t * 58 + r.seed) * r.shake * U * 0.0035 : 0,
          x = r.f.held ? r.x : r.f.x;
        if (glows) {
          c.globalCompositeOperation = 'lighter';
          shine(c, glows, x, r.y, r.z * 0.9, r.z * 0.9, k * (s.mod === 'ember' ? 0.3 + 0.5 * s.hot + 0.12 * Math.sin(V.t * 6 + r.seed) : s.mod === 'moon' ? 0.25 + 0.4 * s.bright : 0.28));
          c.globalCompositeOperation = 'source-over';
        }
        stamp(c, pic('crystal', s.mod, r.i), x + j, r.y, r.z * k, r.turn);
        // now and then one of them catches the light
        const g = Math.sin(V.t * 1.7 + r.seed * 3);
        if (g > 0.86) glint(c, x - r.z * 0.2, r.y - r.z * 0.26, r.z * 1.7 * (g - 0.86), '#ffffff');
      }
    },
    middle(s, c, W, H) {
      if (!s.grand) return;
      // the cold takes the warmth out of every colour, except of what is in the air
      c.globalCompositeOperation = 'color';
      c.fillStyle = `rgba(126,190,222,${0.55 * s.k})`;
      c.fillRect(-10, -10, W + 20, H + 20);
      c.globalCompositeOperation = 'source-over';
    },
    pose(s, q, p) {
      // nobody says anything, but some of them shiver
      if (V.calm || q === s.q || s.end || since(s, q.x, q.y) < 0) return;
      if (Math.sin(V.t * 0.9 + (q.seed || 0) * 5) > 0.55) p.x = (p.x || 0) + Math.sin(V.t * 52 + (q.seed || 0)) * q.size * 0.006;
    }
  };
  function freeze(s, f) {
    const r = { f, x: f.x, y: f.y, ft: f.t, rot: f.rot * 0.6, z: f.size * (s.mod === 'moss' ? 1.8 : s.mod === 'frost' ? 1.85 : 1.6) * (1 - 0.2 * ramp(s.ice.length, 12, 34)), i: Math.floor((f.seed * 7) % 3), turn: rnd(-0.35, 0.35), t: 0, seed: f.seed, shake: 0, go: 0 };
    f.ice = s;
    s.ice.push(r);
    sfx('d.freeze', { n: s.ice.length, pan: panOf(f.x) });
    sparks(f.x, f.y, 3, [4, 0], 0.12, { g: 0.1 });
  }
  // The top of an egg, and the spoon.
  function shatter(s, r) {
    const { x, y } = r,
      m = s.mod,
      U = V.U;
    s.broken++;
    r.f.ice = null;
    for (let i = 0, n = many(s.grand ? 9 : 7); i < n; i++) {
      const a = (i / n) * TAU + rnd(-0.3, 0.3),
        v = rnd(0.18, 0.42);
      toss('shard', m, i % 3, x + Math.cos(a) * r.z * 0.25, y + Math.sin(a) * r.z * 0.25, { vx: Math.cos(a) * v - (m === 'storm' ? 0.3 : 0), vy: Math.sin(a) * v - 0.12, g: 1.3, z: rnd(0.024, 0.042) * (s.grand ? 1.3 : 1), life: rnd(0.55, 0.9), layer: 1 });
    }
    sparks(x, y, 7, SPARK[m], 0.3);
    sfx('d.shatter', { n: s.broken, m, pan: panOf(x) });
    if (s.grand) {
      // the others feel it
      s.shocks.push({ x, y, t: 0 });
      for (const o of s.ice) if (apart(o, r) < U * 0.3) o.shake = 1;
    }
    if (m === 'ember') {
      sparks(x, y, 8 + 8 * s.hot, [1, 2, 0], 0.4, { up: 1.2, r: 1.3 });
      for (let i = 0; i < 2 && V.puffs.length < 50; i++) V.puffs.push({ x: x + rnd(-1, 1) * U * 0.012, y, vx: 0, vy: -U * rnd(0.08, 0.14), r: U * 0.014, t: -i * 0.06, life: 0.8, col: '246,242,238' });
    }
    if (m === 'gold') coin(x, y, 'gold', { vx: rnd(-0.12, 0.12), vy: -0.22 });
    if (m === 'moss') for (let i = 0; i < many(4); i++) toss('petal', 'frost', i & 1, x, y, { vx: rnd(-0.2, 0.2), vy: rnd(-0.2, 0), g: 0.2, sway: 0.1, z: 0.032, life: 1.5 });
    if (m === 'moon') for (let i = 0; i < many(4) && dots.length < 150; i++) dots.push({ x, y, vx: rnd(-0.1, 0.1), vy: rnd(-0.16, 0.02), g: 0.06, r: rnd(0.003, 0.0055), t: 0, life: rnd(0.8, 1.5), c: 7 });
  }
  // Time is up. It lets go, and drips.
  function thaw(s, r) {
    const f = r.f;
    f.ice = null;
    f.cold = 0;
    if (f.dead) return;
    f.spoken = false;
    if (f.held) return;
    f.wait = 0;
    f.vx = rnd(-0.25, 0.25) * V.U;
    f.vy = rnd(-0.3, 0.05) * V.U;
    for (let i = 0; i < many(3); i++) toss('shard', s.mod, i, r.x + rnd(-0.3, 0.3) * r.z, r.y + rnd(-0.3, 0.3) * r.z, { vx: rnd(-0.08, 0.08), vy: 0, g: 1.2, z: rnd(0.018, 0.028), life: 0.6, layer: 1 });
  }

  /* ---------- pictures: what is left afterwards ---------- */
  // What each fly comes down as, once it has burnt: a cinder, a very small pudding, a candle, a piece of toast.
  PIC.cinder = {
    box: [-54, -54, 108, 108],
    at: 0.034,
    plain: 1,
    fn(c) {
      blob(c, [[-34, 6], [-22, -30], [10, -38], [38, -10], [28, 28], [-10, 36]]);
      fill(c, '#5a2c1c', '#2c1410', 8);
      blob(c, [[-20, 4], [-10, -18], [10, -22], [22, -4], [12, 16], [-8, 20]]);
      fill(c, '#ff8b33');
      oval(c, 0, -4, 10, 9);
      fill(c, '#fff0a6');
    }
  };
  PIC.meringue = {
    box: [-60, -84, 120, 120],
    at: 0.066,
    plain: 1,
    fn(c) {
      // sponge, ice, and a hat that has seen a flame
      c.beginPath();
      c.moveTo(-44, 6);
      c.quadraticCurveTo(-42, 30, -26, 30);
      c.lineTo(26, 30);
      c.quadraticCurveTo(42, 30, 44, 6);
      c.closePath();
      fill(c, '#c98a4a', '#5b3416', 6);
      blob(c, [[-48, 8], [-50, -14], [-34, -28], [-30, -46], [-8, -54], [4, -78], [14, -52], [32, -44], [36, -26], [50, -12], [48, 8], [0, 14]]);
      fill(c, '#fffaf0', '#7c5a48', 6);
      for (const [x, y, r] of [[4, -66, 7], [-28, -36, 8], [32, -32, 8], [-46, -8, 7], [46, -6, 7], [6, -34, 9]]) {
        oval(c, x, y, r, r * 0.7);
        fill(c, '#e2a25c');
      }
      for (const [a, b] of [[-34, -8], [-12, -22]]) {
        c.beginPath();
        c.arc(a + 14, b + 6, 15, 3.3, 5.2);
        c.lineWidth = 4;
        c.strokeStyle = '#d8c8c0';
        c.stroke();
      }
    }
  };
  PIC.candle = {
    // on a leaf, because it has to get home by itself
    box: [-70, -58, 140, 84],
    at: 0.08,
    plain: 1,
    fn(c) {
      c.beginPath();
      c.ellipse(0, 6, 62, 17, 0, 0.32, TAU - 0.18);
      c.lineTo(8, 6);
      c.closePath();
      fill(c, '#5f9a58', '#1d3f30', 6);
      c.beginPath();
      c.ellipse(-6, 2, 40, 9, 0, Math.PI, TAU * 0.9);
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(226,246,190,.6)';
      c.stroke();
      c.beginPath();
      c.moveTo(-17, -36);
      c.lineTo(-17, 2);
      c.quadraticCurveTo(0, 11, 17, 2);
      c.lineTo(17, -36);
      c.closePath();
      fill(c, '#fbf0d4', '#6d5334', 5.5);
      c.beginPath();
      c.moveTo(-17, -36);
      c.quadraticCurveTo(-15, -20, -10, -22);
      c.quadraticCurveTo(-6, -14, -1, -26);
      c.lineTo(17, -34);
      c.closePath();
      fill(c, '#fffdf2');
      oval(c, 0, -36, 17, 6);
      fill(c, '#fffdf2', '#6d5334', 4.5);
      c.beginPath();
      c.moveTo(0, -36);
      c.lineTo(1, -48);
      c.lineWidth = 5;
      c.strokeStyle = '#3a2c1c';
      c.stroke();
    }
  };
  PIC.toast = {
    box: [-58, -62, 116, 122],
    at: 0.066,
    plain: 1,
    fn(c) {
      const slice = k => {
        c.beginPath();
        c.moveTo(-36 * k, 48 * k);
        c.lineTo(-38 * k, -8 * k);
        c.bezierCurveTo(-62 * k, -22 * k, -48 * k, -56 * k, -20 * k, -50 * k);
        c.quadraticCurveTo(0, -58 * k, 20 * k, -50 * k);
        c.bezierCurveTo(48 * k, -56 * k, 62 * k, -22 * k, 38 * k, -8 * k);
        c.lineTo(36 * k, 48 * k);
        c.quadraticCurveTo(0, 54 * k, -36 * k, 48 * k);
        c.closePath();
      };
      slice(1);
      fill(c, '#b06a28', '#53300f', 7);
      slice(0.8);
      fill(c, '#f2c675');
      c.save();
      slice(0.8);
      c.clip();
      oval(c, 6, 10, 34, 36);
      fill(c, '#e2a64e');
      // and a fly, where other people have a face
      c.fillStyle = '#8f5a22';
      for (const d of [-1, 1]) {
        oval(c, d * 14, -8, 13, 7, d * 0.5);
        c.fill();
      }
      oval(c, 0, 8, 8, 16);
      c.fill();
      oval(c, 0, -13, 9, 7);
      c.fill();
      c.restore();
      c.beginPath();
      c.moveTo(-26, 26);
      c.lineTo(-27, -4);
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(255,246,214,.85)';
      c.stroke();
    }
  };

  /* ---------- ember ---------- */
  // It has something hot in it, and coughs, and now you have it. Whatever you catch passes it on to whoever is nearest.
  const FAR = 0.21, // how far a spark can jump, in ponds
    MOST = 10,
    NEXT = 0.082; // and how long it thinks about it
  let game = null,
    byHand = false, // you have caught something in this frame, with your own tongue
    ours = false;
  const hotTongue = m => ({ edge: HEAT[m][3], mid: HEAT[m][1], core: HEAT[m][2], wet: '#fffbe6', k: 1.14 }),
    burning = () => shows.find(s => s.verb === 'ember' && s.ablaze && !s.end);
  const ink = V.ink;
  V.ink = q => {
    const s = q.hero && burning();
    return s ? s.tongue : ink ? ink(q) : null;
  };
  VERB.ember = {
    start(s) {
      Object.assign(s, { chains: [], burnt: [], n: 0, ablaze: false, tongue: hotTongue(s.mod), need: clamp(Math.round((V.want || 20) * 0.95 * (s.T / 10)), 8, 46), spark: 0, whip: null });
      if (game !== TE.game) {
        game = TE.game;
        game.on('catch', () => (byHand = byHand || !ours));
      }
      for (const g of V.tongues) g.spent = g.load.length;
      sfx('d.cough');
    },
    step(s, dt) {
      const { time, out, q } = s;
      s.look = time < out + 0.5 && !q.hero ? V.mouthOf(V.hero) : null;
      s.open = bump(time, out, out + 0.45) * 0.9;
      if (!s.ablaze && !s.end) {
        s.spark = q.hero ? 1 : ramp(time, out, out + 0.42);
        if (s.spark >= 1 && time > out) {
          // you had your mouth open, as usual
          const m = V.mouthOf(V.hero);
          s.ablaze = true;
          V.hero.busy = Math.max(V.hero.busy, 0.4);
          V.hero.sqv = V.calm ? 0 : 11;
          sfx('whoomp');
          sparks(m.x, m.y, 18, SPARKS[s.mod], 0.42, { up: 0.9, r: 1.6 });
          s.flare = time;
          // and there is one close by who has seen it all
          if (!s.small) light(s, [{ x: m.x, y: Math.min(m.y, V.hz * V.H) }], 0.75);
        } else if (time > out && Math.random() < dt * 60) {
          const p = sparkAt(s);
          sparks(p.x, p.y, 1, SPARKS[s.mod], 0.05, { g: 0.2 });
        }
      }
      if (s.ablaze && !s.end) look(s);
      byHand = false;
      for (const ch of s.chains) stepChain(s, ch, dt);
      if (s.chains.length && s.chains[0].over && time - s.chains[0].over > 1) s.chains.shift();
      for (let i = s.burnt.length; i--; ) if (stepBurn(s, s.burnt[i], dt)) s.burnt.splice(i, 1);
      if (s.mod === 'storm' && !s.end && Math.random() < dt * (V.calm ? 6 : 26)) sparks(V.W * rnd(0.1, 1.2), V.H * rnd(0.12, 0.7), 1, [1, 2], 0.05, { wind: -0.62, g: -0.02, life: 1.5, r: 1.2 });
      if (time >= s.T && !s.told) tell(s, 0.45 + 0.55 * Math.min(1, s.n / s.need));
    },
    close(s) {
      if (!s.ablaze) return;
      const m = V.mouthOf(V.hero);
      sfx('tsss');
      V.hero.busy = Math.max(V.hero.busy, 0.3);
      for (let i = 0; i < 4; i++) V.puffs.push({ x: m.x, y: m.y, vx: rnd(-0.03, 0.04) * V.U, vy: -V.U * rnd(0.09, 0.15), r: V.U * 0.015, t: -i * 0.09, life: 1.1, col: '238,240,236' });
    },
    // a warm light in your stomach, for as long as it lasts
    middle(s, c, W, H, U) {
      if (!s.ablaze) return;
      const q = V.hero,
        k = Math.min(1, (s.time - s.flare) * 3) * s.k,
        beat = V.calm ? 0.8 : 0.72 + 0.28 * Math.sin(V.t * 3.1);
      if (OUT.belly(c, s.mod, q.x + q.dx, q.y + q.dip - q.hop - q.size * 0.3, q.size * 0.66, q.size * 0.54, (0.42 + 0.3 * s.hot) * beat * k)) return;
      c.globalCompositeOperation = 'lighter';
      shine(c, s.mod === 'frost' ? '110,180,255' : BLOOD[s.mod === 'moon' || s.mod === 'storm' ? 'ember' : s.mod].glow, q.x + q.dx, q.y + q.dip - q.hop - q.size * 0.3, q.size * 0.66, q.size * 0.54, (0.42 + 0.3 * s.hot) * beat * k);
      c.globalCompositeOperation = 'source-over';
    },
    flies(s, c, W, H, U) {
      if (!s.ablaze && s.spark > 0 && s.time > s.out) {
        const p = sparkAt(s);
        fire(c, s.mod, p.x, p.y, U * 0.06, s.time, 0.4);
      }
      for (const b of s.burnt) drawBurn(s, c, b, U);
    },
    // some of them find it a bit much
    pose(s, q, p) {
      if (!s.grand || q.hero || q === s.q || !s.ablaze || s.end || V.calm) return;
      p.awake = true;
      if (!(q.busy > 0) && Math.sin((q.seed || 0) * 11) > -0.2) p.open = Math.max(p.open || 0, 0.26 + 0.12 * Math.sin(V.t * 11 + (q.seed || 0) * 5));
    },
    // one number for each of them, and it grows
    front(s, c, W, H, U) {
      if (s.mod === 'moon' && !OUT.on) {
        c.globalCompositeOperation = 'lighter';
        let n = 1;
        for (const r of rests) if (r.id === 'candle') n++;
        for (const r of rests) if (r.id === 'candle') shine(c, '255,190,96', r.x, r.y - U * 0.03, U * 0.15, U * 0.12, (0.62 / Math.sqrt(n)) * swell(r.t, r.life));
        for (const b of s.burnt) shine(c, '255,190,96', b.x, b.y, U * 0.1, U * 0.1, 0.3);
        c.globalCompositeOperation = 'source-over';
      }
      if (V.words > 1) return;
      for (let i = Math.max(0, s.chains.length - 3); i < s.chains.length; i++) {
        // the last three of them. More than that and nobody can read any
        const ch = s.chains[i];
        if (!ch.n || !ch.sum) continue;
        const z = U * (0.031 + 0.0026 * ch.n) * (1 + 0.28 * Math.max(0, 1 - ch.beat / 0.1)),
          up = ch.over ? s.time - ch.over : 0;
        c.globalAlpha = 1 - ramp(up, 0.45, 0.9);
        V.text(c, clamp(ch.at.x, z * 2.2, W - z * 2.2 - 40), Math.max(V.hudH + z, ch.at.y - U * 0.075 - up * U * 0.05), '+' + TE.fmt(ch.sum), z, ch.n >= MOST ? GOLD : s.mod === 'frost' ? '#cfeaff' : '#ffdf9a');
        c.globalAlpha = 1;
      }
    }
  };
  const SPARKS = { storm: [1, 2, 0], frost: [3, 4, 0], ember: [1, 2, 8], moon: [0, 1, 5], gold: [5, 0, 1], moss: [6, 1, 0] };
  const sparkAt = s => {
    const m = V.mouthOf(V.hero),
      k = soft(s.spark);
    return { x: lerp(s.from.x, m.x, k), y: lerp(s.from.y, m.y, k) - Math.sin(k * Math.PI) * V.U * 0.16 };
  };
  // Whatever has stuck to your tongue since the last time.
  function look(s) {
    for (const g of V.tongues) {
      if (!g.q.hero) continue;
      if (byHand && g.hit && g.load.length > (g.spent || 0)) light(s, g.load.slice(g.spent || 0));
      g.spent = g.load.length;
    }
    const w = V.whip;
    if (!w) return void (s.whip = null);
    if (w.on.length > (w.spent || 0)) {
      const had = w.on.slice(w.spent || 0).filter(b => !b.paid);
      if (s.whip && !s.whip.over && s.whip.n < MOST - 2) s.whip.pts.push(...had.map(b => ({ x: b.x, y: b.y })));
      else if (had.length) s.whip = light(s, had) || s.whip;
    }
    w.spent = w.on.length;
  }
  function light(s, from, far = 0) {
    if (s.chains.filter(ch => !ch.over).length > 5) return null;
    const ch = { pts: from.map(p => ({ x: p.x, y: p.y })), n: 0, next: NEXT * 0.6, far, sum: 0, beat: 0, over: 0, at: { x: from[0].x, y: from[0].y } };
    s.chains.push(ch);
    for (const p of ch.pts) sparks(p.x, p.y, 4, SPARKS[s.mod], 0.2);
    return ch;
  }
  function stepChain(s, ch, dt) {
    ch.beat += dt;
    if (ch.over || (ch.next -= dt) > 0) return;
    ch.next = NEXT;
    const far = V.U * (ch.far || FAR * (1 + 0.45 * s.hot) * (s.mod === 'storm' ? 1.35 : 1) * (s.grand ? 1.2 : 1));
    let best = null,
      by = null,
      least = far;
    for (const f of V.flies) {
      if (!V.plain(f) || f.grow < 0.6 || f.x < 4 || f.x > V.W - 4) continue;
      for (const p of ch.pts) {
        const d = apart(f, p);
        if (d < least) {
          least = d;
          best = f;
          by = p;
        }
      }
    }
    ch.far = 0;
    if (!best || ch.n >= MOST || s.end) return void (ch.over = s.time);
    // it counts like any other fly that your tongue has bounced on to
    ours = true;
    const r = TE.game.catchFly('fly', undefined, best.daze ? 2 : best.still ? 1 : 0, true);
    ours = false;
    ch.sum += r ? r.n : 0;
    ch.n++;
    ch.beat = 0;
    ch.at = { x: best.x, y: best.y };
    ch.pts.push({ x: best.x, y: best.y });
    s.n++;
    best.dead = true;
    s.burnt.push({ ...{ x: best.x, y: best.y, by: { x: by.x, y: by.y }, z: best.size * best.grow, id: best.look || best.type, seed: best.seed, t: 0 }, ...{ long: rnd(0.52, 0.66), down: 0 } });
    sfx('d.catch', { n: ch.n, m: s.mod, pan: panOf(best.x) });
  }
  // First there is a spark on its way to it, then it burns, and then something comes down.
  function stepBurn(s, b, dt) {
    const U = V.U,
      m = s.mod;
    b.t += dt;
    if (b.t < b.long) {
      b.y -= U * 0.02 * dt;
      if (Math.random() < dt * (V.calm ? 5 : 16)) sparks(b.x, b.y, 1, SPARKS[m], 0.09, { up: 0.8, g: -0.1 });
      return false;
    }
    if (b.down) return true;
    b.down = 1;
    const p = puddle(b.x),
      o = { vx: rnd(-0.06, 0.06) - (m === 'storm' ? 0.35 : 0), vy: -0.16, g: 1.25, low: p.y, life: 3, fade: 0.1, vr: rnd(-5, 5), layer: 0 };
    if (s.grand) {
      // a very small firework, for somebody who was a very small fly
      const n = many(12 + 8 * s.hot);
      for (let i = 0; i < n && dots.length < 170; i++) dots.push({ x: b.x, y: b.y, vx: Math.cos((i / n) * TAU) * 0.3, vy: Math.sin((i / n) * TAU) * 0.3, g: 0.35, r: 0.0046, t: 0, life: 0.6, c: SPARKS.ember[i % 3] });
    }
    const id = { frost: 'meringue', moon: 'candle', gold: 'toast' }[m] || 'cinder';
    if (m === 'gold') {
      // done, and somebody would like it
      const q = under(b.x);
      serve(b.x, b.y, q, { wait: 0.12, T: 0.55, z: U * 0.066, art: (c, n, U) => stamp(c, pic('toast'), n.x, n.y - Math.sin(clamp((n.t + 0.12) / 0.3, 0, 1) * Math.PI) * U * 0.05, n.z * (1 - 0.35 * ramp(n.t, 0.4, 0.55)), n.t > 0 ? n.t * n.spin : 0) });
      sfx('d.toast', { pan: panOf(b.x) });
      return true;
    }
    toss(id, m, 0, b.x, b.y, {
      ...o,
      z: { frost: 0.062, moon: 0.07 }[m] || 0.03,
      turn: 0,
      vr: id === 'cinder' ? 6 : 0,
      g: m === 'moon' ? 0.42 : 1.25,
      // a candle is alight all the way down, and in no hurry
      draw: m === 'moon' ? (c, p, U) => (stamp(c, pic('candle'), p.x, p.y, U * p.z, Math.sin(p.t * 3 + p.seed) * 0.12), fire(c, 'moon', p.x, p.y - U * p.z * 0.42, U * p.z * 0.62, p.t + p.seed)) : null,
      on(c) {
        const wet = TE.water.ground(c.x, c.y) === 'water';
        if (wet) V.ripple(c.x, c.y, U * 0.03);
        if (m === 'moon') return void rest('candle', 'moon', 0, c.x, c.y, 0.074, Math.max(1.2, s.T - s.time + 0.8), { draw: drawCandle });
        if (m === 'frost') return void rest('meringue', 'frost', 0, c.x, c.y, 0.062, 1.6);
        sfx('d.hiss', { pan: panOf(c.x) });
        for (let i = 0; i < 2 && V.puffs.length < 46; i++) V.puffs.push({ x: c.x, y: c.y, vx: rnd(-0.02, 0.02) * U, vy: -U * rnd(0.05, 0.1), r: U * 0.008, t: -i * 0.07, life: 0.7, col: m === 'moss' ? '214,232,176' : '240,236,230' });
        if (m === 'moss') rest(pick(['shroom', 'green', 'bloom']), 'moss', pick([0, 1]), c.x, c.y, 0.08, 2.6);
        else rest('', m, 0, c.x, c.y, rnd(0.034, 0.046) * (1 + 0.5 * s.hot), rnd(1.1, 1.8), { draw: afloat }); // and there it goes on for a while, as if nothing had happened
      }
    });
    return true;
  }
  // It burns on the water, and once more upside down.
  function afloat(c, r, U) {
    const z = U * r.z * swell(r.t, r.life, 0.15, 0.6);
    fire(c, r.m, r.x, r.y, z, r.t + r.seed, 0, true);
    if (z < 2) return;
    c.globalAlpha = 0.3;
    stamp(c, pic('flame', r.m, 1), r.x, r.y + z * 0.1, z * 0.8, 0, 1, -0.55);
    c.globalAlpha = 1;
  }
  function drawCandle(c, r, U) {
    const k = swell(r.t, r.life, 0.25, 0.4),
      y = r.y + (V.calm ? 0 : Math.sin(V.t * 1.6 + r.seed) * U * 0.0025),
      z = U * r.z;
    shine(c, '255,206,120', r.x, r.y + z * 0.16, z * 1.1, z * 0.34, 0.6 * k);
    stamp(c, pic('candle'), r.x, y, z * k, 0);
    // they all go out together, as if somebody had blown
    if (r.life - r.t > 0.5) fire(c, 'moon', r.x, y - z * 0.42, z * 0.62 * k, r.t + r.seed);
  }
  function drawBurn(s, c, b, U) {
    const m = s.mod,
      hop = ramp(b.t, 0, 0.07);
    if (hop < 1 || b.t < 0.12) {
      // how it got there
      c.globalAlpha = 1 - ramp(b.t, 0.06, 0.14);
      c.beginPath();
      c.moveTo(b.by.x, b.by.y);
      const x = lerp(b.by.x, b.x, hop),
        y = lerp(b.by.y, b.y, hop);
      c.quadraticCurveTo((b.by.x + x) / 2, (b.by.y + y) / 2 - U * 0.03, x, y);
      c.lineCap = 'round';
      if (OUT.on) c.globalAlpha = 1;
      if (!OUT.trail(c, b.by.x, b.by.y, x, y, m, U, b.t)) for (const [w, col] of [[0.016, HEAT[m][0]], [0.008, HEAT[m][1]], [0.003, HEAT[m][2]]]) {
        c.lineWidth = U * w;
        c.strokeStyle = col;
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    if (hop < 1) return drawFly(c, b.id, b.x, b.y, b.z, V.t + b.seed);
    const k = Math.min(1, (b.t - 0.07) / 0.1) * (1 - 0.35 * ramp(b.t, b.long - 0.1, b.long)),
      z = b.z * (1.35 + 0.75 * s.hot + (s.grand ? 0.3 : 0)) * (s.small ? 0.8 : 1);
    if (m === 'frost') stamp(c, pic('meringue'), b.x, b.y + b.z * 0.1, U * 0.062 * k);
    else drawFly(c, b.id, b.x, b.y, b.z * 0.92, 0, Math.sin(b.t * 30) * 0.12, 0.1);
    fire(c, m, b.x, b.y + z * 0.4, z * k, b.t + b.seed, m === 'storm' ? -0.45 : 0);
    if (m !== 'frost') {
      c.globalAlpha = 0.55 * k;
      drawFly(c, b.id, b.x, b.y + b.z * 0.06, b.z * 0.7, 0, 0, 0.1);
      c.globalAlpha = 1;
    }
  }

  /* ---------- pictures: something large and round ---------- */
  // What is in the middle of the ball, under all those flies.
  PIC.core = {
    box: [-64, -64, 128, 128],
    at: 0.34,
    fn(c, B, i, m) {
      const ball = (light, mid, dark, ink) => {
        const g = c.createRadialGradient(-18, -22, 4, 0, 0, 52);
        g.addColorStop(0, light);
        g.addColorStop(0.55, mid);
        g.addColorStop(1, dark);
        oval(c, 0, 0, 50, 50);
        fill(c, g, ink, 4);
      };
      if (m === 'moon') {
        // a pearl, and not the Moon: there is only one of that, and you have to work for it
        ball('#ffffff', '#e9e3ff', '#a79bdc', '#5b51a0');
        c.save();
        oval(c, 0, 0, 48, 48);
        c.clip();
        for (const [y, w, col] of [[-22, 11, 'rgba(255,255,255,.6)'], [4, 14, 'rgba(206,232,255,.5)'], [28, 11, 'rgba(255,226,246,.45)']]) {
          c.beginPath();
          c.moveTo(-54, y + 5);
          c.bezierCurveTo(-18, y - 10, 20, y + 14, 54, y - 6);
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
        c.restore();
        oval(c, -17, -21, 13, 9, -0.6);
        fill(c, 'rgba(255,255,255,.95)');
        return;
      }
      if (m === 'moss') {
        // a pond, without anything to hold it
        ball('rgba(206,252,240,.92)', 'rgba(96,196,190,.88)', 'rgba(34,116,128,.92)', '#164e54');
        c.save();
        oval(c, 0, 0, 48, 48);
        c.clip();
        for (const [x, h, w] of [[-30, 44, 7], [-18, 62, 8], [-4, 48, 7], [12, 66, 8], [26, 46, 7], [36, 30, 6]]) blade(c, x, 52, x + (x > 0 ? 9 : -7), 52 - h, w, x % 4 ? '#5fae4e' : '#3f8a44', '#1d4f38');
        for (const [x, y, r] of [[-20, -18, 5], [-12, -30, 3], [22, -8, 4], [6, 6, 3], [28, -24, 3]]) {
          oval(c, x, y, r, r);
          fill(c, 'rgba(255,255,255,.55)');
        }
        c.restore();
        c.beginPath();
        c.arc(0, 0, 40, 3.5, 4.7);
        c.lineWidth = 7;
        c.strokeStyle = 'rgba(255,255,255,.85)';
        c.stroke();
        return;
      }
      const [light, mid, dark, ink] = {
        storm: ['#7f93bd', '#46588a', '#222c50', '#141b36'],
        frost: ['#f0fbff', '#9ed6ec', '#3f86ae', '#1b5472'],
        ember: ['#ffd98a', '#f0602a', '#8c1f16', '#4a120e'],
        gold: ['#fff2b0', '#ffc13c', '#c07412', '#5d3a08']
      }[m];
      ball(light, mid, dark, ink);
      c.save();
      oval(c, 0, 0, 48, 48);
      c.clip();
      if (m === 'ember') {
        // the crust of it has cracked, and there is more underneath
        c.beginPath();
        for (const [x, y, a, b, d, e] of [[-46, -8, -18, -2, -8, 22], [-18, -2, 4, -20, 30, -18], [4, -20, 6, -44, 0, -50], [-8, 22, 14, 26, 44, 14], [-8, 22, -16, 40, -12, 50]]) {
          c.moveTo(x, y);
          c.quadraticCurveTo(a, b, d, e);
        }
        c.lineWidth = 5;
        c.strokeStyle = '#ffe28c';
        c.stroke();
      }
      if (m === 'gold')
        for (const [y, w] of [[-26, 5], [-6, 7], [16, 6], [34, 5]]) {
          c.beginPath();
          c.moveTo(-54, y);
          c.quadraticCurveTo(0, y + 12, 54, y - 2);
          c.lineWidth = w;
          c.strokeStyle = 'rgba(214,132,20,.45)';
          c.stroke();
        }
      if (m === 'storm' || m === 'frost')
        for (const [y, w] of [[-28, 8], [-4, 10], [22, 9]]) {
          c.beginPath();
          c.moveTo(-54, y + 6);
          c.bezierCurveTo(-20, y - 12, 16, y + 18, 54, y - 6);
          c.lineWidth = w;
          c.strokeStyle = m === 'storm' ? 'rgba(170,190,230,.35)' : 'rgba(255,255,255,.55)';
          c.stroke();
        }
      c.restore();
    }
  };
  // It is going up, so the tail of it is underneath.
  PIC.drop = {
    box: [-44, -48, 88, 112],
    at: 0.024,
    plain: 1,
    fn(c) {
      c.beginPath();
      c.moveTo(0, 56);
      c.bezierCurveTo(-10, 28, -34, 18, -34, -8);
      c.bezierCurveTo(-34, -50, 34, -50, 34, -8);
      c.bezierCurveTo(34, 18, 10, 28, 0, 56);
      c.closePath();
      fill(c, '#a9e6e2', '#2b7f86', 9);
      oval(c, -11, -14, 8, 11, 0.4);
      fill(c, '#ffffff');
    }
  };
  // The side of it that is away from the light.
  PIC.dusk = {
    box: [-56, -56, 112, 112],
    at: 0.34,
    plain: 1,
    fn(c) {
      const g = c.createRadialGradient(-20, -22, 20, 0, 0, 56);
      g.addColorStop(0, 'rgba(6,20,40,0)');
      g.addColorStop(0.6, 'rgba(6,20,40,.06)');
      g.addColorStop(1, 'rgba(6,20,40,.62)');
      oval(c, 0, 0, 54, 54);
      c.fillStyle = g;
      c.fill();
    }
  };

  /* ---------- moon ---------- */
  // The tide turns. It has always been able to do that with water; flies are lighter.
  const PULL = 0.6, // as a share of its time: until then they are on their way
    EAT = 0.77; // and then it is dinner
  VERB.moon = {
    start(s) {
      const U = V.U,
        x = V.W * (V.W > V.H * 1.3 ? 0.5 : 0.47),
        // it hangs between the count and your hat, and is no larger than there is room for
        top = x - U * 0.2 < V.hudW ? V.hudH + U * 0.02 : U * 0.02,
        low = V.hero.y - V.hero.size * 1.12,
        most = Math.min(U * (s.grand ? 0.19 : 0.155) * (s.small ? 0.8 : 1), Math.max(U * 0.08, (low - top) * 0.52));
      Object.assign(s, { speed: 2, ball: { x, y: clamp(V.H * 0.31, top + most, Math.max(top + most, low - most)), r: 0, v: 0, most, spin: 0, turn: 0.9, sq: 0, sqv: 0 }, list: [], ripple: 0, eat: 0, down: 0, sway: 0, orbit: [] });
      s.need = 20;
      const n = many(s.mod === 'frost' ? 26 : 16);
      for (let i = 0; i < n; i++) s.orbit.push({ a: (i / n) * TAU + rnd(-0.1, 0.1), r: rnd(1.42, 1.86), z: rnd(0.014, 0.032), i: i % 3, v: rnd(0.8, 1.2) });
      sfx('d.tide', { secs: s.T * PULL });
      for (const f of V.flies) f.fall = 0;
    },
    step(s, dt) {
      const b = s.ball,
        U = V.U,
        { time, T, out } = s,
        q = V.hero,
        want = s.eat ? 0 : b.most * Math.min(1, 0.36 + 0.64 * Math.sqrt(Math.min(1, s.list.length / 18)));
      s.look = time < T * EAT ? b : null;
      s.open = bump(time, out, out + 0.7) * 0.6;
      if (time > out && !s.eat) {
        // it is a little too large at first, and then it is right
        for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.012)); i < n; i++) {
          b.v += ((want - b.r) * 160 - b.v * 13) * (dt / n);
          b.r += b.v * (dt / n);
        }
        b.sqv += (-b.sq * 170 - b.sqv * 9) * Math.min(dt, 0.03);
        b.sq = clamp(b.sq + b.sqv * Math.min(dt, 0.03), -0.4, 0.4);
      }
      b.spin += dt * b.turn * (V.calm ? 0.5 : 1);
      b.turn += ((s.mod === 'frost' ? 0.9 : 1.9) - b.turn) * towards(1.5, dt);
      s.sway = s.end ? s.sway * (1 - towards(4, dt)) : ramp(time, out, out + 0.9) * (s.down ? Math.max(0, 1 - (time - s.down) * 3) : 1);
      if (!s.eat && !s.end && time > out) gather(s, dt);
      lean(s, dt);
      if ((s.ripple -= dt) < 0 && s.sway > 0.5) {
        s.ripple = 0.42;
        V.stir(0.35);
        if (!V.calm) TE.powers.ring({ x: b.x, y: V.waterY(0.26), from: 0.62, to: 0.07, life: 0.95, w: 0.018, a: 0.42, col: s.B.glow, in: true });
      }
      if (!s.eat && !s.end && time > T * EAT) swallow(s);
      if (s.eat && !s.down) follow(s, dt);
      if (s.down) {
        // all the way
        const t = time - s.down;
        if (q.hero) q.full = Math.max(q.full, t < 1.3 ? (t < 0.12 ? 3 : 6) : 0);
        if (!s.told && t > 0.34) tell(s, s.list.length / s.need);
      }
      if (time > T + 1.2 && !s.told) tell(s, s.list.length / s.need); // if it has got stuck somewhere
    },
    close(s) {
      s.sway *= 0.9;
    },
    gone(s) {
      everybody(q => q.pad && q.pad.tide && (q.pad = null));
    },
    // the water stands up to have a look
    water(s, c, W, H, U) {
      const k = s.sway * (s.eat ? 0.4 : 1),
        x = s.ball.x;
      if (k < 0.02) return;
      const L = V.bg.light(),
        y = V.waterY(0.34),
        w = U * 0.5,
        h = (y - V.hz * H + U * (s.mod === 'storm' ? 0.13 : 0.07)) * k * (V.calm ? 1 : 1 + 0.05 * Math.sin(V.t * 2.4)),
        lean = V.calm ? 0 : Math.sin(V.t * 1.7) * U * 0.012,
        // the outline of it, so many times as wide
        side = (d, q) => c.bezierCurveTo(x + d * w * 0.42 * q, y - h * 0.02, x + d * w * 0.16 * q + lean * 0.5, y - h * 0.42, x + d * w * 0.03 * q + lean, y - h),
        body = mix(L.water[1], '#5fb7b4', 0.4 - 0.2 * L.night),
        light = mix(body, '#e8fbf2', 0.42);
      if (!OUT.tide(c, x, y, w, h, lean, k, L)) {
        c.globalAlpha = Math.min(1, k * 1.5);
        for (const [q, col] of [[1, mix(body, L.water[2], 0.35)], [0.84, body], [0.4, light]]) {
          c.beginPath();
          c.moveTo(x - w * q, y);
          side(-1, q);
          c.lineTo(x + w * 0.03 * q + lean, y - h);
          c.bezierCurveTo(x + w * 0.16 * q + lean * 0.5, y - h * 0.42, x + w * 0.42 * q, y - h * 0.02, x + w * q, y);
          c.ellipse(x, y, w * q, w * q * 0.13, 0, 0, Math.PI);
          c.fillStyle = col;
          c.fill();
        }
        // it is on its way up: you can see it go
        c.beginPath();
        for (const q of [-0.92, -0.66, -0.2, 0.24, 0.6, 0.88]) {
          c.moveTo(x + w * q, y + w * 0.02);
          side(Math.sign(q), Math.abs(q));
        }
        c.setLineDash([U * 0.05, U * 0.035]);
        c.lineDashOffset = -V.t * U * (V.calm ? 0.04 : 0.16);
        c.lineCap = 'round';
        c.lineWidth = Math.max(1.2, U * 0.0042);
        c.strokeStyle = 'rgba(236,255,250,.6)';
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
      }
      if ((s.drip = (s.drip || 0) - (s.eat || s.end ? 0 : 1)) < 0) {
        // and whatever has let go of the rest of it
        s.drip = V.calm ? 14 : 4;
        const far = rnd(-0.14, 0.14) * U;
        toss('drop', 'frost', 0, x + far, y - h * rnd(0.4, 1), { vx: -far / U * 0.4, vy: -rnd(0.16, 0.3), g: -0.28, z: rnd(0.012, 0.024), life: rnd(0.6, 1), vr: 0, turn: 0 });
      }
    },
    flies(s, c, W, H, U) {
      if (s.grand) OUT.snow(s.k);
      drawBall(s, c, U);
    },
    pose(s, q, p) {
      const b = s.ball;
      if (!s.eat && s.time > s.out && !s.end) {
        q.aimAt = { x: b.x, y: b.y, t: V.t + 0.2 };
        p.awake = true; // it does not happen every day
      }
      if (s.grand && !q.hero && s.time > s.out + 0.5 && !s.eat) p.puff = Math.max(p.puff || 0, 0.5 + 0.5 * Math.sin(V.t * 3.4 + q.x * 0.03)); // they sing to it
      if (!q.hero) return;
      if (!s.eat && s.time > s.T * PULL) {
        p.awake = true;
        p.open = Math.max(p.open || 0, 0.35 * ramp(s.time, s.T * PULL, s.T * EAT)); // his mouth is watering
      }
      if (s.eat && !s.down) p.open = 1;
      const t = s.time - s.down;
      if (s.down && t < 0.3) p.cheeks = 1;
      else if (s.down && t < 0.9) p.puff = Math.max(p.puff || 0, bump(t, 0.22, 0.75));
    }
  };
  // Each of them holds out for as long as it can.
  function gather(s, dt) {
    const b = s.ball,
      U = V.U,
      late = ramp(s.time, s.T * 0.42, s.T * PULL);
    for (const f of V.flies) {
      if (!V.plain(f) || (f.grow < 0.5 && late < 1) || since(s, f.x, f.y) < 0) continue;
      const dx = b.x - f.x,
        dy = b.y - f.y,
        d = Math.hypot(dx, dy) || 1;
      f.fall = (f.fall || 0) + dt;
      const k = ramp(f.fall, 0, 0.9 + (f.seed % 1) * 0.7),
        v = U * (0.05 + 0.55 * k * k + 0.9 * late) * (1 + 0.6 * U / (d + U * 0.4)),
        side = 0.85 * (1 - 0.7 * late);
      f.still = false;
      f.perch = null;
      f.wait = 0.2;
      f.vx = f.vy = 0;
      f.x += ((dx / d) * v - (dy / d) * v * side) * dt;
      f.y += ((dy / d) * v + (dx / d) * v * side) * dt;
      f.rot = clamp(dx / U, -0.5, 0.5);
      if (d > b.r * 0.95 + U * 0.012 || s.list.length >= 44) continue;
      f.dead = true;
      s.list.push({ id: f.look || f.type, seed: f.seed, t: 0, z: f.size });
      b.v += U * 0.16;
      b.sqv += rnd(-2, 2);
      b.turn += 0.25;
      sfx('d.join', { n: s.list.length, pan: panOf(f.x) });
      sparks(f.x, f.y, 3, SPARK[s.mod], 0.12, { g: 0 });
    }
  }
  // Everything there is in the pond would like to be a little nearer.
  function lean(s, dt) {
    const b = s.ball,
      k = s.sway * (V.calm ? 0.35 : 1);
    for (const q of V.stems) {
      if (q.held || q.is === 'wheel' || q.is === 'rose' || q.is === 'stones') continue;
      q.v += clamp((b.x - q.x) / V.U, -1, 1) * q.h * 27 * k * dt * (q.turn > 3 ? -1 : 1);
    }
    everybody(q => {
      if (!here(q)) return;
      const to = clamp((b.x - q.x) / V.U, -0.6, 0.6);
      if (!q.hero && !q.blown) q.lean += (to * 0.4 * k - q.lean) * towards(5, dt);
      if ((V.NO_PAD[q.id] && !q.hero) || (q.pad && !q.pad.tide)) return; // it has got a pad of its own, and that is busy (arrivals.js)
      if (k <= 0.02) return void (q.pad = null);
      if (!q.pad) q.pad = { tide: true, y: 0, vy: 0, a: 0, va: 0, k: 1, grow: 0, t: 0 };
      q.pad.a = to * 0.17 * k;
    });
  }
  // Your tongue goes up and round it, and brings it home. If your tongue is busy, it comes by itself.
  function swallow(s) {
    const b = s.ball,
      q = V.hero;
    s.eat = s.time;
    s.b0 = { x: b.x, y: b.y, r: b.r };
    if (!s.list.length) return void (s.down = s.time);
    if (here(q) && !V.whip && !V.tied && !V.lent && TE.game.canLick()) {
      s.g = V.shoot(q, { x: b.x, y: b.y + b.r * 0.5, dead: true }, { w: 2.5, hold: 0.24, onHit: () => (s.stuck = s.time) });
      s.g.back = 0.42;
      s.g.bend *= 0.4;
    }
    sfx('d.reach');
  }
  function follow(s, dt) {
    const b = s.ball,
      g = s.g,
      m = V.mouthOf(V.hero),
      t = s.time - s.eat;
    let k;
    if (g && !g.over && !g.hit) return;
    if (s.stuck && s.time - s.stuck < 0.03) {
      sfx('slap');
      b.sqv = 7;
      if (!V.calm && !s.small) V.stop = 0.06;
    }
    if (g && !g.over) k = 1 - g.k;
    else k = g ? 1 : clamp(t / 0.7, 0, 1);
    b.sqv += (-b.sq * 170 - b.sqv * 9) * Math.min(dt, 0.03);
    b.sq = clamp(b.sq + b.sqv * Math.min(dt, 0.03), -0.4, 0.4);
    b.x = lerp(s.b0.x, m.x, k);
    b.y = lerp(s.b0.y, m.y, k) + (g ? 0 : -Math.sin(k * Math.PI) * V.U * 0.05);
    b.r = s.b0.r * (1 - 0.66 * Math.pow(k, 1.6));
    V.hero.busy = Math.max(V.hero.busy, 0.08);
    if (k < 1) return;
    // in
    s.down = s.time;
    Object.assign(V.hero, { gulp: 1, side: -1, gulps: [1, 0], busy: 0 });
    V.hero.sqv = V.calm ? 0 : 20;
    sfx('gulp');
    TE.game.emit('swallow');
    if (!V.calm && !s.small) V.shake = 0.6;
    V.splash(V.hero.x, V.hero.y + V.hero.size * 0.12, V.hero.size * 0.9);
    sparks(m.x, m.y, 16, SPARK[s.mod], 0.34);
    for (const q of V.toads) V.after(rnd(0.1, 0.4), () => (V.calm ? 0 : V.hop(q, 0.35)));
  }
  // You can see where it has got to.
  V.join('worn', (c, q) => {
    if (!q.hero) return;
    for (const s of shows) {
      if (s.verb !== 'moon' || !s.down) continue;
      const u = (s.time - s.down - 0.12) / 0.75;
      if (u < 0 || u > 1.5) continue;
      const p = V.where(q),
        k = Math.min(1, u),
        z = q.size * lerp(0.2, 0.42, k);
      c.globalCompositeOperation = 'lighter';
      shine(c, s.B.glow, p.x + q.dx, p.y + q.dip - q.size * lerp(0.46, 0.2, soft(k)), z, z * 0.8, 0.85 * Math.min(1, (1.5 - u) * 2));
      c.globalCompositeOperation = 'source-over';
    }
  });
  function drawBall(s, c, U) {
    const b = s.ball,
      m = s.mod;
    if (b.r < 2 || s.down) return;
    const r = b.r,
      R = V.calm ? 0 : b.sq,
      N = Math.max(16, s.list.length),
      ring = back => {
        // what goes round it: half of it is behind
        if (m !== 'frost' && m !== 'storm' && m !== 'gold') return;
        for (const o of s.orbit) {
          const a = o.a + b.spin * 0.8 * o.v,
            d = r * o.r,
            x = Math.cos(a) * d,
            y = Math.sin(a) * d * 0.24;
          if (Math.sin(a) < 0 !== back) continue;
          const tx = b.x + x * 0.96 + y * 0.28,
            ty = b.y + y * 0.96 - x * 0.28,
            z = U * o.z * (1 + 0.3 * Math.sin(a)) * Math.min(1, r / (b.most * 0.6));
          if (m === 'frost') stamp(c, pic('shard', 'frost', o.i), tx, ty, z * 1.35, a + o.i);
          else if (m === 'gold') stamp(c, pic('coin', 'gold'), tx, ty, z * 1.3, 0, Math.cos(a * 3 + o.i), 1);
          else {
            c.globalAlpha = 0.85;
            stamp(c, pic('cloud', 'storm', o.i), tx, ty, z * 1.7, 0, 1, 0.8);
            c.globalAlpha = 1;
          }
        }
        if (m === 'frost' && !OUT.hoop(c, b, r, back)) {
          c.beginPath();
          c.ellipse(b.x, b.y, r * 1.64, r * 0.4, -0.28, back ? Math.PI : 0, back ? TAU : Math.PI);
          for (const [w, col] of [[0.24, 'rgba(210,242,255,.34)'], [0.06, 'rgba(255,255,255,.7)']]) {
            c.lineWidth = r * w;
            c.strokeStyle = col;
            c.stroke();
          }
        }
      };
    // the light round it
    c.globalCompositeOperation = 'lighter';
    const beat = V.calm ? 1 : 0.92 + 0.08 * Math.sin(V.t * 4);
    const far = r * (2.2 + 0.4 * s.hot);
    shine(c, s.B.glow, b.x, b.y, far, far, (0.46 + 0.1 * s.bright + 0.2 * s.hot) * beat);
    if (s.grand && !OUT.rays(c, b, r)) {
      // rays, as in the pictures
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + b.spin * 0.12,
          l = r * lerp(i & 1 ? 1.75 : 2.15, 1.2, ramp(Math.sin(a), 0.1, 0.8)); // none of them in your face
        c.moveTo(b.x + Math.cos(a - 0.07) * r * 1.2, b.y + Math.sin(a - 0.07) * r * 1.2);
        c.lineTo(b.x + Math.cos(a) * l, b.y + Math.sin(a) * l);
        c.lineTo(b.x + Math.cos(a + 0.07) * r * 1.2, b.y + Math.sin(a + 0.07) * r * 1.2);
      }
      c.fillStyle = `rgba(236,232,255,${0.34 * beat})`;
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    ring(true);
    c.save();
    c.translate(b.x, b.y);
    c.scale(1 + R * 0.5, 1 - R * 0.5);
    stamp(c, pic('core', m), 0, 0, r * 2, m === 'moss' || m === 'moon' ? Math.sin(b.spin * 0.5) * 0.12 : b.spin * 0.25);
    // and all the flies, each in its own place, going round
    const on = m === 'moss' ? 0.8 : 1.02;
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < s.list.length; i++) {
        // like seeds in a sunflower, only that nobody has told them how
        const f = s.list[i],
          y = clamp(1 - (2 * (i + 0.5)) / N + Math.sin(f.seed * 5) * 0.12, -0.96, 0.96),
          w = Math.sqrt(1 - y * y),
          a = i * 2.39996 + Math.sin(f.seed * 9) * 0.4 + b.spin * (m === 'moss' ? 0.5 : 1),
          z = Math.cos(a) * w;
        if (pass ? z < 0.35 : z < -0.12 || z >= 0.35) continue;
        const size = U * 0.058 * (0.7 + 0.34 * z) * Math.min(1, r / (b.most * 0.5)) * (m === 'moss' ? 0.78 : 1);
        drawFly(c, f.id, Math.sin(a) * w * r * on, y * r * on, size, V.t + f.seed, Math.sin(a) * w * 0.9, V.calm ? 0.4 : undefined);
      }
    if (m === 'moon') c.globalAlpha = 0.45;
    stamp(c, pic('dusk'), 0, 0, r * 1.98);
    c.globalAlpha = 1;
    c.restore();
    if (m === 'moss')
      // there is something growing on it, and somebody has moved in already
      for (const [a, id, i, z] of [[-1.15, 'bloom', 0, 0.9], [-1.9, 'green', 1, 0.95], [-0.45, 'green', 2, 0.8], [-2.5, 'shroom', 0, 0.75], [0.1, 'bloom', 2, 0.7]]) {
        const w = Math.sin(V.t * 1.4 + i) * (V.calm ? 0 : 0.05);
        stamp(c, pic(id, 'moss', i), b.x + Math.cos(a) * r * 0.95, b.y + Math.sin(a) * r * 0.95, r * 0.72 * z, a + Math.PI / 2 + w);
      }
    ring(false);
    if (m === 'ember') for (let i = 0; i < 2; i++) if (Math.random() < 0.3 + 0.5 * s.hot) sparks(b.x + rnd(-1, 1) * r * 0.8, b.y - r * 0.6, 1, [1, 2, 8], 0.16, { up: 0.7, g: -0.15, r: 1.4 });
  }

  /* ---------- pictures: for the gold ---------- */
  PIC.leaf = {
    box: [-54, -62, 108, 124],
    at: 0.05,
    n: 2,
    plain: 1,
    fn(c, B, i) {
      const [col, dim] = i ? ['#ffb93a', '#d9861c'] : ['#f2d24a', '#c79a1e'];
      blob(c, [[0, -56], [26, -24], [30, 8], [14, 34], [0, 40], [-14, 34], [-30, 8], [-26, -24]]);
      fill(c, col, '#6b430a', 7);
      c.beginPath();
      c.moveTo(0, 58);
      c.lineTo(0, -34);
      for (const y of [-12, 8]) {
        c.moveTo(0, y + 10);
        c.lineTo(-17, y - 6);
        c.moveTo(0, y + 10);
        c.lineTo(17, y - 6);
      }
      c.lineWidth = 6;
      c.strokeStyle = dim;
      c.stroke();
    }
  };
  // For whoever is on nights. Neither of these is for sale.
  TE.toads.HATS.miner = c => {
    if (OUT.hat(c, 'miner')) return;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 3;
    c.strokeStyle = '#3a2a10';
    c.beginPath();
    c.moveTo(-30, 2);
    c.bezierCurveTo(-31, -30, 31, -30, 30, 2);
    c.closePath();
    c.fillStyle = '#f2b632';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-9, -24);
    c.quadraticCurveTo(-12, -10, -11, 1);
    c.moveTo(-23, -10);
    c.quadraticCurveTo(-20, -18, -14, -21);
    c.strokeStyle = 'rgba(255,250,214,.8)';
    c.stroke();
    c.strokeStyle = '#3a2a10';
    c.beginPath();
    c.roundRect(-35, -2, 70, 7, 3.5);
    c.fillStyle = '#d9981e';
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(2, -10, 9, 0, TAU);
    c.fillStyle = '#fffbe0';
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(2, -10, 4.4, 0, TAU);
    c.fillStyle = '#ffffff';
    c.fill();
    c.restore();
  };
  TE.toads.HAT_TALL.miner = 28;
  TE.toads.HATS.mortar = c => {
    if (OUT.hat(c, 'mortar')) return;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 3;
    c.strokeStyle = '#0d1430';
    c.beginPath();
    c.moveTo(-20, 3);
    c.lineTo(-19, -14);
    c.lineTo(19, -14);
    c.lineTo(20, 3);
    c.quadraticCurveTo(0, 9, -20, 3);
    c.closePath();
    c.fillStyle = '#2b3566';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-40, -16);
    c.lineTo(0, -28);
    c.lineTo(40, -16);
    c.lineTo(0, -4);
    c.closePath();
    c.fillStyle = '#3d4a86';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(0, -16);
    c.quadraticCurveTo(20, -14, 29, -11);
    c.lineTo(30, 5);
    c.lineWidth = 3.4;
    c.strokeStyle = '#ffd35a';
    c.stroke();
    c.beginPath();
    c.roundRect(26.4, 3, 7.4, 11, 2);
    c.fillStyle = '#ffd35a';
    c.fill();
    c.restore();
  };
  TE.toads.HAT_TALL.mortar = 28;
  const MORTAR = ['mortar'],
    MINER = ['miner'];
  // Everybody puts one on as it gets to them, and takes it off again in the same order. Whoever has a hat already keeps that.
  const dressed = (s, q, hat, p) => {
    if (p.hats && p.hats.length) return;
    const t = since(s, q.x, q.y);
    if (t < 0.05 || (s.end && s.time - s.end > 0.25 + (q.x / V.W) * 0.4)) return;
    p.hats = hat;
    p.lift = V.calm ? 0 : 26 * (1 - eOut(clamp((t - 0.05) / 0.22, 0, 1))); // it drops on to their head
  };

  /* ---------- gold ---------- */
  // Late sun, at whatever time it is. In that light everything is worth twice as much, and knows it.
  const PILES = [[-0.98, 0.09], [-0.66, 0.24], [0.72, 0.2], [1.02, 0.05]]; // on your own lily pad, where you can keep an eye on it
  VERB.gold = {
    start(s) {
      Object.assign(s, { speed: 1.5, trails: [], n: 0, mine: 0, need: clamp(Math.round(s.T * 1.5), 10, 30), rang: 0, coins: s.mod === 'storm' ? 'gold' : s.mod, piles: PILES.map(([x, y]) => ({ x: V.hero.x + x * V.hero.size, y: V.hero.y + y * V.hero.size, n: 0, hit: -9 })), next: 0, blow: 0 });
      if (s.mod !== 'moon' && !s.small) s.light.hour = 0.46;
      for (const g of V.tongues) g.gilt = g.hit;
      sfx('d.dawn');
    },
    step(s, dt) {
      const U = V.U;
      s.open = bump(s.time, s.out, s.out + 0.6) * 0.5;
      s.look = s.time < s.out + 0.8 ? { x: V.W * 0.1, y: V.hz * V.H * 0.8 } : null;
      if (!s.end && s.time > s.out) {
        for (const g of V.tongues) {
          if (!g.hit || g.gilt) continue;
          g.gilt = true;
          s.trails.push({ m: { x: g.m.x, y: g.m.y }, x: g.x, y: g.y, bend: g.bend, w: g.w, t: 0, hero: g.q.hero });
          for (let i = 0; i < Math.min(2, g.load.length); i++) drop(g.load[i], g.q.hero);
          if (g.q.hero) s.mine += Math.max(0, g.load.length - 2);
        }
        const w = V.whip;
        if (w) {
          for (let i = w.gilt || 0; i < w.on.length; i++) drop(w.on[i], true);
          w.gilt = w.on.length;
          if ((s.next -= dt) < 0) {
            s.next = 0.05;
            s.trails.push({ m: { x: w.m.x, y: w.m.y }, x: w.x, y: w.y, cx: w.cx, cy: w.cy, w: U * 0.012, t: 0, hero: true, faint: true });
          }
        }
        if (s.mod === 'storm' && Math.random() < dt * (V.calm ? 3 : 11)) toss('leaf', 'gold', pick([0, 1]), V.W * 1.04, V.H * rnd(0.06, 0.62), { vx: -rnd(0.45, 0.85), vy: rnd(-0.1, 0.12), g: 0.12, z: rnd(0.028, 0.044), life: 2.4, vr: rnd(-6, 6), layer: 1 });
        if (s.mod === 'gold' && Math.random() < dt * 5) sparks(rnd(0, 1) * V.W, V.H * rnd(0.1, 0.9), 1, [5, 0], 0.03, { g: 0.05, life: 1.6, r: 1.2 });
      }
      function drop(f, mine) {
        s.n++;
        if (mine) s.mine++;
        if (V.t - s.rang > 0.05) {
          s.rang = V.t;
          sfx('d.ring', { n: s.n, mine, m: s.mod, pan: panOf(f.x) });
        }
        if (loose.length > 70) return;
        const o = { vx: rnd(-0.08, 0.08) - (s.mod === 'storm' ? 0.42 : 0), vy: -rnd(0.12, 0.24), z: (mine ? 0.06 : 0.046) * (s.grand ? 1.15 : 1) };
        if (s.mod === 'frost') {
          // it is put aside
          const p = s.piles[s.n % s.piles.length];
          Object.assign(o, { low: p.y - Math.min(9, p.n) * U * 0.0085, vx: (p.x - f.x) / U / 0.9, vy: -0.3, z: 0.05, pile: p });
        }
        const c = coin(f.x, f.y, s.coins, o);
        if (!c) return;
        if (o.pile)
          c.on = c => {
            o.pile.n = Math.min(10, o.pile.n + 1);
            o.pile.hit = V.t;
            sfx('d.coin', { m: 'frost', pan: panOf(c.x) });
            sparks(c.x, c.y, 3, [4, 0], 0.12);
          };
        // it works for you, while you sleep
        if (s.mod === 'moss' && s.n % 2)
          c.landed = c => {
            const r = rest('rare', 'gold', 0, c.x, c.y, 0.085, 3.2);
            r.due = 1;
          };
      }
      for (const p of s.trails) p.t += dt;
      while (s.trails.length && (s.trails[0].t > 0.7 || s.trails.length > 46)) s.trails.shift();
      if (s.mod === 'moss')
        for (const r of rests)
          if (r.due && r.t > 1.2) {
            r.due = 0;
            for (const d of [-1, 1]) coin(r.x + d * U * 0.02, r.y - U * 0.08, 'gold', { vx: d * rnd(0.08, 0.2), vy: -0.32, z: 0.034 });
          }
      if (s.time >= s.T && !s.told) tell(s, 0.45 + 0.55 * Math.min(1, s.mine / s.need));
    },
    close() {
      sfx('d.dim');
    },
    sky(s, c, W, H, U) {
      if (s.mod !== 'moon') OUT.sun(c, H, U, s.mod === 'ember', s.k);
    },
    // the Sun is low, and comes in from the side
    middle(s, c, W, H) {
      if (s.mod === 'moon' || OUT.evening(c, W, H, V.U, s.mod === 'ember', s.k)) return;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = s.k * (V.calm ? 0.9 : 0.86 + 0.14 * Math.sin(V.t * 0.8)) * (s.grand ? 1.1 : 1);
      c.drawImage(evening(s.mod === 'ember'), 0, 0, W, H);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    },
    flies(s, c, W, H, U) {
      if (s.mod === 'frost') for (const p of s.piles) drawPile(c, p, U, s.k);
      if (!s.trails.length) return;
      const pale = s.mod === 'moon';
      c.lineCap = 'round';
      for (const p of s.trails) {
        const k = 1 - p.t / 0.7,
          dx = p.x - p.m.x,
          dy = p.y - p.m.y,
          cx = p.cx === undefined ? (p.m.x + p.x) / 2 - dy * p.bend * 0.6 : p.cx,
          cy = p.cy === undefined ? (p.m.y + p.y) / 2 + dx * p.bend * 0.6 : p.cy;
        c.beginPath();
        c.moveTo(p.m.x, p.m.y);
        c.quadraticCurveTo(cx, cy, p.x, p.y);
        if (!OUT.gilt(c, p, cx, cy, k, U, pale)) for (const [w, col] of [[2.6, pale ? 'rgba(204,198,255,.38)' : 'rgba(255,190,50,.42)'], [1.1, pale ? 'rgba(246,243,255,.85)' : 'rgba(255,238,150,.9)']]) {
          c.lineWidth = Math.max(1, p.w * w * k * (p.faint ? 0.8 : 1));
          c.strokeStyle = col;
          c.globalAlpha = k * (p.faint ? 0.35 : 1);
          c.stroke();
        }
        if (p.faint) continue;
        c.globalAlpha = k;
        for (let i = 1; i < 4; i++) {
          const u = lerp(p.off || 0, 1, i / 4),
            x = (1 - u) * (1 - u) * p.m.x + 2 * u * (1 - u) * cx + u * u * p.x,
            y = (1 - u) * (1 - u) * p.m.y + 2 * u * (1 - u) * cy + u * u * p.y;
          glint(c, x + Math.sin(i * 7 + p.x) * U * 0.012, y + p.t * U * 0.03, U * 0.012 * k * (1 + (i & 1)), '#fffce4');
        }
      }
      c.globalAlpha = 1;
    },
    front(s, c, W, H, U) {
      if (s.grand) {
        // all of it, down to the reeds
        c.globalCompositeOperation = 'color';
        c.fillStyle = `rgba(255,190,40,${0.64 * s.k})`;
        c.fillRect(-10, -10, W + 20, H + 20);
        c.globalCompositeOperation = 'source-over';
      }
      if (s.mod === 'moon') {
        c.globalCompositeOperation = 'lighter';
        twinkle(c, W, H, U, s.k * 0.8, '#efeaff', 10);
        c.globalCompositeOperation = 'source-over';
      }
      // the light arrives as a line that goes over everything once
      const t = ramp(s.time, s.out, s.out + 0.8);
      if (t > 0 && t < 1 && !V.calm) {
        const x = lerp(-0.4, 1.3, t) * W;
        c.globalCompositeOperation = 'lighter';
        c.save();
        c.transform(1, 0, -0.45, 1, 0, 0);
        if (!OUT.sweep(c, x, U, H, s.B.glow)) {
          const g = c.createLinearGradient(x, 0, x + U * 0.42, 0);
          g.addColorStop(0, `rgba(${s.B.glow},0)`);
          g.addColorStop(0.7, `rgba(${s.B.glow},.26)`);
          g.addColorStop(1, `rgba(${s.B.glow},0)`);
          c.fillStyle = g;
          c.fillRect(x, -10, U * 0.42, H + 20);
        }
        c.restore();
        c.globalCompositeOperation = 'source-over';
      }
    },
    pose(s, q, p) {
      if (s.mod === 'moon') return dressed(s, q, MINER, p);
      // it is warm on their faces
      if (q.hero || q === s.q || q.busy > 0 || since(s, q.x, q.y) < 0.2) return;
      p.blink = Math.max(p.blink || 0, (0.55 + 0.15 * Math.sin((q.seed || 0) * 7)) * s.k);
    }
  };
  // Low sun: a glow behind the trees on the left, five long rays, and what is left of it on the water. Half as sharp as the rest will do.
  const evening = red =>
    sheet(
      'evening' + red,
      (c, W, H, U) => {
        const rgb = red ? '255,120,40' : '255,196,84',
          y0 = V.hz * H;
        c.globalCompositeOperation = 'lighter';
        shine(c, rgb, W * 0.01, y0 - U * 0.06, U * 0.7, U * 0.42, 0.42);
        shine(c, rgb, W * 0.3, V.waterY(0.35), U * 0.75, U * 0.16, 0.38);
        for (let i = 0; i < 5; i++) {
          const wide = U * (0.07 + (i % 2) * 0.06),
            g = c.createLinearGradient(0, 0, 0, W * 1.25);
          c.save();
          c.translate(-U * 0.05, y0 - U * 0.1);
          c.rotate(0.02 + i * 0.13 - Math.PI / 2);
          g.addColorStop(0, `rgba(${rgb},.055)`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          c.fillStyle = g;
          for (const k of [1, 0.72, 0.46]) c.fillRect((-wide * k) / 2, 0, wide * k, W * 1.25);
          c.restore();
        }
      },
      0.5
    );
  // Some of it is put by. There is ice on it, so that nobody spends it.
  function drawPile(c, p, U, k) {
    if (!p.n || k <= 0) return;
    const z = U * 0.05,
      jump = V.calm ? 0 : Math.max(0, 1 - (V.t - p.hit) / 0.16);
    if (OUT.pile(c, p, U, k, jump)) return;
    c.globalAlpha = Math.min(1, k * 1.5);
    oval(c, p.x, p.y + z * 0.1, z * 0.75, z * 0.26);
    c.fillStyle = 'rgba(8,40,52,.35)';
    c.fill();
    for (let i = 0; i < p.n; i++) {
      const y = p.y - i * U * 0.0088 - (i === p.n - 1 ? jump * U * 0.008 : 0),
        x = p.x + Math.sin(i * 2.7) * U * 0.0022;
      oval(c, x, y + U * 0.005, z * 0.52, z * 0.2);
      fill(c, '#cfae52', '#6b5a26', Math.max(1.2, U * 0.0034));
      oval(c, x, y, z * 0.52, z * 0.2);
      fill(c, i & 1 ? '#f6e49a' : '#fff4c0', '#6b5a26', Math.max(1, U * 0.0026));
    }
    const y = p.y - (p.n - 1) * U * 0.0088;
    glint(c, p.x - z * 0.2, y, U * 0.016 * (0.6 + 0.4 * Math.sin(V.t * 3 + p.x)), '#ffffff');
    c.globalAlpha = 1;
  }

  /* ---------- pictures: for the moss ---------- */
  // A piece of the bank, once it has let itself go.
  PIC.turf = {
    box: [-60, -44, 120, 60],
    at: 0.2,
    n: 3,
    fn(c, B, i, m) {
      const G = GREEN[m],
        r = seeded(9 + i * 11),
        bump = (dy, k) => {
          c.beginPath();
          c.moveTo(-60, 14);
          for (let j = 0; j <= 6; j++) {
            const x = -60 + j * 20;
            c.quadraticCurveTo(x - 10, dy - (10 + r() * 12) * k, x, dy + r() * 3);
          }
          c.lineTo(60, 14);
          c.closePath();
        };
      bump(-6, 1);
      fill(c, G.dim);
      for (let j = 0; j < 15; j++) {
        const x = -56 + j * 8 + r() * 5;
        blade(c, x, 4, x + (r() - 0.5) * 15, -16 - r() * 24, 3.6, r() > 0.45 ? G.leaf : G.dim, r() > 0.6 ? G.ink : '');
      }
      bump(2, 0.7);
      fill(c, G.leaf);
      for (let j = 0; j < 7; j++) {
        oval(c, -50 + j * 16 + r() * 8, 2 + r() * 6, 3 + r() * 2.4, 2.4 + r() * 1.6);
        fill(c, j % 3 ? mix(G.leaf, '#ffffff', 0.32) : G.petal[j % 2]);
      }
    }
  };
  // It does grow on trees after all.
  PIC.tree = {
    box: [-96, -196, 192, 206],
    at: 0.36,
    plain: 1,
    fn(c) {
      const ink = '#4a2f10';
      c.beginPath();
      c.moveTo(-22, 6);
      c.quadraticCurveTo(-9, -20, -11, -62);
      c.quadraticCurveTo(-26, -78, -40, -92);
      c.lineTo(-31, -99);
      c.quadraticCurveTo(-14, -84, -3, -80);
      c.quadraticCurveTo(12, -90, 32, -112);
      c.lineTo(41, -104);
      c.quadraticCurveTo(20, -80, 12, -62);
      c.quadraticCurveTo(10, -18, 25, 6);
      c.quadraticCurveTo(0, -5, -22, 6);
      c.closePath();
      fill(c, '#a8703a', ink, 6);
      c.beginPath();
      c.moveTo(5, -8);
      c.quadraticCurveTo(0, -34, 2, -58);
      c.lineWidth = 5;
      c.strokeStyle = '#7c4e24';
      c.stroke();
      const crown = (dx, dy, k) => {
        c.beginPath();
        for (const [x, y, z] of [[-52, -104, 34], [50, -108, 35], [-28, -144, 37], [30, -148, 36], [0, -112, 40], [2, -168, 25]]) {
          c.moveTo(x + dx + z * k, y + dy);
          c.arc(x + dx, y + dy, z * k, 0, TAU);
        }
      };
      crown(0, 0, 1);
      c.lineWidth = 12;
      c.strokeStyle = '#2c4a14';
      c.stroke();
      c.fillStyle = '#6f9a2c';
      c.fill();
      c.save();
      c.clip();
      crown(-7, -11, 0.82);
      c.fillStyle = '#9cc23e';
      c.fill();
      c.restore();
      for (const [x, y, k] of [[-58, -96, 0.27], [-34, -124, 0.25], [-62, -122, 0.2], [-10, -98, 0.26], [-24, -156, 0.25], [2, -132, 0.29], [22, -168, 0.24], [30, -110, 0.27], [58, -122, 0.25], [48, -92, 0.22], [44, -148, 0.24], [0, -180, 0.21]]) {
        c.save();
        c.translate(x, y);
        c.scale(k, k);
        PIC.coin.fn(c, BLOOD.gold, 0, 'gold');
        c.restore();
      }
    }
  };

  /* ---------- moss ---------- */
  // Wherever it puts its hands down, something comes up. It goes on from there by itself, along the bank and from pad to pad.
  VERB.moss = {
    start(s) {
      Object.assign(s, { speed: s.mod === 'frost' ? 1 : 1.45, bank: [], pads: 0, ran: false, eggs: S().eggs.map(e => ({ e, t: -1 })), x: s.from.x / V.W, glass: 0 });
      const n = s.grand ? 26 : 18,
        kinds = s.mod === 'gold' ? ['bloom', 'rare', 'green', 'bloom', 'green'] : ['green', 'bloom', 'shroom', 'rare', 'bloom', 'green'];
      for (let i = 0; i < n; i++) {
        const id = kinds[(i * 5 + 2) % kinds.length];
        s.bank.push({ x: ((i + 0.5 + rnd(-0.3, 0.3)) / n), id, i: Math.floor(rnd(0, PIC[id].n || 1)), z: rnd(0.8, 1.3) * (s.grand ? 1.35 : s.mod === 'storm' ? 1.2 : 1), seed: rnd(0, 9), dy: rnd(0, 0.012) });
      }
      if (s.mod === 'gold') s.tree = { x: V.W * (V.hero.x > V.W * 0.4 ? 0.17 : 0.8), y: V.hz * V.H - V.U * 0.18, foot: V.hz * V.H + V.U * 0.02 };
      everybody(q => (q.grown = null));
      sfx('d.dig');
    },
    step(s, dt) {
      const { time, out, q } = s,
        U = V.U;
      s.open = 0;
      s.look = time < out + 0.5 ? { x: q.guest ? V.W * 0.3 : q.x, y: V.H } : null;
      // two pats with both hands
      if (time > out + 0.16 && time - dt <= out + 0.16) {
        q.sqv = V.calm ? 0 : 12;
        sfx('d.pat', { k: 1 });
      }
      s.jerk = s.mod === 'storm' && !V.calm ? Math.floor(time * 3.4) / 3.4 : time; // it grows in fits and starts
      const go = dt * (s.end ? 1 : s.mod === 'storm' && Math.sin(time * 21) < -0.2 ? 0.2 : 1);
      everybody(o => {
        if (!s.end && o.grown !== s && !o.away && !o.up && since(s, o.x, o.y) >= 0) {
          o.grown = s;
          grow(s, o);
        }
        stepSown(o, go);
      });
      // eggs: they are older than they were
      for (const g of s.eggs) {
        if (g.t >= 0) {
          g.t += dt;
          continue;
        }
        const p = nestOf(g.e);
        if (!p || since(s, p.x, p.y) < 0) continue;
        g.t = 0;
        g.p = p;
        sfx('d.tock', { pan: panOf(p.x) });
        V.after(0.35, () => shut() || V.pop(p.x, p.y - p.z * 1.15, older(s), { size: clamp(U * 0.036, 14, 26), col: '#d6f7c0', life: 1.7, rise: 0.04, weight: 700 }));
      }
      if (!s.ran && time > out + 0.42) {
        s.ran = true;
        recruits(s, s.t.recruits || 0, i => {
          const on = V.toads.filter(o => o.sown && o.sown.length && here(o));
          if (i % 2 && on.length) {
            const o = pick(on);
            return { x: o.x + rnd(-0.5, 0.5) * o.size, y: o.y + o.size * 0.04 };
          }
          return i % 4 ? puddle() : { x: rnd(0.06, 0.92) * V.W, y: V.hz * V.H + U * 0.012 };
        });
      }
      if (s.mod === 'ember' && !s.end && Math.random() < dt * 7 && V.puffs.length < 40) V.puffs.push({ x: rnd(0.05, 0.95) * V.W, y: V.waterY(rnd(0.1, 0.8)), vx: rnd(-0.01, 0.02) * U, vy: -U * rnd(0.05, 0.09), r: U * rnd(0.014, 0.026), t: 0, life: 1.4, col: '255,244,226' });
      if (s.mod === 'moon' && !s.end && Math.random() < dt * 12 && dots.length < 150) dots.push({ x: rnd(0, 1) * V.W, y: V.H * rnd(0.3, 0.95), vx: rnd(-0.06, 0.06), vy: rnd(-0.07, 0.03), g: -0.02, r: 0.0048, t: 0, life: rnd(0.9, 1.7), c: pick([6, 5]) });
      if (time > s.T * 0.92 && !s.told) tell(s, 0.5 + 0.5 * Math.min(1, s.pads / 18)); // the more there was to grow on, the better it went
    },
    close(s) {
      everybody(o => {
        for (const p of o.sown || NOBODY) p.life = Math.min(p.life, Math.max(0, p.t) + rnd(0.5, 0.9));
      });
    },
    // the bank first: a green edge that runs both ways from where it was touched
    water(s, c, W, H, U) {
      const y = V.hz * H + U * 0.006,
        n = Math.ceil(W / (U * 0.19)) + 1,
        gone_ = s.end ? ramp(s.time, s.end + 0.2, s.end + 0.9) : 0;
      if (s.time < s.out) return;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.35) * U * 0.19,
          k = grownBy(s, x, y) * (1 - gone_),
          p = pic('turf', s.mod, i % 3);
        if (k > 0.01) stamp(c, p, x, y + U * 0.012, U * 0.2 * 1.05, 0, 1, k * (s.grand ? 1.5 : 1.1), lit(p, 0.5));
      }
      if (s.tree) {
        const k = grownBy(s, s.tree.x, y, 0.5) * (1 - gone_),
          p = pic('tree');
        if (k > 0.01) stamp(c, p, s.tree.x, s.tree.foot, U * 0.2, V.calm ? 0 : Math.sin(V.t * 1.2) * 0.015, 1.06 - 0.06 * k, k, lit(p, 0.6));
      }
      for (const b of s.bank) {
        const x = b.x * W,
          k = grownBy(s, x, y, 0.36, 0.1 + (b.seed % 1) * 0.25) * (1 - gone_),
          p = pic(b.id, s.mod, b.i);
        if (k > 0.01) stamp(c, p, x, y + b.dy * U + U * 0.01, U * 0.105 * b.z, V.calm ? 0 : Math.sin(V.t * 1.6 + b.seed) * 0.05, k, k, lit(p, 0.5));
      }
    },
    middle(s, c, W, H, U) {
      if (s.mod === 'ember') glasshouse(s, c, W, H, U);
      // round each egg the time goes by, quickly
      for (const g of s.eggs) {
        if (g.t < 0 || g.t > 1.5) continue;
        const k = Math.min(1, g.t / 0.2) * (1 - ramp(g.t, 1.1, 1.5)),
          { x, y, z } = g.p,
          r = z * 0.78,
          a = -Math.PI / 2 + eOut(Math.min(1, g.t / 1.1)) * TAU * (V.calm ? 1 : 2);
        if (OUT.clock(c, x, y - z * 0.5, r, a, k)) continue;
        c.globalCompositeOperation = 'lighter';
        shine(c, BLOOD.moss.glow, x, y - z * 0.5, z, z, 0.55 * k);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = k;
        c.lineCap = 'round';
        for (const [w, col] of [[0.1, '#1f4220'], [0.05, '#e6ffc8']]) {
          c.lineWidth = Math.max(1.5, z * w);
          c.strokeStyle = col;
          c.beginPath();
          c.arc(x, y - z * 0.5, r, -Math.PI / 2, a > Math.PI * 1.5 ? Math.PI * 1.5 : a);
          c.moveTo(x + Math.cos(a) * r * 0.86, y - z * 0.5 + Math.sin(a) * r * 0.86);
          c.lineTo(x + Math.cos(a) * r * 1.16, y - z * 0.5 + Math.sin(a) * r * 1.16);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
    },
    front(s, c, W, H) {
      if (!s.grand) return;
      c.globalCompositeOperation = 'lighter';
      rim(c, '110,190,60', s.k * 0.3, W, H);
      c.globalCompositeOperation = 'source-over';
    },
    pose(s, q, p) {
      if (s.mod === 'moon') dressed(s, q, MORTAR, p);
      // whoever has something growing next to them has a look at it
      const t = since(s, q.x, q.y);
      if (t > 0 && t < 0.7 && !V.calm) p.look = { x: Math.sin((q.seed || 0) * 9) > 0 ? 0.8 : -0.8, y: 0.7 };
    }
  };
  const older = s => {
    const n = Math.round((X.VERBS.moss.older * s.t.power) / 60 * 2) / 2;
    return n >= 1.5 ? `${n % 1 ? Math.floor(n) + '½' : n} minutes older` : 'a minute older';
  };
  // Where an egg lies: the nest says so (nest.js), whichever way it likes to be asked.
  function nestOf(e) {
    const N = TE.nest,
      i = S().eggs.indexOf(e);
    if (!N || !N.spot || i < 0) return null;
    const p = N.spot(i);
    return p ? { x: p.x, y: p.y, z: p.z } : null;
  }
  // How far something has come up, there: 0 is not at all.
  const grownBy = (s, x, y, up = 0.3, wait = 0) => {
    const t = since(s, x, y) - wait + (s.jerk - s.time);
    return t <= 0 ? 0 : V.calm ? Math.min(1, t / up) : Math.max(0, past(Math.min(1, t / up)));
  };
  function grow(s, q) {
    const n = many(q.hero ? 7 : s.grand ? 5 : 3),
      first = Math.random() * TAU;
    s.pads++;
    if (!V.calm) q.sqv += 5;
    for (let i = 0; i < n; i++) {
      const k = (i * 7 + Math.floor(q.seed * 3)) % 6,
        id = ['bloom', 'green', 'shroom', 'bloom', 'green', i || q.hero ? 'rare' : 'bloom'][k];
      sow(q, id, s.mod, Math.floor(rnd(0, PIC[id].n || 1)), { a: first + (i / n) * TAU + rnd(-0.25, 0.25), z: rnd(0.8, 1.15) * (s.grand ? 1.25 : 1) * (q.hero ? 1.1 : 1), wait: i * 0.07 + rnd(0, 0.1), life: 9 });
    }
    if (s.pads % 2) sfx('d.sprout', { n: s.pads, m: s.mod, pan: panOf(q.x) });
  }
  function stepSown(q, dt) {
    const list = q.sown;
    if (!list) return;
    for (let i = list.length; i--; ) if ((list[i].t += dt) > list[i].life) list.splice(i, 1);
    if (!list.length) q.sown = null;
  }
  // Whoever has flowers on their pad because of somebody's storm, or who still has some when it is all over.
  V.join('step', dt => {
    if (!shows.some(s => s.verb === 'moss')) everybody(q => stepSown(q, dt));
  });
  // It has been put under glass. You can see the ribs of it, and where somebody has not wiped it properly.
  function glasshouse(s, c, W, H, U) {
    const k = s.end ? s.k : soft(ramp(s.time, s.out, s.out + 0.8));
    if (k <= 0.01) return;
    const y0 = V.waterY(0.5),
      top = H * 0.02,
      ribs = 7;
    if (OUT.glass(c, W, H, U, k, y0)) return;
    c.save();
    c.globalAlpha = 0.85 * k;
    c.beginPath();
    c.moveTo(-W * 0.02, y0);
    c.bezierCurveTo(-W * 0.02, H * 0.12, W * 0.2, top, W * 0.5, top);
    c.bezierCurveTo(W * 0.8, top, W * 1.02, H * 0.12, W * 1.02, y0);
    c.closePath();
    c.fillStyle = 'rgba(255,236,190,.13)';
    c.fill();
    for (const [w, col] of [[0.0125, 'rgba(28,66,58,.75)'], [0.0065, '#f4f2dc']]) {
      c.lineWidth = Math.max(1.4, U * w);
      c.strokeStyle = col;
      c.beginPath();
      for (let i = 0; i <= ribs; i++) {
        const u = i / ribs,
          x = lerp(-0.02, 1.02, u) * W,
          bend = (u - 0.5) * 2;
        c.moveTo(x, y0);
        c.bezierCurveTo(x, y0 - (y0 - top) * 0.72 * k, W * 0.5 + bend * W * 0.3, top + (1 - k) * (y0 - top) * 0.4, W * 0.5 + bend * W * 0.04, top + (1 - k) * (y0 - top) * 0.4);
      }
      for (const v of [0.36, 0.68]) {
        const y = lerp(y0, top, v * k),
          wide = 0.52 * Math.cos(Math.pow(v, 2.2) * 1.32);
        c.moveTo(W * (0.5 - wide), y);
        c.quadraticCurveTo(W * 0.5, y - U * 0.03, W * (0.5 + wide), y);
      }
      c.stroke();
    }
    // the light on the glass
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,200,.14)';
    for (const [x, w] of [[0.16, 0.05], [0.24, 0.02], [0.7, 0.07]]) {
      c.beginPath();
      c.moveTo(W * x, y0);
      c.lineTo(W * (x + w), y0);
      c.lineTo(W * (x + w + 0.13), H * 0.12);
      c.lineTo(W * (x + 0.13), H * 0.12);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  /* ---------- for the buttons ---------- */
  // In a circle of radius r around (0, 0): what happens, in the colours of how it happens, and how it happens once more, small, at the shoulder.
  // who: whoever's button it is, or only what is asked for: a line of g.rares.abilities(), an ability that is going on, a rare, or 'gold'.
  const modOf = who => (!who ? '' : typeof who === 'string' ? who : who.mod || (who.e && who.e[1]) || (who.rare && who.rare.e[1]) || '');
  const place = (c, id, m, i, x, y, z, turn = 0) => {
    c.save();
    c.translate(x, y);
    if (turn) c.rotate(turn);
    c.scale(z / 100, z / 100);
    c.lineJoin = c.lineCap = 'round';
    PIC[id].fn(c, BLOOD[m], i, m);
    c.restore();
  };
  const spark = (c, x, y, z, B) => {
    poly(c, [[8, -50], [-24, 6], [-3, 6], [-14, 52], [26, -12], [4, -12], [20, -50]].map(([a, b]) => [x + (a * z) / 100, y + (b * z) / 100]));
    fill(c, B.lit, B.ink, z * 0.12);
  };
  const crescent = (c, x, y, z, B) => {
    c.beginPath();
    c.arc(x, y, z * 0.44, 0.9, 5.2);
    c.quadraticCurveTo(x - z * 0.2, y, x + Math.cos(0.9) * z * 0.44, y + Math.sin(0.9) * z * 0.44);
    c.closePath();
    fill(c, B.lit, B.ink, z * 0.1);
  };
  const SIGN = {
    storm(c, r, m) {
      place(c, 'cloud', m, 0, 0, -r * 0.22, r * 0.86);
      spark(c, r * 0.02, r * 0.42, r * 1.02, m === 'storm' ? BLOOD.gold : BLOOD[m]);
    },
    frost: (c, r, m) => place(c, 'crystal', m, 0, 0, 0, r * (m === 'frost' || m === 'moss' ? 1.16 : 1.28), 0.12),
    ember: (c, r, m) => place(c, 'flame', m, 0, 0, r * 0.74, r * 1.32),
    moon(c, r, m) {
      place(c, 'core', m, 0, 0, 0, r * 1.36);
      for (const [x, y, a] of [[-0.3, -0.24, 0.5], [0.3, 0.02, -0.4], [-0.1, 0.36, 0.2]]) {
        c.save();
        c.translate(x * r, y * r);
        c.rotate(a);
        drawFly(c, 'fly', 0, 0, r * 0.42, 0, 0, 0.6);
        c.restore();
      }
    },
    gold(c, r, m) {
      place(c, 'coin', m, 0, -r * 0.2, r * 0.16, r * 0.98);
      place(c, 'coin', m, 0, r * 0.3, -r * 0.24, r * 0.84);
      glint(c, r * 0.02, -r * 0.62, r * 0.24, '#fffce4');
    },
    moss(c, r, m) {
      place(c, 'green', m, 0, -r * 0.2, r * 0.76, r * 0.98);
      place(c, m === 'moss' ? 'bloom' : 'rare', m, 0, r * 0.2, r * 0.8, r * (m === 'moss' ? 1.24 : 1.12));
    }
  };
  // the same thing, no larger than a freckle
  const SMALL = {
    storm: (c, z) => spark(c, 0, 0, z * 1.2, BLOOD.gold),
    frost: (c, z) => place(c, 'flake', 'frost', 0, 0, 0, z * 1.16),
    ember: (c, z) => place(c, 'flame', 'ember', 0, 0, z * 0.52, z * 0.98),
    moon: (c, z) => crescent(c, z * 0.06, 0, z * 1.3, { lit: '#fff6d6', ink: '#2d2b5c' }),
    gold: (c, z) => place(c, 'coin', 'gold', 0, 0, 0, z * 1.05),
    moss: (c, z) => place(c, 'green', 'moss', 0, 0, z * 0.46, z * 1.2)
  };
  const icon = verb => (c, r, who) => {
    const m = modOf(who);
    c.save();
    SIGN[verb](c, r, m || verb);
    if (m) {
      const z = r * 0.36,
        x = r * 0.58,
        y = r * 0.58;
      oval(c, x, y, z, z);
      fill(c, BLOOD[m].deep, '#fff6d6', Math.max(1, r * 0.07));
      c.translate(x, y);
      SMALL[m](c, z * 1.3);
    }
    c.restore();
  };

  /* ---------- sounds ---------- */
  // They all have the same first name, as the pond is full of sounds, and two of them with one name would be one of them.
  const { tone, hiss, hit, grit, rattle, hz, degree, triad } = A.kit;
  const at = d => hz(degree(d) + 24), // the d-th note, counted from the D above middle C at 5
    home = () => {
      const c = triad().map(d => d + 5);
      return [...c, c[0] + 5];
    },
    WANDER = [0, 2, 1, 3, 2, 4, 3, 5, 4, 2];
  Object.assign(A.CEILING, {
    'd.tick': [0.05, 3, 0.7],
    'd.coin': [0.05, 3, 0.8],
    'd.ring': [0.05, 3, 0.8],
    'd.freeze': [0.045, 4, 0.85],
    'd.shatter': [0.03, 4, 0.86],
    'd.catch': [0.04, 4, 0.88],
    'd.join': [0.04, 5, 0.88],
    'd.sprout': [0.07, 4, 0.8],
    'd.hop': [0.06, 4, 0.8],
    'd.pat': [0.09, 2, 0.7],
    'd.hiss': [0.12, 2, 0.7],
    'd.fry': [0.1, 2, 0.8],
    'd.toast': [0.1, 2, 0.8]
  });
  Object.assign(A.SFX, {
    // Somebody large has come in at the side, and is holding on to something.
    'd.lean'(d, t) {
      grit(d, t, { f: 320, f1: 180, q: 1.2, a: 60, d: 240, l: 0.3 });
      rattle(d, t + 0.05, 92, { dur: 0.3, rate: 24, from: 1.2, to: 0.8, level: 0.34, floor: 0.2, mouth: [[380, 3, 1], [820, 5, 0.3]] });
    },
    // Clouds, on their way to a meeting.
    'd.gather'(d, t, o) {
      const k = (o.secs || 0.9) * 1000;
      grit(d, t, { type: 'lowpass', f: 110, f1: 420, q: 0.6, a: k * 0.8, h: k * 0.3, d: 500, l: 0.62 });
      grit(d, t + 0.1, { f: 500, f1: 1100, q: 0.8, a: k * 0.7, d: 420, l: 0.1 });
      A.duck(0.4, 4);
    },
    // n: which of them. Each of the eight is one higher than the last, so it can be counted with your eyes shut.
    'd.bolt'(d, t, o) {
      const v = o.big ? 1 : 0.62,
        f = at(3 + (o.n || 0)),
        cold = o.m === 'frost' ? 1.5 : o.m === 'ember' ? 0.7 : 1;
      grit(d, t, { type: 'highpass', f: 2400 * cold, q: 0.7, a: 0.3, h: 12, d: 70, l: 0.55 * v });
      tone(d, t, 'sawtooth', [[0, 2600 * cold], [0.05, 420], [0.13, 130]], [[0.002, 0.2 * v], [0.05, 0.12 * v], [0.14, 0]], { type: 'lowpass', f: 3200, q: 0.8 });
      for (const z of [0.03, 0.055, 0.09]) grit(d, t + z + rnd(0, 0.012), { f: rnd(1800, 4200), q: 2, a: 0.3, d: 24, l: 0.24 * v });
      grit(d, t + 0.02, { type: 'lowpass', f: 620, f1: 90, q: 0.6, a: 8, d: o.big ? 900 : 380, l: 0.85 * v });
      hit(d, t + 0.02, { type: 'triangle', f, a: 3, d: 380, l: 0.13 });
      hit(d, t + 0.02, { f: f * 2.76, a: 2, d: 130, l: 0.03 });
    },
    // It is nearly done.
    'd.fry'(d, t, o) {
      hiss(d, t, 0.34, 0.13, o.m === 'frost' ? 8000 : 5600, 2800, 0.8);
      for (let i = 0; i < 4; i++) grit(d, t + rnd(0.02, 0.3), { f: rnd(2600, 5200), q: 3, a: 0.3, d: 8, l: 0.16 });
      if (o.m === 'gold') hit(d, t + 0.05, { f: at(12) * 2, a: 2, d: 420, l: 0.05 });
    },
    'd.tick'(d, t) {
      const f = rnd(1900, 3100);
      hit(d, t, { f: [[0, f], [14, f * 0.8]], a: 0.5, d: 26, l: 0.07 });
    },
    // One more, and it is money. mine: it was you.
    'd.ring'(d, t, o) {
      const f = at(10 + WANDER[(o.n || 0) % 10]) * (o.m === 'moon' ? 1 : 1),
        v = o.mine ? 1 : 0.42;
      hit(d, t, { f, a: 1.5, d: 520, l: 0.1 * v });
      hit(d, t, { f: f * 2.76, a: 1, d: 210, l: 0.035 * v });
      hit(d, t, { f: f * 5.4, a: 0.6, d: 80, l: 0.014 * v });
    },
    'd.coin'(d, t, o) {
      const f = at(12 + Math.floor(rnd(0, 5))) * (o.m === 'frost' ? 1.5 : 1);
      hit(d, t, { f, a: 1, d: 160, l: 0.075 });
      hit(d, t + 0.035, { f: f * 1.335, a: 1, d: 240, l: 0.075 });
    },
    // The rest of it, all at once.
    'd.shower'(d, t, o) {
      const n = Math.min(18, o.n || 14);
      for (let i = 0; i < n; i++) hit(d, t + 0.2 + i * 0.052 + rnd(0, 0.02), { f: at(17 - WANDER[i % 10] - Math.floor(i / 4)), a: 1, d: 240, l: 0.05 });
      home().forEach((g, i) => hit(d, t + 0.25 + n * 0.05 + i * 0.02, { type: 'triangle', f: at(g), a: 3, d: 800, l: 0.09 }));
    },
    'd.hiss'(d, t) {
      hiss(d, t, 0.28, 0.085, 6000, 2600, 0.7);
    },
    // Air, very cold, on its way out.
    'd.breath'(d, t) {
      grit(d, t, { f: 420, f1: 1100, q: 0.8, a: 300, d: 90, l: 0.16 });
      grit(d, t + 0.4, { f: 2600, f1: 5200, q: 0.6, a: 160, h: 260, d: 520, l: 0.2 });
      [14, 16, 18].forEach((g, i) => hit(d, t + 0.5 + i * 0.13, { f: at(g), a: 60, d: 700, l: 0.022 }));
      A.duck(0.45, 1.6);
    },
    // n: how many there are already.
    'd.freeze'(d, t, o) {
      const f = at(12 + WANDER[(o.n || 0) % 10]);
      hit(d, t, { f: [[0, f * 1.02], [30, f]], a: 1, d: 190, l: 0.09 });
      hit(d, t, { f: f * 3.1, a: 0.6, d: 50, l: 0.02 });
      grit(d, t, { type: 'highpass', f: 5200, q: 0.8, a: 0.4, d: 30, l: 0.07 });
    },
    // The spoon, and then the pieces.
    'd.shatter'(d, t, o) {
      const f = at(10 + Math.min(9, Math.floor((o.n || 0) / 3)) + (o.n % 3));
      grit(d, t, { type: 'highpass', f: 3400, q: 0.8, a: 0.3, d: 46, l: 0.42 });
      hit(d, t, { type: 'triangle', f, a: 0.8, d: 150, l: 0.27 });
      for (let i = 0; i < 4; i++) hit(d, t + 0.02 + i * 0.028 + rnd(0, 0.016), { f: f * rnd(2.1, 4.2), a: 0.5, d: 100, l: 0.055 });
      if (o.m === 'ember') hiss(d, t + 0.02, 0.24, 0.08, 5000, 2400, 0.8);
    },
    'd.thaw'(d, t) {
      for (let i = 0; i < 7; i++) {
        const f = at(14 - i) * rnd(0.98, 1.02);
        hit(d, t + i * 0.07 + rnd(0, 0.03), { f: [[0, f], [40, f * 1.5]], a: 2, d: 90, l: 0.055 });
      }
    },
    // Something hot has gone down the wrong way.
    'd.cough'(d, t) {
      for (const [a, v] of [[0.06, 0.6], [0.4, 1]]) {
        rattle(d, t + a, 150, { dur: 0.13, rate: 46, from: 1.5, to: 0.8, level: 0.55 * v, floor: 0.15, mouth: [[620, 3, 1], [1400, 5, 0.4]] });
        grit(d, t + a, { f: 1500, f1: 600, q: 0.8, a: 2, d: 90, l: 0.24 * v });
      }
      grit(d, t + 0.46, { f: 900, f1: 3000, q: 0.8, a: 120, d: 300, l: 0.14 });
    },
    // It has caught. n: which one in the chain.
    'd.catch'(d, t, o) {
      const f = at(4 + (o.n || 1));
      grit(d, t, { f: 1100, f1: 4200, q: 0.9, a: 22, d: 90, l: 0.34 });
      hit(d, t, { type: 'triangle', f: [[0, f * 0.92], [24, f]], a: 2, d: 210, l: 0.26 });
      if (o.m === 'frost' || o.m === 'moon') hit(d, t, { f: f * 3, a: 1, d: 120, l: 0.03 });
    },
    'd.toast'(d, t) {
      hit(d, t, { type: 'triangle', f: [[0, 900], [18, 420]], a: 0.6, d: 40, l: 0.12 });
      hit(d, t + 0.03, { f: at(14), a: 1, d: 420, l: 0.05 });
    },
    // It turns. secs: how long it goes on turning.
    'd.tide'(d, t, o) {
      const k = o.secs || 3;
      tone(d, t, 'sine', [[0, 52], [k, 78]], [[k * 0.6, 0.13], [k * 0.95, 0.11], [k + 0.4, 0]]);
      tone(d, t, 'triangle', [[0, at(0) / 2], [k, at(5) / 2]], [[k * 0.7, 0.055], [k, 0.045], [k + 0.3, 0]], { type: 'lowpass', q: 1, path: [[0, 300], [k, 1500]] });
      grit(d, t, { f: 260, f1: 900, q: 0.8, a: k * 700, h: k * 200, d: 400, l: 0.11 });
      A.duck(0.4, k);
    },
    // One more has given up. n: how many that makes.
    'd.join'(d, t, o) {
      const f = at(3 + Math.min(14, (o.n || 1) * 0.6));
      hit(d, t, { f: [[0, f * 0.7], [36, f]], a: 2, d: 130, l: 0.19 });
      grit(d, t, { f: 2600, q: 1, a: 0.4, d: 12, l: 0.08 });
    },
    'd.reach'(d, t) {
      grit(d, t, { f: 420, f1: 2300, q: 1.2, a: 110, d: 90, l: 0.42 });
    },
    // The Sun, coming in through the wrong window.
    'd.dawn'(d, t) {
      home().forEach((g, i) => {
        hit(d, t + 0.3 + i * 0.09, { type: 'triangle', f: at(g) / 2, a: 260, h: 420, d: 1500, l: 0.06 });
        hit(d, t + 0.34 + i * 0.09, { f: at(g) * 2, a: 200, h: 200, d: 900, l: 0.022 });
      });
      A.duck(0.5, 1.4);
    },
    'd.dim'(d, t) {
      home()
        .reverse()
        .forEach((g, i) => hit(d, t + i * 0.1, { type: 'triangle', f: at(g) / 2, a: 20, d: 620, l: 0.075 }));
    },
    // By night. v: how much of it there is.
    'd.silver'(d, t, o) {
      const v = 0.5 + 0.5 * (o.v || 0.5);
      [0, 2, 4, 7].forEach((g, i) => hit(d, t + 0.35 + i * 0.12, { f: at(10 + g), a: 160, h: 260, d: 1700, l: 0.034 * v }));
    },
    // It has not finished.
    'd.grumble'(d, t) {
      grit(d, t, { type: 'lowpass', f: 240, f1: 80, q: 0.6, a: 180, h: 200, d: 900, l: 1 });
      rattle(d, t + 0.1, 48, { dur: 0.7, rate: 13, from: 1, to: 0.8, level: 0.4, floor: 0.35, mouth: [[190, 2, 1], [420, 4, 0.3]] });
    },
    // Two hands, in wet earth.
    'd.dig'(d, t) {
      for (const a of [0.36, 0.58]) {
        hit(d, t + a, { f: [[0, 170], [50, 74]], a: 2, d: 130, l: 0.36 });
        grit(d, t + a, { f: 700, f1: 300, q: 0.8, a: 1, d: 90, l: 0.3 });
      }
      [3, 5, 6, 8, 10].forEach((g, i) => hit(d, t + 0.62 + i * 0.085, { type: 'triangle', f: [[0, at(g) * 0.8], [40, at(g)]], a: 4, d: 260, l: 0.08 }));
      A.duck(0.5, 1.5);
    },
    'd.pat'(d, t, o) {
      hit(d, t, { f: [[0, 210], [36, 110]], a: 1, d: 70, l: o.k ? 0.3 : 0.11 });
    },
    // Up it comes. n: how many have come up already.
    'd.sprout'(d, t, o) {
      const f = at(6 + WANDER[(o.n || 0) % 10]);
      tone(d, t, 'sine', [[0, f * 0.6], [0.07, f], [0.1, f * 1.02]], [[0.012, 0.075], [0.08, 0.06], [0.17, 0]]);
      grit(d, t, { f: 1700, f1: 3400, q: 1.6, a: 8, d: 40, l: 0.06 });
    },
    'd.hop'(d, t, o) {
      const f = at(8 + ((o.i || 0) * 2) % 7);
      tone(d, t, 'sine', [[0, f * 0.66], [0.06, f * 1.1], [0.1, f]], [[0.008, 0.075], [0.07, 0.05], [0.13, 0]]);
    },
    // A minute goes by, in no time.
    'd.tock'(d, t) {
      let gap = 0.12;
      for (let i = 0; i < 9; i++) {
        hit(d, t, { type: 'triangle', f: [[0, i & 1 ? 1250 : 1650], [14, i & 1 ? 1000 : 1320]], a: 0.5, d: 36, l: 0.13 });
        t += gap;
        gap *= 0.88;
      }
      hit(d, t + 0.02, { f: at(12), a: 2, d: 600, l: 0.07 });
    }
  });

  /* ---------- hooks ---------- */
  V.join('step', step);
  // Whoever has only got the button can press it again, and that is a lick, as long as there is anything to lick for.
  const LICKS = { frost: 1, ember: 1, gold: 1 };
  for (const id in VERB) TE.acts.add('verb.' + id, { cast: cast(id), icon: icon(id), ...(LICKS[id] ? { press: () => V.keyLick() } : {}) });
  // (what every verb and every mod is called by is in rares.js)
  TE.actsD = { shows, VERB, MOD, LOOSE, PIC, BLOOD, pic, stamp, icon, loose, dots, snacks, rests, hops, calm: () => ((left = null), shows.length && step(9)) }; // for looking at them
})(typeof window !== 'undefined' ? window : globalThis);
