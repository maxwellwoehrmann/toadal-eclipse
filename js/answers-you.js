/* Toadal Eclipse: you, being touched.
   You have a face, and it knows where it was touched: eyes, nose, mouth, belly, feet. You can be tickled, and you can be stroked.
   All of that happens inside the circle that counts as you (V.onSelf). Dragged out of it, a finger has hold of your tongue, and that
   is somebody else's file. The hats are in answers-hats.js, and everything else is in answers.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    M = TE.answers,
    { LOOKS, drawToad } = TE.toads,
    { oval } = TE.draw,
    { tone, hiss, rattle, hz, degree, VOICES } = A.kit,
    { lv } = M,
    { clamp, lerp, rnd, pick, soft, ramp, ringing } = M.sums;
  const night = () => A.state.night > 0.5;

  /* ---------- where things are ---------- */
  // In a toad's own units, from between its feet: see art.js. Worked out from its looks, except for the ones with odd faces.
  const ODD = {
      surinam: { nose: [0, -50, 9], belly: [0, 0, 38, 26], floor: 16 }, // seen from above, so it is her back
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
    // eyes and nose are close together, so whichever is nearest for its size
    const N = O.nose || (m ? [0, (e.y + m.y) / 2 - 1, 13, (m.y - e.y) / 2 + 1] : [0, -999, 1, 1]),
      eye = Math.hypot(Math.abs(dx) - e.x, dy - e.y) / Math.max(e.r + 3.5, 8),
      nose = Math.hypot((dx - N[0]) / N[2], (dy - N[1]) / (N[3] || N[2]));
    if (Math.min(eye, nose) < big) return { part: eye <= nose ? 'eye' : 'nose', side };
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
          if (t < up) Object.assign(w, { lid: 1, sink: 12.5 * soft(t / 0.12) });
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
      const e = LOOKS[F.id || 'you'].eye;
      F.sq = e.r < 8 && (F.act === 'eye' || F.act === 'nose') ? sq * 2.4 : sq; // if there is hardly any face, all of it has to do
      F.open += (open - F.open) * Math.min(1, dt * 60);
      F.lean = lean;
      F.tip = tip;
      F.toes = toes;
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
      w = clamp(m.x * 0.24, 5.5, 9),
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

  function tipOn(c, at, pose, face) {
    const k = at.size / 100;
    c.save();
    c.translate(at.x, at.y);
    if (pose.lean) c.transform(1, 0, -pose.lean, 1, 0, 0);
    c.scale(k, k * (1 - (pose.squash || 0) * 0.2));
    drawTip(c, LOOKS[face.id], face.tip, face.side);
    c.restore();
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
      hat = M.hats ? M.hats.at(q, dx, dy) : -1;
    F.id = q.id;
    F.at = { x: dx, y: dy };
    if (hat >= 0) {
      if (!shy) grip = { x, y, hat };
      M.hats.tap(hat, dx > 0 ? -1 : 1, shy);
      return true;
    }
    let { part, side } = partAt(q.id, dx, dy, V.ptr.mouse ? 1 : 1.3);
    if (bowled(q) && dy < -22) part = 'glass';
    // The Moon in there shines through everything, so it is also what one presses
    const [up, r] = TE.light.BELLY[q.id] || TE.light.BELLY.you;
    if (TE.game.state.flags.moonless && Math.hypot(dx, dy + up) < r) part = 'belly';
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
      if (part === 'glass' && bowled(q)) M.hats.fish();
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
    for (let i = 0; i < 8; i++)
      M.drip(nx + rnd(-4, 4) * k, ny + rnd(-3, 3) * k, p.y + rnd(0.02, 0.16) * U, {
        vx: (i / 7 - 0.5) * U * 0.95,
        vy: -U * rnd(0.04, 0.26),
        s: U * rnd(0.0036, 0.006)
      });
    if (!V.calm) V.shake = Math.max(V.shake, 0.25);
    if (M.hats) M.hats.hop(0.8);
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
    const near = V.toads
      .filter(o => !o.up && !o.away && !o.dropY && o.id !== 'spadefoot' && o.id !== 'purple')
      .sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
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
    if (R.turns.length >= 3 && R.speed > 0.2) {
      if (F.act !== 'tickle') {
        F.do('tickle');
        R.laugh = 0;
        spokeAt = V.t; // it cannot talk and laugh
        V.says = V.says.filter(s => s.q !== V.hero);
      }
      R.till = now + 260;
      F.off = 0;
    } else if (R.speed < 0.55 && R.turns.length < 2 && F.act !== 'tickle' && F.act !== 'licked') {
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
    if (grip && !V.ptr.down) letBe(); // let go of somewhere else, or not at all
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
        if (grip && grip.hat !== undefined) M.hats.let(grip.hat);
        letBe();
        return false;
      }
      if (what !== 'move' || !grip || !V.ptr.down) return false;
      if (V.egg || V.only) return letBe();
      if (grip.hat !== undefined) {
        if (M.hats.pull(grip.hat, (x - grip.x) / unit(V.hero), (y - grip.y) / unit(V.hero))) return true;
        // it has slipped, so the finger is free, and may be after flies
        letBe();
        V.grab = null;
        return false;
      }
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
    if (F.tip > 0) tipOn(c, at, pose, F);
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
      hiss(d, t, 0.035, 0.4 * lv(o), 1500, 700, 1.4);
      tone(d, t, 'sine', [[0, 300], [0.05, 190]], [[0.003, 0.18 * lv(o)], [0.07, 0]]);
      tone(d, t, 'triangle', [[0, 720], [0.04, 480]], [[0.002, 0.07 * lv(o)], [0.05, 0]]);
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
      tone(d, t, 'sine', [[0, f * 1.6], [0.05, f * 1.05], [0.16, f]], [[0.004, 0.4 * v], [0.07, 0.23 * v], [0.24, 0]]);
      tone(d, t, 'triangle', [[0, f * 8.4], [0.03, f * 8]], [[0.002, 0.1 * v], [0.03, 0.05 * v], [0.13, 0]]); // for small speakers
      hiss(d, t, 0.03, 0.5 * v, 1100, 480, 1);
    },
    mlem(d, t, o) {
      if (o.back) return tone(d, t, 'sine', [[0, 620], [0.05, 280]], [[0.003, 0.12], [0.06, 0]]);
      hiss(d, t, 0.05, 0.34 * lv(o), 900, 2100, 2);
      tone(d, t + 0.01, 'sine', [[0, 300], [0.07, 720]], [[0.004, 0.2 * lv(o)], [0.09, 0]]);
    },
    pat(d, t, o) {
      for (const [a, k] of [[0, 1], [0.2, 0.7]]) {
        hiss(d, t + a, 0.035, 0.7 * k * lv(o), 1000, 450, 0.9);
        tone(d, t + a, 'sine', [[0, 230], [0.04, 140]], [[0.002, 0.2 * k * lv(o)], [0.07, 0]]);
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
      rattle(d, t, 73, { dur: 0.56, rate: 26, from: 1, to: 0.97, level: 0.42, floor: 0.12, pulse: 0.018, mouth: [[210, 1.4, 1], [560, 3, 0.7], [1300, 5, 0.14]] });
    },
    sniff(d, t, o) {
      hiss(d, t, 0.13, 0.42 * lv(o), 700, 1500, 1.6);
      hiss(d, t + 0.15, 0.18, 0.62 * lv(o), 800, 2300, 1.6);
    },
    sneeze(d, t) {
      hiss(d, t, 0.22, 0.9, 4200, 900, 0.7);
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
    }
  });

  /* ---------- your portrait ---------- */
  // On the other page. It has the same face, and it is you as well, so it minds as much.
  const P = newFace();
  let glass = null; // where it hangs: { cv, x, y, k }, and until when it is making faces
  function portrait(c, cv, id, x, y, size, pose) {
    if (!glass) {
      glass = { till: 0, now: 0 };
      cv.addEventListener('pointerdown', e => {
        const r = cv.getBoundingClientRect(),
          dx = (e.clientX - r.left - glass.x) / glass.k,
          dy = (e.clientY - r.top - glass.y) / glass.k,
          { part, side } = partAt(P.id, dx, dy, e.pointerType === 'mouse' ? 1 : 1.3);
        if (Math.abs(dx) > 74 || dy > 12 || dy < -108) return;
        P.at = { x: dx, y: dy };
        if (part === 'head') P.do('stroke');
        else P.poke(part, side);
        const asleep = !glass.till;
        glass.till = performance.now() + 1900;
        if (!asleep) return;
        glass.now = performance.now();
        requestAnimationFrame(look);
      });
    }
    Object.assign(glass, { cv, x, y, k: size / 100 });
    P.id = id;
    P.wear(pose);
    drawToad(c, id, x, y, size, pose, 2);
    if (P.tip) tipOn(c, { x, y, size }, pose, P);
  }
  // It is painted eight times a second as a rule, and that is not enough for a wink.
  function look() {
    const now = performance.now(),
      there = glass.cv.offsetParent;
    P.step(Math.min(0.05, (now - glass.now) / 1000));
    glass.now = now;
    if (there) TE.ui.refresh();
    if (there && now < glass.till) return requestAnimationFrame(look);
    P.act = '';
    glass.till = 0;
  }

  /* ---------- hooks ---------- */
  M.steps.push(dt => {
    const q = V.hero;
    if (!q) return;
    F.id = q.id;
    F.calm = V.calm;
    stepTouch(dt);
    if (M.licked() && F.act !== 'licked') F.do('licked');
    F.step(dt);
  });
  Object.assign(M, {
    you: touchYou,
    face: F,
    partAt,
    portrait,
    unit,
    // your part in the tune
    again(n) {
      F.poke(n.how, 0, true, n.deg);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
