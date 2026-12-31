/* Toadal Eclipse: the deliveries.
   Some of what you buy is somebody, or something, that is going to stand in the pond from now on. Here they get there.
   Cows walk, and somebody finds the switch for the porch light. Two of the kings are not for sale and are no frogs either, but they come
   the same way: the log floats in and is crowned, and the stork lands (court.js says when).
   The rules had it all from the first moment; until it has arrived, scene.js asks here where it is. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    { oval, line, smooth, mix, alpha } = TE.draw,
    { LOOKS, HATS } = TE.toads,
    { shut, push, spread, watch, stare, BIGGER, NO_PAD } = TE.arrivals;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3);
  const S = () => TE.game.state,
    everybody = () => [V.hero, ...V.toads],
    pan = x => (x / V.W) * 1.4 - 0.7;

  /* ---------- on the way ---------- */
  // t is how long it has been coming. It starts a little before nothing, because its picture is still crossing the page.
  const LEAD = -0.36,
    due = {};
  const send = (id, step, o) => (due[id] = { t: LEAD, was: LEAD, x: 0, y: 0, gone: true, step, ...o });
  const now = (L, at) => L.was < at && L.t >= at; // has this moment just come?
  function step(dt) {
    for (const id in due) {
      const L = due[id];
      L.was = L.t;
      L.t += dt;
      if (shut() || L.step(L, L.t, dt)) delete due[id];
    }
  }
  V.join('way', (what, i) => due[what === 'cow' ? 'cow' + i : what]);
  // What is still in the air on its way to the far bank is as far away as it is, so it gets the same air (see farBank in scene.js).
  let hazy = null;
  function distant(c, x, y, r, fn) {
    const d = V.dpr,
      n = Math.ceil(r * 2 * d);
    if (!hazy) hazy = document.createElement('canvas');
    if (hazy.width < n || hazy.height < n) hazy.width = hazy.height = n;
    const k = hazy.getContext('2d');
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-over';
    k.clearRect(0, 0, hazy.width, hazy.height);
    k.setTransform(d, 0, 0, d, (r - x) * d, (r - y) * d);
    fn(k);
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-atop';
    k.fillStyle = alpha(...TE.light.bank);
    k.fillRect(0, 0, n, n);
    c.drawImage(hazy, 0, 0, n, n, x - r, y - r, r * 2, r * 2);
  }

  /* ---------- cows ---------- */
  // They walk. They come from the side they are facing away from, at the speed of somebody who has not been told why.
  function walk(i, wait = 0, last) {
    const [across, large] = V.herd(i), // where they stand and how large they are
      x = across * V.W,
      size = large * V.U,
      from = i % 2 ? V.W - x + size * 0.95 : -x - size * 0.95;
    send('cow' + i, stepCow, { i, last, t: LEAD - wait, size, from, x: from, need: Math.max(1.2, Math.abs(from) / (V.U * 0.26)), foot: 0 });
  }
  function stepCow(w, t, dt) {
    const k = ramp(t, 0, w.need),
      was = w.x,
      there = k >= 1;
    w.x = w.from * Math.pow(1 - k, 1.25);
    w.gone = t <= 0;
    w.walk = there ? undefined : Math.abs(w.from - w.x) / (w.size * 0.078); // a leg for every so much of the bank
    w.y = there || V.calm ? 0 : -Math.abs(Math.sin(w.walk)) * w.size * 0.025;
    V.busyBank = V.t + 0.1;
    if (w.gone) return;
    const x = V.herd(w.i)[0] * V.W + w.x,
      y = V.hz * V.H - w.size * 0.7;
    // She came with flies. They keep up until she stops, and then they have a look round.
    if (!w.swarm) {
      w.swarm = Array.from({ length: w.i < 2 ? 5 : 2 }, () => V.newFly('fly', { x: x + rnd(-0.6, 0.6) * w.size, y: y - rnd(0, 0.6) * w.size }));
      V.flies.push(...w.swarm);
    }
    if (!there)
      w.swarm.forEach((f, j) => {
        if (f.dead || f.held) return;
        f.perch = null;
        f.wait = 0;
        f.x += (w.x - was) * 0.8;
        f.wx = x + (w.from < 0 ? 0.5 : -0.5) * w.size + Math.cos(t * 3 + j * 1.3) * w.size * 0.7;
        f.wy = y - w.size * (0.35 + 0.3 * Math.sin(t * 2.3 + j * 2));
      });
    if (Math.random() < dt * 7) stare(x, y, 0.8, 0.05);
    const foot = there ? w.foot : Math.floor(w.walk / Math.PI);
    if (foot !== w.foot && foot % 2) A.sfx('bell', { pan: pan(x) });
    w.foot = foot;
    if (!now(w, w.need + 0.35)) return;
    moo(w.i);
    if (w.i === 1) V.after(0.95, () => moo(0));
    if (w.last) [3, 0, 4, 1, 2].forEach((i, j) => V.after(0.7 + j * 0.2, () => moo(i)));
    return true;
  }
  function moo(i) {
    if (shut()) return;
    const x = V.herd(i)[0] * V.W;
    A.sfx('low', { n: i, pan: pan(x) });
    V.say({ x, y: V.hz * V.H, size: V.herd(i)[1] * V.U, dropY: 0, hop: 0 }, 'moo', i ? '' : 'The cow', 1.3);
  }

  /* ---------- kings ---------- */
  // King Log. It takes him some time to get to the middle. Then a crown comes down on him, and everybody bows, more or less together.
  const KING = 0.47,
    NEAR = 2.5,
    CROWN = 2.95;
  function stepLog(L, t, dt) {
    const U = V.U,
      after = t - NEAR,
      x = V.W * KING + (L.x = -(V.W * KING + U * 0.2) * Math.pow(1 - ramp(t, 0, NEAR), 1.8)),
      y = V.waterY(0);
    if (after > 0 && !V.calm) L.x += U * 0.01 * (Math.exp(-2.4 * after) * Math.cos(7 * after) - Math.exp(-6 * after)); // he bumps into the middle
    L.gone = t <= 0;
    L.bare = t < CROWN + 0.3;
    V.busyBank = V.t + 0.1;
    if (L.gone) return;
    if (after < 0 && (L.wake = (L.wake || 0) - dt) < 0) {
      L.wake = 0.12;
      V.ripple(x + U * 0.15, y + U * 0.01, U * 0.05);
      A.sfx('lap', { pan: pan(x) });
    }
    if (t < CROWN && Math.random() < dt * 9) stare(x, y - U * 0.06, 0.7, 0.25);
    if (now(L, NEAR)) {
      A.sfx('clack', { f: 180 });
      for (const q of V.toads) if (q.v < 0.05) push(q, 0.1, 0.4);
    }
    if (now(L, CROWN)) stare(x, y - U * 0.3, 0.32);
    if (now(L, CROWN + 0.3)) {
      A.sfx('crowned');
      stare(x, y - U * 0.1, 1.2);
      V.smack(x + U * 0.028, y - U * 0.13, U * 0.03, true);
    }
    if (now(L, CROWN + 0.62) && !V.calm) for (const q of everybody()) q.bow = V.t + rnd(0, 0.12);
    return t > CROWN + 1.2;
  }
  function drawCrown(c, U) {
    const L = due.log;
    if (!L || L.t < CROWN || L.t >= CROWN + 0.3) return;
    const k = (L.t - CROWN) / 0.3,
      s = (U * 0.2) / 100, // where it goes is said in the log's own units (icons-ups.js)
      x = V.W * KING + L.x + 14 * s,
      y = lerp(-U * 0.05, V.waterY(0) - 56 * s, k * k);
    distant(c, x, y, U * 0.06, g => {
      if (TE.paperIcons.crown(g, x, y, s, k)) return;
      g.translate(x, y);
      g.rotate(-0.1 + (1 - k) * 0.5);
      g.scale(s * 0.88, s * 0.88);
      HATS.crown(g);
    });
  }

  // King Stork. Down out of the evening, with his legs out in front of him, on to the far bank. Everybody makes themselves small.
  const DOWN = 1.45;
  const storkAt = t => {
    const k = ramp(t, 0, DOWN),
      { x, y } = V.kingAt();
    return [lerp(-V.U * 0.25, x, 1 - Math.pow(1 - k, 1.7)), lerp(y - V.U * 0.2, y, k * k) - Math.sin(k * Math.PI) * V.U * 0.03];
  };
  function stepStork(L, t, dt) {
    const U = V.U;
    L.gone = t < DOWN;
    V.busyBank = V.t + 0.1;
    if (t > 0 && L.gone) {
      if (Math.floor(L.was * 4.5) !== Math.floor(t * 4.5)) A.sfx('wing', { pan: pan(storkAt(t)[0]) });
      if (Math.random() < dt * 12) stare(...storkAt(t), 0.4, 0.4);
    }
    if (now(L, DOWN)) {
      const [x, y] = storkAt(DOWN);
      V.burst(x, y, 10, ['#8fb56a', '#6d8f4e', '#d9cf9c'], 0.6, 1); // some grass
      A.sfx('thud', { size: 0.8, pan: pan(x) });
      A.sfx('crowned');
      stare(x + U * 0.06, y - U * 0.25, 1.4);
      for (const f of V.flies)
        if (V.plain(f) && !f.still && Math.hypot(f.x - x, f.y - y + U * 0.15) < U * 0.35) f.vx += (Math.sign(f.x - x) || 1) * U * 0.5;
    }
    if (now(L, DOWN + 0.12)) thrill();
    if (now(L, DOWN + 0.75)) {
      V.hero.gulp = 1;
      V.hero.side = 0;
      A.sfx('glp', { big: true });
    }
    return t > DOWN + 1;
  }
  // Everyone is thrilled. This is what it looks like. They are thrilled again every time he eats somebody.
  function thrill() {
    if (!V.calm && !shut()) for (const q of everybody()) q.small = V.t + rnd(0, 0.1);
  }
  const FEATHERS = [[-6, 4], [8, -8], [34, -13], [66, -8], [86, 4], [70, 9], [52, 14], [28, 16], [6, 13]];
  function wing(g, x, y, k, turn, col) {
    if (TE.paperIcons.pinion(g, x, y, k, turn, col !== '#fdfaf0')) return;
    const edge = () => {
      g.beginPath();
      smooth(g, FEATHERS);
    };
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.rotate(turn);
    edge();
    g.lineWidth = 5;
    g.strokeStyle = '#1d2630';
    g.stroke();
    edge();
    g.fillStyle = col;
    g.fill();
    g.clip();
    g.beginPath();
    g.moveTo(8, 20);
    g.quadraticCurveTo(46, 2, 90, -16);
    g.lineTo(96, 24);
    g.closePath();
    g.fillStyle = '#2f3742';
    g.fill();
    g.restore();
  }
  // The rest of him is in icons-ups.js, with his wings folded. This is him with them out, and the moment when he puts them away.
  function drawStork(c, U) {
    const L = due.stork;
    if (!L || L.t <= 0) return;
    const t = L.t,
      fold = ramp(t, DOWN, DOWN + 0.28),
      near = ramp(t, DOWN - 0.5, DOWN),
      flap = V.calm ? 0.2 : Math.sin(t * lerp(8, 27, near)) * lerp(0.5, 0.75, near) - 0.15,
      z = V.kingAt().z,
      [x, y] = storkAt(t),
      at = [x - z * 0.06, y - z * 0.56];
    if (fold >= 1) return;
    distant(c, x, y - z * 0.5, z * 0.95, g => {
      if (fold > 0) return wing(g, ...at, (z / 100) * (1 - fold * 0.75), Math.PI - 0.5 - fold * 0.35, '#fdfaf0');
      wing(g, ...at, z / 100, flap - 0.35, '#dcd8cc');
      TE.icons.drawStork(g, x, y, z, 0, { dry: 1 });
      wing(g, ...at, z / 100, Math.PI + 0.35 - flap, '#fdfaf0');
    });
  }

  /* ---------- the porch light ---------- */
  // In the garden it is on the house. Everywhere else somebody has put up a post, and has not said who.
  const lampAt = () =>
    S().pond === 'garden' ? [V.W * 0.2 - V.U * 0.083, V.hz * V.H - V.U * 0.088] : [V.W * 0.128, V.hz * V.H - V.U * 0.105];
  let glow = null;
  function glowStamp() {
    if (glow) return glow;
    glow = document.createElement('canvas');
    glow.width = glow.height = 128;
    const k = glow.getContext('2d'),
      g = k.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,236,170,.95)');
    g.addColorStop(0.18, 'rgba(255,222,130,.55)');
    g.addColorStop(0.5, 'rgba(255,206,104,.18)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 128);
    return glow;
  }
  // The lamp itself, 60 by 130 with the light at 30, 20. Painted when the hour changes, and stamped.
  const lamp = { cv: null, key: '' };
  TE.lost.on(() => ((glow = null), (lamp.key = '')));
  function lampStamp(on, z) {
    const L = V.bg.light(),
      wood = mix(L.near, '#1d2630', 0.35),
      house = S().pond === 'garden',
      key = [on, house, wood, z, V.dpr].join();
    if (key === lamp.key) return lamp.cv;
    lamp.key = key;
    if (!lamp.cv) lamp.cv = document.createElement('canvas');
    lamp.cv.width = Math.ceil(60 * z * V.dpr);
    lamp.cv.height = Math.ceil(130 * z * V.dpr);
    const c = lamp.cv.getContext('2d'),
      shape = (pts, fill) => {
        c.beginPath();
        pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.stroke();
      };
    c.scale(z * V.dpr, z * V.dpr);
    c.translate(30, 20);
    line(c, house ? [[0, -14], [12, -17], [26, -8]] : [[0, 14], [0, 104]], house ? 4 : 6, wood);
    c.lineWidth = 2.6;
    shape([[-8, -8], [8, -8], [6, 12], [-6, 12]], on ? '#fff3b8' : mix(L.far, '#ffffff', 0.25));
    shape([[-11, -7], [0, -16], [11, -7]], wood);
    return lamp.cv;
  }
  // It takes it a moment to be sure.
  function flicker(t) {
    if (t < 0.3) return t < 0 ? 0 : t < 0.05 ? 1 : t < 0.12 ? 0 : t < 0.17 ? 0.8 : 0;
    return 1 + 0.6 * Math.exp(-5 * (t - 0.3)) * Math.min(1, (t - 0.3) * 20);
  }
  function drawLamp(c, U) {
    if (!S().up.light || V.only) return;
    const L = V.bg.light(),
      t = due.light ? due.light.t : 9,
      on = V.calm ? ramp(t, 0, 0.6) : flicker(t),
      lit = on * (0.34 + 0.66 * Math.max(L.night, L.dusk * 0.85)), // it is on in the day as well. Nobody has noticed
      [x, y] = lampAt(),
      z = U * 0.0011,
      r = U * 0.15 * (0.85 + 0.15 * on),
      g = glowStamp();
    if (lit > 0.02 && !TE.paperPond.porch(c, x, y, U, lit)) {
      c.globalAlpha = Math.min(1, lit);
      c.drawImage(g, x - r, y - r, r * 2, r * 2);
      c.globalAlpha = Math.min(1, lit * 0.7);
      c.drawImage(g, x - U * 0.035 + Math.sin(V.t * 1.6) * 1.5, V.hz * V.H, U * 0.07, U * 0.2);
    }
    c.globalAlpha = ramp(t, LEAD, LEAD + 0.25);
    if (!TE.paperIcons.lamp(c, S().pond === 'garden', on > 0.5, x, y, z)) c.drawImage(lampStamp(on > 0.5, z), x - 30 * z, y - 20 * z, 60 * z, 130 * z);
    c.globalAlpha = 1;
    // the moths. He does it for them
    if (t < 1 || L.night + L.dusk < 0.5 || TE.paperPond.moths(c, x, y, U)) return;
    c.fillStyle = '#f4ead0';
    for (let i = 0; i < 2; i++) {
      const a = V.t * (2.3 + i * 0.9) + i * 2.6;
      oval(
        c,
        x + Math.cos(a) * U * (0.026 + 0.012 * Math.sin(V.t * 1.7 + i)),
        y + Math.sin(a * 1.3) * U * 0.022,
        U * 0.0055 * (0.55 + 0.45 * Math.abs(Math.sin(V.t * 19 + i))),
        U * 0.0042,
        a
      );
      c.fill();
    }
  }
  function stepLight(L, t) {
    if (now(L, 0)) A.sfx('lamp', { pan: -0.5 });
    if (now(L, 0.3)) {
      // more flies about. This is where from
      const [x, y] = lampAt();
      for (let i = 0; i < 4; i++) V.flies.push(V.newFly('fly', { x: x + rnd(-6, 6), y: y + rnd(-6, 6), grow: 0.1 }));
      stare(x, y, 1.1, 0.7);
    }
    return t > 2;
  }

  /* ---------- a dropped sandwich ---------- */
  // Egg.
  const LIES = [0.33, 0.13],
    DROP = [0.12, 0.5];
  function stepSandwich(L, t) {
    if (now(L, DROP[1])) {
      const x = V.W * LIES[0],
        y = V.waterY(LIES[1]);
      V.splash(x, y + V.U * 0.03, V.U * 0.09);
      A.sfx('plop', { size: 1.3, pan: pan(x) });
      A.sfx('clack', { f: 150 });
      stare(x, y, 1.8);
      V.busyBank = V.t + 0.1;
    }
    return t > DROP[1] + 0.1;
  }
  function drawSandwich(c, W, H, U) {
    if (!S().up.sandwich || (due.sandwich && due.sandwich.t < DROP[1])) return;
    const k = U * 0.0021,
      x = W * LIES[0],
      y = V.waterY(LIES[1]) + Math.sin(V.t * 1.3) * U * 0.002;
    c.save();
    c.beginPath();
    c.rect(x - U * 0.1, y - U * 0.1, U * 0.2, U * 0.1 + 15 * k); // the crust is under water
    c.clip();
    oval(c, x, y + 15 * k, 22 * k, 4 * k);
    c.fillStyle = 'rgba(3,40,42,.35)';
    c.fill();
    c.translate(x, y);
    c.rotate(Math.sin(V.t * 0.9) * 0.03);
    c.scale(k, k);
    TE.icons.UPS.sandwich(c);
    c.restore();
  }
  function drawFalling(c, U) {
    const L = due.sandwich;
    if (!L || L.t < DROP[0] || L.t >= DROP[1]) return;
    const p = ramp(L.t, ...DROP),
      x = V.W * LIES[0] + U * 0.05 * (1 - p),
      y = lerp(-U * 0.1, V.waterY(LIES[1]), p * p);
    distant(c, x, y, U * 0.07, g => {
      g.translate(x, y);
      g.rotate((1 - p) * -5);
      g.scale(U * 0.0021, U * 0.0021);
      TE.icons.UPS.sandwich(g);
    });
  }

  /* ---------- things that happen to everybody ---------- */
  // Bigger lily pads: outwards from you, one after another.
  function widen() {
    const far = q => Math.hypot(q.x - V.hero.x, q.y - V.hero.y) / V.U;
    everybody()
      .filter(q => q.hero || !NO_PAD[q.id])
      .sort((a, b) => far(a) - far(b))
      .forEach((q, i) => {
        const wait = 0.05 + Math.min(0.7, far(q) * 0.75);
        spread(q, 1 / BIGGER, wait);
        V.after(wait, () => {
          if (!V.calm) q.sqv += 6;
          push(q, 0.12);
          if (i < 12) A.sfx('onemore', { i, size: 1, pan: pan(q.x) });
        });
      });
  }
  // Sixteen tesla. Everybody floats a bit, for as long as it takes to notice, and is put down again.
  const UP = 3.4;
  function stepMagnet(L, t) {
    everybody().forEach((q, i) => {
      const s = t - (q.x / V.W) * 0.5;
      if (s <= 0 || L.down.has(q)) return;
      if (q.dropY || q.up || q.on || q.show || q.id === 'spadefoot' || q.id === 'purple') return void (q.drift = 0); // held on to, one way or another
      const k = soft(ramp(s, 0, 0.9));
      q.hopv = 0;
      if (s < UP) {
        q.hop = V.U * (0.075 + 0.012 * Math.sin(V.t * 1.9 + q.seed)) * k;
        q.drift = Math.sin(V.t * 1.3 + q.seed * 2) * 0.12 * k;
        return;
      }
      L.down.add(q);
      q.drift = 0;
      V.after(0.24, () => {
        push(q, 0.2, rnd(-0.5, 0.5));
        if (i % 3 === 0) A.sfx('plop', { size: LOOKS[q.id].scale, pan: pan(q.x) });
      });
    });
    return t > UP + 0.6;
  }
  V.join('pose', (q, P) => {
    if (q.drift && !due.magnet) q.drift = 0;
    if (q.drift) {
      P.lean = (P.lean || 0) + q.drift;
      P.dangle = 1;
    }
    if (q.bow !== undefined) {
      const t = V.t - q.bow;
      P.squash += 1.5 * soft(ramp(t, 0, 0.18)) * (1 - soft(ramp(t, 0.55, 0.85)));
      if (t > 0.1 && t < 0.7) P.blink = 1;
      if (t > 0.9) q.bow = undefined;
    }
    if (q.small !== undefined) {
      const t = V.t - q.small;
      P.squash += 1.7 * eOut(ramp(t, 0, 0.09)) * (1 - soft(ramp(t, 0.85, 1.3)));
      if (t > 1.3) q.small = undefined;
    }
  });

  /* ---------- somebody has bought one ---------- */
  const THINGS = {
    cow: () => walk(0),
    cow2: () => walk(1),
    cow3() {
      walk(4);
      walk(2, 0.35);
      walk(3, 0.7, true);
    },
    log: wait => send('log', stepLog, { bare: true, t: LEAD - wait }),
    stork: wait => send('stork', stepStork, { t: LEAD - wait }),
    light: () => send('light', stepLight),
    sandwich: () => send('sandwich', stepSandwich),
    pads: widen,
    tesla() {
      if (V.calm) return stare(V.W * 0.5, -V.H, 2);
      A.sfx('hum');
      send('magnet', stepMagnet, { t: 0, down: new Set() });
    }
  };
  const bought = (u, wait = 0) => !shut() && THINGS[u.id] && THINGS[u.id](wait);
  // Where its picture goes when it leaves the shop: to wherever the thing itself is about to come from.
  const GATES = {
    cow: () => [6, V.hz * V.H, 0.13],
    cow2: () => [V.W - 6, V.hz * V.H, 0.13],
    cow3: () => [6, V.hz * V.H, 0.13],
    light: () => [...lampAt(), 0.05],
    sandwich: () => [V.W * LIES[0], 10, 0.05]
  };
  function gate(u) {
    if (!GATES[u.id]) return null;
    const [x, y, z] = GATES[u.id]();
    return { x, y, size: V.U * z, cow: 1 };
  }
  // Is it still on its way? Then what there is to say about it can wait.
  const coming = id => !!due[id === 'cow' ? 'cow0' : id] && !(id === 'log' && due.log.t > 0.9);

  V.join('step', step);
  V.join('sky', (c, W, H, U) => drawLamp(c, U));
  // It lies in the water like everybody else, so whoever sits further back sits behind it. In the old pictures it is part of the far bank, haze and all.
  V.join('bank', (...a) => TE.paperPond.now || drawSandwich(...a));
  V.join('among', () => (TE.paperPond.now && S().up.sandwich ? [{ v: LIES[1], draw: drawSandwich }] : []));
  V.join('water', (c, W, H, U) => {
    drawStork(c, U);
    drawCrown(c, U);
    drawFalling(c, U);
  });
  TE.deliveries = { bought, gate, coming, thrill, due };
})(typeof window !== 'undefined' ? window : globalThis);
