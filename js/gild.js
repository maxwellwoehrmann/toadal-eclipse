/* gild.js – the giga golden frog. A hundred golden toads have become one, and that is the only one there is. The other giga frogs sit behind the
   bank. This one sits in the water in front of it, on a cushion of moss from a forest in the clouds, with a wreath of small gold leaves behind its
   head. It does not lick, it does not ask for anything, and it stays from life to life. The next hundred make it a little larger.
   The rules are in core.js (g.gild), and the picture is workshop/paper/things/gild.js. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    { drawToad } = TE.toads;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // goes a little too far, and comes back
  const S = () => TE.game.state,
    pan = x => clamp((x / V.W) * 1.4 - 0.7, -0.8, 0.8);

  /* ---------- where it sits ---------- */
  const DEEP = 0.045, // how far down the water. It comes a little nearer as it grows, or the Moon would be in its way
    NEAR = 0.028,
    WREATH = [0.78, 0.47, 0.7], // half as wide as that, half as high, and its middle is so far up
    HAND = 0.98; // and how far out its hands and feet go
  const grownBy = lv => 1.3 - 0.3 * Math.pow(0.8, Math.max(0, lv - 1)); // each time by a little less
  let lv = 0, // how many hundreds there are to be seen. In the middle of the story its place is kept already
    seat = null; // { x, y, z, v } for that many
  const here = () => lv > 0 && !V.only && !V.egg;
  // As large as there is room for: not in front of the Moon, nor behind the count or the ladder.
  function place(n) {
    const { W, H, U, moon: m } = V,
      wide = clamp((W - 430) / 140),
      grown = grownBy(n),
      v = DEEP + (NEAR * (grown - 1)) / 0.3,
      y = V.waterY(v),
      mr = m.r * Math.min(W, H * 1.15) * 1.1 + U * 0.008,
      edge = W - (V.lane ? 44 : 4);
    let z = U * lerp(0.192, 0.182, wide) * grown,
      x = 0;
    for (let i = 0; i < 30; i++, z *= 0.97) {
      x = Math.min(W * lerp(0.77, 0.685, wide), edge - z * HAND);
      let free = true;
      for (let k = 0; k <= 12 && free; k++) {
        const a = Math.PI * (1 + k / 12),
          px = x + Math.cos(a) * z * WREATH[0],
          py = y - z * WREATH[2] + Math.sin(a) * z * WREATH[1];
        free = Math.hypot(px - m.x * W, py - m.y * H) > mr && !(px < (V.hudW || 0) && py < V.hudH + U * 0.02);
      }
      if (free) break;
    }
    return { x, y, z, v };
  }
  // What is behind it cannot be seen. For the giga frogs, who like to see out (giants.js): is that behind it?
  function hides(x, y) {
    if (!seat || !here()) return false;
    const { x: X, y: Y, z } = seat,
      dx = Math.abs(x - X) / z,
      up = (Y - y) / z;
    return up < WREATH[2] ? dx < 0.8 : (dx / (WREATH[0] + 0.03)) ** 2 + ((up - WREATH[2]) / (WREATH[1] + 0.03)) ** 2 < 1;
  }

  /* ---------- and everybody round it ---------- */
  // Who has always sat there moves over: the common toads along the bank, who would be behind its back.
  const thrones = () => Object.values((TE.paperToads && TE.paperToads.THRONES) || {});
  const born = V.SEATS.common.map(p => p.slice());
  let slots = null; // where the small golden ones sit then: [x, y, size, v]
  function room() {
    const { W, U } = V,
      wide = W - (V.lane ? 40 : 0),
      seats = V.SEATS.common;
    seats.forEach((p, i) => ([p[0], p[1]] = born[i]));
    slots = null;
    if (!lv) return;
    const { x: X, y: Y, z } = seat,
      others = Object.keys(V.SEATS)
        .filter(id => id !== 'common')
        .flatMap(id => V.SEATS[id])
        .concat(thrones()),
      behind = p => p[1] < seat.v && Math.abs(p[0] * wide - X) < z * 0.92;
    seats.forEach((p, i) => {
      if (!behind(p)) return;
      let best = null,
        least = 1e9;
      for (const v of [-0.02, 0.06, 0.12])
        for (let u = 0.04; u < 0.975; u += 0.01) {
          const q = [u, v];
          if (behind(q) || Math.abs(u * wide - X) < z * 0.7) continue;
          if (others.some(o => Math.abs(o[0] - u) < 0.055 && Math.abs(o[1] - v) < 0.055)) continue;
          if (seats.some((o, j) => j !== i && !behind(o) && Math.abs(o[0] - u) < 0.075 && Math.abs(o[1] - v) < 0.055)) continue;
          const far = Math.abs(u - p[0]) + (v + 0.02) * 2;
          if (far < least) {
            least = far;
            best = q;
          }
        }
      if (best) [p[0], p[1]] = best;
    });
    // The small ones sit at its feet: first at both sides of it, and in the middle last. Whoever is there already is not to be covered up, so they sit in
    // between, as long as there is any in between.
    const all = Object.keys(V.SEATS)
        .flatMap(id => V.SEATS[id].map(p => [p, U * 0.2 * (0.4 + 0.5 * p[1]) * TE.toads.LOOKS[id].scale * 0.92]))
        .concat(thrones().map(p => [p, U * 0.1]))
        .map(([p, size]) => [p[0] * wide, V.waterY(p[1]), size]),
      s = U * 0.058,
      from = V.hero.x + V.hero.size * 0.62, // and nobody sits behind you
      to = Math.min(X + z * 1.5, wide - s * 0.5),
      list = [];
    for (let row = 0; row < 6; row++)
      for (let x = from + (row % 2) * U * 0.021; x < to; x += U * 0.042) {
        const y = Y + U * (0.012 + row * 0.0165);
        let worse = row * 5 + Math.abs(Math.abs(x - X) / z - 0.85) * 12 + (x < from + row * U * 0.012 ? 60 : 0);
        for (const [tx, ty, size] of all) {
          const near = Math.abs(tx - x) / (size * 0.55 + s * 0.45);
          if (near > 1) continue;
          if (ty > y) worse += ty - size * 0.75 < y - s * 0.5 ? 34 * (1.2 - near) : 0; // he would be behind somebody
          else if (y - s * 0.85 < ty - size * 0.35) worse += 24 * (1.2 - near); // or in front of a face
        }
        list.push([x, y, s, V.depthOf(y), worse]);
      }
    slots = list.sort((a, b) => a[4] - b[4]);
  }
  const small = i => (slots && here() && slots[i]) || null;

  /* ---------- its own small life ---------- */
  const me = V.somebody({ id: 'golden', u: 0.66, v: DEEP, seed: 3, sq: 0, sqv: 0 });
  let sang = -9,
    key = '',
    game = null;
  function settle(n) {
    lv = n;
    key = '';
  }
  function measure() {
    const k = [lv, V.W, V.H, V.lane, V.hudW > 0 ? Math.ceil(V.hudW / 70) : 0, Math.round(V.hudH || 0), V.moon.x, V.moon.y, V.moon.r].join();
    if (k === key) return;
    const first = !key;
    key = k;
    seat = lv ? place(lv) : null;
    room();
    if (seat) Object.assign(me, { x: seat.x, y: seat.y, size: seat.z, u: seat.x / V.W, v: seat.v });
    for (const q of V.toads) {
      if (q.id !== 'common' || q.at || q.away || q.up || q.on || q.home || q.dropY || q.show) continue;
      const p = V.SEATS.common[q.i],
        { x, y, size } = q;
      if (!p || (q.u === p[0] && q.v === p[1])) continue;
      [q.u, q.v] = p;
      V.seat(q);
      if (first && !V.calm && V.t > 1) q.home = { x: x - q.x, y: y - q.y, t: 0, d: 0.45, size };
    }
  }
  // It follows the flies like everybody else. It has no intention of doing anything about them.
  function live(dt) {
    const q = me,
      face = { x: q.x, y: q.y - q.size * 0.79 };
    q.bye = V.leaving ? (q.bye || 0) + dt : 0; // the life is over, and it shuts its eyes with the others. It is still here in the next one
    if ((q.nextBlink -= dt) < 0) {
      q.blinkT = 0.3;
      q.nextBlink = rnd(2.5, 7);
    }
    q.blinkT = Math.max(0, (q.blinkT || 0) - dt);
    q.blink = q.blinkT > 0 ? Math.sin((Math.PI * q.blinkT) / 0.3) : 0;
    if ((q.thinkIn = (q.thinkIn || 0) - dt) < 0) {
      q.thinkIn = rnd(0.5, 1.6);
      let to = V.lookAt || (q.aimT > V.t ? q.aimAt : null),
        far = V.U * 0.7;
      if (!to)
        for (const f of V.flies) {
          const d = f.dead || f.still ? 1e9 : Math.hypot(f.x - face.x, f.y - face.y) * (f.special ? 0.25 : 1);
          if (d < far) {
            far = d;
            to = f;
          }
        }
      const m = to ? Math.max(V.U * 0.1, Math.hypot(to.x - face.x, to.y - face.y)) : 1;
      q.look = to ? { x: (to.x - face.x) / m, y: (to.y - face.y) / m } : { x: 0, y: 0 };
    }
    if (q.puffT > 0) q.puffT -= dt;
    q.sqv -= (q.sq * 190 + q.sqv * 9) * Math.min(dt, 0.033);
    q.sq += q.sqv * Math.min(dt, 0.033);
    if (q.hop || q.hopv) {
      q.hopv -= V.U * 4.6 * dt;
      q.hop += q.hopv * dt;
      if (q.hop <= 0) {
        q.hop = q.hopv = 0;
        q.sqv = 5;
        V.ripple(q.x, q.y + q.size * 0.1, q.size * 0.9);
      }
    }
  }
  const FRAME = q => {
    if (q.shut || q.bye > 0.9) return 'shut';
    if (q.puffT > 0) return q.puffT > 0.34 || q.puffT < 0.1 ? 'sings1' : 'sings';
    if (q.blink > 0.7) return 'shut';
    if (q.blink > 0.2 || q.low) return 'low';
    const { x, y } = q.look;
    return Math.abs(x) > 0.45 && Math.abs(x) > Math.abs(y) * 0.7 ? (x < 0 ? 'left' : 'right') : y < -0.55 ? 'up' : y > 0.5 ? 'down' : 'rest';
  };
  // Whatever it is doing, it is one of nine pictures, and each of them is cut once to its size and stamped.
  const paper = () => !!TE.sheets && TE.sheets.has('gild');
  function piece(c, id, frame, x, y, z, kx, ky, px) {
    const s = TE.sheets.cut(id, px, frame, 100),
      cv = TE.light.lit(s.key, s.cv, 'near', 1, 1, { paper: clamp(x / V.W) }),
      k = z / px;
    c.drawImage(cv, x + s.x * k * kx, y + s.y * k * ky, cv.width * k * kx, cv.height * k * ky);
  }
  // o: { z, up: how much of it is out of the water, moss, leaves: how many of them are there, in thousandths of the wreath }
  function paint(c, o = {}) {
    const q = me,
      x = q.x,
      y = q.y - q.hop,
      z = q.size * (o.z || 1),
      s = q.sq + (V.calm ? 0 : Math.sin(V.t * 1.5) * 0.055),
      kx = 1 + s * 0.07,
      ky = 1 - s * 0.11,
      px = Math.max(8, Math.round(q.size * V.dpr)),
      up = o.up === undefined ? 1 : o.up,
      moss = o.moss === undefined ? 1 : o.moss;
    if (!paper()) return plain(c, x, y, z, s, up, moss);
    if (moss > 0) piece(c, 'gild.moss', 0, x, q.y, z * moss, 1, 1, px);
    c.save();
    if (up < 1) {
      c.beginPath();
      c.rect(x - z * 2, y - z * 2, z * 4, z * 2.12);
      c.clip();
    }
    const down = (1 - up) * z * 1.3,
      nx = x + z * 0.01 * kx,
      ny = y + down - z * 0.7 * ky;
    if (o.leaves === undefined) piece(c, 'gild.halo', 0, nx, ny, z, kx, ky, px);
    else if (o.leaves > 0) wreath(c, nx, ny, z, o.leaves);
    piece(c, 'gild', FRAME(q), x, y + down, z, kx, ky, px);
    c.restore();
  }
  // The leaves open from both sides at once, and meet at the top.
  function wreath(c, x, y, z, k) {
    const D = TE.sheetTable.data.gild.wreath,
      n = D.length,
      u = z / 100;
    D.forEach(([lx, ly, a, size, coat], i) => {
      const t = ramp(k, (0.72 * Math.min(i, n - 1 - i)) / (n / 2), (0.72 * Math.min(i, n - 1 - i)) / (n / 2) + 0.28);
      if (t > 0) TE.sheets.draw(c, 'gild.leaf', x + lx * u, y + ly * u, z * size * past(t), { units: 100, turn: (a * Math.PI) / 180, frame: coat, grow: 1, z: 'near', u: x / V.W });
    });
  }
  // The same frog as it was painted before there was any paper. It has a leaf to sit on, and that will do.
  function plain(c, x, y, z, s, up, moss) {
    if (moss > 0) TE.backdrop.pad(c, x, me.y, z * 0.86 * moss, null, { notch: 2 });
    if (up <= 0) return;
    c.save();
    if (up < 1) {
      c.beginPath();
      c.rect(x - z * 2, y - z * 2, z * 4, z * 2.05);
      c.clip();
    }
    const shut = me.shut || me.bye > 0.9 || me.puffT > 0.1;
    drawToad(c, 'golden', x, y + (1 - up) * z * 1.1, z, { look: me.look, blink: shut ? 1 : Math.round(me.blink * 5) / 5, puff: me.puffT > 0 ? 0.6 : 0, squash: s, t: V.t }, V.dpr, 'near', V.sideOf({ x }));
    c.restore();
  }
  function sing(level = 1, great) {
    sang = V.t;
    me.puffT = 0.62;
    me.sqv += 4;
    if (level) A.sfx(great ? 'greatvoice' : 'ribbit', { id: 'golden', pan: pan(me.x), v: level, deg: 0 });
  }

  /* ---------- a hundred of them become one ---------- */
  // A cushion of moss comes up, and they sit down on it, from where they were sitting, and the others from the edges of the pond. They sit on each
  // other's shoulders until all of them together have the shape of one large frog. Then they shut their eyes, and go under. For a moment there is only
  // their light. What comes up in it has its eyes shut as well, and a wreath opens behind its head, leaf by leaf. It opens its eyes, and says four taps.
  // The next hundred sit down round it and go under, and it is a little larger.
  let show = null,
    due = null; // what has been made and has not been seen yet: { from, to, n, t }
  const FIRST = { come: 1.8, shut: 2.05, under: [2.35, 2.8], rise: [3.1, 3.9], leaves: [3.7, 4.6], open: 4.7, sing: 4.95, end: 5.8 },
    NEXT = { come: 1.45, shut: 1.55, under: [1.7, 2.1], swell: [2.1, 2.45], open: 2.6, sing: 2.75, end: 3.5 },
    CALM = { come: 0, shut: 0, under: [0, 0.3], rise: [0.25, 0.7], open: 0.85, end: 1 },
    // the shape of it: how many in each row, from the water up, and how far out they sit
    ROWS = [[8, 0.86], [8, 0.8], [7, 0.72], [7, 0.62], [6, 0.52], [5, 0.41], [5, 0.36]],
    MANY = ROWS.reduce((n, r) => n + r[0], 0);
  // Who sits where in it: the row, which one in the row, how many there are, and how far out.
  function seatIn(i) {
    let row = 0;
    while (i >= ROWS[row][0]) i -= ROWS[row++][0];
    return [row, i, ...ROWS[row]];
  }
  const blocked = () => ['pond', 'giants', 'glass', 'powers', 'acts', 'box', 'nest'].some(k => V.stage[k] && V.stage[k]()),
    gone = () => V.only || V.egg || V.leaving || root.document.hidden || !!(TE.finale && TE.finale.on);
  V.stage.gild = () => !!show || !!due;
  const past34 = n => Math.min(n, 34);
  // How many small ones there are to be seen, and where: until it begins, all of those who are about to go.
  const many = () => past34(S().golden + (due && !show ? due.n : 0));
  function begin() {
    const { from, to, n } = due,
      left = past34(S().golden),
      first = !from,
      T = V.calm ? CALM : first ? FIRST : NEXT,
      was = past34(S().golden + n),
      U = V.U,
      list = [];
    due = null;
    // where they are sitting now, before anybody moves over
    const old = Array.from({ length: was }, (_, i) => V.goldAt(i));
    show = { t: 0, was: 0, T, from, to, first, list, stay: [], rate: 1, heard: -9, old: seat };
    settle(first ? to : from);
    measure();
    const { x, y, size: z } = me,
      s = U * 0.058;
    // whoever is left over only moves over a little
    for (let i = 0; i < left; i++) show.stay.push(old[i]);
    for (let i = 0; i < (V.calm ? was - left : MANY); i++) {
      const a = old[left + i],
        side = Math.random() < 0.5 ? -1 : 1,
        at = a || (Math.random() < 0.72 ? [side < 0 ? -s : V.W + s, V.waterY(rnd(0.03, 0.42)), s] : [rnd(0.1, 0.95) * V.W, V.hz * V.H, s * 0.7]),
        [row, k, per, wide] = seatIn(i),
        // round somebody who is there already they only sit in front
        bow = ((i + 0.5) / MANY) * Math.PI,
        out = [1.28, 1.1, 0.94][i % 3],
        tx = V.calm ? at[0] : first ? x + (per > 1 ? (k / (per - 1)) * 2 - 1 : 0) * wide * z : clamp(x + Math.cos(bow) * z * out, s * 0.6, V.W - s * 0.6),
        ty = V.calm ? at[1] : first ? y + z * (0.1 - row * 0.118) : y + Math.sin(bow) * z * out * 0.22,
        d = clamp(Math.hypot(tx - at[0], ty - at[1]) / (U * 0.75), 0.4, 1.15),
        when = first ? lerp(0.35, T.come, (row + Math.random()) / ROWS.length) : lerp(d, T.come, Math.random());
      list.push({ x0: at[0], y0: at[1], z0: at[2], x: tx, y: ty, z: V.calm ? at[2] : s, v: V.calm || !first ? V.depthOf(ty) : me.v + 0.001 * (ROWS.length - row), d, at: V.calm ? 0 : Math.max(0, when - d), hops: Math.max(1, Math.round(d * 3.4)), i, on: V.calm, under: V.calm ? 0 : rnd(0, 0.45) });
    }
    if (!V.calm) {
      A.duck(0.3, T.open, 0.3, 0.8);
      A.sfx('gilt', { deg: 0, pan: pan(x) });
    }
  }
  const just = at => show.was < at && show.t >= at;
  // It sits there. For whoever wants to say something about it, and has waited.
  function tell(e) {
    e.told = true;
    TE.game.emit('gildDown', { lv: e.to, first: !e.from });
  }
  function sit(e) {
    settle(e.to);
    measure();
    Object.assign(me, { shut: false, low: false });
    tell(e);
  }
  function done() {
    const e = show;
    show = null;
    if (V.lookAt === eye) V.lookAt = null;
    if (lv !== e.to) sit(e);
    else if (!e.told) tell(e);
    Object.assign(me, { shut: false, low: false });
  }
  // Nobody is looking, or something else is on: whatever is to come has been.
  function over() {
    if (show) done();
    if (due) sit(due);
    due = null;
  }
  const eye = { x: 0, y: 0 };
  function step(dt) {
    if (due && !show) {
      if (gone()) return over();
      due.t += dt;
      if (blocked()) return void (due.t > 9 && over()); // it cannot be seen just now, so it is simply there
      begin();
    }
    if (!show) return;
    if (gone()) return over();
    const s = show,
      T = s.T,
      { x, y, size: z } = me;
    s.was = s.t;
    s.t += dt * s.rate;
    V.busyBank = V.t + 0.1;
    if (!V.calm) {
      Object.assign(eye, { x, y: y - z * (s.t > T.under[1] ? 0.7 : 0) });
      V.lookAt = eye;
    }
    let landed = 0;
    for (const o of s.list)
      if (!o.on && s.t >= o.at + o.d) {
        o.on = true;
        landed++;
        V.ripple(o.x, o.y, o.z * 0.5);
      }
    if (landed && V.t - s.heard > 0.09) {
      s.heard = V.t;
      s.n = (s.n || 0) + 1;
      A.sfx('gilt', { deg: s.n % 5, level: 0.5, pan: pan(x) });
    }
    if (just(T.shut)) me.shut = true;
    if (just(T.under[0])) {
      if (!V.calm) A.sfx('allunder', {});
      for (let i = 0; i < 3; i++) V.after(i * 0.13, () => V.ripple(x, y + z * 0.06, z * (0.5 + i * 0.4)));
    }
    if (T.rise) {
      if (just(T.rise[0])) {
        if (!V.calm) A.sfx('surface', {});
        for (let i = 0; i < 4; i++) V.after(i * 0.16, () => V.ripple(x, y + z * 0.08, z * (0.6 + i * 0.35)));
      }
      if (just(T.rise[1]) && !V.calm) me.sqv = 7;
    }
    if (T.swell && just(T.swell[0])) {
      const was = me.size;
      settle(s.to);
      measure();
      s.k = was / me.size;
      me.sqv = -6;
      A.sfx('surface', {});
      for (let i = 0; i < 3; i++) V.after(i * 0.14, () => V.ripple(x, y + z * 0.08, z * (0.8 + i * 0.35)));
    }
    if (just(T.open)) {
      me.shut = false;
      me.low = true;
      me.look = { x: 0, y: 0 };
      me.thinkIn = 0.9;
      V.after(0.18, () => (me.low = false));
    }
    if (T.sing && just(T.sing)) {
      sing(1, true);
      V.stir(0.5, y);
      for (const o of [V.hero, ...V.toads]) V.after(0.1 + Math.hypot(o.x - x, o.y - y) / V.U / 2.4, () => V.hop(o, 0.6));
      for (let i = 0; i < 3; i++) V.after(i * 0.16, () => V.ripple(x, y + z * 0.08, z * (0.9 + i * 0.4)));
      tell(s);
    }
    if (s.t >= T.end) done();
  }
  // One of the small ones, on its way, or sitting there, or going under.
  function little(c, o, s) {
    const T = s.T,
      k = ramp(s.t, o.at, o.at + o.d),
      e = k < 1 ? k : 1,
      a = V.calm ? 0 : Math.abs(Math.sin(e * o.hops * Math.PI)) * V.U * 0.04 * (k > 0 && k < 1 ? 1 : 0),
      x = lerp(o.x0, o.x, e),
      y = lerp(o.y0, o.y, e),
      z = lerp(o.z0, o.z, e),
      heap = s.first && !V.calm,
      gone = heap ? ramp(s.t, ...T.under) : ramp(s.t, lerp(T.under[0], T.under[1], o.under), lerp(T.under[0], T.under[1], o.under + 0.55)),
      wet = heap ? me.y + me.size * 0.13 : y + z * 0.06, // where the water is
      down = heap ? soft(gone) * me.size * 1.2 : soft(gone) * z * 1.15;
    if (gone >= 1 || y - z + down > wet) return;
    c.save();
    if (gone > 0) {
      c.beginPath();
      c.rect(x - z * 2, wet - me.size * 2, z * 4, me.size * 2);
      c.clip();
    }
    const dx = clamp((me.x - x) / (V.U * 0.1), -1, 1);
    drawToad(c, 'golden', x, y - a + down, z, { look: { x: k < 1 ? dx * 0.7 : 0, y: 0.1 }, blink: s.t > T.shut - 0.06 * (o.i % 4) ? 1 : 0, sits: o.i }, V.dpr, 'near', V.sideOf({ x }));
    c.restore();
  }
  // How far whoever stays has got on his way to where he sits from now on.
  const moving = i => {
    if (!show || !show.first || !show.stay[i]) return null;
    const a = show.stay[i],
      b = slots && slots[i],
      t = 0.2 + (i % 7) * 0.12,
      k = V.calm ? 1 : ramp(show.t, t, t + 0.7);
    if (!b) return [...a, V.depthOf(a[1])];
    if (k >= 1) return b;
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.abs(Math.sin(k * 2 * Math.PI)) * V.U * 0.035, a[2], lerp(V.depthOf(a[1]), b[3], k)];
  };

  /* ---------- hooks ---------- */
  V.join('step', dt => {
    if (!TE.game) return;
    if (game !== TE.game) {
      game = TE.game;
      show = due = null;
      Object.assign(me, { shut: false, low: false, hop: 0, hopv: 0, sq: 0, sqv: 0 });
      settle(S().gild ? S().gild.lv : 0);
      game.on('gilded', p => {
        if (game !== TE.game) return;
        if (due) Object.assign(due, { to: p.lv, n: due.n + p.n });
        else due = { from: show ? show.to : lv, to: p.lv, n: p.n, t: 0 };
        if (gone()) over();
      });
    }
    if (paperWanted()) TE.sheets.want('gild');
    if (lv) measure();
    if (V.only || V.egg) return void ((show || due) && over());
    if (lv) live(dt);
    step(dt);
  });
  // The sheet comes as soon as there is one, or as soon as there is going to be one.
  const paperWanted = () => TE.sheets && TE.sheets.any && !TE.sheets.has('gild') && (lv > 0 || due || S().golden >= TE.data.GOLD.need * 0.8);
  if (TE.sheets && TE.sheets.soon) TE.sheets.soon(save => (save && save.gild && save.gild.lv ? ['gild'] : []));
  if (root.document) root.document.addEventListener('visibilitychange', () => root.document.hidden && TE.game && (show || due) && over());
  V.join('among', () => {
    if (show) {
      const s = show,
        T = s.T,
        list = s.list.map(o => ({ v: lerp(V.depthOf(o.y0), o.v, ramp(s.t, o.at, o.at + o.d)), draw: c => little(c, o, s) }));
      if (s.first) {
        const o = { up: soft(ramp(s.t, ...T.rise)), moss: eOut(V.calm ? ramp(s.t, ...T.rise) : ramp(s.t, 0, 0.6)), leaves: T.leaves ? ramp(s.t, ...T.leaves) : undefined };
        if (o.moss > 0) list.push({ v: me.v, draw: c => paint(c, o.leaves >= 1 ? { ...o, leaves: undefined } : o) });
      } else list.push({ v: me.v, draw: c => paint(c, { z: s.k ? lerp(s.k, 1, past(ramp(s.t, ...T.swell))) : 1 }) });
      return list;
    }
    return lv ? [{ v: me.v, draw: c => paint(c) }] : [];
  });
  // Its throat goes with the song when it is the turn of the golden ones.
  const croaks = V.puffUp;
  V.puffUp = (id, dur, power) => {
    croaks(id, dur, power);
    if (id === 'golden' && lv && !show && V.t - sang > 1.2) sing(0);
  };

  TE.gild = {
    // the light it sits in, for the one who paints the light on the water: [x, y, size], or nothing
    light() {
      if (V.only || V.egg || !lv || !seat) return null;
      const T = show && show.first && show.T,
        k = T ? soft(ramp(show.t, T.under[0], T.rise[1])) : 1;
      return k > 0 ? [me.x, me.y, me.size * 1.12 * k] : null;
    },
    small: i => moving(i) || small(i),
    // it is there, without any story. For the tests
    put(n) {
      settle(n);
      measure();
      return seat;
    },
    many,
    hides,
    get key() {
      return seat && here() ? [seat.x, seat.y, seat.z].map(Math.round).join() : '';
    },
    get at() {
      return seat && here() ? me : null;
    },
    // is it just there? And: somebody has touched it
    hit(x, y) {
      const dx = Math.abs(x - me.x) / me.size,
        up = (me.y - y) / me.size;
      return here() && up > -0.14 && (up < 0.35 ? dx < 0.92 : (dx / 0.78) ** 2 + ((up - 0.7) / 0.47) ** 2 < 1 || dx < 0.6 && up < 0.7);
    },
    touch(x, y, shy) {
      if (show) return void (show.rate = 3);
      me.aimAt = { x, y };
      me.aimT = V.t + 1.6;
      me.thinkIn = 0;
      if (shy) return void (me.blinkT = 0.3);
      if (V.calm) me.sqv += 4;
      else if (!me.hop) me.hopv = V.U * 0.5;
      sing(0.8);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
