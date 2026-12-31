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
    { LOOKS, drawToad } = TE.toads,
    cutOut = TE.paperGiants; // the same people out of paper (paper-giants.js). Each of its answers is no if there is none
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
      ...{ id, giga: false, v: 0, seed: Math.random() * 9, rise: 1, hats: [], lv: 0, name: '', spot: -1, rose: 1 },
      ...{ x: 0, y: 0, size: 0, base: 0, hide: 0.13, broad: 0, dx: 0, dip: 0, dropY: 0, hop: 0, hopv: 0, vy: 0, lean: 0 },
      ...{ look: { x: 0, y: 0.2 }, aim: { x: 0, y: 0.2 }, at: null, atT: 0, blink: 0, blinkT: -1, nextBlink: rnd(1, 5) },
      ...{ open: 0, busy: 0, puff: 0, puffTo: 0, puffT: 0, sq: 0, sqv: 0, gulp: 0, side: 0, gulps: [], wide: 0, glow: 0, gone: false },
      ...{ breath: 0, wings: 0, full: 0, happy: 0, key: '', cv: null, light: null, stale: 0, painted: 0, co: null, licks: false, P: null, jaw: null },
      ...{ gape: 0, strike: 0, aimed: 0, aimA: 0, aimTo: 0, nod: 0 } // how a toad of scene.js goes for a fly. It has to be a number, or V.mouthOf() is lost
    };
  }

  /* ---------- where they sit ---------- */
  // Everybody has a number, and keeps it, and the numbers are always in the same order from left to right. As long as there are no more than five
  // of them they sit in one row. After that some have to go in front, as in a photograph.
  const BACK = [3, 0, 9, 2, 10, 1, 4],
    FRONT = [7, 12, 5, 11, 6, 13, 8],
    ONE = [[], [0.3], [0.27, 0.74], [0.18, 0.49, 0.8], [0.12, 0.37, 0.63, 0.87], [0.095, 0.3, 0.5, 0.7, 0.905]],
    TWO = [[], [0.63], [0.36, 0.64], [0.2, 0.5, 0.8], [0.17, 0.39, 0.61, 0.83]],
    LARGE = [0, 0.335, 0.33, 0.31, 0.285, 0.25], // how large, as a share of the pond, if there are so many
    across = (list, n, i) => (list[n] ? list[n][i] : lerp(0.045 + 0.03 * (list === TWO ? 3 : 1), 0.955 - 0.03 * (list === TWO ? 3 : 1), i / (n - 1))),
    TALL = 0.985; // how much of its size a hill goes up
  const grownBy = lv => 1.36 - 0.36 * Math.pow(0.74, Math.max(0, lv - 1)); // every five hundred more make it larger, each time by a little less
  // How far up each kind goes, and how much of it may be behind the bank before its face is as well. Its picture is asked (see outline).
  const shapes = {},
    shape = id => cutOut.shape(id) || shapes[id] || (shapes[id] = { top: Math.max(...outline(id)), deep: clamp(-(LOOKS[id].eye || { y: -80 }).y / 100 - 0.22, 0.04, 0.34) }),
    tall = q => (q.giga ? shape(q.id).top : TALL),
    stout = id => clamp(Math.pow(TALL / shape(id).top, 0.8), 0.9, 1.3), // whoever is low and broad may be a little larger for it
    // But one who lies on top of the rise has her feet up there as well, and so all of her is to be seen, and hers go a long way: beside the others she
    // is no broader than they are at the shoulders.
    beside = id => (shape(id).lies ? 0.68 / shape(id).wide : stout(id));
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
  // The golden one sits in the water in front of them (gild.js), and nobody sees through it. So whoever would be behind it goes to one side of it or to
  // the other, as many to each as there is room for.
  const golden = () => (TE.gild && TE.gild.at) || null;
  function aside(at, n, i) {
    const g = golden();
    if (!g) return at;
    const a = (g.x - g.size * 0.8) / V.W,
      b = 1 - (g.x + g.size * 0.8) / V.W,
      left = clamp(Math.round((n * a) / (a + b)), n > 1 && b > 0.1 ? 1 : 0, n);
    return i < left ? (a * (i + 0.5)) / left : 1 - (b * (n - i - 0.5)) / (n - left);
  }
  // list: [{ id, spot, k, hill }], k: how much larger than usual. Says for each where its feet are, how large it is (z), and how much of it is
  // behind the bank (hide, a share of its size). Whoever would be too tall for its place sits lower down, and only if that is not enough it is smaller.
  function places(list) {
    const n = list.length,
      { W, U } = V,
      room = V.lane ? 24 : 0,
      two = list.some(q => FRONT.includes(q.spot)),
      flat = q => !q.hill && !!shape(q.id).lies,
      rows = [BACK, FRONT].map(row => row.filter(i => list.some(q => q.spot === i && !flat(q)))),
      ground = V.hz * V.H,
      out = {};
    // Whoever lies there is so flat that nobody behind them minds, so they are in front if there are two rows. And they do not mind being under the
    // Moon, where there is no room for anybody tall.
    for (const q of list.filter(flat)) {
      const row = rows[two ? 1 : 0],
        far = i => Math.abs(across(two ? TWO : ONE, row.length + 1, i) - V.moon.x);
      let at = 0;
      for (let i = 1; i <= row.length; i++) if (far(i) < far(at)) at = i;
      row.splice(at, 0, q.spot);
    }
    for (const { id, spot, k, hill } of list) {
      const { top: up, deep } = hill ? { top: TALL, deep: 0.34 } : shape(id),
        front = rows[1].includes(spot),
        row = rows[front ? 1 : 0],
        at = aside(across(front ? TWO : ONE, row.length, row.indexOf(spot)), row.length, row.indexOf(spot)),
        x = at * (W - room * at),
        base = ground - U * (two ? (front ? 0.012 : 0.086) : 0.004),
        want = U * (LARGE[n] || 0.262 - 0.0095 * (n - 6)) * k * (hill ? 1 : beside(id)),
        top = roof(x, want * 0.4) + (front ? U * 0.066 : 0),
        high = Math.max(U * 0.08, base - top);
      let z = want,
        hide = Math.min(0.12, deep);
      if ((up - hide) * z > high) hide = Math.min(deep, up - high / z);
      if ((up - hide) * z > high) z = high / (up - hide);
      out[id] = { x: clamp(x, z * 0.4, W - z * 0.4), y: base + hide * z, z, hide, front, base, broad: z * 0.84 };
    }
    // and nobody has more than its share of the horizon
    const share = () => {
      for (const a in out) for (const b in out) if (a !== b && out[a].front === out[b].front) out[a].broad = Math.min(out[a].broad, Math.max(U * 0.1, Math.abs(out[a].x - out[b].x) * 0.62));
    };
    share();
    apart(list, out);
    share();
    return out;
  }
  // Is somebody of this kind there, so far from its middle and its feet, in shares of its size?
  function within(id, x, y, hill) {
    if (hill) {
      const { a, b } = dome(hill.z, hill.hide, hill.broad),
        up = -(y + hill.hide) * hill.z; // over the edge of the bank
      return up > 0 && up < b && Math.abs(x * hill.z) < a * 1.04 * Math.sqrt(1 - (up / b) ** 2);
    }
    const { rim, wide, top } = shape(id);
    if (rim && (Math.abs(x) > wide || y > 0.3 || -y > top)) return false;
    if (!rim) return Math.abs(x) < 0.6 && y < 0 && -y < outline(id)[Math.round(x * 50) + 30];
    let is = false;
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
      const [ax, ay] = rim[i],
        [bx, by] = rim[j];
      if (ay <= y !== by <= y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) is = !is;
    }
    return is;
  }
  const eyesOf = id => {
    const e = LOOKS[id].eye || { x: 27, y: -80 };
    return shape(id).eyes || [[-e.x / 100, e.y / 100], [e.x / 100, e.y / 100]];
  };
  const gilded = (P, a) => !!golden() && eyesOf(a).some(e => TE.gild.hides(P[a].x + e[0] * P[a].z, P[a].y + e[1] * P[a].z)),
    before = (P, a, b, hill) => eyesOf(a).some(e => within(b, (P[a].x + e[0] * P[a].z - P[b].x) / P[b].z, (P[a].y + e[1] * P[a].z - P[b].y) / P[b].z, hill && P[b]));
  // Who cannot see out, for the tests. list: [{ id, hill }], P: what places() has said.
  function blind(list, P) {
    const up = q => ((q.hill ? TALL : shape(q.id).top) - P[q.id].hide) * P[q.id].z,
      line = list.slice().sort((a, b) => (P[a.id].front ? 1 : 0) - (P[b.id].front ? 1 : 0) || up(b) - up(a));
    return line.filter((q, i) => !q.hill && (gilded(P, q.id) || line.slice(i + 1).some(o => before(P, q.id, o.id, o.hill)))).map(q => q.id);
  }
  // Everybody can see out. Whoever sits in front of somebody's eyes moves over a little, and so does the other, and he keeps his head down; and if
  // that is not enough he is a little smaller, but not by much.
  function apart(list, out) {
    const { W, U } = V,
      who = list.map(q => q.id),
      hill = {},
      first = {},
      up = id => (hill[id] ? TALL : shape(id).top) - out[id].hide,
      high = id => up(id) * out[id].z,
      // in front of the Moon there is no room, and none behind the count
      room = (id, x) => Math.max(U * 0.08, out[id].base - roof(x, out[id].z * 0.4) - (out[id].front ? U * 0.066 : 0));
    for (const q of list) hill[q.id] = q.hill;
    for (const id of who) first[id] = { z: out[id].z, x: out[id].x };
    for (let pass = 0; pass < 24; pass++) {
      const line = who.slice().sort((a, b) => (out[a].front ? 1 : 0) - (out[b].front ? 1 : 0) || high(b) - high(a));
      let clear = true;
      for (let i = 0; i < line.length; i++) {
        const o = out[line[i]];
        if (!hill[line[i]] && gilded(out, line[i])) {
          clear = false;
          o.x = clamp(o.x + (Math.sign(o.x - golden().x) || -1) * U * 0.011, o.z * 0.4, W - o.z * 0.4);
        }
        for (let j = i + 1; j < line.length; j++) {
          const a = out[line[i]],
            b = out[line[j]];
          if (hill[line[i]] || !before(out, line[i], line[j], hill[line[j]])) continue;
          clear = false;
          const way = Math.sign(b.x - a.x || first[line[j]].x - W / 2 || 1),
            step = U * 0.011,
            move = (id, by) => {
              const o = out[id],
                x = clamp(clamp(o.x + by, first[id].x - U * 0.09, first[id].x + U * 0.09), o.z * 0.4, W - o.z * 0.4);
              if (room(id, x) >= Math.min(high(id), up(id) * first[id].z * 0.8)) o.x = x; // but not to where it would have to be a dwarf
            };
          move(line[j], way * step);
          move(line[i], -way * step);
          if (hill[line[j]]) continue; // there have to be five hundred of them on it
          b.hide = Math.max(b.hide, Math.min(shape(line[j]).deep * 0.6, b.hide + 0.01)); // his face is still to be seen himself
          if (pass > 2) b.z = Math.max(first[line[j]].z * 0.7, b.z * 0.975);
          b.y = b.base + b.hide * b.z;
        }
      }
      if (clear) break;
    }
    // and still nobody is in front of the Moon, or behind the count
    for (const id of who) {
      const o = out[id];
      if (high(id) > room(id, o.x)) o.z = room(id, o.x) / up(id);
      o.y = o.base + o.hide * o.z;
      o.broad = o.z * 0.84;
    }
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
      key = [size, Math.ceil((V.hudW || 0) / 70), Math.round(V.hudH), V.moon.y, TE.gild ? TE.gild.key : '', ...list.map(id => id + (s.giga[id] ? s.giga[id].lv : 'h'))].join();
    for (const id of list) {
      const q = sitting.get(id);
      if (q) q.flag = flags.includes(id);
    }
    if (key === placed && !now) return;
    const jump = now || !placed.startsWith(size);
    placed = key;
    for (const [id, q] of sitting) if (!list.includes(id) || (q.giga && !s.giga[id])) leave(q, now); // it was another life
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
      const waits = (show && show.kind === id) || queue.some(e => e.kind === id);
      if (g && !q.giga && !waits) q.giga = true;
      if (!waits || q.fresh) q.gone = !q.giga && !q.flag; // there is nothing to be seen yet where it is going to sit
      q.lv = g ? g.lv : 0;
    }
    const P = places(list.map(id => ({ id, spot: sitting.get(id).spot, hill: !s.giga[id], k: s.giga[id] ? BUILD[id] * grownBy(s.giga[id].lv) : 1 })));
    for (const id of list) {
      const q = sitting.get(id);
      q.to = P[id];
      q.front = P[id].front;
      if (q.fresh || jump) {
        settle(q);
        if (q.fresh && !q.giga) q.rose = 0; // the hill has to come up first
        q.fresh = false;
      }
    }
    // whoever is not so tall stands further forward
    const up = q => (tall(q) - q.to.hide) * q.to.z;
    inLine = [...sitting.values()].sort((a, b) => (a.front ? 1 : 0) - (b.front ? 1 : 0) || up(b) - up(a));
  }
  const settle = q => Object.assign(q, { x: q.to.x, y: q.to.y, size: q.to.z, base: q.to.base, hide: q.to.hide, broad: q.to.broad });
  function leave(q, now) {
    if (now || q.giga || !(q.rose > 0)) {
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
    return q ? { x: q.x, y: q.y, z: q.size } : { x: V.W * 0.3, y: V.hz * V.H, z: V.U * 0.3 };
  }

  /* ---------- small pictures ---------- */
  // One of them, painted once and stamped as often as you like. how: what it is doing. mist: how much of the evening is in between.
  const cuts = TE.lost.keep(new Map()),
    BOX = { x: 1.2, w: 2.4, y: 1.24, h: 1.72 }, // the paper it is on, as shares of its size: from its left to its feet, and so on
    HOW = {
      sit: { look: { x: 0, y: 0.1 } },
      left: { look: { x: -0.9, y: 0 } },
      right: { look: { x: 0.9, y: 0 } },
      shut: { blink: 1 },
      skin: { blink: 1 }, // only that, and nobody in it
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
    if (mist || how === 'skin') {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = how === 'skin' ? 'rgba(232,238,214,.84)' : alpha(TE.light.haze || '#8fb0a0', mist);
      c.fillRect(0, 0, s.cv.width, s.cv.height);
    }
    return s;
  }
  const dab = (c, s, x, y, z, kx = 1, ky = 1) => c.drawImage(s.cv, x - z * BOX.x * kx, y - z * BOX.y * ky, z * BOX.w * kx, z * BOX.h * ky);

  /* ---------- how a giga frog is painted ---------- */
  // Each on a sheet of its own, and only again when it has moved its eyes or the light has changed. In between it breathes, and that is only the
  // picture getting a little larger and smaller. What it sits behind is on another sheet, and does not breathe.
  const WIDE = 2.2, // from one side of the sheet to the other, as a share of its size
    MOST = 440; // no larger than this in real pixels. It is far away, and there is some mist
  const high = q => tall(q) - q.hide + (TE.toads.drawJaw ? 0.32 : 0.14), // how far up the sheet goes from the edge of the bank. At night there is some
    // light round the eyes, and those who have a jaw throw their heads back
    step = (v, n) => Math.round(v * n) / n;
  let digging = 0;
  function poseOf(q) {
    const P = {
      look: { x: step(q.look.x, 11), y: step(q.look.y, 11) },
      ...{ blink: step(q.blink, 9), wide: step(q.wide, 5), open: step(q.open, 12), puff: step(q.puff, 10) },
      ...{ gulp: q.gulp ? step(Math.sin(q.gulp * Math.PI), 8) : 0, side: q.side, glow: step(q.glow, 14), squash: 0, lean: 0, t: V.t }
    };
    // a frog that has a jaw opens its mouth another way when it is after something (see toads.js)
    if (q.licks && TE.toads.drawJaw) Object.assign(P, { strike: P.open, aim: step(q.aimed, 14), open: 0 });
    V.posed(q, P);
    if (pose[q.id]) pose[q.id](P, q);
    return P;
  }
  // What breathing does to it, and to everybody who stands on it: how much broader and taller it is just now, seen from the edge of the bank.
  const swelling = q => {
    const s = q.sq + (q.giga ? q.breath * 1.6 : 0);
    return [1 + s * 0.07, 1 - s * 0.11];
  };
  // Where its tongue starts, in the picture that is there just now.
  function mouth(q) {
    const cut = cutOut.mouth(q, swelling(q));
    if (cut) return cut;
    const at = (TE.toads.mouthAt || TE.toads.mouthPoint)(TE.variants.dress(q.id), q.P || {}),
      [kx, ky] = swelling(q),
      z = q.size / 100;
    return { x: q.x + q.dx + at.x * z * kx, y: q.base - q.hop + (q.hide * q.size + at.y * z) * ky };
  }
  const sheet = (cv, w, h) => {
    if (!cv) return paper(w, h);
    if (cv.width !== w || cv.height !== h) Object.assign(cv, { width: w, height: h });
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, w, h);
    return cv;
  };
  // Does it look different from its picture? What it should look like is in q.now.
  function changed(q) {
    const P = poseOf(q),
      name = TE.variants.dress(q.id),
      light = TE.light.stamp(),
      px = cutOut.on && q.to ? Math.min(q.to.z * V.dpr, cutOut.MOST) : Math.min(q.size * V.dpr, MOST); // a sheet that is cut to size is not cut anew while he grows
    if (great.some(g => g.q === q)) P.out = true;
    const key = [name, Math.round(px / 5), Math.round(q.hide * 40), q.front, P.look.x, P.look.y, P.blink, P.wide, P.open, P.puff, P.gulp, P.side, P.glow, P.wink, P.squash, P.cheeks, P.tongue, P.strike, P.aim, P.out].join();
    if (light !== q.light) {
      q.light = light;
      q.stale = 3; // the light reaches everybody within a few frames, and not all at once
    }
    q.now = { P, name, px, key };
    return key !== q.key || q.stale > 0;
  }
  function repaint(q) {
    const { P, name, px, key } = q.now,
      z = q.size,
      cut = cutOut.painter(q, name, px, P),
      d = px / z,
      on = (cv, paint) => {
        cv = sheet(cv, Math.ceil(z * WIDE * d), Math.ceil(z * high(q) * d));
        const c = cv.getContext('2d');
        c.setTransform(d, 0, 0, d, (z * WIDE * d) / 2, z * high(q) * d); // (0, 0) is the edge of the bank under it
        paint(c, name, 0, q.hide * z, z, P, d, 'far', V.sideOf(q));
        if (!cutOut.misty(c, q, cut)) misty(c, z, V.bg.light(), q.front ? 0.13 : 0.24, 0.98); // no wider than the widest of them
        return cv;
      };
    if (key === q.key) q.stale--;
    q.key = key;
    q.P = P;
    q.painted = V.t;
    q.cv = on(q.cv, cut || drawToad);
    if (P.strike > 0.02) q.jaw = on(q.jaw, TE.toads.drawJaw); // the lower lip once more, to go in front of the tongue
  }
  // Whoever is doing something is painted at once. Of the others, who have only moved their eyes, it is those who have waited longest.
  function touchUp(list, most) {
    const due = [];
    for (const q of list) {
      if (!q.giga || q.gone || away[q.id] || !changed(q)) continue;
      if (!q.cv || lively(q)) repaint(q);
      else due.push(q);
    }
    due.sort((a, b) => a.painted - b.painted);
    for (let i = 0; i < Math.min(most, due.length); i++) repaint(due[i]);
  }
  // The bank under it, down to where the water starts, or the whole hill if there is nobody yet.
  function place(q) {
    const light = TE.light.stamp(),
      z = q.size,
      px = Math.min(z * V.dpr, MOST),
      up = q.giga ? 0.44 : high(q),
      key = [q.giga, Math.round(px / 5), Math.round(q.hide * 40), q.giga || Math.round(q.broad / 4), q.front, S().pond].join();
    if (key === q.under && light === q.dug) return q.gr;
    if (digging <= 0 && q.gr) return q.gr;
    digging--;
    q.under = key;
    q.dug = light;
    const d = px / z,
      low = Math.max(0, V.hz * V.H + 1 - q.base),
      c = (q.gr = sheet(q.gr, Math.ceil(z * 2.5 * d), Math.ceil((z * up + low) * d))).getContext('2d'),
      L = V.bg.light();
    q.lip = up; // (not q.up: that is for toads who are being carried)
    q.low = low;
    c.setTransform(d, 0, 0, d, z * 1.25 * d, z * up * d);
    if (!q.giga && !cutOut.hill(c, q, L, dome(z, q.hide, q.broad), d)) hill(c, q, L);
    if (!cutOut.ground(c, q, z, L, low, d)) ground(c, q, z, L);
    return q.gr;
  }
  // The evening is in between, and there is more of it further down; and at night all of it is darker. That is three sheets on top of one another,
  // and because it is done for every one of their pictures they are added up first, and there is only one.
  function misty(c, z, L, much, wide = 2) {
    const tone = mix(TE.light.haze || L.far, L.glow, 0.14),
      dark = L.shade > 0.01 ? L.shade * 0.5 : 0,
      sheet = g => {
        const all = (much + g - much * g) * (1 - dark),
          a = all + dark;
        return a > 0 ? alpha(mix(tone, NIGHT, dark / a), a) : alpha(tone, 0);
      },
      g = c.createLinearGradient(0, -z * 0.66, 0, z * 0.02);
    g.addColorStop(0, sheet(0));
    g.addColorStop(1, sheet(0.4 - 0.12 * L.night));
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = g;
    c.fillRect(-z * wide, -z * 2, z * wide * 2, z * 3);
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
    c.lineTo(z * 0.95, z);
    c.lineTo(-z * 0.95, z);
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
  const dome = (z, hide, broad) => ({ b: z * (TALL - hide) * 0.86, a: Math.min(broad, z * (TALL - hide) * 0.95) });
  function hill(c, q, L) {
    const { a, b } = dome(q.size, q.hide, q.broad),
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
    c.fillStyle = shaded(L, mix(col, L.near, 0.1));
    c.fill();
    c.save();
    c.clip();
    // lit from one side, like the trees
    for (const [k, v] of [
      [0.9, 0.42],
      [0.66, 0.36]
    ]) {
      oval(c, side * a * (1 - k) * 1.05, b * 0.12, a * k, b * (k + 0.13));
      c.fillStyle = alpha(shaded(L, lit), v);
      c.fill();
    }
    // it has been walked on: the grass is lighter where the rows are going to be
    for (let i = 0; i < 5; i++) {
      const y = 0.2 + i * 0.17;
      c.beginPath();
      c.ellipse(0, b * 0.02, a * (1 - y * 0.2), b * (1 - y), 0, Math.PI, TAU);
      c.lineWidth = b * 0.045;
      c.strokeStyle = alpha(shaded(L, col), 0.2);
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
  const outlines = new Map(),
    widths = {}; // and how far it goes to either side, elbows and all
  function outline(id) {
    const cut = cutOut.shape(id);
    if (cut) {
      widths[id] = cut.wide;
      return cut.line;
    }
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
      let far = 0;
      for (let y = 0; y < 150; y += 3) for (let x = 0; x < 240; x++) if (d[(y * 240 + x) * 4 + 3] > 60) far = Math.max(far, Math.abs(x - 120));
      widths[id] = far / 100;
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
  const small = () => clamp(V.U * 0.0185, 6.4, 17); // how large one of them is
  function standing(q) {
    const z = small(),
      out = [],
      dx = z * 0.7,
      dy = z * 0.47;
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
    const { a, b } = dome(q.to.z, q.to.hide, q.to.broad),
      rough = seeded(77); // they are toads, and not soldiers
    for (let r = 0; out.length < X.NEED; r++) {
      const y = b * 0.985 - r * dy;
      if (y < b * 0.05) break;
      const half = a * Math.sqrt(1 - (y / b) ** 2) * 0.96 - z * 0.3,
        n = Math.max(1, Math.floor((2 * half) / dx) + 1),
        row = [];
      for (let i = 0; i < n; i++) row.push([(i - (n - 1) / 2) * dx + (r % 2 ? dx * 0.24 : 0) + (rough() - 0.5) * dx * 0.34, -y + (rough() - 0.5) * dy * 0.4]);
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
      co = q.co || (q.co = { n: 0, at: [], key: '', cv: [], walk: [], hop: [0, 0, 0], hopv: [0, 0, 0], wait: 0.2, next: 0, flag: 0, col: '#a9dc7c' }),
      key = [q.giga, Math.round(q.to.z), Math.round(q.to.hide * 100), Math.round(q.to.broad), V.U, V.dpr].join();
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
  let mustered = -9; // when somebody last did all of a hill
  function muster(q, co) {
    const name = TE.variants.dress(q.id),
      z = small(),
      mist = q.front ? 0.1 : 0.16,
      kinds = ['sit', 'left', 'right', 'sit', 'shut'].map(how => cut(name, z, how, 'far', mist)),
      made = name + kinds.reduce((n, s) => n + s.made, 0),
      n = Math.min(co.n, co.at.length),
      most = Math.min(co.at.length, Math.ceil((n + 1) / 100) * 100); // paper for the next hundred
    // All of them again is a lot of work. If it is only the light, it can wait until that has come to rest, and nobody else is busy with it.
    if (!co.painted || n < co.painted || most !== co.most || (made !== co.made && kinds.every(s => s.stale <= 0) && V.t - mustered > 0.12)) {
      mustered = V.t;
      co.made = made;
      co.most = most;
      co.painted = 0;
      let l = 0,
        t = 0,
        b = -1e9;
      for (let i = 0; i < most; i++) {
        const [x, y] = co.at[i];
        l = Math.max(l, Math.abs(x));
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
      Object.assign(co, { l: l + z * 1.3, t: t - z * 1.4, b: b + z * 0.6 });
      const w = Math.ceil(co.l * 2 * V.dpr),
        h = Math.ceil((co.b - co.t) * V.dpr);
      for (let i = 0; i <= SHEETS; i++) co.cv[i] = sheet(co.cv[i], w, h); // and one more, with everybody on it, for as long as nobody hops
    }
    for (let i = co.painted; i < n; i++) {
      const [x, y] = co.at[i];
      for (const cv of [co.cv[(i * 7 + (i >> 3)) % SHEETS], co.cv[SHEETS]]) {
        const c = cv.getContext('2d');
        c.setTransform(V.dpr, 0, 0, V.dpr, co.l * V.dpr, -co.t * V.dpr);
        dab(c, kinds[(i * 11 + (i >> 2)) % 5], x, y, z);
      }
    }
    co.painted = n;
  }
  function stepCompany(q, dt) {
    const co = q.co,
      z = small();
    if (co.leaving) return;
    if ((co.look = (co.look || 0) - dt) < 0) {
      co.look = 0.25;
      company(q);
      if (co.n > co.want) co.n = co.want;
    }
    // whoever is new comes up the hill, from behind the cows
    let coming = 0;
    for (const w of co.walk) coming += w.k;
    const short = co.want - co.n - coming;
    if (short > 0 && q.rose > 0.9 && (co.wait -= dt) <= 0) {
      const many = short > 9, // a great many at once come in a hurry, and each of those you see brings some others
        k = many ? Math.ceil(short / 15) : 1,
        i = Math.min(co.n + coming, co.at.length - 1),
        [x, y] = co.at[i] || [0, 0],
        d = Math.random() < 0.5 ? -1 : 1;
      co.wait = many ? 0.034 : rnd(0.12, 0.3);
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
    co.flag = Math.min(1, co.flag + dt * 2.2 * (q.rose > 0.9 ? 1 : 0));
  }
  const hurrah = co => {
    if (!V.calm) for (let i = 0; i < SHEETS; i++) V.after(i * 0.09, () => (co.hopv[i] = small() * 8.5));
  };
  // kx, ky: how it is breathing, whoever they are standing on.
  function drawCompany(c, q, kx, ky) {
    const co = q.co;
    if (!co || !co.at.length) return;
    if (co.leaving) {
      // they are on their way down: every sheet in its turn is empty, and those who were on it are among the crowd (see begin)
      for (let i = 0; i < SHEETS; i++) if (co.leaving < (i + 1) / SHEETS && co.cv[i]) c.drawImage(co.cv[i], q.x - co.l * kx, q.base + co.t * ky, co.l * 2 * kx, (co.b - co.t) * ky);
      return;
    }
    const k = q.size / q.to.z,
      z = small(),
      x = q.x + q.dx,
      y = q.base - q.hop;
    const [fx, fy] = co.at[0];
    flag(c, x + fx * k * kx, y + (fy + z * 0.1) * k * ky, V.U * (q.giga ? 0.05 : 0.062), V.U * 0.043, co.col, co.flag, q.seed);
    muster(q, co);
    if (co.painted) {
      const still = !(co.hop[0] || co.hop[1] || co.hop[2]);
      for (let i = still ? SHEETS : 0; i < (still ? SHEETS + 1 : SHEETS); i++)
        c.drawImage(co.cv[i], x - co.l * k * kx, y + (co.t - (still ? 0 : co.hop[i])) * k * ky, co.l * 2 * k * kx, (co.b - co.t) * k * ky);
    }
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
  // h: how long the reed is, l: the leaf. A negative one points the other way. k: how far up it has got.
  function flag(c, x, y, h, l, col, k, seed) {
    if (k <= 0) return;
    l *= Math.min(1, k * 1.6); // it unfolds on the way up
    const top = y - h * past(k);
    if (cutOut.flag(c, x, y, top, h, l, col, seed)) return;
    const
      sway = Math.sin(V.t * 1.7 + seed) * (V.calm ? 0.3 : 1),
      tx = x + sway * h * 0.03,
      w = Math.max(1, Math.abs(l) * 0.062),
      t = Math.abs(l);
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
      b = Math.sin(V.t * 2.9 + seed) * t * 0.07,
      leaf = () => {
        c.beginPath();
        c.moveTo(tx, top);
        c.bezierCurveTo(tx + l * 0.3, top - t * 0.32, tx + l * 0.72, top - t * 0.24 + b, tx + l * Math.cos(a), top + t * Math.sin(a) + b);
        c.bezierCurveTo(tx + l * 0.7, top + t * 0.36 + b, tx + l * 0.24, top + t * 0.4, tx, top + t * 0.24);
        c.closePath();
      };
    leaf();
    c.lineWidth = w * 2;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.moveTo(tx, top + t * 0.12);
    c.quadraticCurveTo(tx + l * 0.5, top + t * 0.02 + b, tx + l * 0.86, top + t * 0.12 + b);
    c.lineWidth = Math.max(0.8, w * 0.7);
    c.strokeStyle = alpha(INK, 0.45);
    c.stroke();
  }

  /* ---------- all of them behind the bank ---------- */
  // On one sheet, as wide as the pond, and that is what goes on the screen, and into the water upside down. All of it is put together again a few
  // times a second, which is enough for breathing. Whoever opens a mouth, sits down or hops is painted in between, and only that piece of the sheet.
  let pace = 0.016; // how long a frame takes, on average
  const range = { cv: null, at: -9, half: -9, top: 0, tall: 1, from: 0, key: '' };
  let hasty = 0, // until when all of them are painted every time
    light = null, // and when the light last changed
    lightAt = -9;
  const pieces = []; // from where to where, across the pond: [left, right]
  // How often somebody has to be painted. 2: every time. 1: every other time. 0: together with everybody else.
  function lively(q) {
    const co = q.co;
    if (V.t < hasty || q.rose < 1 || q.swell > 0 || Math.abs(q.sqv) > 0.3 || pose[q.id] || (show && show.kind === q.id) || great.some(g => g.q === q)) return 2;
    if (q.busy > 0 || q.blinkT > 0 || q.gulp > 0 || q.open > 0 || q.puff > 0 || q.hop || Math.abs(q.x - q.to.x) > 0.4 || Math.abs(q.size - q.to.z) > 0.4) return 1;
    return co && (co.walk.length || co.hop[0] || co.hop[1] || co.hop[2] || co.flag < 1) ? 1 : 0;
  }
  // How far somebody goes to the left and to the right, tongue and all. some: only what moves. The grass in front of it does not.
  function span(q, some) {
    const co = q.co,
      far = outline(q.id) && widths[q.id] && !(q.licks && TE.toads.drawJaw) ? Math.min(1.1, widths[q.id] * 1.08) : 1.1,
      r = !some || q.rose < 1 || q.swell > 0 ? q.size * 1.28 : q.giga ? q.size * far + V.U * 0.012 : co && co.l ? co.l + V.U * 0.02 : q.size * 1.28,
      w = r + (co && co.walk.length ? V.U * 0.13 : 0),
      s = [q.x + Math.min(0, q.dx) - w, q.x + Math.max(0, q.dx) + w];
    for (const g of great)
      if (g.q === q) {
        s[0] = Math.min(s[0], g.x - V.U * 0.14);
        s[1] = Math.max(s[1], g.x + V.U * 0.14);
      }
    return s;
  }
  function draw(c) {
    if (V.only || V.egg || !inLine.length) return;
    const { dpr, U } = V,
      whole = v => Math.round(v * dpr) / dpr,
      bank = V.hz * V.H,
      top = whole(Math.max(0, bank - U * 0.88)),
      low = whole(bank + 2 - top),
      key = [V.W, V.H, dpr, S().pond].join(),
      late = V.slow || pace > 0.026 ? 1.7 : 1; // breathing can be painted less often than that, and nobody will know
    if (TE.light.stamp() !== light) {
      light = TE.light.stamp();
      lightAt = V.t;
    }
    const some = (digging = V.t - lightAt < 1.2 ? 3 : 2);
    cutOut.tend(inLine, show);
    // how far up there is anything on it. What is above that is always empty, and need not be shown
    let up = U * 0.1;
    for (const q of inLine) up = Math.max(up, (tall(q) - q.hide + 0.2 * q.open) * q.size * 1.04 + q.hop + U * 0.12);
    for (const g of great) up = Math.max(up, bank - g.y + U * 0.12);
    const from = whole(Math.max(top, bank - Math.ceil(up / 24) * 24));
    columns(from);
    if (key !== range.key) {
      range.cv = sheet(range.cv, Math.ceil(V.W * dpr), Math.round(low * dpr));
      Object.assign(range, { key, at: -9, top, tall: low, from });
    }
    const k = range.cv.getContext('2d'),
      paint = (l, r, piece) => {
        l = Math.floor(Math.max(0, l) * dpr) / dpr;
        r = Math.ceil(Math.min(V.W, r) * dpr) / dpr;
        if (r <= l) return;
        k.save();
        k.beginPath();
        k.rect(l, from, r - l, V.H);
        k.clip();
        k.clearRect(l, from, r - l, V.H);
        assemble(k, l, r, piece);
        k.restore();
      };
    k.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
    if (from > range.from) k.clearRect(0, range.from, V.W, from - range.from);
    range.from = from;
    if (V.t < range.at || V.t - range.at > 0.085 * late) {
      touchUp(inLine, some);
      paint(0, V.W);
      range.at = range.half = V.t;
      for (const q of inLine) q.was = span(q, true);
    } else {
      const half = V.t - range.half > 0.03 * late;
      pieces.length = 0;
      for (const q of inLine) {
        const n = lively(q);
        if (n < 2 && !(n && half)) continue;
        touchUp([q], 1);
        const s = span(q, true),
          was = q.was || s;
        q.was = s;
        pieces.push([Math.min(s[0], was[0]), Math.max(s[1], was[1])]);
      }
      if (half) range.half = V.t;
      if (pieces.length) {
        pieces.sort((a, b) => a[0] - b[0]);
        let [l, r] = pieces[0];
        for (const p of pieces) {
          if (p[0] > r) {
            paint(l, r, true);
            [l, r] = p;
          }
          r = Math.max(r, p[1]);
        }
        paint(l, r, true);
      }
    }
    c.globalAlpha = V.seen === undefined ? 1 : V.seen;
    lay(c);
    c.globalAlpha = 1;
  }
  const lay = c => {
    const d = V.dpr,
      low = range.top + range.tall;
    for (const [l, r, y] of cols) c.drawImage(range.cv, l * d, (y - range.top) * d, (r - l) * d, (low - y) * d, l, y, r - l, low - y);
  };
  // Where there is anybody: [left, right, top]. There are gaps between them, and most of them do not go up as far as the largest.
  let cols = [];
  function columns(from) {
    const { dpr, U } = V,
      bank = V.hz * V.H,
      wide = Math.ceil(V.W * dpr) / dpr;
    cols = [];
    for (const q of inLine) {
      if (q.gone || q.rose <= 0) continue;
      const [l, r] = span(q);
      let up = (tall(q) - q.hide + 0.2 * q.open) * q.size * 1.04 + q.hop + U * 0.12 + Math.max(0, bank - q.base);
      for (const g of great) if (g.q === q) up = Math.max(up, bank - g.y + U * 0.12);
      if (r > 0 && l < V.W) cols.push([Math.floor(Math.max(0, l) * dpr) / dpr, Math.min(wide, Math.ceil(r * dpr) / dpr), Math.max(from, Math.floor((bank - up) * dpr) / dpr)]);
    }
    cols.sort((a, b) => a[0] - b[0]);
    // two of them in front of one another are one, because nobody is to be put on the screen twice
    cols = cols.reduce((a, q) => {
      const p = a[a.length - 1];
      if (p && q[0] < p[1]) Object.assign(p, [p[0], Math.max(p[1], q[1]), Math.min(p[2], q[2])]);
      else a.push(q);
      return a;
    }, []);
  }
  // Everybody who can be seen between l and r. piece: that is not all of it, and the ground has to look as it does on either side.
  function assemble(c, l, r, piece) {
    for (const q of inLine) {
      if (q.gone || q.rose <= 0) continue;
      const [from, to] = span(q);
      if (from > r || to < l) continue;
      const z = q.size,
        x = q.x + q.dx,
        [kx, k] = swelling(q),
        ky = k * (q.rose < 1 && !q.giga ? past(q.rose) : 1),
        cv = q.giga && !away[q.id] ? q.cv : null,
        gr = piece && q.gr && lively(q) < 2 ? q.gr : place(q),
        w = z * WIDE * kx,
        h = z * high(q) * ky;
      if (cv) {
        if (q.rose < 1) {
          // it is still coming up from behind the bank
          c.save();
          c.beginPath();
          c.rect(0, 0, V.W, q.base);
          c.clip();
          c.drawImage(cv, x - w / 2, q.base - h * soft(q.rose), w, h);
          c.restore();
        } else c.drawImage(cv, x - w / 2, q.base - q.hop - h, w, h);
      }
      const up = z * q.lip * (q.giga ? 1 : ky);
      c.drawImage(gr, q.x - z * 1.25, q.base - up, z * 2.5, up + q.low);
      if (q.co && !away[q.id]) drawCompany(c, q, kx, ky);
      if (great.some(g => g.q === q)) {
        drawGreat(c, q);
        if (cv && q.P.strike > 0.02) c.drawImage(q.jaw, x - w / 2, q.base - q.hop - h, w, h);
      }
    }
  }

  /* ---------- what they do all day ---------- */
  // Everything a small one does, and all of it slowly.
  const watch = (q, x, y, secs) => Object.assign(q, { at: { x, y }, atT: V.t + secs });
  function live(q, dt) {
    const to = q.to,
      k = 1 - Math.exp(-dt * (q.swell > 0 ? 11 : 2.4));
    if (q.swell > 0) q.swell -= dt;
    if (to && !q.going && !q.hold) {
      q.x += (to.x - q.x) * k;
      q.y += (to.y - q.y) * k;
      q.size += (to.z - q.size) * k;
      q.base += (to.base - q.base) * k;
      q.hide += (to.hide - q.hide) * k;
      q.broad += (to.broad - q.broad) * k;
    }
    // a heavy spring
    if (q.sq || q.sqv)
      for (let n = Math.ceil(dt / 0.02), i = 0; i < n; i++) {
        q.sqv += ((-q.sq * 80 - q.sqv * 7) * dt) / n;
        q.sq = clamp(q.sq + (q.sqv * dt) / n, -1.4, 1.9);
      }
    if (!q.giga || q.rose < 1) q.rose = q.going ? q.rose - dt * 1.6 : Math.min(1, q.rose + dt * (q.giga ? 0.7 : 1.15));
    if (!q.giga) return;
    // its ability is ready. It has something in its throat, and there is a light on it
    if (q.shine !== undefined && !q.busy) {
      const t = V.t - q.shine;
      q.glow = 0.17 * bump(t, 0, 1.5);
      if (t < 0.1 && !(q.gulp > 0)) {
        q.gulp = 1;
        q.side = 0;
      }
      if (t > 1.5) {
        q.shine = undefined;
        q.nextShine = V.t + rnd(7, 13);
      }
    } else if (V.t > (q.nextShine || 0)) {
      if (!S().cool['giga.' + q.id]) q.shine = V.t;
      q.nextShine = V.t + 3;
    }
    q.breath = Math.sin(V.t * 0.95 + q.seed * 3) * 0.055;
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
    if (q.open < 0.03 && !out) {
      q.open = 0;
      q.licks = false;
    }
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
    if (q.bye === undefined) return;
    q.bye += dt * (S().life.metas < 2 ? 1 : 2.3); // as fast as it is told in lives.js
    q.hop = V.leaving ? -q.size * 0.5 * soft(ramp(q.bye, 0.8, (q.bed || 1.4) + 0.3)) : 0;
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

  /* ---------- small birds ---------- */
  // They sit on whoever is large enough. When it opens its mouth they think of something else to do, and come back.
  const birds = [];
  const perch = (q, u) => {
    // on the highest part of it, on one side or the other
    const o = outline(q.id),
      E = LOOKS[q.id].eye || { x: 26 },
      x = u < 0 ? -E.x : E.x,
      i = clamp(Math.round(x / 2 + 30 + (Math.abs(u) - 0.5) * 6), 0, 60);
    return [q.x + (((i - 30) * 2) / 100) * q.size, q.base - q.hop - (o[i] - q.hide) * q.size * (1 - (q.sq + q.breath * 1.6) * 0.11)];
  };
  function flock(first) {
    const list = inLine.filter(q => q.giga && !q.gone && !away[q.id]),
      want = V.only || !list.length ? 0 : Math.min(5, 1 + list.length);
    while (birds.length < want) {
      const b = { on: null, u: 0, x: V.W * (Math.random() < 0.5 ? -0.06 : 1.06), y: V.H * rnd(0.2, 0.4), t: 0, fly: 0, wait: rnd(0, 3), seed: Math.random() * 9, d: 1, from: null };
      birds.push(b);
      if (first) land(b, pick(list));
    }
    if (birds.length > want) birds.length = want;
  }
  function land(b, q) {
    b.on = q;
    b.u = pick([-0.75, -0.35, 0.35, 0.75]);
    b.fly = 0;
  }
  const startle = q => {
    for (const b of birds)
      if (b.on === q || !q) {
        if (!b.on) continue;
        [b.x, b.y] = perch(b.on, b.u);
        b.on = null;
        b.wait = rnd(1.6, 4);
        b.vx = rnd(-0.3, 0.3) * V.U;
        b.vy = -rnd(0.12, 0.24) * V.U;
      }
  };
  function stepBirds(dt) {
    for (const b of birds) {
      b.t += dt;
      if (b.on) {
        if (!inLine.includes(b.on) || b.on.gone || away[b.on.id]) {
          startle(b.on);
          b.on = null;
        } else if (!V.calm && Math.random() < dt * 0.02) startle(b.on);
        continue;
      }
      if ((b.wait -= dt) > 0 || !b.to) {
        if (b.wait <= 0) {
          const list = inLine.filter(q => q.giga && !q.gone && !(q.busy > 0) && !away[q.id]);
          if (list.length) b.to = [pick(list), pick([-0.75, -0.35, 0.35, 0.75])];
          b.wait = 0.01;
        }
        // round in a circle, not too high
        const cx = V.W * (0.35 + 0.3 * Math.sin(b.seed)),
          cy = V.hz * V.H - V.U * 0.33;
        b.vx += ((cx - b.x) * 1.4 + Math.cos(b.t * 2 + b.seed) * V.U * 0.9 - b.vx * 1.1) * dt;
        b.vy += ((cy - b.y) * 2.2 + Math.sin(b.t * 2.6 + b.seed) * V.U * 0.5 - b.vy * 1.3) * dt;
      } else {
        const [q, u] = b.to;
        if (!inLine.includes(q) || q.gone || q.busy > 0) {
          b.to = null;
          continue;
        }
        const [x, y] = perch(q, u),
          dx = x - b.x,
          dy = y - b.y,
          m = Math.hypot(dx, dy);
        if (m < V.U * 0.012) {
          land(b, q);
          b.u = u;
          b.to = null;
          continue;
        }
        const v = V.U * Math.min(0.42, 0.08 + (m / V.U) * 1.3);
        b.vx += ((dx / m) * v - b.vx) * Math.min(1, dt * 5);
        b.vy += ((dy / m) * v - b.vy) * Math.min(1, dt * 5);
      }
      b.vx = b.vx || 0;
      b.vy = b.vy || 0;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.d = b.vx < 0 ? -1 : 1;
    }
  }
  function drawBirds(c) {
    if (!birds.length || V.only || V.egg) return;
    const z = Math.max(4.6, V.U * 0.0125),
      L = V.bg.light(),
      col = shaded(L, mix('#2c3a3c', L.near, 0.3)),
      pale = shaded(L, mix('#d9d2b4', L.far, 0.35)),
      asleep = L.night > 0.6;
    c.lineCap = c.lineJoin = 'round';
    for (const b of birds) {
      let { x, y } = b;
      if (b.on) [x, y] = perch(b.on, b.u);
      if (cutOut.on) {
        c.save();
        c.translate(x, y);
        c.scale(b.on ? (Math.sin(b.t * 0.37 + b.seed) > 0 ? 1 : -1) : b.d, 1);
        cutOut.bird(c, b, z, asleep, b.on ? null : Math.sin(b.t * 17 + b.seed));
        c.restore();
        continue;
      }
      const hop = b.on && !asleep && Math.sin(b.t * 1.3 + b.seed) > 0.93 ? Math.abs(Math.sin(b.t * 11)) * z * 0.35 : 0,
        d = b.on ? (Math.sin(b.t * 0.37 + b.seed) > 0 ? 1 : -1) : b.d;
      c.save();
      c.translate(x, y - hop);
      c.scale(d, 1);
      if (b.on) {
        c.beginPath();
        c.moveTo(-z * 0.4, -z * 0.55);
        c.lineTo(-z * 1.15, -z * 0.3);
        c.lineWidth = z * 0.3;
        c.strokeStyle = col;
        c.stroke();
        oval(c, 0, -z * 0.62, z * 0.62, z * (asleep ? 0.6 : 0.5));
        c.fillStyle = col;
        c.fill();
        oval(c, z * 0.12, -z * 0.45, z * 0.4, z * 0.3);
        c.fillStyle = pale;
        c.fill();
        if (!asleep) {
          oval(c, z * 0.46, -z * 1.16, z * 0.36, z * 0.34);
          c.fillStyle = col;
          c.fill();
          c.beginPath();
          c.moveTo(z * 0.76, -z * 1.26);
          c.lineTo(z * 1.14, -z * 1.12);
          c.lineTo(z * 0.74, -z * 1.02);
          c.fillStyle = '#e8a13a';
          c.fill();
        }
      } else {
        const w = Math.sin(b.t * 17 + b.seed) * z * 0.95;
        oval(c, 0, 0, z * 0.72, z * 0.36);
        c.fillStyle = col;
        c.fill();
        c.beginPath();
        c.moveTo(-z * 1.25, -w);
        c.quadraticCurveTo(-z * 0.5, -w * 0.9 - z * 0.24, 0, 0);
        c.quadraticCurveTo(z * 0.6, -w * 0.9 - z * 0.24, z * 1.3, -w);
        c.lineWidth = Math.max(1, z * 0.3);
        c.strokeStyle = col;
        c.stroke();
      }
      c.restore();
    }
  }

  /* ---------- it catches something ---------- */
  // Now and then a great slow tongue comes out from the horizon. Some of them do not have one, and only open their mouths, and that is enough.
  let nextLick = 2;
  const caught = {}, // kind: when it was last seen to catch something
    pulled = []; // flies on their way into a mouth without a tongue
  const able = q => q && q.giga && !q.gone && !away[q.id] && !pose[q.id] && !(q.busy > 0) && !show && !V.leaving && !V.noFlies && q.id !== 'surinam';
  function prey(q) {
    const m = mouth(q),
      far = V.U * (V.NO_TONGUE[q.id] ? 0.3 : 0.62),
      p = V.ptr.in || V.t - (V.tapT || -9) < 2 ? V.ptr : null;
    let best = null,
      bd = 1e9,
      free = 0;
    for (const f of V.flies) {
      if (!V.plain(f) || f.still || f.spoken || f.grow < 0.7) continue;
      free++;
      if (p && Math.hypot(f.x - p.x, f.y - p.y) < V.U * 0.2) continue; // that one is yours
      const d = Math.hypot(f.x - m.x, f.y - m.y);
      if (d > far || d < V.U * 0.09) continue;
      const k = Math.abs(d - far * 0.55) * rnd(0.6, 1.4);
      if (k < bd) {
        bd = k;
        best = f;
      }
    }
    return free > Math.max(6, (V.want || 10) * 0.55) ? best : null;
  }
  function strike(q, n) {
    const f = prey(q);
    if (!f) return false;
    nextLick = V.t + (rnd(3, 6) / Math.pow(all().length, 0.35)) * (V.calm ? 1.6 : 1); // the more of them, the more often, but there is no hurry
    caught[q.id] = V.t;
    f.spoken = true;
    q.at = f; // it has seen it, and it takes its time
    q.atT = V.t + 1.2;
    const owed = () => {
      f.spoken = false;
      V.owed[q.id] = (V.owed[q.id] || 0) + n; // you were quicker, so it is still owed one
    };
    V.after(0.42, () => {
      if (!V.plain(f) || !able(q)) return;
      startle(q);
      const m = mouth(q);
      q.aimed = Math.atan2(f.x - m.x, m.y - f.y);
      q.licks = !V.NO_TONGUE[q.id];
      q.busy = 0.35;
      A.sfx('jaw', { id: q.id, pan: pan(q.x) });
    });
    V.after(0.62, () => {
      if (!V.plain(f) || !inLine.includes(q) || q.gone || !(q.busy > 0)) return owed();
      if (V.NO_TONGUE[q.id]) return inhale(q, f, n);
      q.busy = 1.1;
      A.sfx('greatlick', { pan: pan(q.x) });
      great.push({ q, f, n, owed, t: 0, k: 0, x: f.x, y: f.y, on: null, bend: rnd(-0.14, 0.14) });
    });
    return true;
  }
  // It is broad where it comes out of the mouth, and a long way from there to the end. It is as far away as the rest of the frog, so the cows
  // and the king are in front of it. Until it has landed the fly is still anybody's.
  const great = [],
    OUT = 0.34,
    STAY = 0.12,
    HOME = 0.52;
  function stepGreat(dt) {
    for (const g of great) {
      const was = g.t,
        f = g.f;
      g.t += dt;
      if (!g.on && !f.dead && !f.held) {
        g.x = f.x;
        g.y = f.y;
      }
      if (was < OUT && g.t >= OUT) {
        if (V.plain(f)) {
          g.on = [f, ...V.flies.filter(o => o !== f && V.plain(o) && !o.still && !o.spoken && Math.hypot(o.x - f.x, o.y - f.y) < V.U * 0.07).slice(0, 2)].map(o => {
            o.dead = true;
            return { id: o.look || o.type, dx: o.x - g.x, dy: o.y - g.y, size: o.size * o.grow, seed: o.t, rot: o.rot || 0 };
          });
          V.smack(g.x, g.y, f.size * 0.75);
          tell(g.x, g.y - f.size * 0.7, g.n);
          A.sfx('greatslap', { pan: pan(g.x) });
        } else {
          g.on = [];
          g.owed();
        }
      }
      g.k = g.t < OUT ? eOut(g.t / OUT) : 1 - Math.pow(ramp(g.t, OUT + STAY, OUT + STAY + HOME), 2);
      if (g.t < OUT + STAY + HOME) continue;
      g.over = true;
      g.q.busy = 0;
      if (g.on.length) swallow(g.q);
    }
    if (great.length && great.some(g => g.over)) for (let i = great.length - 1; i >= 0; i--) if (great[i].over) great.splice(i, 1);
  }
  function drawGreat(c, q) {
    for (const g of great) {
      if (g.q !== q || cutOut.tongue(c, q, g, swelling(q))) continue;
      const m = mouth(q);
      if (!TE.toads.drawJaw) m.y += q.size * 0.05 * q.open; // it grows on the floor of the mouth
      const k = g.k,
        M = LOOKS[q.id].mouth || { x: 30 },
        w = (q.size * clamp(M.x, 26, 40)) / 100,
        x1 = lerp(m.x, g.x, k),
        y1 = lerp(m.y, g.y, k),
        dx = x1 - m.x,
        dy = y1 - m.y,
        far = Math.hypot(dx, dy) || 1,
        b = g.bend * (1 - k * 0.5) + (g.on ? Math.sin(g.t * 34) * 0.05 * Math.exp(-(g.t - OUT) * 7) : 0),
        cx = m.x + dx * 0.5 - dy * b,
        cy = m.y + dy * 0.5 + dx * b,
        L = V.bg.light(),
        air = v => shaded(L, mix(v, TE.light.haze || L.far, q.front ? 0.18 : 0.28)),
        N = 12,
        P = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          v = 1 - u;
        // [where, and how wide it is there]: broad, thinner, and a pad at the end
        P.push([v * v * m.x + 2 * v * u * cx + u * u * x1, v * v * m.y + 2 * v * u * cy + u * u * y1, w * (0.15 * v * v + 0.2 + 0.08 * soft(ramp(u, 0.7, 1))) * (0.8 + 0.2 * Math.min(1, w / far + 0.4))]);
      }
      const side = (r, more) => {
        c.beginPath();
        for (const d of [1, -1])
          for (let j = 0; j <= N; j++) {
            const i = d > 0 ? j : N - j,
              p = P[Math.max(0, i - 1)],
              e = P[Math.min(N, i + 1)],
              l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1,
              z = ((P[i][2] * r + more) * d) / l;
            c.lineTo(P[i][0] - (e[1] - p[1]) * z, P[i][1] + (e[0] - p[0]) * z);
          }
        c.closePath();
        c.fill();
        for (const [i, w] of [[N, 1.08], [0, 0.98]]) {
          oval(c, P[i][0], P[i][1], P[i][2] * r * w + more, P[i][2] * r * w + more);
          c.fill();
        }
      };
      const ink = Math.max(1.2, q.size * 0.016);
      c.fillStyle = air('#a82a4c');
      side(1, ink);
      c.fillStyle = air('#ff6d8a');
      side(1, 0);
      c.fillStyle = air('#ff8fa5');
      side(0.3, 0);
      oval(c, x1 + P[N][2] * 0.3, y1 - P[N][2] * 0.4, P[N][2] * 0.34, P[N][2] * 0.22, -0.4);
      c.fillStyle = 'rgba(255,240,244,.75)';
      c.fill();
      if (g.on) for (const f of g.on) TE.flies.drawFly(c, f.id, x1 + f.dx * k, y1 + f.dy * k, f.size * (0.55 + 0.45 * Math.min(1, k * 1.6)), V.t + f.seed, f.rot, 0.1);
    }
  }
  const tell = (x, y, n) => n >= 1 && V.pop(x, y, '+' + TE.fmt(n), { size: V.U * 0.043, col: '#fff6d6', life: 1.3, need: false });
  // One eye, and then the other. There is no hurry.
  function swallow(q) {
    q.busy = 0;
    q.side = -1;
    q.gulp = 1;
    q.gulps = [1];
    A.sfx('greatgulp', { pan: pan(q.x) });
  }
  function inhale(q, f, n) {
    const list = [f, ...V.flies.filter(o => o !== f && V.plain(o) && !o.still && !o.spoken && Math.hypot(o.x - f.x, o.y - f.y) < V.U * 0.09).slice(0, 2)];
    q.busy = 0.85;
    A.sfx('greatlick', { pan: pan(q.x) });
    for (const o of list) {
      o.held = true;
      pulled.push({ f: o, q, x: o.x, y: o.y, t: 0, n: o === f ? n : 0 });
    }
  }
  function stepPulled(dt) {
    for (const p of pulled) {
      p.t += dt / 0.62;
      const m = mouth(p.q),
        k = Math.min(1, p.t * p.t);
      p.f.x = lerp(p.x, m.x, k) + Math.sin(p.t * 16) * V.U * 0.012 * (1 - k);
      p.f.y = lerp(p.y, m.y, k) + Math.cos(p.t * 13) * V.U * 0.012 * (1 - k);
      p.f.grow = 1 - 0.6 * k;
      if (p.t < 1) continue;
      p.f.dead = true;
      if (p.n) {
        tell(m.x, m.y - p.q.size * 0.3, p.n);
        swallow(p.q);
      }
    }
    if (pulled.length && pulled.some(p => p.t >= 1)) for (let i = pulled.length - 1; i >= 0; i--) if (pulled[i].t >= 1) pulled.splice(i, 1);
  }
  // From scene.js, when there is nobody of this kind left in the pond.
  function lick(id, n) {
    const q = of(id);
    return !!q && V.t > nextLick && able(q) && strike(q, n);
  }
  // Where there are small ones as well, it has its turn now and then all the same. What it shows is what it has caught itself since the last time.
  function ownTurn() {
    if (V.t < nextLick + 0.6 || !inLine.length) return;
    const list = inLine.filter(q => able(q) && V.t - (caught[q.id] || 0) > 5 && V.toads.some(o => o.id === q.id));
    if (!list.length) return;
    const q = pick(list),
      n = Math.floor((G().derived.toad[q.id].giga || 0) * clamp(V.t - (caught[q.id] || V.t - 5), 1, 20));
    if (strike(q, n)) V.owed[q.id] = Math.max(0, (V.owed[q.id] || 0) - n);
    else nextLick = V.t + 0.5;
  }

  /* ---------- in the pond ---------- */
  // Whoever is in charge sits among its kind: as itself, a little larger, with a flag. The others wear its colours. If there is nobody else
  // left of its kind, it sits there on its own, and waits.
  const adult = {}, // kinds of which there are a hundred: they are grown up, and that can be seen
    leaderOf = id => (inCharge[id] && inCharge[id].k === id ? inCharge[id] : null);
  let wanting = []; // kinds of which there are enough
  function ranks(first) {
    for (const id in inCharge) if (leaderOf(id) && V.SEATS[id] && !V.toads.some(q => q.id === id)) V.syncToads(first);
    for (const q of V.toads) {
      const r = q.i ? null : leaderOf(q.id);
      if ((q.rare || null) === r) continue;
      q.rare = r;
      V.seat(q);
      if (!first && !q.dropY && !V.calm) {
        q.sqv = -8;
        V.hop(q, 0.9);
      }
    }
    for (const b in BUILD) {
      const now = R().mass(b) >= X.GROWN;
      if (now && adult[b] === false && !first) comeOfAge(b);
      else if (now !== adult[b]) for (const q of V.toads) if (q.id === b && !q.young) V.after(0, () => V.seat(q));
      adult[b] = now;
    }
    wanting = R().ready();
  }
  // Whoever is in charge is always there. Those who are about to become one stay where they are until it is their turn, and nobody new turns up
  // in the middle of it.
  V.join('many', (id, n) => {
    const least = leaderOf(id) ? 1 : 0;
    return Math.max(least, queue.some(e => e.kind === id) ? V.toads.filter(q => q.id === id && !q.at).length : show && show.kind === id ? 0 : n);
  });
  V.join('size', q => (q.hero ? 1 : (q.rare ? 1.16 : 1) * (adult[q.id] && !q.young ? 1.1 : 1)));
  V.join('under', (c, q, at) => {
    if (!q.rare || q.hero || q.up || q.away || q.on || q.home || q.dropY || q.hidden) return;
    const d = q.x < V.W / 2 ? 1 : -1;
    flag(c, at.x + d * at.size * 0.5, at.y - at.size * 0.04, at.size * 1.16, d * Math.max(at.size * 0.42, V.U * 0.03), X.TIERS[q.rare.t].col, 1, q.seed);
  });

  /* ---------- grown up ---------- */
  // When there are a hundred of them they have grown out of their skin. They take it off over their heads, and eat it. That is how it is done.
  const PALE = 0.3,
    OFF = 0.95,
    EATEN = 1.12;
  function comeOfAge(id) {
    let i = 0;
    for (const q of V.toads)
      if (q.id === id) {
        q.young = true;
        V.after(0.25 + i++ * 0.16, () => (q.shed = 0));
      }
  }
  function stepShed(q, dt) {
    const was = q.shed,
      t = (q.shed += dt),
      just = at => was < at && t >= at;
    if (!V.calm && t > PALE && t < OFF) q.sqv += Math.sin(t * 34) * 1.6;
    if (just(PALE)) A.sfx('peel', { pan: pan(q.x) });
    if (just(OFF)) {
      q.gulp = 1;
      q.side = 0;
      A.sfx('glp', { big: true });
    }
    if (just(EATEN)) {
      q.young = false;
      V.seat(q);
      q.lit1 = V.t;
      if (!V.calm) {
        q.sqv = -9;
        V.hop(q, 0.7);
      }
      A.sfx('growup');
    }
    if (t > EATEN + 0.5) q.shed = undefined;
  }
  V.join('pose', (q, P) => {
    if (q.lit1 !== undefined) {
      const k = 1 - (V.t - q.lit1) / 0.8;
      if (k <= 0) q.lit1 = undefined;
      else P.glow = Math.max(P.glow || 0, 0.26 * k * (V.calm ? 0.5 : 1));
    }
    if (q.shed !== undefined && q.shed > PALE * 0.5 && q.shed < OFF) P.blink = 1;
  });
  V.join('worn', (c, q, P, at, z) => {
    const t = q.shed;
    if (t === undefined || t >= EATEN) return;
    const s = cut(TE.variants.of(q), at.size, 'skin', z),
      a = c.globalAlpha,
      p = soft(ramp(t, PALE, OFF)),
      w = at.size,
      thin = Math.max(0.8, w * 0.013),
      INKY = cutOut.on ? '#a9b48c' : 'rgba(70,84,62,.7)', // paper has no outlines, only creases
      SHADE = 'rgba(6,18,24,.34)';
    c.lineCap = c.lineJoin = 'round';
    if (t < OFF) {
      // it is rolled up from below, like a jersey: everything above the roll is still in it
      const y = at.y + w * 0.02 - w * 1.02 * p,
        r = w * (0.5 * Math.sqrt(1 - (p * 0.92) ** 2) + 0.1),
        dip = r * 0.24;
      c.save();
      c.globalAlpha = a * 0.86 * ramp(t, 0, PALE);
      c.beginPath();
      c.moveTo(at.x - w * 1.3, at.y - w * 1.5);
      c.lineTo(at.x + w * 1.3, at.y - w * 1.5);
      c.lineTo(at.x + w * 1.3, p ? y : at.y + w * 0.3);
      if (p) c.ellipse(at.x, y, r, dip, 0, 0, Math.PI);
      c.lineTo(at.x - w * 1.3, p ? y : at.y + w * 0.3);
      c.clip();
      dab(c, s, at.x, at.y - w * 0.03 * p, w, 1.02 + 0.05 * p, 1.02 + 0.04 * p);
      c.restore();
      if (!p) return;
      const x = at.x + Math.sin(t * 21) * w * 0.012,
        fat = w * (0.062 + 0.055 * p); // there is more and more of it
      for (const [lw, col, up] of [
        cutOut.on ? [fat, SHADE, -thin * 1.8] : [fat + thin * 2, INKY, 0],
        [fat, '#d3dcb9', 0],
        [fat * 0.36, '#eef3dc', fat * 0.18]
      ]) {
        c.beginPath();
        c.ellipse(x, y - up, r, dip, 0, 0.06, Math.PI - 0.06);
        c.lineWidth = lw;
        c.strokeStyle = col;
        c.stroke();
      }
      c.lineWidth = thin;
      c.strokeStyle = INKY;
      for (const [u, d] of [[0.1, 1], [0.24, -1], [0.31, 1], [0.52, -1], [0.66, 1], [0.74, 1], [0.9, -1]]) {
        const X = x + Math.cos(u * Math.PI) * r,
          Y = y + Math.sin(u * Math.PI) * dip;
        c.beginPath();
        c.moveTo(X - fat * 0.5, Y - fat * 0.12 * d);
        c.quadraticCurveTo(X, Y + fat * 0.3 * d, X + fat * 0.42, Y - fat * 0.02 * d);
        c.stroke();
      }
      return;
    }
    // and then it is eaten
    const k = ramp(t, OFF, EATEN),
      m = V.mouthOf(q),
      r = w * 0.115 * (1 - k * 0.7),
      y = lerp(at.y - w * 1.0, m.y, k * k);
    oval(c, m.x, y, r * 1.3, r);
    c.fillStyle = '#d3dcb9';
    c.fill();
    c.lineWidth = thin;
    c.strokeStyle = INKY;
    if (!cutOut.on) c.stroke();
    c.beginPath();
    c.arc(m.x - r * 0.3, y + r * 0.1, r * 0.55, -2.4, 0.4);
    c.moveTo(m.x + r * 0.9, y - r * 0.2);
    c.quadraticCurveTo(m.x + r * 0.3, y + r * 0.1, m.x + r * 0.5, y + r * 0.6);
    c.stroke();
  });

  /* ---------- enough of them ---------- */
  // They cannot keep still, and they keep looking at each other. For a while there is a sign as well. It does not stay, because there is no hurry:
  // tap any of them, and it is back. Only the sign does it: there is no way back from it, and there are flies all over the place.
  // A giga frog that is ready has a sign as well, if you tap it: what it can do. It does it once you have tapped the sign. It sits right behind the
  // flies, and nobody wants to wake it every time a fly gets away.
  let sign = null;
  function offer(id, secs = 9) {
    if (!R().ready().includes(id) || V.only) return false;
    sign = { kind: id, t: 0, secs, x: 0, y: 0, w: 0, h: 0 };
    return true;
  }
  function ask(id, secs = 5) {
    const q = canDo(id);
    if (!q || V.only) return false;
    if (sign && sign.can && sign.kind === id) sign.t = Math.min(sign.t, 0.3); // it is up already, and stays a little longer
    else sign = { kind: id, can: q.name, t: 0, secs, x: 0, y: 0, w: 0, h: 0 };
    return true;
  }
  const canDo = id => R().abilities().find(q => q.key === 'giga.' + id && !(q.left > 0));
  // Was that meant for whoever is behind the flies? Not if you are in the middle of catching them, one tap after another.
  let last = -9, // when you last had one
    tapped = [-9, -9]; // and when you last tapped anywhere, and the time before that
  const meant = () => V.t - last > 0.25 && tapped[1] - tapped[0] > 0.45,
    // Late in a life your tongue gets to everything within a hand's breadth of your finger, so this is only about one right under it.
    under = (x, y) => V.flies.some(f => !(f.dead || f.held || f.leaving) && Math.hypot(f.x - x, f.y - y) < 8 + (f.size || 0) * 0.5);
  function restless(q, dt) {
    if (V.calm || q.shed !== undefined || !wanting.includes(q.id)) return;
    if ((q.itch = (q.itch === undefined ? rnd(0, 1) : q.itch) - dt) > 0) return;
    q.itch = rnd(0.35, 1.3);
    if (Math.random() < 0.6) V.hop(q, rnd(0.25, 0.5));
    const o = pick(V.toads.filter(o => o.id === q.id && o !== q)) || V.hero;
    q.aimAt = { x: o.x, y: o.y - o.size * 0.7, t: V.t + 0.7 };
  }
  // Over the hill, or over the heads of those in the pond if there is no hill.
  function signAt() {
    const q = sitting.get(sign.kind);
    let x = V.W * 0.5,
      y = V.H * 0.4;
    if (q && !q.gone) {
      x = q.x;
      y = q.base - (tall(q) - q.hide) * q.size - V.U * (q.flag ? 0.075 : 0.02);
    } else {
      const list = V.toads.filter(o => o.id === sign.kind);
      if (list.length) {
        x = list.reduce((a, o) => a + o.x, 0) / list.length;
        y = Math.min(...list.map(o => o.y - o.size * 1.15));
      }
    }
    return [x, y];
  }
  function drawSign(c, W, H, U) {
    if (!sign) return;
    const large = clamp(U * 0.036, 15, 25),
      z = V.words ? Math.max(13, large * 0.8) : large, // it is to be pressed, so it stays large enough for that, and where it can be pressed is as large as ever
      up = Math.min(1, sign.t / 0.22) * Math.min(1, (sign.secs - sign.t) / 0.25),
      bob = V.calm ? 0 : Math.sin(V.t * 3.2) * z * 0.12,
      n = sign.can ? '' : TE.fmt(R().need(sign.kind)),
      text = sign.can || (S().giga[sign.kind] ? 'Climb on' : 'Become one');
    if (up <= 0) return;
    c.save();
    c.font = `${z}px "Bagel Fat One","Baloo 2",sans-serif`;
    const a = c.measureText(n).width,
      b = c.measureText(text).width,
      gap = n ? z * 0.55 : 0,
      w = a + b + z * 1.5 + gap,
      h = z * 1.9;
    let [x, y] = signAt();
    x = clamp(x, w / 2 + 8, W - w / 2 - (V.lane ? 46 : 8));
    y = Math.max(y, roof(x, w * 0.5) + h * 1.1);
    y = TE.paperPage.hang(x, y, w, h);
    const k = up * TE.paperPage.hold(sign, x - w / 2, y - h, x + w / 2, y + z * 0.6);
    Object.assign(sign, { x, y: y - h / 2, w: k > 0 ? (w * large) / z : 0, h: (h * large) / z });
    if (k <= 0) return c.restore();
    c.translate(x, y + bob);
    c.scale(V.calm ? 1 : past(k), V.calm ? 1 : past(k));
    if (TE.paperRares.tag(c, 0, 0, n ? [[n, '#6b3f08'], [text]] : [[text]], z, { gold: !sign.can, w, h })) return c.restore();
    c.globalAlpha = Math.min(1, k * 1.4);
    const slip = cutOut.sign(c, w, h, z, !sign.can);
    if (!slip) {
      c.beginPath();
      c.moveTo(-z * 0.42, -z * 0.1);
      c.lineTo(0, z * 0.62);
      c.lineTo(z * 0.42, -z * 0.1);
      c.roundRect(-w / 2, -h, w, h, h / 2);
      c.lineJoin = 'round';
      c.lineWidth = z * 0.34;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = sign.can ? '#fff6dc' : GOLD;
      c.fill();
    }
    c.textAlign = 'left';
    c.fillStyle = slip ? cutOut.INK[0] : '#7a5b00';
    c.fillText(n, -w / 2 + z * 0.75, -h / 2 + z * 0.35);
    c.fillStyle = slip ? cutOut.INK[1] : '#173f38';
    c.fillText(text, -w / 2 + a + z * 0.75 + gap, -h / 2 + z * 0.35);
    c.restore();
  }
  // A tap on the sign, and that is that. A fly right under your finger is still a fly.
  const onSign = (x, y) => sign && sign.w && Math.abs(x - sign.x) < sign.w / 2 + 10 && Math.abs(y - sign.y) < sign.h / 2 + 12;
  V.join(
    'touch',
    (x, y, r, how) => {
      if (how !== 'tap') return false;
      tapped = [tapped[1], V.t];
      if (onSign(x, y) && sign.t > 0.15 && meant() && !under(x, y)) return sign.can ? press(sign.kind) : unite(sign.kind);
      if (V.near(x, y, r).length || !meant()) return false;
      // If somebody has just eaten a fly near your finger you get one as well (ghosts, in scene.js), and late in the evening that is nearly always.
      // Whoever has something to offer would never be reached, so then it has to have been right under the finger.
      const q = hitAt(x, y);
      if (q && ((q.giga && !S().cool['giga.' + q.id]) || (q.co && q.co.ready)))
        V.ghosts = (V.ghosts || []).filter(g => Math.hypot(g.f.x - x, g.f.y - y) < Math.max(18, g.f.size * 0.6));
      return false;
    },
    true
  );
  V.join('toad', q => {
    if (q.hero || !wanting.includes(q.id)) return false;
    if (!sign || !sign.can) offer(q.id, 7);
    return false; // and it answers as well
  });
  function unite(id) {
    sign = null;
    return R().merge(id);
  }
  function press(id) {
    sign = null;
    R().cast('giga.' + id);
    return true; // and if it could not, it was still the sign that you meant
  }

  /* ---------- a tap on the horizon ---------- */
  // On a giga frog: it asks whether it should, if it is ready, and otherwise it only looks at you. On a hill: they all hop, and say how many there are.
  function hitAt(x, y) {
    for (let i = inLine.length - 1; i >= 0; i--) {
      const q = inLine[i];
      if (q.gone || q.going || away[q.id] || y > q.base + V.U * 0.01) continue;
      const dx = x - q.x,
        up = q.base - y;
      if (q.giga) {
        const j = Math.round((dx / q.size) * 50 + 30);
        if (j >= 0 && j <= 60 && up < (outline(q.id)[j] - q.hide) * q.size + 6) return q;
      } else {
        const { a, b } = dome(q.size, q.hide, q.broad);
        if ((dx / (a + 4)) ** 2 + (up / (b + 8)) ** 2 < 1) return q;
      }
    }
    return null;
  }
  TE.answers.THINGS.push({
    id: 'giant',
    at: hitAt,
    say(q, shy, x, y) {
      const co = q.co;
      if (q.giga) {
        watch(q, x, y, shy ? 1.2 : 2.4);
        if (shy || !meant()) return;
        if (ask(q.id)) return void A.sfx('ribbit', { id: q.id, pan: pan(q.x), v: 0.5 });
        q.nextBlink = 0.5;
      }
      if (!co || !co.at.length) return;
      if (shy) return hurrah(co);
      if (q.giga && !co.ready) return;
      hurrah(co);
      A.sfx('ribbit', { id: q.id, pan: pan(q.x), v: 0.6 });
      if (co.ready) return void offer(q.id, 7);
      V.pop(q.x, q.base - (tall(q) - q.hide) * q.size - V.U * 0.05, `${TE.fmt(R().mass(q.id))} of ${TE.fmt(R().need(q.id))}`, { size: V.U * 0.036, life: 1.5, rise: 0.04, need: true });
    }
  });
  TE.answers.inOrder();

  /* ---------- five hundred of them become one ---------- */
  // The rules have done it already. This is what it looks like. The first time: somebody says something, and all of them come, from everywhere,
  // and get on top of each other, and go under. Nothing happens. Then there is a very large frog. It looks at you, with the one eye and with the
  // other, climbs over to where the hill was, and sits down on it. The next five hundred only have to climb on.
  // A tap that is not a fly's gets it over with.
  let show = null; // the one that is just being made
  // All pictures have gone (lost.js). Everybody sits for his once more, and whoever was cut to size is cut again, from the large sheet.
  TE.lost.on(() => {
    for (const q of [show, ...sitting.values()]) {
      if (!q) continue;
      Object.assign(q, { key: '', filmKey: '', under: '', cv: null, gr: null, drawer: null, filling: null, rising: null, tall: null });
      if (q.co) q.co.painted = 0;
    }
    range.key = '';
    range.cv = null;
  });
  const queue = [], // and those who are waiting for their turn: { kind, lv, n, own, t }
    FIRST = { heap: [0.62, 1.66], down: [1.76, 2.1], dome: [2.38, 2.84], rise: [2.74, 3.44], eyes: 3.52, left: 3.82, right: 4.1, crouch: 4.4, leap: [4.56, 5.04], end: 5.6 },
    NEXT = { on: [0.35, 1.5], shut: 1.3, swell: 1.95, end: 2.9 },
    AT = [0.445, 0.165]; // where they go under: across the pond, and down the water
  // For these it waits, but not for ever: you have asked for it.
  const blocked = () => ['pond', 'glass', 'powers', 'acts', 'box', 'nest'].some(k => V.stage[k] && V.stage[k]());
  function begin(e) {
    const id = e.kind,
      q = sitting.get(id),
      T = q && q.giga ? NEXT : FIRST,
      U = V.U,
      z = U * 0.074;
    show = {
      ...{ kind: id, e, T, t: 0, was: 0, rate: e.quick ? 2.4 : 1 + Math.min(1, queue.length * 0.25), q, list: [], name: TE.variants.dress(id), x: V.W * AT[0], y: V.waterY(AT[1]), z: 0, zz: z },
      ...{ look: { x: 0, y: 0.8 }, blink: 1, wide: 0, squash: 0, wink: null, cv: null, film: null, key: '', kick: 0, heard: -9, crowns: [] }
    };
    sign = null;
    if (V.carry && V.carry.id === id) V.letGo();
    // whoever was sitting in the pond goes as well. Whoever is in charge stays where they are, and watches
    const mine = V.toads.filter(q => q.id === id && !q.rare);
    V.toads = V.toads.filter(q => !mine.includes(q));
    if (V.calm) {
      show.gone = mine.map(q => ({ ...V.place(q), size: q.size }));
      if (q && q.co) q.co.leaving = 0.0001;
      return;
    }
    A.sfx('allofus', { id });
    A.duck(0.25, T === FIRST ? 5 : 2.4, 0.2, 0.8);
    const co = q && q.co,
      hill = co ? co.at.slice(0, co.n) : [],
      from = i => {
        // from the hill, if there is one, from both sides, and from behind the bank
        if (hill.length && i % 3) {
          const p = hill[Math.floor(Math.random() * hill.length)];
          return [q.x + p[0], q.base + p[1], small()];
        }
        const s = Math.random() < 0.5 ? -1 : 1;
        return Math.random() < 0.7 ? [V.W * (0.5 + s * 0.56), V.waterY(rnd(0.02, 0.4)), z] : [V.W * rnd(0.1, 0.9), V.hz * V.H - U * rnd(0, 0.02), z * 0.7];
      };
    if (T === FIRST) heap(mine, from);
    else climb(mine, from);
    show.hill = hill;
    if (co) co.leaving = 0.0001;
  }
  // Everybody has a place in the heap: nine at the bottom, and two at the top.
  function heap(mine, from) {
    const { x, y, zz: z, T, list } = show,
      rows = [9, 8, 7, 6, 5, 4, 3, 2],
      all = rows.reduce((a, b) => a + b);
    let i = 0;
    rows.forEach((n, r) => {
      for (let c = 0; c < n; c++, i++) {
        const q = mine[i],
          p = q && V.place(q),
          [x0, y0, z0] = q ? [p.x, p.y, p.size || q.size] : from(i),
          to = lerp(...T.heap, Math.pow((i + Math.random()) / all, 0.86)),
          d = q ? to - 0.12 - i * 0.03 : clamp(Math.abs(x0 - x) / (V.U * 0.62), 0.5, 1.05);
        list.push({ x0, y0, z0, x: x + (c - (n - 1) / 2 + rnd(-0.12, 0.12)) * z * 0.86, y: y - r * z * 0.56, z, r, at: to - d, d, hops: q ? 2 : 2 + Math.round(d * 3.2), on: false, how: 'sit', seed: Math.random() * 9 });
      }
    });
    // and a great many small ones, who disappear in between
    for (let k = 0; k < 64; k++) {
      const [x0, y0] = from(1),
        d = rnd(0.7, 1.15);
      list.push({ x0, y0, z0: small(), x: x + rnd(-2.6, 2.6) * z, y: y - rnd(0, 0.5) * z, z: z * 0.4, r: -1, at: rnd(0.1, T.heap[1] - d), d, hops: 5, on: false, tiny: true });
    }
    list.sort((a, b) => b.r - a.r);
  }
  // The next time there is somebody there already.
  function climb(mine, from) {
    const { q, T, list, zz: z } = show,
      o = outline(q.id);
    for (let i = 0; i < 74; i++) {
      const b = mine[i],
        p = b && V.place(b),
        [x0, y0, z0] = b ? [p.x, p.y, p.size || b.size] : from(i),
        j = Math.floor(rnd(8, 53)),
        top = (o[j] - q.hide) * q.size,
        d = rnd(0.7, 1.1);
      list.push({ x0, y0, z0, x: q.x + (((j - 30) * 2) / 100) * q.size, y: q.base - top * rnd(0.35, 0.96), z: z * 0.42, r: -1, at: b ? i * 0.05 : lerp(0.02, T.on[1] - d, Math.random()), d, hops: 5, on: false, tiny: true, up: true });
    }
  }
  const done = () => {
    const s = show;
    if (!s) return;
    show = null;
    if (V.lookAt === s.eye) V.lookAt = null;
    const q = sitting.get(s.kind);
    if (q) {
      if (!q.giga && S().giga[s.kind]) arrive(q);
      q.gone = q.hold = false;
      if (q.co) q.co.leaving = 0;
    }
  };
  function arrive(q) {
    q.giga = true;
    q.key = '';
    q.rose = 1;
    q.gone = false;
    q.nextShine = V.t + 4;
    placed = '';
    gather();
    settle(q);
    if (q.co) Object.assign(q.co, { key: '', n: 0, painted: 0, walk: [], flag: 0, leaving: 0 });
  }
  // It has sat down. That is felt everywhere. k: how hard.
  let bounce = null;
  function thud(q, k = 1) {
    const U = V.U;
    q.sqv = 15 * k;
    q.sq = Math.max(q.sq, 0.3 * k);
    hasty = V.t + 1;
    startle(null);
    A.sfx('greatthud', { k, pan: pan(q.x) * 0.6 });
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1;
      V.puffs.push({ x: q.x + s * q.size * rnd(0.2, 0.62), y: q.base - rnd(0, 0.04) * U, vx: s * rnd(0.05, 0.2) * U, vy: -rnd(0.02, 0.09) * U, r: U * rnd(0.014, 0.034), t: -rnd(0, 0.08), life: rnd(0.6, 1.1), col: '226,232,196' });
    }
    const wet = V.hz * V.H + U * 0.012;
    for (let i = 0; i < 4; i++) V.after(i * 0.12, () => V.ripple(q.x + rnd(-0.2, 0.2) * U, wet + i * U * 0.035, U * (0.12 + i * 0.09)));
    if (V.calm) {
      for (const o of [V.hero, ...V.toads]) o.happy = Math.max(o.happy || 0, 0.35);
      return;
    }
    V.stir(1);
    V.shake = Math.max(V.shake, 1.1 * k);
    if (k > 0.7) V.stop = 0.06;
    for (const o of [V.hero, ...V.toads]) {
      const d = Math.hypot(o.x - q.x, o.y - q.base) / U;
      V.after(0.03 + d * 0.3, () => V.hop(o, k * clamp(1.25 - d * 0.35, 0.5, 1.2)));
    }
    for (const f of V.flies) if (V.plain(f) && !f.still) f.vy -= U * rnd(0.1, 0.5) * k;
    for (const o of inLine) if (o !== q) V.after(0.12, () => (o.sqv += 5 * k));
    bounce = { t: V.t, k, x: q.x };
  }
  // Cows, the log and the souvenirs as well. The king has seen worse.
  const jump = x => {
    const t = bounce ? V.t - bounce.t - Math.abs(x - bounce.x) / (V.U * 3.2) : 9;
    return bounce.k * (bump(t, 0.02, 0.34) + 0.25 * bump(t, 0.34, 0.5));
  };
  V.join('way', (what, i) => {
    if (!bounce || what === 'stork' || V.t - bounce.t > 1) return null;
    const x = what === 'cow' ? [0.245, 0.7, 0.36, 0.56, 0.05][i] * V.W : V.W * 0.47;
    return { x: 0, y: -jump(x) * V.U * 0.032 };
  });
  function stepBounce() {
    if (!bounce) return;
    const over = V.t - bounce.t > 1;
    V.busyBank = V.t + 0.1;
    X.MARKS.forEach((m, i) => {
      if (!S().marks[m.id] || m.id === 'moon' || V.aloft(i)) return;
      const p = V.play[m.id];
      if (p && !p.thud) return;
      if (over) return void delete V.play[m.id];
      const [x, , z] = V.spot(i),
        k = Math.min(1, (V.U * 0.05) / z); // a tree does not jump as high as a gnome
      V.play[m.id] = { thud: true, hop: jump(x) * 0.7 * k, turn: Math.sin(V.t * 19 + i) * 0.1 * k * jump(x) };
    });
    if (over) bounce = null;
  }
  // What it catches from now on.
  function count(q, big) {
    const d = G().derived.toad[q.id],
      n = d ? d.giga * d.ice : 0,
      U = V.U,
      y = q.base - (tall(q) - q.hide) * q.size - U * 0.03;
    if (q.id === 'surinam') return V.pop(q.x, y, `${TE.fmt(G().derived.births)} toads a second`, { size: U * 0.05, col: GOLD, life: 2.8, rise: 0.02, need: true });
    if (n >= 1) V.pop(q.x, y, `${TE.fmt(n)} a second`, { size: U * (big ? 0.066 : 0.056), col: GOLD, life: 3, rise: 0.02, need: true });
  }

  /* ---------- the story, moment by moment ---------- */
  function stepShow(dt) {
    if (!show) {
      if (!queue.length) return;
      const e = queue[0];
      e.t += dt;
      if (V.only || V.leaving) return void queue.splice(0).forEach(e => sitting.get(e.kind) && arrive(sitting.get(e.kind)));
      if (blocked() && e.t < 9) return;
      if (!sitting.has(e.kind)) gather(); // nobody was in charge of these, so they have no place yet
      queue.shift();
      return begin(e);
    }
    const s = show,
      q = s.q || (s.q = sitting.get(s.kind));
    if (!q || V.only || V.leaving) return done();
    s.was = s.t;
    s.t += dt * s.rate;
    if (V.calm) return calmly(s, q);
    s.T === NEXT ? growing(s, q) : making(s, q);
  }
  const just = (s, at) => s.was < at && s.t >= at,
    down = s => TE.game.emit('gigaDown', { kind: s.kind, lv: s.e.lv, first: s.e.first }); // it sits, and has said what it catches
  // Whoever sits behind it does not put out a tongue in front of it, and at the best moment nobody else does either.
  const spellbound = everybody => {
    for (const o of V.toads) if (everybody || o.v < AT[1]) o.soon = Math.max(o.soon || 0, V.t + 0.15);
  };
  // Nobody jumps, and nothing shakes. The hill goes down, with everybody on it, and then somebody comes up.
  function calmly(s, q) {
    if (s.was === 0) {
      s.eye = V.lookAt = { x: q.x, y: q.base - q.size * 0.5 };
      A.sfx('rumble', { secs: 1.4 });
    }
    if (!q.giga) {
      q.rose = Math.min(q.rose, 1 - soft(ramp(s.t, 0.1, 0.8)));
      if (s.t > 0.8) {
        arrive(q);
        q.rose = 0.001;
      }
    }
    if (just(s, 2)) {
      count(q, true);
      A.sfx('greatvoice', { id: q.id, pan: pan(q.x) });
      down(s);
    }
    if (s.t > 2.6) done();
  }
  // The water stands up in a ring round whoever went in or came out. It is a long way behind you, and so it is painted there (see drawAmong):
  // V.splash() is for whoever is in front.
  function crown(s, r, h) {
    s.crowns.push({ t: s.t, r, h, a: rnd(0, 6) });
    V.ripple(s.x, s.y + V.U * 0.01, r * 1.7);
    V.ripple(s.x, s.y + V.U * 0.01, r * 1.1);
    V.stir(1);
    for (let i = 0; i < 16; i++) {
      const a = rnd(-1, 1);
      V.bits.push({ x: s.x + a * r, y: s.y - h * 0.4, vx: a * V.U * rnd(0.15, 0.4), vy: -V.U * rnd(0.25, 0.7), t: 0, life: rnd(0.45, 0.85), s: V.U * rnd(0.004, 0.009), col: pick(['#e8fbf2', '#bfe9dc']), spin: rnd(-4, 4) });
    }
  }
  function hopAlong(s, w) {
    const p = clamp((s.t - w.at) / w.d, 0, 1),
      n = p * w.hops,
      e = (Math.floor(n) + soft(n % 1)) / w.hops,
      h = p < 1 ? Math.sin((n % 1) * Math.PI) : 0,
      last = Math.floor(n) === w.hops - 1;
    w.p = p;
    w.h = h;
    w.px = lerp(w.x0, w.x, e);
    w.py = lerp(w.y0, w.y, e) - h * V.U * (w.tiny ? 0.02 : last ? 0.075 : 0.045);
    w.pz = lerp(w.z0, w.z, e);
  }
  function making(s, q) {
    const { T, t } = s,
      U = V.U;
    if (s.was === 0) {
      s.eye = V.lookAt = { x: s.x, y: s.y - U * 0.1 };
    }
    for (const w of s.list) {
      if (w.over) continue;
      if (t < T.down[0] + 0.1) hopAlong(s, w);
      if (w.p >= 1 && !w.on) {
        w.on = true;
        w.landed = t;
        if (w.tiny) w.over = true;
        else {
          s.count = (s.count || 0) + 1;
          if (V.t - s.heard > 0.035 && s.rate < 2) {
            s.heard = V.t;
            A.sfx('heaped', { i: s.count });
          }
          if (w.r === 0) V.ripple(w.x, s.y + U * 0.01, U * 0.05);
        }
      }
    }
    if (q.co && q.co.leaving) q.co.leaving = Math.max(0.0001, ramp(t, 0.05, 0.9));
    spellbound(t > T.down[1] - 0.3);
    if (just(s, T.down[0])) A.sfx('allunder');
    if (t > T.down[0] && t < T.down[1] && Math.random() < 0.5) V.ripple(s.x + rnd(-0.18, 0.18) * U, s.y + U * 0.01, U * rnd(0.05, 0.12));
    if (just(s, T.down[1])) {
      crown(s, U * 0.2, U * 0.13);
      for (const w of s.list) w.over = true;
      // for a moment nobody says anything
      s.eye.y = s.y;
    }
    if (t > T.down[1] - 0.2 && t < T.rise[0]) A.state.hush = 1;
    if (just(s, T.down[1] + 0.12)) A.sfx('rumble', { secs: T.rise[0] - T.down[1] });
    if (t > T.down[1] + 0.1 && t < T.rise[1]) V.shake = Math.max(V.shake, 0.34 * ramp(t, T.down[1], T.rise[0]));
    if (t > T.dome[0] && t < T.rise[0] && Math.random() < 0.4) V.ripple(s.x + rnd(-0.2, 0.2) * U, s.y + U * 0.012, U * rnd(0.08, 0.2));
    s.z = Math.min(U * 0.5 * stout(s.kind), (s.y - Math.max(V.hudH * 0.86, V.H * 0.1)) / (shape(s.kind).top - 0.13)) * clamp(0.9 + BUILD[s.kind] * 0.1, 0.9, 1.04);
    const up = ramp(t, ...T.rise);
    s.up = up < 1 ? past(up) : 1;
    if (just(s, T.rise[0] + 0.05)) {
      A.sfx('surface');
      V.stir(1);
      const n = 34;
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 2;
        V.bits.push({ x: s.x + a * s.z * 0.5, y: s.y - rnd(0, 0.06) * U, vx: a * U * rnd(0.12, 0.4), vy: -U * rnd(0.35, 0.95) * (1.2 - Math.abs(a) * 0.5), t: 0, life: rnd(0.6, 1.05), s: U * rnd(0.005, 0.013), col: pick(['#e8fbf2', '#e8fbf2', '#bfe9dc']), spin: rnd(-4, 4) });
      }
      for (const f of V.flies) if (V.plain(f) && Math.abs(f.x - s.x) < s.z * 0.6 && f.y > s.y - s.z * 1.1) f.vx += Math.sign(f.x - s.x || 1) * U * 0.9;
      for (const o of [V.hero, ...V.toads]) if (Math.hypot(o.x - s.x, o.y - s.y) < U * 0.5) V.after(rnd(0, 0.1), () => (o.sqv += 7));
    }
    if (t > T.rise[0]) s.eye.y = s.y - s.z * 0.8 * s.up;
    // it opens its eyes, and there you are
    s.blink = 1 - soft(ramp(t, T.eyes, T.eyes + 0.2));
    s.wide = ramp(t, T.eyes, T.eyes + 0.2) * 0.75;
    s.wink = t > T.left && t < T.right + 0.24 ? [bump(t, T.left, T.left + 0.24), bump(t, T.right, T.right + 0.24)] : null;
    if (just(s, T.eyes)) A.sfx('open');
    if (just(s, T.left + 0.08) || just(s, T.right + 0.08)) A.sfx('greatblink', { i: t > T.right ? 1 : 0 });
    if (just(s, T.eyes + 0.06)) A.sfx('greatvoice', { id: s.kind, pan: 0 });
    s.puff = bump(t, T.eyes + 0.06, T.eyes + 0.5) * 0.9;
    const c = ramp(t, T.crouch, T.leap[0]);
    s.squash = t < T.leap[0] ? soft(c) * 0.95 : -0.75;
    s.look.x = lerp(0, q.to.x < s.x ? -0.8 : 0.8, soft(c));
    s.look.y = lerp(0.85, -0.5, soft(c));
    if (just(s, T.leap[0])) {
      A.sfx('greatleap', { pan: pan(q.to.x) });
      crown(s, s.z * 0.42, U * 0.17);
    }
    if (t > T.leap[0]) {
      const k = ramp(t, ...T.leap);
      Object.assign(s.eye, { x: lerp(s.x, q.to.x, k), y: lerp(s.y - s.z * 0.8, q.to.base - q.to.z * 0.6, k) });
    }
    if (just(s, T.leap[1])) {
      arrive(q);
      q.look.x = 0;
      q.look.y = 0.6;
      thud(q);
      count(q, true);
      down(s);
    }
    if (t > T.end) done();
  }
  function growing(s, q) {
    const { T, t } = s,
      U = V.U;
    if (s.was === 0) {
      q.hold = true;
      s.eye = V.lookAt = { x: q.x, y: q.base - q.size * 0.6 };
      watch(q, V.hero.x, V.hero.y - V.hero.size, 1.2);
    }
    for (const w of s.list) {
      if (w.over) continue;
      hopAlong(s, w);
      if (w.p < 1) continue;
      w.over = true;
      q.sqv += 0.5;
      if (V.t - s.heard > 0.05) {
        s.heard = V.t;
        s.count = (s.count || 0) + 1;
        A.sfx('heaped', { i: s.count * 2 });
      }
    }
    if (q.co && q.co.leaving) q.co.leaving = Math.max(0.0001, ramp(t, 0.05, 1.2));
    q.blink = Math.max(q.blink, ramp(t, T.shut, T.shut + 0.2) * (1 - ramp(t, T.swell + 0.1, T.swell + 0.4)));
    if (t > T.shut && t < T.swell) q.dx = Math.sin(V.t * 47) * U * 0.004 * ramp(t, T.shut, T.swell);
    if (just(s, T.shut)) A.sfx('rumble', { secs: T.swell - T.shut });
    if (just(s, T.swell)) {
      q.dx = 0;
      q.hold = false;
      q.swell = 1;
      q.sqv = -17;
      startle(q);
      A.sfx('greatvoice', { id: q.id, pan: pan(q.x) });
      if (q.co) Object.assign(q.co, { key: '', n: 0, painted: 0, walk: [], leaving: 0 });
    }
    if (just(s, T.swell + 0.34)) {
      thud(q, 0.6);
      count(q, false);
      down(s);
    }
    if (t > T.end) done();
  }
  // Anybody who has seen it, or has something else to do.
  function hurry() {
    if (!show || show.over || show.t < 0.35) return false;
    show.over = true;
    show.rate = 6;
    for (const e of queue) e.quick = true; // and the ones after it need not take their time either
    return true;
  }
  V.join('hand', (what, x, y) => what === 'down' && !V.near(x, y, V.reach()).length && !onSign(x, y) && hurry());
  if (root.addEventListener)
    root.addEventListener('keydown', e => {
      // Enter only if there is nothing else that it could be meant for
      const free = e.key === 'Escape' || (e.key === 'Enter' && !e.repeat && !(document.activeElement && document.activeElement.closest('button, input, a')));
      if (free && !document.querySelector('dialog')) hurry();
    });

  /* ---------- and how it is painted ---------- */
  const SHEET = { w: 2.7, x: 1.35, h: 1.85, y: 1.26 };
  // The large one, by itself, in the light of the place where it is.
  function portrait(s, zone) {
    const P = {
        look: { x: step(s.look.x, 12), y: step(s.look.y, 12) },
        ...{ blink: step(s.blink, 8), wide: step(s.wide, 6), squash: step(s.squash, 10), puff: step(s.puff || 0, 8), t: 0.3 }
      },
      px = Math.min(s.z * V.dpr, cutOut.on ? cutOut.MOST : 620);
    if (s.wink) P.wink = s.wink.map(v => step(v, 7));
    const key = [Math.round(px), zone, P.look.x, P.look.y, P.blink, P.wide, P.squash, P.puff, P.wink, TE.light.stamp() === s.light ? 1 : (s.light = TE.light.stamp()) && 2].join();
    if (key === s.key) return s.cv;
    s.key = key;
    const w = Math.ceil(px * SHEET.w),
      h = Math.ceil(px * SHEET.h);
    if (!s.cv) s.cv = paper(w, h);
    if (s.cv.width !== w || s.cv.height !== h) Object.assign(s.cv, { width: w, height: h });
    const c = s.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    (cutOut.painter(s, s.name, px, P) || drawToad)(c, s.name, px * SHEET.x, px * SHEET.y, px, P, 1, zone, s.x < V.moon.x * V.W ? 1 : -1);
    return s.cv;
  }
  const wet = i => cutOut.wet(i) || mix(V.bg.light().water[i], '#e8fbf2', [0.4, 0.22, 0.1][i]);
  function drawAmong(c, W, H, U) {
    const s = show;
    if (!s) return;
    const { T, t } = s;
    if (s.T === FIRST && !V.calm) {
      const sunk = soft(ramp(t, ...T.down)) * U * 0.42;
      c.save();
      c.beginPath();
      c.rect(-U, -H, W + U * 2, H + s.y + U * 0.012);
      c.clip();
      crowd(c, s, sunk, false);
      c.restore();
      if (t > T.dome[0] && t < T.rise[1]) water(c, s, U);
      if (t > T.rise[0] && t < (T.leap[0] + T.leap[1]) / 2) large(c, s, U);
      if (s.crowns.length) crowns(c, s, U);
    }
  }
  // Fingers of water, some longer than others, each with a drop that has just left it.
  function crowns(c, s, U) {
    if (cutOut.crowns(c, s, s.y + U * 0.006)) return;
    for (const q of s.crowns) {
      const p = (s.t - q.t) / 0.55;
      if (p >= 1) continue;
      const up = Math.sin(Math.pow(p, 0.62) * Math.PI) * q.h,
        r = q.r * (1 + p * 0.5),
        n = 9,
        y = s.y + U * 0.006,
        tips = [],
        at = (i, k, h) => [s.x + Math.cos(Math.PI + (i / n) * Math.PI) * r * k, y - h + Math.sin(Math.PI + (i / n) * Math.PI) * r * 0.07];
      if (up < 1) continue;
      c.beginPath();
      c.ellipse(s.x, y, r, r * 0.15, 0, 0, Math.PI);
      let [x0, y0] = [s.x - r, y];
      for (let i = 0; i < n; i++) {
        const [tx, ty] = at(i + 0.5, 1.2, up * (0.66 + 0.34 * Math.sin(i * 2.4 + q.a))),
          [x1, y1] = i === n - 1 ? [s.x + r, y] : at(i + 1, 1.03, up * 0.32),
          w = r * 0.045;
        c.bezierCurveTo(x0, lerp(y0, ty, 0.5), tx - w * 1.6, ty, tx, ty);
        c.bezierCurveTo(tx + w * 1.6, ty, x1, lerp(y1, ty, 0.5), x1, y1);
        tips.push([tx + (tx - s.x) * 0.12 * p, ty - up * 0.24 - q.h * 0.3 * p, w * (1.1 - 0.5 * p)]);
        [x0, y0] = [x1, y1];
      }
      c.closePath();
      const g = c.createLinearGradient(0, y - up, 0, y + r * 0.1);
      g.addColorStop(0, wet(0));
      g.addColorStop(1, wet(1));
      c.globalAlpha = 0.86 * (1 - p * p * p);
      c.fillStyle = g;
      c.fill();
      c.lineWidth = Math.max(1.4, U * 0.004);
      c.strokeStyle = 'rgba(236,255,244,.9)';
      c.stroke();
      c.fillStyle = wet(0);
      for (const [x, y, w] of tips) {
        oval(c, x, y, w * 0.85, w * 1.15);
        c.fill();
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  // Everybody who is on the way, or in the heap. far: those who are still behind the bank.
  function crowd(c, s, sunk) {
    const zone = 'mid',
      sit = cut(s.name, s.zz, 'sit', zone),
      up = cut(s.name, s.zz, 'up', zone),
      flat = cut(s.name, s.zz, 'flat', zone),
      tiny = cut(s.name, s.zz * 0.42, 'sit', zone),
      hop = cut(s.name, s.zz * 0.42, 'up', zone);
    for (const w of s.list) {
      if (w.over || s.t < w.at) {
        if (!w.over && !w.tiny && w.z0 > s.zz * 0.75 && s.t < w.at) dab(c, sit, w.x0, w.y0, w.z0); // it has not set off yet
        continue;
      }
      if (w.tiny) {
        dab(c, w.h > 0.25 ? hop : tiny, w.px, w.py, w.pz * (w.up ? 1 - 0.5 * ramp(w.p, 0.85, 1) : 1));
        continue;
      }
      if (!w.on) {
        dab(c, w.h > 0.2 ? up : sit, w.px, w.py, w.pz);
        continue;
      }
      const d = s.t - w.landed,
        k = d < 0.3 ? Math.exp(-d * 9) * Math.cos(d * 26) * 0.22 : 0,
        lean = Math.sin(s.t * 8 + w.r * 0.7) * V.U * 0.0016 * w.r;
      dab(c, d < 0.09 ? flat : sit, w.x + lean, w.y + sunk, w.z, 1 + k, 1 - k);
    }
  }
  // The water comes up in one piece, and there is something under it.
  function water(c, s, U) {
    const { T, t } = s,
      p = soft(ramp(t, ...T.dome)),
      off = ramp(t, T.rise[0] + 0.05, T.rise[0] + 0.3),
      h = s.z * 0.3 * p * (1 - off * off),
      r = s.z * (0.34 + 0.24 * p + 0.16 * off);
    // rings round it, for as long as it is there
    const all = [0, 1, 2].map(i => (t * 1.4 + i / 3) % 1);
    if (cutOut.rings(c, s.x, s.y + U * 0.006, p > 0.1 ? all.map(k => [r * (0.9 + k * 0.9), k]) : []))
      return void (h > U * 0.004 && cutOut.dome(c, s.x, s.y + U * 0.008, r, h, h * 0.2 * ramp(t, lerp(...T.dome, 0.5), T.dome[1]), off));
    c.lineWidth = Math.max(1.4, U * 0.004);
    for (let i = 0; i < 3; i++) {
      const k = (t * 1.4 + i / 3) % 1;
      c.beginPath();
      c.ellipse(s.x, s.y + U * 0.006, r * (0.9 + k * 0.9), r * (0.9 + k * 0.9) * 0.2, 0, 0, TAU);
      c.strokeStyle = `rgba(236,255,244,${0.5 * (1 - k) * p})`;
      c.stroke();
    }
    if (h < U * 0.004) return;
    const shape = () => {
      c.beginPath();
      c.moveTo(s.x - r, s.y + U * 0.008);
      const e = h * 0.2 * ramp(t, lerp(...T.dome, 0.5), T.dome[1]); // whoever it is, the eyes come first
      c.bezierCurveTo(s.x - r * 0.74, s.y, s.x - r * 0.72, s.y - h - e, s.x - r * 0.36, s.y - h - e);
      c.bezierCurveTo(s.x - r * 0.18, s.y - h - e, s.x - r * 0.16, s.y - h, s.x, s.y - h);
      c.bezierCurveTo(s.x + r * 0.16, s.y - h, s.x + r * 0.18, s.y - h - e, s.x + r * 0.36, s.y - h - e);
      c.bezierCurveTo(s.x + r * 0.72, s.y - h - e, s.x + r * 0.74, s.y, s.x + r, s.y + U * 0.008);
      c.ellipse(s.x, s.y + U * 0.008, r, r * 0.13, 0, 0, Math.PI);
      c.closePath();
    };
    shape();
    const g = c.createLinearGradient(0, s.y - h, 0, s.y + U * 0.03);
    g.addColorStop(0, wet(0));
    g.addColorStop(0.45, wet(1));
    g.addColorStop(1, wet(2));
    c.globalAlpha = 1 - off;
    c.fillStyle = g;
    c.fill();
    c.lineWidth = Math.max(1.5, U * 0.0045);
    c.strokeStyle = 'rgba(236,255,244,.85)';
    c.stroke();
    // light on it
    c.lineCap = 'round';
    for (const [a, b, w] of [
      [-0.56, 0.62, 0.012],
      [-0.4, 0.8, 0.007]
    ]) {
      c.beginPath();
      c.moveTo(s.x + r * a, s.y - h * (1 - b) - h * 0.1);
      c.quadraticCurveTo(s.x + r * (a + 0.12), s.y - h * 0.86, s.x + r * (a + 0.42), s.y - h * 0.93);
      c.lineWidth = U * w;
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function large(c, s, U) {
    const { T, t } = s,
      leap = t > T.leap[0];
    if (leap) return leaping(c, s, U, ramp(t, ...T.leap));
    const z = s.z,
      feet = s.y + z * (0.13 + 1.02 * (1 - s.up)),
      cv = portrait(s, 'mid'),
      x = s.x - z * SHEET.x,
      y = feet - z * SHEET.y,
      w = z * SHEET.w,
      h = z * SHEET.h;
    c.save();
    c.beginPath();
    c.rect(s.x - w, -V.H, w * 2, V.H + s.y);
    c.ellipse(s.x, s.y, z * 0.72, z * 0.055, 0, 0, Math.PI);
    c.clip();
    c.drawImage(cv, x, y, w, h);
    // it is still covered in water, and that runs off from the top down
    const dry = ramp(t, T.rise[0] + 0.2, T.rise[1] + 0.5);
    if (dry < 1) {
      const o = outline(s.kind),
        top = feet - z * shape(s.kind).top,
        edge = lerp(top - z * 0.1, s.y + z * 0.3, soft(dry));
      if (!s.film || s.filmKey !== s.key) {
        s.filmKey = s.key;
        if (!s.film) s.film = paper(cv.width, cv.height);
        if (s.film.width !== cv.width || s.film.height !== cv.height) Object.assign(s.film, { width: cv.width, height: cv.height });
        const f = s.film.getContext('2d');
        f.globalCompositeOperation = 'copy';
        f.drawImage(cv, 0, 0);
        f.globalCompositeOperation = 'source-in';
        const g = f.createLinearGradient(0, 0, 0, s.film.height);
        g.addColorStop(0, wet(1));
        g.addColorStop(1, wet(cutOut.on ? 1 : 2));
        f.fillStyle = g;
        f.fillRect(0, 0, s.film.width, s.film.height);
      }
      c.save();
      c.beginPath();
      c.moveTo(s.x - z, edge);
      for (let i = 0; i < 12; i++) {
        const a = s.x - z + (i / 6) * z,
          d = z * (0.05 + 0.05 * Math.sin(i * 2.4 + t * 3)); // it comes down in rags
        c.quadraticCurveTo(a + z * 0.02, edge + d * 2.4, a + z / 12, edge + d);
        c.quadraticCurveTo(a + z * 0.13, edge - d * 0.6, a + z / 6, edge);
      }
      c.lineTo(s.x + z, s.y + z);
      c.lineTo(s.x - z, s.y + z);
      c.closePath();
      c.clip();
      c.globalAlpha = 0.5;
      c.drawImage(s.film, x, y, w, h);
      c.restore();
      c.lineCap = 'round';
      const a = 1 - ramp(dry, 0.55, 1),
        drops = [];
      for (let i = 0; i < 15; i++) {
        const j = 4 + Math.round((i * 52) / 14),
          px = s.x + (((j - 30) * 2) / 100) * z,
          y0 = Math.max(feet - o[j] * z + z * 0.04, top),
          run = ((t * (1.3 + (i % 3) * 0.3) + i * 0.37) % 1) * (s.y - y0);
        if (cutOut.on) {
          drops.push([px, y0 + run, z * (0.07 + (i % 4) * 0.03)]);
          continue;
        }
        c.beginPath();
        c.moveTo(px, y0 + run);
        c.lineTo(px + Math.sin(i) * z * 0.004, Math.min(s.y, y0 + run + z * (0.07 + (i % 4) * 0.03)));
        c.lineWidth = z * (0.008 + (i % 3) * 0.004);
        c.strokeStyle = i % 2 ? `rgba(232,251,242,${0.85 * a})` : `rgba(191,233,220,${0.85 * a})`;
        c.stroke();
      }
      cutOut.drips(c, drops, z, a);
    }
    c.restore();
    // where it comes out of the water
    if (cutOut.rings(c, s.x, s.y + U * 0.004, [0, 1].map(i => (t * 0.9 + i / 2) % 1).map(k => [z * (0.62 + k * 0.34), k]))) return;
    c.lineWidth = Math.max(1.4, U * 0.004);
    for (let i = 0; i < 2; i++) {
      const k = (t * 0.9 + i / 2) % 1;
      c.beginPath();
      c.ellipse(s.x, s.y + U * 0.004, z * (0.62 + k * 0.34), z * (0.62 + k * 0.34) * 0.12, 0, 0, TAU);
      c.strokeStyle = `rgba(236,255,244,${0.6 * (1 - k)})`;
      c.stroke();
    }
  }
  // Up, over, and away from us: so it gets smaller, and comes down behind the cows.
  function leaping(c, s, U, k) {
    const p = s.q.to,
      z = lerp(s.z, p.z, 1 - Math.pow(1 - k, 1.7)),
      x = lerp(s.x, p.x, k),
      head = shape(s.kind).top,
      top = lerp(s.y - s.z * (head - 0.13), p.y - p.z * head, k * k) - Math.sin(k * Math.PI) * U * 0.035,
      y = top + z * head,
      cv = portrait(s, k < 0.5 ? 'mid' : 'far');
    c.save();
    if (k > 0.5) {
      c.beginPath();
      c.rect(-U, -V.H, V.W + U * 2, V.H + p.base);
      c.clip();
    }
    c.drawImage(cv, x - z * SHEET.x, y - z * SHEET.y, z * SHEET.w, z * SHEET.h);
    c.restore();
  }
  V.join('among', () => (show && show.T === FIRST && !V.calm ? [{ v: AT[1], draw: drawAmong }] : []));
  function drawBehind(c, W, H, U) {
    const s = show;
    if (!s || V.only) return;
    if (V.calm) {
      for (const p of s.gone || []) {
        c.globalAlpha = 1 - ramp(s.t, 0, 0.7);
        if (c.globalAlpha > 0) dab(c, cut(s.name, p.size, 'shut', 'mid'), p.x, p.y, p.size);
      }
      c.globalAlpha = 1;
      return;
    }
    if (s.T === NEXT) return crowd(c, s, 0);
    const k = ramp(s.t, ...s.T.leap);
    if (k > 0.5 && k < 1) leaping(c, s, U, k);
  }

  /* ---------- goodbye ---------- */
  // They were made of toads. When a life is over they shut their eyes, before anybody else does, and go down behind the bank. See lives.js.
  const bed = () => {
    for (const q of inLine) q.bye = 0;
    return inLine.filter(q => q.giga && !q.gone);
  };

  /* ---------- hooks ---------- */
  let was = null,
    tick = 0;
  function wire(g) {
    g.on('catch', () => (last = V.t));
    g.on('giga', p => {
      const running = show && show.kind === p.kind;
      if (running && show.T === FIRST) return void (show.e.lv = p.lv);
      queue.push({ kind: p.kind, lv: p.lv, n: p.n, own: p.own, first: p.first, t: 0 });
      if (sign && sign.kind === p.kind) sign = null;
    })
      .on('army', p => V.after(0.6, () => offer(p.kind, 10)))
      .on('abilityReady', k => {
        const q = k.startsWith('giga.') && of(k.slice(5));
        if (q) q.shine = V.t;
      })
      .on('lead', p => {
        tick = 0;
        A.sfx('raised', {});
      });
  }
  V.join('step', dt => {
    if (!G()) return;
    if (V.only || V.egg) {
      if (show || queue.length) {
        queue.length = 0;
        done();
      }
      return;
    }
    const first = was !== G();
    if (first) {
      was = G();
      wire(was);
    }
    if (first || (tick -= dt) <= 0) {
      tick = 0.2;
      gather(first);
      ranks(first);
      flock(first);
      for (const q of inLine)
        if (q.flag && !q.co) {
          company(q);
          if (first) q.co.n = q.co.want; // they were here before you were
        } else if (!q.flag && q.co) q.co = null;
      ownTurn();
    }
    for (const q of inLine) {
      live(q, dt);
      if (q.co) stepCompany(q, dt);
    }
    if (inLine.some(q => q.going && q.rose <= 0)) inLine = inLine.filter(q => !q.going || q.rose > 0);
    for (const q of V.toads) {
      if (q.shed !== undefined) stepShed(q, dt);
      restless(q, dt);
    }
    for (const q of V.gliders)
      if (q.rare === undefined) {
        q.rare = V.gliders.some(o => o.rare) ? null : leaderOf('flying');
        q.size *= (q.rare ? 1.16 : 1) * (adult.flying ? 1.1 : 1);
      }
    pace += (Math.min(dt, 0.1) - pace) * 0.03;
    if (sign && ((sign.t += dt) > sign.secs || !(sign.can ? canDo(sign.kind) : wanting.includes(sign.kind)))) sign = null;
    stepBirds(dt);
    if (great.length) stepGreat(dt);
    if (pulled.length) stepPulled(dt);
    stepShow(dt);
    stepBounce();
  });
  V.join('sky', (c, W, H, U) => {
    if (V.only || V.egg) return;
    draw(c);
    drawBirds(c);
    drawBehind(c, W, H, U);
  });
  V.join('mirror', c => inLine.length && range.cv && lay(c));
  V.join('top', drawSign);
  V.stage.giants = () => !!show || queue.length > 0;
  // Its throat goes with the song, like everybody's. Slowly.
  const croaks = V.puffUp;
  V.puffUp = (id, dur, power) => {
    croaks(id, dur, power);
    const q = of(id);
    if (!q || V.solo || q.puffTo || q.busy > 0 || V.t - (q.sang || -9) < 1.6 || q.gone) return;
    q.sang = V.t;
    q.puffTo = 0.7;
    q.puffT = 0.42;
  };

  /* ---------- sounds ---------- */
  const { tone, hiss, rattle, hz, degree, VOICES } = A.kit;
  const slip = (d, t, type, from, to, slide, secs, level, rise = 0.004) => tone(d, t, type, [[0, from], [slide, to]], [[rise, level], [secs, 0]]),
    DEEP = { ...{ bullfrog: 0, goliath: -24, spadefoot: -12, cane: -12, purple: -12, common: -14, clawed: -12 }, ...{ peeper: -36, dart: -36, glass: -24, surinam: -28, redeye: -20, wood: -16, flying: -22 } };
  Object.assign(A.SFX, {
    // one more, up on the hill
    turnup(d, t, o) {
      const f = hz(degree(5 + ((o.i || 0) % 5)) + 24);
      slip(d, t, 'sine', f * 0.75, f, 0.03, 0.08, 0.095);
    },
    // somebody has been put in charge, and there is a flag
    raised(d, t) {
      [0, 2, 4].forEach((n, i) => slip(d, t + 0.1 + i * 0.09, 'triangle', hz(degree(n + 5) + 12), hz(degree(n + 5) + 12), 0.1, 0.34, 0.1));
      hiss(d, t + 0.36, 0.22, 0.12, 900, 2200, 0.8);
    },
    peel(d, t) {
      hiss(d, t, 0.5, 0.4, 900, 3600, 2.4);
    },
    // everybody at once: come here
    allofus(d, t, o) {
      const say = VOICES[o.id] || VOICES.you;
      [0, 2, 4, 5].forEach((n, i) => say(d, t + i * 0.07, degree(n), 0.55 * A.even(o.id)));
      say(d, t + 0.42, degree(5), 0.8 * A.even(o.id));
    },
    // and another one on top
    heaped(d, t, o) {
      const f = hz(degree(Math.floor((o.i || 0) / 4)) + 12);
      slip(d, t, 'sine', f * 0.55, f, 0.04, 0.12, 0.15, 0.006);
      hiss(d, t, 0.05, 0.05, 1200, 500, 0.8);
    },
    allunder(d, t) {
      slip(d, t, 'sine', 420, 62, 0.42, 0.5, 0.34, 0.03);
      hiss(d, t, 0.5, 0.26, 1100, 160, 0.8);
      for (let i = 0; i < 5; i++) slip(d, t + 0.42 + i * 0.09, 'sine', 240 + i * 30, 520 + i * 50, 0.05, 0.06, 0.1, 0.006);
    },
    surface(d, t) {
      slip(d, t, 'sine', 46, 118, 0.5, 0.75, 0.4, 0.08);
      hiss(d, t, 1.25, 0.42, 420, 2600, 0.6);
      hiss(d, t + 0.35, 1.5, 0.2, 5200, 1500, 0.7);
      for (let i = 0; i < 9; i++) slip(d, t + 0.7 + i * 0.11 + Math.random() * 0.05, 'sine', 700 + Math.random() * 900, 1500, 0.03, 0.05, 0.05);
    },
    // whoever it is, but larger
    greatvoice(d, t, o) {
      const say = VOICES[o.id] || VOICES.you;
      say(d, t, DEEP[o.id] === undefined ? -12 : DEEP[o.id], 1.2 * A.even(o.id));
      rattle(d, t, 52, { dur: 0.7, rate: 21, from: 0.86, to: 0.72, level: 0.7, floor: 0.2, pulse: 0.03, mouth: [[150, 2, 1], [320, 3, 0.6], [760, 5, 0.16]] });
    },
    greatblink: (d, t, o) => slip(d, t, 'triangle', o.i ? 230 : 190, o.i ? 150 : 120, 0.06, 0.1, 0.2, 0.004),
    greatleap(d, t) {
      hiss(d, t, 0.5, 0.42, 300, 900, 0.7);
      slip(d, t, 'sine', 70, 190, 0.34, 0.46, 0.4, 0.02);
      hiss(d, t, 0.7, 0.22, 2600, 700, 0.8);
    },
    greatthud(d, t, o) {
      const k = o.k || 1;
      slip(d, t, 'sine', 82, 30, 0.22, 0.46 * k, 0.68 * k, 0.003);
      hiss(d, t, 0.26, 0.46 * k, 260, 70, 0.6, 'lowpass');
      hiss(d, t + 0.02, 0.6 * k, 0.22 * k, 1500, 300, 0.6);
      for (let i = 0; i < 5; i++) slip(d, t + 0.12 + i * 0.06, 'triangle', 380 + Math.random() * 380, 300, 0.03, 0.07, 0.06 * k, 0.002);
    },
    // its mouth, on the way open
    jaw(d, t) {
      slip(d, t, 'sine', 120, 74, 0.16, 0.24, 0.13, 0.02);
      hiss(d, t, 0.18, 0.06, 500, 900, 1.4);
    },
    greatlick(d, t) {
      hiss(d, t, 0.34, 0.4, 260, 1200, 1.6);
      slip(d, t, 'sawtooth', 58, 132, 0.28, 0.34, 0.06, 0.04);
    },
    greatslap(d, t) {
      slip(d, t, 'sine', 260, 90, 0.05, 0.12, 0.3, 0.002);
      hiss(d, t, 0.06, 0.24, 1300, 500, 0.8);
    },
    greatgulp(d, t) {
      for (const a of [0, 0.42]) {
        slip(d, t + a, 'sine', 190, 58, 0.16, 0.22, 0.14, 0.01);
        slip(d, t + a + 0.15, 'sine', 74, 130, 0.07, 0.09, 0.07, 0.008);
      }
    }
  });

  /* ---------- in the shop ---------- */
  // How many of those who are needed there are, in fives of a hundred, and when there are enough, something to press.
  const el = (tag, cls, html = '') => {
    const n = document.createElement(tag);
    n.className = cls;
    n.innerHTML = html;
    return n;
  };
  // The copies that clawed frogs count as are not anybody, and the young who have climbed out of a Surinam toad are too young. So there are fewer
  // here than next to the name, and it says why.
  const without = id => {
    const who = [R().babies(id) && 'the young', G().derived.clones && id !== 'clawed' && 'the copies'].filter(Boolean);
    return who.length ? ', without ' + who.join(' and ') : '';
  };
  function row(n, id) {
    if (id === 'axolotl' || !BUILD[id]) return;
    const r = R(),
      have = r.mass(id),
      need = r.need(id),
      g = S().giga[id],
      set = TE.ui.set;
    // there is one already
    let one = n.querySelector('.one');
    if (!!g !== !!one) {
      if (one) one.remove();
      else n.children[1].insertBefore((one = el('small', 'one')), n.querySelector('.rule'));
    }
    if (g) {
      const d = G().derived;
      set(one, id === 'surinam' ? `One giga frog: ${TE.fmt(d.births)} more toads a second` : `One giga frog: ${TE.fmt(d.toad[id].giga * d.toad[id].ice)} a second`);
    }
    // on the way to one, or to the next one
    const shown = have > 0 && (have >= X.GROWN || !!g || !!inCharge[id]);
    let bar = n.querySelector('.ranks');
    if (shown !== !!bar) {
      if (bar) bar.remove();
      else n.children[1].append((bar = el('span', 'ranks', '<i></i><small></small>')));
    }
    if (shown) {
      const k = Math.min(1, have / need),
        w = (k * 100).toFixed(1) + '%',
        more = r.calls(id);
      if (bar._w !== w) bar.firstChild.style.setProperty('--w', (bar._w = w));
      set(bar.lastChild, k >= 1 ? 'That is enough of them.' : `${TE.fmt(have)} of ${TE.fmt(need)}` + (more >= 1 ? `, ${Math.round(more)} more a minute` : without(id) + (inCharge[id] && !more ? `. Buy ${TE.fmt(r.wants(id))} more for a giga frog` : '')));
      bar.classList.toggle('full', k >= 1);
    }
    let b = n.nextSibling && n.nextSibling.className === 'merge' ? n.nextSibling : null;
    if (have < need) return b && b.remove();
    if (!b) {
      b = el('button', 'merge', '<canvas></canvas><b></b><small></small>');
      b.type = 'button';
      b.onclick = () => {
        const here = document.activeElement === b;
        if (!R().merge(id)) return;
        b.remove();
        TE.ui.refresh(true);
        if (here) n.focus({ preventScroll: true });
      };
      n.after(b);
    }
    const key = TE.variants.dress(id) + !!g;
    if (b._key !== key) {
      b._key = key;
      together(b.firstChild, id);
      b.children[1].textContent = g ? 'Climb on' : 'Become one';
    }
    const does = id === 'surinam' ? 'carries' : 'catches'; // she does not catch anything, but there are a good many people on her back
    set(b.lastChild, `All ${TE.fmt(have)}. ${g ? `It gets larger and ${does} more` : `One giga frog ${does} half as much again`}, and their price starts again.`);
  }
  // A great many small ones, and a large one.
  function together(cv, id) {
    const name = TE.variants.dress(id);
    TE.ui.paint(cv, 64, 44, c => {
      const box = cutOut.on && TE.paperKin.box(name), // out of paper all of him is in the picture, and not cut off at its edge
        z = box ? 100 * Math.min(46 / (box[2] - box[0]), 41 / (box[3] - box[1])) : 44 * 0.98,
        at = box ? [62 - (box[2] * z) / 100, 42 - (box[3] * z) / 100] : [40, 47];
      drawToad(c, name, at[0], at[1], z, { look: { x: -0.6, y: 0.5 } }, 2);
      for (const [x, y] of [[8, 34], [16, 36], [4, 39], [12, 41], [21, 42]]) drawToad(c, name, x, y, 9, { look: { x: 0.8, y: -0.4 } }, 2);
    });
  }

  TE.giants = { row, together, lick, seat, all, of, watch, pose, away, thud, bed, offer, places, blind, sitting, outline, standing, grownBy, shape };
  // Is one of them behind this place? It may sit behind the bank, or have stepped out in front of it for a while (acts-a.js).
  TE.giants.behind = (x, y) => {
    const inside = (id, X, foot, z) => {
      const h = outline(id)[Math.round(((x - X) / z) * 50) + 30];
      return h > 0 && y > foot - h * z && y < foot;
    };
    for (const q of sitting.values()) {
      if (!q.giga) continue;
      const d = q.drawn;
      if (d && Math.abs(V.t - d.at) < 0.1 ? inside(q.id, d.x, d.y, d.size) : !q.gone && y < q.base && inside(q.id, q.x, q.base + q.hide * q.size, q.size)) return true;
    }
    return false;
  };
  TE.giants.signAt = () => (sign && sign.w ? [sign.x, sign.y] : null); // for the tests
})(typeof window !== 'undefined' ? window : globalThis);
