/* Toadal Eclipse: the seven other ponds, cut out of paper.
   The garden has pictures of its own (paper-pond.js). These have the drawings they always had (ponds-a.js, ponds-b.js), but whoever paints them is
   given scissors instead of a brush: what is filled is cut out of a sheet, with its edge in the light and its shadow to the lower left, what was an
   outline is not there, what ran from one colour into another is one paint, and what glowed is two flat rings. What does not read like that is cut
   anew, below, one place after the other.
   So all of it stands where a finger looks for it (answers-far.js), and it is as sharp as the screen, at any size. */
(function (root) {
  'use strict';
  const TE = root.TE,
    P = TE.paperPond,
    K = P.kit,
    { mix, seeded, smooth, line } = TE.draw,
    { PONDS, LAMP, lerp, clamp, make, rgb, hex, edgeOf, paint, sheet, trace, D, stamp } = K,
    ART = () => TE.backdrop.ART;

  /* ---------- the paints ---------- */
  // What is loud on a screen would be a lamp on paper. The hue stays.
  const matts = new Map();
  function matt(r, g, b, much = 0.44) {
    const hi = Math.max(r, g, b),
      lo = Math.min(r, g, b),
      mid = (hi + lo) / 2,
      s = hi === lo ? 0 : (hi - lo) / 255 / (1 - Math.abs((2 * mid) / 255 - 1)),
      most = much * (mid > 200 ? 0.9 : 1),
      k = s > most ? (most + (s - most) * 0.22) / s : 1,
      m = clamp(mid, 14, 238);
    return [r, g, b].map((v, i) => m + (v - mid) * k + [2, 1, -4][i]);
  }
  // Any colour anybody has ever given a canvas here: [paper, how much of it].
  function read(col) {
    let q = matts.get(col);
    if (q) return q;
    let v, a = 1;
    if (col[0] === '#') v = rgb(col.length === 4 ? '#' + [...col.slice(1)].map(x => x + x).join('') : col);
    else if (col[0] === 'r') {
      v = col.slice(col.indexOf('(') + 1).split(',').map(parseFloat);
      if (v.length > 3) a = v.pop();
    } else v = { white: [255, 255, 255], black: [0, 0, 0] }[col] || [128, 128, 128];
    q = [hex(matt(...v)), a];
    if (matts.size > 3000) matts.clear();
    matts.set(col, q);
    return q;
  }

  /* ---------- the scissors ---------- */
  // Looks like the pen of a canvas, c is the real one. o: { u, list, dpr, live: it is for one frame only, so without grain and edge,
  // seen: (path, matrix, ops) => .. somebody only wants the outlines, dye: colour => colour }
  class Scissors {
    constructor(c, o) {
      Object.assign(this, { c, o, canvas: c.canvas, p: new Path2D(), ops: [], box: [1e9, 1e9, -1e9, -1e9], v: 0, pv: 0, pm: null, deep: 0, deeps: [], cut: null, wait: null, fs: '#000000', ss: '#000000' });
      this.fsAt = [];
    }
    // what the path was begun with, if somebody has moved the paper since
    sync() {
      if (this.pv === this.v) return;
      if (this.ops.length) {
        const now = this.c.getTransform(),
          p = new Path2D();
        p.addPath(this.p, now.inverse().multiply(this.pm));
        this.p = p;
      }
      this.pm = this.c.getTransform();
      this.pv = this.v;
    }
    add(op, a) {
      if (!this.pm || this.pv !== this.v) this.sync();
      if (!this.pm) this.pm = this.c.getTransform();
      this.p[op](...a);
      this.ops.push([op, a]);
      const m = this.pm,
        b = this.box,
        see = (x, y) => {
          const X = m.a * x + m.c * y + m.e,
            Y = m.b * x + m.d * y + m.f;
          if (X < b[0]) b[0] = X;
          if (X > b[2]) b[2] = X;
          if (Y < b[1]) b[1] = Y;
          if (Y > b[3]) b[3] = Y;
        };
      if (op === 'ellipse' || op === 'arc') {
        const rx = a[2],
          ry = op === 'arc' ? a[2] : a[3];
        see(a[0] - rx, a[1] - ry);
        see(a[0] + rx, a[1] + ry);
        see(a[0] - rx, a[1] + ry);
        see(a[0] + rx, a[1] - ry);
      } else if (op === 'rect' || op === 'roundRect') {
        see(a[0], a[1]);
        see(a[0] + a[2], a[1] + a[3]);
      } else for (let i = 0; i + 1 < a.length; i += 2) see(a[i], a[i + 1]);
    }
    beginPath() {
      this.flush();
      this.p = new Path2D();
      this.ops = [];
      this.box = [1e9, 1e9, -1e9, -1e9];
      this.pv = this.v;
      this.pm = null;
      this.done = false;
      this.dots = this.o.seen ? [] : null;
    }
    save() {
      this.c.save();
      this.deeps.push([this.deep, this.fs, this.ss]);
    }
    restore() {
      this.flush();
      this.c.restore();
      [this.deep, this.fs, this.ss] = this.deeps.pop() || [0, this.fs, this.ss];
      this.v++;
    }
    translate(x, y) {
      this.c.translate(x, y);
      this.v++;
    }
    rotate(a) {
      this.c.rotate(a);
      this.v++;
    }
    scale(x, y) {
      this.c.scale(x, y);
      this.v++;
    }
    transform(...a) {
      this.c.transform(...a);
      this.v++;
    }
    setTransform(...a) {
      this.c.setTransform(...a);
      this.v++;
    }
    resetTransform() {
      this.c.resetTransform();
      this.v++;
    }
    clip(how) {
      this.sync();
      this.flush();
      how ? this.c.clip(this.p, how) : this.c.clip(this.p);
      this.deep++;
      this.done = true;
    }
    gradient(kind, a) {
      return { kind, a, stops: [], addColorStop(k, col) { this.stops.push([k, col]); } };
    }
    createLinearGradient(...a) {
      return this.gradient('line', a);
    }
    createRadialGradient(...a) {
      return this.gradient('round', a);
    }
    // one paint for all of it: [paper, how much]
    paper(v) {
      if (typeof v === 'string') return read(v);
      if (!v || !v.stops) return ['#808080', 0];
      const q = v.stops.map(([, col]) => read(col));
      if (v.kind === 'round') return q[0];
      const a = q[Math.floor(q.length / 2)],
        b = q[Math.ceil(q.length / 2 - 0.5)] || a,
        most = Math.max(...q.map(n => n[1])),
        least = Math.min(...q.map(n => n[1]));
      return [mix(a[0], b[0], 0.5), least < 0.05 ? most * 0.35 : (a[1] + b[1]) / 2];
    }
    get zoom() {
      const m = this.c.getTransform();
      return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
    }
    flat(p, col, a, rule) {
      const c = this.c;
      c.save();
      c.globalAlpha *= a;
      c.fillStyle = col;
      rule ? c.fill(p, rule) : c.fill(p);
      c.restore();
    }
    fill(a, b) {
      const own = a && typeof a === 'object',
        p = own ? a : this.p,
        rule = own ? b : a,
        o = this.o,
        c = this.c;
      if (!own) this.sync();
      this.wait = null; // that was an outline
      this.done = true;
      if (this.fs && this.fs.kind === 'round') return this.glow(this.fs);
      let [col, much] = this.paper(this.fs);
      if (o.dye) col = o.dye(col);
      if (c.globalAlpha * much < 0.05) return;
      if (o.seen) return much * c.globalAlpha > 0.85 && !this.deep && !own && o.seen(p, this.pm, this.ops);
      const B = this.box,
        d = o.dpr,
        w = (B[2] - B[0]) / d / o.u,
        h = (B[3] - B[1]) / d / o.u, // in units of the approved picture
        small = own ? 9 : Math.min(w, h),
        big = Math.max(w, h);
      if (much < 0.97 || this.deep || small < 2.2 || this.c.globalCompositeOperation !== 'source-over') return this.flat(p, o.live || small < 5 || much < 0.97 ? col : this.grain(col, big), much, rule);
      const k = clamp(small / 26, 0.35, 1) * (big > 500 ? 1.15 : 1),
        lift = 2.6 * k * o.u * d,
        e = clamp(0.8 * k, 0.45, 0.9) * o.u * d;
      c.save();
      c.shadowColor = `rgba(${rgb(o.list.shadow[0]).join()},${o.list.shadow[1]})`;
      if (o.live) {
        c.shadowOffsetX = LAMP[0] * -lift;
        c.shadowOffsetY = LAMP[1] * -lift;
        c.fillStyle = col;
        rule ? c.fill(p, rule) : c.fill(p);
        return c.restore();
      }
      const m = c.getTransform();
      c.shadowOffsetX = LAMP[0] * -(lift + e);
      c.shadowOffsetY = LAMP[1] * -(lift + e);
      c.setTransform(m.a, m.b, m.c, m.d, m.e + LAMP[0] * e, m.f + LAMP[1] * e);
      c.fillStyle = edgeOf(col, o.list.glow, 0.22);
      rule ? c.fill(p, rule) : c.fill(p);
      c.setTransform(m);
      c.shadowColor = 'transparent';
      c.fillStyle = this.grain(col, big);
      rule ? c.fill(p, rule) : c.fill(p);
      c.restore();
    }
    grain(col, big) {
      const o = this.o,
        q = paint(this.c, col, big > 260 ? 'roll' : 'sponge', big > 60 ? 0.6 : 0.4, o.u, o.dpr);
      if (typeof q !== 'string') {
        // the grain lies still, whatever has been turned
        const m = this.c.getTransform();
        q.setTransform(m.inverse());
      }
      return q;
    }
    // what glows is two flat rings, one in the other
    glow(g) {
      const [x, y, , X, Y, r] = g.a,
        c = this.c,
        q = g.stops.map(([k, col]) => [k, ...read(col)]);
      if (this.o.seen) return;
      const much = q[0][2];
      if (much > 0.96 && q[q.length - 1][2] > 0.9) return this.flat(this.p, q[0][1], 1);
      for (const [k, a] of [
        [0.72, 0.16],
        [0.4, 0.26]
      ]) {
        c.save();
        c.globalAlpha *= Math.min(1, a * much * 1.3);
        c.fillStyle = q[0][1];
        c.beginPath();
        c.ellipse(X, Y, r * k, r * k, 0, 0, 7);
        c.fill();
        c.restore();
      }
    }
    stroke(a) {
      if (a && typeof a === 'object') return this.rod(a);
      this.sync();
      if (this.done) return (this.done = false); // an outline, of something that has been cut already
      const c = this.c;
      this.wait = { p: this.p, m: this.pm, ss: this.ss, w: c.lineWidth, cap: c.lineCap, join: c.lineJoin, dash: c.getLineDash(), off: c.lineDashOffset, a: c.globalAlpha, deep: this.deep };
    }
    // Is what has been stroked a thing of its own? Nobody has filled it, so it is: a pole, a wire.
    flush() {
      const q = this.wait;
      if (!q) return;
      this.wait = null;
      const c = this.c;
      c.save();
      c.setTransform(q.m);
      Object.assign(c, { lineWidth: q.w, lineCap: q.cap, lineJoin: q.join, globalAlpha: q.a, lineDashOffset: q.off });
      c.setLineDash(q.dash);
      this.rod(q.p, q.ss);
      c.restore();
    }
    rod(p, ss = this.ss) {
      const o = this.o,
        c = this.c;
      let [col, much] = this.paper(ss);
      if (o.seen || much < 0.05) return;
      if (o.dye) col = o.dye(col);
      const z = this.zoom,
        w = (c.lineWidth * z) / o.dpr;
      c.save();
      c.strokeStyle = col;
      c.globalAlpha *= much;
      if (w < 1.05) c.lineWidth = (1.05 * o.dpr) / z;
      if (w > 1.6 * o.u && much > 0.9 && !this.deep) {
        c.shadowColor = `rgba(${rgb(o.list.shadow[0]).join()},${o.list.shadow[1] * 0.8})`;
        c.shadowOffsetX = -1.1 * o.u * o.dpr;
        c.shadowOffsetY = 1.2 * o.u * o.dpr;
      }
      c.stroke(p);
      c.restore();
    }
    fillRect(x, y, w, h) {
      this.beginPath();
      this.add('rect', [x, y, w, h]);
      this.fill();
    }
    strokeRect(x, y, w, h) {
      this.beginPath();
      this.add('rect', [x, y, w, h]);
      this.stroke();
    }
    drawImage(...a) {
      this.flush();
      if (!this.o.seen) this.c.drawImage(...a);
    }
    fillText(t, x, y) {
      this.flush();
      if (this.o.seen) return;
      this.c.fillStyle = this.paper(this.fs)[0];
      this.c.fillText(t, x, y);
    }
    strokeText() {}
    measureText(t) {
      return this.c.measureText(t);
    }
    getTransform() {
      return this.c.getTransform();
    }
    setLineDash(q) {
      this.c.setLineDash(q);
    }
    getLineDash() {
      return this.c.getLineDash();
    }
    get fillStyle() {
      return this.fs;
    }
    set fillStyle(v) {
      this.fs = v;
    }
    get strokeStyle() {
      return this.ss;
    }
    set strokeStyle(v) {
      this.ss = v;
    }
  }
  for (const op of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'closePath'])
    Scissors.prototype[op] = function (...a) {
      this.add(op, a);
    };
  for (const k of ['globalAlpha', 'globalCompositeOperation', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'imageSmoothingEnabled', 'imageSmoothingQuality'])
    Object.defineProperty(Scissors.prototype, k, {
      get() {
        return this.c[k];
      },
      set(v) {
        if (this.wait && k !== 'font') this.flush();
        this.c[k] = v;
      }
    });
  const scissors = (P.scissors = (c, o) => new Scissors(c, o));

  /* ---------- outlines, for whoever has to know what is in front of her ---------- */
  // A path as straight lines, in pixels of the pond: [[x, y, x, y, ..], ..]
  function lines(ops, m, k) {
    const out = [];
    let q = null,
      X = 0,
      Y = 0;
    const put = (x, y) => {
        X = x;
        Y = y;
        if (!q) out.push((q = []));
        q.push((m.a * x + m.c * y + m.e) / k, (m.b * x + m.d * y + m.f) / k);
      },
      round = (x, y, rx, ry, t, a, b, back) => {
        if (back ? b > a : b < a) b += back ? -Math.PI * 2 : Math.PI * 2;
        for (let i = 0; i <= 14; i++) {
          const v = lerp(a, b, i / 14),
            p = Math.cos(v) * rx,
            s = Math.sin(v) * ry;
          put(x + p * Math.cos(t) - s * Math.sin(t), y + p * Math.sin(t) + s * Math.cos(t));
        }
      };
    for (const [op, a] of ops) {
      if (op === 'moveTo') {
        q = null;
        put(...a);
      } else if (op === 'lineTo') put(...a);
      else if (op === 'quadraticCurveTo') {
        const x = X,
          y = Y;
        for (const t of [0.33, 0.67, 1]) put((1 - t) ** 2 * x + 2 * t * (1 - t) * a[0] + t * t * a[2], (1 - t) ** 2 * y + 2 * t * (1 - t) * a[1] + t * t * a[3]);
      } else if (op === 'bezierCurveTo') {
        const x = X,
          y = Y;
        for (const t of [0.25, 0.5, 0.75, 1])
          put(
            (1 - t) ** 3 * x + 3 * t * (1 - t) ** 2 * a[0] + 3 * t * t * (1 - t) * a[2] + t ** 3 * a[4],
            (1 - t) ** 3 * y + 3 * t * (1 - t) ** 2 * a[1] + 3 * t * t * (1 - t) * a[3] + t ** 3 * a[5]
          );
      } else if (op === 'arc') round(a[0], a[1], a[2], a[2], 0, a[3], a[4], a[5]);
      else if (op === 'ellipse') round(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]);
      else if (op === 'rect' || op === 'roundRect') {
        q = null;
        put(a[0], a[1]);
        put(a[0] + a[2], a[1]);
        put(a[0] + a[2], a[1] + a[3]);
        put(a[0], a[1] + a[3]);
        q = null;
      } else if (op === 'closePath') q = null;
    }
    return out;
  }
  // Everything somebody would cut, without cutting it: { paths, polys }
  const blind = make(8, 8).getContext('2d');
  function outlines(fn, u) {
    const paths = [],
      polys = [];
    blind.setTransform(1, 0, 0, 1, 0, 0);
    fn(
      scissors(blind, {
        u,
        dpr: 1,
        list: null,
        seen(p, m, ops) {
          const q = new Path2D();
          q.addPath(p, m);
          paths.push(q);
          polys.push(...lines(ops, m, 1));
        }
      })
    );
    return { paths, polys };
  }
  function roofOf(polys, W, hz, n) {
    const out = new Float32Array(n).fill(1),
      s = n / W;
    for (const L of polys)
      for (let i = 0; i < L.length; i += 2) {
        const j = (i + 2) % L.length,
          [ax, ay, bx, by] = [L[i], L[i + 1], L[j], L[j + 1]],
          lo = Math.min(ax, bx) * s,
          hi = Math.max(ax, bx) * s;
        for (let m = Math.max(0, Math.floor(lo)); m <= Math.min(n - 1, Math.floor(hi)); m++) {
          const t = clamp(((m + 0.5) / s - ax) / (bx - ax || 1e-9));
          out[m] = Math.min(out[m], lerp(ay, by, t) / hz);
        }
      }
    return out;
  }

  /* ---------- the hours of a place ---------- */
  // Out of the light it always had: the same hues, in matt paints, in the form the garden has them. own: what is mixed by hand for it.
  // The same list, for somebody who asks how much of the night it is.
  const at = (id, L, h) => ({ ...L, pond: id, dawn: 0, noon: 0, dusk: 0, night: 0, [h]: 1 });
  const kept = {};
  function hoursOf(id, own = {}) {
    if (kept[id]) return kept[id];
    const base = D('light').hours,
      art = ART()[id].light,
      m = v => read(v)[0];
    return (kept[id] = Object.fromEntries(
      Object.keys(base).map(h => {
        const o = { ...art[h], ...(own.all || {}), ...(own[h] || {}) },
          b = base[h],
          sky = o.sky.map(m),
          water = o.water.map(m),
          [far, mid, near, frame] = [o.far, o.mid, o.near, o.frame].map(m),
          list = {
            ...b,
            sky,
            far,
            mid,
            near,
            water,
            frame,
            shade: 0,
            rings: [sky[0], mix(sky[0], sky[1], 0.5), sky[1], mix(sky[1], sky[2], 0.5), mix(sky[2], b.glow, 0.15)],
            farlit: mix(far, b.glow, 0.14),
            bank: near,
            grass: mix(near, b.glow, 0.2),
            sheets: [water[0], mix(water[0], water[1], 0.55), water[1], mix(water[1], water[2], 0.5), water[2]],
            reed: frame,
            reedlit: mix(frame, near, 0.5)
          };
        return [h, { ...list, ...(own.more ? own.more(list, h) : {}), ...((own.lists || {})[h] || {}) }];
      })
    ));
  }

  /* ---------- a place, with everything in it ---------- */
  // it: what is cut anew. land(pen, g, L): the far bank. The strip at its foot is the same everywhere: cows stand on it.
  function pond(id, it) {
    const art = () => ART()[id],
      kindly = Object.assign(
        {
          hours: () => hoursOf(id, it.paints),
          sheets: () => ['garden', 'garden-paper', 'moon', 'water', 'water-dusk'],
          water: () => 'water.paper@dusk',
          dye: true,
          loose: true,
          bank: true,
          draw(c, g, L) {
            art().far(c, g.W, g.hz, g.U, L);
          }
        },
        it
      ),
      strip = (c, g, L) => {
        if (!kindly.bank) return;
        const r = seeded(id.length * 7 + 3),
          u = g.u,
          n = Math.ceil(g.W / (46 * u)) + 1;
        c.beginPath();
        c.moveTo(-9, g.line + 4 * u);
        c.lineTo(-9, g.hz - 22 * u);
        for (let i = 0; i <= n; i++) c.lineTo((i + (r() - 0.5) * 0.5) * 46 * u, g.hz - (20 + r() * 5) * u);
        c.lineTo(g.W + 9, g.hz - 22 * u);
        c.lineTo(g.W + 9, g.line + 4 * u);
        c.closePath();
        c.fillStyle = L.bank;
        c.fill();
      };
    kindly.land = (c, g, list, hour) => {
      const L = at(id, list, hour);
      c.save();
      c.beginPath();
      c.rect(0, 0, g.W, g.line);
      c.clip();
      const pen = scissors(c, { u: g.u, dpr: g.dpr, list: L });
      kindly.draw(pen, g, L, hour);
      pen.flush();
      strip(pen, g, L);
      if (kindly.shore) kindly.shore(pen, g, L, hour);
      pen.flush();
      c.restore();
    };
    const seen = g => {
      const key = [g.key, TE.scene && TE.scene.moon.x].join();
      if (g.seenAt !== key) {
        g.seenAt = key;
        const L = at(id, kindly.hours().noon, 'noon');
        g.seen = outlines(c => {
          kindly.draw(c, g, L, 'noon');
          strip(c, g, L);
        }, g.u);
      }
      return g.seen;
    };
    kindly.far = (q, g) => seen(g).paths;
    kindly.roof = (q, n, g) => roofOf(seen(g).polys, g.W, g.hz, n);
    // What toads sit on: its own old one, cut out.
    kindly.pad = (c, x, y, r, n, L, dpr, k) => {
      const pen = scissors(c, { u: r / 80, dpr, list: L, dye: col => mix(col, L.rings[1], k) });
      (it.leaf || art().pad)(pen, x, y, r, { notch: n }, L);
      pen.flush();
    };
    PONDS[id] = kindly;
  }
  const live = (c, L) => scissors(c, { u: P.now.u, dpr: P.now.dpr, list: L, live: true });
  // Whatever moves there, and what stands at the front.
  P.lively = (name, id) => {
    const A = ART()[id],
      own = PONDS[id];
    return (c, W, H, s, L) => {
      const pen = live(c, P.now.list),
        U = Math.min(W, H * 1.15);
      pen.save();
      if (own[name]) own[name](pen, W, H, s.horizon * H, U, L, s.t, s);
      else if (!A[name]) null;
      else if (name === 'front') A.front(pen, W, H, U, L, s.t);
      else A[name](pen, W, H, s.horizon * H, U, L, s.t);
      pen.restore();
      pen.flush();
      return true;
    };
  };

  for (const id of ['drain', 'golf', 'desert', 'forest', 'moat', 'frozen', 'tarn']) pond(id, {});
})(typeof window !== 'undefined' ? window : globalThis);
