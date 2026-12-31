/* Toadal Eclipse: hands.
   Two things you can take hold of. One is your own tongue: press on yourself and drag, and it comes out stuck to your finger.
   It gets heavier the longer it is, flies stick to it, and when you let go it goes home, rather fast. The other is everybody
   else. They are carried by the scruff, they can be thrown, and they swim back. None of it is needed for anything.
   scene.js still does the picking up, the stacking, the swallowing and the counting. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    { LOOKS, ONE, tall, at: whereOn } = TE.toads,
    { oval, TAU } = TE.draw;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, d) => clamp(t / d, 0, 1),
    eOut = t => 1 - Math.pow(1 - t, 3),
    soft = t => t * t * (3 - 2 * t),
    round = a => Math.atan2(Math.sin(a), Math.cos(a)), // the short way round
    panOf = x => (x / V.W) * 1.4 - 0.7;
  // A spring, in steps so small that a slow machine cannot make it explode. o[at] is where it is, o[v] how fast it is going.
  function spring(o, at, v, to, hard, drag, push, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      o[v] += ((to - o[at]) * hard - o[v] * drag + push) * h;
      o[at] += o[v] * h;
    }
  }
  // Between lives, and at the end, there is nobody to play with.
  const nobody = () => V.only || V.egg || V.leaving || V.noHero || !!(TE.finale && TE.finale.on),
    first = id => TE.main.once(id),
    tell = (t, p = 3) => TE.main.voice(t, { p });

  /* ---------- the hand ---------- */
  const hand = { at: [], self: false, up: 0, base: null, tug: null };
  // Is this a press on yourself, with no fly in the way? A fly under the finger is always a fly.
  const onMe = (x, y) => !nobody() && V.onSelf(x, y) && V.toadAt(x, y) === V.hero && !V.near(x, y, V.reach()).length;
  // How fast it is going, in pond units a second: the best it has done in the last tenth of a second, because everybody slows down
  // a little as they let go. A hand that has stopped is not throwing anything.
  function speed(now) {
    const b = hand.at[hand.at.length - 1];
    let best = [0, 0];
    if (!b || now - b[0] > 70) return best;
    for (const a of hand.at) {
      const s = ((b[0] - a[0]) / 1000) * V.U;
      if (b[0] - a[0] < 24) break;
      const v = [(b[1] - a[1]) / s, (b[2] - a[2]) / s];
      if (Math.hypot(...v) > Math.hypot(...best)) best = v;
    }
    return best;
  }
  V.join('hand', (what, x, y, e) => {
    const t = e.timeStamp;
    if (what === 'down') {
      if (T) letGo(T); // another finger, and only one tongue
      hand.at = [[t, x, y]];
      hand.up = 0;
      hand.self = onMe(x, y);
      return !hand.self && snatch(x, y);
    }
    if (what === 'up') {
      hand.up = t;
      hand.self = false;
      return false;
    }
    if (!V.ptr.down) return false;
    if (!hand.at.length) hand.self = onMe(x, y);
    hand.at.push([t, x, y]);
    while (hand.at.length > 2 && t - hand.at[0][0] > 110) hand.at.shift();
    if (T || hand.tug) return true;
    if (hand.self) {
      if (V.onSelf(x, y) || nobody()) return false;
      hand.self = false;
      take(x, y);
      return true;
    }
    const h = V.grab,
      q = h && h.q;
    if (!q || q.hero || V.carry || nobody()) return false;
    const d = Math.hypot(x - h.x, y - h.y);
    if (V.GRIP[q.id] && d > 10) {
      hand.tug = { q, x: h.x, y: h.y, t: 0, e: 0, lean: 0 };
      q.paint = tugged(hand.tug);
      return true;
    }
    if (d > 16) {
      // scene.js picks it up now. This is what it was standing on, in case the others would rather stay.
      const p = V.place(q);
      hand.base = {
        q,
        x: p.x,
        y: p.y,
        v: p.v === undefined ? q.v : p.v,
        firm: !q.on && !q.home && (!q.away || q.away.kind === 'sit'),
        wet: !!q.away && !!WET[q.away.kind]
      };
    }
    return false;
  });

  // Somebody on his way past can be caught, and thrown again.
  function snatch(x, y) {
    if (nobody() || V.near(x, y, V.reach()).length) return false;
    const q = V.toads.find(q => q.away && q.away.kind === 'air' && Math.hypot(q.away.cx - x, q.away.cy - y) < whereOn(q, 'bulk', q.away) * 0.75);
    if (!q) return false;
    hand.base = null;
    V.grab = null;
    V.lift(q);
    return true;
  }

  /* ---------- your own tongue ---------- */
  // It comes this far without complaining, and never further than both of these together.
  const EASY = 0.34,
    HARD = 0.4,
    reaches = d => (d < EASY ? d : EASY + HARD * (1 - Math.exp((EASY - d) / HARD)));
  const GAP = 0.12; // one fly at a time
  let T = null, // your tongue, while you have hold of it
    slap = null;
  function take(x, y) {
    const g = TE.game,
      q = V.hero;
    V.grab = { q, x, y }; // so that a held finger does not go sweeping as well
    if (!g.canLick()) return g.emit('noTongue');
    if (V.lent) return; // it is out of the pond, on business
    V.says = V.says.filter(s => s.q !== q);
    if (V.whip) V.haul(V.whip);
    T = Object.assign(V.uncoil(), {
      by: pull,
      tip: pad,
      t: -1e6, // it has not been left out. It is being held.
      back: V.calm ? 0.16 : 0.11,
      next: 0,
      len: 0,
      creak: 0,
      still: 0,
      come: 0,
      out: 0,
      sit: [],
      seen: { wow: true }
    });
    for (const b of T.on) b.u = 0.9;
    slap = null;
    A.sfx('schlup');
  }
  function letGo(w) {
    if (w.home >= 0) return;
    w.by = null;
    w.far = w.len;
    A.sfx('twang', { k: clamp(w.len / V.U / 0.6, 0, 1), pan: panOf(w.x) });
    V.reel(w);
  }
  const point = (w, t) => {
    const u = 1 - t;
    return [u * u * w.m.x + 2 * u * t * w.cx + t * t * w.x, u * u * w.m.y + 2 * u * t * w.cy + t * t * w.y];
  };
  // One step of being pulled by the tongue. scene.js calls it in place of the long lick.
  function pull(w, dt) {
    const p = V.ptr,
      U = V.U,
      q = V.hero,
      m = w.m;
    if (!p.down || nobody()) return letGo(w);
    const fx = (w.fx = clamp(p.x, 6, V.W - 6)),
      fy = (w.fy = clamp(p.y - (p.mouse ? 0 : U * 0.05), 6, V.H - 6)), // a finger is in the way of what it is holding
      dx = fx - m.x,
      dy = fy - m.y,
      d = Math.hypot(dx, dy) || 1,
      L = reaches(d / U) * U,
      gx = m.x + (dx / d) * L,
      gy = m.y + (dy / d) * L,
      k = clamp(L / U / 0.62, 0, 1.15),
      load = w.on.length,
      // it follows your finger at first, and has to be brought along later
      K = lerp(1100, 330, Math.min(1, k)) / (1 + load * 0.05),
      C = 2 * 0.72 * Math.sqrt(K),
      sag = U * (0.13 * Math.max(0, 1 - k) + 0.006 * load),
      n = Math.max(1, Math.ceil(dt / 0.008)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      w.vx += ((gx - w.x) * K - w.vx * C) * h;
      w.vy += ((gy - w.y) * K - w.vy * C) * h;
      w.x += w.vx * h;
      w.y += w.vy * h;
      const mx = (m.x + w.x) / 2,
        my = (m.y + w.y) / 2 + sag;
      w.ux += ((mx - w.cx) * 170 - w.ux * (V.calm ? 26 : 9)) * h;
      w.uy += ((my - w.cy) * 170 - w.uy * (V.calm ? 26 : 9)) * h;
      w.cx += w.ux * h;
      w.cy += w.uy * h;
      const most = Math.hypot(w.x - m.x, w.y - m.y) * 0.5 + 2,
        far = Math.hypot(w.cx - mx, w.cy - my + sag);
      if (far > most) {
        w.cx = mx + ((w.cx - mx) / far) * most;
        w.cy = my - sag + ((w.cy - my + sag) / far) * most;
      }
    }
    w.k = k;
    w.len = Math.hypot(w.x - m.x, w.y - m.y);
    w.fat = 1.5 - 0.62 * Math.min(1, w.len / U / 0.6); // the same amount of tongue, however long it is
    if (w.len > w.creak + U * 0.05) {
      w.creak = w.len;
      A.sfx('creak', { k: Math.min(1, w.len / U / 0.7), pan: panOf(w.x) });
    } else w.creak = Math.min(w.creak, w.len + U * 0.02);
    // the rest of you comes with it, as far as it can
    q.sq += (-0.62 * k - q.sq) * Math.min(1, dt * 14);
    q.sqv = 0;
    if (!V.calm) {
      q.leanTo = clamp(dx / U / 0.5, -1, 1) * 0.21 * Math.min(1, k * 1.2);
      if (k > 0.86) q.sq += Math.sin(V.t * 52) * 0.035 * (k - 0.8) * 5;
    }
    // everybody looks, one after another
    w.out = w.len > U * 0.16 ? w.out + dt : 0;
    Object.assign(w.seen, { x: w.x, y: w.y, t: w.out > 0.5 ? V.t + 0.3 : 0 });
    if (w.out > 0.5) for (const o of V.toads) if (!o.aimAt || o.aimAt.t < V.t) o.aimAt = w.seen;
    if (w.out > 1.1 && !w.told && TE.game.state.life.caught > 5) {
      w.told = true;
      if (first('tongue')) tell('You have hold of your own tongue. It is still attached.');
    }
    catching(w, dt);
  }
  function catching(w, dt) {
    const g = TE.game,
      U = V.U,
      room = g.derived.room;
    waiting(w, dt, room);
    if ((w.next -= dt) > 0 || w.len < U * 0.07) return;
    // The end of it is the end of any tongue: it knows about the odd ones, and the one with the bent wing.
    const n = w.on.length;
    if (n < room) V.stickTo(w, dt, U * 0.026);
    if (w.home >= 0) w.by = null;
    if (w.home >= 0 || V.whip !== w) return;
    if (w.on.length > n) {
      w.on.forEach((b, i) => (b.u = b.u || Math.max(0.6, 0.97 - 0.05 * i))); // they make room
      w.next = GAP;
      return;
    }
    if (n >= room) return;
    // and the rest of it is flypaper
    let best = null,
      bd = 0,
      at = 0;
    const pts = [];
    for (let t = 0.14; t < 0.99; t += 0.065) pts.push([t, ...point(w, t)]);
    for (const f of V.flies) {
      if (!V.plain(f) || (f.perch && f.perch.spot)) continue;
      const r = f.size * 0.36 + U * 0.012;
      for (const [t, x, y] of pts) {
        const d = Math.hypot(f.x - x, f.y - y) - r;
        if (d < bd) {
          bd = d;
          best = f;
          at = t;
        }
      }
    }
    if (best) stuck(w, best, at, best.daze ? 2 : best.still ? 1 : 0);
  }
  function stuck(w, f, u, still) {
    f.dead = true;
    w.on.push({ id: f.look || f.type, x: f.x, y: f.y, size: f.size * f.grow, t: 0, seed: f.t, still, u });
    w.next = GAP;
    TE.game.holdStreak();
    V.hit(f.x, f.y, V.bang(f) * 0.5);
    A.sfx('bead', { i: w.on.length - 1, pan: panOf(f.x) });
  }
  // Hold it still for long enough and it is somewhere to sit.
  function waiting(w, dt, room) {
    const U = V.U;
    w.still = Math.hypot(w.vx, w.vy) < U * 0.07 && w.len > U * 0.1 ? w.still + dt : 0;
    for (const o of w.sit) {
      [o.spot.x, o.spot.y] = point(w, o.u);
      if (o.f.still) o.sat += dt;
    }
    w.sit = w.sit.filter(o => !o.f.dead && !o.f.held && o.f.perch === o.on);
    const o = w.sit.find(o => o.sat > 0.34);
    if (o && w.on.length < room) stuck(w, o.f, o.u, 1); // it had only just sat down
    if (w.still < 2.2 || (w.come -= dt) > 0 || w.on.length + w.sit.length >= room) return;
    w.come = 1.1;
    let best = null,
      bd = U * 0.42;
    // wherever there is most room
    const taken = [...w.on, ...w.sit].map(o => o.u || 1),
      free = u => Math.min(1, ...taken.map(t => Math.abs(t - u))),
      u = [0, 0, 0, 0, 0].map(() => rnd(0.4, 0.9)).sort((a, b) => free(b) - free(a))[0],
      [x, y] = point(w, u);
    for (const f of V.flies) {
      if (!V.plain(f) || f.still || f.perch) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (!best) return;
    const spot = { x, y, size: 0, hop: 0 };
    best.perch = { q: spot, dx: 0, dy: 0, spot: true };
    best.wait = 0;
    w.sit.push({ f: best, u, spot, sat: 0, on: best.perch });
  }
  // It has gone home. With nothing on it there is nothing to slow it down.
  function back(w) {
    const q = V.hero;
    if (nobody() || !w.from) return;
    const m = V.mouthOf(q),
      d = Math.hypot(w.from[0] - m.x, w.from[1] - m.y) || 1,
      dx = (w.from[0] - m.x) / d,
      far = w.far === undefined ? w.len : w.far, // nobody has let go of it: a fly has pulled it in
      k = clamp(far / V.U / 0.4, 0, 1);
    if (!V.calm) q.lean = -dx * 0.2 * k;
    if (w.on.length) {
      if (!V.calm) q.sqv += 4;
      return;
    }
    if (far < V.U * 0.12) return;
    slap = { t: 0, side: dx > 0 ? -1 : 1, k };
    q.happy = q.busy = 0.3;
    q.blink = q.open = 1; // this instant, and not when it is ready
    q.sqv = V.calm ? 4 : 8 + 5 * k;
    const e = eyeOf(q, slap.side);
    V.smack(e.x, e.y, q.size * 0.15);
    A.sfx('thwap', { k });
  }
  const eyeOf = (q, side) => whereOn(q, 'eyes')[side < 0 ? 0 : 1];
  const OVER = 0.035,
    FLAT = 0.15,
    IN = 0.17; // over your face, a moment there, and then in
  function drawSlap(c) {
    if (!slap) return;
    const q = V.hero,
      e = eyeOf(q, slap.side),
      m = V.mouthOf(q),
      k = slap.t < OVER ? eOut(slap.t / OVER) : 1 - Math.pow(ramp(slap.t - FLAT, IN), 2),
      x = lerp(m.x, q.x + (e.x - q.x) * 1.1 - q.lean * (e.y - q.y), k),
      y = lerp(m.y, e.y - q.hop - q.size * 0.03, k);
    V.tonguePath(c, V.U * 0.0185, [[m.x, m.y], [m.x + slap.side * q.size * 0.05, lerp(m.y, y, 0.75), x, y]]);
  }
  // The end of it, flat against your finger, and what is left in between when you pull harder than it will go.
  function pad(c, w) {
    if (TE.paperPowers.held(c, w)) return;
    const U = V.U,
      s = V.hero.size;
    oval(c, w.m.x, w.m.y + s * 0.045, s * 0.085 * (w.fat || 1), s * 0.07); // where it is still a part of you
    c.fillStyle = '#ff6d8a';
    c.fill();
    if (w.home >= 0) return;
    const a = Math.atan2(w.y - w.cy, w.x - w.cx),
      gap = Math.hypot(w.fx - w.x, w.fy - w.y),
      z = U * 0.021;
    if (gap > U * 0.02) {
      const thin = clamp(1 - gap / (U * 0.42), 0.12, 1);
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,226,232,.85)';
      for (const s of [-1, 1]) {
        const nx = -Math.sin(a) * s * z,
          ny = Math.cos(a) * s * z;
        c.beginPath();
        c.moveTo(w.x + nx * 0.8, w.y + ny * 0.8);
        c.quadraticCurveTo((w.x + w.fx) / 2 + nx * 0.2, (w.y + w.fy) / 2 + ny * 0.2 + gap * 0.1, w.fx + nx * 0.16, w.fy + ny * 0.16);
        c.lineWidth = U * 0.0075 * thin * (s > 0 ? 1 : 0.6);
        c.stroke();
      }
    }
    c.save();
    c.translate(w.x, w.y);
    c.rotate(a);
    for (const [r, col] of [
      [0, '#a82a4c'],
      [U * 0.0045, '#ff6d8a']
    ]) {
      oval(c, 0, 0, z * 0.8 - r, z * 1.25 - r);
      c.fillStyle = col;
      c.fill();
    }
    oval(c, z * 0.05, -z * 0.45, z * 0.2, z * 0.34);
    c.fillStyle = 'rgba(255,230,235,.9)';
    c.fill();
    c.restore();
  }

  /* ---------- everybody else ---------- */
  const FALL = 3, // how fast they come down, in pond units
    THROW = 0.9, // faster than this and it is not putting down
    FAST = 2.6, // nobody goes faster than this, however cross you are
    MANY = 4; // this many out at once; the rest hop home
  // Where somebody is, once he has left your hand: q.away.kind. Others may have a q.away of their own, on their way here; that is not ours.
  const WET = { under: 1, up: 1, look: 1, swim: 1 },
    OURS = { air: 1, sit: 1, ice: 1, ...WET },
    ours = q => !!q.away && !!OURS[q.away.kind],
    DEEP = 1.3; // out of sight
  // How far somebody sinks, in shares of his size, so that there is only a forehead and two eyes. His mouth is under, which is why he has not
  // said much. And how far up the scruff of his neck is, and his middle, and how much further down than that his mouth.
  const sunkTo = q => whereOn(q, 'sunk', ONE),
    nape = q => -whereOn(q, 'nape', ONE).y,
    mid = q => -whereOn(q, 'mid', ONE).y,
    gape = q => {
      const { y, ry } = whereOn(q, 'lips', ONE);
      return y - ry + 0.03 + mid(q);
    };
  const AGAIN = ['again', 'higher', 'I meant that', 'warm, actually', 'I can swim, you know'],
    HIGH = ['there is a lot of up', 'I could see my pad from there', 'it is cold up there', 'again'],
    MINE = ['excuse me', 'that is my pad', 'was it comfortable'],
    STAY = { goliath: 'no', surinam: 'mind the children', spadefoot: 'five more months', purple: 'this is private' };
  let purse = 1; // seconds' worth of flies they may still bring back; it fills slowly
  const icy = () => TE.game.state.pond === 'frozen';
  const sizeAt = (q, v) => (q.size * (0.4 + 0.5 * v)) / (0.4 + 0.5 * q.v), // how big it would look from here
    depth = y => ((y / V.H - V.hz) / (1 - V.hz) - 0.05) / 0.9,
    out = () => V.toads.filter(q => ours(q) && q.away.kind !== 'sit'),
    pile = q => {
      const L = [q];
      for (let r = q; L.length < 9 && (r = V.toads.find(t => t.on === r));) L.push(r);
      return L;
    };
  const spin = (c, x, y, a) => {
    c.translate(x, y);
    c.rotate(a);
    c.translate(-x, -y);
  };
  // Drops, off somebody who has been in the water.
  function drip(x, y, n, k = 1) {
    const U = V.U;
    for (let i = 0; i < n && V.bits.length < 240; i++)
      V.bits.push({
        x,
        y,
        vx: rnd(-0.16, 0.16) * U * k,
        vy: -rnd(0, 0.24) * U * k,
        t: 0,
        life: rnd(0.3, 0.5),
        s: U * rnd(0.003, 0.005),
        col: pick(['#e8fbf2', '#bfe9dc']),
        spin: 0
      });
  }

  /* ---------- by the scruff ---------- */
  function carrying(dt) {
    const q = V.carry,
      u = q && q.up,
      U = V.U;
    if (!u) return;
    if (!u.held) {
      Object.assign(u, { held: true, t: 0, hang: 0, hangv: 0, was: 0, v: undefined });
      q.settle = null;
      q.gap = q.sway = q.stays = 0;
      q.wet = hand.base && hand.base.q === q && hand.base.wet ? 2 : 0;
      q.paint = (c, draw) => {
        c.save();
        spin(c, u.x, u.y - q.hop - u.size * nape(q), u.hang);
        draw();
        c.restore();
      };
    }
    u.t += dt;
    TE.game.state.quiet = 0;
    // somebody from the back row is not as small as he looked
    u.size += (Math.max(q.size, sizeAt(q, 0.55)) - u.size) * Math.min(1, dt * 9);
    const v = clamp(u.vx / U, -4, 4),
      a = clamp((v - u.was) / Math.max(dt, 0.008), -45, 45);
    u.was = v;
    spring(u, 'hang', 'hangv', clamp(v * 0.17, -0.45, 0.45), 90, V.calm ? 16 : 4.6, a * (V.calm ? 0.8 : 2.6), dt);
    u.hang = clamp(u.hang, -1, 1);
    if (q.wet > 0) {
      q.wet -= dt;
      if (Math.random() < dt * 11) drip(u.x + rnd(-0.2, 0.2) * u.size, u.y, 1, 0.3);
    }
    // back and forth, and back, and forth
    u.peak = Math.max(u.peak || 0, Math.abs(v));
    if (v * (u.way || 0) < 0 && u.peak > 0.7) (u.turns = u.turns || []).push(V.t);
    if (v * (u.way || 0) <= 0) {
      u.way = Math.sign(v);
      u.peak = 0;
    }
    if (u.turns && u.turns.length) {
      u.turns = u.turns.filter(t => V.t - t < 0.9);
      if (u.turns.length > 4) {
        u.turns.length = 0;
        const on = pile(q)[1];
        if (on) topple(on);
        else shakeOut(q, u);
      }
    }
    // the trick with the tablecloth
    const b = hand.base;
    if (b && b.q === q && b.firm && u.t < 0.2 && !u.tried) {
      const [x, y] = speed(hand.at.length ? hand.at[hand.at.length - 1][0] : 0);
      if (Math.hypot(x, y) > 1.5) {
        u.tried = true;
        whisk(q, b);
      }
    }
  }
  // Something he had been keeping for later.
  function shakeOut(q, u) {
    if ((u.out = (u.out || 0) + 1) > 3 || !LOOKS[q.id].mouth || V.noFlies) return;
    const m = V.mouthOf(q),
      f = V.newFly('fly', { x: m.x, y: m.y, grow: 0.5 });
    f.vy = -V.U * 0.5;
    f.vx = rnd(-0.3, 0.3) * V.U;
    V.flies.push(f);
    q.busy = 0.25;
    A.sfx('unstick', { pan: panOf(m.x) });
    if (u.out === 1) V.say(q, 'I was saving that', q.name, 1.5);
  }
  // Out goes the one at the bottom, and the others come down one place each.
  function whisk(q, b) {
    const L = pile(q).slice(1);
    if (!L.length) return;
    const r = L[0],
      p = V.place(r),
      h = Math.max(q.size * 0.3, b.y - p.y);
    r.on = null;
    r.sway = 0;
    r.away = { kind: 'sit', of: q, x: p.x, y: b.y - h, x0: p.x, x1: b.x, y0: b.y, v: b.v, size: p.size, t: 0, L, h, down: 0 };
    for (const o of L) o.settle = null;
  }
  function sitting(q, a, dt) {
    a.t += dt;
    // they think about it for a moment, and then each waits for the one below to have gone
    let was = 0;
    a.x = lerp(a.x0, a.x1, eOut(ramp(a.t, 0.14)));
    a.L.forEach((o, i) => {
      const t = Math.max(0, a.t - 0.13 - i * 0.07),
        h = Math.max(0, a.h - V.U * 3.4 * t * t);
      if (i) {
        o.gap = h - was;
        o.gapAt = V.t;
      } else a.y = a.y0 - h;
      was = h;
      if (h === 0 && a.down === i) {
        a.down++;
        o.sqv = 8;
        A.sfx('down', { i, pan: panOf(a.x) });
        if (i === a.L.length - 1 && first('whisk'))
          V.after(0.5, () => tell('You have taken out the one at the bottom. The others have agreed not to look down.'));
      }
    });
    const p = a.of,
      gone = !V.toads.includes(p) || p.on;
    if (a.down >= a.L.length && (a.t > 9 || a.off || (!gone && !p.up && !p.away && !p.home))) hopHome(q, 0.42);
  }
  // Back to its own pad, the short way.
  function hopHome(q, d) {
    const a = q.away || q.up || q;
    q.home = { x: a.x - q.x, y: a.y - q.y, t: 0, d, size: a.size };
    q.away = q.up = q.paint = null;
    q.gap = 0;
  }

  /* ---------- letting go ---------- */
  V.join('drop', (q, x, y, on) => {
    const u = q.up,
      [vx, vy] = speed(hand.up),
      fast = Math.hypot(vx, vy) > THROW;
    q.paint = null;
    if (nobody() || !u.held) return false;
    if (!fast && (on || Math.hypot(x - q.x, y - q.y) < q.size * 0.7)) {
      if (on) settle(q, u.size, u.hang);
      return false;
    }
    let room = MANY - out().length;
    if (room < 1) return false;
    const who = pile(q).map(r => (r === q ? null : V.place(r)));
    pile(q).forEach((r, i) => {
      const p = who[i] || u,
        s = p.size || r.size,
        a = i ? 0 : u.hang;
      if (room-- < 1) {
        r.on = null;
        r.away = { x: p.x, y: p.y, size: s };
        return hopHome(r, 0.4);
      }
      // from hanging by the neck to turning about the middle
      const cx = i ? p.x : u.x - Math.sin(a) * s * (nape(r) - mid(r)),
        cy = i ? p.y - s * mid(r) : u.y - s * nape(r) + Math.cos(a) * s * (nape(r) - mid(r));
      launch(r, cx, cy, vx * 0.92 + (i ? rnd(-0.2, 0.2) : 0), vy * 0.92 - i * 0.16, s, a, fast);
    });
    TE.game.state.quiet = 0;
    if (fast) A.sfx('fling', { id: q.id, k: clamp(Math.hypot(vx, vy) / FAST, 0, 1), pan: panOf(x) });
    return true;
  });
  function launch(q, cx, cy, vx, vy, size, turn, thrown) {
    const v = Math.hypot(vx, vy),
      k = v > FAST ? FAST / v : 1;
    q.up = q.on = q.home = q.settle = null;
    q.hop = q.hopv = q.sway = q.gap = 0;
    q.sq = -0.4;
    q.sqv = 0;
    V.says = V.says.filter(s => s.q !== q || s.t < 0.5);
    q.away = {
      kind: 'air',
      cx,
      cy,
      x: cx,
      y: cy + size * mid(q),
      vx: vx * k,
      vy: vy * k,
      turn,
      spin: V.calm ? 0 : clamp(vx * k * 5 + rnd(-1, 1), -9, 9),
      size,
      from: size,
      t: 0,
      v: 9,
      ate: 0,
      hit: [],
      thrown,
      seen: { wow: thrown }
    };
    q.paint = (c, draw) => {
      const a = q.away;
      c.save();
      if (a) spin(c, a.x, a.y - a.size * mid(q), a.turn);
      draw();
      c.restore();
    };
    for (const f of V.flies) if (f.perch && f.perch.q === q && f.perch.dy < -0.5) f.stay = 0; // not with me on it
    aim(q);
  }
  // Where it is going to come down: near where it was let go, and where you can see it.
  function aim(q) {
    const a = q.away,
      want = icy() ? 1 : clamp(depth(a.cy) + 0.25, 0.35, 0.92); // on the ice he needs room to slide
    let best = 1e9;
    for (let v = 0.35; v < 0.98; v += 0.1) {
      const y = V.waterY(v),
        [x0, t] = lands(a, y, whereOn(q, 'bulk') * 0.4),
        x = inSight(x0, v),
        high = a.vy < 0 ? (a.vy * a.vy * V.U) / FALL / 2 : 0,
        cost =
          Math.abs(v - want) +
          hidden(q, x, y, v, sizeAt(q, v)) +
          Math.abs(x - x0) / V.U +
          (V.W < 640 && v > 0.6 ? 0.5 : 0) + // on a phone the bottom of the pond is full of words and buttons
          (a.cy - high > y - a.size * 0.5 ? 9 : 0);
      if (cost < best) {
        best = cost;
        a.to = v;
        a.lx = x;
        a.T = a.t + t;
      }
    }
  }
  // There are reeds at the sides, and on a phone there are buttons in the corners. Nobody comes up behind those.
  function inSight(x, v) {
    const phone = V.W < 640 && v > 0.36;
    return clamp(x, V.U * (phone ? 0.28 : 0.21), V.W - V.U * (phone ? 0.34 : 0.21));
  }
  // Where he would come down at this height, how long that takes, and how much of it is left after he has hit the sides.
  function lands(a, y, r) {
    const U = V.U,
      g = FALL * U,
      vy = a.vy * U,
      T = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, y - a.cy)))) / g;
    let x = a.cx,
      vx = a.vx * U,
      t = T;
    for (let i = 0; i < 6 && Math.abs(vx) > 1; i++) {
      const wall = vx > 0 ? V.W - r : r,
        d = (wall - x) / vx;
      if (d >= t || d < 0) break;
      x = wall;
      vx *= -0.55;
      t -= d;
    }
    return [clamp(x + vx * t, r, V.W - r), T, t];
  }
  // How bad a place that is to come down: on somebody's lily pad, under their nose, or behind them.
  function hidden(q, x, y, v, s) {
    let n = 0;
    for (const o of [...V.toads, V.hero]) {
      if (o === q) continue;
      if (!o.on && !o.away && Math.abs(o.v - v) < 0.12 && Math.abs(x - o.x) < whereOn(o, 'bulk') * 0.5) n = Math.max(n, 0.75);
      const w = V.leafOf(o).rx;
      if (Math.hypot((x - o.x) / (w + s * 0.3), (y - o.y) / (w * 0.34 + s * 0.08)) < 1) n = Math.max(n, 0.65);
      if (o.on || o.away || o.v <= v || y <= whereOn(o, 'top').y || y - s * 0.5 >= o.y) continue;
      if (Math.abs(x - o.x) < whereOn(o, 'bulk') * 0.5 + s * 0.2) n = Math.max(n, 1.1);
    }
    return n;
  }
  const headOf = o => {
    const t = V.topOf(o);
    t.y -= (tall(o.hats) * o.size) / 100;
    return t;
  };

  /* ---------- in the air ---------- */
  function flying(q, a, dt) {
    const U = V.U,
      n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n,
      floor = V.waterY(a.to);
    if (a.web) return caught(q, a, dt);
    const heads = a.vy + FALL * dt > 0 ? V.seats(q).filter(o => !V.riders(o)) : [];
    for (let i = 0; i < n; i++) {
      const was = a.cy,
        r = whereOn(q, 'bulk', a) * 0.4;
      a.t += h;
      a.vy += FALL * h;
      a.cx += a.vx * U * h;
      a.cy += a.vy * U * h;
      a.turn += a.spin * h;
      a.size += (lerp(a.from, sizeAt(q, a.to), soft(ramp(a.t, a.T))) - a.size) * Math.min(1, h * 12);
      if (a.cy < -a.size) a.high = true;
      if ((a.vx < 0 || a.t < 0.05) && web(q, a)) return;
      if ((a.cx < r && a.vx < 0) || (a.cx > V.W - r && a.vx > 0)) {
        a.cx = clamp(a.cx, r, V.W - r);
        a.vx *= -0.55;
        a.spin *= -0.6;
        if (Math.abs(a.vx) > 0.12) A.sfx('bump', { pan: panOf(a.cx) });
        aim(q);
        const far = (a.lx - a.cx) / U / Math.max(0.2, a.T - a.t); // far enough back to be seen
        if (Math.abs(far) > Math.abs(a.vx)) a.vx = clamp(far, -1.2, 1.2);
      }
      if (a.vy > 0 && (onHead(q, a, was, heads) || (a.cy + a.size * 0.3 > floor && down(q, a, floor)))) return;
    }
    a.x = a.cx;
    a.y = a.cy + a.size * mid(q);
    // a little help with getting there, if he is not going to bounce, or would only bounce at the very end
    const [, t, left] = lands(a, floor, whereOn(q, 'bulk', a) * 0.4);
    if (t > 0.12 && (left === t || left < 0.45)) a.vx += clamp((a.lx - a.cx) / U / t - a.vx, -1, 1) * Math.min(1, dt * 5);
    // everybody watches him go over
    Object.assign(a.seen, { x: a.cx, y: a.cy, t: V.t + 0.25 });
    if (a.thrown)
      for (const o of [...V.toads, V.hero])
        if (o !== q && !(o.aimAt && o.aimAt.t > V.t && o.aimAt !== a.seen)) {
          o.aimAt = a.seen;
          o.thinkIn = Math.min(o.thinkIn || 0, 0.05);
        }
    if (a.t > 0.05) eating(q, a);
  }
  // His mouth is open. Things go into it.
  function eating(q, a) {
    if (a.ate > 4 || !LOOKS[q.id].mouth) return;
    const up = gape(q) * a.size,
      x = a.cx - Math.sin(a.turn) * up,
      y = a.cy + Math.cos(a.turn) * up;
    for (const f of V.flies) {
      if (!V.plain(f) || Math.hypot(f.x - x, f.y - y) > a.size * 0.5) continue;
      f.dead = true;
      a.ate++;
      snacks.push({ q, id: f.look || f.type, x: f.x, y: f.y, size: f.size * f.grow, t: 0, i: a.ate });
      A.sfx('bead', { i: a.ate + 2, pan: panOf(x) });
      if (a.ate > 4) return;
    }
  }
  let snacks = [];
  const mouthIn = q => {
    const a = q.away;
    if (!a || a.kind !== 'air' || !LOOKS[q.id].mouth) return null;
    const up = gape(q) * a.size;
    return [a.cx - Math.sin(a.turn) * up, a.cy + Math.cos(a.turn) * up];
  };
  // Coming down on somebody. In the middle of the head, he stays; on the side of it, he does not. Those who are nearer or
  // further away than where he is going are only in the way if it is a very good shot.
  function onHead(q, a, was, heads) {
    const feet = a.size * (mid(q) - 0.05);
    for (const o of heads) {
      const t = headOf(o);
      if (was + feet > t.y || a.cy + feet < t.y) continue;
      const d = a.cx - t.x,
        here = o.cow || o.hero || o.on || Math.abs(o.v - a.to) < 0.12;
      if (Math.abs(d) < Math.min(o.size, a.size) * (here ? 0.28 : 0.05)) {
        q.away = null;
        settle(q, a.size, a.turn);
        V.sit(q, o);
        q.stays = o.cow || o.hero || o.on ? 0 : V.t + rnd(18, 30); // he did not choose this, and gets down again after a while
        q.sway = clamp(d, -o.size * 0.3, o.size * 0.3);
        q.swayv = a.vx * V.U * 0.12;
        o.sqv = 11;
        V.smack(t.x, t.y, o.size * 0.16);
        A.sfx('plop', { size: LOOKS[q.id].scale, pan: panOf(t.x) });
        if (a.ate) pay(q, a, t.x, t.y - q.size - V.U * 0.1);
        return true;
      }
      if (here && Math.abs(d) < o.size * 0.5 && !a.hit.includes(o)) {
        a.hit.push(o);
        a.vx += (d < 0 ? -1 : 1) * 0.34;
        a.vy = -clamp(a.vy * 0.45, 0.35, 0.9);
        a.spin = V.calm ? 0 : clamp(a.spin + (d < 0 ? -4 : 4), -9, 9);
        o.sqv = 8;
        o.happy = 0.35;
        A.sfx('bump', { pan: panOf(t.x) });
        aim(q);
      }
    }
    return false;
  }
  // They stand on each other the right way up.
  function settle(q, size, turn) {
    q.settle = { t: 0, z: size, turn: round(turn) };
  }

  /* ---------- in the web ---------- */
  function web(q, a) {
    if (!V.susanAt || !TE.game.state.flags.susan || (a.freed && a.t - a.freed < 0.5)) return false;
    const x = a.cx - a.size * 0.25,
      y = a.cy - V.hz * V.H * 0.7;
    if (Math.hypot(x, y) > V.U * 0.15) return false;
    a.web = { t: 0, x: a.cx, y: a.cy, v: Math.max(0.7, Math.hypot(a.vx, a.vy)) };
    A.sfx('sproing', { pan: -0.7 });
    TE.game.emit('inWeb', q);
    return true;
  }
  let shiver = null;
  function caught(q, a, dt) {
    const w = a.web,
      U = V.U,
      give = V.calm ? 0.02 : 0.055;
    w.t += dt;
    const k = Math.sin(ramp(w.t, 0.24) * Math.PI);
    a.cx = w.x - k * give * U;
    a.x = a.cx;
    V.webGive = [k * give * 5, k * give * 1.2];
    a.turn += (0 - a.turn) * Math.min(1, dt * 8);
    if (w.t < 0.24) return;
    a.vx = w.v * 0.85;
    a.vy = -0.4 - w.v * 0.3;
    a.spin = V.calm ? 0 : 6;
    a.web = null;
    a.freed = a.t;
    a.hit.length = 0;
    shiver = V.calm ? null : { t: 0 };
    V.webGive = null;
    aim(q);
  }

  /* ---------- in the water ---------- */
  function down(q, a, y) {
    const hard = clamp(Math.hypot(a.vx * 0.5, a.vy) / 2.2, 0.35, 1),
      U = V.U;
    Object.assign(a, { t: 0, x: a.cx, y, v: a.to, size: sizeAt(q, a.to), hard });
    if (icy()) return slides(q, a);
    a.kind = 'under';
    a.sunk = DEEP;
    a.tall = 0.52;
    q.paint = swimmer(q);
    V.splash(a.x, y, a.size * (0.9 + hard * (0.9 + a.ate * 0.08)));
    drip(a.x, y, Math.round(3 + hard * 5), 1.3 + hard);
    A.sfx('plop', { size: LOOKS[q.id].scale * (1 + hard * 0.5), pan: panOf(a.x) });
    A.sfx('sploosh', { k: hard * clamp(0.6 + LOOKS[q.id].scale * 0.4, 0.7, 1.2), pan: panOf(a.x) });
    // whoever is sitting next to it gets some
    for (const o of [...V.toads, V.hero]) {
      const d = Math.hypot(o.x - a.x, (o.y - y) * 1.7) / U;
      if (o === q || o.away || d > 0.24) continue;
      o.happy = Math.max(o.happy || 0, 0.32);
      if (!V.calm) o.sqv += 6 * (1 - d / 0.24) * hard;
    }
    return true;
  }
  // On the frozen lake there is nothing to go under. He finds out how far it is.
  function slides(q, a) {
    a.kind = 'ice';
    a.turn = 0;
    a.trail = [];
    q.sqv = 14;
    q.paint = null;
    A.sfx('bump', { pan: panOf(a.x), low: 1 });
    V.burst(a.x, a.y, 5, ['#eafaff', '#ffffff'], 0.7);
    return true;
  }
  const covered = (q, x, y) =>
    [...V.toads, V.hero].find(o => {
      if (o === q) return false;
      const w = !o.hero && V.GRIP[o.id] ? whereOn(o, 'bulk') * 0.7 : V.leafOf(o).rx;
      return Math.hypot((x - o.x) / (w * 1.02), (y - o.y) / (w * 0.36)) < 1;
    });
  function pay(q, a, x, y) {
    const s = Math.min(purse, a.ate * 0.12);
    a.ate = 0;
    if (s < 0.05) return;
    purse -= s;
    const n = Math.max(1, Math.floor(TE.game.seconds(s))); // that is their own work, and not a gift
    TE.game.gain(n);
    V.pop(x, y, '+' + TE.fmt(n), { size: V.U * 0.042, col: '#fff6d6', life: 1, need: false });
  }
  // Poke him and he goes under, and comes up again when he thinks you have gone.
  const ducking = (q, a) => lerp(sunkTo(q), DEEP, a.duck > 0 ? Math.sin(ramp(a.duck, 0.5) * Math.PI) : 0);
  function wet(q, a, dt) {
    const U = V.U;
    a.t += dt;
    if (a.duck > 0) a.duck -= dt;
    if (a.kind === 'under') {
      if (a.t < 0.26) return;
      if (a.t < 1.3 && covered(q, a.x, a.y)) {
        // there is somebody's lily pad on top of him, so he comes up somewhere else
        a.y = Math.min(a.y + U * 0.3 * dt, V.waterY(0.97));
        a.v = depth(a.y);
        a.size = sizeAt(q, a.v);
        return;
      }
      a.kind = 'up';
      a.t = 0;
      V.ripple(a.x, a.y, a.size * 0.4);
    } else if (a.kind === 'up') {
      const k = ramp(a.t, 0.3);
      a.sunk = lerp(DEEP, sunkTo(q), V.calm ? soft(k) : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2));
      if (k < 1) return;
      a.kind = 'look';
      a.t = 0;
      a.wait = 0.9;
      if (a.ate) pay(q, a, a.x, a.y - a.size * 0.6);
      if (a.thrown && first('thrown')) tell(`You have thrown a toad. It is ${icy() ? 'coming' : 'swimming'} back, to ask why.`);
      else if (a.thrown && Math.random() < 0.34) {
        const t = pick(a.high ? HIGH : AGAIN);
        V.say(q, q.id === 'peeper' ? t.toUpperCase() : t, q.name, 1.5);
        a.wait = 1.5;
      }
    } else if (a.kind === 'look') {
      a.blink = Math.max(Math.sin(ramp(a.t - 0.42, 0.18) * Math.PI), 0);
      a.sunk = ducking(q, a);
      if (a.t > a.wait) {
        a.kind = 'swim';
        a.t = 0;
        a.blink = 0;
        a.trail = [];
        a.pace = Math.max(0.17, Math.hypot(q.x - a.x, q.y - a.y) / U / 3.6);
      }
    } else {
      const dx = q.x - a.x,
        dy = q.y - a.y,
        d = Math.hypot(dx, dy) || 1,
        v = U * a.pace * (0.78 + 0.38 * Math.sin(a.t * 9)) * ramp(a.t + 0.05, 0.3);
      a.dx = dx / d;
      a.dy = dy / d;
      if (d < V.leafOf(q).rx - q.size * 0.26) return ashore(q, a, dt);
      a.x += a.dx * v * dt;
      a.y += a.dy * v * dt;
      a.v = depth(a.y);
      a.size = sizeAt(q, clamp(a.v, -0.05, 1));
      // he goes under other people's lily pads, and they notice
      const o = covered(q, a.x, a.y);
      if (o && o !== a.over && !V.calm && !o.away && !o.up) o.sqv += 5;
      a.over = o;
      a.sunk += ((o ? DEEP : sunkTo(q)) - a.sunk) * (1 - Math.exp(-dt * 13));
      a.sunk = Math.max(a.sunk, ducking(q, a));
      a.tick = (a.tick || 0) - dt;
      if (a.tick < 0) {
        a.tick = 0.055;
        a.trail.push({ x: a.x, y: a.y, t: 0, dx: a.dx, dy: a.dy });
        if (a.trail.length > 16) a.trail.shift();
      }
    }
    if (a.trail) for (const p of a.trail) p.t += dt;
  }
  // Somebody may be sitting there. It is his pad.
  function ashore(q, a, dt) {
    const r = V.toads.find(o => o.away && o.away.kind === 'sit' && Math.hypot(o.away.x - q.x, o.away.y - q.y) < q.size * 0.6);
    if (r) {
      if (!a.asked) {
        a.asked = V.t;
        V.say(q, pick(MINE), q.name, 1.3);
      }
      if (V.t - a.asked > 0.9) r.away.off = true;
      a.sunk += (sunkTo(q) - a.sunk) * (1 - Math.exp(-dt * 13));
      return;
    }
    const { x, y, size, sunk } = a;
    drip(x, y, 4, 0.9);
    V.ripple(x, y, size * 0.4);
    hopHome(q, 0.34);
    // out of the water a bit at a time
    q.paint = (c, draw) => {
      if (TE.paperPowers.out(c, draw, q, y, size, sunk)) return;
      const k = q.home ? ramp(q.home.t, 0.13) : 1;
      if (k >= 1) return draw();
      c.save();
      c.beginPath();
      c.rect(x - size * 2, y - size * 4, size * 4, size * 4);
      c.clip();
      c.translate(0, size * sunk * (1 - k));
      draw();
      c.restore();
    };
    q.damp = true;
  }
  function swimmer(q) {
    return (c, draw) => {
      const a = q.away;
      if (!a) return draw();
      const s = whereOn(q, 'bulk', a),
        x = a.x,
        y = a.y + Math.sin(V.t * 4 + q.seed) * s * 0.012;
      if (a.sunk > 1.1) return;
      const wide = s * 0.5 * clamp((1.1 - a.sunk) * 2.4, 0.3, 1);
      if (TE.paperCourt.swimmer(c, q, x, y, s, wide, a.sunk * a.size + y - a.y, draw)) return;
      if (!TE.paperPowers.sunk(c, x, y, wide, true)) {
        oval(c, x, y + s * 0.05, wide * 1.12, wide * 0.3);
        c.fillStyle = 'rgba(3,40,42,.3)';
        c.fill();
      }
      c.save();
      c.beginPath();
      c.moveTo(x - s * 1.2, y - s * 2);
      c.lineTo(x + s * 1.2, y - s * 2);
      c.lineTo(x + s * 1.2, y);
      c.lineTo(x + wide, y);
      c.quadraticCurveTo(x, y + s * 0.13, x - wide, y);
      c.lineTo(x - s * 1.2, y);
      c.closePath();
      c.clip();
      c.translate(0, a.sunk * a.size + y - a.y);
      draw();
      c.restore();
      if (TE.paperPowers.sunk(c, x, y, wide)) return;
      c.beginPath();
      c.ellipse(x, y, wide, wide * 0.2, 0, -0.25, Math.PI + 0.25);
      c.lineWidth = Math.max(1.3, s * 0.03);
      c.strokeStyle = 'rgba(236,255,240,.75)';
      c.stroke();
    };
  }
  function sliding(q, a, dt) {
    const U = V.U;
    a.t += dt;
    a.vx *= Math.exp(-dt * 1.5);
    a.x += a.vx * U * dt;
    const wide = whereOn(q, 'bulk', a) * 0.4;
    if ((a.x < wide && a.vx < 0) || (a.x > V.W - wide && a.vx > 0)) a.vx *= -0.5;
    if (Math.random() < 0.6 && a.trail.length < 30) a.trail.push({ x: a.x, y: a.y, t: 0, dx: Math.sign(a.vx), dy: 0 });
    for (const p of a.trail) p.t += dt * 0.5;
    if (Math.abs(a.vx) > 0.07 && a.t < 1.8) return;
    if (!a.stop) {
      a.stop = a.t;
      if (a.ate) pay(q, a, a.x, a.y - a.size);
      if (a.thrown && first('thrown')) tell('You have thrown a toad. It is coming back, to ask why.');
      else if (a.thrown && Math.random() < 0.34) V.say(q, pick(a.high ? HIGH : AGAIN.slice(0, 3)), q.name, 1.5);
    }
    a.blink = Math.max(Math.sin(ramp(a.t - a.stop - 0.42, 0.18) * Math.PI), 0);
    if (a.t - a.stop > 1.1) hopHome(q, 0.5);
  }

  /* ---------- the ones who are too heavy ---------- */
  // They come up a little, out of politeness, and go back.
  // Back he goes.
  function rest(q, h) {
    hand.tug = null;
    q.paint = null;
    if (h.e < 0.05) return;
    q.sqv = 11;
    V.splash(q.x, q.y, q.size * 0.8);
    A.sfx('plop', { size: LOOKS[q.id].scale * 1.3, pan: panOf(q.x) });
  }
  function tugging(dt) {
    const h = hand.tug;
    if (!h) return;
    const q = h.q,
      U = V.U,
      p = V.ptr,
      on = p.down && !nobody() && V.toads.includes(q);
    h.t += dt;
    TE.game.state.quiet = 0;
    if (!on) return rest(q, h);
    const dx = (p.x - h.x) / U,
      dy = (h.y - p.y) / U,
      d = Math.hypot(dx, dy);
    if (d > 0.22 || (d > 0.05 && V.near(p.x, p.y, V.reach()).length)) {
      // That was a no. The finger goes on without him, and your tongue goes with it.
      V.grab = null;
      return rest(q, h);
    }
    h.e += ((1 - Math.exp(-d / 0.12)) * clamp(0.35 + (dy / (d || 1)) * 0.75, 0, 1) - h.e) * Math.min(1, dt * 14);
    h.lean += (clamp(dx / 0.3, -1, 1) * 0.16 - h.lean) * Math.min(1, dt * 12);
    q.aimAt = { x: p.x, y: p.y, t: V.t + 0.2 };
    if (d > (h.far || 0) + 0.06) {
      h.far = d;
      A.sfx('creak', { k: 0.1 + h.e * 0.3, pan: panOf(q.x) });
    }
    if (h.t > 0.9 && !h.said) {
      h.said = true;
      V.say(q, STAY[q.id], q.name, 1.4);
    }
  }
  const tugged = h => (c, draw) => {
    const q = h.q,
      s = 1 + (h.e * V.U * 0.06) / (q.size * 0.8);
    c.save();
    c.translate(q.x, q.y);
    c.transform(1, 0, -h.lean, 1, 0, 0);
    c.scale(1 / Math.sqrt(s), s + (V.calm ? 0 : Math.sin(V.t * 40) * 0.006 * h.e));
    c.translate(-q.x, -q.y);
    draw();
    c.restore();
  };

  /* ---------- towers ---------- */
  // Each leans a little on the one below, and is a little late when that one moves.
  function towers(dt) {
    const up = V.toads.filter(q => q.on);
    if (!up.length) return;
    const high = q => {
      let n = 0;
      for (let r = q; r.on && n < 9; r = r.on) n++;
      return n;
    };
    for (const [n, q] of up.map(q => [high(q), q]).sort((a, b) => a[0] - b[0])) {
      const top = V.place(q); // which finds out whether there is still somebody underneath
      if (!q.on) continue;
      const x = V.place(q.on).x,
        U = V.U;
      let a = 0;
      if (q.stood === q.on && dt > 0) {
        const v = clamp((x - q.sx) / dt / U, -4, 4);
        a = clamp((v - q.svx) / dt, -40, 40);
        q.svx = v;
      } else {
        q.stood = q.on;
        q.svx = 0;
        q.swayv = q.swayv || 0;
        q.sway = q.sway || 0;
      }
      q.sx = x;
      if (q.gap && q.gapAt !== V.t) q.gap = Math.max(0, q.gap - U * 1.5 * dt);
      const idle = V.calm ? 0 : U * 0.0045 * n * Math.sin(V.t * 1.7 - n * 0.6 + q.on.v * 9),
        most = Math.min(top.size, V.place(q.on).size || q.on.size) * 0.34;
      spring(q, 'sway', 'swayv', idle, 120, V.calm ? 18 : 5.5, -a * U * 0.2, dt);
      if (Math.abs(q.sway) > most) {
        q.sway = clamp(q.sway, -most, most);
        q.swayv *= 0.5;
      }
      if (!q.paint) q.paint = stood(q);
      if (q.stays && V.t > q.stays && !V.riders(q) && !V.carry) {
        const { x, y, size } = V.place(q);
        q.on.sqv -= 4;
        q.on = null;
        q.stays = q.sway = 0;
        q.away = { x, y, size };
        hopHome(q, 0.45);
      }
    }
  }
  // You can carry a tower anywhere, but it does not like being shaken.
  function topple(q) {
    const all = pile(q),
      at = all.map(r => V.place(r)),
      v = (V.carry.up.vx || 0) / V.U;
    let room = MANY - out().length;
    all.forEach((r, i) => {
      const p = at[i];
      if (room-- > 0) return launch(r, p.x, p.y - p.size * mid(r), clamp(v, -1.4, 1.4) * 0.6 + rnd(-0.35, 0.35), -0.3 - i * 0.16, p.size, 0, false);
      r.on = null;
      r.away = { x: p.x, y: p.y, size: p.size };
      hopHome(r, 0.4);
    });
    A.sfx('voice', { id: q.id, i: 4, up: 1, pan: panOf(at[0].x) });
  }
  const stood = q => (c, draw) => {
    const s = q.settle,
      p = V.place(q);
    if (!q.on && !s) return draw();
    const k = s ? eOut(ramp(s.t, 0.2)) : 1,
      z = s ? lerp(s.z / (p.size || q.size), 1, k) : 1,
      a = (s ? s.turn * (1 - k) : 0) + (q.on ? clamp((q.sway || 0) / (p.size || q.size), -0.4, 0.4) * 0.7 : 0);
    c.save();
    spin(c, p.x, p.y - (p.size || q.size) * mid(q) * (1 - k), a);
    c.translate(p.x, p.y);
    c.scale(z, z);
    c.translate(-p.x, -p.y);
    draw();
    c.restore();
  };

  /* ---------- every frame ---------- */
  // Everybody back where they live. Nobody is asked to swim while there is a visitor.
  function allHome(slowly) {
    for (const q of V.toads) {
      if (ours(q)) {
        if (slowly) hopHome(q, 0.25);
        else q.away = q.home = null;
      }
      if (!q.up) q.paint = null;
      q.settle = q.shake = null;
      q.sway = q.swayv = q.gap = q.wet = 0;
      q.damp = false;
    }
    snacks = [];
    shiver = slap = null;
    V.webGive = null;
  }
  let W = 0,
    HH = 0,
    away = false,
    game = null;
  V.join('step', dt => {
    if (game !== TE.game) {
      game = TE.game;
      game.on('pet', q => {
        if (q.away && WET[q.away.kind] && q.away.kind !== 'under' && !(q.away.duck > 0)) q.away.duck = 0.5;
      });
    }
    if (V.W !== W || V.H !== HH) {
      if (W) allHome();
      W = V.W;
      HH = V.H;
    }
    const guest = TE.guests && TE.guests.now;
    if (away && (guest || nobody())) allHome(guest && !nobody());
    if (V.carry && nobody()) V.letGo();
    purse = Math.min(1, purse + dt * 0.07);
    if (T) {
      TE.game.state.quiet = 0;
      if (V.whip !== T) {
        const w = T;
        T = null;
        back(w);
      }
    }
    if (slap && (slap.t += dt) > FLAT + IN) {
      slap = null;
      V.hero.busy = 0;
      A.sfx('glp');
    }
    if (slap) V.hero.busy = 0.1;
    carrying(dt);
    tugging(dt);
    if (shiver) {
      shiver.t += dt;
      const k = 0.2 * Math.exp(-6 * shiver.t) * Math.cos(34 * shiver.t);
      V.webGive = [-k, k * 0.3];
      if (shiver.t > 0.8) V.webGive = shiver = null;
    }
    away = false;
    for (const q of [...V.toads]) {
      const a = ours(q) && q.away;
      if (a) {
        away = true;
        if (a.kind !== 'sit' || a.down < a.L.length) q.busy = Math.max(q.busy, 0.12); // whatever it catches in the meantime can wait
        if (a.kind === 'air') flying(q, a, dt);
        else if (a.kind === 'sit') sitting(q, a, dt);
        else if (a.kind === 'ice') sliding(q, a, dt);
        else if (WET[a.kind]) wet(q, a, dt);
      }
      if (q.settle && (q.settle.t += dt) > 0.2) q.settle = null;
      if (q.damp && !q.home && !q.away && !q.up) {
        q.damp = false;
        shake(q);
      }
      if (q.shake && (q.shake.t += dt) > 0.4) q.shake = q.paint = null;
      if (!q.on && !q.away && !q.up && !q.home && !q.shake && !q.settle && q.paint && !(hand.tug && hand.tug.q === q)) q.paint = null;
    }
    towers(dt);
    for (const s of snacks) s.t += dt;
    snacks = snacks.filter(s => s.t < 0.09);
  });
  // Home, and rid of the water.
  function shake(q) {
    if (V.calm) return;
    const s = (q.shake = { t: 0 });
    q.happy = Math.max(q.happy || 0, 0.3);
    q.paint = (c, draw) => {
      c.save();
      spin(c, q.x, q.y, 0.12 * Math.sin(s.t * 88) * (1 - s.t / 0.42));
      draw();
      c.restore();
    };
    drip(q.x, q.y - q.size * 0.5, 7, 1.5);
    A.sfx('shudder', { pan: panOf(q.x) });
  }
  V.join('pose', (q, pose) => {
    // Lids up. It is not every day.
    if (q.aimAt && q.aimAt.wow && q.aimAt.t > V.t) pose.awake = true;
    if (q.hero) {
      if (!T) return;
      pose.wide = true;
      pose.blink = 0;
      if (T.out > 3.4 && T.out % 3.1 < 0.8 && T.home < 0) {
        pose.look = { x: 0, y: 0.05 }; // and now and then at you
        return;
      }
      // each eye looks at it for itself, so close to it they do not agree
      pose.looks = whereOn(q, 'eyes', q, 0, q.lean || 0).map(e => {
        const x = T.x - e.x,
          y = T.y - (e.y - q.hop),
          r = Math.hypot(x, y) || 1,
          far = 1.28 * Math.min(1, r / (q.size * 0.16));
        return { x: (x / r) * far, y: (y / r) * far };
      });
      return;
    }
    const a = q.away;
    if (q.up) {
      pose.wide = Math.abs(q.up.hangv || 0) > 3;
      return;
    }
    if (!ours(q) || a.kind === 'sit') return;
    if (a.kind === 'air' || a.kind === 'ice') {
      const v = Math.hypot(a.vx, a.vy) || 1;
      pose.dangle = a.kind === 'air' ? 1 : 0;
      pose.wide = !a.stop;
      pose.blink = a.blink || 0;
      pose.open = a.stop ? 0 : a.ate > 2 && a.vy > 0 ? 0 : 0.95;
      pose.look = a.stop ? { x: 0, y: 0.05 } : { x: (a.vx / v) * 0.8, y: (a.vy / v) * 0.8 };
      pose.full = Math.min(5, a.ate);
      if (a.kind === 'ice') pose.squash = a.stop ? pose.squash : 0.6;
      return;
    }
    pose.open = pose.puff = 0;
    pose.blink = Math.max(a.blink || 0, a.duck > 0 ? 1 : 0);
    pose.look = a.kind === 'swim' && a.dx !== undefined ? { x: a.dx * 0.8, y: a.dy * 0.6 } : { x: 0, y: 0.05 };
  });
  // A soft shadow where he will come down, which is all there is to see of him while he is over the top.
  V.join('water', c => {
    const U = V.U;
    for (const q of V.toads) {
      const a = q.away;
      if (!a) continue;
      if (a.kind === 'air' && !a.web) {
        const y = V.waterY(a.to),
          h = clamp((y - a.cy) / U / 0.9, 0, 1),
          r = sizeAt(q, a.to) * (0.44 + 0.3 * h);
        if (TE.paperPowers.below(c, a.lx, y, r, h)) continue;
        oval(c, a.lx, y, r, r * 0.27);
        c.fillStyle = `rgba(3,34,38,${0.34 - 0.2 * h})`;
        c.fill();
      }
      if (a.trail && a.trail.length > 1) wake(c, a, U);
    }
  });
  // Two smooth lines that open behind him, in three strokes each, by age.
  function wake(c, a, U) {
    if (TE.paperCourt.wake(c, a, U)) return;
    const ice = a.kind === 'ice',
      life = ice ? 1.6 : 0.95;
    if (TE.paperPowers.wake(c, a.trail, a.size, U, ice)) return;
    c.lineCap = c.lineJoin = 'round';
    for (const d of [-1, 1])
      for (let g = 0; g < 3; g++) {
        const from = (life * g) / 3,
          to = (life * (g + 1)) / 3 + 0.07,
          L = a.trail.filter(p => p.t >= from && p.t <= to);
        if (L.length < 2) continue;
        c.beginPath();
        L.forEach((p, i) => {
          const o = a.size * 0.24 + (ice ? 0 : p.t * U * 0.055),
            x = p.x - p.dy * d * o - p.dx * a.size * 0.1,
            y = p.y + p.dx * d * o * (ice ? 0.3 : 0.45);
          c[i ? 'lineTo' : 'moveTo'](x, y);
        });
        c.lineWidth = Math.max(0.8, a.size * 0.035 * (1 - g * 0.27));
        c.strokeStyle = ice ? `rgba(255,255,255,${0.75 - g * 0.25})` : `rgba(236,255,240,${0.62 - g * 0.21})`;
        c.stroke();
      }
  }
  V.join('middle', drawSlap);
  V.join('flies', c => {
    for (const s of snacks) {
      const m = mouthIn(s.q);
      if (!m) continue;
      const k = ramp(s.t, 0.08);
      TE.flies.drawFly(c, s.id, lerp(s.x, m[0], k), lerp(s.y, m[1], k), s.size * (1 - 0.6 * k), V.t, s.i, undefined, '', s);
    }
  });

  /* ---------- what it sounds like ---------- */
  const { tone, hiss, rattle, hz, degree } = A.kit;
  Object.assign(A.SFX, {
    // out it comes
    schlup(d, t) {
      hiss(d, t, 0.09, 0.2, 500, 1700, 2.2);
      tone(
        d,
        t,
        'sine',
        [
          [0, 170],
          [0.08, 420]
        ],
        [
          [0.02, 0.2],
          [0.09, 0]
        ]
      );
    },
    // a bit more of it
    creak(d, t, o) {
      const f = 105 + 150 * (o.k || 0) + Math.random() * 14;
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, f],
          [0.05, f * 1.22],
          [0.07, f * 1.12]
        ],
        [
          [0.012, 0.3],
          [0.045, 0.2],
          [0.075, 0]
        ],
        { type: 'bandpass', q: 4, f: f * 5 }
      );
    },
    // and home again
    twang(d, t, o) {
      const f = 200 + 380 * (o.k || 0),
        path = [[0, f * 1.35]];
      for (let i = 1; i < 9; i++) path.push([i * 0.032, f * (1.12 - i * 0.055) * (i % 2 ? 0.86 : 1.16)]);
      hiss(d, t, 0.05, 0.16, 900, 3400, 1.3);
      tone(d, t, 'triangle', path, [
        [0.003, 0.3],
        [0.08, 0.2],
        [0.28, 0]
      ]);
    },
    // and in the face
    thwap(d, t, o) {
      const k = 0.55 + 0.45 * (o.k || 0);
      hiss(d, t, 0.035, 0.6 * k, 3400, 1300, 0.7);
      hiss(d, t + 0.01, 0.13, 0.42 * k, 1200, 380, 1.1);
      tone(
        d,
        t,
        'sine',
        [
          [0, 230],
          [0.07, 84]
        ],
        [
          [0.003, 0.6 * k],
          [0.05, 0.34 * k],
          [0.13, 0]
        ]
      );
    },
    // somebody leaves your hand, and has something to say about it
    fling(d, t, o) {
      const night = A.state.night > 0.5,
        voice = A.VOICES[o.id] || A.VOICES.you;
      hiss(d, t, 0.26, 0.7 * (0.4 + 0.6 * (o.k || 0.5)), 420, 1900, 1.1);
      voice(d, t, degree(5, night), 0.7);
      voice(d, t + 0.09, degree(8, night), 0.9);
    },
    // the side of the pond, or of somebody's head
    bump(d, t, o) {
      const f = o.low ? 150 : 300;
      tone(
        d,
        t,
        'triangle',
        [
          [0, f],
          [0.07, f * 0.6]
        ],
        [
          [0.002, 0.36],
          [0.1, 0]
        ]
      );
    },
    // one place down
    down(d, t, o) {
      const f = hz(degree(5 + (o.i || 0), A.state.night > 0.5) + 24);
      tone(
        d,
        t,
        'triangle',
        [
          [0, f * 1.2],
          [0.03, f]
        ],
        [
          [0.002, 0.32],
          [0.12, 0]
        ]
      );
    },
    sproing(d, t) {
      const path = [[0, 190]];
      for (let i = 1; i < 10; i++) path.push([i * 0.045, (320 - i * 12) * (i % 2 ? 1.5 - i * 0.05 : 0.8 + i * 0.02)]);
      tone(d, t, 'triangle', path, [
        [0.01, 0.22],
        [0.2, 0.14],
        [0.45, 0]
      ]);
    },
    // all of him, into the water
    sploosh(d, t, o) {
      const k = o.k || 0.6;
      hiss(d, t, 0.16 + 0.2 * k, 0.5 * k, 1500, 320, 0.6);
      hiss(d, t + 0.05, 0.3 + 0.3 * k, 0.12 * k, 3200, 900, 0.8);
      tone(
        d,
        t,
        'sine',
        [
          [0, 150],
          [0.12, 58]
        ],
        [
          [0.004, 0.42 * k],
          [0.16, 0]
        ]
      );
    },
    shudder(d, t) {
      for (let i = 0; i < 5; i++) hiss(d, t + i * 0.07, 0.05, 0.42 * (1 - i * 0.15), 1500, 2800, 1.2);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) allHome();
  });
  TE.hands = {
    allHome,
    launch,
    swimmer, // how somebody looks who is swimming, the two lines they leave behind them, and how far down they are in the water
    wake,
    sunkTo,
    get tongue() {
      return T;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
