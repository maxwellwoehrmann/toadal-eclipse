/* Toadal Eclipse: armies and giga frogs. What a kind looks like when there are a hundred of it, and five hundred, and one.
   Whoever is in charge of a kind has a hill of its own behind the far bank, with a flag on it, and everybody who turns up stands on that hill, in
   rows. When there are five hundred of them they can become one giga frog, and that sits where the hill was. It is made like one of the toads
   in the pond, so whatever scene.js can do with a toad it can do with one of these: V.mouthOf(q), V.shoot(q, fly, o), V.say(q, 'no'),
   q.sqv = 9, q.gulp = 1, q.puffTo = 1 ...
     TE.giants.of(kind)            that one, or null. x, y: its feet (behind the bank), size, base: where the bank starts. q.giga is true
     TE.giants.all()               their kinds, from left to right, and seat(i, n) { x, y, z }: where the i-th of them sits, and how large it is (z)
     TE.giants.watch(q, x, y, s)   it looks there, for s seconds
     TE.giants.pose[kind] = (P, q) => ...  how it is drawn, while somebody is telling a story with it (see drawToad). Delete it afterwards
     TE.giants.away[kind] = true   it is not there just now, because somebody else is drawing it. Delete it afterwards
     TE.giants.thud(q)             it has just sat down
     TE.giants.lick(kind, n)       somebody of this kind has caught n flies, and there is nobody of it in the pond but the giga frog. True if it shows
     TE.giants.row(n, kind)        called for every toad's row in the shop whenever it is refreshed; n is the row */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    B = TE.backdrop,
    X = TE.data,
    { oval, line, smooth, mix, alpha, seeded, TAU } = TE.draw,
    { LOOKS, drawToad } = TE.toads;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
  const G = () => TE.game,
    S = () => TE.game.state,
    R = () => TE.game.rares,
    pan = x => clamp((x / V.W) * 1.4 - 0.7, -0.8, 0.8),
    paper = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }),
    INK = '#0d3a35',
    GOLD = '#ffe27a',
    NIGHT = '#04222f';

  /* ---------- who there is ---------- */
  // How large each is, next to the others.
  const BUILD = {
    ...{ common: 1, peeper: 0.78, redeye: 0.92, bullfrog: 1.1, dart: 0.8, surinam: 1, wood: 0.88 },
    ...{ cane: 1.08, spadefoot: 0.94, glass: 0.82, flying: 0.96, purple: 1.04, goliath: 1.2, clawed: 0.95 }
  };
  const sitting = new Map(), // kind: whoever, or whatever, has its place behind the bank: a giga frog, or a hill
    pose = {},
    away = {};
  let inLine = [], // the same, in the order in which they are painted
    placed = '';
  const of = id => {
      const q = sitting.get(id);
      return q && q.giga ? q : null;
    },
    all = () => inLine.filter(q => q.giga).sort((a, b) => a.x - b.x).map(q => q.id);
  function make(id) {
    return {
      ...{ id, giga: false, v: 0, seed: Math.random() * 9, rise: 1, hats: [], lv: 0, name: '', spot: -1, up: 1 },
      ...{ x: 0, y: 0, size: 0, base: 0, hide: 0.13, row: 0, dx: 0, dip: 0, dropY: 0, hop: 0, hopv: 0, vy: 0, lean: 0 },
      ...{ look: { x: 0, y: 0.2 }, aim: { x: 0, y: 0.2 }, at: null, atT: 0, blink: 0, blinkT: -1, nextBlink: rnd(1, 5) },
      ...{ open: 0, busy: 0, puff: 0, puffTo: 0, puffT: 0, sq: 0, sqv: 0, gulp: 0, side: 0, gulps: [], wide: 0, glow: 0, gone: false },
      ...{ breath: 0, wings: 0, full: 0, happy: 0, key: '', cv: null, light: null, stale: 0, co: null }
    };
  }

  /* ---------- where they sit ---------- */
  // Whoever comes first has the best place, and everybody keeps the one they have. As long as there are no more than five they sit in one row.
  // After that some of them have to go in front.
  const ONE = [0.27, 0.75, 0.5, 0.07, 0.94], // across the pond, for the first, the second ...
    BACK = { 3: 0.065, 0: 0.21, 9: 0.355, 2: 0.5, 10: 0.645, 1: 0.79, 4: 0.935 },
    FRONT = { 7: 0.14, 12: 0.26, 5: 0.38, 11: 0.5, 6: 0.62, 13: 0.74, 8: 0.86 },
    TALL = 0.985; // how much of its size is above its feet
  const grownBy = lv => 1.36 - 0.36 * Math.pow(0.74, Math.max(0, lv - 1)); // every five hundred more make it larger, each time by a little less
  // How high up somebody may reach just there: never in front of the Moon, and never behind the count.
  function roof(x, half) {
    const m = V.moon,
      u = Math.min(V.W, V.H * 1.15),
      r = m.r * u,
      wide = Math.ceil((V.hudW || 0) / 70) * 70;
    let y = V.H * 0.1;
    if (x - half < wide) y = Math.max(y, V.hudH + V.U * 0.02);
    if (x + half > V.W - 130) y = Math.max(y, 90);
    if (Math.abs(x - m.x * V.W) < r * 1.12 + half) y = Math.max(y, m.y * V.H + r * 1.1 + V.U * 0.012);
    return y;
  }
  // list: [{ id, spot, k }], k: how much larger than usual. Says for each where its feet are, how large it is (z), and how much of it is behind
  // the bank (hide, a share of its size). Whoever would be too tall for its place sits lower down, and only if that is not enough it is smaller.
  function places(list) {
    const n = list.length,
      { W, U } = V,
      room = V.lane ? 24 : 0,
      two = list.some(q => q.spot >= ONE.length),
      full = list.some(q => q.spot > 8),
      ground = V.hz * V.H,
      out = {};
    for (const { id, spot, k } of list) {
      const front = two && spot in FRONT,
        at = !two ? ONE[spot] : full ? (front ? FRONT : BACK)[spot] : front ? { 7: 0.165, 5: 0.39, 6: 0.62, 8: 0.85 }[spot] : ONE[spot],
        x = at * (W - room * at),
        base = ground - U * (two ? (front ? 0.012 : 0.086) : 0.004),
        want = U * (0.185 + 0.15 * Math.pow((14 - Math.min(14, n)) / 13, 1.3)) * k,
        top = roof(x, want * 0.4) + (front ? U * 0.066 : 0),
        high = Math.max(U * 0.08, base - top);
      let z = want,
        hide = 0.12;
      if ((TALL - hide) * z > high) hide = Math.min(0.34, TALL - high / z);
      if ((TALL - hide) * z > high) z = high / (TALL - hide);
      out[id] = { x: clamp(x, z * 0.4, W - z * 0.4), y: base + hide * z, z, hide, front, base };
    }
    return out;
  }
  // Which kinds have a hill: those that somebody is in charge of. Its own kind first; of the other one it has in it there is only half.
  const inCharge = {}; // kind: the rare that is in charge of it
  function hills() {
    const led = R().led(),
      list = [];
    for (const k in inCharge) delete inCharge[k];
    for (const r of led) inCharge[r.k] = r;
    for (const r of led) if (r.w && !inCharge[r.w]) inCharge[r.w] = r;
    for (const k in inCharge) if (R().mass(k) > 0 || (sitting.get(k) || {}).co) list.push(k);
    return list;
  }
  // Everybody to their places. now: at once, because nobody was looking.
  function gather(now) {
    const s = S(),
      flags = hills(),
      gigas = Object.keys(s.giga).filter(id => BUILD[id]),
      list = [...gigas, ...flags.filter(id => !s.giga[id]).slice(0, Math.max(0, 14 - gigas.length))],
      size = [V.W, V.H, V.lane].join(),
      key = [size, Math.ceil((V.hudW || 0) / 70), Math.round(V.hudH), V.moon.y, ...list.map(id => id + (s.giga[id] ? s.giga[id].lv : 'h'))].join();
    for (const id of list) {
      const q = sitting.get(id);
      if (q) q.flag = flags.includes(id);
    }
    if (key === placed && !now) return;
    const jump = now || !placed.startsWith(size);
    placed = key;
    for (const [id, q] of sitting) if (!list.includes(id)) leave(q, now);
    for (const id of list) {
      let q = sitting.get(id);
      if (q) continue;
      q = make(id);
      const taken = [...sitting.values()].map(o => o.spot);
      for (q.spot = 0; taken.includes(q.spot); ) q.spot++;
      q.fresh = !now;
      q.flag = flags.includes(id);
      sitting.set(id, q);
    }
    for (const id of list) {
      const q = sitting.get(id),
        g = s.giga[id];
      if (g && !q.giga && !(show && show.kind === id) && !queue.some(e => e.kind === id)) q.giga = true;
      q.lv = g ? g.lv : 0;
    }
    const P = places(list.map(id => ({ id, spot: sitting.get(id).spot, k: sitting.get(id).giga || s.giga[id] ? BUILD[id] * grownBy(s.giga[id].lv) : 1 })));
    for (const id of list) {
      const q = sitting.get(id);
      q.to = P[id];
      q.front = P[id].front;
      if (q.fresh || jump) {
        settle(q);
        if (q.fresh && !q.giga) q.up = 0; // the hill has to come up first
        q.fresh = false;
      }
    }
    inLine = [...sitting.values()].sort((a, b) => (a.front ? 1 : 0) - (b.front ? 1 : 0) || b.to.z - a.to.z);
  }
  const settle = q => Object.assign(q, { x: q.to.x, y: q.to.y, size: q.to.z, base: q.to.base, hide: q.to.hide });
  function leave(q, now) {
    if (now || q.giga || !(q.up > 0)) {
      sitting.delete(q.id);
      inLine = inLine.filter(o => o !== q);
    } else {
      q.going = true; // the hill goes back to where it came from, and then it is forgotten
      sitting.delete(q.id);
    }
  }
  // For whoever only wants to know roughly where. n is not needed any more: each has a place of its own.
  function seat(i) {
    const ids = all(),
      q = sitting.get(ids[clamp(i, 0, ids.length - 1)]);
    return q ? { x: q.x, y: q.y, z: q.size } : { x: V.W * ONE[0], y: V.hz * V.H, z: V.U * 0.3 };
  }

  /* ---------- small pictures ---------- */
  // One of them, painted once and stamped as often as you like. how: what it is doing. mist: how much of the evening is in between.
  const cuts = new Map(),
    BOX = { x: 1.2, w: 2.4, y: 1.24, h: 1.72 }, // the paper it is on, as shares of its size: from its left to its feet, and so on
    HOW = {
      sit: { look: { x: 0, y: 0.1 } },
      left: { look: { x: -0.9, y: 0 } },
      right: { look: { x: 0.9, y: 0 } },
      shut: { blink: 1 },
      up: { look: { x: 0, y: -0.5 }, squash: -0.8, dangle: 1, wide: 0.6 },
      flat: { blink: 0.7, squash: 0.7 }
    };
  function cut(name, z, how = 'sit', zone = 'mid', mist = 0) {
    const px = Math.max(8, Math.ceil((z * V.dpr) / 6) * 6),
      key = name + how + px + zone + mist,
      light = TE.light.stamp();
    let s = cuts.get(key);
    if (s && (s.at === V.t || (s.light === light && s.stale <= 0))) return s;
    if (!s) {
      if (cuts.size > 90) cuts.clear();
      cuts.set(key, (s = { cv: paper(px * BOX.w, px * BOX.h), stale: 2 }));
    }
    s.stale = s.light === light ? s.stale - 1 : 2; // the light reaches everybody within a few frames, and not all at once
    s.light = light;
    s.at = V.t;
    s.made = (s.made || 0) + 1;
    const c = s.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, s.cv.width, s.cv.height);
    drawToad(c, name, px * BOX.x, px * BOX.y, px, { look: { x: 0, y: 0 }, t: 0.4, ...HOW[how] }, 1, zone, 1);
    if (mist) {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = alpha(TE.light.haze || '#8fb0a0', mist);
      c.fillRect(0, 0, s.cv.width, s.cv.height);
    }
    return s;
  }
  const dab = (c, s, x, y, z, kx = 1, ky = 1) => c.drawImage(s.cv, x - z * BOX.x * kx, y - z * BOX.y * ky, z * BOX.w * kx, z * BOX.h * ky);

  /* ---------- how a giga frog is painted ---------- */
  // Each on a sheet of its own, with what grows at its elbows, and only again when it has moved its eyes or the light has changed. In between
  // it breathes, and that is only the picture getting a little larger and smaller.
  const WIDE = 2.5,
    HIGH = 1.2,
    LOW = 0.62, // how far the picture goes to both sides together, up, and below the edge of the bank, as shares of its size
    MOST = 440; // no larger than this in real pixels. It is far away, and there is some mist
  let budget = 0;
  const step = (v, n) => Math.round(v * n) / n;
  function poseOf(q) {
    const P = {
      look: { x: step(q.look.x, 14), y: step(q.look.y, 14) },
      ...{ blink: step(q.blink, 9), wide: step(q.wide, 5), open: step(q.open, 12), puff: step(q.puff, 10) },
      ...{ gulp: q.gulp ? step(Math.sin(q.gulp * Math.PI), 8) : 0, side: q.side, glow: step(q.glow, 14), squash: 0, lean: 0, t: V.t }
    };
    V.posed(q, P);
    if (pose[q.id]) pose[q.id](P, q);
    return P;
  }
  function stamp(q) {
    const P = q.giga ? poseOf(q) : null,
      name = q.giga ? TE.variants.dress(q.id) : 'hill',
      light = TE.light.stamp(),
      z = q.size,
      px = Math.min(z * V.dpr, MOST),
      key = [name, Math.round(px / 5), Math.round(q.hide * 40), q.front, S().pond, P && [P.look.x, P.look.y, P.blink, P.wide, P.open, P.puff, P.gulp, P.side, P.glow, P.wink, P.squash, P.cheeks, P.tongue]].join();
    if (light !== q.light) {
      q.light = light;
      q.stale = 3;
    }
    if (key === q.key && !(q.stale > 0)) return q.cv;
    if (budget <= 0 && q.cv && !(q.busy > 0 || q.gulp > 0 || q.open > 0)) return q.cv;
    budget--;
    if (key === q.key) q.stale--;
    q.key = key;
    const d = px / z,
      w = Math.ceil(z * WIDE * d),
      h = Math.ceil(z * (HIGH + LOW) * d);
    if (!q.cv) q.cv = paper(w, h);
    if (q.cv.width !== w || q.cv.height !== h) Object.assign(q.cv, { width: w, height: h });
    const c = q.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, w, h);
    c.setTransform(d, 0, 0, d, (z * WIDE * d) / 2, z * HIGH * d); // (0, 0) is the edge of the bank under it
    const L = V.bg.light();
    if (q.giga) {
      drawToad(c, name, 0, q.hide * z, z, P, d, 'far', V.sideOf(q));
      misty(c, z, L, q.front ? 0.13 : 0.24);
      c.clearRect(-z * 2, z * 0.02, z * 4, z);
    } else hill(c, q, L);
    ground(c, q, z, L);
    c.clearRect(-z * 2, V.hz * V.H + 1 - q.base, z * 4, z * 2); // and that is where the water starts
    return q.cv;
  }
  // The evening is in between, and there is more of it further down.
  function misty(c, z, L, much) {
    const tone = mix(TE.light.haze || L.far, L.glow, 0.14);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = alpha(tone, much);
    c.fillRect(-z * 2, -z * 2, z * 4, z * 3);
    const g = c.createLinearGradient(0, -z * 0.66, 0, z * 0.02);
    g.addColorStop(0, alpha(tone, 0));
    g.addColorStop(1, alpha(tone, 0.4 - 0.12 * L.night));
    c.fillStyle = g;
    c.fillRect(-z * 2, -z * 0.66, z * 4, z);
    if (L.shade > 0.01) {
      c.fillStyle = alpha(NIGHT, L.shade * 0.5);
      c.fillRect(-z * 2, -z * 2, z * 4, z * 3);
    }
    c.globalCompositeOperation = 'source-over';
  }
  const shaded = (L, v) => (L.shade > 0.01 ? mix(v, NIGHT, L.shade * 0.55) : v),
    grass = (q, L) => (q.front ? mix(L.mid, L.near, 0.34) : mix(L.mid, L.near, 0.12));
  // The edge of the bank it sits behind, and a bush at the elbow, so that you can see how large it is.
  function ground(c, q, z, L) {
    const U = V.U,
      r = seeded(q.spot * 97 + 41),
      col = grass(q, L),
      lit = mix(col, L.glow, 0.26 - 0.12 * L.night),
      side = r() < 0.5 ? -1 : 1,
      bush = (x, s, seed) => {
        c.save();
        c.translate(x - s * 0.3, z * 0.03);
        B.trees(c, s * 0.62, 0, s, seed, shaded(L, col), shaded(L, lit), 2);
        c.restore();
      };
    bush(side * z * 0.56, Math.min(z * 0.34, U * 0.1) * (0.9 + r() * 0.3), 3 + ((r() * 90) | 0));
    bush(-side * z * 0.68, Math.min(z * 0.24, U * 0.075), 5 + ((r() * 90) | 0));
    c.beginPath();
    c.moveTo(-z * 0.95, z * 0.05);
    c.quadraticCurveTo(-z * 0.5, -z * 0.045, 0, -z * 0.03);
    c.quadraticCurveTo(z * 0.5, -z * 0.045, z * 0.95, z * 0.05);
    c.lineTo(z * 0.95, z * LOW);
    c.lineTo(-z * 0.95, z * LOW);
    c.closePath();
    c.fillStyle = shaded(L, col);
    c.fill();
    for (let i = 0; i < 26; i++) {
      const x = (r() * 2 - 1) * z * 0.8,
        h = U * (0.01 + r() * 0.02);
      B.blade(c, x, z * 0.03 - z * 0.05 * (1 - Math.abs(x / z)), h, (r() - 0.5) * h, 0, 2.4, shaded(L, r() > 0.5 ? mix(col, L.near, 0.35) : lit));
    }
  }

  /* ---------- a hill of one's own ---------- */
  // Half as wide as it is high, twice. (a, b) of an oval, so that everybody on it can be told exactly where the ground is.
  const dome = (z, hide) => ({ b: z * (TALL - hide) * 0.86, a: Math.min(z * 0.84, z * (TALL - hide) * 0.95) });
  function hill(c, q, L) {
    const { a, b } = dome(q.size, q.hide),
      r = seeded(q.spot * 31 + 7),
      col = grass(q, L),
      lit = mix(col, L.glow, 0.34 - 0.14 * L.night),
      side = V.sideOf(q),
      shape = () => {
        c.beginPath();
        c.moveTo(-a * 1.3, b * 0.03);
        c.quadraticCurveTo(-a * 1.02, -b * 0.02, -a * 0.95, -b * 0.31);
        c.ellipse(0, 0, a, b, 0, Math.PI + 0.32, TAU - 0.32);
        c.quadraticCurveTo(a * 1.02, -b * 0.02, a * 1.3, b * 0.03);
        c.closePath();
      };
    shape();
    const g = c.createLinearGradient(-side * a, 0, side * a * 0.7, -b);
    g.addColorStop(0, shaded(L, mix(col, L.near, 0.16)));
    g.addColorStop(0.55, shaded(L, col));
    g.addColorStop(1, shaded(L, lit));
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    // it has been walked on: the grass is lighter where the rows are going to be
    for (let i = 0; i < 5; i++) {
      const y = 0.2 + i * 0.17;
      c.beginPath();
      c.ellipse(0, b * 0.02, a * (1 - y * 0.2), b * (1 - y), 0, Math.PI, TAU);
      c.lineWidth = b * 0.05;
      c.strokeStyle = alpha(shaded(L, lit), 0.24);
      c.stroke();
    }
    c.restore();
    for (let i = 0; i < 44; i++) {
      const t = Math.PI * (0.06 + 0.88 * r()),
        k = i < 22 ? 1 : 0.25 + r() * 0.7,
        h = V.U * (0.007 + r() * 0.011);
      B.blade(c, Math.cos(t) * a * k, -Math.sin(t) * b * k + 1.5, h, (r() - 0.5) * h, 0, 1.8, shaded(L, r() > 0.5 ? mix(col, L.near, 0.3) : lit));
    }
    misty(c, q.size, L, q.front ? 0.05 : 0.12);
  }
  // How high the top of a giga frog is, from one shoulder to the other: 61 places, in shares of its size. Its picture is asked, whatever it looks like.
  const outlines = new Map();
  function outline(id) {
    let o = outlines.get(id);
    if (o) return o;
    const L = LOOKS[id],
      E = L.eye || { x: 27, y: -80, r: 14 };
    // if nobody is allowed to look at the picture, this is about what it is like
    o = Array.from({ length: 61 }, (_, i) => {
      const x = (i - 30) * 2,
        d = Math.abs(Math.abs(x) - E.x);
      return Math.abs(x) > 55 ? 0.3 : d < E.r + 3 ? (-E.y + Math.sqrt((E.r + 3) ** 2 - d * d)) / 100 : 0.45 + 0.4 * Math.sqrt(1 - (x / 56) ** 2);
    });
    try {
      const cv = paper(240, 200),
        c = cv.getContext('2d', { willReadFrequently: true });
      drawToad(c, id, 120, 150, 100, {}, 1);
      const d = c.getImageData(0, 0, 240, 200).data;
      o = o.map((v, i) => {
        const x = 60 + i * 2;
        for (let y = 0; y < 150; y++) if (d[(y * 240 + x) * 4 + 3] > 120) return (150 - y) / 100;
        return 0;
      });
    } catch (_) {}
    outlines.set(id, o);
    return o;
  }
  // All the places to stand, the best ones first: from its middle and the edge of the bank, in pixels. On a hill they are in rows, from the top
  // down. On a giga frog there is less room: along its head, and on its shoulders.
  const small = () => clamp(V.U * 0.018, 6.4, 17); // how large one of them is
  function standing(q) {
    const z = small(),
      out = [],
      dx = z * 0.58,
      dy = z * 0.37;
    if (q.giga) {
      const o = outline(q.id),
        s = q.to.z,
        hide = q.to.hide;
      for (let r = 0; r < 3; r++) {
        const row = [];
        for (let x = (r % 2) * dx * 0.5; x < s * 0.56; x += dx)
          for (const d of x ? [-1, 1] : [1]) {
            const i = clamp((d * x * 50) / s + 30, 0, 60),
              top = lerp(o[Math.floor(i)], o[Math.ceil(i)], i % 1);
            if (top - hide > 0.12) row.push([d * x, -(top - hide) * s + 2 + r * dy * 0.8]);
          }
        out.push(...row);
      }
      return out;
    }
    const { a, b } = dome(q.to.z, q.to.hide);
    for (let r = 0; out.length < X.NEED; r++) {
      const y = b * 0.985 - r * dy;
      if (y < b * 0.05) break;
      const half = a * Math.sqrt(1 - (y / b) ** 2) * 0.96 - z * 0.3,
        n = Math.max(1, Math.floor((2 * half) / dx) + 1),
        row = [];
      for (let i = 0; i < n; i++) row.push([(i - (n - 1) / 2) * dx + (r % 2 ? dx * 0.24 : 0), -y]);
      out.push(...row.sort((p, q) => Math.abs(p[0]) - Math.abs(q[0])));
    }
    return out;
  }

  /* ---------- the army ---------- */
  // Those who have turned up stand on the hill. They are painted once, on three sheets that lie on top of each other, every third one on the
  // same sheet. When one of the sheets hops, it looks as if a good many of them did.
  const SHEETS = 3;
  function company(q) {
    const id = q.id,
      r = inCharge[id],
      need = R().need(id),
      n = R().mass(id),
      co = q.co || (q.co = { n: 0, at: [], key: '', cv: [], walk: [], hop: [0, 0, 0], hopv: [0, 0, 0], wait: 1, next: 0, flag: 0, col: '#a9dc7c' }),
      key = [q.giga, Math.round(q.to.z), Math.round(q.to.hide * 100), q.to.front, V.U, V.dpr].join();
    if (r) co.col = X.TIERS[r.t].col;
    if (key !== co.key) {
      co.key = key;
      co.at = standing(q);
      co.painted = 0;
    }
    // so many of those who are needed are here. If there is only room for a few, each of them stands for several
    const room = Math.min(co.at.length, X.NEED),
      few = Math.min(40, room * 0.4);
    co.want = need <= room ? Math.min(room, n) : n <= few ? n : Math.min(room, Math.floor(few + ((Math.min(n, need) - few) * (room - few)) / Math.max(1, need - few)));
    co.ready = n >= need;
    return co;
  }
  // There they stand. All of them again if the light has changed, and otherwise only whoever is new.
  function muster(q, co) {
    const name = TE.variants.dress(q.id),
      z = small(),
      mist = q.front ? 0.1 : 0.16,
      kinds = ['sit', 'left', 'right', 'sit', 'shut'].map(how => cut(name, z, how, 'far', mist)),
      made = name + kinds.reduce((n, s) => n + s.made, 0),
      n = Math.min(co.n, co.at.length);
    if (made !== co.made || !co.painted || n < co.painted) {
      co.made = made;
      co.painted = 0;
      let l = 0,
        t = 0,
        b = -1e9;
      for (const [x, y] of co.at) {
        l = Math.max(l, Math.abs(x));
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
      Object.assign(co, { l: l + z * 1.3, t: t - z * 1.4, b: b + z * 0.6 });
      const w = Math.ceil(co.l * 2 * V.dpr),
        h = Math.ceil((co.b - co.t) * V.dpr);
      for (let i = 0; i < SHEETS; i++) {
        if (!co.cv[i]) co.cv[i] = paper(w, h);
        else Object.assign(co.cv[i], { width: w, height: h });
      }
    }
    for (let i = co.painted; i < n; i++) {
      const c = co.cv[(i * 7 + (i >> 3)) % SHEETS].getContext('2d'),
        [x, y] = co.at[i];
      c.setTransform(V.dpr, 0, 0, V.dpr, co.l * V.dpr, -co.t * V.dpr);
      dab(c, kinds[(i * 11 + (i >> 2)) % 5], x, y, z);
    }
    co.painted = n;
  }
  function stepCompany(q, dt) {
    const co = q.co,
      z = small();
    if ((co.look = (co.look || 0) - dt) < 0) {
      co.look = 0.25;
      company(q);
      if (co.n > co.want) co.n = co.want;
    }
    // whoever is new comes up the hill, from behind the cows
    let coming = 0;
    for (const w of co.walk) coming += w.k;
    const short = co.want - co.n - coming;
    if (short > 0 && q.up > 0.9 && (co.wait -= dt) <= 0) {
      const many = short > 30,
        k = many ? Math.ceil(short / 26) : 1,
        i = Math.min(co.n + coming, co.at.length - 1),
        [x, y] = co.at[i] || [0, 0],
        d = Math.random() < 0.5 ? -1 : 1;
      co.wait = many ? 0.035 : rnd(0.1, 0.3);
      if (co.walk.length < 34) co.walk.push({ k, x, y, x0: x + d * V.U * rnd(0.02, 0.12), y0: 0, t: 0, d: rnd(0.75, 1.15) * (V.calm ? 0.6 : 1), hops: 3 + Math.floor(Math.random() * 2) });
    }
    for (const w of co.walk)
      if ((w.t += dt / w.d) >= 1) {
        co.n = Math.min(co.want, co.n + w.k);
        w.over = true;
        if (V.t - (co.heard || -9) > 0.085) {
          co.heard = V.t;
          A.sfx('turnup', { i: co.n, pan: pan(q.x + w.x) });
        }
        if (co.n % 100 < w.k && co.n >= 100) hurrah(co);
      }
    if (co.walk.length && co.walk.some(w => w.over)) co.walk = co.walk.filter(w => !w.over);
    // now and then some of them hop, and once there are enough of them nobody can stand still
    if (!V.calm && (co.next -= dt) <= 0) {
      const i = Math.floor(Math.random() * SHEETS);
      co.next = co.ready ? rnd(0.06, 0.24) : rnd(1.6, 5);
      if (!co.hop[i]) co.hopv[i] = z * rnd(5, 8);
    }
    for (let i = 0; i < SHEETS; i++)
      if (co.hop[i] || co.hopv[i]) {
        co.hopv[i] -= z * 46 * dt;
        co.hop[i] += co.hopv[i] * dt;
        if (co.hop[i] <= 0) co.hop[i] = co.hopv[i] = 0;
      }
    co.flag = Math.min(1, co.flag + dt * 2.2 * (q.up > 0.9 ? 1 : 0));
  }
  const hurrah = co => {
    if (!V.calm) for (let i = 0; i < SHEETS; i++) V.after(i * 0.09, () => (co.hopv[i] = small() * 8.5));
  };
  // kx, ky: how it is breathing, whoever they are standing on.
  function drawCompany(c, q, kx, ky) {
    const co = q.co;
    if (!co || !co.at.length) return;
    const k = q.size / q.to.z,
      z = small(),
      x = q.x + q.dx,
      y = q.base - q.hop;
    const [fx, fy] = co.at[0];
    flag(c, x + fx * k * kx, y + (fy + z * 0.1) * k * ky, V.U * (q.giga ? 0.05 : 0.062), co.col, co.flag, q.seed);
    muster(q, co);
    if (co.painted)
      for (let i = 0; i < SHEETS; i++) c.drawImage(co.cv[i], x - co.l * k * kx, y + (co.t - co.hop[i]) * k * ky, co.l * 2 * k * kx, (co.b - co.t) * k * ky);
    if (!co.walk.length) return;
    const name = TE.variants.dress(q.id),
      up = cut(name, z, 'up', 'far', 0.1),
      sit = cut(name, z, 'sit', 'far', 0.1);
    for (const w of co.walk) {
      const p = w.t * w.hops,
        h = V.calm ? 0 : Math.sin((p % 1) * Math.PI),
        e = V.calm ? 1 : (Math.floor(p) + soft(p % 1)) / w.hops,
        big = 1 + 0.5 * (1 - e);
      dab(c, h > 0.25 ? up : sit, x + lerp(w.x0, w.x, e) * kx, y + lerp(w.y0, w.y, e) * ky - h * z * 1.1, z * big);
    }
  }
  // A leaf on a reed. Whoever is in charge has one, in the colour of how rare it is, and so has its hill.
  function flag(c, x, y, h, col, k, seed) {
    if (k <= 0) return;
    const top = y - h * past(k),
      sway = Math.sin(V.t * 1.7 + seed) * (V.calm ? 0.3 : 1),
      l = h * 0.72,
      tx = x + sway * h * 0.03,
      w = Math.max(1, h * 0.045);
    c.lineCap = c.lineJoin = 'round';
    for (const [lw, s] of [
      [w * 2.6, INK],
      [w, '#c9a765']
    ]) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x, (y + top) / 2, tx, top);
      c.lineWidth = lw;
      c.strokeStyle = s;
      c.stroke();
    }
    const a = 0.12 + sway * 0.1,
      b = Math.sin(V.t * 2.9 + seed) * l * 0.07,
      leaf = () => {
        c.beginPath();
        c.moveTo(tx, top);
        c.bezierCurveTo(tx + l * 0.3, top - l * 0.32, tx + l * 0.72, top - l * 0.24 + b, tx + l * Math.cos(a), top + l * Math.sin(a) + b);
        c.bezierCurveTo(tx + l * 0.7, top + l * 0.36 + b, tx + l * 0.24, top + l * 0.4, tx, top + l * 0.24);
        c.closePath();
      };
    leaf();
    c.lineWidth = w * 2;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.moveTo(tx, top + l * 0.12);
    c.quadraticCurveTo(tx + l * 0.5, top + l * 0.02 + b, tx + l * 0.86, top + l * 0.12 + b);
    c.lineWidth = Math.max(0.8, w * 0.7);
    c.strokeStyle = alpha(INK, 0.45);
    c.stroke();
  }

  /* ---------- all of them behind the bank ---------- */
  function draw(c, water) {
    if (V.only || V.egg || !inLine.length) return;
    const a = V.seen === undefined ? 1 : V.seen;
    if (a <= 0) return;
    if (!water) budget = 2;
    for (const q of inLine) {
      if (q.gone || away[q.id] || q.up <= 0) continue;
      const cv = water ? q.cv : stamp(q);
      if (!cv) continue;
      const z = q.size,
        s = q.sq + (q.giga ? q.breath * 0.09 : 0),
        kx = 1 + s * 0.07,
        ky = (1 - s * 0.11) * (q.up < 1 ? past(q.up) : 1);
      c.globalAlpha = a;
      c.drawImage(cv, q.x + q.dx - (z * WIDE * kx) / 2, q.base - q.hop - z * HIGH * ky, z * WIDE * kx, z * (HIGH + LOW) * ky);
      if (!water && q.co) drawCompany(c, q, kx, ky);
    }
    c.globalAlpha = 1;
  }

  /* ---------- what they do all day ---------- */
  // Everything a small one does, and all of it slowly.
  const watch = (q, x, y, secs) => Object.assign(q, { at: { x, y }, atT: V.t + secs });
  function live(q, dt) {
    const to = q.to,
      k = 1 - Math.exp(-dt * 2.4);
    if (to && !q.going) {
      q.x += (to.x - q.x) * k;
      q.y += (to.y - q.y) * k;
      q.size += (to.z - q.size) * k;
      q.base += (to.base - q.base) * k;
      q.hide += (to.hide - q.hide) * k;
    }
    // a heavy spring
    if (q.sq || q.sqv)
      for (let n = Math.ceil(dt / 0.02), i = 0; i < n; i++) {
        q.sqv += ((-q.sq * 80 - q.sqv * 7) * dt) / n;
        q.sq = clamp(q.sq + (q.sqv * dt) / n, -1.4, 1.9);
      }
    if (!q.giga) {
      q.up = q.going ? q.up - dt * 1.6 : Math.min(1, q.up + dt * 1.3);
      return;
    }
    q.breath = Math.sin(V.t * 0.95 + q.seed * 3);
    if ((q.nextBlink -= dt) < 0) {
      q.blinkT = 0.62;
      q.nextBlink = Math.random() < 0.16 ? 0.9 : rnd(3.5, 9);
    }
    if (q.blinkT > 0) {
      const t = 1 - clamp((q.blinkT -= dt) / 0.62, 0, 1);
      q.blink = t < 0.34 ? soft(t / 0.34) : 1 - soft(ramp(t, 0.46, 1));
    } else q.blink = 0;
    look(q, dt);
    const out = q.busy > 0;
    q.open += ((out ? 1 : 0) - q.open) * Math.min(1, dt * (out ? 9 : 8));
    if (q.open < 0.03 && !out) q.open = 0;
    if (q.busy > 0) q.busy -= dt;
    q.puff += (q.puffTo - q.puff) * Math.min(1, dt * (q.puffTo > q.puff ? 5 : 3));
    if (q.puff < 0.03 && !q.puffTo) q.puff = 0;
    if (q.puffTo > 0 && (q.puffT -= dt) <= 0) q.puffTo = 0;
    if (q.gulp > 0 && (q.gulp = Math.max(0, q.gulp - dt * 1.7)) === 0 && q.gulps.length) {
      q.side = q.gulps.shift();
      q.gulp = 1;
    }
    q.wide += ((V.t < q.atT ? 0.8 : 0) - q.wide) * Math.min(1, dt * 4);
    q.wings = 0;
  }
  // It has seen something. It turns its eyes that way, and gets there in the end.
  function look(q, dt) {
    if ((q.think = (q.think || 0) - dt) < 0) {
      q.think = rnd(1.4, 3.6);
      q.eye = V.ptr.in && Math.random() < 0.6 ? V.ptr : V.flies.length ? pick(V.flies) : null;
    }
    const p = V.lookAt || (V.t < q.atT && q.at) || (q.eye && !q.eye.dead && q.eye);
    let x = Math.sin(V.t * 0.21 + q.seed) * 0.5,
      y = 0.25;
    if (p) {
      const dx = p.x - q.x,
        dy = p.y - (q.y - q.size * 0.82),
        m = Math.hypot(dx, dy) || 1,
        k = Math.min(1, m / (V.U * 0.16));
      x = (dx / m) * k;
      y = (dy / m) * k;
    }
    const e = 1 - Math.exp(-dt * (V.t < q.atT ? 4.5 : 1.9));
    q.look.x += (x - q.look.x) * e;
    q.look.y += (y - q.look.y) * e;
  }

  let show = null, // the one that is just being made
    queue = [];

  /* ---------- hooks ---------- */
  let was = null,
    tick = 0;
  V.join('step', dt => {
    if (!G() || V.only || V.egg) return;
    const first = was !== G();
    if (first) was = G();
    if (first || (tick -= dt) <= 0) {
      tick = 0.2;
      gather(first);
      for (const q of inLine)
        if (q.flag && !q.co) {
          company(q);
          if (first) q.co.n = q.co.want; // they were here before you were
        } else if (!q.flag && q.co) q.co = null;
    }
    for (const q of inLine) {
      live(q, dt);
      if (q.co) stepCompany(q, dt);
    }
    if (inLine.some(q => q.going && q.up <= 0)) inLine = inLine.filter(q => !q.going || q.up > 0);
  });
  V.join('sky', c => draw(c));
  V.join('mirror', c => draw(c, true));

  Object.assign(A.SFX, {
    turnup(d, t, o) {
      const f = A.kit.hz(A.kit.degree(5 + ((o.i || 0) % 5)) + 36);
      A.kit.tone(d, t, 'sine', [[0, f * 0.8], [0.03, f]], [[0.004, 0.05], [0.07, 0]]);
    }
  });

  function row(n, id) {
    const R = TE.game.rares;
    if (id === 'axolotl' || id[0] === '?') return;
    let b = n.parentNode && n.nextSibling && n.nextSibling.className === 'merge' ? n.nextSibling : null;
    const can = R.mass(id) >= R.need(id);
    if (!can) return b && b.remove();
    if (!b) {
      b = document.createElement('button');
      b.className = 'merge';
      b.onclick = () => R.merge(id);
      n.after(b);
    }
    b.textContent = `${TE.fmt(R.need(id))} of them. Become one giga frog`;
  }
  TE.giants = { row, lick: () => false, seat, all, of, watch, pose, away, places, sitting };
})(typeof window !== 'undefined' ? window : globalThis);
