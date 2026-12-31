/* Toadal Eclipse: two odd flies that belong together.
   The rules are in core.js and the jokes are in data.js. This is how you find out about it: a thread of silk that hangs between two of
   them, Susan, who will fetch you one if you tap her, and the moment they meet, when they act out what the two of them have made.
   Afterwards the same little picture is in the field guide. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    X = TE.data,
    { oval, line, TAU } = TE.draw,
    { drawFly } = TE.flies;
  const INK = '#1d2630',
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    eOut = t => 1 - Math.pow(1 - t, 3),
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t)),
    // from 0 to 1, starting at a and taking d; and up in the air and down again
    ease = (t, a, d) => {
      const k = clamp((t - a) / d, 0, 1);
      return k * k * (3 - 2 * k);
    },
    arc = (k, h) => -Math.sin(clamp(k, 0, 1) * Math.PI) * h;
  const P = { threads: [], arms: [], next: [], now: null };
  let g = null,
    S = null;
  const quiet = () => V.only || V.egg || V.leaving || (TE.finale && TE.finale.on),
    sfx = (n, o) => TE.audio.sfx('pairs', { ...o, n }); // all the noises in here go by one name

  /* ---------- silk ---------- */
  // When one of two that belong together is with Susan, or has only just gone down, a thread hangs between it and the other.
  // Nobody says what it is for.
  function around() {
    const at = {};
    for (const f of V.flies) if (f.uid && !f.dead && !f.leaving) at[f.type] = { x: f.x, y: f.y + f.size * 0.12, sky: true };
    for (const e of g.lately()) at[e.type] = { mouth: true, left: X.TOGETHER - (S.life.secs - e.at) };
    for (const w of V.webAt || []) if (S.web[w.i]) at[S.web[w.i].type] = { x: w.x, y: w.y - w.r * 0.8 };
    return at;
  }
  function stepSilk(dt) {
    const at = S.flags.susan && !quiet() && (S.web.length || g.lately().length) ? around() : null,
      m = at && V.mouthOf(V.hero);
    for (const p of X.PAIRS) {
      let t = P.threads.find(q => q.p === p && !q.cut);
      const a = at && at[p.a],
        b = at && at[p.b];
      if (!a || !b || (a.sky && b.sky) || (a.mouth && b.mouth)) {
        if (t) t.cut = 0.001;
        continue;
      }
      // it is paid out from Susan's end, or from yours
      const [from, to] = a.sky || (a.mouth && !b.sky) ? [b, a] : [a, b],
        A = from.mouth ? m : from,
        B = to.mouth ? m : to;
      if (!t) {
        if (P.threads.length > 5) continue;
        t = { p, t: 0, ax: A.x, ay: A.y, bx: B.x, by: B.y, vx: 0, vy: 0 };
        t.mx = (A.x + B.x) / 2;
        t.my = (A.y + B.y) / 2;
        P.threads.push(t);
        sfx('silk', { pan: -0.5 });
        if (TE.main.once('silk')) TE.main.voice('Susan has hung a thread between two of them. She has not said why.', { p: 3 });
      }
      const k = 1 - Math.exp(-dt * 22);
      t.ax += (A.x - t.ax) * k;
      t.ay += (A.y - t.ay) * k;
      t.bx += (B.x - t.bx) * k;
      t.by += (B.y - t.by) * k;
      t.left = Math.min(from.left || 99, to.left || 99);
    }
    for (const t of P.threads) {
      t.t += dt;
      if (t.cut) t.cut += dt;
      // the middle of it has a weight of its own, and is always a little late
      const d = Math.hypot(t.bx - t.ax, t.by - t.ay) / V.U,
        gx = (t.ax + t.bx) / 2,
        gy = (t.ay + t.by) / 2 + V.U * clamp(0.12 - d * 0.1, 0.03, 0.12),
        n = Math.ceil(dt / 0.012);
      for (let i = 0; i < n; i++) {
        t.vx += ((gx - t.mx) * 130 - t.vx * 9) * (dt / n);
        t.vy += ((gy - t.my) * 130 - t.vy * 9) * (dt / n);
        t.mx += (t.vx * dt) / n;
        t.my += (t.vy * dt) / n;
      }
    }
    P.threads = P.threads.filter(t => !(t.cut > 0.4));
  }
  const bend = (ax, ay, cx, cy, bx, by, k) => {
    const u = 1 - k;
    return [u * u * ax + 2 * u * k * cx + k * k * bx, u * u * ay + 2 * u * k * cy + k * k * by];
  };
  function strand(c, U, pts) {
    if (TE.paperSusan.strand(c, U, pts)) return;
    c.beginPath();
    for (const [ax, ay, cx, cy, bx, by] of pts) {
      c.moveTo(ax, ay);
      c.quadraticCurveTo(cx, cy, bx, by);
    }
    c.lineCap = 'round';
    c.lineWidth = Math.max(3, U * 0.0075);
    c.strokeStyle = 'rgba(13,58,53,.16)';
    c.stroke();
    c.lineWidth = Math.max(1.3, U * 0.003);
    c.strokeStyle = 'rgba(255,255,255,.78)';
    c.stroke();
  }
  function drawSilk(c, U) {
    for (const t of P.threads) {
      const shy = V.calm ? 0 : U * 0.0022 * (1 + 3 * Math.exp(-t.t * 3)),
        cx = 2 * t.mx - (t.ax + t.bx) / 2 + Math.sin(V.t * 27) * shy,
        cy = 2 * t.my - (t.ay + t.by) / 2 + Math.sin(V.t * 33 + 1) * shy,
        fade = clamp((t.left || 99) / 2.5, 0, 1);
      if (t.cut) {
        // it parts in the middle, and each half swings home
        const k = clamp(t.cut / 0.4, 0, 1),
          [x, y] = bend(t.ax, t.ay, cx, cy, t.bx, t.by, 0.5),
          half = (ax, ay) => {
            const ex = lerp(x, ax, k * k),
              ey = lerp(y, ay + U * 0.05, k * k) + U * 0.05 * k;
            return [ax, ay, lerp(ax, ex, 0.4), Math.max(ay, ey) + U * 0.02, ex, ey];
          };
        c.globalAlpha = (1 - k) * fade;
        strand(c, U, [half(t.ax, t.ay), half(t.bx, t.by)]);
        c.globalAlpha = 1;
        continue;
      }
      const k = eOut(clamp(t.t / 0.3, 0, 1)),
        [bx, by] = bend(t.ax, t.ay, cx, cy, t.bx, t.by, k);
      c.globalAlpha = fade;
      strand(c, U, [[t.ax, t.ay, lerp(t.ax, cx, k), lerp(t.ay, cy, k), bx, by]]);
      // a little dew on it
      if (TE.paperSusan.dew(c, U, q => bend(t.ax, t.ay, cx, cy, t.bx, t.by, q), k, t.t, V.calm)) { c.globalAlpha = 1; continue; }
      c.beginPath();
      for (const q of [0.24, 0.43, 0.6, 0.81])
        if (q < k) {
          const [x, y] = bend(t.ax, t.ay, cx, cy, t.bx, t.by, q);
          c.moveTo(x + U * 0.004, y + U * 0.003);
          c.arc(x, y + U * 0.003, U * 0.004, 0, TAU);
        }
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.fill();
      // and now and then the light runs along it
      const p = ((t.t + 1.5) % 2.4) / 0.6;
      if (p < 1 && !V.calm) {
        const [x, y] = bend(t.ax, t.ay, cx, cy, t.bx, t.by, p);
        oval(c, x, y, U * 0.011, U * 0.011);
        c.fillStyle = 'rgba(255,250,214,.35)';
        c.fill();
        oval(c, x, y, U * 0.0055, U * 0.0055);
        c.fillStyle = '#fffbe2';
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  /* ---------- Susan's long arm ---------- */
  // Tap her while something odd is about, and she throws a line, winds it up and hauls it in. She does the same, unasked, for
  // the ones that you miss. A fly under your finger is still yours: that tap catches it as well.
  const THROW = 0.12,
    WIND = 0.28,
    HAUL = 0.22;
  function ask() {
    if (!S.flags.susan || quiet()) return false;
    // the one that would be gone first
    const busy = f => P.arms.some(a => a.uid === f.uid),
      [f] = V.flies.filter(f => f.uid && !f.dead && !f.leaving && !f.held && !busy(f)).sort((a, b) => (a.left || 1) - (b.left || 1));
    if (!f) return false;
    if (S.web.length + P.arms.filter(a => !a.parcel && !a.miss).length >= g.derived.webSlots) {
      sfx('no');
      P.shrug = 0.5;
      if (TE.main.once('hands')) TE.main.voice('Susan has her hands full. All eight of them.', { p: 3 });
      return true;
    }
    S.quiet = 0;
    P.arms.push({ uid: f.uid, f, type: f.type, t: 0, x: f.x, y: f.y, size: f.size, asked: true });
    sfx('cast', { pan: -0.4 });
    return true;
  }
  // She mentions it once, when you have known each other for a while and there is something for her to get.
  function offer(dt) {
    if ((P.look = (P.look || 0) - dt) > 0) return;
    P.look = 1;
    const F = S.flags;
    if (!F.susan || F.b_fetch || F.b_offer || S.life.specials < 8 || S.web.length >= g.derived.webSlots || V.whip || quiet()) return;
    // it has been here for a second, and will be for a while
    const f = V.flies.find(f => f.uid && !f.dead && !f.leaving && !f.held && (1 - f.left) * f.life > 1 && f.left * f.life > 7);
    if (f && TE.main.voice('Susan says that she could get that one, if you tapped her.', { p: 2, need: 1 })) TE.main.once('offer');
  }
  // The rules have given it to her, because you asked or because its time was up.
  function wrapped(p) {
    let a = P.arms.find(a => a.uid === p.uid);
    if (!a) {
      const f = V.flies.find(f => f.uid === p.uid && !f.dead);
      if (!f || quiet() || P.arms.length > 3) return;
      f.held = true; // it stays where it is until she gets there
      P.arms.push((a = { uid: p.uid, f, type: f.type, t: 0, x: f.x, y: f.y, size: f.size }));
      sfx('cast', { pan: -0.4 });
    }
    a.parcel = p.parcel;
    V.wrapping.add(p.parcel);
  }
  function stepArms(dt) {
    const J = V.jig;
    for (const a of P.arms) {
      const was = a.t;
      a.t += dt;
      if (a.f && a.t < THROW) {
        a.x = a.f.x;
        a.y = a.f.y;
      }
      if (was < THROW && a.t >= THROW) {
        // you may have got there first, and then there is nothing on the line
        if (!a.parcel && (a.f.dead || a.f.held || !g.fetch(a.uid))) a.miss = true;
        else {
          a.f.held = false;
          a.f.dead = true;
          a.rot = a.f.rot || 0;
          sfx('wind', { pan: -0.3 });
          if (a.asked && TE.main.once('fetch')) TE.main.voice('Susan has got it.', { p: 3 });
        }
        a.f = null;
      }
      const end = THROW + WIND + HAUL;
      if (!a.miss && was < end && a.t >= end) {
        a.done = true;
        V.wrapping.delete(a.parcel);
        const s = slot(a);
        J.vy = (J.vy || 0) + 0.5;
        if (s) {
          V.burst(s[0], s[1], 5, ['#ffffff', '#e8fbf2'], 0.5);
          sfx('home', { pan: -0.7 });
        }
      }
      if (a.miss && a.t > THROW + 0.16) a.done = true;
    }
    P.arms = P.arms.filter(a => !a.done);
    // Susan, on a spring. She leans towards what she is doing and jumps when it lands.
    const a = P.arms[P.arms.length - 1],
      busy = a && !a.miss,
      s = V.susanAt || [0, 0],
      f = V.flies.find(f => f.uid && !f.dead && !f.leaving),
      see = a || f,
      d = see ? Math.hypot(see.x - s[0], see.y - s[1]) || 1 : 1,
      pull = busy ? ((a.x - s[0]) / d) * (a.t < THROW ? 0.014 : -0.008) : 0,
      gx = pull + (busy && a.t > THROW && a.t < THROW + WIND && !V.calm ? Math.sin(V.t * 70) * 0.0022 : 0),
      n = Math.ceil(dt / 0.012);
    if (P.shrug > 0) P.shrug -= dt;
    for (let i = 0; i < n; i++) {
      J.vx = (J.vx || 0) + ((gx - J.x) * 420 - (J.vx || 0) * 16) * (dt / n);
      J.vy = (J.vy || 0) + (-J.y * 300 - (J.vy || 0) * 11) * (dt / n);
      J.x += (J.vx * dt) / n;
      J.y += (J.vy * dt) / n;
    }
    if (P.shrug > 0 && !V.calm) J.x += Math.sin(P.shrug * 40) * 0.0016;
    const k = 1 - Math.exp(-dt * 9);
    J.lx += ((see ? (see.x - s[0]) / d : 0) - J.lx) * k;
    J.ly += ((see ? (see.y - s[1]) / d : 0) - J.ly) * k;
  }
  const slot = a => {
    const i = S.web.indexOf(a.parcel);
    return i < 0 || !V.slotAt ? null : V.slotAt(i);
  };
  function drawArms(c, U) {
    for (const a of P.arms) {
      const s = V.susanAt;
      if (!s) return;
      const home = slot(a) || s,
        k1 = eOut(clamp(a.t / THROW, 0, 1)),
        back = a.miss ? clamp((a.t - THROW) / 0.16, 0, 1) : 0,
        w = clamp((a.t - THROW) / WIND, 0, 1),
        h = Math.pow(clamp((a.t - THROW - WIND) / HAUL, 0, 1), 2),
        out = k1 * (1 - back),
        x = lerp(a.x, home[0], h),
        y = lerp(a.y + U * 0.012 * w, home[1], h) - Math.sin(h * Math.PI) * U * 0.02,
        ex = lerp(s[0], x, out),
        ey = lerp(s[1], y, out),
        slack = a.miss ? U * 0.05 * back : a.t < THROW ? U * 0.03 * (1 - k1) : U * 0.004;
      strand(c, U, [[s[0], s[1], (s[0] + ex) / 2, (s[1] + ey) / 2 + slack, ex, ey]]);
      if (a.miss || a.t < THROW) {
        // the end of the line, with a loop in it
        c.beginPath();
        c.arc(ex, ey, U * 0.009, 0, TAU);
        c.lineWidth = Math.max(1.2, U * 0.003);
        c.stroke();
        continue;
      }
      const r = lerp(a.size * 0.56, U * 0.03, h),
        k = V.calm ? 0 : 1,
        turn = a.rot * (1 - w) + k * Math.sin(w * Math.PI * 3) * 0.35 * (1 - h);
      bundle(c, a.type, x + k * Math.sin(V.t * 60) * U * 0.002 * (1 - w), y, r, w, turn);
    }
  }
  // Something odd with so much silk round it: four turns, and then it is a parcel.
  function bundle(c, id, x, y, r, w, rot) {
    if (TE.paperSusan.bundle(c, id, x, y, r, w, rot)) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    drawFly(c, id, 0, 0, r * 1.95, V.t, 0, 0.1 + 0.5 * (1 - w) * (0.5 + 0.5 * Math.sin(V.t * 55)));
    if (w > 0.35) {
      oval(c, 0, 0, r, r * 0.92);
      c.fillStyle = `rgba(248,252,252,${0.42 * clamp((w - 0.35) / 0.65, 0, 1)})`;
      c.fill();
    }
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const k = clamp(w * 4 - i, 0, 1),
        y0 = -r * 0.5 + i * r * 0.36;
      if (k <= 0) continue;
      const [ex, ey] = bend(-r, y0, 0, y0 + r * 0.45, r, y0 - r * 0.05, k);
      c.moveTo(-r, y0);
      c.quadraticCurveTo(lerp(-r, 0, k), lerp(y0, y0 + r * 0.45, k), ex, ey);
    }
    c.lineCap = 'round';
    c.lineWidth = Math.max(1.2, r * 0.1);
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.stroke();
    c.restore();
  }

  /* ---------- what the two of them make ---------- */
  // Little plays, about a second long. A and B draw the two flies; everything is measured in flies, and (0, 0) is the middle.
  const wig = (t, f, k) => Math.sin(t * f) * k;
  function flame(c, x, y, h, t) {
    if (h < 0.03) return;
    const s = Math.sin(t * 11) * 0.25;
    for (const [k, col] of [
      [1, '#ff7a2c'],
      [0.55, '#ffd34a']
    ]) {
      const w = h * 0.42 * k,
        q = h * k;
      c.beginPath();
      c.moveTo(x - w * 0.8, y);
      c.quadraticCurveTo(x - w * 1.2, y - q * 0.5, x + s * q * 0.5, y - q * (1 + 0.14 * Math.sin(t * 17)));
      c.quadraticCurveTo(x + w * 1.2, y - q * 0.5, x + w * 0.8, y);
      c.quadraticCurveTo(x, y + w * 0.6, x - w * 0.8, y);
      if (k === 1) {
        c.lineWidth = 0.07;
        c.lineJoin = 'round';
        c.strokeStyle = INK;
        c.stroke();
      }
      c.fillStyle = col;
      c.fill();
    }
  }
  function box(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    c.lineWidth = 0.05;
    c.strokeStyle = INK;
    c.stroke();
  }
  const dust = (c, x, y, p, r) => {
    if (p <= 0 || p >= 1) return;
    oval(c, x, y, r * (0.5 + p), r * (0.4 + p * 0.8));
    c.fillStyle = `rgba(255,248,226,${0.75 * (1 - p)})`;
    c.fill();
  };
  // What was in the bag. There are a good many of them, so one is painted and the rest are stamps.
  let coin = null;
  TE.lost.on(() => (coin = shade = null));
  function spill(c, x, y, s, r) {
    if (!coin) {
      coin = document.createElement('canvas');
      coin.width = coin.height = 72;
      drawFly(coin.getContext('2d'), 'gold', 36, 36, 46, 0, 0, 0.9);
    }
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.drawImage(coin, -s * 0.78, -s * 0.78, s * 1.56, s * 1.56);
    c.restore();
  }
  const string = (c, x, y) => line(c, [[x, y - 1.2], [x, y]], 0.03, INK);
  // Light from the dance fly, going round the room.
  function specks(c, t, k) {
    c.fillStyle = `rgba(255,255,255,${0.6 * k})`;
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = t * 1.5 + i * 2.4,
        r = 0.72 + (i % 3) * 0.3,
        x = Math.cos(a) * r * 1.25,
        y = Math.sin(a) * r * 0.62 + 0.05;
      c.moveTo(x + 0.05, y);
      c.ellipse(x, y, 0.055, 0.035, a, 0, TAU);
    }
    c.fill();
  }
  // Fast asleep: lids over a fly's eyes, and the usual letters.
  function lids(c, x, y, gap, r, col) {
    for (const d of [-1, 1]) {
      oval(c, x + d * gap, y, r, r);
      c.fillStyle = col;
      c.fill();
      c.lineWidth = 0.03;
      c.strokeStyle = INK;
      c.stroke();
      c.beginPath();
      c.arc(x + d * gap, y - r * 0.15, r * 0.72, 0.35, Math.PI - 0.35);
      c.lineWidth = 0.035;
      c.stroke();
    }
  }
  function zeds(c, x, y, t) {
    c.font = '700 20px "Baloo 2",sans-serif';
    c.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.55 + i / 3) % 1,
        z = 0.011 + p * 0.011;
      c.save();
      c.globalAlpha *= Math.sin(p * Math.PI);
      c.translate(x + p * 0.4 + wig(p, 9, 0.04), y - p * 0.55);
      c.scale(z, z);
      c.lineWidth = 5;
      c.lineJoin = 'round';
      c.strokeStyle = '#0d3a35';
      c.strokeText('z', 0, 0);
      c.fillStyle = '#fff6d6';
      c.fillText('z', 0, 0);
      c.restore();
    }
  }
  const PLAYS = {
    // It has moved in on the roof, and everybody is delighted.
    onfire(c, t, A, B) {
      const k = ease(t, 0.02, 0.26),
        y = 0.2;
      A(lerp(-0.34, 0, k), lerp(0, y, k), { r: wig(t, 9, 0.05 * k), s: 1 + 0.1 * k });
      for (const i of [-2, 2, -1, 1, 0]) {
        const e = Math.abs(i);
        flame(c, i * 0.15, y - 0.4 + e * 0.15, (0.46 - e * 0.08) * ease(t, 0.2 + e * 0.06, 0.16), t + i * 1.7);
      }
      B(lerp(0.34, 0, k), lerp(0, y - 0.66, k) + arc(k, 0.3), { s: 0.78, r: wig(t, 9, 0.12) });
    },
    // Up, over, and down on the wrong side, like always.
    toast(c, t, A, B) {
      const up = clamp(t / 0.52, 0, 1),
        flat = Math.abs(ring(t - 0.52, 0.34, 26, 8)),
        k = ease(t, 0.5, 0.2);
      if (k) {
        oval(c, -0.14, 0.5, 0.72 * k, 0.11 * k);
        c.fillStyle = '#ffe06b';
        c.fill();
      }
      B(lerp(0.34, 0.66, ease(t, 0, 0.25)), 0.02 + wig(t, 5, 0.03), { s: 0.86, r: up < 1 ? 0 : -0.2 });
      c.save();
      c.translate(lerp(-0.34, -0.14, up), lerp(0, 0.16, up) + arc(up, 0.95));
      c.rotate(up * Math.PI * 3);
      c.scale(1 + flat, 1 - flat);
      A(0, 0, { flap: up < 1 ? undefined : 0.9, s: 0.92 });
      box(c, -0.46, 0.25, 0.92, 0.25, 0.09, '#c98343');
      box(c, -0.38, 0.29, 0.76, 0.12, 0.05, '#f3c983');
      c.restore();
    },
    // It has been saying so for years.
    dragon(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        blow = ease(t, 0.22, 0.1);
      A(lerp(-0.34, -0.56, k), 0, { r: -0.14 * k + wig(t, 40, 0.02 * blow), s: 1 + 0.25 * k });
      if (blow)
        for (let i = 0; i < 12; i++) {
          const p = (t * 1.7 + i / 12) % 1,
            r = 0.07 + 0.2 * p;
          oval(c, -0.4 + p * 1.5 * blow, -0.02 + Math.sin(i * 2.4 + t * 5) * 0.16 * p - p * 0.06, r, r * 0.85);
          c.globalAlpha *= 1 - p * p * 0.8;
          c.fillStyle = ['#fff0b0', '#ffce3a', '#ff8a3d', '#e0531f'][Math.min(3, Math.floor(p * 4.4))];
          c.fill();
          c.globalAlpha /= 1 - p * p * 0.8;
        }
      B(lerp(0.34, 0.16, k), wig(t, 13, 0.05), { s: 0.62, r: wig(t, 17, 0.2) });
    },
    // On tiptoe, with it over his shoulder. Every second step he stops and listens.
    heist(c, t, A, B) {
      const n = Math.min(7, Math.floor(t * 5)),
        f = clamp(t * 5 - n, 0, 1),
        x = -0.5 + 0.16 * (n + ease(f, 0.05, 0.45)),
        y = arc((f - 0.05) / 0.45, 0.09);
      B(x - 0.3, y - 0.34, { s: 0.84, r: -0.7, flap: 0.95 });
      A(x, y + 0.06, { r: n % 2 ? 0.09 : -0.09, flap: 0.95 });
    },
    // He has got it. He has not got it.
    fingers(c, t, A, B) {
      const k = ease(t, 0, 0.16),
        slip = ease(t, 0.24, 0.12);
      B(lerp(0.34, 0.2, k), -0.06, { r: 0.16 * slip + wig(t, 30, 0.04 * slip), s: 1.05 });
      A(lerp(-0.34, -0.26, k), lerp(0, 0.12, slip), { s: 0.8, r: 0.3 * k - 0.5 * slip });
      for (let i = 0; i < 11; i++) {
        const q = t - 0.27 - i * 0.04;
        if (q < 0) continue;
        const x = 0.42 + (((i * 0.618) % 1) - 0.42) * 1.5 * Math.min(q, 0.55),
          floor = 0.58 + (i % 3) * 0.03,
          up = 1.1 + (i % 4) * 0.35;
        let y = 0.14 - up * q + 3.6 * q * q;
        if (y > floor) y = floor - Math.abs(Math.sin((q - 0.4) * 13)) * 0.12 * Math.exp(-(q - 0.4) * 5);
        spill(c, x, y, 0.32, wig(t, 9 + i, 0.3));
      }
    },
    // Sideways, in small steps, with its chin up.
    dressage(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        bx = lerp(0.34, 0.62, k),
        by = lerp(0, -0.5, k),
        x = lerp(-0.34, wig(t, 5.2, 0.26) - 0.12, k),
        y = 0.22 - Math.abs(wig(t, 10.4, 0.16)),
        r = wig(t, 5.2, 0.2) * k;
      specks(c, t, k);
      string(c, bx, by - 0.3);
      B(bx, by, { s: 0.7 });
      A(x, y, { r, s: 1.1 });
      if (k < 0.6) return;
      c.save();
      c.translate(x, y);
      c.rotate(r - 0.1);
      box(c, -0.12, -0.72, 0.27, 0.27, 0.03, '#23282f');
      box(c, -0.22, -0.48, 0.47, 0.06, 0.03, '#23282f');
      c.restore();
    },
    // One, two, stuck, two.
    robot(c, t, A, B) {
      const n = Math.floor(t * 6.5),
        r = [0, 0.42, 0, -0.42],
        y = [0, -0.12, 0, -0.12],
        k = ease(t, 0, 0.14);
      specks(c, n * 0.24, k * 0.8);
      B(lerp(0.34, 0.42, k), y[(n + 1) % 4] * k, { r: r[(n + 2) % 4] * k, s: 0.92, flap: n % 2 ? 0.2 : 0.8 });
      A(lerp(-0.34, -0.42, k), y[n % 4] * k, { r: r[n % 4] * k, s: 1.08, flap: n % 2 ? 0.8 : 0.2 });
    },
    // Here they come. Nobody has asked where from.
    cavalry(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        x = lerp(0, wig(t, 2.4, 0.16), k),
        y = 0.2 - Math.abs(wig(t, 11, 0.18)) * k,
        r = wig(t, 11, 0.13) * k;
      for (let i = 0; i < 4; i++) {
        const p = (t * 2.6 + i / 4) % 1;
        dust(c, x - 0.42 - p * 0.75, 0.56 - p * 0.14, k > 0.9 ? p : 0, 0.14);
      }
      A(lerp(-0.34, x, k), y * k, { r, s: 1.15 });
      B(lerp(0.34, x - 0.02, k), lerp(0, y - 0.58, k) + arc(k, 0.26), { r: r * 0.6, s: 0.78 });
    },
    // It would like to say that it has only come about the pond.
    george(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        jab = Math.max(0, Math.sin(t * 7.5)) * 0.16 * k,
        x = lerp(-0.34, -0.6, k) + jab,
        x1 = x + 0.1 + 0.78 * k,
        at = (q, h) => [lerp(x + 0.02, x1, q), lerp(0.26, 0.04, q) - h];
      B(lerp(0.34, 0.62, k) + jab * 0.8 + wig(t, 44, 0.012 * k), 0.04 * k, { r: 0.34 * k, s: 1 - 0.12 * k });
      A(x, 0, { s: 1.06, r: 0.08 * k, flap: 0.1 });
      if (k < 0.3) return;
      for (const [w, col] of [
        [0.12, INK],
        [0.06, '#f2ecd2']
      ])
        line(c, [at(-0.24, 0), at(0.4, 0), at(1, 0)], w, col);
      // a red cross on white, so that there is no mistaking him
      const f = q => wig(t * 9 + q * 3, 1, 0.025),
        quad = (a, b, h0, h1, col) => {
          c.beginPath();
          c.moveTo(...at(a, h0 + f(a)));
          c.lineTo(...at(b, h0 + f(b)));
          c.lineTo(...at(b, h1 + f(b)));
          c.lineTo(...at(a, h1 + f(a)));
          c.closePath();
          c.fillStyle = col;
          c.fill();
        };
      quad(0.4, 0.86, 0.03, 0.33, INK);
      quad(0.44, 0.82, 0.065, 0.295, '#fffdf4');
      quad(0.59, 0.67, 0.065, 0.295, '#d8303c');
      quad(0.44, 0.82, 0.15, 0.21, '#d8303c');
    },
    // Round the side of the page, to see who is asking.
    contains(c, t, A, B) {
      const k = ease(t, 0, 0.18),
        out = ease(t, 0.26, 0.12) - ease(t, 0.5, 0.1) + ease(t, 0.74, 0.14);
      B(lerp(0.34, t < 0.62 ? -0.12 : 0.14, k), 0.06 - 0.46 * out, { r: (t < 0.62 ? -0.2 : 0.16) * out, s: 0.92, flap: 0.05 });
      A(lerp(-0.34, 0, k), 0.12 * k, { s: 1.24, r: wig(t, 26, 0.04) * (1 - ease(t, 0.74, 0.3)) });
    },
    // One goes straight. The other goes round, and up at the end.
    arrow(c, t, A, B) {
      const k = ease(t, 0, 0.14),
        u = clamp((t - 0.12) / 0.62, 0, 1),
        x = lerp(-0.34, 0.5, Math.pow(u, 1.5)),
        y = lerp(0, -0.36, k),
        th = lerp(0.1, Math.PI * 0.88, ease(u, 0, 1)),
        at = a => [0.02 + Math.cos(a) * 0.78, -0.12 + Math.sin(a) * 0.72];
      if (u > 0) {
        for (const [w, col] of [
          [0.09, INK],
          [0.045, '#fff6d6']
        ]) {
          c.beginPath();
          c.moveTo(-1.05, y);
          c.lineTo(x + 0.7, y);
          c.moveTo(x + 0.54, y - 0.13);
          c.lineTo(x + 0.72, y);
          c.lineTo(x + 0.54, y + 0.13);
          for (const q of [0, 0.12]) {
            c.moveTo(-1.05 + q, y);
            c.lineTo(-1.15 + q, y - 0.1);
            c.moveTo(-1.05 + q, y);
            c.lineTo(-1.15 + q, y + 0.1);
          }
          c.lineWidth = w;
          c.lineCap = c.lineJoin = 'round';
          c.strokeStyle = col;
          c.stroke();
        }
        // a banana, near enough
        c.beginPath();
        for (let i = 0; i <= 12; i++) {
          const a = lerp(0.1, th, i / 12),
            [bx, by] = at(a);
          c.lineTo(bx, by);
        }
        for (let i = 12; i >= 0; i--) {
          const a = lerp(0.1, th, i / 12),
            [bx, by] = at(a),
            n = Math.sin((i / 12) * Math.PI) * 0.17;
          c.lineTo(bx - Math.cos(a) * n, by - Math.sin(a) * n);
        }
        c.closePath();
        c.lineWidth = 0.08;
        c.lineJoin = 'round';
        c.strokeStyle = INK;
        c.stroke();
        c.fillStyle = '#ffdc52';
        c.fill();
      }
      const [bx, by] = at(th);
      B(lerp(0.34, bx, k), lerp(0, by, k), { s: 0.8, r: (th - 0.1) * 0.35 });
      A(x, y, { s: 0.84, r: 0.12 * k });
    },
    // Another floor. It is only going to take a minute.
    extension(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        d = Math.pow(clamp((t - 0.14) / 0.34, 0, 1), 2),
        hit = ring(t - 0.48, 0.16, 26, 8),
        y = lerp(-1.1, -0.36, d);
      A(lerp(-0.34, -0.2, k), lerp(0, 0.3, k), { sy: 1 - hit, sx: 1 + hit * 0.6 });
      if (t > 0.1) {
        if (d < 1) line(c, [[-0.2, y - 0.36], [0.16, -0.36]], 0.03, INK);
        A(-0.2, y - hit * 0.3, { s: 0.86, r: d < 1 ? wig(t, 14, 0.12) : 0 });
        for (const i of [-1, 1]) dust(c, -0.2 + i * (0.3 + (t - 0.48) * 0.8), -0.02, (t - 0.48) / 0.4, 0.1);
      }
      B(lerp(0.34, 0.6, k), lerp(0, -0.34, k) + wig(t, 5, 0.03), { sx: -1, s: 1.25 });
    },
    // Two up, one across. The rest is paperwork.
    henge(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        d = Math.pow(clamp((t - 0.16) / 0.36, 0, 1), 2),
        hit = ring(t - 0.52, 0.1, 30, 9),
        y = lerp(-0.9, -0.06, d),
        up = ease(t, 0.04, 0.24);
      B(lerp(0.34, 0.76, k), lerp(0, -0.5, k) + wig(t, 5, 0.03), { sx: -1, s: 1.15 });
      line(c, [[-0.8 * up - 0.12, 0.6], [-0.12, 0.57], [0.8 * up - 0.12, 0.6]], 0.09, '#5f9a4a');
      for (const [i, w] of [
        [-0.5, 0.27],
        [0.25, 0.29]
      ])
        if (up > 0.1) box(c, i - w / 2, 0.58 - 0.5 * up, w, 0.5 * up + 0.02, 0.05, '#8d9691');
      if (d < 1 && k === 1) line(c, [[-0.12, y - 0.2], [0.34, -0.52]], 0.03, INK);
      A(lerp(-0.34, -0.12, k), k < 1 ? lerp(0, y, k) : y - hit, { sx: 1 + 0.62 * k, sy: 1 - 0.2 * k - hit * 0.8 });
      for (const i of [-1, 1]) dust(c, -0.12 + i * (0.62 + (t - 0.52) * 0.8), 0.08, (t - 0.52) / 0.4, 0.13);
    },
    // Whatever it touches.
    philosopher(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        au = ease(t, 0.24, 0.4),
        tap = arc((t - 0.12) / 0.2, 0.12);
      B(lerp(0.34, 0.2, k), 0.12 * k, { s: 1.16, gilt: au });
      A(lerp(-0.34, -0.38, k) - tap, lerp(0, -0.24, k), { s: 0.86, r: 0.4 * k });
      for (let i = 0; i < 6; i++) {
        const p = clamp((t - 0.36 - i * 0.09) / 0.42, 0, 1),
          z = Math.sin(p * Math.PI) * 0.14,
          x = 0.2 + Math.cos(i * 2.4) * 0.56,
          y = 0.08 + Math.sin(i * 2.4) * 0.46;
        if (z < 0.01) continue;
        c.beginPath();
        for (let j = 0; j < 8; j++) {
          const a = (j * TAU) / 8,
            r = j % 2 ? z * 0.24 : z;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.closePath();
        c.fillStyle = '#fffbe2';
        c.fill();
      }
    },
    // A debate.
    lords(c, t, A, B) {
      const k = ease(t, 0, 0.24),
        nod = ease(t, 0.3, 0.25),
        b = wig(t, 2.6, 0.02) * nod,
        y = lerp(0, -0.3, k) + 0.05 * nod;
      B(lerp(0.34, 0, k), y, { s: 1.02, sy: 1 + b });
      A(lerp(-0.34, 0, k), lerp(0, 0.3, k), { s: 1.16, sy: 1 - b, flap: 0.95 });
      if (nod < 0.4) return;
      lids(c, 0, y - (8.4 / 40) * 1.02 * (1 + b), (4.4 / 40) * 1.02, 0.125, '#7b4f8c');
      lids(c, 0, lerp(0, 0.3, k), (5.6 / 40) * 1.16, 0.095, '#e6d2a8');
      zeds(c, 0.36, -0.42, t);
    },
    // From the knees down he is a blur. From the knees up he is a gentleman.
    lordofdance(c, t, A, B) {
      const k = ease(t, 0, 0.2),
        n = Math.floor(t * 12);
      specks(c, t * 1.6, k);
      const bx = lerp(0.34, 0.74, k),
        by = lerp(0, -0.54, k);
      string(c, bx, by - 0.27);
      B(bx, by, { s: 0.62 });
      const x = lerp(-0.34, wig(t, 3.4, 0.3) - 0.16, k),
        y = 0.12 * k - Math.abs(wig(t, 19, 0.1)) * k;
      A(x, y, { s: 1.12, flap: 0.95 });
      if (k < 1) return;
      for (const d of [-1, 1]) {
        const on = (n + (d > 0 ? 1 : 0)) % 2,
          q = [x + d * (on ? 0.2 : 0.1), y + (on ? 0.5 : 0.62)];
        line(c, [[x + d * 0.09, y + 0.34], [x + d * (on ? 0.26 : 0.12), y + 0.44], q], 0.05, INK);
        if (!on) line(c, [[q[0] - 0.03, q[1]], [q[0] + d * 0.09, q[1] + 0.01]], 0.07, INK);
      }
    }
  };
  // When each of them is best looked at, for the page and for those who would rather it kept still.
  // And on the page: how large, and how far to the right and down of the middle.
  const STILL = {
    onfire: [0.7, 46, 0, 9],
    toast: [1, 43, -4, 4],
    dragon: [0.8, 32, -2, -4],
    heist: [0.52, 50, 6, 6],
    fingers: [0.72, 47, -4, 1],
    dressage: [0.9, 38, 0, 13],
    robot: [0.66, 45, 0, 4],
    cavalry: [0.82, 45, 0, 10],
    george: [0.62, 36, -1, 3],
    contains: [1.1, 46, 0, 9],
    arrow: [0.8, 36, -4, -5],
    extension: [1, 40, -7, 10],
    henge: [1, 38, -8, 5],
    philosopher: [0.72, 50, 0, 1],
    lords: [1.2, 47, -3, 5],
    lordofdance: [0.95, 43, -5, 10]
  };

  let gold = null;
  // One of the two, wherever the play wants it. gilt: how much of it has turned to gold.
  const actor = (c, id, T, px) => (x, y, o = {}) => {
    if (TE.paperPairs.actor(c, id, T, px, x, y, o)) return;
    const s = (o.s || 1) * (id === 'dragon' ? 1.06 : 1);
    c.save();
    c.translate(x, y);
    if (o.r) c.rotate(o.r);
    c.scale(s * (o.sx || 1), s * (o.sy || 1));
    drawFly(c, id, 0, 0, 1, T, 0, o.flap);
    if (o.gilt > 0.02) {
      const w = Math.ceil(px * 1.5);
      if (!gold) gold = document.createElement('canvas');
      if (gold.width !== w) gold.width = gold.height = w;
      const k = gold.getContext('2d');
      k.globalCompositeOperation = 'source-over';
      k.clearRect(0, 0, w, w);
      drawFly(k, id, w / 2, w / 2, px, T, 0, o.flap);
      k.globalCompositeOperation = 'source-atop';
      k.fillStyle = 'rgba(255,198,40,.64)';
      k.fillRect(0, 0, w, w);
      c.globalAlpha *= o.gilt;
      c.drawImage(gold, -0.75, -0.75, 1.5, 1.5);
    }
    c.restore();
  };
  function play(c, p, t, z, T, dpr = 1) {
    if (TE.paperPairs.play(c, p, t, z, T, dpr)) return;
    c.save();
    c.scale(z, z);
    PLAYS[p.id](c, t, actor(c, p.a, T, z * dpr), actor(c, p.b, T + 3.3, z * dpr));
    c.restore();
  }

  /* ---------- the moment ---------- */
  const IN = 0.26,
    OUT = 0.24;
  function met(r) {
    P.next.push({ r, wait: 0.28 });
    // a joke is only told once, so it is never one of those that is left out
    const old = P.next.findIndex(q => !q.r.first);
    if (P.next.length > 3 && old >= 0) P.next.splice(old, 1);
    if (TE.ui.tab !== 'guide' && TE.main.once('twos')) TE.ui.news('pairs');
  }
  // How long the narrator had better wait before he starts on something else.
  P.busy = () => (P.next.some(q => q.r.first) || (P.now && P.now.r.first && !P.now.go) ? 3 : 0);
  // What it was good for, in as few words as possible.
  const paid = r => (r.lift ? 'one more stretch' : r.longer ? `${r.longer} seconds longer` : '+' + TE.fmt(r.n));
  function lay(L) {
    const z = (L.z = Math.min(V.U * 0.17, V.H * 0.2)),
      side = Math.max(V.W / 2, V.hudW + z * 1.55);
    // As high as it can go, so that your own face stays free: beside the counter, or on a phone under it.
    if (side + z * 1.5 < V.W - 100) {
      L.x = side;
      L.y = Math.max(z, V.H * 0.24);
    } else {
      L.x = (V.W - (V.lane ? 44 : 0)) / 2;
      L.y = Math.max(z, V.H * 0.24, V.hudH + z * 0.8);
    }
  }
  // The effects under the counter and the label on the climb step aside for a moment.
  const makeWay = on => document.querySelector('#pond').classList.toggle('paired', on);
  function stepCard(dt) {
    let L = P.now;
    if (quiet()) {
      if (L) makeWay(false);
      P.now = null;
      P.next.length = 0;
      return;
    }
    if (!L) {
      const q = P.next[0];
      if (!q || (q.wait -= dt) > 0 || V.stage.glass() || V.big > 0) return;
      P.next.shift();
      L = P.now = { r: q.r, p: q.r.pair, t: 0, stay: q.r.first ? 1.7 : 1.2 };
      makeWay(true);
      sfx('meet');
    }
    lay(L);
    if (L.hold > 0) {
      L.hold -= dt;
      return;
    }
    const was = L.t;
    L.t += dt;
    if (was < IN && L.t >= IN) {
      // The two of them stick for a moment, squashed. The pond does not: somebody may be in the middle of a lick.
      L.t = IN;
      L.hold = V.calm ? 0 : 0.055;
      V.smack(L.x, L.y, L.z * 0.34, true);
      V.burst(L.x, L.y, 8, ['#ffe27a', '#fff6d6', '#ffffff'], 1.1, 1.2);
      for (const q of V.toads) {
        q.aimAt = { x: L.x, y: L.y, t: V.t + L.stay };
        if (!V.calm) q.sqv += 2.5;
      }
      V.hero.aimAt = { x: L.x, y: L.y, t: V.t + L.stay };
      const f = WORLD[L.p.id];
      if (f && f.start) f.start(L);
      for (const [at, name, o] of FOLEY[L.p.id] || []) V.after(at + L.hold, () => P.now === L && sfx(name, o));
      if (L.r.first) V.after(0.5, () => TE.main.voice(L.p.joke, { p: 4 })); // the name is up there already
    }
    const f = WORLD[L.p.id];
    if (f && f.step && L.t > IN && L.t < IN + L.stay) f.step(L.t - IN, dt, L);
    // The first time, the picture stays up until the joke has been told, even if the narrator was in the middle of something.
    if (L.r.first && !L.told && document.querySelector('#voice').textContent === L.p.joke) {
      L.told = true;
      L.stay = Math.max(L.stay, L.t - IN + 1.1);
    }
    const over = L.t > IN + L.stay + (L.r.first && !L.told ? 1.8 : 0);
    // somebody else is waiting, or something larger has turned up
    if (!L.go && (over || (L.t > IN + 0.75 && (TE.moments.now || (P.next.length && !L.r.first))) || V.big > 0)) {
      L.go = L.t;
      if (L.r.n) TE.moments.stream(L.x, L.y, 12);
    }
    if (L.go && L.t > L.go + OUT) {
      P.now = null;
      makeWay(false);
    }
  }
  const WHOLE = { whole: true };
  function drawCard(c, W, H, U) {
    const L = P.now;
    if (!L || !L.z) return;
    const z = L.z,
      t = L.t - IN,
      out = L.go ? clamp((L.t - L.go) / OUT, 0, 1) : 0,
      hush = 1 - out * out;
    if (t >= 0) web(c, L.x, L.y, z, t, hush);
    c.save();
    c.translate(L.x, L.y);
    if (out) {
      const s = 1 - 0.55 * out * out;
      c.globalAlpha = hush;
      c.scale(s, s);
    }
    if (t < 0) {
      // pulled in on the same thread, faster and faster
      const k = Math.pow(clamp(L.t / IN, 0, 1), 2),
        far = Math.max(2.2, W / z / 2 + 0.7),
        x = lerp(far, 0.3, k) * z;
      strand(c, U, [[-x, 0, 0, z * 0.5 * (1 - k), x, 0]]);
      const T = V.t;
      c.save();
      c.scale(z, z);
      actor(c, L.p.a, T, z)(-x / z, 0, { r: 0.3 * (1 - k) });
      actor(c, L.p.b, T + 3.3, z)(x / z, 0, { r: -0.3 * (1 - k) });
      c.restore();
    } else {
      const sq = V.calm ? 0 : ring(t, 0.24, 34, 13);
      c.scale(1 - sq, 1 + sq);
      play(c, L.p, V.calm ? STILL[L.p.id][0] : t, z, V.t, V.dpr);
    }
    c.restore();
    if (t < 0.04) return;
    // and what it is called
    const big = clamp(U * 0.066, 19, 46),
      small = Math.max(15, big * 0.62),
      room = Math.min(W - 24, 2 * Math.min(L.x - 10, W - (V.lane ? 52 : 10) - L.x)),
      fit = (text, size) => {
        c.font = `${size}px "Bagel Fat One","Baloo 2",sans-serif`;
        return size * Math.min(1, room / c.measureText(text).width);
      },
      y = L.y + z * 0.72 + big * 0.8,
      k1 = V.calm ? 1 : spring(clamp((t - 0.04) / 0.22, 0, 1)),
      k2 = clamp((t - 0.24) / 0.16, 0, 1),
      tag = paid(L.r);
    if (TE.paperPairs.title(c, L, hush, y, L.p.name, fit(L.p.name, big) * k1, tag, fit(tag, small), k2, small)) return;
    c.globalAlpha = clamp((t - 0.04) / 0.08, 0, 1) * hush;
    V.text(c, L.x, y, L.p.name, fit(L.p.name, big) * k1, '#ffe27a', undefined, 0, WHOLE); // a card, and that is what it is there for
    if (k2 > 0) {
      c.globalAlpha = k2 * hush;
      V.text(c, L.x, y + small * 1.25, tag, fit(tag, small), L.r.n ? '#fff6d6' : '#d6f7c0', undefined, 0, WHOLE);
    }
    c.globalAlpha = 1;
  }
  // A cobweb opens behind them like a small firework, on something dark enough to see it by.
  let shade = null;
  function web(c, x, y, z, t, k) {
    if (TE.paperPairs.stage(c, x, y, z, t, k)) return;
    if (!shade) {
      shade = document.createElement('canvas');
      shade.width = shade.height = 128;
      const q = shade.getContext('2d'),
        f = q.createRadialGradient(64, 64, 8, 64, 64, 64);
      f.addColorStop(0, 'rgba(13,58,53,.42)');
      f.addColorStop(0.55, 'rgba(13,58,53,.26)');
      f.addColorStop(1, 'rgba(13,58,53,0)');
      q.fillStyle = f;
      q.fillRect(0, 0, 128, 128);
    }
    const a = clamp(t / 0.12, 0, 1) * k;
    c.globalAlpha = a;
    c.drawImage(shade, x - z * 1.7, y - z * 1.35, z * 3.4, z * 2.7);
    const r = z * 1.32 * (V.calm ? 1 : spring(clamp(t / 0.3, 0, 1))),
      n = 10,
      p = (i, q) => {
        const h = -0.2 + (i * TAU) / n;
        return [x + Math.cos(h) * q * 1.12, y + Math.sin(h) * q * 0.86];
      };
    c.beginPath();
    for (let i = 0; i < n; i++) {
      c.moveTo(x, y);
      c.lineTo(...p(i, r));
      for (const q of [0.42, 0.64, 0.86]) {
        const [cx, cy] = p(i + 0.5, r * q * 0.86);
        c.moveTo(...p(i, r * q));
        c.quadraticCurveTo(cx, cy, ...p(i + 1, r * q));
      }
    }
    c.lineWidth = Math.max(1, z * 0.018);
    c.strokeStyle = 'rgba(245,252,250,.42)';
    c.stroke();
    c.globalAlpha = 1;
  }

  /* ---------- and what the pond makes of it ---------- */
  // Everybody watches. For some of them everybody joins in.
  const WORLD = {
    // Nobody move.
    heist: {
      start(L) {
        L.froze = V.flies.filter(f => !f.dead && !f.held && !f.leaving && !f.special).map(f => ({ f, x: f.x, y: f.y, t: f.t }));
      },
      step(t, dt, L) {
        if (t > 1) return;
        V.hush(); // no tongues either
        for (const q of L.froze)
          if (!q.f.held && !q.f.still) {
            q.f.x = q.x;
            q.f.y = q.y;
            q.f.t = q.t;
            q.f.vx = q.f.vy = 0;
          }
      },
      pose(q, pose, t) {
        if (t < 1) {
          pose.blink = 0;
          pose.squash = 0;
        }
      }
    },
    lords: {
      pose(q, pose, t) {
        if (!q.hero) pose.blink = Math.max(pose.blink, ease(t, 0.35 + ((q.seed * 0.37) % 0.4), 0.3));
      }
    },
    robot: {
      pose(q, pose, t) {
        if (V.calm || q.hero) return;
        const n = Math.floor(t * 6.5) + q.i;
        pose.lean = [0, 0.16, 0, -0.16][n % 4];
        pose.squash = 0;
      }
    },
    lordofdance: {
      start() {
        if (!V.calm) for (let i = 0; i < 8; i++) V.after(0.2 + i * 0.13, () => V.toads.forEach((q, j) => (j + i) % 2 || V.hop(q, 0.3)));
      }
    },
    cavalry: {
      start() {
        if (V.calm) return;
        for (const q of V.toads) for (let r = 0; r < 3; r++) V.after(0.15 + r * 0.33 + (q.x / V.W) * 0.3, () => V.hop(q, 0.35));
      }
    },
    dressage: {
      start() {
        if (!V.calm) for (let i = 0; i < 5; i++) V.after(0.1 + i * 0.3, () => V.toads.forEach(q => q.x < V.hero.x === !(i % 2) && V.hop(q, 0.28)));
      }
    }
  };
  V.join('pose', (q, pose) => {
    const L = P.now,
      f = L && WORLD[L.p.id];
    if (f && f.pose && L.t > IN && !L.go) f.pose(q, pose, L.t - IN);
  });
  // A few noises off: [when, what, how].
  const run = (n, from, gap, what) => Array.from({ length: n }, (_, i) => [from + i * gap, what, { i }]);
  const FOLEY = {
    onfire: [[0.24, 'puff']],
    toast: [
      [0.02, 'ping'],
      [0.52, 'splat']
    ],
    dragon: [[0.2, 'roar']],
    heist: run(6, 0.05, 0.2, 'toe'),
    fingers: run(6, 0.5, 0.05, 'coin'),
    dressage: run(4, 0.1, 0.3, 'clop'),
    robot: run(7, 0, 0.154, 'servo'),
    cavalry: [...run(3, 0.12, 0.11, 'clop'), ...run(3, 0.56, 0.11, 'clop')],
    george: [
      [0.2, 'prod'],
      [1.04, 'prod']
    ],
    arrow: [[0.12, 'whee']],
    extension: [[0.48, 'thud']],
    henge: [[0.52, 'thud', { deep: 1 }]],
    philosopher: [[0.26, 'ping']],
    lords: [[0.5, 'snore']],
    lordofdance: run(10, 0.2, 0.083, 'tap')
  };

  /* ---------- sounds ---------- */
  // Everything that has a note is in the pond's own scale, which turns minor at night.
  const { tone, hiss, rattle, hz, degree } = TE.audio.kit,
    note = (n, up = 24) => hz(degree(n, TE.audio.state.night > 0.5) + up),
    soft = (d, t, f, a, len, type = 'sine') =>
      tone(
        d,
        t,
        type,
        [[0, f]],
        [
          [0.004, a],
          [len, 0]
        ]
      ),
    slide = (d, t, f0, f1, a, len, type = 'sine') =>
      tone(
        d,
        t,
        type,
        [
          [0, f0],
          [len, f1]
        ],
        [
          [Math.min(0.02, len * 0.2), a],
          [len * 0.7, a * 0.7],
          [len, 0]
        ]
      );
  const NOISES = {
    // one thread, plucked
    silk(d, t) {
      soft(d, t, note(10, 36), 0.05, 0.5);
      soft(d, t + 0.09, note(13, 36), 0.035, 0.6);
    },
    cast(d, t) {
      hiss(d, t, 0.14, 0.55, 900, 4200, 0.9);
    },
    wind(d, t) {
      for (let i = 0; i < 4; i++) slide(d, t + i * 0.065, note(5 + i) * 0.7, note(5 + i), 0.11, 0.05, 'triangle');
    },
    home(d, t) {
      slide(d, t, 210, 120, 0.2, 0.09);
      soft(d, t + 0.02, note(7, 36), 0.05, 0.35);
    },
    no(d, t) {
      soft(d, t, note(1), 0.13, 0.08, 'triangle');
      soft(d, t + 0.11, note(0), 0.13, 0.11, 'triangle');
    },
    // Two notes a long way apart, that turn out to be the same note.
    meet(d, t) {
      slide(d, t, note(0), note(5), 0.09, 0.27, 'triangle');
      slide(d, t, note(13), note(5), 0.045, 0.27, 'triangle');
      for (const [at, f] of [
        [0.25, 400],
        [0.31, 300]
      ])
        slide(d, t + at, f, f * 2.4, 0.2, 0.09);
      [5, 7, 9, 12].forEach((n, i) => {
        soft(d, t + 0.38 + i * 0.075, note(n), 0.085, 0.5, 'triangle');
        soft(d, t + 0.38 + i * 0.075, note(n + 2), 0.05, 0.5);
      });
    },
    puff(d, t) {
      hiss(d, t, 0.36, 0.75, 300, 1900, 0.8);
      for (let i = 0; i < 7; i++) hiss(d, t + 0.1 + i * 0.09 + Math.random() * 0.05, 0.014, 0.9, 3600, 2400, 0.8);
    },
    ping(d, t) {
      soft(d, t, note(12, 36), 0.08, 0.5);
      soft(d, t, note(12, 36) * 2.76, 0.022, 0.2);
    },
    splat(d, t) {
      hiss(d, t, 0.1, 0.8, 1500, 520, 0.8);
      slide(d, t, 170, 70, 0.22, 0.1);
    },
    roar(d, t) {
      hiss(d, t, 0.7, 0.7, 420, 1500, 0.7);
      rattle(d, t, 88, {
        dur: 0.6,
        rate: 29,
        from: 0.8,
        to: 1.2,
        level: 0.6,
        floor: 0.4,
        mouth: [
          [420, 2, 1],
          [900, 3, 0.5]
        ]
      });
    },
    // on tiptoe
    toe(d, t, o) {
      soft(d, t, note([9, 7, 8, 5, 6, 3][o.i % 6]), 0.22, 0.1, 'triangle');
    },
    // and in hard shoes
    tap(d, t, o) {
      soft(d, t, o.i % 3 ? 1920 : 1500, 0.24, 0.035, 'triangle');
      hiss(d, t, 0.02, 1.1, 3000, 1900, 0.8);
    },
    coin(d, t, o) {
      const f = note(12 + ((o.i * 2) % 5));
      soft(d, t, f, 0.12, 0.14);
      soft(d, t, f * 2.76, 0.045, 0.08);
    },
    servo(d, t, o) {
      slide(d, t, o.i % 2 ? 300 : 220, o.i % 2 ? 220 : 300, 0.08, 0.08, 'square');
    },
    clop(d, t, o) {
      const f = [880, 880, 620][o.i % 3];
      slide(d, t, f, f * 0.7, 0.28, 0.05, 'triangle');
      hiss(d, t, 0.016, 0.6, f * 1.8, f * 1.4, 1);
    },
    // with the end of a lance, not very hard
    prod(d, t) {
      slide(d, t, 620, 330, 0.18, 0.05, 'triangle');
      hiss(d, t, 0.03, 0.4, 2600, 1400, 1);
    },
    whee(d, t) {
      hiss(d, t, 0.3, 0.12, 1200, 5200, 1.8);
      slide(d, t + 0.02, note(1), note(6), 0.06, 0.55);
    },
    thud(d, t, o) {
      const k = o.deep ? 0.7 : 1;
      slide(d, t, 150 * k, 58 * k, 0.24, 0.16);
      slide(d, t, 520 * k, 330 * k, 0.16, 0.06, 'triangle');
      hiss(d, t, 0.12, 0.8, 1100 * k, 420, 0.8);
    },
    snore(d, t) {
      rattle(d, t, 74, {
        dur: 0.55,
        rate: 24,
        from: 0.86,
        to: 1.1,
        level: 0.6,
        floor: 0.15,
        mouth: [
          [300, 2, 1],
          [760, 4, 0.7]
        ]
      });
      hiss(d, t + 0.62, 0.4, 0.3, 900, 500, 1);
    }
  };
  TE.audio.SFX.pairs = (d, t, o) => NOISES[o.n](d, t, o);

  /* ---------- the page in the field guide ---------- */
  // There is no such page until there is something to put on it.
  P.any = () => !!TE.game.state.flags.b_silk || Object.keys(TE.game.state.pairs).length > 0;
  P.key = () => X.PAIRS.map(p => TE.game.state.pairs[p.id] || 0).join() + P.any();
  const what = p =>
    p.lift
      ? 'One more stretch, free.'
      : p.longer
        ? `${p.of.map(b => X.BUFF[b].name.split(':')[0]).join(' and ')} ${p.of.length > 1 ? 'last' : 'lasts'} ${p.longer} seconds longer.`
        : `${p.secs < 60 ? 'Some' : 'A great many'} more flies on top.`; // how many depends on the pond (core.js, gift)
  const who = id => X.SPECIAL[id].name;
  P.page = L => {
    const { el, esc, paint } = TE.ui,
      s = TE.game.state;
    let hidden = 0;
    const intro =
      'Some of them belong together. Eat one soon after the other and see. ' +
      'If you tap Susan, she will fetch one and hold on to it while you look for the other.';
    L.append(el('p', 'soft', intro));
    for (const p of X.PAIRS) {
      const k = s.pairs[p.id];
      if (!k && !(s.book[p.a] && s.book[p.b])) {
        hidden++;
        continue;
      }
      const times = k > 1 ? ` <small>${TE.fmt(k)} times</small>` : '',
        name = k ? esc(p.name) + times : 'Not introduced yet',
        text = k
          ? `<p>${esc(what(p))}</p><p class="soft">${esc(p.joke)}</p>`
          : `<p class="soft">${esc(who(p.a))}, ${esc(who(p.b).toLowerCase())}.</p>`,
        a = el('article', 'leaf small two', `<canvas></canvas><div><h3>${name}</h3>${text}</div>`),
        cv = a.firstChild,
        [still, size, dx, dy] = STILL[p.id],
        show = t =>
          paint(cv, 96, 84, c => {
            if (!k) {
              drawFly(c, p.a, 27, 44, 42, 0.3, 0, 0.4);
              drawFly(c, p.b, 69, 44, 42, 0.3, 0, 0.4);
              return;
            }
            c.translate(48 + dx, 42 + dy);
            play(c, p, t, size, t + 0.3, 2);
          });
      show(still);
      if (k) again(cv, still, show);
      L.append(a);
    }
    if (hidden) L.append(el('p', 'soft', 'There are more. You have not met everybody yet.'));
  };
  // Tap the picture and they do it again.
  function again(cv, still, show) {
    cv.className = 'again';
    cv.onclick = () => {
      if (cv.busy) return;
      cv.busy = true;
      sfx('meet');
      const t0 = performance.now(),
        end = Math.max(1.1, still);
      (function go(now) {
        const t = clamp((now - t0) / 1000, 0, end);
        show(V.calm ? still : t);
        if (t < end && cv.isConnected) requestAnimationFrame(go);
        else {
          cv.busy = false;
          show(still);
        }
      })(t0);
    };
  }

  /* ---------- hooks ---------- */
  function step(dt) {
    if (g !== TE.game) {
      g = TE.game;
      S = g.state;
      g.on('pair', met).on('wrapped', wrapped);
    }
    stepSilk(dt);
    stepArms(dt);
    stepCard(dt);
    offer(dt);
  }
  // From the keyboard, the parcel that somebody is waiting for is opened first.
  function sortWeb() {
    if (V.webAt.length < 2 || !P.threads.length) return;
    const tied = w => P.threads.some(t => !t.cut && [t.p.a, t.p.b].includes((S.web[w.i] || {}).type));
    V.webAt.sort((a, b) => tied(b) - tied(a) || a.i - b.i);
  }
  V.join('step', step);
  V.join('middle', (c, W, H, U) => {
    if (quiet() || !S) return;
    sortWeb(); // the web has just been drawn
    drawSilk(c, U);
    drawArms(c, U);
  });
  V.join('top', drawCard); // over everybody else's numbers
  // Whichever is nearer to your finger is the one you meant. If that is Susan, you still get the fly as well.
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap' || !V.susanAt) return false;
    const [sx, sy, size] = V.susanAt,
      d = Math.hypot(x - sx, y - sy),
      [f] = V.near(x, y, r);
    if (d > Math.max(24, size) || (f && (f.special || Math.hypot(f.x - x, f.y - y) < d))) return false;
    return ask() && !f;
  });
  // show(id) is for looking at one without having to catch it.
  const show = (id, r) => met({ id, pair: X.PAIR[id], first: false, n: 1234567, longer: 0, lift: false, ...r });
  V.stage.pairs = () => !!P.now;
  TE.pairs = Object.assign(P, { ask, play, show, PLAYS, STILL, NOISES, FOLEY });
})(typeof window !== 'undefined' ? window : globalThis);
