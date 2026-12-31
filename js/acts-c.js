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
    SHADE = '#04262c',
    MUD = ['#4b3a2a', '#6a5340', '#34271c'];
  const OUT = TE.paperActs2, // the same things out of paper: as soon as there is any, that is what is painted
    G = () => TE.game,
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }),
    pan = x => clamp((x / V.W) * 1.4 - 0.7, -0.8, 0.8),
    bank = () => V.hz * V.H, // where the water starts
    clear = x => clamp(x, V.U * 0.24, V.W - V.U * 0.24 - (V.lane ? 34 : 0)), // of both edges, for something wide
    // Between lives, and at the end, there is nobody to do any of this for.
    shut = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on);

  /* ---------- the shows ---------- */
  // Everything that is going on, one for each time somebody has pressed a button. A show has step(dt), told how far it is by o.t, and paints
  // itself in as many layers of the pond as it likes (sky, water, middle, flies, front, top, and among: in among the toads, see scene.js).
  const shows = [];
  let wide = 0,
    high = 0;
  // A copy of somebody (t.copy) is not there until the light has been over the original: see again(). Until then nobody asks it anything.
  function open(o) {
    if (!shows.length) [wide, high] = [V.W, V.H];
    shows.push(Object.assign(o, { t: 0, was: -1, over: false, hold: o.cast && o.cast.copy && o.at ? lightAt(o.at.x) : 0 }));
    return o;
  }
  const passed = (o, at) => o.was < at && o.t >= at; // has this moment just come?
  V.join('step', dt => {
    if (!shows.length) return;
    // the pond has changed its size in the middle of it
    if (V.W !== wide || V.H !== high) {
      for (const o of shows) {
        if (o.fit) o.fit(V.W / wide, V.H / high);
        if (o.at) Object.assign(o.at, home(o.id)); // and so have their places on the bank
      }
      [wide, high] = [V.W, V.H];
    }
    for (const o of shows) {
      const early = o.hold > 0;
      if (o.ready && o.ready.length) o.ready.shift()(); // large pictures, one of them a frame, while nobody is moving yet
      if (early) o.hold -= dt;
      else {
        o.was = o.t;
        o.t += dt;
      }
      // somebody else has decided that it is over (acts.js), so it winds up by itself
      if (o.cast && o.cast.done && !o.told) {
        o.told = true;
        if (o.quit && !early) o.quit();
        else o.over = true;
      }
      if (shut()) o.over = true;
      else if (!early) o.step(dt);
      if (o.over && o.close) o.close();
    }
    for (let i = shows.length; i--; ) if (shows[i].over) shows.splice(i, 1);
  });
  for (const layer of ['water', 'middle', 'flies', 'front', 'top'])
    V.join(layer, (c, W, H, U) => {
      for (const o of shows) if (o[layer] && !(o.hold > 0)) o[layer](c, W, H, U);
    });
  // Whoever is on the other side of the bank ends where the bank begins, or the hill they were sitting behind.
  V.join('sky', (c, W, H, U) => {
    for (const o of shows) {
      if (!o.sky || o.hold > 0) continue;
      c.save();
      c.beginPath();
      c.rect(0, 0, W, o.at.base);
      c.clip();
      o.sky(c, W, H, U);
      c.restore();
    }
  });
  V.join('among', () => shows.flatMap(o => (o.among && !(o.hold > 0) ? o.among() : [])));
  V.join('pose', (q, P) => {
    for (const o of shows) if (o.pose && !(o.hold > 0)) o.pose(q, P);
  });

  /* ---------- the giga frogs themselves ---------- */
  // Where one of them sits when it has nothing to do, how large it is, and what is in front of it. giants.js knows, and paints it there.
  function home(id) {
    const T = TE.giants,
      q = T.of && T.of(id);
    if (q) return { x: q.x, y: q.y, z: q.size, base: Math.min(q.base, bank()) + 1, q };
    const all = T.all(),
      p = T.seat(Math.max(0, all.indexOf(id)), Math.max(1, all.length));
    return { x: p.x, y: p.y, z: p.z / Math.sqrt(LOOKS[id].scale), base: bank() + 2, q: null };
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
  const grey = h => {
    const [r, g, b] = hexToRgb(h),
      k = 58 + (0.3 * r + 0.59 * g + 0.11 * b) * 0.78;
    return mix(h, '#' + [k * 0.95, k, k * 0.98].map(q => Math.min(255, Math.round(q)).toString(16).padStart(2, '0')).join(''), 0.88);
  };
  // Every colour in a look, however far down it is.
  const wash = (v, deep = 6) => {
    if (typeof v === 'string') return v[0] === '#' ? grey(v) : v;
    if (Array.isArray(v)) return v.map(q => wash(q, deep));
    return v && typeof v === 'object' && deep ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, wash(q, deep - 1)])) : v;
  };
  function copied(name) {
    const key = 'copy.' + name,
      B = LOOKS[name];
    if (!LOOKS[key] || LOOKS[key].from !== B) LOOKS[key] = { ...wash({ ...B, eyeKey: '' }), from: B };
    return key;
  }
  // What the painters have put on it that is not in its look (the webs of the flying frog) has to go as well, once for each picture there is of it.
  const bleached = new WeakSet();
  function bleach(name, px) {
    for (const shut of [true, false]) {
      const cv = TE.toads.bodySprite && TE.toads.bodySprite(name, px, 0, shut);
      if (!cv || bleached.has(cv)) continue;
      bleached.add(cv);
      const was = canvas(cv.width, cv.height),
        c = cv.getContext('2d');
      was.getContext('2d').drawImage(cv, 0, 0);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'color';
      c.globalAlpha = 0.85;
      c.fillStyle = '#93a39c';
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'destination-in';
      c.globalAlpha = 1;
      c.drawImage(was, 0, 0);
      c.restore();
    }
  }
  // Somebody who is up and about: like drawToad(), and in black and white if it is only a copy. on: the size it is painted in. A new size means
  // painting all of it again, and it is large, so while it grows or shrinks it is always the same picture.
  function put(c, name, x, y, z, P, zone, on = z, side = V.sideOf({ x })) {
    const paper = LOOKS[name].from && OUT.on;
    if (LOOKS[name].from && !paper) bleach(name, on * V.dpr);
    c.save();
    c.translate(x, y);
    c.scale(z / on, z / on);
    if (paper && OUT.copy(c, c => drawToad(c, name.slice(5), 0, 0, on, P, V.dpr, zone, side))) return c.restore();
    drawToad(c, name, 0, 0, on, LOOKS[name].from ? { ...P, tongue: '#aab6b0' } : P, V.dpr, zone, side);
    c.restore();
  }
  // It stands in front of somebody, as far down as low.
  const hides = (c, low, name, x, y, z, ...a) => OUT.inFront(c, [x - z * 1.5, y - z * 1.8, x + z * 1.5, low], c => put(c, name, x, y, z, ...a));
  // The pictures there will be of it (mouth shut, mouth open, in the light of wherever it is going to be), to be painted before it moves.
  // where: [zone, side of the Moon], several of them.
  const nowhere = canvas(1, 1).getContext('2d');
  const ready = (name, on, ...where) =>
    where.flatMap(([zone, side]) => [0, 1].map(open => () => put(nowhere, name, -9e3, 0, on, { open }, zone, on, side)));
  // The shape of somebody, in one colour, in a box of 220 by 170 with their feet at 110, 125. Painted once.
  const flats = TE.lost.keep(new Map());
  function flat(name, z, col) {
    const k = Math.max(0.24, Math.ceil((z * V.dpr) / 24) * 0.24),
      key = name + '@' + k;
    let s = flats.get(key);
    if (s) return s;
    if (flats.size > 6) flats.clear();
    s = canvas(220 * k, 170 * k);
    const c = s.getContext('2d');
    drawToad(c, name, 110 * k, 125 * k, 100 * k, { glide: 1 }, 1);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col;
    c.fillRect(0, 0, s.width, s.height);
    flats.set(key, s);
    return s;
  }
  // How high its mouth is when it is open: things go into it, and come out of it.
  const lips = name => (TE.toads.mouthAt ? TE.toads.mouthAt(name, { open: 0.8 }) : TE.toads.mouthPoint(name)).y;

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
    const deep = mix(L.water[2], '#06181c', 0.3),
      dust = mix(L.near, L.glow, 0.35);
    return (wet = {
      water: [mix('#d3f1e6', L.water[0], 0.16), mix('#9fd6ca', L.water[1], 0.3), alpha(deep, 0.85), '#f6fffb'],
      ice: [mix('#f4fbff', '#b4d0e8', L.night * 0.8), '#c9e4f2', alpha(mix(L.water[2], '#1d4f80', 0.4), 0.75), '#ffffff'],
      mud: [mix(dust, '#e8cfa8', 0.25), mix(L.near, L.glow, 0.2), alpha(mix(L.mid, L.frame, 0.6), 0.85), mix(L.glow, '#ffffff', 0.3)]
    });
  }
  const spouts = [];
  // r: how wide, h: how high, both in pixels. v: how near it is, among the toads.
  function spout(x, y, r, h, life, v, o) {
    const n = Math.round(clamp(3.5 + r / (V.U * 0.026), 5, 12)),
      s = { x, y, r, h, life, v, n, t: 0, seed: Math.random() * 9, of: TE.water.ground(x, y) || 'water', ...o };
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
    if (OUT.curtain(c, s, front, tints()[s.of])) return;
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
      if (OUT.wet(c, x, y, w)) return;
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
        dx = Math.cos(a),
        dy = Math.sin(a) * 0.3,
        v = U * rnd(0.08, 0.3) * k;
      TE.water.drop(x + dx * r, y + dy * r, dx * v, dy * v, U * rnd(0.3, 0.75) * k, U * rnd(0.0035, 0.0075) * Math.sqrt(k), { of });
    }
  }

  /* ---------- the hand ---------- */
  // Where somebody is pointing, and whether they have done so since a certain moment. Arrow keys count as well.
  const hand = { x: 0, y: 0, at: -9, touch: false, keys: {} };
  const TURN = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  // Is somebody who is typing, or reading a card, talking to us? No.
  const within = (e, q) => !!(e.target.closest && e.target.closest(q)),
    typing = e => e.ctrlKey || e.metaKey || e.altKey || within(e, 'input,textarea,select') || !!document.querySelector('dialog');
  V.join('hand', (what, x, y, e) => {
    if (what !== 'up') Object.assign(hand, { x, y, at: V.t, touch: e.pointerType !== 'mouse' });
    let mine = false;
    for (const o of shows) if (o.hand && !(o.hold > 0) && o.hand(what, x, y)) mine = true;
    return mine;
  }, true);
  root.addEventListener(
    'keydown',
    e => {
      if (!shows.length || typing(e)) return;
      for (const o of shows)
        if (o.key && !(o.hold > 0) && o.key(e)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
    },
    true
  );
  // Whoever has just pressed the button for it may go on pressing that.
  root.addEventListener('pointerdown', e => within(e, '#strip') && shows.forEach(o => o.press && !(o.hold > 0) && o.press()), true);
  root.addEventListener('keyup', e => delete hand.keys[e.key], true);
  root.addEventListener('blur', () => (hand.keys = {}));
  // A tap that nobody else has a use for. A fly under the finger is always a fly.
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap') return false;
    for (const o of shows) if (o.tap && !(o.hold > 0) && o.tap(x, y, r)) return !V.near(x, y, r).length;
    return false;
  });

  /* ---------- the flying frog: the long way down ---------- */
  // It goes up from its place on the bank and out of the picture. For a moment there is only its shadow. Then it comes down past the Moon with
  // its webs out, in slow swings, wherever you would like it to go. There is a good deal of it, so it does not turn quickly.
  const FULL = 15; // so many flies are as many as anybody could ask for, unless there are hardly any about
  const FLY = { crouch: 0.34, up: 0.72, enter: 1.2, flare: 5.75, land: 6.3, rise: 7.1, home: 7.8 };
  function flying(t, done) {
    const at = home('flying'),
      base = named('flying'),
      name = t.copy ? copied(base) : base,
      U = V.U,
      z = U * 0.25, // how large it is in the middle of the sky. It is smaller at the top of it, and larger at the bottom
      big = 1.2, // so much larger
      on = z * big;
    const o = {
      id: 'flying',
      cast: t,
      at,
      ready: [...ready(name, on, ['far', V.sideOf(at)], ['near', 1], ['near', -1]), () => flat(name, on, SHADE)],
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
      full: Math.round(clamp((FULL * (V.want || 0)) / 12, 6, FULL)),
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
    // Is somebody showing it the way? A mouse that has not been moved since is only lying there.
    const pointing = () => hand.at > o.born && (hand.touch ? V.ptr.down || V.t - hand.at < 1.1 : V.ptr.in),
      steering = () => !o.told && o.t > FLY.up && o.t < FLY.land;
    const finish = () => {
      if (o.told) return;
      o.told = true;
      t.at = { x: clear(o.x), y: Math.max(o.y - z * 1.25, V.hudH + U * 0.1) };
      done(o.ate / o.full);
    };
    // Where it would like to go: where you are pointing, or else wherever there are most of them.
    function aim(dt) {
      const k = hand.keys,
        dx = (k.ArrowRight || 0) - (k.ArrowLeft || 0),
        dy = (k.ArrowDown || 0) - (k.ArrowUp || 0);
      if (dx || dy) o.typed = V.t;
      if (o.typed > V.t - 0.9) {
        o.gx = o.x + dx * U * 0.55;
        o.gy = way() + dy * U * 0.2;
      } else if (pointing()) {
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
        // and in the end somewhere where you are not in front of it
        if (o.t > FLY.flare - 1.1) o.gx = V.hero.x + (o.x < V.hero.x ? -1 : 1) * U * 0.32;
        else o.gx = o.plan + Math.sin(o.t * 1.5 + o.phase) * U * 0.16;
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
    // The small ones, who were out for a flight themselves, come along at its sides. This is the best day they have ever had.
    function escort(dt) {
      const along = o.t > FLY.enter && !o.down,
        s = z * grow(),
        across = (d, rank) => o.x + d * (1.2 + 0.72 * rank) * s;
      V.gliders.forEach((q, i) => {
        const e = q.beside || (q.beside = { x: 0, y: 0, k: 0, turn: 0 }),
          room = q.size * 0.5;
        e.k = clamp(e.k + (along ? dt : -dt) * 1.6, 0, 1);
        if (along) {
          let d = i % 2 ? 1 : -1,
            rank = i >> 1;
          if (across(d, rank) < room || across(d, rank) > V.W - room) [d, rank] = [-d, rank + 1];
          const y = Math.max(V.hudH + q.size * 0.6, o.y + (0.3 * rank - 0.2) * s + (V.calm ? 0 : Math.sin(o.t * 5 + i * 2) * U * 0.006)),
            k = towards(5, dt);
          e.x += (across(d, rank) - q.x - e.x) * k;
          e.y += (y - q.y + q.size * 0.4 - e.y) * k;
          e.turn = o.turn * 0.8;
          q.t -= dt / q.life; // the way they were going will still be there afterwards
          q.look = { x: clamp((o.x - q.x - e.x) / U, -0.8, 0.8), y: 0.1 };
        }
        const a = along ? 1 : soft(e.k);
        q.loop = e.k > 0 ? { x: e.x * a, y: e.y * a, turn: e.turn * soft(e.k) } : null;
      });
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
      // on an evening when the midges are up it goes through them like a door through smoke. They are too small for it
      const M = TE.swarms && TE.swarms.midges;
      if (!M || V.calm) return;
      for (const m of M.all) {
        const dx = (m.x - o.x) / (s * 0.8),
          dy = (m.y - o.y) / (s * 0.55),
          d = Math.hypot(dx, dy) || 0.01;
        if (m.got || d > 1) continue;
        m.vx += ((dx / d) * 5 + (dy / d) * 2.4 + (o.vx / U) * 2) * U * (1 - d) * dt;
        m.vy += ((dy / d) * 5 - (dx / d) * 2.4) * U * (1 - d) * dt;
      }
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
      for (let i = 0; i < (V.calm ? 1 : 3); i++)
        TE.powers.ring({ x: o.x, y, from: 0.2, to: 1.5 - i * 0.3, life: 1 + i * 0.1, w: 0.036, a: 0.55, t: -i * 0.13 });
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
          escort(dt);
          if (steering() && pointing()) {
            V.sweepIn = Math.max(V.sweepIn || 0, 0.12);
            if (V.ptr.down) V.grab = { q: V.hero, x: hand.x, y: hand.y };
          }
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
          for (const q of V.gliders) q.loop = q.beside = null;
          if (o.gone) back('flying');
        },
        fit(kx, ky) {
          o.x *= kx;
          o.y *= ky;
          o.wake.length = 0;
        },
        // Whoever is steering is not sweeping as well, or your tongue would always be there first. A tap on a fly is still a tap on a fly.
        hand: what => what === 'move' && V.ptr.down && steering(),
        tap: () => hand.touch && steering(),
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
          put(c, name, at.x, y, at.z, P, 'far', on);
          c.globalAlpha = 1;
        },
        middle(c) {
          const T = o.t;
          if (T < FLY.up || (o.down && T > FLY.land + 0.1)) return;
          shadow(c, T);
          if (T < FLY.enter || o.down) return;
          const flap = V.calm ? 0 : Math.sin(T * 27) * 0.012 * clamp(Math.abs(o.vx) / U + 0.4, 0, 1.4),
            k = grow(),
            look = { x: clamp(o.vx / U, -0.8, 0.8), y: 0.45 },
            P = { look, open: Math.min(1, o.open), wide: 1, squash: -0.5 * ramp(T, FLY.flare, FLY.land), t: V.t, glide: 1 };
          streaks(c, k);
          c.save();
          c.translate(o.x, o.y);
          c.rotate(o.turn);
          c.scale(k * (1 + flap), k * (1 - flap - 0.08 * Math.abs(o.turn)));
          c.scale(1 / big, 1 / big);
          put(c, name, 0, on * 0.44, on, P, 'near', on, V.sideOf(o));
          hides(c, on * 0.7, name, 0, on * 0.44, on, P, 'near', on, V.sideOf(o));
          c.scale(big, big);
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
      c.drawImage(flat(name, on, SHADE), -110, -80, 220, 170);
      c.restore();
    }
    // How many it has had is written where they are.
    function tally(c, x, y) {
      if (!o.ate) return;
      const k = V.calm ? 0 : Math.max(0, 1 - o.kick / 0.16);
      V.text(c, x, y, String(o.ate), Math.max(17, z * 0.23) * (1 + 0.3 * k), o.ate >= o.full ? GOLD : CREAM);
    }
    // The air, coming off the ends of it.
    function streaks(c, k) {
      const n = o.wake.length,
        fast = clamp(Math.hypot(o.vx, o.vy) / U - 0.35, 0, 1);
      if (V.calm || n < 4 || fast < 0.05) return;
      c.lineCap = 'round';
      for (const [dx, dy, w] of TIPS)
        for (let g = 0; g < 2; g++) {
          const line = o.wake.slice(Math.floor((n * g) / 2), Math.floor((n * (g + 1)) / 2) + 1).map(([x, y, a]) => {
            const s = Math.sin(a) * z * k,
              q = Math.cos(a) * z * k;
            return [x + dx * q - dy * s, y + dx * s + dy * q];
          });
          if (OUT.streak(c, line, U * 0.0042 * w * (0.7 + g * 0.5), fast)) continue;
          c.beginPath();
          for (const p of line) c.lineTo(...p);
          c.lineWidth = Math.max(1, U * 0.0042 * w * (0.5 + g * 0.5));
          c.strokeStyle = `rgba(246,255,250,${0.5 * fast * (g ? 1 : 0.45)})`;
          c.stroke();
        }
    }
    function bites(c, s) {
      const my = z * s * (0.44 + lips(name) / 100);
      for (const b of o.bites) {
        const k = soft(ramp(b.t, 0, 0.15)),
          x = lerp(b.x, -my * Math.sin(o.turn), k),
          y = lerp(b.y, my * Math.cos(o.turn), k);
        drawFly(c, b.id, o.x + x, o.y + y, b.z * (1 - 0.65 * k), b.seed, b.t * 9);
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
      put(c, name, x, y, lerp(on, at.z, go), P, zone, on);
      if (!u) hides(c, y + z * 0.2, name, x, y, on, P, zone, on);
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
  const PEBBLE = [
      ...[[-1, 0.04], [-0.9, -0.22], [-0.52, -0.42], [0.02, -0.49], [0.55, -0.4], [0.92, -0.18]],
      ...[[1, 0.08], [0.82, 0.3], [0.4, 0.42], [-0.1, 0.45], [-0.6, 0.38], [-0.9, 0.24]]
    ],
    // what grows on it, and what has chipped off it: [how far round, how far up, how wide, how high, what colour]
    GROWS = [
      ...[[0.3, -0.2, 0.42, 0.19, 1], [1.5, 0.12, 0.16, 0.08, 0], [2.7, -0.1, 0.3, 0.15, 1]],
      ...[[3.8, 0.06, 0.2, 0.1, 0], [4.9, -0.22, 0.34, 0.16, 1], [5.6, 0.18, 0.13, 0.07, 0]]
    ];
  function stone(c, x, y, r, a, tip, grey, zone = 'near') {
    if (OUT.stone(c, x, y, r, a, tip, grey)) return;
    const H = V.bg.light(),
      L = h => mix(TE.light.col(grey ? wash(h) : h, zone), h, 0.4 * H.night), // at night it would be gone otherwise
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
    // and whatever light there is along its upper edge, or nobody would see it at night
    c.translate(0, 0.1);
    shape();
    c.translate(0, -0.1);
    c.rect(-2, -2, 4, 4);
    c.fillStyle = alpha(H.glow, 0.3 + 0.45 * H.night);
    c.fill('evenodd');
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
      sx = (d > 0 ? 0 : W) + d * z * 0.42,
      sv = 0.035,
      deep = 0.34, // so much of it is under water
      G0 = U * 1.55, // how quickly things come down
      up = ((3 - lips(name)) * z) / 100; // how high its mouth is
    const o = {
      id: 'goliath',
      cast: t,
      at,
      ready: ready(name, z, ['far', V.sideOf(at)], ['mid', V.sideOf({ x: sx })]),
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
      t.at = { x: clear(o.x), y: water() - U * 0.35 };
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
    const low = q => {
      if (o.t < SKIM.go || o.sunk || q.v < lane || q.v > 0.8) return 0;
      const near = 1 - Math.abs(q.x - o.x - d * U * 0.05) / (U * 0.15);
      return clamp(near * 1.8, 0, 1) * (q.hero ? 0.35 : 1) * (V.calm ? 0.4 : 1);
    };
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
          if (passed(o, SKIM.dive))
            for (let i = 0; i < 5; i++) V.after(i * 0.05, () => V.ripple(sx + d * z * rnd(-0.1, 0.5), V.waterY(sv), z * rnd(0.05, 0.12)));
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
        press,
        hand: what => what === 'down' && (press(), false),
        tap: () => o.t > SKIM.go && !o.sunk && !o.away,
        key(e) {
          const mine = e.code === 'Space' || e.key === 'Enter' || (e.key >= '1' && e.key <= '9');
          if (!mine || e.repeat || o.sunk || o.away || o.t < SKIM.go) return false;
          press();
          return e.code !== 'Space' || within(e, 'button'); // Space is also for flies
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
      if (T > o.leaves) return Math.max(0.001, 1 - ramp(T, o.leaves, o.leaves + 0.6));
      return T < SKIM.there ? Math.max(0.001, ramp(T, SKIM.up, SKIM.there)) : 0;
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
      if (OUT.cue(c, X[o.n], y, R, w, now, k)) return;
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
      if (flying) put(c, name, x, y, lerp(at.z, z, k), P, zone, z);
      else {
        const there = spouts.includes(o.sheet);
        if (there) curtain(c, o.sheet, false);
        wading(c, x, V.waterY(sv), z, deep + under, () => put(c, name, x, V.waterY(sv) + (deep + under) * z, z, P, zone));
        hides(c, V.waterY(sv), name, x, V.waterY(sv) + (deep + under) * z, z, P, zone);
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

  /* ---------- the purple frog: digging ---------- */
  // It lives under the ground, and comes out for about two weeks a year. The ground swells, the swelling goes along the bank like a mole, and
  // wherever it has been there is a lump of mud. There are three of them, with something in each, and you may have one. Then you are shown what
  // was in the other two. The frog has a look at the light, and goes back down.
  const DIG = { down: 0.2, gone: 0.56, run: 1.3 }, // it goes down, it is gone, and it takes so long to go all the way along
    PATIENT = 6, // after this it chooses for you
    LOOKS_OUT = 1.45;
  // Something painted once, in plain colours, and stamped in the light of the hour. box: left, top, wide, high, in its own units. px: the size of
  // one of them on the screen.
  const papers = TE.lost.keep(new Map());
  function print(c, id, fn, px, box) {
    if (OUT.print(c, id, px)) return;
    const k = Math.max(0.2, Math.ceil(px * V.dpr * 8) / 8),
      key = 'c.' + id + '@' + k;
    let cv = papers.get(key);
    if (!cv) {
      if (papers.size > 24) papers.clear();
      cv = canvas(box[2] * k, box[3] * k);
      const q = cv.getContext('2d');
      q.scale(k, k);
      q.translate(-box[0], -box[1]);
      fn(q);
      papers.set(key, cv);
    }
    c.drawImage(TE.light.lit(key, cv, 'near', 1, k, { tall: true }), box[0] * px, box[1] * px, box[2] * px, box[3] * px);
  }
  // A lump of mud, about a hundred across, with whatever was growing on it still growing on it. There is a number in it, by somebody with one finger.
  const LUMP = [-66, -98, 132, 118],
    SOD = [[-49, -58], [-20, -66], [16, -65], [48, -57], [55, -34], [53, -8], [40, 9], [12, 14], [-18, 13], [-43, 8], [-55, -10], [-56, -36]];
  // What grows on the bank there: two sorts of blade, and the light on it.
  const TURF = { frozen: ['#dcecf5', '#f4fbff', '#ffffff'], desert: ['#b8954a', '#d8b766', '#ecd08a'], other: ['#6fa347', '#8cc057', '#95c55c'] };
  const lumpOf = (n, sign = n) => {
    const pond = TURF[G().state.pond] ? G().state.pond : 'other';
    return ['lump' + n + sign + pond, c => lump(c, n, sign, TURF[pond])];
  };
  function lump(c, n, sign, turf = TURF.other) {
    const r = seeded(n * 71 + 3),
      edge = '#23170d',
      flip = n === 2 ? -1 : 1,
      pts = SOD.map(([x, y]) => [x * flip + (r() - 0.5) * 6, y + (r() - 0.5) * 5]),
      earth = () => {
        c.beginPath();
        smooth(c, pts);
      };
    c.lineJoin = c.lineCap = 'round';
    // roots, that had been going somewhere
    for (const [x, y, d] of [[-54, -20, -1], [53, -27, 1], [-30, 11, -1], [27, 12, 1]]) {
      const P = [[x, y], [x + d * 7, y + 4], [x + d * 8, y + 10 + r() * 4]];
      line(c, P, 5.4, edge);
      line(c, P, 2.2, '#c39a68');
    }
    earth();
    c.lineWidth = 9;
    c.strokeStyle = edge;
    c.stroke();
    c.fillStyle = '#74573a';
    c.fill();
    c.save();
    c.clip();
    c.beginPath();
    smooth(c, [[-70, 24], [-64, -6], [-30, 0], [4, 5], [38, -2], [70, -20], [74, 24]]);
    c.fillStyle = '#573f29';
    c.fill();
    c.beginPath();
    smooth(c, [[-70, -34], [-30, -42], [10, -38], [70, -46], [70, -70], [-70, -70]]);
    c.fillStyle = '#5e452d'; // damp, just under the grass
    c.fill();
    for (let i = 0; i < 12; i++) {
      const x = (r() - 0.5) * 104,
        y = -40 + r() * 46,
        z = 2.6 + r() * 4;
      if (Math.abs(x) < 25) continue; // not where the number goes
      oval(c, x, y, z, z * 0.78);
      c.fillStyle = r() < 0.6 ? '#8d6e4b' : '#4d3723';
      c.fill();
    }
    for (const [x, y, z] of [[41, -14, 6], [-42, -25, 5], [-36, 2, 4]]) {
      oval(c, x * flip, y, z, z * 0.78);
      c.fillStyle = '#aab0a6';
      c.fill();
      oval(c, x * flip + 1, y - z * 0.3, z * 0.46, z * 0.24);
      c.fillStyle = '#eef0e6';
      c.fill();
    }
    c.restore();
    // the grass, hanging over the sides a little
    const rug = RUG.map(([x, y]) => [x * flip, y]),
      grass = () => {
        c.beginPath();
        smooth(c, rug);
      };
    for (const outline of [true, false])
      for (let i = 0; i < 8; i++) {
        const x = -44 + i * 12.6,
          h = 13 + ((i * 7 + n * 3) % 5) * 2.4,
          lean = (((i * 5 + n) % 7) - 3) * 2;
        c.beginPath();
        c.moveTo(x - 6.4, -58);
        c.quadraticCurveTo(x - 4 + lean * 0.3, -66 - h * 0.6, x + lean, -68 - h);
        c.quadraticCurveTo(x + 5 + lean * 0.3, -66 - h * 0.5, x + 6.4, -58);
        c.closePath();
        c.lineWidth = 6.4;
        c.strokeStyle = edge;
        if (outline) c.stroke();
        c.fillStyle = turf[i % 2];
        if (!outline) c.fill();
      }
    grass();
    c.lineWidth = 7.4;
    c.strokeStyle = edge;
    c.stroke();
    c.fillStyle = turf[0];
    c.fill();
    c.save();
    c.clip();
    oval(c, 8, -70, 50, 13);
    c.fillStyle = turf[2];
    c.fill();
    c.restore();
    for (let i = 1; i < 8; i += 2) {
      const x = -45 + i * 11.2;
      line(c, [[x, -58], [x + 1, -66]], 2, 'rgba(38,70,28,.5)');
    }
    if (!sign) return;
    c.font = '47px "Bagel Fat One","Baloo 2",sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 5;
    c.strokeStyle = 'rgba(48,32,18,.75)';
    c.strokeText(sign, 0, 0.6);
    c.fillStyle = '#e2c597';
    c.fillText(sign, 0, 0);
  }
  // The edge of the grass, all the way round.
  const RUG = [
    ...[[-57, -45], [-52, -62], [-22, -73], [15, -72], [50, -62], [58, -42], [47, -46]],
    ...[[36, -39], [24, -48], [10, -43], [-4, -49], [-18, -41], [-31, -48], [-44, -38]]
  ];
  // Which way it breaks.
  const CRACK = [[1, -96], [-6, -72], [7, -52], [-6, -35], [8, -17], [-3, 0], [1, 20]];
  function digging(t, done) {
    const at = home('purple'),
      base = named('purple'),
      name = t.copy ? copied(base) : base,
      R = TE.game.rares,
      { U, W } = V,
      s = (U * 0.156) / 100, // one unit of a lump of mud
      near = 0.028, // they stand in front of whoever sits on the bank
      z = clamp(at.z, U * 0.26, U * 0.33), // the frog, when it looks out
      seen = { x: 0, y: 0, wow: true },
      art = [1, 2, 3].map(n => lumpOf(n));
    const spots = places(), // where they come up
      list = t.lumps.map((l, i) => ({ i, l, x: spots[i], up: 0, open: 0, kind: '', lift: 0, seed: rnd(0, 9) })),
      o = {
        id: 'purple',
        cast: t,
        at,
        ready: ready(name, z, ['far', V.sideOf(at)], ['mid', 1], ['mid', -1]),
        list,
        told: false,
        gone: false,
        dug: -1, // which one it was
        dugAt: 0,
        ends: 1e9,
        x: at.x, // where the swelling is
        crumbs: 0,
        hopped: new Set(),
        shown: false // the other two
      };
    const ground = () => bank() + U * 0.016;
    // Where there is somebody or something in front of them the least, and not all in a heap.
    function places() {
      const y = bank() + U * 0.016,
        half = 52 * s,
        high = 84 * s,
        apart = 126 * s,
        room = V.lane ? 40 : 0,
        hero = V.hero,
        tall = hero.hats.reduce((n, h) => n + (HAT_TALL[h] || 24), 0) / 100,
        inFront = V.toads.filter(q => q.v > near && !q.away && !q.on),
        both = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c)), // how much two stretches have in common
        cover = (x, q, w, h, k) => (both(x - half, x + half, q.x - w, q.x + w) * both(y - high, y, q.y - h, q.y) * k) / (half * 2 * high),
        xs = [],
        n = 34;
      for (let i = 0; i <= n; i++) {
        const x = lerp(half * 1.15, W - room - half * 1.15, i / n);
        let bad = cover(x, hero, hero.size * 0.5, hero.size * 0.98, 9) + cover(x, hero, hero.size * 0.24, hero.size * (0.9 + tall), 9);
        for (const q of inFront) bad += cover(x, q, q.size * 0.4, q.size * 0.9, 0.8);
        if (V.web6 && x < U * 0.2) bad += 0.5;
        xs.push([x, bad]);
      }
      let best = [0.2 * W, 0.5 * W, 0.8 * W],
        bd = 1e9;
      for (let a = 0; a < n; a++)
        for (let b = a + 1; b < n; b++) {
          if (xs[b][0] - xs[a][0] < apart) continue;
          for (let c = b + 1; c <= n; c++) {
            if (xs[c][0] - xs[b][0] < apart) continue;
            const l = xs[b][0] - xs[a][0],
              r = xs[c][0] - xs[b][0],
              cost = xs[a][1] + xs[b][1] + xs[c][1] + 0.35 * Math.abs(l - r) / W + 0.25 * Math.abs((l + r) / W - 0.56);
            if (cost < bd) [bd, best] = [cost, [xs[a][0], xs[b][0], xs[c][0]]];
          }
        }
      return best;
    }
    // The way it goes: first to the nearer end of them, and then along all three.
    const from = Math.abs(at.x - list[0].x) < Math.abs(at.x - list[2].x) ? list[0].x - U * 0.1 : list[2].x + U * 0.1,
      to = from < list[1].x ? list[2].x + U * 0.1 : list[0].x - U * 0.1,
      L1 = Math.abs(from - at.x),
      L = L1 + Math.abs(to - from);
    const run = T => ramp(T, DIG.gone, DIG.gone + DIG.run),
      along = k => (k * L < L1 ? lerp(at.x, from, (k * L) / Math.max(1, L1)) : lerp(from, to, (k * L - L1) / Math.max(1, L - L1)));
    const finish = () => {
      if (o.told) return;
      o.told = true;
      done(1);
    };
    // Which one is there, if any.
    const lumpAt = (x, y) => {
      const h = ground() - y;
      return list.find(q => q.up && !q.open && Math.abs(x - q.x) < Math.max(24, 58 * s) && h < Math.max(48, 96 * s) && h > -Math.max(14, 20 * s));
    };
    function choose(q) {
      if (!q || o.dug >= 0 || o.told || !q.up || o.t < q.up + 0.2) return false;
      const l = R.dig(t, q.i);
      if (!l) return false;
      o.dug = q.i;
      o.dugAt = o.t;
      t.hint = '';
      t.word = FOUND[l.what];
      t.at = { x: clear(q.x), y: ground() - U * 0.3 };
      crack(q, l.what);
      V.after(0.24, finish);
      return true;
    }
    function crack(q, kind, quiet) {
      q.open = o.t;
      q.kind = kind;
      q.quiet = !!quiet;
      A.sfx('mudcrack', { v: quiet ? 0.5 : 1, pan: pan(q.x) });
      V.after(0.17, () => {
        if (shut()) return;
        A.sfx(quiet ? 'mudopen' : 'mud' + kind, { v: quiet ? 0.5 : 1, pan: pan(q.x) });
        crumbs(q.x, ground() - 30 * s, quiet ? 6 : 18, quiet ? 0.7 : 1.3);
        if (quiet) return;
        V.smack(q.x, ground() - 44 * s, 30 * s, kind !== 'worm');
        if (kind === 'odd') free(q);
      });
    }
    // The odd fly is a real one, and it is already on its way in from somewhere (scene.js). This is where from.
    function free(q) {
      const f = q.l.fly && V.flies.find(f => f.uid === q.l.fly);
      if (!f) return;
      Object.assign(f, { x: q.x, y: ground() - 50 * s, grow: 0.3, vx: rnd(-0.2, 0.2) * U, vy: -U * 0.5, wait: 0 });
      f.wx = clamp(q.x + rnd(-0.12, 0.12) * U, U * 0.12, W - U * 0.14);
      f.wy = ground() - U * rnd(0.24, 0.32);
    }
    function crumbs(x, y, n, k) {
      if (V.calm) n /= 3;
      for (let i = 0; i < n && V.bits.length < 250; i++) {
        const [vx, vy] = [rnd(-0.32, 0.32) * U * k, -U * rnd(0.12, 0.5) * k];
        V.bits.push({ x: x + rnd(-24, 24) * s, y, vx, vy, t: 0, life: rnd(0.4, 0.8), s: U * rnd(0.004, 0.009), col: pick(MUD), spin: rnd(-6, 6) });
      }
    }
    return open(
      Object.assign(o, {
        step(dt) {
          const T = o.t;
          if (passed(o, 0)) {
            if (!t.copy) stirs(at, 10);
            A.sfx('rumble', { secs: DIG.gone + DIG.run + 0.2, pan: pan(at.x) });
          }
          if (!o.gone && !t.copy && T >= (at.q ? DIG.down : 0)) {
            o.gone = true;
            leave('purple');
          }
          const k = run(T);
          if (k > 0 && k < 1) tunnel(k, dt);
          for (const q of list) {
            if (!q.up && (k >= 1 || (k * L > L1 && (along(k) - q.x) * Math.sign(to - from) > U * 0.05))) {
              q.up = T;
              A.sfx('mudup', { n: list.filter(q => q.up).length, pan: pan(q.x) });
              crumbs(q.x, ground() - 10 * s, 8, 0.8);
              V.ripple(q.x, ground() + U * 0.01, U * 0.08);
              for (const p of V.toads) if (Math.abs(p.x - q.x) < U * 0.13 && p.v < 0.25) V.hop(p, 0.6);
            }
            const over = o.dug < 0 && V.ptr.in && V.ptr.mouse && lumpAt(V.ptr.x, V.ptr.y) === q;
            q.lift += ((over ? 1 : 0) - q.lift) * towards(16, dt);
          }
          if (o.dug < 0) {
            const ready = list.every(q => q.up) ? Math.max(...list.map(q => q.up)) : 0;
            if (ready && !o.told && T > ready + (t.auto ? 1.1 : PATIENT)) choose(pick(list));
            [seen.x, seen.y] = [k > 0 && k < 1 ? along(k) : list[Math.floor(T * 0.9) % 3].x, ground() - U * 0.05];
          } else {
            const S = T - o.dugAt;
            if (S > 1.05 && !o.shown) {
              o.shown = true;
              for (const q of list) if (!q.open) crack(q, q.l.what, true);
            }
            if (S > (list[o.dug].kind === 'worm' ? 2 : 1.5) && !o.up) {
              o.up = T;
              A.sfx('mudopen', { v: 1, pan: pan(list[o.dug].x) });
              crumbs(list[o.dug].x, ground(), 12, 0.9);
              V.ripple(list[o.dug].x, ground() + U * 0.012, U * 0.14);
            }
            if (o.up && passed(o, o.up + 0.5)) A.sfx('ribbit', { id: 'purple', pan: pan(list[o.dug].x) });
            if (o.up && T > o.up + LOOKS_OUT && o.ends > 1e8) {
              o.ends = T;
              A.sfx('blub', { f: 130 });
            }
            [seen.x, seen.y] = [list[o.dug].x, ground() - U * (o.up ? 0.16 : 0.1)];
          }
          watch(seen);
          if (T > o.ends + 0.75) {
            if (!t.copy) A.sfx('thud', { k: 0.8, pan: pan(at.x) });
            o.over = true;
          }
        },
        quit() {
          o.ends = Math.min(o.ends, o.t);
        },
        close() {
          finish();
          if (o.gone) back('purple');
        },
        fit(kx) {
          for (const q of list) q.x *= kx;
        },
        tap: (x, y) => choose(lumpAt(x, y)),
        key(e) {
          if (e.repeat || !(e.key >= '1' && e.key <= '3') || o.dug >= 0 || !list.some(q => q.up)) return false;
          choose(list[e.key - 1]);
          return true;
        },
        sky(c) {
          const T = o.t,
            u = T < DIG.gone + 0.1 ? ramp(T, DIG.down, DIG.gone) : 1 - ramp(T, o.ends + 0.35, o.ends + 0.75);
          if (u >= 1 || (!t.copy && !o.gone)) return;
          // down it goes, and at the end it comes up again
          c.globalAlpha = t.copy ? ramp(T, 0, 0.15) * (1 - ramp(T, o.ends, o.ends + 0.1)) : 1;
          put(c, name, at.x, at.y + at.z * 1.02 * soft(u), at.z, { look: { x: 0, y: 0.6 }, squash: 0.4, t: V.t }, 'far', z);
          c.globalAlpha = 1;
        },
        among() {
          const T = o.t,
            out = [],
            k = run(T);
          if (k > 0 && T < DIG.gone + DIG.run + 0.5) out.push({ v: -0.03, draw: mole });
          for (const q of list) if (q.up && T < o.ends + 0.4) out.push({ v: near + q.i * 1e-4, draw: c => mound(c, q) });
          if (o.up && T < o.up + LOOKS_OUT + 0.4) out.push({ v: near + 0.001, draw: frog });
          return out;
        }
      })
    );
    // Whatever stands on the bank goes up and down again as it passes.
    function tunnel(k, dt) {
      const x = (o.x = along(k));
      V.lively = V.t + 0.12;
      if ((o.crumbs -= dt) < 0) {
        o.crumbs = 0.05;
        crumbs(x, bank(), 2, 0.55);
      }
      for (const q of V.toads)
        if (q.v < 0.22 && Math.abs(q.x - x) < U * 0.05 && !o.hopped.has(q)) {
          o.hopped.add(q);
          V.hop(q, 0.55);
        }
    }
    // The swelling, with its grass still on, and the cracks it leaves behind.
    function mole(c) {
      const L = V.bg.light(),
        T = o.t,
        k = run(T),
        x = along(k),
        y = bank() + U * 0.02,
        w = U * 0.12 * soft(Math.min(1, k * 8)) * (1 - soft(ramp(T, DIG.gone + DIG.run, DIG.gone + DIG.run + 0.3))),
        h = w * 0.62 * (1 + (V.calm ? 0 : 0.12 * Math.sin(T * 31))),
        col = TE.light.col('#5f8f45', 'mid'),
        a = 1 - ramp(T, DIG.gone + DIG.run, DIG.gone + DIG.run + 0.5),
        d = Math.sign(to - from),
        tail = clamp((k * L > L1 ? Math.abs(x - from) : k * L) * 1, 0, W);
      c.lineCap = c.lineJoin = 'round';
      c.globalAlpha = a;
      const n = Math.floor(tail / (U * 0.03));
      if (OUT.mole(c, x, y, a > 0 ? w : 0, h, Math.ceil(n * a), k * L > L1 ? d : Math.sign(from - at.x), U, G().state.pond, h => TE.light.col(h, 'mid'))) return void (c.globalAlpha = 1);
      if (n > 0) {
        const b = k * L > L1 ? d : Math.sign(from - at.x);
        c.beginPath();
        c.moveTo(x, y);
        for (let i = 1; i <= n; i++) c.lineTo(x - b * i * U * 0.03, y + (i % 2 ? -1 : 1) * U * 0.004);
        c.lineWidth = U * 0.012;
        c.strokeStyle = '#20150d';
        c.stroke();
        c.lineWidth = U * 0.006;
        c.strokeStyle = TE.light.col(MUD[1], 'mid');
        c.stroke();
      }
      if (w > 1) {
        c.beginPath();
        smooth(
          c,
          HILL.map(([a, b]) => [x + a * w, y + b * h])
        );
        c.lineWidth = Math.max(2, U * 0.006);
        c.strokeStyle = '#20150d';
        c.stroke();
        c.fillStyle = TE.light.col(MUD[1], 'mid');
        c.fill();
        c.save();
        c.clip();
        oval(c, x, y - h * 0.95, w * 0.95, h * 0.62);
        c.fillStyle = col;
        c.fill();
        c.restore();
        for (let i = -3; i < 4; i++) {
          const [bx, by] = [x + i * w * 0.17, y - h * (0.98 - Math.abs(i) * 0.09)];
          TE.backdrop.blade(c, bx, by, U * (0.018 + ((i * 7) & 3) * 0.003), i * U * 0.004, 0, 2.6, i % 2 ? col : L.near);
        }
      }
      c.globalAlpha = 1;
    }
    function mound(c, q) {
      const T = o.t,
        y = ground(),
        a = T - q.up,
        waiting = o.dug < 0,
        // each of them moves in its turn, because there is something in it
        turn = waiting && !V.calm ? bump((T * 0.9 + (3 - q.i)) % 3, 0, 0.55) : 0,
        come = a < 0.32 ? past(ramp(a, 0, 0.32)) : 1,
        go = 1 - soft(ramp(T, o.ends, o.ends + 0.38)),
        O = q.open ? T - q.open : -1;
      // the hole it has come out of
      oval(c, q.x, y + 9 * s, 64 * s * Math.min(1, come) * go, 15 * s * Math.min(1, come) * go);
      c.fillStyle = TE.light.col(MUD[2], 'mid');
      c.fill();
      if (O >= 0.17) return opened(c, q, O - 0.17, go);
      const hit = O >= 0 ? O / 0.17 : 0,
        sx = 1 + 0.06 * turn * Math.sin(T * 24) + 0.12 * hit,
        sy = come * go * (1 + 0.09 * turn + 0.1 * q.lift - 0.16 * hit);
      if (sy < 0.03) return;
      c.save();
      c.translate(q.x + (hit && !V.calm ? Math.sin(T * 90) * 2.4 * s : 0), y + 4 * s);
      c.rotate(0.05 * turn * Math.sin(T * 17));
      c.scale(sx, sy);
      print(c, ...art[q.i], s, LUMP);
      OUT.inFront(c, [-70 * s, -102 * s, 70 * s, 20 * s], c => print(c, ...art[q.i], s, LUMP));
      if (hit) {
        const n = Math.ceil(hit * CRACK.length);
        if (!OUT.crack(c, CRACK, n, s)) for (const [w, col] of [[5.4, '#20150d'], [2, '#ffe9b0']]) {
          c.beginPath();
          for (let i = 0; i < n; i++) c.lineTo(CRACK[i][0] * s, CRACK[i][1] * s);
          c.lineWidth = w * s;
          c.lineJoin = c.lineCap = 'round';
          c.strokeStyle = col;
          c.stroke();
        }
      }
      c.restore();
    }
    // It has come apart, and this is what was in it. Whatever you did not choose is shown as well, but it does not make a fuss.
    function opened(c, q, O, go) {
      const y = ground(),
        k = eOut(Math.min(1, O / 0.32)),
        flat = 1 - 0.55 * soft(ramp(O, 0.5, 1.1));
      if (!q.quiet && q.kind !== 'worm') {
        const a = Math.min(1, O / 0.08) * (1 - ramp(O, 0.5, 1.3));
        c.globalAlpha = a * (V.calm ? 0.35 : 0.6);
        const r = 150 * s * (0.6 + 0.4 * k);
        c.globalAlpha = OUT.on ? 1 : c.globalAlpha;
        if (!OUT.burst(c, q.x, y - 60 * s, r, a)) c.drawImage(TE.light.glow(), q.x - r, y - 60 * s - r, r * 2, r * 2);
        c.globalAlpha = 1;
      }
      const inside = () => (c.save(), (c.globalAlpha = q.quiet ? 0.82 : 1), SHOWN[q.kind](c, q, O, y), c.restore(), (c.globalAlpha = 1));
      if (q.kind !== 'flies') inside();
      for (const d of [-1, 1]) {
        // it falls over to its side, and is only a bit of mud
        c.save();
        c.translate(q.x + d * (42 + 18 * k) * s, y + 5 * s);
        c.scale(1, go * lerp(1, 0.74, k) * flat);
        c.rotate(d * 0.72 * k);
        c.translate(-d * 42 * s, -s);
        const edge = (to = c) => {
          to.beginPath();
          for (const [x, y] of CRACK) to.lineTo(x * s, y * s);
        };
        c.save();
        edge();
        c.lineTo(d * 90 * s, 30 * s);
        c.lineTo(d * 90 * s, -110 * s);
        c.closePath();
        c.clip();
        print(c, ...art[q.i], s, LUMP);
        c.lineJoin = 'round';
        if (!OUT.torn(c, CRACK, s, d, h => TE.light.col(h, 'near'))) for (const [w, col] of [[17, MUD[2]], [6, '#23170d']]) {
          edge();
          c.lineWidth = w * s;
          c.strokeStyle = TE.light.col(col, 'near');
          c.stroke();
        }
        c.restore();
        OUT.inFront(c, [-70 * s, -102 * s, 70 * s, 20 * s], c => (edge(c), c.lineTo(d * 90 * s, 30 * s), c.lineTo(d * 90 * s, -110 * s), c.clip(), print(c, ...art[q.i], s, LUMP)));
        c.restore();
      }
      if (q.kind === 'flies') inside();
    }
    // For about a second. It is very bright out here, and there is a great deal of it.
    function frog(c) {
      const T = o.t - o.up,
        q = list[o.dug],
        y = ground() + 6 * s,
        k = Math.min(past(ramp(T, 0, 0.3)), 1 - soft(ramp(T, LOOKS_OUT - 0.1, LOOKS_OUT + 0.22))),
        night = G().derived.night,
        P = {
          look: T < 0.55 ? { x: 0, y: -0.3 } : T < 0.95 ? { x: q.x < W / 2 ? 0.9 : -0.9, y: 0 } : { x: 0, y: 0.2 },
          blink: Math.max(night ? 0 : 0.45, T < 0.24 ? 1 : 0, bump(T, 0.42, 0.56), bump(T, 0.62, 0.74), bump(T, 1.05, 1.18)),
          squash: 0.3 * (bump(T, 0.7, 0.82) + bump(T, 0.86, 0.98)), // sniff, sniff
          t: V.t
        };
      if (k <= 0) return;
      c.save();
      c.beginPath();
      c.rect(q.x - z * 1.5, y - z * 2, z * 3, z * 2);
      c.clip();
      if (t.copy) c.globalAlpha = 0.96;
      put(c, name, q.x, y + z * (1.02 - 0.66 * k), z, P, 'mid');
      c.restore();
      hides(c, y, name, q.x, y + z * (1.02 - 0.66 * k), z, P, 'mid');
      for (const [w, col] of [[0.5, MUD[0]], [0.36, MUD[1]]]) {
        if (OUT.hole(c, q.x, y + z * (w > 0.4 ? 0 : -0.012), z * w * Math.min(1, k * 1.6), z * w * 0.2 * Math.min(1, k * 1.6), TE.light.col(w > 0.4 ? '#5a4330' : '#7a5b40', 'mid'))) continue;
        oval(c, q.x, y + z * (w > 0.4 ? 0 : -0.012), z * w * Math.min(1, k * 1.6), z * w * 0.2 * Math.min(1, k * 1.6));
        c.fillStyle = TE.light.col(col, 'mid');
        c.fill();
      }
    }
  }
  // The swelling: how far across, how far up.
  const HILL = [[-1.15, 0.08], [-0.75, -0.18], [-0.42, -0.8], [0, -1.05], [0.42, -0.8], [0.75, -0.18], [1.15, 0.08], [0, 0.2]];
  const FOUND = { flies: 'mostly flies', odd: 'somebody odd', box: 'a box', worm: 'a worm' };
  // What there may be in a lump of mud. O: how long it has been open. q.quiet: it is only being shown.
  const SHOWN = {
    // a great many of them, all at once
    flies(c, q, O, y) {
      const U = V.U,
        n = q.quiet ? 5 : 18,
        id = tierFly() || 'fly';
      for (let i = 0; i < n; i++) {
        const t = O - i * (q.quiet ? 0.07 : 0.016),
          life = q.quiet ? 1.1 : 0.8 + (i % 5) * 0.06;
        if (t < 0 || t > life) continue;
        const k = t / life,
          a = i * 2.4 + q.seed + t * 5,
          r = U * (q.quiet ? 0.05 : 0.13) * eOut(k) * (0.5 + 0.5 * ((i * 7) % 5) * 0.25);
        const up = U * (0.06 + (q.quiet ? 0.12 : 0.24) * eOut(k));
        c.globalAlpha = Math.min(1, (1 - k) * 4) * (q.quiet ? 0.8 : 1);
        drawFly(c, id, q.x + Math.cos(a) * r, y - up + Math.sin(a) * r * 0.5, U * 0.044, V.t + i, Math.cos(a) * 0.4);
      }
    },
    // It is a real one, and is flying about already. If it is not yours, it was only a gold one, on its way through.
    odd(c, q, O, y) {
      if (!q.quiet || O > 1.3) return;
      const k = O / 1.3;
      c.globalAlpha = 0.85 * Math.min(1, (1 - k) * 4);
      drawFly(c, 'gold', q.x + Math.sin(O * 5) * V.U * 0.02, y - V.U * (0.05 + 0.15 * eOut(k)), V.U * 0.062, V.t, Math.sin(O * 5) * 0.3);
    },
    // Somebody else's, by the look of it.
    box(c, q, O, y) {
      const U = V.U,
        hop = q.quiet ? 0 : Math.abs(Math.sin(Math.min(O, 0.75) * 8.4)) * Math.exp(-O * 3.4),
        rise = past(Math.min(1, O / 0.26)),
        z = U * (q.quiet ? 0.09 : 0.115),
        gone = q.quiet ? soft(ramp(O, 0.9, 1.3)) : soft(ramp(O, 1.05, 1.4));
      if (gone >= 1) return;
      c.save();
      c.beginPath();
      c.rect(q.x - U, 0, U * 2, y + U * 0.012);
      c.clip();
      c.globalAlpha *= q.quiet ? 1 : 1 - gone;
      c.translate(q.x, y - U * 0.02 - hop * U * 0.09 + (1 - rise) * z + (q.quiet ? gone * z * 1.2 : 0));
      c.rotate((V.calm ? 0 : 0.12) * Math.sin(O * 13) * Math.exp(-O * 4));
      crate(c, z);
      c.restore();
    },
    // It has been asleep in there. It had no idea.
    worm(c, q, O, y) {
      const up = past(Math.min(1, O / 0.3)) * (1 - soft(ramp(O, q.quiet ? 0.9 : 1.25, q.quiet ? 1.15 : 1.5)));
      if (up <= 0.02) return;
      if (!q.quiet && !q.said && O > 0.42) {
        q.said = true;
        V.say({ x: q.x, y: y + V.U * 0.02, size: V.U * 0.17, dropY: 0, hop: 0, v: 0.03 }, 'sorry', 'A worm', 1.2);
        A.sfx('worm', { pan: pan(q.x) });
      }
      const bow = q.quiet ? 0 : soft(ramp(O, 0.4, 0.62)) * (1 - soft(ramp(O, 1, 1.2)));
      worm(c, q.x, y + V.U * 0.012, (V.U * (q.quiet ? 0.1 : 0.125)) / 100, up, bow, q.seed);
    }
  };
  // A box, for whenever there is nobody to ask what they look like (box.js).
  function crate(c, z) {
    const k = z / 100;
    c.scale(k, k);
    if (TE.box && TE.box.crate) return TE.box.crate(c, { glow: 0.35 });
    c.lineJoin = 'round';
    c.lineWidth = 6;
    c.strokeStyle = '#3a2412';
    for (const [y, h, col] of [[-62, 62, '#b98a54'], [-78, 20, '#dcb47e']]) {
      c.beginPath();
      c.roundRect(h > 30 ? -44 : -50, y, h > 30 ? 88 : 100, h, 5);
      c.stroke();
      c.fillStyle = TE.light.col(col, 'near');
      c.fill();
    }
    c.lineWidth = 3;
    for (const y of [-40, -20]) line(c, [[-42, y], [42, y]], 3, 'rgba(58,36,18,.6)');
  }
  // up: how much of it is out, 0 to 1. bow: how sorry it is. A hundred units are its whole length.
  function worm(c, x, y, k, up, bow, seed) {
    const sway = Math.sin(V.t * 3 + seed) * (V.calm ? 2 : 5),
      tall = 88 * up,
      P = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      P.push([Math.sin(u * 5.2) * 12 * (1 - 0.4 * u) + sway * u * u + bow * 30 * Math.pow(u, 2.2), -tall * u + bow * 34 * Math.pow(u, 3)]);
    }
    const [hx, hy] = P[10],
      skin = TE.light.col('#b4705a', 'near'),
      ink = '#43211a',
      body = more => {
        // thick at the bottom, and it comes to a point, more or less
        c.beginPath();
        for (const d of [-1, 1])
          for (let j = 0; j <= 10; j++) {
            const i = d < 0 ? j : 10 - j,
              a = P[Math.max(0, i - 1)],
              b = P[Math.min(10, i + 1)],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              w = (i === 5 || i === 4 ? 12.4 : 10.6 - i * 0.28) + more;
            c.lineTo(P[i][0] + (d * (b[1] - a[1]) * -w) / l, P[i][1] + (d * (b[0] - a[0]) * w) / l);
          }
        c.closePath();
        oval2(hx, hy, 8.6 + more);
      },
      oval2 = (x, y, r) => {
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
      };
    c.save();
    c.beginPath();
    c.rect(x - 90 * k, y - 160 * k, 180 * k, 160 * k);
    c.clip();
    c.translate(x, y);
    c.scale(k, k);
    c.lineJoin = c.lineCap = 'round';
    if (OUT.worm(c, P, bow, h => TE.light.col(h, 'near'))) return c.restore();
    body(3.6);
    c.fillStyle = ink;
    c.fill('nonzero');
    body(0);
    c.fillStyle = skin;
    c.fill('nonzero');
    line(c, [P[3], [(P[4][0] + P[3][0]) / 2, (P[4][1] + P[3][1]) / 2], P[4], P[5]], 21, TE.light.col('#d99a7d', 'near')); // it is a grown worm
    line(c, P.slice(1).map(([x, y]) => [x + 4, y]), 3.6, 'rgba(255,226,205,.5)');
    for (const [x, y] of [1, 2, 6, 7, 8].map(i => P[i])) line(c, [[x - 7, y - 1], [x, y + 1.6], [x + 7, y - 1]], 1.6, 'rgba(67,33,26,.4)');
    // two small eyes, and brows that have gone up in the middle
    const ex = hx + bow * 3,
      ey = hy + bow * 5;
    for (const d of [-1, 1]) {
      oval(c, ex + d * 4.8, ey - 1, 3.1, 3.7);
      c.fillStyle = '#fffaf0';
      c.fill();
      oval(c, ex + d * 4.4 + bow, ey + bow, 1.9, 2.3);
      c.fillStyle = '#20120a';
      c.fill();
      line(c, [[ex + d * 9, ey - 5.2], [ex + d * 2.6, ey - 8.8]], 1.9, ink);
    }
    line(c, [[ex - 3, ey + 7.4], [ex, ey + 5.8], [ex + 3, ey + 7.4]], 1.8, ink);
    c.restore();
  }

  /* ---------- the clawed frog: same again ---------- */
  // She puts up a claw: one moment. She has a look at whoever did it last. Then a light goes over the pond, from one side to the other, the way it
  // does under the lid of a photocopier, and there it is again. She was the first frog ever to be copied, so she knows how it is done.
  const AGAIN = { up: 0.18, light: 0.2, over: 1.05, down: 1.25, end: 1.6 },
    // how far across it is by then, and when it gets there
    lightOn = t => lerp(-0.12, 1.12, ramp(t, AGAIN.light, AGAIN.over)) * V.W,
    lightAt = x => lerp(AGAIN.light, AGAIN.over, (x / V.W + 0.12) / 1.24);
  // t.copy: somebody else is doing it, and all of this is only her part. Otherwise nothing has been done yet, and she copies you.
  function again(t, done) {
    const at = home('clawed'),
      { U, W } = V,
      side = at.x < W / 2 ? 1 : -1, // which claw: the one towards the middle
      who = t.copy ? home(t.kind) : null,
      o = { id: 'clawed', cast: done ? t : null, at, told: !done, n: 0, line: [], next: 0 };
    const z = at.z,
      raised = () => past(ramp(o.t, 0, AGAIN.up)) * (1 - soft(ramp(o.t, AGAIN.down, AGAIN.end - 0.05)));
    const finish = () => {
      if (o.told) return;
      o.told = true;
      done(o.n / TWENTY);
    };
    return open(
      Object.assign(o, {
        step(dt) {
          const T = o.t;
          if (passed(o, 0)) {
            stirs(at, -8);
            A.sfx('ribbit', { id: 'clawed', pan: pan(at.x) });
          }
          if (at.q && TE.giants.watch) {
            if (T < AGAIN.light) TE.giants.watch(at.q, who ? who.x : V.hero.x, who ? who.y - who.z * 0.7 : V.hero.y - V.hero.size, 0.2);
            else TE.giants.watch(at.q, lightOn(T), bank(), 0.2);
          }
          if (passed(o, AGAIN.light)) A.sfx('copier', { secs: AGAIN.over - AGAIN.light });
          // it is brighter than they are used to
          if (T > AGAIN.light && T < AGAIN.over) {
            const x = lightOn(T);
            for (const q of others()) if (Math.abs(q.x - x) < U * 0.04 && !(q.happy > 0)) q.happy = 0.2;
          }
          if (o.cast) copy(T, dt);
          if (T > AGAIN.end && (!o.cast || (o.told && !o.line.length))) o.over = true;
        },
        quit: () => (o.next = 1e9),
        close: finish,
        sky: arm,
        front(c, W, H) {
          const T = o.t;
          if (T < AGAIN.light || T > AGAIN.over) return;
          const w = U * 0.34,
            x = lightOn(T),
            a = bump(T, AGAIN.light - 0.12, AGAIN.over + 0.12);
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = (V.calm ? 0.22 : 0.62) * a;
          if (!OUT.scan(c, x, w, H, a)) c.drawImage(beam(), x - w / 2, 0, w, H);
          c.restore();
        },
        middle: c => o.line.forEach(q => q.a > 0 && ghost(c, q))
      })
    );
    // Her arm. It is a long way off, and there is some evening in between.
    function arm(c) {
      const k = raised();
      if (k <= 0.02) return;
      const L = TE.light.look(named('clawed'), 'far'),
        s = z / 100,
        hop = at.q ? at.q.hop : 0,
        wag = V.calm ? 0 : Math.sin(o.t * 11) * 2.4 * ramp(o.t, AGAIN.up, AGAIN.up + 0.1),
        P = (a, b) => [lerp(a[0], b[0], k) * side, lerp(a[1], b[1], k)],
        S = [33 * side, -42],
        E = P([48, -26], [57, -56]),
        W = P([44, -8], [55 + wag * 0.5, -92]),
        up = Math.atan2(W[1] - E[1], W[0] - E[0]);
      c.save();
      c.translate(at.x, at.y - hop);
      c.scale(s, s);
      c.lineCap = c.lineJoin = 'round';
      if (OUT.arm(c, S, [E[0] + 4 * side, E[1] + 3], W, up, 0.5 + 0.5 * k, wag * 0.012, L, s)) return c.restore();
      const limb = (w, col) => {
        c.beginPath();
        c.moveTo(...S);
        c.quadraticCurveTo(E[0] + 4 * side, E[1] + 3, ...W);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      };
      limb(19, L.ink);
      claw(c, W[0], W[1], up, 0.5 + 0.5 * k, wag * 0.012, L, () => limb(12.4, L.skin));
      c.translate(-1.6 * side, -1);
      limb(3.6, L.light);
      c.restore();
    }

    /* ---- and if there is nothing to copy ---- */
    // Twenty of you, one after another, all the way round the pond, and each has one fly.
    function copy(T, dt) {
      const h = V.hero;
      if (o.t0 === undefined && T > AGAIN.over - 0.25) {
        o.t0 = T;
        o.face = [0, 1].map(snap);
      }
      if (o.t0 !== undefined && !o.told) {
        while (o.next < TWENTY && T >= o.t0 + o.next * 0.09) {
          const u = (o.next + 1) / (TWENTY + 1),
            v = lerp(h.v, -0.02, Math.sin(u * Math.PI)),
            x = clamp(h.x - Math.sin(u * TAU) * W * 0.41, U * 0.08, W - U * 0.12),
            size = (h.size * (0.4 + 0.5 * v)) / (0.4 + 0.5 * h.v);
          o.line.push({ ...plain(), i: o.next, id: h.id, x, y: V.waterY(v), u: x / W, v, size, t: 0, a: 0, open: 0 });
          o.next++;
        }
        if (o.next >= TWENTY && T > o.t0 + TWENTY * 0.09 + 0.25) finish();
      }
      for (const q of o.line) {
        q.t += dt;
        q.a = Math.min(1, q.t / 0.06) * (1 - ramp(q.t, 0.4, 0.62));
        q.open = q.t > 0.06 && q.t < 0.36 ? 1 : 0;
        if (!q.sent && q.t > 0.06) {
          q.sent = true;
          lick(q);
        }
      }
      if (o.line.length && o.line[0].t > 0.65) o.line.shift();
    }
    function lick(q) {
      let f = null,
        bd = U * 0.75;
      for (const g of V.flies) {
        const d = Math.hypot(g.x - q.x, g.y - q.y);
        if (V.plain(g) && !g.still && d < bd) [f, bd] = [g, d];
      }
      if (!f) {
        const x = clamp(q.x + rnd(-0.1, 0.1) * U, 20, W - 20);
        f = V.newFly('fly', { x, y: Math.max(U * 0.12, q.y - rnd(0.3, 0.45) * U), grow: 0.8, look: tierFly() });
        V.flies.push(f);
      }
      f.held = true;
      V.shoot(q, f, {
        w: 0.95,
        quiet: true,
        onHit(g) {
          V.stick(g, f);
          V.smack(f.x, f.y, f.size * 0.5);
          A.sfx('tally', { n: Math.floor(o.n * 0.75) });
          o.n++;
        }
      });
    }
    // You, twice: with your mouth shut, and with it open. In black and white.
    function snap(open) {
      const h = V.hero,
        tall = h.hats.reduce((n, id) => n + (HAT_TALL[id] || 24), 0),
        k = (Math.max(60, h.size * 0.8) * V.dpr) / 100,
        [me, cv] = [0, 0].map(() => canvas(240 * k, (170 + tall) * k)),
        P = { look: { x: 0, y: -0.7 }, open, strike: open, aim: 0, out: !!open, hats: h.hats, warts: h.warts, t: V.t };
      if (OUT.on) return OUT.snap(h, tall, P);
      drawToad(me.getContext('2d'), TE.variants.of(h), 120 * k, (130 + tall) * k, 100 * k, P, 1, 'hero', 1);
      const c = cv.getContext('2d');
      c.drawImage(me, 0, 0);
      c.globalCompositeOperation = 'color';
      c.globalAlpha = 0.92;
      c.fillStyle = '#93a39c';
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 0.2; // there was not much ink left
      c.fillStyle = '#f2fbf5';
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(me, 0, 0);
      return { cv, tall };
    }
    function ghost(c, q) {
      if (OUT.ghost(c, q, o.face)) return;
      const { cv, tall } = o.face[q.open],
        k = (q.size / 100) * (0.94 + 0.06 * Math.min(1, q.t / 0.08));
      c.globalAlpha = 0.94 * q.a;
      oval(c, q.x, q.y + 1.5 * k, 62 * k, 9 * k); // they have not brought a leaf
      c.fillStyle = 'rgba(4,38,44,.34)';
      c.fill();
      c.drawImage(cv, q.x - 120 * k, q.y - (130 + tall) * k, 240 * k, (170 + tall) * k);
      c.globalAlpha = 1;
    }
  }
  // Four long fingers, and what she is called after. x, y: her wrist. a: which way it points. open: how far. then(): what is painted between
  // the outline and the rest of it.
  function claw(c, x, y, a, open, wag, L, then) {
    const F = [-0.8, -0.27, 0.25, 0.76].map((b, i) => {
        const k = a + (b + wag * i) * open,
          n = [17, 21, 21, 17][i];
        return [x + Math.cos(k) * n, y + Math.sin(k) * n, k];
      }),
      fingers = (w, col) => {
        c.beginPath();
        for (const f of F) {
          c.moveTo(x, y);
          c.lineTo(f[0], f[1]);
        }
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      };
    c.lineCap = c.lineJoin = 'round';
    fingers(9.6, L.ink);
    c.fillStyle = '#1d211b';
    for (const [fx, fy, k] of F) {
      c.beginPath();
      c.moveTo(fx + Math.cos(k + 1.5) * 3.4, fy + Math.sin(k + 1.5) * 3.4);
      c.lineTo(fx + Math.cos(k) * 9, fy + Math.sin(k) * 9);
      c.lineTo(fx + Math.cos(k - 1.5) * 3.4, fy + Math.sin(k - 1.5) * 3.4);
      c.closePath();
      c.fill();
    }
    if (then) then();
    fingers(4.6, L.skin);
  }
  const TWENTY = 20,
    // what scene.js wants to know about anybody who has a tongue
    plain = () => {
      const q = { rise: 1, seed: 1, lick: null, look: { x: 0, y: -0.6 }, aim: { x: 0, y: -0.6 } };
      for (const k of ['dx', 'dip', 'dropY', 'hop', 'lean', 'sq', 'sqv', 'busy', 'gulp', 'gape', 'aimed']) q[k] = 0;
      return q;
    };
  // What goes over: bright in the middle, and a hard edge in front. Painted once.
  let bar = null;
  TE.lost.on(() => (bar = null));
  function beam() {
    if (bar) return bar;
    bar = canvas(128, 2);
    const c = bar.getContext('2d'),
      g = c.createLinearGradient(0, 0, 128, 0);
    for (const [at, a] of [[0, 0], [0.4, 0.16], [0.6, 0.42], [0.66, 1], [0.76, 1], [0.79, 0.3], [1, 0]]) g.addColorStop(at, `rgba(222,255,236,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 2);
    return bar;
  }
  // Whenever somebody else starts because she has asked for it, this is her side of it.
  let asked = null,
    game = null;
  V.join('step', () => {
    if (game !== TE.game && TE.game) {
      game = TE.game;
      game.on('cast', t => t.copy && !t.auto && (asked = t));
    }
    if (!asked) return;
    const now = TE.acts.now; // if there is a queue, she waits for her turn in it
    if (now !== undefined && now !== asked && !asked.done) return;
    if (!asked.done && !shut()) again(asked);
    asked = null;
  });

  /* ---------- small ones ---------- */
  // What a hundred of them do now and then, a second or two of it, and nobody has to do anything. o: { id, step(dt) ... }, like the large ones.
  // Whoever is up there goes round once, one after another. If there is nobody, three of them come over together, for this.
  function looping() {
    const { U, H } = V,
      d = Math.random() < 0.5 ? 1 : -1,
      top = (V.hudH + U * 0.16) / H,
      one = i => ({ ...plain(), id: 'flying', d, t: 0.02 - 0.15 * i, y0: top + 0.035 * i, size: U * 0.09, life: 3, open: 0 }),
      up = V.gliders.filter(q => q.t > 0.12 && q.t < 0.75 && !q.loop),
      list = up.length ? up.slice(0, 3) : [0, 1, 2].map(one),
      from = up.length ? 0.1 : 0.9,
      o = { id: 'three' };
    if (shows.some(o => o.id === 'flying')) return; // they have something better to do
    if (!up.length) V.gliders.push(...list);
    A.sfx('leap', { v: 0.3 });
    open(
      Object.assign(o, {
        step() {
          list.forEach((q, i) => {
            const k = ramp(o.t, from + i * 0.34, from + 0.7 + i * 0.34),
              a = soft(k) * TAU,
              r = U * 0.085;
            q.loop = V.calm || k <= 0 || k >= 1 ? null : { x: q.d * Math.sin(a) * r, y: (Math.cos(a) - 1) * r, turn: -q.d * a };
            if (k <= 0 || q.fed === o) return;
            // there is always a fly about, up there
            q.fed = o;
            q.open = 1;
            const f = V.flies.find(f => V.plain(f) && !f.still && Math.hypot(f.x - q.x, f.y - q.y) < U * 0.3);
            if (!f) return;
            f.dead = true;
            V.smack(f.x, f.y, f.size * 0.5);
            A.sfx('bead', { i: i * 2 + 2, pan: pan(f.x) });
          });
          if (o.t > from + 1.7) o.over = true;
        }
      })
    );
  }
  const idle = id => V.toads.filter(q => q.id === id && !q.up && !q.on && !q.home && !q.away && !q.dropY && !q.show);
  // It has found something down there, and nobody else has asked for it.
  function molehill() {
    const q = pick(idle('purple'));
    if (!q) return;
    const { U } = V,
      s = (U * 0.075) / 100,
      x = clamp(q.x + (q.x < V.W / 2 ? 1 : -1) * q.size * 0.72, U * 0.12, V.W - U * 0.14),
      hill = lumpOf(2, ''),
      o = { id: 'molehill', out: 0 };
    V.purpleUp = Math.max(V.purpleUp, 1.9);
    open(
      Object.assign(o, {
        step() {
          if (passed(o, 0.35)) A.sfx('mudup', { n: 1, v: 0.5, pan: pan(x) });
          if (passed(o, 1)) {
            A.sfx('mudopen', { v: 0.5, pan: pan(x) });
            for (let i = 0; i < 3 && V.flies.length < 56 && !V.noFlies; i++) {
              const f = V.newFly('fly', { x: x + (i - 1) * 8 * s, y: q.y - 30 * s, grow: 0.3, look: tierFly() });
              f.vx = (i - 1) * 0.3 * U;
              f.vy = -U * rnd(1.4, 2);
              V.flies.push(f);
            }
          }
          if (o.t > 1.75) o.over = true;
        },
        among: () => [
          {
            v: q.v + 0.002,
            draw(c) {
              const k = o.t < 1 ? past(ramp(o.t, 0.35, 0.6)) : 1 - 0.7 * eOut(ramp(o.t, 1, 1.12)) - 0.3 * soft(ramp(o.t, 1.4, 1.75));
              if (k <= 0.02) return;
              c.save();
              c.translate(x, q.y + 3 * s);
              c.scale(1 + 0.3 * (1 - k) * (o.t > 1 ? 1 : 0), k * (1 + 0.05 * bump(o.t, 0.7, 0.98) * Math.sin(o.t * 60)));
              print(c, ...hill, s, LUMP);
              c.restore();
            }
          }
        ]
      })
    );
  }
  // A pebble, by its own standards.
  function pebble() {
    const q = pick(idle('goliath'));
    if (!q) return;
    const { U } = V,
      d = q.x < V.W / 2 ? 1 : -1,
      r = U * 0.017,
      v = clamp(q.v + 0.05, 0, 0.9),
      m = V.mouthOf(q),
      G0 = U * 1.7,
      T = [0.42, 0.34, 0.28, 0.23, 0.19],
      o = { id: 'pebble', n: 0, x: m.x, h: V.waterY(v) - m.y, left: 0.22, from: m.x, h0: 0 };
    q.sqv = -6;
    q.busy = 0.42;
    A.sfx('hurl', { v: 0.35, pan: pan(q.x) });
    const land = () => V.waterY(v),
      go = () => Object.assign(o, { from: o.x, h0: o.h, up: (G0 * T[o.n]) / 2 - o.h / T[o.n], left: o.t });
    open(
      Object.assign(o, {
        step() {
          if (o.t < 0.22) return;
          if (passed(o, 0.22)) go();
          if (o.gone) {
            if (o.t > o.gone + 0.3) o.over = true;
            return;
          }
          const s = o.t - o.left;
          o.x = o.from + d * U * 0.42 * Math.min(s, T[o.n]);
          o.h = Math.max(0, o.h0 + o.up * s - (G0 * s * s) / 2);
          if (s < T[o.n]) return;
          V.ripple(o.x, land(), U * 0.03);
          spatter(o.x, land(), r, 3, 0.42);
          o.h = 0;
          if (++o.n >= T.length) {
            o.gone = o.t;
            return A.sfx('blub', { f: 330, pan: pan(o.x) });
          }
          A.sfx('skip', { n: o.n, v: 0.4, pan: pan(o.x) });
          go();
        },
        among: () => (o.gone || o.t < 0.22 ? [] : [{ v, draw: c => stone(c, o.x, land() - o.h - r * 0.36, r, o.t * 19, 0) }])
      })
    );
  }
  // One of them does something, and then another one does exactly that.
  function echo() {
    const [a, b] = idle('clawed');
    for (const [q, wait] of [[a, 0], [b, 0.5]])
      if (q)
        V.after(wait, () => {
          V.hop(q, 0.9);
          q.tips = V.t;
          A.sfx('ribbit', { id: 'clawed', deg: 4, pan: pan(q.x) });
        });
  }

  /* ---------- for the buttons ---------- */
  // Each in a circle of radius r, in plain colours.
  function outlined(c, w, col, path) {
    c.lineCap = c.lineJoin = 'round';
    for (const [k, s] of [[w * 2.4, INK], [w, col]]) {
      path();
      c.lineWidth = k;
      c.strokeStyle = s;
      c.stroke();
    }
  }
  const ICON = {
    flying(c, r) {
      for (const x of [-0.34, 0.03, 0.4])
        outlined(c, r * 0.075, CREAM, () => {
          c.beginPath();
          c.moveTo(r * (x - 0.1), -r * (0.84 - Math.abs(x) * 0.2));
          c.quadraticCurveTo(r * (x + 0.04), -r * 0.68, r * (x - 0.04), -r * 0.52);
        });
      drawToad(c, 'flying', 0, r * 0.5, r * 0.76, { look: { x: 0, y: 0.5 }, open: 0.5 }, 2);
    },
    purple(c, r) {
      c.save();
      c.scale(r / 74, r / 74);
      c.translate(0, 38);
      lump(c, 1, '?');
      c.restore();
    },
    goliath(c, r) {
      const hops = [[-0.8, 0.5], [-0.3, 0.5], [0.16, 0.5]];
      for (const [x, k] of [[-0.3, 0.3], [0.16, 0.24]])
        outlined(c, r * 0.05, '#e8fbf2', () => {
          c.beginPath();
          c.ellipse(r * x, r * 0.56, r * k, r * k * 0.34, 0, 0, TAU);
        });
      outlined(c, r * 0.07, CREAM, () => {
        c.beginPath();
        c.moveTo(r * hops[0][0], r * 0.05);
        c.quadraticCurveTo(-r * 0.5, -r * 0.1, r * hops[1][0], r * hops[1][1]);
        c.quadraticCurveTo(-r * 0.08, -r * 0.32, r * hops[2][0], r * hops[2][1]);
        c.quadraticCurveTo(r * 0.24, r * 0.1, r * 0.34, -r * 0.02);
      });
      stone(c, r * 0.38, -r * 0.28, r * 0.42, 0.4, -0.3);
    },
    clawed(c, r) {
      const L = LOOKS.clawed;
      for (const [x, y, k] of [[0.26, -0.02, LOOKS[copied('clawed')]], [-0.2, 0.2, L]]) {
        c.save();
        c.translate(r * x, r * y);
        c.scale(r / 42, r / 42);
        const limb = (w, col) => line(c, [[2, 19], [1, 9], [0, 0]], w, col);
        limb(19, k.ink);
        claw(c, 0, 0, -Math.PI / 2, 1, 0, k, () => limb(12, k.skin));
        c.restore();
      }
    }
  };

  /* ---------- here they are ---------- */
  TE.acts.add('giga.flying', { cast: flying, small: looping, icon: ICON.flying });
  TE.acts.add('giga.purple', { cast: digging, small: molehill, icon: ICON.purple });
  TE.acts.add('giga.goliath', { cast: skimming, small: pebble, icon: ICON.goliath });
  TE.acts.add('giga.clawed', { cast: again, small: echo, icon: ICON.clawed });
  TE.acts.c = { shows }; // what is going on, for the test bench

  /* ---------- what it sounds like ---------- */
  const { tone, hiss, hit, grit, rattle, hz, degree, out: panned } = A.kit,
    deg = d => degree(d, A.state.night > 0.5);
  Object.assign(A.SFX, {
    // Up, and gone.
    leap(d, t, o) {
      const v = o.v || 1;
      hiss(d, t, 0.4, 0.5 * v, 300, 2600, 0.8);
      tone(d, t, 'sine', [[0, 120], [0.3, 460]], [[0.02, 0.2 * v], [0.34, 0]]);
    },
    // Wind, in something the size of a tablecloth. They overlap, so it is one long sound.
    sail(d, t, o) {
      const v = o.v || 0.5;
      grit(d, t, { f: 230 + 200 * v, f1: 380 + 420 * v, q: 0.6, a: 130, h: 70, d: 270, l: 0.07 + 0.25 * v * v });
    },
    // A stone, off the top of the water. n: which time that was, 1 to 7, and each is a note higher. neat: somebody meant it.
    skip(d, t, o) {
      const n = o.n || 1,
        f = hz(deg(4 + n) + 24),
        v = (o.neat ? 1.35 : 1.05) * (o.v || 1);
      // on ice it is what a lake says when you do this to it
      if (o.of === 'ice') tone(d, t, 'sine', [[0, 2600 + n * 200], [0.03, 900 + n * 60], [0.2, 240]], [[0.002, 0.3 * v], [0.24, 0]]);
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
      for (let i = 0; i < 4; i++)
        tone(d, t + 0.34 + i * 0.13, 'sine', [[0, 300 + i * 70], [0.05, 620 + i * 90]], [[0.008, 0.09 - i * 0.015], [0.07, 0]]);
    },
    // One more lump. Each of the three is a little higher than the last.
    mudup(d, t, o) {
      const f = hz(deg(1 + (o.n || 1)) + 12),
        v = o.v || 1;
      tone(d, t, 'sine', [[0, f * 0.5], [0.07, f * 1.1], [0.12, f]], [[0.01, 0.4 * v], [0.16, 0]]);
      hiss(d, t, 0.14, 0.3 * v, 700, 240, 0.8);
    },
    mudcrack(d, t, o) {
      for (let i = 0; i < 4; i++) hiss(d, t + i * 0.036, 0.034, (0.6 + i * 0.2) * (o.v || 1), 1900 - i * 260, 700, 0.8);
    },
    mudopen(d, t, o) {
      hiss(d, t, 0.2, 0.42 * (o.v || 1), 620, 170, 0.7);
      tone(d, t, 'sine', [[0, 190], [0.1, 90]], [[0.004, 0.36 * (o.v || 1)], [0.16, 0]]);
    },
    // Three things that are good news,
    mudflies(d, t) {
      A.SFX.mudopen(d, t, {});
      for (let i = 0; i < 9; i++)
        hit(panned(d, Math.sin(i * 2) * 0.6, t), t + 0.02 + i * 0.03, { type: 'triangle', f: hz(deg(5 + i) + 24), a: 2, d: 210, l: 0.12 });
    },
    mudodd(d, t) {
      A.SFX.mudopen(d, t, {});
      [5, 8, 10].forEach((n, i) => hit(d, t + 0.05 + i * 0.09, { type: 'triangle', f: hz(deg(n) + 24), a: 3, d: 420, l: 0.15 }));
    },
    mudbox(d, t) {
      A.SFX.mudopen(d, t, {});
      for (const at of [0.09, 0.36, 0.55]) hit(d, t + at, { type: 'triangle', f: [[0, 520], [14, 330]], a: 1, d: 70, l: 0.3 - at * 0.3 });
      [3, 5, 7].forEach((n, i) => hit(d, t + 0.14 + i * 0.05, { type: 'triangle', f: hz(deg(n) + 24), a: 3, d: 500, l: 0.11 }));
    },
    // and one that is not.
    mudworm(d, t) {
      A.SFX.mudopen(d, t, {});
      tone(d, t + 0.12, 'triangle', [[0, hz(deg(5) + 12)], [0.16, hz(deg(4) + 12)], [0.4, hz(deg(2) + 12)]], [[0.02, 0.16], [0.3, 0.1], [0.45, 0]]);
    },
    worm(d, t) {
      for (const [at, n] of [[0, 9], [0.13, 7]]) {
        const f = hz(deg(n) + 36);
        tone(d, t + at, 'sine', [[0, f], [0.09, f * 0.86]], [[0.01, 0.07], [0.12, 0]]);
      }
    },
    // A motor, a light, and something that slides. Clunk at both ends.
    copier(d, t, o) {
      const s = o.secs || 0.85;
      for (const at of [0, s]) {
        hit(d, t + at, { type: 'triangle', f: [[0, 190], [18, 92]], a: 1, d: 70, l: 0.34 });
        grit(d, t + at, { f: 1500, f1: 600, q: 0.9, a: 1, d: 34, l: 0.3 });
      }
      const motor = [[0, hz(deg(0) + 12)], [s * 0.5, hz(deg(1) + 12)], [s, hz(deg(0) + 12)]];
      tone(d, t + 0.05, 'sawtooth', motor, [[0.06, 0.075], [s - 0.1, 0.075], [s, 0]], { type: 'lowpass', f: 700, q: 2 });
      hiss(d, t + 0.04, s, 0.13, 1400, 3200, 1.4);
      tone(d, t + 0.05, 'sine', [[0, hz(deg(5) + 24)], [s, hz(deg(7) + 24)]], [[0.1, 0.05], [s * 0.8, 0.05], [s, 0]]);
    },
    // Somebody very heavy, getting up.
    heave(d, t) {
      rattle(d, t, hz(4), { dur: 0.34, rate: 38, from: 0.8, to: 1.15, level: 0.7, floor: 0.3, mouth: [[240, 2, 1], [620, 4, 0.35]] });
    },
    hurl(d, t, o) {
      const v = o.v || 1;
      hiss(d, t, 0.3, 0.6 * v, 500, 2200, 0.8);
      rattle(d, t, hz(7), { dur: 0.16, rate: 50, from: 1.2, to: 0.8, level: 0.8 * v, floor: 0.3, mouth: [[300, 2, 1], [800, 4, 0.4]] });
    },
    // All of it, flat on the water.
    belly(d, t) {
      hiss(d, t, 0.05, 1, 3200, 900, 0.6);
      hiss(d, t + 0.012, 0.55, 0.55, 1300, 260, 0.6);
      hiss(d, t + 0.1, 0.9, 0.16, 3000, 800, 0.8);
      tone(d, t, 'sine', [[0, 150], [0.05, 74], [0.3, 40]], [[0.004, 0.68], [0.12, 0.34], [0.4, 0]]);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
