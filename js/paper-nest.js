/* Toadal Eclipse: the nest, the eggs and the box, out of paper. nest.js, eggs.js and box.js ask here first, and as long as there is not one sheet in the
   game they paint everything themselves.
   No two eggs are the same and a crate stands open or shut or on its side, so none of this could be baked: it is cut here, while the game runs, with the
   scissors the sheets were cut with (workshop/paper/kit/cut/paper.js, in short). What does not move is cut once for each size and kept.
     hand        the scissors. A piece of paper has a hard shadow to the lower left, a thin lit edge to the upper right and a grain, and nothing else
     egg, bed    clear jelly is tracing paper: sheets one on the other, a hole through all of them, somebody dark in the hole, and one more sheet over it
     nest        grass, its leaf, the light, a slip of paper with a word on it, two drops, torn jelly
     crate       the boards, the lid, the rope, who looks out of it, the page on which it is opened */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    P = (TE.paperNest = {}),
    TAU = Math.PI * 2,
    RAD = Math.PI / 180,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
  // Out of paper, as soon as there is any in the game.
  Object.defineProperty(P, 'on', { get: () => !!S && S.any });

  /* ---------- chance, always the same ---------- */
  const hash = (i, s) => {
    let h = (Math.imul(i, 374761393) + Math.imul(s, 1274126177)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function rng(seed) {
    let s = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
    const f = () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
    f();
    f();
    f();
    return f;
  }

  /* ---------- paint ---------- */
  const LAMP = [246, 230, 180],
    NIGHT = [15, 42, 51],
    BLACK = '#0c181b',
    hex = h => (typeof h === 'string' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h),
    css = (q, a = 1) => `rgba(${q.map(v => Math.round(clamp(v, 0, 255))).join()},${a})`,
    // two paints on one plate, and not two lights on one wall
    lin = v => Math.pow(clamp(v, 0, 255) / 255, 2.2),
    mix = (a, b, t) => {
      const p = hex(a),
        q = hex(b);
      return [0, 1, 2].map(i => 255 * Math.pow(lerp(lin(p[i]), lin(q[i]), t), 1 / 2.2));
    },
    str = q => '#' + hex(q).map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  // v: -1 turned right away from the lamp, 1 facing it
  const tones = new Map();
  function tone(col, v = 0) {
    const key = (typeof col === 'string' ? col : col.map(Math.round).join()) + (v = Math.round(v * 20) / 20);
    let q = tones.get(key);
    if (q) return q;
    if (tones.size > 1500) tones.clear();
    q = v > 0 ? mix(hex(col).map(n => Math.min(255, n * (1 + 0.26 * v))), LAMP, 0.1 * v) : v < 0 ? mix(col, NIGHT, -0.52 * v) : hex(col);
    tones.set(key, q);
    return q;
  }

  /* ---------- lines ---------- */
  // Through points: [x, y] is passed smoothly, [x, y, 1] is a corner.
  function curve(pts, closed = true, step = 1.4) {
    const n = pts.length,
      out = [];
    if (n < 3) return pts.map(p => p.slice());
    const seg = (a, b, c, d) => {
        const far = (p, q) => Math.max(1e-4, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]))),
          t1 = far(a, b),
          t2 = t1 + far(b, c),
          t3 = t2 + far(c, d),
          m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
        for (let j = 0; j < m; j++) {
          const t = t1 + ((t2 - t1) * j) / m,
            q = [0, 1].map(k => {
              const A = (a[k] * (t1 - t) + b[k] * t) / t1,
                B = (b[k] * (t2 - t) + c[k] * (t - t1)) / (t2 - t1),
                C = (c[k] * (t3 - t) + d[k] * (t - t2)) / (t3 - t2),
                E = (A * (t2 - t) + B * t) / t2,
                F = (B * (t3 - t) + C * (t - t1)) / (t3 - t1);
              return (E * (t2 - t) + F * (t - t1)) / (t2 - t1);
            });
          if (!j && b[2]) q.push(1);
          out.push(q);
        }
      },
      other = (p, q) => [2 * p[0] - q[0], 2 * p[1] - q[1]];
    let Q = pts;
    if (closed) {
      const c = pts.findIndex(p => p[2]);
      if (c < 0) {
        for (let i = 0; i < n; i++) seg(pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]);
        return out;
      }
      Q = [...pts.slice(c), ...pts.slice(0, c), pts[c]];
    }
    const m = Q.length;
    for (let i = 0; i < m - 1; i++) {
      const b = Q[i],
        c = Q[i + 1];
      seg(!i || b[2] ? other(b, c) : Q[i - 1], b, c, i === m - 2 || c[2] ? other(c, b) : Q[i + 2]);
    }
    if (!closed) out.push(Q[m - 1].slice());
    return out;
  }
  // Scissors: short bites, nearly straight, and between two of them the paper is turned.
  function snip(poly, size, seed, o) {
    const n = poly.length;
    if (n < 8) return poly;
    const turn = o.turn || 23,
      amp = o.amp === undefined ? Math.min(0.8, size * 0.014) : o.amp,
      round = o.soft || 0.26,
      max = o.max || Math.max(8, size * 0.8),
      min = Math.min(3, 1 + size * 0.03),
      r = rng(seed),
      V = [],
      out = [],
      from = poly[0][2] ? 0 : Math.floor(r() * n);
    let a = 1e9,
      l = 1e9,
      want = 0,
      wl = 0,
      was = null;
    for (let k = 0; k < n; k++) {
      const i = (from + k) % n,
        p = poly[i],
        q = poly[(i + 1) % n],
        an = Math.atan2(q[1] - p[1], q[0] - p[0]);
      if (was !== null) {
        const d = Math.abs(an - was);
        a += (d > Math.PI ? TAU - d : d) / RAD;
      }
      was = an;
      if (p[2] || !k || ((a > want || l > wl) && l > min)) {
        const b = poly[(i + n - 2) % n],
          c = poly[(i + 2) % n],
          h = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1,
          e = p[2] ? 0 : (r() - 0.5) * 2 * amp;
        V.push([p[0] + ((c[1] - b[1]) / h) * e, p[1] - ((c[0] - b[0]) / h) * e, p[2]]);
        a = l = 0;
        want = turn * (0.6 + 0.8 * r());
        wl = max * (0.55 + 0.9 * r());
      }
      l += Math.hypot(q[0] - p[0], q[1] - p[1]);
    }
    const m = V.length;
    if (m < 4) return poly;
    V.forEach((p, i) => {
      if (p[2]) return out.push(p);
      const b = V[(i + m - 1) % m],
        c = V[(i + 1) % m];
      for (let j = 0; j < 4; j++) {
        const t = j / 3,
          u = 1 - t,
          at = v => u * u * lerp(p[v], b[v], round) + 2 * u * t * p[v] + t * t * lerp(p[v], c[v], round);
        out.push([at(0), at(1)]);
      }
    });
    return out;
  }
  // A strip along a line: the widths at its points, the ends cut off straight, or round with a 1.
  function band(line, w, ends = 0) {
    const n = line.length,
      wide = Array.isArray(w) ? w : line.map(() => w),
      A = [],
      B = [];
    line.forEach((p, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(n - 1, i + 1)],
        h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        u = i / (n - 1),
        at = u * (wide.length - 1),
        j = Math.min(wide.length - 2, Math.floor(at)),
        r = (wide.length < 2 ? wide[0] : lerp(wide[j], wide[j + 1], at - j)) / 2,
        nx = ((b[1] - a[1]) / h) * r,
        ny = (-(b[0] - a[0]) / h) * r,
        end = i === 0 || i === n - 1 ? 1 : 0;
      A.push([p[0] + nx, p[1] + ny, end]);
      B.push([p[0] - nx, p[1] - ny, end]);
      if (ends && i === n - 1) A.push([p[0] + ((b[0] - a[0]) / h) * r * ends, p[1] + ((b[1] - a[1]) / h) * r * ends]);
    });
    return [...A, ...B.reverse()];
  }
  const ell = (x, y, rx, ry = rx, rot = 0, n = 14) => {
      const c = Math.cos(rot * RAD),
        s = Math.sin(rot * RAD);
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU,
          u = Math.cos(a) * rx,
          v = Math.sin(a) * ry;
        return [x + u * c - v * s, y + u * s + v * c];
      });
    },
    area = p => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2,
    small = p => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        d = -1e9;
      for (const q of p) {
        if (q[0] < a) a = q[0];
        if (q[0] > c) c = q[0];
        if (q[1] < b) b = q[1];
        if (q[1] > d) d = q[1];
      }
      return Math.min(c - a, d - b);
    },
    // several outlines that are one piece, and an outline with holes in it
    many = (...l) => Object.assign(l[0].slice(), { many: l }),
    holed = (p, ...l) => Object.assign(p.slice(), { holes: l });

  /* ---------- sheets of painted paper ---------- */
  // Grey all over, a little lighter here and darker there, and laid over a flat colour. Two dots of it are one CSS pixel.
  const T = 512,
    tiles = TE.lost.keep({}),
    MAKE = {
      brush: [13, 90, 26, [310, 60]],
      sponge: [14, 0, 0, null],
      chalk: [17, 14, 60, [250, 45]]
    };
  // How one of them is made, bit by bit: making(id) is what there still is to be done, one after the other, and .cv what it is done to. It takes 80 ms in all,
  // so whoever knows beforehand that he is going to cut something does a few of them at a time (paper-acts2.js).
  function making(id) {
    if (tiles[id]) return tiles[id];
    const cv = canvas(T, T),
      todo = (tiles[id] = Object.assign([], { cv })),
      g = cv.getContext('2d'),
      r = rng(77 + id.length),
      [tooth, n, way, wide] = MAKE[id],
      d = g.createImageData(T, T),
      w = new Float32Array(T * T),
      eighths = fn => {
        for (let j = 0; j < 8; j++)
          todo.push(() => {
            for (let i = (j * w.length) / 8; i < ((j + 1) * w.length) / 8; i++) fn(i);
          });
      };
    eighths(i => void (w[i] = r() + r() - 1));
    eighths(i => {
      const v = (w[i] + 0.5 * w[(i + 1) % w.length] + 0.5 * w[(i + T) % w.length]) * tooth,
        z = 128 + v + (Math.abs(v) > 14 ? (v - 14 * Math.sign(v)) * 1.6 : 0);
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = z;
      d.data[i * 4 + 3] = 255;
    });
    todo.push(() => g.putImageData(d, 0, 0));
    // the tile goes on where it ends
    const all = fn => {
      for (const dx of [-T, 0, T])
        for (const dy of [-T, 0, T]) {
          g.save();
          g.translate(dx, dy);
          fn();
          g.restore();
        }
    };
    for (let i = 0; i < n; i++)
      todo.push(() => {
        const [x, y, a, l, b, lit, k] = [r() * T, r() * T, (r() - 0.5) * way * RAD, wide[0] * (0.5 + r()), wide[1] * (0.5 + r()), r() > 0.5 ? 255 : 0, 0.034 * (0.4 + r())],
          hair = [];
        for (let v = -b / 2; v < b / 2; v += 1.4 + r() * 1.6) hair.push([v, r() * l * 0.16, l * (1 - r() * r() * 0.4), 1 + r() * 1.4, k * (0.55 + 0.6 * r())]);
        all(() => {
          g.translate(x, y);
          g.rotate(a);
          for (const [v, from, to, thick, o] of hair) {
            g.fillStyle = `rgba(${lit},${lit},${lit},${o})`;
            g.fillRect(from, v, to - from, thick);
          }
        });
      });
    if (id === 'sponge')
      for (let i = 0; i < 520; i++)
        todo.push(() => {
          const z = (i < 60 ? 42 : i < 250 ? 13 : 5) * (0.4 + r()),
            [x, y, lit, k] = [r() * T, r() * T, r() > 0.5 ? 255 : 0, 0.055 * (0.4 + r())],
            p = ell(0, 0, z, z * (0.4 + 0.5 * r()), r() * 180, 13).map(q => q.map(v => v * (0.7 + 0.6 * r())));
          all(() => {
            g.translate(x, y);
            g.fillStyle = `rgba(${lit},${lit},${lit},${k})`;
            g.beginPath();
            p.forEach(q => g.lineTo(q[0], q[1]));
            g.fill();
          });
        });
    return todo;
  }
  function tile(id) {
    const q = making(id);
    for (const fn of q.splice(0)) fn();
    return q.cv;
  }
  const pats = TE.lost.keep({}),
    pattern = (c, id) => pats[id] || (pats[id] = c.createPattern(tile(id), 'repeat'));

  /* ---------- the hand ---------- */
  // Its canvas counts in CSS pixels. It stands at m and cuts in units of its own; shadow and edge do not turn with it, and they grow with the root of a
  // thing and not with the thing, because it is always the same paper. px: how large 100 units are.
  class Hand {
    constructor(c, px = 100, seed = 3) {
      const z = px / 100;
      Object.assign(this, { c, seed, n: 0, k: 1, m: [1, 0, 0, 1, 0, 0], px, lift: Math.pow(z, z < 1 ? 0.3 : 0.52), thick: Math.pow(z, z < 1 ? 0.2 : 0.42) });
    }
    // The same hand somewhere else: as large as k, turned by so many degrees. flip: from behind the paper. sy: flatter
    at(x, y, k = 1, rot = 0, { flip, sy = 1, seed } = {}) {
      const q = Object.create(this),
        c = Math.cos(rot * RAD) * k,
        s = Math.sin(rot * RAD) * k,
        m = this.m,
        f = flip ? -1 : 1;
      q.m = [(m[0] * c + m[2] * s) * f, (m[1] * c + m[3] * s) * f, (m[2] * c - m[0] * s) * sy, (m[3] * c - m[1] * s) * sy, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      q.k = this.k * k;
      q.n = 0;
      if (seed !== undefined) q.seed = seed;
      return q;
    }
    to(p) {
      const m = this.m;
      return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5], p[2]];
    }
    // raw: these points and no others. cut: 0 leaves the curve as it is
    outline(pts, o = {}) {
      const seed = o.seed || (this.seed * 911 + ++this.n * 37) | 0,
        one = (l, i) => {
          const w = l.map(p => this.to(p));
          if (o.raw) return w;
          const d = curve(w, true, 1.3);
          return o.cut === 0 ? d : snip(d, small(d), seed + i * 7, o);
        };
      if (pts.many) return Object.assign([], { many: pts.many.map((l, i) => (l = one(l, i), area(l) < 0 ? l.reverse() : l)) });
      if (pts.holes) return Object.assign([], { rule: 'evenodd', many: [one(pts.slice(), 0), ...pts.holes.map((l, i) => one(l, i + 1))] });
      return one(pts, 0);
    }
    path(p, dx = 0, dy = 0) {
      const q = new Path2D();
      for (const l of p.many || [p]) {
        l.forEach((v, i) => (i ? q.lineTo(v[0] + dx, v[1] + dy) : q.moveTo(v[0] + dx, v[1] + dy)));
        q.closePath();
      }
      q.rule = p.rule || 'nonzero';
      return q;
    }
    fill(p, col, dx = 0, dy = 0) {
      const q = this.path(p, dx, dy);
      this.c.fillStyle = col;
      this.c.fill(q, q.rule);
    }
    /* One piece of paper. v: the plane, lift: how high it lies, edge: how much of the cut one sees, a: how much one sees through it,
       tex and tk: which paper, and how much of its grain */
    piece(pts, col, o = {}) {
      const c = this.c,
        p = this.outline(pts, o),
        q = this.path(p),
        base = o.flat ? hex(col) : tone(col, o.v || 0),
        l = (o.lift === undefined ? 2 : o.lift) * this.lift,
        e = (o.edge === undefined ? 0.7 : o.edge) * this.thick,
        see = o.a !== undefined && o.a < 1,
        ga = c.globalAlpha;
      if (see && (l || e)) {
        // what lies under tracing paper is looked at through it, so its shadow and its edge are only outside it
        const out = new Path2D();
        out.rect(-9999, -9999, 19998, 19998);
        out.addPath(q);
        c.save();
        c.clip(out, 'evenodd');
      }
      if (l) this.shadow(p, l, o.sa);
      if (e) this.fill(p, css(mix(base.map(n => Math.min(255, n * 1.25 + 12)), LAMP, o.ek === undefined ? 0.26 : o.ek)), 0.68 * e, -0.73 * e);
      if (see && (l || e)) c.restore();
      this.coat(q, base, o);
      c.globalAlpha = ga;
      q.poly = p;
      return q;
    }
    shadow(p, l, sa = 0.5) {
      const n = l > 7 ? 2 : 1,
        a = css([6, 18, 24], 1 - Math.pow(1 - sa, 1 / n));
      for (let i = 0; i < n; i++) this.fill(p, a, -0.68 * l * (n > 1 ? 0.85 + 0.3 * i : 1), 0.73 * l * (n > 1 ? 0.85 + 0.3 * i : 1));
    }
    coat(q, base, o) {
      const c = this.c,
        ga = c.globalAlpha,
        a = o.a === undefined ? 1 : o.a,
        tk = o.tk === undefined ? 0.6 : o.tk;
      c.globalAlpha = ga * a;
      c.fillStyle = css(base);
      c.fill(q, q.rule);
      if (tk && !P.plain) {
        const s = o.seed || (this.seed * 911 + ++this.n * 37) | 0,
          b = (hash(s, 4) * 60 - 30) * RAD,
          z = 0.5 * (o.big || 1),
          f = pattern(c, o.tex || 'brush');
        f.setTransform(new DOMMatrix([Math.cos(b) * z, Math.sin(b) * z, -Math.sin(b) * z, Math.cos(b) * z, hash(s, 1) * 256, hash(s, 2) * 256]));
        c.globalCompositeOperation = 'overlay';
        c.globalAlpha = ga * a * tk;
        c.fillStyle = f;
        c.fill(q, q.rule);
        c.globalCompositeOperation = 'source-over';
      }
      c.globalAlpha = ga;
    }
    // paint on a piece: no height, no edge, and it ends where the piece ends
    flat(pts, col, o = {}) {
      return this.piece(pts, col, { lift: 0, edge: 0, tk: 0.4, ...o });
    }
    on(q, fn) {
      if (!q) return;
      this.c.save();
      this.c.clip(q, q.rule);
      fn(this);
      this.c.restore();
    }
    // a cut of the knife, thin at both ends
    slit(line, w, col = BLACK, v = 0) {
      const l = curve(line.map(p => this.to(p)), false, 1.2),
        n = l.length - 1,
        W = w * this.k;
      this.fill(band(l, l.map((_, i) => Math.max(0.2, W * Math.pow(Math.sin(Math.PI * (i / n)), 0.62)))), css(tone(col, v)));
    }
    // cut out, and one sees what is under it. inside(hand) paints that. The edge throws its shadow in
    hole(pts, col, inside, { deep = 1.6, sa = 0.5, rim, ...o } = {}) {
      const c = this.c,
        p = this.outline(pts, { amp: 0.2, ...o }),
        q = this.path(p),
        d = deep * this.lift;
      if (rim) this.fill(p, css(tone(rim, 0.8)), -0.55 * this.thick, 0.6 * this.thick);
      c.fillStyle = css(hex(col || BLACK));
      c.fill(q);
      c.save();
      c.clip(q);
      if (inside) inside(this);
      if (d) {
        const s = new Path2D();
        s.rect(-9999, -9999, 19998, 19998);
        s.addPath(this.path(p, -0.68 * d, 0.73 * d));
        c.fillStyle = css([6, 18, 24], sa);
        c.fill(s, 'evenodd');
      }
      c.restore();
      return q;
    }
    dab(x, y, rx, ry, rot, col, o = {}) {
      const s = o.seed || (this.seed * 911 + ++this.n * 37) | 0,
        n = o.n || 7,
        c = Math.cos(rot * RAD),
        e = Math.sin(rot * RAD);
      return this.piece(
        Array.from({ length: n }, (_, i) => {
          const a = ((i + 0.5 * (hash(s, i + 20) - 0.5)) / n) * TAU,
            k = 0.9 + 0.22 * hash(s, i),
            u = Math.cos(a) * rx * k,
            v = Math.sin(a) * ry * k;
          return [x + u * c - v * e, y + u * e + v * c];
        }),
        col,
        { lift: 0, edge: 0, cut: 0, tk: 0.3, ...o, seed: s }
      );
    }
    // a lot of the same, as one: small discs of black paper, or grains
    dots(list, col, n = 6) {
      const c = this.c;
      c.fillStyle = css(hex(col));
      c.beginPath();
      list.forEach(([x, y, r], j) => {
        const [X, Y] = this.to([x, y]),
          R = r * this.k;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + j;
          c[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * R, Y + Math.sin(a) * R);
        }
        c.closePath();
      });
      c.fill();
    }
  }

  /* ---------- an egg ---------- */
  // What is known about one stands in eggs.js (plan), and all of it is used here: how it is laid, both colours, both markings, its build and what is in
  // its blood. 100 = how tall it is, (0, 0) the bottom of the middle of it.
  const GREENS = ['#5f8a3c', '#7d9f45', '#4c7c4b', '#8f9b43'],
    DRY = ['#a5753e', '#8c5a38', '#b98f52', '#7d6343'],
    CREAM = '#f1efd8',
    MUD = '#5d4a3a',
    INK = '#16262a',
    PART = { lips: '#efe9cf', throat: '#d9b545', flanks: '#4a7db3', thighs: '#d58743', hands: '#c9573a', belly: '#c4513a' };
  // No lamp is behind it: it is paint on tissue, matt and a little dirty. Whatever would be pink becomes clay, because that is what tongues are for.
  const paints = new Map(),
    paper = col => {
      const key = '' + col;
      let q = paints.get(key);
      if (q) return q;
      const [r, g, b] = hex(col),
        rosy = clamp((r - g) / 90) * clamp((b - g * 0.62) / 50) * clamp((r - b) / 40);
      q = str(mix(mix(col, '#b7b58f', 0.17), '#c08a62', 0.6 * rosy));
      if (paints.size > 400) paints.clear();
      paints.set(key, q);
      return q;
    },
    IRIS = { '#c4622d': '#b5653a', '#cfd6d4': '#b9c4c0', '#d8322f': '#b03b2c', '#1b1a1a': '#26333f', '#58b7d6': '#5c97ae' };
  // the edge of a ball of it, k times its size and moved a little. The further in, the rounder
  function ball(Q, k = 1, dx = 0, dy = 0, frill = 0, n = frill ? 72 : 26) {
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU,
        s = Math.sin(a),
        w = 1 + k * (Q.w2 * Math.cos(2 * a + Q.p2) + Q.w3 * Math.cos(3 * a + Q.p3)) + frill * Math.cos(a * 18);
      return [
        dx + Math.cos(a) * Q.rx * k * w * (1 + Q.sag * s * 0.55) * (s < 0 ? 1 - Q.tip * k * s * s : 1),
        dy + Q.cy + Q.low * (1 - k) + s * Q.ry * k * w * (s > 0 ? 1 - Q.sag * 0.6 : 1)
      ];
    });
  }
  const rim = (Q, a, k = 1) => [
    Math.cos(a) * Q.rx * k * (1 + Q.sag * Math.sin(a) * 0.55),
    Q.cy + Math.sin(a) * Q.ry * k * (Math.sin(a) > 0 ? 1 - Q.sag * 0.6 : 1)
  ];
  // Places on it that keep out of each other's way: [how far from the middle, in which direction, a number from 0 to 1]
  function scatter(r, n, lo, hi, gap) {
    const out = [];
    for (let i = 0; out.length < n && i < n * 16; i++) {
      const a = r() * TAU,
        rr = Math.sqrt(lerp(lo * lo, hi * hi, r())),
        x = Math.cos(a) * rr,
        y = Math.sin(a) * rr;
      if (!out.some(q => Math.hypot(q[3] - x, q[4] - y) < gap)) out.push([rr, a, r(), x, y]);
    }
    return out;
  }
  // A hand at such a place: the nearer the edge of the ball, the flatter is what lies on it.
  const onBall = (h, Q, k, rr, a) =>
    h.at(Math.cos(a) * rr * Q.rx * k, Q.cy + Q.low * (1 - k) + Math.sin(a) * rr * Q.ry * k, 1, a / RAD - 90, { sy: Math.max(0.36, Math.sqrt(1 - rr * rr)) });
  const star = (h, x, y, z, col, o) =>
    h.flat(Array.from({ length: 8 }, (_, i) => [x + Math.sin((i / 8) * TAU) * z * (i % 2 ? 0.34 : 1), y - Math.cos((i / 8) * TAU) * z * (i % 2 ? 0.34 : 1)]), col, { raw: 1, tk: 0, ...o });
  const arc = (x, y, rx, ry, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(lerp(a, b, i / n)) * rx, y + Math.sin(lerp(a, b, i / n)) * ry]);

  /* the markings of both parents. They are paint on the outer sheet, or on the one further in. q: { r: chance, at: which sheet, lo: how near the middle,
     col, pale, k: how much, a: how strong } */
  const MARKS = {
    plain() {},
    freckled(h, Q, q) {
      h.c.globalAlpha *= q.a;
      h.dots(scatter(q.r, 46 * q.k, q.lo, 0.96, 0.1).map(([rr, a, s]) => [...onAt(Q, q.at, rr, a), 1.2 + s * 1.3]), q.col, 5);
      h.c.globalAlpha /= q.a;
    },
    spotted(h, Q, q) {
      for (const [rr, a, s] of scatter(q.r, 13 * q.k, q.lo + 0.03, 0.94, 0.27)) onBall(h, Q, q.at, rr, a).dab(0, 0, 3.8 + s * 3, 3.6 + s * 3, s * 90, q.col, { a: q.a, tk: 0.5 });
    },
    blotched(h, Q, q) {
      for (const [rr, a, s] of scatter(q.r, 7 * q.k, q.lo + 0.06, 0.92, 0.42)) onBall(h, Q, q.at, rr, a).dab(0, 0, 10 + s * 5, 8 + s * 5, s * 90, q.col, { a: q.a, tk: 0.6, n: 8, seed: Math.floor(s * 9999) });
    },
    striped(h, Q, q) {
      h.flat(meridian(Q, q.at, (q.r() < 0.5 ? -1 : 1) * lerp(0.55, 0.78, q.r()), 6.4), q.pale, { a: q.a });
    },
    lined(h, Q, q) {
      for (const d of [-1, 1]) {
        h.flat(meridian(Q, q.at, d * 0.8, 6), q.col, { a: q.a });
        h.flat(meridian(Q, q.at, d * 0.8, 1.9), q.pale, { a: q.a, tk: 0 });
      }
    },
    banded(h, Q, q) {
      const tilt = (q.r() - 0.5) * 0.5;
      for (const [y, w] of [[-0.66, 7], [0.5, 7.5], [0.82, 5]]) h.flat(hoop(Q, q.at, y + (q.r() - 0.5) * 0.08, tilt, w), q.col, { a: q.a });
    },
    masked(h, Q, q) {
      const y = Q.cy - Q.ry * q.at * 0.36,
        w = Q.rx * q.at * 1.14,
        d = 3 + q.r() * 4;
      h.flat([[-w, y, 1], [-w * 0.7, y + d], [-w * 0.36, y - d], [0, y + d * 0.8], [w * 0.34, y - d], [w * 0.7, y + d], [w, y - 2, 1], [w, y - 90, 1], [-w, y - 90, 1]], q.col, { a: q.a });
    },
    marbled(h, Q, q) {
      const g = h.at(0, Q.cy, 1, (q.r() - 0.5) * 60),
        f = 1.4 + q.r() * 1.2,
        p = q.r() * TAU;
      for (let i = 0; i < 5; i++) {
        const y = lerp(-0.86, 0.86, i / 4) * Q.ry * q.at,
          line = [],
          wide = [];
        for (let j = 0; j <= 9; j++) {
          const u = j / 9;
          line.push([lerp(-1.15, 1.15, u) * Q.rx * q.at, y + Math.sin(u * TAU * f * 0.5 + p + i * 0.7) * 8 + Math.sin(u * TAU * f + i * 2.3 + p) * 3.4]);
          wide.push((2.8 + 7.2 * Math.abs(Math.sin(u * 5 + i * 1.9 + p))) * (0.6 + 0.4 * q.k));
        }
        g.flat(band(line, wide), i % 2 ? q.pale : q.col, { a: q.a });
      }
    },
    netted(h, Q, q) {
      const N = 11,
        rows = [0.56, 0.8, 1.02],
        j = {},
        c = h.c,
        at = (i, k) => {
          const n = (((i % N) + N) % N) + k * N,
            [da, dr] = j[n] || (j[n] = [(q.r() - 0.5) * 0.22, (q.r() - 0.5) * 0.07]);
          return h.to(onAt(Q, q.at, Math.min(1.02, rows[k] + dr), ((i + (k % 2) * 0.5) / N) * TAU + da));
        };
      c.beginPath();
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < N; i++) {
          c.moveTo(...at(i + 1, k).slice(0, 2));
          c.lineTo(...at(i, k).slice(0, 2));
          c.lineTo(...at(i, k + 1).slice(0, 2));
          c.moveTo(...at(i, k).slice(0, 2));
          c.lineTo(...at(i + (k ? 1 : -1), k + 1).slice(0, 2));
        }
      c.save();
      c.globalAlpha *= q.a;
      c.lineWidth = Math.max(0.7, 2 * h.k);
      c.lineJoin = 'bevel';
      c.strokeStyle = css(hex(q.col));
      c.stroke();
      c.restore();
    },
    // false eyes. They do not look at anything
    ringed(h, Q, q) {
      for (const [rr, a, s] of scatter(q.r, 6 * q.k, q.lo + 0.08, 0.92, 0.44)) {
        const g = onBall(h, Q, q.at, rr, a),
          z = 5.8 + s * 2.6;
        g.dab(0, 0, z, z, 0, q.col, { a: q.a, n: 10 });
        g.dab(0, 0, z * 0.68, z * 0.68, 0, q.pale, { a: q.a, n: 9 });
        g.dab(0, 0, z * 0.34, z * 0.34, 0, q.col, { a: q.a });
      }
    },
    starry(h, Q, q) {
      for (const [rr, a, s] of scatter(q.r, 24 * q.k, q.lo, 0.94, 0.15)) star(h, ...onAt(Q, q.at, rr, a), 1.8 + s * s * 4, CREAM, { a: q.a });
    }
  };
  const onAt = (Q, k, rr, a) => [Math.cos(a) * rr * Q.rx * k, Q.cy + Q.low * (1 - k) + Math.sin(a) * rr * Q.ry * k];
  // from the top of it to the bottom, lon to one side of the middle; and round it, at a height of y: the near half
  const meridian = (Q, k, lon, w) =>
      band(
        Array.from({ length: 11 }, (_, i) => {
          const a = lerp(-1.5, 1.5, i / 10);
          return [Math.cos(a) * Math.sin(lon) * Q.rx * k, Q.cy + Q.low * (1 - k) + Math.sin(a) * Q.ry * k * (a > 0 ? 1 - Q.sag * 0.6 : 1)];
        }),
        w * Math.max(0.45, Math.cos(lon))
      ),
    hoop = (Q, k, y, tilt, w) => {
      const s = Math.sqrt(1 - y * y),
        l = arc(0, y * Q.ry * k, s * Q.rx * k * 1.06, s * Q.ry * k * 0.2, -0.1, Math.PI + 0.1),
        [cs, sn] = [Math.cos(tilt), Math.sin(tilt)];
      return band(l.map(([u, v]) => [u * cs - v * sn, u * sn + v * cs + Q.cy + Q.low * (1 - k)]), w);
    };

  /* ---------- what it is lying on ---------- */
  // Which half of a thing that has been turned is the one the lamp does not reach: 1 the lower one, as it is cut, -1 the upper one
  const off = deg => (Math.sin(deg * RAD) * 0.68 + Math.cos(deg * RAD) * 0.73 >= 0 ? 1 : -1);
  function leaf(h, x, y, len, wide, deg, col, { veins = 3, v = 0.05, lift = 1.5, bent = 0 } = {}) {
    const g = h.at(x, y, 1, deg),
      d = off(deg),
      q = g.piece(
        [[0, 0, 1], [len * 0.2, -wide * 0.6 + bent * 0.3], [len * 0.52, -wide * 0.76 + bent], [len * 0.82, -wide * 0.42 + bent * 0.6], [len, 0, 1], [len * 0.8, wide * 0.46 + bent * 0.6], [len * 0.5, wide * 0.7 + bent], [len * 0.2, wide * 0.5 + bent * 0.3]],
        col,
        { v, lift, tex: 'sponge', tk: 0.8 }
      ),
      mid = [[-1, 0, 1], [len * 0.5, bent], [len + 1, 0, 1]];
    g.on(q, () => g.flat([...mid, [len, d * wide * 1.4, 1], [0, d * wide * 1.4, 1]], col, { v: v - 0.42, tex: 'sponge', cut: 0 }));
    if (!veins) return q;
    g.on(q, () => {
      g.slit([[len * 0.04, bent * 0.1], [len * 0.5, bent], [len * 0.94, bent * 0.1]], Math.max(1, wide * 0.07), col, -0.8);
      for (let i = 1; i <= veins; i++) {
        const u = (i - 0.3) / (veins + 1),
          w = wide * 0.44 * Math.sin(Math.PI * Math.min(0.94, u * 0.86 + 0.13)),
          s = i % 2 ? -1 : 1,
          y = bent * Math.sin(u * 3);
        g.slit([[u * len, y], [(u + 0.05) * len, s * w * 0.6 + y], [(u + 0.12) * len, s * w + y]], Math.max(0.8, wide * 0.05), col, -0.6);
      }
    });
    return q;
  }
  const blade = (h, x, y, tall, bend, w, col, o = {}) =>
    h.piece([[x - w * 0.36, y - 3, 1], [x - w * 0.52 + bend * 0.14, y - tall * 0.5], [x + bend, y - tall, 1], [x + w * 0.6 + bend * 0.22, y - tall * 0.46], [x + w * 0.36, y - 3, 1]], col, { tex: 'sponge', tk: 0.8, ...o });
  // Some of the small ones: tracing paper with somebody in it who is not much more than a full stop. list: [x, y, how large, colour]
  function spawn(h, Q, list) {
    list.forEach(([x, y, z, jelly], i) => {
      const r = rng(Q.seed + i * 77 + Math.round(x * 13)),
        d = r() < 0.5 ? 1 : -1,
        col = paper(jelly),
        q = h.piece(ell(x, y, z, z * 0.94, r() * 60, 12), mix(col, '#d5e3cf', 0.34), { a: 0.9, lift: 1.2, edge: 0.6, tex: 'chalk', tk: 0.35, v: -0.1 });
      h.on(q, () => h.flat([[x - z * 0.7, y - z * 1.4, 1], [x + z * 1.5, y - z * 1.4, 1], [x + z * 1.5, y + z * 0.75, 1]], mix(col, CREAM, 0.6), { raw: 1, a: 0.6, tk: 0 }));
      const g = h.at(x - d * z * 0.1, y + z * 0.24, z, r() * 300 - 60, { flip: d < 0 });
      g.flat([[-0.3, 0.02], [-0.2, -0.22], [0.04, -0.27], [0.24, -0.14], [0.42, -0.1], [0.64, -0.26], [0.86, -0.3, 1], [0.66, -0.02], [0.4, 0.1], [0.2, 0.18], [-0.02, 0.27], [-0.22, 0.2]], INK, { flat: 1, cut: 0, tk: 0 });
    });
  }
  // So many of them round the bottom of it. w: how far out they go, z: from which size to which
  function brood(h, Q, front, n, w, z) {
    const r = rng(Q.seed * 31 + (front ? 7 : 19)),
      list = [];
    for (let i = 0; i < n; i++) {
      const u = n < 2 ? 0.8 : lerp(-1, 1, i / (n - 1)) + (r() - 0.5) * (0.9 / n),
        size = lerp(z[0], z[1], r());
      list.push([u * w * (front ? 1 : 0.94), (front ? 2.5 - 6 * u * u : -9 - 3 * r()) + (r() - 0.5) * 4 - size * 0.4, size, u < Q.split ? Q.one : Q.two]);
    }
    spawn(h, Q, list.sort((a, b) => a[1] - b[1]));
  }
  // A ribbon with two rows of black beads in it, the way toads do it.
  function string(h, line, w, col) {
    const l = curve(line, false, 5),
      body = mix(paper(col), '#dfe8d2', 0.5),
      q = h.piece(band(l, w, 0.8), body, { lift: 1.3, edge: 0.6, tex: 'chalk', tk: 0.4, cut: 0 });
    h.on(q, () => h.flat(band(l.map(([x, y]) => [x - w * 0.05, y + w * 0.3]), w * 0.5), body, { v: -0.35, cut: 0, tk: 0 }));
    const beads = [];
    let gone = 0;
    for (let i = 1; i < l.length; i++) {
      const [x0, y0] = l[i - 1],
        [x1, y1] = l[i],
        d = Math.hypot(x1 - x0, y1 - y0) || 1;
      for (; gone < d; gone += w * 0.52) {
        const t = gone / d,
          s = (beads.length % 2 ? 1 : -1) * w * 0.19;
        beads.push([lerp(x0, x1, t) - ((y1 - y0) / d) * s, lerp(y0, y1, t) + ((x1 - x0) / d) * s, w * (0.13 + 0.05 * hash(beads.length, 3))]);
      }
      gone -= d;
    }
    h.dots(beads, INK);
  }
  const stone = (h, x, y, z, col, r) => {
    const p = Array.from({ length: 7 }, (_, j) => {
        const a = (j / 7) * TAU + r() * 0.4,
          k = 0.9 + r() * 0.24;
        return [x + Math.cos(a) * z * k, y + Math.sin(a) * z * 0.7 * k];
      }),
      q = h.piece(p, col, { v: 0.05, lift: 1.8, tk: 0.8 });
    h.on(q, () => {
      h.flat([[x - z * 1.3, y - z * 0.3, 1], [x - z * 0.3, y + z * 0.1], [x + z * 0.4, y + z * 0.34], [x + z * 0.7, y + z, 1], [x - z * 1.3, y + z, 1]], col, { v: -0.36, tk: 0.6 });
      h.flat([[x - z * 0.1, y - z * 0.9, 1], [x + z * 0.36, y - z * 0.36], [x + z * 1.3, y - z * 0.1, 1], [x + z * 1.3, y - z * 1.2, 1]], col, { v: 0.45, tk: 0.6 });
    });
  };
  // Each is cut twice: once for behind the egg, and once for in front of it.
  const BEDS = {
    clump: (h, Q, front) => brood(h, Q, front, front ? 9 : 6, 46, [7.5, 11]),
    raft: (h, Q, front) => brood(h, Q, front, front ? 13 : 11, front ? 60 : 62, [5.6, 7.6]),
    strings(h, Q, front) {
      const w = Q.e.a.k === 'cane' ? 9 : 7.6,
        d = Q.seed % 2 ? 1 : -1;
      if (!front) {
        string(h, arc(0, -13, 46, 9, Math.PI * 1.02, Math.PI * 1.98), w, Q.two);
        string(h, arc(0, -7, 51, 9, Math.PI, TAU), w, Q.one);
      } else {
        string(h, arc(d * 2, -13, 46, 8, -0.04, Math.PI + 0.04), w, Q.two);
        string(h, arc(0, -7, 51, 9.5, 0, Math.PI), w, Q.one);
        string(h, arc(-d * 5, -3, 38, 7.5, d > 0 ? -0.1 : 0.5, d > 0 ? Math.PI - 0.5 : Math.PI + 0.1), w * 0.94, Q.one);
      }
    },
    // round a stalk, or two
    stem(h, Q, front) {
      if (front) return brood(h, Q, true, 7, 39, [6, 9]);
      const d = Q.seed % 2 ? 1 : -1,
        col = GREENS[Q.seed % 4];
      blade(h, -d * 34, 0, 62, -d * 16, 11, col, { v: -0.35 });
      blade(h, d * 40, 0, 68, d * 24, 11, col, { v: -0.25 });
      const q = blade(h, d * 30, 0, 106, d * 17, 12, col, { v: 0.15 });
      h.on(q, () => h.flat([[d * 30 - 9, 4, 1], [d * 31.5 + d * 2, -54], [d * 47, -108, 1], [d * 20, -108, 1]], col, { v: -0.3, cut: 0 }));
      spawn(h, Q, [[d * 43, -66, 6.8, Q.two], [d * 47, -55, 5.6, Q.one], [-d * 45, -38, 5.8, Q.one]]);
      brood(h, Q, false, 4, 36, [6, 8.5]);
    },
    weed(h, Q, front) {
      if (front) return brood(h, Q, true, 7, 40, [6, 9]);
      const d = Q.seed % 2 ? 1 : -1;
      for (const [x, tall, bend] of [[d * 40, 92, 10], [-d * 39, 60, 12]]) {
        const s = Math.sign(x);
        h.piece(band(curve([[x, 2], [x + s * bend * 0.3, -tall * 0.5], [x + s * bend, -tall]], false, 9), [4.4, 1.6]), '#3f6b4a', { lift: 1 });
        for (let i = 7; i >= 0; i--) {
          const u = i / 7;
          for (const e of [-1, 1])
            leaf(h, x + s * bend * u * u, -tall * u, 19 - 6 * u + 3 * hash(i, Q.seed), 5.6, (e > 0 ? -24 : 204) + 14 * (hash(i * 2 + e, Q.seed) - 0.5), i % 2 ? '#4f8a5a' : '#6d9c5c', { veins: 0, lift: 0.9, v: e > 0 ? 0.15 : -0.2 });
        }
      }
      brood(h, Q, false, 4, 34, [6, 8]);
    },
    // the edge of the leaf comes up on one side, as if it was going to be a boat
    leaf(h, Q, front) {
      const d = Q.seed % 2 ? 1 : -1,
        col = GREENS[Q.seed % 4],
        way = a => (d > 0 ? a : 180 - a);
      if (!front) {
        leaf(h, d * 22, -4, 58, 23, way(-41), col, { v: -0.25 });
        leaf(h, -d * 66, -3, 120, 25, way(2), col, { v: 0.15, veins: 5 });
      } else {
        h.piece([[-d * 61, -1, 1], [-d * 30, -6], [d * 8, -7], [d * 47, -4, 1], [d * 24, 5], [-d * 8, 10], [-d * 38, 8]], col, { v: 0.35, tex: 'sponge', tk: 0.8, lift: 1.8 });
        spawn(h, Q, [[-d * 45, -9, 6, Q.one], [-d * 36, -4, 8.8, Q.two], [-d * 23, 0, 6.8, Q.two], [d * 29, -3, 7.8, Q.one]]);
      }
    },
    // what fell off the trees last year
    litter(h, Q, front) {
      const r = rng(Q.seed * 3 + 1);
      if (!front) for (const [x, y, len, w, a] of [[-14, -7, 62, 20, -158], [16, -7, 60, 19, -24], [-28, 0, 88, 17, 3]]) leaf(h, x, y, len, w, a + (r() - 0.5) * 8, DRY[Math.floor(r() * 4)], { veins: 4, bent: 3 });
      else {
        leaf(h, 47, 4, 80, 13, 183, DRY[Q.seed % 4], { veins: 3, v: 0.2, bent: -2 });
        spawn(h, Q, [[-35, -7, 8.6, Q.one], [-24, -3, 6.8, Q.two], [36, -6, 7.8, Q.one]]);
      }
    },
    // somebody has thought about the sun
    shade(h, Q, front) {
      if (front) return brood(h, Q, true, 7, 39, [6, 9]);
      const d = Q.seed % 2 ? 1 : -1;
      leaf(h, d * 46, 1, 130, 42, d > 0 ? -116 : -64, GREENS[(Q.seed >> 2) % 4], { veins: 6, v: 0.1, lift: 2 });
      brood(h, Q, false, 4, 34, [6, 9]);
    },
    foam(h, Q, front) {
      const r = rng(Q.seed * 11 + (front ? 5 : 8)),
        n = front ? 13 : 9;
      Array.from({ length: n }, (_, i) => {
        const u = lerp(-1, 1, i / (n - 1));
        return [u * 51, (front ? 0 : -10) - (i % 2 ? 7 + 3 * r() : 0) - 3 * u * u, 8 + r() * 4.5 - 2 * Math.abs(u), r()];
      })
        .sort((a, b) => a[1] - b[1])
        .forEach(([x, y, z, k]) => {
          const col = mix('#ece5cd', Q.one, 0.1 + 0.1 * k),
            q = h.piece(ell(x, y, z, z * 0.96, k * 90, 11), col, { v: x < -14 ? -0.2 : 0.05, lift: 1.4, edge: 0.6, tex: 'chalk', tk: 0.4 });
          h.on(q, () => h.flat(ell(x + z * 0.5, y - z * 0.55, z * 0.95, z * 0.8, 20, 9), CREAM, { a: 0.75, tk: 0 }));
        });
    },
    // she carries hers
    back(h, Q, front) {
      const skin = mix(Q.A.skin, '#6b5a48', 0.35);
      if (!front) {
        const q = h.piece([[-58, -5], [-42, -16], [-4, -20], [40, -17], [58, -6], [40, 6], [-40, 7]], skin, { v: -0.1, tk: 0.8 });
        h.on(q, () => h.flat(ell(12, -14, 44, 9, 0, 14), skin, { v: 0.35 }));
      } else {
        const q = h.piece([[-57, -7, 1], [-30, -0.5], [2, 1], [32, -0.5], [57, -7, 1], [50, 7], [2, 12], [-48, 8]], skin, { v: 0.1, tk: 0.8 });
        h.on(q, () => h.flat([[-60, 0, 1], [-20, 7], [20, 9], [30, 16, 1], [-60, 16, 1]], skin, { v: -0.4 }));
      }
      const pits = front ? [[-37, 0.5], [-19, 4.5], [0, 5.5], [19, 4.5], [38, 0.5]] : [[-45, -10], [45, -10]];
      for (const [x, y] of pits) h.hole(ell(x, y, 7.8, 5.4, 0, 10), str(mix(skin, BLACK, 0.7)), null, { rim: skin });
      spawn(h, Q, pits.map(([x, y], i) => [x, y - 1.4, 4.8 + ((Q.seed >> i) % 3) * 0.5, i % 2 ? Q.one : Q.two]));
    },
    // the largest frog in the world moves stones about for this
    stones(h, Q, front) {
      const r = rng(Q.seed * 13 + 9),
        n = front ? 6 : 5;
      if (front) brood(h, Q, true, 3, 24, [5, 7]);
      for (let i = 0; i < n; i++) {
        const u = lerp(-1, 1, i / (n - 1)) * (front ? 0.92 : 0.8);
        stone(h, u * 52, front ? 4 - 9 * u * u : -10 + 2 * u * u, 10 + r() * 4.5, ['#7f8a88', '#99907c', '#6d7c7b', '#a59c88'][Math.floor(r() * 4)], r);
      }
    },
    mud(h, Q, front) {
      const r = rng(Q.seed * 17 + 3);
      if (!front) {
        const q = h.piece([[-60, -5], [-44, -15], [-8, -19], [36, -17], [60, -6], [44, 6], [-40, 7]], MUD, { v: 0.15, tk: 0.9, tex: 'sponge' });
        h.on(q, () => h.flat(ell(-4, -4, 47, 9, 0, 14), MUD, { v: -0.5, tex: 'sponge' }));
        return brood(h, Q, false, 3, 34, [5, 8]);
      }
      brood(h, Q, true, 5, 38, [6, 9]);
      const q = h.piece([[-59, -8, 1], [-46, 1], [-34, -1], [-22, 4], [-8, 1.5], [6, 5], [22, 1], [34, 3], [46, -1], [59, -8, 1], [50, 6], [20, 11], [-22, 11], [-50, 6]], MUD, { v: 0.2, tk: 0.9, tex: 'sponge' });
      h.on(q, () => h.flat([[-60, 3, 1], [-24, 8], [18, 9], [30, 16, 1], [-60, 16, 1]], MUD, { v: -0.3, tex: 'sponge' }));
      for (let i = 0; i < 6; i++) h.dab(lerp(-42, 40, i / 5) + r() * 5, 6 + r() * 2.5 - Math.abs(i - 2.5), 2.4 + r() * 2, 1.7 + r(), 0, MUD, { v: i % 2 ? 0.6 : -0.7 });
    }
  };

  /* ---------- the jelly ---------- */
  // Out of what is behind whoever lives in it, and what is in front of them.
  function eggBack(h, Q) {
    const one = paper(Q.one),
      two = paper(Q.two),
      r = rng(Q.seed + 17);
    h.flat(ell(-5, 0, Q.rx * 0.98, 7.5, 0, 14), '#06151b', { flat: 1, a: 0.34, tk: 0, cut: 0 });
    BEDS[Q.bed](h, Q, false);
    outskirts(h, Q, one);
    // the outer sheet, and a second one that has slipped towards the lamp
    const q = h.piece(ball(Q), one, { a: 0.94, v: -0.08, lift: 2.4, edge: 0.9, tex: 'sponge', tk: 0.7 });
    h.on(q, () => {
      h.flat(holed(ball(Q, 1.2), ball(Q, 0.95, 6, -7)), one, { v: -0.4, a: 0.8, tex: 'sponge' });
      h.flat(ball(Q, 0.86, 5, -7), mix(one, CREAM, 0.3), { a: 0.7, tex: 'chalk' });
      // what is a colour of its own on the parents
      for (const [p, d] of [[Q.A, 1], [Q.B, -1]]) {
        const id = p.s.a.id,
          col = PART[id],
          o = { a: 0.45 + 0.3 * p.s.a.k };
        if (!col || !p.s.a.k) continue;
        if (id === 'flanks') for (const s of [-1, 1]) h.flat(ell(s * Q.rx, Q.cy + 6, 14, 28, 0, 11), col, o);
        else if (id === 'lips') h.flat(hoop(Q, 0.98, 0.3 * d, 0.1 * d, 7), col, o);
        else if (id === 'hands') for (const [x, y] of [[-0.8, -0.5], [0.84, -0.42], [-0.72, 0.72], [0.7, 0.74]]) h.dab(x * Q.rx, Q.cy + y * Q.ry, 11, 10, 0, col, o);
        else h.flat(ell(d * Q.rx * 0.22, Q.cy + Q.ry * (id === 'throat' ? 0.78 : 1), Q.rx * 0.9, Q.ry * 0.46, 0, 14), col, o);
      }
    });
    Q.layers.forEach((k, i) => {
      const u = (i + 1) / (Q.layers.length + 1);
      h.piece(ball(Q, k, i ? -1 : 1.4, i ? 1 : -1.6), i % 2 ? mix(one, CREAM, 0.42) : mix(one, two, 0.4 + 0.6 * u), { a: 0.72, lift: 1, edge: 0.7, sa: 0.34, tex: 'chalk', tk: 0.5 });
    });
    // whatever the other parent had on its back is on the sheet further in
    const at = Q.layers.length ? Q.layers[Q.layers.length - 1] : 0.84;
    h.on(h.path(h.outline(ball(Q, at), { cut: 0 })), () =>
      MARKS[Q.B.s.p.id](h, Q, { r, at, lo: Q.win / at + 0.04, col: str(paper(mix(Q.B.mark, Q.ink, 0.25))), pale: str(mix(Q.B.light, CREAM, 0.4)), k: 0.45 + 0.4 * Q.B.s.p.k, a: 0.5 })
    );
    // the ring round the hole has the colour of somebody's eyes. In the hole it is light, and that is where somebody lives
    h.piece(ball(Q, Q.win * 1.075), mix(IRIS[Q.ring] || paper(Q.ring), Q.ink, 0.16), { lift: 0.9, edge: 0.6, tk: 0.4, cut: 0 });
    h.hole(
      ball(Q, Q.win),
      str(mix(two, CREAM, 0.66)),
      () => {
        h.flat(holed(ball(Q, Q.win * 1.2), ball(Q, Q.win * 0.9, 3, -4)), mix(two, CREAM, 0.3), { a: 0.8, tk: 0.3 });
        h.flat(ball(Q, Q.win, 0, 0), '#ffffff', { flat: 1, a: 0.04, tex: 'chalk' });
      },
      { deep: 2.2, sa: 0.34, cut: 0 }
    );
    if (Q.blood.includes('moss')) film(h, Q);
  }
  // Something green has moved in, and is no trouble.
  function film(h, Q) {
    const r = rng(Q.seed * 7 + 5),
      k = Q.blood[0] === 'moss' ? 1 : 0.7,
      top = i => Q.cy + Q.ry * (1 - 0.56 * k) + (i % 2 ? 2.5 : -2.5) + r() * 4;
    h.on(h.path(h.outline(ball(Q, 0.985), { cut: 0 })), () => {
      h.flat([[-60, 10, 1], ...Array.from({ length: 9 }, (_, i) => [-60 + i * 15, top(i)]), [60, 10, 1]], '#6f9440', { a: 0.5, tex: 'sponge', tk: 0.9 });
      h.flat([[-60, 10, 1], ...Array.from({ length: 7 }, (_, i) => [-60 + i * 20, top(i) + 14]), [60, 10, 1]], '#4f7a3c', { a: 0.5, tex: 'sponge', tk: 0.9 });
    });
  }
  // What sticks out of it.
  function outskirts(h, Q, one) {
    const r = rng(Q.seed * 3 + 41),
      pale = mix(one, CREAM, 0.42);
    if (Q.has('fringed')) h.piece(ball(Q, 1.11, 0, 0, 0.024), pale, { a: 0.55 + 0.2 * Q.has('fringed'), cut: 0, lift: 1.6, tex: 'chalk' });
    if (Q.has('hairy'))
      h.piece(
        many(
          ...Array.from({ length: 46 }, (_, i) => {
            const a = (i / 46) * TAU + r() * 0.06,
              k = 1.09 + r() * 0.1 * Q.has('hairy');
            return [rim(Q, a - 0.02, 0.96), rim(Q, a + 0.1, k), rim(Q, a + 0.03, 0.96)];
          })
        ),
        Q.deep,
        { raw: 1, lift: 1, edge: 0.4, tk: 0 }
      );
    if (Q.has('spiny'))
      h.piece(
        many(
          ...Array.from({ length: 26 }, (_, i) => {
            const a = ((i + r() * 0.5) / 26) * TAU,
              k = 1.06 + (0.03 + 0.06 * r()) * Q.has('spiny');
            return [rim(Q, a - 0.07, 0.96), rim(Q, a, k), rim(Q, a + 0.07, 0.96)];
          })
        ),
        pale,
        { raw: 1, lift: 1.4, edge: 0.6, tk: 0 }
      );
    if (Q.has('warty'))
      for (let i = 0, a = r() * TAU; i < 5 + 6 * Q.has('warty'); i++) {
        a += 0.24 + r() * r() * 1.5;
        const z = 3 + r() * 3.4;
        h.dab(...rim(Q, a), z, z, 0, one, { v: 0.2, lift: 1, edge: 0.6 });
      }
    // the end of the cord it was laid on
    if (Q.has('horned')) {
      const d = Q.seed % 2 ? 1 : -1,
        [x, y] = rim(Q, -Math.PI / 2 + d * 0.2, 0.97);
      h.piece(band([[x, y + 3], [x + d * 5, y - 9], [x + d * 13, y - 11], [x + d * 16, y - 4]], [7, 5.4, 4.4, 3]), pale, { lift: 1.6, tex: 'chalk' });
    }
  }
  function eggFront(h, Q) {
    const one = paper(Q.one),
      p = Q.A.s.p,
      r = rng(Q.seed + 29),
      ring = h.path(h.outline(holed(ball(Q, 0.995), ball(Q, Q.win * 1.09)), { cut: 0 }));
    ring.rule = 'evenodd';
    h.on(ring, () => {
      MARKS[p.id](h, Q, { r: rng(Q.seed * 5 + 77), at: 0.985, lo: Q.win + 0.08, col: str(paper(mix(Q.A.mark, Q.ink, 0.3))), pale: str(mix(Q.A.light, CREAM, 0.45)), k: 0.5 + 0.5 * p.k, a: 0.72 + 0.24 * p.k });
      if (Q.has('wrinkled'))
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + r() * 0.4,
            k = 0.8 + r() * 0.12;
          h.slit([0, 1, 2, 3].map(j => rim(Q, a + j * 0.13, k + Math.sin((j / 3) * Math.PI) * 0.035)), 2.2, str(one), -0.8);
        }
    });
    if (Q.has('warty'))
      for (const [rr, a, s] of scatter(r, 9, Q.win + 0.14, 0.88, 0.27)) h.dab(...onAt(Q, 1, rr, a), 2.8 + s * 2, 2.6 + s * 2, 0, one, { v: 0.3, lift: 0.9, edge: 0.6 });
    if (Q.blood.includes('frost')) frost(h, Q);
    // one more sheet, over whoever it is, and one bend in it where the light falls: a plane, and not a spot
    h.piece(ball(Q, 0.9, -2, 2), mix(one, CREAM, 0.72), { a: 0.13, lift: 0, edge: 0.6, tk: 0.5, tex: 'chalk' });
    h.on(ring, () => {
      h.flat([rim(Q, -1.5, 0.97).concat(1), rim(Q, -1.1, 0.95), rim(Q, -0.7, 0.95), rim(Q, -0.28, 0.97).concat(1), rim(Q, -0.5, 0.82), rim(Q, -0.85, 0.77), rim(Q, -1.2, 0.83)], CREAM, { a: 0.66, tk: 0.3, tex: 'chalk' });
      if (Q.has('smooth')) h.flat([rim(Q, -0.18, 0.93).concat(1), rim(Q, 0, 0.94), rim(Q, 0.2, 0.92).concat(1), rim(Q, 0.02, 0.84)], CREAM, { a: 0.6, tk: 0 });
    });
    // as many bubbles as it is rare
    for (let i = 0; i < Q.air; i++) {
      const a = -Math.PI / 2 + (i - (Q.air - 1) / 2) * 0.24 + 0.62 * (Q.seed % 2 ? -1 : 1),
        z = 1.9 + ((i * 7 + Q.seed) % 4) * 0.45;
      h.piece(ell(...rim(Q, a, 0.85 - (i % 2) * 0.07), z, z, 0, 9), mix(one, '#eef4e4', 0.7), { a: 0.86, lift: 0.7, edge: 0.6, sa: 0.34, tk: 0, cut: 0 });
    }
    // and the hoop that holds the sheets together, wider here and narrower there
    const out = ball(Q, 1.012, 0, 0, 0, 40),
      inn = ball(Q, 1, 0, 0, 0, 40).map(([x, y], i) => {
        const k = 1 - (0.032 + 0.018 * Math.sin(i * 0.9 + Q.p2) + 0.008 * Math.sin(i * 2.3));
        return [x * k, Q.cy + (y - Q.cy) * k];
      });
    h.piece(holed(out, inn), mix(one, CREAM, 0.6), { lift: 0.9, edge: 0.7, sa: 0.4, tex: 'chalk', tk: 0.4, cut: 0 });
    if (Q.has('mossy') || Q.blood.includes('moss')) sprouts(h, Q);
    BEDS[Q.bed](h, Q, true);
  }
  // Ferns of ice, from the edge inwards.
  function frost(h, Q) {
    const r = rng(Q.seed * 9 + 2),
      k = Q.blood[0] === 'frost' ? 1 : 0.65,
      n = Math.round(4 + 4 * k),
      ferns = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 0.86 + (i / (n - 1)) * Math.PI * 1.12 + (r() - 0.5) * 0.12,
        len = (13 + r() * 9) * (0.7 + 0.4 * k),
        [x, y] = rim(Q, a, 0.99),
        b = a + Math.PI + (r() - 0.5) * 0.5,
        at = (u, v) => [x + Math.cos(b) * u - Math.sin(b) * v, y + Math.sin(b) * u + Math.cos(b) * v];
      ferns.push([at(-1, -1.5), at(len, 0), at(-1, 1.5)]);
      for (let j = 1; j < 4; j++)
        for (const s of [-1, 1]) {
          const u = (j / 4) * len,
            w = (1 - j / 4.8) * len * 0.44;
          ferns.push([at(u - 1.3, 0), at(u + 0.58 * w, s * w), at(u + 1.3, 0)]);
        }
    }
    const q = h.path(h.outline(ball(Q, 0.985), { cut: 0 }));
    h.on(q, () => {
      h.flat(holed(ball(Q, 1.2), ball(Q, 0.93, 2, 4)), '#dfeef0', { a: 0.4 + 0.2 * k, tk: 0.3 });
      h.piece(many(...ferns), '#eef5f1', { raw: 1, lift: 0.9, edge: 0, tk: 0, v: 0.1, sa: 0.4 });
    });
  }
  // Two leaves at a time.
  function sprouts(h, Q) {
    const r = rng(Q.seed * 19 + 1),
      n = Math.round(2 + 2 * Q.has('mossy') + (Q.blood.includes('moss') ? 1 : 0) + (Q.blood[0] === 'moss' ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const a = [-2.35, -0.72, -1.95, 2.75, 0.32, -2.8][i] + (r() - 0.5) * 0.24,
        z = 8.6 + r() * 3.4,
        b = (a * 0.55 - 0.45 * Math.PI * 0.9) / RAD;
      for (const s of [-36, 36]) leaf(h, ...rim(Q, a, 0.99), z, z * 0.46, b + s, i % 2 ? '#6f9a41' : '#8aae4c', { veins: 0, lift: 1, v: s > 0 ? 0.3 : 0 });
    }
  }

  /* ---------- cut once ---------- */
  const BOX = { x: -80, y: -122, w: 160, h: 142 },
    PARTS = {
      back: eggBack,
      front: eggFront,
      over: (h, Q) => BEDS[Q.bed](h, Q, false),
      under: (h, Q) => BEDS[Q.bed](h, Q, true),
      // the same egg with all the colour gone out of it: three sheets of tracing paper and the hoop
      glass(h, Q) {
        h.piece(ball(Q), '#cfe3d6', { a: 0.3, lift: 1.8, edge: 0.8, tex: 'chalk' });
        h.piece(ball(Q, 0.84, 4, -5), '#eaf3e2', { a: 0.26, lift: 0.8, edge: 0.6, sa: 0.2, tex: 'chalk' });
        h.piece(holed(ball(Q, 1.012, 0, 0, 0, 40), ball(Q, 0.955, 0, 0, 0, 40)), '#e6efdc', { lift: 0.9, edge: 0.7, sa: 0.4, tex: 'chalk', tk: 0.4, cut: 0 });
      }
    },
    SIZES = [32, 40, 50, 64, 80, 100, 128, 160, 200, 256, 320, 400, 512, 640];
  const kept = TE.lost.keep(new Map());
  let turn = 0;
  // Something cut on a canvas of its own. box: [left, top, wide, high] in units, k: dots to a unit, dpr: dots to a CSS pixel
  function cut(key, box, k, dpr, fn, many = 60) {
    let s = kept.get(key);
    if (!s) {
      if (kept.size > many) for (const [n] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, many >> 1)) kept.delete(n);
      const cv = canvas(box[2] * k, box[3] * k),
        c = cv.getContext('2d'),
        u = k / dpr; // CSS pixels to a unit
      c.scale(dpr, dpr);
      const h = new Hand(c, u * 100);
      fn(h.at(-box[0] * u, -box[1] * u, u, 0));
      kept.set(key, (s = { cv, key }));
    }
    s.used = ++turn;
    return s;
  }
  P.scissors = { making, Hand, ell, band, many, holed, canvas, css, tone, mix, hash, rng }; // for whoever else cuts while the game runs (paper-acts2.js)
  // The light of the hour lies on it as it does on everything else (light.js): a veil, and the grain stays.
  const lit = (s, z, side = 1, far = 0) => (z ? TE.light.lit(s.key, s.cv, z, side, 0, { paper: far }) : s.cv);
  const eggPart = (Q, part, dots, dpr, o) => {
    const step = SIZES.find(v => v >= dots * 0.99) || 640;
    return lit(cut('egg ' + Q.id + part + '@' + step, [BOX.x, BOX.y, BOX.w, BOX.h], step / 100, dpr, h => PARTS[part](Object.assign(h, { seed: Q.seed % 9973 }), Q), 80), o.z, o.side);
  };

  /* ---------- whoever is inside ---------- */
  // It is dark, and lies in the hole. It turns over, and the lamp does not: its shadow and its edge are cut for every way it lies.
  const LIVE = { cut: 0, tk: 0.3, tex: 'sponge' },
    dark = Q => Q.paperBody || (Q.paperBody = str(mix(Q.body, '#101c20', 0.34)));
  function swims(Q, t, stir) {
    const s = t / lerp(3.4, 5.6, (Q.seed % 97) / 97) + (Q.seed % 53),
      n = Math.floor(s),
      go = clamp((s - n) / 0.16),
      way = Q.seed % 2 ? 1 : -1;
    return { a: way * 1.15 * (n + eOut(go)) + Q.seed, wag: Math.sin(go * Math.PI) + stir, way };
  }
  function inside(h, Q, t, k, o) {
    const T = TE.eggs.STAGE,
      w = Q.w * Q.big;
    if (k < T.split) {
      // it lies at the bottom, and rolls about a little: in the very middle of a round window it would only look like an eye
      const b = Math.sin(t * 0.8 + Q.seed) * 0.34 + (o.stir || 0) * Math.sin(t * 9) * 0.5;
      return divide(h, Q, Math.sin(b) * w * 0.56, Q.wy + Math.cos(b) * w * 0.56, k / T.split, w, b);
    }
    if (k >= T.sit) return froglet(h, Q, w, t, k, o);
    // what is over the edge of the hole is under the sheets
    h.on(h.path(ball(Q, Q.win * 1.04).map(p => h.to(p))), () => tadpole(h, Q, w, t, k, o));
  }
  // One, two, four, eight, and then nobody can count them. Dark on top, pale underneath.
  function divide(h, Q, x, y, k, w, tilt) {
    const z = w * (0.33 + 0.03 * k),
      n = Math.min(4, Math.floor(k * 5)),
      g = h.at(x, y, z, (-tilt * 0.8) / RAD, { seed: 5 }),
      q = g.piece(ell(0, 0, 1, 1, 0, 16), mix('#e6d8ab', Q.two, 0.12), { ...LIVE, lift: 1.6, edge: 0.6 });
    g.on(q, () => {
      g.flat([[-1.3, 0.1, 1], [-0.4, 0.34], [0.5, 0.3], [1.3, -0.02, 1], [1.3, -1.4, 1], [-1.3, -1.4, 1]], dark(Q), LIVE);
      g.flat([[0.05, -1.2, 1], [0.4, -0.5], [1.3, -0.4, 1], [1.3, -1.4, 1]], dark(Q), { ...LIVE, v: 0.5 });
    });
    if (n > 0) g.slit([[-0.02, -1], [0.1, 0], [0, 1]], 0.15);
    if (n > 1) g.slit([[-1, 0.02], [0, 0.26], [1, 0]], 0.13);
    if (n > 2) for (const d of [-1, 1]) g.slit([[d * 0.24, -0.96], [d * 0.6, 0.1], [d * 0.24, 0.96]], 0.11);
    if (n > 3) for (const d of [-0.5, 0.5]) g.slit([[-0.88, d * 0.8], [0, d * 1.2 + 0.1], [0.88, d * 0.8]], 0.1);
  }
  // It lies along the wall of its room, and that is round, so it is bent: from its nose to the end of its tail [x, y, half of the fin, half of the rest].
  const SPINE = 9;
  function tadpole(h, Q, w, t, k, o) {
    const T = TE.eggs.STAGE,
      young = ramp(k, T.split, T.comma), // from a comma
      legs = ramp(k, T.hind, T.hind + 0.09),
      arms = ramp(k, T.fore, T.fore + 0.07),
      less = ramp(k, T.fore + 0.04, T.sit), // the tail goes last
      { a, wag, way } = swims(Q, t, o.stir || 0),
      R = w * lerp(0.47, 0.36, legs),
      z = w * lerp(0.25, lerp(0.31, 0.38, ramp(k, T.comma, T.fore)), young),
      L = lerp(1.1, 3.0, soft(young)) * (1 - 0.72 * less),
      amp = (0.05 + 0.3 * wag) * (o.calm ? 0.4 : 1),
      g = h.at(0, Q.wy, 1, a / RAD, { flip: way < 0, seed: 7 }),
      side = [[], [], [], []],
      dim = mix(dark(Q), CREAM, 0.4);
    for (let i = 0; i < SPINE; i++) {
      const s = i / (SPINE - 1),
        b = -s * L,
        d = R + Math.sin(t * 21 - s * 5) * amp * s * s * R * 1.5,
        x = Math.cos(b),
        y = Math.sin(b),
        end = i === SPINE - 1 ? 1 : 0;
      [z * lerp(0.72, 1, young) * Math.pow(Math.sin(Math.PI * clamp(0.24 + 0.76 * s)), 0.7) * (1 - 0.4 * less), z * (s < 0.72 ? lerp(0.86, 0.18, s / 0.72) : lerp(0.18, 0, (s - 0.72) / 0.28))].forEach((v, j) => {
        side[j * 2].push([x * (d + v), y * (d + v), end]);
        if (!end) side[j * 2 + 1].unshift([x * (d - v), y * (d - v)]);
      });
    }
    // the fin one can see through, and then the strip down the middle of it that does the work
    if (young > 0.4) g.piece([...side[0], ...side[1]], dim, { ...LIVE, a: 0.6, lift: 1.1, edge: 0.4, sa: 0.3 });
    if (legs) {
      // legs, one pair at a time
      const [hx, hy, b] = [Math.cos(-0.36) * R, Math.sin(-0.36) * R, -0.5],
        [u, v] = [Math.cos(b), Math.sin(b)],
        kick = 1 + 0.3 * Math.sin(t * 10.5) * Math.min(1, wag),
        at = (d, x, y) => [hx + u * d * z * x, hy + v * d * z * x - u * z * y];
      g.piece(
        many(
          ...[-1, 1].map(d =>
            band(curve([at(d, 0.4, 0), at(d, 0.6 + 0.8 * legs, 0.5 * legs), at(d, 0.7 + 0.42 * legs * kick, 1.05 * legs), at(d, 0.9 + 0.75 * legs * kick, 1.42 * legs)], false, 2), [z * 0.52, z * 0.46, z * 0.3, z * 0.36], 1)
          )
        ),
        dark(Q),
        { ...LIVE, lift: 1, edge: 0.5, v: 0.1 }
      );
    }
    g.piece([...side[2], ...side[3]], dark(Q), { ...LIVE, lift: 1.2, edge: 0.5 });
    const f = g.at(R, 0, z, 0, { seed: 9 });
    if (arms)
      f.piece(
        many(...[-1, 1].map(d => band(curve([[d * 0.6, 0.1], [d * (0.6 + 0.68 * arms), 0.1 + 0.42 * arms], [d * (0.62 + 0.56 * arms), 0.1 + 0.98 * arms]], false, 0.2), [0.4, 0.32, 0.4], 1))),
        dark(Q),
        { ...LIVE, lift: 1, edge: 0.5, v: 0.1 }
      );
    // the front of it, facing the way it is going
    const q = f.piece(ell(0, 0.12, lerp(0.86, 0.98, young), lerp(0.9, 1.22, young), 0, 16), dark(Q), { ...LIVE, lift: 1.2, edge: 0.6, v: 0.05 });
    f.on(q, () => f.flat(ell(0.42 * lampSide(f), 0.1, 0.42, 0.9, -7, 11), Q.back, { ...LIVE, a: 0.8 }));
    if (young > 0.55) {
      const e = ramp(young, 0.55, 1);
      for (const d of [-1, 1]) {
        f.flat(ell(d * 0.52, 0.62, 0.29 * e, 0.29 * e, 0, 10), mix(IRIS[Q.L.eye.iris] || Q.L.eye.iris, '#e2d29a', 0.36), { ...LIVE, tk: 0 });
        f.flat(ell(d * 0.52, 0.69, 0.17 * e, 0.2 * e, 0, 8), BLACK, { ...LIVE, flat: 1, tk: 0 });
      }
    }
  }
  // On which side of something that has turned the lamp is: 1 to its right, -1 to its left
  const lampSide = h => (h.m[0] * 0.68 - h.m[1] * 0.73 >= 0 ? 1 : -1);
  // The whole of it, seen through the jelly, which has made everything the same colour. It is cut out of the frog it is going to be.
  const looks = v => Math.round(v * 2) / 2;
  function froglet(h, Q, w, t, k, o) {
    const m = P.room(Q.child),
      T = TE.eggs.STAGE,
      z = Math.min((w * 1.72) / m.w, (w * 1.46) / m.h), // it fills its room by now
      up = soft(ramp(k, T.sit, T.sit + 0.04)),
      { wag } = swims(Q, t, o.stir || 0),
      breath = Math.sin(t * 2.1 + Q.seed) * 0.02,
      tail = 1 - ramp(k, T.sit, 0.985),
      see = o.clear || 0,
      c = h.c,
      [x, y] = h.to([0, Q.wy + w * 0.08]),
      u = h.k * z * lerp(0.8, 1, up),
      awake = o.ripe || k >= 0.999,
      shut = o.lid !== undefined ? o.lid : !awake ? 1 : Math.sin(t * 1.3 + Q.seed) > 0.982 || Math.sin(t * 0.83 + Q.seed) > 0.992 ? 1 : 0,
      turned = Math.sin(t * 9) * 0.05 * Math.min(1, wag) * (o.calm ? 0.3 : 1) + (1 - up) * 0.9;
    c.save();
    c.translate(x, y);
    c.rotate(turned);
    c.scale(1 + breath, 1 - breath);
    // what is left of the tail
    if (tail > 0.05) {
      const g = new Hand(c, h.px, 4).at(0, 0, u),
        d = Q.seed % 2 ? 1 : -1,
        v = m.h / 2;
      g.piece(band(curve([[d * 14, v - 14], [d * (30 + 20 * tail), v - 9], [d * (40 + 26 * tail), v - 24]], false, 6), [15 * tail + 4, 9 * tail + 3, 2]), dark(Q), { ...LIVE, lift: 1 });
    }
    const size = u * 100,
      dpr = o.dpr || 2,
      px = Math.max(24, Math.ceil((size * dpr) / 8) * 8),
      look = o.look || { x: 0, y: -0.1 },
      s = shade(Q, px, dpr, looks(look.x), looks(look.y), Math.round(shut * 2) / 2),
      f = size / 100;
    const put = cv => c.drawImage(cv, (-m.x - 90) * f, (-m.y - 130) * f, 180 * f, 180 * f);
    if (see < 1) put(s);
    if (see > 0) {
      c.globalAlpha *= see;
      TE.toads.drawToad(c, Q.child, -m.x * f, -m.y * f, size, { blink: o.lid === undefined ? 1 : o.lid, look: o.look, whole: 1 }, dpr, o.z || '', o.side || 1);
    }
    c.restore();
  }
  const shades = TE.lost.keep(new Map());
  function shade(Q, px, dpr, x, y, lid) {
    const key = [Q.child, dark(Q), px, x, y, lid].join(),
      had = shades.get(key);
    if (had) return had;
    if (shades.size > 40) shades.clear();
    const cv = canvas(px * 1.8, px * 1.8),
      c = cv.getContext('2d');
    c.scale(dpr, dpr);
    TE.toads.drawToad(c, Q.child, (px * 0.9) / dpr, (px * 1.3) / dpr, px / dpr, { blink: lid, look: { x, y }, whole: 1 }, dpr, '', 1);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = css(hex(dark(Q)), 0.6);
    c.fillRect(0, 0, cv.width, cv.height);
    shades.set(key, cv);
    return cv;
  }

  /* ---------- what moves in the jelly ---------- */
  // The two things in its blood. behind: under whoever is inside. m: how much of it, about 1.
  const rnd = n => {
      const s = Math.sin(n * 127.1) * 43758.5453;
      return s - Math.floor(s);
    },
    bare = { cut: 0, tk: 0 },
    // what shines is a sheet as well, and it gets wider by a step at a time
    beat = (t, n = 3) => Math.round((Math.sin(t) * 0.5 + 0.5) * n) / n;
  const BLOOD = {
    // warm in the middle, and now and then a spark goes up
    ember(h, Q, t, m, behind) {
      if (behind) {
        const k = 1 + 0.07 * beat(t * 2.3);
        h.flat(ball(Q, Q.win * 0.97 * k, 0, 2), '#e08a45', { ...bare, a: Math.min(0.62, 0.42 * m) });
        return h.flat(ball(Q, Q.win * 0.68 * k, 1, 3), '#eeb25c', { ...bare, a: Math.min(0.66, 0.46 * m) });
      }
      for (let i = 0; i < 5; i++) {
        const s = (t * 0.22 + i * 0.2 + rnd(Q.seed + i)) % 1,
          z = 2.7 * Math.sin(s * Math.PI) * m;
        if (z > 0.4)
          h.at((rnd(Q.seed * 3 + i) - 0.5) * Q.rx * 1.3 + Math.sin(t * 1.4 + i) * 2, lerp(Q.cy + Q.ry * 0.72, Q.cy - Q.ry * 0.74, s), 1, (i * 50 + Math.floor(t * 6) * 40) % 360).piece([[-z, 0, 1], [0, -z * 0.62, 1], [z, 0, 1], [0, z * 0.62, 1]], i % 2 ? '#e8803c' : '#f0b256', { raw: 1, tk: 0, lift: 0.8, edge: 0 });
      }
    },
    // a sliver of light that goes round the inside once in a while
    moon(h, Q, t, m, behind) {
      if (!behind) return;
      const r = Q.w * 1.36,
        g = h.at(0, Q.cy, 1, (t * 0.09 + Q.seed) / RAD, { seed: 3 }),
        pts = [...arc(0, 0, r, r, -1.12, 1.12, 9), ...arc(-r * 0.36, 0, r * 1.16, r * 1.06, 0.98, -0.98, 7)];
      pts[0][2] = pts[9][2] = 1;
      g.piece(pts, '#efe7bd', { cut: 0, tk: 0.3, tex: 'chalk', a: Math.min(0.98, 0.82 * m), lift: 1.4, edge: 0.6, sa: 0.44 });
    },
    // it is only weather
    storm(h, Q, t, m, behind) {
      const s = t / 2.7 + rnd(Q.seed),
        n = Math.floor(s),
        f = (s - n) * 2.7,
        hit = !Q.calm && f < 0.3 && rnd(n + Q.seed) < 0.75 * m ? (f < 0.07 || (f > 0.12 && f < 0.2) ? 1 : 0.35) : 0,
        top = Q.cy - Q.ry * 0.68;
      if (behind) return void (hit && h.flat(ball(Q, 0.98), '#e4e6ea', { ...bare, a: 0.62 * hit }));
      const x = Math.sin(t * 0.5) * 1.6,
        q = h.piece(
          many(ell(x - 14, top + 1, 8.6, 6.4, 0, 10), ell(x - 4, top - 4, 9.4, 8.4, 0, 11), ell(x + 7, top - 1.6, 8.2, 7, 0, 10), ell(x + 16, top + 2, 7, 5, 0, 10), ell(x + 1, top + 3, 18, 4, 0, 12)),
          hit > 0.5 ? '#c5cfe0' : '#66789a',
          { cut: 0, seed: 11, tex: 'sponge', tk: 0.7, a: Math.min(1, 0.76 + 0.24 * m) }
        );
      h.on(q, () => h.flat([[-24 + x, top + 1, 1], [-6 + x, top + 1], [2 + x, top - 2], [12 + x, top + 2], [24 + x, top + 9, 1], [-24 + x, top + 9, 1]], '#66789a', { cut: 0, tk: 0, v: -0.5 }));
      if (!hit) return;
      let px = (rnd(n * 3 + Q.seed) - 0.5) * 22,
        py = top + 4;
      const l = [[px, py]];
      for (let i = 0; i < 4; i++) l.push([(px += (rnd(n * 7 + i) - 0.5) * 17), (py += Q.ry * 0.29)]);
      h.piece(band(l, [5, 3.6, 3, 2, 0.4]), '#f3e6a2', { raw: 1, tk: 0, a: hit });
    },
    // it has caught the light, just there
    frost(h, Q, t, m, behind) {
      if (behind) return;
      const s = t / 1.9 + rnd(Q.seed),
        n = Math.floor(s),
        f = s - n;
      if (f < 0.42) star(h, ...rim(Q, Math.PI * (0.9 + 1.05 * rnd(n + Q.seed)), 0.84), 8.6 * m * [0.5, 1, 0.84, 0.4][Math.floor((f / 0.42) * 4)], '#f7f8ee', { lift: 1, sa: 0.4 });
    },
    // the good stuff, settling
    gold(h, Q, t, m, behind) {
      for (let i = 0; i < (behind ? 7 : 6); i++) {
        const j = i + (behind ? 20 : 0),
          a = rnd(Q.seed + j) * TAU + t * (0.05 + 0.05 * rnd(j)),
          d = 0.66 + 0.22 * rnd(Q.seed * 3 + j),
          x = Math.cos(a) * Q.rx * d,
          y = Q.cy + Math.sin(a) * Q.ry * d + Math.sin(t * 0.9 + j) * 1.6,
          z = (2.6 + 2.4 * rnd(j * 5)) * m,
          w = z * Math.max(0.16, Math.abs(Math.sin(t * (0.9 + rnd(j)) + j * 2))); // they turn, and one sees the side of them
        h.piece([[x, y - z, 1], [x + w * 0.8, y, 1], [x, y + z, 1], [x - w * 0.8, y, 1]], '#efb137', { raw: 1, tk: 0, v: behind ? -0.3 : 0.35, lift: 0.8, edge: behind ? 0 : 0.4 });
      }
    },
    moss() {}
  };

  /* ---------- all of it ---------- */
  // As TE.eggs.draw is asked, and with the same answers (eggs.js).
  P.egg = function (c, e, x, y, size, o = {}) {
    if (!P.on) return false;
    if (!(size > 0)) return true;
    const Q = TE.eggs.plan(e),
      t = o.t || 0,
      k = clamp(o.ripe ? 1 : o.k === undefined ? 1 - e.left / Math.max(1, e.secs) : o.k),
      m = c.getTransform(),
      dpr = o.dpr || Math.hypot(m.a, m.b) || 1,
      u = size / 100,
      q = clamp(o.squash || 0, -1, 1),
      see = o.clear || 0,
      dots = size * dpr;
    Q.calm = !!o.calm;
    c.save();
    c.translate(x, y);
    if (o.lean) c.rotate(o.lean);
    if (q) c.scale(1 + q * 0.2, 1 - q * 0.22);
    const ga = c.globalAlpha,
      stamp = (part, a) => {
        if (a <= 0) return;
        c.globalAlpha = ga * a;
        c.drawImage(eggPart(Q, part, dots, dpr, o), BOX.x * u, BOX.y * u, BOX.w * u, BOX.h * u);
        c.globalAlpha = ga;
      },
      h = new Hand(c, size, Q.seed % 9973).at(0, 0, u),
      blood = behind => {
        if (see < 0.8) Q.blood.forEach((b, i) => b && BLOOD[b](h, Q, t, i ? 0.62 * Q.strong : Q.strong, behind));
      };
    if (see) stamp('over', 1);
    // the colour goes out of it a sheet at a time
    stamp('back', 1 - see);
    if (see) stamp('glass', see);
    blood(true);
    inside(h, Q, t, k, { ...o, dpr });
    blood(false);
    stamp('front', 1 - see);
    if (see) stamp('under', 1);
    c.restore();
    return true;
  };
  P.bed = function (c, e, x, y, size, front, o = {}) {
    if (!P.on) return false;
    const m = c.getTransform(),
      dpr = o.dpr || Math.hypot(m.a, m.b) || 1,
      u = size / 100;
    c.drawImage(eggPart(TE.eggs.plan(e), front ? 'under' : 'over', size * dpr, dpr, o), x + BOX.x * u, y + BOX.y * u, BOX.w * u, BOX.h * u);
    return true;
  };
  // How much room somebody takes up, by the name they are drawn by: { w, h, x, y }, the middle of it from where they sit. 100 = their size.
  // The old look measures its own picture. One out of a file must not be read, so here it stands in the table of whoever was cut. (That is somebody at their
  // full size, as with 'whole' in their pose.)
  const rooms = new Map();
  P.room = function (name) {
    let m = rooms.get(name);
    if (m) return m;
    const { casts } = TE.sheetTable,
      A = casts[name] || casts[TE.toads.LOOKS[name].base],
      [l, t, r, b] = A.box;
    rooms.set(name, (m = { w: r - l, h: b - t, x: (l + r) / 2, y: (t + b) / 2 }));
    return m;
  };

  /* ---------- the nest ---------- */
  // 100 = how tall an egg in it is. Grass, gone round a few times: first a strip that holds it together, and then blade after blade, each its own way.
  const GRASS = ['#8f9a45', '#b5a357', '#6c7e3c', '#c6b572', '#a08c48'],
    RIM = [-90, -40, 180, 68];
  function wreath(h, front) {
    const r = rng(front ? 71 : 23),
      a0 = front ? 0 : Math.PI,
      n = front ? 30 : 22,
      at = (a, d, k) => [Math.cos(a) * (63 + d * 0.6 + k), -4 + Math.sin(a) * (15 + d * 0.3 + k * 0.3) + d * 0.5 - k * 0.5];
    if (!front) {
      // the hollow
      const q = h.piece(ell(0, -3, 62, 15, 0, 18), '#5a5630', { v: -0.2, tex: 'sponge', tk: 0.9 });
      h.on(q, () => h.flat(ell(7, -6, 50, 10, 0, 16), '#5a5630', { v: 0.24, tex: 'sponge' }));
    }
    h.piece(band(arc(0, -4, 62, 15, a0 - 0.14, a0 + Math.PI + 0.14, 14), [9, 13, 15, 13, 9]), '#6b6c35', { v: front ? -0.35 : -0.5, tex: 'sponge', tk: 0.9, lift: 2.2 });
    for (let i = 0; i < n; i++) {
      const a = a0 + (((i * 7) % n) + r() * 0.8) * (Math.PI / n),
        d = (r() - 0.5) * 11,
        way = r() < 0.5 ? 1 : -1,
        len = 0.26 + r() * 0.26,
        out = r() < 0.24 ? 6 + r() * 7 : 0,
        w = 2.6 + r() * 1.8,
        lamp = Math.cos(a) * 0.4 + (d < 0 ? 0.2 : -0.15);
      h.piece(band(curve([at(a, d, 0), at(a + way * len * 0.5, d, 2.4), at(a + way * len, d * 0.6, 1 + out)], false, 5), [w * 0.4, w, w * 0.84, 0.3]), GRASS[Math.floor(r() * 5)], { v: clamp(lamp + (r() - 0.5) * 0.4, -0.7, 0.6), tex: 'sponge', tk: 0.7, lift: 0.9 + r() * 0.6, edge: 0.5, cut: 0 });
    }
    if (!front) return;
    for (const [x, y, s] of [[-50, 1, 1], [42, 5, 2]])
      for (let i = 0; i < 5; i++) h.dab(x + (i - 2) * 4.2, y + (i % 2) * 2.4 - 1, 3.6 + hash(i, s) * 1.6, 3 + hash(i, s + 4), 0, '#6c8f3e', { v: (i - 2) * 0.2, lift: 0.9, edge: 0.5, tex: 'sponge', tk: 0.8 });
    leaf(h, 20, 9, 24, 8, 8, '#a5753e', { veins: 0, lift: 1.1, v: 0.1 });
  }
  // For stamp() in nest.js: a leaf of the pond, or one half of the grass.
  P.place = function (c, id, x, y, z) {
    if (!P.on) return false;
    const V = TE.scene;
    if (id.slice(0, 3) === 'pad') {
      TE.paperPond.pad(c, x, y, z * 0.86, { notch: [0.5, 2.3, -2.4][+id[3]], z: 'near' });
      return true;
    }
    const size = Math.ceil(z / 4) * 4,
      u = z / 100,
      s = cut('wreath ' + id + '@' + size * V.dpr, RIM, (size * V.dpr) / 100, V.dpr, h => wreath(h, id === 'front'));
    c.drawImage(lit(s, 'hero'), x + RIM[0] * u, y + RIM[1] * u, RIM[2] * u, RIM[3] * u);
    // the stick with the word on it is stuck in here, and whoever sits in front of the nest sits in front of that as well
    const q = id === 'front' && poles.find(q => Math.abs(q.x - x) < 2 && V.t - q.t < 0.2);
    if (q) {
      const h = new Hand(c, Math.max(60, q.z * 3), 4);
      h.piece(band([[x + z * 0.36, y - z * 0.06], [x + z * 0.36 + (q.to - z * 0.36) * 0.5 + 0.7, (y + q.y) / 2], [x + q.to, q.y - q.z * 0.8]], [q.z * 0.13, q.z * 0.17]), '#8a6a42', { tk: 0.4, lift: 1.2, edge: 0.4, cut: 0 });
    }
    return true;
  };
  const poles = [];

  const glows = TE.lost.keep(new Map()),
    sheen = (c, x, y, R, b) => {
      const h = new Hand(c, 100, 3);
      [[1.12, 0.36, 0.17, 0.42, 26, 3], [0.82, 0.27, 0.2, 0.42, 22, 5], [0.62, 0.62, 0.17, 0.02, 20, 9], [0.5, 0.5, 0.2, 0, 17, 11]].forEach(([rx, ry, much, low, n, s]) => {
        c.globalAlpha = Math.min(1, b * much * 2.1);
        h.fill(Array.from({ length: n }, (_, i) => {
          const t = ((i + (hash(i, s) - 0.5) * 0.4) / n) * TAU,
            q = 1 + (hash(i, s + 40) - 0.5) * 0.06;
          return [x + Math.cos(t) * R * rx * q, y + low * R + Math.sin(t) * R * ry * q];
        }), low > 0.1 ? '#f2dc9c' : '#f6e9b8');
      });
    };
  // Light is a sheet or two as well. It lies on the leaf and on the water, and a little of it stands behind the egg. By steps, or one would see it breathe.
  P.glow = function (c, x, y, r, a) {
    if (!P.on) return false;
    const V = TE.scene,
      k = c.globalAlpha,
      b = Math.round(Math.min(1, a) * 12) / 12,
      R = Math.round(r / 3) * 3;
    if (b <= 0.02) return true;
    if (R > 96 || V.seen < 1) sheen(c, x, y, R, V.seen * b);
    else {
      // The small one of a box stands still, so it is painted once for each strength: four sheets one can see through are dear to lay down every time.
      const d = V.dpr,
        w = Math.ceil(R * 1.2 * d),
        h = Math.ceil(R * 0.68 * d),
        key = [R, b, d].join();
      let cv = glows.get(key);
      if (!cv) {
        if (glows.size > 15) glows.delete(glows.keys().next().value);
        glows.set(key, (cv = canvas(w * 2, h + Math.ceil(R * 0.84 * d))));
        const g = cv.getContext('2d');
        g.setTransform(d, 0, 0, d, w, h);
        sheen(g, 0, 0, R, b);
      }
      c.globalAlpha = 1;
      c.drawImage(cv, Math.round(x * d - w) / d, Math.round(y * d - h) / d, cv.width / d, cv.height / d);
    }
    c.globalAlpha = k;
    return true;
  };

  // Somebody is knocking, from the inside: three strokes on each side. They get thinner, and then they are gone.
  P.knocks = function (c, x, y, z, t) {
    if (!P.on) return false;
    const k = eOut(ramp(t, 0, 0.32)),
      w = z * 0.075 * (1 - Math.floor(ramp(t, 0.18, 0.5) * 4) / 4),
      h = new Hand(c, z, 5);
    if (w < 0.4) return true;
    for (const d of [-1, 1])
      for (const b of [-0.52, 0.03, 0.46]) {
        const r0 = z * (0.57 + 0.12 * k),
          r1 = z * (0.66 + 0.26 * k) * (b > 0.1 ? 0.96 : 1),
          at = (r, q) => [x + Math.cos(b) * d * r - Math.sin(b) * d * q, y - z * 0.48 + Math.sin(b) * r + Math.cos(b) * q];
        h.piece([at(r0, 0), at(lerp(r0, r1, 0.4), w * 0.5), at(r1, w * 0.2), at(r1, -w * 0.3), at(lerp(r0, r1, 0.4), -w * 0.5)], '#efe5c4', { raw: 1, tk: 0, lift: 1.4, edge: 0.4 });
      }
    return true;
  };

  /* ---------- a word on a slip of paper ---------- */
  // kind: 'yes' it can be had, 'no' it cannot, 'time' how long still, or 'good'
  const SLIP = { yes: ['#ecdcae', '#14313a'], no: ['#b9b08d', '#3a4442'], time: ['#1f4650', '#efdfae'], good: ['#2c5a4a', '#cfe4ae'] },
    slips = TE.lost.keep(new Map());
  function slip(c, words, x, y, z, kind, turned = 0) {
    const m = c.getTransform(),
      dpr = Math.hypot(m.a, m.b) || 1,
      key = words + '|' + kind + '|' + z.toFixed(1) + '|' + dpr.toFixed(2);
    let s = slips.get(key);
    if (!s) {
      if (slips.size > 40) slips.clear();
      const font = `${z}px "Bagel Fat One","Baloo 2",sans-serif`;
      c.save();
      c.font = font;
      const w = c.measureText(words).width;
      c.restore();
      const pad = z * 0.55,
        W = w + pad * 2,
        tall = z * 1.36,
        cv = canvas((W + 16) * dpr, (tall + 16) * dpr),
        g = cv.getContext('2d'),
        r = i => (hash(i, words.length + 5) - 0.5) * z * 0.12;
      g.scale(dpr, dpr);
      g.translate(8, 6);
      const h = new Hand(g, Math.max(60, z * 3), words.length + 3),
        [col, ink] = SLIP[kind];
      h.piece([[0, r(1), 1], [W * 0.4, r(2) * 0.6], [W + r(3), -r(1), 1], [W - z * 0.1, tall * 0.5, 1], [W + r(5), tall + r(6), 1], [W * 0.55, tall - r(2)], [r(7), tall + r(8), 1], [z * 0.08, tall * 0.5]], col, { tex: 'chalk', tk: 0.5, lift: 2, cut: 0 });
      g.font = font;
      g.textAlign = 'center';
      g.fillStyle = ink;
      g.fillText(words, W / 2, tall * 0.5 + z * 0.335);
      slips.set(key, (s = { cv, w: W, h: tall }));
    }
    c.save();
    c.translate(x, y);
    c.rotate(turned);
    c.drawImage(s.cv, -s.w / 2 - 8, -z * 0.335 - s.h * 0.5 - 6, s.cv.width / dpr, s.cv.height / dpr);
    c.restore();
    return s.w;
  }
  P.slip = slip;
  // What stands over an egg (label in nest.js). o: { say, ripe, full, knock: how long ago, warm: as warm as it gets, saved: words, since, on: you sit on it }
  P.label = function (c, p, y, z, a, o) {
    if (!P.on) return false;
    const V = TE.scene;
    c.save();
    c.globalAlpha = a;
    if (o.ripe) {
      const beat = V.calm ? 0 : Math.max(0, 1 - o.knock / 0.4),
        d = p.x > V.W * 0.8 ? -1 : 1;
      const w = slip(c, o.say, p.x, y, z * 1.06, o.full ? 'no' : 'yes', -0.035 * d + Math.sin(o.knock * 26) * 0.06 * beat);
      let q = poles.find(q => Math.abs(q.x - p.x) < 2);
      if (!q) poles.length > 5 ? (poles.length = 0) : poles.push((q = {}));
      if (q) Object.assign(q, { x: p.x, y, z, to: w * 0.22, t: V.t });
    } else {
      const top = Math.max(z * 2, y),
        t = o.since;
      slip(c, o.say, p.x, top, z * 0.92, 'time', 0.02);
      if (o.warm) slip(c, 'as warm as it gets', p.x, top - z * 1.45, z * 0.72, 'good', -0.02);
      // and this is what your sitting on it has been good for. It leaves by getting smaller
      else if (t < 1.4) {
        const k = 1 - soft(ramp(t, 1.1, 1.4));
        if (k > 0.05) {
          c.translate(p.x, top - z * (1.45 + 0.25 * ramp(t, 0.9, 1.4)));
          c.scale(k, k);
          slip(c, o.saved, 0, 0, z * 0.82, 'good', -0.03);
        }
      }
    }
    c.restore();
    return true;
  };

  /* ---------- what each of the two gives it, and how it comes out ---------- */
  // The six things that can be in somebody's blood, as one cuts them out. 1 = how large it is
  const SIGN = {
    ember: ['#e0803f', [[0, -1.1, 1], [0.34, -0.5], [0.72, 0.1], [0.5, 0.8], [0, 1], [-0.52, 0.78], [-0.7, 0.1], [-0.3, -0.12, 1], [-0.22, -0.6]]],
    moon: ['#efe3b2', [[-0.3, -1, 1], [0.5, -0.76], [0.94, 0], [0.5, 0.78], [-0.3, 1, 1], [0.16, 0.5], [0.3, 0], [0.16, -0.5]]],
    storm: ['#8fa6d2', [[0.3, -1.1, 1], [-0.62, 0.16, 1], [-0.06, 0.12, 1], [-0.34, 1.1, 1], [0.64, -0.24, 1], [0.08, -0.2, 1]]],
    frost: ['#dcebee', Array.from({ length: 12 }, (_, i) => [Math.sin((i / 12) * TAU) * (i % 2 ? 0.4 : 1.1), -Math.cos((i / 12) * TAU) * (i % 2 ? 0.4 : 1.1), 1])],
    gold: ['#efb137', [[0, -1.05, 1], [0.78, 0, 1], [0, 1.05, 1], [-0.78, 0, 1]]],
    moss: ['#7f9d45', [[0, 1.1, 1], [-0.62, 0.3], [-0.5, -0.5], [0, -1.1, 1], [0.6, -0.4], [0.56, 0.36]]]
  };
  function sign(h, id, x, y, z, turned = 0, o = {}) {
    const [col, pts] = SIGN[id] || SIGN.gold,
      g = h.at(x, y, z, turned, { seed: 5 }),
      q = g.piece(pts, col, { cut: 0, tk: 0.4, lift: 2, edge: 0.7, ...o });
    if (z * h.k > 5) g.on(q, () => g.flat([[-1.4, -0.3, 1], [-0.2, 0.2], [0.5, 1.4, 1], [-1.4, 1.4, 1]], col, { v: -0.4, cut: 0, tk: 0 }));
  }
  P.sign = sign;
  // at(u): where it is, that much of the way. k: how much of it is behind it. z: how large
  P.mote = function (c, at, k, z, id) {
    if (!P.on) return false;
    const h = new Hand(c, 60, 5),
      [col] = SIGN[id] || SIGN.gold;
    for (let n = 3; n > 0; n--) {
      const u = k - n * 0.045;
      if (u > 0) h.at(...at(u), 1, n * 70 + Math.floor(k * 20) * 40).piece([[-1, 0, 1], [0, -0.62, 1], [1, 0, 1], [0, 0.62, 1]].map(([a, b]) => [a * z * (0.62 - n * 0.12), b * z * (0.62 - n * 0.12), 1]), col, { raw: 1, tk: 0, lift: 1, edge: 0, v: -0.2 });
    }
    sign(h, id, ...at(k), z * 1.7, Math.sin(k * 14) * 24);
    return true;
  };
  // The jelly, once there is nobody in it any more. It tears into rags. They fly, they lie about on the leaf, and then the water has them. t: since it burst
  P.rags = function (c, p, e, t) {
    if (!P.on) return false;
    if (t > 2.1) return true;
    const Q = TE.eggs.plan(e),
      one = paper(Q.one),
      u = p.z / 100,
      h = new Hand(c, p.z, 21),
      n = 9;
    for (let i = 0; i < n; i++) {
      const r = rng(e.s * 13 + i * 31),
        a = ((i + 0.2 + r() * 0.6) / n) * TAU,
        fall = 0.34 + 0.22 * r(),
        k = clamp(t / fall),
        far = 0.62 + 0.5 * r(),
        gone = 1 - soft(ramp(t, 1.5 + 0.4 * r(), 2 + 0.1 * r())),
        x0 = Math.cos(a) * Q.rx,
        y0 = Q.cy + Math.sin(a) * Q.ry,
        x1 = Math.cos(a) * 100 * far * (Math.abs(Math.cos(a)) < 0.3 ? 1.5 : 1) + (r() - 0.5) * 20,
        y1 = 6 + Math.sin(a) * 11 + r() * 8,
        x = lerp(x0, x1, eOut(k)),
        y = lerp(y0, y1, k * k) - Math.sin(k * Math.PI) * (26 + 20 * r()),
        len = (17 + 12 * r()) * gone,
        wide = (9 + 7 * r()) * gone;
      if (gone < 0.06) continue;
      const g = h.at(p.x + x * u, p.y + y * u, u, a / RAD + 90 + (r() - 0.5) * 240 * k, { sy: lerp(1, 0.55, k), seed: 30 + i }),
        shape = [[-len, wide * 0.3, 1], [-len * 0.5, -wide * 0.4], [0, -wide * 0.62], [len * 0.55, -wide * 0.36], [len, wide * 0.34, 1], [len * 0.6, wide * 0.2], [len * 0.3, wide * 0.7, 1], [0, wide * 0.24], [-len * 0.34, wide * 0.62, 1], [-len * 0.6, wide * 0.2]];
      g.piece(shape, i % 3 ? mix(one, CREAM, 0.4) : mix(one, CREAM, 0.7), { a: 0.86, lift: k < 1 ? 2.4 : 1, edge: 0.7, sa: 0.36, tex: 'chalk', cut: 0 });
      g.flat(band([[-len * 0.9, wide * 0.1], [0, -wide * 0.52], [len * 0.9, wide * 0.14]], [0.6, 3.4 * gone, 0.6]), mix(one, CREAM, 0.85), { cut: 0, tk: 0 });
    }
    return true;
  };

  /* ---------- somebody is introduced ---------- */
  // How rare somebody is, as a colour of paper
  const RARE = { unusual: '#a5c270', rare: '#7fb0cd', very: '#ab93c6', legendary: '#efb137', impossible: '#e0803f', unheard: '#efe3b2' };
  // The evening sun behind it. The rarer it is, the more there is cut around the edge
  function sun(h, t) {
    const col = RARE[TE.data.TIERS[t].id],
      R = 104,
      n = 9 + t * 5,
      disc = (r, k, s) => Array.from({ length: k }, (_, i) => {
        const a = ((i + (hash(i, s) - 0.5) * 0.3) / k) * TAU;
        return [Math.cos(a) * r, Math.min(74, Math.sin(a) * r * 0.98)]; // the leaf is in front of the rest
      });
    if (t)
      for (let i = 0; i < n; i++) {
        const a = ((i + (hash(i, 3) - 0.5) * 0.25) / n) * TAU - 1.6,
          out = R + (i % 2 ? 11 : 19) + t * 1.6,
          w = (0.36 / n) * TAU,
          at = (b, r) => [Math.cos(b) * r, Math.sin(b) * r];
        if (Math.sin(a) > 0.5) continue;
        h.piece([at(a - w, R - 8), at(a + w, R - 8), [...at(a + (hash(i, 9) - 0.5) * 0.04, out), 1]], mix(col, CREAM, i % 2 ? 0.28 : 0.06), { cut: 0, lift: 2.4, v: Math.cos(a + 0.8) * 0.2, tex: 'sponge', tk: 0.6 });
      }
    h.piece(disc(R, 26, 5), mix(col, CREAM, 0.42), { lift: 3, tex: 'sponge', tk: 0.8, v: -0.06 });
    h.piece(disc(R * 0.78, 22, 8), mix(col, CREAM, 0.66), { lift: 2.2, tex: 'chalk', tk: 0.8 });
  }
  // The picture on the card, all but whoever sits in it. k: how much of it is there already
  P.card = function (c, o) {
    if (!P.on) return false;
    const dpr = Math.hypot(c.getTransform().a, c.getTransform().b) || 1,
      { w, y, k, t } = o,
      s = cut('sun' + o.tier, [-140, -140, 280, 280], dpr, 1, h => sun(h, o.tier));
    c.save();
    c.globalAlpha = 1;
    c.translate(w / 2, y - 84);
    const z = V0(k);
    c.scale(z, z);
    c.drawImage(s.cv, -140, -140, 280, 280);
    c.restore();
    TE.paperPond.pad(c, w / 2, y + 1, 124 * (0.8 + 0.2 * k), { notch: -0.5 });
    const h = new Hand(c, 100, 5);
    o.els.forEach((id, i) => {
      for (let n = 0; n < 4; n++) {
        const a = t * (0.3 + i * 0.08) + (n / 4) * TAU + i * 0.75;
        sign(h, id, w / 2 + Math.cos(a) * 150, y - 88 + Math.sin(a) * 76 + Math.sin(t * 1.3 + n) * 5, (5.4 + ((n * 7 + i * 3) % 4) * 0.8) * z, Math.sin(t * 0.8 + n * 2 + i) * 16);
      }
    });
    return true;
  };
  const V0 = k => 0.5 + 0.5 * eOut(k);
  // drops: { x, y, z, t }, gone after 0.8 s
  P.drops = function (c, drops) {
    if (!P.on) return false;
    const h = new Hand(c, 100, 9);
    for (const q of drops) {
      const z = q.z * 1.25 * (1 - soft(ramp(q.t, 0.5, 0.8))),
        a = Math.atan2(q.vy, q.vx) / RAD + 90;
      if (z > 0.5) h.at(q.x, q.y, z, a, { seed: 3 }).piece([[0, -1.7, 1], [0.8, 0.1], [0.5, 0.9], [-0.5, 0.9], [-0.8, 0.1]], '#9ecdc8', { cut: 0, tk: 0, lift: 1.2, edge: 0.6 });
    }
    return true;
  };

  /* ---------- the crate ---------- */
  // Where a point of it is on the page is up to box.js (geo, handed over by it). Here it is boards, and each of them is a piece of paper: nailed one over the other,
  // and between them one sees the sheet that is behind them, which is dark, or has all the light on it.
  const WOOD = { out: ['#a97744', '#b3814c', '#bb8a54'], lid: ['#c39862', '#caa06a', '#d0a872'], inside: ['#5f4126', '#68482b', '#714f30'], post: '#cda56c', dark: '#2a1b11', word: '#442a16' },
    MOSS = ['#5f8238', '#7c9f47', '#6d9140'],
    AMBER = '#efb137';
  let G = null; // the geometry
  const geo = () => G || (G = TE.box.geo),
    // the light in it: the sheet itself, and a paler one that lies on that
    dye = col => mix(col || AMBER, '#cdb98a', 0.16),
    ray = (col, g) => (g < 0.45 ? mix(WOOD.dark, mix(dye(col), NIGHT, 0.24), g / 0.45) : mix(mix(dye(col), NIGHT, 0.24), mix(dye(col), CREAM, 0.42), (g - 0.45) / 0.55));
  // The crate is measured in units of its own, and the scissors count in CSS pixels.
  function scissors(c, seed, fn) {
    const m = c.getTransform(),
      dpr = Math.min(2, root.devicePixelRatio || 1),
      k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) / dpr || 1;
    c.save();
    c.scale(1 / k, 1 / k);
    const h = new Hand(c, 100 * k, seed);
    h.tiny = 100 * k < 58;
    fn(h.at(0, 0, k));
    c.restore();
    return true;
  }
  // how dark it is out here
  const dusky = (col, d) => (d ? mix(col, '#0a2230', d) : col);
  // One board, not quite straight, as nobody has planed it: from (a0, b0) to (a1, b1) in whatever plane put() is
  function plank(h, put, a0, a1, b0, b1, col, s, o = {}) {
    const n = o.bend ? 6 : 2,
      r = i => (hash(i, s) - 0.5) * 0.9,
      top = [],
      low = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      low.push([...put(a + (i ? 0 : r(1)), b0 + (i && i < n ? r(i + 9) * 0.6 : 0)), 1]);
      top.push([...put(a + (i < n ? 0 : r(2)), b1 + (i && i < n ? r(i + 19) * 0.6 : 0)), 1]);
    }
    return h.piece([...low, ...top.reverse()], col, { raw: 1, tex: 'brush', tk: 0.85, lift: 1.1, edge: 0.6, seed: s * 7 + 1, ...o });
  }
  // The grain of the wood, two or three long cuts in a darker sheet that never go as far as the end
  function veins(h, put, a0, a1, b0, b1, col, s, n = 2) {
    if (h.tiny) return;
    for (let i = 0; i < n; i++) {
      const b = lerp(b0, b1, 0.24 + 0.5 * ((i + hash(i, s)) / n)),
        l = a1 - a0,
        x = a0 + l * (0.06 + 0.34 * hash(i, s + 3)),
        e = x + l * (0.28 + 0.26 * hash(i, s + 5));
      h.flat([[...put(x, b), 1], put(lerp(x, e, 0.3), b + 0.9), put(lerp(x, e, 0.7), b + 0.4), [...put(e, b + 0.5), 1], put(lerp(x, e, 0.6), b - 0.6)], col, { v: -0.42, cut: 0, tk: 0 });
    }
  }
  const nail = (h, p, z = 1.7, d = 0) => {
    if (h.tiny) return;
    h.dab(p[0], p[1], z, z * 0.92, 0, dusky('#3a2a1c', d * 0.6), { tk: 0, lift: 0.4 });
    h.dab(p[0] + z * 0.3, p[1] - z * 0.34, z * 0.42, z * 0.32, 0, dusky('#b9a688', d), { tk: 0, n: 5 });
  };
  function ovalAt(h, [x, y], rx, ry, col, dx = 0, dy = 0) {
    h.fill(h.outline(ell(x + dx, y + dy, rx, ry, 0, 11), { raw: 1 }), css(hex(col)));
  }

  // One side of it. o as in box.js; dark: how dark it is out here
  P.wall = function (c, side, o, dark = 0) {
    if (!P.on) return false;
    const { on, HW, HD, TALL, HOLES, NONE, swell } = geo(),
      FRONT = 0,
      LEFT = 1,
      a = (o.fall || NONE)[side],
      U = side === FRONT || side === 3 ? HW : HD,
      g = clamp(o.glow || 0),
      put = w => (u, v) => on(side, u, v, w + swell(o, u, U, v), a),
      face = put(0),
      A = on(side, -U, 0, 0, a),
      B = on(side, U, 0, 0, a),
      C = on(side, U, TALL, 0, a),
      turn = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]),
      out = side === FRONT || side === LEFT ? turn < 0 : turn > 0,
      v = !out ? (side === 3 ? 0 : -0.24) : side === LEFT ? -0.62 : 0,
      wood = out ? WOOD.out : WOOD.inside;
    return scissors(c, side * 7 + 3, h => {
      const bend = o.big && a < 0.01,
        gap = 1.1 + 0.9 * g;
      // the sheet behind the boards
      plank(h, face, -U + 0.8, U - 0.8, 0.8, TALL - 0.6, g > 0.05 ? ray(o.col, g) : dusky(WOOD.dark, dark), 40 + side, { bend, tk: g > 0.05 ? 0.3 : 0.6, lift: 0, edge: 0 });
      for (let i = 0; i < 3; i++) {
        const v0 = (TALL * i) / 3 + (i ? gap : 0),
          v1 = (TALL * (i + 1)) / 3 - (i < 2 ? gap : 0),
          s = side * 10 + i;
        plank(h, face, -U, U, v0, v1, dusky(wood[i], dark), s, { bend, v });
        // the foot of each is in the shade of the one above it, and where the lamp gets to it there is a paler sheet on it
        if (!h.tiny) {
          h.flat([face(-U + 0.6, v0 + 0.5), face(U - 0.6, v0 + 0.4), face(U - 0.6, v0 + 3.4), face(U * 0.2, v0 + 4.4), face(-U + 0.6, v0 + 3.6)].map(p => [...p, 1]), dusky(wood[i], dark), { v: v - 0.3, raw: 1, tk: 0.3 });
          if (out) h.flat([face(-U * 0.3, v1 - 0.6), face(U - 0.6, v1 - 0.6), face(U - 0.6, v1 - 5.4), face(U * 0.3, v1 - 4.2)].map(p => [...p, 1]), dusky(wood[i], dark), { v: v + 0.36, raw: 1, tk: 0.3 });
          veins(h, face, -U, U, v0 + 3, v1 - 3, dusky(wood[i], dark), s, out ? 2 : 1);
        }
      }
      if (!out) return;
      if (side === FRONT || side === LEFT) {
        // it has been standing in the water for some time
        const wet = [];
        for (let i = 0; i <= 8; i++) {
          const u = lerp(-U, U, i / 8);
          wet.push([...face(u, 12.6 + Math.sin(i * 2.3 + side * 2) * 1.8), 1]);
        }
        h.flat([...wet, [...face(U, 0.3), 1], [...face(0, 0.3), 1], [...face(-U, 0.3), 1]], dusky('#4d4a2a', dark), { raw: 1, a: 0.42, v: side === LEFT ? -0.3 : 0, tex: 'sponge' });
      }
      if (side === LEFT) {
        // something to carry it by, if there were two of you
        for (const u of [-19, 19]) ovalAt(h, on(side, u, 45, 0.3, a), 2.7, 3.4, BLACK);
        const line = [];
        for (let i = 0; i <= 10; i++) {
          const k = i / 5 - 1;
          line.push(on(side, k * 19, 45 - 17 * (1 - k ** 4), 1 + 4 * (1 - k * k), a));
        }
        h.piece(band(line, [3.6, 4.4, 4.6, 4.4, 3.6]), dusky('#c4aa72', dark), { raw: 1, lift: 2, edge: 0.7, v: -0.12, tk: 0.5 });
      }
      if (side !== FRONT) return;
      // holes, so that whoever is in there can breathe. (Whoever that is, is painted afterwards: watching)
      const hv = TALL * 0.84;
      HOLES.forEach((u, i) => {
        const p = face(u, hv);
        ovalAt(h, p, 4.5, 4.8, tone(wood[2], 0.7), -0.7, 0.8);
        ovalAt(h, p, 4.4, 4.7, WOOD.dark);
        if (g > 0.05) ovalAt(h, p, 3.7, 4, ray(o.col, g), -0.4, 0.4);
        if (g > 0.5) ovalAt(h, p, 2.3, 2.5, ray(o.col, 1), -0.2, 0.4);
      });
      // and one word, so that you know that there is somebody. It is cut out as well: one sees the edge of the wood
      const at = on(side, 0, TALL * 0.5, 0.3 + swell(o, 0, HW, TALL * 0.5), a),
        x1 = on(side, 10, TALL * 0.5, 0.3 + swell(o, 0, HW, TALL * 0.5), a),
        y1 = on(side, 0, TALL * 0.5 + 10, 0.3 + swell(o, 0, HW, TALL * 0.5), a),
        q = h.c,
        [X, Y] = h.to(at);
      q.save();
      q.transform(((x1[0] - at[0]) / 10) * h.k, ((x1[1] - at[1]) / 10) * h.k, ((at[0] - y1[0]) / 10) * h.k, ((at[1] - y1[1]) / 10) * h.k, X, Y);
      q.font = '15px "Bagel Fat One","Baloo 2",sans-serif';
      q.textAlign = 'center';
      for (const [d, col] of [[0.55, tone(dusky(wood[1], dark), 0.9)], [0, dusky(WOOD.word, dark * 0.7)]]) {
        q.fillStyle = css(hex(col));
        q.fillText('SOMEBODY', -1.6 - d, 6.6 + d, 66);
      }
      q.restore();
      // two boards hold it together
      for (const u of [U - 12, -U]) {
        plank(h, (b, w) => put(4)(w, b), 0, TALL, u, u + 12, dusky(WOOD.post, dark), 60 + u, { lift: 2, v: u > 0 ? 0.14 : -0.06 });
        if (!h.tiny) h.flat([put(4)(u + 0.8, 1), put(4)(u + 4.4, 1), put(4)(u + 3.6, TALL * 0.5), put(4)(u + 4.6, TALL - 1), put(4)(u + 0.8, TALL - 1)].map(p => [...p, 1]), dusky(WOOD.post, dark), { raw: 1, v: -0.3, tk: 0.4 });
        for (let i = 0; i < 3; i++) nail(h, put(4.2)(u + 6.6, (TALL * (i + 0.5)) / 3), 1.7, dark);
      }
    });
  };
  // Looking in from above. The light lies in there in sheets
  P.opening = function (c, o) {
    if (!P.on) return false;
    const { at, HW, HD, TALL } = geo(),
      g = clamp(o.glow || 0),
      sheet = (d, z) => [[-HW + d, -HD + z], [HW - d, -HD + z], [HW - d * 0.8, HD - 2], [-HW + d * 0.8, HD - 2]].map(([x, q]) => [...at(x, TALL, q), 1]);
    return scissors(c, 9, h => {
      h.flat(sheet(2, 2), ray(o.col, g * 0.5), { raw: 1 });
      if (g < 0.12) return;
      h.flat(sheet(7, 22), ray(o.col, 0.3 + g * 0.45), { raw: 1, tex: 'chalk' });
      h.flat(sheet(15, 44), ray(o.col, 0.4 + g * 0.6), { raw: 1, tex: 'chalk' });
    });
  };
  // The light that comes out of it, once more and without the wood: for a crate in the dark
  P.leaks = function (c, o) {
    if (!P.on) return false;
    const { on, HW, HD, TALL, HOLES } = geo();
    return scissors(c, 9, h => {
      for (const [side, U, to] of [[1, HD, HD - 1], [0, HW, HW - 13]])
        for (let i = 1; i < 3; i++) {
          const e = (TALL * i) / 3;
          h.flat([on(side, -to, e - 1.4, 0.2, 0), on(side, to, e - 1.4, 0.2, 0), on(side, to, e + 1.4, 0.2, 0), on(side, -to, e + 1.4, 0.2, 0)].map(p => [...p, 1]), ray(o.col, 0.8), { raw: 1, tk: 0 });
        }
      for (const u of HOLES) ovalAt(h, on(0, u, TALL * 0.84, 0.3, 0), 3.7, 4, ray(o.col, 0.9), -0.4, 0.4);
    });
  };
  // list: [a, b, r]. put(a, b): where that is
  P.moss = function (c, list, put, dark = 0) {
    if (!P.on) return false;
    return scissors(c, 31, h => list.forEach(([a, b, r], i) => h.dab(...put(a, b), r * 1.12, r, 0, dusky(MOSS[i % 3], dark), { v: 0.3 - i * 0.07, lift: 0.9, edge: 0.6, tex: 'sponge', tk: 0.8, n: 8 })));
  };
  P.lid = function (c, o, dark = 0) {
    if (!P.on) return false;
    const { onLid, HW, LIP, THICK, REACH } = geo(),
      a = o.lid || 0,
      E = HW + LIP,
      A = onLid(-E, -2, THICK, a),
      B = onLid(E, -2, THICK, a),
      C = onLid(E, REACH, THICK, a),
      top = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0,
      hi = top ? THICK : 0,
      put = (x, r) => onLid(x, r, hi, a),
      R = i => lerp(-2, REACH, i / 3),
      wood = top ? WOOD.lid : WOOD.inside.map(q => mix(q, ray(o.col, 0.6), 0.5 * clamp(o.glow || 0)));
    scissors(c, 17, h => {
      plank(h, put, -E + 0.8, E - 0.8, -1.4, REACH - 0.6, dusky(WOOD.dark, dark), 71, { lift: 2.4, edge: 0 });
      for (let i = 0; i < 3; i++) {
        // the plank furthest from us first, and the grain goes along it
        plank(h, put, -E, E, R(i) + (i ? 0.9 : 0), R(i + 1) - (i < 2 ? 0.9 : 0), dusky(wood[i], dark), 80 + i, { v: top ? 0.16 : -0.2, lift: 0.8 });
        if (top && !h.tiny) h.flat([put(-E * 0.1, R(i) + 1.6), put(E - 1, R(i) + 1.6), put(E - 1, R(i) + 9), put(E * 0.34, R(i) + 7)].map(p => [...p, 1]), dusky(wood[i], dark), { raw: 1, v: 0.5, tk: 0.3 });
        veins(h, put, -E, E, R(i) + 3, R(i + 1) - 3, dusky(wood[i], dark), 90 + i, 2);
      }
      const box = l => l.map(([x, r, z]) => [...onLid(x, r, z, a), 1]);
      h.piece(box([[-E, -2, 0], [-E, -2, THICK], [-E, REACH, THICK], [-E, REACH, 0]]), dusky(WOOD.lid[0], dark), { raw: 1, v: -0.6, lift: 1.6, edge: 0.5 });
      h.piece(box([[-E, REACH, 0], [-E, REACH, THICK], [E, REACH, THICK], [E, REACH, 0]]), dusky(WOOD.lid[1], dark), { raw: 1, v: -0.1, lift: 2.6, edge: 0.7 });
      if (!h.tiny) h.flat(box([[-E * 0.2, REACH, THICK - 0.6], [E - 0.8, REACH, THICK - 0.6], [E - 0.8, REACH, THICK * 0.5], [E * 0.3, REACH, THICK * 0.62]]), dusky(WOOD.lid[1], dark), { raw: 1, v: 0.3, tk: 0.4 });
      for (const x of [8 - E, E - 8]) nail(h, onLid(x, REACH + 0.2, THICK * 0.46, a), 1.7, dark);
    });
    const EDGE = [[-55, 66, 3.4], [-52, 73, 4.8], [-46, 78, 5.6], [-39, 80, 5.2], [-32, 81, 4], [-26.5, 81, 2.8], [-43, 87, 3.4]];
    P.moss(c, EDGE, (x, r) => (r > REACH + 1 ? onLid(x, REACH + 1, THICK - (r - REACH), a) : onLid(x, r, THICK, a)), dark);
    const far = o.gone || 0;
    if (o.snail !== 0) snail(c, onLid(30 - far, lerp(56, REACH - 3, clamp(a / 0.5)), THICK, a), o.snail === undefined ? 1 : o.snail, dark);
    return true;
  };
  // Somebody else has been living on it. k: how far out it is
  function snail(c, [x, y], k, d) {
    scissors(c, 47, H => {
      const h = H.at(x, y, 1);
      if (k > 0.05) {
        for (const q of [-1, 1]) {
          h.piece(band([[-11.4 * k + q, -5 * k], [-13 * k + q * 2.6, -12 * k]], [1.5, 1.1]), dusky('#c3a66c', d), { raw: 1, tk: 0, lift: 0.6, edge: 0 });
          h.dab(-13 * k + q * 2.6, -12.6 * k, 1.5, 1.5, 0, dusky('#2a1b11', d * 0.5), { tk: 0 });
        }
        h.piece([[10, 1.4, 1], [2, 2], [-8, 1.8], [-13.6 * k, 0.6], [-14.2 * k, -5 * k], [-11 * k, -7.4 * k], [-7.4 * k, -4.6], [-2, -2.4], [6, -2.4]], dusky('#d8bd84', d), { cut: 0, lift: 1.2, tk: 0.4 });
      }
      const q = h.piece(ell(1.5, -6.6, 7.8, 7.4, 0, 11), dusky('#a5562f', d), { lift: 1.4, tex: 'sponge', tk: 0.7 });
      h.on(q, () => h.flat(ell(3.4, -8.6, 5.4, 4.8, 0, 10), dusky('#a5562f', d), { v: 0.42, tex: 'sponge' }));
      h.slit([...arc(1.5, -6.4, 4, 4, 0.5, 4.8, 9), ...arc(0.7, -6.6, 1.8, 1.8, 4.8, 8, 5)], 1.1, dusky('#5a2b16', d));
    });
  }
  // There are not many of them, so it lies on a sheet of gold that is a little larger than it is
  P.edge = function (c, u, fn) {
    if (!P.on) return false;
    const { width: w, height: t } = c.canvas,
      copy = col => {
        const cv = canvas(w, t),
          g = cv.getContext('2d');
        if (col === AMBER) {
          g.setTransform(c.getTransform());
          fn(g);
          g.setTransform(1, 0, 0, 1, 0, 0);
        } else g.drawImage(col, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = col === AMBER ? AMBER : 'rgb(6,18,24)';
        g.fillRect(0, 0, w, t);
        return cv;
      },
      a = copy(AMBER),
      b = copy(a),
      r = u * 0.82,
      l = Math.max(1, u * 0.7);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 0.3;
    for (let i = 0; i < 8; i++) c.drawImage(b, Math.cos((i * TAU) / 8) * r - l * 0.68, Math.sin((i * TAU) / 8) * r + l * 0.73);
    c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) c.drawImage(a, Math.cos((i * TAU) / 14) * r, Math.sin((i * TAU) / 14) * r);
    return true;
  };
  // What gets out when the lid goes up: five strips, wider at their far end
  P.beam = function (c) {
    if (!P.on) return false;
    for (const [i, [a, w, z]] of [[-2.62, 0.13, 1], [-2.16, 0.17, 1.16], [-1.62, 0.19, 1.24], [-1.06, 0.17, 1.12], [-0.6, 0.12, 0.96]].entries()) {
      const at = (b, r, q) => [4 + Math.cos(b) * r, -52 + Math.sin(b) * q];
      c.fillStyle = css(hex(i % 2 ? '#efd38a' : '#f4e3b0'), 0.62);
      c.beginPath();
      for (const p of [at(a - 0.05, 24, 12), at(a - w, 62 * z, 48 * z), at(a, 66 * z, 51 * z), at(a + w, 61 * z, 47 * z), at(a + 0.05, 24, 12)]) c.lineTo(...p);
      c.fill();
    }
    return true;
  };

  /* ---------- in the pond ---------- */
  const STARS = [[-62, -58], [56, -64], [60, -28], [-34, -80], [14, -74], [-64, -20], [36, -78]],
    WEED = [[-33, 21, 3.4], [-26, 23, 2.6], [-39, 17.5, 2.4], [38, 10.5, 3.2], [45, 9, 2.3]],
    four = (x, y, r) => Array.from({ length: 8 }, (_, i) => [x + Math.sin((i / 8) * TAU) * r * (i % 2 ? 0.24 : 1), y - Math.cos((i / 8) * TAU) * r * (i % 2 ? 0.24 : 1), 1]);
  // With its lid shut it is one picture. Three of them out of five sheets each were a tenth of what a late pond costs on a telephone.
  const shut = TE.lost.keep(new Map());
  let under = null;
  function whole(id, z, zone, bright, { part, lift, ROOM }) {
    const V = TE.scene,
      u = (Math.max(24, Math.ceil(z / 6) * 6) * V.dpr) / 100,
      key = [id, u, zone, bright, V.U].join(),
      veil = TE.light.veil(zone, 0); // another one as soon as the light is another
    let s = shut.get(key);
    if (s && s.veil === veil) return s.cv;
    if (!s) {
      if (shut.size > 15) shut.delete(shut.keys().next().value);
      shut.set(key, (s = { cv: canvas(ROOM[2] * u, ROOM[3] * u) }));
      under = under || canvas(1, 1);
    }
    s.veil = veil;
    const { cv } = s,
      w = (under.width = cv.width),
      h = (under.height = cv.height),
      on = q => {
        const g = q.getContext('2d');
        g.setTransform(w / ROOM[2], 0, 0, h / ROOM[3], (-ROOM[0] * w) / ROOM[2], (-ROOM[1] * h) / ROOM[3]);
        g.clearRect(...ROOM);
        return g;
      },
      g = on(cv),
      veiled = (name, how) => {
        const f = on(under);
        f.save();
        if (how) lift(f, 0);
        part(f, name, z);
        f.restore();
        f.globalCompositeOperation = 'source-atop';
        f.fillStyle = `rgba(${veil})`;
        if (veil[3] >= 0.004) f.fillRect(...ROOM);
        f.globalCompositeOperation = 'source-over';
        g.drawImage(under, ...ROOM);
      };
    part(g, id + 'edge', z);
    g.save();
    lift(g, 0);
    part(g, 'lidedge', z);
    g.restore();
    veiled(id);
    g.globalAlpha = bright;
    part(g, 'light', z);
    g.globalAlpha = 1;
    veiled('lid', true);
    return cv;
  }
  P.box = function (c, b, geom) {
    if (!P.on) return false;
    G = geom;
    const V = TE.scene,
      { part, lift, LINE } = geom,
      z = b.z,
      k = z / 100,
      zone = b.kind === 'pile' ? 'hero' : 'near',
      side = V.sideOf(b),
      dark = 0.45 + 0.55 * TE.light.night,
      id = b.wet ? 'afloat' : 'dry';
    c.globalAlpha = 1;
    TE.paperPond.shadow(c, b.x, b.y + z * (b.wet ? 0.07 : 0.05), z * (b.wet ? 1.44 : 1.36), 0.4);
    P.glow(c, b.x, b.y - z * 0.36, z * 0.92, Math.min(1, b.glow * 0.42 * dark));
    c.globalAlpha = 1;
    c.save();
    c.translate(b.x, b.y + b.dy);
    c.rotate(b.roll);
    c.scale(k * (1 + b.sq * 0.14), k * (1 - b.sq * 0.16));
    const bright = Math.min(1, Math.round((0.25 + b.glow) * 10) / 10);
    if (b.lid < 0.003) c.drawImage(whole(id, z, zone, bright, geom), ...geom.ROOM);
    else {
      part(c, id + 'edge', z);
      c.save();
      lift(c, b.lid);
      part(c, 'lidedge', z);
      c.restore();
      part(c, id, z, zone, side);
      c.globalAlpha = bright;
      part(c, 'light', z);
      c.globalAlpha = 1;
      if (b.lid > 0.035) lookOut(c, b);
      c.save();
      lift(c, b.lid);
      part(c, 'lid', z, zone, side);
      c.restore();
      if (b.lid > 0.05) part(c, 'beam', z);
    }
    const h = new Hand(c, 100, 5);
    h.lift = h.thick = 1 / Math.max(0.4, k);
    // it is worth having, and it says so in the only way a box can
    if (!V.calm)
      for (let j = b.kind === 'float' ? 1 : 0; j >= 0; j--) {
        const n = V.t / 1.9 + j * 0.47 + b.i * 0.31,
          p = n % 1;
        if (p > 0.32) continue;
        const [x, y] = STARS[(Math.floor(n) * 5 + j * 3 + b.i) % STARS.length],
          r = 13 * Math.sin((p / 0.32) * Math.PI);
        if (r > 2) {
          h.piece(four(x, y, r), AMBER, { raw: 1, tk: 0, lift: 1.2, edge: 0 });
          h.piece(four(x, y, r * 0.56), CREAM, { raw: 1, tk: 0, lift: 0, edge: 0 });
        }
      }
    if (b.wet) {
      // the water goes round it: a strip of the paper that the light on the water is made of
      const at = (i, d) => {
        const [x, y] = LINE[i];
        return [x * (1.02 + d * 0.012), y + d * 1.6 + Math.sin(V.t * 2.3 + i * 2) * 0.8];
      };
      c.fillStyle = (TE.paperPond.now && TE.paperPond.now.light) || '#cfe3d6';
      for (const [d, w, a] of [[2.6, 1.3, 0.42], [0, 1.9, 0.86]]) {
        c.globalAlpha = a;
        c.beginPath();
        [0, 1, 2].forEach(i => c.lineTo(...at(i, d)));
        [2, 1, 0].forEach(i => c.lineTo(at(i, d)[0], at(i, d)[1] + (i === 1 ? w * 1.3 : w * 0.4)));
        c.closePath();
        c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = TE.light.col('#7fa84f', 'near');
      c.beginPath();
      for (const [x, y, r] of WEED) {
        const Y = y + Math.sin(V.t * 1.6 + x) * 0.8;
        c.moveTo(x + r, Y);
        c.ellipse(x, Y, r, r * 0.5, 0, 0, TAU);
      }
      c.fill();
    }
    c.restore();
    c.globalAlpha = 1;
    return true;
  };
  // Two eyes in the dark under the lid. They look at whatever there is to look at.
  function lookOut(c, b) {
    const { at, HW, HD, TALL } = G,
      [x0, y0] = at(-HW, TALL, HD),
      [x1, y1] = at(HW, TALL, HD);
    c.save();
    c.beginPath();
    for (const p of [[x0, y0], [x1, y1], [x1, y1 - 60], [-HW, y1 - 60]]) c.lineTo(...p);
    c.closePath();
    c.clip();
    for (const d of [-1, 1]) {
      const [x, y] = at(2 + d * 9, TALL + 1.5, HD - 5);
      disc(c, x - 0.7, y + 0.7, 6.4, 6.4, '#1d120b');
      if (b.shut > 0.8) {
        disc(c, x, y, 5.6, 5.2, '#6d5230');
        continue;
      }
      disc(c, x, y, 5.6, 5.2, '#d7a23a');
      disc(c, x + b.look * 1.7, y - 0.3, 3, 1.9, BLACK);
      disc(c, x + b.look * 1.7 + 1.2, y - 1.3, 0.9, 0.7, '#f4eedb');
      // its lid is half shut, as theirs always are
      c.fillStyle = '#6d5230';
      c.beginPath();
      c.ellipse(x, y, 5.7, 5.3, 0, Math.PI * 1.08, Math.PI * 1.92);
      c.fill();
    }
    c.restore();
  }
  function disc(c, x, y, rx, ry, col) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fill();
  }

  /* ---------- the page on which it is opened ---------- */
  // How large somebody is, and where their middle is. The sheets know.
  P.fit = name => {
    const m = P.room(name);
    return { x: m.x / 100, w: m.w / 100, h: m.h / 100, low: (m.y + m.h / 2) / 100 };
  };
  P.shade = (c, x, y, wide) => P.on && TE.paperPond.shadow(c, x, y, wide, 0.36);
  // Everybody else has stepped back behind a few dark sheets. What is left is a corner of the water in the evening, with a clearing in the middle.
  P.den = function (Q) {
    if (!P.on) return null;
    const { W, H } = Q,
      s = Math.min(Q.dpr, Math.sqrt(2.6e6 / (W * H))),
      cv = canvas(W * s, H * s),
      c = cv.getContext('2d'),
      U = Math.min(W, H, 900),
      y0 = H * 0.36,
      r = rng(Math.round(W) + 7),
      side = W / Math.max(1, Math.ceil(W / 150)),
      // a line of tops from one side to the other. fn(x, i): how high it is there
      ridge = (fn, foot) => {
        const l = [[-20, foot, 1]];
        for (let x = -20, i = 0; x <= W + side; x += side * 0.5, i++) l.push([x, fn(x, i)]);
        return [...l, [W + 40, foot, 1]];
      };
    c.scale(s, s);
    const h = new Hand(c, 140, 5);
    c.fillStyle = '#2a5c63';
    c.fillRect(0, 0, W, H);
    h.flat([[0, 0, 1], [W, 0, 1], [W, y0 + 30, 1], [0, y0 + 30, 1]], '#3b7678', { raw: 1, tex: 'sponge', tk: 0.8 });
    // trees over there, twice
    h.piece(ridge((x, i) => y0 - U * (0.12 + 0.09 * hash(i, 3)), y0 + 60), '#2f656a', { lift: 2, tex: 'sponge', tk: 0.8 });
    h.piece(ridge((x, i) => y0 - U * (0.03 + 0.08 * hash(i, 9)), y0 + 60), '#21525a', { lift: 3, tex: 'sponge', tk: 0.8 });
    // the water, and what is left of the light on it
    h.piece([[-20, y0, 1], [W * 0.3, y0 + 3], [W * 0.7, y0 - 2], [W + 20, y0 + 1, 1], [W + 20, H + 20, 1], [-20, H + 20, 1]], '#296068', { lift: 1, tex: 'brush', tk: 0.8 });
    for (let i = 0; i < 9; i++) {
      const y = y0 + (H - y0) * (0.06 + 0.88 * Math.pow(i / 9, 1.3)),
        l = W * (0.1 + 0.2 * r()) * (1 + i * 0.08),
        x = W * r();
      h.flat(band([[x - l, y], [x - l * 0.2, y + 1.5], [x + l, y - 0.5]], [0.4, 2.4 + i * 0.7, 0.4]), '#3f7f82', { cut: 0, tk: 0.4 });
    }
    // three sheets with a hole in them, each one darker and nearer. What grows at the edge of them has been cut out along with it
    const all = [[-30, -30, 1], [W + 30, -30, 1], [W + 30, H + 30, 1], [-30, H + 30, 1]];
    [['#18434c', 0.05, 0.05], ['#113540', 0.02, 0.028], ['#0c2a33', -0.02, 0.004]].forEach(([col, dx, dy], j) => {
      const n = Math.round(clamp((W + H) / 90, 14, 34)),
        q = [];
      for (let i = 0; i < n * 2; i++) {
        const a = ((i + (hash(i, 31 + j) - 0.5) * 0.8) / (n * 2)) * TAU,
          // round in the middle and nearly square at the edge
          f = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 3.4) + Math.pow(Math.abs(Math.sin(a)), 3.4), 1 / 3.4),
          tip = i % 2 ? 0 : (0.02 + 0.13 * hash(i, 11 + j) ** 1.6) * U * (0.55 + 0.45 * Math.abs(Math.sin(a * 2)));
        q.push([W / 2 + Math.cos(a) * ((W / 2) * (1 - dx * 1.6) * f - tip), H / 2 + Math.sin(a) * ((H / 2) * (1 - dy * 1.6) * f - tip), i % 2 ? 0 : 1]);
      }
      const o = h.outline(q, { seed: 91 + j, max: 60 }),
        sheet = Object.assign([], { rule: 'evenodd', many: [all, o] });
      h.shadow(sheet, 9 * h.lift, 0.42);
      h.fill(sheet, css(tone(col, 0.5)), 0.9, -1);
      h.coat(Object.assign(h.path(sheet), {}), hex(col), { tex: 'sponge', tk: 0.8, seed: 50 + j });
    });
    return cv;
  };
  // A sun cut out of one sheet: n long points, no two as long. R: how far they go
  function rosette(h, x, y, R, n, col, turned, s, o = {}) {
    const q = [];
    for (let i = 0; i < n * 2; i++) {
      const a = ((i + (hash(i, s) - 0.5) * (i % 2 ? 0.5 : 0.2)) / (n * 2)) * TAU + turned,
        d = i % 2 ? R * (o.in || 0.5) : R * (0.84 + 0.2 * hash(i, s + 5));
      q.push([x + Math.cos(a) * d, y + Math.sin(a) * d, 1]);
    }
    h.piece(q, col, { raw: 1, tk: 0, lift: 4, edge: 0.8, sa: 0.34, ...o });
  }
  const disk = (x, y, r, s, n = 26) => Array.from({ length: n }, (_, i) => {
    const a = ((i + (hash(i, s) - 0.5) * 0.4) / n) * TAU,
      k = 1 + (hash(i, s + 3) - 0.5) * 0.05;
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
  });
  const LIGHT = i => RARE[TE.data.TIERS[i].id];

  // On the page the crate is as large as the page, and everything on it is cut out of paper: too much to do again for every picture. So it is cut twice, the box and
  // its lid, and it is only cut anew when there is something else to see. u: CSS pixels a unit
  const BODY = [-78, -92, 156, 122];
  function shelved(c, Q, id, key, u, box, fn) {
    const dpr = Q.dpr,
      all = Q.kept || (Q.kept = {}),
      now = u * dpr;
    let s = all[id];
    // while it only grows or shrinks a little it is the same picture, and as soon as it stands still it is a sharp one
    if (s) s.still = s.last === now ? s.still + 1 : 0;
    if (!s || s.key !== key || (Math.abs(s.u / now - 1) > 1e-3 && (s.still > 9 || Math.abs(s.u / now - 1) > 0.14))) {
      const w = Math.ceil(box[2] * now),
        t = Math.ceil(box[3] * now),
        cv = s && s.cv.width >= w && s.cv.height >= t && s.cv.width < w * 1.4 ? s.cv : canvas(w, t),
        g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(now, 0, 0, now, -box[0] * now, -box[1] * now);
      fn(g);
      s = all[id] = { cv, key, u: now, w, t, box, still: 0 };
    }
    s.last = now;
    const m = c.getTransform();
    if (Math.abs(m.b) + Math.abs(m.c) < 1e-4 && Math.abs(m.a / s.u - 1) < 2e-3 && Math.abs(m.d / s.u - 1) < 2e-3) {
      c.save();
      c.setTransform(1, 0, 0, 1, Math.round(m.e + s.box[0] * s.u), Math.round(m.f + s.box[1] * s.u));
      c.drawImage(s.cv, 0, 0, s.w, s.t, 0, 0, s.w, s.t);
      c.restore();
    } else c.drawImage(s.cv, 0, 0, s.w, s.t, s.box[0], s.box[1], s.w / s.u, s.t / s.u);
  }
  // o as for a crate; u: how large it is meant to be, whatever it is being squashed to
  function crateOn(c, Q, geom, u, o) {
    const { on, onLid, swell, HW, TALL, THICK, REACH, HOLES } = geom,
      p = { ...o, lidless: 1 },
      look = [p.glow, p.big, o.col, o.dusk].join();
    shelved(c, Q, 'body', look, u, BODY, g => geom.crate(g, p));
    if (o.eyes)
      HOLES.forEach((x, i) => {
        const [X, Y] = on(0, x, TALL * 0.84, swell(p, x, HW, TALL * 0.84), 0);
        o.eyes(c, X - 0.3, Y + 0.3, i);
      });
    // The lid moves, and the flat picture of it is laid to look as if it did: its hinge stays where it is and its front goes up. If that goes too far, it is cut again
    if (Q.lidAt === undefined || Math.abs(Q.lidAt - o.lid) > 0.045) Q.lidAt = o.lid;
    const a0 = Q.lidAt,
      ends = [-1, 1].flatMap(q => [[-6, 0], [-6, THICK], [REACH + 4, 0], [REACH + 4, THICK]].map(([r, h]) => onLid(q * (HW + 8), r, h, a0))),
      xs = ends.map(q => q[0]),
      ys = ends.map(q => q[1]),
      box = [Math.min(...xs) - 4, Math.min(...ys) - 6],
      H0 = onLid(-HW, 0, 0, 0),
      H1 = onLid(HW, 0, 0, 0),
      F0 = onLid(-HW, REACH, 0, a0),
      F = onLid(-HW, REACH, 0, o.lid),
      ex = H1[0] - H0[0],
      ey = H1[1] - H0[1],
      fx = F0[0] - H0[0],
      fy = F0[1] - H0[1],
      det = ex * fy - ey * fx,
      m = -ey / det,
      l = ex / det,
      dx = F[0] - F0[0],
      dy = F[1] - F0[1];
    box.push(Math.max(...xs) + 4 - box[0], Math.max(...ys) + 5 - box[1]);
    c.save();
    if (dx || dy) c.transform(1 + dx * m, dy * m, dx * l, 1 + dy * l, -dx * (m * H0[0] + l * H0[1]), -dy * (m * H0[0] + l * H0[1]));
    shelved(c, Q, 'lid', [a0, Math.round(o.glow * 6), o.col, o.dusk].join(), u, box, g => P.lid(g, { ...o, lid: a0, snail: 0 }, o.dusk));
    c.restore();
    const far = o.gone || 0;
    snail(c, onLid(30 - far, lerp(56, REACH - 3, clamp(o.lid / 0.5)), THICK, o.lid), o.snail === undefined ? 1 : o.snail, o.dusk);
  }
  P.page = function (c, Q, geom) {
    if (!P.on || !Q.bg) return false;
    G = geom;
    const V = TE.scene,
      calm = V.calm,
      { W, H, cam } = Q,
      z = cam.z,
      climb = Q.phase === 'climb',
      open = Q.phase === 'burst' || Q.phase === 'who',
      T = open ? Q.at : 0,
      k = Q.k;
    // all of it comes and goes together, or one would see through a crate to the sheets it is made of
    const seen = Q.a < 1 ? Q.a.toFixed(3) : '';
    if (Q.cv.style.opacity !== seen) Q.cv.style.opacity = seen;
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.drawImage(Q.bg, 0, 0, W, H);
    // it gets darker, so that there is something for the light to be lighter than
    const dim = climb || open ? lerp(0.3 * ramp(Q.at, 0, 0.3) + 0.3 * k, 0.5 - 0.2 * ramp(T, 0.9, 1.8), open ? 1 : 0) : 0.34 * k;
    if (dim > 0.01) {
      c.fillStyle = `rgba(6,22,30,${dim.toFixed(2)})`;
      c.fillRect(0, 0, W, H);
    }
    const [x, y, drop] = geom.where(),
      h = new Hand(c, 200, 5),
      my = y - z * 0.4;

    /* the water, and the light behind it */
    for (const q of Q.rings) if (q.t > 0) TE.paperPond.ring(c, cam.x, cam.y + z * 0.04, z * (0.9 + (q.t / 1.2) * q.k), q.t / 1.2, 1.4);
    if (climb || open) {
      const top = open ? Q.r.t : Q.n,
        turn = calm ? 0 : Q.t * 0.07;
      // one more for every colour there has been: the last one is the largest, and lies furthest back
      for (let i = top; i >= 0; i--) {
        const here = open ? 1 + (calm ? 0 : 0.5 * eOut(ramp(T, 0, 0.4)) * (1 - 0.25 * ramp(T, 0.5, 1.6))) : i === top ? (calm ? ramp(Q.since, 0, 0.35) : back(ramp(Q.since, 0, 0.26))) : 1,
          R = z * (0.98 + 0.24 * i) * here * (!open ? 1 : i === top ? 1.16 : 0.84);
        if (R > 4) rosette(h, x, my, R, 13 + i * 2, mix(LIGHT(i), NIGHT, open ? 0.02 : 0.12), turn * (i % 2 ? -1 : 1) + i, 20 + i, { in: 0.62 + 0.03 * i });
      }
      if (open) {
        // and what there is of it when the lid is off
        const g = calm ? ramp(T, 0, 0.5) : back(ramp(T, 0.02, 0.34));
        h.piece(disk(x, my, z * 0.92 * g, 7), mix(LIGHT(top), CREAM, 0.5), { raw: 1, tk: 0, lift: 3, sa: 0.3 });
        h.piece(disk(x, my, z * 0.72 * g, 8), mix(LIGHT(top), CREAM, 0.72), { raw: 1, tk: 0, lift: 2, sa: 0.26 });
      }
    } else if (k > 0.03 && !drop)
      [[0.94, 0.5, 7], [0.8, 0.72, 8], [0.66, 0.94, 9]].forEach(([r, a, s], i) => {
        const d = r * (0.56 + 0.5 * k + 0.05 * Math.min(1, k * 4) * (2 - i));
        if (d > 0.42) h.piece(disk(x, my, z * d, s), mix('#56838a', '#efc566', a), { raw: 1, tk: 0, lift: 2.4, sa: 0.3 });
      });
    if (open) watchers(c, h, Q, T);

    /* the leaf */
    geom.leaf(c, cam.x, cam.y + z * 0.03 + Q.sq * z * 0.03, z * 0.98);
    const lit = open ? 0.8 * (1 - 0.5 * ramp(T, 1.2, 2.4)) : climb ? 0.2 + k * 0.6 : k;
    if (lit > 0.05 && !drop)
      [[0.86, 0.13, 3], [0.66, 0.16, 5]].forEach(([r, a, s]) => {
        c.globalAlpha = a * lit;
        h.fill(disk(0, 0, z * r, s).map(([u, v]) => [cam.x + u, cam.y + z * 0.04 + v * 0.34]), css(climb || open ? mix(LIGHT(Math.max(0, open ? Q.r.t : Q.n)), CREAM, 0.4) : hex('#f2dc9c')));
      });
    c.globalAlpha = 1;

    if (open) apart(c, x, y, z, T, Q, geom);
    else {
      if (!drop) TE.paperPond.shadow(c, x + z * 0.02, y + z * 0.06, z * 1.42, 0.42);
      const u = (z / 100) * (1 + 0.11 * k * (climb ? 0.6 : 1));
      if (Q.lid > 0.12) shaft(c, x, y, u, Q, true);
      c.save();
      c.translate(x, y);
      if (!calm) c.rotate(Math.sin(Q.t * 47) * 0.007 * Q.shake + Q.sq * 0.02);
      c.scale(u * (1 + Q.sq * 0.12), u * (1 - Q.sq * 0.15));
      const kk = Math.round(k * 20) / 20; // it does not get fuller a little at a time, but a sheet at a time
      crateOn(c, Q, geom, u, {
        lid: Q.lid,
        glow: 0.05 + 0.95 * kk,
        col: climb ? str(LIGHT(Math.max(0, Q.n))) : AMBER,
        big: 9 * kk,
        snail: Q.snail,
        gone: Q.crawl,
        eyes: k < 0.7 && !climb ? (g, X, Y, i) => peepers(g, X, Y, i, Q) : null,
        dusk: climb ? Math.round(24 * ramp(Q.at, 0, 0.25)) / 100 : Math.round(8 * kk) / 100
      });
      c.restore();
      if (Q.lid > 0.12) shaft(c, x, y, u, Q, false);
    }
    geom.drawFlies(c);
    geom.drawBite(c);
    bits(c, h, Q, z);
    // For the wink of an eye there is nothing but light, and that is a sheet as well
    if (Q.flash > 0) {
      const f = ramp(T, 0, 0.32);
      if (f >= 1) Q.flash = 0;
      else {
        // it is torn open from the middle, and there somebody is
        const far = Math.hypot(W, H) * 0.62,
          R = far * (0.3 + 0.7 * eOut(Math.min(1, f / 0.35))),
          rip = far * 1.1 * soft(ramp(f, 0.2, 1)),
          star = (r, n, inner, s) => Array.from({ length: n * 2 }, (_, i) => {
            const a = ((i + (hash(i, s) - 0.5) * 0.4) / (n * 2)) * TAU + f * 0.3,
              d = r * (i % 2 ? inner : 0.86 + 0.18 * hash(i, s + 5));
            return [x + Math.cos(a) * d, my + Math.sin(a) * d, 1];
          });
        h.piece(rip > 6 ? holed(star(R, 17, 0.7, 41), star(rip, 11, 0.6, 43)) : star(R, 17, 0.7, 41), mix(LIGHT(Q.r.t), CREAM, 0.75), { raw: 1, tk: 0, lift: 5, sa: 0.34 });
      }
    }
    c.globalAlpha = 1;
    return true;
  };
  const back = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // a little too far, and back
  // While the lid is up the light stands over it: three strips out of the crate, wider at the top. behind: the wide one, which is behind the lid
  function shaft(c, x, y, u, Q, behind) {
    const { at, HW, HD, TALL } = G,
      up = Math.min(1, (Q.lid - 0.12) * 3) * Q.k,
      high = (behind ? 92 : 50) * u * (0.6 + 0.6 * Q.k);
    if (up < 0.05) return;
    for (const [a, b, lean, w, v, i] of behind ? [[-0.86, 0.86, 0, 1.3, 0.3, 0]] : [[-0.6, -0.16, -0.16, 1.5, 0.3, 1], [0.18, 0.68, 0.14, 1.5, 0.3, 2]]) {
      const sway = TE.scene.calm ? 0 : Math.sin(Q.t * 1.7 + a * 5) * 7 * u,
        [x0, y0] = at(HW * a, TALL, behind ? -HD * 0.4 : HD * 0.4),
        [x1, y1] = at(HW * b, TALL, behind ? -HD * 0.4 : HD * 0.4),
        X0 = x + x0 * u,
        X1 = x + x1 * u,
        m = (X0 + X1) / 2 + lean * high + sway,
        l = ((X1 - X0) / 2) * w;
      c.globalAlpha = up * v;
      c.fillStyle = i ? '#f7ebbd' : '#f0cf7c';
      c.beginPath();
      for (const p of [[X0, y + y0 * u], [m - l, y + y0 * u - high * 0.97], [m - l * 0.2, y + y0 * u - high * 1.03], [m + l, y + y1 * u - high * 0.96], [X1, y + y1 * u]]) c.lineTo(...p);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // Whoever is in there has seen you. Two of the holes are just far enough apart for that.
  function peepers(c, x, y, i, Q) {
    if ((i !== 1 && i !== 2) || (Q.t + 0.4) % 3.1 < 0.14) return;
    const f = Q.flies.length ? -0.9 : Math.sin(Q.t * 0.7) > 0.3 ? 0.7 : -0.2;
    disc(c, x, y, 3.2, 3.4, '#d7a23a');
    disc(c, x + f * 0.9, y - (Q.flies.length ? 0.9 : 0), 1.8, 1.3, BLACK);
    c.fillStyle = '#6d5230';
    c.beginPath();
    c.ellipse(x, y, 3.3, 3.5, 0, Math.PI * 1.1, Math.PI * 1.9);
    c.fill();
  }
  // It comes apart. The sides fall over, the lid is on its way to somebody else, and there it sits.
  function apart(c, x, y, z, T, Q, geom) {
    const calm = TE.scene.calm,
      u = z / 100,
      { wall, lidOf, falls, BOARDS, NONE, TALL } = geom,
      // and afterwards nobody needs the boards: they are drawn away from under it
      left = 1 - soft(ramp(T, calm ? 0.35 : 1.7, calm ? 0.8 : 2.2)),
      o = { lidless: 1, glow: 0.8 * (1 - ramp(T, 0.3, 0.9)), col: str(LIGHT(Q.r.t)), fall: calm ? BOARDS.map(() => Math.PI / 2) : BOARDS.map(b => falls(T - b)) },
      put = fn => {
        c.save();
        c.translate(x, y);
        c.scale(u * left, u * left);
        fn();
        c.restore();
      };
    if (left > 0.03)
      put(() => {
        for (const s of [3, 2, 1]) wall(c, s, o);
        if (o.fall[0] >= 1.1) wall(c, 0, o);
      });
    c.save();
    c.globalAlpha = (calm ? ramp(T, 0.2, 0.6) : 1);
    geom.frog(c, x, y, z, T);
    c.restore();
    if (o.fall[0] < 1.1) put(() => wall(c, 0, o));
    if (!calm && T < 0.8) {
      c.save();
      c.translate(x + z * T * 0.9, y - z * (3.6 * T - 0.5 * T * T));
      c.rotate(T * 5.5);
      c.scale(u, u);
      c.translate(0, TALL);
      lidOf(c, { snail: 0.01, glow: 0.4, col: o.col });
      c.restore();
    }
  }
  // Pairs of eyes in the dark, round the edge of it. The others have come to look, and each has the eyes that it has.
  function watchers(c, h, Q, T) {
    const { cam } = Q,
      z = cam.z,
      half = Math.max(0.84 * z, Math.min(1.9 * z, Math.min(cam.x, (Q.phase === 'who' ? Q.right : Q.W) - cam.x) - 16));
    for (const e of Q.eyes) {
      const t = e.t + T - 1;
      if (t <= 0) continue;
      const s = clamp(z * 0.044, 8, 16) * e.z,
        x = cam.x + e.side * lerp(0.72 * z, half, e.x),
        y = cam.y - z * e.y,
        o = eOut(ramp(t, 0, 0.2)) * ((Q.t + e.seed) % 3.7 < 0.15 ? 0 : 1),
        dx = clamp((cam.x - x) / z, -1, 1) * 0.34,
        dy = clamp((cam.y - z * 0.4 - y) / z, -1, 1) * 0.26,
        dark = e.pupil === 'none',
        iris = dark ? '#3b2a1c' : str(mix(e.iris, '#cdb98a', 0.14));
      // somebody has cut a hole in the sheet, and is looking through it
      h.hole([[x - s * 2.8, y + s * 0.1, 1], [x - s * 1.7, y - s * 1.25], [x - s * 0.1, y - s * 1.05], [x + s * 1.6, y - s * 1.35], [x + s * 2.7, y - s * 0.1, 1], [x + s * 1.5, y + s * 1.25], [x, y + s * 1.1], [x - s * 1.5, y + s * 1.3]], '#0e2f37', () => {
        for (const d of [-1, 1]) {
          const X = x + d * s * 1.25;
          disc(c, X, y, s, s * 0.94, o < 0.3 ? '#28585c' : iris);
          if (o < 0.3) continue;
          if (!dark) disc(c, X + dx * s, y + dy * s, s * (e.pupil === 'v' ? 0.24 : 0.56), s * (e.pupil === 'v' ? 0.6 : 0.38), BLACK);
          disc(c, X + dx * s + s * 0.26, y + dy * s - s * 0.26, s * 0.17, s * 0.14, '#f4eedb');
          c.fillStyle = '#28585c';
          c.beginPath();
          c.ellipse(X, y, s * 1.02, s * 0.96, 0, Math.PI * 1.12, Math.PI * 1.88);
          c.fill();
        }
      }, { deep: 2.2, sa: 0.5, rim: '#efdfae', cut: 0 });
    }
  }
  // Splinters, scraps of light and scraps of something softer. They leave by getting smaller: paper does not fade.
  function bits(c, h, Q, z) {
    for (const b of Q.bits) {
      const k = b.t / b.life,
        s = b.s * (1 - soft(ramp(k, b.kind === 'petal' ? 0.82 : 0.6, 1)));
      if (s < 0.4) continue;
      const g = h.at(b.x + (b.kind === 'petal' ? Math.sin(b.t * 2.4 + b.a) * z * 0.05 : 0), b.y, 1, b.a / RAD, { seed: 3 });
      if (b.kind === 'chip') g.piece([[-s, -s * 0.26, 1], [s * 0.7, -s * 0.34, 1], [s, 0, 1], [s * 0.8, s * 0.3, 1], [-s * 0.9, s * 0.24, 1]], WOOD.out[Math.round(b.s * 9) % 3], { raw: 1, tk: 0, lift: 1.8, edge: 0.5 });
      else if (b.kind === 'petal') {
        const col = str(mix(b.col, '#cdb98a', 0.12));
        g.piece([[-s, 0, 1], [-s * 0.3, -s * 0.56, 1], [s * 0.5, -s * 0.46, 1], [s, 0, 1], [s * 0.3, s * 0.5, 1], [-s * 0.5, s * 0.44, 1]], col, { raw: 1, tk: 0, lift: 1.8, edge: 0 });
        g.fill(g.outline([[-s, 0, 1], [s, 0, 1], [s * 0.3, s * 0.5, 1], [-s * 0.5, s * 0.44, 1]], { raw: 1 }), css(tone(col, -0.3)));
      } else g.piece([[0, -s * 1.5, 1], [s * 1.1, 0, 1], [0, s * 1.5, 1], [-s * 1.1, 0, 1]], str(mix(b.col, '#cdb98a', 0.1)), { raw: 1, tk: 0, lift: 1.2, edge: 0 });
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
