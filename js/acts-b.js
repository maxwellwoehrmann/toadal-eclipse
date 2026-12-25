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
  let g = null;
  const shut = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on);
  const passed = (s, at) => s.was < at && s.t >= at;
  function begin(kind, cast, done, o) {
    g = TE.game;
    if (on[kind]) pay(on[kind]); // somebody has said the same thing twice
    return (on[kind] = { kind, cast, done, t: 0, was: 0, paid: false, ...o });
  }
  // It has gone this well, from 0 to 1. at: where the sum comes from.
  function pay(s, score = 0.5, at) {
    if (s.paid) return;
    s.paid = true;
    if (at) s.cast.at = at;
    s.done(score);
  }
  // Nobody is looking any more, or the rules have decided that it is over: whatever it was, it is not there now.
  function dropped(s) {
    if (!shut() && !(s.cast.done && !s.paid)) return false;
    delete on[s.kind];
    pay(s);
    return true;
  }
  // The labels at the side make room while there is something on (style.css).
  let acting = false;
  function makeWay() {
    let some = false;
    for (const k in on) some = some || !!k;
    if (some !== acting) document.querySelector('#pond').classList.toggle('acting', (acting = some));
  }
  // The giga frog of a kind: its feet, and how large it is.
  function her(kind) {
    const G = TE.giants || {},
      q = G.of && G.of(kind);
    if (q) return { x: q.x, y: q.y, z: q.size, q };
    const all = G.all ? G.all() : [],
      i = all.indexOf(kind),
      p = i >= 0 && G.seat && G.seat(i, all.length);
    return p ? { x: p.x, y: p.y, z: p.z } : { x: V.W * 0.3, y: V.hz * V.H + V.U * 0.03, z: V.U * 0.3 };
  }
  const sheet = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w));
    cv.height = Math.max(1, Math.ceil(h));
    return cv;
  };
  const kept = {};
  const keep = (id, key, fn) => (kept[id] && kept[id].key === key ? kept[id].cv : (kept[id] = { key, cv: fn() }).cv);

  /* ---------- the Surinam toad: Full term ---------- */
  // She carries her eggs in the skin of her back, each of them in a room of its own with a lid on it, and they stay in there until they are
  // toads. That is all true. Then one morning the lids go up. Every one of these stands for a good many of the ones that rares.js has counted.
  const KIDS = 36, // how many of them there are to be seen
    CHEERS = 10,
    ROOMS = [[0, 5], [-14, -9], [14, -9], [-26, 5], [26, 5], [-13, 19], [13, 19]], // where they are, in her own units, from the middle of her back
    WHEE = ['whee', 'look', 'again', 'higher', 'mum', 'hello', 'yes', 'is that a fly', 'who are you', 'all of us'],
    OFF = ['you as well', 'off you go', 'it is only water', 'the others have gone', 'no'];
  let kids = []; // the ones who are out, whoever they belong to
  // Where the middle of her back is, and how large it is next to what it used to be: from her picture, so it does not matter who has painted it.
  const bulks = {};
  function bulk(kind) {
    if (bulks[kind]) return bulks[kind];
    const b = { x: 0, y: 0, w: 1, h: 1 };
    try {
      const cv = sheet(110, 85),
        c = cv.getContext('2d', { willReadFrequently: true });
      c.drawImage(TE.toads.bodySprite(kind, 100), 0, 0, 110, 85);
      const a = c.getImageData(0, 0, 110, 85).data;
      let n = 0,
        X = 0,
        Y = 0;
      const each = fn => {
        for (let y = 0; y < 85; y++) for (let x = 0; x < 110; x++) if (a[(y * 110 + x) * 4 + 3] > 200) fn(x * 2 - 109, y * 2 - 124);
      };
      each((x, y) => (n++, (X += x), (Y += y)));
      (X /= n), (Y /= n);
      let vx = 0,
        vy = 0;
      each((x, y) => ((vx += (x - X) ** 2), (vy += (y - Y) ** 2)));
      if (n > 200) Object.assign(b, { x: X, y: Y + 7.4, w: Math.sqrt(vx / n) / 34, h: Math.sqrt(vy / n) / 24 });
    } catch (_) {
      // nobody is allowed to look at the picture. Then it is as it was in the first one
    }
    return (bulks[kind] = b);
  }
  // Small ones, painted once each: on the way up, on the way down with their eyes shut, and the part of them that is above the water.
  function tiny(how, z) {
    const id = TE.variants.dress('common'),
      Z = Math.max(24, Math.ceil(z / 8) * 8);
    return keep('tiny' + how, [id, Z, V.dpr, TE.light.stamp ? Math.round(TE.light.night * 4) : 0].join(), () => {
      const cv = sheet(Z * 1.5 * V.dpr, Z * 1.6 * V.dpr),
        c = cv.getContext('2d'),
        pose = { up: { dangle: 1, wide: 1, look: { x: 0.2, y: -0.5 }, open: 0.4, squash: -0.3 }, glad: { dangle: 1, blink: 1, open: 0.8, squash: -0.2 }, swim: { look: { x: 0, y: -0.3 }, wide: 0.4 }, peep: { wide: 1, look: { x: 0, y: 0 } } }[how];
      c.scale(V.dpr, V.dpr);
      if (how === 'swim' || how === 'peep') {
        c.beginPath();
        c.rect(0, 0, Z * 1.5, Z * (how === 'swim' ? 0.72 : 0.78));
        c.clip();
      }
      TE.toads.drawToad(c, id, Z * 0.75, Z * 1.15, Z, pose, V.dpr, 'near', 1);
      return cv;
    });
  }
  const stamp = (c, how, x, y, z, a = 0) => {
    const cv = tiny(how, z),
      w = z * 1.5,
      h = z * 1.6;
    if (!a) return c.drawImage(cv, x - w / 2, y - z * 0.75, w, h);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.drawImage(cv, -w / 2, -z * 0.75, w, h);
    c.restore();
  };
  // Somewhere with water in it and nobody sitting on it, if there is such a place.
  function landing(x0) {
    const { W, H } = V;
    let x = 0,
      y = 0;
    for (let i = 0; i < 9; i++) {
      x = clamp(x0 + rnd(-0.62, 0.62) * W, W * 0.07, W * 0.9);
      y = V.waterY(rnd(0.12, 1));
      if (!TE.water.padAt(x, y) && y < H - 8) break;
    }
    return [x, y];
  }
  // Out it comes. o: { x, y } where from, z how large it is going to be, up: how high it goes, and s, whose show it is.
  function jump(o) {
    if (kids.length > 60) return null;
    const [tx, ty] = o.to || landing(o.x),
      k = {
        ...{ x0: o.x, y0: o.y, x: o.x, y: o.y, tx, ty, t: 0, grow: 0.45, T: rnd(1, 1.35), up: rnd(0.3, 0.52) * V.U, z: V.U * 0.062, a: 0, spin: rnd(-1, 1) * TAU, air: true, wet: true, s: null },
        ...o
      };
    k.up = Math.min(k.up, Math.max(V.U * 0.1, Math.min(k.y0, k.ty) - V.H * 0.1));
    k.wet = TE.water.ground(k.tx, k.ty) === 'water';
    kids.push(k);
    return k;
  }
  function stepKids(dt) {
    if (!kids.length) return;
    const U = V.U;
    for (const k of kids) {
      k.t += dt;
      if (k.air) {
        const u = Math.min(1, k.t / k.T);
        k.x = lerp(k.x0, k.tx, u);
        k.y = lerp(k.y0, k.ty, u * u * 0.4 + u * 0.6) - 4 * k.up * u * (1 - u);
        k.a = V.calm ? 0 : k.spin * (k.cheered ? 1 - Math.pow(1 - u, 2) : u);
        k.grow = k.cheered ? 1 : 0.45 + 0.55 * eOut(Math.min(1, u * 3));
        if (u < 1) continue;
        k.air = false;
        k.t = 0;
        land(k);
      } else if (k.sat) {
        // on somebody's head. It is a good place to see from
        const q = k.sat,
          p = V.topOf(q);
        k.x = p.x;
        k.y = p.y - (q.hero ? hatsOf(q) : 0);
        if (k.t > 0.85 || !p) {
          k.sat = null;
          Object.assign(k, { air: true, t: 0, x0: k.x, y0: k.y, up: U * 0.13, T: 0.6, a: 0, spin: 0 });
          [k.tx, k.ty] = landing(k.x);
          q.sqv += 4;
        }
      } else if (k.wet) {
        // the others are over there
        const far = k.t / 1.9;
        k.x += k.dir * U * 0.07 * dt * (0.5 + Math.max(0, Math.sin(k.t * 9)));
        k.y += -U * 0.085 * dt * (0.4 + Math.max(0, Math.sin(k.t * 9)));
        k.fade = Math.min(1, k.t * 9) * (1 - ramp(far, 0.6, 1));
        if (far > 1 || k.y < V.hz * V.H + U * 0.012) k.gone = true;
      } else {
        // no water. They have legs now, so that is all right
        k.x += k.dir * U * 0.22 * dt;
        k.hopping = Math.abs(Math.sin(k.t * 8)) * U * 0.03;
        k.fade = 1 - ramp(k.t, 0.8, 1.2);
        if (k.t > 1.2) k.gone = true;
      }
    }
    kids = kids.filter(k => !k.gone);
  }
  const hatsOf = q => (q.hats || []).reduce((n, h) => n + (TE.toads.HAT_TALL[h] || 24), 0) * (q.size / 100);
  function land(k) {
    if (k.on) {
      k.sat = k.on;
      k.on.sqv += 7;
      k.on = null;
      sfx('boing', { pan: pan(k.x) });
      return;
    }
    const q = V.toads.find(q => q.id === 'common') || V.hero;
    k.dir = Math.sign(q.x - k.x) || 1;
    if (!k.wet) return sfx('pat', { pan: pan(k.x) });
    TE.water.crown(k.x, k.ty, 0.55);
    V.ripple(k.x, k.ty, k.z * 0.7);
    sfx('plop', { size: 0.42, v: 0.45, pan: pan(k.x) });
  }
  // Somebody has noticed. It goes up again, and turns over.
  function cheer(k) {
    const s = k.s,
      n = s && !s.paid ? ++s.cheers : 0,
      U = V.U;
    Object.assign(k, { cheered: V.t, t: 0, x0: k.x, y0: k.y, T: rnd(0.95, 1.2), spin: (Math.random() < 0.5 ? -1 : 1) * TAU });
    k.up = Math.min(U * 0.2, Math.max(U * 0.05, k.y - V.H * 0.08));
    sfx('whee', { n, pan: pan(k.x) });
    V.burst(k.x, k.y, 5, [MINT, GOLD, '#ffffff'], 0.7, 0.9);
    V.pop(k.x, k.y - U * 0.03, WHEE[(n - 1 + WHEE.length) % WHEE.length], { size: U * 0.036, col: MINT, life: 0.9, weight: 800 });
    if (n === CHEERS) for (const o of kids) if (o.air && !o.cheered) o.spin *= 2; // and now all of them
  }

  // Where she comes up: on the side she belongs to, near enough to see who is who.
  function berth() {
    const { W, H, U } = V,
      left = her('surinam').x < V.hero.x;
    return { x: (left ? 0.23 : 0.77) * (W - (V.lane ? 40 : 0)), y: V.hz * H + U * 0.1, z: U * 0.38 };
  }
  function term(cast, done) {
    const s = begin('surinam', cast, done, { n: 0, next: 0.85, cheers: 0, last: 0, dark: 0, up: 0, sq: 0, sqv: 0, rooms: ROOMS.map(p => ({ p, open: 0, who: 0 })), q: her('surinam').q, end: 0 });
    s.at = berth();
    s.side = s.at.x < V.hero.x ? 1 : -1; // which side of her has the most room
    s.much = cast.auto ? 14 : V.slow || V.W < 500 ? 28 : KIDS;
    if (s.q) s.q.gone = true; // she cannot be in two places
    sfx('surface', { pan: pan(s.at.x) });
    V.stir(0.7);
  }
  // One of the rooms, as it is on the screen.
  const roomAt = (s, r) => {
    const { x, y, z } = s.at,
      b = bulk(TE.variants.dress('surinam')),
      k = (z / 100) * s.up,
      f = 1 + s.sq * 0.16;
    return [x + (b.x + r.p[0] * b.w) * k * f, y + (b.y + r.p[1] * b.h) * k * (1 - s.sq * 0.2), k];
  };
  function stepSurinam(dt) {
    stepKids(dt);
    const s = on.surinam;
    if (!s) return;
    if (dropped(s) || (s.end && s.t > s.end)) {
      if (s.q) s.q.gone = false;
      return void delete on.surinam;
    }
    s.at = berth();
    const { x, y, z } = s.at,
      U = V.U,
      T = s.cast.time;
    s.up = s.end ? 1 - soft(ramp(s.t, s.end - 0.45, s.end)) : V.calm ? 1 : Math.max(0.01, spring(ramp(s.t, 0, 0.42)));
    s.dark += ((s.end ? 0 : 1) - s.dark) * towards(6, dt);
    for (let i = 0, h = dt / 3; i < 3; i++) {
      s.sqv += (-s.sq * 260 - s.sqv * 13) * h;
      s.sq = clamp(s.sq + s.sqv * h, -1, 1);
    }
    for (const r of s.rooms) {
      if (r.open > 0) r.open = Math.max(0, r.open - dt / 0.34);
      if (r.who > 0) r.who = Math.max(0, r.who - dt);
    }
    if (passed(s, 0.12)) {
      TE.water.crown(x, y + z * 0.1, 1.5, z * 0.34);
      for (let i = 0; i < 3; i++) V.after(i * 0.12, () => V.ripple(x, y, z * (0.5 + i * 0.12)));
      for (const q of [...V.toads, V.hero]) q.aimAt = { x, y: y - z * 0.2, t: V.t + 1.4 };
    }
    // something is going on in there, and two of them cannot wait
    if (s.t > 0.4 && s.t < 0.85 && !V.calm) s.sq += Math.sin(s.t * 58) * 0.09;
    if (passed(s, 0.42)) (s.rooms[3].who = 0.42), sfx('peek', { n: 0 });
    if (passed(s, 0.6)) (s.rooms[2].who = 0.32), sfx('peek', { n: 2 });
    // It is like popcorn: one, and one more, and then everybody
    while (s.n < s.much && s.t >= s.next) {
      const r = s.rooms[(s.n * 3 + (s.n >> 2)) % s.rooms.length],
        [rx, ry] = roomAt(s, r),
        k = s.n / s.much,
        o = { x: rx, y: ry, s };
      if (s.n === 7 && !V.noHero) Object.assign(o, { on: V.hero, to: [V.hero.x, V.topOf(V.hero).y - hatsOf(V.hero)], up: U * 0.22 }); // the best place there is
      if (jump(o)) out1(s, r, rx, ry);
      s.next += ((T - 2.3) / s.much) * (1.75 - 1.2 * Math.sin(Math.min(1, k * 1.1) * Math.PI));
      if (s.next < s.t - 0.1) s.next = s.t;
    }
    // One of them has changed his mind. His mother has not.
    if (s.n >= s.much && !s.last && s.t > s.next + 0.12) {
      s.last = s.t;
      s.rooms[0].who = 0.6;
      sfx('peek', { n: 1 });
      V.after(0.2, () => on.surinam === s && V.say({ id: 'surinam', x: x + z * 0.36 * s.side, y: y - z * 0.04, size: z * 0.26, dropY: 0, hop: 0 }, pick(OFF), '', 0.9));
    }
    if (s.last > 0 && s.t > s.last + 0.8) {
      s.last = -s.t;
      const [rx, ry] = roomAt(s, s.rooms[0]);
      s.sqv -= 9;
      s.lad = jump({ x: rx, y: ry, s, up: U * 0.42, T: 1.1, z: U * 0.068 });
      out1(s, s.rooms[0], rx, ry);
    }
    if (!s.end && s.last < 0 && (!s.lad || !s.lad.air || s.t > T + 1.4)) {
      s.end = s.t + 0.9;
      pay(s, 0.5 + Math.min(CHEERS, s.cheers) / (CHEERS * 2), { x, y: Math.max(V.hudH + U * 0.16, y - z * 0.55) });
    }
  }
  function out1(s, r, x, y) {
    s.n++;
    r.open = 1;
    r.who = 0;
    s.sqv += V.calm ? 0.5 : 2.2;
    V.smack(x, y, V.U * 0.014);
    sfx('pop1', { n: s.n, pan: pan(x) });
  }
  function drawHer(c, W, H, U) {
    const s = on.surinam;
    if (!s) return;
    if (s.dark > 0.02) {
      c.fillStyle = `rgba(5,30,36,${s.dark * 0.3})`;
      c.fillRect(-20, -20, W + 40, H + 40);
    }
    const { x, y, z } = s.at,
      id = TE.variants.dress('surinam'),
      a = ramp(s.up, 0, 0.35);
    if (s.up < 0.03) return;
    c.globalAlpha = a;
    oval(c, x, y + z * 0.05, z * 0.62 * s.up, z * 0.27 * s.up);
    c.fillStyle = 'rgba(3,40,42,.42)';
    c.fill();
    TE.toads.drawToad(c, id, x, y, z * s.up, { squash: s.sq, look: { x: 0, y: -0.4 }, t: V.t }, V.dpr, 'near', V.sideOf({ x }));
    const L = TE.light.look(id, 'near');
    for (const r of s.rooms) {
      const [rx, ry, k] = roomAt(s, r),
        w = 7.6 * k,
        h = 5.9 * k,
        up = Math.max(r.open, Math.min(1, r.who * 6));
      // It is warm in there, and somebody has left the light on.
      if (up > 0.02) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = a * 0.7 * up;
        c.drawImage(glow(), rx - w * 2.6, ry - w * 2.6, w * 5.2, w * 5.2);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = a;
      }
      oval(c, rx, ry, w * 1.16, h * 1.2);
      c.fillStyle = L.ink;
      c.fill();
      oval(c, rx, ry, w * 0.94, h * 0.94);
      c.fillStyle = up > 0.02 ? '#ffd57a' : L.light;
      c.fill();
      if (r.who > 0) {
        const m = Math.min(1, r.who * 6);
        c.save();
        c.beginPath();
        c.rect(rx - w * 3, ry - h * 6, w * 6, h * 6.4);
        c.clip();
        stamp(c, 'peep', rx, ry + h * (2.2 - 1.9 * m), w * 2.7);
        c.restore();
      }
      if (up > 0.02) {
        // the lid is on a hinge at the back
        oval(c, rx, ry - h * (0.5 + 0.8 * up), w * 1.05, h * (0.95 - 0.55 * up));
        c.fillStyle = L.ink;
        c.fill();
        oval(c, rx, ry - h * (0.5 + 0.8 * up), w * 0.85, h * Math.max(0.1, 0.72 - 0.5 * up));
        c.fillStyle = L.light;
        c.fill();
      } else {
        c.beginPath();
        c.ellipse(rx, ry + h * 0.1, w * 0.5, h * 0.42, 0, 0.3, Math.PI - 0.3);
        c.lineWidth = Math.max(1, 1.5 * k);
        c.strokeStyle = L.dark;
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }
  // The ones in the water are under the lily pads, and the ones in the air are over everything.
  function drawWet(c, W, H, U) {
    let some = false;
    for (const k of kids) {
      if (k.air || k.sat || !k.wet) continue;
      if (!some) {
        some = true;
        c.lineCap = 'round';
      }
      const v = clamp(V.depthOf(k.y), 0, 1),
        z = k.z * (0.5 + 0.55 * v),
        kick = Math.max(0, Math.sin(k.t * 9));
      c.globalAlpha = k.fade * 0.55;
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(k.x + d * z * 0.34, k.y - z * 0.02);
        c.quadraticCurveTo(k.x + d * z * (0.6 + 0.2 * kick), k.y + z * 0.18, k.x + d * z * (0.85 + 0.25 * kick), k.y + z * (0.5 + 0.2 * kick));
      }
      c.lineWidth = Math.max(1, z * 0.07);
      c.strokeStyle = '#e8fbf2';
      c.stroke();
      c.globalAlpha = k.fade;
      stamp(c, 'swim', k.x, k.y - z * 0.2 - kick * z * 0.05, z);
    }
    c.globalAlpha = 1;
  }
  function drawKids(c, W, H, U) {
    for (const k of kids) {
      if (k.air) stamp(c, k.cheered ? 'glad' : 'up', k.x, k.y, k.z * k.grow, k.a);
      else if (k.sat) stamp(c, k.t > 0.5 ? 'glad' : 'peep', k.x, k.y - k.z * 0.28, k.z);
      else if (!k.wet) {
        c.globalAlpha = k.fade;
        stamp(c, 'up', k.x, k.y - k.hopping - k.z * 0.3, k.z);
        c.globalAlpha = 1;
      }
    }
  }
  // How many that makes. They have been here since rares.js said so; this is only the counting.
  function drawBorn(c, W, H, U) {
    const s = on.surinam;
    if (!s || !s.n) return;
    const { x, y, z } = s.at,
      k = s.last < 0 ? 1 : s.n / (s.much + 1),
      n = Math.max(s.n, Math.round((s.cast.born || 0) * k * k)),
      top = Math.max(V.hudH + U * 0.09, y - z * 0.62),
      zz = clamp(U * 0.062, 22, 56),
      a = s.end ? 1 - ramp(s.t, s.end - 0.95, s.end - 0.75) : 1;
    if (a <= 0) return;
    c.globalAlpha = a;
    V.text(c, x, top, '+' + TE.fmt(n), zz, MINT);
    V.text(c, x, top + zz * 0.62, n === 1 ? 'common toad' : 'common toads', zz * 0.44, CREAM, 0.26, 800);
    if (s.cast.recruits) V.text(c, x, top + zz * 1.12, `and ${TE.fmt(s.cast.recruits)} recruits`, zz * 0.4, CREAM, 0.26, 800);
    c.globalAlpha = 1;
  }
  V.join(
    'touch',
    (x, y, r, how) => {
      if (how !== 'tap' || !kids.length) return false;
      let best = null,
        bd = r * 1.15;
      for (const k of kids) {
        if (!k.air || k.cheered) continue;
        const d = Math.hypot(k.x - x, k.y - y) - k.z * 0.4;
        if (d < bd) (bd = d), (best = k);
      }
      if (!best) return false;
      cheer(best);
      return !V.near(x, y, r).length;
    },
    true
  );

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
      end: cast.time,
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
    pay(s, 0.5 + s.hits.length / (CRACKS * 2), { x: W / 2, y: Math.max(H * 0.34, V.hudH + U * 0.16) });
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
    if (dropped(s)) return void (V.hushed = 0);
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

  /* ---------- the cane toad: Double or quits ---------- */
  // A leaf, seen from above, with a heap of flies on it. A leaf like that has eight parts, and one of them is the gap, and in the gap there is
  // somebody with his mouth open. On every beat a light runs round and stops. The heap grows by half, or there is no heap.
  // rares.js says which, with dare(), and it is about one in eight there as well.
  const PARTS = 8,
    BEATS = [1.5, 1.35, 1.25, 1.15, 1.05, 1, 0.95], // how long until the next one. It is a heart, and it is not getting any slower
    RUN = 0.26, // the light has made up its mind, and is on its way there
    HEAPS = [9, 13, 19, 27, 38, 52, 68, 86],
    GAP = 0.98; // which way the gap points: down, and away from you
  const TAKEN = ['typical', 'fine', 'we were looking at that', 'some of us had formed a queue', 'he said there would be some left'],
    EATEN = ['it was just lying there', 'I thought you had finished', 'what heap', 'somebody had to', 'sorry, was that yours'];

  // Somebody who has turned up for this and is not one of the pond's own. He has everything that a toad in the pond has, so he can stick his tongue out.
  const extra = (id, o) => ({
    ...{ id, x: 0, y: 0, size: 1, v: 0.5, seed: rnd(0, 9), look: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, open: 0, puff: 0, puffTo: 0, sq: 0, sqv: 0, hop: 0, hopv: 0 },
    ...{ busy: 0, gulp: 0, blink: 0, nextBlink: rnd(1, 3), dropY: 0, dx: 0, dip: 0, full: 0, lean: 0, leanTo: 0, wings: 0, side: 0, hats: [], thinkIn: 9 },
    ...o
  });
  function stepExtra(q, dt) {
    for (let n = Math.ceil(dt / 0.02), i = 0; i < n; i++) {
      q.sqv += ((-q.sq * 260 - q.sqv * 15) * dt) / n;
      q.sq = clamp(q.sq + (q.sqv * dt) / n, -1.2, 1.2);
    }
    q.busy = Math.max(0, q.busy - dt);
    q.open += ((q.busy > 0 ? 1 : 0) - q.open) * Math.min(1, dt * (q.busy > 0 ? 26 : 60));
    if (q.gulp > 0) q.gulp = Math.max(0, q.gulp - dt * 4.2);
    if ((q.nextBlink -= dt) < 0) q.nextBlink = rnd(1.6, 5);
    q.blink = q.nextBlink < 0.12 ? 1 : 0;
    q.look.x += (q.aim.x - q.look.x) * towards(9, dt);
    q.look.y += (q.aim.y - q.look.y) * towards(9, dt);
  }
  const lookAt = (q, x, y) => {
    const dx = x - q.x,
      dy = y - (q.y - q.size * 0.8),
      m = Math.max(V.U * 0.1, Math.hypot(dx, dy));
    q.aim = { x: dx / m, y: dy / m };
  };
  function drawExtra(c, q, more) {
    const pose = { look: q.look, blink: q.blink, open: q.open, squash: clamp(q.sq, -1, 1), gulp: q.gulp ? Math.sin(q.gulp * Math.PI) : 0, t: V.t, ...more };
    TE.toads.drawToad(c, TE.variants.dress(q.id), q.x, q.y, q.size, pose, V.dpr, 'near', V.sideOf(q));
  }
  // Licking his lips. u: how far along them he has got, 0 to 1.
  function lick(c, q, u) {
    const L = TE.toads.LOOKS[q.id],
      m = L.mouth;
    if (!m || u <= 0 || u >= 1) return;
    const k = q.size / 100,
      p = lerp(-0.78, 0.78, soft(u)),
      up = Math.min(1, Math.min(u, 1 - u) * 6),
      lip = v => m.y + m.dip * (1 - v * v) * 0.8,
      way = () => {
        c.beginPath();
        c.moveTo(p * 0.5 * m.x, lip(p * 0.5) + 1);
        c.quadraticCurveTo(p * m.x, lip(p) + 7, p * m.x * 1.04, lip(p) - 5 * up);
      };
    c.save();
    c.translate(q.x, q.y);
    c.scale(k * (1 + q.sq * 0.16), k * (1 - q.sq * 0.2));
    c.lineCap = 'round';
    way();
    c.lineWidth = 14 * up;
    c.strokeStyle = V.PINK.edge;
    c.stroke();
    way();
    c.lineWidth = 9.5 * up;
    c.strokeStyle = V.PINK.mid;
    c.stroke();
    c.restore();
  }

  // Where the leaf is: held up in front of the giga toad, who looks over the top of it. Never behind the count or the climb, not in front of your
  // own face if there is another way, and with room for the others to look round the edge.
  function table() {
    const { W, H, U } = V,
      r = Math.min(U * 0.175, H * 0.2),
      room = r * 1.42 + 4,
      p = her('cane'),
      m = p.x < V.hero.x ? -1 : 1,
      x = clamp(m < 0 ? Math.min(p.x, V.hero.x - r * 1.15) : Math.max(p.x, V.hero.x + r * 1.15), room, W - room - (V.lane ? 36 : 0)),
      y = Math.max(V.hz * H - r * 0.15, (x - r < V.hudW ? V.hudH : 0) + r * 1.1);
    return { x, y, r, m }; // m: which side of you it is on. Everything about it is the other way round over there
  }
  const wedge = (c, x, y, r, i, more = 0) => {
    const a = GAP + ((i - 0.5) * TAU) / PARTS;
    c.moveTo(x, y);
    c.arc(x, y, r, a - more, a + TAU / PARTS + more);
    c.closePath();
  };
  const leaf = r =>
    keep('leaf', [r, V.dpr].join(), () => {
      const cv = sheet(r * 2.3 * V.dpr, r * 2.3 * V.dpr),
        c = cv.getContext('2d'),
        w = Math.max(2.5, r * 0.035);
      c.scale(V.dpr, V.dpr);
      c.translate(r * 1.15, r * 1.15);
      c.lineJoin = 'round';
      const all = more => {
        c.beginPath();
        const a = GAP + TAU / PARTS / 2;
        c.moveTo(Math.cos(GAP) * r * 0.1, Math.sin(GAP) * r * 0.1);
        c.arc(0, 0, r + more, a + 0.03, a + TAU - TAU / PARTS - 0.03);
        c.closePath();
      };
      all(0);
      c.lineWidth = w * 2;
      c.strokeStyle = '#173f27';
      c.stroke();
      c.fillStyle = '#2f7a3f';
      c.fill();
      c.save();
      c.clip();
      const q = c.createRadialGradient(r * 0.2, -r * 0.3, r * 0.1, 0, 0, r);
      q.addColorStop(0, '#a3d566');
      q.addColorStop(1, '#58a34a');
      for (let i = 1; i < PARTS; i++) {
        c.beginPath();
        wedge(c, 0, 0, r * 0.94, i, -0.012);
        c.fillStyle = q;
        c.fill();
        if (i & 1) {
          c.fillStyle = 'rgba(22,86,48,.2)';
          c.fill();
        }
      }
      // veins, and one down the middle of every part
      c.lineCap = 'round';
      for (let i = 0; i < PARTS * 2; i++) {
        const a = GAP + ((i + 1) * TAU) / PARTS / 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * r * (i & 1 ? 0.8 : 0.97), Math.sin(a) * r * (i & 1 ? 0.8 : 0.97));
        c.lineWidth = w * (i & 1 ? 0.36 : 0.75);
        c.strokeStyle = i & 1 ? 'rgba(235,255,190,.3)' : 'rgba(235,255,190,.62)';
        c.stroke();
      }
      c.restore();
      return cv;
    });
  // How a heap lies: the first of them in the middle, and everybody after that wherever there is room. Nobody lies in the gap.
  const HEAP = (() => {
    const r = seeded(29),
      a = [];
    for (let i = 0; a.length < HEAPS[HEAPS.length - 1]; i++) {
      const h = i * 2.39996,
        d = 0.092 * Math.sqrt(i + 0.4),
        off = Math.abs(((h - GAP + Math.PI * 9) % TAU) - Math.PI);
      if (d > 0.16 && off < 0.5) continue;
      a.push({ x: Math.cos(h) * d + (r() - 0.5) * 0.03, y: Math.sin(h) * d * 0.94 + (r() - 0.5) * 0.03, d, z: 0.88 + r() * 0.26, a: (r() - 0.5) * 1.6, t: r() * 9, k: r() });
    }
    return a;
  })();
  // Who is looking round the edge of it, which way, and from which beat on. The first is the one in the gap.
  const RIM = [
    [GAP, 0],
    [3.35, 1],
    [-0.35, 2],
    [2.55, 3],
    [-2.6, 4],
    [-0.95, 5]
  ];
  function deal(cast, done) {
    const s = begin('cane', cast, done, { round: 0, next: 0.75 + BEATS[0], lamp: 1.5, heap: [], kick: 9, guests: [], dark: 0, end: 0 }),
      tier = g.derived.flyTier;
    s.fly = tier ? 'fly' + tier : 'fly';
    s.at = table();
    s.sum = s.show = g.rares.worth(cast);
    s.guests = RIM.map(([a, from], i) => extra('cane', { a, from, out: 0, lips: -rnd(0.3, 1.6), name: (TE.text.NAMES.cane || [])[i % 5], v: 0.3 }));
    s.guests.forEach(q => sit(s, q));
    pile(s, HEAPS[0], 0.2);
    sfx('dealt', { pan: pan(s.at.x) });
  }
  function pile(s, n, wait = 0) {
    const had = s.heap.length;
    for (let i = had; i < n; i++) s.heap.push({ p: HEAP[i], i, t: -wait - (i - had) * 0.011 - rnd(0, 0.04) });
  }
  // The middle of it is higher than the edge, and the more there are the higher it is.
  const heapAt = (s, p) => {
    const { x, y, r, m } = s.at,
      n = s.heap.length;
    return [x + p.x * r * m, y + p.y * r - Math.max(0, 0.012 * n ** 0.75 * (1 - p.d / (0.1 * Math.sqrt(n) + 0.02))) * r - r * 0.04];
  };
  function sit(s, q) {
    const { x, y, r, m } = s.at,
      gap = q === s.guests[0],
      far = gap ? lerp(1.5, 0.98, q.out) : lerp(0.62, 1.02 + 0.13 * Math.abs(Math.cos(q.a)), q.out);
    q.size = r * (gap ? 0.72 : 0.62);
    q.x = x + Math.cos(q.a) * r * far * m;
    q.y = y + Math.sin(q.a) * r * far + q.size * (gap ? 0.62 : 0.56);
  }
  function stepCane(dt) {
    const s = on.cane;
    if (!s) return;
    if (dropped(s)) return;
    s.at = table();
    s.dark += ((s.end ? 0 : 1) - s.dark) * towards(s.end ? 5 : 7, dt);
    s.kick += dt;
    s.show += (s.sum - s.show) * towards(16, dt);
    for (const f of s.heap) f.t += dt;
    if (!s.end) V.lickBank = Math.min(V.lickBank, 0.2); // nobody helps themselves. They are watching
    const { x, y } = s.at;
    s.guests.forEach((q, i) => {
      stepExtra(q, dt);
      if (q.stare) lookAt(q, q.stare.x, q.stare.y - q.stare.size * 0.7);
      else lookAt(q, x, y);
      if ((q.lips += dt) > 0.62) q.lips = -rnd(0.4, 1.8) * (1 - s.round * 0.08);
      // each beat brings one more of them, and the ones who are there already come a little further round
      const to = q.gone && s.t > q.gone ? 0 : s.t < 0.35 ? 0 : i ? (s.round >= q.from ? Math.min(1, 0.55 + 0.12 * (s.round - q.from)) : 0) : 1;
      q.out += (to - q.out) * towards(to ? 9 : 7, dt);
      sit(s, q);
    });
    if (s.end) {
      if (s.t > s.end) delete on.cane;
      return;
    }
    // the light
    if (s.t < s.next - RUN) {
      const was = Math.floor(s.lamp);
      if (s.t > 0.7) s.lamp += (12 + s.round * 0.8) * dt;
      if (Math.floor(s.lamp) !== was) sfx('ticker', { n: Math.floor(s.lamp) % PARTS, v: 0.35 + s.round * 0.08, pan: pan(x) });
    } else {
      if (!s.fate) {
        s.before = s.cast.pot;
        s.fate = g.rares.dare(s.cast) ? 'more' : 'none';
        // to the next part that will do
        let to = Math.floor(s.lamp) + 3;
        while ((to % PARTS === 0) !== (s.fate === 'none')) to++;
        s.run = [s.lamp, to + 0.5];
      }
      s.lamp = lerp(s.run[0], s.run[1], eOut(ramp(s.t, s.next - RUN, s.next)));
      if (s.t >= s.next) {
        const f = s.fate;
        s.fate = null;
        s.lamp = s.run[1];
        f === 'more' ? grow(s) : eaten(s);
      }
    }
    if (s.cast.auto && s.round >= 4 && !s.end) take(s);
  }
  function grow(s) {
    s.round++;
    s.kick = 0;
    s.sum = g.rares.worth(s.cast);
    s.next += BEATS[Math.min(s.round, BEATS.length - 1)];
    pile(s, HEAPS[s.round]);
    sfx('thump', { k: s.round / BEATS.length });
    sfx('raise', { n: s.round, pan: pan(s.at.x) });
    if (!V.calm) {
      V.shake = Math.max(V.shake, 0.1 + s.round * 0.045);
      for (const q of [...V.toads, V.hero]) q.sqv += 1.5 + s.round * 0.5;
      for (const q of s.guests) q.sqv += 5;
    }
    for (const q of [...V.toads, V.hero]) q.aimAt = { x: s.at.x, y: s.at.y, t: V.t + 1.6 };
    // The leaf is full. That is as far as it goes
    if (s.round >= BEATS.length) V.after(0.35, () => on.cane === s && take(s, true));
  }
  // The flies that go home on somebody's tongue. The rest of them are taken as read.
  function load(s, tongue) {
    const { x, y, r } = s.at;
    s.heap
      .filter(f => f.t > 0)
      .slice(0, 16)
      .forEach(f => {
        const [fx, fy] = heapAt(s, f.p);
        tongue.load.push({ id: s.fly, x: fx, y: fy, size: V.U * 0.05 * f.p.z, rot: f.p.a, t: f.p.t });
      });
    s.heap.length = 0;
    V.burst(x, y, 14, [GOLD, CREAM, '#8fa3ad'], 1.1, 1.1);
    V.smack(x, y, r * 0.4, true);
    if (!V.calm) V.stop = 0.06;
  }
  // full: nobody dared to go on, because there was nowhere to go.
  function take(s, full) {
    if (s.end || s.paid) return;
    if (s.fate === 'none') s.cast.pot = s.before; // nobody has seen him move yet, so it is yours
    const { x, y } = s.at,
      count = () => {
        if (full) s.cast.word = 'all of it';
        pay(s, Math.min(1, s.cast.pot / 4), { x, y });
        sfx('ours', { n: s.round, pan: pan(x) });
      };
    s.end = s.t + 1.5;
    if (g.canLick() && !s.cast.auto && !V.tied && !V.lent)
      V.shoot(V.hero, { x, y, dead: true }, { w: 1.9, hold: 0.09, onHit: q => (load(s, q), (q.feast = true), count()) });
    else {
      s.heap.length = 0;
      count();
    }
    // the others had been hoping
    s.guests.forEach((q, i) => {
      q.gone = s.t + 0.6 + i * 0.07;
      q.stare = V.hero;
      q.lips = -9;
    });
    if (Math.random() < 0.6) V.after(0.4, () => on.cane === s && V.say({ ...s.guests[0], hop: 0 }, pick(TAKEN), '', 1.1));
  }
  function eaten(s) {
    const { x, y, r } = s.at,
      q = s.guests[0];
    s.end = s.t + 2.2;
    s.kick = 0;
    sfx('gone', { pan: pan(x) });
    V.shoot(q, { x, y, dead: true }, {
      w: 2.6,
      hold: 0.07,
      onHit: o => load(s, o),
      onHome: () => {
        q.full = q.gulp = 1;
        q.sqv = 9;
        sfx('glp', { big: true });
      }
    });
    const n = g.rares.worth(s.cast);
    s.cast.told = true; // it is not a thing to be loud about. But there are always a few left over
    pay(s, 0);
    V.after(0.6, () => V.pop(x, y, '+' + TE.fmt(n), { size: V.U * 0.042, life: 1.4 }));
    V.after(0.65, () => on.cane === s && V.say(q, pick(EATEN), q.name, 1.4));
    s.guests.forEach((o, i) => {
      o.gone = s.t + (i ? 1 + i * 0.1 : 2);
      o.lips = -9;
      if (i) o.stare = q;
    });
    for (const o of [...V.toads, V.hero]) o.aimAt = { x: q.x, y: q.y - q.size * 0.6, t: V.t + 1.5 };
  }
  // Everything else steps back, and there is a light on it. The light has a pulse.
  function drawDark(c, W, H, U) {
    const s = on.cane;
    if (!s || s.dark < 0.02) return;
    const beat = V.calm ? 0 : Math.exp(-s.kick * 6);
    c.fillStyle = `rgba(5,30,36,${s.dark * (0.5 + 0.12 * beat)})`;
    c.fillRect(-20, -20, W + 40, H + 40);
  }
  function drawCane(c, W, H, U) {
    const s = on.cane;
    if (!s) return;
    const { x, y, r, m } = s.at,
      come = V.calm ? ramp(s.t, 0, 0.2) : Math.max(0, spring(ramp(s.t, 0, 0.32))),
      go = s.end ? soft(ramp(s.t, s.end - 0.5, s.end - 0.15)) : 0,
      k = come * (1 - go),
      beat = V.calm ? 0 : Math.exp(-s.kick * 9);
    if (k < 0.02) return;
    const f = r * k * (1 + 0.045 * beat),
      R = Math.round(r),
      at = ((Math.floor(s.lamp) % PARTS) + PARTS) % PARTS,
      light = !s.end && s.t > 0.7,
      // which part it is on
      part = (fill, edge) => {
        c.save();
        c.translate(x, y);
        c.scale(m, 1);
        c.beginPath();
        wedge(c, 0, 0, f * (at ? 0.97 : 1.3), at);
        c.fillStyle = fill;
        c.fill();
        if (edge) {
          c.lineWidth = Math.max(2, r * 0.03);
          c.lineJoin = 'round';
          c.strokeStyle = edge;
          c.stroke();
        }
        c.restore();
      };
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (0.34 + 0.06 * s.round + 0.25 * beat) * s.dark;
    c.drawImage(glow(), x - r * 2, y - r * 2, r * 4, r * 4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    if (light && !at) part('rgba(255,140,70,.75)'); // in the gap there is nothing for it to fall on but him
    for (let i = s.guests.length; i--; ) guest(c, s, s.guests[i], i, light && !at);
    c.save();
    c.translate(x, y);
    c.scale(m, 1);
    c.drawImage(leaf(R), -f * 1.15, -f * 1.15, f * 2.3, f * 2.3);
    c.restore();
    if (light && at) part(s.kick < 0.3 && s.round ? 'rgba(255,244,180,.88)' : 'rgba(255,226,122,.62)', '#fff6d6');
    // the heap, and it jumps when the heart does. From the outside in, so that the middle is on top
    for (let i = s.heap.length; i--; ) {
      const q = s.heap[i],
        p = q.p;
      if (q.t <= 0) continue;
      const [hx, hy] = heapAt(s, p),
        fall = ramp(q.t, 0, 0.24),
        b = beat * U * 0.012 * (1.2 - p.d) * Math.sin(p.t * 3 + s.kick * 30),
        buzz = p.k < 0.22 ? Math.abs(Math.sin(V.t * 21 + p.t)) : p.k;
      TE.flies.drawFly(c, s.fly, lerp(x, hx, k), lerp(y, hy, k) + b - (1 - fall * fall) * U * 0.14, U * 0.05 * p.z * (0.5 + 0.5 * k), p.t, p.a * fall + (1 - fall) * 3, 0.15 + 0.35 * buzz);
    }
  }
  // What is in it just now, in front of everything else.
  function drawPot(c, W, H, U) {
    const s = on.cane;
    if (!s || s.end) return;
    const { x, y, r } = s.at,
      beat = V.calm ? 0 : Math.exp(-s.kick * 9),
      z = U * (0.07 + 0.005 * s.round) * (1 + 0.25 * beat);
    c.globalAlpha = ramp(s.t, 0.4, 0.55);
    V.text(c, x, y + r * 1.02 + z * 0.92, '+' + TE.fmt(Math.max(1, Math.round(s.show))), z, GOLD);
    c.globalAlpha = 1;
  }
  function guest(c, s, q, i, lit) {
    if (q.out < 0.04) return;
    const full = q.full && s.t < q.gone,
      hungry = !i && !s.end ? 0.55 + 0.2 * Math.sin(V.t * 5) : 0;
    drawExtra(c, q, {
      open: Math.max(q.open, q.lips > 0 ? 0 : hungry),
      wide: s.end ? 0 : i ? 0.3 + s.round * 0.09 : 1,
      glow: lit && !i ? 0.35 : 0,
      cheeks: full ? 0.95 : 0,
      blink: full ? 1 : q.stare ? Math.max(q.blink, 0.45) : q.blink
    });
    if (!s.end) lick(c, q, q.lips / 0.62);
  }
  const glow = () =>
    keep('glow', 'x', () => {
      const cv = sheet(128, 128),
        k = cv.getContext('2d'),
        q = k.createRadialGradient(64, 64, 0, 64, 64, 64);
      q.addColorStop(0, 'rgba(255,214,120,1)');
      q.addColorStop(0.45, 'rgba(255,190,90,.42)');
      q.addColorStop(1, 'rgba(255,170,70,0)');
      k.fillStyle = q;
      k.fillRect(0, 0, 128, 128);
      return cv;
    });
  V.join(
    'touch',
    (x, y, r, how) => {
      const s = on.cane;
      if (how !== 'tap' || !s || s.end || s.t < 0.35 || Math.hypot(x - s.at.x, y - s.at.y) > s.at.r * 1.12 + 6) return false;
      take(s);
      return !V.near(x, y, r).length;
    },
    true
  );
  // The space bar goes for the heap before it goes for anything else.
  V.join('lure', () => (on.cane && !on.cane.end && on.cane.t > 0.35 ? { x: on.cane.at.x, y: on.cane.at.y } : null), true);
  root.addEventListener &&
    root.addEventListener('keydown', e => {
      if (e.code === 'Space' && !e.repeat && on.cane && on.cane.t > 0.35 && !g.canLick()) take(on.cane); // some of us have no tongue
    });

  /* ---------- hooks ---------- */
  V.join('step', dt => {
    if (!g) return;
    for (const k in on) {
      on[k].was = on[k].t;
      on[k].t += dt;
    }
    stepSurinam(dt);
    stepWood(dt);
    stepCane(dt);
    makeWay();
  });
  V.join('water', (c, W, H, U) => {
    drawWet(c, W, H, U);
  });
  V.join('middle', (c, W, H, U) => {
    drawHer(c, W, H, U);
    drawDark(c, W, H, U);
  });
  V.join('flies', (c, W, H, U) => {
    drawKids(c, W, H, U);
    drawCane(c, W, H, U);
  });
  V.join('front', (c, W, H, U) => {
    drawGone(c, W, H, U);
  });
  V.join('top', (c, W, H, U) => {
    drawBorn(c, W, H, U);
    drawPot(c, W, H, U);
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

  Object.assign(A.SFX, {
    dealt(d, t) {
      for (let i = 0; i < 7; i++) hit(out(d, rnd(-0.3, 0.3), t), t + 0.1 + i * 0.035, { f: [[0, 520 + i * 40], [24, 300]], a: 1, d: 46, l: 0.11 });
      hit(d, t + 0.02, { type: 'triangle', f: at(5, 12), a: 3, d: 300, l: 0.14 });
    },
    // The light, going round.
    ticker(d, t, o) {
      hit(d, t, { type: 'triangle', f: o.n === 0 ? 1650 : 1320, a: 0.5, d: 22, l: 0.1 * (o.v || 1) });
    },
    // Your own heart. k: how much there is to lose by now.
    thump(d, t, o) {
      const k = o.k || 0;
      for (const [w, v] of [[0, 1], [0.15 - 0.04 * k, 0.72]]) {
        hit(d, t + w, { f: [[0, 84], [90, 44]], a: 6, h: 14, d: 130, l: (0.5 + 0.25 * k) * v });
        grit(d, t + w, { type: 'lowpass', f: 260, f1: 90, q: 0.8, a: 2, d: 60, l: 0.16 * v });
      }
    },
    raise(d, t, o) {
      const n = o.n || 1;
      for (let i = 0; i < 3; i++) hit(d, t + 0.03 + i * 0.05, { type: 'triangle', f: at(3 + n + i * 2), a: 1.5, d: 190 + i * 90, l: 0.15 });
    },
    ours(d, t, o) {
      const n = Math.min(7, o.n || 0);
      for (let i = 0; i < 3 + n; i++) hit(d, t + i * 0.045, { type: 'triangle', f: at(5 + i), a: 1.5, d: 260, l: 0.16 });
      hit(d, t, { f: [[0, 150], [70, 73]], a: 2, h: 20, d: 260, l: 0.3 });
      A.duck(0.3, 0.8);
    },
    // And then there was none.
    gone(d, t) {
      hit(d, t, { type: 'triangle', f: [[0, 330], [260, 98]], a: 2, h: 20, d: 360, l: 0.3 });
      hit(d, t + 0.02, { f: at(1, 12), a: 3, d: 500, l: 0.16 });
      A.duck(0.1, 0.9);
    },
    pat(d, t, o) {
      grit(d, t, { type: 'lowpass', f: 700, f1: 240, q: 0.8, a: 1, d: 46, l: 0.24 * (o.v || 1) });
    }
  });

  Object.assign(A.SFX, {
    // Somebody very large and flat has come up.
    surface(d, t) {
      hiss(d, t, 0.5, 0.42, 300, 900, 0.6);
      tone(d, t, 'sine', [[0, 70], [0.3, 150], [0.5, 110]], [[0.08, 0.3], [0.3, 0.2], [0.55, 0]]);
      for (let i = 0; i < 6; i++) hit(d, t + 0.18 + i * 0.05, { f: [[0, 280 + i * 60], [30, 520 + i * 80]], a: 2, d: 50, l: 0.08 });
    },
    peek(d, t, o) {
      hit(d, t, { f: [[0, at(12 + (o.n || 0))], [40, at(14 + (o.n || 0))]], a: 3, d: 90, l: 0.12 });
    },
    // A lid, and somebody who has been waiting for months. n: which, and they go up and down the scale like somebody running along a fence.
    pop1(d, t, o) {
      const i = (o.n || 0) % 14,
        f = at(5 + (i < 7 ? i : 14 - i));
      hit(d, t, { f: [[0, f * 0.45], [16, f * 1.1], [60, f]], a: 1, h: 6, d: 90, l: 0.24 });
      grit(d, t, { f: 1500, q: 1.2, a: 0.4, d: 12, l: 0.2 });
    },
    whee(d, t, o) {
      const f = at(9 + Math.min(10, o.n || 0));
      tone(d, t, 'sine', [[0, f * 0.7], [0.1, f * 1.12], [0.24, f]], [[0.015, 0.15], [0.12, 0.13], [0.28, 0]]);
      hit(d, t + 0.02, { type: 'triangle', f: f / 2, a: 2, d: 160, l: 0.1 });
    },
    boing(d, t) {
      tone(d, t, 'triangle', [[0, 150], [0.05, 330], [0.12, 210], [0.18, 290], [0.26, 230]], [[0.006, 0.26], [0.16, 0.12], [0.3, 0]]);
    }
  });
  TE.acts.add('giga.surinam', { cast: term, hint: 'Tap them as they fly' });
  TE.acts.add('giga.wood', { cast: freeze, hint: 'Break the ice' });
  TE.acts.add('giga.cane', { cast: deal, hint: 'Tap the leaf to take it' });
  TE.actsb = { on, kids: () => kids };
})(typeof window !== 'undefined' ? window : globalThis);
