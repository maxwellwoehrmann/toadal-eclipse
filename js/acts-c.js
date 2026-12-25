/* Toadal Eclipse: what the giga frogs do, and how it looks: flying frog, purple frog, goliath frog and clawed frog. See acts.js.
   The flying frog jumps off the top of the sky, and you steer. The purple frog digs up three lumps of mud, and you may have one. The goliath
   frog throws a stone, and you say when it skips. The clawed frog does whatever was done last, all over again.
   What any of it is worth is in rares.js. Everything here is one of the shows below, and any of them can be cut short. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    { LOOKS, HAT_TALL, drawToad } = TE.toads,
    { drawFly } = TE.flies,
    { oval, line, smooth, mix, alpha, seeded, hexToRgb, TAU } = TE.draw;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), // from 0 to 1 between two moments
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - (1 - t) * (1 - t) * (1 - t),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))), // up and down again between two moments
    ringing = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t)), // something that has just been hit
    towards = (rate, dt) => 1 - Math.exp(-rate * dt),
    INK = '#0d3a35',
    CREAM = '#fff6d6',
    GOLD = '#ffe27a',
    DROPS = ['#e8fbf2', '#e8fbf2', '#bfe9dc'],
    MUD = ['#4b3a2a', '#6a5340', '#34271c'];
  const G = () => TE.game,
    pan = x => clamp((x / V.W) * 1.4 - 0.7, -0.8, 0.8),
    bank = () => V.hz * V.H, // where the water starts
    // Between lives, and at the end, there is nobody to do any of this for.
    shut = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on);

  /* ---------- the shows ---------- */
  // Everything that is going on, one for each time somebody has pressed a button. A show has step(dt), told how far it is by o.t, and paints
  // itself in as many layers of the pond as it likes (sky, water, middle, flies, front, top, and among: in among the toads, see scene.js).
  const shows = [];
  let wide = 0,
    high = 0;
  function open(o) {
    if (!shows.length) [wide, high] = [V.W, V.H];
    shows.push(Object.assign(o, { t: 0, was: -1, over: false }));
    return o;
  }
  const passed = (o, at) => o.was < at && o.t >= at; // has this moment just come?
  V.join('step', dt => {
    if (!shows.length) return;
    // the pond has changed its size in the middle of it
    if (V.W !== wide || V.H !== high) {
      for (const o of shows) if (o.fit) o.fit(V.W / wide, V.H / high);
      [wide, high] = [V.W, V.H];
    }
    for (const o of shows) {
      o.was = o.t;
      o.t += dt;
      // somebody else has decided that it is over (acts.js), so it winds up by itself
      if (o.cast && o.cast.done && !o.told) {
        o.told = true;
        if (o.quit) o.quit();
        else o.over = true;
      }
      if (shut()) o.over = true;
      else o.step(dt);
      if (o.over && o.close) o.close();
    }
    for (let i = shows.length; i--; ) if (shows[i].over) shows.splice(i, 1);
  });
  for (const layer of ['sky', 'water', 'middle', 'flies', 'front', 'top'])
    V.join(layer, (c, W, H, U) => {
      for (const o of shows) if (o[layer]) o[layer](c, W, H, U);
    });
  V.join('among', () => shows.flatMap(o => (o.among ? o.among() : [])));
  V.join('pose', (q, P) => {
    for (const o of shows) if (o.pose) o.pose(q, P);
  });

  /* ---------- the giga frogs themselves ---------- */
  // Where one of them sits when it has nothing to do, and how large it is. giants.js knows, and paints it there.
  function home(id) {
    const T = TE.giants,
      q = T.of && T.of(id);
    if (q) return { x: q.x, y: q.y, z: q.size, q };
    const all = T.all(),
      p = T.seat(Math.max(0, all.indexOf(id)), Math.max(1, all.length));
    return { x: p.x, y: p.y, z: p.z / Math.sqrt(LOOKS[id].scale), q: null };
  }
  // It has got up, and we paint it for as long as it is out. A copy of it has never been there in the first place.
  const out = {};
  function leave(id) {
    out[id] = (out[id] || 0) + 1;
    TE.giants.away[id] = true;
  }
  function back(id) {
    if (!out[id] || --out[id] > 0) return;
    const T = TE.giants,
      q = T.of && T.of(id);
    delete T.away[id];
    if (q && T.thud && !shut()) T.thud(q);
  }
  // Something it does without getting up. v: how hard it is squashed, or stretched if it is less than nothing.
  const stirs = (at, v) => at.q && (at.q.sqv += v);
  const named = id => TE.variants.dress(id);
  // Somebody the clawed frog has copied: the same, but without the colours. It is a photocopy.
  const wash = v => {
    if (Array.isArray(v)) return v.map(wash);
    if (typeof v !== 'string' || v[0] !== '#') return v;
    const [r, g, b] = hexToRgb(v),
      l = 0.3 * r + 0.59 * g + 0.11 * b,
      k = 58 + l * 0.78;
    return mix(v, '#' + [k * 0.95, k, k * 0.98].map(q => Math.min(255, Math.round(q)).toString(16).padStart(2, '0')).join(''), 0.88);
  };
  function copied(name) {
    const key = 'copy.' + name,
      B = LOOKS[name];
    if (!LOOKS[key] || LOOKS[key].from !== B) {
      const L = { from: B };
      for (const k in B) L[k] = k === 'eye' ? { ...B.eye, iris: wash(B.eye.iris) } : k === 'torso' || k === 'head' ? B[k] : wash(B[k]);
      LOOKS[key] = L;
    }
    return key;
  }
  // The shape of somebody, in one colour. Painted once.
  const flats = new Map();
  function flat(name, px, col) {
    const base = TE.toads.bodySprite(name, px),
      key = name + base.width + col;
    let s = flats.get(key);
    if (s) return s;
    if (flats.size > 6) flats.clear();
    s = document.createElement('canvas');
    s.width = base.width;
    s.height = base.height;
    const k = s.getContext('2d');
    k.drawImage(base, 0, 0);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = col;
    k.fillRect(0, 0, s.width, s.height);
    flats.set(key, s);
    return s;
  }

  /* ---------- what it does to everybody else ---------- */
  const others = () => [...V.toads, V.hero];
  // Everybody looks at something that moves. what: { x, y, t: until when }, and it may go on moving.
  function watch(what, secs = 0.3) {
    what.t = V.t + secs;
    for (const q of others())
      if (q.aimAt !== what && !(q.aimAt && q.aimAt.t > V.t && q.aimAt.t < V.t + 1 && q.busy > 0)) {
        q.aimAt = what;
        q.thinkIn = Math.min(q.thinkIn || 0, Math.random() * 0.2);
      }
  }
  // A wave that starts here, and everybody it gets to goes up with it.
  function swell(x, y, k, far) {
    TE.water.wave(x, y, 1.5 * k, 0, far);
    TE.arrivals.shock({ x, y }, 0.95 * k, far, 1.9);
    V.stir(Math.min(1, k), k > 0.8 ? undefined : y);
  }

  // Eyes shut, and then a shake. It is what they do (water.js), but without a word: there is something else to read just now.
  function drench(list) {
    for (const q of list) {
      if (q.up || q.home || q.away || q.dropY || (q.id === 'wood' && !q.hero)) continue;
      q.happy = Math.max(q.happy || 0, rnd(0.5, 0.75));
      q.shiver = { t: -rnd(0.3, 0.5) };
    }
  }

  /* ---------- water that stands up ---------- */
  // What something large does to the water: a ring of it goes up, comes to points, and falls down again. What is in the middle of it has some of
  // it behind and some of it in front. On ice and on dried mud it is that instead.
  let hour = null,
    wet = {};
  function tints() {
    const L = V.bg.light();
    if (L === hour) return wet;
    hour = L;
    const deep = mix(L.water[2], '#06181c', 0.3);
    return (wet = {
      water: [mix('#d3f1e6', L.water[0], 0.16), mix('#9fd6ca', L.water[1], 0.3), alpha(deep, 0.85), '#f6fffb'],
      ice: [mix('#f4fbff', '#b4d0e8', L.night * 0.8), '#c9e4f2', alpha(mix(L.water[2], '#1d4f80', 0.4), 0.75), '#ffffff'],
      mud: [mix(mix(L.near, L.glow, 0.35), '#e8cfa8', 0.25), mix(L.near, L.glow, 0.2), alpha(mix(L.mid, L.frame, 0.6), 0.85), mix(L.glow, '#ffffff', 0.3)]
    });
  }
  const spouts = [];
  // r: how wide, h: how high, both in pixels. v: how near it is, among the toads.
  function spout(x, y, r, h, life, v, o) {
    const s = { x, y, r, h, life, v, t: 0, seed: Math.random() * 9, of: TE.water.ground(x, y) || 'water', n: Math.round(clamp(3.5 + r / (V.U * 0.026), 5, 12)), ...o };
    if (V.calm) s.h *= 0.55;
    if (spouts.length > 9) spouts.shift();
    spouts.push(s);
    return s;
  }
  function stepSpouts(dt) {
    for (const s of spouts) s.t += dt;
    for (let i = spouts.length; i--; ) if (spouts[i].t >= spouts[i].life) spouts.splice(i, 1);
  }
  function curtain(c, s, front) {
    const p = s.t / s.life,
      up = Math.sin(Math.pow(p, 0.5) * Math.PI) * s.h * (front ? 0.72 : 1),
      R = s.r * (0.8 + 0.42 * eOut(p)),
      [light, dark, edge, shine] = tints()[s.of],
      n = s.n + (front ? 1 : 0),
      thin = 1 - 0.45 * p, // it comes apart as it goes
      at = (a, k) => [s.x - Math.cos(a) * R * (1 + 0.24 * k), s.y + (front ? 1 : -1) * Math.sin(a) * R * 0.3 - up * k];
    if (up < 1) return;
    const shape = (tall, slim) => {
      const pts = [at(-0.04, 0)];
      for (let i = 0; i < n; i++) {
        const w = Math.PI / n,
          a = w * (i + 0.5 + 0.16 * Math.sin(i * 3.1 + s.seed)),
          k = tall * (0.6 + 0.4 * Math.sin(i * 2.4 + s.seed + (front ? 2 : 0))) * (0.62 + 0.38 * Math.sin(a)),
          g = w * 0.2 * slim * thin;
        pts.push(at(a - g * 1.25, k * 0.5), at(a - g, k * 0.9), at(a, k), at(a + g, k * 0.9), at(a + g * 1.25, k * 0.5));
        if (i < n - 1) pts.push(at(w * (i + 1), tall * 0.2 * (1 - p)));
      }
      pts.push(at(Math.PI + 0.04, 0));
      for (let i = 1; i < 5; i++) pts.push(at(Math.PI * (1 - i / 5), -0.05));
      c.beginPath();
      smooth(c, pts);
    };
    c.lineJoin = 'round';
    c.globalAlpha = 1 - Math.pow(p, 6);
    shape(1, 1);
    c.lineWidth = Math.max(1.6, V.U * 0.0042);
    c.strokeStyle = edge;
    c.stroke();
    c.fillStyle = front ? light : dark;
    c.fill();
    if (front) {
      shape(0.6, 0.6);
      c.fillStyle = shine;
      c.globalAlpha *= 0.7;
      c.fill();
    }
    c.globalAlpha = 1;
  }
  V.join('step', stepSpouts);
  V.join('among', () => spouts.filter(s => !s.own).map(s => ({ v: s.v, draw: c => (curtain(c, s, false), curtain(c, s, true)) })));
  // Somebody standing in it, or on their way down into it. y: where the water is. deep: how much of them is under it, as a share of their size.
  function wading(c, x, y, z, deep, draw) {
    if (deep < 1.02) {
      const w = z * lerp(0.56, 0.3, ramp(deep, 0.4, 1));
      c.save();
      c.beginPath();
      c.moveTo(x - z * 1.6, y - z * 2);
      c.lineTo(x + z * 1.6, y - z * 2);
      c.lineTo(x + z * 1.6, y);
      c.lineTo(x + w, y);
      c.quadraticCurveTo(x, y + z * 0.12, x - w, y);
      c.lineTo(x - z * 1.6, y);
      c.closePath();
      c.clip();
      draw();
      c.restore();
      c.beginPath();
      c.ellipse(x, y, w * 1.02, w * 0.15, 0, -0.2, Math.PI + 0.2);
      c.lineWidth = Math.max(1.4, z * 0.02);
      c.strokeStyle = 'rgba(236,255,240,.7)';
      c.stroke();
    }
  }
  // Drops from the edge of it, up and outwards.
  function spatter(x, y, r, n, k) {
    const U = V.U,
      of = TE.water.ground(x, y) || 'water';
    for (let i = 0; i < (V.calm ? n / 3 : n); i++) {
      const a = rnd(0, TAU),
        v = U * rnd(0.08, 0.3) * k;
      TE.water.drop(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, Math.cos(a) * v, Math.sin(a) * v * 0.3, U * rnd(0.3, 0.75) * k, U * rnd(0.0035, 0.0075) * Math.sqrt(k), { of });
    }
  }

  /* ---------- the hand ---------- */
  // Where somebody is pointing, and whether they have done so since a certain moment. Arrow keys count as well.
  const hand = { x: 0, y: 0, at: -9, touch: false, keys: {} };
  const TURN = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  // Is somebody who is typing, or reading a card, talking to us? No.
  const typing = e => e.ctrlKey || e.metaKey || e.altKey || (e.target.matches && e.target.matches('input,textarea,select')) || !!document.querySelector('dialog');
  V.join('hand', (what, x, y, e) => {
    if (what !== 'up') Object.assign(hand, { x, y, at: V.t, touch: e.pointerType !== 'mouse' });
    let mine = false;
    for (const o of shows) if (o.hand && o.hand(what, x, y)) mine = true;
    return mine;
  }, true);
  root.addEventListener(
    'keydown',
    e => {
      if (!shows.length || typing(e)) return;
      for (const o of shows)
        if (o.key && o.key(e)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
    },
    true
  );
  root.addEventListener('keyup', e => delete hand.keys[e.key], true);
  root.addEventListener('blur', () => (hand.keys = {}));
  // A tap that nobody else has a use for. A fly under the finger is always a fly.
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap') return false;
    for (const o of shows) if (o.tap && o.tap(x, y, r)) return !V.near(x, y, r).length;
    return false;
  });

  /* ---------- the flying frog: the long way down ---------- */
  // It goes up from its place on the bank and out of the picture. For a moment there is only its shadow. Then it comes down past the Moon with
  // its webs out, in slow swings, wherever you would like it to go. There is a good deal of it, so it does not turn quickly.
  const FULL = 15; // so many flies are as many as anybody could ask for
  const FLY = { crouch: 0.34, up: 0.72, enter: 1.2, flare: 5.75, land: 6.3, rise: 7.1, home: 7.8 };
  function flying(t, done) {
    const at = home('flying'),
      base = named('flying'),
      name = t.copy ? copied(base) : base,
      U = V.U,
      z = U * 0.25, // how large it is in the middle of the sky. It is smaller at the top of it, and larger at the bottom
      big = 1.2; // so much larger
    const o = {
      id: 'flying',
      cast: t,
      told: false,
      born: V.t,
      x: V.W * (at.x < V.W / 2 ? 0.7 : 0.3),
      y: -z,
      vx: 0,
      vy: 0,
      turn: 0,
      gx: V.W / 2, // where it would like to be
      gy: 0,
      plan: V.W / 2,
      think: 0,
      phase: rnd(0, TAU),
      seen: { x: 0, y: 0, wow: true },
      ate: 0,
      kick: 9,
      open: 0,
      bites: [], // flies on their way in
      wake: [], // where it has been
      gust: 0,
      air: 0,
      lane: 0.1, // how near it comes down
      down: false,
      gone: false
    };
    const grow = () => lerp(0.8, big, soft(ramp(o.t, FLY.enter, FLY.land))),
      water = () => V.waterY(o.lane),
      up = () => ramp(o.t, FLY.rise, FLY.home), // how far on its way back it is
      // how high it is by itself at this moment
      way = () => {
        const k = ramp(o.t, FLY.enter, FLY.flare);
        return lerp(-z * 0.4, bank() - z * 0.4, Math.pow(k, 0.8) * (1 - 0.12 * Math.sin(k * Math.PI)));
      };
    const finish = () => {
      if (o.told) return;
      o.told = true;
      t.at = { x: o.x, y: Math.max(o.y - z * 1.25, V.hudH + U * 0.1) };
      done(o.ate / FULL);
    };
    // Where it would like to go: where you are pointing, or else wherever there are most of them.
    function aim(dt) {
      const k = hand.keys,
        dx = (k.ArrowRight || 0) - (k.ArrowLeft || 0),
        dy = (k.ArrowDown || 0) - (k.ArrowUp || 0),
        you = hand.at > o.born && (hand.touch ? V.ptr.down || V.t - hand.at < 1.1 : V.ptr.in);
      if (dx || dy) o.typed = V.t;
      if (o.typed > V.t - 0.9) {
        o.gx = o.x + dx * U * 0.55;
        o.gy = way() + dy * U * 0.2;
      } else if (you) {
        o.gx = hand.x;
        o.gy = clamp(hand.y - (hand.touch ? U * 0.05 : 0), way() - U * 0.17, way() + U * 0.15);
      } else {
        if ((o.think -= dt) < 0) {
          o.think = 0.7;
          let best = -1;
          for (let i = 0; i < 7; i++) {
            const x = V.W * (0.14 + 0.12 * i);
            let n = Math.random() * 0.5 - Math.abs(x - o.x) / V.W;
            for (const f of V.flies) if (V.plain(f) && Math.abs(f.x - x) < U * 0.14 && f.y > o.y - U * 0.05) n++;
            if (n > best) [best, o.plan] = [n, x];
          }
        }
        o.gx = o.plan + Math.sin(o.t * 1.5 + o.phase) * U * 0.16;
        o.gy = way() + Math.sin(o.t * 2.1 + o.phase) * U * 0.03;
      }
      o.gx = clamp(o.gx, z * 0.5, V.W - z * 0.5);
    }
    function glide(dt) {
      aim(dt);
      const n = Math.max(1, Math.ceil(dt / 0.016)),
        h = dt / n,
        most = U * 2.6;
      for (let i = 0; i < n; i++) {
        o.vx += clamp((o.gx - o.x) * 9.5 - o.vx * 4.6, -most, most) * h;
        o.vy += ((o.gy - o.y) * 11 - o.vy * 5.4) * h;
        o.x += o.vx * h;
        o.y += o.vy * h;
      }
      o.turn += (clamp((o.vx / U) * 0.42, -0.5, 0.5) + (V.calm ? 0 : 0.05 * Math.sin(o.t * 1.9)) - o.turn) * towards(6, dt);
      // it takes the wind along with it
      if ((o.gust -= dt) < 0) {
        o.gust = 0.14;
        const k = clamp(o.vx / U, -1.4, 1.4);
        TE.water.gust(q => (Math.abs(q.x - o.x) < U * 0.42 && q.is !== 'wheel' ? k * 0.5 : 0));
        if (Math.random() < 0.5) V.ripple(o.x + rnd(-0.2, 0.2) * U, V.waterY(rnd(0.05, 0.5)), U * rnd(0.03, 0.06));
      }
      o.wake.push([o.x, o.y, o.turn, o.t]);
      while (o.wake.length && o.t - o.wake[0][3] > 0.42) o.wake.shift();
      if ((o.air -= dt) < 0) {
        o.air = 0.2;
        A.sfx('sail', { v: 0.4 + 0.6 * clamp(Math.hypot(o.vx, o.vy) / U, 0, 1), pan: pan(o.x) });
      }
      eat(dt);
    }
    // Whatever it touches is on its way in. The rest of them have seen it coming, and get out of the way, but not all of them in time.
    function eat(dt) {
      const quick = U * lerp(0.34, 0.5, clamp((V.flies.length - 14) / 22, 0, 1)), // where there are many of them they are more careful
        s = z * (0.5 + 0.5 * grow());
      let near = false;
      for (const f of V.flies) {
        if (!V.plain(f)) continue;
        const dx = (f.x - o.x) / (s * 0.6),
          dy = (f.y - o.y) / (s * 0.42),
          d = Math.hypot(dx, dy) || 0.01;
        if (d > 1.7) continue;
        near = near || d < 1.5;
        if (d > 1) {
          if (f.still) continue;
          const k = quick * Math.pow((1.7 - d) / 0.7, 0.7) * dt;
          f.x += ((dx * 0.6) / d) * k * 1.5;
          f.y += ((dy * 0.42) / d) * k * 1.5;
          continue;
        }
        f.dead = true;
        o.bites.push({ id: f.look || f.type, x: f.x - o.x, y: f.y - o.y, z: f.size * f.grow, t: 0, seed: f.t });
        o.ate++;
        o.kick = 0;
        o.open = 1;
        V.smack(f.x, f.y, f.size * 0.4);
        A.sfx('bead', { i: Math.min(13, o.ate - 1), pan: pan(f.x) });
      }
      if (near) o.open = Math.max(o.open, 0.55);
    }
    // And down it comes, all of it at once.
    function land() {
      const y = (o.y = water()),
        s = z * big;
      o.down = true;
      o.turn = 0;
      o.sheet = spout(o.x, y, s * 0.95, s * 0.75, 0.7, o.lane, { own: true });
      spatter(o.x, y, s * 0.7, 26, 1.15);
      V.rings.push({ x: o.x, y, t: 0, r: s * 0.9 }, { x: o.x, y, t: -0.12, r: s * 0.8 });
      for (let i = 0; i < (V.calm ? 1 : 3); i++) TE.powers.ring({ x: o.x, y, from: 0.2, to: 1.5 - i * 0.3, life: 1 + i * 0.1, w: 0.036, a: 0.55, t: -i * 0.13 });
      swell(o.x, y, 1.15, 1.5);
      A.sfx('belly', { pan: pan(o.x) });
      const near = V.toads.filter(q => Math.hypot(q.x - o.x, (q.y - y) * 1.7) < U * 0.36);
      drench(near);
      V.after(1.7, () => near.length && !shut() && TE.water.soak(pick(near))); // and one of them may have something to say about it
      if (!V.calm) {
        V.stop = 0.075;
        V.shake = 0.9;
      }
      finish();
    }
    return open(
      Object.assign(o, {
        step(dt) {
          o.kick += dt;
          o.open = Math.max(0, o.open - dt * 5);
          for (const b of o.bites) b.t += dt;
          while (o.bites.length && o.bites[0].t > 0.16) o.bites.shift();
          if (passed(o, 0)) {
            if (!t.copy) stirs(at, 9);
            A.sfx('creak', { k: 0.5, pan: pan(at.x) });
          }
          if (!o.gone && !t.copy && (!at.q || o.t >= FLY.crouch)) {
            o.gone = true;
            leave('flying');
          }
          if (passed(o, FLY.crouch)) {
            A.sfx('leap', { pan: pan(at.x) });
            V.ripple(at.x, V.waterY(0), U * 0.16);
            TE.water.gust(q => (q.x < at.x ? 0.5 : -0.5));
          }
          look();
          if (o.t >= FLY.enter && o.t < FLY.flare) glide(dt);
          else if (o.t >= FLY.flare && !o.down) {
            // it puts its feet forward, and stops being in the air
            const k = ramp(o.t, FLY.flare, FLY.land);
            if (passed(o, FLY.flare)) o.from = o.y;
            o.x = clamp(o.x + o.vx * dt * (1 - k), z * 0.75, V.W - z * 0.75);
            o.y = lerp(o.from, water() - z * 0.4, k * k) - Math.sin(k * Math.PI) * U * 0.05;
            o.turn += (0 - o.turn) * towards(7, dt);
            eat(dt);
            if (k >= 1) land();
          }
          if (o.down && passed(o, FLY.rise)) {
            A.sfx('plop', { size: 1.6, pan: pan(o.x) });
            V.splash(o.x, o.y, z * 0.5);
          }
          if (o.t >= FLY.home) {
            if (!t.copy) A.sfx('thud', { k: 1, pan: pan(at.x) });
            o.over = true;
          }
        },
        quit() {
          if (o.t < FLY.flare) o.t = o.t < FLY.up ? FLY.home : FLY.flare - 0.001;
        },
        close() {
          finish();
          if (o.gone) back('flying');
        },
        fit(kx, ky) {
          o.x *= kx;
          o.y *= ky;
          o.wake.length = 0;
        },
        hand(what) {
          // a finger that is steering is not also a tongue
          if (!hand.touch || !V.ptr.down || o.t >= FLY.land) return false;
          V.grab = { q: V.hero, x: hand.x, y: hand.y };
          return what === 'move';
        },
        tap: () => hand.touch && o.t < FLY.land,
        key(e) {
          if (!TURN[e.key] || o.t > FLY.land) return false;
          hand.keys[e.key] = 1;
          return true;
        },
        // on its way up it is still behind the cows, and at the end it is behind them again
        sky(c) {
          if (o.down) return up() >= 0.5 ? lying(c, 'far') : undefined;
          if (o.t >= FLY.up || (!t.copy && !o.gone)) return;
          const u = ramp(o.t, FLY.crouch, FLY.up),
            y = at.y - (at.y + at.z * 1.4) * Math.pow(u, 1.4),
            P = { look: { x: 0, y: -0.9 }, squash: u ? -1 : 0.9 * soft(ramp(o.t, 0, FLY.crouch)), awake: true };
          if (t.copy) c.globalAlpha = ramp(o.t, 0, 0.15);
          drawToad(c, name, at.x, y, at.z, P, V.dpr, 'far', V.sideOf({ x: at.x }));
          c.globalAlpha = 1;
        },
        middle(c) {
          const T = o.t;
          if (T < FLY.up || (o.down && T > FLY.land + 0.1)) return;
          shadow(c, T);
          if (T < FLY.enter || o.down) return;
          const flap = V.calm ? 0 : Math.sin(T * 27) * 0.012 * clamp(Math.abs(o.vx) / U + 0.4, 0, 1.4),
            k = grow(),
            P = { look: { x: clamp(o.vx / U, -0.8, 0.8), y: 0.45 }, open: Math.min(1, o.open), wide: 1, squash: -0.5 * ramp(T, FLY.flare, FLY.land), t: V.t, glide: 1 };
          streaks(c, k);
          // it is painted once, at one size, and stretched from then on
          c.save();
          c.translate(o.x, o.y);
          c.rotate(o.turn);
          c.scale(k * (1 + flap), k * (1 - flap - 0.08 * Math.abs(o.turn)));
          drawToad(c, name, 0, z * 0.44, z, P, V.dpr, 'near', V.sideOf(o));
          tally(c, 0, z * 0.33);
          c.restore();
          bites(c, k);
        },
        among: () => (o.down && up() < 0.5 ? [{ v: o.lane, draw: c => lying(c, 'near') }] : [])
      })
    );
    // Everybody follows it with their eyes, and before it is there they look at where it went.
    function look() {
      const T = o.t,
        S = o.seen;
      if (T >= FLY.rise) return;
      if (T < FLY.up) [S.x, S.y] = [at.x, lerp(at.y - at.z, -U * 0.1, ramp(T, FLY.crouch, FLY.up))];
      else if (T < FLY.enter) [S.x, S.y] = [lerp(at.x, o.x, ramp(T, FLY.up, FLY.enter)), -U * 0.1];
      else [S.x, S.y] = [o.x, o.y];
      watch(S);
    }
    // The shadow comes first.
    function shadow(c, T) {
      const k = ramp(T, FLY.up, FLY.land),
        s = (z / 100) * lerp(1.35, big, k);
      c.save();
      c.beginPath();
      c.rect(0, bank(), V.W, V.H);
      c.clip();
      c.globalAlpha = 0.34 * ramp(T, FLY.up, FLY.enter + 0.2) * lerp(0.8, 1, k);
      c.translate(o.x, lerp(V.waterY(0.5), water(), Math.pow(k, 1.6)));
      c.rotate(o.turn * 0.3);
      c.scale(s, s * 0.36);
      c.drawImage(flat(name, z * V.dpr, '#04262c'), -110, -80, 220, 170);
      c.restore();
    }
    // How many it has had is written where they are.
    function tally(c, x, y) {
      if (!o.ate) return;
      const k = V.calm ? 0 : Math.max(0, 1 - o.kick / 0.16);
      V.text(c, x, y, String(o.ate), Math.max(17, z * 0.23) * (1 + 0.3 * k), o.ate >= FULL ? GOLD : CREAM);
    }
    // The air, coming off the ends of it.
    function streaks(c, k) {
      const n = o.wake.length,
        fast = clamp(Math.hypot(o.vx, o.vy) / U - 0.35, 0, 1);
      if (V.calm || n < 4 || fast < 0.05) return;
      c.lineCap = 'round';
      for (const [dx, dy, w] of TIPS)
        for (let g = 0; g < 2; g++) {
          c.beginPath();
          for (let i = Math.floor((n * g) / 2); i < Math.min(n, Math.floor((n * (g + 1)) / 2) + 1); i++) {
            const [x, y, a] = o.wake[i],
              s = Math.sin(a) * z * k,
              q = Math.cos(a) * z * k;
            c.lineTo(x + dx * q - dy * s, y + dx * s + dy * q);
          }
          c.lineWidth = Math.max(1, U * 0.0042 * w * (0.5 + g * 0.5));
          c.strokeStyle = `rgba(246,255,250,${0.5 * fast * (g ? 1 : 0.45)})`;
          c.stroke();
        }
    }
    function bites(c, s) {
      const m = LOOKS[name].mouth,
        my = z * s * (0.44 + (m ? m.y + 6 : -40) / 100);
      for (const b of o.bites) {
        const k = soft(ramp(b.t, 0, 0.15));
        drawFly(c, b.id, o.x + lerp(b.x, -my * Math.sin(o.turn), k), o.y + lerp(b.y, my * Math.cos(o.turn), k), b.z * (1 - 0.65 * k), b.seed, b.t * 9);
      }
    }
    // Flat out on the water. It has gone very well, and it would like a moment. Then it goes home.
    function lying(c, zone) {
      const T = o.t - FLY.land,
        u = up(),
        go = soft(u),
        x = lerp(o.x, at.x, go),
        y = lerp(o.y, at.y, go) - Math.sin(u * Math.PI) * U * 0.16,
        P = {
          look: { x: 0, y: T < 0.5 ? 0.2 : -0.5 },
          blink: T < 0.34 ? 1 : bump(T, 0.44, 0.58),
          squash: u > 0 ? -0.6 * bump(u, 0, 1) : V.calm ? 0.3 : T < 0.1 ? 2.2 : 0.7 + ringing(T - 0.1, 1.1, 19, 6),
          t: V.t
        },
        there = spouts.includes(o.sheet);
      if (there) curtain(c, o.sheet, false);
      if (t.copy) c.globalAlpha = 1 - ramp(u, 0.75, 1); // it was never really here
      drawToad(c, name, x, y, lerp(z * big, at.z, go), P, V.dpr, zone, V.sideOf({ x }));
      if (!u) tally(c, x, y - z * 0.12 * big);
      c.globalAlpha = 1;
      if (there) curtain(c, o.sheet, true);
    }
  }
  const TIPS = [[-0.93, -0.3, 1], [0.93, -0.3, 1], [-0.8, 0.42, 0.7], [0.8, 0.42, 0.7]]; // of its webs: across, down, and how much air there is

  /* ---------- the goliath frog: skimming ---------- */
  // Goliath frogs move stones about, a good deal heavier than you would think, to make ponds of their own. This one has taken an interest in ours.
  // It goes to the edge of the water, comes up with a stone in its mouth, and throws it flat across the pond. The first three skips are the
  // stone's own idea. Each one after that wants a tap, just as the stone and its shadow come together, and each is lower than the last, and
  // sooner, and a note higher.
  const SKIPS = 7,
    FREE = 3,
    EARLY = 0.25, // a tap may be this much too soon,
    LATE = 0.19, // or too late: until then it ploughs along on top of the water, and could go either way
    LEGS = [0.76, 0.9, 0.8, 0.71, 0.63, 0.56, 0.5], // how long it is in the air before each of them
    SKIM = { up: 0.16, there: 0.64, dive: 0.86, find: 0.98, rise: 1.18, wind: 1.44, go: 1.56 };
  // A stone, flat enough, turning. a: how far round it is. r: half its width.
  const PEBBLE = [[-1, 0.04], [-0.9, -0.22], [-0.52, -0.42], [0.02, -0.49], [0.55, -0.4], [0.92, -0.18], [1, 0.08], [0.82, 0.3], [0.4, 0.42], [-0.1, 0.45], [-0.6, 0.38], [-0.9, 0.24]],
    // what grows on it, and what has chipped off it: [how far round, how far up, how wide, how high, what colour]
    GROWS = [[0.3, -0.2, 0.42, 0.19, 1], [1.5, 0.12, 0.16, 0.08, 0], [2.7, -0.1, 0.3, 0.15, 1], [3.8, 0.06, 0.2, 0.1, 0], [4.9, -0.22, 0.34, 0.16, 1], [5.6, 0.18, 0.13, 0.07, 0]];
  function stone(c, x, y, r, a, tip, grey, zone = 'near') {
    const L = h => TE.light.col(grey ? wash(h) : h, zone),
      wide = 1 + 0.05 * Math.sin(a * 2);
    c.save();
    c.translate(x, y);
    c.rotate(tip);
    c.scale(r * wide, r);
    const shape = () => {
      c.beginPath();
      smooth(c, PEBBLE);
    };
    c.lineJoin = 'round';
    shape();
    c.lineWidth = Math.max(0.17, 2.6 / r);
    c.strokeStyle = '#1b2624';
    c.stroke();
    c.fillStyle = L('#74827f');
    c.fill();
    c.save();
    c.clip();
    oval(c, 0.08, -0.26, 0.98, 0.42);
    c.fillStyle = L('#a3b1aa');
    c.fill();
    for (const [b, up, w, h, moss] of GROWS) {
      const front = Math.cos(a + b);
      if (front < 0.05) continue;
      oval(c, Math.sin(a + b) * 0.96, up, w * front + 0.03, h);
      c.fillStyle = L(moss ? '#86a955' : '#5d6b69');
      c.fill();
    }
    oval(c, 0.32, -0.33, 0.3, 0.06, 0.12);
    c.fillStyle = 'rgba(255,255,245,.5)';
    c.fill();
    c.restore();
    c.restore();
  }
  function skimming(t, done) {
    const at = home('goliath'),
      base = named('goliath'),
      name = t.copy ? copied(base) : base,
      { U, W } = V,
      d = at.x <= W / 2 ? 1 : -1, // it throws from the side it lives on, towards the other one
      z = clamp(at.z, U * 0.3, U * 0.38),
      r = U * 0.042, // half of the stone
      lane = 0.085, // how near it comes past
      sx = (d > 0 ? 0 : W) + d * z * 0.24,
      sv = 0.035,
      deep = 0.34, // so much of it is under water
      G0 = U * 1.55, // how quickly things come down
      m = LOOKS[name].mouth || { y: -57, dip: 7 },
      up = (-(m.y + m.dip * 0.4) * z) / 100; // how high its mouth is
    const o = {
      id: 'goliath',
      cast: t,
      told: false,
      gone: false,
      n: 0, // how often it has skipped
      a: 0, // how far round the stone is
      x: 0,
      h: 0, // and how high above the water
      tip: 0,
      tapped: -9, // when somebody last did
      seen: { x: 0, y: 0, wow: true },
      signs: [],
      lean: 0,
      sunk: 0, // when it went down, if it has
      away: 0, // when it left the pond, if it has
      leaves: 1e9, // when the frog goes home
      hush: 0
    };
    const water = () => V.waterY(lane),
      feet = () => V.waterY(sv) + z * deep, // it is standing in the water
      dip = T => 0.68 * soft(ramp(T, SKIM.there + 0.04, SKIM.dive)) * (1 - soft(ramp(T, SKIM.find, SKIM.rise))),
      lip = () => [sx + o.lean * up + d * z * 0.04, feet() + dip(o.t) * z - up];
    const X = places();
    // Where it will come down each time. Nowhere where you, or your hat, would be in front of it.
    function places() {
      const far = W - Math.max(d > 0 && V.lane ? 40 : 0, U * 0.09) - U * 0.045, // and not in among the reeds at the other end
        hero = V.hero,
        tall = hero.hats.reduce((n, h) => n + (HAT_TALL[h] || 24), 0),
        low = water(),
        head = hero.y - hero.size * 0.98 < low ? hero.size * 0.5 : tall && hero.y - hero.size * (0.9 + tall / 100) < low ? hero.size * 0.24 : 0,
        hx = d > 0 ? hero.x : W - hero.x;
      let best = null,
        bd = 1e9;
      for (let first = 0.29; first < 0.4; first += 0.01)
        for (let k = 0.78; k < 0.95; k += 0.02) {
          const list = [0];
          for (let i = 1; i < SKIPS; i++) list.push(list[i - 1] + Math.pow(k, i - 1));
          const x0 = first * Math.min(W, U * 1.2),
            xs = list.map(v => x0 + (v * (far - x0)) / list[SKIPS - 1]);
          let cost = Math.abs(k - 0.87) * 2 + Math.abs(first - 0.33);
          for (const x of xs) cost += Math.max(0, head + r * 0.8 - Math.abs(x - hx)) / r;
          if (cost < bd) [bd, best] = [cost, xs];
        }
      return best.map(x => (d > 0 ? x : W - x));
    }
    const finish = () => {
      if (o.told) return;
      o.told = true;
      t.at = { x: clamp(o.x, U * 0.2, W - U * 0.2), y: water() - U * 0.24 };
      done(o.n / SKIPS);
    };
    // From here to there: the first time out of its mouth, and after that off the top of the water.
    function fly(T) {
      const to = o.n < SKIPS ? X[o.n] : d > 0 ? W + U * 0.16 : -U * 0.16;
      Object.assign(o, { from: o.x, to, h0: o.h, T, left: o.t, hit: o.t + T, up: (G0 * T) / 2 - o.h / T, skid: 0 });
    }
    const good = () => o.t - o.tapped < EARLY && o.tapped > o.left;
    function skip() {
      const y = water(),
        n = ++o.n,
        neat = good() || !!o.skid,
        of = TE.water.ground(o.x, y);
      o.tapped = -9;
      spout(o.x, y, U * (0.036 + 0.004 * n), U * (0.07 + 0.01 * n) * (neat ? 1.3 : 0.9), 0.44, lane + 0.003);
      spatter(o.x, y, r, 5 + n, 0.62 + 0.1 * n);
      V.rings.push({ x: o.x, y, t: 0, r: U * (0.05 + 0.007 * n) }, { x: o.x, y, t: -0.12, r: U * (0.04 + 0.006 * n) });
      if (n > 2) TE.powers.ring({ x: o.x, y, from: 0.03, to: 0.24 + 0.05 * n, life: 0.7, w: 0.014 + 0.002 * n, a: 0.5 });
      TE.water.wave(o.x, y, 0.5 + 0.06 * n, d, 0.2);
      V.stir(0.3 + 0.07 * n, y);
      drench(V.toads.filter(q => Math.hypot(q.x - o.x, (q.y - y) * 1.6) < U * 0.09));
      wake(o.x, y - r, Math.min(n + (neat ? 1 : 0), 7));
      if (neat) V.smack(o.x, y - r, r * 0.9, n > 4);
      if (neat && n > 4 && !V.calm) V.stop = 0.035;
      o.signs.push({ n, x: o.x, y, t: 0, neat });
      A.sfx('skip', { n, neat, of, pan: pan(o.x) });
      o.h = 0;
      if (n < SKIPS) return fly(LEGS[n]);
      o.away = o.t;
      fly(0.95);
      o.up *= 1.25;
      finish();
    }
    // There were some asleep on the water. They are not now.
    function wake(x, y, n) {
      for (let i = 0; i < n && V.flies.length < 58 && !V.noFlies; i++) {
        const f = V.newFly('fly', { x: x + rnd(-1, 1) * r, y, grow: 0.3, look: tierFly() });
        f.vx = rnd(-0.55, 0.55) * U + d * U * 0.2;
        f.vy = -U * rnd(1.2, 2.1);
        f.wx = clamp(x + rnd(-0.2, 0.3) * U * d, U * 0.08, W - U * 0.1);
        f.wy = rnd(V.H * 0.12, bank() - U * 0.12);
        V.flies.push(f);
      }
    }
    function sink() {
      const y = water(),
        ice = TE.water.ground(o.x, y) === 'ice';
      o.sunk = o.t;
      spout(o.x, y, U * 0.04, U * 0.06, 0.5, lane + 0.003);
      V.splash(o.x, y, U * (ice ? 0.12 : 0.05)); // on ice it makes a hole for itself
      A.sfx('bloop', { pan: pan(o.x) });
      const x = o.x;
      for (let i = 0; i < 4; i++) V.after(0.35 + i * 0.16, () => !shut() && V.ripple(x + rnd(-0.3, 0.3) * r, water(), r * rnd(0.3, 0.7)));
      finish();
    }
    function press() {
      if (o.t < SKIM.go || o.away || o.sunk) return;
      o.tapped = o.t;
      if (o.skid) skip(); // only just
      else if (o.hit - o.t > EARLY) A.sfx('tick'); // much too soon
    }
    // Everybody can see what is coming, and gets their head down. How far down, 0 to 1.
    const low = q => (o.t < SKIM.go || o.sunk || q.v < lane || q.v > 0.8 ? 0 : clamp((1 - Math.abs(q.x - o.x - d * U * 0.05) / (U * 0.15)) * 1.8, 0, 1) * (q.hero ? 0.35 : 1) * (V.calm ? 0.4 : 1));
    return open(
      Object.assign(o, {
        step(dt) {
          const T = o.t;
          for (const q of o.signs) q.t += dt;
          while (o.signs.length && o.signs[0].t > 1) o.signs.shift();
          if (passed(o, 0) && !t.copy) stirs(at, 8);
          if (!o.gone && !t.copy && (!at.q || T >= SKIM.up)) {
            o.gone = true;
            leave('goliath');
          }
          if (passed(o, SKIM.up)) A.sfx('heave', { pan: pan(at.x) });
          if (passed(o, SKIM.there)) arrive();
          if (passed(o, SKIM.dive)) for (let i = 0; i < 5; i++) V.after(i * 0.05, () => V.ripple(sx + d * z * rnd(-0.1, 0.5), V.waterY(sv), z * rnd(0.05, 0.12)));
          if (passed(o, SKIM.find)) {
            A.sfx('plop', { size: 1.3, pan: pan(sx) });
            spout(sx, V.waterY(sv), z * 0.4, z * 0.26, 0.45, sv + 0.001);
            spatter(sx, V.waterY(sv), z * 0.36, 9, 0.7);
          }
          const back = soft(ramp(T, SKIM.rise - 0.05, SKIM.wind)),
            go = eOut(ramp(T, SKIM.wind, SKIM.go));
          o.lean = d * (-0.2 * back * (1 - go) + 0.36 * go * (1 - soft(ramp(T, SKIM.go + 0.12, SKIM.go + 0.75))));
          if (T < SKIM.go) {
            const [x, y] = lip();
            o.x = x;
            o.h = water() - y;
          }
          if (passed(o, SKIM.go)) {
            A.sfx('hurl', { pan: pan(sx) });
            fly(LEGS[0]);
          }
          if (T >= SKIM.go) flight(dt);
          // first everybody looks at the stone, and if that is all there was to it, at whoever threw it
          const blame = o.sunk && T > o.sunk + 0.5;
          [o.seen.x, o.seen.y] = blame ? [sx + d * z * 0.2, feet() - up] : [o.x, water() - o.h];
          if (T < o.leaves) watch(o.seen);
          if (T > o.leaves + 0.6) {
            if (!t.copy) A.sfx('thud', { k: 1, pan: pan(at.x) });
            o.over = true;
          }
        },
        quit() {
          if (o.t < SKIM.go) o.leaves = o.t;
          else if (!o.sunk && !o.away) sink();
        },
        close() {
          finish();
          if (o.gone) back('goliath');
        },
        fit(kx) {
          for (let i = 0; i < SKIPS; i++) X[i] *= kx;
          for (const k of ['x', 'from', 'to']) if (o[k]) o[k] *= kx;
        },
        hand: what => what === 'down' && (press(), false),
        tap: () => o.t > SKIM.go && !o.sunk && !o.away,
        key(e) {
          if (e.repeat || o.sunk || o.away || o.t < SKIM.go || !(e.code === 'Space' || e.key === 'Enter' || (e.key >= '1' && e.key <= '9'))) return false;
          press();
          return e.code !== 'Space' || !!(e.target.matches && e.target.matches('button')); // Space is also for flies
        },
        pose(q, P) {
          const k = low(q);
          if (k <= 0.02) return;
          P.squash = lerp(P.squash || 0, 1.9, k);
          if (k > 0.75 && !q.hero) P.blink = 1;
          if (q.hero) P.look = { x: clamp((o.x - q.x) / (U * 0.12), -0.9, 0.9), y: -0.9 };
        },
        sky(c) {
          if (air() ? air() < 0.5 : false) frog(c, 'far');
        },
        among() {
          const list = [];
          if (o.t >= SKIM.up && (!air() || air() >= 0.5)) list.push({ v: sv, draw: c => frog(c, 'mid') });
          if (o.t > SKIM.find && !(o.sunk && o.t > o.sunk + 0.55)) list.push({ v: o.t < SKIM.go ? sv + 0.0005 : lane, draw: rock });
          return list;
        },
        water(c) {
          if (o.t < SKIM.go || o.sunk || (o.away && o.t > o.away + 0.7)) return;
          // its shadow, which knows where the water is
          const k = clamp(1 - o.h / (U * 0.2), 0, 1);
          oval(c, o.x, water(), r * lerp(0.75, 1.12, k), r * 0.34 * lerp(0.75, 1.12, k));
          c.fillStyle = `rgba(3,30,34,${0.2 + 0.36 * k})`;
          c.fill();
        },
        middle: cue,
        flies: numbers
      })
    );
    // How far it is between the bank (just above 0) and the edge of the water (1). 0 if it is not on its way.
    function air() {
      const T = o.t;
      return T > o.leaves ? Math.max(0.001, 1 - ramp(T, o.leaves, o.leaves + 0.6)) : T < SKIM.there ? Math.max(0.001, ramp(T, SKIM.up, SKIM.there)) : 0;
    }
    function arrive() {
      const y = V.waterY(sv);
      A.sfx('sploosh', { k: 1.1, pan: pan(sx) });
      A.sfx('thud', { k: 1.4, pan: pan(sx) });
      o.sheet = spout(sx, y, z * 0.62, z * 0.4, 0.55, sv, { own: true });
      spatter(sx, y, z * 0.5, 14, 0.95);
      V.rings.push({ x: sx, y, t: 0, r: z * 0.7 }, { x: sx, y, t: -0.12, r: z * 0.6 });
      if (!V.calm) V.shake = Math.max(V.shake, 0.4);
      swell(sx, y, 0.55, 0.6);
    }
    function flight(dt) {
      const T = o.t;
      if (o.sunk) {
        const k = ramp(T, o.sunk, o.sunk + 0.55);
        o.h = -k * r * 2.2;
        o.tip = d * 0.9 * k;
        o.x += d * U * 0.06 * dt * (1 - k);
        if (passed(o, o.sunk + 1.1)) A.sfx('ribbit', { id: 'goliath', pan: pan(sx) });
        if (T > o.sunk + 1.5) o.leaves = Math.min(o.leaves, T);
        return;
      }
      o.a += dt * (17 - 6 * ramp(o.n, 0, SKIPS));
      if (o.skid) {
        // on top of the water, and not for long
        o.x += (d * U * 0.17 * dt) / (1 + (T - o.skid) * 6);
        o.h = -r * 0.25 * ramp(T, o.skid, o.skid + LATE);
        o.tip = -d * 0.12;
        if (Math.random() < dt * 60) TE.water.drop(o.x + d * r, water(), d * U * rnd(0.1, 0.3), 0, U * rnd(0.15, 0.35), U * rnd(0.003, 0.005));
        if (T > o.skid + LATE) sink();
        return;
      }
      const s = (o.away ? T : Math.min(T, o.hit)) - o.left;
      o.x = lerp(o.from, o.to, s / o.T);
      o.h = o.h0 + o.up * s - (G0 * s * s) / 2;
      if (!o.away) o.h = Math.max(0, o.h);
      o.tip = -d * clamp((o.up - G0 * s) / (U * 2.2), -0.35, 0.35);
      if (o.away) {
        if (passed(o, o.away + 1.45)) {
          // it has come down somewhere. There was a cow there
          A.sfx('plop', { size: 0.9, pan: d * 0.8 });
          V.after(0.45, () => A.sfx('low', { v: 0.45, n: 2, pan: d * 0.8 }));
          o.leaves = T + 0.2;
        }
        return;
      }
      if (T < o.hit) return;
      if (o.n < FREE || good()) return skip();
      o.skid = o.hit;
      A.sfx('swash', { v: 0.8, pan: pan(o.x) });
    }
    function rock(c) {
      const T = o.t;
      if (T < SKIM.go) {
        // on its way up, in its mouth. The water is still running off it
        if (dip(T) > 0.42) return;
        const [x, y] = lip();
        return stone(c, x, y, r, 0.4, o.lean * 0.6, t.copy, 'near');
      }
      const y = water() - o.h;
      if (o.h < 0) {
        c.save();
        c.beginPath();
        c.rect(o.x - r * 3, water() - r * 6, r * 6, r * 6 + r * 0.2);
        c.clip();
      }
      stone(c, o.x, y - r * 0.36, r, o.a, o.tip, t.copy, 'near');
      if (o.h < 0) c.restore();
    }
    // The ring that closes in on the place where it is going to land. When it has shut, that is the moment.
    function cue(c) {
      if (o.t < SKIM.go || o.sunk || o.away || o.skid) return;
      const y = water(),
        left = o.hit - o.t,
        lead = Math.min(0.62, o.T * 0.86);
      if (left > lead) return;
      const k = 1 - left / lead,
        now = left < EARLY * 0.8,
        R = lerp(U * 0.19, r * 1.25, soft(k)),
        a = ramp(k, 0, 0.25),
        w = Math.max(1.8, U * 0.0052) * (now ? 1.5 : 1);
      for (const [more, col] of [
        [w * 1.6, `rgba(13,58,53,${0.55 * a})`],
        [0, now ? `rgba(255,226,122,${a})` : `rgba(255,246,214,${0.85 * a})`]
      ]) {
        c.beginPath();
        c.ellipse(X[o.n], y, R, R * 0.34, 0, 0, TAU);
        c.lineWidth = w + more;
        c.strokeStyle = col;
        c.stroke();
      }
    }
    // One, two, three.
    function numbers(c) {
      for (const q of o.signs) {
        const big = q.n / SKIPS,
          size = U * (0.05 + 0.05 * big) * (V.calm ? 1 : 1 + 0.5 * Math.max(0, 1 - q.t / 0.12)),
          y = q.y - U * (0.1 + 0.03 * big) - U * 0.05 * eOut(Math.min(1, q.t));
        c.globalAlpha = Math.min(1, q.t / 0.04) * (1 - (q.n < SKIPS ? ramp(q.t, 0.42, 0.62) : ramp(q.t, 0.8, 1)));
        V.text(c, q.x, y, String(q.n), size, q.n === SKIPS || (q.neat && q.n > FREE) ? GOLD : CREAM);
      }
      c.globalAlpha = 1;
    }
    function frog(c, zone) {
      const T = o.t,
        u = air() || 1,
        flying = !!air(),
        out = T > o.leaves,
        k = soft(u),
        under = dip(T),
        sorry = o.sunk && T > o.sunk + 0.5 && !out,
        x = lerp(at.x, sx, k),
        y = lerp(at.y, feet(), u) - (flying ? Math.sin(u * Math.PI) * U * 0.17 : 0),
        held = T > SKIM.find && T < SKIM.go,
        P = {
          look: sorry ? { x: 0, y: 0.1 } : T < SKIM.find ? { x: d * 0.3, y: 0.8 } : { x: clamp((o.x - x) / (U * 0.2), -0.9, 0.9), y: 0.1 },
          lean: flying ? 0 : o.lean,
          open: held ? 0.6 : T >= SKIM.go ? 1 - ramp(T, SKIM.go, SKIM.go + 0.24) : 0,
          squash: flying ? -0.5 * bump(u, 0, 1) : V.calm ? 0 : ringing(T - SKIM.there, 0.9, 20, 9) - 0.35 * bump(T, SKIM.rise, SKIM.go),
          blink: sorry ? 0.85 : under > 0.2 ? 1 : 0,
          awake: held,
          t: V.t
        };
      if (t.copy) c.globalAlpha = out ? ramp(u, 0, 0.4) : ramp(T, SKIM.up, SKIM.up + 0.15);
      if (flying) drawToad(c, name, x, y, lerp(at.z, z, k), P, V.dpr, zone, V.sideOf({ x }));
      else {
        const there = spouts.includes(o.sheet);
        if (there) curtain(c, o.sheet, false);
        wading(c, x, V.waterY(sv), z, deep + under, () => drawToad(c, name, x, V.waterY(sv) + (deep + under) * z, z, P, V.dpr, zone, V.sideOf({ x })));
        if (there) curtain(c, o.sheet, true);
      }
      c.globalAlpha = 1;
    }
  }
  // What an ordinary fly looks like at the moment (scene.js).
  function tierFly() {
    const n = G().derived.flyTier;
    return n && Math.random() < 0.85 ? 'fly' + n : '';
  }

  /* ---------- here they are ---------- */
  TE.acts.add('giga.flying', { cast: flying });
  TE.acts.add('giga.goliath', { cast: skimming });
  TE.acts.c = { shows }; // what is going on, for the test bench

  /* ---------- what it sounds like ---------- */
  const { tone, hiss, hit, grit, rattle, hz, degree, out: panned, VOICES } = A.kit,
    deg = d => degree(d, A.state.night > 0.5);
  Object.assign(A.SFX, {
    // Up, and gone.
    leap(d, t) {
      hiss(d, t, 0.4, 0.5, 300, 2600, 0.8);
      tone(d, t, 'sine', [[0, 120], [0.3, 460]], [[0.02, 0.2], [0.34, 0]]);
    },
    // Wind, in something the size of a tablecloth. They overlap, so it is one long sound.
    sail(d, t, o) {
      const v = o.v || 0.5;
      hiss(d, t, 0.42, 0.16 * v, 260 + 240 * v, 420 + 420 * v, 0.7);
    },
    // A stone, off the top of the water. n: which time that was, 1 to 7, and each is a note higher. neat: somebody meant it.
    skip(d, t, o) {
      const n = o.n || 1,
        f = hz(deg(4 + n) + 24),
        v = o.neat ? 1 : 0.72;
      if (o.of === 'ice') tone(d, t, 'sine', [[0, 2600 + n * 200], [0.03, 900 + n * 60], [0.2, 240]], [[0.002, 0.3 * v], [0.24, 0]]); // which is what a lake says when you do this to it
      else hiss(d, t, 0.05 + 0.02 * n, 0.5 * v, 2600, 900, 0.7);
      hit(d, t, { type: 'triangle', f: [[0, f * 1.6], [9, f]], a: 1, d: 300 + n * 40, l: 0.3 * v });
      hit(d, t, { f: f * 2.01, a: 1, d: 220 + n * 30, l: 0.12 * v });
      if (o.neat) hit(d, t + 0.012, { f: hz(deg(8 + n) + 24), a: 2, d: 380, l: 0.13 });
      hiss(d, t + 0.05, 0.2, 0.12 * v, 1500, 500, 0.8);
    },
    // And that was the last of it.
    bloop(d, t) {
      tone(d, t, 'sine', [[0, 330], [0.09, 120], [0.2, 260]], [[0.006, 0.42], [0.1, 0.3], [0.24, 0]]);
      hiss(d, t, 0.12, 0.3, 900, 300, 0.7);
      for (let i = 0; i < 4; i++) tone(d, t + 0.34 + i * 0.13, 'sine', [[0, 300 + i * 70], [0.05, 620 + i * 90]], [[0.008, 0.09 - i * 0.015], [0.07, 0]]);
    },
    // Somebody very heavy, getting up.
    heave(d, t) {
      rattle(d, t, hz(4), { dur: 0.34, rate: 38, from: 0.8, to: 1.15, level: 0.7, floor: 0.3, mouth: [[240, 2, 1], [620, 4, 0.35]] });
    },
    hurl(d, t) {
      hiss(d, t, 0.3, 0.6, 500, 2200, 0.8);
      rattle(d, t, hz(7), { dur: 0.16, rate: 50, from: 1.2, to: 0.8, level: 0.8, floor: 0.3, mouth: [[300, 2, 1], [800, 4, 0.4]] });
    },
    // All of it, flat on the water.
    belly(d, t) {
      hiss(d, t, 0.05, 1, 3200, 900, 0.6);
      hiss(d, t + 0.012, 0.55, 0.55, 1300, 260, 0.6);
      hiss(d, t + 0.1, 0.9, 0.16, 3000, 800, 0.8);
      tone(d, t, 'sine', [[0, 150], [0.05, 74], [0.3, 40]], [[0.004, 0.8], [0.12, 0.4], [0.4, 0]]);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
