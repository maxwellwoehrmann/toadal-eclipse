/* Toadal Eclipse: between two lives.
   One evening, told in order. The light goes, everybody looks at you, you lay all of it on the water in two long strings, and they
   shut their eyes, the furthest first, and Gerald, and you. After that there is an egg with a small light of its own, and it takes
   three taps to make a morning.
   The rules change twice, once in the dark and once at the landing, and at no other time. So whoever walks away in the middle comes
   back to a whole toad or to a whole egg, and never to half of either. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { oval, mix, alpha, seeded, TAU } = TE.draw,
    { LOOKS, tall, at: whereOn } = TE.toads;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => soft(clamp((t - a) / (b - a), 0, 1)),
    eOut = t => 1 - Math.pow(1 - t, 3),
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  const DARK = '#04141a',
    NIGHT = 0.76, // the hour at which an egg waits
    WARMER = [NIGHT, 0.865, 0.895], // and what each tap does to it
    DAWN = 1.02;
  const L = (TE.lives = { on: false, fast: false, farewell, hatch, hurry }); // fast: everything at once, for the tests
  let bye = null, // the life that is ending
    out = null; // the one that is coming out

  /* ---------- while it lasts ---------- */
  const cls = (name, on) => $('#game').classList.toggle(name, on),
    away = on => {
      for (const n of [$('#bank'), ...$('#pond').children]) if (n.id !== 'scene') n.inert = on;
    };
  // Nothing can be bought and nothing can be caught, not with the keyboard either.
  function hold(on) {
    L.on = on;
    cls('between', on);
    away(on);
  }
  // How long the bank and the buttons take to fade.
  const dusk = secs => $('#game').style.setProperty('--dusk', secs + 's');
  // You know how it goes: what is left of it takes a fifth of a second.
  function hurry() {
    const q = bye || out;
    if (!q || q.t < q.deaf || q.fast) return;
    q.fast = true;
    q.rate = Math.max(q.rate, (q.end - q.t) / 0.2);
    dusk(0.08);
  }
  addEventListener('pointerdown', () => L.on && hurry(), true);
  addEventListener(
    'keydown',
    e => {
      if (!L.on || e.ctrlKey || e.metaKey || e.altKey || /^(Tab|Shift|F\d+)$/.test(e.key)) return;
      e.stopImmediatePropagation();
      if (e.code === 'Space' || e.key === 'Enter') e.preventDefault();
      if (!e.repeat) hurry();
    },
    true
  );
  const sfx = (name, o) => TE.audio.sfx(name, o);

  // The dark goes in front of everything there is, so it only joins in when everybody else already has.
  let drawn = false;
  function curtain() {
    if (drawn) return;
    drawn = true;
    V.join('top', (...a) => {
      drawBye(...a);
      wake(...a);
    });
  }

  /* ---------- goodbye ---------- */
  // n: how much spawn. dark: what happens when nobody can see.
  function farewell(n, dark) {
    if (L.on) return;
    if (L.fast) return dark();
    const S = TE.game.state,
      M = TE.moments,
      gerald = V.toads.find(q => q.name === 'Gerald'),
      giants = TE.giants.bed(), // who are the furthest away, and the first to go
      rest = [...giants, ...V.toads.filter(q => q !== gerald).sort((a, b) => a.v - b.v)],
      gap = Math.min(0.09, 0.46 / Math.max(1, rest.length - 1)),
      shut = 1.42,
      last = rest.length ? shut + gap * (rest.length - 1) + 0.08 : shut - 0.2,
      rate = S.life.metas < 2 ? 1 : 2.3, // from the third life on it is told at more than twice the speed
      B = (bye = { t: 0, n, dark, rate, deaf: 0.3, said: 0, kick: 0, left: 1, ticks: 0, look: { ...V.hero.look }, now: null, giants });
    curtain();
    hold(true);
    dusk(rate > 1 ? 0.2 : 0.45);
    B.lay = [0.16, 1.3];
    B.gloom = [0.76, 1.46];
    B.beds = rest.map((q, i) => [q, shut + gap * i]);
    if (gerald) B.beds.push([gerald, last + 0.28]); // he said he would wait
    B.you = last + (gerald ? 0.68 : 0.3);
    B.gone = B.you + 0.38;
    // The second time, and only then, he has one more look when he thinks that you are asleep.
    if (gerald && S.life.metas === 1) {
      B.peek = [gerald, B.gone + 0.06];
      B.gone += 0.56;
    }
    B.end = B.gone + 0.44;
    for (const [q, t] of B.beds) {
      q.bed = t;
      q.wake = Math.random() * 0.22;
    }
    V.letGo();
    if (V.whip) V.reel(V.whip);
    V.leaving = V.noFlies = true;
    V.covered = () => B.t >= B.gloom[1]; // there is nothing to paint in the dark
    V.lookAt = whereOn(V.hero, 'face');
    for (const q of [...giants, ...V.toads]) q.thinkIn = q.wake;
    V.bg.travel(NIGHT, 1150 / rate);
    if (M.now && !M.now.go) M.now.go = M.now.t; // something large was being licked. It can go home first
    for (const q of M.next.splice(0)) delete V.coming[q.mark.id]; // it is a souvenir already, only nobody has seen it fall
    TE.ui.hush();
    count(true);
  }
  // The counter is told that there are fewer flies than there are. Nothing is taken until it is dark.
  let roll = null;
  function count(on) {
    const U = TE.ui;
    if (!on) {
      if (roll) U.roll = roll;
      roll = null;
    } else if (!roll) {
      roll = U.roll;
      U.roll = dt => {
        const S = TE.game.state,
          all = S.flies;
        S.flies = Math.floor(all * bye.left);
        try {
          roll(dt);
        } finally {
          S.flies = all;
        }
      };
    }
  }
  function stepBye(dt) {
    const B = bye,
      was = B.t,
      q = V.hero,
      quiet = B.fast;
    B.t = Math.min(B.end, B.t + dt * B.rate);
    const t = B.t,
      past = at => was < at && t >= at;
    B.kick = Math.max(0, B.kick - dt * 8);
    if (t < B.gone) {
      TE.audio.state.hush = Math.max(TE.audio.state.hush || 0, ramp(t, 0, 0.5));
      // laid in a dozen goes, each a little higher than the last
      const k = ramp(t, ...B.lay);
      B.laid = k;
      B.left = 1 - ramp(t, 0.14, 1.12);
      const said = Math.ceil(k * 12 - 0.001);
      if (said > B.said) {
        B.said = said;
        B.kick = 1;
        if (!V.calm) q.sqv += 2.6;
        V.ripple(q.x, q.y + q.size * 0.05, q.size * 0.62);
        if (!quiet) sfx('spawn', { i: said - 1 });
      }
      if (past(1.16)) cls('dark', true); // the count has got down to nothing, and that is the last thing to go out
      // and to bed
      let now = null;
      B.beds.forEach(([o, at], i) => {
        if (t >= at - 0.12 && t < at + 0.16) now = o;
        if (!past(at) || quiet) return;
        const n = Math.floor((i * 12) / Math.max(12, B.beds.length));
        if (i && n < B.ticks) return;
        B.ticks = n + 1;
        sfx('shuteye', { i: Math.min(n, 11), last: o.name === 'Gerald', pan: o.u * 1.4 - 0.7 });
      });
      if (now) B.now = now;
      if (past(B.you)) sfx('sigh');
      if (B.peek && past(B.peek[1]) && !quiet) sfx('shuteye', { i: 9 });
      // you look at whoever is going, and then straight ahead
      const w = t > B.gloom[0] && B.now && t < B.you - 0.16 ? V.where(B.now) : null,
        dx = w ? w.x - q.x : 0,
        dy = w ? whereOn(B.now, 'gaze', w).y - whereOn(q, 'gaze', q, 5).y : 0,
        m = Math.hypot(dx, dy) || 1,
        e = 1 - Math.exp(-dt * B.rate * 16);
      B.look.x += ((w ? dx / m : 0) - B.look.x) * e;
      B.look.y += ((w ? dy / m : t < B.lay[1] && t > B.lay[0] ? 0.5 : 0) - B.look.y) * e;
    }
    if (past(B.gone) || (t >= B.gone && !B.done)) {
      B.done = true;
      V.leaving = V.noFlies = false;
      V.lookAt = V.covered = null;
      away(false); // the panel wants to be read out
      count(false);
      B.dark();
      TE.ui.update(0); // or the buttons of the old life would be there for a moment when the light comes back
      if (V.egg) {
        V.egg.rate = B.fast ? 9 : B.rate;
        if (B.fast) V.egg.deaf = 1.3; // somebody is tapping to get on with it, and does not mean the egg
      }
      else V.bg.travel(null, 600);
      cls('dark', false);
      sfx('eggshine');
    }
    if (t >= B.end) {
      bye = null;
      hold(false);
    }
  }
  // How far down somebody's eyelids are, 0 to 1.
  const lidOf = q => {
    const t = bye.t,
      own = LOOKS[q.id].eye.lid;
    if (q.hero) return t > bye.you ? ramp(t, bye.you, bye.you + 0.32) : lerp(own, own * 0.25, ramp(t, bye.lay[1] - 0.3, bye.lay[1]));
    return t > q.bed ? ramp(t, q.bed, q.bed + 0.12) : own * (1 - ramp(t, q.wake, q.wake + 0.2));
  };
  V.join('pose', (q, pose) => {
    if (!bye || bye.done) return;
    pose.awake = true;
    pose.puff = 0;
    pose.blink = lidOf(q);
    if (q.hero) pose.look = bye.look;
  });

  /* ---------- two long strings ---------- */
  // A clear ribbon with two rows of black beads in it, wound about among the lily pads, the way toads do it. [across, down the water]
  const WAY = [
    [
      ...[[0.49, 0.73], [0.44, 0.89], [0.34, 0.955], [0.22, 0.92], [0.17, 0.82], [0.25, 0.72], [0.34, 0.64], [0.33, 0.55], [0.22, 0.5]],
      ...[[0.1, 0.52], [0.04, 0.45], [0.1, 0.36], [0.22, 0.36], [0.33, 0.33], [0.35, 0.25], [0.27, 0.19], [0.16, 0.2], [0.09, 0.14]],
      ...[[0.15, 0.08], [0.27, 0.07], [0.36, 0.02]]
    ],
    [
      ...[[0.51, 0.73], [0.57, 0.92], [0.68, 0.99], [0.8, 0.96], [0.88, 0.87], [0.82, 0.78], [0.71, 0.72], [0.66, 0.62], [0.72, 0.54]],
      ...[[0.84, 0.54], [0.95, 0.49], [0.97, 0.4], [0.87, 0.35], [0.74, 0.37], [0.66, 0.31], [0.69, 0.22], [0.81, 0.2], [0.92, 0.17]],
      ...[[0.9, 0.1], [0.78, 0.09], [0.68, 0.05], [0.7, 0]]
    ]
  ];
  const strings = { cv: null, key: '', done: 0, beads: [] },
    which = () => TE.game.state.life.metas - (V.egg ? 1 : 0); // whose they are: no two lives lay them quite alike
  // Where the beads go, all the way along, close together far off and wider apart near to. Worked out once for each size of pond.
  function thread(way, one) {
    const W = V.W,
      U = V.U,
      life = which(),
      r = seeded(life * 31 + one * 7 + 5),
      pond = TE.game.state.pond,
      small = (TE.backdrop.ART[pond] || {}).pool, // not every pond is water from side to side
      room = (small ? 0.8 : 1) * (life % 2 ? -1 : 1),
      P = way.map(([u, v], i) => {
        const j = i && life ? 0.045 : 0;
        v += (r() - 0.5) * j;
        return [(0.5 + (u - 0.5 + (r() - 0.5) * j) * room) * W, V.waterY(v), v];
      }),
      list = [];
    let left = 0,
      px = P[0][0],
      py = P[0][1];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)],
        b = P[i],
        d = P[i + 1],
        e = P[Math.min(P.length - 1, i + 2)];
      for (let j = 1; j <= 40; j++) {
        const t = j / 40,
          f = k =>
            b[k] +
            0.5 * t * (d[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k] + t * (3 * (b[k] - d[k]) + e[k] - a[k]))),
          x = f(0),
          y = f(1),
          w = U * 0.027 * (0.34 + 0.66 * clamp(f(2), 0, 1)),
          len = Math.hypot(x - px, y - py);
        left += len;
        if (left >= w * 0.42) {
          const m = len || 1;
          list.push([x, y, w, -(y - py) / m, (x - px) / m]);
          left = 0;
        }
        px = x;
        py = y;
      }
    }
    return list;
  }
  // k: how much of it there is. Only the new part is painted in each frame.
  const head = () => V.waterY(0) - V.U * 0.06; // nothing of it is higher up than this
  function lay(k) {
    const Z = strings,
      top = head(),
      key = [V.W, V.H, V.dpr, TE.game.state.pond, which(), TE.paperLives.on].join();
    if (!Z.cv) Z.cv = document.createElement('canvas');
    if (Z.key !== key || k < Z.done) {
      Z.key = key;
      Z.done = 0;
      Object.assign(Z, { top, h: V.H, dpr: V.dpr });
      Z.cv.width = Math.ceil(V.W * V.dpr);
      Z.cv.height = Math.ceil((V.H - top) * V.dpr);
      Z.beads = WAY.map(thread);
    }
    if (k <= Z.done) return Z;
    const c = Z.cv.getContext('2d');
    c.setTransform(V.dpr, 0, 0, V.dpr, 0, -top * V.dpr);
    c.lineCap = 'round';
    for (const list of Z.beads) {
      const a = Math.floor(Z.done * list.length),
        b = Math.min(list.length, Math.ceil(k * list.length));
      if (b - a < 1 || b < 2 || TE.paperLives.string(c, list, a, b)) continue;
      // the inside starts a little further back than the outside, so that no joins can be seen
      for (const [back, w, col] of [
        [1, 1, '#f0faf4'],
        [4, 0.76, '#b5dacd']
      ])
        for (let i = Math.max(1, a - back + 1); i < b; i++) {
          c.beginPath();
          c.moveTo(list[i - 1][0], list[i - 1][1]);
          c.lineTo(list[i][0], list[i][1]);
          c.lineWidth = list[i][2] * w;
          c.strokeStyle = col;
          c.stroke();
        }
      c.beginPath();
      for (let i = Math.max(0, a - 6); i < b; i++) {
        const [x, y, w, nx, ny] = list[i],
          side = i % 2 ? w * 0.2 : -w * 0.2;
        c.moveTo(x + nx * side + w * 0.17, y + ny * side);
        c.arc(x + nx * side, y + ny * side, w * 0.17, 0, TAU);
      }
      c.fillStyle = '#16231c';
      c.fill();
    }
    Z.done = k;
    return Z;
  }
  // It lies on the water, so it goes where the water goes (the same strips as in backdrop.js). If the pond has changed size since it
  // was painted, it is stretched with the pond.
  function drawStrings(c, W, H, a) {
    const Z = strings;
    if (!Z.cv || a <= 0 || TE.paperLives.strings(c, Z, W, H, a)) return;
    const N = 24,
      A = V.calm ? 0.3 : 1,
      edge = (h, top) => i => (i ? h * V.hz + 3 + h * (1 - V.hz) * Math.pow(i / N, 1.5) : top),
      to = edge(H, head()),
      from = edge(Z.h, Z.top);
    c.globalAlpha = a;
    for (let i = 0; i < N; i++) {
      const m = (0.6 + (i / N) * 4.4) * A,
        sy = (from(i) - Z.top) * Z.dpr,
        sh = Math.min((from(i + 1) - from(i)) * Z.dpr + 1, Z.cv.height - sy);
      if (sh > 0) c.drawImage(Z.cv, 0, sy, Z.cv.width, sh, Math.sin(V.t * 1.1 + i * 1.7) * m - m, to(i), W + m * 2, to(i + 1) - to(i) + 1);
    }
    c.globalAlpha = 1;
  }

  /* ---------- only eyes ---------- */
  let shine = null;
  const spot = (w, h, stops) => {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d');
    c.scale(1, h / w);
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (const [k, col] of stops) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    return cv;
  };
  // k: how dark it is, so how much of them can be seen by themselves.
  function eyes(c, q, k) {
    const P = bye.peek && bye.peek[0] === q && bye.t > bye.peek[1] ? bye.t - bye.peek[1] : 0,
      lid = P ? 1 - 0.62 * ramp(P, 0, 0.1) * (1 - ramp(P, 0.3, 0.4)) : lidOf(q);
    if ((lid > 0.99 && !TE.paperLives.on) || q.gone || q.hidden) return;
    if (TE.paperLives.eyes(c, q, q.hero ? bye.look : q.look, lid, k, !!P)) return;
    const base = LOOKS[q.id],
      E = base.eye,
      dim = f => mix(base[f], DARK, 0.86),
      K = {
        ...base,
        skin: dim('skin'),
        light: dim('skin'),
        ink: mix(base.ink, DARK, 0.7),
        eye: E.pupil === 'none' ? { ...E, r: Math.max(E.r, 5.5), iris: '#a5ddcf', pupil: 'round' } : { ...E, iris: mix(E.iris, '#ffd34d', 0.16) }
      },
      at = V.where(q),
      z = q.size / 100,
      sq = clamp(q.sq + q.breath, -1, 1);
    c.save();
    c.translate(at.x, at.y);
    c.scale(z * (1 + sq * 0.16), z * (1 - sq * 0.2));
    if (!shine) shine = spot(64, 64, [[0, 'rgba(255,238,170,.5)'], [0.45, 'rgba(255,232,150,.14)'], [1, 'rgba(255,232,150,0)']]);
    for (const d of P ? [1] : [-1, 1]) {
      const r = K.eye.r * 3.1,
        e = whereOn(q, 'eyes', { x: 0, y: 0, size: 100 })[d < 0 ? 0 : 1];
      c.globalAlpha = k * (1 - lid) * 0.7;
      c.drawImage(shine, e.x - r, e.y - r, r * 2, r * 2);
      c.globalAlpha = k;
      TE.toads.eye(c, K, d, q.hero ? bye.look : q.look, lid);
    }
    c.restore();
    c.globalAlpha = 1;
  }
  function drawBye(c, W, H, U) {
    const B = bye;
    if (!B || B.done) return;
    const k = ramp(B.t, ...B.gloom);
    if (k > 0 && !TE.paperLives.dark(c, W, H, k)) {
      c.fillStyle = alpha(DARK, k);
      c.fillRect(-20, -20, W + 40, H + 40);
    }
    if (k > 0.05) for (const q of [...B.giants, ...V.toads, V.hero]) eyes(c, q, k);
    // how many, over your head, hats and all
    const a = ramp(B.t, B.lay[0], B.lay[0] + 0.12) * (1 - ramp(B.t, B.lay[1] + 0.12, B.lay[1] + 0.42));
    if (B.said && a > 0) {
      const q = V.hero,
        z = clamp(U * 0.078, 22, 62) * (1 + (V.calm ? 0 : 0.14) * B.kick);
      c.globalAlpha = a;
      V.text(c, q.x, Math.max(z * 1.1, whereOn(q, 'top', q, 14 + tall(q.hats)).y), `${TE.fmt(Math.ceil((B.n * B.said) / 12))} spawn`, z, '#fff6d6', undefined, 0, TE.paperPage.spawn);
      c.globalAlpha = 1;
    }
  }

  /* ---------- the egg ---------- */
  const WAKE = 1.15; // how long it takes to light up the pond, starting with itself
  function enterEgg(kind) {
    V.egg = { n: 0, wob: 0, t: L.fast ? WAKE : 0, age: 0, deaf: L.fast ? 0 : 0.7, glow: 0.6, warm: 0, rate: 1 };
    curtain();
    V.eggKind = kind;
    V.only = true;
    V.tongues = [];
    V.gliders = [];
    V.says = [];
    V.pops = [];
    V.whip = V.belch = null;
    V.bg.travel(NIGHT);
  }
  function leaveEgg() {
    V.egg = null;
    V.only = false;
  }
  // Where it is always night there is no morning to look forward to.
  const noSun = () => [TE.data.BODY[V.eggKind], TE.data.POND[TE.game.state.pond]].some(q => q && (q.fx || []).some(f => f[0] === 'always.night'));
  function tapEgg(x, y) {
    const e = V.egg,
      q = V.hero;
    if (Math.hypot(x - q.x, y - (q.y - V.U * 0.1)) > V.U * 0.2) {
      if (!V.missed(x, y)) V.ripple(x, y, V.U * 0.04);
      return false;
    }
    if (out || e.n > 2) return true;
    e.wob = 1;
    if (e.age < e.deaf) return true; // it has only just been laid
    if (e.n > 1) {
      TE.game.emit('crack'); // which presses the button for you
      return true;
    }
    knock(++e.n);
    V.ripple(q.x, q.y, q.size * 0.9);
    V.burst(q.x, q.y - V.U * 0.12, 7, ['#dff5ea', '#ffffff', '#bfe9dc'], 0.9, 1.2);
    if (!noSun()) V.bg.travel(WARMER[e.n], 420);
    return true;
  }
  // Each tap is a little higher than the last, and so is the morning.
  const knock = n => {
    sfx('plop', { size: 0.8 + n * 0.2 });
    sfx('sunup', { i: n - 1 });
  };
  function stepEgg(dt) {
    const e = V.egg,
      q = V.hero;
    e.age += dt;
    e.t += dt * (e.t < WAKE ? e.rate : 1);
    e.wob = Math.max(0, e.wob - dt * 1.9);
    const k = 1 - Math.exp(-dt * 7);
    e.glow += (([1, 1.15, 1.35, 1.6][e.n] || 1) - e.glow) * k;
    e.warm += ((noSun() ? 0 : [0, 0.42, 0.75, 1][e.n]) - e.warm) * k;
    // the pad is as large as whoever is going to sit on it
    if (!out && q.id !== V.eggKind) V.makeHero(V.eggKind);
  }
  let glow = null,
    raft = null;
  TE.lost.on(() => ((strings.key = ''), (shine = glow = raft = null)));
  // A few of the few thousand. Each is painted once, and they lie on the water round your pad, touching.
  function brood(U) {
    const key = U + ':' + V.dpr;
    if (raft && (raft.key === key || out)) return raft;
    const w = Math.ceil(U * 0.98),
      h = Math.ceil(U * 0.38),
      r = seeded(29),
      R = V.leafOf(V.hero).rx,
      all = [];
    raft = { key, w, h, U, cv: [0, 1].map(() => document.createElement('canvas')) };
    for (let i = 0; i < 74; i++) {
      const a = i * 2.39996 + r() * 0.35,
        d = R * (1.12 + 0.62 * Math.pow(r(), 1.5) * (0.75 + 0.45 * Math.abs(Math.cos(a)))),
        x = Math.cos(a) * d,
        y = Math.sin(a) * d * 0.36;
      if (all.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.5) < U * 0.027)) continue;
      all.push([x, y, U * (0.0165 + r() * 0.005) * (1 + (y / U) * 1.6), r() * TAU]);
    }
    all.sort((a, b) => a[1] - b[1]);
    raft.cv.forEach((cv, front) => {
      cv.width = w * V.dpr;
      cv.height = h * V.dpr;
      const c = cv.getContext('2d');
      c.scale(V.dpr, V.dpr);
      c.translate(w / 2, h / 2);
      if (TE.paperPond.spawn(c, all, front)) return;
      for (const [x, y, z, a] of all) {
        if (y > 0 !== !!front) continue;
        oval(c, x, y + z * 0.55, z * 1.05, z * 0.4);
        c.fillStyle = 'rgba(3,24,30,.3)';
        c.fill();
        oval(c, x, y, z, z * 0.94);
        c.fillStyle = 'rgba(150,205,190,.42)';
        c.fill();
        c.lineWidth = Math.max(0.7, z * 0.11);
        c.strokeStyle = 'rgba(206,238,226,.6)';
        c.stroke();
        c.save();
        c.translate(x, y);
        c.rotate(a);
        oval(c, -z * 0.12, 0, z * 0.34, z * 0.28);
        c.fillStyle = '#12241f';
        c.fill();
        c.beginPath();
        c.moveTo(z * 0.1, 0);
        c.quadraticCurveTo(z * 0.42, z * 0.05, z * 0.44, -z * 0.28);
        c.lineWidth = z * 0.18;
        c.lineCap = 'round';
        c.strokeStyle = '#12241f';
        c.stroke();
        c.restore();
        oval(c, x + z * 0.36, y - z * 0.42, z * 0.2, z * 0.13, 0.6);
        c.fillStyle = 'rgba(240,252,246,.75)';
        c.fill();
      }
    });
    return raft;
  }
  function float(c, U, front) {
    const e = V.egg,
      q = V.hero;
    if (TE.game.state.life.metas !== 1 || !e) return;
    const R = brood(U),
      o = out ? ramp(out.t, 0, 0.9) : 0,
      k = ramp(e.t, 0.15, 0.9) * (1 - o),
      s = (1 + o * 0.25) * (U / R.U); // the pond may be larger than it was when they were painted
    if (k <= 0) return;
    const bob = Math.sin(V.t * 1.3 + front * 1.4) * U * (0.0022 + 0.005 * e.wob);
    c.globalAlpha = k * 0.72;
    c.drawImage(R.cv[front], q.x - (R.w / 2) * s, V.leafOf(q).y - (R.h / 2) * s + bob, R.w * s, R.h * s);
    c.globalAlpha = 1;
  }
  const lamp = (c, x, y, w, h, a) => {
    if (TE.paperPond.gleam(c, x, y, w * 0.36, clamp(a, 0, 1) * 0.55, '#eaf4c4', h / w)) return;
    if (!glow) glow = spot(128, 128, [[0, '#faffe2'], [0.3, 'rgba(236,250,206,.5)'], [0.62, 'rgba(212,242,196,.15)'], [1, 'rgba(204,240,196,0)']]);
    c.globalAlpha = clamp(a, 0, 1);
    c.drawImage(glow, x - w / 2, y - h / 2, w, h);
    c.globalAlpha = 1;
  };
  // It breathes. And the lighter it gets, the less there is to see of it.
  const lit = e => e.glow * ramp(e.t, 0, 0.7) * (0.52 + 0.06 * Math.sin((V.t * TAU) / 3.4)) * (0.5 + 0.5 * TE.light.night);
  function drawEgg(c, U) {
    const e = V.egg,
      q = V.hero,
      r = U * 0.125,
      x = q.x,
      y = q.y - r * 0.86,
      calm = V.calm && out, // then one of you fades out as the other fades in
      born = (V.calm ? ramp(e.t, 0, 0.5) : 1) * (calm ? 1 - ramp(out.t, 0, 0.45) : 1),
      k = V.calm ? 1 : e.t < 0.44 ? Math.max(0.05, spring(clamp(e.t / 0.44, 0, 1))) : 1,
      flat = out && !calm ? clamp(out.t / JELLY, 0, 1) : 0;
    // on the pad, and round the egg
    const g = lit(e);
    c.globalCompositeOperation = 'lighter';
    if ((!out || out.t < 0.6) && !TE.paperLives.shine(c, U, e, out)) {
      const o = out ? ramp(out.t, JELLY, 0.6) : 0;
      lamp(c, x, V.leafOf(q).y, U * (0.62 + o * 0.8), U * (0.25 + o * 0.4), g * 0.6 * (1 - o));
      lamp(c, x, y, r * (6 + o * 6), r * (6 + o * 6), g * 0.86 * (1 - o));
    }
    c.globalCompositeOperation = 'source-over';
    if (out && out.t >= JELLY) {
      float(c, U, 1);
      drawHatch(c, U);
    }
    if (!out || out.t < JELLY || calm) {
      c.save();
      c.globalAlpha = born;
      c.translate(x, q.y);
      c.scale(k * (1 + flat * 0.34), k * (1 - flat * 0.36));
      if (born > 0) jelly(c, e, r);
      c.restore();
      if (!calm) float(c, U, 1);
    }
  }
  // Clear, with somebody in it who keeps turning over.
  function jelly(c, e, r) {
    if (TE.paperLives.jelly(c, e, r)) return;
    const K = LOOKS[TE.variants.me() || V.eggKind] || LOOKS.you, // one of your rares has colours of its own
      w = Math.sin(V.t * 34) * e.wob * (V.calm ? 0.03 : 0.12),
      k = 1 + Math.sin(V.t * 1.7) * 0.02 + e.wob * (V.calm ? 0.01 : 0.06),
      turn = V.t * 0.5 + e.n * 1.2;
    c.translate(0, -r * 0.86);
    c.rotate(w);
    c.scale(k, 2 - k);
    oval(c, 0, 0, r, r);
    const g = c.createRadialGradient(0, r * 0.08, r * 0.1, 0, 0, r);
    g.addColorStop(0, `rgba(252,255,232,${0.44 + 0.3 * lit(e)})`);
    g.addColorStop(0.55, `rgba(216,246,218,${0.36 + 0.2 * lit(e)})`);
    g.addColorStop(1, 'rgba(192,234,216,.5)');
    c.fillStyle = g;
    c.fill();
    c.lineWidth = r * 0.05;
    c.strokeStyle = 'rgba(245,255,250,.9)';
    c.stroke();
    c.rotate(turn);
    const wag = Math.sin(V.t * 6) * r * 0.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-r * 0.1, r * 0.12);
    c.quadraticCurveTo(r * 0.5, r * 0.5 + wag, r * 0.56, -r * 0.12 + wag);
    c.lineWidth = r * 0.26;
    c.strokeStyle = K.dark;
    c.stroke();
    oval(c, -r * 0.2, -r * 0.04, r * 0.4, r * 0.33, 0.3);
    c.fillStyle = K.skin;
    c.fill();
    c.lineWidth = r * 0.05;
    c.strokeStyle = K.ink;
    c.stroke();
    for (const d of [-1, 1]) {
      oval(c, -r * 0.34 + d * r * 0.1, -r * 0.12 - d * r * 0.08, r * 0.085, r * 0.085);
      c.fillStyle = K.ink;
      c.fill();
      oval(c, -r * 0.32 + d * r * 0.1, -r * 0.15 - d * r * 0.08, r * 0.03, r * 0.03);
      c.fillStyle = '#fff';
      c.fill();
    }
    c.rotate(-turn);
    oval(c, r * 0.38, -r * 0.5, r * 0.26, r * 0.13, 0.7);
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fill();
    c.beginPath();
    for (let i = 0; i < e.n * 2; i++) {
      const at = (a, d) => [Math.cos(a) * r * d, Math.sin(a) * r * d];
      c.moveTo(...at(i * 2.4, 0.96));
      c.lineTo(...at(i * 2.4 + 0.2, 0.7));
      c.lineTo(...at(i * 2.4, 0.5));
    }
    c.lineWidth = r * 0.03;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.stroke();
  }
  // Everything is dark but the egg, and then less of it is.
  function wake(c, W, H, U) {
    const e = V.egg;
    if (!e || e.t >= WAKE || TE.paperLives.wake(c, W, H, V.hero.x, V.hero.y - U * 0.1, e.t)) return;
    const q = V.hero,
      x = q.x,
      y = q.y - U * 0.1,
      k = clamp(e.t / WAKE, 0, 1), // the very first frame can take less than no time
      far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)),
      r = lerp(U * 0.05, far * 1.9, Math.pow(k, 1.9)),
      a = 1 - ramp(k, 0.5, 1),
      g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, alpha(DARK, a * (1 - ramp(k, 0.04, 0.3))));
    g.addColorStop(0.35, alpha(DARK, a * (1 - ramp(k, 0.04, 0.36) * 0.86)));
    g.addColorStop(1, alpha(DARK, a));
    c.fillStyle = g;
    c.fillRect(-20, -20, W + 40, H + 40);
  }
  // The sky behind the trees, getting ideas.
  let sun = null,
    after = 0; // how much of it is left once you have landed
  function morning(c, W, H, U) {
    if (TE.paperLives.morning(c, W, H, V.egg, after, !noSun())) return;
    const k = V.egg ? V.egg.warm : after;
    if (k <= 0.01) return;
    if (!sun) sun = spot(256, 128, [0.85, 0.42, 0.12, 0].map((a, i) => [i / 3, `rgba(255,${[214, 190, 170, 170][i]},${i ? 120 : 140},${a})`]));
    const w = U * (0.9 + 0.7 * k),
      h = U * (0.3 + 0.42 * k);
    c.globalAlpha = clamp(k, 0, 1) * 0.8;
    c.drawImage(sun, W * 0.5 - w / 2, V.hz * H - h * 0.56, w, h);
    c.globalAlpha = 1;
  }

  // Your hats leave when you do, and come down a little after you.
  const hats = { y: 0, v: 0 };
  V.join('pose', (q, pose) => {
    if (q.hero && hats.y > 0) pose.lift = hats.y;
  });

  /* ---------- the hatch ---------- */
  const ROCK = -0.24, // it rocks, and on a phone the pond makes room
    JELLY = 0.1, // flat, and then not there any more
    LAP = 0.98,
    LAND = 1.3;
  // land: the rules, the panel and the words. They wait until you have come down.
  function hatch(land) {
    if (L.on) return;
    if (L.fast || !V.egg) {
      land();
      V.syncToads();
      V.bg.travel(null);
      return;
    }
    const S = TE.game.state,
      q = V.hero;
    hold(true);
    if (q.id !== V.eggKind) V.makeHero(V.eggKind);
    V.hero.hats = S.worn;
    V.hero.warts = TE.game.derived.warts;
    out = { t: ROCK, land, deaf: S.life.metas > 2 ? 0.1 : 9, rate: S.life.metas > 2 ? 1.2 : 1, end: LAND, swish: 0 };
    V.egg.n = 3;
    V.egg.wob = 1;
    knock(3);
    cls('hatching', true);
    if (!noSun()) V.bg.travel(DAWN, 1350);
    TE.ui.hush();
  }
  function stepHatch(dt) {
    const O = out,
      was = O.t,
      q = V.hero,
      U = V.U;
    O.t = Math.min(O.end, O.t + dt * O.rate);
    const t = O.t,
      past = at => was < at && t >= at;
    if (past(0)) sfx('hatched');
    if (V.calm) {
      if (t >= 0.6) landed();
      return;
    }
    if (past(JELLY)) {
      V.burst(q.x, q.y - U * 0.1, 22, ['#dff5ea', '#bfe9dc', '#ffffff'], 1.5, 1.9);
      V.splash(q.x, q.y - U * 0.1, U * 0.13);
    }
    for (const [at, n] of [[0.3, 0], [0.36, 1], [0.56, 2], [0.62, 3]]) if (past(lerp(JELLY, LAP, at)) && !O.fast) sfx('newleg', { i: n });
    if (t > JELLY && t < LAP && (O.swish -= dt) < 0) {
      O.swish = 0.075;
      const [x, y] = lap(U);
      V.ripple(x, y, U * 0.03);
      if (!O.fast) sfx('paddle', { pan: ((x - q.x) / U) * 2.4 });
    }
    if (past(LAP)) {
      V.splash(q.x, q.y - U * 0.1, U * 0.1);
      if (!O.fast) sfx('growup');
    }
    if (t >= LAND) landed();
  }
  function landed() {
    const O = out,
      big = V.hero.id === 'goliath';
    out = null;
    strings.cv = raft = null;
    strings.key = '';
    after = noSun() ? 0 : 1;
    try {
      O.land();
    } finally {
      hold(false);
    }
    const q = V.hero,
      U = V.U;
    V.seen = 0;
    if (V.bank.cv) V.bank.cv.width = V.bank.cv.width; // the water still remembers the cows
    dusk(0.45);
    cls('waking', true);
    V.after(0.16, () => cls('hatching', false));
    V.after(0.7, () => cls('waking', false));
    V.bg.travel(null, 2000);
    sfx('land');
    if (V.calm) q.happy = 0.4;
    else {
      q.sqv = 14;
      q.happy = 0.42;
      V.stop = 0.05;
      hats.y = 16;
      hats.v = 40;
      if (big) V.shake = 0.7;
      // the water goes out from under you, on both sides
      const wide = whereOn(q, 'all').rx - q.size * 0.02;
      for (const d of [-1, 1]) V.burst(q.x + d * wide, q.y, 11, ['#e8fbf2', '#bfe9dc', '#ffffff'], 1.2, 1.4);
    }
    for (const k of [0.6, 1, 1.5]) V.ripple(q.x, q.y, q.size * k);
    // a toad, a fly, and then everybody else
    V.flies.push(V.newFly('fly', { x: V.W * 0.5, y: V.H * 0.3, grow: 0.1, size: U * 0.07 }));
    V.spawnIn = 0.9;
    V.after(0.24, () => {
      const had = new Set(V.toads);
      V.syncToads();
      V.toads
        .filter(o => !had.has(o) && o.dropY)
        .sort((a, b) => a.i - b.i)
        .forEach((o, i) => {
          o.dropY -= i * V.H * 0.17;
          TE.arrivals.spread(o, 0.001);
        });
    });
  }
  // Once round the pad, starting behind it. Returns where, which way, and how far.
  function lap(U) {
    const k = clamp((out.t - JELLY) / (LAP - JELLY), 0, 1),
      way = TE.game.state.life.metas % 2 ? 1 : -1, // one life this way round, the next life the other
      a = -Math.PI / 2 + way * (k * 0.9 + 0.1 * soft(k)) * TAU,
      q = V.hero,
      rx = Math.max(U * 0.3, V.leafOf(q).rx + q.size * 0.3),
      ry = U * 0.094;
    return [q.x + Math.cos(a) * rx, q.y - U * 0.011 + Math.sin(a) * ry, Math.atan2(way * Math.cos(a) * ry, -way * Math.sin(a) * rx), k, Math.sin(a)];
  }
  // From above, nose to the right. legs: 0 none, 1 the back ones, 2 all four. tail: how much of it is left.
  function tadpole(c, K, x, y, r, a, legs, tail, t) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.lineCap = c.lineJoin = 'round';
    if (tail > 0.02) {
      // a soft fin with a stripe down the middle of it, which does all the work
      const len = r * 2.9 * tail,
        bone = [];
      for (let i = 0; i < 8; i++) {
        const s = i / 7,
          wag = Math.sin(t * 25 - s * 4) * 0.78 * Math.pow(s, 1.3) * (0.35 + 0.65 * tail),
          wide = 0.05 + 0.62 * Math.sin(Math.PI * (0.16 + 0.84 * s)) * (0.5 + 0.5 * tail);
        bone.push([-r * 0.5 - len * s, r * wag, r * wide]);
      }
      c.beginPath();
      TE.draw.smooth(c, [...bone.map(p => [p[0], p[1] - p[2]]), ...bone.slice().reverse().map(p => [p[0], p[1] + p[2]])]);
      c.fillStyle = alpha(mix(K.skin, K.light, 0.35), 0.72);
      c.fill();
      c.lineWidth = r * 0.12;
      c.strokeStyle = K.ink;
      c.stroke();
      c.beginPath();
      TE.draw.smooth(c, bone.slice(0, 6), false);
      c.lineWidth = r * 0.42;
      c.strokeStyle = K.dark;
      c.stroke();
    }
    const leg = (bx, k, back) => {
      if (k <= 0) return;
      const kick = back ? Math.sin(t * 25 * 0.5) * 0.22 : 0;
      for (const d of [-1, 1])
        for (const [w, col] of [
          [r * 0.46, K.ink],
          [r * 0.27, K.skin]
        ]) {
          const s = k * (1 + kick * d);
          c.beginPath();
          c.moveTo(bx, d * r * 0.45);
          c.lineTo(bx + (back ? -r * 0.5 : r * 0.3) * k, d * r * (0.45 + 0.82 * k));
          c.lineTo(bx + (back ? -r * 1.2 : r * 0.72) * s, d * r * (0.5 + 0.62 * k));
          // three toes
          for (const f of [-0.35, 0, 0.35]) {
            c.moveTo(bx + (back ? -r * 1.2 : r * 0.72) * s, d * r * (0.5 + 0.62 * k));
            c.lineTo(bx + (back ? -r * 1.5 : r * 0.98) * s, d * r * (0.5 + 0.62 * k + f * 0.7 * k));
          }
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
    };
    const grow = v => {
      const k = clamp(v, 0, 1);
      return k <= 0 ? 0 : spring(k);
    };
    leg(-r * 0.45, grow(legs), true);
    leg(r * 0.4, grow(legs - 1), false);
    oval(c, 0, 0, r * 1.12, r * 0.88);
    c.fillStyle = K.skin;
    c.fill();
    c.save();
    c.clip();
    oval(c, -r * 0.5, r * 0.1, r * 0.9, r * 0.9);
    c.fillStyle = alpha(K.dark, 0.45);
    c.fill();
    oval(c, r * 0.12, -r * 0.4, r * 0.6, r * 0.24, 0.1);
    c.fillStyle = alpha(K.light, 0.7);
    c.fill();
    c.restore();
    oval(c, 0, 0, r * 1.12, r * 0.88);
    c.lineWidth = r * 0.15;
    c.strokeStyle = K.ink;
    c.stroke();
    for (const d of [-1, 1]) {
      oval(c, r * 0.5, d * r * 0.46, r * 0.32, r * 0.32);
      c.fillStyle = K.eye.pupil === 'none' ? K.ink : K.eye.iris;
      c.fill();
      c.lineWidth = r * 0.11;
      c.strokeStyle = K.ink;
      c.stroke();
      if (K.eye.pupil !== 'none') {
        oval(c, r * 0.6, d * r * 0.46, r * 0.14, r * 0.18);
        c.fillStyle = '#17120e';
        c.fill();
      }
      oval(c, r * 0.64, d * r * 0.46 - r * 0.1, r * 0.08, r * 0.08);
      c.fillStyle = '#fff';
      c.fill();
    }
    c.restore();
  }
  function swim(c, U, near) {
    const [x, y, a, k, deep] = lap(U);
    if (deep > -0.12 !== near) return;
    if (TE.paperLives.swim(c, V.hero.id, x, y, U, a, k, deep)) return;
    const K = TE.light.look(TE.variants.of(V.hero), 'hero');
    oval(c, x, y + U * 0.018, U * 0.052, U * 0.016);
    c.fillStyle = 'rgba(3,36,40,.28)';
    c.fill();
    tadpole(c, K, x, y, U * (0.04 + 0.014 * k) * (1 + 0.12 * deep), a, clamp((k - 0.28) * 7, 0, 1) + clamp((k - 0.55) * 7, 0, 1), 1 - k * 0.38, V.t);
  }
  function drawHatch(c, U) {
    const q = V.hero,
      t = out.t;
    if (V.calm) {
      c.globalAlpha = ramp(t, JELLY, 0.6);
      body(c, q, q.x, q.y, 1, { blink: LOOKS[q.id].eye.lid });
      c.globalAlpha = 1;
      return;
    }
    if (t < LAP) {
      // the skin of it, still going outwards
      const o = TE.paperLives.skin(c, q.x, q.y, U, t - JELLY) ? 1 : clamp((t - JELLY) / 0.2, 0, 1);
      if (o < 1) {
        oval(c, q.x, q.y - U * 0.08, U * (0.16 + 0.12 * eOut(o)), U * (0.08 + 0.1 * eOut(o)));
        c.lineWidth = U * 0.012 * (1 - o);
        c.strokeStyle = `rgba(245,255,250,${0.9 * (1 - o)})`;
        c.stroke();
      }
      return swim(c, U, true);
    }
    const k = clamp((t - LAP) / (LAND - LAP), 0, 1),
      y = lerp(q.y - U * 0.1, q.y, k) - Math.sin(k * Math.PI) * U * 0.2,
      s = lerp(0.32, 1, k * k),
      z = q.size * s,
      tail = 1 - k / 0.75,
      K = TE.light.look(TE.variants.of(q), 'hero');
    if (tail > 0 && !TE.paperLives.tail(c, q, y, z, tail))
      for (const [w, col] of [
        [z * 0.22, K.ink],
        [z * 0.14, K.dark]
      ]) {
        c.beginPath();
        c.moveTo(q.x, y - z * 0.16);
        c.quadraticCurveTo(q.x + z * 0.5 * tail, y + z * 0.1, q.x + z * 0.8 * tail, y + z * (0.1 - Math.sin(V.t * 30) * 0.12));
        c.lineCap = 'round';
        c.lineWidth = w * (0.4 + 0.6 * tail);
        c.strokeStyle = col;
        c.stroke();
      }
    if (k > 0.35) TE.paperFx.rises(c, q);
    const up = k < 0.6; // it looks where it is going, and then where it is coming down
    body(c, q, q.x, y, s, {
      look: { x: 0, y: up ? -0.6 : 0.5 },
      open: up ? 0.3 : 0,
      squash: -Math.sin(k * Math.PI) * 0.9,
      dangle: 1,
      awake: true,
      lift: 16 * k * k
    });
  }
  // Painted at its full size and made smaller, so that growing up costs nothing.
  function body(c, q, x, y, s, pose) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    TE.toads.drawToad(c, TE.variants.of(q), 0, 0, q.size, { hats: q.hats, warts: q.warts, t: V.t, look: { x: 0, y: 0 }, who: q, ...pose }, V.dpr, 'hero', V.sideOf(q));
    c.restore();
  }

  /* ---------- sounds ---------- */
  // All of it is in the key the chorus sings in: up the night scale for the spawn, down it again for the eyes, and out into the major.
  const K = TE.audio && TE.audio.kit;
  if (K)
    Object.assign(TE.audio.SFX, {
      // some more of it on the water
      spawn(d, t, o) {
        const f = K.hz(K.degree(4 + (o.i || 0), true) + 24);
        K.tone(d, t, 'sine', [[0, f * 0.7], [0.045, f], [0.11, f * 1.12]], [[0.008, 0.19], [0.05, 0.11], [0.16, 0]]);
        K.tone(d, t + 0.05, 'sine', [[0, f * 2.02]], [[0.004, 0.045], [0.14, 0]]);
      },
      // a pair of eyes. last: that was Gerald
      shuteye(d, t, o) {
        const f = K.hz(K.degree(o.last ? 0 : 10 - (o.i || 0), true) + 24);
        K.tone(d, t, 'sine', [[0, f * 1.35], [0.018, f], [0.07, f * 0.9]], [[0.002, 0.15], [o.last ? 0.26 : 0.075, 0]]);
        K.hiss(d, t, 0.018, 0.08, 2600, 1500, 1.2);
      },
      // yours: a long breath out
      sigh(d, t) {
        K.hiss(d, t, 0.62, 0.1, 620, 180, 0.7);
        K.tone(d, t, 'sine', [[0, 196], [0.34, 147], [0.6, 146]], [[0.08, 0.11], [0.3, 0.07], [0.66, 0]]);
      },
      // a small light, on by itself
      eggshine(d, t) {
        [0, 7, 12, 16].forEach((s, i) => K.tone(d, t + i * 0.07, 'sine', [[0, K.hz(s + 24)]], [[0.35, 0.055 - i * 0.008], [1.1, 0.03], [2.4, 0]]));
      },
      // each tap brings the morning on by one note
      sunup(d, t, o) {
        const s = [0, 4, 7][o.i || 0] + 24;
        for (const k of [0, 12]) K.tone(d, t + 0.02, 'triangle', [[0, K.hz(s + k)]], [[0.02, k ? 0.05 : 0.1], [0.7, 0]]);
      },
      hatched(d, t) {
        K.hiss(d, t, 0.05, 0.22, 3200, 900, 1);
        K.tone(d, t + 0.09, 'sine', [[0, 170], [0.08, 520], [0.12, 560]], [[0.01, 0.3], [0.07, 0.2], [0.15, 0]]);
        K.hiss(d, t + 0.09, 0.22, 0.16, 1900, 500, 0.7);
      },
      paddle(d, t) {
        K.hiss(d, t, 0.08, 0.34, 700 + Math.random() * 300, 1500, 1.1);
      },
      // and it has a leg
      newleg(d, t, o) {
        const f = K.hz([12, 14, 19, 21][o.i || 0] + 24);
        K.tone(d, t, 'triangle', [[0, f * 0.8], [0.02, f]], [[0.003, 0.22], [0.1, 0]]);
      },
      growup(d, t) {
        K.tone(d, t, 'sine', [[0, 190], [0.26, 640]], [[0.03, 0.12], [0.2, 0.08], [0.3, 0]]);
        K.hiss(d, t, 0.26, 0.07, 700, 2400, 0.9);
      }
    });

  /* ---------- joining in ---------- */
  V.join('step', dt => {
    if (bye) stepBye(dt);
    if (V.egg) stepEgg(dt);
    if (out) stepHatch(dt);
    else if (after > 0) after = Math.max(0, after - dt / 1.8);
    if (hats.y > 0) {
      hats.v -= 1500 * dt;
      hats.y += hats.v * dt;
      if (hats.y <= 0) {
        hats.v = Math.abs(hats.v) > 60 ? -hats.v * 0.42 : 0;
        hats.y = hats.v ? 0.01 : 0;
        V.hero.sqv += 3;
      }
    }
    if (V.seen < 1 && !V.egg) V.seen = Math.min(1, V.seen + dt / 0.8);
  });
  V.join('sky', morning);
  V.join('water', (c, W, H, U) => {
    if (bye && !bye.done && bye.laid > 0) {
      lay(bye.laid);
      drawStrings(c, W, H, 0.82);
    }
    const e = V.egg;
    if (!e) return;
    const q = V.hero;
    if (TE.game.state.life.metas > 1) {
      if (!out || !strings.cv) lay(1);
      drawStrings(c, W, H, 0.33 * ramp(e.t, 0, 0.6) * (out ? 1 - ramp(out.t, 0, 1.1) : 1));
    }
    c.globalCompositeOperation = 'lighter';
    if (!TE.paperLives.pool(c, U, e, out)) lamp(c, q.x, q.y, U * 1.35, U * 0.46, lit(e) * 0.95 * (out ? 1 - ramp(out.t, 0.1, 0.8) : 1));
    c.globalCompositeOperation = 'source-over';
    float(c, U, 0);
    if (out && !V.calm && out.t >= JELLY && out.t < LAP) swim(c, U, false);
  });
  Object.assign(V, { enterEgg, leaveEgg, tapEgg, drawEgg });
})(typeof window !== 'undefined' ? window : globalThis);
