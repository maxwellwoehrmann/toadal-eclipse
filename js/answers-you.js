/* Toadal Eclipse: you, being touched.
   You have a face, and it knows where it was touched: eyes, nose, mouth, belly, feet. You can be tickled and you can be stroked.
   Then there are the hats. There are seventeen, and each of them answers in its own way, except for one.
   Everybody else, and everything else, is in answers.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    M = TE.answers,
    { LOOKS, HATS, HAT_TALL, drawToad } = TE.toads,
    { oval, TAU } = TE.draw,
    { tone, hiss, rattle, hz, degree, VOICES } = A.kit,
    { INK, lv } = M;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    soft = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
    ramp = (t, a, b) => soft((t - a) / (b - a)),
    ringing = (t, fast, fade) => (t < 0 ? 0 : Math.exp(-fade * t) * Math.sin(fast * t)); // a knock, dying away
  const night = () => A.state.night > 0.5;

  /* ---------- where things are ---------- */
  // In a toad's own units, from between its feet: see art.js. Worked out from its looks, except for the ones with odd faces.
  const ODD = {
      surinam: { nose: [0, -50, 9], belly: [0, 0, 38, 26], floor: 16, flat: true }, // seen from above, so it is her back
      purple: { nose: [0, -60, 11], belly: [0, -26, 46, 26] },
      clawed: { glass: [0, -60, 44, 40], belly: [0, -13, 30, 18] }
    },
    wide = L => Math.max(...(L.torso || [[50, 0]]).map(p => p[0]));
  // What is at that point: { part, side (0 left, 1 right) }. big: a finger is not a pointer.
  function partAt(id, dx, dy, big = 1) {
    const L = LOOKS[id],
      O = ODD[id] || {},
      e = L.eye,
      m = L.mouth,
      side = dx < 0 ? 0 : 1,
      inside = q => Math.pow((dx - q[0]) / q[2], 2) + Math.pow((dy - q[1]) / q[3], 2) < 1;
    if (O.glass && inside(O.glass)) return { part: 'glass', side };
    if (Math.hypot(Math.abs(dx) - e.x, dy - e.y) < Math.max(e.r + 3.5, 8) * big) return { part: 'eye', side };
    if (O.nose ? Math.hypot(dx - O.nose[0], dy - O.nose[1]) < O.nose[2] * big : m && Math.abs(dx) < 13 * big && dy > e.y - 3 && dy < m.y - 3) return { part: 'nose', side };
    if (m && Math.abs(dx) < m.x * 0.8 && dy >= m.y - 3 && dy < m.y + m.dip + 7) return { part: 'mouth', side };
    if (dy > (O.floor || -10) && Math.abs(dx) > 14) return { part: 'foot', side };
    const w = wide(L);
    if (inside(O.belly || [0, -24, w * 0.7, 23])) return { part: 'belly', side };
    return { part: 'head', side };
  }

  /* ---------- a face ---------- */
  // One thing at a time. A new one takes over from the old one at once, and nothing queues. There are two of these: you, and your
  // portrait on the other page.
  function newFace(sound = (...a) => A.sfx(...a)) {
    const F = {
      act: '',
      t: 0,
      side: 0,
      held: false, // the finger is still there
      off: 0, // how long ago it left
      at: { x: 0, y: 0 }, // where the finger is, in the toad's units
      eyes: [0, 1].map(() => ({ lid: 0, wide: 0, sink: 0, x: 0, y: 0, k: 0 })),
      sq: 0,
      open: 0,
      lean: 0,
      tip: 0,
      toes: 0,
      counts: {}
    };
    // How often, in the last few seconds.
    const again = (id, secs) => {
      const list = (F.counts[id] = (F.counts[id] || []).filter(t => F.now - t < secs));
      list.push(F.now);
      return list.length;
    };
    F.now = 0;
    F.do = (act, side = F.side) => {
      F.act = act;
      F.t = 0;
      F.side = side;
      F.off = 0;
    };
    // It was touched there. shy: a fly was had by the same tap, so it only moves.
    F.poke = (part, side, shy, deg) => {
      const o = { level: shy ? 0.5 : 1 };
      if (part === 'eye') {
        if (again('eye', 2) >= 3) {
          F.counts.eye = [];
          F.do('sink', side);
          sound('sink', o);
        } else {
          F.do('eye', side);
          sound('blink', o);
        }
      } else if (part === 'nose') {
        if (again('nose', 6) >= 5) {
          F.counts.nose = [];
          F.do('sneeze', side);
          sound('sniff', o);
        } else {
          F.do('nose', side);
          sound('boop', o);
        }
      } else if (part === 'belly') {
        F.beat = F.now - (F.beatAt === undefined ? -9 : F.beatAt) < 0.5 ? F.beat + 1 : 0;
        F.beatAt = F.now;
        F.do('belly', side);
        sound('drum', { ...o, deg: deg === undefined ? F.beat % 9 : deg });
      } else if (part === 'mouth') {
        F.do('mouth', side);
        sound('mlem', o);
      } else if (part === 'foot') {
        F.do('foot', side);
        sound('pat', o);
      } else if (part === 'glass') {
        F.do('glass', side);
        sound('glass', { ...o, deg: again('glass', 2) + 6 });
      }
    };
    const want = [0, 1].map(() => ({}));
    F.step = dt => {
      F.now += dt;
      F.t += dt;
      if (!F.held) F.off += dt;
      const t = F.t,
        s = F.side,
        me = want[s],
        other = want[1 - s];
      let sq = 0,
        open = 0,
        lean = 0,
        tip = 0,
        toes = 0;
      for (const w of want) Object.assign(w, { lid: 0, wide: 0, sink: 0, look: false });
      const both = o => {
        Object.assign(me, o);
        Object.assign(other, o);
      };
      if (F.act === 'eye') {
        // that one shuts, and the other one has a look at who it was, and is not pleased
        if (F.held || t < 0.26) me.lid = 1;
        if (F.held || t < 0.62) Object.assign(other, { lid: 0.55, look: true });
        lean = (s ? 1 : -1) * 0.035 * ringing(t, 9, 5);
        sq = 0.3 * ringing(t, 16, 7);
        if (t > 1 && !F.held) F.act = '';
      } else if (F.act === 'sink') {
        // both of them go down into the head, as they do to swallow, and come up again one at a time
        [s, 1 - s].forEach((i, n) => {
          const up = 0.6 + n * 0.32,
            w = want[i];
          if (t < up) Object.assign(w, { lid: 1, sink: 15 * soft(t / 0.12) });
          else {
            w.sink = -5 * ringing(t - up, 19, 7);
            w.wide = t < up + 0.4 ? 1 : 0;
            w.look = t < up + 0.7;
            if (t - dt < up) sound('pop', { n });
          }
        });
        sq = 0.35 * soft(t / 0.12) * (1 - ramp(t, 0.6, 0.95));
        if (t > 1.7) F.act = '';
      } else if (F.act === 'nose') {
        const on = F.held || t < 0.45;
        if (on) both({ look: true, wide: 0.8 });
        else both({ look: F.off < 0.2 || t < 0.6, lid: t > 0.45 && F.off < 0.62 ? soft(1 - Math.abs(F.off - 0.52) / 0.1) : 0 });
        sq = 0.36 * ringing(t, 17, 8);
        if (!on && F.off > 0.7) F.act = '';
      } else if (F.act === 'sneeze') {
        if (t < 0.34) {
          both({ lid: 0.5 + 0.5 * soft(t / 0.3), sink: -2 * soft(t / 0.34) });
          sq = -0.95 * soft(t / 0.34);
          open = 0.42 * soft(t / 0.3);
        } else {
          both({ lid: t < 0.8 ? 1 : t < 1.05 ? 0.6 : 0 });
          sq = 1.3 * Math.exp(-(t - 0.34) * 7) * Math.cos((t - 0.34) * 15);
          open = t < 0.5 ? 1 : 0;
          if (t - dt < 0.34) {
            sound('sneeze', {});
            if (F.sneezed) F.sneezed();
          }
        }
        if (t > 1.2) F.act = '';
      } else if (F.act === 'belly') {
        sq = 0.62 * ringing(t, 31, 4.4) + (F.held ? 0.12 : 0);
        both({ look: F.held || t < 0.4, wide: 0.4 });
        if (t > 1.1 && !F.held) F.act = '';
      } else if (F.act === 'mouth') {
        // the end of it comes out to see who is there
        const stay = F.held ? 9 : 0.5;
        tip = soft(t / 0.08) * (1 - (t < stay ? 0 : soft(F.off / 0.12)));
        both({ look: true, wide: 0.3 });
        sq = 0.16 * ringing(t, 18, 7);
        if (!F.held && t > stay + 0.14) {
          F.act = '';
          sound('mlem', { back: true });
        }
      } else if (F.act === 'foot') {
        toes = Math.sin(clamp(t / (F.held ? 1 : 0.24), 0, F.held ? 0.5 : 1) * Math.PI) * (s ? 1 : -1);
        both({ look: F.held || t < 0.45, wide: 0.3 });
        if (t > 0.5 && !F.held) F.act = '';
      } else if (F.act === 'glass') {
        both({ look: F.held || t < 0.9, wide: 1 });
        sq = 0.14 * ringing(t, 18, 8);
        if (t > 1.5 && !F.held) F.act = '';
      } else if (F.act === 'tickle') {
        both({ lid: 1 });
        const k = 1 - soft(F.off / 0.3);
        open = (0.42 + 0.14 * Math.sin(t * 38)) * k;
        lean = 0.045 * Math.sin(t * 75) * k * (F.calm ? 0 : 1);
        sq = (0.12 + 0.14 * Math.sin(t * 41)) * k;
        if (F.off > 0.5) F.act = '';
      } else if (F.act === 'stroke') {
        const k = soft(t / 0.9);
        both({ lid: k });
        sq = 0.4 * k;
        if (F.off > 0) {
          // and it does not want it to be over
          const up = [0.7, 1.05],
            open = i => ramp(F.off, up[i], up[i] + 0.22);
          want[0].lid = k * (1 - open(0));
          want[1].lid = k * (1 - open(1));
          sq *= 1 - ramp(F.off, 0.5, 1);
          if (F.off > 1.4) F.act = '';
        }
      } else if (F.act === 'licked') {
        const L = M.licked();
        if (!L) F.act = '';
        else if (L.t < 0) {
          both({ lid: 1, sink: 3 });
          sq = 0.55 * L.push + 0.1 * Math.sin(F.t * 40);
          lean = L.d * (0.1 + 0.05 * L.k) * L.push;
        } else {
          // the one it went over last is the last to open
          const first = L.d > 0 ? 1 : 0;
          want[first].lid = 1 - ramp(L.t, 0.28, 0.42);
          want[1 - first].lid = 1 - ramp(L.t, 0.62, 0.78);
          if (L.t > 1.1) F.act = '';
        }
      } else if (F.act === 'watch') {
        // something is going on above its head
        both({ look: true, wide: 0.75 });
      } else if (F.act === 'soaked' || F.act === 'dark') {
        // there is nothing to be done about it
        both({ lid: F.act === 'dark' ? 1 : 0.74 });
        sq = 0.2;
        if (t > 0.2) F.act = '';
      } else if (F.act === 'ow') {
        // it had not been told about cactuses
        both({ lid: t < 0.55 ? 1 : 0, wide: t > 0.55 ? 1 : 0 });
        sq = -0.5 * Math.exp(-t * 6) * Math.cos(t * 30);
        lean = F.calm ? 0 : 0.06 * ringing(t, 44, 5);
        if (t > 1) F.act = '';
      }
      F.sq = sq;
      F.open += (open - F.open) * Math.min(1, dt * 60);
      F.lean = lean;
      F.tip = tip;
      F.toes = toes;
      const e = LOOKS[F.id || 'you'].eye;
      want.forEach((w, i) => {
        const q = F.eyes[i];
        q.lid += (w.lid - q.lid) * Math.min(1, dt * (w.lid > q.lid ? 48 : 24));
        q.wide += (w.wide - q.wide) * Math.min(1, dt * 26);
        q.sink += (w.sink - q.sink) * Math.min(1, dt * 60);
        q.k += ((w.look ? 1 : 0) - q.k) * Math.min(1, dt * (w.look ? 40 : 9));
        if (w.look) {
          const ax = F.at.x - (i ? 1 : -1) * e.x,
            ay = F.at.y - e.y,
            z = Math.hypot(ax, ay) || 1,
            far = Math.min(1, z / 14) * 1.2;
          q.x += ((ax / z) * far - q.x) * Math.min(1, dt * 40);
          q.y += ((ay / z) * far - q.y) * Math.min(1, dt * 40);
        }
      });
    };
    // Put all that on a toad that is about to be drawn.
    F.wear = p => {
      const E = F.eyes;
      if (E.some(q => q.lid > 0.004 || q.wide > 0.01 || Math.abs(q.sink) > 0.05 || q.k > 0.01))
        p.look = {
          x: p.look.x,
          y: p.look.y,
          each: E.map(q => ({ x: lerp(p.look.x, q.x, q.k), y: lerp(p.look.y, q.y, q.k), lid: q.lid, wide: q.wide, sink: q.sink }))
        };
      p.squash = (p.squash || 0) + F.sq;
      p.open = Math.max(p.open || 0, F.open > 0.03 ? F.open : 0);
      p.lean = (p.lean || 0) + F.lean;
    };
    return F;
  }
  // The end of a tongue, just showing.
  function drawTip(c, L, k, side) {
    const m = L.mouth;
    if (!m || k < 0.02) return;
    const x = (side ? 1 : -1) * m.x * 0.16,
      y = m.y + m.dip * 0.8,
      w = Math.min(9, m.x * 0.24),
      h = 13 * k;
    const path = g => {
      c.beginPath();
      c.moveTo(x - w - g, y - 1.5);
      c.lineTo(x - w - g, y + h - w * 0.7);
      c.bezierCurveTo(x - w - g, y + h + w * 0.5 + g, x + w + g, y + h + w * 0.5 + g, x + w + g, y + h - w * 0.7);
      c.lineTo(x + w + g, y - 1.5);
      c.closePath();
    };
    path(2);
    c.fillStyle = '#a82a4c';
    c.fill();
    path(0);
    c.fillStyle = '#ff6d8a';
    c.fill();
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + h - w * 0.5);
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(168,42,76,.6)';
    c.stroke();
    oval(c, x + w * 0.42, y + h * 0.62, 1.7, 2.6, -0.2);
    c.fillStyle = 'rgba(255,230,235,.9)';
    c.fill();
  }

  /* ---------- you ---------- */
  const F = newFace();
  let grip = null, // where the press began: { x, y, part, ... }
    rub = null, // how the finger has been moving: { x, y, dir, turns: [], slow }
    spokeAt = -9;
  const unit = q => q.size / 100,
    // the finger, in your own units
    from = (q, x, y) => {
      const p = V.place(q),
        k = unit(q);
      return [(x - p.x) / k, (y - (p.y + q.dropY - q.hop)) / k];
    };
  const bowled = q => q.hats.includes('bowl');
  function touchYou(q, x, y, shy) {
    if (q.dropY || q.gone) return true;
    const [dx, dy] = from(q, x, y),
      h = hatAt(q, dx, dy);
    F.id = q.id;
    F.at = { x: dx, y: dy };
    F.calm = V.calm;
    if (h >= 0) {
      if (!shy) grip = { x, y, hat: h, t: V.t };
      tapHat(h, dx > 0 ? -1 : 1, shy);
      return true;
    }
    let { part, side } = partAt(q.id, dx, dy, V.ptr.mouse ? 1 : 1.3);
    if (bowled(q) && dy < -22) part = 'glass';
    if (!shy) {
      grip = { x, y, part };
      rub = { x, y, px: x, py: y, t: performance.now(), dx: 0, dy: 0, turns: [], slow: 0 };
      F.held = V.ptr.down;
    }
    if (F.act === 'licked') return true;
    if (part === 'head') {
      // all of you at once, as anybody would
      if (shy) q.happy = 0.26;
      else {
        F.act = '';
        V.hop(q, 0.8);
        q.sqv = -5;
        q.happy = 0.5;
        q.puffTo = 1;
        q.puffT = 0.25;
        words(q);
      }
      M.note(q, 'voice', shy);
      A.sfx('ribbit', { id: q.id, deg: q.deg, level: shy ? 0.5 : 1 });
    } else {
      F.poke(part, side, shy);
      if (part === 'belly') {
        M.note(q, 'belly', shy, F.beat % 9);
        if (q.id === 'surinam' && F.beat % 4 === 3) young(q);
      } else if (part === 'nose') M.note(q, 'nose', shy, 3);
      if (part === 'glass' && bowled(q)) fish(q);
      if ((part === 'belly' || part === 'foot') && !shy) words(q);
    }
    if (!shy) TE.game.emit('pet', q, part);
    return true;
  }
  // It has four things to say about it, and it does not say them all at once.
  function words(q) {
    if (V.t - spokeAt < 1.6) return;
    spokeAt = V.t;
    V.say(q, pick(['ribbit', 'that is me', 'yes?', 'still ' + TE.main.you()]), '');
  }
  F.sneezed = () => {
    const q = V.hero,
      U = V.U,
      L = LOOKS[q.id],
      p = V.place(q),
      k = unit(q),
      nx = p.x,
      ny = p.y - q.hop + (L.mouth ? L.mouth.y - 8 : -50) * k;
    for (let i = 0; i < 8; i++) M.drip(nx + rnd(-4, 4) * k, ny + rnd(-3, 3) * k, p.y + rnd(0.02, 0.16) * U, { vx: (i / 7 - 0.5) * U * 0.5, vy: -U * rnd(0.02, 0.18), s: U * rnd(0.003, 0.0052) });
    if (!V.calm) V.shake = Math.max(V.shake, 0.25);
    hatsHop(0.8, 1);
    for (const f of V.flies) {
      const ax = f.x - nx,
        ay = f.y - ny,
        d = Math.hypot(ax, ay) || 1;
      if (!V.plain(f) || d > U * 0.42) continue;
      f.still = false;
      f.perch = null;
      f.wait = 0.3;
      f.vx = (ax / d) * U * 0.9;
      f.vy = (ay / d) * U * 0.9;
    }
    const near = V.toads.filter(o => !o.up && !o.away && !o.dropY && o.id !== 'spadefoot' && o.id !== 'purple').sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
    if (near) V.after(0.42, () => V.say(near, 'bless you', near.name, 1.4));
  };
  // A small one climbs out to see what the knocking was.
  function young(q) {
    if (V.babies.length < 4) V.babies.push({ x: q.x, y: q.y, t: 0, dx: (Math.random() < 0.5 ? -1 : 1) * V.U * rnd(0.16, 0.24), s: V.U * 0.035 });
    A.sfx('plop', { size: 0.4 });
  }

  /* ---------- tickling and stroking ---------- */
  // Quickly, back and forth: that tickles. Slowly: that is another thing altogether.
  function moved(x, y) {
    const now = performance.now(),
      R = rub,
      dt = Math.max(1, now - R.t) / 1000,
      sx = x - R.x,
      sy = y - R.y,
      d = Math.hypot(sx, sy),
      U = V.U;
    [F.at.x, F.at.y] = from(V.hero, x, y);
    if (d < U * 0.006) return;
    const speed = d / dt / U;
    // a turn is a turn if it goes far enough the other way
    if (sx * R.dx + sy * R.dy < -0.2 * d * Math.hypot(R.dx, R.dy) && Math.hypot(x - R.px, y - R.py) > U * 0.018) {
      R.turns.push(now);
      R.px = x;
      R.py = y;
    }
    R.turns = R.turns.filter(t => now - t < 900);
    R.dx = lerp(R.dx, sx, 0.6);
    R.dy = lerp(R.dy, sy, 0.6);
    R.x = x;
    R.y = y;
    R.t = now;
    R.speed = lerp(R.speed === undefined ? speed : R.speed, speed, 0.3);
    R.last = now;
    R.far = (R.far || 0) + d / U;
    if (R.turns.length >= 3 && R.speed > 0.35) {
      if (F.act !== 'tickle') {
        F.do('tickle');
        R.laugh = 0;
        spokeAt = V.t; // it cannot talk and laugh
        V.says = V.says.filter(s => s.q !== V.hero);
      }
      R.till = now + 260;
      F.off = 0;
    } else if (R.speed < 0.55 && F.act !== 'tickle' && F.act !== 'licked') {
      if (R.far > 0.05 && F.act !== 'stroke') {
        F.do('stroke');
        R.purr = 0;
        V.hero.happy = 0;
        V.says = V.says.filter(s => s.q !== V.hero);
      }
    }
  }
  function letBe() {
    F.held = false;
    F.off = 0;
    rub = null;
    grip = null;
  }
  function stepTouch(dt) {
    const now = performance.now();
    if (F.act === 'tickle') {
      const on = rub && now < rub.till;
      F.held = !!on;
      if (on) F.off = 0;
      F.laugh = (F.laugh || 0) - dt;
      if (F.laugh <= 0 && on) {
        F.laugh = 0.52;
        A.sfx('giggle', { id: V.hero.id });
      }
      if (rub && !on && F.off > 0.3) rub.far = 0;
    } else F.laugh = 0;
    if (F.act === 'stroke') {
      const on = !!rub;
      F.held = on;
      if (on) {
        F.off = 0;
        F.purr = (F.purr || 0) - dt;
        if (F.purr <= 0) {
          F.purr = 0.48;
          A.sfx('purr', { id: V.hero.id });
        }
      }
    } else F.purr = 0;
    near += ((F.act === 'stroke' && F.off < 0.5 && F.t > 0.5 ? 1 : 0) - near) * Math.min(1, dt * 3);
  }
  let near = 0; // how much the others wish that it was them
  V.join(
    'hand',
    (what, x, y) => {
      if (what === 'up') {
        if (grip && grip.hat !== undefined) letHat();
        letBe();
        return false;
      }
      if (what !== 'move' || !grip || !V.ptr.down) return false;
      if (V.egg || V.only) return letBe();
      if (grip.hat !== undefined) return pullHat(x, y);
      if (V.onSelf(x, y)) {
        moved(x, y);
        return true;
      }
      // out of the circle, and it is your tongue they have hold of
      letBe();
      return false;
    },
    true
  );

  /* ---------- hats ---------- */
  // Where they sit, as in drawToad: from the top of the head upwards, and a goldfish bowl goes on first.
  const crownOf = id => {
      const L = LOOKS[id];
      return L.hatY !== undefined ? L.hatY : Math.min(L.eye.y - L.eye.r + 3, L.head ? L.head[0][1] : -86);
    },
    stackOf = q => (q.hats.includes('bowl') ? ['bowl', ...q.hats.filter(h => h !== 'bowl')] : q.hats),
    tall = h => HAT_TALL[h] || 24;
  function hatAt(q, dx, dy) {
    const list = stackOf(q);
    if (!list.length || Math.abs(dx) > 44) return -1;
    let y = crownOf(q.id) + 5;
    if (dy > y) return -1;
    for (let i = 0; i < list.length; i++) {
      y -= tall(list[i]);
      if (dy > y || i === list.length - 1) return dy > y - 18 ? i : -1;
    }
    return -1;
  }
  let worn = '', // what the rest of this is about
    hats = []; // one for each: { id, t (since it was tapped, or -1), d, y, v, ... }
  function sync(q) {
    const list = stackOf(q),
      key = list.join() + q.id;
    if (key === worn) return;
    worn = key;
    hats = list.map(id => ({ id, t: -1, d: 1, y: 0, v: 0, x: 0, turn: 0, flat: 0, m: {} }));
  }
  const moving = () => hats.some(h => h.t >= 0 || h.pull || Math.abs(h.y) > 0.2 || Math.abs(h.v) > 1 || h.flat > 0.01);

  // What each of them does. time: how long it takes. at(t, h): where it is by then, in the toad's own units; y goes up when it is
  // negative. cue: things that happen on the way. calm: the same, without the jumping about.
  const jump = (t, T, high) => (t < 0 || t > T ? 0 : -4 * high * (t / T) * (1 - t / T));
  const HAT = {
    // As a leaf would.
    leaf: {
      time: 1,
      at: (t, h) => {
        const over = Math.cos(soft(t) * TAU);
        return { y: -30 * Math.sin(t * Math.PI), x: h.d * 13 * Math.sin(t * TAU), turn: h.d * 0.4 * Math.sin(t * TAU), sy: over < 0 ? Math.min(over, -0.14) : Math.max(over, 0.14), mid: -6 };
      },
      cue: [[0, () => A.sfx('rustle', {})]]
    },
    // Up on its elastic, and back.
    party: {
      time: 0.75,
      at: t => {
        const k = t < 0.24 ? 1 - Math.pow(1 - t / 0.24, 3) : t < 0.32 ? 1 : 1 - Math.pow((t - 0.32) / 0.06, 2),
          y = t < 0.38 ? -52 * k : 0;
        return { y, elastic: y < -2, sy: 1 + (t < 0.32 ? 0.14 * k : -0.4 * ringing(t - 0.38, 24, 9)), sx: 1 - (t < 0.32 ? 0.1 * k : -0.3 * ringing(t - 0.38, 24, 9)) };
      },
      cue: [
        [0, () => A.sfx('elastic', {})],
        [0.38, h => (land(h, 1), A.sfx('toot', {}))]
      ]
    },
    // It is heavier than it looks.
    cone: {
      time: 1,
      at: (t, h) => {
        const a = h.d * 0.5 * ringing(t, 13, 2.8);
        return { turn: a, foot: a > 0 ? 28 : -28 };
      },
      cue: [
        [0, () => A.sfx('bonk', {})],
        [0.24, () => A.sfx('bonk', { level: 0.45 })],
        [0.48, () => A.sfx('bonk', { level: 0.2 })]
      ]
    },
    golf: {
      time: 0.86,
      at: (t, h) => ({ y: t < 0.4 ? jump(t, 0.4, 62) : t < 0.66 ? jump(t - 0.4, 0.26, 26) : jump(t - 0.66, 0.14, 8), turn: h.d * soft(t / 0.7) * TAU, mid: -13 }),
      cue: [
        [0, () => A.sfx('tock', { level: 0.6 })],
        [0.4, h => (land(h, 0.8), A.sfx('tock', {}))],
        [0.66, h => (land(h, 0.4), A.sfx('tock', { level: 0.6 }))],
        [0.8, () => A.sfx('tock', { level: 0.35 })]
      ]
    },
    // Once round your head, and sits down again, as if nothing had happened.
    toucan: {
      time: 1.35,
      gone: true,
      at: (t, h) => {
        const k = soft(t / 1.35),
          a = k * TAU,
          lift = Math.sin(k * Math.PI);
        return { x: h.d * 88 * Math.sin(a), y: 27 * (1 - Math.cos(a)) - 26 * Math.sin(clamp(k * 3, 0, 1) * Math.PI * 0.5) * (1 - ramp(k, 0.8, 1)), sx: (h.d * Math.cos(a) >= 0 ? 1 : -1) * (1 + 0.14 * lift), sy: 1 + 0.14 * lift, turn: -0.12 * h.d * Math.sin(a * 2), fly: lift > 0.04 ? t : 0 };
      },
      cue: [
        [0, () => A.sfx('flap', {})],
        [1.33, h => land(h, 0.5)]
      ]
    },
    // Over your eyes. You wait.
    cowboy: {
      time: 1.25,
      at: (t, h) => {
        const k = t < 0.94 ? ramp(t, 0, 0.13) : 1 - ramp(t, 0.94, 1.08);
        return { y: 27 * k - 9 * Math.sin(clamp((t - 0.94) / 0.28, 0, 1) * Math.PI), turn: h.d * -0.1 * k, sx: 1 + 0.16 * k, sy: 1 - 0.06 * k, dark: k > 0.5 };
      },
      cue: [
        [0.08, () => A.sfx('flump', {})],
        [0.92, () => A.sfx('phew', {})],
        [1.22, h => land(h, 0.5)]
      ]
    },
    crown: {
      time: 1.1,
      at: (t, h) => ({ y: jump(t, 0.44, 62), turn: t < 0.44 ? h.d * (t / 0.44) * TAU : 0, mid: -14, glint: t > 0.44 ? (t - 0.44) / 0.6 : 0 }),
      cue: [
        [0, () => A.sfx('whip', {})],
        [0.44, h => (land(h, 1), A.sfx('ting', {}))]
      ]
    },
    // Only the bobble.
    bobble: {
      time: 1.4,
      at: (t, h) => ({ o: { x: h.d * 27 * ringing(t, 15, 2.5), y: 11 * Math.abs(ringing(t, 15, 2.5)) } }),
      cue: [[0, () => A.sfx('boing', {})]]
    },
    // Properly, for once.
    raincloud: {
      time: 1.5,
      at: t => ({ y: -7 * soft(t / 0.15) * (1 - ramp(t, 1.2, 1.5)), sy: 1 - 0.2 * ringing(t, 16, 5), sx: 1 + 0.12 * ringing(t, 16, 5), rain: t > 0.12 && t < 1.15 }),
      cue: [[0.1, () => A.sfx('shower', {})]]
    },
    mushroom: {
      time: 0.5,
      at: t => ({ y: jump(t, 0.26, 20), sy: 1 - 0.25 * ringing(t, 22, 8), sx: 1 + 0.18 * ringing(t, 22, 8) }),
      cue: [
        [0, h => (spores(h), A.sfx('puff', { level: 0.6 }))],
        [0.26, h => land(h, 0.5)],
        [0.42, () => F.act !== 'licked' && (F.do('sneeze'), A.sfx('sniff', {}))]
      ]
    },
    // In. And after a while, one eye. And after another while, the other.
    snail: {
      time: 3.9,
      at: t => ({ o: { hide: soft(t / 0.14) * (1 - ramp(t, 2.5, 3.1)), eyes: [ramp(t, 3.35, 3.6), ramp(t, 2.95, 3.2)].map(k => Math.max(k, 1 - soft(t / 0.1))) }, sq: 0.1 * ringing(t, 20, 6) }),
      cue: [
        [0, () => A.sfx('hide', {})],
        [2.95, () => A.sfx('pop', { n: 0, level: 0.6 })],
        [3.35, () => A.sfx('pop', { n: 1, level: 0.6 })]
      ]
    },
    // There was still some in it.
    boot: {
      time: 0.95,
      at: (t, h) => ({ y: -20 * soft(t / 0.14) * (1 - ramp(t, 0.62, 0.76)), turn: h.d * 0.24 * soft(t / 0.16) * (1 - ramp(t, 0.58, 0.76)), pour: t > 0.12 && t < 0.56 }),
      cue: [
        [0.08, () => A.sfx('glug', {})],
        [0.76, h => land(h, 0.8)]
      ]
    },
    toad: {
      time: 0.75,
      at: t => ({ y: jump(t, 0.36, 40) + jump(t - 0.36, 0.2, 11), sy: 1 - 0.2 * ringing(t - 0.36, 22, 8), sx: 1 + 0.14 * ringing(t - 0.36, 22, 8) }),
      cue: [
        [0, () => A.sfx('sing', { id: 'common', deg: 7, level: 0.6 })],
        [0.36, h => land(h, 0.4)],
        [0.4, h => higher(h)]
      ]
    },
    pot: {
      time: 1.5,
      at: t => ({ y: jump(t, 0.34, 34), o: { nod: 0.75 * ringing(t - 0.3, 12, 2.8) } }),
      cue: [
        [0, () => A.sfx('whip', { level: 0.6 })],
        [0.34, h => (land(h, 1), A.sfx('clonk', {}))]
      ]
    },
    // It comes up by itself, and there is something under it.
    top: {
      time: 1.35,
      at: t => ({ y: -46 * soft(t / 0.26) * (1 - ramp(t, 1, 1.12)), turn: 0.06 * Math.sin(t * 9) * soft(t / 0.2) * (1 - ramp(t, 0.8, 1)), under: t > 0.1 && t < 1.05 }),
      cue: [
        [0, () => A.sfx('voila', {})],
        [0.3, h => trick(h)],
        [1.12, h => (land(h, 0.8), A.sfx('tock', { level: 0.5 }))]
      ]
    },
    bowl: { time: 0.9, at: (t, h) => ({ turn: h.d * 0.07 * ringing(t, 12, 3.4), foot: 0 }), cue: [[0, () => A.sfx('glass', { deg: 8 })]] },
    fly: null // It is allowed.
  };
  // Something comes down on your head.
  function land(h, k) {
    h.flat = 0.22 * k;
    V.hero.sqv += 5 * k;
  }
  function tapHat(i, d, shy) {
    const q = V.hero;
    sync(q);
    const h = hats[i];
    if (!h || !HAT[h.id]) return; // the seventeenth
    if ((h.t >= 0 && h.t < Math.min(0.42, HAT[h.id].time)) || h.pull) return; // it is in the air
    if (!shy) TE.game.emit('pet', q, 'hat');
    if (h.id === 'snail' && h.t >= 0) h.t = Math.min(h.t, 0.14); // he stays in for a bit longer
    else h.t = 0;
    h.d = d;
    h.done = 0;
    if (h.id === 'bowl') fish(q);
    else if (F.act !== 'licked') F.do('watch');
  }
  // They hop when you do.
  function hatsHop(k, d) {
    const q = V.hero;
    if (!q || !q.hats.length || V.calm) return;
    sync(q);
    hats.forEach((h, i) => {
      if (h.id === 'fly' || h.id === 'bowl') return;
      h.v = -(330 + 90 * i) * k;
      h.x = d * 0.01;
    });
  }
  // Holding on to one. It comes a little way, and then it is out of your hand.
  function pullHat(x, y) {
    const h = hats[grip.hat],
      q = V.hero,
      k = unit(q),
      ax = (x - grip.x) / k,
      ay = (y - grip.y) / k,
      d = Math.hypot(ax, ay),
      most = (V.U * 0.12) / k;
    if (!h || !HAT[h.id]) return true;
    if (!h.pull && d < 9) return true;
    if (d > most * 1.7) {
      letHat();
      letBe();
      V.grab = null; // the finger is free, and may be after flies
      return false;
    }
    if (!h.pull) {
      A.sfx('elastic', { level: 0.6 });
      h.t = -1;
      F.do('watch');
    }
    const L = most * (1 - Math.exp(-d / most));
    h.pull = { x: (ax / d) * L, y: Math.min(h.id === 'bowl' ? 0 : 14, (ay / d) * L) };
    return true;
  }
  function letHat() {
    const h = hats[grip.hat];
    if (!h || !h.pull) return;
    h.back = { ...h.pull, t: 0 };
    h.pull = null;
  }
  const GRAVITY = 2500;
  function stepHats(dt) {
    const q = V.hero;
    sync(q);
    if (!hats.length) return;
    let floor = 0, // how far the one below has gone
      fast = 0,
      still = true,
      eye = null;
    hats.forEach((h, i) => {
      const P = HAT[h.id];
      h.flat += (0 - h.flat) * Math.min(1, dt * 14);
      if (!P) return; // whatever goes on underneath
      if (h.back && (h.back.t += dt) > 0.11) {
        h.back = null;
        land(h, 1);
        h.t = 0;
        h.done = 0;
      }
      let y = 0,
        m = {};
      if (h.pull || h.back) {
        const k = h.back ? 1 - Math.pow(h.back.t / 0.11, 2) : 1,
          p = h.pull || h.back;
        m = { x: p.x * k, y: p.y * k, turn: p.x * k * 0.006, elastic: h.id === 'party' };
        y = m.y;
      } else if (h.t >= 0) {
        const was = h.t;
        h.t += dt;
        for (; h.done < P.cue.length && P.cue[h.done][0] <= h.t; h.done++) P.cue[h.done][1](h);
        if (h.t >= P.time) h.t = -1;
        else {
          m = P.at(h.t, h);
          if (V.calm) m = { o: m.o, rain: m.rain, pour: m.pour, glint: m.glint, turn: h.id === 'cone' ? m.turn * 0.4 : 0, foot: m.foot };
          y = m.y || 0;
          effects(q, h, m, was);
        }
      }
      // thrown up by whatever is below, and down again in its own time
      h.v += GRAVITY * dt;
      h.y += h.v * dt;
      const apart = floor - h.y > 2.5;
      if (h.y > floor) {
        if (h.apart && !h.pull && h.t < 0) {
          h.flat = 0.16;
          q.sqv += 1.5;
          A.sfx('tock', { level: 0.3, n: i });
        }
        h.y = floor;
        h.v = Math.min(fast, 0);
      }
      h.apart = apart;
      m.y = (m.y || 0) + h.y;
      h.m = m;
      const top = P.gone && h.t > 0.1 ? Math.min(floor + tall(h.id) * ramp(h.t, 0.1, 0.3) * (1 - ramp(h.t, 1.1, 1.3)), tall(h.id)) : h.y + y,
        speed = (top - (h.top || 0)) / Math.max(dt, 0.001);
      h.top = floor = top;
      fast = clamp(speed, -900, 900);
      if (h.t >= 0 || h.pull) {
        still = false;
        eye = eye || { x: (m.x || 0) * 1, y: crownOf(q.id) - 40 + (m.y || 0), h };
      }
    });
    // you watch, and it is hard to see what is on your own head
    if (F.act === 'watch') {
      if (still) F.act = '';
      else if (eye) F.at = eye.h.id === 'toucan' || eye.h.id === 'crown' || eye.h.pull ? { x: eye.x, y: eye.y } : { x: eye.x * 0.5, y: crownOf(q.id) - 60 };
    }
  }
  // Where something at height y above the ground in your own units is on the screen.
  const onScreen = (q, x, y) => {
    const p = V.place(q),
      k = unit(q);
    return [p.x + x * k, p.y + q.dropY - q.hop + y * k];
  };
  const seat = h => {
    let y = crownOf(V.hero.id);
    for (const o of hats) {
      if (o === h) break;
      y -= tall(o.id);
    }
    return y;
  };
  const bear = act => (F.act === act ? (F.t = 0) : F.act !== 'licked' && F.do(act)); // for as long as it goes on
  function effects(q, h, m, was) {
    const U = V.U,
      base = seat(h) + (m.y || 0);
    if (m.rain || m.pour) {
      const each = m.pour ? 34 : 46,
        n = Math.floor(h.t * each) - Math.floor(was * each);
      for (let i = 0; i < n; i++) {
        const [x, y] = onScreen(q, m.pour ? -h.d * rnd(6, 26) : rnd(-26, 26), base - (m.pour ? 0 : 18)),
          land = onScreen(q, 0, 0)[1] + U * rnd(-0.03, 0.03);
        M.drip(x, y, land, { vx: m.pour ? -h.d * U * rnd(0.01, 0.12) : 0, vy: U * 0.05, s: U * rnd(0.003, m.pour ? 0.006 : 0.0048) });
      }
      bear('soaked');
    }
    if (m.dark) bear('dark');
  }
  function spores() {
    const h = hats.find(o => o.id === 'mushroom'),
      [x, y] = onScreen(V.hero, 0, seat(h) - 20),
      U = V.U;
    for (let i = 0; i < 10; i++)
      M.specks.push({ x: x + (i - 4.5) * 0.008 * U, y, vx: (i - 4.5) * 0.05 * U, vy: -rnd(0.09, 0.2) * U, g: 0.13, sway: U * 0.04, seed: i, t: -i * 0.008, life: rnd(1.2, 1.9), r: U * rnd(0.003, 0.0052), col: '#fff3cf', edge: 'rgba(86,18,23,.7)' });
  }
  function higher(h) {
    const at = { id: 'common', get x() { return V.hero.x; }, get y() { return onScreen(V.hero, 0, seat(h))[1]; }, size: unit(V.hero) * 62, dropY: 0, hop: 0 };
    V.says = V.says.filter(s => !s.small);
    V.say(at, 'higher', '', 1.1);
    V.says[V.says.length - 1].small = true;
  }
  let trickAt = -99;
  function trick(h) {
    if (V.t - trickAt < 20 || V.noFlies || !TE.game.canLick()) return;
    trickAt = V.t;
    const [x, y] = onScreen(V.hero, 0, seat(h) - 8),
      f = V.newFly('fly', { x, y, grow: 0.2 });
    f.vy = -V.U * 0.5;
    f.vx = V.U * rnd(-0.3, 0.3);
    f.wait = 0.25;
    V.flies.push(f);
  }
  // He was very understanding, and he is still in there.
  let swim = null;
  function fish(q) {
    swim = { t: 0, d: F.at.x > 0 ? -1 : 1 };
    F.do('watch');
  }

  /* ---------- drawing ---------- */
  // Each hat by itself while they are apart, in the same light as the tower they came out of.
  const stamps = new Map();
  let frame = 0;
  function stamp(h, q, size, z, side) {
    const step = Math.max(24, Math.ceil((size * V.dpr) / 24) * 24),
      k = step / 100,
      key = h.id + '@' + step,
      live = !!h.m.o || h.id === 'raincloud' || h.id === 'toucan' || h.id === 'toad' || h.id === 'bowl',
      high = h.id === 'bowl' ? 90 : h.id === 'toad' ? 110 : 84;
    let s = stamps.get(key);
    if (!s) {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(190 * k);
      cv.height = Math.ceil((high + (h.id === 'bowl' ? 90 : 20)) * k);
      if (stamps.size > 24) stamps.clear();
      stamps.set(key, (s = { cv, now: null, n: 0 }));
    }
    const now = live ? frame : TE.light.stamp() || 0;
    if (s.now !== now || s.live !== live) {
      s.now = now;
      s.live = live;
      s.n++;
      const c = s.cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, s.cv.width, s.cv.height);
      c.scale(k, k);
      c.translate(95, high);
      HATS[h.id](c, V.t, h.m.o);
      if (TE.light.wash) TE.light.wash(c, s.cv.width, s.cv.height, z);
    }
    const pic = TE.light.wash ? s.cv : TE.light.lit('play' + key, s.cv, z, side, k, { fresh: s.n, tall: true });
    return [pic, high, s.cv.width / k, s.cv.height / k];
  }
  function drawHats(c, q, pose, at, z) {
    frame++;
    const id = q.id,
      k = at.size / 100,
      sq = pose.squash || 0,
      side = V.sideOf(q);
    c.save();
    c.translate(at.x, at.y);
    if (pose.lean) c.transform(1, 0, -pose.lean, 1, 0, 0);
    c.scale(k * (1 + sq * 0.16), k * (1 - sq * 0.2));
    let y = crownOf(id),
      lean = 0, // what the ones below are doing to the ones above
      off = 0;
    for (const h of hats) {
      const m = h.m,
        t = tall(h.id),
        mid = m.mid || 0;
      c.save();
      c.translate((m.x || 0) + off, y + (m.y === undefined ? h.y : m.y));
      if (m.elastic) elastic(c, id, y + m.y, m);
      if (lean) c.rotate(lean);
      if (m.turn) {
        c.translate(m.foot || 0, mid);
        c.rotate(m.turn);
        c.translate(-(m.foot || 0), -mid);
      }
      if (m.under) under(c, m);
      const sx = (m.sx === undefined ? 1 : m.sx) * (1 + h.flat * 0.7),
        sy = (m.sy === undefined ? 1 : m.sy) * (1 - h.flat);
      if (sx !== 1 || sy !== 1) {
        c.translate(0, mid);
        c.scale(sx, sy);
        c.translate(0, -mid);
      }
      if (m.fly) wing(c, m.fly, -1);
      const [pic, high, w, hh] = stamp(h, q, at.size, z, side);
      c.drawImage(pic, -95, -high, w, hh);
      if (m.fly) wing(c, m.fly, 1);
      if (m.glint > 0) {
        const g = m.glint;
        c.beginPath();
        c.save();
        c.translate(30, -25);
        c.rotate(g * 1.6);
        M.spark(c, 0, 0, 24 * Math.sin(clamp(g, 0, 1) * Math.PI));
        c.restore();
        c.fillStyle = '#fffdf0';
        c.fill();
      }
      c.restore();
      if (m.foot !== undefined && m.turn) {
        // a tower that has been knocked goes with whatever is under it
        off += Math.sin(m.turn) * t;
        lean += m.turn * 0.8;
      }
      y -= t;
    }
    c.restore();
  }
  function elastic(c, id, y, m) {
    const L = LOOKS[id],
      a = (L.mouth ? L.mouth.y : -50) - y,
      x = Math.min(48, (L.head ? Math.max(...L.head.map(p => p[0])) : 50) * 0.92);
    for (const [w, col] of [
      [3.4, INK],
      [1.5, '#fff6d6']
    ]) {
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * 21, -2);
        c.lineTo(d * x - (m.x || 0), a - (m.y || 0) * 0 + 2);
      }
      c.lineWidth = w;
      c.lineCap = 'round';
      c.strokeStyle = col;
      c.stroke();
    }
  }
  // The dark inside of a hat, seen from below.
  function under(c) {
    oval(c, 0, 3, 24, 5);
    c.fillStyle = '#0d1a1c';
    c.fill();
  }
  function wing(c, t, front) {
    const a = Math.sin(t * 34) * 0.85;
    c.save();
    c.translate(-14, -26);
    c.rotate(front > 0 ? a - 0.2 : a * 0.8 - 0.75);
    c.beginPath();
    c.moveTo(4, -5);
    c.bezierCurveTo(-10, -16, -32, -14, -42, -2);
    c.bezierCurveTo(-32, 4, -10, 8, 5, 6);
    c.closePath();
    c.fillStyle = front > 0 ? '#3a3546' : '#23202b';
    c.fill();
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#16141c';
    c.stroke();
    c.restore();
  }
  // From behind the weed, across your face, and back round the other side.
  function drawFish(c, q, pose, at) {
    if (!swim) return;
    const k = swim.t / 1.7,
      a = k * TAU,
      x = -Math.cos(a) * 34 * swim.d,
      dx = Math.sin(a) * swim.d,
      y = -62 + Math.sin(a * 2) * 6,
      front = k < 0.5,
      s = at.size / 100,
      z = front ? 1 : 0.8;
    c.save();
    c.translate(at.x, at.y);
    c.scale(s, s);
    c.globalAlpha = front ? 1 : clamp(1 - (k - 0.5) * 6, 0, 1);
    c.translate(x, y);
    c.scale((dx >= 0 ? 1 : -1) * z, z);
    const wag = Math.sin(swim.t * 22) * 0.35;
    c.lineWidth = 2.6;
    c.lineJoin = 'round';
    c.strokeStyle = '#7a3a05';
    c.fillStyle = '#ff9a2e';
    c.save();
    c.translate(-9, 0);
    c.rotate(wag);
    c.beginPath();
    c.moveTo(2, 0);
    c.quadraticCurveTo(-8, -10, -15, -9);
    c.quadraticCurveTo(-11, 0, -15, 9);
    c.quadraticCurveTo(-8, 10, 2, 0);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
    oval(c, 0, 0, 12.5, 8.2);
    c.stroke();
    c.fill();
    oval(c, 2, 3.4, 8, 3.4);
    c.fillStyle = '#ffd59a';
    c.fill();
    oval(c, 6.6, -2, 3, 3);
    c.fillStyle = '#fffdf0';
    c.fill();
    oval(c, 7.4, -2, 1.5, 1.7);
    c.fillStyle = '#17120e';
    c.fill();
    c.restore();
  }

  /* ---------- toes ---------- */
  // The foot that was touched is cut out of the picture and put back with its toes up. Both halves of this happen while you are
  // being drawn: the first just before, the second just after.
  let cut = null;
  const toeBox = L => {
    const w = wide(L);
    return [w * 0.92, -12, w * 0.92 + 48, 14]; // from the ankle outwards
  };
  V.join('pose', (q, p) => {
    if (!q.hero) {
      if (near > 0.02 && !q.up && Math.hypot(q.x - V.hero.x, q.y - V.hero.y) < V.U * 0.34) p.blink = Math.max(p.blink, 0.62 * near);
      return;
    }
    F.wear(p);
    if (moving()) p.hats = [];
    if (Math.abs(F.toes) > 0.02 && !LOOKS[q.id].custom && !V.calm) {
      const c = V.c,
        at = V.place(q),
        s = Math.sign(F.toes),
        k = unit(q),
        [x0, y0, x1, y1] = toeBox(LOOKS[q.id]),
        X = at.x,
        Y = at.y + q.dropY - q.hop;
      cut = { s, p: { ...p, hats: [], warts: 0 }, a: Math.abs(F.toes) };
      c.save();
      c.beginPath();
      c.rect(X - 300 * k, Y - 400 * k, 600 * k, 500 * k);
      c.rect(X + (s > 0 ? x0 : -x1) * k, Y + y0 * k, (x1 - x0) * k, (y1 - y0) * k);
      c.clip('evenodd');
    }
  });
  V.join('worn', (c, q, pose, at, z) => {
    if (!q.hero) return;
    const L = LOOKS[q.id],
      k = at.size / 100;
    if (cut) {
      const { s, p, a } = cut,
        [x0, y0, x1, y1] = toeBox(L);
      cut = null;
      c.restore();
      c.save();
      c.translate(at.x + s * (x0 + 1) * k, at.y - 4 * k);
      c.rotate(-s * 0.55 * a);
      c.beginPath();
      c.rect(s > 0 ? -1 * k : (x0 - x1 + 1) * k, (y0 + 4) * k, (x1 - x0) * k, (y1 - y0) * k);
      c.clip();
      drawToad(c, q.id, -s * (x0 + 1) * k, 4 * k, at.size, p, V.dpr, z, V.sideOf(q));
      c.restore();
    }
    if (F.tip > 0) {
      c.save();
      c.translate(at.x, at.y);
      if (pose.lean) c.transform(1, 0, -pose.lean, 1, 0, 0);
      c.scale(k, k * (1 - (pose.squash || 0) * 0.2));
      drawTip(c, L, F.tip, F.side);
      c.restore();
    }
    drawFish(c, q, pose, at);
    if (moving()) drawHats(c, q, pose, at, z);
  });

  /* ---------- sounds ---------- */
  Object.assign(A.SFX, {
    // Everybody makes this noise when they do it to somebody else.
    boop(d, t, o) {
      const f = hz(degree(o.deg === undefined ? 3 : o.deg, night()) + 24);
      tone(d, t, 'sine', [[0, f * 0.75], [0.07, f]], [[0.004, 0.2 * lv(o)], [0.06, 0.17 * lv(o)], [0.1, 0]]);
      tone(d, t, 'triangle', [[0, f * 1.5], [0.05, f * 2]], [[0.002, 0.03 * lv(o)], [0.05, 0]]);
    },
    blink(d, t, o) {
      hiss(d, t, 0.03, 0.12 * lv(o), 1500, 700, 1.4);
      tone(d, t, 'sine', [[0, 300], [0.05, 190]], [[0.003, 0.15 * lv(o)], [0.07, 0]]);
    },
    sink(d, t, o) {
      tone(d, t, 'sine', [[0, 420], [0.13, 120]], [[0.006, 0.2 * lv(o)], [0.1, 0.14 * lv(o)], [0.16, 0]]);
      hiss(d, t, 0.1, 0.07 * lv(o), 900, 300, 1.4);
    },
    pop(d, t, o) {
      const f = hz(degree(5 + (o.n || 0) * 2, night()) + 24);
      tone(d, t, 'sine', [[0, f * 0.45], [0.035, f], [0.06, f * 0.9]], [[0.002, 0.2 * lv(o)], [0.08, 0]]);
      hiss(d, t, 0.012, 0.1 * lv(o), 3200, 1800, 1.2);
    },
    // You can play this. A skin, and what is behind it.
    drum(d, t, o) {
      const f = hz(degree(o.deg || 0, night()) + 3),
        v = lv(o);
      t += o.wait || 0;
      tone(d, t, 'sine', [[0, f * 1.6], [0.05, f * 1.05], [0.16, f]], [[0.004, 0.46 * v], [0.07, 0.26 * v], [0.24, 0]]);
      tone(d, t, 'triangle', [[0, f * 4.4], [0.04, f * 4]], [[0.002, 0.075 * v], [0.07, 0]]);
      hiss(d, t, 0.025, 0.13 * v, 900, 420, 1);
    },
    mlem(d, t, o) {
      if (o.back) return tone(d, t, 'sine', [[0, 520], [0.05, 230]], [[0.003, 0.08], [0.06, 0]]);
      hiss(d, t, 0.045, 0.09 * lv(o), 900, 2100, 2);
      tone(d, t + 0.01, 'sine', [[0, 250], [0.06, 560]], [[0.004, 0.12 * lv(o)], [0.08, 0]]);
    },
    pat(d, t, o) {
      for (const [a, k] of [[0, 1], [0.2, 0.7]]) {
        hiss(d, t + a, 0.03, 0.18 * k * lv(o), 700, 350, 0.9);
        tone(d, t + a, 'sine', [[0, 190], [0.04, 120]], [[0.002, 0.13 * k * lv(o)], [0.06, 0]]);
      }
    },
    // It is what real toads say when somebody has hold of them, and it means let go.
    giggle(d, t, o) {
      for (let i = 0; i < 5; i++) {
        const n = degree([5, 7, 6, 8, 9][i], night());
        if (VOICES[o.id] && o.id !== 'bullfrog' && o.id !== 'you') VOICES[o.id](d, t + i * 0.085, n, 0.42);
        else
          rattle(d, t + i * 0.085, hz(n + 12), { dur: 0.06, rate: 52, from: 1.25, to: 0.9, level: 0.6, mouth: [[620, 3, 1], [1450, 5, 0.45]] });
      }
    },
    purr(d, t) {
      rattle(d, t, 73, { dur: 0.56, rate: 26, from: 1, to: 0.97, level: 0.42, floor: 0.12, pulse: 0.018, mouth: [[210, 1.4, 1], [520, 3, 0.4], [1300, 5, 0.06]] });
    },
    sniff(d, t, o) {
      hiss(d, t, 0.12, 0.1 * lv(o), 700, 1500, 1.8);
      hiss(d, t + 0.15, 0.17, 0.16 * lv(o), 800, 2300, 1.8);
    },
    sneeze(d, t) {
      hiss(d, t, 0.2, 0.42, 4200, 900, 0.7);
      rattle(d, t, 240, { dur: 0.16, rate: 60, from: 1.6, to: 0.55, level: 0.7, floor: 0.4, mouth: [[700, 2.4, 1], [1700, 4, 0.5]] });
      tone(d, t, 'sine', [[0, 180], [0.1, 70]], [[0.003, 0.28], [0.13, 0]]);
    },
    glass(d, t, o) {
      const f = hz(degree(o.deg || 8, night()) + 36),
        v = lv(o);
      hiss(d, t, 0.008, 0.16 * v, 5200, 3000, 1);
      tone(d, t, 'sine', [[0, f]], [[0.001, 0.12 * v], [0.45, 0]]);
      tone(d, t, 'sine', [[0, f * 2.76]], [[0.001, 0.05 * v], [0.2, 0]]);
      tone(d, t, 'sine', [[0, f * 5.4]], [[0.001, 0.02 * v], [0.08, 0]]);
    },
    // Hats.
    bonk(d, t, o) {
      const v = lv(o);
      tone(d, t, 'triangle', [[0, 232], [0.09, 158]], [[0.002, 0.34 * v], [0.05, 0.16 * v], [0.13, 0]]);
      tone(d, t, 'sine', [[0, 520], [0.03, 400]], [[0.001, 0.1 * v], [0.05, 0]]);
      hiss(d, t, 0.02, 0.14 * v, 1500, 800, 1);
    },
    tock(d, t, o) {
      const f = hz(degree(7 + (o.n || 0), night()) + 24),
        v = lv(o);
      tone(d, t, 'triangle', [[0, f * 1.3], [0.015, f]], [[0.001, 0.22 * v], [0.055, 0]]);
      hiss(d, t, 0.01, 0.15 * v, 3000, 1500, 1.4);
    },
    ting(d, t) {
      [1, 2.01, 3.02, 5.3].forEach((k, i) => tone(d, t, 'sine', [[0, hz(degree(7, night()) + 36) * k]], [[0.001, 0.13 / (i + 1)], [1.1 / (i * 0.8 + 1), 0]]));
    },
    clonk(d, t) {
      tone(d, t, 'triangle', [[0, 690], [0.02, 540]], [[0.001, 0.24], [0.16, 0]]);
      tone(d, t, 'sine', [[0, 1370], [0.02, 1290]], [[0.001, 0.1], [0.09, 0]]);
      hiss(d, t, 0.02, 0.15, 2400, 1200, 1);
    },
    elastic(d, t, o) {
      tone(d, t, 'triangle', [[0, 170], [0.22, 460]], [[0.02, 0.12 * lv(o)], [0.2, 0.09 * lv(o)], [0.26, 0]]);
    },
    toot(d, t) {
      hiss(d, t, 0.02, 0.24, 2600, 900, 0.9);
      tone(d, t + 0.05, 'sawtooth', [[0, 392], [0.05, 470], [0.2, 440]], [[0.015, 0.11], [0.15, 0.1], [0.22, 0]], { type: 'bandpass', q: 1.6, f: 1100 });
    },
    flap(d, t) {
      for (let i = 0; i < 9; i++) hiss(d, t + 0.05 + i * 0.13, 0.07, 0.13 * (1 - i * 0.05), 520, 260, 1);
    },
    flump(d, t) {
      hiss(d, t, 0.09, 0.26, 620, 260, 0.8);
      tone(d, t, 'sine', [[0, 170], [0.08, 80]], [[0.004, 0.26], [0.11, 0]]);
    },
    phew(d, t) {
      hiss(d, t, 0.2, 0.2, 700, 2100, 1.6);
    },
    whip(d, t, o) {
      hiss(d, t, 0.14, 0.12 * lv(o), 600, 2400, 1.8);
    },
    boing(d, t) {
      tone(d, t, 'triangle', [[0, 180], [0.05, 330], [0.12, 215], [0.2, 300], [0.29, 225], [0.4, 262]], [[0.006, 0.2], [0.2, 0.1], [0.46, 0]]);
    },
    shower(d, t) {
      hiss(d, t, 1.15, 0.15, 3400, 2300, 0.5);
      for (let i = 0; i < 12; i++) {
        const f = rnd(1200, 2600);
        tone(d, t + 0.05 + i * 0.085 + rnd(0, 0.03), 'sine', [[0, f], [0.03, f * 1.6]], [[0.002, 0.05], [0.045, 0]]);
      }
    },
    glug(d, t) {
      [0, 0.12, 0.23, 0.33, 0.42].forEach((a, i) => tone(d, t + a, 'sine', [[0, 190 + i * 24], [0.07, 420 + i * 40]], [[0.008, 0.2], [0.09, 0]]));
      hiss(d, t, 0.5, 0.07, 1200, 700, 0.8);
    },
    hide(d, t) {
      hiss(d, t, 0.08, 0.1, 1600, 500, 1.8);
      tone(d, t, 'sine', [[0, 620], [0.09, 190]], [[0.004, 0.13], [0.11, 0]]);
    },
    // Something is about to come out of a hat.
    voila(d, t) {
      [0, 2, 4, 5].forEach((n, i) => tone(d, t + i * 0.055, 'triangle', [[0, hz(degree(5 + n, night()) + 24)]], [[0.004, 0.1], [i > 2 ? 0.34 : 0.1, 0]]));
    }
  });

  /* ---------- hooks ---------- */
  M.steps.push(dt => {
    const q = V.hero;
    if (!q) return;
    F.id = q.id;
    F.calm = V.calm;
    stepTouch(dt);
    stepHats(dt);
    if (swim) {
      if ((swim.t += dt) > 1.7) swim = null;
      else {
        const a = (swim.t / 1.7) * TAU;
        F.at = { x: -Math.cos(a) * 34 * swim.d, y: -62 };
        if (F.act !== 'watch' && F.act !== 'glass') F.do('watch');
      }
      if (!swim && F.act === 'watch') F.act = '';
    }
    if (M.licked() && F.act !== 'licked') F.do('licked');
    F.step(dt);
  });
  Object.assign(M, {
    you: touchYou,
    face: F,
    newFace,
    partAt,
    hatsHop,
    hatNames: () => hats,
    // your part in the tune
    again(n, level) {
      F.poke(n.how, 0, true, n.deg);
      return level;
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
