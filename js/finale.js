/* Toadal Eclipse: the ending.
   A script, played one beat at a time. Each `yield` waits: a number is seconds, a function is "until this is true".
   The pond keeps drawing itself underneath; this file only adds to it and puts it back afterwards. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    U = TE.ui,
    { oval, mix, alpha, TAU, seeded } = TE.draw,
    { tall, at: whereOn } = TE.toads,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    $ = q => document.querySelector(q);
  const F = (TE.finale = {
    on: false,
    v: {},
    tw: [],
    wait: 0,
    it: null,
    play,
    gather,
    step,
    skip: false,
    key() {
      tapped = { key: true };
    }
  });
  let g,
    S,
    played = 0,
    tapped = null;

  const go = (k, to, secs, ease = soft) => {
    F.tw = F.tw.filter(q => q.k !== k);
    F.tw.push({ k, a: F.v[k] || 0, b: to, t: 0, d: Math.max(0.01, secs), ease });
  };
  const say = (t, secs = 5) => {
      U.hush();
      U.voice(t, { p: 9, secs });
    },
    moonXY = () => [V.moon.x * V.W, V.moon.y * V.H, V.moon.r * Math.min(V.W, V.H * 1.15)];
  // The lines that answer the very first one are written as large as it was, and in the same place: just above your head, hats and all.
  const grand = (t, secs) => {
    const h = V.hero;
    $('#pond').style.setProperty('--head', Math.round(V.H - whereOn(h, 'top', h, 8 + tall(h.hats)).y) + 'px');
    U.hush();
    U.voice(t, { p: 9, secs, grand: 1 });
  };
  function gather() {
    if (V.hero) V.hop(V.hero, 1);
  } // it can be reached; nothing happens until you decide

  // F.who: what is being eaten. The Moon the first time has an ending of her own, and nobody else has one like it.
  function drawMoon(c, x, y, r) {
    if (F.who !== 'moon') return void TE.planets.draw(c, F.who, x, y, r, F.how);
    if (F.long && TE.paperEnd.moon(c, x, y, r, F.v.look > 0.66 && F.v.ride > 0 ? 2 : F.v.look > 0.15 ? 1 : -1)) return;
    if (TE.paperEnd.her(c, x, y, r)) return;
    c.drawImage(TE.backdrop.moonSprite(), x - r * 1.064, y - r * 1.064, r * 2.128, r * 2.128);
  }
  function halo(c, x, y, r, col, k) {
    if (TE.paperEnd.on) return; // light is sheets
    const q = c.createRadialGradient(x, y, r * 0.2, x, y, r);
    q.addColorStop(0, alpha(col, k));
    q.addColorStop(1, alpha(col, 0));
    c.fillStyle = q;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // All the tongues in the pond, all going the same way.
  function tongues(c, tx, ty, k) {
    const list = [...V.toads.filter(q => TE.toads.LOOKS[q.id].mouth && !['clawed', 'axolotl', 'purple', 'spadefoot'].includes(q.id)), V.hero];
    for (const q of list) {
      q.busy = 0.2;
      const m = V.mouthOf(q),
        e = clamp(k * 1.25 - (q.hero ? 0 : 0.06 + (q.seed % 1) * 0.18), 0, 1),
        x = lerp(m.x, tx, e),
        y = lerp(m.y, ty, e);
      if (e > 0.01)
        V.tonguePath(
          c,
          V.U * (q.hero ? 0.014 : 0.007),
          [[m.x, m.y], [lerp(m.x, x, 0.5) + (m.y - y) * 0.06 * Math.sin(q.seed), lerp(m.y, y, 0.5), x, y]],
          q
        );
    }
  }

  // The ride: up past everything you ever licked. p is how far up, by the logarithm, from the daisy to the Moon.
  const SKY = [
      [0, '#2b7a86', '#f3b08a'],
      [0.2, '#4fa8b8', '#bfe3d0'],
      [0.4, '#2a7a9a', '#7cc4cb'],
      [0.52, '#12405c', '#3a87a0'],
      [0.62, '#081c2c', '#16455c'],
      [1, '#050f18', '#0a2230']
    ],
    STARS = (() => {
      const r = seeded(9),
        a = [];
      for (let i = 0; i < 130; i++) a.push([r(), r(), 0.6 + r() * 1.6]);
      return a;
    })();
  const high = m => Math.log(m / 0.3) / Math.log(384400000 / 0.3);
  function ride(c, W, H, Un) {
    const p = F.v.p || 0,
      a = TE.paperEnd.on ? 1 : F.v.ride;
    if (!TE.paperEnd.sky(c, W, H, Un, p, F.v)) {
      let i = 0;
      while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
      const q = clamp((p - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1);
      c.globalAlpha = a;
      const G = c.createLinearGradient(0, 0, 0, H);
      G.addColorStop(0, mix(SKY[i][1], SKY[i + 1][1], q));
      G.addColorStop(1, mix(SKY[i][2], SKY[i + 1][2], q));
      c.fillStyle = G;
      c.fillRect(0, 0, W, H);
      const st = clamp((p - 0.46) * 6, 0, 1);
      if (st) {
        c.fillStyle = '#fffbe6';
        for (const s of STARS) {
          c.globalAlpha = a * st * (0.4 + s[2] * 0.3);
          const y = ((s[1] + p * (1.4 + s[2] * 0.5)) % 1) * H;
          c.fillRect(s[0] * W, y, s[2], s[2] * (1 + (F.v.speed || 0) * 14));
        }
      }
      c.globalAlpha = a;
      if (p < 0.6)
        for (let k = 0; k < 7; k++) {
          const y = (((k * 0.37 + p * 9) % 1.3) - 0.15) * H,
            x = ((k * 0.618) % 1) * W,
            w = Un * (0.1 + (k % 3) * 0.06);
          c.beginPath();
          c.ellipse(x, y, w, w * 0.2, 0, 0, TAU);
          c.fillStyle = `rgba(255,250,235,${0.28 * (1 - p / 0.6)})`;
          c.fill();
        }
    }
    const tip = H * 0.4,
      cx = W / 2,
      wave = y => Math.sin((y / H) * 7 + V.t * 5) * Un * 0.012,
      mk = F.v.near || 0;
    const things = () => TE.data.MARKS.forEach((m, k) => {
      if (m.id === 'moon' || m.id === 'eyebrow') return;
      const y = tip + (p - high(m.m)) * H * 5.2;
      if (y < -Un * 0.2 || y > H + Un * 0.2) return;
      const d = k % 2 ? 1 : -1;
      if (y > tip && played < k) {
        played = k;
        A.sfx('note', { n: k });
      }
      TE.props && TE.props.drawMark(c, m.id, cx + d * Un * 0.27, y, Un * 0.2, V.t);
    });
    if (!mk) things(); // once she is there they go by in front of her
    const cut = (TE.paperEnd.on ? TE.paperEnd : TE.paperToads).rope(c, H, Un, tip, (y, k) => cx + wave(y) + k * Un * 0.016 * Math.sin((y / H) * 16 + k + V.t * 3)); // out of paper
    for (let k = cut ? 9 : -3; k <= 3; k++) {
      const w = Un * (k ? 0.012 : 0.034);
      c.beginPath();
      for (let y = H + 20; y > tip + Math.abs(k) * Un * 0.05; y -= 14) {
        const x = cx + wave(y) + k * Un * 0.016 * Math.sin((y / H) * 16 + k + V.t * 3);
        y > H + 5 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = w * 1.6;
      c.strokeStyle = '#a82a4c';
      c.stroke();
      c.lineWidth = w;
      c.strokeStyle = k ? '#f58aa2' : '#ff6d8a';
      c.stroke();
    }
    const x = cx + wave(tip),
      z = cut ? 0 : Un * 0.034;
    oval(c, x, tip, z * 1.3, z * 1.3);
    c.fillStyle = '#a82a4c';
    c.fill();
    oval(c, x, tip, z, z);
    c.fillStyle = '#ff6d8a';
    c.fill();
    oval(c, x + z * 0.3, tip - z * 0.35, z * 0.32, z * 0.26);
    c.fillStyle = '#ffd6de';
    c.fill();
    if (mk > 0) {
      const r = TE.paperEnd.size(Un, H),
        my = lerp(-r * 1.3, tip - r * 0.98, mk);
      halo(c, cx, my, r * 1.9, '#fff7d8', 0.34);
      drawMoon(c, cx, my, r);
      things();
      const [ox, oy, lean] = TE.paperEnd.perch(r, H);
      V.drawBent(c, cx + r * ox, my + r * oy, Un * 0.085, V.t, lean, true);
      if (F.v.look > 0.1 && !TE.sheets.has('end.moon'))
        for (const e of [-0.27, 0.14]) {
          const ex = cx + e * r,
            ey = my - r * 0.27,
            k = r * 0.085;
          oval(c, ex, ey, k, k * F.v.look);
          c.fillStyle = '#fffef6';
          c.fill();
          oval(c, ex, ey + k * 0.35, k * 0.5, k * 0.5 * F.v.look);
          c.fillStyle = '#3a3220';
          c.fill();
        }
    }
    c.globalAlpha = 1;
  }

  // The eclipse, and the second time the game says its own name. The first was hours ago (chase.js).
  let shape = null; // { cv, half: how wide it is from the middle outwards, if he is 1 }
  TE.lost.on(() => (shape = null));
  function silhouette() {
    if (shape) return shape;
    const z = 520,
      half = whereOn(S.body, 'bulk') / 100,
      up = Math.max(1.45, TE.paperToads.high(S.body, S.worn)), // how much room there is over the ground
      x = z * half,
      y = z * up,
      cv = document.createElement('canvas');
    cv.width = x * 2;
    cv.height = z * 1.7 + (up - 1.45) * z;
    const c = cv.getContext('2d');
    TE.toads.drawToad(c, TE.variants.me() || S.body, x, y, z, { hats: S.worn, warts: g.derived.warts, look: { x: 0, y: -1 }, whole: true }, 1);
    if (S.worn.length && !TE.toads.cutOut(S.body)) {
      c.fillRect(x - z * 0.16, whereOn(S.body, 'head', { x, y, size: z }, 18).y, z * 0.32, z * 0.2); // or there would be a gap
    }
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#04141a';
    c.fillRect(0, 0, x * 2, cv.height);
    return (shape = { cv, half, up });
  }
  function eclipse(c, W, H, Un) {
    const k = F.v.ecl;
    if (!(k > 0)) return;
    if (TE.paperEnd.eclipse(c, k, W, H, Un, S.body, S.worn, F.v.dark > 0 ? null : F.moonAt, F.who)) return void (F.v.title > 0 && TE.paperPage.ending(c, k * clamp(F.v.title, 0, 1), W, H, Un * 0.27, Un));
    c.globalAlpha = k;
    c.fillStyle = '#04141a';
    c.fillRect(0, 0, W, H);
    const x = W / 2,
      y = H * 0.43,
      r = Un * 0.27;
    for (let i = 0; i < 3; i++) halo(c, x, y, r * (1.5 + i * 0.55 + Math.sin(V.t * 1.3 + i * 2) * 0.06), i ? '#ffd9a0' : '#fff7d8', 0.5 - i * 0.12);
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * TAU + Math.sin(i * 7.3) * 0.05,
        l = r * (1.42 + 0.34 * Math.sin(i * 5.1 + V.t * 0.5) + 0.2 * Math.sin(i * 2.7)),
        w = 0.045 + 0.02 * Math.sin(i * 3.1);
      c.beginPath();
      c.moveTo(Math.cos(a - w) * r, Math.sin(a - w) * r);
      c.quadraticCurveTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, Math.cos(a) * l, Math.sin(a) * l);
      c.quadraticCurveTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, Math.cos(a + w) * r, Math.sin(a + w) * r);
      c.fillStyle = 'rgba(255,243,214,.22)';
      c.fill();
    }
    c.restore();
    F.who === 'sun' ? TE.planets.draw(c, 'sun', x, y, (r * 1.08) / TE.planets.size('sun'), { bare: 1 }) : drawMoon(c, x, y, r);
    const z = r * 1.52,
      { cv, half, up } = silhouette();
    c.drawImage(cv, x - z * half, y + r * 1.0 - z * up, z * 2 * half, z * 1.7 + (up - 1.45) * z);
    c.fillStyle = '#04141a';
    c.fillRect(0, y + r * 0.93, W, H);
    const e = clamp(F.v.title || 0, 0, 1);
    if (e > 0 && !TE.paperPage.ending(c, k * e, W, H, r, Un)) {
      c.globalAlpha = k * e;
      c.textAlign = 'center';
      c.fillStyle = '#fff6d6';
      const s = Math.min(Un * 0.135, W * 0.112);
      c.font = `${s}px "Bagel Fat One","Baloo 2",sans-serif`;
      c.fillText('Toadal Eclipse', W / 2, H * 0.43 + r * 1.42 + s * 0.5);
    }
    c.globalAlpha = 1;
  }
  // As it gets lighter these turn into everybody's own eyes, which are open just as wide.
  function eyes(c) {
    const a = clamp((F.v.dark - 0.3) / 0.35, 0, 1);
    if (a <= 0) return;
    c.globalAlpha = a;
    let i = 0;
    for (const q of [...V.toads, V.hero]) {
      const open = clamp((F.v.eyes || 0) * (V.toads.length + 4) - i++, 0, 1);
      if (!open) continue;
      const { pupil, iris } = TE.toads.LOOKS[q.id].eye;
      if (TE.paperEnd.eyes(c, whereOn(q, 'eyes', V.where(q)), pupil === 'none' ? '#8fd3c8' : iris, open)) continue;
      for (const { x, y, rx: r } of whereOn(q, 'eyes', V.where(q))) {
        oval(c, x, y, r, r * open * 0.8);
        c.fillStyle = pupil === 'none' ? '#8fd3c8' : iris;
        c.fill();
        oval(c, x, y - r * 0.12, r * 0.42, r * 0.42 * open);
        c.fillStyle = '#0a1a1c';
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  V.join('pose', (q, pose) => {
    if (F.on && F.v.eyes > 0) pose.wide = Math.max(pose.wide || 0, F.v.eyes);
    if (F.on && F.v.gape > 0 && q.hero) pose.open = Math.max(pose.open || 0, F.v.gape);
  });
  // From the gulp onwards it is the middle of the night, and the only light is inside you.
  const night = () => {
    V.held = F.long ? 0.75 : V.env.time || 0.001;
  };

  // The tongues on their way to her, and with her. Out of paper they go behind the reeds in front.
  function reaching(c) {
    if (F.fall) return falling(c);
    const [mx, my, r] = moonXY();
    if (F.v.reach > 0 && !(F.v.pull >= 1)) {
      const at = F.moonAt || [mx, my, r];
      tongues(c, at[0], at[1] + (F.v.pull ? 0 : 0), F.v.reach);
      if (F.v.pull) {
        halo(c, at[0], at[1], r * 2.4, '#fff7d8', 0.4);
        drawMoon(c, at[0], at[1], r);
      }
    }
  }
  V.join('front', c => {
    if (F.on && TE.paperEnd.on) reaching(c);
  });

  function hooks() {
    TE.paperEnd.start();
    V.overSky = null;
    V.overWater = c => {
      const k = F.v.pull;
      if (k > 0 && k < 1) {
        const [mx, my, r] = moonXY(),
          m = V.mouthOf(V.hero),
          e = soft(k),
          x = lerp(mx, m.x, e),
          y = lerp(my, m.y - V.U * 0.15, e);
        F.moonAt = [x, y, r];
      }
    };
    V.over = (c, W, H, Un) => {
      if (!TE.paperEnd.on) reaching(c);
      if (F.v.dark > 0) {
        c.fillStyle = TE.paperEnd.on ? alpha(TE.paperEnd.black, F.v.dark) : `rgba(3,17,22,${F.v.dark})`;
        c.fillRect(-20, -20, W + 40, H + 40);
      }
      const lit = F.v.hic > 0 && TE.paperEnd.hic(c, F.v.hic, Un, V.hero, V.mouthOf(V.hero), F.v.dark || 0);
      // your stomach, on top of the dark by as much as there is dark
      if (F.v.glow > 0 && F.v.dark > 0.02) TE.light.belly(c, V.hero, V.where(V.hero), F.v.glow * Math.min(1, F.v.dark * 1.05), 'bare');
      if (F.v.eyes > 0) eyes(c);
      if (F.v.hic > 0 && !lit) {
        const m = V.mouthOf(V.hero);
        halo(c, m.x, m.y, Un * 0.5, '#fff3c4', F.v.hic * 0.8);
      }
      if (F.fly) V.drawBent(c, F.fly.x, F.fly.y, Un * 0.07, V.t, F.fly.rot || 0, F.fly.still);
      if (F.v.gold > 0) {
        const z = Un * 0.085,
          x = lerp(W * 1.06, W * 0.86, F.v.gold),
          hop = Math.abs(Math.sin(F.v.gold * Math.PI * 5)) * Un * 0.03 * (F.v.gold < 1 ? 1 : 0),
          y = V.waterY(0) - hop;
        TE.paperEnd.golden(c, x, y, z);
        halo(c, x, y - z * 0.4, z * 2.2, '#ffb050', 0.4);
        TE.toads.drawToad(c, 'golden', x, y, z, { look: { x: -0.8, y: 0 }, blink: Math.sin(V.t * 0.8) > 0.98 ? 1 : 0 }, V.dpr, 'near', -1);
      }
      if (F.v.ride > 0) TE.paperEnd.slide(c, F.v.ride, W, H, Un, () => ride(c, W, H, Un));
      eclipse(c, W, H, Un);
    };
    V.onTap = (x, y) => {
      tapped = [x, y, V.t];
      return true;
    };
    V.covered = () => F.v.ride >= 1 || F.v.ecl >= 1;
  }
  const tapNear = (x, y, r) => {
    const t = tapped;
    tapped = null;
    return t && (t.key || Math.hypot(t[0] - x, t[1] - y) < r);
  };
  // Nothing that has been put away can be reached with the keyboard either.
  const away = on => {
    for (const id of ['#corner', '#btnCroak', '#btnStretch', '#bank']) $(id).inert = on;
  };

  function* first() {
    // 1. Everything is put away, in the order it came.
    $('#game').classList.add('hushed');
    away(true);
    V.noFlies = true;
    A.state.hush = 0;
    go('hush', 1, 4);
    go('still', 0.85, 4); // and the air with them
    const [mx, my, mr] = moonXY();
    V.lookAt = whereOn(V.hero, 'face');
    yield 1.6;
    V.lookAt = {
      get x() {
        return moonXY()[0];
      },
      get y() {
        return moonXY()[1];
      }
    };
    yield 1.4;
    grand(`You are ${TE.main.you()}. There is a moon.`, 60);
    tapped = null;
    const since = V.t;
    let told = false;
    yield () => {
      const m = moonXY();
      if (V.t - since > 9 && !told) {
        told = true;
        say(matchMedia('(pointer:coarse)').matches ? '(The Moon. Tap the Moon.)' : '(The Moon. Click the Moon.)', 60);
      }
      return V.keyHeld || tapNear(m[0], m[1], m[2] * 1.6);
    };
    // 2. Everybody breathes in.
    U.hush();
    say('', 0.1);
    go('still', 1, 1.2);
    A.sfx('inhale');
    for (const q of [V.hero, ...V.toads]) {
      q.puffTo = 1;
      q.puffT = 2;
      q.sqv = 3;
    }
    yield 2;
    go('reach', 1, 0.9, t => 1 - Math.pow(1 - t, 3));
    A.sfx('rise');
    yield 0.8;
    go('ride', 1, 0.5);
    yield 0.5;
    // 3. Up.
    played = 0;
    A.sfx('ride');
    go('p', 0.9, 13, t => t * t * (2.4 - 1.4 * t));
    go('speed', 1, 3);
    yield 10.5;
    go('near', 1, 3.6);
    go('p', 1, 3.2);
    go('speed', 0, 3);
    yield 3.7;
    // 4. It is touched, with the sound of the very first fly.
    A.sfx('touch');
    V.shake = V.calm ? 0 : 0.5;
    yield 1.7;
    go('look', 1, 0.5);
    yield 1.9;
    go('ride', 0, 0.7);
    go('pull', 0.0001, 0.01);
    V.moon.gone = true;
    yield 0.8;
    // 5. It comes down, and it does not get any bigger.
    go('pull', 0.999, 4.2, t => t);
    A.sfx('fall');
    yield 2.2;
    say('It was exactly as big as it looked.', 4.4);
    yield 3.4;
    U.hush();
    say('', 0.1);
    go('ecl', 1, 1.2);
    yield 1.4;
    A.sfx('moon');
    go('title', 1, 1.6);
    yield 6.4;
    // 6. Gulp.
    go('dark', 1, 0.3);
    go('title', 0, 0.5);
    go('ecl', 0, 0.8);
    go('pull', 1, 0.01);
    go('reach', 0, 0.01);
    yield 1;
    V.hero.gulp = 1;
    A.sfx('gulp');
    U.hush();
    say('', 0.1);
    S.flags.ending = 1;
    g.eat();
    V.moon.gone = true;
    night();
    V.syncToads(true);
    yield 2.8;
    A.sfx('hic');
    F.v.hic = 1;
    go('hic', 0, 0.9);
    go('glow', 1, 1.6);
    V.hero.sqv = -9;
    yield 1.4;
    // 7. Eyes, in the dark, in pairs.
    go('eyes', 1, 2.6, t => t);
    for (let i = 0; i < 6; i++) {
      A.sfx('eyes', { i });
      yield 0.42;
    }
    go('dark', 0.25, 2.4);
    grand(`You are ${TE.main.you()}. There was a moon.`, 6.5);
    go('still', 0, 6);
    yield 6;
    yield* last();
  }
  // If the page is closed after the gulp, this much of it still happens when you come back.
  function* last() {
    // 8. One more thing.
    yield* nose(true);
    // 9. Somebody small.
    go('still', 0.6, 2);
    A.sfx('small', { secs: 4.2 });
    go('gold', 1, 4.2, t => t);
    say('At the edge of the light, there is somebody small.', 5);
    yield 5.4;
    say('In 1987 somebody counted about fifteen hundred golden toads. On 15 May 1989 there was one, by himself.', 8);
    yield 8.2;
    say('Nobody has seen one since.', 4.6);
    yield 4.8;
    // The others keep to the places they are going to have (scene.js).
    A.sfx('small', { secs: 4.8 });
    go('more', 1, 4.8, t => t);
    say('He has brought nine others.', 5);
    yield 5.4;
    say('Everybody shuffles up. There is room.', 6);
    // and after a while one of them says something
    A.hold(0.5);
    go('hush', 0, 6);
    go('still', 0, 6);
    for (const q of V.toads) if (q.u > 0.6) V.hop(q, 0.4);
    yield 6;
    U.hush();
    say('', 0.1);
    S.flags.ending = 2;
    TE.main.save();
    yield () => credits();
    yield 1;
  }
  // The fly sits on your nose. You can have it, or you can leave it.
  function* nose(dark) {
    if (dark) {
      go('eyes', 0, 1);
      go('dark', 0.15, 3);
    }
    const h = V.hero,
      end = () => whereOn(h, 'bridge');
    F.fly = { x: V.W * 0.82, y: -20, rot: 0 };
    const t0 = V.t;
    A.sfx('buzz');
    yield () => {
      const k = clamp((V.t - t0) / 4.6, 0, 1),
        e = end(),
        s = soft(k);
      F.fly.x = lerp(V.W * 0.82, e.x, s) + Math.sin(k * 15) * V.U * 0.1 * (1 - k);
      F.fly.y = lerp(-20, e.y, s) + Math.cos(k * 19) * V.U * 0.05 * (1 - k);
      F.fly.rot = Math.sin(k * 22) * 0.3 * (1 - k);
      return k >= 1;
    };
    F.fly.still = true;
    // there has only ever been one fly that made a sound, and now it has stopped
    go('hush', 1, 0.5);
    go('still', 1, 0.5);
    yield 1;
    grand(`You are ${TE.main.you()}. There is a fly.`, 60);
    tapped = null;
    const w0 = V.t;
    let stage = 0,
      eaten = false;
    yield () => {
      const e = end();
      F.fly.x = e.x;
      F.fly.y = e.y;
      const t = V.t - w0;
      if (t > 7 && stage === 0) {
        stage = 1;
        say('It is sitting very still.', 60);
      }
      if (t > 14 && stage === 1) {
        stage = 2;
        say('You cannot see it.', 60);
      }
      if (tapNear(e.x, e.y, V.U * 0.09)) {
        eaten = true;
        return true;
      }
      return t > 23;
    };
    if (eaten) {
      h.busy = 0.3;
      A.sfx('lick', { deg: 5 });
      F.fly = null;
      h.gulp = 1;
      S.flags.flyEaten = 1;
      yield 0.2;
      A.sfx('glp');
      yield 0.6;
      grand(`You are ${TE.main.you()}. There was a fly.`, 6);
      yield 6;
    } else {
      S.flags.flyStays = 1;
      g.giveHat('fly');
      A.sfx('stays');
      say('It stays.', 5);
      yield 4.6;
      if (TE.letters && TE.letters.asked('looking')) {
        say('It was looking for somewhere to sit.', 6);
        yield 6;
      }
    }
  }
  let rolling = 0;
  function credits() {
    if (rolling === 2) {
      rolling = 0;
      return true;
    }
    if (rolling) return false;
    rolling = 1;
    const L = S.life,
      { fmt, span } = TE,
      e = U.esc,
      names = [...new Set(V.toads.map(q => q.name).filter(n => n && n !== 'Gerald'))].slice(0, 14),
      d = U.el(
        'dialog',
        'roll',
        `<div><blockquote>The Moon lights the whole world, and is eaten by the toad.<cite>Huainanzi, China, second century BC</cite></blockquote>
      <h1>Toadal Eclipse</h1><p>${e(S.name || 'You')}, as ${S.name ? e(S.name) : 'yourself'}<br>Gerald, as himself<br>${names.map(e).join(', ')}, as toads<br>Susan, spider<br>The cow, as the cow<br>The fly, as the fly<br>The part of the Moon was played by the Moon</p>
      <p>${TE.words(L.made).join(' ')} flies<br>${L.metas + 1} ${L.metas ? 'lives' : 'life'}<br>${span(L.secs)}<br>${fmt(L.moonTaps)} earlier ${L.moonTaps === 1 ? 'try' : 'tries'} at the Moon</p>
      <h2>These parts are true</h2><p>A toad will hardly ever notice a fly that keeps still. Toads swallow with their eyes. Axolotls do not grow up. A spadefoot sleeps for most of the year and gets up for thunder.</p><p>The first animals to go to space and come back were flies. Flies went round the Moon before people did.</p><p>In January 2019 a spacecraft landed on the far side of the Moon with a small tin of living things, and in the tin were fly eggs. It was called Chang'e, after the goddess who flew to the Moon and became a toad.</p><p>In Thailand, in Vietnam and among the Cherokee, when the Moon goes dark, it is a frog. The Thais and the Cherokee live on opposite sides of the world, and both would come out with drums until it gave the Moon back.</p><p>The golden toad is gone.</p>
      <h2>Thank you for staying up</h2><p><button class="big">Keep going</button></p></div>`
      );
    TE.paperEnd.stop(d);
    document.body.append(d);
    d.addEventListener('cancel', x => x.preventDefault());
    d.addEventListener('close', () => {
      d.remove();
      rolling = 2;
    });
    d.querySelector('button').onclick = () => d.close();
    d.showModal();
    d.scrollTop = 0; // the only button is at the very end, and the browser goes straight to it
    A.sfx('back');
    return false;
  }
  /* ---------- everybody after her ---------- */
  // How each of them comes down. k: 0 to 1, evenly, over secs. a: where it hangs, b: where it is when it sits on your nose, both { x, y }. z: { W, H, U, r: its own radius }.
  // Gives back [x, y, how it looks (planets.js, draw)]. knocks: when it runs into something. None of them gets any larger on the way.
  const wave = (k, n) => Math.sin(k * Math.PI * n),
    between = (list, k) => {
      let i = 0;
      while (i < list.length - 2 && k > list[i + 1][0]) i++;
      const [p, q] = [list[i], list[i + 1]],
        e = soft(clamp((k - p[0]) / (q[0] - p[0]), 0, 1));
      return [lerp(p[1], q[1], e), lerp(p[2], q[2], e)];
    };
  const FALLS = {
    moon: { secs: 2.4, at: (k, a, b) => [lerp(a.x, b.x, soft(k)), lerp(a.y, b.y, soft(k)), {}] },
    // She lets herself be fetched, and takes the long way round.
    venus: {
      secs: 4.4,
      at: (k, a, b, z) => [lerp(a.x, b.x, soft(k)) + wave(k, 1.5) * z.U * 0.13 * (1 - k), lerp(a.y, b.y, Math.pow(soft(k), 1.25)), { turn: 0.2 * wave(k, 2.5) * (1 - k * 0.6), lid: k < 0.7 ? 'low' : 'shut' }]
    },
    // It is thrown about, and it is not going to pretend otherwise.
    mars: {
      secs: 4.2,
      knocks: [0.16, 0.42, 0.68],
      at: (k, a, b, z) => {
        const wide = Math.min(z.W * 0.34, z.U * 0.42),
          s = Math.cos(k * Math.PI * 3.85 - 0.6) * (k < 0.9 ? 1 : (1 - k) / 0.1),
          y = lerp(a.y, b.y, Math.pow(k, 1.5));
        return [clamp(lerp(lerp(a.x, b.x, soft(clamp(k * 3, 0, 1))) + s * wide * soft(clamp(k * 5, 0, 1)), b.x, soft(clamp((k - 0.84) / 0.16, 0, 1))), z.r, z.W - z.r), y - Math.abs(Math.cos(k * Math.PI * 3.85)) * z.U * 0.05, { turn: -s * 0.7, mouth: 1 }];
      }
    },
    // It has very nearly got away, twice.
    mercury: {
      secs: 4.2,
      at: (k, a, b, z) => {
        const [x, y] = between([[0, a.x, a.y], [0.14, lerp(a.x, b.x, 0.45), lerp(a.y, b.y, 0.5)], [0.34, z.W - z.r * 1.2, z.H * 0.13], [0.4, z.W - z.r * 1.2, z.H * 0.13], [0.55, lerp(a.x, b.x, 0.7), lerp(a.y, b.y, 0.72)], [0.75, z.W * 0.16, z.H * 0.2], [0.82, z.W * 0.16, z.H * 0.2], [1, b.x, b.y]], k);
        const pulls = (k > 0.3 && k < 0.42) || (k > 0.7 && k < 0.84);
        return [x + (pulls ? Math.sin(k * 260) * z.r * 0.06 : 0), y, { turn: 0.24 * wave(k, 5), mouth: k > 0.84 ? 1 : 0 }];
      }
    },
    // There is more of it than there is of you.
    jupiter: {
      secs: 6,
      knocks: [0.66],
      at: (k, a, b, z) => {
        const e = k < 0.66 ? soft(k / 0.66) : 1,
          stuck = k > 0.66 && k < 0.98 ? 1 : 0;
        return [lerp(a.x, b.x, e) + stuck * Math.sin(k * 190) * z.r * 0.03, lerp(a.y, b.y - z.r * 0.25, e) + stuck * ((k - 0.66) * z.r * 0.7 - Math.abs(Math.sin(k * 34)) * z.r * 0.05), { turn: stuck * 0.09 * Math.sin(k * 60), lid: stuck ? 'low' : 'half', mouth: stuck }];
      }
    },
    // One puts one's feet together, and one's rings.
    saturn: {
      secs: 5,
      at: (k, a, b, z) => [lerp(a.x, b.x, soft(k)), lerp(a.y, b.y, soft(k)) - wave(k, 1) * z.U * 0.03, { turn: 0.28 * wave(k, 3) * (1 - k) + 1.75 * soft(clamp((k - 0.5) / 0.4, 0, 1)), lid: k < 0.3 ? 'half' : k < 0.8 ? 'low' : 'shut' }]
    },
    // It is rolled in, like a barrel, and has gone back to sleep on the way.
    uranus: {
      secs: 4.6,
      at: (k, a, b, z) => {
        const [x, y] = between([[0, a.x, a.y], [0.42, z.W - z.r * 1.1, lerp(a.y, b.y, 0.72)], [1, b.x, b.y]], k),
          way = k < 0.42 ? (x - a.x) / z.r : (z.W - z.r * 1.1 - a.x) / z.r + (x - (z.W - z.r * 1.1)) / z.r;
        return [x, y, { turn: way * 1.3, lid: k < 0.4 ? 'low' : 'shut' }];
      }
    },
    // It does not want to be any trouble.
    neptune: { secs: 4.6, quiet: 1, at: (k, a, b) => [lerp(a.x, b.x, soft(soft(k))), lerp(a.y, b.y, soft(k)), { lid: k < 0.55 ? 'low' : 'shut', turn: -0.1 * soft(k) }] },
    // It goes down. It has done that before as well.
    sun: { secs: 7, at: (k, a, b, z) => [lerp(a.x, b.x, soft(k)), lerp(a.y, b.y, k * k * (2 - k)), { turn: 0.05 * wave(k, 4), lid: k < 0.35 ? 'half' : 'low' }] }
  };
  const SWALLOW = 0.26, // seconds, for the last bit of the way
    DUCKS = 0.34; // its moons come after it, one behind the other
  // Where it is, t seconds after it let go. The last bit of the way it goes in, and only there does it get smaller.
  function place(t) {
    const q = { ...(FALLS[F.who] || FALLS.moon), ...(V.calm && { at: FALLS.moon.at }) }, // whoever likes it calm sees it come down without any fuss
      m = V.mouthOf(V.hero),
      r = F.fall.r * TE.planets.size(F.who),
      b = { x: m.x, y: m.y - Math.min(r * 0.8, V.U * 0.15) },
      [x, y, how] = q.at(clamp(t / q.secs, 0, 1), F.fall.from, b, { W: V.W, H: V.H, U: V.U, r }),
      k = clamp((t - q.secs) / SWALLOW, 0, 1);
    return [lerp(x, m.x, soft(k)), lerp(y, m.y, soft(k)), 1 - 0.9 * k * k, k >= 1, how];
  }
  function falling(c) {
    const f = F.fall,
      t = f.t === null ? 0 : V.t - f.t,
      id = F.who,
      [x, y, s, over, how] = place(t),
      r = f.r;
    F.moonAt = [x, y, r];
    if (F.v.reach > 0) tongues(c, x, y, F.v.reach);
    ducklings(c, x, y, false);
    if (!over) {
      halo(c, x, y, r * 2.4, '#fff7d8', 0.4);
      const at = TE.paperPond.follow(V, x, y, r, (TE.planets.numbers(id) || {}).eyes);
      F.how = { look: [at.l, at.r], ...how };
      if (f.t === null) F.how.mouth = V.t - f.hit > 0.08 && V.t - f.hit < 0.62 ? 1 : 0;
      c.save();
      c.translate(x + (f.t === null && !V.calm ? Math.sin(V.t * 60) * r * 0.05 * Math.exp((f.hit - V.t) * 5) : 0), y);
      c.scale(s, s);
      if (V.calm) F.how.turn = 0;
      drawMoon(c, 0, 0, r);
      c.restore();
    }
    ducklings(c, x, y, true);
  }
  // Whoever goes round it does not know yet. Then they come along, one behind the other, and in they go. front: those who are in front of it just now
  function ducklings(c, x, y, front) {
    const f = F.fall,
      t = f.t === null ? 0 : V.t - f.t,
      { r } = f,
      big = r * TE.planets.size(F.who),
      secs = (FALLS[F.who] || FALLS.moon).secs;
    ((TE.planets.numbers(F.who) || {}).moons || []).forEach((q, i) => {
      const late = t - DUCKS * (i + 1),
        [a, b, small, gone] = place(late),
        [dx, dy, near] = TE.planets.round(q, V.calm ? 0 : V.t),
        k = soft(clamp(late / 1.2, 0, 1)), // how much of a duckling it is by now
        far = (big * 1.25 + i * r * 0.26) * (1 - soft(clamp((late - secs + 0.5) / 0.5, 0, 1))); // so far behind it, until there is nobody to be behind
      if (gone) return void (f.in[i] || ((f.in[i] = 1), A.sfx('plip', { n: i })));
      if (front !== (t > secs || (k < 0.5 && near && !TE.planets.LOOK[F.who].behind))) return;
      const X = lerp(x + (dx * r) / 100, a + Math.sin(V.t * 5 + i * 2) * r * 0.16 * small, k),
        Y = lerp(y + (dy * r) / 100, b - far - Math.abs(Math.sin(V.t * 6 + i)) * r * 0.1 * small, k);
      TE.planets.small(c, F.who, i, X, Y, r, V.dpr);
    });
  }
  // It is hit: for a moment it stays where it is and says so. From now on it is drawn here, and its light has gone.
  function caught() {
    const [x, y, r] = moonXY();
    F.fall = { t: null, hit: V.t, from: { x, y }, r, in: [], bumps: 0 };
    F.v.pull = 0.0001;
    F.moonAt = [x, y, r];
    V.moon.gone = true;
    V.lookAt = {
      get x() {
        return F.moonAt ? F.moonAt[0] : V.W / 2;
      },
      get y() {
        return F.moonAt ? F.moonAt[1] : 0;
      }
    };
    A.sfx('touch');
    A.sfx('oh', { id: F.who });
    V.shake = V.calm ? 0 : 0.3;
  }
  // And down it comes. Gives back what to wait for: until it is in, and until its moons are.
  function letGo() {
    const q = FALLS[F.who] || FALLS.moon;
    F.fall.t = V.t;
    A.sfx(q.quiet ? 'hush' : 'fall', { secs: q.secs });
    return () => {
      const t = V.t - F.fall.t,
        n = V.calm ? 0 : (q.knocks || []).filter(k => t > k * q.secs).length;
      if (n > F.fall.bumps) {
        F.fall.bumps = n;
        bump();
      }
      F.v.gape = clamp((t - q.secs + 0.9) / 0.4, 0, 1);
      return t >= q.secs + SWALLOW;
    };
  }
  // It has run into something, or it is stuck.
  function bump() {
    const big = F.who === 'jupiter';
    A.sfx('thud', { big });
    V.shake = V.calm ? 0 : big ? 0.9 : 0.5;
    V.stir(big ? 1 : 0.5);
    for (const q of big ? [V.hero, ...V.toads] : V.toads) if (big || Math.random() < 0.4) q.sqv = big ? 9 : 5;
    if (big) for (const x of [-0.3, 0.32, -0.12]) V.ripple(V.hero.x + x * V.U, V.hero.y + V.U * 0.02, V.U * 0.09);
  }
  const ducks = () => F.fall.in.filter(Boolean).length >= ((TE.planets.numbers(F.who) || {}).moons || []).length;
  // What it was, what it does, and how many have come along.
  function told(n) {
    const q = F.meal;
    U.hush();
    if (q.eaten) U.voice(q.eaten, { p: 9, secs: 4.6 });
    U.voice(q.does, { p: 9, secs: 6.4 });
    if (n) U.voice(`${n === 20 ? 'Twenty' : n === 10 ? 'Ten' : TE.fmt(n)} more golden toads have come. That makes ${TE.fmt(S.golden)}.`, { p: 9, secs: 5 });
  }
  // They come in one behind the other, and find their places (scene.js). was: how many there were
  const come = was => {
    V.comers = { from: was, t: V.t, secs: 5 };
    A.sfx('small', { secs: 5 });
  };
  function* breath() {
    U.hush();
    V.noFlies = true;
    for (const q of [V.hero, ...V.toads]) {
      q.puffTo = 1;
      q.puffT = 1;
    }
    yield 1;
    go('reach', 1, 0.8);
    A.sfx('rise');
    yield 0.85;
  }
  // The Moon had an ending. The others each have a moment of their own.
  function* again() {
    yield* breath();
    caught();
    yield 0.85;
    yield letGo();
    go('reach', 0, 0.12);
    go('gape', 0, 0.15);
    V.hero.gulp = 1;
    A.sfx('gulp');
    const was = S.golden,
      n = g.eat();
    V.comers = { from: was, t: Infinity, secs: 1 };
    night();
    V.syncToads(true);
    yield 0.4;
    yield ducks;
    yield 0.6;
    A.sfx('hic');
    F.v.hic = 1;
    go('hic', 0, 0.9);
    V.hero.sqv = -9;
    yield 0.7;
    told(n);
    come(was);
    yield 2.6;
    if (!S.hats.fly) {
      yield 5;
      U.hush();
      yield* nose();
    }
  }
  // The Sun. It takes longer, because afterwards it is dark, and it stays dark.
  function* sun() {
    $('#game').classList.add('hushed');
    away(true);
    A.state.hush = 0;
    go('hush', 1, 3);
    go('still', 0.85, 3);
    yield 1.2;
    yield* breath();
    // it is as hot as it looks
    A.sfx('hot');
    F.v.reach = 0.99;
    go('reach', 0.62, 0.22);
    for (const q of [V.hero, ...V.toads]) V.hop(q, 0.4);
    yield 1.1;
    go('reach', 1, 0.4);
    yield 0.45;
    caught();
    yield 1.1;
    const down = letGo();
    V.bg.travel(0.76, 5600); // the evening comes down with it
    yield () => down() || V.t - F.fall.t > 5.6;
    // and for a moment it is right behind you
    U.hush();
    go('ecl', 1, 1.3);
    yield 1.4;
    A.sfx('moon');
    say('That is called a total eclipse. They never last longer than seven and a half minutes. This one will.', 5.2);
    yield 5.6;
    go('dark', 1, 0.3);
    go('ecl', 0, 0.8);
    F.v.reach = 0;
    F.fall.t = -99;
    F.fall.in = [];
    U.hush();
    yield 1;
    V.hero.gulp = 1;
    A.sfx('gulp');
    const was = S.golden,
      n = g.eat();
    V.comers = { from: was, t: Infinity, secs: 1 };
    V.held = 0.76;
    V.syncToads(true);
    yield 2.2;
    A.sfx('hic');
    F.v.hic = 1;
    go('hic', 0, 0.9);
    go('glow', 1, 1.6);
    V.hero.sqv = -9;
    yield 1.3;
    // Eyes, in pairs. They have seen this before.
    go('eyes', 1, 2.2, t => t);
    for (let i = 0; i < 6; i++) {
      A.sfx('eyes', { i });
      yield 0.36;
    }
    go('dark', 0, 3);
    go('eyes', 0, 2);
    told(n);
    come(was);
    go('hush', 0, 6);
    go('still', 0, 6);
    yield 4.6;
  }
  // Whoever has seen enough of it has eaten it all the same.
  function* skipped() {
    const was = S.golden,
      n = g.isReady() ? g.eat() : 0;
    F.v = { hush: F.v.hush || 0, still: 0 };
    F.tw = [];
    F.fall = null;
    V.moon.gone = true;
    V.held = 0.76;
    V.bg.travel(0.76, 300);
    V.syncToads(true);
    go('hush', 0, 1);
    if (n) {
      told(n);
      come(was);
    }
    yield 1.2;
  }

  function play() {
    if (F.on) return;
    g = TE.game;
    S = g.state;
    if (g.meal() && g.meal().id === 'earth') return TE.void && TE.void.eat();
    if (!g.isReady()) return;
    F.on = true;
    F.meal = g.meal();
    F.who = F.meal.id;
    for (const n of document.querySelectorAll('.back,.post,.wallfly')) n.remove();
    F.v = {};
    F.tw = [];
    F.wait = 0;
    F.fly = null;
    F.moonAt = null;
    shape = null;
    tapped = null;
    F.fall = null;
    F.how = {};
    F.long = !S.life.eclipses;
    hooks();
    F.it = F.long ? first() : F.who === 'sun' ? sun() : again();
    if (F.long || F.who === 'sun') offerSkip(F.long ? 14000 : 5000);
  }
  function offerSkip(ms) {
    const b = U.el('button', 'quiet skip', 'Skip');
    TE.paperEnd.skip(b);
    b.onclick = () => {
      b.remove();
      F.skip = true;
    };
    F.btn = b;
    setTimeout(() => {
      if (F.on && b === F.btn) document.body.append(b);
    }, ms);
  }
  function step(dt) {
    if (!F.on) return;
    if (F.skip && !F.long) {
      F.skip = false;
      F.it = skipped();
      F.wait = 0;
    }
    if (F.skip && F.long) {
      F.skip = false;
      if (!S.life.eclipses) g.eat();
      V.moon.gone = true;
      V.syncToads(true);
      S.flags.ending = 2;
      night();
      F.v = { dark: 0.15, glow: 1, gold: 1, more: 1 };
      F.tw = [];
      F.fly = null;
      A.drop('ride');
      go('hush', 0, 1);
      F.it = (function* () {
        yield () => credits();
      })();
      F.wait = 0;
    }
    for (const q of F.tw) {
      q.t += dt;
      F.v[q.k] = lerp(q.a, q.b, q.ease(clamp(q.t / q.d, 0, 1)));
      if (q.t >= q.d) F.v[q.k] = q.b;
    }
    F.tw = F.tw.filter(q => q.t < q.d);
    if (F.v.hush !== undefined) A.state.hush = F.v.hush;
    A.state.still = F.v.still || 0;
    if (typeof F.wait === 'function') {
      if (!F.wait()) return;
      F.wait = 0;
    } else if ((F.wait -= dt) > 0) return;
    const r = F.it.next();
    if (r.done) return finish();
    F.wait = r.value;
  }
  F.resume = () => {
    g = TE.game;
    S = g.state;
    F.on = F.long = true;
    F.who = 'moon';
    F.fall = null;
    const read = S.flags.ending === 2;
    F.v = { dark: 0.15, glow: 1, gold: read ? 1 : 0, more: read ? 1 : 0 };
    F.tw = [];
    F.wait = 0;
    F.fly = null;
    F.moonAt = null;
    shape = null;
    tapped = null;
    V.noFlies = true;
    V.moon.gone = true;
    night();
    hooks();
    away(true);
    if (!read) go('hush', 1, 0.01);
    $('#game').classList.add('hushed');
    U.hush();
    F.it = read
      ? (function* () {
          yield () => credits();
        })()
      : last();
    if (!read) offerSkip(3000);
  };
  function finish() {
    F.on = false;
    delete S.flags.ending;
    F.fly = F.fall = null;
    F.v = {};
    TE.paperEnd.forget();
    V.overSky = V.overWater = V.over = V.onTap = V.lookAt = V.covered = null;
    away(false);
    V.noFlies = false;
    V.moon.gone = !!S.flags.moonless;
    if (F.long) S.time = V.held || S.time; // it is still night afterwards, so nothing jumps
    if (F.who === 'sun') V.bg.travel(null, 900);
    V.held = 0;
    A.state.hush = A.state.still = 0;
    if (F.btn) F.btn.remove();
    $('#game').classList.remove('hushed');
    if (F.long) {
      U.hush();
      U.voice('There are a great many stars. They look a lot like flies.', { p: 6, secs: 6 });
    }
    TE.main.save();
    U.refresh(true);
  }
})(window);
