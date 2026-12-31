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
      const own = a && typeof a === 'object' && !Array.isArray(a),
        rule = own ? b : a,
        o = this.o,
        c = this.c;
      if (!own) this.sync();
      this.wait = null; // that was an outline
      this.done = true;
      if (this.fs && this.fs.kind === 'round') return this.glow(this.fs);
      if (!own && this.ops.length > 15 && this.ops.every(([op, a], i) => (i % 2 ? op === 'arc' && a[4] - a[3] > 6 : op === 'moveTo'))) this.tear();
      const p = own ? a : this.p;
      let [col, much] = this.paper(this.fs);
      if (o.dye) col = o.dye(col);
      if (c.globalAlpha * much < 0.05 || (o.only && (o.only === 'solid') !== c.globalAlpha * much > 0.9)) return;
      if (o.instead && o.instead(much * c.globalAlpha)) return;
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
        q = paint(this.c, hex(rgb(col).map(v => Math.min(255, Math.round(v / 5) * 5))), big > 260 ? 'roll' : 'sponge', big > 60 ? 0.6 : 0.4, o.rough || o.u, o.dpr);
      if (q.setTransform) {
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
      if (o.seen || much < 0.05 || (o.only && (o.only === 'solid') === c.getLineDash().length > 0)) return;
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
    // A row of balls was a cloud, or a wood. Out of paper it is one long strip, torn along the top and the bottom of the balls.
    tear() {
      const u = this.o.u,
        r = seeded(this.ops.length * 13 + 5),
        balls = this.ops.filter((_, i) => i % 2).map(([, a]) => a).sort((a, b) => a[0] - b[0]),
        gap = 30 * u,
        rows = [[]];
      for (const q of balls) {
        const row = rows[rows.length - 1],
          last = row[row.length - 1];
        if (last && q[0] - q[2] > last[0] + last[2] + gap) rows.push([q]);
        else row.push(q);
      }
      this.p = new Path2D();
      this.ops = [];
      for (const row of rows) {
        const up = [],
          low = [];
        row.forEach(([x, y, R], i) => {
          if (i % 2 && row.length > 6) return; // fewer, and longer
          const flat = 0.62 + r() * 0.5;
          up.push([x - R * 0.9, y - R * 0.12 + (r() - 0.5) * R * 0.3], [x + (r() - 0.5) * R * 0.4, y - R * flat]);
          low.push([x, y + R * (0.7 + r() * 0.35)]);
        });
        const a = row[0],
          b = row[row.length - 1],
          rough = pts => pts.flatMap(([x, y], i) => {
              const n = pts[i + 1];
              if (!n) return [[x, y]];
              const m = Math.max(1, Math.round(Math.abs(n[0] - x) / (5 * u)));
              return Array.from({ length: m }, (_, j) => {
                const t = j / m,
                  k = t * t * (3 - 2 * t);
                return [lerp(x, n[0], t), lerp(y, n[1], k) + (j ? (r() - 0.5) * 1.5 * u : 0)];
              });
            }),
          all = [...rough([[a[0] - a[2] * 1.3, a[1] + a[2] * 0.3], ...up, [b[0] + b[2] * 1.4, b[1] + b[2] * 0.35]]), ...rough(low.reverse())];
        all.forEach(([x, y], i) => this.add(i ? 'lineTo' : 'moveTo', [x, y]));
        this.add('closePath', []);
      }
    }
    // Mist, which was nothing at the top and thick at the bottom, is a torn sheet, and another in front of it.
    mist(g) {
      const [x, y, w, h] = this.isVeil,
        o = this.o,
        [col] = read(g.stops[g.stops.length - 1][1]),
        r = seeded(Math.round(w + h)),
        c = this.c;
      if (o.seen || o.live || g.stops[0][1].includes && read(g.stops[0][1])[1] > read(g.stops[g.stops.length - 1][1])[1]) return;
      for (const [from, much] of [
        [0.42, o.firm || 0.5],
        [0.68, o.firm || 0.85]
      ]) {
        const up = [],
          n = Math.ceil(w / (9 * o.u));
        let v = 0;
        for (let i = 0; i <= n; i++) {
          if (i % 6 === 0) v = r();
          up.push([x + (i / n) * w, y + h * (from + 0.16 * Math.sin(i * 0.23 + from * 9) * v + 0.1 * (r() - 0.5) * 0.5)]);
        }
        for (const [dy, fill, a] of [
          [1.6 * o.u, `rgb(${rgb(o.list.shadow[0]).join()})`, 0.16],
          [0, o.firm ? mix(col, o.list.far, from < 0.5 ? 0.62 : 0.4) : col, much]
        ]) {
          c.save();
          c.globalAlpha *= a;
          c.beginPath();
          c.moveTo(x - 9, y + h);
          for (const p of up) c.lineTo(p[0], p[1] - dy);
          c.lineTo(x + w + 9, y + h);
          c.closePath();
          c.fillStyle = fill;
          c.fill();
          c.restore();
        }
      }
    }
    fillRect(x, y, w, h) {
      if (this.o.bare) return; // only what stands there, and not what it stands on
      const v = this.fs;
      if (v && v.kind === 'line' && Math.min(...v.stops.map(q => read(q[1])[1])) < 0.05) {
        this.flush();
        this.isVeil = [x, y, w, h];
        this.mist(v);
        this.isVeil = null;
        return;
      }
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
      if (!this.o.seen && !this.o.bare && !this.o.plain) this.c.drawImage(...a);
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
  // A canvas that writes down what is done to it, to be done later, a little in each frame: todo. How the paper lies is known at once.
  P.later = real => {
    const t = make(1, 1).getContext('2d'),
      todo = [],
      kept = [],
      it = {
        todo,
        canvas: real.canvas,
        getTransform: () => t.getTransform(),
        getLineDash: () => t.getLineDash(),
        measureText: q => real.measureText(q),
        paper: (...a) => ({ mixed: () => paint(real, ...a) }) // mixing the paint is most of the work
      };
    let own = {};
    t.setTransform(real.getTransform());
    for (const f of ['save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'setLineDash'])
      it[f] = (...a) => {
        t[f](...a);
        if (f === 'save') kept.push({ ...own });
        else if (f === 'restore') own = kept.pop() || own;
        todo.push(c => c[f](...a));
      };
    for (const f of ['beginPath', 'moveTo', 'lineTo', 'rect', 'ellipse', 'arc', 'closePath', 'clip', 'drawImage']) it[f] = (...a) => todo.push(c => c[f](...a));
    // the grain of a paint is one pattern for all: it has to be turned the right way again before each go
    for (const [f, k] of [
      ['fill', 'fillStyle'],
      ['fillRect', 'fillStyle'],
      ['fillText', 'fillStyle'],
      ['stroke', 'strokeStyle']
    ])
      it[f] = (...a) => {
        const v = own[k],
          m = v && t.getTransform().inverse();
        todo.push(c => {
          if (v) {
            const q = v.mixed();
            if (q.setTransform) q.setTransform(m);
            c[k] = q;
          }
          c[f](...a);
        });
      };
    for (const k of ['globalAlpha', 'globalCompositeOperation', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'shadowBlur', 'font', 'textAlign', 'textBaseline', 'imageSmoothingEnabled', 'imageSmoothingQuality'])
      Object.defineProperty(it, k, {
        get: () => own[k] || t[k],
        set(v) {
          own[k] = v && v.mixed ? v : null;
          if (own[k]) return;
          t[k] = v;
          todo.push(c => (c[k] = v));
        }
      });
    return it;
  };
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
            reedlit: mix(frame, near, 0.5),
            cloud: { dawn: mix(sky[2], '#f4eedb', 0.55), noon: '#f7f5ec', dusk: mix(mix(sky[0], sky[1], 0.4), '#f0dcc0', 0.16), night: mix(mix(sky[0], sky[1], 0.7), '#c9d6d2', 0.14) }[h]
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
    if (it.rim)
      kindly.round = (c, g, list, hour) => {
        const L = at(id, list, hour);
        c.save();
        c.beginPath();
        c.rect(0, 0, g.W, g.line);
        c.clip();
        const pen = scissors(c, { u: g.u, dpr: g.dpr, list: L });
        it.rim(pen, g, L, hour);
        pen.flush();
        c.restore();
      };
    // The same pen for what lies below the line.
    for (const name of ['bed', 'lies'])
      if (it[name])
        kindly[name] = (c, g, list, hour, slid) => {
          const L = at(id, list, hour);
          c.save();
          c.beginPath();
          c.rect(0, g.line, g.W, g.H);
          c.clip();
          const pen = scissors(c, { u: g.u, dpr: g.dpr, list: L, live: name === 'lies' });
          it[name](pen, g, L, hour, slid);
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
      const pen = scissors(c, {
        u: r / 80,
        rough: 1.2 ** Math.round(Math.log(r / 80) / Math.log(1.2)), // no two are of one size, but nobody can tell a tenth in the grain of the paper
        dpr,
        list: L,
        dye: col => {
          const [R, G, B] = rgb(col);
          return mix(it.lid && G > R && G > B ? mix(col, ...it.lid) : col, L.rings[1], k);
        }
      });
      (it.leaf || art().pad)(pen, x, y, r, { notch: n }, L);
      pen.flush();
    };
    if (it.again) kindly.tall = tallOf(id, it.again);
    PONDS[id] = kindly;
  }
  const live = (c, L) => scissors(c, { u: P.now.u, dpr: P.now.dpr, list: L, live: true });
  // What is so tall that the clouds go by behind it. It is cut once, and laid over them in every frame.
  const tallOf = (id, it) => ({
    boxes: it.boxes,
    cut([x, y, w, h], g, list, hour) {
      const d = g.dpr,
        X = Math.floor(x * d),
        Y = Math.floor(y * d),
        cv = make(w * d, h * d),
        c = cv.getContext('2d');
      c.setTransform(d, 0, 0, d, -X, -Y);
      const pen = scissors(c, { u: g.u, dpr: d, list, only: 'solid', dye: it.dye });
      it.draw(pen, g, at(id, list, hour));
      pen.flush();
      return { cv, x: X, y: Y };
    }
  });
  // Over there they put things in front of the stars again when it is night. Here no star has ever been in front of them.
  const day = L => ({ ...L, night: 0, dusk: L.dusk + L.night / 0.3 });
  // Whatever moves there, and what stands at the front.
  P.lively = (name, id) => {
    const A = ART()[id],
      own = PONDS[id];
    return (c, W, H, s, L) => {
      if (name === 'extra' && own.tall) {
        const m = c.getTransform(),
          { put } = P.now; // while the pond changes its size the shore is not where it was cut for
        c.save();
        c.globalAlpha *= P.now.fade; // on the way from one pond to another it comes and goes with the rest
        if (!put) c.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f));
        for (const q of P.now.g.now.slice(6)) put ? put(q) : c.drawImage(q.cv, q.x, q.y);
        c.restore();
      }
      const paint = c => {
        const pen = live(c, P.now.list),
          U = Math.min(W, H * 1.15);
        pen.save();
        c.globalAlpha *= P.now.fade;
        if (own[name]) own[name](pen, W, H, s.horizon * H, U, L, s.t, s);
        else if (!A[name]) null;
        else if (name === 'front') A.front(pen, W, H, U, L, s.t);
        else A[name](pen, W, H, s.horizon * H, U, L, s.t);
        pen.restore();
        pen.flush();
      };
      if (name === 'front') P.fore(c, W, H, s, paint);
      else paint(c);
      return true;
    };
  };

  /* ================= what is cut anew ================= */
  // Straight cuts, or [x, y] as shares: a piece of paper with these corners.
  const cut = (c, pts, col) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  const bent = (c, pts, col) => {
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  };
  // Round, as somebody with scissors does it: in so many cuts.
  const round = (c, x, y, rx, ry, col, n = 13, seed = 3) => {
    const r = seeded(seed);
    cut(
      c,
      Array.from({ length: n }, (_, i) => {
        const a = ((i + (r() - 0.5) * 0.3) / n) * Math.PI * 2;
        return [x + Math.cos(a) * rx * (0.97 + r() * 0.05), y + Math.sin(a) * ry * (0.97 + r() * 0.05)];
      }),
      col
    );
  };
  const rod = (c, pts, w, col) => {
    c.lineCap = c.lineJoin = 'round';
    line(c, pts, w, col);
  };
  // What the old picture of the water had standing in it, without the water.
  const standing = (id, c, g, L) => {
    c.flush();
    c.o.bare = true;
    ART()[id].water(c, g.W, g.H, g.hz, g.U, L);
    c.flush();
    c.o.bare = false;
  };

  /* ---------- the storm drain ---------- */
  // A round mouth, and the water makes it whole. The town is lit, and nobody there has ever looked this way.
  const mouth = g => {
    const x = g.W * 0.54,
      [mx, my] = g.moon.gone ? [g.W * TE.scene.moon.x, g.H * TE.scene.moon.y] : [g.moon.x, g.moon.y];
    return [x, g.line, Math.hypot(mx - x, g.line - my) + g.U * 0.135];
  };
  function barrel(c, g, L) {
    const r = courses(c, mouth(g), g.W, L);
    ladder(c, g, L, r);
  }
  // W: how much of it there is to be seen, from one side to the other.
  function courses(c, [x, y, R], W, L) {
    const r = seeded(23),
      N = 21,
      brick = k => mix('#8f5a48', L.frame, k),
      rings = [1.075, 1.2, 1.36, 1.56, 1.82, 2.16, 2.6],
      p = (a, q) => [x + Math.cos(a) * R * q, y + Math.sin(a) * R * q];
    c.beginPath();
    c.rect(-9, -9, W + 18, y + 9);
    c.moveTo(x + R * 1.03, y);
    c.arc(x, y, R * 1.03, 0, Math.PI * 2, true);
    c.fillStyle = brick(0.9);
    c.fill('evenodd');
    // from the outside inwards, and each course lies on the one before
    for (let i = rings.length - 2; i >= 0; i--) {
      for (let j = 0; j < N; j++) {
        const a = Math.PI + ((j + (i % 2) * 0.5) / N) * Math.PI * 1.02,
          b = a + (Math.PI / N) * 0.93,
          mid = (a + b) / 2,
          j1 = () => (r() - 0.5) * 0.02,
          // the light comes in from the right, so there is more of it on the left
          lit = clamp(0.5 - Math.cos(mid) * 0.32 - i * 0.13 + (r() - 0.5) * 0.12, 0.04, 0.62),
          [q0, q1] = [rings[i], rings[i + 1] - 0.022 * (1 + i * 0.4)],
          pts = [p(a + j1(), q0 + j1()), p(mid, q0), p(b + j1(), q0 + j1()), p(b + j1(), q1 + j1()), p(mid, q1), p(a + j1(), q1 + j1())];
        if (pts.every(([X, Y]) => X < -9 || X > W + 9 || Y < -9)) continue;
        cut(c, pts, brick(1 - lit));
      }
    }
    // a course of pale stone round the end of it
    const M = 26;
    for (let j = 0; j < M; j++) {
      const a = Math.PI + (j / M) * Math.PI,
        b = a + (Math.PI / M) * 0.96,
        lit = 0.42 - Math.cos((a + b) / 2) * 0.2 + (r() - 0.5) * 0.08;
      cut(c, [p(a, 0.995), p(b, 0.995), p(b, 1.062 + r() * 0.012), p(a, 1.062 + r() * 0.012)], mix('#b9b4a6', L.frame, 1 - lit));
    }
    return r;
  }
  // the way out, for anybody with hands
  function ladder(c, g, L, r) {
    const u = g.u,
      y = g.line,
      X = g.W * 0.055,
      z = g.U * 0.036,
      iron = mix('#8b989a', L.frame, 0.42);
    for (let v = g.hz - g.U * 0.02; v > 0; v -= g.U * 0.052) rod(c, [[X - z, v], [X + z, v + (r() - 0.5) * 2 * u]], g.U * 0.0095, iron);
    for (const d of [-1, 1]) rod(c, [[X + d * z, -9], [X + d * z, y]], g.U * 0.0125, mix(iron, '#c8ccc4', 0.12));
  }
  // While the pond changes its size the mouth is another one in every frame. It is walled once, and then that picture is as large as the mouth is, from
  // its middle on the waterline. What stands in it, the ladder and the trolley, is as large as the shore.
  // g.moving: the pond it is on its way to, or if nobody knows that the one it was.
  let wall = null;
  TE.lost.on(() => (wall = null));
  function walled(c, g, L, hour) {
    const [x, y, R] = mouth(g),
      key = [hour, g.dpr, L.frame].join(),
      wide = q => x <= q.x * q.k && g.W - x <= (q.w - q.x) * q.k && y <= q.y * q.k && y <= (q.rungs.h * g.U) / q.U;
    if (wall) wall.k = R / wall.R;
    if (!wall || wall.key !== key || wall.k > 1.2 || !wide(wall)) {
      const to = g.moving,
        [, Y, Q] = mouth(to),
        // it may well get smaller, if nobody knows where it is going, or if it has done so before
        spare = (wall && wall.key === key) || (Math.abs(Q / R - 1) < 0.03 && Math.abs(to.W / g.W - 1) < 0.03) ? 1.5 : 1.03,
        R0 = Math.max(R, Math.min(Q, R * 1.7)),
        more = (now, then) => Math.max((now / R) * spare, (then / Q) * 1.03) * R0,
        W = more(g.W, to.W),
        H = more(y, Y),
        { U, u } = g,
        long = Math.max(y * spare, Y * 1.03),
        deep = y - g.hz,
        // fn paints it on a piece of its own, w by h
        piece = (w, h, fn) => {
          const cv = make(Math.ceil(w * g.dpr), Math.ceil(h * g.dpr)),
            q = cv.getContext('2d');
          q.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
          const pen = scissors(q, { u, dpr: g.dpr, list: L });
          fn(pen);
          pen.flush();
          return { cv, w: cv.width / g.dpr, h: cv.height / g.dpr };
        };
      let r = null;
      wall = {
        ...piece(W, H, pen => (r = courses(pen, [W * 0.54, H, R0], W, L))),
        key,
        R: R0,
        k: R / R0,
        x: W * 0.54,
        y: H,
        U,
        rungs: piece(U * 0.12, long, pen => ladder(pen, { u, U, W: (U * 0.06) / 0.055, hz: long - deep, line: long }, L, r)),
        stands: piece(U * 0.6, U * 0.5, pen => ART().drain.stands(pen, U * 1.5, U, U * 0.438, U, L))
      };
    }
    const { k, rungs, stands } = wall,
      z = g.U / wall.U,
      dot = v => (z === 1 ? Math.round(v * g.dpr) / g.dpr : v),
      lay = (q, x, y) => c.c.drawImage(q.cv, dot(x), dot(y), q.w * z, q.h * z);
    // there are no bricks in the mouth itself, so it is laid round that: above, to the left, to the right
    const side = Math.max(x, g.W - x),
      [a, b] = side < R * 0.9 ? [side + 9, Math.sqrt(R * R - side * side)] : [R * 0.7, R * 0.7],
      dots = v => Math.round(v * g.dpr) / g.dpr,
      top = dots(Math.max(0, y - b + 4)),
      end = Math.ceil(y * g.dpr) / g.dpr;
    for (const [X, Y, w, h] of [[0, 0, g.W, top], [0, top, dots(x - a), end - top], [dots(x + a), top, g.W - dots(x + a), end - top]])
      if (w > 0 && h > 0) c.c.drawImage(wall.cv, ((X - x) / k + wall.x) * g.dpr, ((Y - y) / k + wall.y) * g.dpr, (w / k) * g.dpr, (h / k) * g.dpr, X, Y, w, h);
    lay(rungs, g.W * 0.055 - g.U * 0.06, y - rungs.h * z);
    lay(stands, g.W * 0.2 - g.U * 0.3, g.hz + g.U * 0.062 - stands.h * z);
  }
  pond('drain', {
    mouth,
    hold: 0.54, // the middle of the mouth, and of what the water makes of it
    still: () => (wall = null),
    paints: {
      night: { sky: ['#0b1428', '#1b2c4a', '#3d4c62'], far: '#33456a', mid: '#1f2d4c', near: '#141d33', water: ['#5e6f86', '#1f3350', '#0b1426'], frame: '#0a0f1c' },
      dusk: { sky: ['#1a2344', '#4a4766', '#b98768'], far: '#5d5a76', mid: '#38395a', near: '#23253f', water: ['#b98a6e', '#484a6c', '#14182f'], frame: '#0d1120' },
      dawn: { sky: ['#26375a', '#5d6c86', '#cfa58c'], far: '#7d7d92', mid: '#454f70', near: '#2a3350', water: ['#c39a86', '#465a7c', '#141d38'], frame: '#0d1222' },
      noon: { sky: ['#2c4a70', '#547c9c', '#a9b9bb'], far: '#6d88a0', mid: '#3c5270', near: '#24334e', water: ['#93a9b2', '#34587a', '#101f3a'], frame: '#0c1424' }
    },
    // How wide it is goes by the Moon, so it does not belong to the shore, and is laid round it.
    rim(c, g, L, hour) {
      if (g.moving) return walled(c, g, L, hour);
      barrel(c, g, L);
      ART().drain.stands(c, g.W, g.H, g.hz, g.U, L);
    },
    // The barrel again, upside down and in slivers, and what is left of the lamps.
    lies(c, g, L, hour, slid) {
      const k = g.dpr,
        key = hour + g.key;
      if (!g.arch || g.archOf !== key) {
        g.archOf = key;
        g.arch = make(g.w, g.cut);
        const q = g.arch.getContext('2d');
        q.setTransform(k, 0, 0, k, 0, 0);
        const pen = scissors(q, { u: g.u, dpr: k, list: L });
        barrel(pen, g, L);
        pen.flush();
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'source-atop';
        q.globalAlpha = 0.42;
        q.fillStyle = L.sheets[4];
        q.fillRect(0, 0, g.w, g.cut);
      }
      const real = c.c,
        u = g.u * k;
      real.save();
      real.setTransform(1, 0, 0, -1, 0, g.cut * 2);
      for (let y = 0, i = 0; y < Math.min(g.h - g.cut, g.cut - 4); i++) {
        const h = Math.max(2, Math.round((5 + y / u / 14) * u)),
          p = y / (g.h - g.cut),
          [sx] = slid(undefined, y / u),
          x = Math.round(((i % 2 ? 1 : -1) * (1.5 + p * 7) + sx * 0.5 + Math.sin(i * 2.7) * p * 6) * u),
          from = g.cut - y - h;
        if (from < 0) break;
        real.drawImage(g.arch, 0, from, g.w, h, x, from, g.w, h);
        y += h;
      }
      real.restore();
      const r = seeded(8);
      for (const p of [0.21, 0.335, 0.46, 0.585, 0.71, 0.9])
        for (let i = 0; i < 5; i++) {
          const x = p * g.W + (22 / 1000) * g.U + (r() - 0.5) * 9 * g.u + slid(0)[0] * g.u,
            y = g.line + (5 + i * 9 + r() * 3) * g.u,
            w = (13 - i * 1.6 + r() * 5) * g.u;
          cut(c, [[x - w, y], [x, y - 1.4 * g.u], [x + w, y], [x, y + 1.2 * g.u]], mix('#d9a441', L.sheets[1], 0.12 + i * 0.13));
        }
      ART().drain.stands(c, g.W, g.H, g.hz, g.U, L);
    },
    extra(c, w, h, hz, u, L, t) {
      const n = Math.floor(t / 3.4),
        a = t - n * 3.4,
        q = seeded(n * 71 + 9),
        x = w * (0.16 + q() * 0.7),
        y = hz + (h - hz) * (0.12 + q() * 0.8),
        f = a * a * 4,
        z = (a - 0.5) / 1.2;
      if (z < 0) cut(c, [[x, y * f - u * 0.018], [x + u * 0.003, y * f - u * 0.004], [x, y * f], [x - u * 0.003, y * f - u * 0.004]], mix(L.water[0], '#f4f3e2', 0.6));
      else if (z < 1) P.ring(c.c, x, y, u * (0.008 + z * 0.05), z, 1);
    }
  });

  /* ---------- the seventh hole ---------- */
  pond('golf', {
    lid: ['#3f7d5a', 0.38], // or you would not see yourself on it
    paints: {
      dawn: { sky: ['#8fbcc8', '#c4dccb', '#f0e6c4'], far: '#a9cba6', mid: '#86b272', near: '#4c8450', water: ['#d9e4cc', '#74a9b4', '#33708c'], frame: '#1c4a3c' },
      noon: { sky: ['#6aaed0', '#a4d2da', '#dcece0'], far: '#a5c9a6', mid: '#82ab72', near: '#4f8558', water: ['#c0e0de', '#5a9fbe', '#2a688e'], frame: '#17463a' },
      dusk: { sky: ['#4c6690', '#a98f98', '#e6bb84'], far: '#98a06c', mid: '#6f8c4e', near: '#3b6147', water: ['#e2b98e', '#66779a', '#2b3f66'], frame: '#142e36' },
      night: { sky: ['#122340', '#274a66', '#5a8896'], far: '#3f6a74', mid: '#2b5a58', near: '#1a4246', water: ['#76a0aa', '#24506a', '#0e2540'], frame: '#0a1c2a' }
    },
    extra: (c, w, h, hz, u, L, t) => ART().golf.extra(c, w, h, hz, u, day(L), t),
    // It has been mown, and one may see that, but it is not the first thing one sees.
    draw(c, g, L) {
      const lawn = mix(L.mid, L.far, 0.42);
      c.o.dye = col => {
        const [r, G, b] = rgb(col);
        return G > r + 6 && G > b + 6 ? mix(col, lawn, 0.5) : col;
      };
      ART().golf.far(c, g.W, g.hz, g.U, L);
      c.flush();
      c.o.dye = null;
    },
    // timber, because a pond ought to have straight sides
    shore(c, g, L) {
      const wood = mix(mix('#a07650', L.near, 0.12), L.frame, L.night * 0.5 + L.dusk * 0.2),
        w = 27 * g.u,
        r = seeded(5);
      for (let x = -w * 0.3; x < g.W; x += w) {
        const y = g.line - (13 + r() * 1.6) * g.u;
        cut(c, [[x + g.u, y], [x + w - g.u, y + (r() - 0.5) * 2 * g.u], [x + w - g.u, g.line + 9], [x + g.u, g.line + 9]], mix(wood, r() > 0.5 ? '#d0a878' : L.frame, 0.1 * r()));
      }
      cut(c, [[-9, g.line - 17 * g.u], [g.W + 9, g.line - 16.4 * g.u], [g.W + 9, g.line - 11 * g.u], [-9, g.line - 11.4 * g.u]], mix(wood, L.glow, 0.24));
    },
    // The shallows, with other people's afternoons lying in them.
    lies(c, g, L, hour, slid) {
      for (const [x, y, wet] of [
        [0.29, 0.84, 0.3],
        [0.335, 0.9, 0.36],
        [0.245, 0.79, 0.42],
        [0.52, 0.1, 0.24],
        [0.485, 0.16, 0.36],
        [0.7, 0.86, 0.32],
        [0.745, 0.8, 0.4],
        [0.12, 0.3, 0.36],
        [0.88, 0.33, 0.36]
      ]) {
        const z = g.U * (0.009 + y * 0.009),
          X = x * g.W,
          Y = g.line + (g.H - g.line) * y,
          paper = q => mix(mix(q, L.frame, L.night * 0.4), L.water[1], wet);
        round(c, X, Y, z, z, paper('#b8c6c8'), 11);
        c.save();
        c.beginPath();
        c.arc(X, Y, z * 0.97, 0, 7);
        c.clip();
        round(c, X + z * 0.24, Y - z * 0.24, z, z, paper('#f4f1e4'), 11);
        for (const [a, b] of [[-0.3, -0.3], [0.3, -0.42], [0.05, 0.1], [0.5, 0.1], [-0.4, 0.28]]) round(c, X + a * z, Y + b * z, z * 0.12, z * 0.1, paper('#b8c6c8'), 6);
        c.restore();
        // the water goes over the lower third of it
        const d = slid(undefined, 200 * y)[0] * 0.3 * g.u;
        cut(c, [[X - z * 1.9 + d, Y + z * 0.5], [X + d, Y + z * 0.3], [X + z * 2 + d, Y + z * 0.46], [X + z * 0.4 + d, Y + z * 1.1], [X - z * 0.8 + d, Y + z * 1.1]], L.sheets[y > 0.6 ? 4 : y > 0.25 ? 2 : 1]);
      }
    }
  });

  /* ---------- the desert ---------- */
  const shoreAt = (g, k) =>
    ART().desert.open.map(p => {
      const a = Math.atan2((p[1] - 0.5) * 1.2, p[0] - 0.5);
      return [p[0] * g.W + Math.cos(a) * k * g.U, g.hz + p[1] * (g.H - g.hz) + 0.012 * g.U + Math.sin(a) * k * g.U * 0.36];
    });
  pond('desert', {
    paints: {
      dawn: { sky: ['#8c93a8', '#d3ab9a', '#f0dab0'], far: '#cda592', mid: '#b07a62', near: '#c39a6c', water: ['#ecd3a8', '#92aa9e', '#47706e'], frame: '#4a2f34' },
      noon: { sky: ['#9cc0be', '#d3d6b8', '#f0e2b6'], far: '#dcb08c', mid: '#b9714e', near: '#d3a468', water: ['#e6dcb4', '#86ac9f', '#41736f'], frame: '#543230' },
      dusk: { sky: ['#4a4664', '#8d6a6c', '#dba56c'], far: '#9c6c68', mid: '#7f4c4a', near: '#a27050', water: ['#dba878', '#7a6c7a', '#36385a'], frame: '#33203a' },
      night: { sky: ['#1a1a38', '#34325a', '#66608c'], far: '#4e4a78', mid: '#3a345c', near: '#4b416a', water: ['#8a82ae', '#343c68', '#14183a'], frame: '#17122c' }
    },
    extra: (c, w, h, hz, u, L, t) => ART().desert.extra(c, w, h, hz, u, day(L), t),
    // Pink is for tongues: the fruit is as dark as it is when somebody has waited for it.
    front(c, w, h, hz, u, L, t) {
      const red = mix('#8a3038', L.frame, 0.22);
      c.o.dye = col => {
        const [r, g, b] = rgb(col);
        return r - g > 60 && b > g + 8 ? red : col;
      };
      ART().desert.front(c, w, h, u, L, t);
      c.flush();
    },
    pool: (p, g) => smooth(p, shoreAt(g, -0.006)),
    // Dried mud, plate beside plate, and in it where the water was last week, yesterday, and this morning.
    bed(c, g, L) {
      const plate = mix(L.near, L.mid, 0.12),
        gap = mix(L.mid, L.frame, 0.62),
        r = seeded(6),
        u = g.u;
      cut(c, [[-9, g.line - 9], [g.W + 9, g.line - 9], [g.W + 9, g.H + 9], [-9, g.H + 9]], gap);
      let y = g.line - 7 * u,
        h = 13 * u,
        had = null;
      while (y < g.H) {
        const w = h * 3.1,
          n = Math.ceil(g.W / w) + 2,
          top = had || Array.from({ length: n + 1 }, (_, i) => [(i - 0.6 + (r() - 0.5) * 0.34) * w, y + (r() - 0.5) * h * 0.2]),
          H2 = h * 1.3,
          m = Math.ceil(g.W / (H2 * 3.1)) + 2,
          low = Array.from({ length: m + 1 }, (_, i) => [(i - 0.6 + (r() - 0.5) * 0.34) * H2 * 3.1, y + h + (r() - 0.5) * h * 0.24]);
        // from each corner above to the one below that is nearest
        const foot = top.map(p => low.reduce((a, b) => (Math.abs(b[0] - p[0]) < Math.abs(a[0] - p[0]) ? b : a)));
        for (let i = 0; i < top.length - 1; i++) {
          const [a, b] = [top[i], top[i + 1]],
            [d, e] = [foot[i], foot[i + 1]],
            wide = (b[0] - a[0]) * 0.5;
          // in every other gap the cut runs at a slant, or they would be tiles
          const D1 = [lerp(a[0], d[0], 0.4) + (r() - 0.5) * wide * 0.3, y + h],
            E1 = [lerp(b[0], e[0], 0.4) + (r() - 0.5) * wide * 0.3, y + h],
            mid = [(D1[0] + E1[0]) / 2 + (r() - 0.5) * wide * 0.5, y + h * (1.05 + r() * 0.14)],
            cx = (a[0] + b[0]) / 2,
            cy = y + h / 2,
            s = clamp(1 - (1.5 * u + h * 0.035) / (wide * 0.9), 0.8, 0.97),
            sy = clamp(1 - (1.2 * u + h * 0.06) / (h * 0.5), 0.6, 0.95);
          cut(c, [a, [cx, a[1] + (r() - 0.5) * h * 0.16], b, E1, mid, D1].map(q => [cx + (q[0] - cx) * s, cy + (q[1] - cy) * sy]), mix(plate, r() > 0.4 ? L.glow : L.mid, 0.05 + r() * 0.16));
        }
        y += h;
        h = H2;
      }
      for (const [k, a] of [
        [0.105, 0.13],
        [0.066, 0.18],
        [0.03, 0.34]
      ])
        bent(c, shoreAt(g, k), `rgba(${rgb(mix(gap, L.sheets[4], 0.3)).join()},${a})`);
      bent(c, shoreAt(g, 0.006), mix(gap, L.frame, 0.2)); // the wet edge
    },
    // the edge of the mud is higher than the water, and throws a shadow on it
    lies(c, g, L) {
      const d = 5 * g.u,
        real = c.c,
        p = new Path2D();
      p.rect(-99, -99, g.W + 198, g.H + 198);
      p.addPath(g.pool, new DOMMatrix([1, 0, 0, 1, -d * 0.7, d * 0.75]));
      real.fillStyle = `rgba(${rgb(L.shadow[0]).join()},${L.shadow[1] * 0.75})`;
      real.fill(p, 'evenodd');
    },
    // It was a cow. Then it was a cowboy.
    shore(c, g, L) {
      const dim = (q, k = 0.5) => mix(q, L.frame, L.night * k + L.dusk * k * 0.35),
        ink = mix('#3a2a28', L.frame, 0.5);
      c.save();
      c.translate(g.W * 0.8, g.hz - g.U * 0.016);
      c.rotate(-0.06);
      c.scale(g.U * 0.0021, g.U * 0.0021);
      const bone = dim('#efe6cc', 0.35),
        shade = dim('#cdb99a', 0.38);
      for (const d of [-1, 1]) cut(c, [[d * 7, -19], [d * 18, -20], [d * 26, -24], [d * 31, -34], [d * 32, -24], [d * 27, -15], [d * 18, -12], [d * 8, -11]], d > 0 ? bone : shade);
      cut(c, [[-12, -19], [0, -21], [12, -19], [14, -9], [9, 0], [7, 9], [9, 16], [4, 21], [-4, 21], [-9, 16], [-7, 9], [-9, 0], [-14, -9]], bone);
      cut(c, [[-12, -19], [-6, -20], [-6, -6], [-3, 4], [-4, 21], [-9, 16], [-7, 9], [-9, 0], [-14, -9]], shade);
      for (const d of [-1, 1]) {
        cut(c, [[d * 4, -10], [d * 9, -12], [d * 11, -7], [d * 6, -4]], ink);
        cut(c, [[d * 1.4, 12], [d * 4, 13], [d * 3, 18], [d * 1.6, 17]], ink);
      }
      c.translate(0, -16);
      c.rotate(0.12);
      const felt = dim('#96603f');
      cut(c, [[-13, -2], [-14, -14], [-11, -22], [-5, -23], [0, -19], [5, -23], [11, -22], [14, -14], [13, -2]], felt);
      cut(c, [[-13.4, -9], [0, -5.5], [13.4, -9], [13, -3], [-13, -3]], dim('#c2574a'));
      cut(c, [[-26, -9], [-15, -4], [0, -3], [15, -4], [26, -9], [22, 0], [10, 4], [-10, 4], [-22, 0]], mix(felt, '#f0d9b0', 0.12));
      c.restore();
    }
  });

  /* ---------- the rainforest ---------- */
  const foam = (L, k) => mix(mix(L.glow, '#f4f3e2', 0.5), L.far, k),
    // a torn sheet at the foot of the waterfall: from and to beside it, and how high it stands
    spray = (g, from, to, high, seed) => {
      const r = seeded(seed * 31),
        X = g.W * 0.43,
        Y = g.hz - g.U * 0.03,
        n = Math.round(((to - from) * g.U) / (4.6 * g.u)),
        up = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          hump = Math.pow(Math.sin(Math.PI * t), 0.55) * (0.72 + 0.28 * Math.sin(t * 17 + seed) * Math.sin(t * 7.3 + seed * 2));
        up.push([X + (from + (to - from) * t) * g.U, Y - high * g.U * hump + (r() - 0.5) * 2.6 * g.u]);
      }
      const low = up.filter((_, i) => i % 2).reverse().map(([x]) => [x, Y + (r() - 0.3) * 2.4 * g.u]);
      return [...up, ...low];
    };
  pond('forest', {
    high: 0.42, // it hangs down from above
    hold: 0.43, // the waterfall
    paints: {
      dawn: { sky: ['#8fb39c', '#cdd6ae', '#f0dfb2'], far: '#b0c79c', mid: '#5f9474', near: '#235c48', water: ['#dfdcae', '#5c977a', '#17493c'], frame: '#0d3429' },
      noon: { sky: ['#4f9479', '#93bf84', '#dfe2a4'], far: '#79b07c', mid: '#2f7a58', near: '#114a38', water: ['#b4d79c', '#2f7b5e', '#0a3a2f'], frame: '#082b22' },
      dusk: { sky: ['#35604f', '#8f8f5c', '#e0b574'], far: '#8d9468', mid: '#4d6c4e', near: '#1d4638', water: ['#dcb87c', '#527657', '#123a31'], frame: '#0a271f' },
      night: { sky: ['#0b2823', '#1b4a3c', '#3d765c'], far: '#2f6450', mid: '#1c4b3e', near: '#0f322a', water: ['#5b9478', '#1f5243', '#0a2822'], frame: '#061a16' }
    },
    shore: (c, g, L) => standing('forest', c, g, L),
    // Where the water comes down it used to be balls of haze. It is two sheets, torn, that lie behind the bushes; a third one is in front, and moves.
    draw(c, g, L) {
      let laid = false;
      c.o.firm = 0.94;
      c.o.instead = much => {
        if (Math.abs(much - 0.4) > 0.004) return false;
        if (!laid && (laid = true) && !c.o.seen) {
          cut(c, spray(g, -0.17, 0.2, 0.082, 5), foam(L, 0.5));
          cut(c, spray(g, -0.115, 0.125, 0.056, 8), foam(L, 0.26));
        }
        return true;
      };
      ART().forest.far(c, g.W, g.hz, g.U, L);
      c.flush();
      c.o.instead = null;
    },
    again: {
      boxes: g => [
        [0, 0, g.W * 0.15 + g.U * 0.22, g.hz],
        [g.W * 0.968 - g.U * 0.12, 0, g.W * 0.032 + g.U * 0.12, g.hz]
      ],
      draw: (c, g, L) => ART().forest.extra(c, g.W, g.H, g.hz, g.U, L, 0)
    },
    extra(c, w, h, hz, u, L, t) {
      c.o.only = 'loose';
      c.o.instead = much => much < 0.35;
      ART().forest.extra(c, w, h, hz, u, L, t);
      c.flush();
      c.o.only = c.o.instead = null;
      const g = P.now.g,
        p = g.spray || (g.spray = spray(g, -0.07, 0.066, 0.034, 3)),
        [dx, dy] = [Math.sin(t * 0.5) * 3.4 * g.u, Math.sin(t * 0.83) * 1.3 * g.u];
      cut(c, p.map(q => (P.now.at ? P.now.at(q) : q)).map(([x, y]) => [x + dx, y + dy]), foam(P.now.list, 0.1));
    }
  });

  /* ---------- the moat ---------- */
  pond('moat', {
    hold: 0.345, // the castle, or its flags would come off
    paints: {
      dawn: { sky: ['#8f93b6', '#cdb7bd', '#efd8b6'], far: '#c0a9b4', mid: '#8b80a4', near: '#565078', water: ['#e6cbb6', '#8f8fb4', '#454a78'], frame: '#29264a' },
      noon: { sky: ['#88a9cc', '#b9cbda', '#e4e0dc'], far: '#c6c2d2', mid: '#8f90b4', near: '#5a6490', water: ['#d4dbe2', '#7f96be', '#3e5284'], frame: '#26305a' },
      dusk: { sky: ['#3a3a66', '#7d5c80', '#d6967e'], far: '#a5788a', mid: '#6d5480', near: '#3f3460', water: ['#d9a086', '#75608e', '#2c2a54'], frame: '#1e1a3c' },
      night: { sky: ['#14173a', '#2a2f5c', '#57598a'], far: '#454a78', mid: '#2e315c', near: '#1e2044', water: ['#7c80ac', '#2b3464', '#101634'], frame: '#0d0f2a' }
    },
    shore: (c, g, L) => standing('moat', c, g, L),
    // The castle is a picture of its own, and so are the flags on it: those wave.
    draw(c, g, L) {
      const A = ART().moat;
      if (!c.o.seen) A.extra(scissors(blind, { u: 1, dpr: 1, list: L, seen() {} }), g.W, g.H, g.hz, g.U, L, 0);
      c.o.plain = true;
      A.far(c, g.W, g.hz, g.U, L);
      c.flush();
      c.o.plain = false;
      if (c.o.seen) this.again.draw(c, g, L);
    },
    lid: ['#3a7a5c', 0.4],
    again: {
      // stone in the evening sun is the colour of plums, and not pink
      dye(col) {
        const [r, g, b] = rgb(col);
        return r > g + 26 && b > g + 12 ? mix(mix(col, '#a08a8c', 0.35), '#7d6a92', 0.22) : col;
      },
      boxes: g => [[g.W * 0.345 - g.U * 0.37, g.hz - g.U * 0.45, g.U * 0.85, g.U * 0.46]],
      draw(c, g, L) {
        c.save();
        c.translate(g.W * 0.345, g.hz);
        c.scale(g.U, g.U);
        TE._b.castle(c, L);
        c.restore();
      }
    },
    extra(c, w, h, hz, u, L, t) {
      c.o.plain = true;
      ART().moat.extra(c, w, h, hz, u, L, t);
      c.flush();
    }
  });

  /* ---------- the frozen lake ---------- */
  const holeAt = (g, k, dy = 0) => ART().frozen.open.map(p => [(0.5 + (p[0] - 0.5) * k) * g.W, g.hz + (0.28 + (p[1] - 0.28) * k) * (g.H - g.hz) + dy]);
  pond('frozen', {
    hold: 0.69, // the hut
    high: 0.42, // the lights in the sky
    paints: {
      dawn: { sky: ['#8fb0c8', '#c3ced4', '#efdcc8'], far: '#c0cdd4', mid: '#8aa6b8', near: '#5c7d96', water: ['#efe6dc', '#b9cdd6', '#86a5b8'], frame: '#2f5068' },
      noon: { sky: ['#7fb2cc', '#b4d3dc', '#e4ece6'], far: '#bcd3da', mid: '#82a9bc', near: '#4f8098', water: ['#eef0ea', '#bdd6dc', '#8db5c4'], frame: '#275670' },
      dusk: { sky: ['#4a5f86', '#8f8ca8', '#e0b79c'], far: '#9c9fbc', mid: '#6c7a9c', near: '#465a80', water: ['#ecd0c0', '#a3abc4', '#6b7fa6'], frame: '#283a5c' },
      night: { sky: ['#0c1a2e', '#17334a', '#355c70'], far: '#3d5f7a', mid: '#294b66', near: '#1a364e', water: ['#7597aa', '#3a5c78', '#1c3a54'], frame: '#0b1a2c' },
      // the lake is ice. What moves is in the hole
      more: L => ({ ice: L.water, bank: mix(L.sheets[0], L.far, 0.18), sheets: ['#6f9db0', '#4d8096', '#336a82', '#28576f', '#1e485e'].map(v => mix(mix(v, L.water[2], 0.2), L.frame, L.rings[0] < '#3' ? 0.5 : 0.08)) })
    },
    pool: (p, g) => smooth(p, holeAt(g, 0.95, g.U * 0.012)),
    bed(c, g, L) {
      const D = g.H - g.line,
        u = g.u,
        W = g.W;
      // three sheets of ice, each over the edge of the last
      cut(c, [[-9, g.line - 9], [W + 9, g.line - 9], [W + 9, g.H + 9], [-9, g.H + 9]], mix(L.ice[0], L.ice[1], 0.3));
      cut(c, [[-9, g.line + D * 0.2], [W * 0.16, g.line + D * 0.17], [W * 0.38, g.line + D * 0.21], [W * 0.7, g.line + D * 0.15], [W + 9, g.line + D * 0.2], [W + 9, g.H + 9], [-9, g.H + 9]], mix(L.ice[0], L.ice[1], 0.8));
      cut(c, [[-9, g.line + D * 0.58], [W * 0.2, g.line + D * 0.62], [W * 0.46, g.line + D * 0.57], [W * 0.76, g.line + D * 0.63], [W + 9, g.line + D * 0.55], [W + 9, g.H + 9], [-9, g.H + 9]], mix(L.ice[1], L.ice[2], 0.4));
      // the light from the hut is not part of the ice: somebody may turn it out
      const T = TE.backdrop.touched,
        was = T.hut;
      T.hut = 0;
      standing('frozen', c, g, L);
      T.hut = was;
    },
    extra(c, w, h, hz, u, L, t) {
      const A = ART().frozen,
        out = TE.backdrop.touched.hut === 0,
        X = w * 0.69,
        lit = L.dusk + L.night;
      if (A.extra) A.extra(c, w, h, hz, u, L, t);
      c.flush();
      const real = c.c;
      if (out) {
        const z = u * 1.24;
        real.fillStyle = `rgba(${rgb(mix(P.now.list.shadow[0], L.frame, 0.4)).join()},.86)`;
        real.fillRect(X - 0.0055 * z, hz + u * 0.004 - 0.0615 * z, 0.045 * z, 0.037 * z);
      } else if (lit > 0.1) {
        real.beginPath();
        for (const [a, b] of [[-0.007, 0.006], [0.049, 0.006], [0.085, 0.06], [-0.02, 0.06]]) real.lineTo(X + a * u, hz + b * u);
        real.closePath();
        real.fillStyle = `rgba(244,214,140,${0.3 * Math.min(1, lit)})`;
        real.fill();
      }
    },
    lies(c, g, L) {
      const d = 6 * g.u,
        real = c.c,
        p = new Path2D(),
        D = g.H - g.hz;
      p.rect(-99, -99, g.W + 198, g.H + 198);
      p.addPath(g.pool, new DOMMatrix([1, 0, 0, 1, -d * 0.7, d * 0.75]));
      real.fillStyle = `rgba(${rgb(L.shadow[0]).join()},${L.shadow[1] * 0.75})`;
      real.fill(p, 'evenodd');
      const snow = mix('#eef2ee', L.sheets[3], L.night * 0.35);
      for (const [x, y, k] of [
        [0.375, 0.25, 0.02],
        [0.65, 0.25, 0.026],
        [0.6, 0.35, 0.015]
      ])
        for (const [dy, col] of [
          [0.006, mix(L.ice[2], L.sheets[1], 0.4)],
          [0, snow]
        ])
          cut(c, [[-1, 0.1], [-0.5, -0.4], [0.2, -0.46], [0.7, -0.3], [1, 0.1], [0.3, 0.5], [-0.4, 0.42]].map(q => [x * g.W + q[0] * k * g.U, g.hz + y * D + q[1] * k * g.U * 0.6 + dy * g.U]), col);
    }
  });

  /* ---------- the mountain ---------- */
  pond('tarn', {
    high: 0.02, // a rope
    paints: {
      dawn: { sky: ['#355f8c', '#86a9bd', '#efd4b4'], far: '#aeb4bf', mid: '#7f879c', near: '#4d5669', water: ['#e6cdb4', '#4f86a0', '#1b4260'], frame: '#252f42' },
      noon: { sky: ['#2b6196', '#6fa8c6', '#d3e6e4'], far: '#aec2cd', mid: '#7a8da2', near: '#4a586c', water: ['#c2dfe0', '#3f84a6', '#173e60'], frame: '#212d40' },
      dusk: { sky: ['#1f2f58', '#5f6a92', '#dfa27c'], far: '#978a9c', mid: '#666480', near: '#3e4258', water: ['#dfa684', '#4a658a', '#152a4a'], frame: '#1b2036' },
      night: { sky: ['#0a1428', '#16304a', '#3a6078'], far: '#3c566e', mid: '#283d56', near: '#192a40', water: ['#6690a4', '#1f4660', '#0c1e30'], frame: '#0a1220' }
    },
    shore: (c, g, L) => standing('tarn', c, g, L),
    // Strips of cloud, torn, coming over the edge to have a look at the water.
    extra(c, w, h, hz, u, L, t) {
      const real = c.c;
      for (let i = 0; i < 4; i++) {
        const k = ((i * 0.31 + t * (0.006 + i * 0.0014)) % 1.3) - 0.15,
          x = k * w,
          y = hz + (h - hz) * (0.1 + i * 0.13),
          R = u * (0.12 + i * 0.03),
          r = seeded(i * 31 + 7),
          n = 22,
          up = Array.from({ length: n + 1 }, (_, j) => {
            const a = (j / n) * 2 - 1;
            return [x + a * R, y - Math.sqrt(Math.max(0, 1 - a * a)) * R * (0.07 + 0.05 * Math.sin(a * 5 + i * 2)) - r() * R * 0.012];
          }),
          low = Array.from({ length: 12 }, (_, j) => {
            const a = 1 - (j / 11) * 2;
            return [x + a * R * 0.96, y + Math.sqrt(Math.max(0, 1 - a * a)) * R * 0.045 + r() * R * 0.012];
          });
        for (const [dx, dy, col] of [
          [-3 * P.now.u, 3 * P.now.u, `rgba(${rgb(P.now.list.shadow[0]).join()},.22)`],
          [0, 0, mix(P.now.list.rings[4], P.now.list.sheets[0], 0.35)]
        ]) {
          real.beginPath();
          for (const [a, b] of [...up, ...low]) real.lineTo(a + dx, b + dy);
          real.closePath();
          real.fillStyle = col;
          real.fill();
        }
      }
    }
  });

  /* ---------- the egg page ---------- */
  // A small picture of every place, with you in it. They are made of the same paper, one after the other, when somebody has come to look: first those that
  // he can see. The papers for all of them would be a hundred megabytes, and most places have the same ones, so they are got up for one place at a time, and
  // when all is done the water goes back to bed.
  const shots = TE.lost.keep(new Map()),
    waiting = [];
  P.small = (c, id, w, h) => {
    if (!TE.sheets.any || !PONDS[id]) return false;
    const key = [id, w, h, TE.planets.up()].join(), // whoever is in the sky is in the picture
      had = shots.get(key);
    if (had) {
      c.drawImage(had, 0, 0, w, h);
      return true;
    }
    const hour = { garden: 'dusk', drain: 'night' }[id] || 'noon';
    if (!waiting.length) root.requestAnimationFrame(develop);
    waiting.push({ id, w, h, key, hour, cv: c.canvas, tries: 0 });
    c.fillStyle = PONDS[id].hours()[hour].rings[2];
    c.fillRect(0, 0, w, h);
    return true;
  };
  // Is it in view? The row can be pushed to the side
  const seen = ({ cv }) => {
    const r = cv.getBoundingClientRect();
    return r.width > 0 && r.right > 0 && r.bottom > 0 && r.left < root.innerWidth && r.top < root.innerHeight;
  };
  function papers({ id, hour }) {
    const { bg } = TE.scene;
    if (bg && bg.wet && bg.wet()) return false; // the pond itself goes first, or there would be the water of two hours on the table
    const all = PONDS[id].sheets(hour);
    all.forEach(n => TE.sheets.want(n, id === 'garden' && n.endsWith('-dusk') ? 'pond-' + n.replace('-dusk', '') + 0 : undefined));
    // you as well: he is laid down in the same frame
    return [...all, 'cast'].filter(n => !TE.sheets.wake(n)).length === 0;
  }
  let water = ''; // what the last one was cut from
  const wet = q => K.waterOf(q.id, q.hour);
  K.held = name => waiting.some(q => wet(q) === name); // so it stays up until the last of those has been cut
  function develop() {
    const some = waiting.filter(q => q.cv.isConnected && q.tries < 900),
      q = some.find(q => shots.has(q.key)) || some.find(q => seen(q) && wet(q) === water) || some.find(seen) || some[0];
    waiting.length = 0;
    waiting.push(...some.filter(n => n !== q));
    if (!q) return;
    if (!shots.has(q.key) && !papers(q)) {
      q.tries++;
      waiting.unshift(q);
    } else {
      water = wet(q);
      const pic = shots.get(q.key) || photograph(q);
      shots.set(q.key, pic);
      const c = q.cv.getContext('2d');
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(pic, 0, 0, q.cv.width, q.cv.height);
      c.restore();
    }
    if (waiting.length) root.requestAnimationFrame(develop);
  }
  function photograph({ id, w, h, hour }) {
    const cv = make(w * 2, h * 2),
      c = cv.getContext('2d'),
      B = TE.backdrop.create(),
      was = P.now,
      s = {
        pond: id,
        time: { dusk: 0.5, night: 0.77, noon: 0.3 }[hour],
        horizon: 0.6,
        moon: { x: TE.scene.moon.x, y: 0.24, r: 0.1 }, // where it hangs outside as well
        t: 3,
        dpr: 2,
        rain: 0,
        calm: false
      };
    c.scale(2, 2);
    try {
      for (const f of ['back', 'moon', 'face', 'sky', 'glints', 'extra']) f === 'face' ? P.portrait(c, s, w, h) : B[f](c, w, h, s);
      P.pad(c, w * 0.42, h * 0.84, h * 0.2, { notch: -0.5, z: 'hero' });
      TE.toads.drawToad(c, 'you', w * 0.42, h * 0.85, h * 0.32, {}, 2);
      B.front(c, w, h, s);
    } finally {
      P.now = was;
      if (B.leave) B.leave();
    }
    return cv;
  }
})(typeof window !== 'undefined' ? window : globalThis);
