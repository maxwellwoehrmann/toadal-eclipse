/* Toadal Eclipse: the eggs of the rare ones.
   A frog's egg is not a hen's egg. It is clear jelly, in layers, round something dark that keeps growing: a dot that divides, a comma, a
   tadpole that turns over when it feels like it, legs, and at the end somebody who looks back. One of them is large. The small ones round
   it are its brothers and sisters, who are not in a hurry.
   No two are the same. Everything about one comes from somewhere: how it is laid from the kind that laid it (strings, foam, on a leaf,
   in a ring of stones), the colour of the jelly from the skins of both parents, what is on it from their markings, and what moves in it
   from the two things in its blood. For those who look twice, there is a little about whoever is inside as well: the last part of plan().
     draw(c, e, x, y, size, o)   e is an egg from g.state.eggs, (x, y) the bottom of it, size how tall it is. o, all of it optional:
       t      the time in seconds. The same egg at the same time always looks the same
       k      how far along it is, 0 to 1, if not as far as it says itself. ripe: ready
       squash -1 to 1. lean: how far over it is (radians). stir: 0 to 1, how much it is moving about in there
       look   { x, y } where it is looking, once it has eyes and they are open
       clear  0 to 1: the colour going out of the jelly, just before it hatches
       z, side, dpr   as for drawToad(). calm: nothing flashes
     plan(e)   its colours, and everything else about it. Worked out once
     bed(c, e, x, y, size, front, o)   only what it was lying on. room(name)   how much room somebody takes up, by the name they are drawn by
   What does not move is painted once for each size and stamped: one picture for what is behind whoever is inside, one for what is in front. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, oval, line, mix, alpha, seeded, TAU } = TE.draw,
    { toLch, fromLch } = TE.variants,
    LOOKS = TE.toads.LOOKS;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - (1 - t) * (1 - t) * (1 - t);

  /* ---------- what there is to know about one ---------- */
  // How each kind lays them. This much is true.
  const BED = {
      common: 'strings',
      cane: 'strings',
      peeper: 'stem',
      clawed: 'weed',
      spadefoot: 'stem',
      redeye: 'leaf',
      dart: 'litter',
      glass: 'shade',
      bullfrog: 'raft',
      wood: 'clump',
      flying: 'foam',
      surinam: 'back',
      goliath: 'stones',
      purple: 'mud'
    },
    IRIS = { copper: '#c4622d', silver: '#cfd6d4', red: '#d8322f', black: '#1b1a1a', ringed: '#58b7d6' },
    PART = { lips: '#fbf7e6', throat: '#f2cf4a', flanks: '#3f7fd0', thighs: '#ef8a34', hands: '#e2572f', belly: '#e8502e' };
  // A skin as it would look with a lamp behind it: brown is amber then, and olive is something from a ring.
  const jewel = (h, more = 0) => {
    const [L, C, H] = toLch(h);
    return fromLch([clamp(0.7 + (L - 0.62) * 0.56 + more, 0.5, 0.94), Math.min(0.165, C * 1.42 + (C > 0.02 ? 0.018 : 0)), H]);
  };
  const far = (a, b) => {
    const [L, C, H] = toLch(a),
      [M, D, I] = toLch(b),
      k = Math.PI / 180;
    return Math.hypot(L - M, 2 * (C * Math.cos(H * k) - D * Math.cos(I * k)), 2 * (C * Math.sin(H * k) - D * Math.sin(I * k)));
  };
  const plans = new Map();
  function plan(e) {
    const id = e.u + '.' + e.s,
      had = plans.get(id);
    // (two rares who have only been tried together have an egg as well, on the page, and there is nobody in that one: c is empty)
    if (had) return had;
    if (plans.size > 90) plans.clear();
    const r = seeded(e.s * 7919 + 131),
      pick = a => a[Math.floor(r() * a.length)],
      // each parent: what it looks like, and what of that is worth painting with
      side = q => {
        const L = LOOKS[TE.variants.look({ u: 'nest', k: q.k, l: q.l })],
          s = TE.rares.shown(q.l),
          own = c => c && c[0] === '#';
        return {
          k: q.k,
          s,
          skin: L.skin,
          dark: L.dark,
          light: L.light,
          belly: L.belly,
          mark: [L.spots, L.mask, L.blotch, L.marble, L.cross, L.wart].find(own) || L.dark,
          iris: (s.e.k && IRIS[s.e.id]) || L.eye.iris,
          bright: [L.hand, L.flank && L.flank[0], L.flank && L.flank[1], L.throat, L.belly].filter(own)
        };
      },
      A = side(e.a),
      B = side(e.b),
      P = { id, e, A, B, bed: BED[e.a.k] || 'clump', seed: e.s };
    // the jelly: one parent outside, the other one further in. If they are the same colour, something brighter that one of them has
    P.one = jewel(A.skin);
    P.two = jewel(B.skin);
    if (far(P.one, P.two) < 0.13) P.two = jewel(pick(B.bright.concat(A.bright, B.light)), 0.06);
    P.ink = mix(fromLch([0.33, Math.min(0.07, toLch(P.one)[1] * 0.8), toLch(P.one)[2]]), '#0d3a35', 0.3);
    P.lit = mix(P.one, '#fdfff2', 0.6);
    P.deep = mix(P.one, P.ink, 0.4);
    P.pale = mix(P.two, '#fdfff2', 0.66);
    // how it has settled: wide or tall, heavy at the bottom, not quite round
    const x = [A.s.x, B.s.x].filter(q => q.k),
      has = g => Math.max(0, ...x.filter(q => q.id === g).map(q => q.k)),
      build = r();
    P.has = has;
    P.rx = lerp(40, 46, build) * (1 + 0.04 * has('wrinkled'));
    P.ry = lerp(46, 40.5, build) * (1 + 0.05 * has('nosed'));
    P.sag = 0.05 + 0.13 * r();
    P.tip = 0.24 * has('nosed') + 0.05 * r();
    P.w2 = 0.012 + 0.014 * r();
    P.w3 = 0.008 + 0.012 * r() + 0.016 * has('wrinkled');
    P.p2 = r() * TAU;
    P.p3 = r() * TAU;
    P.cy = -P.ry * (1 - P.sag * 0.6) - 3;
    P.low = 3 + r() * 5;
    // the layers, from the outside in, and the clear part in the middle where somebody lives
    P.win = lerp(0.56, 0.66, r());
    P.layers = [];
    const n = Math.floor(r() * 3);
    for (let i = 0; i < n; i++) P.layers.push(lerp(P.win, 1, (n - i) / (n + 1)) + (r() - 0.5) * 0.04);
    P.w = Math.min(P.rx, P.ry) * P.win;
    P.wy = P.cy + P.low * (1 - P.win);
    P.ring = B.iris;
    P.split = r() * 2 - 1; // where one lot of small ones stops and the other begins
    // and about whoever is inside. As many bubbles as it is rare; what is in its blood, the stronger one first; how large it is going to be;
    // and at the very end the shape of it, and its own two eyes
    const c = e.c && e.c.k ? e.c : { k: e.a.k, l: e.a.l, e: [e.a.e[0], e.b.e[0]], t: 1 },
      name = TE.variants.look({ u: 'egg' + e.u, k: c.k, l: c.l }),
      L = LOOKS[name];
    P.child = name;
    P.L = L;
    P.air = 1 + (c.t || 0);
    P.blood = [c.e[0], c.e[1] || ''];
    P.strong = c.e[0] === c.e[1] ? 1.5 : 1;
    P.big = clamp(0.86 + 0.16 * Math.sqrt(L.scale || 1), 0.9, 1.12);
    P.body = mix(mix(L.dark, '#1c2622', 0.62), P.one, 0.06); // tadpoles are dark, whoever they are going to be
    P.back = mix(P.body, L.light, 0.28);
    plans.set(id, P);
    return P;
  }

  /* ---------- the jelly ---------- */
  // The edge of a ball of it, k times its size and moved a little. The further in, the rounder.
  function ball(c, P, k = 1, dx = 0, dy = 0, frill = 0) {
    const n = frill ? 72 : 26,
      pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        s = Math.sin(a),
        w = 1 + k * (P.w2 * Math.cos(2 * a + P.p2) + P.w3 * Math.cos(3 * a + P.p3)) + frill * Math.cos(a * 18);
      pts.push([
        dx + Math.cos(a) * P.rx * k * w * (1 + P.sag * s * 0.55) * (s < 0 ? 1 - P.tip * k * s * s : 1),
        dy + P.cy + P.low * (1 - k) + s * P.ry * k * w * (s > 0 ? 1 - P.sag * 0.6 : 1)
      ]);
    }
    smooth(c, pts);
  }
  const shape = (c, P, k, dx, dy, frill) => {
    c.beginPath();
    ball(c, P, k, dx, dy, frill);
  };
  // What is left of one of them when another one lies on top of it.
  function crescent(c, P, k, k2, dx, dy, col) {
    c.save();
    shape(c, P, k);
    c.clip();
    c.beginPath();
    ball(c, P, k * 1.04);
    ball(c, P, k2, dx, dy);
    c.fillStyle = col;
    c.fill('evenodd');
    c.restore();
  }
  // Something on the skin of the ball: rr from the middle (0 to 1) in the direction of a. The nearer the edge, the narrower it looks.
  function on(c, P, k, rr, a, fn) {
    c.save();
    c.translate(Math.cos(a) * rr * P.rx * k, P.cy + P.low * (1 - k) + Math.sin(a) * rr * P.ry * k);
    c.rotate(a);
    c.scale(Math.max(0.3, Math.sqrt(1 - rr * rr)), 1);
    fn(c);
    c.restore();
  }
  // Places on it that keep out of each other's way: [rr, a, x, y, something from 0 to 1].
  function scatter(r, n, lo, hi, gap) {
    const out = [];
    for (let i = 0; out.length < n && i < n * 16; i++) {
      const a = r() * TAU,
        rr = Math.sqrt(lerp(lo * lo, hi * hi, r())),
        x = Math.cos(a) * rr,
        y = Math.sin(a) * rr;
      if (!out.some(q => Math.hypot(q[2] - x, q[3] - y) < gap)) out.push([rr, a, x, y, r()]);
    }
    return out;
  }
  const dot = (c, x, y, rx, ry, col, rot) => {
    oval(c, x, y, rx, ry, rot);
    c.fillStyle = col;
    c.fill();
  };
  // A patch with an edge of its own.
  function patch(c, r, z, col) {
    const n = 7,
      pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        w = z * (0.72 + 0.5 * r());
      pts.push([Math.cos(a) * w, Math.sin(a) * w]);
    }
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  }

  // The parents' markings, as they come out in jelly. q: { r: random numbers, at: which layer (its size), lo: how near the middle they may
  // come, col: dark, pale: light, k: how much of it }. Whoever is inside has to be seen, so most of them keep to the outside.
  const MARKS = {
    plain() {},
    freckled(c, P, q) {
      for (const [rr, a, , , s] of scatter(q.r, 52 * q.k, q.lo, 0.97, 0.09))
        on(c, P, q.at, rr, a, () => dot(c, 0, 0, 1 + s * 1.5, 1 + s * 1.5, q.col));
    },
    spotted(c, P, q) {
      for (const [rr, a, , , s] of scatter(q.r, 13 * q.k, q.lo + 0.03, 0.95, 0.26))
        on(c, P, q.at, rr, a, () => dot(c, 0, 0, 3.4 + s * 3, 3.2 + s * 3, q.col));
    },
    blotched(c, P, q) {
      for (const [rr, a, , , s] of scatter(q.r, 7 * q.k, q.lo + 0.06, 0.94, 0.42)) on(c, P, q.at, rr, a, () => patch(c, q.r, 8 + s * 5, q.col));
    },
    // one pale line, over the top and down the side
    striped(c, P, q) {
      meridian(c, P, q.at, (q.r() < 0.5 ? -1 : 1) * lerp(0.55, 0.78, q.r()), 5.5, q.pale);
    },
    lined(c, P, q) {
      for (const d of [-1, 1]) {
        meridian(c, P, q.at, d * 0.8, 5, q.col);
        meridian(c, P, q.at, d * 0.8, 1.6, q.pale);
      }
    },
    banded(c, P, q) {
      const tilt = (q.r() - 0.5) * 0.5;
      for (const [y, w] of [[-0.66, 6], [0.5, 6.5], [0.82, 4]])
        band(c, P, q.at, y + (q.r() - 0.5) * 0.08, tilt, w, q.col);
    },
    // over its head, down to where the eyes would be
    masked(c, P, q) {
      c.save();
      shape(c, P, q.at);
      c.clip();
      const y = P.cy - P.ry * q.at * 0.36,
        w = P.rx * q.at * 1.1,
        d = 4 + q.r() * 5,
        pts = [];
      for (let i = 0; i <= 8; i++)
        pts.push([lerp(w, -w, i / 8), y + Math.sin((i / 8) * Math.PI) * 7 * (P.seed % 2 ? 1 : -0.6) + (i % 2 ? d : -d) * 0.5]);
      c.beginPath();
      c.moveTo(-w, P.cy - P.ry * 1.3);
      c.lineTo(w, P.cy - P.ry * 1.3);
      c.lineTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.quadraticCurveTo((pts[i - 1][0] + pts[i][0]) / 2, pts[i - 1][1] + (i % 2 ? 3 : -3), ...pts[i]);
      c.closePath();
      c.fillStyle = q.col;
      c.fill();
      c.restore();
    },
    // stirred once, and left
    marbled(c, P, q) {
      c.save();
      shape(c, P, q.at * 0.985);
      c.clip();
      const tilt = (q.r() - 0.5) * 1.1,
        f = 1.4 + q.r() * 1.2,
        p = q.r() * TAU;
      c.translate(0, P.cy);
      c.rotate(tilt);
      for (let i = 0; i < 5; i++) {
        const y = lerp(-0.86, 0.86, i / 4) * P.ry * q.at,
          up = [],
          low = [];
        for (let j = 0; j <= 9; j++) {
          const u = j / 9,
            X = lerp(-1.1, 1.1, u) * P.rx * q.at,
            Y = y + Math.sin(u * TAU * f * 0.5 + p + i * 0.7) * 8 + Math.sin(u * TAU * f + i * 2.3 + p) * 3.4,
            w = (1.4 + 3.6 * Math.abs(Math.sin(u * 5 + i * 1.9 + p))) * (0.6 + 0.4 * q.k);
          up.push([X, Y - w]);
          low.unshift([X, Y + w]);
        }
        c.beginPath();
        smooth(c, up.concat(low));
        c.fillStyle = i % 2 ? q.pale : q.col;
        c.fill();
      }
      c.restore();
    },
    netted(c, P, q) {
      const N = 11,
        rows = [0.56, 0.8, 0.98],
        j = [];
      const at = (i, k) => {
        const key = (((i % N) + N) % N) + k * N,
          [da, dr] = j[key] || (j[key] = [(q.r() - 0.5) * 0.22, (q.r() - 0.5) * 0.07]),
          a = ((i + (k % 2) * 0.5) / N) * TAU + da,
          rr = Math.min(0.99, rows[k] + dr);
        return [Math.cos(a) * rr * P.rx * q.at, P.cy + P.low * (1 - q.at) + Math.sin(a) * rr * P.ry * q.at];
      };
      c.beginPath();
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < N; i++) {
          const p = at(i, k);
          c.moveTo(...at(i + 1, k));
          c.lineTo(...p);
          c.lineTo(...at(i, k + 1));
          c.moveTo(...p);
          c.lineTo(...at(i + (k ? 1 : -1), k + 1));
        }
      c.lineWidth = 1.5;
      c.lineJoin = c.lineCap = 'round';
      c.strokeStyle = q.col;
      c.stroke();
    },
    // false eyes. They do not look at anything
    ringed(c, P, q) {
      for (const [rr, a, , , s] of scatter(q.r, 6 * q.k, q.lo + 0.08, 0.93, 0.44))
        on(c, P, q.at, rr, a, () => {
          const z = 5 + s * 2.6;
          dot(c, 0, 0, z, z, q.pale);
          oval(c, 0, 0, z, z);
          c.lineWidth = 1.8;
          c.strokeStyle = q.col;
          c.stroke();
          dot(c, 0, 0, z * 0.42, z * 0.42, q.col);
        });
    },
    starry(c, P, q) {
      for (const [rr, a, , , s] of scatter(q.r, 26 * q.k, q.lo, 0.95, 0.14))
        on(c, P, q.at, rr, a, () => {
          c.rotate(-a);
          star(c, 0, 0, 1.4 + s * s * 3.6, '#fffce8');
        });
    }
  };
  // From the top of it to the bottom, lon to one side of the middle.
  function meridian(c, P, k, lon, w, col) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = lerp(-1.42, 1.42, i / 10);
      pts.push([Math.cos(a) * Math.sin(lon) * P.rx * k, P.cy + P.low * (1 - k) + Math.sin(a) * P.ry * k * (a > 0 ? 1 - P.sag * 0.6 : 1)]);
    }
    c.save();
    shape(c, P, k);
    c.clip();
    line(c, pts, w * Math.max(0.45, Math.cos(lon)), col);
    c.restore();
  }
  // Round it, at a height of y (-1 to 1): the near half.
  function band(c, P, k, y, tilt, w, col) {
    const s = Math.sqrt(1 - y * y);
    c.save();
    shape(c, P, k);
    c.clip();
    c.translate(0, P.cy + P.low * (1 - k));
    c.rotate(tilt);
    c.beginPath();
    c.ellipse(0, y * P.ry * k, s * P.rx * k * 1.02, s * P.ry * k * 0.2, 0, -0.06, Math.PI + 0.06);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
    c.restore();
  }
  function star(c, x, y, z, col) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU,
        d = i % 2 ? z * 0.36 : z;
      c.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }

  /* ---------- what it is lying on ---------- */
  // Some of the small ones, in one lump: clear, and in each of them something that is not much more than a full stop.
  // list: [x, y, how large, colour]
  function spawn(c, P, list) {
    for (const [x, y, z] of list) dot(c, x, y, z + 1.7, z * 0.95 + 1.7, P.ink);
    for (const [x, y, z, col] of list) dot(c, x, y, z, z * 0.95, mix(col, '#e4f4ea', 0.34));
    list.forEach(([x, y, z, col], i) => {
      const r = seeded(P.seed + i * 77 + Math.round(x * 13)),
        d = r() < 0.5 ? 1 : -1,
        a = (r() - 0.5) * 0.9,
        bx = x - d * z * 0.12,
        by = y + z * (0.3 + 0.1 * r());
      // brightest away from the light, like the large one; and whoever is in it lies at the bottom, like the large one
      dot(c, x - z * 0.18, y + z * 0.2, z * 0.68, z * 0.58, mix(col, '#f4fdf2', 0.62));
      line(c, [[bx, by], [bx + d * z * 0.32, by + a * z * 0.2 - z * 0.06], [bx + d * z * 0.56, by + a * z * 0.3 - z * 0.24]], z * 0.15, '#46574c');
      dot(c, bx, by, z * 0.27, z * 0.2, '#33423a', a);
      dot(c, x + z * 0.42, y - z * 0.46, z * 0.24, z * 0.13, 'rgba(255,255,255,.8)', 0.75);
    });
  }
  // So many of them round the bottom of it, half behind and half in front. w: how far out they go. z: from which size to which.
  function brood(c, P, front, n, w, z) {
    const r = seeded(P.seed * 31 + (front ? 7 : 19)),
      list = [];
    for (let i = 0; i < n; i++) {
      const u = n < 2 ? 0.8 : lerp(-1, 1, i / (n - 1)) + (r() - 0.5) * (0.9 / n),
        size = lerp(z[0], z[1], r());
      list.push([
        u * w * (front ? 1 : 0.94),
        (front ? 2.5 - 6 * u * u : -9 - 3 * r()) + (r() - 0.5) * 4 - size * 0.4,
        size,
        u < P.split ? P.one : P.two
      ]);
    }
    spawn(c, P, list.sort((a, b) => a[1] - b[1]));
  }
  // A string of it, with the beads in two rows, the way toads do it. It has no ends that anybody has seen.
  function string(c, P, pts, w, col) {
    line(c, pts, w + 3, P.ink);
    line(c, pts, w, mix(col, '#f1faf3', 0.5));
    line(c, pts.map(p => [p[0] + 0.4, p[1] - w * 0.27]), w * 0.2, 'rgba(255,255,255,.8)');
    let gone = 0,
      n = 0;
    c.beginPath();
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1],
        [x1, y1] = pts[i],
        len = Math.hypot(x1 - x0, y1 - y0) || 1;
      for (; gone < len; gone += w * 0.5, n++) {
        const t = gone / len,
          d = (n % 2 ? 1 : -1) * w * 0.17,
          x = lerp(x0, x1, t) - ((y1 - y0) / len) * d,
          y = lerp(y0, y1, t) + ((x1 - x0) / len) * d;
        c.moveTo(x + w * 0.16, y);
        c.arc(x, y, w * 0.16, 0, TAU);
      }
      gone -= len;
    }
    c.fillStyle = '#25322c';
    c.fill();
  }
  const arc = (x, y, rx, ry, a, b, n = 14) =>
    Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(lerp(a, b, i / n)) * rx, y + Math.sin(lerp(a, b, i / n)) * ry]);
  function leaf(c, x, y, len, wide, a, col, ink, veins = 4) {
    const rim = () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(len * 0.22, -wide, len * 0.7, -wide * 0.9, len, 0);
      c.bezierCurveTo(len * 0.7, wide * 0.8, len * 0.25, wide * 0.9, 0, 0);
      c.closePath();
    };
    c.save();
    c.translate(x, y);
    c.rotate(a);
    rim();
    c.fillStyle = col;
    c.fill();
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.5, wide * 0.12, len, 0);
    c.bezierCurveTo(len * 0.7, wide * 0.8, len * 0.25, wide * 0.9, 0, 0);
    c.fillStyle = alpha(ink, 0.2);
    c.fill();
    rim();
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = ink;
    c.stroke();
    c.beginPath();
    c.moveTo(len * 0.04, 0);
    c.quadraticCurveTo(len * 0.5, wide * 0.12, len * 0.94, 0);
    for (let i = 1; i <= veins; i++) {
      const u = i / (veins + 1),
        w = wide * 0.62 * Math.sin(Math.PI * Math.min(0.96, u * 0.86 + 0.13));
      for (const d of [-1, 1]) {
        c.moveTo(u * len, wide * 0.05);
        c.lineTo((u + 0.09) * len, d * w);
      }
    }
    c.lineWidth = 1.2;
    c.strokeStyle = alpha(ink, 0.45);
    c.stroke();
    c.restore();
  }
  const GREENS = ['#6fae4f', '#8cc466', '#5a9c56', '#9dbb4e'],
    DRY = ['#b0793f', '#9a5f35', '#c39352', '#8a6a3c'];
  // A blade of grass, or a stalk: from the ground up, and over to one side.
  function blade(c, P, x, h, bend, w, col) {
    c.beginPath();
    c.moveTo(x - w / 2, 3);
    c.quadraticCurveTo(x - w * 0.5 + bend * 0.12, -h * 0.55, x + bend, -h);
    c.quadraticCurveTo(x + w * 0.62 + bend * 0.2, -h * 0.5, x + w / 2, 3);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 2.6;
    c.lineJoin = 'round';
    c.strokeStyle = '#1f4a2c';
    c.stroke();
  }
  // Each paints twice: once behind the egg (front = false), and once in front of it.
  const BEDS = {
    clump(c, P, front) {
      brood(c, P, front, front ? 9 : 6, 46, [7.5, 11]);
    },
    raft(c, P, front) {
      if (front) brood(c, P, true, 13, 60, [5.4, 7.4]);
      else brood(c, P, false, 11, 62, [5.4, 7.4]);
    },
    strings(c, P, front) {
      const w = P.e.a.k === 'cane' ? 8 : 6.6,
        d = P.seed % 2 ? 1 : -1;
      if (!front) {
        string(c, P, arc(0, -13, 46, 9, Math.PI * 1.02, Math.PI * 1.98), w, P.two);
        string(c, P, arc(0, -7, 51, 9, Math.PI * 1.0, TAU), w, P.one);
      } else {
        string(c, P, arc(d * 2, -13, 46, 8, -0.04, Math.PI + 0.04), w, P.two);
        string(c, P, arc(0, -7, 51, 9.5, 0, Math.PI), w, P.one);
        string(c, P, arc(-d * 5, -3, 38, 7.5, d > 0 ? -0.1 : 0.5, d > 0 ? Math.PI - 0.5 : Math.PI + 0.1), w * 0.94, P.one);
      }
    },
    // round a stalk, or two
    stem(c, P, front) {
      const d = P.seed % 2 ? 1 : -1,
        col = GREENS[P.seed % 4];
      if (!front) {
        blade(c, P, -d * 34, 62, -d * 16, 9, mix(col, '#2f6b3a', 0.3));
        blade(c, P, d * 30, 104, d * 17, 10, col);
        blade(c, P, d * 40, 66, d * 22, 9, mix(col, '#2f6b3a', 0.3));
        spawn(c, P, [[d * 43, -66, 6.6, P.two], [d * 47, -55, 5.4, P.one], [-d * 45, -38, 5.6, P.one]]);
        brood(c, P, false, 4, 36, [6, 8.5]);
      } else brood(c, P, true, 7, 39, [6, 9]);
    },
    weed(c, P, front) {
      const d = P.seed % 2 ? 1 : -1;
      if (!front) {
        for (const [x, h, bend] of [[d * 40, 90, 10], [-d * 39, 58, 12]]) {
          line(c, [[x, 2], [x + Math.sign(x) * bend * 0.3, -h * 0.5], [x + Math.sign(x) * bend, -h]], 3.6, '#1f4a35');
          for (let i = 0; i <= 7; i++) {
            const u = i / 7,
              px = x + Math.sign(x) * bend * u * u,
              py = -h * u;
            for (const s of [-1, 1]) leaf(c, px, py, 17 - 6 * u, 4.6, s > 0 ? -0.42 : Math.PI + 0.42, i % 2 ? '#5aa866' : '#7cbf76', '#1f4a35', 0);
          }
        }
        brood(c, P, false, 4, 34, [6, 8]);
      } else brood(c, P, true, 7, 40, [6, 9]);
    },
    // the edge of the leaf comes up on one side, as if it was going to be a boat
    leaf(c, P, front) {
      const d = P.seed % 2 ? 1 : -1,
        col = GREENS[P.seed % 4];
      c.save();
      c.scale(d, 1);
      if (!front) {
        leaf(c, 22, -4, 56, 19, -0.72, mix(col, '#2f6b3a', 0.22), '#1f4a2c');
        leaf(c, -66, -3, 118, 21, 0.03, col, '#1f4a2c');
      } else {
        c.beginPath();
        c.moveTo(-60, 0);
        c.bezierCurveTo(-34, -9, 8, -10, 46, -5);
        c.bezierCurveTo(20, 13, -34, 15, -60, 0);
        c.fillStyle = mix(col, '#d8efa0', 0.16);
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#1f4a2c';
        c.stroke();
      }
      c.restore();
      if (front)
        spawn(c, P, [[-d * 38, -5, 8.6, P.two], [-d * 25, -1, 7, P.two], [d * 29, -3, 7.6, P.one]]);
    },
    // what fell off the trees last year
    litter(c, P, front) {
      const r = seeded(P.seed * 3 + 1);
      if (!front)
        for (const [x, y, len, w, a] of [[-14, -7, 62, 17, -2.75], [16, -7, 60, 16, -0.42], [-28, 0, 88, 14, 0.06]])
          leaf(c, x, y, len, w, a + (r() - 0.5) * 0.14, DRY[Math.floor(r() * 4)], '#4a2b18', 5);
      else {
        leaf(c, 47, 4, 80, 10, Math.PI + 0.05, DRY[P.seed % 4], '#4a2b18', 4);
        spawn(c, P, [[-35, -7, 8.4, P.one], [-24, -3, 6.6, P.two], [36, -6, 7.6, P.one]]);
      }
    },
    // somebody has thought about the sun
    shade(c, P, front) {
      const d = P.seed % 2 ? 1 : -1;
      if (!front) {
        c.save();
        c.scale(d, 1);
        leaf(c, 46, 1, 128, 36, -2.02, mix(GREENS[(P.seed >> 2) % 4], '#cfe88a', 0.12), '#285230', 6);
        c.restore();
        brood(c, P, false, 4, 34, [6, 9]);
      } else brood(c, P, true, 7, 39, [6, 9]);
    },
    foam(c, P, front) {
      const r = seeded(P.seed * 11 + (front ? 5 : 8)),
        col = mix('#fff9ea', P.one, 0.1),
        n = front ? 13 : 9,
        list = [];
      for (let i = 0; i < n; i++) {
        const u = lerp(-1, 1, i / (n - 1)),
          up = i % 2;
        list.push([u * 51, (front ? 0 : -10) - (up ? 7 + 3 * r() : 0) - 3 * u * u, 7.5 + r() * 4.5 - 2 * Math.abs(u)]);
      }
      for (const [x, y, z] of list) dot(c, x, y, z + 1.8, z + 1.5, P.ink);
      for (const [x, y, z] of list) dot(c, x, y, z, z * 0.97, col);
      for (const [x, y, z] of list) {
        c.beginPath();
        c.ellipse(x, y, z * 0.74, z * 0.72, 0, 0.9, 2.6);
        c.lineWidth = 1.3;
        c.lineCap = 'round';
        c.strokeStyle = alpha(P.ink, 0.22);
        c.stroke();
        dot(c, x + z * 0.32, y - z * 0.4, z * 0.26, z * 0.16, '#ffffff', 0.6);
      }
    },
    // she carries hers
    back(c, P, front) {
      if (!front) {
        dot(c, 0, -5, 58, 15, P.ink);
        dot(c, 0, -5.5, 55, 12.6, P.A.skin);
        dot(c, 6, -9, 42, 7, P.A.light);
      } else {
        c.beginPath();
        c.moveTo(-56, -6);
        c.bezierCurveTo(-34, 3, 34, 3, 56, -6);
        c.bezierCurveTo(55, 14, -55, 14, -56, -6);
        c.fillStyle = P.A.skin;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = P.ink;
        c.stroke();
      }
      const pits = front
        ? [
            [-37, 0.5],
            [-19, 4.5],
            [0, 5.5],
            [19, 4.5],
            [38, 0.5]
          ]
        : [
            [-45, -10],
            [45, -10]
          ];
      for (const [x, y] of pits) dot(c, x, y, 7.6, 5.2, P.A.dark);
      spawn(c, P, pits.map(([x, y], i) => [x, y - 1.6, 4.6 + ((P.seed >> i) % 3) * 0.5, i % 2 ? P.one : P.two]));
    },
    // the largest frog in the world moves stones about for this
    stones(c, P, front) {
      const r = seeded(P.seed * 13 + 9),
        n = front ? 6 : 5;
      if (front) brood(c, P, true, 3, 24, [5, 7]);
      for (let i = 0; i < n; i++) {
        const u = lerp(-1, 1, i / (n - 1)) * (front ? 0.92 : 0.8),
          z = 9 + r() * 4.5,
          x = u * 52,
          y = front ? 4 - 9 * u * u : -10 + 2 * u * u,
          col = ['#8f9490', '#a79c86', '#7d8a86', '#b4aa98'][Math.floor(r() * 4)],
          pts = Array.from({ length: 6 }, (_, j) => {
            const a = (j / 6) * TAU + r() * 0.4;
            return [x + Math.cos(a) * z * (0.92 + r() * 0.2), y + Math.sin(a) * z * 0.66];
          });
        c.beginPath();
        smooth(c, pts);
        c.fillStyle = col;
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = '#2f3b3a';
        c.stroke();
        dot(c, x + z * 0.18, y - z * 0.22, z * 0.5, z * 0.24, mix(col, '#ffffff', 0.35), 0.1);
      }
    },
    mud(c, P, front) {
      const r = seeded(P.seed * 17 + 3);
      if (!front) {
        dot(c, 0, -5, 60, 14, '#33241a');
        dot(c, 0, -5.6, 57, 11.6, '#6a5340');
        dot(c, 0, -5, 46, 8, '#4b3a2a');
        brood(c, P, false, 3, 34, [5, 8]);
      } else {
        brood(c, P, true, 5, 38, [6, 9]);
        c.beginPath();
        c.moveTo(-58, -6);
        for (let i = 1; i <= 8; i++)
          c.quadraticCurveTo(
            -58 + (i - 0.5) * 14.5,
            2 + (i % 2) * 2.4 + r() * 2 - Math.abs(i - 4.5),
            -58 + i * 14.5,
            i === 8 ? -6 : 3 - Math.abs(i - 4) * 1.9
          );
        c.bezierCurveTo(50, 14, -50, 14, -58, -6);
        c.closePath();
        c.fillStyle = '#6a5340';
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = 'round';
        c.strokeStyle = '#33241a';
        c.stroke();
        for (let i = 0; i < 6; i++)
          dot(c, lerp(-40, 38, i / 5) + r() * 5, 5 + r() * 2.5 - Math.abs(i - 2.5), 2.2 + r() * 2, 1.5 + r(), i % 2 ? '#8a6f56' : '#4b3a2a');
      }
    }
  };

  /* ---------- painted once ---------- */
  // Behind whoever is inside.
  function paintBack(c, P) {
    BEDS[P.bed](c, P, false);
    outskirts(c, P);
    const r = seeded(P.seed + 17);
    // The light comes from the right and above, and goes through: a ball of jelly is brightest on the far side from the lamp.
    const g = c.createRadialGradient(-P.rx * 0.3, P.cy + P.ry * 0.36, P.rx * 0.12, 0, P.cy, P.rx * 1.1);
    g.addColorStop(0, alpha(P.lit, 0.9));
    g.addColorStop(0.5, alpha(P.one, 0.9));
    g.addColorStop(1, alpha(P.deep, 0.95));
    shape(c, P, 1);
    c.fillStyle = g;
    c.fill();
    crescent(c, P, 0.93, 0.89, 6, -7, alpha(P.lit, 0.62));
    // the parts of the parents that are a colour of their own
    for (const [q, d] of [[P.A, 1], [P.B, -1]]) {
      const col = PART[q.s.a.id];
      if (!col || !q.s.a.k) continue;
      c.save();
      shape(c, P, 0.99);
      c.clip();
      c.globalAlpha = 0.34 + 0.32 * q.s.a.k;
      if (q.s.a.id === 'flanks') for (const s of [-1, 1]) dot(c, s * P.rx, P.cy + 6, 15, 30, col);
      else if (q.s.a.id === 'lips') band(c, P, 0.98, 0.3 * d, 0.1 * d, 6, col);
      else if (q.s.a.id === 'hands')
        for (const [x, y] of [[-0.8, -0.5], [0.84, -0.42], [-0.72, 0.72], [0.7, 0.74]])
          dot(c, x * P.rx, P.cy + y * P.ry, 12, 11, col);
      else dot(c, d * P.rx * 0.22, P.cy + P.ry * (q.s.a.id === 'throat' ? 0.78 : 1), P.rx * 0.9, P.ry * 0.46, col);
      c.restore();
    }
    // the far side of its markings, seen through it
    marks(c, P, true);
    P.layers.forEach((k, i) => {
      const u = (i + 1) / (P.layers.length + 1);
      shape(c, P, k);
      c.fillStyle = alpha(i % 2 ? P.lit : mix(P.one, P.two, 0.4 + 0.6 * u), 0.6);
      c.fill();
      c.lineWidth = 1.8;
      c.strokeStyle = alpha(P.deep, 0.5);
      c.stroke();
      crescent(c, P, k * 0.985, k * 0.95, 2.4, -3, 'rgba(255,255,248,.5)');
    });
    // whatever the other parent had on its back is on the layer further in
    const at = P.layers.length ? P.layers[P.layers.length - 1] : 0.84;
    c.globalAlpha = 0.5;
    MARKS[P.B.s.p.id](c, P, {
      r,
      at,
      lo: P.win / at + 0.04,
      col: alpha(mix(P.B.mark, P.ink, 0.25), 0.9),
      pale: alpha(mix(P.B.light, '#ffffff', 0.4), 0.9),
      k: 0.45 + 0.4 * P.B.s.p.k
    });
    c.globalAlpha = 1;
    // and in the middle it is clear
    shape(c, P, P.win);
    c.fillStyle = P.pale;
    c.fill();
    crescent(c, P, P.win, P.win * 0.9, -3, 4, alpha(P.two, 0.42));
    crescent(c, P, P.win * 0.94, P.win * 0.9, 3, -4, 'rgba(255,255,252,.75)');
    shape(c, P, P.win);
    c.lineWidth = 2;
    c.strokeStyle = alpha(mix(P.ring, P.ink, 0.12), 0.72);
    c.stroke();
    if (P.blood.includes('moss')) film(c, P);
  }
  // What sticks out of it.
  function outskirts(c, P) {
    const r = seeded(P.seed * 3 + 41),
      rim = (a, k = 1) => [
        Math.cos(a) * P.rx * k * (1 + P.sag * Math.sin(a) * 0.55),
        P.cy + Math.sin(a) * P.ry * k * (a > 0 && a < Math.PI ? 1 - P.sag * 0.6 : 1)
      ];
    if (P.has('fringed')) {
      shape(c, P, 1.09, 0, 0, 0.022);
      c.fillStyle = alpha(mix(P.one, '#f2fbf0', 0.4), 0.34 + 0.2 * P.has('fringed'));
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = alpha(P.ink, 0.55);
      c.stroke();
    }
    if (P.has('hairy')) {
      c.beginPath();
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU + r() * 0.05,
          k = 1.07 + r() * 0.09 * P.has('hairy');
        c.moveTo(...rim(a, 0.98));
        c.quadraticCurveTo(...rim(a + 0.03, 1.05), ...rim(a + 0.09, k));
      }
      c.lineWidth = 1.4;
      c.lineCap = 'round';
      c.strokeStyle = alpha(P.ink, 0.8);
      c.stroke();
    }
    if (P.has('spiny')) {
      const n = 30;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = ((i + r() * 0.5) / n) * TAU,
          k = 1.04 + (0.02 + 0.05 * r()) * P.has('spiny');
        c.moveTo(...rim(a - 0.06, 0.98));
        c.quadraticCurveTo(...rim(a - 0.012, 1.02), ...rim(a, k));
        c.quadraticCurveTo(...rim(a + 0.012, 1.02), ...rim(a + 0.06, 0.98));
      }
      c.fillStyle = P.lit;
      c.fill();
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.strokeStyle = P.ink;
      c.stroke();
    }
    if (P.has('warty'))
      for (let i = 0, a = r() * TAU; i < 5 + 6 * P.has('warty'); i++) {
        a += 0.24 + r() * r() * 1.5;
        const [x, y] = rim(a, 1),
          z = 2.4 + r() * 3.4;
        dot(c, x, y, z + 1.6, z + 1.6, P.ink);
        dot(c, x, y, z, z, P.one);
        dot(c, x + z * 0.3, y - z * 0.34, z * 0.4, z * 0.3, P.lit);
      }
    // the end of the cord it was laid on
    if (P.has('horned')) {
      const d = P.seed % 2 ? 1 : -1,
        [x, y] = rim(-Math.PI / 2 + d * 0.2, 0.97),
        pts = [[x, y], [x + d * 5, y - 9], [x + d * 13, y - 11], [x + d * 15, y - 5]];
      line(c, pts, 6.4, P.ink);
      line(c, pts, 3.4, P.lit);
    }
  }
  function marks(c, P, back) {
    const q = P.A.s.p;
    c.save();
    if (back) {
      // the other side is the same side, turned round
      c.globalAlpha = 0.22;
      c.translate(0, P.cy * 2);
      c.rotate(Math.PI);
    } else {
      // whoever is in the middle can always be seen
      c.beginPath();
      ball(c, P, 1.02);
      ball(c, P, P.win * 1.03);
      c.clip('evenodd');
      c.globalAlpha = 0.5 + 0.34 * q.k;
    }
    MARKS[q.id](c, P, {
      r: seeded(P.seed * 5 + 77),
      at: 0.985,
      lo: back ? 0.3 : P.win + 0.06,
      col: mix(P.A.mark, P.ink, 0.3),
      pale: mix(P.A.light, '#ffffff', 0.45),
      k: 0.5 + 0.5 * q.k
    });
    c.restore();
  }
  // Something green has moved in, and is no trouble.
  function film(c, P) {
    const r = seeded(P.seed * 7 + 5),
      k = P.blood[0] === 'moss' ? 1 : 0.7;
    c.save();
    shape(c, P, 0.985);
    c.clip();
    c.beginPath();
    c.moveTo(-60, 10);
    c.lineTo(-60, P.cy + P.ry * (1 - 0.62 * k));
    for (let i = 0; i < 8; i++)
      c.quadraticCurveTo(-60 + i * 15 + 7.5, P.cy + P.ry * (1.06 - 0.62 * k) + r() * 8, -60 + (i + 1) * 15, P.cy + P.ry * (0.94 - 0.5 * k) + r() * 8);
    c.lineTo(60, 10);
    c.closePath();
    c.fillStyle = 'rgba(94,150,62,.42)';
    c.fill();
    c.restore();
  }

  // In front of them.
  function paintFront(c, P) {
    const r = seeded(P.seed + 29);
    marks(c, P, false);
    // the skin of it
    if (P.has('wrinkled')) {
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + r() * 0.4,
          k = 0.8 + r() * 0.12;
        for (let j = 0; j <= 4; j++) {
          const b = a + (j / 4) * (0.34 + r() * 0.03),
            z = k + Math.sin((j / 4) * Math.PI) * 0.035;
          c[j ? 'lineTo' : 'moveTo'](Math.cos(b) * P.rx * z, P.cy + Math.sin(b) * P.ry * z);
        }
      }
      c.lineWidth = 1.7;
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = alpha(P.ink, 0.5);
      c.stroke();
    }
    if (P.has('warty'))
      for (const [rr, a, , , s] of scatter(r, 9, P.win + 0.12, 0.9, 0.26))
        on(c, P, 1, rr, a, () => {
          const z = 2.4 + s * 1.8;
          dot(c, 0, 0.6, z + 0.9, z + 0.9, alpha(P.ink, 0.45));
          dot(c, 0, 0, z, z, P.one);
          c.rotate(-a);
          dot(c, z * 0.3, -z * 0.35, z * 0.42, z * 0.32, P.lit);
        });
    if (P.blood.includes('frost')) frost(c, P);
    // as many bubbles as it is rare
    for (let i = 0; i < P.air; i++) {
      const a = -Math.PI / 2 + (i - (P.air - 1) / 2) * 0.24 + 0.62 * (P.seed % 2 ? -1 : 1),
        z = 1.9 + ((i * 7 + P.seed) % 4) * 0.45,
        x = Math.cos(a) * P.rx * 0.84,
        y = P.cy + Math.sin(a) * P.ry * (0.84 - (i % 2) * 0.07);
      dot(c, x, y, z, z, 'rgba(255,255,255,.36)');
      oval(c, x, y, z, z);
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(255,255,255,.92)';
      c.stroke();
    }
    // wet
    shape(c, P, 1);
    c.lineWidth = 3.4;
    c.strokeStyle = P.ink;
    c.stroke();
    c.lineCap = 'round';
    c.beginPath();
    c.ellipse(0, P.cy, P.rx * 0.9, P.ry * 0.9, 0, -1.08, -0.24);
    c.lineWidth = 6.6;
    c.strokeStyle = 'rgba(255,255,255,.88)';
    c.stroke();
    c.beginPath();
    c.ellipse(0, P.cy, P.rx * 0.89, P.ry * 0.89, 0, -0.06, 0.05);
    c.lineWidth = 5;
    c.stroke();
    c.beginPath();
    c.ellipse(0, P.cy, P.rx * 0.91, P.ry * 0.9, 0, 2.1, 3.0);
    c.lineWidth = 2.2;
    c.strokeStyle = 'rgba(255,255,255,.46)';
    c.stroke();
    if (P.has('smooth')) {
      c.beginPath();
      c.ellipse(0, P.cy, P.rx * 0.74, P.ry * 0.74, 0, -1.0, -0.4);
      c.lineWidth = 2.4;
      c.strokeStyle = 'rgba(255,255,255,.7)';
      c.stroke();
    }
    if (P.has('mossy') || P.blood.includes('moss')) sprouts(c, P);
    BEDS[P.bed](c, P, true);
  }
  // Ferns of ice, from the edge inwards.
  function frost(c, P) {
    const r = seeded(P.seed * 9 + 2),
      k = P.blood[0] === 'frost' ? 1 : 0.65,
      n = Math.round(5 + 5 * k);
    c.save();
    shape(c, P, 0.985);
    c.clip();
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.86 + (i / (n - 1)) * Math.PI * 1.12 + (r() - 0.5) * 0.12,
        len = (9 + r() * 9) * (0.7 + 0.5 * k),
        x = Math.cos(a) * P.rx,
        y = P.cy + Math.sin(a) * P.ry,
        b = a + Math.PI + (r() - 0.5) * 0.5,
        dx = Math.cos(b),
        dy = Math.sin(b);
      c.moveTo(x, y);
      c.lineTo(x + dx * len, y + dy * len);
      for (let j = 1; j < 4; j++)
        for (const s of [-1, 1]) {
          const u = (j / 4) * len,
            w = (1 - j / 4.6) * len * 0.46;
          c.moveTo(x + dx * u, y + dy * u);
          c.lineTo(x + dx * u + Math.cos(b + s * 0.95) * w, y + dy * u + Math.sin(b + s * 0.95) * w);
        }
    }
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(240,252,255,.95)';
    c.stroke();
    c.restore();
    crescent(c, P, 1, 0.93, 3, 5, `rgba(226,247,255,${0.36 + 0.24 * k})`);
  }
  // Two leaves at a time.
  function sprouts(c, P) {
    const r = seeded(P.seed * 19 + 1),
      n = Math.round(2 + 2 * P.has('mossy') + (P.blood.includes('moss') ? 1 : 0) + (P.blood[0] === 'moss' ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const a = [-2.35, -0.72, -1.95, 2.75, 0.32, -2.8][i] + (r() - 0.5) * 0.24,
        x = Math.cos(a) * P.rx * 0.99,
        y = P.cy + Math.sin(a) * P.ry * 0.99,
        z = 7 + r() * 3.4,
        b = a * 0.55 - 0.45 * Math.PI * 0.45 * 2;
      for (const s of [-0.62, 0.62]) leaf(c, x, y, z, z * 0.36, b + s, i % 2 ? '#7fae4a' : '#9cc65c', '#2b4d25', 0);
    }
  }

  // Both pictures of it, at one size, in the light of the hour if there is any.
  const BOX = { x: -80, y: -122, w: 160, h: 142 },
    kept = TE.lost.keep(new Map());
  let turn = 0;
  // A few sizes, so that one that is only bouncing does not have to be painted again. px: how many pixels tall.
  const sizes = [32, 48, 64, 96, 128, 192, 256, 384, 512];
  function pictures(P, px) {
    const step = sizes.find(v => v >= px) || 640,
      key = P.id + '@' + step;
    let s = kept.get(key);
    if (!s) {
      if (kept.size > 14) for (const [k] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, 7)) kept.delete(k);
      const k = step / 100,
        make = fn => {
          const cv = document.createElement('canvas');
          cv.width = Math.ceil(BOX.w * k);
          cv.height = Math.ceil(BOX.h * k);
          const c = cv.getContext('2d');
          c.scale(k, k);
          c.translate(-BOX.x, -BOX.y);
          fn(c, P);
          return cv;
        };
      kept.set(key, (s = { back: make(paintBack), front: make(paintFront), key }));
    }
    s.used = ++turn;
    return s;
  }

  // The same ball with all the colour gone out of it.
  function clearBall(c, P) {
    shape(c, P, 1);
    c.fillStyle = 'rgba(236,250,244,.34)';
    c.fill();
    crescent(c, P, 0.98, 0.9, 5, -6, 'rgba(255,255,252,.5)');
    shape(c, P, 1);
    c.lineWidth = 2.6;
    c.strokeStyle = alpha(P.ink, 0.62);
    c.stroke();
    c.lineCap = 'round';
    c.beginPath();
    c.ellipse(0, P.cy, P.rx * 0.9, P.ry * 0.9, 0, -1.08, -0.24);
    c.lineWidth = 6;
    c.strokeStyle = 'rgba(255,255,255,.92)';
    c.stroke();
  }
  // What it was lying on, once there is nothing lying on it: the back of it, and then the front.
  function bed(c, e, x, y, size, front, o = {}) {
    if (TE.paperNest.bed(c, e, x, y, size, front, o)) return;
    const P = plan(e),
      s = size / 100;
    c.drawImage(other(P, pictures(P, size * (o.dpr || 2)), front ? 'under' : 'over', o), x + BOX.x * s, y + BOX.y * s, BOX.w * s, BOX.h * s);
  }
  // The pictures that are only wanted while it hatches.
  const OTHER = { over: (c, P) => BEDS[P.bed](c, P, false), under: (c, P) => BEDS[P.bed](c, P, true), glass: clearBall };
  function other(P, art, part, o) {
    if (!art[part]) {
      const cv = (art[part] = document.createElement('canvas')),
        k = art.back.width / BOX.w,
        q = cv.getContext('2d');
      cv.width = art.back.width;
      cv.height = art.back.height;
      q.scale(k, k);
      q.translate(-BOX.x, -BOX.y);
      OTHER[part](q, P);
    }
    return o.z ? TE.light.lit('egg' + part + art.key, art[part], o.z, o.side || 1, 0, { own: 0.45, plain: 0.5 }) : art[part];
  }

  /* ---------- whoever is inside ---------- */
  // When it stops being a dot, when it can swim, when it has the back legs, when it has the front ones, and when it sits up.
  const STAGE = { split: 0.1, comma: 0.24, hind: 0.58, fore: 0.73, sit: 0.88 };
  // Now and then it turns over. Always at the same moments for the same egg, so nobody has to remember anything.
  function swims(P, t, stir) {
    const T = lerp(3.4, 5.6, (P.seed % 97) / 97),
      s = t / T + (P.seed % 53),
      n = Math.floor(s),
      f = s - n,
      way = P.seed % 2 ? 1 : -1,
      go = clamp(f / 0.16, 0, 1);
    return { a: way * 1.15 * (n + eOut(go)) + P.seed, wag: Math.sin(go * Math.PI) + stir, way };
  }
  function inside(c, P, t, k, o, px) {
    const x = 0,
      y = P.wy,
      w = P.w * P.big;
    if (k < STAGE.split) {
      // It lies at the bottom, and rolls about a little. In the very middle of a round window it would only look like an eye.
      const b = Math.sin(t * 0.8 + P.seed) * 0.34 + (o.stir || 0) * Math.sin(t * 9) * 0.5,
        lie = w * 0.56;
      return divide(c, P, x + Math.sin(b) * lie, y + Math.cos(b) * lie, k / STAGE.split, w, b);
    }
    if (k < STAGE.sit) return tadpole(c, P, x, y, w, t, k, o);
    froglet(c, P, x, y, w, t, k, o, px);
  }
  // One, two, four, eight, and then nobody can count them. Dark on top, pale underneath.
  function divide(c, P, x, y, k, w, tilt) {
    const z = w * (0.31 + 0.03 * k),
      n = Math.min(4, Math.floor(k * 5));
    c.save();
    c.translate(x, y);
    c.rotate(-tilt * 0.8);
    dot(c, 0, 0, z + 1.4, z + 1.4, '#141c19');
    dot(c, 0, 0, z, z, mix('#efe3bd', P.two, 0.12));
    oval(c, 0, 0, z, z);
    c.clip();
    dot(c, z * 0.05, -z * 0.56, z * 1.25, z * 0.96, P.body);
    dot(c, z * 0.32, -z * 0.62, z * 0.34, z * 0.2, alpha(P.back, 0.8), 0.5);
    if (n) {
      c.beginPath();
      c.moveTo(0, -z);
      c.quadraticCurveTo(z * 0.16, 0, 0, z);
      if (n > 1) c.ellipse(0, z * 0.1, z, z * 0.24, 0, Math.PI, 0, true);
      if (n > 2)
        for (const d of [-1, 1]) {
          c.moveTo(d * z * 0.2, -z);
          c.quadraticCurveTo(d * z * 0.8, 0, d * z * 0.2, z);
        }
      if (n > 3)
        for (const d of [-0.5, 0.5]) {
          c.moveTo(-z, d * z * 0.7);
          c.quadraticCurveTo(0, d * z * 1.5, z, d * z * 0.7);
        }
      c.lineWidth = Math.max(0.9, z * 0.11);
      c.strokeStyle = 'rgba(12,18,16,.75)';
      c.stroke();
    }
    c.restore();
  }
  // It lies along the wall of its room, and that is round, so it is bent.
  const SPINE = 9,
    rows = Array.from({ length: SPINE }, () => [0, 0, 0, 0]);
  function tadpole(c, P, x, y, w, t, k, o) {
    const young = ramp(k, STAGE.split, STAGE.comma), // from a comma
      legs = ramp(k, STAGE.hind, STAGE.hind + 0.09),
      arms = ramp(k, STAGE.fore, STAGE.fore + 0.07),
      less = ramp(k, STAGE.fore + 0.04, STAGE.sit), // the tail goes last
      { a, wag, way } = swims(P, t, o.stir || 0),
      R = w * 0.47, // how far from the middle it lies
      z = w * lerp(0.23, lerp(0.29, 0.37, ramp(k, STAGE.comma, STAGE.fore)), young), // half as wide as this
      L = lerp(1.1, 3.0, soft(young)) * (1 - 0.72 * less),
      beat = t * 21,
      calm = o.calm ? 0.4 : 1,
      amp = (0.05 + 0.3 * wag) * calm;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    if (way < 0) c.scale(1, -1);
    // from its nose to the end of its tail: x, y, how wide the fin is, how wide the rest is
    for (let i = 0; i < SPINE; i++) {
      const s = i / (SPINE - 1),
        b = -s * L,
        d = R + Math.sin(beat - s * 5) * amp * s * s * R * 1.5,
        q = rows[i];
      q[0] = Math.cos(b) * d;
      q[1] = Math.sin(b) * d;
      q[2] = z * lerp(0.72, 1, young) * Math.pow(Math.sin(Math.PI * clamp(0.24 + 0.76 * s, 0, 1)), 0.7) * (1 - 0.4 * less);
      q[3] = z * (s < 0.72 ? lerp(0.86, 0.16, s / 0.72) : lerp(0.16, 0.02, (s - 0.72) / 0.28));
    }
    const strip = f => {
      const at = j => {
        // down one side of it, and back up the other
        const up = j < SPINE,
          q = rows[up ? j : 2 * SPINE - 1 - j],
          b = Math.atan2(q[1], q[0]),
          v = up ? q[f] : -q[f];
        return [q[0] + Math.cos(b) * v, q[1] + Math.sin(b) * v];
      };
      c.beginPath();
      let p = at(0);
      c.moveTo(p[0], p[1]);
      for (let j = 1; j < 2 * SPINE; j++) {
        const n = at(j);
        c.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2);
        p = n;
      }
      c.lineTo(p[0], p[1]);
      c.closePath();
    };
    c.lineJoin = c.lineCap = 'round';
    if (young > 0.4) {
      strip(2);
      c.fillStyle = alpha(P.back, 0.62 * (1 - 0.4 * less));
      c.fill();
    }
    strip(3);
    c.fillStyle = P.body;
    c.fill();
    // legs, one pair at a time
    const hx = Math.cos(-0.36) * R,
      hy = Math.sin(-0.36) * R,
      kick = 1 + 0.3 * Math.sin(beat * 0.5) * Math.min(1, wag);
    if (legs > 0) {
      c.beginPath();
      for (const d of [-1, 1]) {
        const b = -0.5,
          u = Math.cos(b),
          v = Math.sin(b);
        c.moveTo(hx + u * d * z * 0.6, hy + v * d * z * 0.6);
        c.lineTo(hx + u * d * z * (0.6 + 0.85 * legs) - v * z * -0.1, hy + v * d * z * (0.6 + 0.85 * legs) - u * z * 0.5 * legs);
        c.lineTo(hx + u * d * z * (0.7 + 0.5 * legs * kick), hy + v * d * z * 0.9 - u * z * 1.25 * legs);
      }
      c.lineWidth = z * 0.34;
      c.strokeStyle = P.body;
      c.stroke();
    }
    c.translate(R, 0);
    if (arms > 0) {
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * z * 0.6, z * 0.15);
        c.lineTo(d * z * (0.6 + 0.62 * arms), z * (0.15 + 0.42 * arms));
        c.lineTo(d * z * (0.6 + 0.5 * arms), z * (0.15 + 0.95 * arms));
      }
      c.lineWidth = z * 0.28;
      c.strokeStyle = P.body;
      c.stroke();
    }
    // the front of it: one oval, facing the way it is going
    oval(c, 0, z * 0.12, z * lerp(0.86, 0.96, young), z * lerp(0.9, 1.22, young));
    c.fillStyle = P.body;
    c.fill();
    dot(c, z * 0.34, z * 0.1, z * 0.3, z * 0.68, alpha(P.back, 0.6), -0.12);
    if (young > 0.55) {
      const e = ramp(young, 0.55, 1);
      for (const d of [-1, 1]) {
        dot(c, d * z * 0.52, z * 0.62, z * 0.27 * e, z * 0.27 * e, mix(P.L.eye.iris, '#f4efd6', 0.45));
        dot(c, d * z * 0.52, z * 0.68, z * 0.15 * e, z * 0.16 * e, '#10130f');
      }
    }
    c.restore();
  }
  // How much room somebody takes up, whoever draws them: measured once, from the picture.
  const rooms = new Map();
  function room(name) {
    if (TE.paperNest.on) return TE.paperNest.room(name);
    const id = LOOKS[name].base || name;
    let m = rooms.get(id);
    if (m) return m;
    const n = 88,
      cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const c = cv.getContext('2d', { willReadFrequently: true });
    TE.toads.drawToad(c, id, n / 2, n * 0.76, n * 0.5, {}, 1);
    const d = c.getImageData(0, 0, n, n).data;
    let x0 = n,
      x1 = 0,
      y0 = n,
      y1 = 0;
    for (let i = 0; i < n * n; i++)
      if (d[i * 4 + 3] > 60) {
        const x = i % n,
          y = (i / n) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    const u = 100 / (n * 0.5);
    m = {
      w: Math.max(20, x1 - x0 + 1) * u,
      h: Math.max(20, y1 - y0 + 1) * u,
      x: ((x0 + x1 + 1) / 2 - n / 2) * u,
      y: ((y0 + y1 + 1) / 2 - n * 0.76) * u
    };
    rooms.set(id, m);
    return m;
  }
  // The shape of it, seen through the jelly, which has made everything the same colour. Its eyes are painted on top of that.
  // Only the body, as toads.js keeps it for itself: it has nothing on its head yet, whoever it is.
  const shades = TE.lost.keep(new Map());
  function shadeOf(P, px) {
    const step = Math.max(24, Math.ceil(px / 24) * 24),
      key = P.child + '@' + step;
    let s = shades.get(key);
    if (s) return s;
    if (shades.size > 16) shades.clear();
    const body = TE.toads.bodySprite(P.child, step, 0, true);
    s = document.createElement('canvas');
    s.width = body.width;
    s.height = body.height;
    const c = s.getContext('2d');
    c.drawImage(body, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = alpha(P.body, 0.66);
    c.fillRect(0, 0, s.width, s.height);
    shades.set(key, s);
    return s;
  }
  function froglet(c, P, x, y, w, t, k, o, px) {
    const m = room(P.child),
      z = Math.min((w * 1.72) / m.w, (w * 1.42) / m.h), // it fills its room by now
      up = soft(ramp(k, STAGE.sit, STAGE.sit + 0.04)),
      { wag } = swims(P, t, o.stir || 0),
      breath = Math.sin(t * 2.1 + P.seed) * 0.02,
      tilt = Math.sin(t * 9) * 0.05 * Math.min(1, wag) * (o.calm ? 0.3 : 1);
    c.save();
    c.translate(x, y + w * 0.06);
    c.rotate(tilt + (1 - up) * 0.9);
    c.scale(z * (1 + breath) * lerp(0.8, 1, up), z * (1 - breath) * lerp(0.8, 1, up));
    // what is left of the tail
    const tail = 1 - ramp(k, STAGE.sit, 0.985);
    if (tail > 0.05) {
      const d = P.seed % 2 ? 1 : -1,
        v = m.h / 2;
      line(c, [[d * 14, v - 14], [d * (30 + 20 * tail), v - 9], [d * (40 + 26 * tail), v - 24]], 13 * tail + 3, P.body);
    }
    c.translate(-m.x, -m.y);
    const s = shadeOf(P, z * 100 * px),
      see = o.clear || 0,
      a = c.globalAlpha;
    c.drawImage(s, -110, -125, 220, 170);
    if (see > 0) {
      c.globalAlpha = a * see;
      TE.toads.drawToad(c, P.child, 0, 0, 100, { blink: o.lid === undefined ? 1 : o.lid, look: o.look }, z * px, o.z || '', o.side || 1);
      c.globalAlpha = a;
      if (see > 0.6) return c.restore();
    }
    // Awake: it has been looking at you for some time.
    const awake = o.ripe || k >= 0.999,
      e = P.L.eye,
      shut = o.lid !== undefined ? o.lid : !awake ? 1 : Math.sin(t * 1.3 + P.seed) > 0.982 || Math.sin(t * 0.83 + P.seed) > 0.992 ? 1 : 0;
    if (!P.glazed)
      P.glazed = {
        ...P.L,
        eyeKey: '',
        skin: mix(P.L.skin, P.body, 0.66),
        light: mix(P.L.light, P.body, 0.66),
        ink: mix(P.L.ink, P.body, 0.5),
        eye: { ...e, r: Math.max(e.r, 6) }
      };
    for (const d of [-1, 1]) TE.toads.eye(c, P.glazed, d, o.look || { x: 0, y: -0.1 }, Math.max(shut, e.lid * 0.3), z * px);
    c.restore();
  }

  /* ---------- what moves in the jelly ---------- */
  // Six kinds of light. Each is painted once, in the middle of a square, and stamped as large as it is wanted.
  const lamps = TE.lost.keep({});
  function lamp(col) {
    if (lamps[col]) return lamps[col];
    const cv = (lamps[col] = document.createElement('canvas'));
    cv.width = cv.height = 64;
    const c = cv.getContext('2d'),
      g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, alpha(col, 0.95));
    g.addColorStop(0.45, alpha(col, 0.42));
    g.addColorStop(1, alpha(col, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return cv;
  }
  const glow = (c, col, x, y, r, a) => {
    const was = c.globalAlpha;
    c.globalAlpha = was * a;
    c.drawImage(lamp(col), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = was;
  };
  const rnd = n => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  // behind: under whoever is inside. If not, over them, and under the wet part. m: how strong, about 1.
  const BLOOD = {
    // warm in the middle, and now and then a spark goes up
    ember(c, P, t, m, behind) {
      if (behind) return glow(c, '#ff8a3c', 0, P.wy + 3, P.w * (1.25 + 0.06 * Math.sin(t * 2.3)), Math.min(1, 0.7 * m));
      c.fillStyle = '#ffb35c';
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const s = (t * 0.22 + i * 0.2 + rnd(P.seed + i)) % 1,
          x = (rnd(P.seed * 3 + i) - 0.5) * P.rx * 1.3 + Math.sin(t * 1.4 + i) * 2,
          y = lerp(P.cy + P.ry * 0.72, P.cy - P.ry * 0.74, s),
          z = 1.9 * Math.sin(s * Math.PI) * m;
        c.moveTo(x + z, y);
        c.arc(x, y, Math.max(0.01, z), 0, TAU);
      }
      c.fill();
    },
    // a sliver of light that goes round the inside once in a while
    moon(c, P, t, m, behind) {
      if (!behind) return;
      const r = P.w * 1.34,
        a = 1.12,
        x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      c.save();
      c.translate(0, P.cy);
      c.rotate(t * 0.09 + P.seed);
      glow(c, '#fbf8df', r * 0.82, 0, P.w * 0.8, 0.34 * Math.min(1.2, m));
      c.beginPath();
      c.arc(0, 0, r, -a, a);
      c.bezierCurveTo(r * 0.86, y * 0.62, r * 0.86, -y * 0.62, x, -y);
      c.fillStyle = `rgba(253,250,229,${Math.min(0.92, 0.6 * m + 0.08 * Math.sin(t * 0.8))})`;
      c.fill();
      c.restore();
    },
    // it is only weather
    storm(c, P, t, m, behind) {
      const s = t / 2.7 + rnd(P.seed),
        n = Math.floor(s),
        f = (s - n) * 2.7,
        hit = !P.calm && f < 0.3 && rnd(n + P.seed) < 0.75 * m ? (f < 0.07 || (f > 0.12 && f < 0.2) ? 1 : 0.35) : 0;
      if (behind) {
        if (hit) glow(c, '#dfe7ff', 0, P.cy, P.rx * 1.15, 0.75 * hit);
        return;
      }
      // a small cloud, with a dark side
      const was = c.globalAlpha;
      c.globalAlpha = was * Math.min(1, 0.62 * m);
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 9.5 + Math.sin(t * 0.5 + i) * 1.4,
          y = P.cy - P.ry * 0.68 + (i % 2) * 3;
        c.moveTo(x + 7, y);
        c.arc(x, y, 7 - (i % 3), 0, TAU);
      }
      c.fillStyle = hit > 0.5 ? '#c9d4f4' : '#5b6f9f';
      c.fill();
      c.globalAlpha = was;
      if (!hit) return;
      c.beginPath();
      let x = (rnd(n * 3 + P.seed) - 0.5) * 22,
        y = P.cy - P.ry * 0.6;
      c.moveTo(x, y);
      for (let i = 0; i < 4; i++) c.lineTo((x += (rnd(n * 7 + i) - 0.5) * 17), (y += P.ry * 0.3));
      c.lineWidth = 2.2;
      c.lineJoin = 'round';
      c.strokeStyle = `rgba(255,252,214,${hit})`;
      c.stroke();
    },
    // it has caught the light, just there
    frost(c, P, t, m, behind) {
      if (behind) return;
      const s = t / 1.9 + rnd(P.seed),
        n = Math.floor(s),
        f = s - n,
        a = Math.PI * (0.9 + 1.05 * rnd(n + P.seed));
      if (f < 0.42) star(c, Math.cos(a) * P.rx * 0.84, P.cy + Math.sin(a) * P.ry * 0.84, 7 * m * Math.sin((f / 0.42) * Math.PI), '#ffffff');
    },
    // the good stuff, settling
    gold(c, P, t, m, behind) {
      const n = behind ? 7 : 6;
      c.fillStyle = behind ? '#e2b23c' : '#ffe27a';
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const j = i + (behind ? 20 : 0),
          a = rnd(P.seed + j) * TAU + t * (0.05 + 0.05 * rnd(j)),
          d = 0.66 + 0.22 * rnd(P.seed * 3 + j),
          x = Math.cos(a) * P.rx * d,
          y = P.cy + Math.sin(a) * P.ry * d + Math.sin(t * 0.9 + j) * 1.6,
          z = (2 + 2 * rnd(j * 5)) * m,
          w = z * Math.abs(Math.sin(t * (0.9 + rnd(j)) + j * 2)); // they turn, and shine when they are flat to you
        c.moveTo(x, y - z);
        c.lineTo(x + w * 0.8, y);
        c.lineTo(x, y + z);
        c.lineTo(x - w * 0.8, y);
      }
      c.fill();
    },
    // it grew while nobody was looking: see film() and sprouts()
    moss() {}
  };

  /* ---------- all of it ---------- */
  function draw(c, e, x, y, size, o = {}) {
    if (TE.paperNest.egg(c, e, x, y, size, o)) return;
    if (!(size > 0)) return;
    const P = plan(e),
      t = o.t || 0,
      k = clamp(o.ripe ? 1 : o.k === undefined ? 1 - e.left / Math.max(1, e.secs) : o.k, 0, 1),
      s = size / 100,
      q = clamp(o.squash || 0, -1, 1),
      m = o.dpr ? 0 : c.getTransform && c.getTransform(),
      px = s * (o.dpr || (m ? Math.hypot(m.a, m.b) : 2)), // pixels in one unit
      art = pictures(P, px * 100),
      see = o.clear || 0;
    let { back, front } = art;
    if (o.z) {
      const light = (cv, w) => TE.light.lit('egg' + w + art.key, cv, o.z, o.side || 1, 0, { own: 0.45, plain: 0.5 });
      back = light(back, 'b');
      front = light(front, 'f');
    }
    P.calm = !!o.calm;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    if (o.lean) c.rotate(o.lean);
    if (q) c.scale(1 + q * 0.2, 1 - q * 0.22);
    const a0 = c.globalAlpha,
      stamp = (cv, a) => {
        c.globalAlpha = a0 * a;
        c.drawImage(cv, BOX.x, BOX.y, BOX.w, BOX.h);
        c.globalAlpha = a0;
      };
    if (see) stamp(other(P, art, 'over', o), 1);
    stamp(back, 1 - see);
    if (see) stamp(other(P, art, 'glass', o), see);
    if (see < 0.8) P.blood.forEach((b, i) => b && BLOOD[b](c, P, t, i ? 0.62 * P.strong : P.strong, true));
    c.globalAlpha = a0;
    inside(c, P, t, k, o, px);
    if (see < 0.8) P.blood.forEach((b, i) => b && BLOOD[b](c, P, t, i ? 0.62 * P.strong : P.strong, false));
    c.globalAlpha = a0;
    stamp(front, 1 - see);
    if (see) stamp(other(P, art, 'under', o), 1);
    c.restore();
  }

  TE.eggs = { draw, plan, bed, room, STAGE, BED, BEDS, MARKS, BLOOD };
})(typeof window !== 'undefined' ? window : globalThis);
