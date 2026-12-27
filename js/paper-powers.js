/* Toadal Eclipse: what the croak, a full stomach and the odd flies do to the pond, and what somebody does to the water who has been thrown into it,
   out of paper. When any of it happens is said in powers.js and hands.js, where it always was; here is only what it looks like, and each function
   says whether it has painted anything.
   Nothing here gets fainter, and nothing glows. A ring is cut thinner until it comes apart, a glow is three flat pieces laid on each other, and what
   is seen through somebody's skin has the colour of his skin in it. Only butter and mirrors are pictures. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    P = (TE.paperPowers = {}),
    TAU = Math.PI * 2,
    FLAT = 0.34, // how flat something round looks when it is lying on the water
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    // a number between 0 and 1 for each whole one, always the same
    pick = i => {
      const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    SHADE = 'rgba(6,18,24,.36)';
  const line = () => TE.sheetTable.data.fx && TE.sheetTable.data.fx.line;
  // The light of the hour, as a paint. water: the paper of a drop, a step darker
  function hour() {
    const t = TE.scene.env.time % 1;
    return t < 0.14 || t > 0.97 ? 'dawn' : t < 0.45 ? 'day' : t < 0.7 ? 'evening' : 'night';
  }
  const light = () => TE.sheetTable.data.fx.light[hour()],
    water = () => line().crown[hour()].back[0];
  Object.defineProperty(P, 'on', { get: () => !!S && S.any && !!line() });
  // Something of ours, sent for as soon as there may be a use for it.
  const there = id => S.has(id) || (TE.sheetTable.things[id] && S.want(TE.sheetTable.things[id].in), false);

  /* ---------- outlines ---------- */
  // Lays down some pieces at once: a hard shadow to the lower left, a lit edge to the upper right, and the paper.
  function pieces(c, path, col, o = {}) {
    const e = o.e === undefined ? 1 : o.e;
    if (o.shade !== 0) {
      c.fillStyle = o.shade || SHADE;
      c.beginPath();
      path(-1.1 * e, 1.3 * e);
      c.fill();
    }
    if (o.edge) {
      c.fillStyle = o.edge;
      c.beginPath();
      path(0.5 * e, -0.55 * e);
      c.fill();
    }
    c.fillStyle = col;
    c.beginPath();
    path(0, 0);
    c.fill();
  }
  // Where a ring is still whole, by its age. It is torn at places that are not opposite each other, and in the end there are only slivers of it.
  const TORN = [
    [[0, 360]],
    [[-38, 96], [108, 214], [228, 312]],
    [[-30, 62], [80, 148], [172, 226], [250, 318]],
    [[-14, 34], [94, 132], [190, 216], [276, 304]]
  ];
  // Part of a hoop lying on the water, wide pixels across at the sides and less where it goes round behind.
  function arcs(c, x, y, R, wide, age, turn, flat = FLAT) {
    for (const [a0, b0] of TORN[age]) {
      const whole = b0 - a0 >= 360,
        a = ((a0 + turn) * Math.PI) / 180,
        b = ((b0 + turn) * Math.PI) / 180,
        n = Math.max(6, Math.ceil(((b - a) * Math.min(R, 900)) / 26)),
        at = (i, k) => {
          const t = lerp(a, b, i / n),
            end = whole ? 1 : Math.min(1, Math.min(i, n - i) / (n * 0.3)), // it runs out to a point at both ends
            bump = 1 + 0.012 * Math.sin(t * 5 + turn) + 0.008 * Math.sin(t * 11 + turn * 3),
            z = wide * (1 + 0.2 * Math.sin(t * 3 + turn)) * Math.pow(end, 0.7),
            r = R * bump - wide * 0.5 + (k ? -z / 2 : z / 2);
          return [x + Math.cos(t) * Math.max(0, r), y + Math.sin(t) * Math.max(0, r) * flat];
        };
      for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 0));
      if (whole) {
        c.closePath();
        c.moveTo(...at(n, 1));
      }
      for (let i = n; i >= 0; i--) c.lineTo(...at(i, 1));
      c.closePath();
    }
  }

  /* ---------- the Big Croak, and what comes up ---------- */
  // o: a ring as powers.js keeps it. at(p): how far out it is, thick: how thick, in pixels, now
  P.ring = (c, r, R, thick, p, U) => {
    if (!P.on) return false;
    const mint = r.col.startsWith('222'),
      calm = TE.scene.calm ? 0.6 : 1,
      z = Math.max(1.2, thick * calm * (0.7 + 0.5 * r.a)),
      age = r.in || p < 0.5 ? 0 : p < 0.7 ? 1 : p < 0.86 ? 2 : 3,
      turn = (r.x + r.to * 997 + r.life * 91) % 360,
      e = clamp(U * 0.0018, 0.8, 1.8);
    if (R < 2) return true;
    if (!r.in && R > z * 5) pieces(c, (dx, dy) => arcs(c, r.x + dx, r.y + dy, R - z * 2, z * 0.5, Math.min(3, age + (p > 0.3 ? 1 : 0)), turn + 70), water(), { shade: 0 });
    pieces(c, (dx, dy) => arcs(c, r.x + dx, r.y + dy, R, z, age, turn), mint ? '#c0dba2' : light(), { e });
    return true;
  };
  // Fifteen torn clouds in a ring. s: as powers.js keeps it, R: how far out they are, r: half as large as one of them is
  P.smoke = (c, s, R, r, p) => {
    if (!P.on || !TE.paperFx.on) return false;
    const at = Array.from({ length: 15 }, (_, i) => {
      const b = ((i + 0.5 * (pick(i) - 0.5)) / 15) * TAU + s.t * 0.5;
      return [s.x + Math.cos(b) * R, s.y + Math.sin(b) * R * 0.86, r * (2.3 + 0.9 * Math.sin(i * 2.3)), i];
    }).sort((a, b) => a[1] - b[1]);
    for (const [x, y, w, i] of at) {
      const k = p + 0.16 * (pick(i + 40) - 0.5); // they do not all come apart at once
      if (k > 0.97) continue;
      TE.paperFx.stamp(c, 'puff.mint', (i & 1 ? 3 : 0) + (k < 0.5 ? 0 : k < 0.78 ? 1 : 2), x, y, w);
    }
    return true;
  };

  /* ---------- the odd flies ---------- */
  // Horseshoes, one after another over the water: open to the left, because that is where he comes from. With nails in them.
  P.prints = (c, prints, U) => {
    if (!P.on) return false;
    const shoe = (x, y, r, w, parts) => {
      for (const [a, b] of parts) {
        const n = 10,
          at = (i, k) => {
            const t = lerp(a, b, i / n),
              z = w * (0.8 + 0.3 * Math.cos(t));
            return [x + Math.cos(t) * (r + k * z), y + Math.sin(t) * (r + k * z) * 0.56];
          };
        for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 0.5));
        for (let i = n; i >= 0; i--) c.lineTo(...at(i, -0.5));
        c.closePath();
      }
    };
    prints.forEach((e, i) => {
      const k = e.t / 1.1,
        r = U * 0.019,
        parts = k < 0.62 ? [[-2.3, 2.3]] : k < 0.84 ? [[-2.2, -0.5], [0.1, 1.9]] : [[-1.7, -0.9], [0.7, 1.3]],
        w = r * 0.56 * (k < 0.4 ? 1 : k < 0.62 ? 0.8 : k < 0.84 ? 0.6 : 0.4);
      pieces(c, (dx, dy) => shoe(e.x + dx, e.y + dy, r, w, parts), light());
      if (k > 0.4 || r < 8) return;
      c.fillStyle = 'rgba(20,49,58,.8)';
      c.beginPath();
      for (const t of [-1.5, -0.75, 0.75, 1.5]) c.rect(e.x + Math.cos(t) * r - r * 0.07, e.y + Math.sin(t) * r * 0.56 - r * 0.05, r * 0.14, r * 0.11);
      c.fill();
    });
    return true;
  };
  // On each pad, under whoever is sitting there. r: half as wide as the pad
  P.butter = (c, q, x, y, r, p) => {
    if (!P.on || !there('butter.pat')) return P.on;
    const much = p.t < 0.8 ? 0 : p.left < 1.2 ? 2 : 1;
    if (p.t < 0.12) return true;
    S.draw(c, 'butter.pat' + ((q.seed * 7) % 1 > 0.5 ? '.b' : ''), x, y, r * 1.86, { units: 100, keep: 1, frame: much, z: q.hero ? 'hero' : 'bank', u: x / TE.scene.W });
    return true;
  };
  // She is a mirror ball for as long as it lasts, and looks as if somebody ought to have asked. t: how long it has been
  P.ball = (c, x, y, r, V) => {
    if (!P.on) return false;
    if (V.moon.act === 'back' || !there('dance.moon')) return true;
    return S.draw(c, 'dance.moon', x, y, r, { units: 100, keep: 1, frame: Math.floor(V.t * (V.calm ? 0.8 : 3.2)) & 3 });
  };
  // What she throws about the place: flat spots of light, on one sheet that goes past. go: how far it has got, in pixels
  const SPOTS = ['rgba(246,236,198,.34)', 'rgba(192,219,162,.34)', 'rgba(169,205,216,.38)'];
  P.lights = (c, W, H, U, go) => {
    if (!P.on) return false;
    const { hz } = TE.scene;
    SPOTS.forEach((col, k) => {
      c.beginPath();
      for (let i = k; i < 26; i += 3) {
        const v = pick(i * 3 + 1),
          x = ((pick(i * 3) * 1.1 * W + go) % (W * 1.1)) - W * 0.05,
          y = v * H,
          z = U * lerp(0.018, 0.036, Math.abs(v - 0.25)),
          wet = v > hz ? 0.42 : 0.92,
          a = 0.4 + pick(i * 3 + 2);
        for (let j = 0; j < 4; j++) {
          const b = a + (j * TAU) / 4 + 0.22 * (pick(i * 7 + j) - 0.5),
            d = z * (1.2 + 0.3 * pick(i * 5 + j));
          c[j ? 'lineTo' : 'moveTo'](x + Math.cos(b) * d, y + Math.sin(b) * d * wet);
        }
        c.closePath();
      }
      c.fillStyle = col;
      c.fill();
    });
    return true;
  };
  // It has left its light on, and that can be seen through the skin: three flat pieces, one on top of another.
  P.heat = (c, x, y, rx, ry, beat) => {
    if (!P.on) return false;
    [
      [0.62, 'rgba(196,103,60,.36)'],
      [0.45, 'rgba(218,128,58,.52)'],
      [0.27, 'rgba(240,178,84,.82)']
    ].forEach(([k, col], n) => {
      const z = k * (0.86 + 0.14 * beat) * (n === 2 && beat < 0 ? 0 : 1);
      if (!z) return;
      c.beginPath();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          d = z * (0.95 + 0.1 * pick(i + n * 20));
        c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d);
      }
      c.closePath();
      c.fillStyle = col;
      c.fill();
    });
    return true;
  };
  // Snips of it that come off and go up.
  P.embers = (c, embers, U) => {
    if (!P.on) return false;
    ['#f0b254', '#d8693a'].forEach((col, k) => {
      const list = embers.filter(e => e.c === k);
      if (!list.length) return;
      pieces(
        c,
        (dx, dy) =>
          list.forEach((e, i) => {
            const r = U * 0.0074 * e.z * (1 - 0.72 * (e.t / e.life)),
              a = e.x * 0.13 + Math.floor(e.t * 9) * 1.1;
            for (let j = 0; j < 4; j++) c[j ? 'lineTo' : 'moveTo'](e.x + dx + Math.cos(a + j * 1.57) * r * (j & 1 ? 0.62 : 1.15), e.y + dy + Math.sin(a + j * 1.57) * r * (j & 1 ? 0.62 : 1.15));
            c.closePath();
          }),
        col,
        { e: 0.7 }
      );
    });
    return true;
  };
  // A cord that burns down, round wherever you are looking. It is as powers.js says: from a0 on, k of the way round, and behind is what you cannot see of
  // the far side because you are sitting in front of it.
  P.fuse = (c, x, y, rx, ry, o, w, a0, behind) => {
    if (!P.on) return false;
    const k = clamp(o.k),
      a1 = a0 + TAU * k,
      far = a0 + Math.PI;
    if (k <= 0) return true;
    const runs = behind ? [[a0, Math.min(a1, far - behind)], ...(a1 > far + behind ? [[far + behind, a1]] : [])] : [[a0, a1]],
      flat = ry / rx,
      z = w * 1.35;
    const cord = (dx, dy) => {
      for (const [a, b] of runs) {
        const n = Math.max(3, Math.ceil(((b - a) * rx) / 9)),
          at = (i, s) => {
            const t = lerp(a, b, i / n),
              r = rx + s * z * 0.5 * (1 + 0.1 * Math.sin(t * 23)) + Math.sin(t * 9) * z * 0.12;
            return [x + dx + Math.cos(t) * r, y + dy + Math.sin(t) * (r * flat + s * z * 0.5 * (1 - flat) * 0.4)];
          };
        for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 1));
        for (let i = n; i >= 0; i--) c.lineTo(...at(i, -1));
        c.closePath();
      }
    };
    pieces(c, cord, o.hot ? '#d8803a' : '#efb137', { edge: o.hot ? '#f3b980' : '#f8dcaa', e: 0.8 });
    // it is twisted
    c.beginPath();
    for (const [a, b] of runs)
      for (let t = Math.ceil((a * rx) / 11) * (11 / rx); t < b; t += 11 / rx) {
        const u = t + 3.4 / rx;
        c.moveTo(x + Math.cos(t) * (rx - z * 0.42), y + Math.sin(t) * (rx - z * 0.42) * flat);
        c.lineTo(x + Math.cos(u) * (rx + z * 0.42), y + Math.sin(u) * (rx + z * 0.42) * flat);
      }
    c.lineCap = 'butt';
    c.lineWidth = Math.max(1, w * 0.2);
    c.strokeStyle = o.hot ? 'rgba(122,52,24,.55)' : 'rgba(120,76,16,.5)';
    c.stroke();
    if (Math.abs(a1 - far) < behind) return true;
    // the end that is burning, in two pictures
    const V = TE.scene,
      n = V.calm ? 0 : Math.floor(V.t * 9) & 1,
      ex = x + Math.cos(a1) * rx,
      ey = y + Math.sin(a1) * ry,
      star = (r, m, s) => (dx, dy) => {
        for (let i = 0; i < m * 2; i++) {
          const a = (i / (m * 2)) * TAU + s,
            d = r * (i & 1 ? 0.5 : 0.84 + 0.34 * pick(i + s * 31));
          c[i ? 'lineTo' : 'moveTo'](ex + dx + Math.cos(a) * d, ey + dy + Math.sin(a) * d);
        }
        c.closePath();
      };
    pieces(c, star(w * (n ? 2.5 : 2.15), 7, n ? 0.4 : 1.3), '#d8693a');
    pieces(c, star(w * (n ? 1.35 : 1.5), 6, n ? 2.2 : 0.8), '#f8edc8', { shade: 0 });
    return true;
  };

  /* ---------- whoever has been thrown ---------- */
  // Where he will come down: a flat piece of shade, the smaller the higher he is.
  P.below = (c, x, y, r, h) => {
    if (!P.on) return false;
    const z = r * lerp(1, 0.62, h);
    c.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * z * (0.96 + 0.07 * pick(i)), y + Math.sin(a) * z * 0.27 * (0.96 + 0.07 * pick(i + 30)));
    }
    c.closePath();
    c.fillStyle = 'rgba(6,24,30,.36)';
    c.fill();
    return true;
  };
  // Between your tongue and whoever is pulling it: what of it has stuck to the finger, and is getting thin. Where it comes out of him is no business of
  // anybody's, because a tongue of paper has a mouth to come out of.
  P.held = (c, w) => {
    if (!P.on || !TE.toads.cutOut(TE.scene.hero)) return false;
    const U = TE.scene.U,
      gap = Math.hypot(w.fx - w.x, w.fy - w.y);
    if (w.home >= 0 || !(gap > U * 0.02)) return true;
    const thin = clamp(1 - gap / (U * 0.42), 0.16, 1),
      nx = -(w.fy - w.y) / gap,
      ny = (w.fx - w.x) / gap,
      strip = (s, k) => (dx, dy) => {
        const n = 8,
          at = (i, d) => {
            const t = i / n,
              z = U * 0.011 * k * lerp(1.5, 0.5, Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1))) * thin * d,
              off = s * U * 0.015 * (1 - t) * (1 - t);
            return [lerp(w.x, w.fx, t) + nx * (off + z) + dx, lerp(w.y, w.fy, t) + ny * (off + z) + gap * 0.09 * Math.sin(Math.PI * t) + dy];
          };
        for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 0.5));
        for (let i = n; i >= 0; i--) c.lineTo(...at(i, -0.5));
        c.closePath();
      };
    pieces(c, strip(-1, 0.7), '#d9456a', { e: 0.6 });
    pieces(c, strip(1, 1), '#f7728c', { e: 0.6 });
    return true;
  };
  // The two sheets of water that open behind him. trail: the oldest first, each { x, y, dx, dy, t }. On the ice they are the marks of two heels.
  P.wake = (c, trail, size, U, ice) => {
    if (!P.on) return false;
    const life = ice ? 1.6 : 0.95,
      parts = [
        [[0.98, 0.66], [0.56, 0.3], [0.22, 0]],
        [[0.86, 0.5], [0.4, 0]]
      ],
      out = [];
    [-1, 1].forEach((d, s) => {
      const all = trail.map(p => {
        const o = size * 0.24 + (ice ? 0 : p.t * U * 0.055);
        return [p.x - p.dy * d * o - p.dx * size * 0.1, p.y + p.dx * d * o * (ice ? 0.3 : 0.45), p.t / life];
      });
      for (const [from, to] of parts[s]) {
        const L = all.filter(p => p[2] <= from && p[2] >= to);
        if (L.length < 2) continue;
        const w = Math.max(1.6, size * 0.062) * (1 - 0.6 * ((from + to) / 2));
        const edge = k =>
          L.map((p, i) => {
            const a = L[Math.max(0, i - 1)],
              b = L[Math.min(L.length - 1, i + 1)],
              h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              z = (w / 2) * k * Math.pow(Math.sin(Math.PI * clamp((i + 0.4) / L.length, 0.04, 0.96)), 0.7);
            return [p[0] - ((b[1] - a[1]) / h) * z, p[1] + ((b[0] - a[0]) / h) * z];
          });
        out.push([...edge(1), ...edge(-1).reverse()]);
      }
    });
    if (!out.length) return true;
    pieces(
      c,
      (dx, dy) =>
        out.forEach(p => {
          p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + dx, q[1] + dy));
          c.closePath();
        }),
      ice ? '#f4eedb' : light(),
      { e: 0.8 }
    );
    return true;
  };
  // Somebody up to his eyes in it. behind: the hole he makes, before he is painted; then the edge of the water, which goes over him.
  P.sunk = (c, x, y, wide, behind) => {
    if (!P.on) return false;
    const rx = wide * 0.66; // as wide as what is still out of the water. The rest of him is below
    if (behind) {
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        c[i ? 'lineTo' : 'moveTo'](x - rx * 0.04 + Math.cos(a) * rx * 1.1 * (0.97 + 0.06 * pick(i + 9)), y + rx * 0.05 + Math.sin(a) * rx * 0.24);
      }
      c.closePath();
      c.fillStyle = 'rgba(6,24,30,.4)';
      c.fill();
      return true;
    }
    const lip = (dx, dy) => {
      const n = 26,
        w = Math.max(2, wide * 0.085);
      for (let i = 0; i <= n; i++) {
        const t = lerp(-0.42, Math.PI + 0.3, i / n);
        c[i ? 'lineTo' : 'moveTo'](x + dx + Math.cos(t) * rx, y + dy + Math.sin(t) * rx * 0.19);
      }
      for (let i = n; i >= 0; i--) {
        const t = lerp(-0.42, Math.PI + 0.3, i / n),
          z = w * Math.pow(Math.sin(Math.PI * clamp(i / n, 0.02, 0.98)), 0.6) * (1 + 0.25 * Math.sin(t * 5));
        c.lineTo(x + dx + Math.cos(t) * (rx + z * 0.8), y + dy + Math.sin(t) * rx * 0.19 + z * 0.62);
      }
      c.closePath();
    };
    pieces(c, lip, light(), { e: 0.8 });
    return true;
  };
  // Somebody comes out of the water where he was, on his way to his seat. y: how high the water stands, sunk: how much of him was below.
  // The hole is as wide as what of him is just coming through it, and closes when he is out.
  P.out = (c, draw, q, y, size, sunk) => {
    if (!P.on || !q.home) return false;
    const { t } = q.home,
      k = clamp(t / 0.13),
      s = (TE.toads.at(q.id, 'bulk') / 100) * size,
      { x } = TE.scene.place(q),
      still = clamp(1 - (t - 0.13) / 0.14);
    if (k >= 1) {
      if (still > 0) {
        P.sunk(c, x, y, s * 0.8 * still, true);
        P.sunk(c, x, y, s * 0.8 * still);
      }
      draw();
      return true;
    }
    const w = s * 0.5 * clamp((1 - sunk * (1 - k)) * 1.9, 0.34, 1.1);
    P.sunk(c, x, y, w / 0.66, true);
    c.save();
    c.beginPath();
    c.moveTo(x - s * 2, y - size * 4);
    c.lineTo(x + s * 2, y - size * 4);
    c.lineTo(x + s * 2, y);
    c.lineTo(x + w, y);
    for (let i = 1; i < 12; i++) c.lineTo(x + Math.cos((i / 12) * Math.PI) * w, y + Math.sin((i / 12) * Math.PI) * w * 0.19);
    c.lineTo(x - w, y);
    c.lineTo(x - s * 2, y);
    c.closePath();
    c.clip();
    c.translate(0, size * sunk * (1 - k));
    draw();
    c.restore();
    P.sunk(c, x, y, w / 0.66);
    return true;
  };
  Object.assign(P, { pieces, pick, light, hour });
})(typeof window !== 'undefined' ? window : globalThis);
