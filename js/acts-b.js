/* Toadal Eclipse: what the giga frogs do, and how it looks: Surinam toad, wood frog, cane toad, spadefoot and glass frog. See acts.js.
   Full term, Ice age, Double or quits, Call the storm, Hold your breath. Each of them is played in a different way, and each is over by itself
   if nobody plays. What they are worth is worked out in rares.js; here is only what happens, and how well it went. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    { oval, mix, alpha, seeded, TAU } = TE.draw,
    { tone, hiss, hit, grit, hz, degree, out } = A.kit;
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
    MINT = '#d6f7c0';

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
  // Somebody who is sitting where they always sit, and has nothing else on.
  const free = q => !q.dropY && !q.up && !q.on && !q.home && !q.away && !q.mood && !q.show && !q.hidden && !q.gone;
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
  // The ones behind the bank who are at home.
  const giants = () => {
    const G = TE.giants || {};
    return G.all && G.of
      ? G.all()
          .map(k => G.of(k))
          .filter(q => q && !q.gone && !(G.away && G.away[q.id]))
      : [];
  };
  // Everybody looks over there for so many seconds, however large they are.
  function heads(x, y, secs) {
    for (const q of [...V.toads, V.hero]) q.aimAt = { x, y, t: V.t + secs };
    if (TE.giants && TE.giants.watch) for (const q of giants()) TE.giants.watch(q, x, y, secs);
  }
  const sheet = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w));
    cv.height = Math.max(1, Math.ceil(h));
    return cv;
  };
  const kept = TE.lost.keep({});
  const keep = (id, key, fn) => (kept[id] && kept[id].key === key ? kept[id].cv : (kept[id] = { key, cv: fn() }).cv);

  /* ---------- the Surinam toad: Full term ---------- */
  // She carries her eggs in the skin of her back, each of them in a room of its own with a lid on it, and they stay in there until they are
  // toads. That is all true. Then one morning the lids go up. Every one of these stands for a good many of the ones that rares.js has counted.
  const KIDS = 36, // how many of them there are to be seen
    CHEERS = 10,
    ROOMS = [
      [0, 5],
      [-14, -9],
      [14, -9],
      [-26, 5],
      [26, 5],
      [-13, 19],
      [13, 19]
    ], // where they are, in her own units, from the middle of her back
    WHEE = ['whee', 'look', 'again', 'higher', 'mum', 'hello', 'yes', 'is that a fly', 'who are you', 'all of us'],
    OFF = ['you as well', 'off you go', 'it is only water', 'the others have gone', 'no'];
  let kids = []; // the ones who are out, whoever they belong to
  // Where the middle of her back is, and how large it is next to what it used to be: from her picture, so it does not matter who has painted it.
  const bulks = {};
  function bulk(kind) {
    if (bulks[kind]) return bulks[kind];
    if (TE.paperActs1.on) return TE.paperActs1.bulk(kind) || { x: 0, y: 0, w: 1, h: 1, mid: -40 };
    const b = { x: 0, y: 0, w: 1, h: 1, mid: -40 };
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
      ((X /= n), (Y /= n));
      let vx = 0,
        vy = 0;
      each((x, y) => ((vx += (x - X) ** 2), (vy += (y - Y) ** 2)));
      if (n > 200) Object.assign(b, { mid: Y, x: X, y: Y + 7.4, w: Math.sqrt(vx / n) / 34, h: Math.sqrt(vy / n) / 24 });
    } catch (_) {
      // nobody is allowed to look at the picture. Then it is as it was in the first one
    }
    return (bulks[kind] = b);
  }
  // And where the heart is, from the ground up, as a share of its size: a little under the middle of it, whoever it is.
  const chest = id => (-bulk(id).mid * 0.71) / 100;
  // Small ones, painted once each: on the way up, on the way down with their eyes shut, and the part of them that is above the water.
  function tiny(how, z) {
    const id = TE.variants.dress('common'),
      Z = Math.max(24, Math.ceil(z / 8) * 8);
    return keep('tiny' + how, [id, Z, V.dpr, TE.light.stamp ? Math.round(TE.light.night * 4) : 0].join(), () => {
      const cv = sheet(Z * 1.5 * V.dpr, Z * 1.6 * V.dpr),
        c = cv.getContext('2d'),
        pose = {
          up: { dangle: 1, wide: 1, look: { x: 0.2, y: -0.5 }, open: 0.4, squash: -0.3 },
          glad: { dangle: 1, blink: 1, open: 0.8, squash: -0.2 },
          swim: { look: { x: 0, y: -0.3 }, wide: 0.4 },
          peep: { wide: 1, look: { x: 0, y: 0 } }
        }[how];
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
  // Somewhere with water in it and nobody sitting on it or in front of it, if there is such a place. If there is not, there is always a head.
  // near: how far it may be, in pond widths.
  function landing(x0, near = 0.62, y0) {
    const { W, H, U } = V;
    let x = 0,
      y = 0,
      who = null;
    for (let i = 0; i < 14; i++) {
      x = clamp(x0 + rnd(-near, near) * W, W * 0.07, W * 0.9);
      y = y0 === undefined ? V.waterY(rnd(0.12, 1)) : clamp(y0 + rnd(-0.03, 0.1) * U, V.waterY(0.1), H - 9);
      who = V.toads.find(q => q.y > y && !q.away && !q.up && Math.abs(q.x - x) < q.size * 0.62 && y > q.y - q.size * 0.9);
      if (!who && !TE.water.padAt(x, y) && y < H - 8) break;
    }
    return [x, y, who];
  }
  // Up on somebody's head, and what is on it already.
  const crownOf = q => {
    const p = V.topOf(q);
    return [p.x, p.y - hatsOf(q)];
  };
  // Out it comes. o: { x, y } where from, z how large it is going to be, up: how high it goes, and s, whose show it is.
  function jump(o) {
    if (kids.length > 60) return null;
    const [tx, ty, who] = o.on ? crownOf(o.on) : landing(o.x, o.near, o.near && o.y),
      k = {
        ...{
          x0: o.x,
          y0: o.y,
          x: o.x,
          y: o.y,
          tx,
          ty,
          t: 0,
          grow: 0.45,
          T: rnd(1, 1.35),
          up: rnd(0.3, 0.52) * V.U,
          z: V.U * 0.062,
          a: 0,
          spin: rnd(-1, 1) * TAU,
          air: true,
          wet: true,
          s: null
        },
        ...o
      };
    if (who && !o.on && free(who)) ((k.on = who), ([k.tx, k.ty] = crownOf(who)));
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
        const q = k.sat;
        [k.x, k.y] = crownOf(q);
        if (k.t > 0.85) {
          k.sat = null;
          Object.assign(k, { air: true, t: 0, x0: k.x, y0: k.y, up: U * 0.13, T: 0.6, a: 0, spin: 0 });
          [k.tx, k.ty] = landing(k.x);
          k.wet = TE.water.ground(k.tx, k.ty) === 'water';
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
      sfx('term.boing', { pan: pan(k.x) });
      return;
    }
    const q = V.toads.find(q => q.id === 'common') || V.hero;
    k.dir = Math.sign(q.x - k.x) || 1;
    if (!k.wet) return sfx('term.pat', { pan: pan(k.x) });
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
    sfx('term.whee', { n, pan: pan(k.x) });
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
    const s = begin('surinam', cast, done, {
      n: 0,
      next: 0.85,
      cheers: 0,
      last: 0,
      dark: 0,
      up: 0,
      sq: 0,
      sqv: 0,
      rooms: ROOMS.map(p => ({ p, open: 0, who: 0 })),
      end: 0
    });
    s.at = berth();
    s.side = s.at.x < V.hero.x ? 1 : -1; // which side of her has the most room
    s.much = cast.auto ? 14 : V.slow || V.W < 500 ? 28 : KIDS;
    there(false);
    sfx('term.up', { pan: pan(s.at.x) });
    V.stir(0.7);
  }
  // She cannot be in two places, so for now her place behind the bank is empty.
  function there(yes) {
    const list = TE.giants && TE.giants.away;
    if (!list) return;
    if (yes) delete list.surinam;
    else list.surinam = true;
  }
  // One of the rooms, as it is on the screen.
  const roomAt = (s, r) => {
    if (TE.paperActs1.on) return TE.paperActs1.roomAt(s, r);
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
      there(true);
      return void delete on.surinam;
    }
    s.at = berth();
    const { x, y, z } = s.at,
      U = V.U,
      T = s.cast.time;
    // Up, and down again when it is over. In Calm she is simply there, and then she is not
    const out = s.end ? soft(ramp(s.t, s.end - 0.45, s.end)) : 0;
    s.seen = V.calm ? ramp(s.t, 0, 0.5) * (1 - out) : 1;
    s.up = V.calm ? 1 : s.end ? 1 - out : Math.max(0.01, spring(ramp(s.t, 0, 0.42)));
    s.dark += ((s.end || s.cast.auto ? 0 : 1) - s.dark) * towards(6, dt);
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
      heads(x, y - z * 0.2, 1.6);
    }
    // something is going on in there, and two of them cannot wait
    if (s.t > 0.4 && s.t < 0.85 && !V.calm) s.sq += Math.sin(s.t * 58) * 0.09;
    if (passed(s, 0.42)) ((s.rooms[3].who = 0.42), sfx('term.peek', { n: 0 }));
    if (passed(s, 0.6)) ((s.rooms[2].who = 0.32), sfx('term.peek', { n: 2 }));
    // It is like popcorn: one, and one more, and then everybody
    while (s.n < s.much && s.t >= s.next) {
      const r = s.rooms[(s.n * 3 + (s.n >> 2)) % s.rooms.length],
        [rx, ry] = roomAt(s, r),
        k = s.n / s.much,
        o = { x: rx, y: ry, s };
      if (s.n === 7 && !V.noHero) Object.assign(o, { on: V.hero, up: U * 0.22 }); // the best place there is
      if (jump(o)) out1(s, r, rx, ry);
      s.next += ((T - 2.3) / s.much) * (1.75 - 1.2 * Math.sin(Math.min(1, k * 1.1) * Math.PI));
      if (s.next < s.t - 0.1) s.next = s.t;
    }
    // One of them has changed his mind. His mother has not.
    if (s.n >= s.much && !s.last && s.t > s.next + 0.12) {
      s.last = s.t;
      s.rooms[0].who = 0.6;
      sfx('term.peek', { n: 1 });
      V.after(
        0.2,
        () =>
          on.surinam === s &&
          V.say({ id: 'surinam', x: x + z * 0.36 * s.side, y: y - z * 0.04, size: z * 0.26, dropY: 0, hop: 0 }, pick(OFF), '', 0.9)
      );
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
      pay(s, 0.5 + Math.min(CHEERS, s.cheers) / (CHEERS * 2), { x, y: Math.max(V.clear + U * 0.16, y - z * 0.55) });
    }
  }
  function out1(s, r, x, y) {
    s.n++;
    r.open = 1;
    r.who = 0;
    s.sqv += V.calm ? 0.5 : 2.2;
    V.smack(x, y, V.U * 0.014);
    sfx('term.pop', { n: s.n, pan: pan(x) });
  }
  function drawHer(c, W, H, U) {
    const s = on.surinam;
    if (!s) return;
    if (s.dark > 0.02 && !TE.paperActs1.dusk(c, s.at.x, s.at.y, s.at.z * 0.72, s.dark, W, H, 0.16)) {
      c.fillStyle = `rgba(5,30,36,${s.dark * 0.3})`;
      c.fillRect(-20, -20, W + 40, H + 40);
    }
    const { x, y, z } = s.at,
      id = TE.variants.dress('surinam'),
      a = ramp(s.up, 0, 0.35) * s.seen;
    if (s.up < 0.03 || a < 0.02) return;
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
      if (TE.paperActs1.room(c, r, rx, ry, k)) continue;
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
      if (TE.paperActs1.swims(c, k, z, kick, z => stamp(c, 'swim', k.x, k.y - z * 0.2 - kick * z * 0.05, z))) continue;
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
      top = Math.max(V.clear + U * 0.09, y - z * 0.62),
      zz = clamp(U * 0.062, 22, 56),
      a = s.end ? 1 - ramp(s.t, s.end - 0.95, s.end - 0.75) : 1;
    if (a <= 0) return;
    c.globalAlpha = a;
    V.text(c, x, top, '+' + TE.fmt(n), zz, MINT);
    if (V.words < 2) {
      const down = V.words ? V.small(zz * 0.44) * 1.25 : zz * 0.62; // from one line to the next
      V.text(c, x, top + down, n === 1 ? 'common toad' : 'common toads', zz * 0.44, CREAM, 0.26, 800);
      if (s.cast.recruits) V.text(c, x, top + (V.words ? down * 2 : zz * 1.12), `and ${TE.fmt(s.cast.recruits)} recruits`, zz * 0.4, CREAM, 0.26, 800);
    }
    c.globalAlpha = 1;
  }
  V.join(
    'touch',
    (x, y, r, how) => {
      if (!kids.length) return false;
      let best = null,
        bd = how === 'tap' ? r * 1.15 : r * 0.7;
      for (const k of kids) {
        if (!k.air || k.cheered) continue;
        const d = Math.hypot(k.x - x, k.y - y) - k.z * 0.4;
        if (d < bd) ((bd = d), (best = k));
      }
      if (!best) return false;
      cheer(best);
      return how === 'tap' && !V.near(x, y, r).length;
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
      for (const d of [-1, 1])
        limb(
          c,
          x + X * z * 0.55,
          y + Y * z * 0.55,
          x + X * z * 0.55 + Math.cos(h + d) * z * 0.34,
          y + Y * z * 0.55 + Math.sin(h + d) * z * 0.34,
          0,
          w * 0.8,
          w * 0.3
        );
    }
  }
  // The sheet, painted once. Thick at the edges and thin in the middle, or nobody could see the flies in it.
  function pane(s) {
    if (TE.paperActs1.on) return TE.paperActs1.pane(s);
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
      for (const d of [-1, 0, 1])
        edge.push([
          x + Math.cos(a + 1.57) * d * U * 0.05,
          y + Math.sin(a + 1.57) * d * U * 0.05,
          a + d * 0.52,
          U * (d ? 0.23 : 0.33) * (0.85 + 0.3 * r()),
          2.6 * z
        ]);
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
    if (TE.paperActs1.crack(c, pts, w, F, k)) return;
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
    const { U, H } = V,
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
    if (TE.paperActs1.shards(c, shards)) return;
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
    s.pieces = [
      {
        p: [
          [-3, -3],
          [V.W + 3, -3],
          [V.W + 3, V.H + 3],
          [-3, V.H + 3]
        ],
        tone: 0,
        t: 99
      }
    ];
    s.from.y -= s.from.z * 0.4;
    s.span =
      Math.max(
        ...[
          [0, 0],
          [V.W, 0],
          [0, V.H],
          [V.W, V.H]
        ].map(p => far(p, [s.from.x, s.from.y]))
      ) * 1.12;
    s.pane = pane(s);
    sfx('ice.race', { pan: pan(s.from.x) });
    if (cast.auto) s.end = FREEZE + 1.6; // nobody has asked for it, so it does not stay
  }
  // Everybody it has got to so far keeps still, exactly as they were.
  const reach = s => s.span * eOut(ramp(s.t, 0, FREEZE)),
    caughtIn = (s, x, y) => s.t >= FREEZE || Math.hypot(x - s.from.x, y - s.from.y) < reach(s);
  function strike(s, x, y) {
    const U = V.U;
    if (s.hits.some(h => far(h, [x, y]) < U * AGAIN) || !knock(s, x, y)) {
      // there is a hole there already
      sfx('ice.chip', { pan: pan(x) });
      return V.burst(x, y, 3, ['#ffffff', '#d8f4ff'], 0.5, 0.8);
    }
    s.hits.push([x, y]);
    const n = s.hits.length;
    s.at = [x, y];
    s.kick = V.t;
    sfx('ice.crack', { n, pan: pan(x) });
    V.burst(x, y, 7, ['#ffffff', '#eafaff', s.F.ice], 0.9, 1);
    if (!V.calm) V.shake = Math.max(V.shake, 0.22 + n * 0.03);
    if (n < CRACKS) s.count.push({ x: clamp(x, U * 0.05, V.W - U * 0.05), y: Math.max(y, V.clear + U * 0.08), n: CRACKS - n, t: s.t });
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
    sfx(k > 0.5 ? 'ice.burst' : 'ice.slide');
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
    for (const q of giants()) q.sqv = V.calm ? 0 : -7;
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
    // Everybody is wet. Eyes shut, and a shake
    if (!V.calm) V.after(0.7, () => shut() || [V.hero, ...V.toads.filter(() => Math.random() < 0.2)].forEach(q => TE.water.soak(q)));
    sfx('thaw');
    pay(s, 0.5 + s.hits.length / (CRACKS * 2), { x: W / 2, y: Math.max(H * 0.34, V.clear + U * 0.16) });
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
      for (const q of giants())
        if (caughtIn(s, q.x, q.y - q.size * 0.5)) {
          if (!s.stiff.has(q)) s.stiff.set(q, { hop: 0, sq: 0, lean: 0 });
          q.puffTo = q.sqv = q.sq = q.breath = 0;
        }
    }
    if (passed(s, FREEZE)) {
      sfx('ice.shut');
      if (!V.calm) V.stop = 0.05;
    }
    etch(s);
    // it is not going to hold for much longer
    const left = s.end - s.t;
    if (!s.over) {
      for (const at of [1.7, 0.9]) if (s.end - s.was > at && left <= at) ((s.slips = (s.slips || 0) + 1), sfx('ice.creak', { n: s.slips }));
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
    TE.paperActs1.ferns(s);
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
    if (sh > 0 && sh < 1 && !V.calm && !TE.paperActs1.glint(c, W, H, U, sh)) {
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
  function brows(c, q, pose, foot, z) {
    if (TE.paperActs1.brows(c, q, pose, foot, z)) return;
    const L = TE.toads.LOOKS[q.id];
    if (!L.mouth || !L.eye || L.eye.r < 9) return;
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
  }
  V.join('worn', (c, q, pose, foot, z) => {
    if (on.wood && on.wood.stiff.has(q)) brows(c, q, pose, foot, z);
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
    const n = q.giga ? 9 : 99; // the large ones are painted anew for every new look
    pose.look = { x: Math.round((dx / m) * n) / n, y: Math.round((dy / m) * n) / n };
    pose.blink = ow;
    pose.puff = pose.open = 0;
    pose.wide = 0.6;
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

  // Somebody who has turned up for this and is not one of the pond's own. He has everything that a toad in the pond has, so that he can stick
  // his tongue out.
  const extra = (id, o) => ({
    ...{
      id,
      x: 0,
      y: 0,
      size: 1,
      v: 0.5,
      seed: rnd(0, 9),
      look: { x: 0, y: 0 },
      aim: { x: 0, y: 0 },
      open: 0,
      puff: 0,
      puffTo: 0,
      sq: 0,
      sqv: 0,
      hop: 0,
      hopv: 0
    },
    ...{
      busy: 0,
      gulp: 0,
      blink: 0,
      nextBlink: rnd(1, 3),
      dropY: 0,
      dx: 0,
      dip: 0,
      full: 0,
      lean: 0,
      leanTo: 0,
      wings: 0,
      side: 0,
      hats: [],
      thinkIn: 9
    },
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
    const pose = {
      look: q.look,
      blink: q.blink,
      open: q.open,
      squash: clamp(q.sq, -1, 1),
      gulp: q.gulp ? Math.sin(q.gulp * Math.PI) : 0,
      t: V.t,
      ...more
    };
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
      a.push({
        x: Math.cos(h) * d + (r() - 0.5) * 0.03,
        y: Math.sin(h) * d * 0.94 + (r() - 0.5) * 0.03,
        d,
        z: 0.88 + r() * 0.26,
        a: (r() - 0.5) * 1.6,
        t: r() * 9,
        k: r()
      });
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
    g.recalc(); // pressing a button was a noise, and some of them catch less after a noise
    s.sum = s.show = g.rares.worth(cast);
    s.guests = RIM.map(([a, from], i) => extra('cane', { a, from, out: 0, lips: -rnd(0.3, 1.6), name: (TE.text.NAMES.cane || [])[i % 5], v: 0.3 }));
    s.guests.forEach(q => sit(s, q));
    pile(s, HEAPS[0], 0.2);
    heads(s.at.x, s.at.y, BEATS[0] + 1);
    sfx('dare.deal', { pan: pan(s.at.x) });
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
    s.dark += ((s.end || s.cast.auto ? 0 : 1) - s.dark) * towards(s.end ? 5 : 7, dt);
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
      if (s.t > 0.7) s.lamp += (V.calm ? 2.5 : 12 + s.round * 0.8) * dt;
      if (Math.floor(s.lamp) !== was) sfx('dare.tick', { n: Math.floor(s.lamp) % PARTS, v: 0.35 + s.round * 0.08, pan: pan(x) });
    } else {
      if (!s.fate) {
        s.before = s.cast.pot;
        s.fate = g.rares.dare(s.cast) ? 'more' : 'none';
        // to the next part that will do
        let to = Math.floor(s.lamp) + 3;
        while ((to % PARTS === 0) !== (s.fate === 'none')) to++;
        s.run = [s.lamp, to + 0.5];
      }
      s.lamp = V.calm ? s.run[0] : lerp(s.run[0], s.run[1], eOut(ramp(s.t, s.next - RUN, s.next)));
      if (s.t >= s.next) {
        const f = s.fate;
        s.fate = null;
        s.lamp = s.run[1];
        f === 'more' ? grow(s) : eaten(s);
      }
    }
    if (s.cast.auto && s.round >= 3 && !s.end) take(s); // nobody is looking, so nobody is being brave
  }
  function grow(s) {
    s.round++;
    s.kick = 0;
    s.sum = g.rares.worth(s.cast);
    s.next += BEATS[Math.min(s.round, BEATS.length - 1)];
    pile(s, HEAPS[s.round]);
    sfx('dare.heart', { k: s.round / BEATS.length });
    sfx('dare.raise', { n: s.round, pan: pan(s.at.x) });
    if (!V.calm) {
      V.shake = Math.max(V.shake, 0.1 + s.round * 0.045);
      for (const q of [...V.toads, V.hero]) q.sqv += 1.5 + s.round * 0.5;
      for (const q of s.guests) q.sqv += 5;
    }
    heads(s.at.x, s.at.y, 1.6);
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
        sfx('dare.ours', { n: s.round, pan: pan(x) });
        if (s.round > 2) V.burst(x, y, 6 + 5 * s.round, [GOLD, CREAM, '#ffd35a'], 1.2 + 0.1 * s.round, 1.3);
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
    const { x, y } = s.at,
      q = s.guests[0];
    s.end = s.t + 2.2;
    s.kick = 0;
    sfx('dare.gone', { pan: pan(x) });
    V.shoot(
      q,
      { x, y, dead: true },
      {
        w: 2.6,
        hold: 0.07,
        onHit: o => load(s, o),
        onHome: () => {
          q.full = q.gulp = 1;
          q.sqv = 9;
          sfx('glp', { big: true });
        }
      }
    );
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
    heads(q.x, q.y - q.size * 0.6, 1.5);
  }
  // Everything else steps back, and there is a light on it. The light has a pulse.
  function drawDark(c, W, H, U) {
    const s = on.cane;
    if (!s || s.dark < 0.02) return;
    const beat = V.calm ? 0 : Math.exp(-s.kick * 6);
    if (TE.paperActs1.dusk(c, s.at.x, s.at.y, s.at.r * (1.5 + 0.06 * beat), s.dark, W, H, 0.21)) return;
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
      light = !s.end && s.t > 0.7 && !(V.calm && s.fate), // in Calm it does not run. It goes out, and comes on somewhere else
      // which part it is on
      part = (fill, edge) => {
        c.save();
        c.translate(x, y);
        if (TE.paperActs1.slice(c, f * (at ? 0.955 : 1.3), GAP + ((at - 0.5) * TAU) / PARTS, TAU / PARTS, m, !at, s.kick < 0.3 && s.round)) return c.restore();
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
    if (!TE.paperActs1.warm(c, x, y, r, c.globalAlpha)) c.drawImage(glow(), x - r * 2, y - r * 2, r * 4, r * 4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    if (light && !at) part('rgba(255,140,70,.75)'); // in the gap there is nothing for it to fall on but him
    for (let i = s.guests.length; i--;) guest(c, s, s.guests[i], i, light && !at);
    c.save();
    c.translate(x, y);
    c.scale(m, 1);
    if (!TE.paperActs1.leaf(c, f, m, r)) c.drawImage(leaf(R), -f * 1.15, -f * 1.15, f * 2.3, f * 2.3);
    c.restore();
    if (light && at) part(s.kick < 0.3 && s.round ? 'rgba(255,244,180,.88)' : 'rgba(255,226,122,.62)', '#fff6d6');
    // the heap, and it jumps when the heart does. From the outside in, so that the middle is on top
    for (let i = s.heap.length; i--;) {
      const q = s.heap[i],
        p = q.p;
      if (q.t <= 0) continue;
      const [hx, hy] = heapAt(s, p),
        fall = ramp(q.t, 0, 0.24),
        b = beat * U * 0.012 * (1.2 - p.d) * Math.sin(p.t * 3 + s.kick * 30),
        buzz = p.k < 0.22 ? Math.abs(Math.sin(V.t * 21 + p.t)) : p.k;
      TE.flies.drawFly(
        c,
        s.fly,
        lerp(x, hx, k),
        lerp(y, hy, k) + b - (1 - fall * fall) * U * 0.14,
        U * 0.05 * p.z * (0.5 + 0.5 * k),
        p.t,
        p.a * fall + (1 - fall) * 3,
        0.15 + 0.35 * buzz
      );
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
    V.text(c, x, y + r * 1.02 + V.small(z) * 0.92, '+' + TE.fmt(Math.max(1, Math.round(s.show))), z, GOLD);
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
    if (!s.end && !TE.paperActs1.licks(c, q, { open: q.open, squash: q.sq }, q, q.lips / 0.62)) lick(c, q, q.lips / 0.62);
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
  /* ---------- the spadefoot: Call the storm ---------- */
  // They sleep in the ground for most of the year, and what wakes them is not the rain. It is the thunder: they can feel it in their feet.
  // This one has found out that it works the other way round as well. If it is raining already there is nothing left to ask for but lightning, and
  // that goes where the light is, and the light goes where you are pointing. Flies have never been able to stay away from a light.
  const STAMPS = [0.12, 0.5, 0.88],
    BOLTS = [1.5, 3.15, 4.8], // when it strikes
    AIM = 1.15, // and how long the light is on before that. Fifteen flies is as good as it gets on a phone, and in a large pond a few more
    ONES = (
      'nobody one two three four five six seven eight nine ten eleven twelve ' + 'thirteen fourteen fifteen sixteen seventeen eighteen nineteen'
    ).split(' '),
    TENS = '- - twenty thirty forty fifty sixty'.split(' '),
    // in words, as nobody has ever counted that high in a storm
    many = n => (n < 20 ? ONES[n] : n < 70 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : 'nearly all of them');
  let falling = [], // flies who were standing in the light
    bolt = null;
  const ringR = () => V.U * 0.13;
  function storm(cast, done) {
    const p = her('spadefoot'),
      // where it never rains there may still be thunder
      aim = cast.raining || TE.game.derived.x('never.rain') > 1,
      s = begin('spadefoot', cast, done, {
        aim,
        q: p.q,
        from: { x: p.x, y: Math.min(p.y, V.hz * V.H) },
        n: 0,
        got: 0,
        x: p.x,
        y: V.H * 0.34,
        on: 0,
        touched: false,
        way: rnd(0, TAU),
        roof: 0,
        seen: V.tapT,
        end: 0
      });
    V.flash = 0; // not yet
    cast.hint = aim ? 'Point at the flies' : '';
    s.px = V.ptr.x;
    s.py = V.ptr.y;
    sfx('rumble', { secs: aim ? 0.8 : 1.3 });
  }
  // One foot. Whoever is near feels it first.
  function stampAt(s, k) {
    const { x, y } = s.from,
      U = V.U;
    sfx('storm.foot', { k, pan: pan(x) });
    V.stir(0.5 + 0.25 * k);
    if (s.q) s.q.sqv = 9;
    if (V.calm) return;
    V.shake = Math.max(V.shake, (0.45 + 0.2 * k) * (s.cast.auto ? 0.4 : 1));
    for (let i = 0; i < 5; i++) V.burst(rnd(0.05, 0.95) * V.W, y + U * 0.004, 2, ['#6a5340', '#4b3a2a', '#8a7352'], 0.55, 0.9);
    for (const q of [...V.toads, V.hero]) V.after(Math.min(0.3, Math.hypot(q.x - x, (q.y - y) * 2) / (U * 3.4)), () => V.hop(q, 0.3 + 0.14 * k));
    for (const f of V.flies) if (V.plain(f) && !f.still) f.vy -= U * rnd(0.1, 0.3);
  }
  function stepSpade(dt) {
    stepFalling(dt);
    if (bolt && (bolt.t += dt) > 0.42) bolt = null;
    const s = on.spadefoot;
    if (!s) return;
    if (dropped(s)) return;
    const U = V.U;
    s.roof += ((s.end ? 0 : 1) - s.roof) * towards(s.end ? 2 : s.aim ? 5 : 3.4, dt);
    if (!s.aim) {
      // Three times with the foot, and the clouds from both sides have come together
      V.rainK = Math.min(V.rainK, ramp(s.t, 0.95, 1.9));
      STAMPS.forEach((at, i) => passed(s, at) && stampAt(s, i));
      if (passed(s, 0.98)) {
        V.flash = V.calm ? 0 : 1;
        sfx('thunder');
        sfx('storm.zap', { far: 1 });
        for (const q of [...V.toads, V.hero]) q.thirsty = V.t + 1.5 + rnd(0, 0.4);
      }
      if (!s.end && s.t > 1.9) {
        s.end = s.t + 0.6;
        pay(s, 0.5, { x: s.from.x, y: Math.max(V.clear + U * 0.16, s.from.y - U * 0.3) });
      }
      if (s.end && s.t > s.end) delete on.spadefoot;
      return;
    }
    STAMPS.slice(0, 1).forEach(at => passed(s, at) && stampAt(s, 0));
    const at = BOLTS[s.n],
      lit = at !== undefined && s.t > at - AIM && s.t < at;
    s.on += ((lit ? 1 : 0) - s.on) * towards(lit ? 9 : 16, dt);
    s.charge = lit ? ramp(s.t, at - AIM, at) : 0;
    // The light goes to your finger. If there is none, it has a look round for itself, in no particular hurry.
    if (V.tapT !== s.seen || (V.ptr.mouse && V.ptr.in && Math.hypot(V.ptr.x - s.px, V.ptr.y - s.py) > 5)) s.touched = true;
    let gx = V.ptr.x,
      gy = V.ptr.y;
    if (s.told && at !== undefined && s.toldFor === s.n) [gx, gy] = s.told;
    else if (!s.touched || s.cast.auto) {
      gx = V.W * (0.5 + 0.3 * Math.sin(s.way + s.t * 0.7));
      gy = V.H * (0.3 + 0.07 * Math.sin(s.way * 2 + s.t * 1.1));
    }
    const k = towards(s.touched || s.toldFor === s.n ? 11 : 4, dt);
    s.x += (clamp(gx, U * 0.03, V.W - U * 0.03) - s.x) * k;
    s.y += (clamp(gy, U * 0.05, V.hz * V.H + V.H * 0.12) - s.y) * k;
    if (lit) {
      if (passed(s, at - AIM + 0.02)) {
        heads(gx, gy, AIM);
        sfx('storm.charge', { secs: AIM, pan: pan(s.x) });
      }
      const R = ringR() * 1.75;
      for (const f of V.flies) {
        if (!V.plain(f) || f.perch || f.grow < 0.5) continue;
        const dx = s.x - f.x,
          dy = s.y - f.y,
          d = Math.hypot(dx, dy);
        if (d > R || d < U * 0.02) continue;
        const v = U * 0.13 * dt;
        f.still = false;
        f.x += (dx / d) * v;
        f.y += (dy / d) * v;
      }
    }
    if (at !== undefined && s.t >= at) {
      s.n++;
      lightning(s);
    }
    if (!s.end && s.n >= BOLTS.length && (!falling.length || s.t > BOLTS[2] + 1.3)) {
      s.end = s.t + 0.6;
      pay(s, Math.min(1, s.got / clamp(Math.round((V.want || 24) * 0.62), 6, 40)), {
        x: s.x,
        y: Math.max(V.clear + U * 0.16, Math.min(s.y, V.H * 0.4))
      });
    }
    if (s.end && s.t > s.end) delete on.spadefoot;
  }
  // Where there are the most of them.
  function busiest() {
    const list = V.flies.filter(f => V.plain(f) && f.y < V.hz * V.H);
    let best = [V.W / 2, V.H * 0.32],
      most = 0;
    for (const a of list) {
      let n = 0;
      for (const b of list) if (Math.hypot(a.x - b.x, a.y - b.y) < ringR()) n++;
      if (n > most) ((most = n), (best = [a.x, a.y]));
    }
    return best;
  }
  // From here to there, and not by the shortest way.
  function jag(x0, y0, x1, y1, n, wild) {
    const a = [[x0, y0]],
      l = Math.hypot(x1 - x0, y1 - y0);
    for (let i = 1; i < n; i++) {
      const k = i / n,
        w = (Math.random() - 0.5) * wild * l;
      a.push([lerp(x0, x1, k) + (-(y1 - y0) / l) * w, lerp(y0, y1, k) + ((x1 - x0) / l) * w]);
    }
    a.push([x1, y1]);
    return a;
  }
  function lightning(s) {
    const { x, y } = s,
      U = V.U,
      R = ringR(),
      hit = V.flies.filter(f => V.plain(f) && f.grow > 0.4 && Math.hypot(f.x - x, f.y - y) < R + f.size * 0.4),
      top = [x + rnd(-0.16, 0.16) * U, -U * 0.02];
    bolt = { t: 0, main: jag(...top, x, y, 9, 0.17), twigs: [], x, y };
    for (let i = 0; i < 3; i++) {
      const p = bolt.main[2 + i * 2],
        d = i & 1 ? 1 : -1;
      bolt.twigs.push(jag(p[0], p[1], p[0] + d * U * rnd(0.05, 0.13), p[1] + U * rnd(0.05, 0.12), 4, 0.3));
    }
    for (const f of hit.slice(0, 14)) bolt.twigs.push(jag(x, y, f.x, f.y, 4, 0.34));
    const mouths = [...V.toads, V.hero]
      .filter(
        q => TE.toads.LOOKS[q.id].mouth && !q.away && !q.up && !q.on && !q.hidden && !q.gone && !q.dropY && !(q.id === 'spadefoot' && !(V.mudK > 0.5))
      )
      .map(q => ({ q, m: V.mouthOf(q), n: 0 }));
    hit.forEach((f, i) => {
      let best = null,
        bd = 1e9;
      for (const o of mouths) {
        const d = Math.abs(o.m.x - f.x) + Math.abs(o.m.y - f.y) * 0.35 + o.n * U * 0.16;
        if (d < bd) ((bd = d), (best = o));
      }
      if (best) best.n++;
      f.dead = true;
      falling.push({
        id: f.look || f.type,
        x: f.x,
        y: f.y,
        x0: f.x,
        y0: f.y,
        z: f.size * f.grow,
        q: best && best.q,
        t: -0.12 - i * 0.02,
        T: rnd(0.48, 0.62),
        s: f.seed,
        spin: rnd(4, 9) * (i & 1 ? 1 : -1),
        puff: 0
      });
    });
    s.got += hit.length;
    sfx('storm.zap', { pan: pan(x) });
    V.after(0.06, () => sfx('thunder'));
    V.flash = V.calm ? 0 : 0.78;
    if (!V.calm) {
      V.shake = 1;
      V.stop = 0.06;
    }
    V.stir(0.8);
    V.smack(x, y, U * 0.05, true);
    V.burst(x, y, 12, ['#ffffff', '#dff2ff', GOLD], 1.4, 1);
    if (y > V.hz * V.H && TE.water.ground(x, y) === 'water') TE.water.crown(x, y, 1.6);
    const n = hit.length;
    V.after(0.16, () =>
      V.pop(x, Math.max(y - R * 0.2, V.clear + U * 0.13), n ? many(n) + (n > 1 && n < 70 ? ' at once' : '') : 'nobody was in', {
        size: U * (n ? 0.046 + 0.0022 * Math.min(10, n) : 0.036),
        col: n > 4 ? GOLD : CREAM,
        life: 1.2
      })._strip = 1
    );
  }
  // Down they come, and there are mouths under every one of them.
  function stepFalling(dt) {
    if (!falling.length) return;
    for (const f of falling) {
      f.t += dt;
      if (f.t <= 0) continue;
      const u = Math.min(1, f.t / f.T),
        m = f.q ? V.mouthOf(f.q) : { x: f.x0, y: V.H * 1.05 };
      f.x = lerp(f.x0, m.x, soft(u));
      f.y = lerp(f.y0, m.y, u * u) - Math.sin(Math.min(1, u * 2.2) * Math.PI) * V.U * 0.02;
      if ((f.puff -= dt) < 0) {
        f.puff = 0.07;
        if (V.puffs.length < 40) V.puffs.push({ x: f.x, y: f.y, vx: 0, vy: -V.U * 0.05, r: V.U * 0.007, t: 0, life: 0.5, col: '232,238,236' });
      }
      if (!f.q) {
        if (u >= 1) f.gone = true;
        continue;
      }
      f.q.aimAt = { x: f.x, y: f.y, t: V.t + 0.1 };
      if (u > 0.35) f.q.busy = Math.max(f.q.busy, 0.07);
      if (u < 1) continue;
      f.gone = true;
      f.q.gulp = 1;
      f.q.side = 0;
      f.q.sqv += 6;
      sfx('glp');
    }
    falling = falling.filter(f => !f.gone);
  }
  function drawFalling(c, U) {
    for (const f of falling) {
      if (TE.paperActs1.shock(c, f)) continue;
      const shock = f.t < 0.06 && !V.calm,
        x = f.x + (shock ? rnd(-2, 2) : 0);
      TE.flies.drawFly(c, f.id, x, f.y, f.z * (1 - 0.35 * ramp(f.t, f.T * 0.7, f.T)), f.s, f.t > 0 ? f.t * f.spin : 0, 0.05);
      if (!shock || Math.floor(V.t * 30) & 1) continue;
      c.globalCompositeOperation = 'lighter';
      TE.flies.drawFly(c, f.id, x, f.y, f.z * 1.1, f.s, 0, 0.05);
      c.globalCompositeOperation = 'source-over';
    }
  }
  // The clouds come in from both sides. Each is painted once: a great many rounds, and the ones in front a little darker.
  const cloud = () => {
    const { W, H, U, dpr } = V,
      L = V.bg.light(),
      w = W * 0.66,
      h = Math.min(H * 0.34, U * 0.36);
    return keep('cloud', [W, H, dpr, L.sky[0], L.sky[1]].join(), () => {
      const cv = sheet(w * dpr, h * dpr),
        c = cv.getContext('2d'),
        r = seeded(41),
        tone = mix(mix(L.sky[0], '#4d6470', 0.78), '#0b1f2a', 0.45 * L.night);
      c.scale(dpr, dpr);
      for (const [n, deep, col, in_] of [
        [15, 0.8, mix(tone, L.sky[1], 0.34), 0],
        [14, 0.62, mix(tone, '#132a35', 0.16), 0.07],
        [13, 0.42, mix(tone, '#0c1d27', 0.42), 0.15]
      ]) {
        c.beginPath();
        c.rect(0, 0, w * (0.8 - in_), h * deep * 0.62);
        for (let i = 0; i < n; i++) {
          const x = ((i + r() * 0.6) / n) * w * (0.86 - in_),
            z = h * (0.13 + 0.12 * r()),
            y = h * deep * (0.62 + 0.18 * r()) * (1 - 0.35 * Math.pow(i / n, 3));
          c.moveTo(x + z * 1.5, y);
          c.ellipse(x, y, z * 1.5, z, 0, 0, TAU);
        }
        c.fillStyle = col;
        c.fill();
      }
      return cv;
    });
  };
  function drawRoof(c, W, H, U) {
    const s = on.spadefoot;
    if (!s || s.roof < 0.01 || TE.paperActs1.roof(c, s, W, H, U)) return;
    const cv = cloud(),
      w = cv.width / V.dpr,
      h = cv.height / V.dpr,
      k = s.aim ? soft(Math.min(1, s.roof)) : Math.min(1, s.roof),
      a = s.end ? s.roof : 1;
    c.globalAlpha = a;
    for (const d of [-1, 1]) {
      const x = lerp(-w * 1.02, d < 0 ? -W * 0.04 : -W * 0.02, k);
      c.save();
      if (d > 0) {
        c.translate(W, 0);
        c.scale(-1, 1);
      }
      c.drawImage(cv, x + Math.sin(V.t * 0.7 + d) * U * 0.006, -h * 0.06, w, h);
      c.restore();
    }
    c.globalAlpha = 1;
  }
  // The light, and what comes down it.
  function drawBeam(c, W, H, U) {
    drawFalling(c, U);
    const s = on.spadefoot;
    if (!s || !s.aim || s.on < 0.02 || TE.paperActs1.beam(c, s, ringR(), U)) return;
    const R = ringR(),
      k = s.charge || 0,
      { x, y } = s,
      flick = k > 0.8 && !V.calm ? 0.7 + 0.3 * Math.sin(V.t * 70) : 1;
    c.globalCompositeOperation = 'lighter';
    // a way down from the cloud
    const q = c.createLinearGradient(0, 0, 0, y);
    q.addColorStop(0, 'rgba(210,236,255,0)');
    q.addColorStop(1, `rgba(255,248,206,${0.2 * s.on * flick})`);
    c.beginPath();
    c.moveTo(x - R * 0.3, 0);
    c.lineTo(x + R * 0.3, 0);
    c.lineTo(x + R * 0.96, y);
    c.lineTo(x - R * 0.96, y);
    c.closePath();
    c.fillStyle = q;
    c.fill();
    c.globalAlpha = s.on * (0.32 + 0.26 * k) * flick;
    c.drawImage(glow(), x - R * 1.5, y - R * 1.5, R * 3, R * 3);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    // how long you have: the ring closes on it
    for (const [z, col] of [
      [Math.max(4, U * 0.011), 'rgba(13,58,53,.55)'],
      [Math.max(2, U * 0.0058), k > 0.8 ? '#ffffff' : CREAM]
    ]) {
      c.lineWidth = z;
      c.lineCap = 'round';
      c.strokeStyle = col;
      c.globalAlpha = s.on;
      c.beginPath();
      c.arc(x, y, R, 0, TAU);
      c.stroke();
      c.globalAlpha = s.on * 0.9;
      c.beginPath();
      const far = R * lerp(1.75, 1, k);
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + k * 1.2;
        c.moveTo(x + Math.cos(a - 0.3) * far, y + Math.sin(a - 0.3) * far);
        c.arc(x, y, far, a - 0.3, a + 0.3);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function drawBolt(c, W, H, U) {
    const b = bolt;
    if (!b || TE.paperActs1.bolt(c, b, U)) return;
    const a = b.t < 0.05 ? 1 : 1 - ramp(b.t, 0.12, 0.42),
      thin = b.small ? 0.5 : 1,
      way = pts => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.globalAlpha = a;
    c.lineJoin = 'miter';
    c.lineCap = 'round';
    for (const [w, t, col] of [
      [0.03, 0.013, 'rgba(150,210,240,.42)'],
      [0.017, 0.008, '#bfe6f8'],
      [0.0075, 0.0036, '#ffffff']
    ]) {
      c.strokeStyle = col;
      c.beginPath();
      way(b.main);
      c.lineWidth = U * w * thin;
      c.stroke();
      c.beginPath();
      for (const p of b.twigs) way(p);
      c.lineWidth = U * t;
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // It has been a long year. Mouths open, eyes shut.
  V.join('pose', (q, pose) => {
    if (!(q.thirsty > V.t) || q.busy > 0) return;
    const k = Math.min(1, (q.thirsty - V.t) * 5);
    pose.open = Math.max(pose.open || 0, 0.5 * k);
    pose.blink = Math.max(pose.blink || 0, k);
    pose.squash = (pose.squash || 0) - 0.2 * k;
  });

  /* ---------- the glass frog: Hold your breath ---------- */
  // You can see right through a glass frog: its bones, its breakfast, and its heart, which is red. If nobody touches anything for a while, you can
  // see through the others as well. It starts at the edges. Every one of them has a heart, and to begin with each keeps its own time. By the
  // fifteenth second there is only the one beat. Then somebody has to breathe out.
  // If it goes off by itself nobody has promised to keep still. Then it is only a glimpse, round the edges, and you may do what you like.

  // Small hearts are quick ones. In beats a second.
  const BEAT_OF = { peeper: 2.1, dart: 2.4, redeye: 1.7, glass: 1.9, wood: 1.5, bullfrog: 0.7, goliath: 0.5, cane: 0.8, purple: 0.6 };
  // The keys that nobody hears.
  const DEAF = /^(Shift|Control|Alt|Meta|OS|Fn|Caps|Num|Scroll|PrintScreen|Audio|Volume|Media|Brightness|Dead|Unidentified)/;
  let hearts = new Map(), // whose, and how far on
    dust = null;
  function hold(cast, done) {
    if (on.glass) breathe(on.glass);
    const s = begin('glass', cast, done, {
      k: 0,
      R: 9,
      C: null,
      n: 0,
      sum: 0,
      show: 0,
      pulse: 9,
      end: 0,
      was0: new Map(),
      quietly: !cast.auto
    });
    hearts = new Map();
    dust = null;
    s.sum = s.show = g.rares.worth(cast, 0);
    if (!s.quietly) return;
    s.stop = e => {
      // Moving is not touching. Neither is a key that does nothing by itself, or that is meant for the machine: somebody may want to take a picture,
      // or turn it up
      const deaf = e.type === 'keydown' && (e.repeat || e.ctrlKey || e.metaKey || e.altKey || DEAF.test(e.key));
      if (on.glass === s && s.t > 0.25 && !deaf) breathe(s);
    };
    for (const n of ['pointerdown', 'keydown']) root.addEventListener(n, s.stop, { capture: true, passive: true });
    overAll();
    TE.ui.hush();
    document.querySelector('#game').classList.add('still');
    A.hold(cast.time + 0.3, 0.5);
    A.dip(0.5, 0, cast.time);
    V.after(0.7, () => on.glass === s && !s.end && A.dip(0.2, 0, cast.time));
    V.after(1.6, () => on.glass === s && !s.end && A.dip(0.04, 0, cast.time));
    sfx('hush.in');
    for (const q of [...V.toads, V.hero]) q.sqv -= 3;
  }
  // Out it goes.
  function breathe(s) {
    if (s.end) return;
    s.end = s.t;
    s.full = s.t >= s.cast.time;
    s.show = s.sum;
    s.R0 = s.R;
    if (!s.quietly) return pay(s, 0.5);
    for (const n of ['pointerdown', 'keydown']) root.removeEventListener(n, s.stop, { capture: true });
    document.querySelector('#game').classList.remove('still');
    V.sweepIn = 0;
    A.resume(s.full ? 1.6 : 0.6);
    A.dip(1, 0, 0.01);
    sfx(s.full ? 'hush.whole' : 'hush.out', { k: s.k });
    if (s.t > 1.5) for (const q of [...V.toads, V.hero]) V.after(rnd(0, 0.35), () => puffOut(q));
    if (s.full) s.cast.word = ''; // we say it ourselves, or it would be in the dark
    const { x, y } = ringAt();
    pay(s, s.k, { x, y: y + V.U * 0.02 });
  }
  function puffOut(q) {
    if (shut() || q.away || q.hidden) return;
    const m = V.mouthOf(q);
    q.sqv += V.calm ? 2 : 6;
    q.busy = Math.max(q.busy, 0.16);
    if (V.puffs.length < 50)
      V.puffs.push({ x: m.x, y: m.y, vx: rnd(-0.02, 0.02) * V.U, vy: -V.U * 0.06, r: q.size * 0.07, t: 0, life: 0.8, col: '226,244,246' });
  }
  const ringAt = () => {
    const { W, H, U } = V;
    return { x: (W - (V.lane ? 40 : 0)) / 2, y: lerp(V.hudH, V.hz * H, 0.52), r: Math.min(U * 0.118, H * 0.13) };
  };
  // How far it has got, just there. 0 is as always, and 1 is glass.
  const clear = (s, x, y) => {
    const [cx, cy] = s.C,
      m = V.U * 0.2,
      d = Math.hypot(x - cx, y - cy);
    return soft(ramp(d, s.R - m, s.R + m)) * s.on;
  };
  function stepGlass(dt) {
    const s = on.glass;
    if (!s) return;
    if (dropped(s)) {
      if (!s.end) breathe(s);
      return done2(s);
    }
    const { W, H, U } = V,
      T = s.cast.time,
      h = V.hero;
    s.C = [h.x, h.y - h.size * 0.45];
    const far =
      Math.max(
        ...[
          [0, 0],
          [W, 0],
          [0, H],
          [W, H]
        ].map(p => Math.hypot(p[0] - s.C[0], p[1] - s.C[1]))
      ) +
      U * 0.22;
    s.pulse += dt;
    if (!s.end) {
      s.k = Math.min(1, s.t / T);
      s.on = Math.min(1, s.t / 1.2);
      // You are the last one, and then there are a few seconds left to look at it
      const p = s.quietly ? ramp(s.t, 0.3, T - 2.6) : 0.34 * soft(ramp(s.t, 0, 1.6));
      s.R = lerp(far * 0.86, -U * 0.24, p);
      s.sum = g.rares.worth(s.cast, s.k);
      s.show += (s.sum - s.show) * towards(3, dt);
      // One for every second, and everybody can hear it
      if (Math.floor(s.t) > Math.floor(s.was)) {
        s.n = Math.floor(s.t + 1e-6);
        s.pulse = 0;
        if (s.quietly) sfx('hush.beat', { n: s.n, k: s.k });
      }
      if (s.t >= (s.quietly ? T : 3)) return breathe(s);
    } else {
      // The colour comes back the way it went, only faster. You get yours first
      const u = ramp(s.t, s.end, s.end + (s.full ? 1.3 : 0.6));
      s.R = lerp(s.R0, far, u * u * (s.full ? 1 : 2 - u));
      s.on = Math.min(s.on, 1 - ramp(u, 0.7, 1));
      if (s.t > s.end + (s.full ? 2.5 : 0.6)) return done2(s);
    }
    const S = g.state;
    if (!s.end && s.quietly && S.croak < 0.3 && g.derived.add('auto.croak')) S.croak = 0.3; // it may come out by itself, but it can wait until then
    slow(s, dt);
    beat(s, dt);
    spare(s);
    if (s.quietly) V.lickBank = Math.min(V.lickBank, s.end ? 1 : 0.2);
    if (s.quietly && !s.end) V.sweepIn = 0.15; // if yours goes for whatever you point at, it can wait as well
  }
  function done2(s) {
    if (on.glass === s) delete on.glass;
    for (const q of V.gliders) if (q.size0) ((q.size = q.size0), (q.size0 = 0));
    for (const q of [...V.toads, V.hero]) if (q.paint === nobody) delete q.paint;
  }
  // Whoever is glass through and through does not have to be painted underneath as well.
  const nobody = () => {};
  function spare(s) {
    for (const q of [...V.toads, V.hero]) {
      const k = clear(s, q.x, q.y - q.size * 0.4) > 0.99;
      if (k && !q.paint) q.paint = nobody;
      else if (!k && q.paint === nobody) delete q.paint;
    }
  }
  // Whatever is in the air hangs in it, very nearly.
  function slow(s, dt) {
    const k = s.end || !s.quietly ? 0 : 0.94 * soft(ramp(s.t, 0.2, 3));
    for (const f of V.flies) {
      const p = s.was0.get(f);
      if (p && k > 0 && !f.held && !f.leaving) {
        f.x = lerp(f.x, p[0], k);
        f.y = lerp(f.y, p[1], k);
        f.t = lerp(f.t, p[2], k * 0.8);
        ((p[0] = f.x), (p[1] = f.y), (p[2] = f.t));
      } else s.was0.set(f, [f.x, f.y, f.t]);
    }
    for (const q of V.gliders) {
      q.t -= (dt / q.life) * k;
      q.size0 = q.size0 || q.size;
      q.size = clear(s, q.x, q.y) > 0.6 ? 0 : q.size0; // they are made of glass by now as well, and painted with the others
    }
  }
  // Two bumps, and then a rest: lub, dub. p: how far through it one is, in beats.
  const lub = p => {
    const u = p - Math.floor(p),
      b = u < 0.13 ? Math.sin((u / 0.13) * Math.PI) : u > 0.17 && u < 0.31 ? 0.62 * Math.sin(((u - 0.17) / 0.14) * Math.PI) : 0;
    return V.calm ? b * 0.4 : b;
  };
  function beat(s, dt) {
    const sync = soft(ramp(s.t, 3, s.cast.time - 2));
    for (const q of [...V.toads, V.hero, ...V.gliders]) {
      let b = hearts.get(q);
      if (!b) hearts.set(q, (b = { p: rnd(0, 1), m: (BEAT_OF[q.id] || 1.1) * rnd(0.92, 1.08) }));
      if (q.hero)
        b.p = s.t; // yours is the one that they are all listening to
      else {
        b.p += dt * lerp(b.m, 1, sync);
        const off = b.p - s.t - Math.round(b.p - s.t);
        b.p -= off * Math.min(1, dt * 2.2 * sync * sync);
      }
    }
  }

  // The picture of somebody made of glass, from the picture of them: what was dark is light, what was light can be seen through, and the eyes
  // are shut.
  const panes = new WeakMap(),
    glassy = (id, px) => {
      const base = TE.toads.bodySprite(id, px, 0, true);
      let p = panes.get(base);
      if (!p) panes.set(base, (p = { cv: blow(id, base), box: edges(base) }));
      return p;
    },
    // (x, y) is between its feet, and k is its size, as a share of 100. Only as much of the picture as there is something on, or most of the work
    // would be air.
    blown = (c, id, x, y, size, sq = 1) => {
      const { cv, box: b } = glassy(id, size * V.dpr),
        k = size / 100,
        f = cv.width / 220;
      c.drawImage(cv, b.x * f, b.y * f, b.w * f, b.h * f, x + (b.x - 110) * k * sq, y + (b.y - 125) * k, b.w * k * sq, b.h * k);
    };
  // Where there is something on a picture of 220 by 170, whatever size it has been painted at.
  function edges(cv) {
    const b = { x: 0, y: 0, w: 220, h: 170 };
    try {
      const c = sheet(110, 85).getContext('2d', { willReadFrequently: true });
      c.drawImage(cv, 0, 0, 110, 85);
      const a = c.getImageData(0, 0, 110, 85).data;
      let x0 = 110,
        y0 = 85,
        x1 = 0,
        y1 = 0;
      for (let y = 0; y < 85; y++)
        for (let x = 0; x < 110; x++)
          if (a[(y * 110 + x) * 4 + 3] > 6) {
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
          }
      x0 = Math.max(0, x0 - 1);
      y0 = Math.max(0, y0 - 1);
      if (x1 > x0 && y1 > y0) Object.assign(b, { x: x0 * 2, y: y0 * 2, w: Math.min(110, x1 + 2 - x0) * 2, h: Math.min(85, y1 + 2 - y0) * 2 });
      b.w = Math.min(b.w, 220 - b.x);
      b.h = Math.min(b.h, 170 - b.y);
    } catch (_) {
      // then all of it
    }
    return b;
  }
  // Any picture at all, blown in glass. col: what colour of glass.
  function vitrify(base, col) {
    const w = base.width,
      h = base.height,
      cv = sheet(w, h),
      c = cv.getContext('2d'),
      layer = (how, fill) => {
        c.globalCompositeOperation = how;
        c.fillStyle = fill;
        c.fillRect(0, 0, w, h);
      };
    c.drawImage(base, 0, 0);
    layer('difference', '#ffffff');
    layer('color', col);
    const q = c.createLinearGradient(0, h * 0.2, 0, h * 0.8);
    q.addColorStop(0, '#f0fdff');
    q.addColorStop(1, '#62adc9');
    layer('multiply', q);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(base, 0, 0);
    c.globalCompositeOperation = 'source-over';
    return cv;
  }
  const BLUE = '#4fb2d8';
  function blow(id, base) {
    const L = TE.toads.LOOKS[id],
      cv = vitrify(base, mix(BLUE, L.skin && L.skin[0] === '#' ? L.skin : BLUE, 0.2)),
      c = cv.getContext('2d'),
      k = base.width / 220;
    if (L.eye && L.eye.r > 8) {
      c.setTransform(k, 0, 0, k, 110 * k, 125 * k);
      c.lineCap = 'round';
      c.lineWidth = 3.6;
      c.strokeStyle = '#e6fbff';
      for (const d of [-1, 1]) {
        c.beginPath();
        c.arc(d * L.eye.x, L.eye.y - L.eye.r * 0.1, L.eye.r * 0.7, 0.5, Math.PI - 0.5);
        c.stroke();
      }
    }
    return cv;
  }
  // A fly, and there is a small light in it.
  const spark = () =>
    keep('spark', V.dpr, () => {
      const base = sheet(96, 96),
        k = base.getContext('2d');
      k.translate(48, 48);
      k.scale(1.45, 1.45);
      TE.flies.FLIES.fly(k, 0.2, 0);
      const cv = sheet(96, 96),
        c = cv.getContext('2d'),
        q = c.createRadialGradient(48, 56, 1, 48, 56, 27);
      c.globalAlpha = 0.62;
      c.drawImage(vitrify(base, '#8fd0e6'), 0, 0);
      c.globalAlpha = 1;
      q.addColorStop(0, 'rgba(255,240,200,.95)');
      q.addColorStop(0.16, 'rgba(255,212,130,.62)');
      q.addColorStop(0.5, 'rgba(255,190,100,.16)');
      q.addColorStop(1, 'rgba(255,190,100,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, 96, 96);
      return cv;
    });
  const heart = () =>
    keep('heart', V.dpr, () => {
      const cv = sheet(160, 160),
        c = cv.getContext('2d'),
        q = c.createRadialGradient(80, 80, 8, 80, 80, 80);
      q.addColorStop(0, 'rgba(255,120,90,.75)');
      q.addColorStop(0.4, 'rgba(255,110,80,.26)');
      q.addColorStop(1, 'rgba(255,100,70,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, 160, 160);
      c.translate(80, 78);
      const z = 27,
        shape = () => {
          c.beginPath();
          c.moveTo(0, z * 0.95);
          c.bezierCurveTo(-z * 1.5, -z * 0.05, -z * 0.95, -z * 1.12, 0, -z * 0.36);
          c.bezierCurveTo(z * 0.95, -z * 1.12, z * 1.5, -z * 0.05, 0, z * 0.95);
          c.closePath();
        };
      shape();
      c.lineJoin = 'round';
      c.lineWidth = 7;
      c.strokeStyle = '#5c1422';
      c.stroke();
      c.fillStyle = '#e5453f';
      c.fill();
      oval(c, -z * 0.42, -z * 0.36, z * 0.22, z * 0.16, -0.6);
      c.fillStyle = 'rgba(255,240,230,.85)';
      c.fill();
      return cv;
    });
  // What is behind it all: the night, and a great deal of water. As much of it as can be seen so far.
  function drawDeep(c, s) {
    if (TE.paperActs1.deep(c, s, V.U)) return;
    const { W, H, U } = V,
      m = U * 0.2,
      [x, y] = s.C,
      from = Math.max(0, s.R - m),
      to = s.R + m,
      hz = V.hz * H;
    for (const [col, a, top, tall] of [
      ['5,16,34', 0.88, -20, hz + 20],
      ['4,27,42', 0.86, hz, H - hz + 20]
    ]) {
      if (to <= 1) c.fillStyle = `rgba(${col},${a * s.on})`;
      else {
        const q = c.createRadialGradient(x, y, from, x, y, to);
        for (let i = 0; i <= 7; i++) q.addColorStop(i / 7, `rgba(${col},${a * s.on * soft(ramp(lerp(from, to, i / 7), s.R - m, to))})`);
        c.fillStyle = q;
      }
      c.fillRect(-20, top, W + 40, tall);
    }
  }
  // Stars above, and whatever floats about below. One path each, and those that have not turned yet are too small to be seen.
  function drawMotes(c, s) {
    const { W, H, U } = V,
      hz = V.hz * H,
      M = V.moon,
      z = clamp(U / 700, 0.7, 1.4);
    if (!M.gone && !M.up && M.act !== 'off') {
      // it is the only one who was out there already
      const r = M.r * Math.min(W, H * 1.15) * 1.064;
      c.globalAlpha = 0.62 * clear(s, M.x * W, M.y * H);
      if (!TE.planets.plain(c, M.x * W, M.y * H, r / 1.064)) c.drawImage((M.full < 1 && M.art) || TE.backdrop.moonSprite(), M.x * W - r, M.y * H - r, r * 2, r * 2);
      c.globalAlpha = 1;
    }
    if (TE.paperActs1.motes(c, W, H, U, (x, y) => clear(s, x, y))) return;
    c.fillStyle = '#eaf6ff';
    c.beginPath();
    for (let i = 0; i < 84; i++) {
      const p = V.bg.stars[i],
        x = p[0] * W,
        y = p[1] * hz * 0.94,
        r = clear(s, x, y) * p[2] * z * (0.85 + 0.35 * Math.sin(V.t * 1.3 + p[3]));
      if (r < 0.25) continue;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.fill();
    if (!dust) {
      const r = seeded(17);
      dust = Array.from({ length: 34 }, () => [r(), r(), 0.5 + r() * 1.1, r() * TAU]);
    }
    c.fillStyle = 'rgba(170,226,238,.5)';
    c.beginPath();
    for (const p of dust) {
      const v = (((p[1] - V.t * 0.012 * p[2]) % 1) + 1) % 1,
        x = p[0] * W + Math.sin(V.t * 0.4 + p[3]) * U * 0.02,
        y = hz + v * (H - hz),
        r = clear(s, x, y) * p[2] * z * (0.5 + v);
      if (r < 0.25) continue;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.fill();
  }
  // What holds the lily pads. It goes down a long way.
  function drawRoots(c, s) {
    const { U } = V,
      list = [...V.toads, V.hero].filter(q => (q.hero || !V.NO_PAD[q.id]) && !q.dropY);
    if (TE.paperActs1.roots(c, list, U, (x, y) => clear(s, x, y))) return;
    c.lineCap = 'round';
    for (const [w, a] of [
      [0.0085, 0.1],
      [0.003, 0.2]
    ]) {
      c.beginPath();
      for (const q of list) {
        const k = clear(s, q.x, q.y);
        if (k < 0.3) continue;
        const l = U * (0.16 + 0.3 * q.v) * k,
          b = Math.sin(V.t * 0.5 + q.seed) * U * 0.012 + (q.x - V.W / 2) * 0.08;
        c.moveTo(q.x, q.y + q.size * 0.1);
        c.bezierCurveTo(q.x + b, q.y + l * 0.4, q.x - b * 1.4, q.y + l * 0.7, q.x + b * 0.6, q.y + l);
      }
      c.lineWidth = Math.max(1, U * w);
      c.strokeStyle = `rgba(150,220,214,${a * s.on})`;
      c.stroke();
    }
    c.beginPath();
    for (const q of list) {
      if (clear(s, q.x, q.y) < 0.4) continue;
      const r = q.size * (q.hero ? 1.06 : 0.98);
      c.moveTo(q.x + r, q.y);
      c.ellipse(q.x, q.y - q.size * 0.03, r, r * 0.34, 0, 0, TAU);
    }
    c.lineWidth = Math.max(1, U * 0.0022);
    c.strokeStyle = `rgba(176,236,220,${0.34 * s.on})`;
    c.stroke();
    c.fillStyle = `rgba(120,210,190,${0.07 * s.on})`;
    c.fill();
  }
  // Somebody lives under all of this. He is very old, and it has never come up.
  // His outline, nose first, in shares of his length: along the back, round the tail, and home along the belly.
  const CARP = [
    [0, 0.012],
    [0.045, -0.03],
    [0.13, -0.078],
    [0.25, -0.118],
    [0.33, -0.13],
    [0.375, -0.192],
    [0.42, -0.198],
    [0.52, -0.158],
    [0.61, -0.142],
    [0.645, -0.098],
    [0.75, -0.062],
    [0.835, -0.038],
    [0.9, -0.095],
    [0.985, -0.158],
    [0.968, -0.07],
    [0.925, 0.004],
    [0.962, 0.075],
    [0.985, 0.15],
    [0.9, 0.092],
    [0.835, 0.034],
    [0.755, 0.052],
    [0.735, 0.112],
    [0.68, 0.122],
    [0.665, 0.076],
    [0.53, 0.104],
    [0.505, 0.168],
    [0.44, 0.176],
    [0.42, 0.117],
    [0.3, 0.122],
    [0.17, 0.1],
    [0.06, 0.062],
    [0.008, 0.036]
  ];
  function drawFish(c, s) {
    const { W, U } = V,
      L = U * 0.72,
      // by the time that you are made of glass he is right under you, however far it is
      t = s.t - s.cast.time + 2.6,
      x0 = V.hero.x - L * 0.5 - t * U * 0.145;
    if (x0 > W + L * 0.1 || TE.water.ground(W / 2, V.waterY(0.55)) === 'mud') return;
    const y0 = V.waterY(0.6) + Math.sin(t * 0.35) * U * 0.03,
      a = clear(s, clamp(x0 + L * 0.35, 0, W), y0),
      // he is in no hurry. It starts at his nose and gets to his tail a good deal later
      at = (u, v) => [x0 + u * L, y0 + (v + Math.sin(t * 1.7 - u * 3.4) * 0.055 * u * u) * L],
      way = pts => pts.forEach((p, i) => (i ? c.lineTo(...at(...p)) : c.moveTo(...at(...p))));
    if (a < 0.05 || x0 < -L * 1.05) return;
    c.save();
    if (s.R > 0) {
      // you are not made of glass yet, and he is under your lily pad
      c.beginPath();
      c.rect(-20, -20, W + 40, V.H + 40);
      c.arc(s.C[0], s.C[1], s.R + U * 0.02, 0, TAU, true);
      c.clip('evenodd');
    }
    const end = () => {
      beating(c, ...at(0.245, 0.03), L * 0.085, lub(lerp(s.t * 0.5, s.t, soft(ramp(s.t, 8, 13)))), a);
      c.restore();
      if (t > -1.6 && s.quietly && !s.end && TE.main.once('carp')) TE.main.voice('There is somebody down there. There always has been.', { p: 4 });
    };
    if (TE.paperActs1.carp(c, x0, y0, L, t)) return end();
    c.globalAlpha = a;
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    TE.draw.smooth(
      c,
      CARP.map(p => at(...p))
    );
    c.fillStyle = 'rgba(96,178,208,.24)';
    c.fill();
    c.lineWidth = Math.max(1.6, U * 0.0044);
    c.strokeStyle = 'rgba(214,247,255,.78)';
    c.stroke();
    // his bones, his gills, and what he has on his chin
    c.beginPath();
    way([
      [0.19, -0.004],
      [0.4, -0.012],
      [0.62, -0.006],
      [0.84, 0]
    ]);
    for (let i = 0; i < 11; i++) {
      const u = 0.27 + i * 0.05,
        h = 0.085 * Math.sin(Math.PI * clamp((u - 0.02) / 0.95, 0, 1)) + 0.012;
      way([
        [u, -0.008],
        [u + 0.022, -h * 0.62],
        [u + 0.05, -h]
      ]);
      way([
        [u, -0.008],
        [u + 0.022, h * 0.6],
        [u + 0.05, h * 0.96]
      ]);
    }
    c.lineWidth = Math.max(1, U * 0.0024);
    c.strokeStyle = 'rgba(214,247,255,.36)';
    c.stroke();
    c.beginPath();
    way([
      [0.155, -0.062],
      [0.188, -0.03],
      [0.194, 0.012],
      [0.172, 0.062],
      [0.15, 0.084]
    ]);
    way([
      [0.012, 0.03],
      [0.022, 0.058],
      [0.018, 0.078]
    ]);
    way([
      [0.032, 0.04],
      [0.046, 0.064],
      [0.046, 0.084]
    ]);
    c.lineWidth = Math.max(1.2, U * 0.003);
    c.strokeStyle = 'rgba(214,247,255,.6)';
    c.stroke();
    const [ex, ey] = at(0.082, -0.022);
    oval(c, ex, ey, L * 0.0135, L * 0.0135);
    c.fillStyle = '#effcff';
    c.fill();
    end();
  }
  const beating = (c, x, y, z, b, a) => {
    if (TE.paperActs1.heart(c, x, y, z, b, a)) return;
    const f = z * (1.5 + 0.55 * b);
    c.globalAlpha = a * (0.72 + 0.28 * b);
    c.drawImage(heart(), x - f, y - f, f * 2, f * 2);
    c.globalAlpha = 1;
  };
  // just: for whoever only wants to know who they all are (paper-acts1.js)
  function drawGlassy(c, s, just) {
    const { U, W, H } = V,
      hz = V.hz * H,
      one = just || ((id, x, y, size, a, key, q, up) => {
        if (a < 0.03) return;
        const b = hearts.get(key),
          p = b ? lub(b.p) : 0;
        if (TE.paperActs1.ghost(c, id, x, y, size, a, p, q && q.hero)) return;
        c.globalAlpha = a * 0.68;
        blown(c, id, x, y, size, 1 + p * 0.012);
        beating(c, x, y - size * up, size * (q && q.hero ? 0.15 : 0.17), p, a);
      });
    // the large ones first, as far as they can be seen over the bank
    const G = TE.giants;
    if (G && G.all) {
      c.save();
      c.beginPath();
      c.rect(0, 0, W, hz + U * 0.01);
      c.clip();
      for (const kind of G.all()) {
        const p = her(kind),
          L = TE.toads.LOOKS[kind],
          size = p.q ? p.z : p.z / Math.sqrt(L.scale);
        if (p.q && !giants().includes(p.q)) continue;
        let b = hearts.get(kind);
        if (!b) hearts.set(kind, (b = { p: rnd(0, 1), big: 1 }));
        b.p = lerp(s.t * 0.42 + 0.3, s.t, soft(ramp(s.t, 4, s.cast.time - 2)));
        one(TE.variants.dress(kind), p.x, p.y, size, clear(s, p.x, p.y - size * 0.6) * 0.8, kind, null, 0.42);
      }
      c.restore();
    }
    const list = [...V.toads, V.hero].filter(q => !q.hidden && !q.gone && !q.dropY).sort((a, b) => a.v - b.v);
    for (const q of [...V.gliders.filter(q => q.size0), ...list]) {
      const p = q.size0 ? q : V.where(q),
        at = V.place(q),
        size = q.size0 || at.size || q.size,
        id = TE.variants.of(q.size0 ? { id: 'flying' } : q);
      one(id, p.x + (q.dx || 0), p.y + (q.dip || 0), size, clear(s, p.x, p.y - size * 0.4), q, q, chest(id));
    }
  }
  function drawGlass(c, W, H, U) {
    const s = on.glass;
    if (!s || !s.C || s.on < 0.01) return;
    drawDeep(c, s);
    drawMotes(c, s);
    if (!V.slow) drawRoots(c, s);
    drawFish(c, s);
    drawGlassy(c, s);
    for (const f of TE.paperActs1.sparks(c, V.flies, (x, y) => clear(s, x, y), U) ? [] : V.flies) {
      const a = f.dead ? 0 : clear(s, f.x, f.y),
        z = f.size * 1.15;
      if (a < 0.05) continue;
      if (f.special) {
        // An odd one is odd whatever happens. It would be a pity about the silence
        c.globalAlpha = a;
        c.drawImage(glow(), f.x - z * 1.5, f.y - z * 1.5, z * 3, z * 3);
        TE.flies.drawFly(c, f.type, f.x, f.y, f.size * 1.12 * f.grow, f.t, 0);
        continue;
      }
      c.globalAlpha = a * (0.66 + 0.3 * Math.sin(V.t * 1.6 + f.seed));
      c.drawImage(spark(), f.x - z, f.y - z, z * 2, z * 2);
    }
    c.globalAlpha = 1;
    if (s.end && s.R > 4 && !TE.paperActs1.edge(c, ...s.C, s.R, s.full, s.on, U)) {
      // where the colour has got to by now
      const [x, y] = s.C;
      c.beginPath();
      c.arc(x, y, s.R, 0, TAU);
      c.lineWidth = U * 0.02;
      c.strokeStyle = s.full ? `rgba(255,226,122,${0.34 * s.on})` : `rgba(214,247,255,${0.22 * s.on})`;
      c.stroke();
      c.lineWidth = U * 0.005;
      c.strokeStyle = s.full ? `rgba(255,246,214,${0.9 * s.on})` : `rgba(240,252,255,${0.6 * s.on})`;
      c.stroke();
    }
    // Every beat goes out over the water, and the later it gets the further it goes
    const k = s.pulse / 1.4;
    if (k < 1 && s.t > 1 && !s.end) {
      const h = V.hero,
        r = h.size * 1.06 + U * eOut(k) * (0.2 + 0.7 * s.k);
      if (TE.paperActs1.pulse(c, h.x, h.y, r, k, U)) return;
      c.beginPath();
      c.ellipse(h.x, h.y, r, r * 0.34, 0, 0, TAU);
      c.lineWidth = Math.max(1.5, U * 0.005 * (1 - k));
      c.strokeStyle = `rgba(190,240,255,${0.42 * (1 - k)})`;
      c.stroke();
    }
  }
  // Until then it is over everything that anybody has put there, crates and cards and numbers, and so it joins in last of all.
  let late = false;
  function overAll() {
    if (late) return;
    late = true;
    V.join('top', (c, W, H, U) => {
      const s = on.glass;
      if (!s || !s.quietly) return;
      const k = s.end ? 1 - ramp(s.t, s.end, s.end + (V.slow ? 0.01 : 0.3)) : 1,
        was = s.on;
      if (k > 0) {
        s.on *= k;
        drawGlass(c, W, H, U);
        s.on = was;
      }
      drawRing(c, W, H, U);
    });
  }
  // One light for every second. In the middle of them, very quietly, what it is worth so far.
  function drawRing(c, W, H, U) {
    const s = on.glass;
    if (!s || !s.C || !s.quietly) return;
    const { x, y, r } = ringAt(),
      T = Math.round(s.cast.time),
      b = Math.exp(-s.pulse * 5) * (s.t > 1 ? 1 : 0),
      out = s.end ? ramp(s.t, s.end, s.end + 0.35) : 0,
      a = ramp(s.t, 0.5, 1.6) * (1 - out),
      R = r * (1 + 0.03 * b + 0.25 * eOut(out)),
      gap = 0.075;
    if (s.full) {
      // when the sum has gone to join the others, this is where it was
      const k = ramp(s.t, s.end + 0.66, s.end + 0.9) * (1 - ramp(s.t, s.end + 2.1, s.end + 2.5));
      c.globalAlpha = k;
      if (k > 0 && V.words < 2)
        V.text(c, x, y + U * (0.03 - 0.012 * eOut(ramp(s.t, s.end + 0.6, s.end + 2.5))), 'you may breathe now', clamp(U * 0.05, 19, 44), GOLD);
      c.globalAlpha = 1;
    }
    if (a <= 0.01) return;
    c.lineCap = 'round';
    for (const [w, fill] of TE.paperActs1.clock(c, x, y, R, r, T, s.t, s.full, a, clear(s, x, y)) ? [] : [
      [0.052, 0],
      [0.052, 1]
    ]) {
      c.beginPath();
      for (let i = 0; i < T; i++) {
        const a0 = -Math.PI / 2 + (i * TAU) / T + gap,
          part = fill ? clamp(s.t - i, 0, 1) : 1,
          a1 = a0 + (TAU / T - gap * 2) * part;
        if (part <= 0.02) break;
        c.moveTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R);
        c.arc(x, y, R, a0, a1);
      }
      c.lineWidth = Math.max(2.5, r * w);
      c.strokeStyle = fill ? (s.full ? GOLD : '#dff7ff') : 'rgba(210,240,250,.17)';
      c.globalAlpha = a * (fill ? 0.75 + 0.25 * b : 1);
      c.stroke();
    }
    const text = '+' + TE.fmt(Math.max(1, Math.round(s.show))),
      z = Math.min(r * 0.46, (r * 1.55 * 1.9) / text.length);
    if (TE.paperActs1.sum(c, x, y, text, z, a * ramp(s.t, 1.2, 2), CREAM)) return;
    c.globalAlpha = a * ramp(s.t, 1.2, 2.4) * (0.5 + 0.28 * s.k + 0.15 * b);
    V.text(c, x, y + V.small(z) * 0.34, text, z, CREAM, 0.16);
    c.globalAlpha = 1;
  }
  // They have all shut their eyes, and there is a lot of air in their cheeks.
  V.join('pose', (q, pose) => {
    const s = on.glass;
    if (!s || s.end || !s.quietly || (q.hero && (q.busy > 0 || V.whip))) return;
    const k = soft(ramp(s.t, 0.1 + ((q.seed || 0) % 0.4), 0.9));
    pose.blink = Math.max(pose.blink || 0, k);
    pose.squash = lerp(pose.squash || 0, -0.12, k);
    pose.puff = lerp(pose.puff || 0, 0, k);
    pose.lean = lerp(pose.lean || 0, 0, k);
    if (s.t < 1.6) pose.cheeks = Math.max(pose.cheeks || 0, 0.7 * ramp(s.t, 0.1, 0.4) * (1 - ramp(s.t, 1, 1.6)));
  });

  /* ---------- small versions ---------- */
  // What a hundred of them do now and then, of their own accord. A second or two, and nobody has to do anything about it.
  const ours = kind => V.toads.filter(q => q.id === kind && free(q));
  let frosts = [], // where it has got cold: { x, y, r, t }
    drizzle = null; // a cloud that belongs to one of them
  const small = {
    // five of them, on a day like any other
    surinam() {
      const q = pick(ours('surinam'));
      if (!q) return;
      for (let i = 0; i < 5; i++)
        V.after(0.1 + i * 0.14, () => {
          if (shut() || !V.toads.includes(q)) return;
          const x = q.x + rnd(-0.2, 0.2) * q.size,
            y = q.y - q.size * 0.04;
          q.sqv += 5;
          V.smack(x, y, V.U * 0.01);
          sfx('term.pop', { n: i, pan: pan(x) });
          jump({ x, y, up: V.U * rnd(0.12, 0.2), T: rnd(0.7, 0.9), z: V.U * 0.04, near: 0.2 });
        });
    },
    // It gets cold round one of them, and whoever is sitting next to it has frost on their eyes
    wood() {
      const q = pick(ours('wood'));
      if (!q) return;
      frosts.push({ x: q.x, y: q.y, r: V.U * 0.17, t: 0, seed: 1 + Math.floor(rnd(0, 999)) });
      sfx('ice.race', { v: 0.4, pan: pan(q.x) });
      V.after(1.25, () => {
        if (shut() || !V.toads.includes(q)) return;
        q.cracked = V.t;
        sfx('ice.chip', { pan: pan(q.x) });
        V.burst(q.x, q.y - q.size * 0.5, 6, ['#ffffff', '#d8f4ff'], 0.7, 0.9);
        V.strike(q);
      });
    },
    // They have all had the same thought. One of them does something about it
    cane() {
      const a = ours('cane').sort((p, q) => p.x - q.x);
      a.forEach((q, i) => V.after(i * 0.13, () => (q.lips = V.t)));
      if (a.length) V.after(a.length * 0.13 + 0.45, () => !shut() && V.strike(pick(a)));
    },
    // a small cloud, for private use
    spadefoot() {
      const q = pick(ours('spadefoot'));
      if (q && !drizzle) drizzle = { q, t: 0 };
    },
    // now you see them, and now you see what they had for breakfast
    glass() {
      for (const q of ours('glass')) q.clear = V.t;
    }
  };
  function stepSmall(dt) {
    for (const f of frosts) f.t += dt;
    if (frosts.length) frosts = frosts.filter(f => f.t < 1.7);
    const d = drizzle;
    if (!d) return;
    const q = d.q,
      was = d.t;
    d.t += dt;
    if (shut() || !V.toads.includes(q) || !free(q) || d.t > 2.1) {
      if (d.rose) delete q.rise;
      return void (drizzle = null);
    }
    if (d.rose || q.rise === undefined) ((d.rose = true), (q.rise = Math.max(V.mudK || 0, 0.9 * ramp(d.t, 0.35, 0.6) * (1 - ramp(d.t, 1.8, 2.1)))));
    if (was < 0.95 && d.t >= 0.95) {
      const x = q.x,
        y = q.y - V.U * 0.29,
        f = V.flies
          .filter(f => V.plain(f) && !f.still && Math.hypot(f.x - x, f.y - y) < V.U * 0.42)
          .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      sfx('storm.zap', { far: 1, pan: pan(x) });
      if (!f) return;
      bolt = { t: 0, main: jag(x, y + V.U * 0.02, f.x, f.y, 5, 0.3), twigs: [], small: true };
      V.smack(f.x, f.y, f.size * 0.6);
      f.dead = true;
      falling.push({ id: f.look || f.type, x: f.x, y: f.y, x0: f.x, y0: f.y, z: f.size * f.grow, q, t: -0.1, T: 0.5, s: f.seed, spin: 7, puff: 0 });
    }
  }
  // Frost on the water, for as long as it lasts.
  function drawFrosts(c, W, H, U) {
    if (!frosts.length || TE.paperActs1.frosts(c, frosts, U)) return;
    const F = frosty();
    for (const f of frosts) {
      const k = eOut(ramp(f.t, 0, 0.4)),
        a = 1 - ramp(f.t, 1.25, 1.7),
        r = seeded(f.seed);
      c.beginPath();
      for (let i = 0; i < 26; i++) {
        const h = (i / 26) * TAU,
          R = f.r * k * (i & 1 ? 0.86 + 0.4 * r() : 0.7 + 0.1 * r());
        c.lineTo(f.x + Math.cos(h) * R, f.y + Math.sin(h) * R * 0.36);
      }
      c.closePath();
      c.globalAlpha = a;
      c.fillStyle = alpha(F.ice, 0.62);
      c.fill();
      c.lineJoin = 'round';
      c.lineWidth = Math.max(1.4, U * 0.003);
      c.strokeStyle = F.pale;
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function drawDrizzle(c, W, H, U) {
    const d = drizzle;
    if (!d) return;
    const q = d.q,
      k = spring(ramp(d.t, 0, 0.3)) * (1 - ramp(d.t, 1.75, 2.1)),
      x = q.x + Math.sin(d.t * 2) * U * 0.006,
      y = q.y - U * 0.29,
      w = U * 0.085 * Math.max(0, k),
      wet = ramp(d.t, 0.3, 0.5) * (1 - ramp(d.t, 1.6, 1.8));
    if (w < 1 || TE.paperActs1.drizzle(c, x, y, w, wet, d.t, U)) return;
    if (wet > 0) {
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const u = (d.t * 2.6 + i * 0.37) % 1,
          px = x + (((i * 5) % 9) / 8 - 0.5) * w * 1.7;
        c.moveTo(px, y + w * 0.3 + u * U * 0.2);
        c.lineTo(px - U * 0.003, y + w * 0.3 + u * U * 0.2 + U * 0.02);
      }
      c.lineCap = 'round';
      c.lineWidth = Math.max(1.4, U * 0.0032);
      c.strokeStyle = `rgba(222,246,250,${0.85 * wet})`;
      c.stroke();
    }
    // grey, with a flat bottom, and rather pleased with itself
    const puffs = (more, col) => {
      c.beginPath();
      for (const [a, b, r] of [
        [-0.72, 0.06, 0.4],
        [-0.26, -0.24, 0.5],
        [0.3, -0.18, 0.46],
        [0.76, 0.08, 0.36],
        [0, 0.12, 0.44]
      ]) {
        c.moveTo(x + a * w + r * w + more, y + b * w);
        c.ellipse(x + a * w, y + b * w, r * w + more, r * w * 0.82 + more, 0, 0, TAU);
      }
      c.fillStyle = col;
      c.fill();
    };
    puffs(Math.max(2, U * 0.0045), INK);
    puffs(0, TE.light.col('#8fa6b0', 'near'));
    c.save();
    c.beginPath();
    c.rect(x - w * 2, y + w * 0.06, w * 4, w * 2);
    c.clip();
    puffs(0, TE.light.col('#6d8692', 'near'));
    c.restore();
  }
  V.join('pose', (q, pose) => {
    if (q.clear !== undefined) {
      const k = (V.t - q.clear) / 1.7;
      if (k >= 1 || k < 0) delete q.clear;
      else pose.fade = 1 - 0.8 * soft(Math.min(1, Math.sin(Math.PI * k) * 1.6));
    }
    if (q.lips !== undefined) pose.look = { x: 0.3, y: -0.5 };
    for (const f of frosts)
      if (f.t < 1.25 && f.t > 0.2 && !q.hero && q.id !== 'wood' && Math.hypot(q.x - f.x, (q.y - f.y) * 2) < f.r * 1.15) {
        pose.squash = 0.15;
        pose.blink = 0;
        pose.wide = 0.8;
        pose.puff = 0;
        pose.look = { x: Math.sign(f.x - q.x) * 0.9, y: 0 };
        pose.cold = 1;
      }
  });
  V.join('worn', (c, q, pose, foot, z) => {
    if (pose.cold) brows(c, q, pose, foot, z);
    if (q.lips !== undefined) {
      const u = (V.t - q.lips) / 0.7;
      if (u >= 1 || u < 0) delete q.lips;
      else if (!TE.paperActs1.licks(c, q, pose, foot, u)) lick(c, { id: q.id, x: foot.x, y: foot.y, size: foot.size, sq: pose.squash || 0 }, u);
    }
    if (q.clear === undefined || pose.fade > 0.97) return;
    // what is left of it is a drawing in light, and a heart
    const a = 1 - pose.fade;
    c.globalAlpha = a * 0.9;
    const id = TE.variants.of(q);
    if (TE.paperActs1.within(c, id, foot.x, foot.y, foot.size, lub((V.t - q.clear) * 1.7), a, q.hero)) return void (c.globalAlpha = 1);
    blown(c, id, foot.x, foot.y, foot.size);
    beating(c, foot.x, foot.y - foot.size * chest(id), foot.size * 0.19, lub((V.t - q.clear) * 1.7), a);
  });

  /* ---------- for the buttons ---------- */
  // In a circle of radius r around (0, 0), and most of the time that is no larger than a fingernail. Drawn as if r were 24.
  const icon = paint => (c, r) => {
      c.save();
      c.scale(r / 24, r / 24);
      c.lineCap = c.lineJoin = 'round';
      paint(c);
      c.restore();
    },
    fill = (c, col, edge, w = 3) => {
      if (edge) {
        c.lineWidth = w;
        c.strokeStyle = edge;
        c.stroke();
      }
      c.fillStyle = col;
      c.fill();
    };
  const icons = {
    // a back, a window with the light on, and somebody who has just left by it
    surinam: icon(c => {
      oval(c, 0, 17, 21, 12);
      fill(c, '#977a62', '#38291f', 4);
      oval(c, 0, 11.5, 7, 4);
      fill(c, '#ffd57a', '#38291f', 2.4);
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * 11, 0);
        c.lineTo(d * 14, 5);
      }
      c.lineWidth = 2.6;
      c.strokeStyle = CREAM;
      c.stroke();
      c.beginPath();
      c.ellipse(0, -7, 10, 7.6, 0, 0, TAU);
      for (const d of [-1, 1]) {
        c.moveTo(d * 6 + 4.6, -13.5);
        c.arc(d * 6, -13.5, 4.6, 0, TAU);
      }
      fill(c, '#d0ab77', '#3f2c17', 4);
      for (const d of [-1, 1]) {
        oval(c, d * 6, -13.8, 2.2, 2.4);
        c.fillStyle = '#241708';
        c.fill();
      }
      c.beginPath();
      c.moveTo(-5, -5);
      c.quadraticCurveTo(0, -1, 5, -5);
      c.lineWidth = 2;
      c.strokeStyle = '#3f2c17';
      c.stroke();
    }),
    wood: icon(c => {
      c.beginPath();
      flake(c, 0, 0, 18.5, Math.PI / 2, 2.5);
      c.fillStyle = '#f2fcff';
      c.fill();
    }),
    // the leaf, and where the light has stopped
    cane: icon(c => {
      const a = GAP + TAU / 16;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 18, a, a + TAU - TAU / 8);
      c.closePath();
      fill(c, '#6bb04f', '#173f27', 4);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 17, a + (TAU / 8) * 4, a + (TAU / 8) * 5);
      c.closePath();
      fill(c, GOLD);
      c.scale(0.53, 0.53);
      TE.flies.FLIES.fly(c, 0.35, 0);
    }),
    spadefoot: icon(c => {
      c.beginPath();
      for (const [x, y, r] of [
        [-8.5, -4, 7.6],
        [1, -9, 9],
        [9.5, -4, 7]
      ]) {
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
      }
      c.rect(-9, -6, 19, 9);
      fill(c, '#b9cbd2', '#22333c', 3.4);
      c.beginPath();
      [
        [2.5, -1],
        [-6, 10],
        [-0.5, 10],
        [-3.5, 20],
        [8, 6.5],
        [2.4, 6.5],
        [6, -1]
      ].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      fill(c, GOLD, '#22333c', 3.4);
    }),
    glass: icon(c => {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - Math.PI / 2 + 0.12;
        c.moveTo(Math.cos(a) * 18.5, Math.sin(a) * 18.5);
        c.arc(0, 0, 18.5, a, a + TAU / 10 - 0.24);
      }
      c.lineWidth = 3;
      c.strokeStyle = '#dff7ff';
      c.stroke();
      c.beginPath();
      c.moveTo(0, 10.5);
      c.bezierCurveTo(-17, -1, -10.5, -12.5, 0, -4.5);
      c.bezierCurveTo(10.5, -12.5, 17, -1, 0, 10.5);
      fill(c, '#e5453f', '#5c1422', 3);
    })
  };

  TE.paperActs1.icons(icons);

  /* ---------- without a finger ---------- */
  // Where one would go next, if one had only the one key. The space bar puts your tongue there before it goes for a fly (holding it down is for
  // flies). Whoever presses the button of the ability again, or has no tongue, gets the same without one.
  const next = {
    cane: s => !s.end && s.t > 0.35 && [s.at.x, s.at.y],
    wood(s) {
      if (s.over || s.t < FREEZE) return null;
      let p = null;
      for (let i = 0; i < 30; i++) {
        p = [rnd(0.1, 0.88) * V.W, rnd(0.16, 0.9) * V.H];
        if (s.hits.every(h => far(h, p) > V.U * (0.16 - i * 0.004))) break;
      }
      return p;
    },
    // whoever is going to be down again first
    surinam() {
      const k = kids.filter(k => k.air && !k.cheered && k.t > 0.12).sort((a, b) => b.t / b.T - a.t / a.T)[0];
      return k && [k.x, k.y, k];
    }
  };
  // A word in the ear of the light, and it goes to where they are.
  function whisper(s) {
    if (!s.aim || s.end) return;
    s.told = busiest();
    s.toldFor = s.n;
  }
  const press = {
    cane: s => next.cane(s) && take(s),
    wood(s) {
      const p = next.wood(s);
      if (p) strike(s, ...p);
    },
    surinam(s) {
      const p = next.surinam(s);
      if (p) cheer(p[2]);
    },
    spadefoot: whisper
  };
  V.join(
    'lure',
    () => {
      if (V.keyHeld || shut()) return null;
      for (const kind in next) {
        const p = on[kind] && next[kind](on[kind]);
        if (p) return { x: p[0], y: p[1] };
      }
      if (on.spadefoot) whisper(on.spadefoot);
      return null;
    },
    true
  );
  if (root.addEventListener)
    root.addEventListener('keydown', e => {
      if (e.code !== 'Space' || e.repeat || !g || g.canLick() || (e.target.closest && e.target.closest('button, a, input, select, dialog'))) return;
      for (const kind in press) if (on[kind]) press[kind](on[kind]);
    });

  /* ---------- hooks ---------- */
  V.join('step', dt => {
    if (!g && !(g = TE.game)) return;
    for (const k in on) {
      on[k].was = on[k].t;
      on[k].t += dt;
    }
    stepSurinam(dt);
    stepWood(dt);
    stepCane(dt);
    stepSpade(dt);
    stepGlass(dt);
    stepSmall(dt);
  });
  V.join('sky', (c, W, H, U) => {
    drawRoof(c, W, H, U);
  });
  V.join('water', (c, W, H, U) => {
    drawFrosts(c, W, H, U);
    drawWet(c, W, H, U);
  });
  // Cut out of paper she lies behind you, and not across your face.
  const flat = () => TE.paperActs1.on && !V.only && !V.egg && !V.noHero;
  V.join('among', () => (on.surinam && flat() ? [{ v: V.hero.v - 1e-3, draw: drawHer }] : []));
  V.join('middle', (c, W, H, U) => {
    if (!flat()) drawHer(c, W, H, U);
    drawDark(c, W, H, U);
  });
  V.join('flies', (c, W, H, U) => {
    drawKids(c, W, H, U);
    if (!TE.paperActs1.late(on.cane)) drawCane(c, W, H, U);
    drawBeam(c, W, H, U);
    drawDrizzle(c, W, H, U);
  });
  V.join('front', (c, W, H, U) => {
    if (TE.paperActs1.late(on.cane)) drawCane(c, W, H, U);
    drawGone(c, W, H, U);
    drawBolt(c, W, H, U);
  });
  // Once somebody has breathed out the glass is over the pond, but under everybody's numbers: the sum is there before the colours are.
  V.join('top', (...a) => on.glass && (on.glass.end || !on.glass.quietly) && drawGlass(...a), true);
  V.join('top', (c, W, H, U) => {
    drawBorn(c, W, H, U);
    drawPot(c, W, H, U);
    drawWood(c, W, H, U);
  });

  /* ---------- sounds ---------- */
  // They have a first name each, as the pond is full of sounds and two of them with one name would be one of them.
  const at = (d, up = 24) => hz(degree(d) + up);
  Object.assign(A.SFX, {
    // Frost, coming across in a hurry: a great many small things, each a little higher than the last.
    'ice.race'(d, t, o) {
      const v = o.v || 1;
      hiss(d, t, 0.6, 0.3 * v, 700, 5200, 0.8);
      for (let i = 0; i < 16; i++)
        hit(out(d, rnd(-0.7, 0.7), t), t + 0.02 + i * 0.032, { f: at(8 + i), a: 1, d: 90 + i * 6, l: (0.05 + 0.02 * Math.random()) * v });
    },
    // Shut.
    'ice.shut'(d, t) {
      grit(d, t, { f: 4200, f1: 1800, q: 0.7, a: 0.5, d: 60, l: 0.5 });
      for (const [g, l] of [
        [10, 0.11],
        [12, 0.08],
        [14, 0.06]
      ])
        hit(d, t, { f: at(g, 36), a: 1, d: 900, l });
      hit(d, t, { type: 'triangle', f: at(0, 12), a: 2, d: 260, l: 0.24 });
    },
    // n: how many there have been. The nearer it is to giving way the higher it gets.
    'ice.crack'(d, t, o) {
      const n = o.n || 1;
      for (const a of [0, 0.021, 0.05]) grit(d, t + a, { f: 5200 - a * 40000, f1: 1500, q: 0.8, a: 0.4, d: 34, l: 0.5 - a * 5 });
      hit(d, t, {
        type: 'triangle',
        f: [
          [0, 520],
          [40, 130]
        ],
        a: 1,
        d: 110,
        l: 0.34
      });
      hit(d, t + 0.012, { f: at(4 + n, 24), a: 1, d: 240, l: 0.16 });
      hit(d, t + 0.012, { f: at(4 + n, 24) * 2.76, a: 1, d: 90, l: 0.05 });
      for (let i = 0; i < 3 + n / 2; i++) grit(d, t + 0.05 + rnd(0, 0.16), { f: rnd(3500, 6500), q: 3, a: 0.3, d: 9, l: 0.2 });
    },
    'ice.chip'(d, t) {
      grit(d, t, { f: 2600, f1: 1500, q: 1.2, a: 0.4, d: 30, l: 0.6 });
      hit(d, t, {
        type: 'triangle',
        f: [
          [0, 340],
          [22, 240]
        ],
        a: 1,
        d: 50,
        l: 0.2
      });
    },
    'ice.creak'(d, t, o) {
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, 92 + 14 * (o.n || 0)],
          [0.12, 130],
          [0.3, 84]
        ],
        [
          [0.02, 0.24],
          [0.2, 0.18],
          [0.32, 0]
        ],
        { type: 'bandpass', q: 5, f: 620 }
      );
      grit(d, t + 0.05, { f: 3800, f1: 2200, q: 1, a: 0.5, d: 70, l: 0.2 });
    },
    // All of it.
    'ice.burst'(d, t) {
      hit(d, t, {
        type: 'triangle',
        f: [
          [0, 240],
          [90, 52]
        ],
        a: 1,
        h: 20,
        d: 420,
        l: 0.6
      });
      hiss(d, t, 0.09, 0.9, 6200, 1500, 0.6);
      hiss(d, t + 0.09, 0.9, 0.4, 5200, 1100, 0.6);
      for (let i = 0; i < 22; i++) {
        const z = t + 0.09 + Math.pow(Math.random(), 1.6) * 0.9;
        hit(out(d, rnd(-0.8, 0.8), z), z, {
          f: at(10 + Math.floor(rnd(0, 11)), 24) * (Math.random() < 0.3 ? 2 : 1),
          a: 0.6,
          d: rnd(60, 240),
          l: rnd(0.04, 0.11)
        });
      }
      A.duck(0.2, 0.7);
    },
    // Off the roof.
    'ice.slide'(d, t) {
      hiss(d, t, 0.8, 0.34, 1500, 300, 0.7);
      hiss(d, t + 0.62, 0.3, 0.4, 700, 260, 0.6);
    }
  });

  Object.assign(A.SFX, {
    'dare.deal'(d, t) {
      for (let i = 0; i < 7; i++)
        hit(out(d, rnd(-0.3, 0.3), t), t + 0.1 + i * 0.035, {
          f: [
            [0, 520 + i * 40],
            [24, 300]
          ],
          a: 1,
          d: 46,
          l: 0.11
        });
      hit(d, t + 0.02, { type: 'triangle', f: at(5, 12), a: 3, d: 300, l: 0.14 });
    },
    // The light, going round.
    'dare.tick'(d, t, o) {
      hit(d, t, { type: 'triangle', f: o.n === 0 ? 1650 : 1320, a: 0.5, d: 22, l: 0.27 * (o.v || 1) });
    },
    // Your own heart. k: how much there is to lose by now.
    'dare.heart'(d, t, o) {
      const k = o.k || 0;
      for (const [w, v] of [
        [0, 1],
        [0.15 - 0.04 * k, 0.72]
      ]) {
        hit(d, t + w, {
          f: [
            [0, 84],
            [90, 44]
          ],
          a: 6,
          h: 14,
          d: 130,
          l: (0.42 + 0.2 * k) * v
        });
        grit(d, t + w, { type: 'lowpass', f: 260, f1: 90, q: 0.8, a: 2, d: 60, l: 0.16 * v });
      }
    },
    'dare.raise'(d, t, o) {
      const n = o.n || 1;
      for (let i = 0; i < 3; i++) hit(d, t + 0.03 + i * 0.05, { type: 'triangle', f: at(3 + n + i * 2), a: 1.5, d: 190 + i * 90, l: 0.15 });
    },
    'dare.ours'(d, t, o) {
      const n = Math.min(7, o.n || 0);
      for (let i = 0; i < 3 + n; i++) hit(d, t + i * 0.045, { type: 'triangle', f: at(5 + i), a: 1.5, d: 260, l: 0.16 });
      hit(d, t, {
        f: [
          [0, 150],
          [70, 73]
        ],
        a: 2,
        h: 20,
        d: 260,
        l: 0.3
      });
      A.duck(0.3, 0.8);
    },
    // And then there was none.
    'dare.gone'(d, t) {
      hit(d, t, {
        type: 'triangle',
        f: [
          [0, 330],
          [260, 98]
        ],
        a: 2,
        h: 20,
        d: 360,
        l: 0.3
      });
      hit(d, t + 0.02, { f: at(1, 12), a: 3, d: 500, l: 0.16 });
      A.duck(0.1, 0.9);
    },
    'term.pat'(d, t, o) {
      grit(d, t, { type: 'lowpass', f: 700, f1: 240, q: 0.8, a: 1, d: 46, l: 0.24 * (o.v || 1) });
    }
  });

  Object.assign(A.SFX, {
    // Somebody very large and flat has come up.
    'term.up'(d, t) {
      hiss(d, t, 0.5, 0.32, 300, 900, 0.6);
      tone(
        d,
        t,
        'sine',
        [
          [0, 70],
          [0.3, 150],
          [0.5, 110]
        ],
        [
          [0.08, 0.22],
          [0.3, 0.15],
          [0.55, 0]
        ]
      );
      for (let i = 0; i < 6; i++)
        hit(d, t + 0.18 + i * 0.05, {
          f: [
            [0, 280 + i * 60],
            [30, 520 + i * 80]
          ],
          a: 2,
          d: 50,
          l: 0.08
        });
    },
    'term.peek'(d, t, o) {
      hit(d, t, {
        f: [
          [0, at(12 + (o.n || 0))],
          [40, at(14 + (o.n || 0))]
        ],
        a: 3,
        d: 90,
        l: 0.26
      });
    },
    // A lid, and somebody who has been waiting for months. n: which, and they go up and down the scale like somebody running along a fence.
    'term.pop'(d, t, o) {
      const i = (o.n || 0) % 14,
        f = at(5 + (i < 7 ? i : 14 - i));
      hit(d, t, {
        f: [
          [0, f * 0.45],
          [16, f * 1.1],
          [60, f]
        ],
        a: 1,
        h: 6,
        d: 90,
        l: 0.24
      });
      grit(d, t, { f: 1500, q: 1.2, a: 0.4, d: 12, l: 0.2 });
    },
    'term.whee'(d, t, o) {
      const f = at(9 + Math.min(10, o.n || 0));
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 0.7],
          [0.1, f * 1.12],
          [0.24, f]
        ],
        [
          [0.015, 0.15],
          [0.12, 0.13],
          [0.28, 0]
        ]
      );
      hit(d, t + 0.02, { type: 'triangle', f: f / 2, a: 2, d: 160, l: 0.1 });
    },
    'term.boing'(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 150],
          [0.05, 330],
          [0.12, 210],
          [0.18, 290],
          [0.26, 230]
        ],
        [
          [0.006, 0.26],
          [0.16, 0.12],
          [0.3, 0]
        ]
      );
    }
  });
  Object.assign(A.SFX, {
    // One foot, and it is a large one.
    'storm.foot'(d, t, o) {
      const k = o.k || 0;
      hit(d, t, {
        f: [
          [0, 105 + 12 * k],
          [150, 40]
        ],
        a: 3,
        h: 30,
        d: 300,
        l: 0.42 + 0.1 * k
      });
      grit(d, t, { type: 'lowpass', f: 420, f1: 90, q: 0.7, a: 2, d: 200, l: 0.38 });
      hiss(d, t + 0.05, 0.3, 0.12, 1600, 420, 0.7);
    },
    // Something is about to happen, just there.
    'storm.charge'(d, t, o) {
      const s = o.secs || 1;
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, at(0, 12)],
          [s * 0.8, at(7, 12)],
          [s, at(10, 12)]
        ],
        [
          [0.1, 0.04],
          [s * 0.9, 0.17],
          [s, 0]
        ],
        {
          type: 'bandpass',
          q: 3,
          path: [
            [0, 400],
            [s, 2600]
          ]
        }
      );
      for (let i = 0; i < 9; i++) grit(d, t + s * (1 - Math.pow(1 - i / 9, 1.7)), { f: rnd(2600, 5200), q: 4, a: 0.3, d: 9, l: 0.18 + i * 0.035 });
    },
    // far: it was not meant for anybody here.
    'storm.zap'(d, t, o) {
      const v = o.far ? 0.5 : 1;
      hiss(d, t, 0.06, 1.1 * v, 7000, 2600, 0.6);
      hiss(d, t + 0.03, 0.26, 0.6 * v, 3200, 500, 0.6);
      for (let i = 0; i < 5; i++) grit(d, t + 0.04 + i * 0.024, { f: rnd(3000, 6500), q: 2, a: 0.3, d: 14, l: 0.34 * v });
      hit(d, t, {
        type: 'triangle',
        f: [
          [0, 900],
          [60, 70]
        ],
        a: 0.6,
        d: 160,
        l: 0.4 * v
      });
      if (!o.far) A.duck(0.25, 0.7);
    }
  });
  // Fifteen notes, one for every second, going up like somebody on a ladder who stops now and then to look.
  const LADDER = [0, 5, 7, 9, 10, 9, 12, 10, 12, 14, 12, 14, 15, 17, 19];
  const glass = (d, t, f, l, secs) => {
    tone(
      d,
      t,
      'sine',
      [[0, f]],
      [
        [0.09, l],
        [secs * 0.4, l * 0.5],
        [secs, 0]
      ]
    );
    tone(
      d,
      t,
      'sine',
      [[0, f * 2.003]],
      [
        [0.14, l * 0.34],
        [secs * 0.3, l * 0.12],
        [secs * 0.7, 0]
      ]
    );
    tone(
      d,
      t,
      'triangle',
      [[0, f * 0.5]],
      [
        [0.12, l * 0.3],
        [secs * 0.5, l * 0.15],
        [secs, 0]
      ]
    );
  };
  Object.assign(A.SFX, {
    // Everybody, all the way in.
    'hush.in'(d, t) {
      for (const p of [-0.6, 0, 0.6]) grit(out(d, p, t), t + (p + 0.6) * 0.07, { f: 340, f1: 1300, q: 0.7, a: 520, d: 160, l: 0.2 });
    },
    // One heart, and it is yours. n: which second. The nearer the end the warmer it gets.
    'hush.beat'(d, t, o) {
      const k = o.k || 0;
      for (const [w, v] of [
        [0, 1],
        [0.17, 0.66]
      ])
        hit(d, t + w, {
          f: [
            [0, 72],
            [110, 40]
          ],
          a: 9,
          h: 16,
          d: 170,
          l: (0.3 + 0.22 * k) * v
        });
      glass(out(d, ((o.n % 3) - 1) * 0.4, t), t + 0.02, at(LADDER[(o.n - 1) % 15] || 0, 24), 0.05 + 0.025 * k, 2.6);
      if (k > 0.6) glass(d, t + 0.04, at((LADDER[(o.n - 1) % 15] || 0) - 3, 12), 0.03, 2.2);
    },
    // And out again. k: how long it has been.
    'hush.out'(d, t, o) {
      const k = o.k || 0.2;
      for (const p of [-0.5, 0.1, 0.6])
        grit(out(d, p, t), t + rnd(0, 0.05), { f: 1500, f1: 420, q: 0.7, a: 24, d: 260 + 420 * k, l: 0.14 + 0.16 * k });
      [0, 2, 4].forEach((g, i) => hit(d, t + 0.03 + i * 0.03, { type: 'triangle', f: at(5 + g), a: 6, d: 400 + 500 * k, l: 0.06 + 0.07 * k }));
    },
    // All fifteen.
    'hush.whole'(d, t) {
      [0, 5, 7, 9, 10, 12, 14, 15].forEach((g, i) => glass(out(d, ((i % 3) - 1) * 0.5, t), t + i * 0.045, at(g, 24), 0.055, 3.4));
      hit(d, t, {
        f: [
          [0, 90],
          [200, 46]
        ],
        a: 8,
        h: 40,
        d: 600,
        l: 0.36
      });
      for (const p of [-0.6, 0.6]) grit(out(d, p, t), t + 0.12, { f: 1500, f1: 380, q: 0.7, a: 40, d: 900, l: 0.26 });
    }
  });
  const add = (kind, cast, hint) =>
    TE.acts.add('giga.' + kind, { cast, hint, small: small[kind], icon: icons[kind], press: () => on[kind] && press[kind] && press[kind](on[kind]) });
  add('surinam', term, 'Tap them as they fly');
  add('wood', freeze, 'Break the ice');
  add('cane', deal, 'Tap the leaf to take it');
  add('spadefoot', storm); // it says for itself what there is to do, as that depends on the weather
  add('glass', hold, 'Touch nothing');
  // frosty and glassy are for whoever cuts all of it ahead: the colours of the ice, and everybody who is going to turn to glass, as if they had.
  TE.actsb = { on, kids: () => kids, frosty, glassy: fn => drawGlassy(V.c, { t: 0, on: 1, R: -1e5, C: [0, 0], cast: { time: 15 } }, fn) };
})(typeof window !== 'undefined' ? window : globalThis);
