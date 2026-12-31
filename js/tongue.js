/* Toadal Eclipse: the tongue, out of paper.
   It is the one thing that cannot be cut beforehand, because nobody knows how far away the fly is going to be. So it is cut afresh in every
   frame: one sheet of hot pink paper, from the back of a mouth to wherever it is wanted, with whatever it has caught lying on the front of it.

     path(root, target, size, o)  how it lies. root { x, y }: the ground under his middle. target { x, y }: the middle of the fly. size: his
     short(p, k)                  the same, but only so far, 0 to 1
     bend(a, b, e, straight)      one path on its way to being another. straight: across his face, if that is where a finger takes it
     resting(root, size, f, down) the path of one that is back in his mouth, and has not been swallowed yet
     draw(c, p, k, on)            your own, large. k: how far it is out
     strip(c, line, w, ink)       everybody else's, and wherever else a tongue may turn up: one tapering shape along any line
     grain(cv, dots)              the paper it is made of

   Whoever has been cut out of paper himself has one of these: TE.toads.cutOut(q). Until then he keeps the one he has always had (scene.js). */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    TAU = Math.PI * 2,
    D = Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    smooth = t => {
      t = clamp(t);
      return t * t * (3 - 2 * t);
    },
    far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  /* ---------- whose mouth it is ---------- */
  // All of this was cut for one face, and in that toad's own units: (0, 0) is the ground under him, up is negative. HERE is where the back of
  // his mouth is, its two corners, his eyes, and the middle between them. On anybody else each point goes to where the same place is on him.
  const HERE = { root: [-4, -14], left: -53, right: 53.6, lips: -66.2, eyes: -94.2, gap: -2.2 },
    LIFT = 7.9, // so far up do the eyes go when the mouth is open
    faces = new Map();
  // The middle between his eyes. Somebody who has turned half away has both of them on one side of his mouth, and then there is air on the
  // other side: it is the middle of his mouth that counts.
  const middle = ([e1, e2], l, r) => {
    const mid = (l + r) / 2,
      gap = (e1[0] + e1[2] + e2[0] - e2[2]) / 2;
    return Math.abs(gap - mid) < (r - l) * 0.3 ? gap : mid;
  };
  function face(id) {
    const q = TE.sheetTable.casts[id];
    let f = faces.get(q);
    if (f) return f;
    const [l, r] = q.mouth.corners,
      [e1, e2] = q.eyes,
      T = {
        root: q.mouth.root,
        left: l[0],
        right: r[0],
        lips: (l[1] + r[1]) / 2,
        eyes: (e1[1] + e2[1]) / 2,
        gap: middle(q.eyes, l[0], r[0])
      },
      same = ['left', 'right', 'lips', 'eyes', 'gap'].every(k => Math.abs(T[k] - HERE[k]) < 0.01) && far(T.root, HERE.root) < 0.01,
      between = (v, a, b, A, B) => A + ((v - a) * (B - A)) / (b - a),
      X = x => (x < HERE.gap ? between(x, HERE.left, HERE.gap, T.left, T.gap) : between(x, HERE.gap, HERE.right, T.gap, T.right)),
      k = same ? 1 : Math.min(1, (q.mouth.wide || (r[0] - l[0]) * 0.75) / 80),
      Y = y =>
        y > HERE.lips
          ? between(y, HERE.root[1], HERE.lips, T.root[1], T.lips)
          : y > HERE.eyes
            ? between(y, HERE.lips, HERE.eyes, T.lips, T.eyes)
            : y - HERE.eyes + T.eyes;
    f = {
      at: same ? p => p : ([x, y]) => [X(x), Y(y)],
      k, // how broad his tongue is, compared with the one that all of this was cut for
      corner: r[0] - 12.6 * k, // from here outwards a broad tongue hangs over the lip, instead of coming out from behind it
      // is this in front of one of his eyes?
      eye: (x, y) => q.eyes.some(([ex, ey, rx, ry]) => Math.pow((x - ex) / (rx + 3.9), 2) + Math.pow((y - ey + LIFT) / (ry + 4.95), 2) < 1)
    };
    faces.set(q, f);
    return f;
  }
  // Does this piece cover one of his eyes?
  function blinds(f, P) {
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        n = Math.ceil(far(a, b) / 5);
      for (let j = 0; j < n; j++) if (f.eye(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n))) return true;
    }
    return false;
  }

  /* ---------- lines ---------- */
  // A smooth line through some points, and then n points on it that are all as far from each other.
  function thread(P, n) {
    const Q = [],
      m = P.length,
      d = (u, v) => Math.max(1e-3, Math.sqrt(far(u, v)));
    for (let i = 0; i < m - 1; i++) {
      const a = P[i],
        b = P[i + 1],
        p = P[i - 1],
        q = P[i + 2],
        t2 = d(a, b),
        t1 = p ? d(p, a) : t2,
        t3 = q ? d(b, q) : t2,
        c = [0, 1].map(k => {
          const m1 = p ? t2 * ((a[k] - p[k]) / t1 - (b[k] - p[k]) / (t1 + t2) + (b[k] - a[k]) / t2) : b[k] - a[k],
            m2 = q ? t2 * ((b[k] - a[k]) / t2 - (q[k] - a[k]) / (t2 + t3) + (q[k] - b[k]) / t3) : b[k] - a[k];
          return [2 * a[k] - 2 * b[k] + m1 + m2, -3 * a[k] + 3 * b[k] - 2 * m1 - m2, m1, a[k]];
        }),
        steps = Math.max(2, Math.ceil(far(a, b) / 2));
      for (let j = 0; j < steps; j++) {
        const t = j / steps;
        Q.push(c.map(z => ((z[0] * t + z[1]) * t + z[2]) * t + z[3]));
      }
    }
    Q.push(P[m - 1].slice(0, 2));
    return even(Q, n);
  }
  function even(Q, n) {
    const at = [0];
    for (let i = 1; i < Q.length; i++) at.push(at[i - 1] + far(Q[i - 1], Q[i]));
    const len = at[at.length - 1],
      out = [];
    let i = 1;
    for (let j = 0; j < n; j++) {
      const s = (len * j) / (n - 1);
      while (i < Q.length - 1 && at[i] < s) i++;
      const t = clamp((s - at[i - 1]) / (at[i] - at[i - 1] || 1));
      out.push(Q[i].map((v, k) => lerp(Q[i - 1][k], v, t)));
    }
    return out;
  }
  // The same with every corner worn round. closed: a whole outline; otherwise its two ends stay where they are.
  function worn(P, closed) {
    const Q = closed ? [...P, P[0]] : P;
    let len = 0;
    for (let i = 1; i < Q.length; i++) len += far(Q[i - 1], Q[i]);
    let R = even(Q, Math.max(9, Math.round(len / 2) + 1));
    if (closed) R.pop();
    const m = R.length;
    for (let r = 0; r < 2; r++)
      R = R.map((q, i) => {
        const k = closed ? 2 : Math.min(2, i, m - 1 - i);
        let x = 0,
          y = 0;
        for (let j = -k; j <= k; j++) {
          const z = R[(i + j + m) % m];
          x += z[0];
          y += z[1];
        }
        return [x / (2 * k + 1), y / (2 * k + 1)];
      });
    return R;
  }
  const area = P => P.reduce((s, a, i) => s + a[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * a[1], 0),
    turned = (P, x, y, k, a, f) => {
      const s = Math.sin(a) * k,
        o = Math.cos(a) * k;
      return P.map(([p, q]) => [x + p * f * o - q * s, y + p * f * s + q * o]);
    };
  function measure(p) {
    p.at = [0];
    for (let i = 1; i < p.line.length; i++) p.at.push(p.at[i - 1] + far(p.line[i - 1], p.line[i]));
    p.len = p.at[p.at.length - 1];
    return p;
  }

  /* ---------- how it lies ---------- */
  // It never crosses an eye. It leaves between them, or under one of them to the side, or down over the lip. A path has two halves, and the gate
  // where it passes his eyes is between them, so that one path can turn into another without going across his face.
  const HALF = [13, 38], // so many points in each
    SEAT = [-9, 1], // what has been caught lies a little before the middle of the end,
    TILT = -13 * D, // at a slant,
    WAIST = 24; // with so much of it below its waist
  // Does it go down over the lip to get there?
  const below = (x, y) => (Math.abs(x) < 62 && y > -52) || y + 30 > Math.abs(x) * 0.85;
  // The same for one that stays out: whatever lies on his lower lip or under it. In between it goes over the corner of his mouth
  const under = (x, y) => (Math.abs(x) < 62 && y > lerp(-48, -12, smooth(Math.abs(x) / 50))) || y + 30 > Math.abs(x) * 0.85;
  // One that stays out is limp as long as it is short: it lies in one bow, a (where it begins), b (which way), c (where it ends), and the bow is
  // never tighter than a tongue can be bent (tight). All the ways round his eyes are for one that has got as far as his eyes.
  function bow(a, b, c, tight, n) {
    const m = [(a[0] + c[0]) / 2 - b[0], (a[1] + c[1]) / 2 - b[1]],
      size = Math.abs((a[0] - b[0]) * (c[1] - b[1]) - (a[1] - b[1]) * (c[0] - b[0])) / 2,
      k = Math.min(1, (size * size) / (Math.pow(Math.hypot(...m), 3) * tight + 1e-6)),
      q = [0, 1].map(i => (a[i] + c[i]) / 2 - m[i] * k);
    return Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1),
        v = 1 - t;
      return [0, 1].map(j => v * v * a[j] + 2 * v * t * q[j] + t * t * c[j]);
    });
  }
  // o: { id: whose mouth it is. fly: how wide it is, from one wing tip to the other. bare: there is no fly. way: up, left, right or down, if it is
  // out already and has to stay on that side of his eyes. f: the side to which the end points just now, which it keeps for a while.
  // stays: it is held out, and not a lick. goal: where it is being pulled to }
  function path(root, target, size, o = {}) {
    const u = size / 100,
      his = face(o.id || 'you'),
      X = (target.x - root.x) / u,
      Y = (target.y - root.y) / u,
      fk = (o.fly || size * 0.68) / size,
      wide = 36 * clamp(fk / 0.68, 0.62, 1.12); // the end is as large as the fly needs it
    let way = o.way;
    if (!way) {
      const [x, y] = o.goal ? [(o.goal.x - root.x) / u, (o.goal.y - root.y) / u] : [X, Y],
        e = Math.atan2(-104 - y, Math.abs(x)) / D;
      way = (o.stays ? under : below)(x, y) ? 'down' : e > lerp(-12, 37, smooth((Math.abs(x) - 50) / 34)) ? 'up' : x < 0 ? 'left' : 'right';
    }
    const f = way === 'left' ? -1 : way === 'right' ? 1 : X < -2 - (o.f || 0) * 24 ? -1 : 1,
      // the end slants upwards. With nothing on it, it hangs down
      hang = way === 'up' ? smooth((Y + 150) / 34) * (o.stays ? 0.25 : 1) : 0,
      slant =
        way === 'up'
          ? lerp(lerp(14, 30, smooth((Math.abs(X) - 40) / 160)), -62, hang)
          : way === 'down'
            ? o.bare
              ? -74
              : -4
            : clamp((Math.atan2(-60 - Y, Math.abs(X) - 40) / D) * 0.6, -14, 40),
      // what stays out over his head goes from one side to the other little by little
      h = o.stays && way === 'up' ? clamp(X / 26, -1, 1) : f,
      tx = h === f ? Math.cos(slant * D) * f : Math.sin((90 - slant) * D * h),
      ty = h === f ? -Math.sin(slant * D) : -Math.cos((90 - slant) * D * h),
      kw = wide / 32,
      rot = TILT * f,
      // so the path does not go to the middle of the fly, but to a place beside it
      sx = SEAT[0] * kw,
      sy = SEAT[1] * kw * f,
      last = (tx, ty) =>
        o.stays && o.bare
          ? [X + tx * 9, Y + ty * 9] // the finger is on the middle of the end
          : [X - Math.sin(rot) * WAIST * fk - (sx * tx - sy * ty), Y + Math.cos(rot) * WAIST * fk - (sx * ty + sy * tx)],
      [ex, ey] = last(tx, ty);
    // from the gate G, setting out in the direction t0, in one curve to the end
    const free = (G, t0, a0, a1) => {
      const d = far(G, [ex, ey]),
        l = Math.hypot(t0[0], t0[1]),
        b = [G[0] + (t0[0] / l) * d * a0, G[1] + (t0[1] / l) * d * a0],
        q = [ex - tx * d * a1, ey - ty * d * a1],
        n = clamp(Math.round(d / 18), 4, 16),
        out = [];
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          v = 1 - t;
        out.push([
          v * v * v * G[0] + 3 * v * v * t * b[0] + 3 * v * t * t * q[0] + t * t * t * ex,
          v * v * v * G[1] + 3 * v * v * t * b[1] + 3 * v * t * t * q[1] + t * t * t * ey
        ]);
      }
      return out;
    };
    let P, F;
    if (way === 'up') {
      const g = h * 7.4,
        high = ey < -168 && !hang;
      P = [HERE.root, [HERE.gap + h * 1.6, -35], [HERE.gap + h * 6, -58], [HERE.gap + g, -79], [HERE.gap + g * 0.96, -99]];
      const lean = lerp(0.42, 0.12, smooth((Math.abs(X) - 30) / 220));
      if (high) P.push([HERE.gap + g * 0.96 - h * lean * 13, -121]);
      P = P.map(his.at);
      F = free(
        P[P.length - 1],
        [-h * lean * (high ? 1 : 0.7), -1],
        lerp(lerp(0.5, 0.42, smooth(Math.hypot(ex, ey + 98) / 500)), 0.62, hang),
        lerp(lerp(0.62, 0.45, smooth((Math.abs(X) - 40) / 200)), 0.4, hang)
      );
    } else if (way === 'down') {
      // out of the dark behind the upper lip, down through the open mouth, and over the lower one
      const x = clamp(X * 0.16, -9, 8);
      P = [
        [-1, -92],
        [-1.6, -72],
        [-2.6 + x * 0.3, -48],
        [-3 + x, -19]
      ].map(his.at);
      F = free(P[3], [clamp(X, -60, 60) * 0.006, 1], 0.4, 0.45);
    } else {
      P = (
        way === 'right' ? [HERE.root, [2, -34], [15, -50], [32, -58], [49, -60]] : [HERE.root, [-10, -34], [-23, -50], [-39, -58], [-55, -60.5]]
      ).map(his.at);
      F = free(P[4], [f, 0.04], 0.45, 0.42);
    }
    // threaded as one line, so that it goes through the gate smoothly, and only then divided there
    const all = thread([...P, ...F], 240),
      gate = P[Math.min(4, P.length - 1)],
      d = all.map(q => far(gate, q)),
      g = d.indexOf(Math.min(...d)),
      halves = l => [...even(l.slice(0, g + 1), HALF[0]), ...even(l.slice(g), HALF[1] + 1).slice(1)];
    const brow = his.at([0, -99])[1];
    let line = halves(all),
      limp = 0;
    if (o.stays) {
      const side = Math.abs(his.at([way === 'left' ? -55 : 49, -60])[0]);
      limp = way === 'down' ? 1 : 1 - Math.max(smooth((brow - 4 - Y) / 32), smooth((Math.abs(X) - side - 28) / 45));
      if (limp > 0) {
        const soft = halves(even(slack(), 240));
        line = line.map((q, i) => [lerp(q[0], soft[i][0], limp), lerp(q[1], soft[i][1], limp)]);
      }
    }
    // from where it comes out to where it is held, in one bow
    function slack() {
      const down = way === 'down',
        lip = his.at([0, -20])[1],
        a = his.at(down ? [-1, -92] : [HERE.root[0] - clamp(X * 0.3, -12, 12) * his.k * smooth((Y + 80) / 40), HERE.root[1]]), // far enough away for a bow
        lips = his.at([0, HERE.lips])[1],
        low = down ? Math.max(0, lerp(lip, lips, Math.pow(Math.min(1, X / his.at([53, 0])[0]), 2)) + 10 - Y) : 0, // it does hang out over the lip
        turn = q => {
          if (down) return [a[0] + (q[0] - a[0]) * 0.16, Math.min(lip + 6, lerp(a[1], q[1], 0.75))];
          const k = smooth((q[1] - brow) / 50);
          return [a[0] + (q[0] - a[0]) * lerp(0.2, 0.42, k), lerp(lerp(a[1], q[1], 0.6), lips - 45, k)];
        };
      let q = [X, Y + low];
      for (let i = 0; i < 2; i++) {
        const b = turn(q),
          l = far(b, q) || 1;
        q = last((q[0] - b[0]) / l, (q[1] - b[1]) / l);
        q[1] += low;
      }
      return bow(a, turn(q), q, 25 * lerp(1, his.k, 0.6), 48);
    }
    return measure({
      way,
      f,
      u,
      x: root.x,
      y: root.y,
      his,
      line,
      limp,
      wide,
      fk,
      rot,
      over: way === 'down',
      root: way === 'down' ? 54 : 80, // how broad it is where it begins
      home: way === 'down' ? 64 : 34 // how much of it is still out when it is back in the mouth
    });
  }
  function short(p, k) {
    const s = p.len * clamp(k),
      gate = Math.min(p.at[HALF[0] - 1], s),
      at = s => {
        let i = 1;
        while (i < p.at.length - 1 && p.at[i] < s) i++;
        const t = clamp((s - p.at[i - 1]) / (p.at[i] - p.at[i - 1] || 1));
        return [lerp(p.line[i - 1][0], p.line[i][0], t), lerp(p.line[i - 1][1], p.line[i][1], t)];
      },
      line = [];
    for (let j = 0; j < HALF[0]; j++) line.push(at((gate * j) / (HALF[0] - 1)));
    for (let j = 1; j <= HALF[1]; j++) line.push(at(lerp(gate, s, j / HALF[1])));
    return measure({ ...p, line });
  }
  function bend(a, b, e, straight) {
    const over = b.way === 'up' && e < 1 && !straight,
      // from one side to the other it swings over his head, and not across his face
      clear = x => {
        x = Math.abs(x + 1);
        return x < 8 ? 99 : x < 22 ? lerp(-100, -137, (x - 8) / 14) : x < 68 ? -139 : x < 98 ? lerp(-139, -40, (x - 68) / 30) : 99;
      };
    return measure({
      ...b,
      line: b.line.map((q, i) => {
        const x = lerp(a.line[i][0], q[0], e),
          y = lerp(a.line[i][1], q[1], e);
        return [x, over && i >= HALF[0] - 1 ? Math.min(y, clear(x)) : y];
      }),
      wide: lerp(a.wide, b.wide, e),
      fk: lerp(a.fk, b.fk, e)
    });
  }

  /* ---------- paper ---------- */
  // hot: the sheet itself. edge: where it has been cut, on the side of the lamp. deep: over whatever is turned away from it, and how much of that,
  // because the grain is to stay in it. hollow: the cut along the middle. lit: what catches the light. Nothing else in the game is this pink.
  const PINK = { hot: '#ff5c7c', edge: '#ff9fae', deep: ['#cb3755', 0.75], hollow: '#b93450', lit: '#ff8a9c' },
    LAMP = [0.68, -0.73], // where the light comes from: the upper right, always
    papers = TE.lost.keep(new Map());
  let tile = null;
  // A piece of the pink paper that joins on to itself on all sides, for its grain. Without one the sheet is plain. dots: how many of its dots are one
  // unit. Another paper has its own: ink.tile, ink.dots.
  const grain = (cv, dots) => {
    tile = { cv, dots };
    papers.clear();
  };
  // This paper, in the light of the hour.
  function toned(c, ink) {
    const now = TE.light.stamp();
    let t = papers.get(ink);
    if (t && t.now === now) return t;
    const tone = v => (typeof v === 'string' ? TE.light.veiled(v, 'hero') : TE.draw.alpha(TE.light.veiled(v[0], 'hero'), v[1])),
      g = ink.tile ? { cv: ink.tile, dots: ink.dots } : ink === PINK && tile;
    t = { now };
    for (const k of ['hot', 'edge', 'deep', 'hollow', 'lit']) t[k] = tone(ink[k]);
    t.sheet = t.hot;
    if (g) {
      t.sheet = c.createPattern(TE.light.lit('tongue' + ink.hot, g.cv, 'hero', 1, 0, { paper: 1 }), 'repeat');
      t.sheet.setTransform(new DOMMatrix([1 / g.dots, 0, 0, 1 / g.dots, 0, 0]));
    }
    papers.set(ink, t);
    return t;
  }
  function outline(c, P, dx = 0, dy = 0) {
    P.forEach((q, i) => (i ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy)));
    c.closePath();
  }
  function fill(c, P, col, dx, dy) {
    c.beginPath();
    outline(c, P, dx, dy);
    c.fillStyle = col;
    c.fill();
  }

  /* ---------- its end ---------- */
  // What it looks like with something on it, coming home, and lying in the mouth. For a strip that is 32 wide: x goes on along it, y to one side.
  // prettier-ignore
  const LOBE = thread([[-2, -16.9], [7, -16.8], [14.6, -15.8], [21.2, -11.8], [24.4, -6], [22.6, -0.6], [24.2, 4.8], [21.8, 11.2], [15.6, 15.6],
      [7, 16.8], [-2, 16.9]], 26).slice(3, -3),
    ROUND = thread([[0, -16], [5, -15.2], [10, -11.4], [12.6, -5], [13, 1], [11.8, 7], [8.6, 12.4], [4, 15.4], [0, 16]], 18).slice(1, -1),
    HOME = thread([[-4, -14], [-3, -30], [0.4, -37], [5, -43]], 12),
    // where the end turns up a little beside the fly, and the dents its elbows and knees make
    RIM = [[10, -17.4], [18, -14.6], [23.6, -8], [30, 0], [26, 12], [17, 18], [19.6, 10.6], [21.8, 5], [20, -0.6], [21.6, -6], [18.4, -11.6],
      [13.4, -14.8]],
    DENTS = [[-39.4, 23.2], [-32.4, 42.2], [33.2, 22.6], [28.2, 39.6]],
    SLOT = [[5, 0.5], [9.6, 0.3], [14, -0.8]], // how far the crease goes on into it
    // a fly that has just been caught, in nine pieces, but only for the shadow it throws
    CAUGHT = [
      [[-13, -2], [-30, -13], [-48, -17], [-61, -11], [-62, 2], [-50, 11], [-30, 9], [-13, 5]],
      [[13, -4], [27, -17], [44, -26], [58, -24], [61, -12], [52, -1], [32, 5], [13, 4]],
      [[-29, -20], [-24, -30], [-14, -34], [-2, -30], [6, -34], [17, -37], [28, -32], [32, -20], [27, -8], [20, 0], [20, 10], [16, 22], [12, 35],
        [1, 41], [-12, 35], [-16, 22], [-19, 8], [-24, -7]],
      [[-15, 0], [-29, 2], [-34, -12], [-43, -15], [-42, -11], [-37, -8], [-33, 8], [-15, 6]],
      [[15, -1], [31, -1], [35, -14], [44, -19], [44, -15], [39, -11], [35, 5], [15, 5]],
      [[-15, 6], [-30, 8], [-37, 19], [-42, 21], [-40, 25], [-33, 23], [-27, 13], [-15, 12]],
      [[15, 5], [29, 8], [34, 19], [39, 20], [37, 24], [30, 23], [26, 13], [15, 11]],
      [[-8, 27], [-23, 27], [-30, 38], [-35, 40], [-33, 44], [-26, 42], [-20, 32], [-8, 33]],
      [[8, 26], [22, 26], [29, 36], [34, 37], [32, 41], [25, 40], [19, 31], [8, 32]]
    ];
  // And with nothing on it. The sheet has been thrown, and its tip comes along a little later: it is rolled over backwards, round and at a slant, and
  // a shade darker where it looks out behind. lag 1: rolled right over, 0: it has nearly come round. slant: how far it hangs out to the side, 1 to 0.
  // People have seen things in this end, and none of them was a tongue. Folded, with two corners, it was a golf club. With anything lying on the
  // front of it, it was somebody's head. So it is one piece, and whatever is darker is behind it.
  // front: the outline of the sheet, from its upper edge round to the lower one. back: what looks out behind it.
  function curl(lag, slant) {
    const r = lerp(12, 9, lag),
      turn = lerp(125, 195, lag) * D,
      a = -lerp(17, 21, lag) * slant * D,
      co = Math.cos(a),
      si = Math.sin(a),
      W = 16,
      SOFT = 15,
      d0 = W * Math.abs(si),
      end = (d0 + r * turn + lerp(14, 46, lag)) / co,
      half = (r * Math.PI) / 2, // here it turns its back on us
      // where the place (s, t) of the flat sheet is, once it has been rolled up. d: how far that lies behind the line where the roll begins
      at = (s, t) => {
        const d = s * co + t * si - d0,
          c = t * co - s * si,
          e = d0 + (d <= 0 ? d : d < r * turn ? r * Math.sin(d / r) : r * Math.sin(turn) + (d - r * turn) * Math.cos(turn));
        return [e * co - c * si, e * si + c * co];
      },
      line = (d1, d2, t, n) => Array.from({ length: n + 1 }, (_, i) => at((lerp(d1, d2, i / n) + d0 - t * si) / co, t)),
      last = t => (end - SOFT) * co + t * si - d0,
      [U, V] = [line(half, half, -W, 1)[0], line(half, half, W, 1)[0]],
      crest = [1, 2, 3, 4, 5].map(i => {
        const b = 3.5 * Math.sin((i / 6) * Math.PI);
        return [lerp(U[0], V[0], i / 6) + co * b, lerp(U[1], V[1], i / 6) + si * b];
      }),
      back = line(half, last(-W), -W, 6);
    for (let i = 1; i < 14; i++) {
      const q = (i / 14 - 0.5) * Math.PI,
        x = Math.sin(q);
      back.push(at(end - SOFT + SOFT * Math.pow(Math.cos(q), 0.62), W * Math.sign(x) * Math.pow(Math.abs(x), 0.62)));
    }
    back.push(...line(Math.max(half, last(W)), half, W, 4));
    return { front: worn([...line(0, half, -W, 5), ...crest, ...line(half, 0, W, 5)]), back: worn([...back, ...crest.reverse()], true) };
  }

  /* ---------- the lip ---------- */
  // The lip hides what lies behind it, but nothing that is beside the mouth. So the sheet is cut along the lip, from where its one edge comes out
  // over it to where the other one does. On the way down it is the upper lip it begins behind, and then it lies over the lower one.
  // Towards a corner of the mouth a broad sheet does not come out from behind the lip at all: there it hangs over it. Its edge leaves the lip a
  // little earlier, and sags across it in a curve to where it goes on.
  // rim: the lip, from left to right. at(j, r): the place r across the sheet, -1 to 1, next to the j-th point of its LINE.
  function lipOf(p, rim, LINE, at, home) {
    const N = LINE.length - 1,
      down = p.over ? -1 : 1,
      side = home || p.over ? 0 : p.way === 'right' ? 1 : p.way === 'left' ? -1 : 0,
      corner = p.his.corner,
      brim = x => {
        for (let i = 1; i < rim.length; i++)
          if (x <= rim[i][0]) return lerp(rim[i - 1][1], rim[i][1], clamp((x - rim[i - 1][0]) / (rim[i][0] - rim[i - 1][0] || 1)));
        return rim[rim.length - 1][1];
      },
      hid = (x, y, by = 0) => (y - brim(x)) * down > by;
    function sag(j, r, q) {
      const d = q[1] - brim(q[0]);
      if (d < 0.5) return { j, p: q, x: q[0], sag: [] };
      const run = Math.min(clamp(6 + 1.4 * d, 8, 24), q[0] * side - 4),
        a = at(Math.max(0, j - 1), r),
        b = at(Math.min(N, j + 1), r),
        l = far(a, b) || 1,
        x = q[0] - side * run,
        y = brim(x),
        c = [[x, y], [x + side * run * 0.14, y + d * 0.7], [q[0] - ((b[0] - a[0]) / l) * run * 0.5, q[1] - ((b[1] - a[1]) / l) * run * 0.5], q],
        S = [];
      for (let i = 0; i < 8; i++) {
        const t = i / 8,
          v = 1 - t,
          k = [v * v * v, 3 * v * v * t, 3 * v * t * t, t * t * t];
        S.push([...[0, 1].map(z => k.reduce((m, w, n) => m + w * c[n][z], 0)), 1]); // 1: it hangs free here, so it throws a shadow
      }
      return { j, p: q, x, sag: S };
    }
    // where the edge r comes out: { j: the first point of LINE after that, p: the place, x: where it leaves the lip, sag: the way from there to p }
    function out(r) {
      let a = at(0, r);
      if (!hid(a[0], a[1], -0.2)) return { j: 0, p: a, x: a[0], sag: [] };
      for (let j = 1; j <= N; j++) {
        const b = at(j, r),
          over = side && b[0] * side > corner && LINE[j][0] * side > 18;
        if (over || !hid(b[0], b[1], -0.2)) {
          let lo = 0,
            hi = 1;
          for (let i = 0; i < 7; i++) {
            const m = (lo + hi) / 2,
              x = lerp(a[0], b[0], m);
            if (!hid(x, lerp(a[1], b[1], m)) || (over && x * side > corner)) hi = m;
            else lo = m;
          }
          return sag(j, r, [lerp(a[0], b[0], hi), lerp(a[1], b[1], hi)]);
        }
        a = b;
      }
      if (side && a[0] * side > 22) return sag(N, r, a); // coming home it lies over the corner to the last
      return { j: N + 1, p: hid(a[0], a[1]) ? [a[0], brim(a[0])] : a, x: a[0], sag: [], in: true }; // or it is still behind the lip altogether
    }
    const along = (u, v) => {
      const l = rim.filter(q => q[0] > Math.min(u.x, v.x) + 0.5 && q[0] < Math.max(u.x, v.x) - 0.5);
      if (v.x < u.x) l.reverse();
      return [...u.sag.slice().reverse(), ...l, ...v.sag];
    };
    return {
      brim,
      out,
      along,
      side,
      over: q => side && q[0] * side > corner,
      hid: q => hid(q[0], q[1]),
      tuck: q => (Math.abs(q[0]) < corner && hid(q[0], q[1]) ? [q[0], brim(q[0])] : q)
    };
  }

  /* ---------- your own ---------- */
  // k: how far it is out. on: { rim, roof: the lower and the upper lip, both from left to right, or there is no mouth to hide anything.
  //   lip(from, to): paints the lower lip once more, over the root.  fly(c, x, y, k, turn, flip): paints what has been caught, k: how large.
  //   size: how large that is just now, 1.  lag: how far a bare end still hangs behind, 0 to 1.  home: it is back in the mouth.
  //   alone: only the fly.  rise: how high the end is above the water.  ink: another paper }
  function draw(c, p, k = 1, on = {}) {
    const home = on.home,
      calm = home && !on.fly,
      caught = !!on.fly || calm,
      f = p.f,
      S = Math.max(4, p.len * clamp(k)),
      INK = toned(c, on.ink || PINK),
      [lx, ly] = LAMP;
    // the line, as far as it is out: [x, y, how far along]
    const LINE = [];
    for (let i = 0, s0 = -9; i < p.line.length; i++) {
      const s = p.at[i];
      if (s >= S) {
        const t = i ? (S - p.at[i - 1]) / (s - p.at[i - 1] || 1) : 0,
          a = p.line[Math.max(0, i - 1)],
          b = p.line[i];
        if (S - s0 < 2 && LINE.length > 2) LINE.pop();
        LINE.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), S]);
        break;
      }
      if (s - s0 < 1.6) continue;
      LINE.push([p.line[i][0], p.line[i][1], s]);
      s0 = s;
    }
    // Hanging down it begins in the dark behind his upper lip, a good third of the way down, where one can see that there is some dark above it.
    let deep = 0,
      sill = 66;
    if (p.over && on.roof && on.rim) {
      const high = Math.min(...on.roof.map(q => q[1])),
        low = Math.max(...on.rim.map(q => q[1])),
        y = lerp(high, low, 0.36);
      let i = 0;
      while (i < LINE.length - 2 && LINE[i + 1][1] < y) i++;
      if (LINE[i][1] < y) {
        const [a, b] = [LINE[i], LINE[i + 1]],
          t = clamp((y - a[1]) / (b[1] - a[1] || 1));
        LINE.splice(0, i + 1, a.map((v, j) => lerp(v, b[j], t)));
      }
      deep = LINE[0][2];
      sill = Math.max(deep + 8, (LINE.find(q => q[1] >= low - 3) || LINE[LINE.length - 1])[2]);
    }
    const N = LINE.length - 1;
    if (N < 1) return;
    // how wide it is there: broad at the root, narrow beside the eyes if something hangs on it, and at the end as broad as it has to be
    const { k: K } = p.his,
      waist = (caught ? lerp(25, 16.4, smooth(S / 170)) : lerp(28, 21, smooth((S - 70) / 260))) * lerp(1, K, 0.55),
      end = caught ? p.wide : 29 * lerp(1, K, 0.5),
      broad = 45 * K,
      reach = caught ? 36 : 74,
      pow = caught ? 1.6 : 2,
      rootWide = p.over
        ? s => (deep && s < sill ? lerp(0.5, 0.98, Math.pow((s - deep) / (sill - deep), 0.8)) * broad : s < 66 && !deep ? lerp(p.root * K, broad, s / 66) : waist + (broad - waist) * Math.exp(-Math.pow((s - 66) / 44, 1.5)))
        : s => waist + (p.root * K - waist) * Math.exp(-s / 26.5),
      wide = home
        ? s => (s < 16 ? lerp(80, 50, s / 16) : s < 24 ? lerp(50, 41, (s - 16) / 8) : lerp(41, 38, (s - 24) / 8)) * K
        : s => rootWide(s) + Math.max(0, (end - waist) * Math.exp(-Math.pow((S - s) / reach, pow))) * (p.over ? smooth((s - 40) / 50) : 1),
      W = LINE.map(q => wide(q[2])),
      nor = LINE.map((_, j) => {
        const a = LINE[Math.max(0, j - 1)],
          b = LINE[Math.min(N, j + 1)],
          l = far(a, b) || 1;
        return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      }),
      at = (j, r) => {
        if (r.length) r = r[j]; // one for each place
        return [LINE[j][0] + ((nor[j][0] * W[j]) / 2) * r, LINE[j][1] + ((nor[j][1] * W[j]) / 2) * r];
      },
      E = LINE[N],
      [nx, ny] = nor[N],
      kw = (caught && !home ? p.wide : W[N]) / 32,
      out = q => [E[0] - q[0] * kw * ny - q[1] * kw * f * nx, E[1] + q[0] * kw * nx - q[1] * kw * f * ny];
    // its two edges, from where they come out
    const rim = (p.over ? !deep && on.roof : on.rim) || null,
      lip = rim && lipOf(p, rim, LINE, at, home),
      a0 = lip ? lip.out(f) : { j: 0 },
      b0 = lip ? lip.out(-f) : { j: 0 },
      A = lip ? [a0.p] : [],
      B = lip ? [b0.p] : [];
    for (let j = a0.j; j <= N; j++) A.push(at(j, f));
    for (let j = b0.j; j <= N; j++) B.push(at(j, -f));
    const sa = j => LINE[Math.min(N, Math.max(0, lip ? a0.j + j - 1 : j))][2],
      sb = j => LINE[Math.min(N, Math.max(0, lip ? b0.j + j - 1 : j))][2],
      cut = lip ? lip.along(b0, a0) : deep ? arch(1) : [];
    // So close to his mouth a bare end does not hang out to the side any more, and on the way down it just hangs, or it has a heel and a toe like a
    // stocking. Nor does it hang in front of an eye.
    const plain = p.over || p.limp > 0.5 || S < p.home + 38;
    let tip = null;
    if (!caught)
      for (let i = 0; i < 5; i++) {
        tip = curl(on.lag === undefined ? 1 : on.lag, plain ? 0 : 1 - i / 4);
        if (!blinds(p.his, tip.back.map(out)) && !blinds(p.his, tip.front.map(out))) break;
      }
    const cap = (calm ? ROUND : caught ? LOBE : tip.front).map(q => (a0.in || b0.in ? lip.tuck(out(q)) : out(q))),
      back = tip && !plain ? tip.back.map(out) : null,
      sheet = [...A, ...cap, ...B.slice().reverse(), ...cut];
    // the fly: its waist lies on the end, a little before the middle
    let fx = 0,
      fy = 0,
      fk = 0,
      limbs = [];
    if (caught && !calm) {
      const w = out(home ? [2.6, -2] : SEAT);
      fk = p.fk * (on.size || 1);
      fx = w[0] + Math.sin(p.rot) * WAIST * fk;
      fy = w[1] - Math.cos(p.rot) * WAIST * fk;
      limbs = CAUGHT.map(q => turned(q, fx, fy, fk, p.rot, f));
    }
    c.save();
    c.translate(p.x, p.y);
    c.scale(p.u, p.u);
    if (on.alone) {
      on.fly(c, fx, fy, fk, p.rot, f);
      return c.restore();
    }
    shadow();
    // the tip behind it, with its other side towards us, and on that the shade of the sheet
    if (back) {
      fill(c, back, INK.edge, lx * 0.5, ly * 0.5);
      fill(c, back, INK.sheet);
      fill(c, back, INK.deep);
      c.save();
      c.beginPath();
      outline(c, back);
      c.clip();
      fill(c, sheet, INK.hollow, -lx * 3.2, -ly * 3.2);
      c.restore();
    }
    // the sheet, and its cut edge towards the lamp
    if (deep) {
      // no light falls on the end that is in the dark
      c.save();
      c.beginPath();
      c.rect(-999, LINE[0][1] + (sill - deep) * 0.6, 1998, 1998);
      c.clip();
    }
    fill(c, sheet, INK.edge, lx * 0.5, ly * 0.5);
    if (deep) c.restore();
    fill(c, sheet, INK.sheet);
    for (const s of [1, -1]) plane(s);
    if (!p.over && !calm) crease(); // on the way down, or in his mouth with nothing on it, one would see both its ends, and then it is a slit
    if (p.over && lip) bent();
    if (deep) dark();
    if (lip && !p.over && on.lip) {
      const [l, r] = a0.x < b0.x ? [a0, b0] : [b0, a0];
      on.lip(l.x - (l.sag.length ? 0 : lip.side < 0 ? 0.6 : 2), r.x + (r.sag.length ? 0 : lip.side > 0 ? 0.6 : 2));
    }
    if (caught && !home) pressed();
    if (caught && !calm) on.fly(c, fx, fy, fk, p.rot, f);
    c.restore();

    // Tight at the chin and wide at the end, and in two steps, because it is soft. One for the sheet and the fly together.
    function shadow() {
      const rise = home ? 1.8 : on.rise || 7.9;
      for (const [q, a] of [
        [1, 0.36],
        [1.17, 0.24]
      ]) {
        const off = s => lerp(0.5, rise, Math.pow(s / Math.max(60, S), 1.25)) * q,
          down = (z, d) => [z[0] - lx * d, z[1] - ly * d],
          e = off(S),
          P = [
            ...A.map((z, j) => down(z, off(sa(j)))),
            ...cap.map(z => down(z, e)),
            ...B.map((z, j) => down(z, off(sb(j)))).reverse(),
            ...cut.map(z => down(z, z[2] ? 1.3 * q : 0))
          ],
          way = area(P) > 0;
        c.beginPath();
        outline(c, P);
        for (const z of back ? [...limbs, back] : limbs) outline(c, area(z) > 0 === way ? z : z.slice().reverse(), -lx * e, -ly * e);
        c.fillStyle = `rgba(6,18,24,${a})`;
        c.fill();
      }
    }
    // It is creased along its middle, so it has two planes, and the one that is turned away from the lamp lies in the shade, right up to the crease.
    // Towards the end it is flat.
    function plane(s) {
      let dark = false;
      const F = LINE.map((q, j) => {
        const a = LINE[Math.max(0, j - 2)],
          b = LINE[Math.min(N, j + 2)],
          l = far(a, b) || 1,
          z = -(((b[1] - a[1]) / l) * lx - ((b[0] - a[0]) / l) * ly) * s;
        let d = z > 0 ? 1 - Math.min(1, 1.5 * Math.pow(clamp(z), 0.8) * (0.86 + 0.14 * Math.sin(q[2] / 24)) * lerp(0.5, 1, smooth(q[2] / 75))) : 1;
        if (!home) d = lerp(d, 1, smooth((q[2] / S - 0.74) / 0.26));
        if (d < 0.99) dark = true;
        return Math.min(1, d) * s;
      });
      if (!dark) return;
      const u = s === f ? a0 : b0,
        v = lip ? lip.out(F) : { j: 0 },
        P = lip ? [u.p] : [],
        Q = lip ? [v.p] : [];
      for (let j = u.j; j <= N; j++) P.push(at(j, s));
      for (let j = v.j; j <= N; j++) {
        const q = at(j, F[j]);
        if (!lip || !lip.hid(q) || lip.over(q)) Q.push(q);
      }
      fill(c, [...P, ...Q.reverse(), ...(lip ? lip.along(v, u) : [])], INK.deep);
    }
    // One cut of the knife along the middle, and its further edge catches the lamp. A bare end has none.
    function crease() {
      const m0 = lip ? lip.out(0) : { j: 0 },
        mid = lip ? [m0.p] : [];
      for (let j = Math.max(1, m0.j, lip ? 0 : Math.round(0.03 * N)); j <= N; j++) {
        if (!caught && LINE[j][2] > S - 22) break;
        mid.push(LINE[j]);
      }
      if (caught) for (const q of SLOT) mid.push(out(q));
      if (mid.length < 3) return;
      const L = mid.length - 1,
        P = [],
        Q = [];
      mid.forEach((q, j) => {
        const t = j / L,
          a = mid[Math.max(0, j - 1)],
          b = mid[Math.min(L, j + 1)],
          l = far(a, b) || 1,
          w = (lerp(4.2, 1.4, Math.pow(t, 0.55)) * Math.pow(Math.min(1, t / 0.05 + 0.2, (1 - t) / 0.12), 0.6)) / 2,
          x = ((b[1] - a[1]) / l) * w,
          y = (-(b[0] - a[0]) / l) * w;
        P.push([q[0] + x, q[1] + y]);
        Q.push([q[0] - x, q[1] - y]);
      });
      const slit = [...P, ...Q.reverse()];
      fill(c, slit, INK.lit, 0.45 * lx, 0.45 * ly);
      fill(c, slit, INK.hollow);
    }
    // The upper lip throws its shadow on it, and it bends over the lower one. Close to it lies the same black line as beside it.
    function bent() {
      const x0 = Math.min(a0.x, b0.x),
        x1 = Math.max(a0.x, b0.x),
        band = (L, u, v, col) => {
          const l = L.filter(q => q[0] > x0 - 3 && q[0] < x1 + 3);
          fill(c, [...l.map(q => [q[0], q[1] + u]), ...l.reverse().map(q => [q[0], q[1] + v])], col);
        };
      c.save();
      c.beginPath();
      outline(c, sheet);
      c.clip();
      band(rim, 0, 6.4, 'rgba(58,14,32,.6)');
      band(rim, 6.4, 13, 'rgba(74,16,38,.3)');
      if (on.rim) band(on.rim, 3, 9, 'rgba(203,55,85,.4)');
      c.restore();
      const l = [[x0, lip.brim(x0)], ...rim.filter(q => q[0] > x0 && q[0] < x1), [x1, lip.brim(x1)]];
      fill(c, [...l.map(q => [q[0], q[1] - 0.5]), ...l.reverse().map(q => [q[0], q[1] + 1.1])], '#170d15');
    }
    // The upper end of one that hangs, from its one edge to the other: round, and it is in the dark.
    function arch(k) {
      const [x, y] = LINE[0],
        w = W[0] / 2;
      return Array.from({ length: 7 }, (_, i) => {
        const a = ((i + 1) / 8) * Math.PI;
        return [x - f * nor[0][0] * w * Math.cos(a), y - Math.sin(a) * w * 0.55 * k];
      });
    }
    // In two steps, as everything is here. And it bends over his lower lip.
    function dark() {
      const low = sill - deep,
        y0 = LINE[0][1],
        to = (v, col) => {
          const y = y0 + low * v;
          fill(c, [[LINE[0][0] - 60, y0 - 40], [LINE[0][0] + 60, y0 - 40], [LINE[0][0] + 60, y - 3], [LINE[0][0] + 20, y + 1.4], [LINE[0][0], y + 2.6], [LINE[0][0] - 20, y + 1.4], [LINE[0][0] - 60, y - 3]], col);
        };
      c.save();
      c.beginPath();
      outline(c, sheet);
      c.clip();
      to(0.26, 'rgba(46,12,28,.62)');
      to(0.62, 'rgba(58,14,32,.42)');
      fill(c, [...on.rim.map(q => [q[0], q[1] + 3]), ...on.rim.slice().reverse().map(q => [q[0], q[1] + 9])], 'rgba(203,55,85,.4)');
      c.restore();
    }
    // Where the fly lies the sheet has sunk in a little, and beside it the rim turns up towards the lamp.
    function pressed() {
      const L = [],
        R = [];
      for (let j = N; j >= 0 && S - LINE[j][2] < 46; j--) {
        if (j >= a0.j) L.unshift(at(j, f));
        if (j >= b0.j) R.push(at(j, -f));
      }
      c.save();
      c.beginPath();
      outline(c, [...L, ...cap, ...R]);
      c.clip();
      fill(c, RIM.map(out), INK.lit);
      c.fillStyle = INK.deep;
      for (const [a, b] of turned(DENTS, fx, fy, fk, p.rot, f)) {
        c.beginPath();
        c.ellipse(a, b, 6.6 * fk, 4.6 * fk, p.rot, 0, TAU);
        c.fill();
      }
      c.restore();
    }
  }

  // The path of a tongue that is back in the mouth, short and broad, for as long as there is something left to swallow. f: the side it came from,
  // -1 or 1. down: by how many units the lower lip is higher than when the mouth is wide open.
  function resting(root, size, f, down = 0, id = 'you') {
    const u = size / 100,
      his = face(id);
    return measure({
      way: 'up',
      f,
      u,
      x: root.x,
      y: root.y + down * u,
      his,
      line: (f > 0 ? HOME : HOME.map(([x, y]) => [HERE.root[0] - x, y])).map(his.at),
      wide: 38,
      fk: 0.45,
      rot: TILT * f,
      over: false,
      root: 80,
      home: 34
    });
  }

  /* ---------- everybody else's ---------- */
  // The colours a tongue has in scene.js (V.PINK, or whatever powers.js has made of it), as paper.
  const inks = new Map();
  function paperOf({ mid, edge }) {
    if (mid === TE.scene.PINK.mid) return PINK;
    const pale = k => TE.draw.mix(mid, '#ffffff', k);
    let q = inks.get(mid + edge);
    if (!q && inks.size > 40) {
      inks.clear(); // it may go from one colour to another very slowly
      papers.clear();
    }
    if (!q) inks.set(mid + edge, (q = { hot: mid, edge: pale(0.41), deep: [edge, 0.6], hollow: edge, lit: pale(0.28) }));
    return q;
  }
  // One shape, thick where it begins and thin in the middle, with a round end, and the half that is turned away from the lamp is darker. Under six
  // pixels it does not even throw a shadow. There are up to two dozen of them at a time, and nobody looks at one for long.
  // line: from the mouth outwards. [x, y] is a point, [x, y, k] one where it is k times as wide as elsewhere, [cx, cy, x, y] a curve to x, y.
  // w, ink: as for the tongues in scene.js. own: it is a piece of yours, so it has its grain, and its cut edge catches the lamp.
  function strip(c, line, w, ink, own) {
    const P = [],
      [lx, ly] = LAMP;
    w *= ink.k;
    for (const q of line) {
      const [x, y] = P[P.length - 1] || q;
      if (q.length < 4) P.push([q[0], q[1], q.length > 2 ? q[2] : 1]);
      else
        for (let i = 1; i <= 12; i++) {
          const t = i / 12,
            v = 1 - t;
          P.push([v * v * x + 2 * v * t * q[0] + t * t * q[2], v * v * y + 2 * v * t * q[1] + t * t * q[3], 1]);
        }
    }
    const { len } = measure({ line: P });
    if (len < w * 0.5) return; // it has only just left
    const INK = toned(c, paperOf(ink)),
      N = clamp(Math.round(len / w), 10, 40),
      L = even(P, N + 1),
      E = L[N],
      edges = [1, -1].map(d =>
        L.map(([x, y, k], i) => {
          const a = L[Math.max(0, i - 1)],
            b = L[Math.min(N, i + 1)],
            s = (i / N) * len,
            r = (w * k * d * (lerp(1, 0.68, smooth(s / len / 0.7)) + 0.62 * Math.exp(-Math.pow((len - s) / w / 2.4, 1.6)))) / (far(a, b) || 1);
          return [x + (b[1] - a[1]) * r, y - (b[0] - a[0]) * r];
        })
      ),
      // the end of it: half a circle, from the one edge to the other
      a0 = Math.atan2(edges[0][N][1] - E[1], edges[0][N][0] - E[0]),
      r = far(E, edges[0][N]),
      cap = Array.from({ length: 9 }, (_, i) => [E[0] + Math.cos(a0 + (i / 8) * Math.PI) * r, E[1] + Math.sin(a0 + (i / 8) * Math.PI) * r]),
      sheet = [...edges[0], ...cap, ...edges[1].slice().reverse()],
      dark = (E[1] - P[0][1]) * lx - (E[0] - P[0][0]) * ly > 0 ? 1 : 0, // which of the two halves that is
      m = c.getTransform(),
      lift = w * 2 * Math.hypot(m.a, m.b) < 6 ? 0 : Math.min(3, w * 0.3);
    if (lift) fill(c, sheet, 'rgba(6,18,24,.3)', -lx * lift, -ly * lift);
    if (own) fill(c, sheet, INK.edge, lx * 0.5, ly * 0.5);
    fill(c, sheet, own ? INK.sheet : INK.hot);
    fill(c, [...edges[dark], ...(dark ? cap.slice(4).reverse() : cap.slice(0, 5)), ...L.reverse()], INK.deep);
  }

  TE.tongue = { broad: id => face(id).k, path, short, bend, draw, resting, strip, grain, paperOf };
})(typeof window !== 'undefined' ? window : globalThis);
